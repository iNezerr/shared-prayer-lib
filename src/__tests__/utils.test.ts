import {
  secondsToHMS,
  formatDuration,
  calculateDuration,
  calculateSessionDuration,
  isToday,
  isThisWeek,
  isThisMonth,
  generateId,
  createLocalSession,
  isValidEmail,
  calculateProgress,
} from '../utils';
import { SessionStatus } from '../models';

describe('Time Utilities', () => {
  describe('secondsToHMS', () => {
    it('should convert seconds to hours, minutes, seconds', () => {
      expect(secondsToHMS(3661)).toEqual({ hours: 1, minutes: 1, seconds: 1 });
      expect(secondsToHMS(0)).toEqual({ hours: 0, minutes: 0, seconds: 0 });
      expect(secondsToHMS(7200)).toEqual({ hours: 2, minutes: 0, seconds: 0 });
      expect(secondsToHMS(90)).toEqual({ hours: 0, minutes: 1, seconds: 30 });
    });
  });

  describe('formatDuration', () => {
    it('should format seconds as HH:MM:SS', () => {
      expect(formatDuration(3661)).toBe('01:01:01');
      expect(formatDuration(0)).toBe('00:00:00');
      expect(formatDuration(7200)).toBe('02:00:00');
      expect(formatDuration(90)).toBe('00:01:30');
    });
  });

  describe('calculateDuration', () => {
    it('should calculate duration between two dates', () => {
      const start = new Date('2025-01-01T10:00:00Z');
      const end = new Date('2025-01-01T11:30:00Z');
      expect(calculateDuration(start, end)).toBe(5400); // 1.5 hours = 5400 seconds
    });

    it('should return 0 for same time', () => {
      const time = new Date();
      expect(calculateDuration(time, time)).toBe(0);
    });
  });

  describe('calculateSessionDuration', () => {
    it('should calculate session duration without pauses', () => {
      const session = createLocalSession('user-1');
      session.start_time = new Date('2025-01-01T10:00:00Z');
      session.end_time = new Date('2025-01-01T11:00:00Z');
      
      expect(calculateSessionDuration(session)).toBe(3600); // 1 hour
    });

    it('should subtract paused time from total duration', () => {
      const session = createLocalSession('user-1');
      session.start_time = new Date('2025-01-01T10:00:00Z');
      session.end_time = new Date('2025-01-01T11:00:00Z');
      session.pauses = [
        {
          start: new Date('2025-01-01T10:15:00Z'),
          end: new Date('2025-01-01T10:30:00Z'), // 15 minutes pause
        },
      ];
      
      expect(calculateSessionDuration(session)).toBe(2700); // 1 hour - 15 minutes = 45 minutes
    });
  });
});

describe('Date Utilities', () => {
  describe('isToday', () => {
    it('should return true for today', () => {
      expect(isToday(new Date())).toBe(true);
    });

    it('should return false for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });
  });

  describe('isThisWeek', () => {
    it('should return true for current week', () => {
      expect(isThisWeek(new Date())).toBe(true);
    });

    it('should return false for date outside current week', () => {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 8);
      expect(isThisWeek(lastWeek)).toBe(false);
    });
  });

  describe('isThisMonth', () => {
    it('should return true for current month', () => {
      expect(isThisMonth(new Date())).toBe(true);
    });

    it('should return false for different month', () => {
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      expect(isThisMonth(lastMonth)).toBe(false);
    });
  });
});

describe('Session Utilities', () => {
  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      
      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    });
  });

  describe('createLocalSession', () => {
    it('should create a new local session', () => {
      const userId = 'user-123';
      const session = createLocalSession(userId);
      
      expect(session.user_id).toBe(userId);
      expect(session.localId).toBeTruthy();
      expect(session.status).toBe(SessionStatus.ACTIVE);
      expect(session.pauses).toEqual([]);
      expect(session.duration_seconds).toBe(0);
      expect(session.start_time).toBeInstanceOf(Date);
    });

    it('should create session with topic', () => {
      const userId = 'user-123';
      const topicId = 'topic-456';
      const session = createLocalSession(userId, topicId);
      
      expect(session.topic_id).toBe(topicId);
    });
  });
});

describe('Validation Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.user@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
      expect(isValidEmail('user @example.com')).toBe(false);
    });
  });
});

describe('Progress Utilities', () => {
  describe('calculateProgress', () => {
    it('should calculate correct progress percentage', () => {
      expect(calculateProgress(5, 10)).toBe(50);
      expect(calculateProgress(10, 10)).toBe(100);
      expect(calculateProgress(0, 10)).toBe(0);
    });

    it('should cap progress at 100%', () => {
      expect(calculateProgress(15, 10)).toBe(100);
    });

    it('should handle zero or negative goal', () => {
      expect(calculateProgress(5, 0)).toBe(0);
      expect(calculateProgress(5, -10)).toBe(0);
    });
  });
});
