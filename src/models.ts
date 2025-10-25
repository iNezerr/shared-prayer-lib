/**
 * Data models for Prayer Time Tracker
 * These types define the core entities used across all platforms
 */

/**
 * User entity - represents an authenticated user
 */
export interface User {
  id: string;
  email: string;
  fullName?: string;
  totalPrayerHours: number;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Prayer Topic entity - represents a category or subject of prayer
 */
export interface PrayerTopic {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  goal_hours?: number;
  color?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Prayer Session entity - represents a timed prayer session
 */
export interface PrayerSession {
  id: string;
  user_id: string;
  topic_id?: string;
  start_time: string;
  end_time?: string;
  duration_seconds: number;
  is_synced: boolean;
  created_at: string;
  updated_at: string;
  notes?: string;
}

/**
 * Session status enum
 */
export enum SessionStatus {
  NOT_STARTED = 'not_started',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

/**
 * Local session data (before syncing to Supabase)
 */
export interface LocalSession {
  localId: string;
  user_id: string;
  topic_id?: string;
  start_time: Date;
  pause_time?: Date;
  end_time?: Date;
  duration_seconds: number;
  status: SessionStatus;
  pauses: Array<{ start: Date; end?: Date }>;
  notes?: string;
}

/**
 * Summary statistics
 */
export interface SessionSummary {
  daily_total: number;
  weekly_total: number;
  monthly_total: number;
  total_sessions: number;
  average_session_duration: number;
  longest_session: number;
  current_streak: number;
}

/**
 * Topic statistics
 */
export interface TopicStats {
  topic_id: string;
  topic_title: string;
  total_duration: number;
  session_count: number;
  goal_hours?: number;
  progress_percentage?: number;
}
