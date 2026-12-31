// Text is readable in both themes.
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { colors, textSizes } from '@/theme/tokens';

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(['light', 'dark', 'black'] as const)('%s theme', (name) => {
  const c = colors[name];
  it.each([
    ['text on background', c.text, c.background],
    ['text on card', c.text, c.card],
    ['text on quiet card', c.text, c.cardAlt],
    ['text on a chosen card', c.background, c.text],
    ['muted text on background', c.textMuted, c.background],
    ['muted text on card', c.textMuted, c.card],
    ['muted text on quiet card', c.textMuted, c.cardAlt],
    ['text on accent', c.onAccent, c.accent],
  ])('%s is readable (4.5 to 1)', (_label, front, back) => {
    expect(contrast(front, back)).toBeGreaterThanOrEqual(4.5);
  });

  it('the lines of a ruler and the frame of a field are visible (3 to 1)', () => {
    expect(contrast(c.textMuted, c.card)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.textMuted, c.background)).toBeGreaterThanOrEqual(3);
  });

  // The open tab, the slider's line and a switch that is on. All of them sit on a card.
  it('orange signs stand out on a card (3 to 1)', () => {
    expect(contrast(c.accent, c.card)).toBeGreaterThanOrEqual(3);
  });
});

it('uses the same colors over other apps as during a lock', () => {
  const overlay = readFileSync(
    'modules/focus-lock/android/src/main/java/expo/modules/focuslock/OverlayStyle.kt',
    'utf8',
  );
  const { background, text, textMuted, accent, onAccent } = colors.black;
  const used = [...overlay.matchAll(/parseColor\("(#\w+)"\)/g)].map((match) => match[1]);
  expect(used).toEqual([background, text, textMuted, accent, onAccent]);
});

it('has no text smaller than 12', () => {
  expect(Math.min(...Object.values(textSizes))).toBeGreaterThanOrEqual(12);
});
