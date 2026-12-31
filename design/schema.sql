-- Focus App database schema (SQLite, stored on the phone)
-- Status: version 0.8.0, 2026-12-31, personal use on one Android phone
-- There is no server database. Nothing in these tables leaves the phone.
-- The 3 bags are saved by the lock module, which needs it while the app is closed.
-- Dates and times are saved as text in ISO format. Yes and no values are saved as 1 and 0.

-- settings: always one row, the choices made on this phone
CREATE TABLE settings (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- always 1, so there is only one row
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')), -- light, dark or system
  sound_enabled INTEGER NOT NULL DEFAULT 1, -- dial clicks and vibration, 1 is on
  last_dial_minutes INTEGER NOT NULL DEFAULT 45, -- length to show next time
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- last change
  floating_timer INTEGER NOT NULL DEFAULT 1, -- countdown on top of other apps, 1 is on, added in version 0.4.0
  is_pomodoro INTEGER NOT NULL DEFAULT 0, -- how the Start page opens, 1 is Pomodoro
  pomodoro_focus INTEGER NOT NULL DEFAULT 25 CHECK (pomodoro_focus BETWEEN 5 AND 60), -- minutes of focus to show next time
  pomodoro_break INTEGER NOT NULL DEFAULT 5 CHECK (pomodoro_break BETWEEN 1 AND 30), -- minutes of break to show next time
  pomodoro_cycles INTEGER NOT NULL DEFAULT 2 CHECK (pomodoro_cycles IN (2, 4, 6, 8)) -- cycles to show next time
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

-- focus_sessions: every lock that was started, by the owner or by a routine
CREATE TABLE focus_sessions (
  id TEXT PRIMARY KEY, -- random session id
  routine_id TEXT REFERENCES routines(id) ON DELETE SET NULL, -- routine that started it, if any
  source TEXT NOT NULL CHECK (source IN ('dial', 'routine', 'pomodoro')), -- what started the lock, dial is the Start page
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'parachute', 'interrupted')), -- how it ended
  planned_minutes INTEGER NOT NULL, -- chosen length, 1 to 720 unless a routine started it, for a Pomodoro only the focus time
  focused_seconds INTEGER NOT NULL DEFAULT 0, -- time really focused
  suitcase_count INTEGER NOT NULL DEFAULT 0 CHECK (suitcase_count BETWEEN 0 AND 6), -- how many apps were allowed
  started_at TEXT NOT NULL, -- lock start
  planned_end_at TEXT NOT NULL, -- when the timer should end
  ended_at TEXT, -- real end, empty while active
  local_date TEXT NOT NULL, -- the day it counts for
  added_minutes INTEGER NOT NULL DEFAULT 0 CHECK (added_minutes IN (0, 15, 30, 45, 60)), -- made longer during the lock, not part of planned_minutes
  bag INTEGER CHECK (bag BETWEEN 1 AND 3), -- bag that was used, empty before version 0.6.0
  focus_minutes INTEGER CHECK (focus_minutes BETWEEN 5 AND 60), -- one focus part of a Pomodoro, empty for other locks
  break_minutes INTEGER CHECK (break_minutes BETWEEN 1 AND 30), -- one break of a Pomodoro, empty for other locks
  cycles INTEGER CHECK (cycles IN (2, 4, 6, 8)), -- focus parts of a Pomodoro, empty for other locks
  CHECK (source = 'routine' OR planned_minutes BETWEEN 1 AND 720)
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
  reason TEXT NOT NULL CHECK (reason IN ('starting', 'refill', 'used', 'streak')), -- why it changed
  session_id TEXT REFERENCES focus_sessions(id) ON DELETE SET NULL, -- session that ended with it or earned it, one per session
  refill_month TEXT UNIQUE, -- month of the refill, for example 2027-02, empty for other reasons
  earned_on TEXT UNIQUE, -- the 7th day in a row, for example 2027-01-07, empty for other reasons
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, -- when it happened
  UNIQUE (session_id)
);

-- shield_events: every shield given or used, the balance is the sum of change
CREATE TABLE shield_events (
  id TEXT PRIMARY KEY, -- random event id
  change INTEGER NOT NULL, -- plus 1 when given, minus 1 when used
  reason TEXT NOT NULL CHECK (reason IN ('streak', 'used')), -- why it changed
  earned_on TEXT UNIQUE, -- the 7th day in a row, for example 2027-01-07, empty when used
  saved_day TEXT UNIQUE, -- the missed day it saved, for example 2027-01-10, empty when given
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- when it happened
);

CREATE INDEX focus_sessions_date ON focus_sessions (local_date);
