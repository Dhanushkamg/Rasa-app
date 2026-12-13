import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { isNetworkError } from '@/services/api/apiClient';
import {
  fetchCurrentUser,
  loginWithDummyJson,
  registerWithDummyJson,
} from '@/services/api/authApi';
import {
  clearAuthSession,
  getAuthToken,
  getAuthUser,
  saveAuthToken,
  saveAuthUser,
} from '@/services/storage/secureStorage';
import { AuthUser, LoginRequest, RegisterRequest } from './types';

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  isLoading: boolean;
  error: string | null;
  registrationSuccess: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isRestoring: true,
  isLoading: false,
  error: null,
  registrationSuccess: false,
};

export const restoreAuthSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const token = await getAuthToken();
      if (!token) {
        return null;
      }

      const cachedUser = await getAuthUser();
      try {
        const freshUser = await fetchCurrentUser(token);
        await saveAuthUser(freshUser);
        return { token, user: freshUser };
      } catch (err) {
        // Only fall back to cached user when offline; clear session on 401/403 or invalid token.
        if (isNetworkError(err) && cachedUser) {
          return { token, user: cachedUser };
        }
        await clearAuthSession();
        return null;
      }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to restore session.');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: LoginRequest, { rejectWithValue }) => {
    try {
      const result = await loginWithDummyJson(credentials);
      await Promise.all([saveAuthToken(result.accessToken), saveAuthUser(result.user)]);
      return { token: result.accessToken, user: result.user };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Login failed.');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: RegisterRequest, { rejectWithValue }) => {
    try {
      const result = await registerWithDummyJson(payload);
      return result;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Registration failed.');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await clearAuthSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    resetRegistrationState(state) {
      state.registrationSuccess = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreAuthSession.pending, (state) => {
        state.isRestoring = true;
      })
      .addCase(restoreAuthSession.fulfilled, (state, action) => {
        state.isRestoring = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreAuthSession.rejected, (state) => {
        state.isRestoring = false;
        state.isAuthenticated = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Login failed.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.registrationSuccess = false;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
        state.registrationSuccess = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.registrationSuccess = false;
        state.error = (action.payload as string) ?? 'Registration failed.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError, resetRegistrationState } = authSlice.actions;
export default authSlice.reducer;
