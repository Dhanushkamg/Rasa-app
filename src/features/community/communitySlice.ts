import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  loadCommunityFromStorage,
  saveCommunityToStorage,
} from '@/services/storage/localStorage';
import { ReactionType, RecipeComment, RecipeCommunityData } from './types';

export interface CommunityState {
  byRecipeId: Record<string, RecipeCommunityData>;
  hydrated: boolean;
}

const initialState: CommunityState = {
  byRecipeId: {},
  hydrated: false,
};

export function createEmptyCommunityEntry(): RecipeCommunityData {
  return {
    reactions: { love: 0, spicy: 0, cooked: 0 },
    userReactions: [],
    comments: [],
  };
}

export const hydrateCommunity = createAsyncThunk('community/hydrate', async () => {
  return loadCommunityFromStorage();
});

export const toggleRecipeReaction = createAsyncThunk<
  Record<string, RecipeCommunityData>,
  { recipeId: string; reaction: ReactionType },
  { state: { community: CommunityState } }
>('community/toggleReaction', async ({ recipeId, reaction }, { getState }) => {
  const currentMap = getState().community.byRecipeId;
  const existing = currentMap[recipeId] ?? createEmptyCommunityEntry();
  const hasReacted = existing.userReactions.includes(reaction);

  const nextUserReactions = hasReacted
    ? existing.userReactions.filter((r) => r !== reaction)
    : [...existing.userReactions, reaction];

  const nextCount = Math.max(
    0,
    (existing.reactions[reaction] ?? 0) + (hasReacted ? -1 : 1)
  );

  const nextEntry: RecipeCommunityData = {
    reactions: {
      ...existing.reactions,
      [reaction]: nextCount,
    },
    userReactions: nextUserReactions,
    comments: existing.comments,
  };

  const nextMap = { ...currentMap, [recipeId]: nextEntry };
  await saveCommunityToStorage(nextMap);
  return nextMap;
});

export const addRecipeComment = createAsyncThunk<
  Record<string, RecipeCommunityData>,
  { recipeId: string; authorName: string; authorAvatar?: string; text: string },
  { state: { community: CommunityState } }
>(
  'community/addComment',
  async ({ recipeId, authorName, authorAvatar, text }, { getState }) => {
    const trimmed = text.trim();
    const currentMap = getState().community.byRecipeId;
    const existing = currentMap[recipeId] ?? createEmptyCommunityEntry();

    const newComment: RecipeComment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      authorName,
      authorAvatar,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextEntry: RecipeCommunityData = {
      ...existing,
      comments: [newComment, ...existing.comments],
    };

    const nextMap = { ...currentMap, [recipeId]: nextEntry };
    await saveCommunityToStorage(nextMap);
    return nextMap;
  }
);

const communitySlice = createSlice({
  name: 'community',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateCommunity.fulfilled, (state, action) => {
        state.byRecipeId = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateCommunity.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(toggleRecipeReaction.fulfilled, (state, action) => {
        state.byRecipeId = action.payload;
      })
      .addCase(addRecipeComment.fulfilled, (state, action) => {
        state.byRecipeId = action.payload;
      });
  },
});

export default communitySlice.reducer;
