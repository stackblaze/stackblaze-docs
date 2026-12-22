// Designer groups (kubero-server #3229): the group menu, its Services
// submenu, and a folded group whose card shows the group's health.
// Needs a project whose PHASE has a group with a service, add-ons and an AI
// model, and a lone service beside it (on dashboard-dev; pass PROJECT).
import { open } from '../lib.mjs';
const PROJECT = process.env.PROJECT ?? 'cg-e2e-3229';
const PHASE = process.env.PHASE ?? 'production';
const GROUP = new RegExp(process.env.GROUP ?? 'memos', 'i');
const c = await open();
const { page } = c;
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').slice(0, 600);

await c.goto(`/pipeline/${PROJECT}/apps?phase=${PHASE}`); await page.waitForTimeout(3000);
await page.getByRole('button', { name: 'Architecture' }).first().click({ timeout: 90000 }); await page.waitForTimeout(8000);
// Toasts from other projects of the account would cover the canvas.
for (const x of await page.locator('[data-sonner-toast] button[aria-label="Close toast"]').all()) await x.click().catch(() => {});
await page.waitForTimeout(800);

const band = page.locator('.phase-flow-group-node', { hasText: GROUP }).first();
console.log('  band:', await text(band));
await band.locator('button[aria-label="Group actions"]').click({ force: true }); await page.waitForTimeout(1000);
const menu = page.locator('[role=menu]').last();
console.log('  group menu:', await text(menu));
await c.shot('canvas/3-group-menu');

await page.getByRole('menuitem', { name: 'Services' }).hover(); await page.waitForTimeout(900);
const services = page.locator('[role=menu]').last();
console.log('  services:', await text(services));
await c.shot('canvas/d-5-group-services', { around: [band, menu, services], pad: 24 });
await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(800);

await band.locator('button[aria-label="Group actions"]').click({ force: true }); await page.waitForTimeout(800);
await page.getByRole('menuitem', { name: 'Hide contents' }).click(); await page.waitForTimeout(3500);
const card = page.locator('.vue-flow__node', { hasText: /\d+ services?/ }).first();
const lone = page.locator('.vue-flow__node', { hasText: new RegExp(process.env.LONE ?? 'whoami', 'i') }).first();
console.log('  folded card:', await text(card));
await c.shot('canvas/d-3-collapsed', { around: [card, lone], pad: 48 });
await card.dblclick(); await page.waitForTimeout(3000);
console.log('  open again:', await page.locator('[data-testid="group-health"]').allInnerTexts());
await c.done();
