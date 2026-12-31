// Every change to the tables, in order. Never edit a step that has been installed: add a new one.
// All steps together give design/schema.sql, plus the first settings row and the first parachute.

const createTables = `
-- settings: always one row, the choices made on this phone
CREATE TABLE settings (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- always 1, so there is only one row
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')), -- light, dark or system
  sound_enabled INTEGER NOT NULL DEFAULT 1, -- dial clicks and vibration, 1 is on
  last_dial_minutes INTEGER NOT NULL DEFAULT 45, -- dial position to show next time
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- last change
);

-- routines: automatic schedules, built-in templates are part of the app and not stored here
CREATE TABLE routines (
  id TEXT PRIMARY KEY, -- random routine id
  name TEXT NOT NULL, -- for example Deep Work Morning
  days TEXT NOT NULL, -- weekdays as numbers, 1 is Monday, for example 12345
  start_time TEXT NOT NULL, -- local start time, for example 09:00
  end_time TEXT NOT NULL, -- local end time, earlier than start means the next day
  is_active INTEGER NOT NULL DEFAULT 1, -- the on and off switch, 1 is on
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- when it was added
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- last change
);

-- focus_sessions: every lock that was started, by the dial or by a routine
CREATE TABLE focus_sessions (
  id TEXT PRIMARY KEY, -- random session id
  routine_id TEXT REFERENCES routines(id) ON DELETE SET NULL, -- routine that started it, if any
  source TEXT NOT NULL CHECK (source IN ('dial', 'routine')), -- what started the lock
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'parachute', 'interrupted')), -- how it ended
  planned_minutes INTEGER NOT NULL, -- chosen length, 5 to 180 from the dial
  focused_seconds INTEGER NOT NULL DEFAULT 0, -- time really focused
  suitcase_count INTEGER NOT NULL DEFAULT 0 CHECK (suitcase_count BETWEEN 0 AND 4), -- how many apps were allowed
  started_at TEXT NOT NULL, -- lock start
  planned_end_at TEXT NOT NULL, -- when the timer should end
  ended_at TEXT, -- real end, empty while active
  local_date TEXT NOT NULL, -- the day it counts for
  CHECK (source = 'routine' OR planned_minutes BETWEEN 5 AND 180)
);

-- tower_floors: one floor per focus day, the streak is counted from these rows
CREATE TABLE tower_floors (
  floor_date TEXT PRIMARY KEY, -- the day, so only one floor a day is possible
  session_id TEXT REFERENCES focus_sessions(id) ON DELETE SET NULL, -- session that earned it
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- when the floor was added
);

-- parachute_events: every parachute given or used, the balance is the sum of change
CREATE TABLE parachute_events (
  id TEXT PRIMARY KEY, -- random event id
  change INTEGER NOT NULL, -- plus 1 when given, minus 1 when used
  reason TEXT NOT NULL CHECK (reason IN ('starting', 'refill', 'used')), -- why it changed
  session_id TEXT REFERENCES focus_sessions(id) ON DELETE SET NULL, -- session it ended, one per session
  refill_month TEXT UNIQUE, -- month of the refill, for example 2027-02, empty for other reasons
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- when it happened
  UNIQUE (session_id)
);

CREATE INDEX focus_sessions_date ON focus_sessions (local_date);

INSERT INTO settings (id) VALUES (1);
INSERT INTO parachute_events (id, change, reason) VALUES ('starting', 1, 'starting');
`;

// Step 2, version 0.4.0. Never change a step that has been released, only add a new one.
const addFloatingTimer = `
ALTER TABLE settings ADD COLUMN floating_timer INTEGER NOT NULL DEFAULT 1; -- countdown on top of other apps, 1 is on
`;

// Step 3, version 0.5.0. SQLite can't change a limit in place, so the table is made again with all its rows.
const allowLongerLocks = `
CREATE TABLE new_sessions (
  id TEXT PRIMARY KEY, -- random session id
  routine_id TEXT REFERENCES routines(id) ON DELETE SET NULL, -- routine that started it, if any
  source TEXT NOT NULL CHECK (source IN ('dial', 'routine', 'pomodoro')), -- what started the lock, dial is the Start page
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'parachute', 'interrupted')), -- how it ended
  planned_minutes INTEGER NOT NULL, -- chosen length, 1 to 720 unless a routine started it
  focused_seconds INTEGER NOT NULL DEFAULT 0, -- time really focused
  suitcase_count INTEGER NOT NULL DEFAULT 0 CHECK (suitcase_count BETWEEN 0 AND 6), -- how many apps were allowed
  started_at TEXT NOT NULL, -- lock start
  planned_end_at TEXT NOT NULL, -- when the timer should end
  ended_at TEXT, -- real end, empty while active
  local_date TEXT NOT NULL, -- the day it counts for
  CHECK (source = 'routine' OR planned_minutes BETWEEN 1 AND 720)
);
INSERT INTO new_sessions (
  id, routine_id, source, status, planned_minutes, focused_seconds, suitcase_count,
  started_at, planned_end_at, ended_at, local_date
) SELECT
  id, routine_id, source, status, planned_minutes, focused_seconds, suitcase_count,
  started_at, planned_end_at, ended_at, local_date
FROM focus_sessions;
-- Stops the update if a row is missing.
CREATE TEMP TABLE all_copied (yes INTEGER CHECK (yes = 1));
INSERT INTO all_copied SELECT (SELECT COUNT(*) FROM focus_sessions) = (SELECT COUNT(*) FROM new_sessions);
DROP TABLE all_copied;
DROP TABLE focus_sessions;
ALTER TABLE new_sessions RENAME TO focus_sessions;
CREATE INDEX focus_sessions_date ON focus_sessions (local_date);
`;

// Step 4, version 0.6.0. A new reason for a parachute can't be added in place, so that table is made again too.
const addBagsAndEarning = `
ALTER TABLE focus_sessions ADD COLUMN added_minutes INTEGER NOT NULL DEFAULT 0 CHECK (added_minutes IN (0, 15, 30, 45, 60));
ALTER TABLE focus_sessions ADD COLUMN bag INTEGER CHECK (bag BETWEEN 1 AND 3);
CREATE TABLE new_events (
  id TEXT PRIMARY KEY, -- random event id
  change INTEGER NOT NULL, -- plus 1 when given, minus 1 when used
  reason TEXT NOT NULL CHECK (reason IN ('starting', 'refill', 'used', 'streak')), -- why it changed
  session_id TEXT REFERENCES focus_sessions(id) ON DELETE SET NULL, -- session that ended with it or earned it, one per session
  refill_month TEXT UNIQUE, -- month of the refill, for example 2027-02, empty for other reasons
  earned_on TEXT UNIQUE, -- the 7th day in a row, for example 2027-01-07, empty for other reasons
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- when it happened
  UNIQUE (session_id)
);
INSERT INTO new_events (id, change, reason, session_id, refill_month, created_at)
  SELECT id, change, reason, session_id, refill_month, created_at FROM parachute_events;
-- Stops the update if a row is missing.
CREATE TEMP TABLE all_copied (yes INTEGER CHECK (yes = 1));
INSERT INTO all_copied SELECT (SELECT COUNT(*) FROM parachute_events) = (SELECT COUNT(*) FROM new_events);
DROP TABLE all_copied;
DROP TABLE parachute_events;
ALTER TABLE new_events RENAME TO parachute_events;
`;

// Step 5, version 0.7.0.
const addShields = `
-- shield_events: every shield given or used, the balance is the sum of change
CREATE TABLE shield_events (
  id TEXT PRIMARY KEY, -- random event id
  change INTEGER NOT NULL, -- plus 1 when given, minus 1 when used
  reason TEXT NOT NULL CHECK (reason IN ('streak', 'used')), -- why it changed
  earned_on TEXT UNIQUE, -- the 7th day in a row, for example 2027-01-07, empty when used
  saved_day TEXT UNIQUE, -- the missed day it saved, for example 2027-01-10, empty when given
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- when it happened
);
`;

// Step 6, version 0.8.0.
const addPomodoro = `
ALTER TABLE focus_sessions ADD COLUMN focus_minutes INTEGER CHECK (focus_minutes BETWEEN 5 AND 60);
ALTER TABLE focus_sessions ADD COLUMN break_minutes INTEGER CHECK (break_minutes BETWEEN 1 AND 30);
ALTER TABLE focus_sessions ADD COLUMN cycles INTEGER CHECK (cycles IN (2, 4, 6, 8));
ALTER TABLE settings ADD COLUMN is_pomodoro INTEGER NOT NULL DEFAULT 0;
ALTER TABLE settings ADD COLUMN pomodoro_focus INTEGER NOT NULL DEFAULT 25 CHECK (pomodoro_focus BETWEEN 5 AND 60);
ALTER TABLE settings ADD COLUMN pomodoro_break INTEGER NOT NULL DEFAULT 5 CHECK (pomodoro_break BETWEEN 1 AND 30);
ALTER TABLE settings ADD COLUMN pomodoro_cycles INTEGER NOT NULL DEFAULT 2 CHECK (pomodoro_cycles IN (2, 4, 6, 8));
`;

/** All steps, oldest first. */
export const migrations: readonly string[] = [
  createTables,
  addFloatingTimer,
  allowLongerLocks,
  addBagsAndEarning,
  addShields,
  addPomodoro,
];
