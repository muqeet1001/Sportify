import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function CommunityScreen() {
  const [filter, setFilter] = React.useState<'following' | 'trending'>('trending');
  const [posts, setPosts] = React.useState<Post[]>([
    {
      id: '1',
      author: 'Priya Singh',
      handle: '@priyasingh',
      text: 'AI verified my bowling at 105 km/h today! 🚀',
      media: { type: 'video', label: 'Speed 105 km/h' },
      stats: { likes: 210, comments: 35, shares: 12 },
      images: [
        require('../../assets/images/bowling.jpg') as ImageSourcePropType,
      ],
      replies: [],
    },
    {
      id: '2',
      author: 'Arjun Patel',
      handle: '@arjun_10',
      text: 'Completed 2km endurance run in 7m 15s!',
      media: { type: 'graph', label: 'Pace Chart' },
      stats: { likes: 180, comments: 12, shares: 6 },
      images: [
        require('../../assets/images/running.jpg') as ImageSourcePropType,
      ],
      replies: [],
    },
    {
      id: '3',
      author: 'Rahul Kumar',
      handle: '@rahul_bat',
      text: 'Straight drive sessions today. Timing felt sweet.' ,
      stats: { likes: 324, comments: 58, shares: 21 },
      images: [
        require('../../assets/images/drives.jpg') as ImageSourcePropType,
      ],
      replies: [],
    },
    {
      id: '4',
      author: 'Neha Verma',
      handle: '@nehaV',
      text: 'Fielding drills with the squad. 20 clean catches.' ,
      stats: { likes: 142, comments: 19, shares: 7 },
      images: [
        require('../../assets/images/batting.jpg') as ImageSourcePropType,
      ],
      replies: [],
    },
    {
      id: '5',
      author: 'Amit Club',
      handle: '@amit_club',
      text: 'Net session highlights from today.' ,
      stats: { likes: 98, comments: 11, shares: 5 },
      images: [
        require('../../assets/images/bowling.jpg') as ImageSourcePropType,
      ],
      replies: [],
    },
  ]);

  const [draftText, setDraftText] = React.useState('');
  const [draftImages, setDraftImages] = React.useState<string[]>([]);

  const tags = ['#FastestBowlerChallenge', '#EnduranceRun', '#BattingMasterclass'];

  async function pickImages() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsMultipleSelection: false, quality: 0.8 });
    if (res.canceled) return;
    const uris = (res.assets || []).map(a => a.uri).filter(Boolean) as string[];
    if (uris[0]) setDraftImages([uris[0]]);
  }

  function removeDraftImage(uri: string) {
    setDraftImages(prev => prev.filter(u => u !== uri));
  }

  function submitPost() {
    if (!draftText.trim() && draftImages.length === 0) return;
    const newPost: Post = {
      id: String(Date.now()),
      author: 'You',
      handle: '@you',
      text: draftText.trim(),
      stats: { likes: 0, comments: 0, shares: 0 },
      images: draftImages,
      replies: [],
    };
    setPosts(prev => [newPost, ...prev]);
    setDraftText('');
    setDraftImages([]);
  }

  function addReply(postId: string, text: string) {
    if (!text.trim()) return;
    setPosts(prev => prev.map(p => p.id === postId ? {
      ...p,
      replies: [...(p.replies || []), { id: String(Date.now()), author: 'You', handle: '@you', text: text.trim() }]
    } : p));
  }

  const visiblePosts = React.useMemo(() => {
    if (filter === 'trending') return [...posts].sort((a, b) => (b.stats.likes) - (a.stats.likes));
    return posts;
  }, [posts, filter]);

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Filter */}
        <View style={styles.segment}>
          <TouchableOpacity style={[styles.segBtn, filter==='following' && styles.segActive]} onPress={() => setFilter('following')}>
            <Text style={[styles.segText, filter==='following' && styles.segTextActive]}>Following</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.segBtn, filter==='trending' && styles.segActive]} onPress={() => setFilter('trending')}>
            <Text style={[styles.segText, filter==='trending' && styles.segTextActive]}>Trending</Text>
          </TouchableOpacity>
        </View>
        {/* Composer */}
        <View style={styles.composeCard}>
          <View style={styles.composeRow}>
            <View style={styles.avatar} />
            <TextInput
              placeholder="Share what&apos;s happening..."
              placeholderTextColor="#6B7280"
              style={styles.input}
              multiline
              value={draftText}
              onChangeText={setDraftText}
            />
          </View>
          {draftImages.length > 0 && (
            <ImageGrid sources={draftImages as unknown as ImageSourcePropType[]} editable onRemove={removeDraftImage} />
          )}
          <View style={styles.composeActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={pickImages}>
              <Ionicons name="image" size={18} color="#00E5A8" />
              <Text style={styles.attachText}>Images</Text>
            </TouchableOpacity>
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={[styles.postBtn, (!draftText.trim() && draftImages.length === 0) && styles.postBtnDisabled]} onPress={submitPost} disabled={!draftText.trim() && draftImages.length === 0}>
              <Text style={styles.postBtnText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Feed */}
        {visiblePosts.map((p) => (
          <PostCard key={p.id} post={p} onReply={(t) => addReply(p.id, t)} />
        ))}

        {/* Trending */}
        <Card title="Trending in Sports" icon="📈">
          <View style={styles.tagWrap}>
            {tags.map((t) => (
              <View key={t} style={styles.tagPill}><Text style={styles.tagText}>{t}</Text></View>
            ))}
          </View>
        </Card>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

// Types
type Reply = { id: string; author: string; handle: string; text: string };
type Post = {
  id: string;
  author: string;
  handle: string;
  text: string;
  media?: { type: 'video' | 'graph'; label?: string };
  images?: ImageSourcePropType[];
  stats: { likes: number; comments: number; shares: number };
  replies?: Reply[];
};

function Card({ title, children, icon }: { title: string; children: React.ReactNode; icon?: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{icon ? `${icon} ` : ''}{title}</Text>
      {children}
    </View>
  );
}

function ImageGrid({ sources, editable = false, onRemove }: { sources: ImageSourcePropType[]; editable?: boolean; onRemove?: (uri: string) => void }) {
  const first = sources && sources.length > 0 ? [sources[0]] : [];
  return (
    <View style={styles.gridSingle}>
      {first.map((s, idx) => {
        const key = typeof s === 'string' ? s : String(idx);
        const src = typeof s === 'string' ? { uri: s } : s;
        return (
          <View key={key} style={styles.gridItemFull}>
            <Image source={src} style={styles.gridImage} resizeMode="cover" />
            {editable && typeof s === 'string' && (
              <TouchableOpacity style={styles.removeImg} onPress={() => onRemove && onRemove(s)}>
                <Ionicons name="close" size={14} color="#08140f" />
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </View>
  );
}

function PostCard({ post, onReply }: { post: Post; onReply: (text: string) => void }) {
  const [replyOpen, setReplyOpen] = React.useState(false);
  const [replyText, setReplyText] = React.useState('');
  const [liked, setLiked] = React.useState(false);
  const [bookmarked, setBookmarked] = React.useState(false);
  const [likes, setLikes] = React.useState(post.stats.likes);
  function toggleLike() {
    setLiked((v) => !v);
    setLikes((n) => (liked ? n - 1 : n + 1));
  }
  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.author}>{post.author} <Text style={styles.handle}>{post.handle}</Text></Text>
        </View>
      </View>
      <Text style={styles.postText}>{post.text}</Text>
      {!!post.images?.length && (
        <ImageGrid sources={post.images as ImageSourcePropType[]} />
      )}
      {post.media && (
        <View style={styles.mediaBox}>
          {post.media.type === 'video' && (
            <View style={styles.overlayPill}><Ionicons name="speedometer" size={12} color="#00E5A8" /><Text style={styles.overlayText}>{post.media.label}</Text></View>
          )}
          {post.media.type === 'graph' && (
            <View style={[styles.overlayPill, { backgroundColor: 'rgba(59,130,246,0.12)', borderColor: 'rgba(59,130,246,0.4)' }]}>
              <Ionicons name="stats-chart" size={12} color="#60A5FA" /><Text style={[styles.overlayText, { color: '#60A5FA' }]}>{post.media.label}</Text>
            </View>
          )}
        </View>
      )}
      <View style={styles.actions}>
        <TouchableOpacity onPress={toggleLike} style={styles.actionItem}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={14} color={liked ? '#F472B6' : '#94A3B8'} />
          <Text style={[styles.actionText, { color: liked ? '#F472B6' : '#94A3B8' }]}>{likes}</Text>
        </TouchableOpacity>
        <Action icon="chatbubble" value={post.stats.comments} color="#94A3B8" />
        <Action icon="arrow-redo" value={post.stats.shares} color="#60A5FA" />
        <TouchableOpacity onPress={() => setBookmarked((v) => !v)} style={styles.actionItem}>
          <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={14} color={bookmarked ? '#F59E0B' : '#94A3B8'} />
        </TouchableOpacity>
        <TouchableOpacity style={{ marginLeft: 'auto' }} onPress={() => setReplyOpen((v) => !v)}>
          <Text style={{ color: '#00E5A8', fontWeight: '700' }}>{replyOpen ? 'Hide reply' : 'Reply'}</Text>
        </TouchableOpacity>
      </View>
      {replyOpen && (
        <View style={styles.replyRow}>
          <View style={[styles.avatar, { width: 22, height: 22, borderRadius: 11 }]} />
          <TextInput
            placeholder="Write a reply..."
            placeholderTextColor="#6B7280"
            style={styles.replyInput}
            value={replyText}
            onChangeText={setReplyText}
          />
          <TouchableOpacity onPress={() => { onReply(replyText); setReplyText(''); setReplyOpen(false); }}>
            <Text style={{ color: '#00E5A8', fontWeight: '800' }}>Send</Text>
          </TouchableOpacity>
        </View>
      )}
      {!!post.replies?.length && (
        <View style={styles.thread}>
          {post.replies!.map(r => (
            <View key={r.id} style={styles.replyItem}>
              <View style={styles.threadLine} />
              <View style={{ flex: 1 }}>
                <Text style={styles.replyAuthor}>{r.author} <Text style={styles.handle}>{r.handle}</Text></Text>
                <Text style={styles.replyText}>{r.text}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function Action({ icon, value, color }: { icon: React.ComponentProps<typeof Ionicons>['name']; value: number; color: string }) {
  return (
    <View style={styles.actionItem}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={[styles.actionText, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0E' },
  content: { padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 14,
  },
  cardTitle: { color: '#EDEFF2', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  body: { color: '#D7DBE0', fontSize: 14 },

  // Composer
  composeCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 14,
  },
  composeRow: { flexDirection: 'row', alignItems: 'flex-start' },
  input: { flex: 1, minHeight: 40, color: '#EDEFF2', paddingTop: 8 },
  composeActions: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  iconBtn: { flexDirection: 'row', alignItems: 'center' },
  attachText: { color: '#00E5A8', fontWeight: '700', marginLeft: 6 },
  postBtn: { backgroundColor: '#00E5A8', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  postBtnDisabled: { opacity: 0.4 },
  postBtnText: { color: '#08140f', fontWeight: '800' },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00E5A8',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  chipOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#00E5A8',
  },
  chipText: { color: '#08140f', fontWeight: '800', marginLeft: 6, fontSize: 12 },
  chipTextOutline: { color: '#00E5A8' },

  sectionTitle: { color: '#9BA1A6', fontSize: 13, marginBottom: 8, marginLeft: 2 },

  // Segmented control
  segment: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', padding: 6, borderRadius: 999, alignSelf: 'center', marginBottom: 12 },
  segBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 999 },
  segActive: { backgroundColor: '#00E5A8' },
  segText: { color: '#9BA1A6', fontWeight: '700' },
  segTextActive: { color: '#08140f', fontWeight: '900' },

  // Post
  postCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', marginRight: 10 },
  author: { color: '#EDEFF2', fontSize: 14, fontWeight: '700' },
  handle: { color: '#9BA1A6', fontWeight: '500' },
  postText: { color: '#D7DBE0', marginBottom: 10 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 },
  gridSingle: { marginBottom: 8 },
  gridItem: { position: 'relative', width: '49%', aspectRatio: 1, marginBottom: 8 },
  gridItemFull: { width: '100%', aspectRatio: 16/9 },
  gridImage: { width: '100%', height: '100%', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)' },
  removeImg: { position: 'absolute', top: 6, right: 6, backgroundColor: '#00E5A8', borderRadius: 10, padding: 4 },

  mediaBox: {
    height: 160,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 10,
    overflow: 'hidden',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    padding: 8,
  },
  overlayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,229,168,0.12)',
    borderColor: 'rgba(0,229,168,0.4)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  overlayText: { color: '#00E5A8', marginLeft: 6, fontSize: 12, fontWeight: '700' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  actionItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  actionText: { marginLeft: 6, fontWeight: '700', fontSize: 12 },

  // Thread
  replyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  replyInput: { flex: 1, color: '#EDEFF2', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  thread: { marginTop: 8 },
  replyItem: { flexDirection: 'row', gap: 8, marginTop: 8 },
  threadLine: { width: 2, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 2 },
  replyAuthor: { color: '#EDEFF2', fontWeight: '700' },
  replyText: { color: '#C8CFD6', marginTop: 2 },

  watchBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#00E5A8', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  watchText: { color: '#08140f', fontWeight: '800', marginLeft: 6 },

  tagWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  tagPill: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 10, marginRight: 8, marginBottom: 8 },
  tagText: { color: '#B6BDC5', fontWeight: '600', fontSize: 12 },
});
