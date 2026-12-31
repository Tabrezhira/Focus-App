// The app's numbers and name, made of squares: 5 high and mostly 3 wide.

/** Every text is this many squares high. */
export const PIXEL_HEIGHT = 5;

// One word for each row, from top to bottom. A # is a square.
const drawings: Record<string, string> = {
  0: '### #.# #.# #.# ###',
  1: '##. .#. .#. .#. ###',
  2: '### ..# ### #.. ###',
  3: '### ..# ### ..# ###',
  4: '#.# #.# ### ..# ..#',
  5: '### #.. ### ..# ###',
  6: '### #.. ### #.# ###',
  7: '### ..# ..# ..# ..#',
  8: '### #.# ### #.# ###',
  9: '### #.# ### ..# ###',
  ':': '. # . # .',
  F: '### #.. ##. #.. #..',
  O: '### #.# #.# #.# ###',
  C: '### #.. #.. #.. ###',
  U: '#.# #.# #.# #.# ###',
  S: '### #.. ### ..# ###',
  D: '##. #.# #.# #.# ##.',
  E: '### #.. ### #.. ###',
  N: '#...# ##..# #.#.# #..## #...#',
};

function rowsOf(character: string): string[] {
  const drawing = drawings[character];
  if (!drawing) throw new Error(`There is no drawing for ${character}`);
  return drawing.split(' ');
}

const widthOf = (character: string) => rowsOf(character)[0]?.length ?? 0;

/** The width of a text in squares, with one empty square between characters. */
export function pixelWidth(text: string): number {
  return [...text].reduce((width, character) => width + widthOf(character) + 1, -1);
}

/** The text as one SVG path, where a square is 1 by 1. */
export function pixelPath(text: string): string {
  let left = 0;
  let path = '';
  for (const character of text) {
    const from = left;
    rowsOf(character).forEach((row, y) => {
      for (const { 0: squares, index } of row.matchAll(/#+/g)) {
        path += `M${from + index} ${y}h${squares.length}v1h-${squares.length}Z`;
      }
    });
    left += widthOf(character) + 1;
  }
  return path;
}

/** The squares of a text spread over a number of paths, so they can appear one group after another. */
export function pixelParts(text: string, count: number): string[] {
  const parts = Array.from({ length: count }, () => '');
  let left = 0;
  let n = 0;
  for (const character of text) {
    rowsOf(character).forEach((row, y) => {
      for (const { index } of row.matchAll(/#/g)) {
        // Steps of 7 look scattered, and each group gets about the same number of squares.
        const part = (n * 7 + y * 3) % count;
        parts[part] += `M${left + index} ${y}h1v1h-1Z`;
        n += 1;
      }
    });
    left += widthOf(character) + 1;
  }
  return parts;
}
