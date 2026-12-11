export interface MealCategory {
  id: string;
  name: string;
  thumbnail: string;
  description: string;
}

export interface MealSummary {
  id: string;
  name: string;
  thumbnail: string;
  category?: string;
  area?: string;
  ingredientCount?: number;
}

export interface MealIngredient {
  name: string;
  measure: string;
}

export interface MealDetail {
  id: string;
  name: string;
  category: string;
  area: string;
  instructions: string;
  thumbnail: string;
  tags: string[];
  youtubeUrl: string | null;
  sourceUrl: string | null;
  ingredients: MealIngredient[];
}
