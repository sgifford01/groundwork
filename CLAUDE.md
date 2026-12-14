# Groundwork: guide for Claude Code sessions

A local Vite + React + TypeScript app that teaches real estate development with spaced repetition and self-grading tasks. It began as "Pro Forma Gym", an Excel and pro forma trainer; that course is now the **core category** of a larger app with eight more categories. (The folder, the localStorage key and the backup file id still say `pro-forma-gym` on purpose.)

The owner is a real estate student, not a developer: explain changes in plain English and always finish by running `npm run validate`.

## READ THIS FIRST: the Excel & Pro Forma section is protected

The Excel & Pro Forma course (Levels 0 to 5, three capstones, the grid, the grader, its 204 questions) is finished and is the main section of the app. When working on anything else:

- **Do not edit `src/content/items/` or `src/content/topics.ts`.** No content edits, removals or restructuring.
- **Do not edit the tests that existed before the category system** (`content`, `coverage`, `grader`, `engine`, `learn`, `xlsx`, `functions`, `finance`). They must pass exactly as written.
- `ALL_ITEMS` means the core course. `ITEM_TYPE_LABELS` is its 14 types. Keep both that way.
- Shared code may be extended only additively (new optional fields and functions). If an existing test fails, the change is wrong.
- **Never risk saved progress.** It is stored under `pro-forma-gym/v1`, keyed by question id. Do not rename the key, change the stored shape without a migration, or change an existing id. If a change could affect saved progress, stop and ask the owner.

Changes to the core course itself happen only when the owner asks for them explicitly.

## The category system

Every topic is a standalone category, listed in **`src/content/categories/registry.ts`** (slug, title, tier, status, summary and bullets for the tile overlay, objectives, subtopics with target counts, `needsLegalVerification`, recommended build model). The home screen tiles, the overlay each tile opens, landing pages (`/#/c/<slug>`), per-category review queues, the Library picker and `npm run category-status` are all generated from it. A new category needs a registry entry and a folder; no per-category code.

| Category | Slug | Tier | Build with |
|---|---|---|---|
| Excel & Pro Forma Modeling | `excel-proforma` | Core | built |
| Commercial Leases & ARGUS | `argus` | Large (70) | Fable 5.2 high |
| Plan Reading & Building Program | `plan-reading` | Large (70) | Fable 5.2 high |
| Entitlements & Zoning | `entitlements` | Medium (40), legal verification | Opus 5.5 high |
| Market Analysis | `market-analysis` | Large (70) | Opus 5.5 high |
| Acquisitions & Closing | `acquisitions` | Large (70) | Opus 5.5 high |
| Debt & Capital Markets | `capital-markets` | Medium (40) | Opus 5.5 medium |
| Asset & Portfolio Management | `asset-management` | Large (70) | Opus 5.5 high |
| Construction Cost & Schedule | `construction` | Small (24) | Opus 5.5 medium |

On screen the tiers are called Core, Large, Medium and Small (`TIER_LABELS`); the ids in the registry stay `CORE`, `BIG`, `MEDIUM`, `SMALL`.

**To build a category, follow `docs/BUILDING_CATEGORIES.md`** and the category's **`src/content/categories/<slug>/BUILD_SPEC.md`** (16 sections; a ready-to-paste BUILD PROMPT is at the bottom). Each folder also holds `spec-data.ts` (worked examples, type mix and chunk plan as data: run `npm run sync-specs` after editing it or the registry) and `items.ts` (two seed questions that set the quality bar). New questions go in `items-<subtopic>.ts` files, which are picked up automatically.

Category questions use the same schema as the core, plus: `category` (stamped by `categoryItems('<slug>', [...])`), `verifiedAsOf` + `sourceUrl` for any real-world rule, `noLegalClaim` for hypothetical arithmetic in a category that needs verification, and five extra types: `judgment`, `docreview`, `plan`, `leasesim`, `plangrid`. Ids start with the slug; `topic` is a subtopic id; `level` is 1 (Foundations), 2 (Applied) or 3 (Case). Categories are not level-gated. Each concept is owned by one category (section 12 of each spec); new categories may overlap the Excel course but not each other.

**No law, fee, tax rate or market level is written from memory.** Verify at the primary source, date it and cite it, or make it an explicit hypothetical.

## The public website

The app is public at https://sgifford01.github.io/groundwork/ (GitHub Pages), built from the `main` branch of https://github.com/sgifford01/groundwork by `.github/workflows/deploy.yml` on every push. Pushing to `main` therefore publishes: run `npm run validate` first, and push only when the owner asks. The repository is public and the project is GPL-3.0 (`LICENSE`), as HyperFormula's GPL licence requires. Commits use the owner's private GitHub address (set in this repository's git config), never a personal email. The GitHub command-line tool is installed at `~/.local/gh/gh_2.105.0_macOS_arm64/bin/gh`, signed in as `sgifford01`. Vite builds with `base: './'`, so the site works from the `/groundwork/` subfolder.

App icon: a skyline of spreadsheet cells on a ground line, the top cell yellow (the app's "fill this in" colour). The drawings live in `public/`: `icon.svg` is the full-size master, `favicon.svg` the simplified small-size version (16 to 32 px), and the sidebar mark (`BrandMark` in `src/App.tsx`) copies `favicon.svg`. The PNGs (`apple-touch-icon.png` 180 px square, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) and `favicon.ico` were rendered from those drawings with headless Chrome; redraw them if the artwork changes. `manifest.webmanifest` lets phones and Chrome add the site to a home screen with the icon. `docs/app-icon.png` is a preview.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app at http://localhost:5173 |
| `npm run validate` | Type-check, then run every test. **Run this after any content or code change.** |
| `npm test` | Tests only |
| `npm run build` | Production build |
| `npm run category-status` | Each category's tier, status and built vs. target question counts |
| `npm run sync-specs` | Re-render the generated blocks of every BUILD_SPEC.md (after editing the registry or a `spec-data.ts`) |

Node lives at `/usr/local/bin`; if `npm` is not found in a tool shell, prefix commands with `PATH=/usr/local/bin:$PATH`.

## Map of the code

```
src/
  engine/      workbook.ts (HyperFormula wrapper + Excel-compat fixes), refs.ts (A1 refs, shifting, F4),
               format.ts (number formats), variables.ts (random inputs + {templates}), rng.ts,
               formulaAssist.ts (which suggestions / argument template to show while typing)
  grading/     gridGrader.ts (sheet grading), simple.ts (numeric + multiple choice),
               advanced.ts (error hunt, guided case, predict, estimate, ordering, go/no-go, shortcuts)
               category.ts (scenario judgment, document review, plan reading), leases.ts (lease simulator),
               plangrid.ts (plan to spreadsheet: reuses gradeGrid unchanged)
  content/     schema.ts (THE question schema), topics.ts (core levels + topics), build.ts (helpers),
               functions.ts (THE function catalog), items/*.ts (the CORE questions: protected),
               index.ts (ALL_ITEMS = core; CATEGORY_ITEMS; EVERY_ITEM; itemsOfCategory)
               categories/registry.ts (THE category list), categories/index.ts (collects items*.ts automatically),
               categories/specs.ts (spec rendering), categories/<slug>/{BUILD_SPEC.md, spec-data.ts, items*.ts}
               lessons/ (the short reads before questions: types.ts, index.ts, core-l0.ts, core-l1-l2.ts, core-l3-l5.ts,
               shortcuts.ts with the two practice sheets, one file per category (argus.ts, plan-reading.ts,
               entitlements.ts, acquisitions.ts, market-analysis.ts, capital-markets.ts, asset-management.ts,
               construction.ts), gridKeys.ts, helpers.ts, evaluate.ts)
  plans/       generated drawings: model.ts, draw.ts (symbols), sets.ts (the list of plan sets);
               mfDoubleLoaded.ts (apartments, eight sheets), retailStrip.ts, officeFloor.ts, podium.ts
  leases/      engine.ts: the lease engine (rent roll + market leasing assumptions -> lease-by-lease cash flow)
  learn/       sm2.ts (spaced repetition), mastery.ts, session.ts (session builder), placement.ts, stats.ts,
               category.ts (per-category progress, due everywhere, status rows), start.ts (starts sessions; `category` option),
               practice.ts (the rules of a shortcut practice sheet: when a step is done, what a skipped step leaves)
  store/       progress.ts (localStorage), backup.ts (export/import), session.ts, lessons.ts (lessons read + practice bests)
  xlsx/        taskFile.ts (write a task as .xlsx, read a completed one back)
  components/  grid/Grid.tsx (the spreadsheet), questions/* (one component per type), ItemRunner.tsx, charts.tsx,
               FormulaAssist.tsx (the as-you-type help popup, shared by the grid, the formula box and the guide)
               plan/PlanViewer.tsx (pan, zoom, measure, hotspots), leases/LeaseSimulator.tsx, questions/CategoryQuestions.tsx,
               questions/LeaseQuestion.tsx, questions/PlanGridQuestion.tsx, CategoryBits.tsx,
               lessons/{LessonView, LessonSheet, ShortcutPractice}.tsx
  pages/       Home (category tiles), CategoryPage (landing page; shows Dashboard for the core), Dashboard (core),
               Practice, SessionPage, Library, Learn (lessons; the Functions guide sits under it), Functions, Mistakes, Settings
scripts/       run.mjs (runs a TS script through Vite), category-status.ts, sync-specs.ts
docs/          BUILDING_CATEGORIES.md (the builder workflow, checklist and common mistakes)
tests/         PROTECTED: content, grader, finance (+ finance.ts), engine, learn, xlsx, coverage, functions
               category system: category-content (every category question), categories (registry, specs, sessions), plans, leases,
               argus-capstone (the ARGUS capstone reconciles with the lease engine),
               lessons (lesson coverage, examples, shortcut keys, practice rules, the lessons store)
```

## Non-negotiable content rules (core and categories)

1. **Never type an answer by hand.** Numeric answers, options and sheet solutions are formulas evaluated by the engine. Derived prompt numbers are formula variables (`{ name: 'loan', formula: '=price*ltv' }`).
2. **Never string-match formulas.** Grading is by behaviour: values, a hardcode check, and a perturbation test. Any formula that produces the right results must pass.
3. **Never change an item's `id` after it exists.** Progress is stored by id. To retire an item, delete it.
4. **Every item needs real common mistakes**, expressed as formulas where the type allows. The tests enter each one and require that it is graded wrong and labelled correctly.
5. **Run `npm run validate` and fix every failure** before saying content is done. Do not weaken a test to make content pass.
6. **Keep the coverage rules true** (tests/coverage.test.ts): at least 150 core items, all 14 core types in use, and every core topic in Levels 0 to 5 has at least one `grid` and one `errorhunt`.

## Adding questions to the core course (only when the owner asks)

For the other categories, follow `docs/BUILDING_CATEGORIES.md` instead.

1. Pick the topic id from `src/content/topics.ts` (add a topic there only if none fits; a new topic needs a grid build and an error hunt).
2. Add the item to the matching file in `src/content/items/` (or create a file and register it in `src/content/index.ts`).
3. Follow `src/content/schema.ts`. It is the documentation; read the comments there.
4. Run `npm run validate`.

### Fields every item has

`id` (lowercase-with-dashes, starting `l<level>-`, or `cap-` for capstones), `type`, `level`, `topic`, `title`, `prompt`, `tags`, `estMinutes`, `hints` (0 to 3: nudge, concept, partial formula; "show the solution" is automatic), `requires`.

### Templates

Prompts, explanations and labels of the non-sheet types may contain `{name}`, `{name|usd}` and `{=noi/cap|usd}`.

Formats: `general int num1 num2 usd usd2 pct pct1 pct2 mult date text`. Negatives render in parentheses.

Variable names: lowercase letters and underscores only, at least two characters, no digits (`exit_cap`, not `cap2`).

### The 14 types

| Type | Key fields | Notes |
|---|---|---|
| `flashcard` | `answer` | Self-rated. |
| `mcq` | `correct`, `distractors[{text or formula, why, category}]`, `format` | Options must never collide after formatting. |
| `numeric` | `vars`, `answer`, `format`, `tolerance`, `mistakes[{formula, label, category}]` | No mistake may equal the answer for any random draw. |
| `estimate` | as numeric, plus `ballpark` (fraction) and `shortcut` (the mental-math route) | Scored 40% ballpark, 60% exact. |
| `order` | `lines` (in the CORRECT order), `trap`, `explanation` | 3 to 10 distinct lines. |
| `explain` | `rubric` (2 to 6 points), `model`, `trap` | Self-graded against the rubric. |
| `gonogo` | `vars`, `metrics[{label, value, format}]`, `criteria[{label, pass, note}]` | Go only if every `pass` formula is TRUE. Both outcomes must occur across random draws. |
| `shortcut` | `drills[{action, mac, win}]`, `seconds` | Keys like `Ctrl+R`, `Cmd+Shift+L`, `F2`, `Alt+=`. At least half must be capturable per OS (see `RESERVED` in grading/advanced.ts). |
| `grid` | `workbook`, `mistakes`, `edgeCases`, `tolerance` | The base sheet-graded type. |
| `formula` | as grid, with **exactly one** target | Student types one formula into a box. |
| `timed` | as grid, plus `minutes`, `passMark`, `brief` | No hints. Capstones are `timed` at level 6. |
| `case` | as grid, plus `steps[{title, text, cells}]` | Steps must cover every target exactly once. Stage fades by attempts: worked → every other step → blank. |
| `errorhunt` | `workbook`, `bugs[{label, category, cells}]` (1 to 4), `edgeCases` | Every target is shown solved except the bug cells. |
| `predict` | `workbook` (no targets), `output`, `shock {cell, add or mult or set}`, `measure`, `band`, `trap` | Direction must be the same for every random draw. |

### Sheets: the helpers in `src/content/build.ts`

```ts
sheet('NOI', {
  A1: title('Year 1 NOI'),
  A4: label('Units'),                 B4: input(48, 'int', [24, 120, 4]),     // blue input; [min, max, step] for the stress test
  A12: label('Gross potential rent'), B12: target('=B4*B5*12', 'usd'),         // yellow; the model solution
  ...across('C7', 4, target('=B7*(1+$B$3)', 'usd')),                           // fill right, references shift
  ...down('E4', 4, target('=IF(B4="Occupied",D4,0)', 'usd')),                  // fill down
  ...block('B4', 5, 5, target('=$A4/B$3', 'usd')),                             // fill a table
}, { A: 250, B: 130 })                                                          // column widths in px
```

- Cell kinds: `label` / `title` / `header` / `total` / `sub` / `note`, `input` (blue), `given` (locked formula), `target` (yellow).
- `fill(start, n, formula, 'right'|'down')` and `fillBlock(...)` build the `cells` of a mistake or bug as the wrong formula would look after being filled.
- **Reuse models.** Define a workbook once as a `const` and share it between the grid build, the error hunt, the timed sprint and the predict items. Across files use `workbookOf(ITEMS, id)`, `mistakesOf(ITEMS, id)`, `edgeCasesOf(ITEMS, id)`. `solved(workbook)` turns every target into a given formula, for `predict` items. Type shared mistake lists as `MistakeList`.

How the grader stress-tests inputs:

- `input(value, format, [min, max, step])` or `{ choices: [...] }`: sampled from that range. Keep ranges tight enough that the model stays sane (no negative equity, IRR still solvable).
- No third argument: numbers move roughly -30% to +40%. Text inputs and zeros are left alone unless given a range.
- `false`: never changed (month counters, dates used as headers, a scenario toggle that edge cases exercise instead).
- `edgeCases: [{ B4: 'Vacant', D7: 2800 }]`: input sets that are **always** tested. Use them for threshold logic (IF, MIN, MAX, IFERROR, lookups, toggles). If a "mistake is graded correct" or "bug is not detectably wrong" test fails, the usual fix is an edge case that exposes it.
- `target(..., { allowConstant: true })`: for a cell whose value legitimately never changes (a check cell that is always 0). It must still be a formula.

Tolerance defaults to 0.1% for sheets. Tighten to `{ abs: 1 }` where a subtle bug lands close (interest on the wrong balance). Date cells are always exact.

Mistake and bug rules for sheets:

- List only cells where the wrong formula genuinely differs from the solution in some tested scenario. If it coincides in its first cell, start the `fill` one cell later.
- Do **not** list plain `$`-anchoring slips as `mistakes`. The grader finds those itself by searching for the anchor change that repairs the cell. (They are fine as error-hunt `bugs`.)
- Two mistakes with identical behaviour cannot both be listed: merge them into one label.
- Avoid mistake formulas that return an error value; the generic error message wins over the label.
- Error-hunt bugs must not overlap, and every bug cell must be a `target`.

## The function catalog (`src/content/functions.ts`)

One entry per Excel function the course teaches. The same entries drive three things, so edit the catalog and nothing else:

- the **help while typing** (suggestion list and argument template) in every formula box
- the **Functions guide** page (explanation, live example, "Try it", pitfalls, practice links)
- the **function flashcards** (`items/function-cards.ts` generates one per entry that has `card: [level, topic]`)

To add a function: add an entry with `name`, `category`, `summary`, `detail`, `args` (name + plain-English description, `optional` where it applies), `repeat` (how many trailing arguments repeat: 1 for SUM, 2 for SUMIFS pairs), an `example` (a tiny `cells` sheet, a `formula`, and a `note` in words), `realEstate`, and `pitfalls`. Rules the tests enforce:

- The example formula must use the function and must evaluate without an error. Never type the result into the `note`: the page computes it.
- A function the engine cannot evaluate gets `supported: false`, no example, and must be listed in `UNSUPPORTED_FUNCTIONS` in engine/workbook.ts.
- `related` names must exist in the catalog.
- Practice links on the guide come from item `tags`: tag a question with the function name (e.g. `'SUMIFS'`) to list it there.

## Lessons: learn first, then practise (`src/content/lessons/`)

A lesson is a short read (2 to 4 minutes) that comes before the questions it covers: a goal, one to four short paragraphs, key ideas, worked examples on live mini sheets, the usual mistakes and links into the Functions guide. Shortcut lessons add a table of keys (Mac, Windows, and whether it works in this app) and, for two of them, a practice sheet.

- **Which questions:** `items: [...]` (one question, wins) or `topics: [...]` (a core topic id or a category subtopic id). `lessonFor(item)` picks it. Every core topic in Levels 0 to 5 has one, each of the five shortcut drills has its own, and every category subtopic with questions has one (tested: every question except the capstones and cases has a lesson). Category lessons live in a file per category, listed in `CATEGORY_LESSONS` in `lessons/index.ts`; the Learn page groups them by category in registry order. Every category has its own lessons file, already registered, so a chunk only edits its category's file. **A chunk that adds questions to a new subtopic must add its lesson** or the tests fail.
- **Legal facts in lessons:** in a category with `needsLegalVerification`, a lesson either lists `sources` (label, URL, `verifiedAsOf`) for every rule it states, taken from that category's `VERIFICATION_LOG.md`, or sets `noLegalClaim: true` and uses invented standards only (tested). Any lesson may list sources; they show at the bottom with their check dates. When the log is re-verified, re-check the lessons that cite it.
- **Learn first** (`ItemRunner.tsx`): the first time a question comes up whose lesson has not been read, the lesson is shown instead, with "Start the question" and "Skip the lesson" (both mark it read; reading time is not counted as answer time). After that, "Review the lesson" folds out above the question. The placement quiz passes `lessons={false}`. The Learn page has a switch to stop lessons appearing on their own.
- **Storage:** what has been read, the practice bests and that switch live in their own localStorage key, `groundwork/lessons/v1` (`store/lessons.ts`). They never touch the saved progress (`pro-forma-gym/v1`); losing them only means a lesson is offered again.
- **Worked examples** (`LessonExample`): `cells` holds labels, numbers (blue inputs) and formulas (black, computed live by the engine, never typed in). Use the helpers in `lessons/helpers.ts` (`fmt`, `right`, `downFrom`, `blockFrom`, `row`, `column`) so filled formulas really are filled. The `note` says what to notice in words: every number in a note must also appear in the sheet (tested), so a note can never state a result by hand.
- **Shortcut lessons** must list every key their drill asks for, exactly as the drill writes it (tested). `here: true` claims the shortcut works in this app's sheet and is only allowed for keys in `lessons/gridKeys.ts` that a web page can receive; `here: 'F4'` names the key to use here when Excel's own is kept by the browser (Cmd+T). Keep `gridKeys.ts` in step with the keys `Grid.tsx` handles.
- **Practice sheets** (`Practice`): a sheet built with the usual helpers, a list of steps (`say`, optional `from` cell, the keys per OS, a `check` on the result, a `par` key count). A step is done when the sheet shows its result (selection, cells matching the answer key, formulas shown, editing), whatever route got there. The mouse is off (`keyboardOnly` on the grid). Skipping a step puts the sheet where the step would have left it (`learn/practice.ts`, tested), and a run with a skip is not saved as a best.
- Rules the tests enforce: no em dashes or `{placeholders}`, every formula evaluates without an error, every topic, question and function named exists, and practice keys are capturable and understood by the grid.

The grid gained optional props for the practice sheets (`initialCell`, `keyboardOnly`, `onSelectionChange`, `onModeChange`, `selectRequest`) and two Excel keys everywhere: Shift+Space selects the row and Ctrl+Space the column.

## Writing conventions

- **Numbers:** realistic, illustrative San Diego / Southern California figures. Name real neighbourhoods.
- **Signs:** in pro formas, deductions are negative so lines sum; say so in the prompt. In loan schedules everything is positive; say so.
- **Labels, `why`, `trap`:** one or two plain sentences that state the fix. "A cap rate applies to NOI, not EGI. Operating expenses must come off first."
- **Mistake categories:** `hardcode reference sign timing units wrong-base double-count omitted function concept arithmetic incomplete`.
- **Hints** go nudge → concept or function → partial formula. Never put the full answer in hints 1 or 2.
- **`estMinutes`:** flashcard 0.5, mcq 1 to 2, numeric / estimate / formula 1 to 3, order 1 to 1.5, explain 3, grid 3 to 10, error hunt 4 to 6, case 10 to 18, timed = minutes + 1.
- No em dashes in question text (a test enforces it). The content uses British spelling ("colour", "annualise").

### The category-only types

| Type | Key fields | Notes |
|---|---|---|
| `judgment` | `options[{ text, rating, why, category? }]` (3 to 5), `explanation`, optional `vars` | Exactly one `best` (1.0); `acceptable` scores 0.5; `poor` 0. Every `why` is shown after grading. |
| `docreview` | `document { kind, title, columns?, lines[{ id, text, cells?, heading? }] }`, `issues[{ lines, label, category }]`, `vars`, optional `figure { set, variants, sheet }` | Score = (issues found - wrong flags) / issues. At least as many clean flaggable lines as issues. Text takes `{templates}`. With a `figure`, the drawing is shown above the document and its facts can be used in the text and in `vars` formulas. |
| `plan` | `plan { set, variants, sheet }`, `task` (`locate` / `measure` / `identify` / `navigate`), `explanation` | Answers are formulas over the plan's `facts`. Every variant must be inside the plan set's limits. Text takes `{fact_name|format}`. `locate` takes `pick` (several clicks) and `onSheet`; `measure` has an `area` tool. Element ids repeat between sheets, so clicks are keyed `"<sheet>/<id>"`. |
| `leasesim` | `scenario`, `variants`, `editable`, `task` (`read` / `configure` / `shock`), `explanation` | The lease-by-lease simulator. Answers are formulas over the report's facts (`noi_year_three`). Inputs are addressed by path (`mla.tiNew`, `tenants.suite-200.baseRent`). Graded in `grading/leases.ts`; the engine is `src/leases/engine.ts`. |
| `plangrid` | everything a `grid` has, plus `figure { set, variants, sheet }` and `takeoffs[{ cell, label, answer, format, tolerance, vary?, mistakes }]` (1 to 8); optional `minutes` + `passMark` + `brief` (all three) make it timed, with no hints | Plan to spreadsheet: a drawing above a sheet. Takeoff cells are typed from the drawing and checked against `answer` (a formula over the plan's facts); counts use `tolerance: { abs: 0.4 }`. Formula cells are graded by the unchanged `gradeGrid` with every takeoff set to the right number, so a miscount costs only its own cell. Graded in `grading/plangrid.ts`. No .xlsx round trip. |

Grading for the first three is in `grading/category.ts`. All five are in `ALL_TYPE_LABELS` (use that map for display) and never in `ITEM_TYPE_LABELS`.

## Engine facts (HyperFormula 3.x, wrapped in `engine/workbook.ts`)

- Supported and cross-checked in tests: PMT, IPMT, PPMT, PV, FV, NPV, IRR, XNPV, XIRR, plus XLOOKUP, INDEX/MATCH, VLOOKUP, SUMIFS, COUNTIF, SUMPRODUCT, CHOOSE, EDATE, EOMONTH, IFERROR, ROUND/ROUNDUP, MIN/MAX.
- **Not supported:** LET, LAMBDA, INDIRECT, XMATCH, AVERAGEIFS, AGGREGATE, Excel Data Tables, iterative (circular) calculation. Never use them in a solution. A student formula using one gets a clear "can't be graded here" message (`UNSUPPORTED_FUNCTIONS`).
- Excel-compatibility fixes already in place: bare `TRUE` / `FALSE` are defined as names; empty cells count as 0; **`INDEX(row_range, n)` is overridden** to behave like Excel (the engine's own INDEX reads `n` as a row number); **`DATEDIF` is overridden** so the unit works in either case (`"m"` or `"M"`). If you find another place where a valid Excel formula fails, fix it the same way, in `workbook.ts`, with a test in `tests/engine.test.ts`.
- **ROUNDUP and ROUNDDOWN act on the raw binary number:** `=ROUNDUP(100*0.07,0)` gives 8 because 100 x 0.07 is stored as 7.000000000000001 (Excel gives 7). This is not fixed in the engine, because the core course shares it. When content rounds a product that can be a whole number, choose inputs that never hit the float noise and check them with a script (the Entitlements density bonus sheets leave out 7% and 14% for this reason; see the builder note in its `VERIFICATION_LOG.md`).
- Dates are serial numbers. Create them with `dateToSerial(2026, 3, 15)` and give the cell the `date` format.
- Labels and text inputs are stored with a leading apostrophe so "2027" or "5%" stay text.
- Inline arrays work in formulas over variables: `=IRR({-equity,cash,cash,cash+sale})`.

## How sheet grading works (do not break this)

`gradeGrid` in `src/grading/gridGrader.ts`:

1. Builds three engine sheets: the key, the student's sheet, and an "isolated" sheet (the key plus the student's scratch cells).
2. Runs scenarios: base inputs, every `edgeCases` set, four random all-input sets, then one-input-at-a-time changes.
3. A cell is `correct` if the student's sheet matches the key in every scenario; `upstream` (full credit) if the cell's formula is right when dropped into the otherwise-correct sheet; else `wrong`.
4. Typed numbers and formulas with no cell references are `wrong` with category `hardcode`, even when today's value matches.
5. Diagnosis order for a wrong cell: unsupported function → anchoring repair for a genuine fill-right/fill-down → error value → declared mistake (exact match in every scenario) → anchoring repair for a formula copied from elsewhere → sign / ×100 / ×12 / neighbouring-period patterns → error only when inputs change → which input it ignores → fallback.

`gradeErrorHunt` (grading/advanced.ts) runs `gradeGrid` and scores (bugs fixed − good cells broken) ÷ bugs. Guided cases grade only the cells the student owns at that stage (`caseSheets`). Uploaded .xlsx files go through `importTask` and then the same graders, so keep graders free of UI code.

## Learning engine

- SM-2 in `learn/sm2.ts`. Misses return in about 10 minutes; successes go 1 day, 6 days, then × ease. Hints cap credit at 75 / 50 / 25%; viewing the solution earns 0.
- Mastery per topic is the average over all its items, unseen items counting as 0. A level unlocks at 80% mastery of the levels before it, or via `settings.manualLevel` (set by the placement quiz or by hand).
- Sessions (`learn/session.ts`) fill a time box and interleave topics and types. `DESKTOP_ONLY_TYPES` in schema.ts lists what "cards and quick questions only" leaves out.
- All progress is one localStorage key, `pro-forma-gym/v1` (`store/progress.ts`). If the stored shape changes, bump the persist `version` and add a migration; never silently drop a user's progress. (Lessons keep a second, separate key, `groundwork/lessons/v1`, for what has been read and the practice bests.)
- Learning order (`learningOrder` in `learn/category.ts`): topics in course order (core `TOPICS`, or the registry's subtopics), then `TYPE_RANK` (cards and quick questions before sheet builds, cases last), then file order. It drives the category page's "Next up" box (`nextUnsolved`; solved = `correct > 0` or mastery of at least 80%, `isSolved`), the item page's "Next question" button (`nextInCategory`) and the order of the subtopic lists. `retryLabel` says "with new numbers" only when a retry really changes them (`retryKind`); the tests check every question.
- Categories: every category has its own review queue (`dueItems(itemsOfCategory(slug), ...)`) and mastery (`categoryStats`). `startSession({ ..., category })` takes a slug or `'all'`; left out it means the core course. "Mixed review" on the home screen is a due-only session across `'all'`. Only the core course is level-gated.

## Adding a new question type

A type for a category goes in `ALL_TYPE_LABELS` (never `ITEM_TYPE_LABELS`, which is the core's 14) and gets its checks in `tests/category-content.test.ts`. Otherwise the steps are the same:

Extend the union in `content/schema.ts` (and the label map), add grading in `grading/`, add a component in `components/questions/`, route it in `ItemRunner.tsx`, decide whether it belongs in `DESKTOP_ONLY_TYPES` and in the placement quiz's quick types, and add tests in `tests/content.test.ts` (plus `tests/grader.test.ts` and `tests/xlsx.test.ts` if it uses a sheet).

## Status

**Core course (built):** all 14 question types; the grid with full grading and Excel-style function help while typing; .xlsx download and upload; the Functions guide (44 functions); SM-2, confidence and the hint ladder; mastery and unlocks; placement quiz; session builder; dashboard with calibration; mistake journal; export/import; 204 items across Levels 0 to 5 and three capstones (19 of them generated function flashcards).

Multi-sheet tasks work (sheet tabs, green cross-sheet links, `sheet:` on a mistake, `Sheet!B7` keys in edge cases); `l5-present-grid-summary-page` is the one example so far. Put the sheet with the yellow cells first. Pointing at a cell on another tab with the mouse is not supported: cross-sheet references are typed.

**Category system (built 2026-11-14):** registry; home screen tiles that open a description overlay when clicked; landing pages; per-category review and mastery; mixed review; the `judgment`, `docreview` and `plan` types; a minimal plan viewer with one plan set (`mf-double-loaded`: cover, floor plan, enlarged unit plan); a BUILD_SPEC and two seed questions for each of the eight new categories (16 seeds); builder docs; `category-status` and `sync-specs`.

**ARGUS chunk 4 (built 2026-11-14, first by design):** the lease engine, the lease simulator, the `leasesim` type and 9 questions. The build order is at the end of `docs/BUILDING_CATEGORIES.md`.

**Plan Reading chunk 1 (built 2026-11-15):** `navigate` tasks, multi-select and cross-sheet `locate`, an area ruler, revision and section marks, a site plan (C-101) and a building section (A-301), and 19 questions (plan set organisation and symbols). Sheets were renumbered to the discipline + sheet-type convention (the floor plan is A-102).

**Plan Reading chunk 2 (built 2026-11-15):** roof plan (A-103), south elevation (A-201) and unit reflected ceiling plan (A-402), and 18 questions (drawing types, scales and measuring). Plan Reading is at 39 of 70.

**Plan Reading chunk 3 (built 2026-11-15):** plan sets for a row of shops, an office floor and a mixed-use podium (parking level and section), and 12 questions on reading building types. Plan Reading is at 51 of 70. Category hints are shown exactly as written, so they must not contain `{placeholders}` (tested).

**Plan Reading chunk 4 (built 2026-11-15):** the `plangrid` type (plan to spreadsheet), drawings on document reviews (`figure`), a `stairs` parameter on the apartment set (one stair: a dead-end corridor to spot), an area schedule on the office floor, and 18 questions (building program math and plan to pro forma). The core grid types were not changed: `plangrid` is a separate type that reuses the grid grader. Plan Reading reached 69 of 70.

**Plan Reading chunk 5 (built 2026-11-15): the category is finished, 70 of 70.** A ground floor (A-101) and typical apartment floor (A-102) for the podium set, drawn in the garage's coordinates so elevators and stairs line up floor to floor (tested); a timer on `plangrid` (`minutes`, `passMark`, `brief`); the timed capstone `plan-reading-case-plangrid-kettner-commons` (takeoffs from four sheets, program, PASS/FAIL checks, value); and the plan viewer's accessibility pass: Tab in reading order, Enter to pick, Escape to leave the drawing, "List elements", snap points listed for the keyboard ruler, two-finger pinch, focus zoom, and line patterns plus tick and cross badges so states never rely on colour.

**Entitlements chunk 1 (built 2026-11-15):** `VERIFICATION_LOG.md` (15 rules: CEQA statute and Guidelines, the Permit Streamlining Act's completeness rule, vesting tentative maps, each checked at leginfo.legislature.ca.gov or govt.westlaw.com and dated) and 19 questions: zoning capacity on hypothetical standards (8), approvals and permits (6) and CEQA (5). Entitlements is at 21 of 40. The City of San Diego's Municipal Code is published as PDFs; section 11 of the spec shows how to read them with macOS's built-in PDF engine (no installs), which chunk 2 needs for the San Diego items.

**Entitlements chunk 2 (built 2026-11-21): the category is finished, 40 of 40.** Every chunk 1 rule was re-checked first (unchanged). `VERIFICATION_LOG.md` now has 30 rules: the Density Bonus Law (tables, rounding, incentives, parking), SB 9, SB 35 / SB 423 and ADU law at leginfo; the City of San Diego's Decision Process, inclusionary housing and Complete Communities in the Municipal Code PDFs; the in-lieu fee rate in Information Bulletin 532; and the FY 2027 Citywide impact fees from the City Planning Department's fee schedule. 19 questions: state housing laws (8), San Diego process, inclusionary and fees (6), timeline and risk (4) and the guided case `entitlements-case-guided-north-park-infill`. The type mix matches the spec exactly. The log lists what was not verified and so not asked.

**ARGUS chunk 1 (built 2026-11-21):** 16 questions on rent rolls and lease abstracts (8: a rent roll summary grid with SUMIFS by expiry year and WALT by area and by rent, its error hunt, two document reviews, WALT and weighted-rent calculations) and base rent and escalations (8 more: a step-table schedule, CPI with a floor and cap, an escalation-timing error hunt, monthly rent, calendar-year rent from a mid-year start, a predict). Three new worked examples in `spec-data.ts` (`argus-ex-rent-roll`, `argus-ex-cpi`, `argus-ex-calendar-year`). Commercial Leases & ARGUS is at 27 of 70. Use the `general` format for years in a sheet (`int` shows 2,029).

**ARGUS chunk 2 (built 2026-11-21):** 18 questions on expense recoveries (10 more: a four-tenant recovery schedule with one nested IF per cell, a gross-up sheet and its error hunt, a year-end reconciliation review, the admin fee, a cumulative controllable-expense cap, the share denominator, two flashcards and an explain) and concessions (8: an NER comparison of two proposals and its error hunt, discounted NER with NPV and PMT, commission at signing, an NER estimate, a judgment between two tenants, free rent outside the term, a flashcard). New worked examples `argus-ex-controllable-cap`, `argus-ex-admin-fee` and `argus-ex-discounted-ner`. ARGUS is at 45 of 70.

**ARGUS chunk 3 (built 2026-11-21):** 18 questions on market leasing assumptions (11: a blended MLA table and its error hunt, one suite through expiry and re-leasing in a six-year grid with the engine’s rollover-year conventions, a predict on longer downtime, blended downtime, blended renewal rent, the cost of one lease rolling, market rent at expiry, why a cash flow dips, two flashcards) and vacancy (7: general vacancy net of turnover, an error hunt with two double counts, economic vacancy, turnover above the allowance, credit loss, two flashcards). New worked examples `argus-ex-renewal-rent` and `argus-ex-economic-vacancy`. ARGUS is at 63 of 70; chunk 5 (reports and the capstone) remains. Cells that are constant in every tested scenario (a year that is never the rollover year) need `allowConstant: true`.

**ARGUS chunk 5 (built 2026-12-01): the category is finished, 70 of 70.** Six report questions with figures generated by the lease engine (a revenue-to-present-value grid, a predict on the exit cap, an expiry schedule review, the valuation steps in order, the resale’s share of value, an explain on NOI vs. cash flow) and the timed capstone `argus-case-timed-suburban-office` (40 minutes, pass mark 80%, a rent roll on a second sheet, about 170 answer cells). Its formulas follow the lease engine’s rules exactly, and `tests/argus-capstone.test.ts` checks its answer key against the engine. Predict questions show the inputs varied per attempt, so their hints and explanations must not quote specific input values.

**Acquisitions chunk 1 (built 2026-12-01):** the BOE reassessment statement was re-checked first (unchanged). 21 questions: sourcing and offering memo review (8: broker role, confidentiality, off-market, best-and-final, deal stages, pricing off a pro forma NOI, two memo reviews) and T-12 and rent roll underwriting (13: T-12 to underwritten NOI, rent roll summary, economic occupancy bridge and pricing grids, two error hunts, a rent roll tie-out and an assumptions review, loss-to-lease captured, the tax reset’s value, an estimate, a one-cell formula, an explain). New worked examples `acq-ex-economic-bridge`, `acq-ex-ltl-capture` and `acq-ex-tax-reset-value`. Acquisitions is at 23 of 70; variable names in `vars` cannot contain digits (`t12` is rejected).

**Acquisitions chunk 2 (built 2026-12-02):** 18 questions on LOI and PSA terms (9: what an LOI binds, deposits going hard, reps and as-is, liquidated damages, assignment, the financing contingency, money at risk after diligence, a PSA term sheet review, a judgment on hard money at signing; every clause written for the app, no statement of law) and due diligence (9: a price cut vs. credit vs. seller repair grid, a go/no-go before the deposit goes hard, Phase I and lease-audit judgments, the kinds of diligence, Phase I and Phase II (checked at EPA 2026-12-02), which report catches an encroachment, sizing a re-trade, an explain on credits vs. price cuts). New worked example `acq-ex-credit-cap`, and lessons for both subtopics. Acquisitions is at 41 of 70.

**Acquisitions chunk 3 (built 2026-12-09):** 15 questions on the IC memo (6: a returns summary grid with sources and uses, going-in cap, cash-on-cash, multiple and IRR; the memo's sections in order; an explain on three risks with mitigants; a memo summary page review; a judgment on presenting a downside that misses the hurdle; the equity requested) and escrow and title (9: what an escrow is and who licenses it (DFPI, checked 2026-12-09); owner's vs. lender's policies and the preliminary report (CLTA and ALTA consumer pages, checked 2026-12-09); two coverage questions; a loan payoff with per diem interest and a release with a lien holdback, both graded to the dollar (`tolerance: { abs: 1 }`); a preliminary report review; a closing through escrow in order). Lessons for both subtopics. Acquisitions is at 56 of 70; chunk 4 (prorations, timeline, capstone) remains. Neither the DFPI nor the title sources cover who customarily closes deals or standard vs. extended title coverage, so no question claims either.

**Acquisitions chunk 4 (built 2026-12-14, Opus): the category is finished, 70 of 70.** 14 questions on prorations (9: tax proration paid or unpaid, buyer's closing costs with the county transfer tax, a settlement statement, two error hunts, cash to wire, a rent-credit estimate, security deposits), the deal calendar (4: an EDATE calendar with an extension toggle, an order, commercial vs. house closings, working back from closing) and the timed capstone `acquisitions-case-timed-linda-vista` (45 minutes, pass mark 80%). The county documentary transfer tax, the City of San Diego's rate, the property tax installment calendar and the deposit rule (Attorney General's tenant guide) were checked 2026-12-14; leginfo blocked automated reads, so the city/county transfer-tax credit is not stated and transfer-tax sums use unincorporated properties only.

**Debt & Capital Markets chunk 2 (built 2026-12-14, Sonnet): the category is finished, 40 of 40.** 17 questions on lender sizing (three tests, construction sizing, an error hunt, a go/no-go), recourse and guarantees, refinance proceeds, prepayment and take-out order, and a 28-target guided case from construction loan to permanent loan to a mezzanine loss waterfall, with lessons for sizing, recourse and refinance and worked examples `cap-ex-in-place-noi` and `cap-ex-cash-in-refi`. No law, rate or agency fact is stated (`noLegalClaim` throughout).

**Market Analysis chunk 2 (built 2026-12-14, Opus):** 19 questions on data sources (8: census vs. ACS, the BLS programs, margins of error, small-area income, rent evidence, a broker report review, why to shop comps) and rent comps (11 more: effective rent and paired-comp grids, an adjustment-grid error hunt, weeks free, gross adjustment, weighted conclusion, size adjustment, a comp survey review), with worked examples `mkt-ex-paired-comps`, `mkt-ex-rent-per-sf` and `mkt-ex-weighted-reconciliation`. ACS and BLS facts were checked at census.gov and bls.gov and are cited; CoStar refused automated fetches, so nothing is credited to it. Market Analysis is at 39 of 70.

**Market Analysis chunk 3 (built 2026-12-14, Opus):** 19 questions on sale comps (9: a comp table and its error hunt, a value reconciliation, a cap rate with reassessed taxes citing the BOE page checked 2026-12-14, percentage adjustments, comp selection) and absorption (10 more: a lease-up schedule with MIN, its error hunt and a predict, a stage-weighted pipeline, concession cost, pace from comparable lease-ups), with worked examples `mkt-ex-reassessed-cap`, `mkt-ex-weighted-pipeline` and `mkt-ex-comp-pace`. Market Analysis is at 58 of 70.

**Market Analysis chunk 4 (built 2026-12-14, Opus): the category is finished, 70 of 70.** 11 questions on research to assumptions (rent trending, a base/downside/upside case sheet on one INDEX switch and its error hunt, a predict, CAGR, exit value with a spread, the downside value fall, stabilised vacancy, an exit cap judgment, an explain) and the timed capstone `market-analysis-case-timed-kearny-mesa` (40 minutes, pass mark 80%, evidence on a second sheet), with worked examples `mkt-ex-case-sheet`, `mkt-ex-exit-value` and `mkt-ex-downside-value`. No new real-world fact is stated; every figure is an illustrative input.

**Asset & Portfolio Management chunk 1 (built 2026-12-14, Opus):** 18 questions on who does what (6 more: the three seats, JV major decisions, who explains a missed budget, a fund concentration limit, a renewal outside the leasing guidelines, a major lease's approval chain in order) and budgets and variance (12 more: materiality flags with IF/AND/ABS, a mid-year reforecast and a per-unit benchmark grid, two error hunts, two commentary reviews, economic occupancy, the year-end timing variance, an estimate, a one-cell budget line), with worked examples `am-ex-materiality`, `am-ex-timing-variance` and `am-ex-per-unit`. No real-world facts were needed; a sign mistake on a percent estimate cannot be recognised by the estimate grader, so that question lists only its wrong-base mistake. Asset Management is at 20 of 70.

**Asset & Portfolio Management chunk 2 (built 2026-12-14, Opus):** 17 questions on capex planning (8: a renovation programme grid and its error hunt, a three-year phased programme, value created, a replacement reserve formula, capex below NOI, deferring a roof) and leasing strategy (9: renew vs. re-lease and its error hunt, a rollover schedule with SUMIFS and a guideline flag, a predict on longer vacancy, rent vs. occupancy, turnover cost, net effective proposals, stacked expiries), with worked examples `am-ex-capex-phasing`, `am-ex-reserve` and `am-ex-rent-occupancy`. No real-world fact is stated; Asset Management is at 37 of 70.

**Asset & Portfolio Management chunk 3 (built 2026-12-14, Opus):** 17 questions on hold, sell or refinance (10: a hold-IRR grid with its error hunt and two predicts, a sell/refinance/hold comparison, net proceeds with a break-even price, sell-and-reinvest, sunk cost, a go/no-go with a portfolio limit) and investor reporting (7: an NOI-to-distributions grid, two report reviews, same-store growth, the reporting cycle in order, two explains), with worked examples `am-ex-reinvest`, `am-ex-break-even-price` and `am-ex-noi-to-distributions`. No real-world fact was needed (prepayment cost is an input from the loan documents); Asset Management is at 54 of 70.

**Asset & Portfolio Management chunk 4 (built 2026-12-14, Opus): the category is finished, 70 of 70.** 16 questions on portfolio and fund strategy (9: concentration and fund-leverage grids, strategies, vehicles, a market-limit sale, a levered return in a bad year), fund returns and benchmarks (6: asset return to the investor's net return, income vs. appreciation, time- vs. money-weighted, NPI, ODCE, a fact sheet review) and the timed capstone `asset-management-case-timed-clairemont-heights` (40 minutes, pass mark 80%), with worked examples `am-ex-concentration-sale`, `am-ex-income-appreciation` and `am-ex-asset-to-net`. The NPI and NFI-ODCE descriptions were checked in NCREIF's 2026 data guide on 2026-12-14; no index level or return is stated, and time- vs. money-weighted returns are described generally.

**Construction Cost & Schedule chunk 1 (built 2026-12-14, Sonnet): the category is finished, 24 of 24.** 22 questions on costs (6: a budget summary grid and its error hunt), delivery methods (5, including a GMP savings split), change orders (3 more), draws and retainage (4 more: three months of pay applications, a draw package review) and schedule (4: float, the cost of delay, a delay-memo error hunt, milestones in order), with lessons for all five subtopics and worked examples `con-ex-float-parallel` and `con-ex-pay-months`. No law is stated (retainage is always "per the contract"), and costs and durations are illustrative.

**Market Analysis chunk 1 (built 2026-12-14, Opus):** 18 questions on supply and demand (9: a five-year submarket table and its error hunt, absorption needed to hold vacancy, net absorption from two vacancy reports, a predict on a late delivery, the cycle phase) and demand drivers (9: a jobs-to-capture demand chain, a population error hunt, penetration rate, required income and office demand estimates), with lessons and worked examples `mkt-ex-hold-vacancy`, `mkt-ex-population-households` and `mkt-ex-office-demand`. The household definition and the 30% cost-burden threshold were checked at census.gov and are cited; HUD pages and CoStar's glossary could not be fetched, so nothing is credited to them. Market Analysis is at 20 of 70.

**Debt & Capital Markets chunk 1 (built 2026-12-14, Sonnet):** 21 questions on loan types (8, with a three-quote comparison grid), the capital stack (7: a stack table, a loss waterfall and its error hunt) and SOFR, floors and caps (6 more, including two predicts), with lessons and worked examples `cap-ex-quote` and `cap-ex-attachment`. SOFR (New York Fed) and Freddie Mac's multifamily lending were checked; Fannie Mae's and FHFA's pages could not be fetched, so no question names them. Capital Markets is at 23 of 40.

**Lessons (built 2026-12-01, at the owner's request):** a lesson for each of the 23 core topics and for each of the 5 shortcut drills (28 in all), shown before a topic's first question and kept on a new Learn page (which replaces "Functions" in the menu and holds the Functions guide too). Two shortcut practice sheets: getting around a rent roll (9 steps, par 11 keys) and filling a rent roll (12 steps, par 36). No question, topic or saved progress changed.

**Category lessons (built 2026-12-02):** 32 more, one for every category subtopic with questions: ARGUS 8, Plan Reading 7, Entitlements 6 (rules from its verification log, with sources dated 2026-11-21; zoning capacity and risk use invented standards), Acquisitions 3 (the tax reset cites the BOE page, checked 2026-12-01), and the 8 seed subtopics of the four categories not yet built. 60 lessons in all.

**All nine categories are built (2026-12-14):** 658 questions in all (204 core, 454 in the eight categories). Run `npm run category-status` for the counts, and keep each category's `status` in the registry up to date if more are added.

Ideas for the core course, not built: more multi-sheet tasks; AVERAGEIFS and XMATCH support; a monthly IRR-hurdle waterfall with several tiers; more capstones (student housing near UCSD, retail).
