export type ReactionType = 'love' | 'spicy' | 'cooked';

export interface RecipeComment {
  id: string;
  authorName: string;
  authorAvatar?: string;
  text: string;
  createdAt: string;
}

export interface RecipeCommunityData {
  reactions: Record<ReactionType, number>;
  userReactions: ReactionType[];
  comments: RecipeComment[];
}
