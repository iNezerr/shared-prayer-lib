import { supabase } from './supabaseClient';
import { User } from './models';
import type { AuthError, Session } from '@supabase/supabase-js';

export interface AuthResult {
  user: User | null;
  session: Session | null;
  error: AuthError | null;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName?: string;
}

/**
 * Sign up a new user with email and password
 */
export async function signUp(data: SignUpData): Promise<AuthResult> {
  const { email, password, fullName } = data;

  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName || '',
      },
    },
  });

  if (error) {
    return { user: null, session: null, error };
  }

  const user: User | null = authData.user
    ? {
        id: authData.user.id,
        email: authData.user.email || '',
        fullName: authData.user.user_metadata?.full_name || '',
        totalPrayerHours: 0,
        createdAt: new Date(authData.user.created_at),
      }
    : null;

  return {
    user,
    session: authData.session,
    error: null,
  };
}

/**
 * Sign in an existing user with email and password
 */
export async function signIn(
  email: string,
  password: string
): Promise<AuthResult> {
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, session: null, error };
  }

  const user: User | null = authData.user
    ? {
        id: authData.user.id,
        email: authData.user.email || '',
        fullName: authData.user.user_metadata?.full_name || '',
        totalPrayerHours: 0,
        createdAt: new Date(authData.user.created_at),
      }
    : null;

  return {
    user,
    session: authData.session,
    error: null,
  };
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/**
 * Get the current session
 */
export async function getSession(): Promise<{
  session: Session | null;
  error: AuthError | null;
}> {
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error };
}

/**
 * Get the current user
 */
export async function getCurrentUser(): Promise<{
  user: User | null;
  error: AuthError | null;
}> {
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    return { user: null, error };
  }

  const user: User | null = authUser
    ? {
        id: authUser.id,
        email: authUser.email || '',
        fullName: authUser.user_metadata?.full_name || '',
        totalPrayerHours: 0,
        createdAt: new Date(authUser.created_at),
      }
    : null;

  return { user, error: null };
}

/**
 * Reset password for a user
 */
export async function resetPassword(
  email: string,
  redirectTo?: string
): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo || 'http://localhost:3000/reset-password',
  });
  return { error };
}

/**
 * Update user password
 */
export async function updatePassword(
  newPassword: string
): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  return { error };
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(
  callback: (user: User | null, session: Session | null) => void
) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    const authUser = session?.user;
    const user: User | null = authUser
      ? {
          id: authUser.id,
          email: authUser.email || '',
          fullName: authUser.user_metadata?.full_name || '',
          totalPrayerHours: 0,
          createdAt: new Date(authUser.created_at),
        }
      : null;

    callback(user, session);
  });
}
