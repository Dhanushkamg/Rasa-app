import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import { RecipeCard } from '@/features/recipes/components/RecipeCard';
import { MealSummary } from '@/features/recipes/types';
import { EmptyState } from '@/shared/components/EmptyState';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export default function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;

  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors, spacing, typography } = useAppTheme();

  const renderItem = useCallback(
    ({ item }: { item: MealSummary }) => (
      <View style={numColumns > 1 ? styles.gridItem : undefined}>
        <RecipeCard
          meal={item}
          isFavourite
          onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: item.id } })}
          onToggleFavourite={() => dispatch(toggleFavourite(item))}
        />
      </View>
    ),
    [numColumns, router, dispatch]
  );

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
        <Text style={[typography.h1, { color: colors.textPrimary }]}>Favourites</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {favourites.length} {favourites.length === 1 ? 'saved recipe' : 'saved recipes'}
        </Text>
      </View>

      {favourites.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No Saved Favourites Yet"
          description="Tap the heart icon on any recipe to bookmark it here for quick access."
          actionLabel="Discover Recipes"
          onAction={() => router.replace('/(tabs)')}
        />
      ) : (
        <FlatList
          key={`favourites-grid-${numColumns}`}
          data={favourites}
          numColumns={numColumns}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            paddingBottom: spacing.xl,
            gap: spacing.md,
          }}
          columnWrapperStyle={numColumns > 1 ? { gap: spacing.md } : undefined}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  gridItem: {
    flex: 1,
  },
});
