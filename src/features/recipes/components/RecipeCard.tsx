import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { AnimatedFavouriteButton } from '@/features/favourites/components/AnimatedFavouriteButton';
import { MealSummary } from '@/features/recipes/types';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';
import { getAreaFlag } from '@/utils/countryFlags';

interface RecipeCardProps {
  meal: MealSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  style?: ViewStyle;
}

export function RecipeCard({
  meal,
  isFavourite,
  onPress,
  onToggleFavourite,
  style,
}: RecipeCardProps) {
  const { colors, radii, spacing, typography } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open recipe ${meal.name}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          shadowColor: colors.shadow,
          opacity: pressed ? 0.94 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        style,
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: meal.thumbnail }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.imageScrim} />
        <View style={[styles.favOverlay, { top: spacing.sm, right: spacing.sm }]}>
          <AnimatedFavouriteButton
            isFavourite={isFavourite}
            onPress={onToggleFavourite}
            accessibilityLabel={
              isFavourite
                ? `Remove ${meal.name} from favourites`
                : `Save ${meal.name} to favourites`
            }
          />
        </View>
        {meal.category ? (
          <View
            style={[
              styles.categoryBadge,
              {
                backgroundColor: 'rgba(20, 17, 15, 0.78)',
                borderRadius: radii.pill,
                bottom: spacing.sm,
                left: spacing.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xxs + 2,
              },
            ]}
          >
            <Text style={[typography.label, { color: '#FFFFFF' }]}>
              {meal.category}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ padding: spacing.md }}>
        <Text
          numberOfLines={2}
          style={[typography.h3, { color: colors.textPrimary }]}
        >
          {meal.name}
        </Text>

        <View style={[styles.metaRow, { marginTop: spacing.xs }]}>
          {meal.area ? (
            <View
              style={[
                styles.metaPill,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.xs,
                  paddingVertical: 3,
                },
              ]}
            >
              <Text style={styles.flagText}>{getAreaFlag(meal.area)}</Text>
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginLeft: 5 },
                ]}
              >
                {meal.area}
              </Text>
            </View>
          ) : null}

          {typeof meal.ingredientCount === 'number' ? (
            <View
              style={[
                styles.metaPill,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.xs,
                  paddingVertical: 3,
                  marginLeft: meal.area ? spacing.xs : 0,
                },
              ]}
            >
              <Feather name="list" size={12} color={colors.secondary} />
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginLeft: 4 },
                ]}
              >
                {meal.ingredientCount} ingredients
              </Text>
            </View>
          ) : null}

          <View style={styles.chevronWrap}>
            <Feather name="arrow-up-right" size={16} color={colors.textMuted} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: TOUCH_TARGET_MIN,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },
  imageContainer: {
    width: '100%',
    height: 196,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  favOverlay: {
    position: 'absolute',
  },
  categoryBadge: {
    position: 'absolute',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagText: {
    fontSize: 13,
  },
  chevronWrap: {
    marginLeft: 'auto',
  },
});
