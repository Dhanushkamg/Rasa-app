import AsyncStorage from '@react-native-async-storage/async-storage';

import { MealSummary } from '@/features/recipes/types';

const FAVOURITES_KEY = '@rasa/favourites_v1';
const THEME_MODE_KEY = '@rasa/theme_mode_v1';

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
