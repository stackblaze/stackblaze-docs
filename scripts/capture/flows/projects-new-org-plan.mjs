// Organizations → Create an organization, for an account that already has
// its Free organization: the window asks for a hosting plan next.
// Read only: the window is opened and cancelled; the flow fails on any write.
import { open } from '../lib.mjs';

const c = await open();
const { page } = c;
const writes = [];
page.on('request', (r) => {
  const u = r.url();
  if (r.method() !== 'GET' && u.includes('/api/') && !u.includes('/api/chat/warmup')) writes.push(`${r.method()} ${new URL(u).pathname}`);
});

console.log('1. New organization when the account already has a Free organization');
await c.goto('/');
await page.getByTestId('org-switcher').click();
await page.getByText('Create Organization').click();
await page.getByTestId('new-org-needs-plan').waitFor({ timeout: 30000 });
await page.waitForTimeout(1000);
console.log('    ', (await page.getByRole('dialog').innerText()).replace(/\s*\n\s*/g, ' | '));
await c.shot('projects/org-7-new-org-plan', { locator: '[role=dialog]' });
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

if (writes.length) throw new Error(`the flow sent writes: ${writes.join(', ')}`);
await c.done();
