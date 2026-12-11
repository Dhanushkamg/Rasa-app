import { parseMealIngredients } from '@/services/api/mealDbApi';

describe('TheMealDB API helpers', () => {
  it('parses non-empty ingredients and trims measurements', () => {
    const raw = {
      idMeal: '52772',
      strMeal: 'Teriyaki Chicken Casserole',
      strMealThumb: 'https://example.com/thumb.jpg',
      strCategory: 'Chicken',
      strArea: 'Japanese',
      strInstructions: 'Cook well.',
      strTags: 'Meat,Casserole',
      strYoutube: null,
      strSource: null,
      strIngredient1: 'soy sauce',
      strMeasure1: '3/4 cup ',
      strIngredient2: 'water',
      strMeasure2: ' 1/2 cup',
      strIngredient3: '   ',
      strMeasure3: '',
      strIngredient4: null,
      strMeasure4: null,
    };

    const parsed = parseMealIngredients(raw);

    expect(parsed).toEqual([
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'water', measure: '1/2 cup' },
    ]);
  });
});
