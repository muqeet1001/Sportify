import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');

const chartData = [
  { time: '9am', steps: 200, calories: 50 },
  { time: '12pm', steps: 800, calories: 180 },
  { time: '3pm', steps: 400, calories: 90 },
  { time: '6pm', steps: 600, calories: 140 },
  { time: '9pm', steps: 300, calories: 70 },
];

const activities = [
  { name: 'Walking', time: '2:30h', calories: 240 },
  { name: 'Running', time: '1:15h', calories: 380 },
  { name: 'Cycling', time: '45min', calories: 290 },
];

export default function ActivitiesScreen() {
  const percentage = 78;
  const radius = 80;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const maxSteps = Math.max(...chartData.map(d => d.steps));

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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Your Activities</Text>
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>22 23 24 25 26</Text>
          </View>
        </View>

        {/* Calories Circle */}
        <View style={styles.calorieSection}>
          <Text style={styles.calorieLabel}>Calories</Text>
          <Text style={styles.calorieCount}>1500 kcal</Text>
          <Text style={styles.weeklyText}>Weekly</Text>
          
          <View style={styles.circleContainer}>
            <Svg width={radius * 2} height={radius * 2}>
              <Circle
                stroke="#333333"
                fill="transparent"
                cx={radius}
                cy={radius}
                r={normalizedRadius}
                strokeWidth={strokeWidth}
              />
              <Circle
                stroke="#FF6B35"
                fill="transparent"
                cx={radius}
                cy={radius}
                r={normalizedRadius}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${radius} ${radius})`}
              />
            </Svg>
            <View style={styles.circleCenter}>
              <Text style={styles.percentageText}>{percentage}%</Text>
            </View>
          </View>
        </View>

        {/* Activity Chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Steps</Text>
            <Text style={styles.chartTitle}>Calories</Text>
          </View>
          
          <View style={styles.chartContainer}>
            <View style={styles.stepsChart}>
              <Text style={styles.chartValue}>2.3M</Text>
              <View style={styles.miniChart}>
                {chartData.map((item, index) => {
                  const height = (item.steps / maxSteps) * 40;
                  return (
                    <View key={index} style={styles.miniBar}>
                      <View style={[styles.miniBarFill, { height }]} />
                    </View>
                  );
                })}
              </View>
            </View>
            
            <View style={styles.caloriesChart}>
              <Text style={styles.chartValue}>1600</Text>
              <View style={styles.miniChart}>
                {chartData.map((item, index) => {
                  const height = (item.calories / 200) * 40;
                  return (
                    <View key={index} style={styles.miniBar}>
                      <View style={[styles.miniBarFill2, { height }]} />
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* Activity List */}
        <View style={styles.activityList}>
          <Text style={styles.activityTitle}>Today&apos;s Activities</Text>
          {activities.map((activity, index) => (
            <View key={index} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Text style={styles.activityEmoji}>🏃‍♂️</Text>
              </View>
              <View style={styles.activityDetails}>
                <Text style={styles.activityName}>{activity.name}</Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
              <Text style={styles.activityCalories}>{activity.calories} cal</Text>
            </View>
          ))}
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  dateContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  calorieSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  calorieLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  calorieCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  weeklyText: {
    fontSize: 14,
    color: '#888888',
    marginBottom: 30,
  },
  circleContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  chartSection: {
    marginBottom: 30,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
  },
  stepsChart: {
    alignItems: 'center',
    flex: 1,
  },
  caloriesChart: {
    alignItems: 'center',
    flex: 1,
  },
  chartValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  miniChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 50,
    gap: 4,
  },
  miniBar: {
    width: 8,
    height: 40,
    justifyContent: 'flex-end',
  },
  miniBarFill: {
    width: '100%',
    backgroundColor: '#00FF88',
    borderRadius: 2,
  },
  miniBarFill2: {
    width: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 2,
  },
  activityList: {
    marginBottom: 30,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityEmoji: {
    fontSize: 18,
  },
  activityDetails: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 14,
    color: '#888888',
  },
  activityCalories: {
    fontSize: 14,
    color: '#00FF88',
    fontWeight: '600',
  },
});