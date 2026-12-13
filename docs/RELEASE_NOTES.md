# Rasa v1.0.0 — Android Release

**Course**: IN3210 Mobile Applications Development — Assignment 2  
**Index Number**: `234125B`  
**Package ID**: `com.rasa.recipes`  
**Platform**: Android (Expo SDK 58 / React Native)

## Highlights
- **Authentication & Security**: DummyJSON login and registration with Zod validation; tokens stored securely in Android Keystore via `expo-secure-store`.
- **Discover & Infinite Scroll**: Browse recipes by category from TheMealDB with paged loading (`PAGE_SIZE = 10`), `"Loading more recipes..."` indicator, pull-to-refresh, and `Set`-based duplicate prevention.
- **Search, Country Flags & Details**: Debounced recipe search, country-of-origin flags, structured ingredients, interactive step-by-step cooking checklist, reactions, and comments.
- **Add Recipe & My Profile**: Create and publish custom recipes with dish photos, manage personal profile details and avatar, persist favourites across restarts, and toggle Dark Mode.

## Installation (Android)
1. Download `rasa-v1.0.0.apk` from the **Assets** section below.
2. Open the `.apk` file on your Android device (allow *"Install from unknown sources"* if prompted).
3. Launch **Rasa** and sign in using the **Quick Fill Demo Account (`emilys`)** button or register a new account.
