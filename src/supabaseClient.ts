import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { User, PrayerSession, PrayerTopic } from './models';

/**
 * Database schema type definition for type-safe Supabase queries
 */
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;
      };
      prayer_sessions: {
        Row: PrayerSession;
        Insert: Omit<PrayerSession, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PrayerSession, 'id' | 'created_at' | 'updated_at'>>;
      };
      prayer_topics: {
        Row: PrayerTopic;
        Insert: Omit<PrayerTopic, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PrayerTopic, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}

/**
 * Type-safe Supabase client
 */
export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Supabase client configuration options
 */
export interface SupabaseConfig {
  url: string;
  anonKey: string;
  options?: {
    auth?: {
      autoRefreshToken?: boolean;
      persistSession?: boolean;
      detectSessionInUrl?: boolean;
    };
  };
}

/**
 * Initialize and return a configured Supabase client
 * 
 * @param config - Supabase configuration (URL and API key)
 * @returns Configured Supabase client instance
 * 
 * @example
 * ```typescript
 * const supabase = initSupabaseClient({
 *   url: process.env.SUPABASE_URL!,
 *   anonKey: process.env.SUPABASE_ANON_KEY!
 * });
 * ```
 */
export function initSupabaseClient(config: SupabaseConfig): TypedSupabaseClient {
  const { url, anonKey, options } = config;

  if (!url || !anonKey) {
    throw new Error('Supabase URL and anon key are required');
  }

  return createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: options?.auth?.autoRefreshToken ?? true,
      persistSession: options?.auth?.persistSession ?? true,
      detectSessionInUrl: options?.auth?.detectSessionInUrl ?? true,
    },
  });
}

/**
 * Get Supabase configuration from environment variables
 * 
 * @returns Supabase configuration object
 * @throws Error if required environment variables are not set
 */
export function getSupabaseConfigFromEnv(): SupabaseConfig {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Missing required environment variables: SUPABASE_URL and SUPABASE_ANON_KEY must be set'
    );
  }

  return {
    url,
    anonKey,
  };
}

/**
 * Singleton instance of Supabase client (optional, for convenience)
 */
let supabaseInstance: TypedSupabaseClient | null = null;

/**
 * Get or create singleton Supabase client instance
 * 
 * @param config - Optional configuration. If not provided, uses environment variables
 * @returns Supabase client instance
 */
export function getSupabaseClient(config?: SupabaseConfig): TypedSupabaseClient {
  if (!supabaseInstance) {
    const finalConfig = config || getSupabaseConfigFromEnv();
    supabaseInstance = initSupabaseClient(finalConfig);
  }
  return supabaseInstance;
}

/**
 * Reset the singleton instance (useful for testing)
 */
export function resetSupabaseClient(): void {
  supabaseInstance = null;
}

/**
 * Default Supabase client instance (lazy-initialized)
 * Use this for convenience in most cases
 */
export const supabase = getSupabaseClient();
