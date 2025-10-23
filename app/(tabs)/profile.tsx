import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const profileData = {
  name: 'Diana Soe',
  email: 'diana.soe@email.com',
  age: 25,
  height: '5\'6"',
  weight: '60 kg',
  goal: 'Weight Loss',
};

const settingsOptions = [
  { id: 1, title: 'Notifications', type: 'switch', enabled: true },
  { id: 2, title: 'Dark Mode', type: 'switch', enabled: true },
  { id: 3, title: 'Privacy Settings', type: 'arrow' },
  { id: 4, title: 'Help & Support', type: 'arrow' },
  { id: 5, title: 'About', type: 'arrow' },
];

const achievements = [
  { id: 1, title: '30-Day Streak', icon: '🔥', unlocked: true },
  { id: 2, title: 'Marathon Runner', icon: '🏃‍♂️', unlocked: true },
  { id: 3, title: 'Early Bird', icon: '🌅', unlocked: false },
  { id: 4, title: 'Night Owl', icon: '🦉', unlocked: false },
];

export default function ProfileScreen() {
  const [settings, setSettings] = React.useState(
    settingsOptions.reduce((acc, option) => {
      if (option.type === 'switch') {
        acc[option.id] = option.enabled ?? false;
      }
      return acc;
    }, {} as Record<number, boolean>)
  );

  const toggleSetting = (id: number) => {
    setSettings(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <LinearGradient
      colors={['#0F0F23', '#1A1A3A']}
      style={styles.container}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profilePicture}>
            <Text style={styles.profileInitials}>DS</Text>
          </View>
          <Text style={styles.profileName}>{profileData.name}</Text>
          <Text style={styles.profileEmail}>{profileData.email}</Text>
          
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profileData.age}</Text>
            <Text style={styles.statLabel}>Age</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profileData.height}</Text>
            <Text style={styles.statLabel}>Height</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profileData.weight}</Text>
            <Text style={styles.statLabel}>Weight</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>Loss</Text>
            <Text style={styles.statLabel}>Goal</Text>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementGrid}>
            {achievements.map((achievement) => (
              <View 
                key={achievement.id}
                style={[
                  styles.achievementItem,
                  !achievement.unlocked && styles.achievementLocked
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <Text style={[
                  styles.achievementTitle,
                  !achievement.unlocked && styles.achievementTitleLocked
                ]}>
                  {achievement.title}
                </Text>
                {achievement.unlocked && (
                  <View style={styles.unlockedBadge}>
                    <Text style={styles.unlockedText}>✓</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {settingsOptions.map((option) => (
            <View key={option.id} style={styles.settingItem}>
              <Text style={styles.settingTitle}>{option.title}</Text>
              {option.type === 'switch' ? (
                <Switch
                  value={settings[option.id]}
                  onValueChange={() => toggleSetting(option.id)}
                  trackColor={{ false: '#333333', true: '#00FF88' }}
                  thumbColor={settings[option.id] ? '#FFFFFF' : '#888888'}
                />
              ) : (
                <Text style={styles.arrow}>→</Text>
              )}
            </View>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profilePicture: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00FF88',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileInitials: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F0F23',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  profileEmail: {
    fontSize: 16,
    color: '#888888',
    marginBottom: 20,
  },
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  achievementItem: {
    width: '47%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    position: 'relative',
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  achievementTitleLocked: {
    color: '#666666',
  },
  unlockedBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#00FF88',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockedText: {
    fontSize: 12,
    color: '#0F0F23',
    fontWeight: 'bold',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  settingTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  arrow: {
    fontSize: 18,
    color: '#666666',
  },
  logoutButton: {
    backgroundColor: '#FF4444',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});