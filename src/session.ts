import { LocalSession, SessionStatus, PrayerSession } from './models';
import { generateId } from './utils';

/**
 * Timer and Session Management
 * Handles creating, pausing, resuming, and completing prayer sessions
 */

export interface SessionTimerState {
  session: LocalSession | null;
  isActive: boolean;
  isPaused: boolean;
  currentDuration: number;
}

/**
 * Start a new prayer session
 */
export function startSession(
  userId: string,
  topicId?: string,
  notes?: string
): LocalSession {
  const now = new Date();
  
  const session: LocalSession = {
    localId: generateId(),
    user_id: userId,
    topic_id: topicId,
    start_time: now,
    duration_seconds: 0,
    status: SessionStatus.ACTIVE,
    pauses: [],
    notes,
  };

  return session;
}

/**
 * Pause an active session
 */
export function pauseSession(session: LocalSession): LocalSession {
  if (session.status !== SessionStatus.ACTIVE) {
    throw new Error('Can only pause an active session');
  }

  const now = new Date();
  
  return {
    ...session,
    status: SessionStatus.PAUSED,
    pause_time: now,
    pauses: [
      ...session.pauses,
      { start: now, end: undefined },
    ],
  };
}

/**
 * Resume a paused session
 */
export function resumeSession(session: LocalSession): LocalSession {
  if (session.status !== SessionStatus.PAUSED) {
    throw new Error('Can only resume a paused session');
  }

  const now = new Date();
  const lastPauseIndex = session.pauses.length - 1;
  
  if (lastPauseIndex < 0) {
    throw new Error('No pause to resume from');
  }

  const updatedPauses = [...session.pauses];
  const lastPause = updatedPauses[lastPauseIndex];
  
  if (!lastPause) {
    throw new Error('Invalid pause state');
  }
  
  updatedPauses[lastPauseIndex] = {
    start: lastPause.start,
    end: now,
  };

  return {
    ...session,
    status: SessionStatus.ACTIVE,
    pause_time: undefined,
    pauses: updatedPauses,
  };
}

/**
 * End a session and calculate final duration
 */
export function endSession(session: LocalSession): LocalSession {
  if (session.status === SessionStatus.COMPLETED) {
    throw new Error('Session is already completed');
  }

  const now = new Date();
  
  // If session is paused, close the pause first
  let finalSession = session;
  if (session.status === SessionStatus.PAUSED) {
    finalSession = resumeSession(session);
  }

  const duration = calculateSessionDuration(
    finalSession.start_time,
    now,
    finalSession.pauses
  );

  return {
    ...finalSession,
    status: SessionStatus.COMPLETED,
    end_time: now,
    duration_seconds: duration,
  };
}

/**
 * Calculate current duration of an ongoing session
 */
export function getCurrentDuration(session: LocalSession): number {
  const now = new Date();
  
  if (session.status === SessionStatus.COMPLETED && session.end_time) {
    return session.duration_seconds;
  }

  if (session.status === SessionStatus.PAUSED && session.pause_time) {
    return calculateSessionDuration(
      session.start_time,
      session.pause_time,
      session.pauses.slice(0, -1) // Exclude the current incomplete pause
    );
  }

  return calculateSessionDuration(session.start_time, now, session.pauses);
}

/**
 * Calculate session duration excluding paused time
 */
function calculateSessionDuration(
  startTime: Date,
  endTime: Date,
  pauses: Array<{ start: Date; end?: Date }>
): number {
  const totalMs = endTime.getTime() - startTime.getTime();
  
  // Calculate total paused time
  const pausedMs = pauses.reduce((total, pause) => {
    if (pause.end) {
      return total + (pause.end.getTime() - pause.start.getTime());
    }
    return total;
  }, 0);

  const activeMs = totalMs - pausedMs;
  return Math.floor(activeMs / 1000); // Return seconds
}

/**
 * Convert LocalSession to PrayerSession for database storage
 */
export function toPrayerSession(localSession: LocalSession): Omit<PrayerSession, 'id' | 'created_at' | 'updated_at'> {
  return {
    user_id: localSession.user_id,
    topic_id: localSession.topic_id,
    start_time: localSession.start_time.toISOString(),
    end_time: localSession.end_time?.toISOString(),
    duration_seconds: localSession.duration_seconds,
    is_synced: false,
    notes: localSession.notes,
  };
}

/**
 * Update session notes
 */
export function updateSessionNotes(
  session: LocalSession,
  notes: string
): LocalSession {
  return {
    ...session,
    notes,
  };
}

/**
 * Check if a session is active (not paused, not completed)
 */
export function isSessionActive(session: LocalSession): boolean {
  return session.status === SessionStatus.ACTIVE;
}

/**
 * Check if a session is paused
 */
export function isSessionPaused(session: LocalSession): boolean {
  return session.status === SessionStatus.PAUSED;
}

/**
 * Check if a session is completed
 */
export function isSessionCompleted(session: LocalSession): boolean {
  return session.status === SessionStatus.COMPLETED;
}

/**
 * Get total pause duration in seconds
 */
export function getTotalPauseDuration(session: LocalSession): number {
  return session.pauses.reduce((total, pause) => {
    if (pause.end) {
      const duration = Math.floor(
        (pause.end.getTime() - pause.start.getTime()) / 1000
      );
      return total + duration;
    }
    return total;
  }, 0);
}

/**
 * Get session elapsed time since start (including pauses)
 */
export function getElapsedTime(session: LocalSession): number {
  const now = new Date();
  const endTime = session.end_time || now;
  return Math.floor((endTime.getTime() - session.start_time.getTime()) / 1000);
}
