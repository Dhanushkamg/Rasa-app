import recipesReducer, {
  ALL_CATEGORY,
  deduplicateMeals,
  loadInitialRecipes,
  loadMoreRecipes,
  refreshRecipes,
} from '@/features/recipes/recipesSlice';
import { MealSummary } from '@/features/recipes/types';

const makeMeal = (id: string, name = `Meal ${id}`): MealSummary => ({
  id,
  name,
  thumbnail: `https://example.com/${id}.jpg`,
  category: 'Chicken',
});

describe('deduplicateMeals', () => {
  it('prevents duplicate recipes when appending pages', () => {
    const existing = [makeMeal('1'), makeMeal('2')];
    const incoming = [makeMeal('2'), makeMeal('3'), makeMeal('1'), makeMeal('4')];

    const result = deduplicateMeals(existing, incoming);

    expect(result.map((m) => m.id)).toEqual(['1', '2', '3', '4']);
  });
});

describe('recipesSlice infinite scroll & pull-to-refresh', () => {
  const baseState = {
    categories: [],
    selectedCategory: ALL_CATEGORY,
    searchQuery: '',
    items: [],
    customRecipes: [],
    pendingQueue: [],
    page: 0,
    hasMore: true,
    isLoadingCategories: false,
    isLoadingInitial: false,
    isLoadingMore: false,
    isRefreshing: false,
    isSearching: false,
    error: null,
    loadMoreError: null,
    detail: { item: null, isLoading: false, error: null },
  };

  it('loads page 1 and sets hasMore when queue remains', () => {
    const firstPage = [makeMeal('1'), makeMeal('2')];
    const remainingQueue = [makeMeal('3'), makeMeal('4')];

    const state = recipesReducer(
      baseState,
      loadInitialRecipes.fulfilled(
        { category: 'Chicken', firstPage, remainingQueue },
        'req-1',
        'Chicken'
      )
    );

    expect(state.selectedCategory).toBe('Chicken');
    expect(state.page).toBe(1);
    expect(state.hasMore).toBe(true);
    expect(state.items).toHaveLength(2);
  });

  it('appends next page on loadMoreRecipes without duplicates', () => {
    const initialState = {
      ...baseState,
      items: [makeMeal('1'), makeMeal('2')],
      pendingQueue: [makeMeal('2'), makeMeal('3')],
      page: 1,
      hasMore: true,
    };

    const state = recipesReducer(
      initialState,
      loadMoreRecipes.fulfilled(
        { nextPage: [makeMeal('2'), makeMeal('3')], remainingQueue: [] },
        'req-2',
        undefined
      )
    );

    expect(state.page).toBe(2);
    expect(state.hasMore).toBe(false);
    expect(state.items.map((m) => m.id)).toEqual(['1', '2', '3']);
  });

  it('resets page to 1 and replaces items on pull-to-refresh', () => {
    const scrolledState = {
      ...baseState,
      items: [makeMeal('1'), makeMeal('2'), makeMeal('3')],
      page: 2,
      hasMore: false,
    };

    const state = recipesReducer(
      scrolledState,
      refreshRecipes.fulfilled(
        { firstPage: [makeMeal('10')], remainingQueue: [makeMeal('11')] },
        'req-3',
        undefined
      )
    );

    expect(state.page).toBe(1);
    expect(state.hasMore).toBe(true);
    expect(state.items.map((m) => m.id)).toEqual(['10']);
  });
});
