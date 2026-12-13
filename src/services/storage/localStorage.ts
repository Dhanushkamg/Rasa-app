import AsyncStorage from '@react-native-async-storage/async-storage';

import { ProfileExtras } from '@/features/auth/types';
import { RecipeCommunityData } from '@/features/community/types';
import { MealDetail, MealSummary } from '@/features/recipes/types';

const FAVOURITES_KEY = '@rasa/favourites_v1';
const THEME_MODE_KEY = '@rasa/theme_mode_v1';
const CUSTOM_RECIPES_KEY = '@rasa/custom_recipes_v1';
const COMMUNITY_KEY = '@rasa/community_v1';
const PROFILE_EXTRAS_KEY = '@rasa/profile_extras_v1';

export type ThemeMode = 'light' | 'dark';

export async function saveFavouritesToStorage(items: MealSummary[]): Promise<void> {
  await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(items));
}

export async function loadFavouritesFromStorage(): Promise<MealSummary[]> {
  const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MealSummary[]) : [];
  } catch {
    return [];
  }
}

export async function saveThemeModeToStorage(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_MODE_KEY, mode);
}

export async function loadThemeModeFromStorage(): Promise<ThemeMode | null> {
  const raw = await AsyncStorage.getItem(THEME_MODE_KEY);
  if (raw === 'light' || raw === 'dark') {
    return raw;
  }
  return null;
}

export async function saveCustomRecipesToStorage(recipes: MealDetail[]): Promise<void> {
  await AsyncStorage.setItem(CUSTOM_RECIPES_KEY, JSON.stringify(recipes));
}

export async function loadCustomRecipesFromStorage(): Promise<MealDetail[]> {
  const raw = await AsyncStorage.getItem(CUSTOM_RECIPES_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MealDetail[]) : [];
  } catch {
    return [];
  }
}

export async function saveCommunityToStorage(
  data: Record<string, RecipeCommunityData>
): Promise<void> {
  await AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(data));
}

export async function loadCommunityFromStorage(): Promise<
  Record<string, RecipeCommunityData>
> {
  const raw = await AsyncStorage.getItem(COMMUNITY_KEY);
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, RecipeCommunityData>)
      : {};
  } catch {
    return {};
  }
}

export async function saveProfileExtrasToStorage(extras: ProfileExtras): Promise<void> {
  await AsyncStorage.setItem(PROFILE_EXTRAS_KEY, JSON.stringify(extras));
}

export async function loadProfileExtrasFromStorage(): Promise<ProfileExtras> {
  const raw = await AsyncStorage.getItem(PROFILE_EXTRAS_KEY);
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ProfileExtras) : {};
  } catch {
    return {};
  }
}
