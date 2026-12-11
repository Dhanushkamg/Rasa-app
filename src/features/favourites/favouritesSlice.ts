import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { MealSummary } from '@/features/recipes/types';
import {
  loadFavouritesFromStorage,
  saveFavouritesToStorage,
} from '@/services/storage/localStorage';

export interface FavouritesState {
  items: MealSummary[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk('favourites/hydrate', async () => {
  return loadFavouritesFromStorage();
});

export const toggleFavourite = createAsyncThunk<
  MealSummary[],
  MealSummary,
  { state: { favourites: FavouritesState } }
>('favourites/toggle', async (meal, { getState }) => {
  const current = getState().favourites.items;
  const exists = current.some((item) => item.id === meal.id);

  const nextItems = exists
    ? current.filter((item) => item.id !== meal.id)
    : [meal, ...current];

  await saveFavouritesToStorage(nextItems);
  return nextItems;
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    clearFavouritesState(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const { clearFavouritesState } = favouritesSlice.actions;
export default favouritesSlice.reducer;
