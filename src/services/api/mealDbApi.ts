import {
  MealCategory,
  MealDetail,
  MealIngredient,
  MealSummary,
} from '@/features/recipes/types';
import { createApiClient, getApiErrorMessage } from './apiClient';

const THEMEALDB_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const MAX_INGREDIENTS = 20;

const mealDbClient = createApiClient(THEMEALDB_BASE_URL);

interface RawCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

interface RawMealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

type RawMealDetail = RawMealSummary & {
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
} & Record<string, string | null | undefined>;

/**
 * Extracts non-empty ingredient + measure pairs from TheMealDB's 1..20 fields.
 */
export function parseMealIngredients(raw: RawMealDetail): MealIngredient[] {
  const ingredients: MealIngredient[] = [];

  for (let i = 1; i <= MAX_INGREDIENTS; i += 1) {
    const ingredient = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim() ?? '';

    if (ingredient) {
      ingredients.push({
        name: ingredient,
        measure,
      });
    }
  }

  return ingredients;
}

function mapRawMealDetail(raw: RawMealDetail): MealDetail {
  const tags = raw.strTags
    ? raw.strTags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory?.trim() || 'Uncategorized',
    area: raw.strArea?.trim() || 'International',
    instructions: raw.strInstructions?.trim() || 'No instructions provided.',
    thumbnail: raw.strMealThumb,
    tags,
    youtubeUrl: raw.strYoutube?.trim() || null,
    sourceUrl: raw.strSource?.trim() || null,
    ingredients: parseMealIngredients(raw),
  };
}

/**
 * Fetches all recipe categories from TheMealDB.
 */
export async function fetchCategories(): Promise<MealCategory[]> {
  try {
    const { data } = await mealDbClient.get<{ categories: RawCategory[] | null }>('/categories.php');
    if (!data.categories) {
      return [];
    }

    return data.categories.map((cat) => ({
      id: cat.idCategory,
      name: cat.strCategory,
      thumbnail: cat.strCategoryThumb,
      description: cat.strCategoryDescription.trim(),
    }));
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Failed to load recipe categories.'));
  }
}

/**
 * Fetches meal summaries for a given category.
 */
export async function fetchMealsByCategory(category: string): Promise<MealSummary[]> {
  try {
    const { data } = await mealDbClient.get<{ meals: RawMealSummary[] | null }>('/filter.php', {
      params: { c: category },
    });

    if (!data.meals) {
      return [];
    }

    return data.meals.map((meal) => ({
      id: meal.idMeal,
      name: meal.strMeal,
      thumbnail: meal.strMealThumb,
      category,
    }));
  } catch (error) {
    throw new Error(getApiErrorMessage(error, `Failed to load recipes for ${category}.`));
  }
}

/**
 * Fetches full details for a single meal by its ID.
 */
export async function fetchMealById(id: string): Promise<MealDetail | null> {
  try {
    const { data } = await mealDbClient.get<{ meals: RawMealDetail[] | null }>('/lookup.php', {
      params: { i: id },
    });

    const rawMeal = data.meals?.[0];
    if (!rawMeal) {
      return null;
    }

    return mapRawMealDetail(rawMeal);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Failed to load recipe details.'));
  }
}

/**
 * Searches meals by name via TheMealDB /search.php?s= and returns enriched summaries.
 */
export async function searchMealsByName(query: string): Promise<MealSummary[]> {
  try {
    const trimmed = query.trim();
    if (!trimmed) {
      return [];
    }

    const { data } = await mealDbClient.get<{ meals: RawMealDetail[] | null }>('/search.php', {
      params: { s: trimmed },
    });

    if (!data.meals) {
      return [];
    }

    return data.meals.map((raw) => {
      const detail = mapRawMealDetail(raw);
      return {
        id: detail.id,
        name: detail.name,
        thumbnail: detail.thumbnail,
        category: detail.category,
        area: detail.area,
        ingredientCount: detail.ingredients.length,
      };
    });
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Failed to search recipes.'));
  }
}

/**
 * Fetches a single random meal from TheMealDB /random.php.
 */
export async function fetchRandomMeal(): Promise<MealDetail | null> {
  try {
    const { data } = await mealDbClient.get<{ meals: RawMealDetail[] | null }>('/random.php');
    const rawMeal = data.meals?.[0];
    return rawMeal ? mapRawMealDetail(rawMeal) : null;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Failed to load a random recipe.'));
  }
}

/**
 * Enriches a page of meal summaries with area, category, and ingredient count.
 * Uses allSettled so a single failed lookup never breaks the entire page.
 */
export async function enrichMealSummariesBatch(items: MealSummary[]): Promise<MealSummary[]> {
  const results = await Promise.allSettled(items.map((item) => fetchMealById(item.id)));

  return items.map((item, index) => {
    const result = results[index];
    if (result.status === 'fulfilled' && result.value) {
      return {
        ...item,
        category: result.value.category,
        area: result.value.area,
        ingredientCount: result.value.ingredients.length,
      };
    }
    return item;
  });
}
