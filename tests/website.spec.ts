import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Home renders the benchmark facts and real product gallery', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EarthDataBench');
  await expect(page.locator('.hero-question')).toContainText('Can AI agents produce');
  await expect(page.locator('.hero-overview img')).toBeVisible();
  await expect(page.locator('.conference-pill')).toHaveAttribute('href', 'https://openreview.net/forum?id=9phg9cFsPx');
  await expect(page.locator('.hero-actions a[href="https://arxiv.org/abs/2612.29183"]')).toContainText('arXiv paper');
  await expect(page.locator('.hero-actions a[href="https://openreview.net/forum?id=9phg9cFsPx"]')).toBeVisible();
  await expect(page.locator('.hero-project-links a[href="https://github.com/justchenhao/EarthDataBench"]')).toBeVisible();
  await expect(page.locator('.hero-project-links a[href="https://huggingface.co/datasets/justchenhao/EarthDataBench_pub"]')).toContainText('Public A');
  await expect.poll(() => page.locator('.hero-overview img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.stats-grid')).toContainText('1,000');
  await expect(page.locator('.topic-pill')).toHaveCount(7);
  await expect(page.locator('.quality-level')).toHaveCount(6);
  await expect(page.getByText('See what agents actually produce.', { exact: true })).toHaveCount(0);
  await page.locator('.hero-doc-link').click();
  await expect(page).toHaveURL(/#\/#how-it-works$/);
  await expect(page.locator('#how-it-works')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EarthDataBench');
  expect(errors).toEqual([]);
});

test('Leaderboard ranks, switches chart metrics, and exports data', async ({ page }) => {
  await page.goto('/#/leaderboard');
  const openTable = page.locator('.leaderboard-table').first();
  const baseTable = page.locator('.leaderboard-table').nth(1);
  const openChart = page.locator('.top-chart-section').first();
  const baseChart = page.locator('.top-chart-section').nth(1);
  const openRows = openTable.locator('tbody tr');
  const baseRows = baseTable.locator('tbody tr');
  await expect(openRows).toHaveCount(6);
  await expect(baseRows).toHaveCount(17);
  await expect(openTable.locator('thead th').nth(1)).toHaveText('Harness');
  await expect(openTable.locator('thead th').nth(2)).toHaveText('Model');
  await expect(baseTable.locator('thead th').nth(1)).toHaveText('Harness');
  await expect(baseTable.locator('thead th').nth(2)).toHaveText('Model');
  await expect(baseRows.nth(0).locator('.rank-column')).toHaveText('1');
  await expect(baseRows.nth(1).locator('.rank-column')).toHaveText('1');
  await expect(baseRows.nth(2).locator('.rank-column')).toHaveText('1');
  await expect(baseRows.nth(3).locator('.rank-column')).toHaveText('4');
  await expect(openChart.locator('.top-chart-row')).toHaveCount(6);
  await expect(baseChart.locator('.top-chart-row')).toHaveCount(10);
  await expect(openChart.locator('.chart-y-ticks span')).toHaveCount(5);
  await expect(baseChart.locator('.chart-y-ticks span')).toHaveCount(5);
  await expect(openChart.locator('.chart-x-axis-label')).toHaveText('MODEL × HARNESS');
  await expect(baseChart.locator('.chart-x-axis-label')).toHaveText('MODEL × HARNESS');
  const barColors = await openChart.locator('.top-chart-track > div').evaluateAll((bars) => bars.map((bar) => getComputedStyle(bar).backgroundColor));
  expect(new Set(barColors).size).toBeGreaterThanOrEqual(6);
  await openChart.getByRole('button', { name: 'Sci. pass ≥0.4' }).click();
  await expect(openChart.locator('.chart-card-head h2')).toHaveText('Scientific consistency pass rate');
  await expect(openChart.locator('.top-chart-row').first().locator('.top-chart-label')).toContainText('GPT-6-Astra');
  await expect(openChart.locator('.top-chart-row').first().locator('.top-chart-value')).toHaveText('62.5%');
  await openChart.getByRole('button', { name: 'Score', exact: true }).click();
  await openChart.getByRole('button', { name: 'Delivery', exact: true }).click();
  await expect(openChart.locator('.chart-card-head h2')).toHaveText('Delivery rate');
  await expect(openChart.locator('.chart-y-ticks span').last()).toHaveText('100%');
  await expect(openChart.locator('.top-chart-row').first().locator('.top-chart-label')).toContainText('GPT-6-Astra');
  await expect(openChart.locator('.top-chart-row').first().locator('.top-chart-value')).toHaveText('90.0%');
  await openChart.getByRole('button', { name: 'Score', exact: true }).click();
  await baseChart.getByRole('button', { name: 'Sci. pass ≥0.4' }).click();
  await expect(baseChart.locator('.top-chart-row').first().locator('.top-chart-label')).toContainText('Kimi K3.1 Pro');
  await expect(baseChart.locator('.top-chart-row').first().locator('.top-chart-value')).toHaveText('70.0%');
  await baseChart.getByRole('button', { name: 'Score', exact: true }).click();
  await baseChart.getByRole('button', { name: 'Delivery', exact: true }).click();
  await expect(baseChart.locator('.top-chart-row').first().locator('.top-chart-label')).toContainText('Kimi K3.1 Pro');
  await expect(baseChart.locator('.top-chart-row').first().locator('.top-chart-value')).toHaveText('95.0%');
  await baseChart.getByRole('button', { name: 'Score', exact: true }).click();

  await expect(page.getByPlaceholder('Search model or harness…')).toHaveCount(0);
  await expect(page.getByLabel('Filter by harness')).toHaveCount(0);

  await expect(openTable.getByRole('columnheader', { name: 'Tokens (M)' })).toBeVisible();
  await expect(openTable.getByRole('columnheader', { name: 'Time (h)' })).toBeVisible();
  await expect(openTable.getByRole('columnheader', { name: 'Tool calls' })).toBeVisible();
  await expect(baseTable.getByRole('columnheader', { name: 'Tokens (M)' })).toBeVisible();
  await expect(baseTable.getByRole('columnheader', { name: 'Time (h)' })).toBeVisible();
  await expect(baseTable.getByRole('columnheader', { name: 'Tool calls' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Runs', exact: true })).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('3-run');
  await expect(page.getByText('Runs, resources, and missing values', { exact: true })).toHaveCount(0);
  await expect(page.locator('.base-results-section .section-heading h2')).toHaveText('Base setting results');
  await expect(openRows.first()).toContainText('81.43');
  await expect(openRows.first()).toContainText('7.87');
  await expect(openRows.first()).toContainText('1,257');

  const csvPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV', exact: true }).click();
  expect((await csvPromise).suggestedFilename()).toBe('earthdatabench-leaderboard.csv');
  const jsonPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON', exact: true }).click();
  expect((await jsonPromise).suggestedFilename()).toBe('earthdatabench-results.json');
});

test('Docs deep links, navigation, code copying, and paper work', async ({ page }) => {
  await page.goto('/#/docs/evaluation#score-levels');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Evaluation');
  await expect(page.locator('#score-levels')).toBeVisible();
  await expect(page.locator('.docs-article tbody tr')).toHaveCount(6);
  await page.locator('.docs-pagination a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tasks & Data');
  await page.goto('/#/docs/getting-started');
  await expect(page.locator('.docs-article')).toContainText('harbor==0.24.0');
  await expect(page.locator('.docs-article')).not.toContainText('python -m geodatabench list');
  await expect(page.locator('.docs-article')).toContainText('EDB_PRIVATE_REV=c1e299d4fe1239e5824d51c91ace5a6868fc0f61');
  await expect(page.locator('.docs-article')).toContainText('Validate Base and Open before using an agent');
  await expect(page.locator('.docs-article')).toContainText('Run your first Base and Open agent trials');
  await expect(page.locator('.docs-article')).not.toContainText('Optional:');
  await expect(page.locator('.docs-article')).toContainText('codex-openai.toml');
  await expect(page.locator('.docs-article')).toContainText('evaluated-agents.yaml');
  await expect(page.locator('.docs-article')).toContainText('gpt-6-astra');
  await expect(page.locator('.docs-article')).toContainText('codex-tokenplan.toml');
  await expect(page.locator('.docs-article')).toContainText('discovery-api.intern-ai.org.cn');
  await expect(page.locator('.docs-article')).not.toContainText('codex-tensoris.toml');
  await expect(page.locator('.docs-article')).toContainText('--setting base');
  await expect(page.locator('.docs-article')).toContainText('--setting open');
  await expect(page.locator('.docs-article')).not.toContainText('tools/author_replay/status.py');
  await expect(page.locator('.docs-article')).not.toContainText('cp -an');
  await expect(page.locator('.docs-article a[href="https://github.com/justchenhao/EarthDataBench"]')).toBeVisible();
  await page.goto('/#/docs/tasks');
  await expect(page.locator('.docs-article')).toContainText('Base and Open use the same 40 cases');
  await expect(page.locator('.docs-article')).toContainText('open/instruction.md');
  await expect(page.locator('.docs-article')).toContainText('40/40 Docker/Harbor acceptance');
  await page.goto('/#/docs/reproducibility');
  await expect(page.locator('.docs-article')).toContainText('Base 40/40 and Open 40/40');
  await expect(page.locator('.docs-article')).toContainText('reduced40-base');
  await expect(page.locator('.docs-article')).toContainText('reduced40-open');
  await expect(page.locator('.docs-article')).toContainText('SUMMARY pass=40 fail=0');
  await expect(page.locator('.docs-article')).toContainText('summarize-results.py');
  await expect(page.locator('.docs-article')).toContainText('Run a real Agent across all 40 cases');
  for (const slug of ['getting-started', 'tasks', 'evaluation', 'reproducibility', 'faq']) {
    await page.goto(`/#/docs/${slug}`);
    await expect(page.locator('.docs-article')).not.toContainText('optional-full-3');
    await expect(page.locator('.docs-article')).not.toContainText('edb-cloud-fraction-data');
    await expect(page.locator('.docs-article')).not.toContainText('nine absolute');
    await expect(page.locator('.docs-article')).not.toContainText('locked host runtime');
    await expect(page.locator('.docs-article')).not.toContainText('variants/hard');
  }
  await expect(page.locator('.docs-article h2')).toHaveCount(5);
  await expect(page.locator('.docs-article')).toContainText('What does Base/Open 40/40 acceptance establish?');
  await expect(page.locator('.docs-article')).not.toContainText('What does N/A mean in resource columns?');
  await expect(page.locator('.docs-article')).not.toContainText('Has EarthDataBench been accepted?');
  await expect(page.locator('.docs-article')).not.toContainText('Is EarthDataBench a Python-package benchmark?');
  await page.goto('/#/docs/getting-started');
  const copy = page.locator('.code-copy').first();
  await copy.click();
  await expect(copy).toHaveText('Copied');
  await expect(page.locator('.docs-sidebar-paper a')).toHaveAttribute('href', 'https://arxiv.org/abs/2612.29183');
  await expect(page.locator('.docs-sidebar-paper a')).toHaveAttribute('target', '_blank');
});

test('Mobile navigation and pages do not overflow the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  await page.getByRole('link', { name: 'Leaderboard', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leaderboard');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.goto('/#/docs/getting-started');
  await expect(page.getByLabel('Documentation section')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('Core pages pass automated WCAG A/AA checks on desktop and mobile', async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const route of ['/', '/#/leaderboard', '/#/docs/getting-started', '/#/docs/evaluation']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations, `${viewport.width}px ${route}`).toEqual([]);
    }
  }
});
