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

/**
 * All squares of a grid, scattered over a number of paths. Hiding one path after another uncovers what is
 * below. They are a little larger than 1, so no thin lines show between them.
 */
export function coverParts(columns: number, rows: number, count: number): string[] {
  const parts = Array.from({ length: count }, () => '');
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      // Looks random but is always the same.
      const mixed = Math.imul(x * 73 + y * 179 + 1, 2654435761) >>> 0;
      parts[Math.floor((mixed / 2 ** 32) * count)] += `M${x - 0.05} ${y - 0.05}h1.1v1.1h-1.1Z`;
    }
  }
  return parts;
}
