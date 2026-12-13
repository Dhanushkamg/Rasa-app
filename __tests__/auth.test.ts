import { loginSchema, registerSchema } from '@/features/auth/authSchemas';
import authReducer, {
  clearAuthError,
  loginUser,
  logoutUser,
} from '@/features/auth/authSlice';

describe('Auth validation schemas', () => {
  it('accepts valid login credentials', () => {
    const result = loginSchema.safeParse({
      username: 'emilys',
      password: 'emilyspass',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short passwords and empty usernames on login', () => {
    const result = loginSchema.safeParse({
      username: 'a',
      password: '123',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.username).toBeDefined();
      expect(fields.password).toBeDefined();
    }
  });

  it('rejects mismatched passwords on registration', () => {
    const result = registerSchema.safeParse({
      firstName: 'Maya',
      lastName: 'Perera',
      username: 'maya_cooks',
      email: 'maya@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
        'Passwords do not match.'
      );
    }
  });
});

describe('authSlice reducer', () => {
  const baseState = {
    user: null,
    profileExtras: {},
    token: null,
    isAuthenticated: false,
    isRestoring: false,
    isLoading: false,
    error: null,
    registrationSuccess: false,
  };

  it('sets user and token on loginUser.fulfilled', () => {
    const payload = {
      token: 'jwt-token-123',
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      },
    };

    const nextState = authReducer(
      baseState,
      loginUser.fulfilled(payload, 'req-1', { username: 'emilys', password: 'emilyspass' })
    );

    expect(nextState.isAuthenticated).toBe(true);
    expect(nextState.token).toBe('jwt-token-123');
    expect(nextState.user?.firstName).toBe('Emily');
  });

  it('clears user and token on logoutUser.fulfilled', () => {
    const loggedInState = {
      ...baseState,
      isAuthenticated: true,
      token: 'jwt-token-123',
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      },
    };

    const nextState = authReducer(loggedInState, logoutUser.fulfilled(undefined, 'req-2'));

    expect(nextState.isAuthenticated).toBe(false);
    expect(nextState.token).toBeNull();
    expect(nextState.user).toBeNull();
  });

  it('clears auth error with clearAuthError', () => {
    const erroredState = { ...baseState, error: 'Invalid credentials' };
    const nextState = authReducer(erroredState, clearAuthError());
    expect(nextState.error).toBeNull();
  });
});
