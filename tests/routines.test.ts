// Saving routines, with a real database and a pretend lock module.
import { beforeEach, expect, it } from 'vitest';

import type { RoutineToRun } from '@/lib/api/lock';
import { createRoutines } from '@/lib/api/routine-store';
import type { Db } from '@/lib/db/db';

import { problemIn } from '@/lib/rules/routines';
import { testDb } from './helpers/test-db';

let db: Db;
let now: number;
let running: boolean;
let sent: RoutineToRun[][];
let ids: number;
let routines: ReturnType<typeof createRoutines>;

const work = { name: 'Deep Work', days: [5, 1], start: '09:00', end: '11:00' };
const clash = { name: 'Clash', days: [1], start: '10:00', end: '12:00' };
const saved = () => routines.list().map((r) => r.name);
const add = (draft: typeof work) => {
  expect(routines.save(draft)).toBeNull();
  const routine = routines.list().find((r) => r.name === draft.name);
  if (!routine) throw new Error('not saved');
  return routine;
};

beforeEach(() => {
  db = testDb();
  now = new Date(2027, 0, 5, 12).getTime();
  running = false;
  sent = [];
  ids = 0;
  routines = createRoutines({
    db,
    now: () => new Date(now),
    newId: () => `r${++ids}`,
    isLocked: () => running,
    send: (list) => sent.push(list),
  });
});

it('saves a new routine switched on, and sends it to the lock module', () => {
  expect(add(work)).toEqual({ id: 'r1', ...work, days: [1, 5], isActive: true });
  expect(sent).toEqual([[{ id: 'r1', ...work, days: [1, 5], since: now }]]);
});

it('gives an empty name a default', () => {
  expect(routines.save({ ...work, name: ' ' })).toBeNull();
  expect(saved()).toEqual(['Focus Block']);
});

it('returns the problem and saves nothing', () => {
  expect(routines.save({ ...work, days: [] })).toBe('Choose at least one day');
  add(work);
  expect(routines.save(clash)).toBe('Overlaps Deep Work');
  expect(saved()).toEqual(['Deep Work']);
  expect(sent).toHaveLength(1);
});

it('tells the problem while editing, without the routine itself being in the way', () => {
  const { id } = add(work);
  expect(problemIn({ ...work, start: '09:30' }, id, routines.list())).toBeNull();
  expect(problemIn(clash, undefined, routines.list())).toBe('Overlaps Deep Work');
  routines.setActive(id, false);
  expect(problemIn(clash, undefined, routines.list())).toBeNull();
});

it('changes a routine, which then counts from now', () => {
  const { id } = add(work);
  now += 60_000;
  expect(routines.save({ ...work, start: '09:30' }, id)).toBeNull();
  expect(routines.list()).toMatchObject([{ id, start: '09:30', isActive: true }]);
  expect(sent.at(-1)).toMatchObject([{ id, start: '09:30', since: now }]);
});

it('switches off and on, and checks overlaps again', () => {
  const { id } = add(work);
  expect(routines.setActive(id, false)).toBeNull();
  expect(sent.at(-1)).toEqual([]);
  add(clash);
  expect(routines.setActive(id, true)).toBe('Overlaps Clash');
  expect(routines.list().find((r) => r.id === id)?.isActive).toBe(false);
});

it('counts a routine from when it was switched on again', () => {
  const { id } = add(work);
  // Already on, so nothing changes.
  now += 1000;
  routines.setActive(id, true);
  expect(sent).toHaveLength(1);
  routines.setActive(id, false);
  now += 3_600_000;
  routines.setActive(id, true);
  expect(sent.at(-1)).toMatchObject([{ id, since: now }]);
});

it('changes one that is switched off without checking overlaps', () => {
  const { id } = add(work);
  routines.setActive(id, false);
  add(clash);
  expect(routines.save({ ...work, start: '09:30' }, id)).toBeNull();
  expect(routines.list().find((r) => r.id === id)).toMatchObject({
    start: '09:30',
    isActive: false,
  });
});

it('deletes a routine but keeps its sessions', () => {
  const { id } = add(work);
  db.run(
    `INSERT INTO focus_sessions (id, routine_id, source, status, planned_minutes, started_at, planned_end_at, local_date)
     VALUES ('s', ?, 'routine', 'completed', 120, '2027-01-04', '2027-01-04', '2027-01-04')`,
    [id],
  );
  routines.remove(id);
  expect(saved()).toEqual([]);
  expect(sent.at(-1)).toEqual([]);
  // A change that was still waiting doesn't bring it back.
  routines.save({ ...work, name: 'Late' }, id);
  expect(saved()).toEqual([]);
  expect(db.all('SELECT id, routine_id FROM focus_sessions')).toEqual([
    { id: 's', routine_id: null },
  ]);
});

it('refuses every change during a lock', () => {
  const { id } = add(work);
  running = true;
  expect(() => routines.save(work, id)).toThrow('during a lock');
  expect(() => routines.setActive(id, false)).toThrow('during a lock');
  expect(() => routines.remove(id)).toThrow('during a lock');
  expect(routines.list()).toMatchObject([{ isActive: true }]);
});

it('lists by start time and sends the same list again when the app opens', () => {
  add(work);
  add({ name: 'Early', days: [2], start: '06:00', end: '07:00' });
  expect(saved()).toEqual(['Early', 'Deep Work']);
  now += 1000;
  routines.sendAll();
  expect(sent.at(-1)).toEqual(sent.at(-2));
});
