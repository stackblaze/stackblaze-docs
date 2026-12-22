// Hosting plans: Billing on a hosting plan (Current plan, Funds for extras),
// the plan window as redesigned in dashboard #1899-#1902 (step 1 Plan: Core
// and Max, the billing cycle, the cards, Compare all plans; step 2 Payment:
// the billing address and card steps, Review and pay), the confirmation of
// an upgrade and of a billing cycle switch, Add funds, and Usage (Summary and
// Limits) on a hosting plan.
//
// Account: the dev QA user, with three workspaces. Each may be on its own QA
// account: CAPTURE_PLAN_FIXTURE, CAPTURE_SAVED_FIXTURE and CAPTURE_NEW_FIXTURE
// (a ~/.stackblaze-qa/ fixture path, see lib.mjs) sign in to each part's
// account; unset, the part uses CAPTURE_FIXTURE or the CDP Chrome.
// - CAPTURE_PLAN_WORKSPACE: on Core Micro billed monthly by Stripe (the
//   Billing card, the change previews, Add funds, Usage, the header's
//   Resources menu).
// - CAPTURE_SAVED_WORKSPACE: no hosting plan, a card and a billing address
//   saved (Choose a plan, Max, Compare, and the shortcut straight to Review
//   and pay).
// - CAPTURE_NEW_WORKSPACE: no hosting plan, no card and no billing address
//   (the Billing address and card steps).
// READ ONLY for billing: the flow opens each window, lets the server preview
// the purchase or change (a preview charges nothing and changes nothing),
// fills the address form without saving it, shoots and goes Back / Cancel.
// It never saves a card or an address, confirms, pays, adds funds or turns
// renewal off; it fails if it sends any other write.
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
const SAVED_WS = process.env.CAPTURE_SAVED_WORKSPACE ?? 'QA Pay as you go';
const NEW_WS = process.env.CAPTURE_NEW_WORKSPACE ?? 'QA Developer';

const writes = [];
let c;
let page;
/** A session on this part's account (signing in happens before the write guard listens). */
async function session(fixture) {
  if (c) await c.done();
  c = await open(fixture ? { fixture } : undefined);
  page = c.page;
  page.on('request', (r) => {
    const u = r.url();
    if (r.method() !== 'GET' && u.includes('/api/') && !u.includes('/api/chat/warmup')) writes.push(`${r.method()} ${new URL(u).pathname}`);
  });
}

/** Production shows no port speed or workspace bandwidth: remove those lines. */
async function hideSpeeds() {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-testid=limit-portSpeed], [data-testid=limit-workspaceBandwidth]')) el.remove();
    for (const el of document.querySelectorAll('span')) {
      if (el.children.length === 0 && /^(Port speed per instance|Total workspace bandwidth) —/.test(el.textContent.trim())) el.remove();
    }
    // Compare all plans: the Networking group holds only those two rows.
    for (const th of document.querySelectorAll('[data-testid=plan-compare] th')) {
      if (/^(Networking|Port speed per instance|Total workspace bandwidth)$/.test(th.textContent.trim())) th.closest('tr')?.remove();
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
/** Stripe's test-mode developer tools badge (test keys only, never on production) floats over the footer. */
async function dropStripeBadge() {
  await page.evaluate(() => document.querySelectorAll('iframe[title="Stripe developer tools frame"]').forEach((e) => (e.parentElement?.tagName === 'DIV' && e.parentElement.childElementCount === 1 ? e.parentElement : e).remove()));
}
async function shot(id, opts) {
  await hideSpeeds();
  await hideCard();
  await dropStripeBadge();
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
  await page.getByTestId('payment-method-card').waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
}
async function waitForCards() {
  await page.getByTestId('hosting-plan-window').waitFor({ timeout: 30000 });
  await page.getByTestId('plan-cards').waitFor();
  await page.waitForTimeout(1500);
}
const windowTitle = () => page.getByTestId('hosting-plan-window').locator('h1').first();
/** Step 2 cropped from its title and steps to the footer (the top bar shows the test workspace). */
const stepTwo = () => [windowTitle(), page.getByTestId('create-page-steps'), page.getByTestId('plan-subscription-step'), page.getByTestId('plan-footer')];
async function expectTitle(text) {
  await page.waitForFunction((t) => document.querySelector('[data-testid=hosting-plan-window] h1')?.textContent?.trim() === t, text, { timeout: 30000 });
}
/** Continue to step 2 and wait for the server's preview (the order summary's total). */
async function preview() {
  await page.getByTestId('plan-continue').click();
  await page.getByTestId('plan-confirm-total').waitFor({ timeout: 30000 });
  await page.getByTestId('plan-pay').waitFor();
  await page.waitForTimeout(1200);
  console.log('    ', (await page.getByTestId('plan-subscription-step').innerText()).replace(/\s*\n\s*/g, ' | '));
  console.log('    footer:', (await page.getByTestId('plan-footer').innerText()).replace(/\s*\n\s*/g, ' | '));
}
const footer = async () => (await page.getByTestId('plan-footer').innerText()).replace(/\s*\n\s*/g, ' | ');

console.log(`1. Billing on a hosting plan (${PLAN_WS}): Current plan and Funds for extras`);
await session(process.env.CAPTURE_PLAN_FIXTURE);
await switchTo(PLAN_WS);
await openBilling();
await page.getByTestId('hosting-plan-card').waitFor({ timeout: 30000 });
await page.getByTestId('hosting-plan-term').waitFor({ timeout: 30000 });
await page.getByTestId('extras-funds-card').waitFor();
await shot('billing/plan-1-current', { around: [page.getByTestId('hosting-plan-card'), page.getByTestId('extras-funds-card')], pad: 16 });

console.log('2. Change plan opens on the current plan; upgrade to Core Medium 8, monthly: the confirmation (not confirmed)');
await page.getByTestId('change-plan').click();
await waitForCards();
await expectTitle('Change plan');
if (!(await page.getByTestId('plan-continue').isDisabled())) throw new Error('Change plan should open on the current plan, Continue disabled');
console.log('    footer:', await footer());
if (!/This is your plan and billing cycle\. Pick another plan or cycle\./.test(await footer())) throw new Error('no current-plan footer');
await page.getByTestId('plan-family-core').click();
await page.getByTestId('plan-term-1').click();
await page.getByTestId('plan-size-core-medium-8').click();
await page.waitForTimeout(500);
await preview();
await expectTitle('Confirm upgrade');
await shot('billing/plan-5-confirm-upgrade', { around: stepTwo(), pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);

console.log('3. Same plan, switch to yearly: the confirmation (not confirmed)');
await page.getByTestId('plan-card-core-micro').click();
await page.getByTestId('plan-term-12').click();
await page.waitForTimeout(500);
await preview();
await shot('billing/plan-6-confirm-cycle', { around: stepTwo(), pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(500);
await page.getByTestId('plan-back').click();
await page.getByTestId('hosting-plan-window').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1000);

console.log('4. Add funds (opened and cancelled)');
await page.getByTestId('extras-add-funds').click();
await page.getByTestId('add-funds-rules').waitFor({ timeout: 30000 });
await page.getByTestId('add-funds-tax').waitFor();
await page.waitForFunction(() => !/Calculating/.test(document.querySelector('[data-testid=add-funds-tax]')?.textContent ?? ''), null, { timeout: 30000 });
await page.waitForTimeout(800);
console.log('    ', (await page.getByRole('dialog').innerText()).replace(/\s*\n\s*/g, ' | '));
await shot('billing/plan-7-add-funds', { locator: '[role=dialog]' });
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(600);

console.log('5. Usage on a hosting plan: Summary');
await c.goto('/usage');
await page.getByTestId('stat-plan').waitFor({ timeout: 30000 });
await page.waitForTimeout(1200);
await shot('billing/usage-6-summary-plan', { around: [page.getByTestId('usage-tab-summary'), page.getByTestId('usage-stats')], pad: 16 });

console.log('6. Usage on a hosting plan: Limits');
await page.getByTestId('usage-tab-limits').click();
const limits = page.getByTestId('account-limits-card');
await limits.waitFor();
await page.getByTestId('limits-capabilities').waitFor();
await page.waitForTimeout(1500);
await page.setViewportSize({ width: 1440, height: 1300 });
await page.waitForTimeout(600);
await shot('billing/usage-7-limits-plan', { around: [limits], pad: 8 });
await page.setViewportSize({ width: 1440, height: 900 });

console.log('6b. The header on a hosting plan: Resources (opened, read, closed)');
await c.goto('/billing');
await page.getByTestId('header-resources').click();
const menu = page.getByTestId('header-resources-menu');
await menu.waitFor({ timeout: 15000 });
await page.waitForFunction(() => !document.querySelector('[data-testid=header-resources-menu] .animate-pulse'), null, { timeout: 30000 });
await page.waitForTimeout(800);
console.log('    ', (await menu.innerText()).replace(/\s*\n\s*/g, ' | '));
await shot('billing/usage-8-resources-menu', { around: [page.getByTestId('header-resources'), menu], pad: 12 });
await page.getByTestId('header-resources-limits').click();
await page.waitForURL((u) => u.pathname === '/usage', { timeout: 15000 });
await page.getByTestId('account-limits-card').waitFor({ timeout: 30000 });
await page.getByTestId('header-resources').click();
await page.getByTestId('header-resources-upgrade').click();
await waitForCards();
await expectTitle('Change plan');
await page.getByTestId('plan-back').click();
await page.getByTestId('hosting-plan-window').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);

c.checkpoint();

console.log(`7. A first purchase (${SAVED_WS}: no hosting plan, card and address saved): See plans`);
if (process.env.CAPTURE_SAVED_FIXTURE) await session(process.env.CAPTURE_SAVED_FIXTURE);
await switchTo(SAVED_WS);
await openBilling();
await page.getByTestId('billing-see-plans').click();
await waitForCards();
await expectTitle('Choose a plan');
if ((await page.getByTestId('plan-term-24').getAttribute('aria-pressed')) !== 'true') throw new Error('a purchase should open on 24 months');
console.log('    footer:', await footer());
await shot('billing/plan-2-choose-core');

console.log('8. Max');
await page.getByTestId('plan-family-max').click();
await page.waitForTimeout(800);
await shot('billing/plan-3-choose-max');

console.log('9. Compare all Core plans');
await page.getByTestId('plan-family-core').click();
await page.waitForTimeout(600);
await page.getByTestId('plan-compare-link').click();
await page.getByTestId('plan-compare').waitFor({ timeout: 15000 });
await page.evaluate(() => document.activeElement?.blur());
await page.waitForTimeout(800);
await shot('billing/plan-4-compare', { locator: '[data-testid=plan-compare]' });
await page.keyboard.press('Escape');
await page.getByTestId('plan-compare').waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
await page.waitForTimeout(500);

console.log('10. Core Micro on 24 months, Continue: straight to Review and pay (not paid)');
await page.getByTestId('plan-card-core-micro').click();
await page.waitForTimeout(400);
await preview();
await expectTitle('Review and pay');
if ((await page.getByTestId('plan-pay').innerText()).trim() !== 'Pay now') throw new Error('no Pay now button');
// The total shows once, in the summary: the bottom bar is the plan and cycle only.
if (/\$/.test(await footer())) throw new Error(`the footer shows an amount: ${await footer()}`);
await page.getByTestId('plan-payment-card-action').waitFor();
await page.getByTestId('plan-address').waitFor();
await shot('billing/plan-10-review-and-pay', { around: stepTwo(), pad: 16 });
await page.getByTestId('plan-back').click();
await page.waitForTimeout(600);
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);

c.checkpoint();

console.log(`11. A first purchase (${NEW_WS}: nothing saved): the Billing address step (filled, not saved)`);
if (process.env.CAPTURE_NEW_FIXTURE) await session(process.env.CAPTURE_NEW_FIXTURE);
await switchTo(NEW_WS);
await c.goto('/billing#choose-plan');
await waitForCards();
await page.getByTestId('plan-continue').click();
const addressFrame = page.frameLocator('[data-testid="add-card-address"] iframe').first();
await addressFrame.locator('input[name="name"]').waitFor({ timeout: 45000 });
await expectTitle('Billing address');
await page.waitForTimeout(1500);
await addressFrame.locator('input[name="name"]').fill('Jordan Lee');
await addressFrame.locator('select[name="country"]').selectOption('CA').catch(() => {});
await addressFrame.locator('input[name="addressLine1"]').fill('100 8 Ave SW');
await page.waitForTimeout(800);
await page.keyboard.press('Escape').catch(() => {});
const manual = addressFrame.getByText(/enter address manually/i);
if (await manual.count()) await manual.first().click().catch(() => {});
await page.waitForTimeout(500);
await addressFrame.locator('input[name="locality"]').fill('Calgary');
await addressFrame.locator('select[name="administrativeArea"]').selectOption('AB');
await addressFrame.locator('input[name="postalCode"]').fill('T2P 1J9');
await page.waitForTimeout(800);
console.log('    footer:', await footer());
await shot('billing/plan-8-billing-address', { around: stepTwo(), pad: 16 });

console.log('12. Continue: the card step (empty, not saved)');
await dropStripeBadge();
await page.getByTestId('plan-pay').click();
await expectTitle('Add a credit card');
await page.getByTestId('add-card-address-summary').waitFor({ timeout: 30000 });
await page.frameLocator('[data-testid="add-card-form"] iframe').first().locator('input[name="number"]').waitFor({ timeout: 45000 });
await page.waitForTimeout(1500);
console.log('    footer:', await footer());
await shot('billing/plan-9-card-details', { around: stepTwo(), pad: 16 });
await page.getByTestId('plan-back').click();
await expectTitle('Billing address');
await page.waitForTimeout(500);
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);
await page.getByTestId('plan-back').click();
await page.waitForTimeout(800);

// Switching workspace, the previews and the card form's SetupIntent (a Stripe
// form to type the card in; nothing is saved without Save and review) are the only
// writes this flow makes (plan-fit is the Limits tab's read of what fits the
// plan). Nothing is saved: the card form is left before Save and review.
const expected = /^POST \/api\/(auth\/switch-tenant|billing\/hosting-subscription\/preview|billing\/prepayments\/preview|tenants\/current\/plan-fit|billing\/payment-method\/setup)$/;
const other = writes.filter((w) => !expected.test(w));
if (other.length) throw new Error(`the flow sent other writes: ${other.join(', ')}`);
await c.done();
