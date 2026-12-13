export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface ProfileExtras {
  firstName?: string;
  lastName?: string;
  avatarUri?: string;
  bio?: string;
  location?: string;
  favouriteCuisine?: string;
  dietaryPreference?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResult {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResult {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}
