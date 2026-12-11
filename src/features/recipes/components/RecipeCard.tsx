import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { AnimatedFavouriteButton } from '@/features/favourites/components/AnimatedFavouriteButton';
import { MealSummary } from '@/features/recipes/types';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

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
          opacity: pressed ? 0.94 : 1,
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
                backgroundColor: colors.surface,
                borderRadius: radii.pill,
                bottom: spacing.sm,
                left: spacing.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xxs + 1,
              },
            ]}
          >
            <Text style={[typography.label, { color: colors.primary }]}>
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
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={13} color={colors.textSecondary} />
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginLeft: 4 },
                ]}
              >
                {meal.area}
              </Text>
            </View>
          ) : null}

          {typeof meal.ingredientCount === 'number' ? (
            <View style={[styles.metaItem, { marginLeft: meal.area ? spacing.md : 0 }]}>
              <Feather name="list" size={13} color={colors.textSecondary} />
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
            <Feather name="chevron-right" size={16} color={colors.textMuted} />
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
  },
  imageContainer: {
    width: '100%',
    height: 184,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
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
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chevronWrap: {
    marginLeft: 'auto',
  },
});
