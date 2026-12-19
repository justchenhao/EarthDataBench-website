import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(root, 'src/data/leaderboard.json');
const source = path.resolve(
  root,
  process.argv[2] ?? '../1-paper/1-manuscript/results/rebuttal_analysis_20261115.json',
);
let raw;
try {
  raw = await readFile(source, 'utf8');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const committed = JSON.parse(await readFile(destination, 'utf8'));
  if (committed.snapshot?.tasks !== 40 || committed.snapshot?.models !== 11 ||
      committed.snapshot?.configurations !== 17 || committed.snapshot?.resultSets !== 25 ||
      committed.configurations?.length !== 17) {
    throw new Error('Committed leaderboard snapshot is invalid');
  }
  console.log('Paper source is not present; using the committed leaderboard snapshot');
  process.exit(0);
}
const data = JSON.parse(raw);
const openManifestPath = path.join(path.dirname(source), '../4-rebutal/2-exp-results/2-open-results/manifest.csv');
const openManifestText = await readFile(openManifestPath, 'utf8');
const openManifest = Object.fromEntries(openManifestText.trim().split('\n').slice(1).map((line) => {
  const fields = line.split(',');
  return [fields[0], Object.fromEntries(fields.map((value, index) => [openManifestText.split('\n')[0].split(',')[index], value]))];
}));
const openCohorts = {
  'GPT-6-Astra': 'gpt6astra_codex_hard',
  'GPT-6-Luna': 'gpt6_luna_hard_v3',
  'GLM-5.3': 'codex_glm53_hard_noskills',
  'GLM-5.3-Flash': 'codex_glm53_flash_high_base__open',
  'GLM-5-Turbo': 'codex_glm5_turbo_base__open',
  'DeepSeek-V4.1-Flash': 'codex_deepseek41flash_hard',
};

function assert(condition, message) {
  if (!condition) throw new Error(`Leaderboard validation failed: ${message}`);
}

assert(data.n_tasks === 40, 'expected 40 tasks');
assert(data.n_models === 11, 'expected 11 models');
assert(data.n_configurations === 17, 'expected 17 configurations');
assert(data.n_sets === 25, 'expected 25 result sets');
assert(data.configs.length === 17, 'expected exactly 17 rows');
assert(data.configs.reduce((sum, row) => sum + row.n_sets, 0) === 25, 'run count mismatch');
assert(data.paired.length === 6, 'expected six Open/Base comparisons');
assert(data.topics.length === 7, 'expected seven scientific topics');
assert(data.topics.reduce((sum, topic) => sum + topic.n_tasks, 0) === 40, 'topic task count mismatch');
for (const row of data.paired) {
  const cohort = openCohorts[row.model];
  const resources = openManifest[cohort];
  assert(resources, `missing Open resources for ${row.model}`);
  for (const field of ['open_tool_calls', 'open_total_tokens', 'open_duration_hours']) {
    assert(Number.isFinite(Number(resources[field])), `${row.model} has invalid ${field}`);
  }
}

const keys = new Set();
for (const row of data.configs) {
  const key = `${row.harness}:${row.model}`;
  assert(!keys.has(key), `duplicate configuration ${key}`);
  keys.add(key);
  for (const metric of ['score', 'delivery', 's2', 's3', 's4']) {
    assert(Number.isFinite(row[metric]), `${key} has invalid ${metric}`);
  }
  for (const metric of ['tool_calls', 'total_tokens', 'duration_hours']) {
    assert(row[metric] === null || Number.isFinite(row[metric]), `${key} has invalid ${metric}`);
  }
}

const round = (value, digits = 1) => value === null ? null : Number(value.toFixed(digits));
const configurations = data.configs.map((row) => ({
  id: `${row.harness}-${row.model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  harness: row.harness,
  model: row.model,
  runs: row.n_sets,
  score: round(row.score),
  scoreSd: round(row.sd, 2),
  delivery: round(row.delivery),
  scientificConsistency: round(row.s2),
  expert: round(row.s3),
  beyond: round(row.s4),
  toolCalls: row.tool_calls,
  tokensMillions: round(row.total_tokens / 1_000_000, 2),
  timeHours: round(row.duration_hours, 2),
}));

const output = {
  snapshot: {
    label: '15 Nov 2026',
    paper: 'ICLR 2027',
    tasks: data.n_tasks,
    models: data.n_models,
    configurations: data.n_configurations,
    resultSets: data.n_sets,
    outcomes: data.n_tasks * data.n_sets,
    pooled: {
      score: round(data.pooled.score),
      delivery: round(data.pooled.delivery),
      scientificConsistency: round(data.pooled.s2),
      expert: round(data.pooled.s3),
      beyond: round(data.pooled.s4),
    },
    scoreCounts: data.score_counts,
  },
  configurations,
  openComparison: data.paired.map((row) => ({
    model: row.model,
    openScore: round(row.open.score),
    baseScore: round(row.base.score),
    openDelivery: round(row.delivery_open),
    baseDelivery: round(row.delivery_base),
    openScientificConsistency: round(row.open.s2),
    baseScientificConsistency: round(row.base.s2),
    openExpert: round(row.open.s3),
    baseExpert: round(row.base.s3),
    openBeyond: round(row.open.s4),
    openToolCalls: Number(openManifest[openCohorts[row.model]].open_tool_calls),
    openTokensMillions: round(Number(openManifest[openCohorts[row.model]].open_total_tokens) / 1_000_000, 2),
    openTimeHours: round(Number(openManifest[openCohorts[row.model]].open_duration_hours), 2),
  })),
  topics: data.topics.map((topic) => ({
    key: topic.key,
    label: topic.label,
    tasks: topic.n_tasks,
    score: round(topic.score),
    scientificConsistency: round(topic.s2),
    expert: round(topic.s3),
    min: round(topic.min),
    max: round(topic.max),
  })),
};

await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Synced ${configurations.length} configurations from ${path.relative(root, source)}`);

