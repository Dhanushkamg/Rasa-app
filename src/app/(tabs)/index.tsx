import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Href, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import { CategoryPills } from '@/features/recipes/components/CategoryPills';
import { LoadingMoreFooter } from '@/features/recipes/components/LoadingMoreFooter';
import { RecipeCard } from '@/features/recipes/components/RecipeCard';
import { RecipeSkeletonList } from '@/features/recipes/components/RecipeSkeletonList';
import {
  loadInitialRecipes,
  loadMoreRecipes,
  loadRecipeCategories,
  refreshRecipes,
} from '@/features/recipes/recipesSlice';
import { MealSummary } from '@/features/recipes/types';
import { toggleThemeMode } from '@/features/settings/themeSlice';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;

  const user = useAppSelector((state) => state.auth.user);
  const {
    categories,
    selectedCategory,
    items,
    hasMore,
    isLoadingInitial,
    isLoadingMore,
    isRefreshing,
    error,
    loadMoreError,
  } = useAppSelector((state) => state.recipes);
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors, mode, radii, spacing, typography } = useAppTheme();

  const favouriteIds = useMemo(
    () => new Set(favourites.map((fav) => fav.id)),
    [favourites]
  );

  useEffect(() => {
    dispatch(loadRecipeCategories());
    dispatch(loadInitialRecipes(undefined));
  }, [dispatch]);

  const handleSelectCategory = useCallback(
    (category: string) => {
      if (category !== selectedCategory) {
        dispatch(loadInitialRecipes(category));
      }
    },
    [dispatch, selectedCategory]
  );

  const handleRefresh = useCallback(() => {
    dispatch(refreshRecipes());
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    dispatch(loadMoreRecipes());
  }, [dispatch]);

  const handleOpenRecipe = useCallback(
    (id: string) => {
      router.push({ pathname: '/recipe/[id]', params: { id } });
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: { item: MealSummary }) => (
      <View style={numColumns > 1 ? styles.gridItem : undefined}>
        <RecipeCard
          meal={item}
          isFavourite={favouriteIds.has(item.id)}
          onPress={() => handleOpenRecipe(item.id)}
          onToggleFavourite={() => dispatch(toggleFavourite(item))}
        />
      </View>
    ),
    [numColumns, favouriteIds, handleOpenRecipe, dispatch]
  );

  const renderContent = () => {
    if (isLoadingInitial && items.length === 0) {
      return <RecipeSkeletonList />;
    }

    if (error && items.length === 0) {
      return (
        <ErrorState
          title="Could not load recipes"
          message={error}
          onRetry={() => dispatch(loadInitialRecipes(selectedCategory))}
        />
      );
    }

    if (!isLoadingInitial && items.length === 0) {
      return (
        <EmptyState
          icon="book-open"
          title="No recipes found"
          description={`We could not find any recipes in ${selectedCategory}. Try another category.`}
          actionLabel="View All Recipes"
          onAction={() => dispatch(loadInitialRecipes('All'))}
        />
      );
    }

    return (
      <FlatList
        key={`recipes-grid-${numColumns}`}
        data={items}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xl,
          gap: spacing.md,
        }}
        columnWrapperStyle={numColumns > 1 ? { gap: spacing.md } : undefined}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListFooterComponent={
          <LoadingMoreFooter
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            itemCount={items.length}
            error={loadMoreError}
            onRetry={handleLoadMore}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    );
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
        <View style={styles.brandRow}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={[styles.headerLogo, { borderRadius: radii.md }]}
            contentFit="cover"
          />
          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>Rasa</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Hello, {user ? `${user.firstName} ${user.lastName}` : 'Chef'} · Discover dishes
            </Text>
          </View>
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
          <Feather
            name={mode === 'dark' ? 'sun' : 'moon'}
            size={20}
            color={colors.textPrimary}
          />
        </Pressable>
        <Pressable
          onPress={() => router.replace('/(tabs)/account' as Href)}
          accessibilityRole="button"
          accessibilityLabel="Open My Account"
          style={[
            styles.iconBtn,
            {
              backgroundColor: colors.primarySoft,
              borderRadius: radii.pill,
              marginLeft: spacing.xs,
            },
          ]}
        >
          <Feather name="user" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <CategoryPills
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <View style={styles.listContainer}>{renderContent()}</View>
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
  brandRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  iconBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    flex: 1,
  },
  gridItem: {
    flex: 1,
  },
});
