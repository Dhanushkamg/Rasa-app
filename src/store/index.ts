import { configureStore } from '@reduxjs/toolkit';

import authReducer from '@/features/auth/authSlice';
import communityReducer from '@/features/community/communitySlice';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import recipesReducer from '@/features/recipes/recipesSlice';
import themeReducer from '@/features/settings/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    recipes: recipesReducer,
    favourites: favouritesReducer,
    community: communityReducer,
    theme: themeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
