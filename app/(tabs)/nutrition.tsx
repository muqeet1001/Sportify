import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type Macro = { label: 'Protein' | 'Carbs' | 'Fats'; value: number; target: number };
type LogItem = { meal: string; items: string; kcal: number; protein: number };
type NutritionJSON = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  items: string;
  fiber_g?: number;
  sugar_g?: number;
  sodium_mg?: number;
  healthScore?: number;
  benefits?: string[];
  concerns?: string[];
  recommendations?: string[];
};

export default function NutritionScreen() {
  const [calories, setCalories] = React.useState({ current: 1450, target: 2000 });
  const [macros, setMacros] = React.useState<Macro[]>([
    { label: 'Protein', value: 65, target: 120 },
    { label: 'Carbs', value: 180, target: 250 },
    { label: 'Fats', value: 40, target: 70 },
  ]);
  const [log, setLog] = React.useState<LogItem[]>([
    { meal: 'Breakfast', items: '2 Chapati + Dal', kcal: 320, protein: 12 },
    { meal: 'Lunch', items: 'Chicken Curry', kcal: 520, protein: 35 },
    { meal: 'Snack', items: 'Banana', kcal: 110, protein: 1 },
  ]);
  const [loading, setLoading] = React.useState(false);
  const [lastAnalysis, setLastAnalysis] = React.useState<NutritionJSON | null>(null);

  async function scanFoodImage() {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow photo library access.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, base64: true, quality: 0.7 });
      if (res.canceled || !res.assets?.[0]?.base64) return;
      const base64 = res.assets[0].base64!;
      setLoading(true);
      const nutrition = await analyzeWithPerplexity(base64);
      setLastAnalysis(nutrition);
      // Update UI
      setCalories((c) => ({ ...c, current: c.current + (nutrition.calories || 0) }));
      setMacros((m) => m.map((x) => {
        if (x.label === 'Protein') return { ...x, value: x.value + (nutrition.protein_g || 0) };
        if (x.label === 'Carbs') return { ...x, value: x.value + (nutrition.carbs_g || 0) };
        if (x.label === 'Fats') return { ...x, value: x.value + (nutrition.fats_g || 0) };
        return x;
      }));
      setLog((l) => [{ meal: 'Scanned', items: nutrition.items || 'Food', kcal: nutrition.calories || 0, protein: nutrition.protein_g || 0 }, ...l]);
    } catch (e) {
      console.error(e);
      Alert.alert('Scan failed', 'Could not analyze the image.');
    } finally {
      setLoading(false);
    }
  }

  async function scanFoodCamera() {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow camera access.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({ base64: true, quality: 0.7 });
      if (res.canceled || !res.assets?.[0]?.base64) return;
      const base64 = res.assets[0].base64!;
      setLoading(true);
      const nutrition = await analyzeWithPerplexity(base64);
      setLastAnalysis(nutrition);
      setCalories((c) => ({ ...c, current: c.current + (nutrition.calories || 0) }));
      setMacros((m) => m.map((x) => {
        if (x.label === 'Protein') return { ...x, value: x.value + (nutrition.protein_g || 0) };
        if (x.label === 'Carbs') return { ...x, value: x.value + (nutrition.carbs_g || 0) };
        if (x.label === 'Fats') return { ...x, value: x.value + (nutrition.fats_g || 0) };
        return x;
      }));
      setLog((l) => [{ meal: 'Scanned', items: nutrition.items || 'Food', kcal: nutrition.calories || 0, protein: nutrition.protein_g || 0 }, ...l]);
    } catch (e) {
      console.error(e);
      Alert.alert('Scan failed', 'Could not analyze the image.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Daily Nutrition */}
        <Card title="Your Daily Nutrition" icon="🥗">
          <Text style={styles.body}>Calories: {calories.current.toLocaleString()} / {calories.target.toLocaleString()} ✅</Text>
          <View style={{ height: 8 }} />
          {macros.map((m) => (
            <MacroRow key={m.label} label={m.label} value={m.value} target={m.target} />
          ))}
          <View style={{ height: 8 }} />
        </Card>

        {/* Add food */}
        <Card title="Add Food" icon="🥗">
          <View style={styles.row}>
            <Button text={loading ? 'Processing…' : 'Scan Food (Camera)'} onPress={scanFoodCamera} />
            <View style={{ width: 8 }} />
            <Button text={loading ? 'Processing…' : 'Upload Food (Gallery)'} variant="outline" onPress={scanFoodImage} />
          </View>
          {loading && (
            <View style={{ marginTop: 8 }}>
              <ActivityIndicator color="#00E5A8" />
            </View>
          )}
        </Card>

        {lastAnalysis && (
          <>
            <Card title={`Nutrition Facts ${lastAnalysis.items ? `– ${lastAnalysis.items}` : ''}`} icon="ℹ️">
              <Text style={styles.body}>Calories: {lastAnalysis.calories} kcal</Text>
              <View style={{ height: 6 }} />
              <Text style={styles.body}>Protein: {lastAnalysis.protein_g} g</Text>
              <Text style={styles.body}>Carbs: {lastAnalysis.carbs_g} g</Text>
              <Text style={styles.body}>Fat: {lastAnalysis.fats_g} g</Text>
              {typeof lastAnalysis.fiber_g === 'number' && (
                <Text style={styles.body}>Fiber: {lastAnalysis.fiber_g} g</Text>
              )}
              {typeof lastAnalysis.sugar_g === 'number' && (
                <Text style={styles.body}>Sugar: {lastAnalysis.sugar_g} g</Text>
              )}
              {typeof lastAnalysis.sodium_mg === 'number' && (
                <Text style={styles.body}>Sodium: {lastAnalysis.sodium_mg} mg</Text>
              )}
              {typeof lastAnalysis.healthScore === 'number' && (
                <>
                  <View style={{ height: 6 }} />
                  <Text style={styles.body}>Health score: {lastAnalysis.healthScore}/100</Text>
                </>
              )}
            </Card>

            {Array.isArray(lastAnalysis.benefits) && lastAnalysis.benefits.length > 0 && (
              <Card title="Pros (Benefits)" icon="✅">
                {lastAnalysis.benefits.map((b, i) => (
                  <Text key={`benefit-${i}`} style={styles.body}>• {b}</Text>
                ))}
              </Card>
            )}

            {Array.isArray(lastAnalysis.concerns) && lastAnalysis.concerns.length > 0 && (
              <Card title="Cons (Concerns)" icon="⚠️">
                {lastAnalysis.concerns.map((c, i) => (
                  <Text key={`concern-${i}`} style={styles.body}>• {c}</Text>
                ))}
              </Card>
            )}

            {Array.isArray(lastAnalysis.recommendations) && lastAnalysis.recommendations.length > 0 && (
              <Card title="Suggestions (Add/Adjust)" icon="🌿">
                {lastAnalysis.recommendations.map((r, i) => (
                  <Text key={`rec-${i}`} style={styles.body}>• {r}</Text>
                ))}
              </Card>
            )}
          </>
        )}

        {/* Today log */}
        <Card title="Today’s Log" icon="📒">
          {log.map((e, idx) => (
            <View key={idx} style={styles.logRow}>
              <Text style={styles.logDot}>•</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.logText}>{e.meal}: {e.items} → {e.kcal} cal, {e.protein}g protein</Text>
              </View>
            </View>
          ))}
          <Text style={styles.hint}>Snap your meal, AI detects calories & macros</Text>
        </Card>

        {/* Tip */}
        <Card title="Tip of the Day" icon="💡">
          <Text style={styles.body}>
            For athletes, protein after training helps repair and build muscles faster.
          </Text>
        </Card>

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

async function analyzeWithPerplexity(base64: string): Promise<NutritionJSON> {
  // Accept multiple env var names (and a possible malformed leading-space key)
  const apiKey = (
    process.env.EXPO_PUBLIC_PERPLEXITY_API_KEY ||
    process.env.PERPLEXITY_API_KEY ||
    (process.env as any)[' PERPLEXITY_API_KEY']
  )?.toString().trim();
  if (!apiKey) throw new Error('Missing EXPO_PUBLIC_PERPLEXITY_API_KEY');
  const url = 'https://api.perplexity.ai/chat/completions';
  const system = `You are a nutrition expert. Analyze the food and return ONLY valid JSON with this exact structure:\n{\n  \"foodName\": \"string\",\n  \"nutrition\": {\n    \"calories\": number,\n    \"protein\": number,\n    \"carbs\": number,\n    \"fat\": number,\n    \"fiber\": number,\n    \"sugar\": number,\n    \"sodium\": number\n  },\n  \"healthScore\": number,\n  \"benefits\": [\"string\"],\n  \"concerns\": [\"string\"],\n  \"recommendations\": [\"string\"]\n}`;
  const body = {
    model: 'sonar',
    messages: [
      { role: 'system', content: system },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Analyze this food image for detailed nutritional content and provide health insights.' },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}` } },
        ],
      },
    ],
    temperature: 0.2,
  } as any;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  const raw: string = json?.choices?.[0]?.message?.content ?? '';
  return coerceNutritionJSON(raw);
}

function coerceNutritionJSON(raw: string): NutritionJSON {
  try {
    // Extract JSON even if wrapped in code fences or extra prose
    const fence = raw.match(/```json([\s\S]*?)```/i);
    const braces = raw.match(/\{[\s\S]*\}/);
    const text = fence ? fence[1] : braces ? braces[0] : raw;
    const parsed = JSON.parse(text);

    // Support two shapes: flat keys or nested nutrition object
    if (parsed?.nutrition) {
      const n = parsed.nutrition;
      return {
        calories: Number(n.calories) || 0,
        protein_g: Number(n.protein) || 0,
        carbs_g: Number(n.carbs) || 0,
        fats_g: Number(n.fat) || 0,
        fiber_g: n.fiber != null ? Number(n.fiber) : undefined,
        sugar_g: n.sugar != null ? Number(n.sugar) : undefined,
        sodium_mg: n.sodium != null ? Number(n.sodium) : undefined,
        items: String(parsed.foodName || ''),
        healthScore: parsed.healthScore != null ? Number(parsed.healthScore) : undefined,
        benefits: Array.isArray(parsed.benefits) ? parsed.benefits.map(String) : undefined,
        concerns: Array.isArray(parsed.concerns) ? parsed.concerns.map(String) : undefined,
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.map(String) : undefined,
      };
    }

    return {
      calories: Number(parsed.calories) || 0,
      protein_g: Number(parsed.protein_g ?? parsed.protein) || 0,
      carbs_g: Number(parsed.carbs_g ?? parsed.carbs) || 0,
      fats_g: Number(parsed.fats_g ?? parsed.fat) || 0,
      fiber_g: parsed.fiber_g != null ? Number(parsed.fiber_g) : parsed.fiber != null ? Number(parsed.fiber) : undefined,
      sugar_g: parsed.sugar_g != null ? Number(parsed.sugar_g) : parsed.sugar != null ? Number(parsed.sugar) : undefined,
      sodium_mg: parsed.sodium_mg != null ? Number(parsed.sodium_mg) : parsed.sodium != null ? Number(parsed.sodium) : undefined,
      items: String(parsed.items || parsed.foodName || ''),
      healthScore: parsed.healthScore != null ? Number(parsed.healthScore) : undefined,
      benefits: Array.isArray(parsed.benefits) ? parsed.benefits.map(String) : undefined,
      concerns: Array.isArray(parsed.concerns) ? parsed.concerns.map(String) : undefined,
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.map(String) : undefined,
    };
  } catch {
    return { calories: 0, protein_g: 0, carbs_g: 0, fats_g: 0, items: '' };
  }
}

function Card({ title, children, icon }: { title: string; children: React.ReactNode; icon?: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{icon ? `${icon} ` : ''}{title}</Text>
      {children}
    </View>
  );
}

function MacroRow({ label, value, target }: { label: Macro['label']; value: number; target: number }) {
  const ratio = Math.min(1, value / target);
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={styles.body}>{label}: {value}g / {target}g</Text>
      <View style={styles.track}><View style={[styles.fill, { width: `${ratio * 100}%` }]} /></View>
    </View>
  );
}

function Button({ text, variant = 'solid' as 'solid' | 'outline', onPress }: { text: string; variant?: 'solid' | 'outline'; onPress?: () => void }) {
  const isOutline = variant === 'outline';
  return (
    <TouchableOpacity style={[styles.btn, isOutline && styles.btnOutline]} onPress={onPress}>
      <Text style={[styles.btnText, isOutline && styles.btnTextOutline]}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0E' },
  content: { padding: 18 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.10)',
    marginBottom: 18,
  },
  cardTitle: { color: '#EDEFF2', fontWeight: '800', fontSize: 18, marginBottom: 12 },
  body: { color: '#D7DBE0', fontSize: 15 },
  hint: { color: '#9BA1A6', fontSize: 13, marginTop: 8 },
  track: { height: 10, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginTop: 8 },
  fill: { height: '100%', backgroundColor: '#00E5A8' },
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { backgroundColor: '#00E5A8', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
  btnText: { color: '#0b1d16', fontWeight: '900' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#00E5A8' },
  btnTextOutline: { color: '#00E5A8' },
  logRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  logDot: { color: '#5E6570', fontSize: 18, marginRight: 6, lineHeight: 18 },
  logText: { color: '#D7DBE0', fontSize: 14 },
});
