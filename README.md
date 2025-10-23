# AI Sports Trainer – Mobile

A modern, AI-assisted coaching app for multiple sports, built with Expo + React Native. It helps athletes practice smarter, get feedback, and stay motivated with community and nutrition features.

## Problem we’re solving
- Hard to get consistent, quality coaching and structured practice plans across sports.
- Athletes rarely receive timely, objective feedback on technique.
- Nutrition tracking is tedious; athletes need quick macro insights.
- Motivation drops without a community, trends, or progress visibility.

## Our solution
- Multi‑sport AI Coach: during signup users select their sport (e.g., cricket, football, basketball, running, etc.). Training plans, focus areas, and tips adapt accordingly.
- Train with Video: record live or upload for AI analysis; follow a daily plan and review session summaries and tips.
- Community like X: post with one image, reply in threads, like/bookmark, and browse Following/Trending.
- Nutrition (Food): log meals and quickly estimate macros by scanning a photo.
- Delightful UI: dark-green sports theme, animated footer, consistent cards and typography.

---

## Features

### Train
- AI Coach card with sport-specific focus area.
- Quick Start: Upload (from library) or Live (camera) for video capture.
- Today’s Plan checklist (warm-up, drills, skill tests) tailored to the selected sport.
- Live AI Coach banner (during session) and Session Summary metrics.
- Coach’s Suggestion for the next practice.

### Community
- Composer with text + single image preview.
- Posts use one image only (local assets under `assets/images`), no blank grid.
- Likes with live counter, bookmark toggle, replies (threads), segmented filter (Following/Trending).

### Food (Nutrition)
- Daily calories and macro progress bars.
- Add Food or “Scan Food Image →” using the Perplexity API to estimate macros from a photo.

### Navigation & UI
- Animated custom tab bar (icons + sliding highlight pill).
- Consistent modern cards, bigger readable typography like the Train section.

---

## Tech stack
- Expo SDK 54, React Native 0.81, React 19
- expo-router, react-navigation
- react-native-reanimated, gesture-handler, safe-area-context, screens
- expo-image-picker, expo-linear-gradient, @expo/vector-icons
- react-native-svg, react-native-chart-kit
- Optional AI: Perplexity API (for food image -> nutrition JSON)

---

## Getting started
1) Install dependencies
```bash
npm install
```

2) Configure environment variables (optional but recommended for Food scan)
- Create a `.env` file in the project root and add:
```
EXPO_PUBLIC_PERPLEXITY_API_KEY=your_api_key_here
```
- Any key prefixed with `EXPO_PUBLIC_` is available at runtime via `process.env`.

3) Start the app
```bash
npx expo start
```
Open on Android, iOS, or Web.

---

## Project structure (high level)
```
app/
  (auth)/            # login/signup
  (tabs)/            # Home, Food, Train, Community
  onboarding/        # onboarding flows (includes sport selection)
  workout/           # example dynamic route
components/
  navigation/        # AppHeader, CustomTabBar (animated)
assets/images/       # local sample images used by Community posts, icons, etc.
```

---

## Notable files
- `app/(tabs)/train.tsx` – full Train experience (quick actions, plan, summary; sport-aware focus areas).
- `app/(tabs)/community.tsx` – X-like feed with one image per post, threads, likes/bookmarks.
- `app/(tabs)/nutrition.tsx` – daily macros and food-image scanning.
- `app/onboarding/sport.tsx` – sport selection during signup/onboarding.
- `components/navigation/CustomTabBar.tsx` – animated footer with sliding indicator.

---

## Scripts
- `npm start` – Expo dev server
- `npm run android` / `npm run ios` / `npm run web`
- `npm run lint` – ESLint (Expo config)

---

## Notes & assumptions
- Video analysis in Train is currently simulated; wire up your backend/AI when ready.
- Food scanning uses Perplexity’s API. Ensure your key and billing are configured.
- Community seed images are local samples in `assets/images/`.

## Roadmap
- Real video analysis + pose/ball tracking
- Auth + profiles, media storage, and real feeds
- Push notifications and streaks
- Advanced nutrition planner and local database

## License
For educational/demo purposes.
