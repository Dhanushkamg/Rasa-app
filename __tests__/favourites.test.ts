import favouritesReducer, {
  clearFavouritesState,
  hydrateFavourites,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import { MealSummary } from '@/features/recipes/types';

describe('favouritesSlice', () => {
  const sampleMeal: MealSummary = {
    id: '52772',
    name: 'Teriyaki Chicken Casserole',
    thumbnail: 'https://example.com/chicken.jpg',
    category: 'Chicken',
    area: 'Japanese',
  };

  it('hydrates saved favourites from storage', () => {
    const state = favouritesReducer(
      { items: [], hydrated: false },
      hydrateFavourites.fulfilled([sampleMeal], 'req-1')
    );

    expect(state.hydrated).toBe(true);
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe('52772');
  });

  it('updates items when toggleFavourite fulfills', () => {
    const state = favouritesReducer(
      { items: [], hydrated: true },
      toggleFavourite.fulfilled([sampleMeal], 'req-2', sampleMeal)
    );

    expect(state.items).toEqual([sampleMeal]);

    const cleared = favouritesReducer(state, clearFavouritesState());
    expect(cleared.items).toEqual([]);
  });
});
