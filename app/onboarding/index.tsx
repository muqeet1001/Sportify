import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

type StepInput = { key: 'name' | 'age' | 'height' | 'weight' | 'location' | 'language'; title: string; type: 'input'; placeholder: string; extra?: string };
type StepChoice = { key: 'gender'; title: string; type: 'choice' };
type Step = Readonly<StepInput | StepChoice>;

const stepsDef: ReadonlyArray<Step> = [
  { key: 'name', title: 'Full Name', type: 'input', placeholder: 'Your name' },
  { key: 'age', title: 'Age', type: 'input', placeholder: 'e.g. 24' },
  { key: 'gender', title: 'Gender', type: 'choice' },
  { key: 'height', title: 'Height', type: 'input', placeholder: 'e.g. 175 cm', extra: 'cm / ft' },
  { key: 'weight', title: 'Weight', type: 'input', placeholder: 'e.g. 70 kg', extra: 'kg / lbs' },
  { key: 'location', title: 'Location', type: 'input', placeholder: 'City, Country', extra: 'Auto-detect' },
  { key: 'language', title: 'Language', type: 'input', placeholder: 'e.g. English' },
];

type Profile = {
  name?: string;
  age?: string;
  gender?: 'male' | 'female' | 'other';
  height?: string;
  weight?: string;
  location?: string;
  language?: string;
};

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Profile>({});
  const progress = useSharedValue(0);

  const onNext = async () => {
    if (step < stepsDef.length - 1) {
      setStep((s) => s + 1);
      progress.value = withTiming((step + 1) / (stepsDef.length - 1), { duration: 400, easing: Easing.out(Easing.quad) });
    } else {
      // Save pending profile and go to sport selection
      await AsyncStorage.setItem('pendingProfile', JSON.stringify(data));
      router.replace('/onboarding/sport' as any);
    }
  };
  const onBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
      progress.value = withTiming((step - 1) / (stepsDef.length - 1), { duration: 300, easing: Easing.out(Easing.quad) });
    }
  };

  const translateStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(-step * width, { duration: 420, easing: Easing.out(Easing.cubic) }) }],
  }));
  const progressStyle = useAnimatedStyle(() => ({ width: withTiming((width - 80) * progress.value, { duration: 300 }) }));

  const setField = (key: keyof Profile, value: string | Profile['gender']) => setData({ ...data, [key]: value as any });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#08140f', '#0b1d16', '#0e261c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject} />

      <View style={styles.wrapper}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onBack} disabled={step === 0}>
            <Text style={[styles.navText, step === 0 && { opacity: 0.4 }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.stepText}>{step + 1} / {stepsDef.length}</Text>
        </View>

        <View style={styles.sliderMask}>
          <Animated.View style={[styles.slidesRow, translateStyle]}>
            {stepsDef.map((s) => (
              <View key={s.key} style={styles.slide}>
                <Text style={styles.label}>{s.title}</Text>
                {s.type === 'choice' ? (
                  <View style={styles.choicesRow}>
                    <TouchableOpacity style={[styles.choiceBtn, data.gender === 'male' && styles.choiceSelected]} onPress={() => setField('gender', 'male')}>
                      <Text style={styles.choiceText}>♂</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.choiceBtn, data.gender === 'female' && styles.choiceSelected]} onPress={() => setField('gender', 'female')}>
                      <Text style={styles.choiceText}>♀</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.choiceBtn, data.gender === 'other' && styles.choiceSelected]} onPress={() => setField('gender', 'other')}>
                      <Text style={styles.choiceText}>⚧</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <TextInput
                      placeholder={s.placeholder}
                      placeholderTextColor="#7A8A84"
                      value={(data as any)[s.key] ?? ''}
                      onChangeText={(t) => setField(s.key as keyof Profile, t)}
                      keyboardType={s.key === 'age' ? 'numeric' : 'default'}
                      style={styles.input}
                    />
                    {s.extra && <Text style={styles.hint}>{s.extra}</Text>}
                  </>
                )}
              </View>
            ))}
          </Animated.View>
        </View>

        <View style={styles.progressBarOuter}>
          <Animated.View style={[styles.progressBarInner, progressStyle]} />
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={onNext}>
          <LinearGradient colors={['#00FF88', '#00C27A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtnBg}>
            <Text style={styles.primaryBtnText}>{step === stepsDef.length - 1 ? 'Finish' : 'Continue →'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  wrapper: { flex: 1, paddingTop: 40, alignItems: 'center', justifyContent: 'center' },
  headerRow: { width, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  navText: { color: '#9EF6CB', fontWeight: '700' },
  stepText: { color: '#7A8A84', fontWeight: '600' },
  sliderMask: { width, overflow: 'hidden', flex: 1 },
  slidesRow: { flexDirection: 'row', width: width * stepsDef.length },
  slide: { width, paddingHorizontal: 30, alignItems: 'center', justifyContent: 'center', gap: 12, transform: [{ translateY: -24 }] },
  label: { fontSize: 20, color: '#E9FDF3', fontWeight: '800', letterSpacing: 1 },
  input: { width: width - 60, backgroundColor: 'rgba(0,0,0,0.28)', color: '#E9FDF3', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  hint: { marginTop: 6, color: '#93A69F' },
  choicesRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  choiceBtn: { width: 56, height: 56, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,255,136,0.25)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(14,38,28,0.5)' },
  choiceSelected: { borderColor: '#00FF88', backgroundColor: 'rgba(0,255,136,0.18)' },
  choiceText: { fontSize: 22, color: '#E9FDF3' },
  progressBarOuter: { width: width - 80, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', marginBottom: 20, alignSelf: 'center' },
  progressBarInner: { height: '100%', backgroundColor: '#00FF88', borderRadius: 3 },
  primaryBtn: { borderRadius: 12, overflow: 'hidden', alignSelf: 'center', marginBottom: 40 },
  primaryBtnBg: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12 },
  primaryBtnText: { color: '#0b1d16', fontWeight: '900', letterSpacing: 1 },
});