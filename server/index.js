import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '.bin';
    cb(null, `${Date.now()}-${uuidv4()}${ext}`);
  },
});
const upload = multer({ storage });

function runPython(args) {
  return new Promise((resolve, reject) => {
    const py = spawn('python', args, { cwd: __dirname });
    let out = '';
    let err = '';
    py.stdout.on('data', (d) => (out += d.toString()))
    py.stderr.on('data', (d) => (err += d.toString()))
    py.on('close', (code) => {
      if (code !== 0) return reject(new Error(err || `python exited ${code}`));
      resolve(out);
    });
  });
}

// Load cover-drive reference (normalized 0..1)
let coverRef = null;
try {
  coverRef = JSON.parse(fs.readFileSync(path.join(__dirname, 'reference', 'cover_drive_ref.json'), 'utf8'));
} catch {}

function deg(v) { return v * 180 / Math.PI; }
function angle(a, b, c) {
  // angle at b from a-b and c-b
  const ab = [a[0]-b[0], a[1]-b[1]];
  const cb = [c[0]-b[0], c[1]-b[1]];
  const dot = ab[0]*cb[0] + ab[1]*cb[1];
  const mab = Math.hypot(ab[0], ab[1]);
  const mcb = Math.hypot(cb[0], cb[1]);
  if (mab === 0 || mcb === 0) return 0;
  let cos = dot / (mab * mcb);
  cos = Math.max(-1, Math.min(1, cos));
  return deg(Math.acos(cos));
}

function analyzeAgainstReference(det) {
  const w = det.width, h = det.height;
  const kps = det.keypoints || [];
  if (!coverRef?.keypoints || kps.length < 17) return det;
  // scale reference to this frame
  const ref = coverRef.keypoints.map(p => [p[0]*w, p[1]*h, p[2]]);
  // indices
  const L_SHO=5, R_SHO=6, L_ELB=7, R_ELB=8, L_WRI=9, R_WRI=10, L_HIP=11, R_HIP=12, L_KNE=13, R_KNE=14, L_ANK=15, R_ANK=16;
  // compute angles
  const joints = [
    { name: 'Lead elbow', idx:[L_SHO, L_ELB, L_WRI], weight: 1.2 },
    { name: 'Top elbow', idx:[R_SHO, R_ELB, R_WRI], weight: 1.0 },
    { name: 'Lead shoulder', idx:[L_HIP, L_SHO, L_ELB], weight: 0.8 },
    { name: 'Torso tilt', idx:[L_SHO, L_HIP, R_HIP], weight: 1.0 },
    { name: 'Front knee', idx:[L_HIP, L_KNE, L_ANK], weight: 1.2 },
  ];
  const diffs = [];
  const suggestions = [];
  joints.forEach(j => {
    const [i,jb,k] = j.idx;
    const aUser = angle(kps[i], kps[jb], kps[k]);
    const aRef = angle(ref[i], ref[jb], ref[k]);
    const d = Math.abs(aUser - aRef);
    diffs.push({ name:j.name, d, weight:j.weight });
    if (d > 12) {
      let msg = '';
      if (j.name.includes('elbow')) msg = `${j.name}: match extension/height to reference`;
      else if (j.name.includes('Torso')) msg = 'Keep spine angle steady and head still';
      else if (j.name.includes('knee')) msg = 'Bend front knee and transfer weight to front foot';
      else msg = `${j.name}: align closer to reference`;
      suggestions.push(msg);
    }
  });
  const totalW = diffs.reduce((s,x)=>s+x.weight,0) || 1;
  const score = Math.max(0, 100 - (diffs.reduce((s,x)=>s + (x.d/45)*100*x.weight,0)/totalW));
  det.reference = ref;
  det.score = Math.round(score);
  det.suggestions = suggestions.length ? suggestions : [
    'Good shape—maintain head still and lead elbow through the shot',
    'Finish with weight on front foot and full extension'
  ];
  return det;
}

app.post('/pose/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'image is required' });
    const imagePath = req.file.path;
const out = await runPython(['scripts/mmpose_infer.py', '--image', imagePath]);
    let json = JSON.parse(out);
    json = analyzeAgainstReference(json);
    res.json(json);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'pose_infer_failed', details: String(e) });
  }
});

// Accept base64 data URL or raw base64 in JSON for live frames
app.post('/pose/image64', async (req, res) => {
  try {
    const { imageBase64 } = req.body || {};
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'imageBase64 is required' });
    }
    const m = imageBase64.match(/^data:(.*?);base64,(.*)$/);
    const base64 = m ? m[2] : imageBase64;
    const buf = Buffer.from(base64, 'base64');
    const tmp = path.join(uploadsDir, `${Date.now()}-${uuidv4()}.jpg`);
    fs.writeFileSync(tmp, buf);
const out = await runPython(['scripts/mmpose_infer.py', '--image', tmp]);
    let json = JSON.parse(out);
    json = analyzeAgainstReference(json);
    try { fs.unlinkSync(tmp); } catch {}
    res.json(json);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'pose_infer_failed', details: String(e) });
  }
});

app.post('/pose/video', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'video is required' });
    const videoPath = req.file.path;
const out = await runPython(['scripts/mmpose_infer.py', '--video', videoPath]);
    let json = JSON.parse(out);
    json = analyzeAgainstReference(json);
    res.json(json);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'pose_infer_failed', details: String(e) });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`pose-server listening on http://localhost:${port}`));
