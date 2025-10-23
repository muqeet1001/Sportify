import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Alert 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import PoseOverlay from '../../components/PoseOverlay';
// eslint-disable-next-line import/no-unresolved
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';

type PoseResult = {
  width: number;
  height: number;
  keypoints: number[][];
  reference?: number[][];
  edges: number[][];
  score: number;
  suggestions?: string[];
};

interface PlanItem {
  id: string;
  name: string;
  duration: string;
  completed: boolean;
  expanded?: boolean;
}

export default function TrainScreen() {
  const [sessionActive, setSessionActive] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [todaysPlan, setTodaysPlan] = useState<PlanItem[]>([
    { id: '1', name: 'Warm-up: Shadow Batting (2 mins)', duration: '2 mins', completed: false },
    { id: '2', name: 'Drill: Straight Drive Timing Practice', duration: '15 mins', completed: false },
    { id: '3', name: 'Skill Test: Batting Stance Stability', duration: '5 mins', completed: false }
  ]);

  const [analyzing, setAnalyzing] = useState(false);
  const [pose, setPose] = useState<PoseResult | null>(null);
  const [showLive, setShowLive] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [recording, setRecording] = useState(false);
  const [cameraMode, setCameraMode] = useState<'picture' | 'video'>('picture');
  const cameraRef = React.useRef<CameraView>(null);
  const POSE_API = process.env.EXPO_PUBLIC_POSE_API_URL || 'http://localhost:4000';

  async function analyzeVideo(uri: string) {
    try {
      console.log('[Analyze] Video URI:', uri);
      setAnalyzing(true);
      const form = new FormData();
      // @ts-ignore
      form.append('video', { uri, name: 'clip.mp4', type: 'video/mp4' });
      console.log('[Analyze] Sending to', `${POSE_API}/pose/video`);
      const res = await fetch(`${POSE_API}/pose/video`, { method: 'POST', body: form });
      console.log('[Analyze] Server response:', res.status);
      if (!res.ok) throw new Error(`Pose API ${res.status}`);
      const json: PoseResult = await res.json();
      console.log('[Analyze] Got pose:', json);
      setPose(json);
    } catch (e) {
      console.error('[Analyze] Error:', e);
      Alert.alert('Analysis failed', String(e));
    } finally {
      setAnalyzing(false);
    }
  }

  const handleVideoUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need media library permissions to upload videos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets?.[0]?.uri;
      if (uri) await analyzeVideo(uri);
    }
  };

  const handleLiveVideo = async () => {
    if (!permission || !permission.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Permission needed', 'Camera permission is required.');
        return;
      }
    }
    setCameraMode('picture');
    setPose(null);
    setShowLive(true);
  };

  async function recordChunk(): Promise<string | null> {
    if (!cameraRef.current) return null;
    console.log('[Record] Starting 2s chunk...');
    return await new Promise<string | null>((resolve, reject) => {
      try {
        // Expo CameraView v17 uses startRecording/stopRecording with callbacks
        // @ts-ignore
        cameraRef.current.startRecording({
          maxDuration: 2,
          // @ts-ignore quality optional string is supported by native
          quality: '480p',
          onRecordingFinished: (video: any) => {
            console.log('[Record] Finished, URI:', video?.uri);
            resolve(video?.uri ?? null);
          },
          onRecordingError: (err: any) => {
            console.error('[Record] Error:', err);
            reject(err);
          },
        });
      } catch (e) {
        console.error('[Record] startRecording failed', e);
        resolve(null);
      }
    });
  }

  async function startLiveRecordingLoop() {
    if (recording) return;
    console.log('[Start] Switching to video mode...');
    setCameraMode('video');
    await new Promise(r => setTimeout(r, 200)); // let camera switch mode
    setRecording(true);
    console.log('[Start] Recording loop started');
    try {
      while (showLive && recording) {
        const uri = await recordChunk();
        if (uri) {
          await analyzeVideo(uri);
        } else {
          console.warn('[Start] No URI returned from recordChunk');
          break;
        }
      }
    } catch (e) {
      console.error('[Start] Loop error:', e);
    } finally {
      console.log('[Start] Recording loop ended');
      setRecording(false);
    }
  }

  function stopLiveRecording() {
    try {
      // @ts-ignore
      cameraRef.current?.stopRecording?.();
    } catch {}
    setRecording(false);
    setCameraMode('picture');
  }

  const togglePlanItem = (id: string) => {
    setTodaysPlan(prev => 
      prev.map(item => 
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const startSession = () => {
    setSessionActive(true);
    setTimeout(() => {
      setSessionActive(false);
      setShowSummary(true);
    }, 3000); // Simulate 3 second session for demo
  };

  // takePictureAsync not supported; analysis only happens during Start (video recording)

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#08140f', '#0b1d16', '#0e261c']} style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          
          {/* AI Cricket Teacher Section */}
          <View style={styles.section}>
            <View style={styles.teacherHeader}>
              <View style={styles.aiIcon}>
                <MaterialIcons name="sports-cricket" size={24} color="#4ADE80" />
              </View>
              <Text style={styles.teacherTitle}>AI Cricket Teacher</Text>
            </View>
            
            <View style={styles.greetingCard}>
              <Text style={styles.greeting}>👋 Hi Rahul, ready for today&apos;s session?</Text>
              <View style={styles.focusArea}>
                <Text style={styles.focusLabel}>Focus Area: </Text>
                <Text style={styles.focusValue}>Batting Footwork</Text>
              </View>
            </View>
          </View>

          {/* Record Live Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconContainer}>
                <Ionicons name="videocam" size={20} color="#4ADE80" />
              </View>
              <Text style={styles.sectionTitle}>Quick Start</Text>
            </View>
            
            <View style={styles.quickRow}>
              <TouchableOpacity 
                style={[styles.actionTile, styles.half, styles.mr8]}
                onPress={handleVideoUpload}
                activeOpacity={0.85}
              >
                <Ionicons name="cloud-upload-outline" size={22} color="#4ADE80" />
                <Text style={styles.actionLabel}>Upload</Text>
                <Text style={styles.actionSub}>Analyze existing</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionTileFilled, styles.half]}
                onPress={handleLiveVideo}
                activeOpacity={0.85}
              >
                <Ionicons name="videocam" size={22} color="#08140f" />
                <Text style={[styles.actionLabel, styles.actionLabelDark]}>Live</Text>
                <Text style={[styles.actionSub, styles.actionSubDark]}>Record now</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Live Pose (Camera) */}
          {showLive && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.iconContainer}>
                  <MaterialIcons name="videocam" size={20} color="#4ADE80" />
                </View>
                <Text style={styles.sectionTitle}>Live Pose</Text>
              </View>
              <View style={styles.summaryCard}>
                <View style={{ borderRadius: 12, overflow: 'hidden' }}>
                  <View style={{ position: 'relative', height: 260 }}>
                    <CameraView
                      ref={cameraRef}
                      style={{ position: 'absolute', inset: 0, height: 260, width: '100%' }}
                      facing={facing}
                      mode={cameraMode}
                    />
                    {pose && pose.keypoints?.length > 0 && (
                      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                        <PoseOverlay
                          width={pose.width}
                          height={pose.height}
                          keypoints={pose.keypoints}
                          edges={pose.edges}
                          reference={pose.reference}
                        />
                      </View>
                    )}
                  </View>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 12, justifyContent: 'space-between' }}>
                  <TouchableOpacity style={[styles.metricPill]} onPress={() => setFacing(p => (p === 'back' ? 'front' : 'back'))}>
                    <Text style={styles.metricTitle}>Flip</Text>
                  </TouchableOpacity>
                  {!recording ? (
                    <TouchableOpacity style={[styles.metricPill]} onPress={startLiveRecordingLoop}>
                      <Text style={styles.metricTitle}>Start</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity style={[styles.metricPill]} onPress={stopLiveRecording}>
                      <Text style={styles.metricTitle}>Stop</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity style={[styles.metricPill]} onPress={() => { stopLiveRecording(); setShowLive(false); }}>
                    <Text style={styles.metricTitle}>Close</Text>
                  </TouchableOpacity>
                </View>
                {pose && Array.isArray(pose.suggestions) && pose.suggestions.length > 0 && (
                  <View style={{ marginTop: 12 }}>
                    {pose.suggestions.map((s, i) => (
                      <Text key={`live-s-${i}`} style={styles.metricText}>• {s}</Text>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Today's Plan Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconContainer}>
                <MaterialIcons name="today" size={20} color="#4ADE80" />
              </View>
              <Text style={styles.sectionTitle}>Today&apos;s Plan</Text>
            </View>
            
            <View style={styles.planContainer}>
              {todaysPlan.map((item, index) => (
                <TouchableOpacity 
                  key={item.id}
                  style={styles.planItem}
                  onPress={() => togglePlanItem(item.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.planItemLeft}>
                    <Text style={styles.planNumber}>{index + 1}.</Text>
                    <View style={styles.planDetails}>
                      <Text style={[styles.planName, item.completed && styles.completed]}>
                        {item.name}
                      </Text>
                      <Text style={styles.planDuration}>{item.duration}</Text>
                    </View>
                  </View>
                  <View style={[styles.checkbox, item.completed && styles.checkboxCompleted]}>
                    {item.completed && <Ionicons name="checkmark" size={14} color="#08140f" />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Live AI Coach Section */}
          {sessionActive && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.liveIndicator}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
                <Text style={styles.sectionTitle}>AI Coach (During Session)</Text>
              </View>
              
              <View style={styles.coachCard}>
                <Text style={styles.coachFeedback}>&quot;Keep your head still... Good shot!&quot;</Text>
                <View style={styles.coachMetrics}>
                  <Text style={styles.metricText}>Analyzing your technique...</Text>
                </View>
              </View>
            </View>
          )}

          {/* Pose Analysis */}
          {pose && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.iconContainer}>
                  <MaterialIcons name="insights" size={20} color="#4ADE80" />
                </View>
                <Text style={styles.sectionTitle}>Pose Analysis</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.metricText}>Cover Drive Score: {Math.round(pose.score)}%</Text>
                <View style={{ marginTop: 12 }}>
                  {/* Skeleton overlay (you=blue, ref=red dashed if provided by server) */}
                  <PoseOverlay width={pose.width} height={pose.height} keypoints={pose.keypoints} edges={pose.edges} reference={pose.reference} />
                </View>
                {Array.isArray(pose.suggestions) && pose.suggestions.length > 0 && (
                  <View style={{ marginTop: 12 }}>
                    {pose.suggestions.map((s, i) => (
                      <Text key={`s-${i}`} style={styles.metricText}>• {s}</Text>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Session Summary */}
          {showSummary && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.iconContainer}>
                  <MaterialIcons name="assessment" size={20} color="#4ADE80" />
                </View>
                <Text style={styles.sectionTitle}>Session Summary</Text>
              </View>
              
              <View style={styles.summaryCard}>
                <View style={styles.metricsRow}>
                  <View style={styles.metricPill}>
                    <Text style={styles.metricTitle}>Stance</Text>
                    <Text style={styles.metricValue}>85%</Text>
                  </View>
                  <View style={[styles.metricPill, styles.metricWarn]}>
                    <Text style={styles.metricTitle}>Timing</Text>
                    <Text style={styles.metricValue}>78%</Text>
                  </View>
                  <View style={[styles.metricPill, styles.metricGood]}>
                    <Ionicons name="trending-up" size={14} color="#10B981" />
                    <Text style={[styles.metricValue, { color: '#10B981' }]}>+12%</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Coach's Suggestion */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconContainer}>
                <FontAwesome5 name="user-tie" size={16} color="#4ADE80" />
              </View>
              <Text style={styles.sectionTitle}>Coach&apos;s Suggestion</Text>
            </View>
            
            <View style={styles.suggestionCard}>
              <Text style={styles.suggestionText}>
                Practice 15 mins of shadow batting daily to improve footwork balance.
              </Text>
              <TouchableOpacity style={styles.actionBtn} onPress={startSession}>
                <Text style={styles.actionBtnText}>Start Practice Session</Text>
                <Ionicons name="arrow-forward" size={16} color="#08140f" />
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#08140f',
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 24,
    marginTop: 8,
  },
  
  // AI Teacher Styles
  teacherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  teacherTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E9FDF3',
  },
  greetingCard: {
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.2)',
  },
  greeting: {
    fontSize: 16,
    color: '#E9FDF3',
    marginBottom: 8,
    fontWeight: '500',
  },
  focusArea: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  focusLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  focusValue: {
    fontSize: 14,
    color: '#4ADE80',
    fontWeight: '600',
  },
  
  // Section Headers
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E9FDF3',
  },
  
  // Quick Actions Styles
  quickRow: {
    flexDirection: 'row',
  },
  actionTile: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  actionTileFilled: {
    backgroundColor: '#4ADE80',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    marginTop: 8,
    fontWeight: '700',
    color: '#E9FDF3',
    fontSize: 16,
  },
  actionLabelDark: {
    color: '#08140f',
  },
  actionSub: {
    marginTop: 2,
    fontSize: 12,
    color: '#9CA3AF',
  },
  actionSubDark: {
    color: '#083b2a',
  },
  half: {
    flex: 1,
  },
  mr8: { marginRight: 8 },
  
  // Plan Styles
  planContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  planItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  planItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  planNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4ADE80',
    marginRight: 12,
    width: 20,
  },
  planDetails: {
    flex: 1,
  },
  planName: {
    fontSize: 14,
    color: '#E9FDF3',
    fontWeight: '500',
    marginBottom: 2,
  },
  planDuration: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  completed: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#4ADE80',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#4ADE80',
  },
  
  // Live Coach Styles
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#EF4444',
  },
  coachCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  coachFeedback: {
    fontSize: 16,
    color: '#E9FDF3',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  coachMetrics: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  
  // Summary Styles
  summaryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minWidth: 100,
  },
  metricTitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginRight: 8,
  },
  metricValue: {
    fontSize: 14,
    color: '#E9FDF3',
    fontWeight: '700',
  },
  metricWarn: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  metricGood: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  
  // Suggestion Styles
  suggestionCard: {
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.2)',
  },
  suggestionText: {
    fontSize: 15,
    color: '#E9FDF3',
    fontStyle: 'italic',
    marginBottom: 12,
    lineHeight: 22,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ADE80',
    borderRadius: 8,
    paddingVertical: 12,
  },
  actionBtnText: {
    color: '#08140f',
    fontWeight: '600',
    marginRight: 6,
  },
});
