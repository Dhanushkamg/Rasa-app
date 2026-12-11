import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  loadThemeModeFromStorage,
  saveThemeModeToStorage,
  ThemeMode,
} from '@/services/storage/localStorage';

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'light',
  hydrated: false,
};

export const hydrateThemeMode = createAsyncThunk('theme/hydrate', async () => {
  const saved = await loadThemeModeFromStorage();
  return saved ?? 'light';
});

export const toggleThemeMode = createAsyncThunk<ThemeMode, void, { state: { theme: ThemeState } }>(
  'theme/toggle',
  async (_, { getState }) => {
    const nextMode: ThemeMode = getState().theme.mode === 'light' ? 'dark' : 'light';
    await saveThemeModeToStorage(nextMode);
    return nextMode;
  }
);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateThemeMode.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(toggleThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const { setThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
