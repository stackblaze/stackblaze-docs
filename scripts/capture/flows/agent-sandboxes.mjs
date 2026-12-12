// + Service → Agent sandboxes: the sheet, a new sandbox (staged, then
// Apply changes), a command, the Quick start, the warm pool through Apply
// changes, the card, delete (staged, then Apply changes).
// Everything it creates is deleted at the end and the warm pool turned off.
import { open } from '../lib.mjs';
const PROJECT = process.env.PROJECT ?? 'github-demo-cw8z';
const PHASE = process.env.PHASE ?? 'dev';
// POOL=0 leaves the warm pool steps out (an organization on Free cannot set
// one); their screenshots then stay as they were.
const POOL = process.env.POOL !== '0';
const c = await open();
const { page } = c;
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').slice(0, 2500);
const sheet = page.getByTestId('agent-sandboxes-sheet');
const tab = (name) => sheet.getByRole('tab', { name });
// After an apply the sheet is closed: open it again from the card (the
// canvas may still be settling, so wait for the card first).
const openFromCard = async () => {
  const cardTitle = page.getByText('Agent sandboxes', { exact: true }).first();
  await cardTitle.waitFor({ state: 'visible', timeout: 90000 });
  await cardTitle.click();
};

await c.goto(`/pipeline/${PROJECT}/apps?phase=${PHASE}`);
await page.waitForTimeout(2000);

console.log('1. + Service → Agent sandboxes');
await page.getByTestId('canvas-new-service').click();
await page.waitForTimeout(800);
await c.shot('agent-sandboxes/1-menu', { locator: '[role=dialog]' });
await page.getByText('Short-lived VMs your code creates through the API').click();
await sheet.waitFor({ state: 'visible', timeout: 15000 });
await page.getByTestId('agent-sandboxes-empty').or(page.getByTestId('agent-sandboxes-table')).first().waitFor({ timeout: 30000 });
console.log('   ', await text(sheet));
await c.shot('agent-sandboxes/2-sheet');

console.log('2. New sandbox: Size and Timeout');
await page.getByTestId('agent-sandboxes-new').click();
const dialog = page.getByTestId('agent-sandbox-new-dialog');
await dialog.waitFor({ state: 'visible' });
console.log('   ', await text(dialog));
await page.getByTestId('agent-sandbox-new-size').click();
await page.waitForTimeout(500);
console.log('    sizes:', await text(page.locator('[role=listbox]').last()));
await page.keyboard.press('Escape');
await page.getByTestId('agent-sandbox-new-timeout').click();
await page.waitForTimeout(500);
console.log('    timeouts:', await text(page.locator('[role=listbox]').last()));
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
await c.shot('agent-sandboxes/3-new', { around: dialog, pad: 24 });

console.log('3. Add sandbox: staged, then Apply changes');
await page.getByTestId('agent-sandbox-new-confirm').click();
await page.getByTestId('agent-sandbox-row-staged-create').waitFor({ state: 'visible', timeout: 15000 });
console.log('   ', await text(sheet));
await c.shot('agent-sandboxes/3b-staged');
await page.getByTestId('canvas-commit-btn').click();
await page.waitForTimeout(1200);
const createCommit = page.locator('[role=dialog]').last();
console.log('   ', await text(createCommit));
await c.shot('agent-sandboxes/3c-apply', { around: createCommit, pad: 24 });
await createCommit.getByRole('button', { name: /^Apply 1 change/ }).click();
await page.waitForTimeout(8000);
// Applying closes the sheet: open it again from the card.
if (!(await sheet.isVisible())) {
  await openFromCard();
  await sheet.waitFor({ state: 'visible', timeout: 15000 });
}
const runButton = page.locator('[data-testid^="agent-sandbox-run-sbx"]').first();
await runButton.waitFor({ state: 'visible', timeout: 120000 });
await page.waitForTimeout(6000); // the "applied" toast leaves
console.log('   ', await text(sheet));
await c.shot('agent-sandboxes/4-list');
c.checkpoint();

console.log('4. Run a command');
await runButton.click();
await page.getByTestId('agent-sandbox-run-command').fill('python3 -c "print(6*7)"');
await page.getByTestId('agent-sandbox-run-submit').click();
await page.getByTestId('agent-sandbox-run-output').getByText(/exit 0/).waitFor({ timeout: 60000 });
await page.getByTestId('agent-sandbox-run-command').fill('ls /missing');
await page.getByTestId('agent-sandbox-run-submit').click();
await page.getByTestId('agent-sandbox-run-output').getByText(/exit 2/).waitFor({ timeout: 60000 });
console.log('   ', await text(page.getByTestId('agent-sandbox-run-output')));
await c.shot('agent-sandboxes/5-run');
await page.keyboard.press('Escape');
await page.waitForTimeout(800);

console.log('5. Quick start');
await tab('Quick start').click();
await page.waitForTimeout(1500);
console.log('   ', await text(sheet));
await c.shot('agent-sandboxes/6-quick-start');

let commit;
let card;
if (POOL) {
  console.log('6. Settings → Warm pool: 2 ready sandboxes (staged)');
  await tab('Settings').click();
  await page.waitForTimeout(800);
  console.log('   ', await text(sheet));
  await page.getByTestId('agent-sandbox-pool-replicas').click();
  await page.waitForTimeout(400);
  console.log('    ready sandboxes options:', await text(page.locator('[role=listbox]').last()));
  await page.getByRole('option', { name: '2', exact: true }).click();
  await page.getByTestId('agent-sandbox-pool-staged').waitFor({ state: 'visible' });
  console.log('   ', await text(page.getByTestId('agent-sandbox-pool-staged')));
  await c.shot('agent-sandboxes/7-warm-pool');

  console.log('7. Apply changes');
  await page.getByTestId('canvas-commit-btn').click();
  await page.waitForTimeout(1200);
  commit = page.locator('[role=dialog]').last();
  console.log('   ', await text(commit));
  await c.shot('agent-sandboxes/8-apply', { around: commit, pad: 24 });
  await commit.getByRole('button', { name: /^Apply 1 change/ }).click();
  await page.waitForTimeout(8000);
  // Applying closes the sheet: open it again from the card, on Settings.
  if (!(await sheet.isVisible())) {
    await openFromCard();
    await sheet.waitFor({ state: 'visible', timeout: 15000 });
  }
  await tab('Settings').click();
  await page.getByTestId('agent-sandbox-pool-ready').waitFor({ state: 'visible', timeout: 180000 });
  for (let i = 0; i < 30 && !/2 of 2 ready/.test(await text(page.getByTestId('agent-sandbox-pool-ready'))); i++) await page.waitForTimeout(3000);
  console.log('   ', await text(page.getByTestId('agent-sandbox-pool-ready')));
  await c.shot('agent-sandboxes/9-pool-ready');
  c.checkpoint();

  console.log('8. The card on the canvas');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(4000);
  card = page.getByRole('button', { name: /Agent sandboxes/ }).first();
  await card.waitFor({ state: 'visible', timeout: 90000 });
  console.log('   ', await text(card));
  await c.shot('agent-sandboxes/10-card');
}

console.log('9. Delete the sandbox');
if (!(await sheet.isVisible())) {
  await openFromCard();
  await sheet.waitFor({ state: 'visible', timeout: 15000 });
}
await tab('Sandboxes').click();
await page.waitForTimeout(800);
await page.locator('[data-testid^="agent-sandbox-delete-sbx"]').first().click();
await page.getByTestId('agent-sandboxes-staged').waitFor({ state: 'visible', timeout: 10000 });
console.log('   ', await text(sheet));
await c.shot('agent-sandboxes/11-delete');
await page.getByTestId('canvas-commit-btn').click();
await page.waitForTimeout(1200);
const del = page.locator('[role=dialog]').last();
console.log('   ', await text(del));
await c.shot('agent-sandboxes/12-apply-delete', { around: del, pad: 24 });
await del.getByPlaceholder('DELETE 1').fill('DELETE 1');
await del.getByRole('button', { name: /^Delete 1 resource/ }).click();
await page.waitForTimeout(8000);

if (POOL) {
  // The pool keeps the card on the canvas: open the sheet again from it.
  if (!(await sheet.isVisible())) {
    await openFromCard();
    await sheet.waitFor({ state: 'visible', timeout: 15000 });
  }
  console.log('10. Clean up: warm pool back to None');
  await tab('Settings').click();
  await page.getByTestId('agent-sandbox-pool-replicas').click();
  await page.getByRole('option', { name: 'None', exact: true }).click();
  await page.getByTestId('canvas-commit-btn').click();
  await page.waitForTimeout(1000);
  await page.locator('[role=dialog]').last().getByRole('button', { name: /^Apply 1 change/ }).click();
  await page.waitForTimeout(6000);
}
await c.done();
