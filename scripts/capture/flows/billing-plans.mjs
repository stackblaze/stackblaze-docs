// Hosting plans: Billing on a hosting plan (Current plan, Funds for extras),
// the plan window (Core and Max, the billing cycles), the confirmation of an
// upgrade and of a billing cycle switch, a purchase refused for want of a
// billing address, Add funds, and
// Usage (Summary and Limits) on a hosting plan.
//
// Account: the dev QA user with two workspaces: one on Core Micro billed
// monthly by Stripe (CAPTURE_PLAN_WORKSPACE), and one with no hosting
// subscription and no billing address (CAPTURE_BUY_WORKSPACE), for the
// refusal a purchase gets when tax cannot be calculated.
// READ ONLY for billing: the flow opens each window, lets the server preview
// the purchase or change (a preview charges nothing and changes nothing),
// shoots it and goes Back / Cancel. It never confirms, pays, adds funds or
// turns renewal off; it fails if it sends any other write.
//
// Bandwidth is not enforced at launch, and production does not show port
// speed or workspace bandwidth (kubero-server #3387, port-speed-public.ts).
// dev enforces it and shows them, so the flow removes those lines before
// each shot, as production shows the page.
import { open } from '../lib.mjs';

process.on('uncaughtException', (e) => {
  if (/No dialog is showing/.test(e?.message ?? '')) return;
  console.error(e);
  process.exit(1);
});

const PLAN_WS = process.env.CAPTURE_PLAN_WORKSPACE ?? 'witty-river-rslp';
const BUY_WS = process.env.CAPTURE_BUY_WORKSPACE ?? 'QA Core Free';

const c = await open();
const { page } = c;
const writes = [];
page.on('request', (r) => {
  const u = r.url();
  if (r.method() !== 'GET' && u.includes('/api/') && !u.includes('/api/chat/warmup')) writes.push(`${r.method()} ${new URL(u).pathname}`);
});

/** Production shows no port speed or workspace bandwidth: remove those lines. */
async function hideSpeeds() {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-testid=limit-portSpeed], [data-testid=limit-workspaceBandwidth]')) el.remove();
    for (const el of document.querySelectorAll('span')) {
      if (el.children.length === 0 && /^(Port speed per instance|Total workspace bandwidth) —/.test(el.textContent.trim())) el.remove();
    }
  });
  const left = await page.evaluate(() => /Port speed per instance|Total workspace bandwidth/.test(document.body.innerText));
  if (left) throw new Error('a speed is still on screen');
}
/** Hide the card's last four digits. */
async function hideCard() {
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (/••••\s*\d{4}/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(••••\s*)\d{4}/g, '$1••••');
    }
  });
}
async function shot(id, opts) {
  await hideSpeeds();
  await hideCard();
  await c.shot(id, opts);
}
async function switchTo(name) {
  await c.goto('/');
  if ((await page.getByTestId('org-switcher-name').innerText()).trim() === name) return;
  await page.getByTestId('org-switcher').click();
  await page.waitForTimeout(600);
  await page.getByRole('menu').getByText(name, { exact: true }).first().click();
  await page.waitForTimeout(3000);
  const now = (await page.getByTestId('org-switcher-name').innerText()).trim();
  if (now !== name) throw new Error(`on ${now}, not ${name}`);
}
async function openBilling() {
  await c.goto('/billing');
  await page.getByTestId('hosting-plan-card').waitFor({ timeout: 30000 });
  await page.getByTestId('payment-method-card').waitFor();
  await page.waitForTimeout(1500);
}
async function openWindow() {
  await page.getByTestId('change-plan').click();
  await page.getByTestId('hosting-plan-window').waitFor({ timeout: 30000 });
  await page.getByTestId('plan-cards').waitFor();
  await page.waitForTimeout(1500);
}
async function preview() {
  await page.getByTestId('plan-continue').click();
  await page.getByTestId('plan-confirm-rows').waitFor({ timeout: 30000 });
  await page.getByTestId('plan-pay').waitFor();
  await page.waitForTimeout(1200);
  console.log('    ', (await page.getByTestId('plan-subscription-step').innerText()).replace(/\s*\n\s*/g, ' | '));
}

console.log(`1. Billing on a hosting plan (${PLAN_WS}): Current plan and Funds for extras`);
await switchTo(PLAN_WS);
await openBilling();
await page.getByTestId('hosting-plan-term').waitFor({ timeout: 30000 });
await page.getByTestId('extras-funds-card').waitFor();
await shot('billing/plan-1-current', { around: [page.getByTestId('hosting-plan-card'), page.getByTestId('extras-funds-card')], pad: 16 });

console.log('2. Change plan: Core, billed monthly');
await openWindow();
await page.getByTestId('plan-family-core').click();
await page.getByTestId('plan-term-1').click();
await page.waitForTimeout(600);
await shot('billing/plan-2-choose-core');

console.log('3. Max');
await page.getByTestId('plan-family-max').click();
await page.waitForTimeout(800);
await shot('billing/plan-3-choose-max');

console.log('4. Core on 24 months');
await page.getByTestId('plan-family-core').click();
await page.getByTestId('plan-term-24').click();
await page.waitForTimeout(800);
await shot('billing/plan-4-24-months', { around: [page.getByTestId('plan-term'), page.getByTestId('plan-cards')], pad: 16 });

console.log('5. Upgrade to Core Medium 8, monthly: the confirmation (not confirmed)');
await page.getByTestId('plan-term-1').click();
await page.getByTestId('plan-card-core-medium-8').click();
await preview();
await shot('billing/plan-5-confirm-upgrade', { around: [page.getByTestId('plan-subscription-step'), page.getByTestId('plan-footer')], pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);

console.log('6. Same plan, switch to yearly: the confirmation (not confirmed)');
await page.getByTestId('plan-card-core-micro').click();
await page.getByTestId('plan-term-12').click();
await page.waitForTimeout(500);
await preview();
await shot('billing/plan-6-confirm-cycle', { around: [page.getByTestId('plan-subscription-step'), page.getByTestId('plan-footer')], pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(500);
await page.getByTestId('plan-back').click();
await page.getByTestId('hosting-plan-window').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1000);

console.log('7. Add funds (opened and cancelled)');
await page.getByTestId('extras-add-funds').click();
await page.getByTestId('add-funds-rules').waitFor({ timeout: 30000 });
await page.getByTestId('add-funds-tax').waitFor();
await page.waitForFunction(() => !/Calculating/.test(document.querySelector('[data-testid=add-funds-tax]')?.textContent ?? ''), null, { timeout: 30000 });
await page.waitForTimeout(800);
console.log('    ', (await page.getByRole('dialog').innerText()).replace(/\s*\n\s*/g, ' | '));
await shot('billing/plan-7-add-funds', { locator: '[role=dialog]' });
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(600);

console.log('8. Usage on a hosting plan: Summary');
await c.goto('/usage');
await page.getByTestId('stat-plan').waitFor({ timeout: 30000 });
await page.waitForTimeout(1200);
await shot('billing/usage-6-summary-plan', { around: [page.getByTestId('usage-tab-summary'), page.getByTestId('usage-stats')], pad: 16 });

console.log('9. Usage on a hosting plan: Limits');
await page.getByTestId('usage-tab-limits').click();
const limits = page.getByTestId('account-limits-card');
await limits.waitFor();
await page.getByTestId('limits-capabilities').waitFor();
await page.waitForTimeout(1500);
await page.setViewportSize({ width: 1440, height: 1300 });
await page.waitForTimeout(600);
await shot('billing/usage-7-limits-plan', { around: [limits], pad: 8 });
await page.setViewportSize({ width: 1440, height: 900 });

c.checkpoint();

console.log(`10. A first purchase (${BUY_WS}: no hosting subscription and no billing address): the refusal`);
await switchTo(BUY_WS);
await openBilling();
await openWindow();
await page.getByTestId('plan-family-core').click();
await page.getByTestId('plan-card-core-micro').click();
await page.getByTestId('plan-term-1').click();
await page.waitForTimeout(500);
await page.getByTestId('plan-continue').click();
await page.getByTestId('plan-payment-error').waitFor({ timeout: 30000 });
await page.waitForTimeout(800);
const refusal = (await page.getByTestId('plan-payment-error').innerText()).trim();
console.log('    ', refusal);
if (!/Tax cannot be calculated/.test(refusal)) throw new Error(`unexpected refusal: ${refusal}`);
await shot('billing/plan-8-tax-refused', { around: [page.getByTestId('plan-payment-error')], pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(500);
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);

// Switching workspace and the previews are the only writes this flow makes
// (plan-fit is the Limits tab's read of what fits the plan).
const expected = /^POST \/api\/(auth\/switch-tenant|billing\/hosting-subscription\/preview|billing\/prepayments\/preview|tenants\/current\/plan-fit)$/;
const other = writes.filter((w) => !expected.test(w));
if (other.length) throw new Error(`the flow sent other writes: ${other.join(', ')}`);
await c.done();
