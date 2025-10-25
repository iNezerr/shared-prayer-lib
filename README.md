# Shared Prayer Library

Shared TypeScript library for the Prayer Time Tracker application. This package contains common data models, business logic, Supabase integration, and utility functions used across all platforms (Desktop, Mobile, Web).

## Installation

```bash
npm install shared-prayer-lib
```

For local development:

```bash
cd shared-prayer-lib
npm install
npm run build
```

In other projects:

```bash
npm install ../shared-prayer-lib
```

## Usage

### Data Models

```typescript
import { User, PrayerSession, PrayerTopic, LocalSession } from 'shared-prayer-lib';

// Define typed objects
const session: PrayerSession = {
  id: '123',
  user_id: 'user-1',
  start_time: '2025-01-01T10:00:00Z',
  duration_seconds: 3600,
  is_synced: false,
  // ...
};
```

### Supabase Client

```typescript
import { initSupabaseClient, getSupabaseClient } from 'shared-prayer-lib';

// Option 1: Initialize with explicit config
const supabase = initSupabaseClient({
  url: process.env.SUPABASE_URL!,
  anonKey: process.env.SUPABASE_ANON_KEY!
});

// Option 2: Use singleton (reads from environment variables)
const supabase = getSupabaseClient();

// Use the client
const { data, error } = await supabase
  .from('prayer_sessions')
  .select('*')
  .eq('user_id', userId);
```

### Utility Functions

```typescript
import {
  formatDuration,
  calculateDuration,
  calculateSessionDuration,
  isToday,
  createLocalSession
} from 'shared-prayer-lib';

// Format time
const formatted = formatDuration(3661); // "01:01:01"

// Calculate duration
const start = new Date('2025-01-01T10:00:00Z');
const end = new Date('2025-01-01T11:00:00Z');
const duration = calculateDuration(start, end); // 3600 seconds

// Create a session
const session = createLocalSession('user-123', 'topic-456');

// Check if date is today
if (isToday(session.start_time)) {
  console.log('Session started today');
}
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm test` - Run tests with Jest
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run clean` - Remove build artifacts

## Project Structure

```
shared-prayer-lib/
├── src/
│   ├── __tests__/
│   │   └── utils.test.ts       # Unit tests
│   ├── index.ts                # Main entry point
│   ├── models.ts               # Data models and types
│   ├── supabaseClient.ts       # Supabase client initialization
│   └── utils.ts                # Utility functions
├── dist/                        # Compiled output (generated)
├── jest.config.js              # Jest configuration
├── tsconfig.json               # TypeScript configuration
└── package.json
```

## Data Models

### User
- `id`: Unique user identifier
- `email`: User email address
- `name`: Optional display name
- `total_hours`: Total prayer hours tracked

### PrayerTopic
- `id`: Unique topic identifier
- `user_id`: Owner user ID
- `title`: Topic name
- `description`: Optional description
- `goal_hours`: Optional target hours
- `color`: Optional color code for UI

### PrayerSession
- `id`: Unique session identifier
- `user_id`: Owner user ID
- `topic_id`: Optional linked topic
- `start_time`: Session start timestamp
- `end_time`: Session end timestamp (optional for active sessions)
- `duration_seconds`: Total duration in seconds
- `is_synced`: Whether synced to Supabase
- `notes`: Optional session notes

### LocalSession
- `localId`: Local identifier (before sync)
- `status`: Session status (active, paused, completed)
- `pauses`: Array of pause periods
- Additional fields matching PrayerSession

## Environment Variables

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

## Testing

All utility functions are fully tested with Jest. Run tests:

```bash
npm test
```

## License

ISC
