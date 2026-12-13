import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedFavouriteButton } from '@/features/favourites/components/AnimatedFavouriteButton';
import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import {
  clearRecipeDetail,
  loadRecipeDetail,
} from '@/features/recipes/recipesSlice';
import { AppButton } from '@/shared/components/AppButton';
import { ErrorState } from '@/shared/components/ErrorState';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';
import { isSafeHttpUrl } from '@/utils/url';

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const mealId = Array.isArray(id) ? id[0] : id;
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { colors, radii, spacing, typography } = useAppTheme();

  const { item: meal, isLoading, error } = useAppSelector(
    (state) => state.recipes.detail
  );
  const favourites = useAppSelector((state) => state.favourites.items);

  const isFavourite = useMemo(
    () => (mealId ? favourites.some((fav) => fav.id === mealId) : false),
    [favourites, mealId]
  );

  useEffect(() => {
    if (mealId) {
      dispatch(loadRecipeDetail(mealId));
    }
    return () => {
      dispatch(clearRecipeDetail());
    };
  }, [dispatch, mealId]);

  const handleToggleFavourite = () => {
    if (!meal) return;
    dispatch(
      toggleFavourite({
        id: meal.id,
        name: meal.name,
        thumbnail: meal.thumbnail,
        category: meal.category,
        area: meal.area,
        ingredientCount: meal.ingredients.length,
      })
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>
          Loading recipe...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !meal) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ padding: spacing.md }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[
              styles.circleBtn,
              { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>
        <ErrorState
          title="Recipe unavailable"
          message={error ?? 'Could not find this recipe.'}
          onRetry={mealId ? () => dispatch(loadRecipeDetail(mealId)) : undefined}
        />
      </SafeAreaView>
    );
  }

  const instructionParagraphs = meal.instructions
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: meal.thumbnail }}
            style={styles.heroImage}
            contentFit="cover"
            transition={250}
          />
          <SafeAreaView edges={['top']} style={styles.heroOverlay}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={[
                styles.circleBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </Pressable>

            <AnimatedFavouriteButton
              isFavourite={isFavourite}
              onPress={handleToggleFavourite}
            />
          </SafeAreaView>
        </View>

        <View
          style={[
            styles.body,
            {
              backgroundColor: colors.background,
              borderTopLeftRadius: radii.xl,
              borderTopRightRadius: radii.xl,
              marginTop: -24,
              padding: spacing.lg,
              paddingTop: spacing.xl,
            },
          ]}
        >
          <View style={[styles.badgeRow, { gap: spacing.xs }]}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.primarySoft,
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xxs + 1,
                },
              ]}
            >
              <Feather name="tag" size={13} color={colors.primary} />
              <Text
                style={[
                  typography.label,
                  { color: colors.primary, marginLeft: 5 },
                ]}
              >
                {meal.category}
              </Text>
            </View>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.secondarySoft,
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xxs + 1,
                },
              ]}
            >
              <Feather name="globe" size={13} color={colors.secondary} />
              <Text
                style={[
                  typography.label,
                  { color: colors.secondary, marginLeft: 5 },
                ]}
              >
                {meal.area}
              </Text>
            </View>
          </View>

          <Text
            style={[
              typography.h1,
              { color: colors.textPrimary, marginTop: spacing.sm },
            ]}
          >
            {meal.name}
          </Text>

          {meal.tags.length > 0 ? (
            <View style={[styles.tagsRow, { marginTop: spacing.xs, gap: spacing.xs }]}>
              {meal.tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radii.sm,
                    paddingHorizontal: spacing.xs,
                    paddingVertical: 3,
                  }}
                >
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.md,
                marginTop: spacing.lg,
              },
            ]}
          >
            <View style={[styles.sectionHeader, { marginBottom: spacing.sm }]}>
              <Feather name="shopping-bag" size={18} color={colors.primary} />
              <Text
                style={[
                  typography.h2,
                  { color: colors.textPrimary, marginLeft: spacing.xs },
                ]}
              >
                Ingredients ({meal.ingredients.length})
              </Text>
            </View>

            {meal.ingredients.map((item, idx) => (
              <View
                key={`${item.name}-${idx}`}
                style={[
                  styles.ingredientRow,
                  {
                    paddingVertical: spacing.xs + 2,
                    borderBottomColor: colors.border,
                    borderBottomWidth: idx === meal.ingredients.length - 1 ? 0 : 1,
                  },
                ]}
              >
                <Text style={[typography.bodyBold, { color: colors.textPrimary, flex: 1 }]}>
                  {item.name}
                </Text>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {item.measure || 'To taste'}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.md,
                marginTop: spacing.lg,
              },
            ]}
          >
            <View style={[styles.sectionHeader, { marginBottom: spacing.sm }]}>
              <Feather name="book-open" size={18} color={colors.primary} />
              <Text
                style={[
                  typography.h2,
                  { color: colors.textPrimary, marginLeft: spacing.xs },
                ]}
              >
                Instructions
              </Text>
            </View>

            <View style={{ gap: spacing.sm }}>
              {instructionParagraphs.map((step, index) => (
                <View key={index} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepBadge,
                      { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
                    ]}
                  >
                    <Text style={[typography.label, { color: colors.primary }]}>
                      {index + 1}
                    </Text>
                  </View>
                  <Text
                    style={[
                      typography.body,
                      { color: colors.textPrimary, flex: 1, marginLeft: spacing.sm },
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {isSafeHttpUrl(meal.youtubeUrl) ? (
            <AppButton
              title="Watch Video Tutorial"
              icon="play-circle"
              variant="outline"
              onPress={() => {
                if (isSafeHttpUrl(meal.youtubeUrl)) {
                  WebBrowser.openBrowserAsync(meal.youtubeUrl);
                }
              }}
              style={{ marginTop: spacing.lg }}
            />
          ) : null}

          {isSafeHttpUrl(meal.sourceUrl) ? (
            <AppButton
              title="View Original Recipe Source"
              icon="external-link"
              variant="secondary"
              onPress={() => {
                if (isSafeHttpUrl(meal.sourceUrl)) {
                  WebBrowser.openBrowserAsync(meal.sourceUrl);
                }
              }}
              style={{ marginTop: spacing.sm }}
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContainer: {
    width: '100%',
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  circleBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  body: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepBadge: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
