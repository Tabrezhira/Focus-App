// Text is readable in both themes.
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

describe.each(['light', 'dark'] as const)('%s theme', (name) => {
  const c = colors[name];
  it.each([
    ['text on background', c.text, c.background],
    ['text on card', c.text, c.card],
    ['muted text on background', c.textMuted, c.background],
    ['muted text on card', c.textMuted, c.card],
    ['muted text on quiet card', c.textMuted, c.cardAlt],
    ['text on accent', c.onAccent, c.accent],
  ])('%s is readable (4.5 to 1)', (_label, front, back) => {
    expect(contrast(front, back)).toBeGreaterThanOrEqual(4.5);
  });
});

it('has no text smaller than 12', () => {
  expect(Math.min(...Object.values(textSizes))).toBeGreaterThanOrEqual(12);
});
