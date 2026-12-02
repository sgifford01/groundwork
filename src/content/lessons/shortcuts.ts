/**
 * Lessons for the five shortcut drills in Level 0, and the two practice sheets.
 *
 * Each lesson's table lists every key its drill asks for, exactly as the drill writes it (tested), so
 * the lesson teaches what the drill then checks. Extra rows are allowed.
 */
import { across, down, given, header, input, label, sheet, target, title } from '../build';
import { SheetSchema } from '../schema';
import { downFrom, fmt } from './helpers';
import type { Lesson, Practice } from './types';

const SHOPS = [
  'Coffee shop',
  'Yoga studio',
  'Tax preparer',
  'Dry cleaner',
  'Dentist',
  'Pet supplies',
  'Bookshop',
  'Nail salon',
  'Sandwich shop',
  'Insurance agent',
  'Optometrist',
  'Florist',
];
const MONTHLY = [4200, 3850, 3100, 2900, 6400, 3600, 2750, 2600, 3300, 3950, 4800, 2450];

/** A strip of twelve shops, A3:D15. `annual` decides whether column D is given or left to fill in. */
function rentRoll(annual: 'given' | 'target') {
  const cells: Parameters<typeof sheet>[1] = {
    A1: title('Shop rent roll'),
    A3: header('Unit', 'left'),
    B3: header('Tenant', 'left'),
    C3: header('Monthly rent'),
    D3: header('Annual rent'),
  };
  SHOPS.forEach((shop, i) => {
    cells[`A${4 + i}`] = label(String(101 + i));
    cells[`B${4 + i}`] = label(shop);
    cells[`C${4 + i}`] = input(MONTHLY[i], 'usd');
  });
  Object.assign(cells, down('D4', 12, annual === 'given' ? given('=C4*12', 'usd') : target('=C4*12', 'usd')));
  return cells;
}

const MOVING: Practice = {
  id: 'practice-moving',
  title: 'Practice: get around a rent roll',
  intro:
    'Nine quick moves on a real sheet. The mouse is switched off: click the sheet once, then use only the keys. Each step tells you where you start, and the timer runs from your first key press.',
  sheet: SheetSchema.parse(sheet('Shops', rentRoll('given'), { A: 70, B: 150, C: 120, D: 120 })),
  start: 'A4',
  tasks: [
    {
      say: 'Jump to the last unit at the bottom of column A.',
      from: 'A4',
      keys: { mac: ['Cmd+Down'], win: ['Ctrl+Down'] },
      check: { kind: 'select', range: 'A15' },
      par: 1,
    },
    {
      say: 'Jump to the right edge of the table, along row 15.',
      from: 'A15',
      keys: { mac: ['Cmd+Right'], win: ['Ctrl+Right'] },
      check: { kind: 'select', range: 'D15' },
      par: 1,
    },
    {
      say: 'Jump back up to the header at the top of column D.',
      from: 'D15',
      keys: { mac: ['Cmd+Up'], win: ['Ctrl+Up'] },
      check: { kind: 'select', range: 'D3' },
      par: 1,
    },
    {
      say: 'Select every tenant name: B4 down to B15.',
      from: 'B4',
      keys: { mac: ['Cmd+Shift+Down'], win: ['Ctrl+Shift+Down'] },
      check: { kind: 'select', range: 'B4:B15' },
      par: 1,
    },
    {
      say: 'Select the first shop’s row of the table: B4 across to D4.',
      from: 'B4',
      keys: { mac: ['Cmd+Shift+Right'], win: ['Ctrl+Shift+Right'] },
      check: { kind: 'select', range: 'B4:D4' },
      par: 1,
    },
    {
      say: 'Select the whole of row 8.',
      from: 'C8',
      keys: { mac: ['Shift+Space'], win: ['Shift+Space'] },
      check: { kind: 'rows', from: 8, to: 8 },
      par: 1,
    },
    {
      say: 'Select the whole of column C.',
      from: 'C8',
      keys: { mac: ['Ctrl+Space'], win: ['Ctrl+Space'] },
      check: { kind: 'columns', from: 'C', to: 'C' },
      par: 1,
      tip: 'Some computers use Ctrl+Space to switch the keyboard language, so the sheet never sees it. If nothing happens, press Skip.',
    },
    {
      say: 'Select the whole sheet.',
      from: 'C8',
      keys: { mac: ['Cmd+A'], win: ['Ctrl+A'] },
      check: { kind: 'all' },
      par: 1,
    },
    {
      say: 'Combine moves: from A4, select the monthly rents, C4 down to C15, in as few keys as you can.',
      from: 'A4',
      keys: { mac: ['Cmd+Shift+Down'], win: ['Ctrl+Shift+Down'] },
      check: { kind: 'select', range: 'C4:C15' },
      par: 3,
      tip: 'Two plain arrows take you to C4; one more shortcut selects to the bottom.',
    },
  ],
};

const FILLING: Practice = {
  id: 'practice-filling',
  title: 'Practice: fill a rent roll',
  intro:
    'Twelve steps that build two rows of a model without the mouse: write a formula once, copy it with a single key, undo, redo and check your work. Click the sheet once to start, then use only the keys.',
  sheet: SheetSchema.parse(
    sheet(
      'Rents',
      {
        ...rentRoll('target'),
        A17: label('Rent growth'),
        B17: input(0.03, 'pct1'),
        A18: header('Year', 'left'),
        B18: header('1'),
        C18: header('2'),
        D18: header('3'),
        E18: header('4'),
        F18: header('5'),
        A19: label('Annual rent'),
        B19: given('=SUM(D4:D15)', 'usd'),
        ...across('C19', 4, target('=B19*(1+$B$17)', 'usd')),
      },
      { A: 100, B: 150, C: 110, D: 110, E: 110, F: 110 },
    ),
  ),
  start: 'D4',
  tasks: [
    {
      say: 'In D4, type =C4*12 and press Enter.',
      from: 'D4',
      keys: { mac: ['Enter'], win: ['Enter'] },
      check: { kind: 'values', cells: ['D4'] },
      par: 7,
    },
    {
      say: 'Select D4 down to D15: the formula and the empty cells under it.',
      keys: { mac: ['Cmd+Down', 'Cmd+Shift+Up'], win: ['Ctrl+Down', 'Ctrl+Shift+Up'] },
      check: { kind: 'select', range: 'D4:D15' },
      par: 4,
      tip: 'From D5, Ctrl+Shift+Down would run past row 15, because column D is empty. Step left into column C, which is full: jump to its bottom, step right, then select back up to D4.',
    },
    {
      say: 'Fill the formula down.',
      keys: { mac: ['Ctrl+D'], win: ['Ctrl+D'] },
      check: { kind: 'values', cells: ['D4:D15'] },
      par: 1,
    },
    {
      say: 'Undo the fill.',
      keys: { mac: ['Cmd+Z'], win: ['Ctrl+Z'] },
      check: { kind: 'empty', cells: ['D5:D15'] },
      par: 1,
    },
    {
      say: 'Redo it.',
      keys: { mac: ['Cmd+Y'], win: ['Ctrl+Y'] },
      check: { kind: 'values', cells: ['D4:D15'] },
      par: 1,
    },
    {
      say: 'In C19, type =B19*(1+B17, press F4 to lock B17 as $B$17, then type ) and press Enter.',
      from: 'C19',
      keys: { mac: ['F4'], win: ['F4'] },
      check: { kind: 'values', cells: ['C19'] },
      par: 14,
      tip: 'On a MacBook, F4 needs the fn key: fn+F4. Excel for Mac also uses Cmd+T, which a browser keeps for opening a new tab.',
    },
    {
      say: 'Select C19 across to F19.',
      from: 'C19',
      keys: { mac: ['Shift+Right'], win: ['Shift+Right'] },
      check: { kind: 'select', range: 'C19:F19' },
      par: 3,
      tip: 'Shift+Right three times. Ctrl+Shift+Right would run to the edge of the sheet, because the cells to the right are empty.',
    },
    {
      say: 'Fill the formula right.',
      keys: { mac: ['Ctrl+R'], win: ['Ctrl+R'] },
      check: { kind: 'values', cells: ['C19:F19'] },
      par: 1,
    },
    {
      say: 'Show the formulas instead of the values.',
      keys: { mac: ['Ctrl+`'], win: ['Ctrl+`'] },
      check: { kind: 'formulas', on: true },
      par: 1,
      tip: 'The ` key is above Tab, next to 1. Look at how the references moved as you filled.',
    },
    {
      say: 'Go back to showing values.',
      keys: { mac: ['Ctrl+`'], win: ['Ctrl+`'] },
      check: { kind: 'formulas', on: false },
      par: 1,
    },
    {
      say: 'Open D9 to read its formula.',
      from: 'D9',
      keys: { mac: ['Ctrl+U'], win: ['F2'] },
      check: { kind: 'editing', on: true },
      par: 1,
    },
    {
      say: 'Leave the cell without changing anything.',
      keys: { mac: ['Esc'], win: ['Esc'] },
      check: { kind: 'editing', on: false },
      par: 1,
    },
  ],
};

export const SHORTCUT_LESSONS: Lesson[] = [
  {
    id: 'shortcuts-moving',
    title: 'Moving and selecting with the keyboard',
    minutes: 3,
    items: ['l0-refs-shortcut-navigate'],
    goal: 'Jump to the edge of a table, select a whole block, row or column, and move between sheets without the mouse.',
    body: [
      'People who are quick in Excel are not typing faster. They move faster: one key press takes them to the bottom of a long rent roll, and one more selects the whole column.',
      'Most of these keys use the edge of the data. Hold Cmd (Mac) or Ctrl (Windows) and press an arrow: Excel moves along the row or column and stops on the last filled cell before an empty one. Start on an empty cell and it jumps to the next filled cell instead. Add Shift to any move and Excel selects every cell it passes over.',
      'Whole rows and whole columns have their own keys, and two more take you to the next sheet or to any cell by its address. On a Mac keyboard, Cmd is the Command key and Alt is the Option key.',
    ],
    points: [
      'Cmd or Ctrl with an arrow: jump to the edge of the data.',
      'Add Shift to any move to select as you go.',
      'Shift+Space selects the row; Ctrl+Space selects the column.',
      'Ctrl+G (Go To) jumps to any cell address or named range.',
    ],
    shortcuts: [
      { action: 'Jump to the right edge of the data', mac: 'Cmd+Right', win: 'Ctrl+Right', here: true },
      { action: 'Jump to the bottom edge of the data', mac: 'Cmd+Down', win: 'Ctrl+Down', here: true },
      { action: 'Select from here to the bottom edge of the data', mac: 'Cmd+Shift+Down', win: 'Ctrl+Shift+Down', here: true },
      { action: 'Select the entire row', mac: 'Shift+Space', win: 'Shift+Space', here: true },
      { action: 'Select the entire column', mac: 'Ctrl+Space', win: 'Ctrl+Space', here: true },
      { action: 'Select the whole sheet', mac: 'Cmd+A', win: 'Ctrl+A', here: true },
      { action: 'Move to the next sheet', mac: 'Alt+Right', win: 'Ctrl+PageDown' },
      { action: 'Open the Go To dialog', mac: 'Ctrl+G', win: 'Ctrl+G' },
    ],
    practice: MOVING,
    pitfalls: [
      'A gap stops the jump. In a column with one empty cell, Ctrl+Down stops just above the gap: press it again to carry on, and check that you reached the real end.',
      'From the last filled cell of a column, Ctrl+Down runs all the way to the last row of the sheet. Ctrl+Up brings you back.',
      'Some computers keep Ctrl+Space for switching the keyboard language (on a Mac, a setting under Keyboard Shortcuts, Input Sources), and then Excel never receives it.',
    ],
  },
  {
    id: 'shortcuts-filling',
    title: 'Editing and filling formulas',
    minutes: 4,
    items: ['l0-core-shortcut-edit'],
    goal: 'Write a formula once and copy it down a column or across a row with one key, fix it without retyping, and check every formula on a sheet at a glance.',
    body: [
      'In a model you rarely type the same formula twice. You write it once, in the first cell, select it together with the empty cells it should fill, and press Ctrl+D to fill down or Ctrl+R to fill right. The top (or left) cell is copied into the rest, and its references move as they are copied, exactly as they do with copy and paste. A $ is what stops a reference from moving.',
      'To change a formula, open the cell instead of typing over it: F2 on Windows, Ctrl+U on a Mac. Inside a formula, F4 (Cmd+T in Excel for Mac) cycles the $ signs on the reference at the cursor. Esc leaves the cell without changing anything.',
      'Two habits catch mistakes. Undo and redo work one change at a time, so press them again to go further. Ctrl+` (the key above Tab) shows every formula in place of its value: a number typed over one formula in a row stands out at once.',
    ],
    points: [
      'Select the formula and the cells to fill, then Ctrl+D (down) or Ctrl+R (right).',
      'References move as they are filled; $ stops them.',
      'F2 (Windows) or Ctrl+U (Mac) opens a cell; Esc leaves it unchanged.',
      'Ctrl+` shows formulas. Press it again to go back to values.',
    ],
    examples: [
      {
        title: 'One formula, filled down',
        cells: {
          A3: 'Unit',
          B3: 'Monthly rent',
          C3: 'Annual rent',
          A4: '101',
          A5: '102',
          A6: '103',
          A7: '104',
          B4: 2450,
          B5: 2600,
          B6: 2380,
          B7: 2725,
          ...downFrom('C4', 4, '=B4*12'),
        },
        formats: fmt({ usd: 'B4:C7' }),
        note: 'Only C4 was typed. C5 to C7 were filled with Ctrl+D, so each row points at its own monthly rent. Turn on Show formulas to watch the row number move.',
      },
    ],
    shortcuts: [
      { action: 'Edit the active cell', mac: 'Ctrl+U', win: 'F2', here: true },
      { action: 'Cycle $ anchors on a reference while editing', mac: 'Cmd+T', win: 'F4', here: 'F4' },
      { action: 'Fill right', mac: 'Ctrl+R', win: 'Ctrl+R', here: true },
      { action: 'Fill down', mac: 'Ctrl+D', win: 'Ctrl+D', here: true },
      { action: 'Undo', mac: 'Cmd+Z', win: 'Ctrl+Z', here: true },
      { action: 'Redo', mac: 'Cmd+Y', win: 'Ctrl+Y', here: true },
      { action: 'Show formulas instead of values', mac: 'Ctrl+`', win: 'Ctrl+`', here: true },
      { action: 'Insert today’s date', mac: 'Ctrl+;', win: 'Ctrl+;' },
    ],
    practice: FILLING,
    pitfalls: [
      'Ctrl+D with only one cell selected copies the cell above it into that cell. To fill a formula downwards, select it and the empty cells below first.',
      'Ctrl+Shift+Down from a formula with empty cells below runs to the bottom of the sheet. Go down a full column next to it, step across and select back up, as the practice sheet shows.',
      'Typing over a cell replaces the whole formula. Open it with F2 or Ctrl+U to change one part.',
      'Ctrl+; types today’s date as a fixed value that never updates. For a date that should move with the calendar, use =TODAY() instead.',
    ],
  },
  {
    id: 'shortcuts-formulas',
    title: 'Formula and structure shortcuts',
    minutes: 3,
    items: ['l0-core-shortcut-formulas'],
    goal: 'Know the keys for adding up a column, recalculating, pasting values only, tracing a formula, starting a new line in a cell, and inserting or deleting rows.',
    body: [
      'These shortcuts open Excel features rather than move around a sheet, so this app’s sheet cannot run them. Learn them here, then try each one in Excel itself.',
      'AutoSum (Alt+= on Windows, Cmd+Shift+T on a Mac) writes a SUM of the numbers next to the cell, usually the block above it. Look at the range it picks before you press Enter. F9 recalculates, which matters when a workbook has been set to manual calculation. Paste Special opens the box where you choose to paste only values, only formats, or to swap rows and columns.',
      'Ctrl+[ jumps to the cells a formula uses: the quickest way to trace where a number comes from. Alt+Enter (Ctrl+Alt+Enter on a Mac) starts a new line inside a cell, for long labels. Ctrl+Shift+= inserts cells and Cmd+- or Ctrl+- deletes them; select whole rows first with Shift+Space and they insert or delete whole rows.',
    ],
    points: [
      'AutoSum guesses the range: always check it.',
      'Paste Special, then Values, turns formulas into fixed numbers.',
      'Ctrl+[ follows a formula back to its inputs.',
      'Shift+Space, then Ctrl+Shift+=, inserts a whole row.',
    ],
    examples: [
      {
        title: 'What AutoSum writes',
        cells: {
          A3: 'Operating expense',
          B3: 'Annual',
          A4: 'Property taxes',
          A5: 'Insurance',
          A6: 'Repairs',
          A7: 'Management',
          B4: 142000,
          B5: 38500,
          B6: 61000,
          B7: 47200,
          A8: 'Total',
          B8: '=SUM(B4:B7)',
        },
        formats: fmt({ usd: 'B4:B8' }),
        note: 'Pressing AutoSum in B8 writes =SUM(B4:B7), the block of numbers directly above. It stops at the first empty cell or label, which is why you check the range before pressing Enter.',
      },
    ],
    shortcuts: [
      { action: 'AutoSum the cells above', mac: 'Cmd+Shift+T', win: 'Alt+=' },
      { action: 'Recalculate the workbook', mac: 'F9', win: 'F9' },
      { action: 'Open Paste Special', mac: 'Ctrl+Cmd+V', win: 'Ctrl+Alt+V' },
      { action: 'Select the cells this formula refers to', mac: 'Ctrl+[', win: 'Ctrl+[' },
      { action: 'Start a new line inside a cell', mac: 'Ctrl+Alt+Enter', win: 'Alt+Enter' },
      { action: 'Insert cells, rows or columns', mac: 'Ctrl+Shift+=', win: 'Ctrl+Shift+=' },
      { action: 'Delete cells, rows or columns', mac: 'Cmd+-', win: 'Ctrl+-' },
    ],
    pitfalls: [
      'A cell pasted as values no longer updates. Paste values only when you mean to freeze a number, and colour it blue, because it is now an input.',
      'Deleting a row that a formula points at turns the formula into #REF!. Check the totals after deleting rows.',
      'A subtotal or an empty row inside a block makes AutoSum pick the wrong range.',
    ],
    functions: ['SUM'],
  },
  {
    id: 'shortcuts-formats',
    title: 'Number format shortcuts',
    minutes: 3,
    items: ['l0-hygiene-shortcut-format'],
    goal: 'Format a number as a percentage, currency, a number with commas, a date or plain General in one key press, and know that a format never changes the value.',
    body: [
      'A format changes how a number looks, never the number itself. A cap rate of 0.05 formatted as a percentage shows 5%, and every formula that uses the cell still sees 0.05.',
      'The format shortcuts are Ctrl+Shift with a number key, and on a US keyboard the symbol on that key is the hint: Shift+5 is %, so Ctrl+Shift+5 is percent; Shift+4 is $, so Ctrl+Shift+4 is currency. Ctrl+Shift+1 (the ! key) gives a number with commas, Ctrl+Shift+3 (the # key) a date, and Ctrl+Shift+` (the ~ key) goes back to General.',
      'Cmd+1 or Ctrl+1 opens the Format Cells box for everything else, such as the number of decimals, and Cmd+B or Ctrl+B makes a label bold.',
    ],
    points: [
      'A format changes the look, not the value.',
      'Ctrl+Shift with 5 (percent), 4 (currency), 1 (commas), 3 (date), ` (General).',
      'Cmd+1 or Ctrl+1 opens Format Cells for anything else.',
    ],
    examples: [
      {
        title: 'The same values, formatted two ways',
        cells: {
          A3: 'Cap rate, General',
          B3: 0.0525,
          A4: 'Cap rate, percent',
          B4: '=B3',
          A6: 'Price, General',
          B6: 2450000,
          A7: 'Price, currency',
          B7: '=B6',
          A9: 'Closing date, General',
          B9: '=DATE(2027,6,30)',
          A10: 'Closing date, date',
          B10: '=B9',
        },
        formats: { ...fmt({ general: 'B3 B6 B9', pct2: 'B4', usd: 'B7', date: 'B10' }) },
        note: 'Each pair holds exactly the same value: only the format differs. The date shows as a count of days under General, because that is how Excel stores every date.',
      },
    ],
    shortcuts: [
      { action: 'Open the Format Cells dialog', mac: 'Cmd+1', win: 'Ctrl+1' },
      { action: 'Bold', mac: 'Cmd+B', win: 'Ctrl+B' },
      { action: 'Apply percent format', mac: 'Ctrl+Shift+5', win: 'Ctrl+Shift+5' },
      { action: 'Apply currency format', mac: 'Ctrl+Shift+4', win: 'Ctrl+Shift+4' },
      { action: 'Apply number format with commas', mac: 'Ctrl+Shift+1', win: 'Ctrl+Shift+1' },
      { action: 'Apply date format', mac: 'Ctrl+Shift+3', win: 'Ctrl+Shift+3' },
      { action: 'Apply General format', mac: 'Ctrl+Shift+`', win: 'Ctrl+Shift+`' },
    ],
    pitfalls: [
      'Applying the percent format to a cell that holds 5 shows 500%. Percentages are stored as fractions, so the cell needs 0.05 (or type 5% directly).',
      'Showing fewer decimals does not round the value. Use ROUND when the value itself must be rounded.',
      'A date that shows as a five-digit number has lost its format, not its value: Ctrl+Shift+3 brings it back.',
    ],
    functions: ['ROUND', 'DATE'],
  },
  {
    id: 'shortcuts-tidying',
    title: 'Tidying a sheet',
    minutes: 3,
    items: ['l0-hygiene-shortcut-structure'],
    goal: 'Hide or group rows and columns, filter a list, outline a block, find anything and save, all from the keyboard.',
    body: [
      'These shortcuts keep a model readable. Grouping (Cmd+Shift+K on a Mac, Alt+Shift+Right on Windows) folds rows or columns away behind a small + button. Hiding (Ctrl+9 for rows, Ctrl+0 for columns) folds them away with no button at all. In a model, grouping is the polite choice: a reader can see that something is folded and open it.',
      'Filters (Cmd+Shift+F on a Mac, Ctrl+Shift+L on Windows) put drop-down arrows on a header row, so you can show only the vacant units, or only the leases that expire next year. An outline border marks a block such as the inputs, Find jumps to any word or number, and saving often is the cheapest insurance in Excel.',
    ],
    points: [
      'Group (with a + button) rather than hide, so nothing is folded away out of sight.',
      'Filters go on the header row of a list.',
      'Find: Cmd+F or Ctrl+F. Save: Cmd+S or Ctrl+S.',
    ],
    shortcuts: [
      { action: 'Hide the selected columns', mac: 'Ctrl+0', win: 'Ctrl+0' },
      { action: 'Hide the selected rows', mac: 'Ctrl+9', win: 'Ctrl+9' },
      { action: 'Group the selected rows or columns', mac: 'Cmd+Shift+K', win: 'Alt+Shift+Right' },
      { action: 'Turn filters on or off', mac: 'Cmd+Shift+F', win: 'Ctrl+Shift+L' },
      { action: 'Add an outline border', mac: 'Cmd+Alt+0', win: 'Ctrl+Shift+7' },
      { action: 'Find', mac: 'Cmd+F', win: 'Ctrl+F' },
      { action: 'Save', mac: 'Cmd+S', win: 'Ctrl+S' },
    ],
    pitfalls: [
      'SUM still adds rows hidden by a filter, so a total under a filtered list does not match what you can see.',
      'Hidden rows are easy to miss when checking a model. Look for skipped row numbers or column letters in the headers.',
    ],
  },
];
