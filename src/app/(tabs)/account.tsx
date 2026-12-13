import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { logoutUser } from '@/features/auth/authSlice';
import { toggleThemeMode } from '@/features/settings/themeSlice';
import { AppButton } from '@/shared/components/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function MyAccountScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const favouritesCount = useAppSelector((state) => state.favourites.items.length);
  const recipesCount = useAppSelector((state) => state.recipes.items.length);
  const { colors, mode, radii, spacing, typography } = useAppTheme();

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : 'RC';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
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
        <Text style={[typography.h1, { color: colors.textPrimary }]}>My Account</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Profile, preferences & session security
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          gap: spacing.lg,
          maxWidth: 640,
          width: '100%',
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.lg,
            },
          ]}
        >
          <View style={styles.profileTop}>
            {user?.image ? (
              <Image
                source={{ uri: user.image }}
                style={[styles.avatar, { borderRadius: radii.pill }]}
                contentFit="cover"
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
                ]}
              >
                <Text style={[typography.h2, { color: colors.primary }]}>{initials}</Text>
              </View>
            )}

            <View style={{ marginLeft: spacing.md, flex: 1 }}>
              <Text style={[typography.h2, { color: colors.textPrimary }]}>
                {user ? `${user.firstName} ${user.lastName}` : 'Rasa Chef'}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                @{user?.username ?? 'guest'}
              </Text>
              {user?.email ? (
                <Text
                  style={[
                    typography.caption,
                    { color: colors.textMuted, marginTop: 2 },
                  ]}
                >
                  {user.email}
                </Text>
              ) : null}
            </View>
          </View>

          <View
            style={[
              styles.securityBadge,
              {
                backgroundColor: colors.successSoft,
                borderRadius: radii.md,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
                marginTop: spacing.md,
              },
            ]}
          >
            <Feather name="shield" size={15} color={colors.success} />
            <Text
              style={[
                typography.caption,
                { color: colors.success, fontWeight: '600', marginLeft: spacing.xs },
              ]}
            >
              Session protected with device Keychain / Keystore
            </Text>
          </View>
        </View>

        <View style={[styles.statsRow, { gap: spacing.sm }]}>
          <Pressable
            onPress={() => router.replace('/(tabs)/favourites')}
            accessibilityRole="button"
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.md,
              },
            ]}
          >
            <Feather name="heart" size={20} color={colors.primary} />
            <Text
              style={[
                typography.h1,
                { color: colors.textPrimary, marginTop: spacing.xs },
              ]}
            >
              {favouritesCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Saved Favourites
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="button"
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.md,
              },
            ]}
          >
            <Feather name="book-open" size={20} color={colors.secondary} />
            <Text
              style={[
                typography.h1,
                { color: colors.textPrimary, marginTop: spacing.xs },
              ]}
            >
              {recipesCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Loaded Recipes
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.settingsCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
            },
          ]}
        >
          <View
            style={[
              styles.settingRow,
              { padding: spacing.md, borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: colors.primarySoft, borderRadius: radii.md },
                ]}
              >
                <Feather
                  name={mode === 'dark' ? 'moon' : 'sun'}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={{ marginLeft: spacing.sm }}>
                <Text style={[typography.bodyBold, { color: colors.textPrimary }]}>
                  Dark Mode
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Remembered across app restarts
                </Text>
              </View>
            </View>
            <Switch
              value={mode === 'dark'}
              onValueChange={() => {
                void dispatch(toggleThemeMode());
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              accessibilityLabel="Toggle dark mode"
            />
          </View>

          <Pressable
            onPress={() => router.replace('/(tabs)/favourites')}
            accessibilityRole="button"
            style={[styles.settingRow, { padding: spacing.md }]}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: colors.secondarySoft, borderRadius: radii.md },
                ]}
              >
                <Feather name="bookmark" size={18} color={colors.secondary} />
              </View>
              <View style={{ marginLeft: spacing.sm }}>
                <Text style={[typography.bodyBold, { color: colors.textPrimary }]}>
                  My Saved Recipes
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  View your bookmarked dishes
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        <AppButton
          title="Sign Out"
          icon="log-out"
          variant="outline"
          onPress={() => dispatch(logoutUser())}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  profileCard: {
    borderWidth: 1,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    minHeight: TOUCH_TARGET_MIN,
  },
  settingsCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    minHeight: TOUCH_TARGET_MIN + 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
