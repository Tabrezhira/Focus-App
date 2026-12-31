// The times and texts of a Pomodoro. The same examples are in PomodoroRulesTest.kt.
import { describe, expect, it } from 'vitest';

import {
  CYCLES,
  dotsOf,
  FIRST_POMODORO,
  focusMinutes,
  focusSpans,
  partText,
  planText,
  setPart,
  totalMinutes,
} from '@/lib/rules/pomodoro';

const plan = (focus: number, rest: number, cycles: number) => ({ focus, rest, cycles });
const at = (hour: number, minute: number, day = 5) => new Date(2027, 0, day, hour, minute);
const spans = (minutes: number, p = plan(25, 5, 2)) =>
  focusSpans(at(10, 0), minutes * 60, p).map(({ startedAt, seconds }) => [
    `${startedAt.getHours()}:${String(startedAt.getMinutes()).padStart(2, '0')}`,
    seconds / 60,
  ]);

it('starts with 25, 5 and 2 the first time', () => {
  expect(FIRST_POMODORO).toEqual(plan(25, 5, 2));
  expect(CYCLES).toEqual([2, 4, 6, 8]);
});

it('keeps focus at 5 to 60 and a break at 1 to 30 minutes', () => {
  const set = (part: 'focus' | 'rest', wanted: number) => setPart(FIRST_POMODORO, part, wanted);
  expect(set('focus', 4)).toEqual(plan(5, 5, 2));
  expect(set('focus', 61)).toEqual(plan(60, 5, 2));
  expect(set('rest', 0)).toEqual(plan(25, 1, 2));
  expect(set('rest', 31)).toEqual(plan(25, 30, 2));
  expect(set('rest', 12.4)).toEqual(plan(25, 12, 2));
});

it('has no break after the last cycle', () => {
  expect(totalMinutes(plan(25, 5, 2))).toBe(55);
  expect(totalMinutes(plan(25, 5, 4))).toBe(115);
  expect(focusMinutes(plan(25, 5, 4))).toBe(100);
  expect(dotsOf(plan(25, 5, 4))).toEqual([true, false, true, false, true, false, true]);
});

describe('planText', () => {
  it('says when the phone opens and when all is over', () => {
    expect(planText(at(10, 0), plan(25, 5, 2))).toBe('Open from 10:25 to 10:30 · Done at 10:55');
  });
  it('says the first break if there are more', () => {
    expect(planText(at(10, 0), plan(25, 5, 4))).toBe('First break 10:25 to 10:30 · Done at 11:55');
  });
  it('says so if it ends the next day', () => {
    expect(planText(at(23, 30), plan(25, 5, 2))).toBe(
      'Open from 23:55 to 00:00 · Done at 00:25 tomorrow',
    );
  });
});

describe('partText', () => {
  it('names the part and what comes next', () => {
    expect(partText({ isBreak: false, cycle: 1 }, 2)).toEqual({ title: 'Focus', text: '1 of 2' });
    expect(partText({ isBreak: true, cycle: 1 }, 2)).toEqual({
      title: 'Break',
      text: 'Next: focus 2 of 2',
    });
  });
});

describe('focusSpans', () => {
  it('leaves out the breaks', () => {
    expect(spans(50)).toEqual([
      ['10:00', 25],
      ['10:30', 25],
    ]);
  });
  it('stops where the focus stopped', () => {
    expect(spans(0)).toEqual([]);
    expect(spans(10)).toEqual([['10:00', 10]]);
    expect(spans(25)).toEqual([['10:00', 25]]);
    expect(spans(35)).toEqual([
      ['10:00', 25],
      ['10:30', 10],
    ]);
  });
  it('is one span for a normal lock', () => {
    expect(focusSpans(at(10, 0), 600, null)).toEqual([{ startedAt: at(10, 0), seconds: 600 }]);
  });
});
