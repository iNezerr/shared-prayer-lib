import { signUp, signIn, signOut, getCurrentUser, getSession } from '../auth';
import { supabase } from '../supabaseClient';

// Mock the Supabase client
jest.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      getUser: jest.fn(),
      getSession: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}));

describe('Auth Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signUp', () => {
    it('should successfully sign up a user', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        created_at: new Date().toISOString(),
        user_metadata: { full_name: 'Test User' },
      };

      const mockAuthData = {
        data: {
          user: mockUser,
          session: { access_token: 'token123' },
        },
        error: null,
      };

      (supabase.auth.signUp as jest.Mock).mockResolvedValue(mockAuthData);

      const result = await signUp({
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User',
      });

      expect(result.error).toBeNull();
      expect(result.user).toBeDefined();
      expect(result.user?.email).toBe('test@example.com');
      expect(result.user?.fullName).toBe('Test User');
    });

    it('should handle signup errors', async () => {
      const mockError = { message: 'Email already exists', status: 400 };
      (supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await signUp({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.error).toEqual(mockError);
      expect(result.user).toBeNull();
    });
  });

  describe('signIn', () => {
    it('should successfully sign in a user', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        created_at: new Date().toISOString(),
        user_metadata: { full_name: 'Test User' },
      };

      const mockAuthData = {
        data: {
          user: mockUser,
          session: { access_token: 'token123' },
        },
        error: null,
      };

      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue(
        mockAuthData
      );

      const result = await signIn('test@example.com', 'password123');

      expect(result.error).toBeNull();
      expect(result.user).toBeDefined();
      expect(result.user?.email).toBe('test@example.com');
    });

    it('should handle signin errors', async () => {
      const mockError = { message: 'Invalid credentials', status: 401 };
      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await signIn('test@example.com', 'wrongpassword');

      expect(result.error).toEqual(mockError);
      expect(result.user).toBeNull();
    });
  });

  describe('signOut', () => {
    it('should successfully sign out', async () => {
      (supabase.auth.signOut as jest.Mock).mockResolvedValue({
        error: null,
      });

      const result = await signOut();

      expect(result.error).toBeNull();
      expect(supabase.auth.signOut).toHaveBeenCalled();
    });

    it('should handle signout errors', async () => {
      const mockError = { message: 'Network error', status: 500 };
      (supabase.auth.signOut as jest.Mock).mockResolvedValue({
        error: mockError,
      });

      const result = await signOut();

      expect(result.error).toEqual(mockError);
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        created_at: new Date().toISOString(),
        user_metadata: { full_name: 'Test User' },
      };

      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const result = await getCurrentUser();

      expect(result.error).toBeNull();
      expect(result.user).toBeDefined();
      expect(result.user?.id).toBe('123');
    });

    it('should handle errors when getting current user', async () => {
      const mockError = { message: 'Not authenticated', status: 401 };
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: mockError,
      });

      const result = await getCurrentUser();

      expect(result.error).toEqual(mockError);
      expect(result.user).toBeNull();
    });
  });

  describe('getSession', () => {
    it('should get current session', async () => {
      const mockSession = {
        access_token: 'token123',
        user: { id: '123', email: 'test@example.com' },
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await getSession();

      expect(result.error).toBeNull();
      expect(result.session).toBeDefined();
    });

    it('should handle errors when getting session', async () => {
      const mockError = { message: 'Session expired', status: 401 };
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: mockError,
      });

      const result = await getSession();

      expect(result.error).toEqual(mockError);
      expect(result.session).toBeNull();
    });
  });
});
