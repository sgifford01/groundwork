/**
 * The shortcuts this app's spreadsheet understands (src/components/grid/Grid.tsx), written the way the
 * drills write them ("Cmd+Shift+Down").
 *
 * A lesson may mark a shortcut "try it here", and a practice sheet may ask for a key, only when it is
 * listed here (tests/lessons.test.ts checks this). Keep the list in step with Grid.tsx.
 */
const ARROWS = ['Up', 'Down', 'Left', 'Right'];

function keysFor(os: 'mac' | 'win'): string[] {
  const mod = os === 'mac' ? 'Cmd' : 'Ctrl';
  return [
    ...ARROWS,
    ...ARROWS.map((a) => `Shift+${a}`),
    ...ARROWS.map((a) => `${mod}+${a}`),
    ...ARROWS.map((a) => `${mod}+Shift+${a}`),
    'Enter',
    'Shift+Enter',
    'Tab',
    'Shift+Tab',
    'Esc',
    'Delete',
    'Backspace',
    'Home',
    `${mod}+Home`,
    'Shift+Space',
    'Ctrl+Space',
    `${mod}+A`,
    'F2',
    // Excel for Mac edits a cell with Ctrl+U; in Excel for Windows Ctrl+U is underline.
    ...(os === 'mac' ? ['Ctrl+U'] : []),
    'F4',
    `${mod}+Z`,
    `${mod}+Y`,
    `${mod}+Shift+Z`,
    'Ctrl+D',
    'Ctrl+R',
    'Ctrl+`',
  ];
}

export const GRID_SHORTCUTS: Record<'mac' | 'win', string[]> = { mac: keysFor('mac'), win: keysFor('win') };

export function gridUnderstands(combo: string, os: 'mac' | 'win'): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');
  return GRID_SHORTCUTS[os].some((k) => norm(k) === norm(combo));
}
