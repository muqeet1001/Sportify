import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, router } from 'expo-router';

const { width, height } = Dimensions.get('window');

const workoutData = {
  1: {
    title: 'Full Body Burn',
    duration: '45min',
    difficulty: 'Beginner',
    calories: '350-450',
    instructor: 'Sarah Johnson',
    description: 'A comprehensive full-body workout designed for beginners. This session focuses on building strength and endurance while improving overall fitness.',
    equipment: ['Dumbbells', 'Yoga Mat', 'Water Bottle'],
    exercises: [
      { name: 'Warm-up', duration: '5 min' },
      { name: 'Push-ups', duration: '3 sets × 12 reps' },
      { name: 'Squats', duration: '3 sets × 15 reps' },
      { name: 'Lunges', duration: '3 sets × 10 each leg' },
      { name: 'Plank', duration: '3 sets × 30 sec' },
      { name: 'Cool-down', duration: '5 min' },
    ],
  },
  2: {
    title: 'HIIT Training',
    duration: '30min',
    difficulty: 'Advanced',
    calories: '400-500',
    instructor: 'Mike Chen',
    description: 'High-intensity interval training that will push your limits and maximize calorie burn in a short time.',
    equipment: ['Timer', 'Yoga Mat'],
    exercises: [
      { name: 'Warm-up', duration: '3 min' },
      { name: 'Burpees', duration: '4 sets × 30 sec' },
      { name: 'Mountain Climbers', duration: '4 sets × 30 sec' },
      { name: 'Jump Squats', duration: '4 sets × 30 sec' },
      { name: 'High Knees', duration: '4 sets × 30 sec' },
      { name: 'Cool-down', duration: '3 min' },
    ],
  },
  3: {
    title: 'Core Strength',
    duration: '25min',
    difficulty: 'Intermediate',
    calories: '200-300',
    instructor: 'Emma Davis',
    description: 'Focus on building core strength and stability with targeted exercises for your abs, obliques, and lower back.',
    equipment: ['Yoga Mat', 'Resistance Band'],
    exercises: [
      { name: 'Warm-up', duration: '3 min' },
      { name: 'Crunches', duration: '3 sets × 20 reps' },
      { name: 'Russian Twists', duration: '3 sets × 15 each side' },
      { name: 'Dead Bug', duration: '3 sets × 10 each side' },
      { name: 'Side Plank', duration: '2 sets × 20 sec each side' },
      { name: 'Cool-down', duration: '2 min' },
    ],
  },
};

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const rawId = Array.isArray(id) ? id[0] : id;
  const numericId = Number(rawId);
  const workout = workoutData[numericId as 1 | 2 | 3];

  if (!workout) {
    return (
      <LinearGradient colors={['#0F0F23', '#1A1A3A']} style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Workout not found</Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return '#00FF88';
      case 'Intermediate': return '#FFD700';
      case 'Advanced': return '#FF6B35';
      default: return '#00FF88';
    }
  };

  return (
    <LinearGradient
      colors={['#0F0F23', '#1A1A3A']}
      style={styles.container}
    >
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        
        <View style={styles.heroContent}>
          <View style={styles.workoutImage}>
            <Text style={styles.workoutEmoji}>💪</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Workout Info */}
        <View style={styles.workoutInfo}>
          <Text style={styles.workoutTitle}>{workout.title}</Text>
          <View style={styles.workoutMeta}>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>⏱️</Text>
              <Text style={styles.metaText}>{workout.duration}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🔥</Text>
              <Text style={styles.metaText}>{workout.calories} cal</Text>
            </View>
            <View style={[styles.metaItem, styles.difficultyTag, { backgroundColor: getDifficultyColor(workout.difficulty) }]}>
              <Text style={[styles.metaText, { color: '#0F0F23' }]}>{workout.difficulty}</Text>
            </View>
          </View>
          
          <Text style={styles.instructor}>with {workout.instructor}</Text>
          <Text style={styles.description}>{workout.description}</Text>
        </View>

        {/* Program Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Program</Text>
          <View style={styles.programContainer}>
            {workout.exercises.map((exercise, index) => (
              <View key={index} style={styles.exerciseItem}>
                <View style={styles.exerciseNumber}>
                  <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.exerciseDetails}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exerciseDuration}>{exercise.duration}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Equipment Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Equipment Needed</Text>
          <View style={styles.equipmentList}>
            {workout.equipment.map((item, index) => (
              <View key={index} style={styles.equipmentItem}>
                <Text style={styles.equipmentIcon}>•</Text>
                <Text style={styles.equipmentText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Start Workout Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.startButton}>
          <Text style={styles.startButtonText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroSection: {
    height: height * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  heroContent: {
    alignItems: 'center',
  },
  workoutImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workoutEmoji: {
    fontSize: 50,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  workoutInfo: {
    marginBottom: 30,
  },
  workoutTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    textAlign: 'center',
  },
  workoutMeta: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    gap: 15,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  difficultyTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metaIcon: {
    fontSize: 16,
  },
  metaText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  instructor: {
    fontSize: 16,
    color: '#00FF88',
    textAlign: 'center',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  programContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  exerciseNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#00FF88',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  exerciseNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F0F23',
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  exerciseDuration: {
    fontSize: 14,
    color: '#888888',
  },
  equipmentList: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
  },
  equipmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  equipmentIcon: {
    fontSize: 16,
    color: '#00FF88',
    marginRight: 10,
  },
  equipmentText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  bottomSpace: {
    height: 100,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'rgba(15, 15, 35, 0.95)',
  },
  startButton: {
    backgroundColor: '#00FF88',
    borderRadius: 15,
    paddingVertical: 18,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F0F23',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#00FF88',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#0F0F23',
    fontWeight: '600',
  },
});