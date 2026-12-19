import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, Download, FileJson, Info } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import data from '../data/leaderboard.json';
import { formatNumber } from '../lib/site';

interface ResultRow {
  id: string;
  harness: string;
  model: string;
  score: number;
  delivery: number;
  scientificConsistency: number;
  expert: number;
  tokensMillions: number | null;
  timeHours: number | null;
  toolCalls: number | null;
}

type MetricKey = 'score' | 'delivery' | 'scientificConsistency' | 'expert' | 'tokensMillions' | 'timeHours' | 'toolCalls';

const columns: { key: MetricKey; label: string; short: string }[] = [
  { key: 'score', label: 'Overall score (0–100)', short: 'Score' },
  { key: 'delivery', label: 'Delivery rate (%)', short: 'Delivery' },
  { key: 'scientificConsistency', label: 'Scientific consistency pass rate ≥0.4 (%)', short: 'Sci. pass ≥0.4' },
  { key: 'expert', label: 'Expert-reference quality pass rate ≥0.6 (%)', short: 'Expert ≥0.6' },
  { key: 'tokensMillions', label: 'Total input and output tokens (millions)', short: 'Tokens (M)' },
  { key: 'timeHours', label: 'Summed execution time (hours)', short: 'Time (h)' },
  { key: 'toolCalls', label: 'Total tool calls', short: 'Tool calls' },
];

const openRows: ResultRow[] = data.openComparison.map((row) => ({
  id: `open-${row.model}`,
  harness: 'Codex',
  model: row.model,
  score: row.openScore,
  delivery: row.openDelivery,
  scientificConsistency: row.openScientificConsistency,
  expert: row.openExpert,
  tokensMillions: row.openTokensMillions,
  timeHours: row.openTimeHours,
  toolCalls: row.openToolCalls,
}));

const baseRows: ResultRow[] = data.configurations;

function rankMap(rows: ResultRow[]) {
  const result = new Map<string, number>();
  [...rows].sort((a, b) => b.score - a.score).forEach((row, index, ordered) => {
    result.set(row.id, index > 0 && row.score === ordered[index - 1].score ? result.get(ordered[index - 1].id)! : index + 1);
  });
  return result;
}

function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function MetricBarChart({ rows, setting }: { rows: ResultRow[]; setting: 'Open' | 'Base' }) {
  const [chartMetric, setChartMetric] = useState<'score' | 'delivery' | 'scientificConsistency'>('score');
  const chartRows = useMemo(() => [...rows].sort((a, b) => b[chartMetric] - a[chartMetric] || b.score - a.score).slice(0, 10), [rows, chartMetric]);
  const chartMaximum = chartMetric === 'score' ? 40 : 100;
  const chartTitle = chartMetric === 'score' ? 'Mean scientific quality score' : chartMetric === 'delivery' ? 'Delivery rate' : 'Scientific consistency pass rate';
  const chartTicks = chartMetric === 'score' ? [0, 10, 20, 30, 40] : [0, 25, 50, 75, 100];
  if (chartRows.length === 0) return null;

  return (
    <div className="top-chart-section">
      <div className="chart-card-head">
        <div><span>{setting.toUpperCase()} SETTING / TOP CONFIGURATIONS</span><h2>{chartTitle}</h2></div>
        <div className="chart-metric-control" aria-label={`${setting} chart metric`}>
          <button type="button" className={chartMetric === 'score' ? 'active' : ''} aria-pressed={chartMetric === 'score'} onClick={() => setChartMetric('score')}>Score</button>
          <button type="button" className={chartMetric === 'delivery' ? 'active' : ''} aria-pressed={chartMetric === 'delivery'} onClick={() => setChartMetric('delivery')}>Delivery</button>
          <button type="button" className={chartMetric === 'scientificConsistency' ? 'active' : ''} aria-pressed={chartMetric === 'scientificConsistency'} onClick={() => setChartMetric('scientificConsistency')}>Sci. pass ≥0.4</button>
        </div>
      </div>
      <div className="top-chart-scroll" tabIndex={0} role="region" aria-label={`Scrollable ${setting}-setting top configurations chart`}>
        <div className="chart-coordinate">
          <div className="chart-y-axis" aria-hidden="true">
            <span className="chart-y-unit">{chartMetric === 'score' ? 'SCORE' : 'RATE (%)'}</span>
            <div className="chart-y-ticks">
              {chartTicks.map((tick) => <span key={tick} style={{ bottom: `${tick / chartMaximum * 100}%` }}>{tick}{chartMetric === 'score' ? '' : '%'}</span>)}
            </div>
          </div>
          <div className="top-chart" role="img" aria-label={`${setting}-setting configurations by ${chartTitle}: ${chartRows.map((row) => `${row.model} with ${row.harness}, ${row[chartMetric]}${chartMetric === 'score' ? '' : ' percent'}`).join('; ')}`}>
            {chartRows.map((row) => (
              <div className="top-chart-row" key={row.id}>
                <div className="top-chart-label"><strong>{row.model}</strong><span>{row.harness}</span></div>
                <div className="top-chart-track"><div style={{ height: `${row[chartMetric] / chartMaximum * 100}%` }} /></div>
                <strong className="top-chart-value">{row[chartMetric].toFixed(1)}{chartMetric === 'score' ? '' : '%'}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-x-axis-label">MODEL × HARNESS</div>
      </div>
    </div>
  );
}

function ResultsTable({ rows, allRows, setting, pooled = false }: {
  rows: ResultRow[];
  allRows: ResultRow[];
  setting: 'Open' | 'Base';
  pooled?: boolean;
}) {
  const [sort, setSort] = useState<{ key: MetricKey; direction: 'asc' | 'desc' }>({ key: 'score', direction: 'desc' });
  const ranks = useMemo(() => rankMap(allRows), [allRows]);
  const sorted = useMemo(() => [...rows].sort((a, b) => {
    const left = a[sort.key];
    const right = b[sort.key];
    if (left === null && right !== null) return 1;
    if (right === null && left !== null) return -1;
    const difference = left === null || right === null ? 0 : left - right;
    if (difference === 0) return a.model.localeCompare(b.model) || a.harness.localeCompare(b.harness);
    return sort.direction === 'asc' ? difference : -difference;
  }), [rows, sort]);

  const changeSort = (key: MetricKey) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc',
  }));

  const renderMetric = (row: ResultRow, key: MetricKey) => {
    const value = row[key];
    if (key === 'toolCalls') return value === null ? 'N/A' : new Intl.NumberFormat('en-US').format(value);
    if (key === 'tokensMillions' || key === 'timeHours') return formatNumber(value, 2);
    if (key === 'score') return <strong className="score-value">{formatNumber(value)}</strong>;
    return `${formatNumber(value)}%`;
  };

  return (
    <div className="leaderboard-table-scroll" tabIndex={0} role="region" aria-label={`Scrollable ${setting}-setting results`}>
      <table className="leaderboard-table">
        <caption className="sr-only">EarthDataBench {setting}-setting model and harness configurations</caption>
        <thead><tr>
          <th scope="col" className="rank-column">#</th>
          <th scope="col">Harness</th>
          <th scope="col" className="model-column">Model</th>
          {columns.map((column) => (
            <th key={column.key} scope="col" aria-sort={sort.key === column.key ? sort.direction === 'desc' ? 'descending' : 'ascending' : 'none'}>
              <button type="button" title={column.label} onClick={() => changeSort(column.key)}>{column.short}{sort.key === column.key ? sort.direction === 'desc' ? <ArrowDown size={13} /> : <ArrowUp size={13} /> : <ArrowUpDown size={12} />}</button>
            </th>
          ))}
        </tr></thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={row.id}>
              <td className="rank-column"><span className={ranks.get(row.id)! <= 3 ? 'top-rank' : ''}>{ranks.get(row.id)}</span></td>
              <td><span className={`harness-badge harness-${row.harness.toLowerCase().replaceAll(' ', '-')}`}>{row.harness}</span></td>
              <td className="model-column"><strong>{row.model}</strong><span className="mobile-model-score">Score {row.score.toFixed(1)}</span></td>
              {columns.map((column) => <td key={column.key}>{renderMetric(row, column.key)}</td>)}
            </tr>
          ))}
          {sorted.length === 0 && <tr><td colSpan={columns.length + 3} className="empty-table">No configurations match your search.</td></tr>}
        </tbody>
        {pooled && rows.length === allRows.length && (
          <tfoot><tr><td /><td>All</td><td><strong>Pooled</strong><span>25 sets, equally weighted</span></td><td><strong>{data.snapshot.pooled.score.toFixed(1)}</strong></td><td>{data.snapshot.pooled.delivery.toFixed(1)}%</td><td>{data.snapshot.pooled.scientificConsistency.toFixed(1)}%</td><td>{data.snapshot.pooled.expert.toFixed(1)}%</td><td>—</td><td>—</td><td>—</td></tr></tfoot>
        )}
      </table>
    </div>
  );
}

export function LeaderboardPage() {
  const filteredOpen = openRows;
  const filteredBase = baseRows;
  const bestScore = Math.max(...openRows.map((row) => row.score));
  const bestScoreCount = openRows.filter((row) => row.score === bestScore).length;
  const bestScience = Math.max(...openRows.map((row) => row.scientificConsistency));
  const bestExpert = Math.max(...openRows.map((row) => row.expert));

  const exportCsv = () => {
    const headers = ['Setting', 'Rank', 'Harness', 'Model', 'Score', 'Delivery (%)', 'Scientific pass >=0.4 (%)', 'Expert >=0.6 (%)', 'Tokens (M)', 'Time (h)', 'Tool calls'];
    const openRanks = rankMap(openRows);
    const baseRanks = rankMap(baseRows);
    const serialize = (setting: string, rows: ResultRow[], ranks: Map<string, number>) => rows.map((row) => [setting, ranks.get(row.id), row.harness, row.model, row.score, row.delivery, row.scientificConsistency, row.expert, row.tokensMillions ?? 'N/A', row.timeHours ?? 'N/A', row.toolCalls ?? 'N/A']);
    const rows = [...serialize('Open', filteredOpen, openRanks), ...serialize('Base', filteredBase, baseRanks)];
    const escape = (value: unknown) => `"${String(value).replaceAll('"', '""')}"`;
    downloadFile('earthdatabench-leaderboard.csv', [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <>
      <PageMeta title="Leaderboard" description="Compare Open and Base model–harness configurations on EarthDataBench, including scientific quality and resource use." />
      <section className="page-hero leaderboard-hero">
        <div className="container-narrow">
          <span className="eyebrow">EARTHDATABENCH / OPEN SETTING</span>
          <h1>Leaderboard</h1>
          <p><strong>Open setting is our primary view.</strong> Agents solve the same 40 tasks without a prescribed method. Scientific quality and resource use are reported together.</p>
          <div className="snapshot-line"><span><i /> Results snapshot: {data.snapshot.label}</span><span>ICLR 2027</span></div>
        </div>
      </section>

      <section className="leaderboard-main section-compact">
        <div className="container">
          <div className="leaderboard-summary">
            <article><span>BEST OPEN SCORE</span><strong>{bestScore.toFixed(1)}</strong><small>{bestScoreCount} configuration{bestScoreCount === 1 ? '' : 's'}</small></article>
            <article><span>BEST SCIENTIFIC PASS ≥0.4</span><strong>{bestScience.toFixed(1)}<sup>%</sup></strong><small>GPT-6-Astra · Codex</small></article>
            <article><span>BEST EXPERT PASS ≥0.6</span><strong>{bestExpert.toFixed(1)}<sup>%</sup></strong><small>GPT-6-Astra · Codex</small></article>
            <article><span>OPEN CONFIGURATIONS</span><strong>{openRows.length}</strong><small>Codex · same 40 tasks</small></article>
          </div>

          <div className="leaderboard-card">
            <MetricBarChart rows={filteredOpen} setting="Open" />

            <div className="table-controls">
              <span className="table-metric-label">Open evaluation · Scientific & resource metrics</span>
              <div className="download-buttons">
                <button type="button" className="button button-quiet button-small" onClick={exportCsv}><Download size={14} /> CSV</button>
                <button type="button" className="button button-quiet button-small" onClick={() => downloadFile('earthdatabench-results.json', JSON.stringify(data, null, 2), 'application/json')}><FileJson size={14} /> JSON</button>
              </div>
            </div>
            <ResultsTable rows={filteredOpen} allRows={openRows} setting="Open" />
            <div className="table-note"><Info size={14} /><span>Rates use the full 40-task denominator. N/A means unavailable telemetry, not zero.</span></div>
          </div>

          <section className="base-results-section">
            <div className="section-heading compact"><div><span className="eyebrow">BASE SETTING / 17 CONFIGURATIONS</span><h2>Base setting results</h2><p>Base provides a prescribed scientific method. The table uses exactly the same quality and resource columns as Open.</p></div></div>
            <div className="leaderboard-card">
              <MetricBarChart rows={filteredBase} setting="Base" />
              <div className="table-controls"><span className="table-metric-label">Base evaluation · Scientific & resource metrics</span></div>
              <ResultsTable rows={filteredBase} allRows={baseRows} setting="Base" pooled />
              <div className="table-note"><Info size={14} /><span>Rates use the full 40-task denominator. N/A means unavailable telemetry, not zero.</span></div>
            </div>
          </section>

          <div className="method-grid single">
            <details open>
              <summary>How to read the metrics <ArrowRight size={15} /></summary>
              <dl className="metric-definitions">
                <div><dt>Score</dt><dd>Mean task score across 40 tasks, multiplied by 100. Delivery failures remain zero in Score.</dd></div>
                <div><dt>Delivery</dt><dd>Percentage entering scientific scoring. Scientifically scored zeros count as delivered.</dd></div>
                <div><dt>Scientific pass</dt><dd>Percentage at score ≥0.4. Expert pass reports the percentage at score ≥0.6.</dd></div>
                <div><dt>Resources</dt><dd>Tokens combine recorded input and output. Time sums task durations, not campaign wall time. Tool calls and telemetry are N/A when unavailable.</dd></div>
              </dl>
            </details>
          </div>

        </div>
      </section>
    </>
  );
}
