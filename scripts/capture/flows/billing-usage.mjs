// Usage (/usage) on Free: the tabs, the period, the financial overview and
// Cost breakdown, Usage by resource with every rate, and Limits. Read only: the flow fails if it sends a write.
import { open } from '../lib.mjs';

process.on('uncaughtException', (e) => {
  if (/No dialog is showing/.test(e?.message ?? '')) return;
  console.error(e);
  process.exit(1);
});

const c = await open();
const { page } = c;
const writes = [];
page.on('request', (r) => {
  const u = r.url();
  if (r.method() !== 'GET' && u.includes('/api/') && !u.includes('/api/chat/warmup')) writes.push(`${r.method()} ${new URL(u).pathname}`);
});

console.log('1. Usage: the tabs, the period, the overview and Cost breakdown');
await c.goto('/');
const navItem = page.getByText('Usage', { exact: true }).first();
if (!(await navItem.isVisible().catch(() => false))) await page.getByTestId('nav-group-administration').click();
await navItem.click();
await page.waitForURL(/\/usage/);
await page.getByTestId('usage-stats').waitFor({ timeout: 30000 });
await page.waitForTimeout(800);
for (const id of ['stat-spent', 'stat-daily', 'stat-due', 'stat-credit']) {
  console.log(`    ${id}:`, (await page.getByTestId(id).innerText().catch(() => '—')).replace(/\s+/g, ' '));
}
await page.getByTestId('usage-cost-breakdown').waitFor();
await c.shot('billing/usage-1-summary', { around: [page.getByTestId('usage-tab-summary'), page.getByTestId('usage-stats'), page.getByTestId('usage-cost-breakdown')], pad: 16 });

console.log('2. Usage by resource, Show unused resources ticked');
await page.getByTestId('usage-show-all').check().catch(() => {});
const bd = page.getByTestId('usage-breakdown');
await page.setViewportSize({ width: 1440, height: 1300 });
await page.waitForTimeout(600);
await bd.scrollIntoViewIfNeeded();
await page.mouse.move(0, 0);
{
  const b = await bd.boundingBox();
  await c.shot('billing/usage-2-breakdown', { clip: { x: b.x - 8, y: b.y - 8, width: b.width + 16, height: b.height + 16 } });
}
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(500);

console.log('3. Limits on Free');
await page.getByTestId('usage-tab-limits').click();
const limits = page.getByTestId('account-limits-card');
await limits.waitFor();
await page.waitForTimeout(800);
await c.shot('billing/usage-3-limits-free', { around: [limits], pad: 8 });

if (writes.length) throw new Error(`the flow sent writes: ${writes.join(', ')}`);
await c.done();
