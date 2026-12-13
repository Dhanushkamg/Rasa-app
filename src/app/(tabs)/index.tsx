import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Href, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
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
  ALL_CATEGORY,
  loadInitialRecipes,
  loadMoreRecipes,
  loadRecipeCategories,
  refreshRecipes,
  searchRecipes,
  setSearchQuery,
} from '@/features/recipes/recipesSlice';
import { MealSummary } from '@/features/recipes/types';
import { toggleThemeMode } from '@/features/settings/themeSlice';
import { fetchRandomMeal } from '@/services/api/mealDbApi';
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

  const { user, profileExtras } = useAppSelector((state) => state.auth);
  const {
    categories,
    selectedCategory,
    searchQuery,
    items,
    hasMore,
    isLoadingInitial,
    isLoadingMore,
    isRefreshing,
    isSearching,
    error,
    loadMoreError,
  } = useAppSelector((state) => state.recipes);
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors, mode, radii, spacing, typography } = useAppTheme();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isLoadingRandom, setIsLoadingRandom] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const favouriteIds = useMemo(
    () => new Set(favourites.map((fav) => fav.id)),
    [favourites]
  );

  const displayName =
    profileExtras.firstName || user?.firstName || 'Chef';
  const avatarUri = profileExtras.avatarUri || user?.image;

  useEffect(() => {
    dispatch(loadRecipeCategories());
    dispatch(loadInitialRecipes(undefined));
  }, [dispatch]);

  const handleSearchChange = useCallback(
    (text: string) => {
      setLocalSearch(text);
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }

      searchDebounceRef.current = setTimeout(() => {
        const trimmed = text.trim();
        if (trimmed.length === 0) {
          dispatch(setSearchQuery(''));
          dispatch(loadInitialRecipes(selectedCategory));
        } else {
          dispatch(searchRecipes(trimmed));
        }
      }, 400);
    },
    [dispatch, selectedCategory]
  );

  const handleClearSearch = useCallback(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    setLocalSearch('');
    dispatch(setSearchQuery(''));
    dispatch(loadInitialRecipes(selectedCategory));
  }, [dispatch, selectedCategory]);

  const handleSelectCategory = useCallback(
    (category: string) => {
      if (localSearch.trim().length > 0) {
        setLocalSearch('');
        dispatch(setSearchQuery(''));
      }
      if (category !== selectedCategory || searchQuery) {
        dispatch(loadInitialRecipes(category));
      }
    },
    [dispatch, localSearch, searchQuery, selectedCategory]
  );

  const handleSurpriseMe = useCallback(async () => {
    if (isLoadingRandom) return;
    setIsLoadingRandom(true);
    try {
      const randomMeal = await fetchRandomMeal();
      if (randomMeal) {
        router.push({ pathname: '/recipe/[id]', params: { id: randomMeal.id } });
      }
    } finally {
      setIsLoadingRandom(false);
    }
  }, [isLoadingRandom, router]);

  const handleRefresh = useCallback(() => {
    if (searchQuery) {
      dispatch(searchRecipes(searchQuery));
    } else {
      dispatch(refreshRecipes());
    }
  }, [dispatch, searchQuery]);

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

  const listHeader = useMemo(
    () => (
      <View style={{ gap: spacing.sm, marginBottom: spacing.xs }}>
        <View style={[styles.quickActionsRow, { gap: spacing.xs }]}>
          <Pressable
            onPress={handleSurpriseMe}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.quickActionCard,
              {
                backgroundColor: pressed ? colors.primarySoft : colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
                paddingHorizontal: spacing.sm,
              },
            ]}
          >
            {isLoadingRandom ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Feather name="shuffle" size={16} color={colors.primary} />
            )}
            <Text
              style={[
                typography.label,
                { color: colors.textPrimary, marginLeft: 6 },
              ]}
            >
              Surprise Me
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace('/(tabs)/create' as Href)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.quickActionCard,
              {
                backgroundColor: pressed ? colors.secondarySoft : colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
                paddingHorizontal: spacing.sm,
              },
            ]}
          >
            <Feather name="plus-circle" size={16} color={colors.secondary} />
            <Text
              style={[
                typography.label,
                { color: colors.textPrimary, marginLeft: 6 },
              ]}
            >
              Add Recipe
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace('/(tabs)/favourites' as Href)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.quickActionCard,
              {
                backgroundColor: pressed ? colors.primarySoft : colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
                paddingHorizontal: spacing.sm,
              },
            ]}
          >
            <Feather name="heart" size={16} color={colors.primary} />
            <Text
              style={[
                typography.label,
                { color: colors.textPrimary, marginLeft: 6 },
              ]}
            >
              Saved ({favourites.length})
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={[typography.h3, { color: colors.textPrimary }]}>
            {searchQuery
              ? `Results for "${searchQuery}"`
              : selectedCategory === ALL_CATEGORY
                ? 'Explore World Recipes'
                : `${selectedCategory} Recipes`}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {items.length} shown
          </Text>
        </View>
      </View>
    ),
    [
      spacing,
      colors,
      radii,
      typography,
      handleSurpriseMe,
      isLoadingRandom,
      router,
      favourites.length,
      searchQuery,
      selectedCategory,
      items.length,
    ]
  );

  const renderContent = () => {
    if ((isLoadingInitial || isSearching) && items.length === 0) {
      return <RecipeSkeletonList />;
    }

    if (error && items.length === 0) {
      return (
        <ErrorState
          title="Could not load recipes"
          message={error}
          onRetry={() =>
            searchQuery
              ? dispatch(searchRecipes(searchQuery))
              : dispatch(loadInitialRecipes(selectedCategory))
          }
        />
      );
    }

    if (!isLoadingInitial && !isSearching && items.length === 0) {
      return (
        <EmptyState
          icon={searchQuery ? 'search' : 'book-open'}
          title={searchQuery ? 'No matching recipes' : 'No recipes found'}
          description={
            searchQuery
              ? `No recipes matched "${searchQuery}". Try another dish name or ingredient.`
              : `We could not find any recipes in ${selectedCategory}. Try another category.`
          }
          actionLabel={searchQuery ? 'Clear Search' : 'View All Recipes'}
          onAction={
            searchQuery
              ? handleClearSearch
              : () => dispatch(loadInitialRecipes(ALL_CATEGORY))
          }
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
        ListHeaderComponent={listHeader}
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
              Hello, {displayName} · What are we cooking?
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
          accessibilityLabel="Open My Profile"
          style={[
            styles.iconBtn,
            {
              backgroundColor: colors.primarySoft,
              borderRadius: radii.pill,
              marginLeft: spacing.xs,
              overflow: 'hidden',
            },
          ]}
        >
          {avatarUri ? (
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatarThumb}
              contentFit="cover"
            />
          ) : (
            <Feather name="user" size={20} color={colors.primary} />
          )}
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              paddingLeft: spacing.md,
              paddingRight: spacing.xs,
            },
          ]}
        >
          <Feather name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={localSearch}
            onChangeText={handleSearchChange}
            placeholder="Search recipes by name (e.g. Pasta, Curry)..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={[
              typography.body,
              styles.searchInput,
              { color: colors.textPrimary, marginLeft: spacing.xs },
            ]}
          />
          {isSearching ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 12 }} />
          ) : localSearch.length > 0 ? (
            <Pressable
              onPress={handleClearSearch}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={styles.clearSearchBtn}
            >
              <Feather name="x" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <CategoryPills
        categories={categories}
        selectedCategory={searchQuery ? '' : selectedCategory}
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
  avatarThumb: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
  },
  searchBar: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  clearSearchBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  quickActionCard: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  listContainer: {
    flex: 1,
  },
  gridItem: {
    flex: 1,
  },
});
