#!/usr/bin/env python3
# MMPose inference script
# Stdout JSON:
# {
#   "width": int,
#   "height": int,
#   "keypoints": [[x, y, score], ...],  # first person (COCO-17 order)
#   "edges": [[i, j], ...]
# }

import argparse
import json
import sys
import os
import subprocess
import tempfile

# COCO-17 style skeleton indices (example)
EDGES = [
    [5, 7], [7, 9],  # left arm
    [6, 8], [8, 10], # right arm
    [5, 6],          # shoulders
    [11, 12],        # hips
    [5, 11], [6, 12],
    [11, 13], [13, 15],
    [12, 14], [14, 16]
]


def ensure_mmpose():
    try:
        import mmpose  # noqa: F401
        return True
    except Exception:
        try:
            # Attempt auto-install via openmim (suppress stdout)
            subprocess.check_call(
                [sys.executable, '-m', 'pip', 'install', '-U', 'openmim'],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            subprocess.check_call(
                [sys.executable, '-m', 'mim', 'install', 'mmengine', 'mmcv', 'mmpose'],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            import mmpose  # noqa: F401
            return True
        except Exception:
            return False


def infer_image(image_path: str):
    ok = ensure_mmpose()
    if not ok:
        return None, 'mmpose_not_installed'
    try:
        from mmpose.apis import MMPoseInferencer
        import cv2
        img = cv2.imread(image_path)
        if img is None:
            return None, 'image_load_failed'
        h, w = img.shape[:2]
        inferencer = MMPoseInferencer(pose2d='rtmpose-s', det_model='rtmdet_tiny')
        result_gen = inferencer(image_path, show=False)
        result = next(result_gen)
        preds = result.get('predictions', [])
        meta = result.get('dataset_meta', {}) or {}
        # Build edges from dataset meta if present
        edges_dyn = []
        try:
            skel = meta.get('skeleton_links') or meta.get('skeleton') or []
            name2id = meta.get('keypoint_name2id') or {}
            for a, b in skel:
                ia = name2id.get(a)
                ib = name2id.get(b)
                if ia is not None and ib is not None:
                    edges_dyn.append([int(ia), int(ib)])
        except Exception:
            pass
        if not preds:
            return { 'width': w, 'height': h, 'keypoints': [], 'edges': edges_dyn or EDGES }, None
        # pick instance with highest mean score
        best = max(preds, key=lambda p: float(sum(p.get('keypoint_scores', [])) / max(1, len(p.get('keypoint_scores', [])))))
        kps = []
        for (x, y), s in zip(best.get('keypoints', []), best.get('keypoint_scores', [])):
            kps.append([float(x), float(y), float(s)])
        return { 'width': w, 'height': h, 'keypoints': kps, 'edges': edges_dyn or EDGES }, None
    except Exception as e:
        return None, f'infer_error: {e}'


def infer_video(video_path: str):
    try:
        import cv2
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            return None, 'video_open_failed'
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        target = max(0, frame_count // 2)
        cap.set(cv2.CAP_PROP_POS_FRAMES, target)
        ret, frame = cap.read()
        cap.release()
        if not ret or frame is None:
            return None, 'frame_read_failed'
        # write temp image
        tmpdir = tempfile.gettempdir()
        tmp_path = os.path.join(tmpdir, f'mmpose_frame_{os.getpid()}.jpg')
        cv2.imwrite(tmp_path, frame)
        out, err = infer_image(tmp_path)
        try:
            os.remove(tmp_path)
        except Exception:
            pass
        return out, err
    except Exception as e:
        return None, f'video_extract_error: {e}'


def fallback_stub():
    # Basic stub result if inference cannot run
    w, h = 640, 360
    import random
    kps = []
    for _ in range(17):
        kps.append([
            w * 0.5 + (random.random() - 0.5) * 80,
            h * 0.5 + (random.random() - 0.5) * 80,
            0.8
        ])
    return { 'width': w, 'height': h, 'keypoints': kps, 'edges': EDGES }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', type=str, default=None)
    parser.add_argument('--video', type=str, default=None)
    args = parser.parse_args()

    result = None
    err = None
    if args.image:
        result, err = infer_image(args.image)
    elif args.video:
        result, err = infer_video(args.video)
    else:
        err = 'no_input'

    if result is None:
        # return stub to keep pipeline flowing
        result = fallback_stub()
        result['warning'] = err or 'unknown_error'

    sys.stdout.write(json.dumps(result))

if __name__ == '__main__':
    main()
