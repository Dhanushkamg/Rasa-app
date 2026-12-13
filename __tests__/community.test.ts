import communityReducer, {
  addRecipeComment,
  createEmptyCommunityEntry,
  toggleRecipeReaction,
} from '@/features/community/communitySlice';

describe('communitySlice', () => {
  it('toggles recipe reactions and updates counts', () => {
    const initial = { byRecipeId: {}, hydrated: true };
    const entry = {
      ...createEmptyCommunityEntry(),
      reactions: { love: 1, spicy: 0, cooked: 0 },
      userReactions: ['love' as const],
    };

    const next = communityReducer(
      initial,
      toggleRecipeReaction.fulfilled(
        { '52772': entry },
        'req-1',
        { recipeId: '52772', reaction: 'love' }
      )
    );

    expect(next.byRecipeId['52772'].reactions.love).toBe(1);
    expect(next.byRecipeId['52772'].userReactions).toEqual(['love']);
  });

  it('adds comments to a recipe', () => {
    const initial = { byRecipeId: {}, hydrated: true };
    const entry = {
      ...createEmptyCommunityEntry(),
      comments: [
        {
          id: 'c1',
          authorName: 'Emily Johnson',
          text: 'Loved this recipe!',
          createdAt: '2026-12-13T10:00:00.000Z',
        },
      ],
    };

    const next = communityReducer(
      initial,
      addRecipeComment.fulfilled(
        { '52772': entry },
        'req-2',
        { recipeId: '52772', authorName: 'Emily Johnson', text: 'Loved this recipe!' }
      )
    );

    expect(next.byRecipeId['52772'].comments).toHaveLength(1);
    expect(next.byRecipeId['52772'].comments[0].text).toBe('Loved this recipe!');
  });
});
