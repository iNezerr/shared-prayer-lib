import {
  startSession,
  pauseSession,
  resumeSession,
  endSession,
  getCurrentDuration,
  updateSessionNotes,
  isSessionActive,
  isSessionPaused,
  isSessionCompleted,
  getTotalPauseDuration,
  getElapsedTime,
  toPrayerSession,
} from '../session';
import { SessionStatus } from '../models';

// Helper to wait for a short duration
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Session Timer Functions', () => {
  const userId = 'test-user-id';
  const topicId = 'test-topic-id';

  describe('startSession', () => {
    it('should create a new active session', () => {
      const session = startSession(userId);

      expect(session.user_id).toBe(userId);
      expect(session.status).toBe(SessionStatus.ACTIVE);
      expect(session.duration_seconds).toBe(0);
      expect(session.pauses).toEqual([]);
      expect(session.start_time).toBeInstanceOf(Date);
      expect(session.localId).toBeDefined();
    });

    it('should create session with topic and notes', () => {
      const notes = 'Prayer for family';
      const session = startSession(userId, topicId, notes);

      expect(session.topic_id).toBe(topicId);
      expect(session.notes).toBe(notes);
    });

    it('should create session without topic', () => {
      const session = startSession(userId);
      expect(session.topic_id).toBeUndefined();
    });
  });

  describe('pauseSession', () => {
    it('should pause an active session', () => {
      const session = startSession(userId);
      const pausedSession = pauseSession(session);

      expect(pausedSession.status).toBe(SessionStatus.PAUSED);
      expect(pausedSession.pause_time).toBeInstanceOf(Date);
      expect(pausedSession.pauses).toHaveLength(1);
      expect(pausedSession.pauses[0].start).toBeInstanceOf(Date);
      expect(pausedSession.pauses[0].end).toBeUndefined();
    });

    it('should throw error when pausing non-active session', () => {
      const session = startSession(userId);
      const pausedSession = pauseSession(session);

      expect(() => pauseSession(pausedSession)).toThrow(
        'Can only pause an active session'
      );
    });

    it('should throw error when pausing completed session', () => {
      const session = startSession(userId);
      const completedSession = endSession(session);

      expect(() => pauseSession(completedSession)).toThrow(
        'Can only pause an active session'
      );
    });
  });

  describe('resumeSession', () => {
    it('should resume a paused session', async () => {
      const session = startSession(userId);
      await wait(10);
      const pausedSession = pauseSession(session);
      await wait(10);
      const resumedSession = resumeSession(pausedSession);

      expect(resumedSession.status).toBe(SessionStatus.ACTIVE);
      expect(resumedSession.pause_time).toBeUndefined();
      expect(resumedSession.pauses).toHaveLength(1);
      expect(resumedSession.pauses[0].start).toBeInstanceOf(Date);
      expect(resumedSession.pauses[0].end).toBeInstanceOf(Date);
    });

    it('should throw error when resuming non-paused session', () => {
      const session = startSession(userId);

      expect(() => resumeSession(session)).toThrow(
        'Can only resume a paused session'
      );
    });

    it('should throw error when resuming with no pauses', () => {
      const session = startSession(userId);
      const modifiedSession = { ...session, status: SessionStatus.PAUSED };

      expect(() => resumeSession(modifiedSession)).toThrow(
        'No pause to resume from'
      );
    });
  });

  describe('endSession', () => {
    it('should end an active session', async () => {
      const session = startSession(userId);
      await wait(1100); // Wait more than 1 second
      const completedSession = endSession(session);

      expect(completedSession.status).toBe(SessionStatus.COMPLETED);
      expect(completedSession.end_time).toBeInstanceOf(Date);
      expect(completedSession.duration_seconds).toBeGreaterThanOrEqual(1);
    });

    it('should end a paused session', async () => {
      const session = startSession(userId);
      await wait(600);
      const pausedSession = pauseSession(session);
      await wait(600);
      const completedSession = endSession(pausedSession);

      expect(completedSession.status).toBe(SessionStatus.COMPLETED);
      expect(completedSession.end_time).toBeInstanceOf(Date);
      expect(completedSession.duration_seconds).toBeGreaterThanOrEqual(0);
    });

    it('should throw error when ending completed session', () => {
      const session = startSession(userId);
      const completedSession = endSession(session);

      expect(() => endSession(completedSession)).toThrow(
        'Session is already completed'
      );
    });

    it('should calculate duration excluding pause time', async () => {
      const session = startSession(userId);
      await wait(600);
      const pausedSession = pauseSession(session);
      await wait(600);
      const resumedSession = resumeSession(pausedSession);
      await wait(600);
      const completedSession = endSession(resumedSession);

      // Duration should be ~1200ms (600ms before pause + 600ms after resume)
      // The 600ms during pause should not be counted
      expect(completedSession.duration_seconds).toBeGreaterThanOrEqual(1);
      expect(completedSession.duration_seconds).toBeLessThan(2);
    });
  });

  describe('getCurrentDuration', () => {
    it('should return current duration for active session', async () => {
      const session = startSession(userId);
      await wait(1100);
      const duration = getCurrentDuration(session);

      expect(duration).toBeGreaterThanOrEqual(1);
    });

    it('should return duration at pause time for paused session', async () => {
      const session = startSession(userId);
      await wait(100);
      const pausedSession = pauseSession(session);
      await wait(100);
      
      const durationAtPause = getCurrentDuration(pausedSession);
      await wait(50);
      const durationAfterWait = getCurrentDuration(pausedSession);

      // Duration should not increase while paused
      expect(durationAfterWait).toBe(durationAtPause);
    });

    it('should return final duration for completed session', () => {
      const session = startSession(userId);
      const completedSession = endSession(session);
      const duration = getCurrentDuration(completedSession);

      expect(duration).toBe(completedSession.duration_seconds);
    });

    it('should exclude pause time from duration', async () => {
      const session = startSession(userId);
      await wait(600);
      const pausedSession = pauseSession(session);
      await wait(1000); // This time should be excluded
      const resumedSession = resumeSession(pausedSession);
      await wait(600);
      const duration = getCurrentDuration(resumedSession);

      // Duration should be ~1200ms (600ms + 600ms), excluding the 1000ms pause
      expect(duration).toBeGreaterThanOrEqual(1);
      expect(duration).toBeLessThan(2);
    });
  });

  describe('updateSessionNotes', () => {
    it('should update session notes', () => {
      const session = startSession(userId);
      const updatedSession = updateSessionNotes(session, 'New notes');

      expect(updatedSession.notes).toBe('New notes');
      expect(updatedSession.localId).toBe(session.localId);
    });
  });

  describe('Session status checks', () => {
    it('should correctly identify active session', () => {
      const session = startSession(userId);

      expect(isSessionActive(session)).toBe(true);
      expect(isSessionPaused(session)).toBe(false);
      expect(isSessionCompleted(session)).toBe(false);
    });

    it('should correctly identify paused session', () => {
      const session = startSession(userId);
      const pausedSession = pauseSession(session);

      expect(isSessionActive(pausedSession)).toBe(false);
      expect(isSessionPaused(pausedSession)).toBe(true);
      expect(isSessionCompleted(pausedSession)).toBe(false);
    });

    it('should correctly identify completed session', () => {
      const session = startSession(userId);
      const completedSession = endSession(session);

      expect(isSessionActive(completedSession)).toBe(false);
      expect(isSessionPaused(completedSession)).toBe(false);
      expect(isSessionCompleted(completedSession)).toBe(true);
    });
  });

  describe('getTotalPauseDuration', () => {
    it('should return 0 for session with no pauses', () => {
      const session = startSession(userId);
      expect(getTotalPauseDuration(session)).toBe(0);
    });

    it('should calculate total pause duration', async () => {
      const session = startSession(userId);
      const pausedSession = pauseSession(session);
      await wait(1100);
      const resumedSession = resumeSession(pausedSession);

      const pauseDuration = getTotalPauseDuration(resumedSession);
      expect(pauseDuration).toBeGreaterThanOrEqual(1);
    });

    it('should sum multiple pauses', async () => {
      const session = startSession(userId);
      
      const paused1 = pauseSession(session);
      await wait(1100);
      const resumed1 = resumeSession(paused1);
      
      const paused2 = pauseSession(resumed1);
      await wait(1100);
      const resumed2 = resumeSession(paused2);

      const totalPause = getTotalPauseDuration(resumed2);
      expect(totalPause).toBeGreaterThanOrEqual(2);
      expect(resumed2.pauses).toHaveLength(2);
    });
  });

  describe('getElapsedTime', () => {
    it('should return total elapsed time including pauses', async () => {
      const session = startSession(userId);
      await wait(1100);
      const elapsed = getElapsedTime(session);

      expect(elapsed).toBeGreaterThanOrEqual(1);
    });

    it('should include pause time in elapsed time', async () => {
      const session = startSession(userId);
      await wait(600);
      const pausedSession = pauseSession(session);
      await wait(600);
      const elapsed = getElapsedTime(pausedSession);

      // Elapsed should include both active and paused time
      expect(elapsed).toBeGreaterThanOrEqual(1);
    });
  });

  describe('toPrayerSession', () => {
    it('should convert LocalSession to PrayerSession format', () => {
      const session = startSession(userId, topicId, 'Test notes');
      const completedSession = endSession(session);
      const prayerSession = toPrayerSession(completedSession);

      expect(prayerSession.user_id).toBe(userId);
      expect(prayerSession.topic_id).toBe(topicId);
      expect(prayerSession.notes).toBe('Test notes');
      expect(prayerSession.start_time).toBe(
        completedSession.start_time.toISOString()
      );
      expect(prayerSession.end_time).toBe(
        completedSession.end_time?.toISOString()
      );
      expect(prayerSession.duration_seconds).toBe(
        completedSession.duration_seconds
      );
      expect(prayerSession.is_synced).toBe(false);
    });

    it('should handle session without end time', () => {
      const session = startSession(userId);
      const prayerSession = toPrayerSession(session);

      expect(prayerSession.end_time).toBeUndefined();
      expect(prayerSession.duration_seconds).toBe(0);
    });
  });

  describe('Multiple pause/resume cycles', () => {
    it('should handle multiple pause/resume cycles correctly', async () => {
      const session = startSession(userId);
      
      // First active period
      await wait(600);
      const paused1 = pauseSession(session);
      
      // First pause
      await wait(1100);
      const resumed1 = resumeSession(paused1);
      
      // Second active period
      await wait(600);
      const paused2 = pauseSession(resumed1);
      
      // Second pause
      await wait(1100);
      const resumed2 = resumeSession(paused2);
      
      // Third active period
      await wait(600);
      const completed = endSession(resumed2);

      expect(completed.pauses).toHaveLength(2);
      expect(completed.duration_seconds).toBeGreaterThanOrEqual(1);
      expect(getTotalPauseDuration(completed)).toBeGreaterThanOrEqual(2);
      
      // Duration should be less than elapsed time due to pauses
      const elapsed = getElapsedTime(completed);
      expect(completed.duration_seconds).toBeLessThan(elapsed);
    });
  });
});
