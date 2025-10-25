/**
 * Shared Prayer Lib - Main Entry Point
 * 
 * This library provides shared TypeScript code for the Prayer Time Tracker application.
 * It includes data models, Supabase client initialization, and utility functions.
 */

// Export all models and types
export * from './models';

// Export Supabase client utilities
export * from './supabaseClient';

// Export utility functions
export * from './utils';

// Export authentication functions
export * from './auth';

// Export session/timer functions
export * from './session';
