import { access, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manuscript = path.resolve(root, '../1-paper/1-manuscript');
const assets = path.join(root, 'public/assets');
const products = path.join(assets, 'products');
await mkdir(products, { recursive: true });

const copies = [
  ['figures/benchmark_overview.svg', 'benchmark-overview.svg'],
];

const jobs = copies.map(([from, to]) => ({ from: path.join(manuscript, from), to: path.join(assets, to) }));
const exists = async (file) => access(file).then(() => true, () => false);
const sourcePresence = await Promise.all(jobs.map((job) => exists(job.from)));
const destinationPresence = await Promise.all(jobs.map((job) => exists(job.to)));

if (sourcePresence.some((present) => !present)) {
  if (destinationPresence.every(Boolean)) {
    console.log('Paper figures are not present; using the committed figure assets');
    process.exit(0);
  }
  const missing = jobs.filter((job, index) => !sourcePresence[index] && !destinationPresence[index]);
  throw new Error(`Missing paper sources and committed assets: ${missing.map((job) => job.to).join(', ')}`);
}

await Promise.all(jobs.map((job) => copyFile(job.from, job.to)));
console.log(`Synced ${copies.length} paper figures`);
