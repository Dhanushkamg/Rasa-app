import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  addRecipeComment,
  createEmptyCommunityEntry,
  toggleRecipeReaction,
} from '@/features/community/communitySlice';
import { ReactionType } from '@/features/community/types';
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
import { getAreaFlag } from '@/utils/countryFlags';
import { parseInstructionSteps } from '@/utils/recipeInstructions';
import { isSafeHttpUrl } from '@/utils/url';

const REACTION_OPTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'love', emoji: '❤️', label: 'Love' },
  { type: 'spicy', emoji: '🔥', label: 'Must Try' },
  { type: 'cooked', emoji: '👨‍🍳', label: 'Made It' },
];

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const mealId = Array.isArray(id) ? id[0] : id;
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { colors, radii, spacing, typography } = useAppTheme();

  const { user, profileExtras } = useAppSelector((state) => state.auth);
  const { item: meal, isLoading, error } = useAppSelector(
    (state) => state.recipes.detail
  );
  const favourites = useAppSelector((state) => state.favourites.items);
  const communityEntry = useAppSelector((state) =>
    mealId
      ? (state.community.byRecipeId[mealId] ?? createEmptyCommunityEntry())
      : createEmptyCommunityEntry()
  );

  const [completedByMeal, setCompletedByMeal] = useState<Record<string, number[]>>({});
  const [commentText, setCommentText] = useState('');

  const completedSteps = useMemo(
    () => (mealId ? (completedByMeal[mealId] ?? []) : []),
    [completedByMeal, mealId]
  );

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

  const instructionSteps = useMemo(
    () => parseInstructionSteps(meal?.instructions),
    [meal?.instructions]
  );

  const toggleStepCompleted = (index: number) => {
    if (!mealId) return;
    setCompletedByMeal((prev) => {
      const current = prev[mealId] ?? [];
      const next = current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index];
      return { ...prev, [mealId]: next };
    });
  };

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

  const handlePostComment = () => {
    const trimmed = commentText.trim();
    if (!trimmed || !mealId) return;

    const first = profileExtras.firstName || user?.firstName || 'Rasa';
    const last = profileExtras.lastName || user?.lastName || 'Chef';

    dispatch(
      addRecipeComment({
        recipeId: mealId,
        authorName: `${first} ${last}`.trim(),
        authorAvatar: profileExtras.avatarUri || user?.image,
        text: trimmed,
      })
    );
    setCommentText('');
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

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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
                    paddingVertical: spacing.xxs + 2,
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
                    paddingVertical: spacing.xxs + 2,
                  },
                ]}
              >
                <Text style={styles.flagEmoji}>{getAreaFlag(meal.area)}</Text>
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

            {/* Reactions Bar */}
            <View style={[styles.reactionsRow, { marginTop: spacing.md, gap: spacing.xs }]}>
              {REACTION_OPTIONS.map((option) => {
                const active = communityEntry.userReactions.includes(option.type);
                const count = communityEntry.reactions[option.type] ?? 0;

                return (
                  <Pressable
                    key={option.type}
                    onPress={() => {
                      if (mealId) {
                        dispatch(
                          toggleRecipeReaction({ recipeId: mealId, reaction: option.type })
                        );
                      }
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.reactionPill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radii.pill,
                        paddingHorizontal: spacing.sm,
                      },
                    ]}
                  >
                    <Text style={styles.reactionEmoji}>{option.emoji}</Text>
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: active ? colors.primary : colors.textPrimary,
                          fontWeight: active ? '700' : '600',
                          marginLeft: 5,
                        },
                      ]}
                    >
                      {option.label}
                      {count > 0 ? ` (${count})` : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Ingredients */}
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

            {/* Step-by-step Instructions */}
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
              <View style={[styles.stepsHeaderRow, { marginBottom: spacing.sm }]}>
                <View style={styles.sectionHeader}>
                  <Feather name="book-open" size={18} color={colors.primary} />
                  <Text
                    style={[
                      typography.h2,
                      { color: colors.textPrimary, marginLeft: spacing.xs },
                    ]}
                  >
                    Step-by-Step Method
                  </Text>
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {completedSteps.length}/{instructionSteps.length} done
                </Text>
              </View>

              <Text
                style={[
                  typography.caption,
                  { color: colors.textMuted, marginBottom: spacing.md },
                ]}
              >
                Tap any step to check it off as you cook
              </Text>

              <View style={{ gap: spacing.sm }}>
                {instructionSteps.map((step, index) => {
                  const isDone = completedSteps.includes(index);
                  return (
                    <Pressable
                      key={index}
                      onPress={() => toggleStepCompleted(index)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isDone }}
                      style={[
                        styles.stepCard,
                        {
                          backgroundColor: isDone ? colors.successSoft : colors.background,
                          borderColor: isDone ? colors.success : colors.border,
                          borderRadius: radii.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <View style={styles.stepTopRow}>
                        <View
                          style={[
                            styles.stepBadge,
                            {
                              backgroundColor: isDone ? colors.success : colors.primarySoft,
                              borderRadius: radii.pill,
                            },
                          ]}
                        >
                          {isDone ? (
                            <Feather name="check" size={13} color="#FFFFFF" />
                          ) : (
                            <Text style={[typography.label, { color: colors.primary }]}>
                              {index + 1}
                            </Text>
                          )}
                        </View>
                        <Text
                          style={[
                            typography.label,
                            {
                              color: isDone ? colors.success : colors.primary,
                              marginLeft: spacing.xs,
                            },
                          ]}
                        >
                          STEP {index + 1}
                        </Text>
                      </View>
                      <Text
                        style={[
                          typography.body,
                          {
                            color: colors.textPrimary,
                            marginTop: spacing.xs,
                            textDecorationLine: isDone ? 'line-through' : 'none',
                            opacity: isDone ? 0.75 : 1,
                          },
                        ]}
                      >
                        {step}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* External Media Links */}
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

            {/* Community Comments */}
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
                <Feather name="message-circle" size={18} color={colors.primary} />
                <Text
                  style={[
                    typography.h2,
                    { color: colors.textPrimary, marginLeft: spacing.xs },
                  ]}
                >
                  Comments ({communityEntry.comments.length})
                </Text>
              </View>

              <View style={[styles.commentComposer, { gap: spacing.xs }]}>
                <TextInput
                  value={commentText}
                  onChangeText={setCommentText}
                  placeholder="Share a cooking tip or review..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  style={[
                    typography.body,
                    styles.commentInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                      color: colors.textPrimary,
                      padding: spacing.sm,
                    },
                  ]}
                />
                <Pressable
                  onPress={handlePostComment}
                  disabled={!commentText.trim()}
                  accessibilityRole="button"
                  accessibilityLabel="Post comment"
                  style={[
                    styles.postCommentBtn,
                    {
                      backgroundColor: commentText.trim()
                        ? colors.primary
                        : colors.surfaceMuted,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <Feather
                    name="send"
                    size={18}
                    color={commentText.trim() ? colors.onPrimary : colors.textMuted}
                  />
                </Pressable>
              </View>

              {communityEntry.comments.length === 0 ? (
                <Text
                  style={[
                    typography.caption,
                    { color: colors.textMuted, marginTop: spacing.md },
                  ]}
                >
                  No comments yet. Be the first to share your thoughts!
                </Text>
              ) : (
                <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                  {communityEntry.comments.map((comment) => (
                    <View
                      key={comment.id}
                      style={[
                        styles.commentItem,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                          borderRadius: radii.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <View style={styles.commentHeader}>
                        <Text style={[typography.bodyBold, { color: colors.textPrimary }]}>
                          {comment.authorName}
                        </Text>
                        <Text style={[typography.caption, { color: colors.textMuted }]}>
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text
                        style={[
                          typography.body,
                          { color: colors.textSecondary, marginTop: 4 },
                        ]}
                      >
                        {comment.text}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  flagEmoji: {
    fontSize: 14,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  reactionPill: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  reactionEmoji: {
    fontSize: 15,
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepCard: {
    borderWidth: 1,
  },
  stepTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBadge: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  commentInput: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    maxHeight: 100,
    borderWidth: 1,
  },
  postCommentBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentItem: {
    borderWidth: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
