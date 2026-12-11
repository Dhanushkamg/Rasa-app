# Rasa — Food & Recipes Discovery App

**Course**: IN3210 Mobile Applications Development — Assignment 2  
**Index Number**: `234125B`  
**Domain**: Food & Recipes (`TheMealDB` API)  
**Twist**: Infinite Scroll (paged loading, `"Loading more"` indicator, pull-to-refresh, and duplicate prevention)  
**Bonus Feature**: Persisted Dark Mode toggle + `react-native-reanimated` spring heart animation  

---

## Features

- **Authentication & Secure Session**:
  - Login & Registration forms powered by `react-hook-form` + `zod` validation.
  - Authenticates via **DummyJSON** (`POST /auth/login`, `GET /auth/me`, simulated registration via `POST /users/add`).
  - Auth token and user session are stored securely in **iOS Keychain / Android Keystore** via `expo-secure-store` (never `AsyncStorage`).
- **Browse & Infinite Scroll (Twist)**:
  - Horizontal category filter pills (`All`, `Beef`, `Chicken`, `Dessert`, `Seafood`, etc.) loaded from TheMealDB (`categories.php`).
  - Paged infinite scroll (`PAGE_SIZE = 10`) with a `"Loading more recipes..."` footer indicator.
  - Pull-to-refresh (`RefreshControl`) resets and reloads the feed cleanly.
  - `Set<string>`-based `idMeal` deduplication + thunk `condition` guards prevent duplicate recipes and overlapping page fetches.
- **Recipe Details**:
  - Typed route `/recipe/[id]` receives only the `id` parameter and fetches full recipe details (`lookup.php?i=<id>`).
  - Displays hero image, category & cuisine badges, tags, structured ingredients + measurements, numbered instructions, and optional YouTube tutorial link.
- **Persistent Favourites & Dark Mode**:
  - Add/remove favourites from both the Discover feed and Details screen with a `react-native-reanimated` spring animation.
  - Favourites and Light/Dark mode preferences persist across app restarts via `@react-native-async-storage/async-storage`.

---

## Setup Steps

1. **Prerequisites**: Node.js >= 18, npm, and Expo Go (on iOS/Android) or an Android/iOS emulator.
2. **Install dependencies**:
   ```bash
   cd rasa-app
   npm install
   ```
3. **Start the Expo dev server**:
   ```bash
   npx expo start
   ```
   - Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go.
   - **Demo Login**: Tap *"Tap to fill demo user (emilys / emilyspass)"* on the Login screen or register a new account.
4. **Run Linter & Tests**:
   ```bash
   npm run lint
   npm test
   ```

---

## Architecture Overview

```text
src/
├── app/                     # Expo Router screens (thin route wrappers)
│   ├── _layout.tsx          # Root Redux Provider, session/theme/favourites hydration, auth gate
│   ├── (auth)/              # Login & Register stack
│   ├── (tabs)/              # Bottom tabs: Discover (index) & Favourites
│   └── recipe/[id].tsx      # Typed Recipe Details screen (receives id param)
├── features/
│   ├── auth/                # authSlice, authSchemas (Zod), types
│   ├── recipes/             # recipesSlice (pagination & deduplication), components, types
│   ├── favourites/          # favouritesSlice, AnimatedFavouriteButton
│   └── settings/            # themeSlice (persisted dark mode)
├── services/
│   ├── api/                 # apiClient, authApi (DummyJSON), mealDbApi (TheMealDB)
│   └── storage/             # secureStorage (expo-secure-store), localStorage (AsyncStorage)
├── shared/components/       # AppButton, AppTextInput, ErrorState, EmptyState
├── store/                   # Redux store & typed hooks
└── theme/                   # Centralized light/dark color tokens, spacing, typography
```

---

## State Management Choice

I chose **Redux Toolkit (`createSlice` + `createAsyncThunk`)** across `auth`, `recipes`, `favourites`, and `theme` slices:
- The Infinite Scroll twist requires explicit control over `pendingQueue`, `page`, `hasMore`, category-switch resets, pull-to-refresh replacement, and `idMeal` deduplication—which fits deterministic Redux reducers and thunk `condition` guards cleanly.
- Keeping async thunks and reducers isolated makes state transitions straightforward to unit test with Jest without needing a live network or UI mount.

---

## Key Decisions

1. **Paged Infinite Scroll over TheMealDB's Unpaginated `filter.php`**:
   TheMealDB returns all meal IDs for a category in one `filter.php?c=<category>` response without `?page=` parameters. Instead of faking pagination with local-only arrays, `recipesSlice` slices the raw ID list into pages of `10` (`PAGE_SIZE`) and enriches each page via `lookup.php?i=<id>` (`enrichMealSummariesBatch`) as the user scrolls. This triggers genuine async page loads, surfaces rich card metadata (cuisine area and ingredient count), and prevents duplicates using `deduplicateMeals` (`Set<string>`).
2. **Expo Router with Typed Routes & Declarative Auth Gate**:
   Using `expo-router` with `experiments.typedRoutes: true` guarantees compile-time safety when navigating to `/recipe/[id]` with `{ id }`. A single `useEffect` in `src/app/_layout.tsx` redirects unauthenticated users to `/(auth)/login` and authenticated users to `/(tabs)`, preventing back-button navigation back into auth screens after login.
3. **`expo-secure-store` for Tokens vs `AsyncStorage` for Preferences**:
   Following security best practices, DummyJSON access tokens and user session data are stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore), while non-sensitive favourites and theme preferences use `AsyncStorage` so they load fast and work out-of-the-box in Expo Go.

---

## Screenshots

> Add screenshots from your emulator/device before final submission:
> - `docs/screenshots/login.png` — Login Screen
> - `docs/screenshots/home.png` — Discover Screen (Infinite Scroll)
> - `docs/screenshots/details.png` — Recipe Details Screen
> - `docs/screenshots/favourites.png` — Favourites Tab
> - `docs/screenshots/dark-mode.png` — Dark Mode
