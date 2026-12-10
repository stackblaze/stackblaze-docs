// Billing (/billing), Usage → Limits on pay as you go, and New organization.
// Starts on Free. Performs Add payment method (a Stripe test card on dashboard-dev)
// to show pay as you go, then Remove payment method and clears the billing address,
// so the account ends as it began. Every other window is opened and closed
// without saving. The card, its expiry and invoice numbers are blanked
// before every shot, and the flow refuses to shoot while one is on screen.
import { open } from '../lib.mjs';

process.on('uncaughtException', (e) => {
  if (/No dialog is showing/.test(e?.message ?? '')) return;
  console.error(e);
  process.exit(1);
});

const TEST_CARD = '5555555555554444';
const c = await open();
const { page } = c;
const writes = [];
page.on('request', (r) => {
  const u = r.url();
  if (r.method() !== 'GET' && u.includes('/api/') && !u.includes('/api/chat/warmup')) writes.push(`${r.method()} ${new URL(u).pathname}`);
});

/** Blank what is personal to the account: card, expiry, invoice numbers. */
async function maskOnce() {
  const leak = await page.evaluate(() => {
    const secret = [];
    const pm = document.querySelector('[data-testid=payment-method-summary]');
    if (pm) {
      for (const el of pm.querySelectorAll('span')) {
        const t = el.textContent;
        const last4 = t.match(/••••\s*(\d{4})/);
        if (last4) { secret.push(last4[1]); el.textContent = t.replace(/(••••\s*)\d{4}/, '$1••••'); }
        const exp = t.match(/(\d{2}\/\d{2})/);
        if (exp) { secret.push(exp[1]); el.textContent = el.textContent.replace(/\d{2}\/\d{2}/, '••/••'); }
      }
    }
    for (const row of document.querySelectorAll('[data-testid=invoice-row]')) {
      const td = row.querySelectorAll('td')[1];
      if (td && td.textContent.trim() !== '—' && !td.textContent.includes('•')) { secret.push(td.textContent.trim()); td.textContent = '••••••••-••••'; }
    }
    return secret.filter((s) => document.body.innerText.includes(s));
  });
  return leak.length;
}
/** The invoice list re-renders when it reloads (after a card is added): mask again until nothing is left. */
async function maskBilling() {
  for (let i = 0; i < 3; i++) {
    const left = await maskOnce();
    await page.waitForTimeout(500);
    if (!left && !(await maskOnce())) return;
  }
  throw new Error('still on screen after masking');
}
async function shot(id, opts) {
  await maskBilling();
  await c.shot(id, opts);
}
async function openBilling() {
  await c.goto('/billing');
  await page.locator('[data-testid^=account-card-]').waitFor({ timeout: 30000 });
  await page.getByTestId('payment-method-card').waitFor();
  await page.waitForTimeout(1200);
}

console.log('1. Billing on Free: Your account, GPU credit and Payment method');
await openBilling();
await page.getByTestId('account-card-free').waitFor();
await page.getByTestId('payment-method-none').waitFor();
await shot('billing/1-account-free', { around: [page.getByTestId('account-card-free'), page.getByTestId('payment-method-card')], pad: 16 });

console.log('2. Add payment method (test card), with the billing address');
await page.getByTestId('account-add-card').click();
await page.getByTestId('add-card-form').waitFor();
await page.waitForTimeout(6000);
const cardF = page.frameLocator('[data-testid="add-card-form"] iframe').first();
const addrF = page.frameLocator('[data-testid="add-card-address"] iframe').first();
await addrF.locator('select[name="country"]').selectOption('US');
await page.waitForTimeout(1200);
await addrF.locator('input[name="name"]').fill('Example Inc.');
await addrF.locator('input[name="addressLine1"]').fill('1 Market St');
await page.keyboard.press('Escape');
await addrF.locator('input[name="locality"]').fill('San Francisco');
await addrF.locator('select[name="administrativeArea"]').selectOption('CA').catch(async () => addrF.locator('input[name="administrativeArea"]').fill('CA'));
await addrF.locator('input[name="postalCode"]').fill('94105');
// Stripe's fields are cross-origin iframes: headless Chromium paints only their
// top unless the capture browser runs with site isolation off
// (--disable-site-isolation-trials --disable-features=IsolateOrigins,site-per-process).
// Make the window tall enough for the whole dialog and wait for each iframe's last field.
await page.setViewportSize({ width: 1440, height: 1500 });
await cardF.locator('input[name="cvc"]').waitFor({ state: 'visible', timeout: 30000 });
await addrF.locator('input[name="postalCode"]').waitFor({ state: 'visible', timeout: 30000 });
await page.waitForTimeout(2000);
const dlg = await page.locator('[role=dialog]').first().boundingBox();
await c.shot('billing/2-add-card', { clip: dlg });
await page.setViewportSize({ width: 1440, height: 900 });
await cardF.locator('input[name="number"]').fill(TEST_CARD);
await cardF.locator('input[name="expiry"]').fill('12 / 34');
await cardF.locator('input[name="cvc"]').fill('123');
await page.waitForTimeout(800);
await page.getByTestId('add-card-save').click();
await page.getByTestId('add-card-saved').waitFor({ timeout: 60000 });
await page.getByTestId('add-card-done').click();
await page.waitForTimeout(4000);

console.log('3. Billing on pay as you go: Your account, Payment method, Invoices');
await openBilling();
await page.getByTestId('account-card-payg').waitFor({ timeout: 30000 });
await shot('billing/3-account-payg', { around: [page.getByTestId('account-card-payg')], pad: 16 });
const pmSection = page.getByTestId('payment-method-card');
await pmSection.scrollIntoViewIfNeeded();
await page.getByTestId('payment-method-more').click();
await page.getByTestId('remove-card').waitFor();
await shot('billing/4-payment-methods', { around: [pmSection, page.getByRole('menu')], pad: 12 });
await page.keyboard.press('Escape');
const inv = page.getByTestId('invoices-card');
await inv.scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await shot('billing/5-invoices', { around: [inv], pad: 8 });

console.log('4. Usage → Limits on pay as you go, and Set spend limit');
await c.goto('/usage#limits');
const limits = page.getByTestId('account-limits-card');
await limits.waitFor({ timeout: 30000 });
await page.getByTestId('limits-spend-limit').waitFor();
await page.waitForTimeout(800);
await shot('billing/usage-4-limits-payg', { around: [limits], pad: 8 });
await page.getByTestId('limits-spend-limit').click();
await page.getByTestId('spend-limit-fields').waitFor();
await page.waitForTimeout(600);
await shot('billing/usage-5-spend-limit', { locator: '[role=dialog]' });
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

console.log('5. New organization when the account already has one');
await c.goto('/');
await page.getByTestId('org-switcher').click();
await page.getByText('Create Organization').click();
await page.getByTestId('new-org-payg').waitFor({ timeout: 30000 });
await page.getByTestId('new-org-card').locator('iframe').first().waitFor();
await page.waitForTimeout(5000);
await c.shot('projects/org-6-new-org', { locator: '[role=dialog]' });
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

console.log('6. Put the account back: Remove payment method, clear the billing address');
await openBilling();
await page.getByTestId('payment-method-more').click();
await page.getByTestId('remove-card').click();
await page.waitForTimeout(1200);
await page.getByRole('alertdialog').or(page.getByRole('dialog')).last().getByRole('button', { name: 'Remove payment method' }).last().click();
await page.getByTestId('payment-method-none').waitFor({ timeout: 60000 });
const cleared = await page.request.put(new URL('/api/billing/address', page.url()).href, {
  data: { name: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: '', taxIdValue: '' },
});
if (!cleared.ok()) throw new Error(`clearing the billing address: ${cleared.status()}`);

// Add payment method, Remove payment method and the address are the writes this flow makes;
// opening New organization starts its card setup (a SetupIntent, no charge).
const expected = /^(POST|PUT|DELETE) \/api\/(billing\/(payment-method|address)|workspaces\/with-card\/setup)/;
const other = writes.filter((w) => !expected.test(w));
if (other.length) throw new Error(`the flow sent other writes: ${other.join(', ')}`);
await c.done();
