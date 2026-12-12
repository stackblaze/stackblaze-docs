// Static sites: the + Service entry, the card of a running site, its Build
// settings, the Deployment tab with Instant Rollback, and the custom domain
// check. READ-ONLY: it opens menus and tabs of sites that already exist and
// changes nothing (no create, deploy, rollback or save).
//   PROJECT  a project with a static site in Dev (SITE) and in Production (PROD_SITE)
//   SITE has a custom domain and several deploys; shots are cropped so the
//   header, banners and the "by <user>" line of the newest deploy stay out.
import { open } from '../lib.mjs';

const PROJECT = process.env.PROJECT ?? 'github-opts-ae1e';
const SITE = process.env.SITE ?? 'docs';
const PROD_SITE = process.env.PROD_SITE ?? 'mcpsite';
const c = await open();
const { page } = c;
const text = async (l) => (await l.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1500);
// Anything but a GET to the API would mean the flow changed something.
page.on('request', (r) => {
  const u = new URL(r.url());
  if (r.method() !== 'GET' && /\/api\//.test(u.pathname) && !/\/api\/chat\/warmup$/.test(u.pathname)) {
    throw new Error(`static-sites flow is read-only, but sent ${r.method()} ${u.pathname}`);
  }
});
const sheet = page.locator('[data-slot=sheet-content]').last();
const cardOf = (name) => page.getByRole('button', { name: new RegExp(`^Manage ${name}\\b`) }).first();
async function canvas(phase) {
  await c.goto(`/pipeline/${PROJECT}/apps?phase=${phase}`);
  await page.getByTestId('canvas-new-service').waitFor({ timeout: 90000 });
  await page.waitForTimeout(2500);
}
/** A sheet tab: they are plain buttons in the sheet's tab row. */
const tab = (name) => sheet.locator('button').filter({ hasText: new RegExp(`^${name}$`) }).first();

console.log('1. + Service → Static site');
await canvas('dev');
await page.getByTestId('canvas-new-service').click();
const palette = page.locator('[role=dialog]').last();
const row = palette.getByText('Publish a built site from a repo');
await row.waitFor({ timeout: 15000 });
console.log('   ', await text(palette));
await c.shot('static-sites/1-menu', { locator: '[role=dialog]' });
await page.keyboard.press('Escape');
await page.waitForTimeout(800);

console.log('2. The card of a running static site (Production)');
await canvas('production');
const prodCard = cardOf(PROD_SITE);
await prodCard.waitFor({ timeout: 90000 });
const prodBox = page.locator(`[data-testid^="app-card-canvas-group-${PROD_SITE}"]`).first();
console.log('   ', await text(prodBox));
await c.shot('static-sites/2-card', { around: prodBox, pad: 12 });

console.log('3. Settings → Build: the static site fields');
await canvas('dev');
await cardOf(SITE).waitFor({ timeout: 90000 });
await cardOf(SITE).click();
await sheet.getByRole('button', { name: 'Manual Deploy' }).waitFor({ timeout: 30000 });
await tab('Settings').click();
const build = page.locator('[data-settings-section="build"]').first();
await build.waitFor({ timeout: 30000 });
await page.waitForTimeout(1500);
console.log('    sections:', JSON.stringify(await page.locator('[data-settings-section]').evaluateAll((e) => e.map((x) => x.dataset.settingsSection))));
const fields = page.getByTestId('static-site-fields').first();
console.log('   ', await text(fields));
console.log('    output directory:', await page.getByTestId('static-site-publish-dir').inputValue(), '| fallback:', await page.getByTestId('static-site-fallback').inputValue().catch(() => '(off)'));
await fields.scrollIntoViewIfNeeded();
await c.shot('static-sites/3-build-settings', { around: fields, pad: 6 });

console.log('4. Settings → Custom domains → Check');
const domains = page.locator('[data-settings-section="domains"]').first();
await domains.scrollIntoViewIfNeeded();
await page.getByTestId('domain-check').first().click();
await domains.getByText(/Release ·/).waitFor({ timeout: 30000 });
await page.waitForTimeout(800);
console.log('   ', await text(domains));
await domains.scrollIntoViewIfNeeded();
await c.shot('static-sites/4-domain-check', { around: domains, pad: 6 });

console.log('5. Deployment: the menu of an earlier deploy has Instant Rollback');
await tab('Deployment').click();
await sheet.getByRole('button', { name: 'Manual Deploy' }).waitFor({ timeout: 30000 });
await page.waitForTimeout(2500);
console.log('   ', await text(sheet));
// The row menus are the unlabeled buttons after "Turn on auto-deploy" (or
// Manual Deploy); the second one belongs to the newest superseded deploy.
const menus = sheet.locator('button:not([data-testid])').filter({ hasNotText: /\S/ });
console.log('    row menus:', await menus.count());
const newest = menus.nth(0);
await newest.click();
await page.locator('[role=menu]').last().waitFor();
console.log('    newest (being served):', await text(page.locator('[role=menu]').last()));
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
const earlier = menus.nth(1);
await earlier.click();
const menu = page.locator('[role=menu]').last();
await menu.waitFor();
await page.waitForTimeout(500);
const items = await text(menu);
console.log('    earlier:', items);
if (!/Instant Rollback/.test(items)) throw new Error('The earlier deploy has no Instant Rollback');
const sb = await sheet.boundingBox();
const eb = await earlier.boundingBox();
const mb = await menu.boundingBox();
// From the earlier deploy's row down to the end of its menu: the newest
// row above it (with who made it) stays out of the frame.
const top = eb.y - 10;
await c.shot('static-sites/5-instant-rollback', { clip: { x: sb.x + 30, y: top, width: sb.width - 62, height: Math.min(900, mb.y + mb.height + 16) - top } });
await page.keyboard.press('Escape');

await c.done();
console.log('done');
process.exit(0);
