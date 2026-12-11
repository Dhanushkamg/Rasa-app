import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { logoutUser } from '@/features/auth/authSlice';
import { toggleThemeMode } from '@/features/settings/themeSlice';
import { EmptyState } from '@/shared/components/EmptyState';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { colors, mode, radii, spacing, typography } = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[typography.h1, { color: colors.textPrimary }]}>Rasa</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Hello, {user ? `${user.firstName} ${user.lastName}` : 'Chef'}
          </Text>
        </View>
        <Pressable
          onPress={() => dispatch(toggleThemeMode())}
          accessibilityRole="button"
          accessibilityLabel="Toggle dark mode"
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
          ]}
        >
          <Feather name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={colors.textPrimary} />
        </Pressable>
        <Pressable
          onPress={() => dispatch(logoutUser())}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          style={[
            styles.iconBtn,
            {
              backgroundColor: colors.dangerSoft,
              borderRadius: radii.pill,
              marginLeft: spacing.xs,
            },
          ]}
        >
          <Feather name="log-out" size={20} color={colors.danger} />
        </Pressable>
      </View>

      <EmptyState
        icon="book-open"
        title="Recipes Feed Coming Next"
        description="Authentication and session persistence are active. Next we will wire up TheMealDB categories and infinite scroll."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
