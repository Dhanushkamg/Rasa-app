import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  enrichMealSummariesBatch,
  fetchCategories,
  fetchMealById,
  fetchMealsByCategory,
  searchMealsByName,
} from '@/services/api/mealDbApi';
import {
  loadCustomRecipesFromStorage,
  saveCustomRecipesToStorage,
} from '@/services/storage/localStorage';
import { MealCategory, MealDetail, MealSummary } from './types';

export const PAGE_SIZE = 10;
export const ALL_CATEGORY = 'All';

export interface RecipesState {
  categories: MealCategory[];
  selectedCategory: string;
  searchQuery: string;
  items: MealSummary[];
  customRecipes: MealDetail[];
  pendingQueue: MealSummary[];
  page: number;
  hasMore: boolean;
  isLoadingCategories: boolean;
  isLoadingInitial: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isSearching: boolean;
  error: string | null;
  loadMoreError: string | null;
  detail: {
    item: MealDetail | null;
    isLoading: boolean;
    error: string | null;
  };
}

const initialState: RecipesState = {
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
  detail: {
    item: null,
    isLoading: false,
    error: null,
  },
};

export function mealDetailToSummary(detail: MealDetail): MealSummary {
  return {
    id: detail.id,
    name: detail.name,
    thumbnail: detail.thumbnail,
    category: detail.category,
    area: detail.area,
    ingredientCount: detail.ingredients.length,
  };
}

/**
 * Deduplicates meal summaries by `id` while preserving insertion order.
 */
export function deduplicateMeals(
  existing: MealSummary[],
  incoming: MealSummary[]
): MealSummary[] {
  const seen = new Set(existing.map((m) => m.id));
  const merged = [...existing];

  for (const meal of incoming) {
    if (!seen.has(meal.id)) {
      seen.add(meal.id);
      merged.push(meal);
    }
  }

  return merged;
}

async function fetchRawQueueForCategory(
  category: string,
  categories: MealCategory[]
): Promise<MealSummary[]> {
  if (category !== ALL_CATEGORY) {
    return fetchMealsByCategory(category);
  }

  const targetCategories =
    categories.length > 0
      ? categories.slice(0, 6).map((c) => c.name)
      : ['Beef', 'Chicken', 'Dessert', 'Pasta', 'Seafood', 'Vegetarian'];

  const results = await Promise.allSettled(
    targetCategories.map((cat) => fetchMealsByCategory(cat))
  );

  const buckets = results
    .filter((r): r is PromiseFulfilledResult<MealSummary[]> => r.status === 'fulfilled')
    .map((r) => r.value);

  if (buckets.length === 0) {
    const firstRejected = results.find(
      (r): r is PromiseRejectedResult => r.status === 'rejected'
    );
    if (firstRejected) {
      throw firstRejected.reason instanceof Error
        ? firstRejected.reason
        : new Error('Failed to load recipes.');
    }
  }

  const interleaved: MealSummary[] = [];
  const seen = new Set<string>();
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));

  for (let i = 0; i < maxLen; i += 1) {
    for (const bucket of buckets) {
      const meal = bucket[i];
      if (meal && !seen.has(meal.id)) {
        seen.add(meal.id);
        interleaved.push(meal);
      }
    }
  }

  return interleaved;
}

function getMatchingCustomSummaries(
  customRecipes: MealDetail[],
  category: string
): MealSummary[] {
  return customRecipes
    .filter((r) => category === ALL_CATEGORY || r.category === category)
    .map(mealDetailToSummary);
}

export const hydrateCustomRecipes = createAsyncThunk('recipes/hydrateCustom', async () => {
  return loadCustomRecipesFromStorage();
});

export const addCustomRecipe = createAsyncThunk<
  MealDetail[],
  Omit<MealDetail, 'id'>,
  { state: { recipes: RecipesState } }
>('recipes/addCustom', async (draft, { getState }) => {
  const newRecipe: MealDetail = {
    ...draft,
    id: `custom-${Date.now()}`,
  };
  const nextCustom = [newRecipe, ...getState().recipes.customRecipes];
  await saveCustomRecipesToStorage(nextCustom);
  return nextCustom;
});

export const loadRecipeCategories = createAsyncThunk(
  'recipes/loadCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCategories();
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to load categories.'
      );
    }
  }
);

export const loadInitialRecipes = createAsyncThunk<
  {
    category: string;
    firstPage: MealSummary[];
    remainingQueue: MealSummary[];
  },
  string | undefined,
  { state: { recipes: RecipesState }; rejectValue: string }
>('recipes/loadInitial', async (categoryArg, { getState, rejectWithValue }) => {
  try {
    const state = getState().recipes;
    const category = categoryArg ?? state.selectedCategory;
    const allRaw = await fetchRawQueueForCategory(category, state.categories);
    const firstSlice = allRaw.slice(0, PAGE_SIZE);
    const remainingQueue = allRaw.slice(PAGE_SIZE);
    const enrichedApiPage = await enrichMealSummariesBatch(firstSlice);
    const customMatches = getMatchingCustomSummaries(state.customRecipes, category);

    return {
      category,
      firstPage: deduplicateMeals(customMatches, enrichedApiPage),
      remainingQueue,
    };
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to load recipes.'
    );
  }
});

export const searchRecipes = createAsyncThunk<
  { query: string; results: MealSummary[] },
  string,
  { state: { recipes: RecipesState }; rejectValue: string }
>('recipes/search', async (query, { getState, rejectWithValue }) => {
  try {
    const trimmed = query.trim();
    const { customRecipes } = getState().recipes;
    const customMatches = customRecipes
      .filter(
        (r) =>
          r.name.toLowerCase().includes(trimmed.toLowerCase()) ||
          r.category.toLowerCase().includes(trimmed.toLowerCase()) ||
          r.area.toLowerCase().includes(trimmed.toLowerCase())
      )
      .map(mealDetailToSummary);

    const apiMatches = await searchMealsByName(trimmed);
    return {
      query: trimmed,
      results: deduplicateMeals(customMatches, apiMatches),
    };
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to search recipes.'
    );
  }
});

export const refreshRecipes = createAsyncThunk<
  {
    firstPage: MealSummary[];
    remainingQueue: MealSummary[];
  },
  void,
  { state: { recipes: RecipesState }; rejectValue: string }
>('recipes/refresh', async (_, { getState, rejectWithValue }) => {
  try {
    const { selectedCategory, categories, customRecipes } = getState().recipes;
    const allRaw = await fetchRawQueueForCategory(selectedCategory, categories);
    const firstSlice = allRaw.slice(0, PAGE_SIZE);
    const remainingQueue = allRaw.slice(PAGE_SIZE);
    const enrichedApiPage = await enrichMealSummariesBatch(firstSlice);
    const customMatches = getMatchingCustomSummaries(customRecipes, selectedCategory);

    return {
      firstPage: deduplicateMeals(customMatches, enrichedApiPage),
      remainingQueue,
    };
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to refresh recipes.'
    );
  }
});

export const loadMoreRecipes = createAsyncThunk<
  {
    nextPage: MealSummary[];
    remainingQueue: MealSummary[];
  },
  void,
  { state: { recipes: RecipesState }; rejectValue: string }
>(
  'recipes/loadMore',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { pendingQueue } = getState().recipes;
      const nextSlice = pendingQueue.slice(0, PAGE_SIZE);
      const remainingQueue = pendingQueue.slice(PAGE_SIZE);
      const nextPage = await enrichMealSummariesBatch(nextSlice);

      return { nextPage, remainingQueue };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to load more recipes.'
      );
    }
  },
  {
    condition: (_, { getState }) => {
      const {
        isLoadingInitial,
        isLoadingMore,
        isRefreshing,
        isSearching,
        searchQuery,
        hasMore,
        pendingQueue,
      } = getState().recipes;
      return (
        !searchQuery &&
        !isSearching &&
        !isLoadingInitial &&
        !isLoadingMore &&
        !isRefreshing &&
        hasMore &&
        pendingQueue.length > 0
      );
    },
  }
);

export const loadRecipeDetail = createAsyncThunk<
  MealDetail,
  string,
  { state: { recipes: RecipesState }; rejectValue: string }
>('recipes/loadDetail', async (id, { getState, rejectWithValue }) => {
  try {
    const customMatch = getState().recipes.customRecipes.find((r) => r.id === id);
    if (customMatch) {
      return customMatch;
    }

    const meal = await fetchMealById(id);
    if (!meal) {
      return rejectWithValue('Recipe not found.');
    }
    return meal;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to load recipe details.'
    );
  }
});

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    clearRecipeDetail(state) {
      state.detail = { item: null, isLoading: false, error: null };
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateCustomRecipes.fulfilled, (state, action) => {
        state.customRecipes = action.payload;
      })
      .addCase(addCustomRecipe.fulfilled, (state, action) => {
        state.customRecipes = action.payload;
        const latest = action.payload[0];
        if (
          latest &&
          !state.searchQuery &&
          (state.selectedCategory === ALL_CATEGORY ||
            state.selectedCategory === latest.category)
        ) {
          state.items = deduplicateMeals([mealDetailToSummary(latest)], state.items);
        }
      })
      .addCase(loadRecipeCategories.pending, (state) => {
        state.isLoadingCategories = true;
      })
      .addCase(loadRecipeCategories.fulfilled, (state, action) => {
        state.isLoadingCategories = false;
        state.categories = action.payload;
      })
      .addCase(loadRecipeCategories.rejected, (state) => {
        state.isLoadingCategories = false;
      })
      .addCase(loadInitialRecipes.pending, (state, action) => {
        state.isLoadingInitial = true;
        state.error = null;
        state.loadMoreError = null;
        if (action.meta.arg) {
          state.selectedCategory = action.meta.arg;
        }
      })
      .addCase(loadInitialRecipes.fulfilled, (state, action) => {
        state.isLoadingInitial = false;
        state.selectedCategory = action.payload.category;
        state.items = deduplicateMeals([], action.payload.firstPage);
        state.pendingQueue = action.payload.remainingQueue;
        state.page = 1;
        state.hasMore = action.payload.remainingQueue.length > 0;
        state.error = null;
        state.loadMoreError = null;
      })
      .addCase(loadInitialRecipes.rejected, (state, action) => {
        state.isLoadingInitial = false;
        state.items = [];
        state.pendingQueue = [];
        state.hasMore = false;
        state.error = action.payload ?? 'Failed to load recipes.';
      })
      .addCase(searchRecipes.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchRecipes.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchQuery = action.payload.query;
        state.items = action.payload.results;
        state.pendingQueue = [];
        state.hasMore = false;
        state.error = null;
      })
      .addCase(searchRecipes.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload ?? 'Failed to search recipes.';
      })
      .addCase(refreshRecipes.pending, (state) => {
        state.isRefreshing = true;
        state.error = null;
        state.loadMoreError = null;
      })
      .addCase(refreshRecipes.fulfilled, (state, action) => {
        state.isRefreshing = false;
        state.items = deduplicateMeals([], action.payload.firstPage);
        state.pendingQueue = action.payload.remainingQueue;
        state.page = 1;
        state.hasMore = action.payload.remainingQueue.length > 0;
        state.error = null;
        state.loadMoreError = null;
      })
      .addCase(refreshRecipes.rejected, (state, action) => {
        state.isRefreshing = false;
        state.error = action.payload ?? 'Failed to refresh recipes.';
      })
      .addCase(loadMoreRecipes.pending, (state) => {
        state.isLoadingMore = true;
        state.loadMoreError = null;
      })
      .addCase(loadMoreRecipes.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        state.items = deduplicateMeals(state.items, action.payload.nextPage);
        state.pendingQueue = action.payload.remainingQueue;
        state.page += 1;
        state.hasMore = action.payload.remainingQueue.length > 0;
        state.loadMoreError = null;
      })
      .addCase(loadMoreRecipes.rejected, (state, action) => {
        state.isLoadingMore = false;
        state.loadMoreError = action.payload ?? 'Failed to load more recipes.';
      })
      .addCase(loadRecipeDetail.pending, (state) => {
        state.detail.isLoading = true;
        state.detail.error = null;
      })
      .addCase(loadRecipeDetail.fulfilled, (state, action) => {
        state.detail.isLoading = false;
        state.detail.item = action.payload;
        state.detail.error = null;
      })
      .addCase(loadRecipeDetail.rejected, (state, action) => {
        state.detail.isLoading = false;
        state.detail.error = action.payload ?? 'Failed to load recipe details.';
      });
  },
});

export const { clearRecipeDetail, setSearchQuery } = recipesSlice.actions;
export default recipesSlice.reducer;
