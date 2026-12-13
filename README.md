# Rasa — Food & Recipes Discovery App

**Course**: IN3210 Mobile Applications Development — Assignment 2  
**Index Number**: `234125B`  
**Domain**: Food & Recipes (`TheMealDB` API)  
**Twist**: Infinite Scroll (paged loading, `"Loading more"` indicator, pull-to-refresh, and duplicate prevention)  
**Bonus Features**: Persisted Dark Mode toggle, `react-native-reanimated` spring heart animation, and React Native Testing Library component tests  

---

## Features

- **Authentication & Secure Session**:
  - Login & Registration forms powered by `react-hook-form` + `zod` validation.
  - Authenticates via **DummyJSON** (`POST /auth/login`, `GET /auth/me`, simulated registration via `POST /users/add`).
  - Auth token and user session are stored securely in **iOS Keychain / Android Keystore** via `expo-secure-store` (never `AsyncStorage`).
  - Logout clears the session; expired/invalid tokens (`401`/`403`) clear cached credentials automatically.
- **Discover, Search & Infinite Scroll (Twist)**:
  - Debounced recipe search (`GET /search.php?s=`) combined with local custom recipes.
  - Horizontal category filter pills (`All`, `Beef`, `Chicken`, `Dessert`, `Seafood`, etc.) loaded from TheMealDB (`categories.php`).
  - Quick actions: **Surprise Me** (`random.php`), **Add Recipe**, and **Saved** count.
  - Recipe cards display high-resolution photos, category badges, **country-of-origin flags**, and ingredient counts.
  - Paged infinite scroll (`PAGE_SIZE = 10`) with a `"Loading more recipes..."` footer indicator (and inline retry on error).
  - Pull-to-refresh (`RefreshControl`) resets and reloads the feed cleanly.
  - `Set<string>`-based `idMeal` deduplication + thunk `condition` guards prevent duplicate recipes and overlapping page fetches.
- **Recipe Details**:
  - Typed route `/recipe/[id]` receives only the `id` parameter and fetches full recipe details (`lookup.php?i=<id>`).
  - Displays hero image, category & country-flag badges, tags, structured ingredients + measurements, interactive **step-by-step cook-along checklist**, reactions (`Love`, `Must Try`, `Made It`), community comments, and safe external YouTube/Source links.
- **Add Recipe Portal**:
  - Dedicated **Add Recipe** tab (`create.tsx`) allowing users to upload a dish photo (`expo-image-picker`), select category & origin country, add dynamic ingredient rows, and publish step-by-step instructions.
- **Persistent Favourites & My Profile**:
  - Add/remove favourites from both the Discover feed and Details screen with a `react-native-reanimated` spring animation.
  - **My Profile** tab (`account.tsx`) lets users upload a custom profile picture, edit personal details (name, bio, location, favourite cuisine, dietary preference), toggle **Dark Mode**, and sign out.
  - Favourites, custom recipes, reactions/comments, profile details, and Dark Mode preferences persist across app restarts via `@react-native-async-storage/async-storage`.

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
   - **Demo Login**: Tap *"Quick Fill Demo Account (emilys)"* on the Login screen or register a new account.
4. **Run Typecheck, Linter & Tests**:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   ```
5. **Build Android APK (EAS Build)**:
   ```bash
   npx eas-cli login
   npm run build:apk
   ```

---

## Architecture Overview

```text
src/
├── app/                     # Expo Router screens (thin route wrappers)
│   ├── _layout.tsx          # Root Redux Provider, session/theme/favourites hydration, auth gate
│   ├── (auth)/              # Login & Register stack
│   ├── (tabs)/              # Bottom tabs: Discover, Favourites, Add Recipe, My Profile
│   └── recipe/[id].tsx      # Typed Recipe Details screen (receives id param)
├── features/
│   ├── auth/                # authSlice, authSchemas (Zod), types
│   ├── recipes/             # recipesSlice (pagination & deduplication), components, types
│   ├── favourites/          # favouritesSlice, AnimatedFavouriteButton
│   ├── community/           # communitySlice (reactions & comments), types
│   └── settings/            # themeSlice (persisted dark mode)
├── services/
│   ├── api/                 # apiClient, authApi (DummyJSON), mealDbApi (TheMealDB)
│   └── storage/             # secureStorage (expo-secure-store), localStorage (AsyncStorage)
├── shared/components/       # AppButton, AppTextInput, ErrorState, EmptyState
├── store/                   # Redux store & typed hooks
├── theme/                   # Centralized light/dark color tokens, spacing, typography
└── utils/                   # countryFlags, recipeInstructions, url safety validator
```

---

## State Management Choice

I chose **Redux Toolkit (`createSlice` + `createAsyncThunk`)** across `auth`, `recipes`, `favourites`, `community`, and `theme` slices:
- The Infinite Scroll twist requires explicit control over `pendingQueue`, `page`, `hasMore`, category-switch resets, pull-to-refresh replacement, and `idMeal` deduplication—which fits deterministic Redux reducers and thunk `condition` guards cleanly.
- Keeping async thunks and reducers isolated makes state transitions straightforward to unit test with Jest without needing a live network or UI mount (8 test suites, 22 passing tests).

---

## Key Decisions

1. **Paged Infinite Scroll over TheMealDB's Unpaginated `filter.php`**:
   TheMealDB returns all meal IDs for a category in one `filter.php?c=<category>` response without `?page=` parameters. Instead of faking pagination with local-only arrays, `recipesSlice` slices the raw ID list into pages of `10` (`PAGE_SIZE`) and enriches each page via `lookup.php?i=<id>` (`enrichMealSummariesBatch`) as the user scrolls. This triggers genuine async page loads, surfaces rich card metadata (cuisine area, origin flag, and ingredient count), and prevents duplicates using `deduplicateMeals` (`Set<string>`).
2. **Expo Router with Typed Routes & Declarative Auth Gate**:
   Using `expo-router` with `experiments.typedRoutes: true` guarantees compile-time safety when navigating to `/recipe/[id]` with `{ id }`. A single `useEffect` in `src/app/_layout.tsx` redirects unauthenticated users to `/(auth)/login` and authenticated users to `/(tabs)`, preventing back-button navigation back into auth screens after login.
3. **`expo-secure-store` for Tokens vs `AsyncStorage` for Preferences**:
   Following security best practices, DummyJSON access tokens and user session data are stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore), while non-sensitive favourites, custom recipes, community comments, profile extras, and theme preferences use `AsyncStorage` so they load fast and work out-of-the-box in Expo Go.

---

## Screenshots

| Login | Discover (Light) | Infinite Scroll (`Loading more`) |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/photo_1_2026-12-13_13-49-22.jpg) | ![Discover](docs/screenshots/photo_2_2026-12-13_13-49-22.jpg) | ![Infinite Scroll](docs/screenshots/photo_7_2026-12-13_13-49-22.jpg) |

| Recipe Details & Reactions | Step-by-Step Instructions | Comments & External Links |
| :---: | :---: | :---: |
| ![Details](docs/screenshots/photo_3_2026-12-13_13-49-22.jpg) | ![Steps](docs/screenshots/photo_4_2026-12-13_13-49-22.jpg) | ![Comments](docs/screenshots/photo_5_2026-12-13_13-49-22.jpg) |

| Favourites | My Profile (Light) | My Profile (Dark) |
| :---: | :---: | :---: |
| ![Favourites](docs/screenshots/photo_6_2026-12-13_13-49-22.jpg) | ![Profile Light](docs/screenshots/photo_8_2026-12-13_13-49-22.jpg) | ![Profile Dark](docs/screenshots/photo_9_2026-12-13_13-49-22.jpg) |

| Discover (Dark) | Recipe Details (Dark) |
| :---: | :---: |
| ![Discover Dark](docs/screenshots/photo_10_2026-12-13_13-49-22.jpg) | ![Details Dark](docs/screenshots/photo_11_2026-12-13_13-49-22.jpg) |
