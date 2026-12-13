import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';

import { hydrateProfileExtras, restoreAuthSession } from '@/features/auth/authSlice';
import { hydrateCommunity } from '@/features/community/communitySlice';
import { hydrateFavourites } from '@/features/favourites/favouritesSlice';
import { hydrateCustomRecipes } from '@/features/recipes/recipesSlice';
import { hydrateThemeMode } from '@/features/settings/themeSlice';
import { store } from '@/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
  const { hydrated: themeHydrated } = useAppSelector((state) => state.theme);
  const { hydrated: favsHydrated } = useAppSelector((state) => state.favourites);
  const { colors, mode } = useAppTheme();

  useEffect(() => {
    dispatch(restoreAuthSession());
    dispatch(hydrateProfileExtras());
    dispatch(hydrateThemeMode());
    dispatch(hydrateFavourites());
    dispatch(hydrateCustomRecipes());
    dispatch(hydrateCommunity());
  }, [dispatch]);

  useEffect(() => {
    if (!isRestoring && themeHydrated && favsHydrated) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isRestoring, themeHydrated, favsHydrated]);

  useEffect(() => {
    if (isRestoring) {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isRestoring, segments, router]);

  if (isRestoring) {
    return (
      <View style={[styles.splashFallback, { backgroundColor: colors.background }]}>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="recipe/[id]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}

const styles = StyleSheet.create({
  splashFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
