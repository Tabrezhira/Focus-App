# Batch 1: design

Layouts are in `design/wireframes/`, colors in `ui-theme/theme.json`, tables in `design/schema.sql`.

## Data
- Tables made now: all five from `schema.sql`. `routines` stays empty until Batch 3.
- The table version is kept in SQLite's `user_version`. Migration 1 creates everything.
- Parachute balance is the sum of `parachute_events.change`.

## Who keeps what
| Part | Keeps |
|---|---|
| Lock module (Kotlin) | Running lock, Suitcase list, endings not yet saved |
| SQLite | Sessions, floors, parachutes, settings |

## How a session is saved
1. **Start:** the app saves an `active` session, then starts the lock with the same id. If the lock can't start, the session is removed.
2. **End:** the module writes down the id, the reason and the time, then unlocks.
3. **Save:** the app reads the ending and saves the session, floor and parachute together, or not at all. Then it tells the module to forget it.

If the app stops between any two steps, the next opening finishes the job. The session id stops anything from being saved twice.

## Changes to the lock module
- Track every app on screen, not only the last one opened, for split screen.
- Check permissions during a lock, with a warning notification and the 1 minute limit.
- Notice a force stop through Android's list of recent app exits.
- New: `listApps`, `getSuitcase`, `saveSuitcase`, `openApp`, `openPhone`, `endWithParachute`, `getEndings`, `clearEnding`.
- The cover page gets the final design, with the blocked app's icon and name.

## Pages
| Page | Main parts |
|---|---|
| `/allow-access` | 4 steps, Continue |
| `/focus` | Minutes, unlock time, −15 −5 +5 +15, dial, Suitcase row, Start |
| `/suitcase` | 4 spaces, app list with search, Done |
| `/lock` | Countdown ring, packed apps, Phone, parachute sheet |
| Blocked app | Icon, message, Close. Drawn by the module |
| `/session/[id]` | How it ended, time focused, Done |
| `/settings` | Parachutes, permissions, theme, sound, version |

The bottom bar appears in Batch 2, because there is only one tab now.

## Accessibility
- The dial works with a screen reader's up and down actions, and with the step buttons.
- The 1.5 second hold has another way for screen reader users: a confirm step.
- Animations are reduced when the phone asks for it.

## New libraries
| Library | Why |
|---|---|
| `expo-sqlite` | Tables on the phone |
| `expo-haptics`, `expo-audio` | Dial vibration and click |
| `react-native-svg` | Dial and countdown ring |
| `react-native-gesture-handler`, `react-native-reanimated` | Smooth dial and hold button. Already installed for Expo |
| Space Grotesk and JetBrains Mono files | The app's fonts, stored in the app |

## MCP tools
None. The owner removed the MCP server.
