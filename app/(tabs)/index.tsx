import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

// Cricket-style Home inspired by the provided mock

export default function HomeScreen() {
  const progress = 0.65; // 65% complete

  const trainingTasks = [
    { label: 'Batting Drills', status: 'done' as const },
    { label: 'Bowling Drills', status: 'pending' as const },
    { label: 'Fielding Agility', status: 'pending' as const },
  ];

  const topPerformers = ['Muqeet', 'Aryan', 'You' ,'Bhavani'];

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginBottom: 12 }}>
          <Text style={{ color: '#9BA1A6', fontSize: 13 }}>Welcome,</Text>
          <Text style={{ color: '#EDEFF2', fontSize: 22, fontWeight: '800' }}>User</Text>
        </View>

        {/* Today's Training Progress */}
        <Card title="Today's Training Progress">
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(progress * 100)}% Complete</Text>

          <View style={styles.taskList}>
            {trainingTasks.map((t, i) => (
              <View key={i} style={styles.taskRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.taskLabel}>{t.label}</Text>
                <View style={{ flex: 1 }} />
                <StatusPill status={t.status} />
              </View>
            ))}
          </View>
        </Card>

        {/* AI Feedback */}
        <Card title="AI Feedback">
          <Text style={styles.body}>Your batting stance stability improved by 23%.</Text>
          <TouchableOpacity style={styles.cta} onPress={() => router.push('/train')}>
            <Text style={styles.ctaText}>View Detailed Feedback →</Text>
          </TouchableOpacity>
        </Card>

        {/* Top Performers */}
        <Card title="Top Performers in Your District this Week" icon="🏏">
          {topPerformers.map((name, i) => (
            <View key={name} style={styles.rankRow}>
              <Text style={styles.rankIndex}>{i + 1}.</Text>
              <Text style={styles.rankName}>
                {name} {name === 'You' ? '🥉' : ''}
              </Text>
            </View>
          ))}
        </Card>

        {/* Streak + Daily Challenge */}
        <Card title="Streak Tracker" icon="🔥">
          <Text style={styles.subtitle}>5 Days in a Row! Keep Going 🔥</Text>
          <Text style={styles.badge}>Reward: +100 points</Text>
          <View style={styles.hr} />
          <Text style={styles.sectionSmallTitle}>Daily Challenge</Text>
          <Text style={styles.body}>Complete 20 catches today</Text>
        </Card>

        {/* Eligibility / Talent Program */}
        <Card title="Eligible for: District Level Trials" icon="🎯">
          <Text style={styles.body}>Verified Tests: 4/10</Text>
          <Text style={styles.body}>Talent Program Status: In Review</Text>
        </Card>

        {/* Inspiration */}
        <Card title="Inspiration" icon="💬">
          <Text style={styles.body}>Pro Tip: Master the Straight Drive</Text>
        </Card>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function Card({ title, children, icon }: { title: string; children: React.ReactNode; icon?: string }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{icon ? `${icon} ` : ''}{title}</Text>
      </View>
      {children}
    </View>
  );
}

function StatusPill({ status }: { status: 'done' | 'pending' }) {
  const bg = status === 'done' ? 'rgba(0, 229, 168, 0.18)' : 'rgba(255, 191, 0, 0.18)';
  const fg = status === 'done' ? '#00E5A8' : '#FFBF00';
  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: fg }]}> 
      <Text style={[styles.pillText, { color: fg }]}>{status === 'done' ? 'Done' : 'Pending'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0E' },
  content: { paddingTop: 24, paddingHorizontal: 16, paddingBottom: 32 },


  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.10)',
    marginBottom: 18,
  },
  cardHeader: { marginBottom: 10 },
  cardTitle: { color: '#EDEFF2', fontSize: 18, fontWeight: '800' },

  progressBarTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00E5A8',
  },
  progressText: { color: '#9BA1A6', marginTop: 8, marginBottom: 6, fontSize: 13 },

  taskList: { marginTop: 8 },
  taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  bullet: { color: '#5E6570', fontSize: 18, marginRight: 8 },
  taskLabel: { color: '#D7DBE0', fontSize: 14 },

  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillText: { fontSize: 12, fontWeight: '600' },

  subtitle: { color: '#EDEFF2', fontSize: 16, fontWeight: '800', marginBottom: 8 },
  badge: { color: '#00E5A8', fontSize: 14, fontWeight: '700' },

  hr: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 12,
  },

  sectionSmallTitle: { color: '#EDEFF2', fontSize: 14, fontWeight: '700', marginBottom: 4 },

  rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rankIndex: { color: '#9BA1A6', width: 22, fontSize: 14 },
  rankName: { color: '#D7DBE0', fontSize: 14 },

  body: { color: '#A8AFB6', fontSize: 15 },
  cta: {
    marginTop: 12,
    paddingVertical: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(0,229,168,0.14)',
  },
  ctaText: { color: '#00E5A8', fontWeight: '800' },
});
