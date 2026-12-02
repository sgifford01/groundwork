/**
 * A worked example on a small sheet. Inputs are blue and formulas black, as in the course. Click a cell
 * to see what it holds, or show every formula at once (like Ctrl+` in Excel).
 */
import { useMemo, useState } from 'react';
import { evaluateExample, isFormulaCell } from '../../content/lessons/evaluate';
import type { LessonExample } from '../../content/lessons';
import { formatValue, type NumFormat } from '../../engine/format';
import { colToLetter, parseA1, toA1 } from '../../engine/refs';

function formatOf(example: LessonExample, addr: string): NumFormat {
  return example.formats?.[addr] ?? example.formats?.[addr.replace(/[0-9]/g, '')] ?? 'general';
}

export function LessonSheet({ example }: { example: LessonExample }) {
  const values = useMemo(() => evaluateExample(example), [example]);
  const firstFormula = Object.keys(example.cells).find((a) => isFormulaCell(example.cells[a])) ?? null;
  const [picked, setPicked] = useState<string | null>(firstFormula);
  const [showFormulas, setShowFormulas] = useState(false);

  // Rows start at the first one used (row numbers stay true, so formulas read correctly); columns start at A.
  const positions = Object.keys(example.cells).map(parseA1);
  const firstRow = Math.min(...positions.map((p) => p.row));
  const rows = Math.max(...positions.map((p) => p.row)) + 1;
  const cols = Math.max(...positions.map((p) => p.col)) + 1;
  const pickedRaw = picked ? example.cells[picked] : undefined;

  return (
    <figure className="lesson-sheet">
      <figcaption>{example.title}</figcaption>
      <div className="lesson-bar">
        <span className="lesson-bar-addr mono">{picked ?? ''}</span>
        <span className="lesson-bar-fx" aria-hidden="true">
          fx
        </span>
        <span className="lesson-bar-text mono" aria-live="polite">
          {pickedRaw === undefined ? 'Click a cell to see what it holds.' : String(pickedRaw)}
        </span>
        {firstFormula && (
          <button
            type="button"
            className={`btn small${showFormulas ? ' on' : ''}`}
            aria-pressed={showFormulas}
            onClick={() => setShowFormulas((s) => !s)}
          >
            {showFormulas ? 'Show values' : 'Show formulas'}
          </button>
        )}
      </div>
      <div className="lesson-sheet-scroll">
        <table className="sample-sheet lesson-grid">
          <thead>
            <tr>
              <th />
              {Array.from({ length: cols }, (_, c) => (
                <th key={c}>{colToLetter(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows - firstRow }, (_, i) => firstRow + i).map((r) => (
              <tr key={r}>
                <th>{r + 1}</th>
                {Array.from({ length: cols }, (_, c) => {
                  const addr = toA1({ col: c, row: r });
                  const raw = example.cells[addr];
                  if (raw === undefined) return <td key={c} />;
                  const formula = isFormulaCell(raw);
                  const kind = formula ? 'calc' : typeof raw === 'number' ? 'num' : 'text';
                  const text =
                    formula && showFormulas
                      ? raw
                      : formula
                        ? formatValue(values[addr], formatOf(example, addr))
                        : typeof raw === 'number'
                          ? formatValue(raw, formatOf(example, addr))
                          : raw;
                  return (
                    <td
                      key={c}
                      className={`${kind}${formula && showFormulas ? ' shown' : ''}${picked === addr ? ' picked' : ''}`}
                      onClick={() => setPicked(addr)}
                      title={formula ? raw : undefined}
                    >
                      {text}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lesson-note">{example.note}</p>
    </figure>
  );
}
