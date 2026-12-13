import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { logoutUser, updateProfileExtras } from '@/features/auth/authSlice';
import { toggleThemeMode } from '@/features/settings/themeSlice';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextInput } from '@/shared/components/AppTextInput';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function MyProfileScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, profileExtras } = useAppSelector((state) => state.auth);
  const favouritesCount = useAppSelector((state) => state.favourites.items.length);
  const customRecipesCount = useAppSelector((state) => state.recipes.customRecipes.length);
  const { colors, mode, radii, spacing, typography } = useAppTheme();

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(
    profileExtras.firstName ?? user?.firstName ?? ''
  );
  const [lastName, setLastName] = useState(
    profileExtras.lastName ?? user?.lastName ?? ''
  );
  const [bio, setBio] = useState(profileExtras.bio ?? '');
  const [location, setLocation] = useState(profileExtras.location ?? '');
  const [favouriteCuisine, setFavouriteCuisine] = useState(
    profileExtras.favouriteCuisine ?? ''
  );
  const [dietaryPreference, setDietaryPreference] = useState(
    profileExtras.dietaryPreference ?? ''
  );

  const toggleEditMode = () => {
    if (!isEditing) {
      setFirstName(profileExtras.firstName ?? user?.firstName ?? '');
      setLastName(profileExtras.lastName ?? user?.lastName ?? '');
      setBio(profileExtras.bio ?? '');
      setLocation(profileExtras.location ?? '');
      setFavouriteCuisine(profileExtras.favouriteCuisine ?? '');
      setDietaryPreference(profileExtras.dietaryPreference ?? '');
    }
    setIsEditing((prev) => !prev);
  };

  const displayFirst = profileExtras.firstName || user?.firstName || 'Rasa';
  const displayLast = profileExtras.lastName || user?.lastName || 'Chef';
  const avatarUri = profileExtras.avatarUri || user?.image;
  const initials = `${displayFirst.charAt(0)}${displayLast.charAt(0)}`.toUpperCase();

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library access in settings to upload a profile picture.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      await dispatch(updateProfileExtras({ avatarUri: result.assets[0].uri }));
    }
  };

  const handleSaveDetails = async () => {
    await dispatch(
      updateProfileExtras({
        firstName: firstName.trim() || user?.firstName,
        lastName: lastName.trim() || user?.lastName,
        bio: bio.trim(),
        location: location.trim(),
        favouriteCuisine: favouriteCuisine.trim(),
        dietaryPreference: dietaryPreference.trim(),
      })
    );
    setIsEditing(false);
    Alert.alert('Profile Updated', 'Your personal details have been saved.');
  };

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
        <View style={{ flex: 1 }}>
          <Text style={[typography.h1, { color: colors.textPrimary }]}>My Profile</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Personal details, photo & app preferences
          </Text>
        </View>
        <Pressable
          onPress={toggleEditMode}
          accessibilityRole="button"
          accessibilityLabel={isEditing ? 'Cancel editing' : 'Edit profile details'}
          style={[
            styles.editBtn,
            {
              backgroundColor: isEditing ? colors.primarySoft : colors.surfaceMuted,
              borderRadius: radii.pill,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          <Feather
            name={isEditing ? 'x' : 'edit-2'}
            size={15}
            color={isEditing ? colors.primary : colors.textPrimary}
          />
          <Text
            style={[
              typography.label,
              {
                color: isEditing ? colors.primary : colors.textPrimary,
                marginLeft: 6,
              },
            ]}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: spacing.lg,
            gap: spacing.lg,
            maxWidth: 640,
            width: '100%',
            alignSelf: 'center',
          }}
          keyboardShouldPersistTaps="handled"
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
              <Pressable
                onPress={handlePickAvatar}
                accessibilityRole="button"
                accessibilityLabel="Upload profile picture"
                style={styles.avatarWrap}
              >
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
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
                <View
                  style={[
                    styles.cameraBadge,
                    {
                      backgroundColor: colors.primary,
                      borderColor: colors.surface,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Feather name="camera" size={13} color={colors.onPrimary} />
                </View>
              </Pressable>

              <View style={{ marginLeft: spacing.md, flex: 1 }}>
                <Text style={[typography.h2, { color: colors.textPrimary }]}>
                  {displayFirst} {displayLast}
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

            {profileExtras.bio ? (
              <Text
                style={[
                  typography.body,
                  { color: colors.textSecondary, marginTop: spacing.md },
                ]}
              >
                {profileExtras.bio}
              </Text>
            ) : null}

            <View style={[styles.detailChipsRow, { marginTop: spacing.md, gap: spacing.xs }]}>
              {profileExtras.location ? (
                <View
                  style={[
                    styles.detailChip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: radii.pill,
                      paddingHorizontal: spacing.sm,
                    },
                  ]}
                >
                  <Feather name="map-pin" size={12} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, marginLeft: 5 }]}>
                    {profileExtras.location}
                  </Text>
                </View>
              ) : null}
              {profileExtras.favouriteCuisine ? (
                <View
                  style={[
                    styles.detailChip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: radii.pill,
                      paddingHorizontal: spacing.sm,
                    },
                  ]}
                >
                  <Feather name="award" size={12} color={colors.secondary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, marginLeft: 5 }]}>
                    Loves {profileExtras.favouriteCuisine}
                  </Text>
                </View>
              ) : null}
              {profileExtras.dietaryPreference ? (
                <View
                  style={[
                    styles.detailChip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: radii.pill,
                      paddingHorizontal: spacing.sm,
                    },
                  ]}
                >
                  <Feather name="check-circle" size={12} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, marginLeft: 5 }]}>
                    {profileExtras.dietaryPreference}
                  </Text>
                </View>
              ) : null}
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

          {isEditing ? (
            <View
              style={[
                styles.profileCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  padding: spacing.lg,
                  gap: spacing.md,
                },
              ]}
            >
              <Text style={[typography.h3, { color: colors.textPrimary }]}>
                Edit Personal Details
              </Text>

              <View style={styles.nameRow}>
                <View style={{ flex: 1 }}>
                  <AppTextInput
                    label="First Name"
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="First name"
                  />
                </View>
                <View style={{ width: spacing.sm }} />
                <View style={{ flex: 1 }}>
                  <AppTextInput
                    label="Last Name"
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Last name"
                  />
                </View>
              </View>

              <AppTextInput
                label="Cooking Bio"
                icon="edit-3"
                value={bio}
                onChangeText={setBio}
                placeholder="e.g. Home cook exploring spice-rich curries"
              />

              <AppTextInput
                label="Location / Country"
                icon="map-pin"
                value={location}
                onChangeText={setLocation}
                placeholder="e.g. Colombo, Sri Lanka"
              />

              <AppTextInput
                label="Favourite Cuisine"
                icon="globe"
                value={favouriteCuisine}
                onChangeText={setFavouriteCuisine}
                placeholder="e.g. Italian, Sri Lankan, Japanese"
              />

              <AppTextInput
                label="Dietary Preference"
                icon="sliders"
                value={dietaryPreference}
                onChangeText={setDietaryPreference}
                placeholder="e.g. Vegetarian, Pescatarian, No restrictions"
              />

              <AppButton
                title="Save Profile Details"
                icon="check"
                onPress={handleSaveDetails}
              />
            </View>
          ) : null}

          <View style={[styles.statsRow, { gap: spacing.sm }]}>
            <Pressable
              onPress={() => router.replace('/(tabs)/favourites' as Href)}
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
              onPress={() => router.replace('/(tabs)/create' as Href)}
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
              <Feather name="plus-circle" size={20} color={colors.secondary} />
              <Text
                style={[
                  typography.h1,
                  { color: colors.textPrimary, marginTop: spacing.xs },
                ]}
              >
                {customRecipesCount}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                My Recipes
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
              onPress={handlePickAvatar}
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
                  <Feather name="image" size={18} color={colors.secondary} />
                </View>
                <View style={{ marginLeft: spacing.sm }}>
                  <Text style={[typography.bodyBold, { color: colors.textPrimary }]}>
                    Change Profile Picture
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Choose a photo from your gallery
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
      </KeyboardAvoidingView>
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
  editBtn: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileCard: {
    borderWidth: 1,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
  },
  avatarFallback: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailChip: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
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
