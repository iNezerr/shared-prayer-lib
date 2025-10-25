/**
 * Utility functions for Prayer Time Tracker
 */

import type { LocalSession, SessionStatus } from './models';

/**
 * Convert seconds to hours, minutes, seconds format
 * 
 * @param seconds - Total seconds
 * @returns Object with hours, minutes, and seconds
 */
export function secondsToHMS(seconds: number): { hours: number; minutes: number; seconds: number } {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return { hours, minutes, seconds: secs };
}

/**
 * Format seconds as HH:MM:SS string
 * 
 * @param seconds - Total seconds
 * @returns Formatted time string
 */
export function formatDuration(seconds: number): string {
  const { hours, minutes, seconds: secs } = secondsToHMS(seconds);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Calculate duration between two dates in seconds
 * 
 * @param startTime - Start date
 * @param endTime - End date
 * @returns Duration in seconds
 */
export function calculateDuration(startTime: Date, endTime: Date): number {
  return Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
}

/**
 * Calculate total duration of a session including pauses
 * 
 * @param session - Local session object
 * @returns Total duration in seconds
 */
export function calculateSessionDuration(session: LocalSession): number {
  let totalDuration = 0;

  // Calculate time from start to end (or now if still active)
  const endTime = session.end_time || new Date();
  const rawDuration = calculateDuration(session.start_time, endTime);

  // Subtract paused time
  let pausedDuration = 0;
  for (const pause of session.pauses) {
    if (pause.end) {
      pausedDuration += calculateDuration(pause.start, pause.end);
    } else {
      // Currently paused
      pausedDuration += calculateDuration(pause.start, new Date());
    }
  }

  totalDuration = rawDuration - pausedDuration;

  return Math.max(0, totalDuration);
}

/**
 * Check if a date is today
 * 
 * @param date - Date to check
 * @returns True if date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if a date is in the current week
 * 
 * @param date - Date to check
 * @returns True if date is in current week
 */
export function isThisWeek(date: Date): boolean {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  return date >= startOfWeek && date < endOfWeek;
}

/**
 * Check if a date is in the current month
 * 
 * @param date - Date to check
 * @returns True if date is in current month
 */
export function isThisMonth(date: Date): boolean {
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

/**
 * Generate a unique ID (simple UUID v4-like)
 * 
 * @returns Unique ID string
 */
export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Create a new local session
 * 
 * @param userId - User ID
 * @param topicId - Optional topic ID
 * @returns New local session object
 */
export function createLocalSession(userId: string, topicId?: string): LocalSession {
  return {
    localId: generateId(),
    user_id: userId,
    topic_id: topicId,
    start_time: new Date(),
    duration_seconds: 0,
    status: 'active' as SessionStatus,
    pauses: [],
  };
}

/**
 * Validate email format
 * 
 * @param email - Email string to validate
 * @returns True if email is valid
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Calculate progress percentage towards a goal
 * 
 * @param current - Current value (in hours)
 * @param goal - Goal value (in hours)
 * @returns Progress percentage (0-100)
 */
export function calculateProgress(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((current / goal) * 100));
}
