# Focus App: user flows

Status: Draft 3 · 2026-12-29 · personal use on one Android phone

One chart per batch. Every box names a page in `screen-map.md`. Rounded boxes are things the phone does by itself. All data stays on the phone.

## Batch 1: Lock

```mermaid
flowchart TD
  A([App opened]) --> C{All permissions on?}
  C -->|No| D[Allow access]
  C -->|Yes| F[Focus dial]
  D -->|All steps ticked| E[Bags: pack up to 6 apps in each of 3 bags]
  D -->|A step is missing| D
  E --> F
  F -->|Change apps| E
  F -->|Set 5 to 180 min, tap Start| G[Lock screen]
  G -->|Opens an allowed app| H([Packed app opens])
  H --> G
  G -->|Opens any other app| I[Blocked app]
  I --> G
  G -->|Timer ends| J([Phone unlocks])
  J --> K[Session complete]
  G -->|Slide to exit, parachute left| L([Parachute used, phone unlocks])
  L --> K
  G -->|Permission removed in phone settings| M([Session marked interrupted])
  M --> K
  K --> F
  F --> N[Settings]
  N --> F
```

## Batch 2: Tower

```mermaid
flowchart TD
  A[Lock screen] -->|Timer ends| B[Session complete]
  B --> C{First completed session today?}
  C -->|Yes| D([Floor added, streak +1])
  C -->|No| E([Totals updated only])
  D --> F[Tower]
  E --> F
  F --> G[Focus dial]
  H([A day passes with no floor]) --> I([Streak returns to 0, floors stay])
  I --> F
```

## Batch 3: Routines

```mermaid
flowchart TD
  A[Routines] -->|New| B[Edit routine]
  A -->|Tap a routine| B
  B -->|Blank or from a built-in template| C[Name, days, start and end time: Edit routine]
  C -->|Save| A
  A -->|Switch on or off| A
  D([Start time arrives]) --> E[Lock screen]
  E -->|End time arrives| F[Session complete]
  E -->|Parachute used| F
  F --> G[Tower]
  E -.->|Running routine cannot be switched off or edited| A
```
