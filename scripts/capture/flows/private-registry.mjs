// Settings → Private registry and Choose a Docker image → Private registry,
// performed on dev with the QA fixture (CAPTURE_FIXTURE):
//   STEP=settings  Remove any earlier credentials; the empty page, Add
//                  credential (its checks), a GitHub Container Registry
//                  credential and a Custom registry one (mcr.microsoft.com).
//   STEP=create    + Service → Docker image → Private registry: the image box,
//                  the credentials for its registry, Verify and continue with
//                  a refused credential (ghcr.io, a made-up token), a missing
//                  tag and a readable image (mcr.microsoft.com), then
//                  Configure. Nothing is deployed.
//   STEP=delete    Delete both credentials (confirm dialog).
// The made-up token is typed into the password box only.
import { open } from '../lib.mjs';

const STEP = process.env.STEP ?? 'settings';
const PROJECT = process.env.PROJECT ?? 'sturdy-canyon-g5sq';
const PHASE = 'dev';

const c = await open();
const { page } = c;
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').slice(0, 1200);
const card = () => page.getByTestId('registry-credentials-card');
const header = () => page.getByRole('heading', { name: 'Private registry' }).first();

async function openSettings() {
  await c.goto('/settings/registry');
  await card().waitFor();
  await page.getByText('Loading…').waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
}


if (STEP === 'settings') {
  await openSettings();
  // Earlier runs' credentials go first, through the page itself.
  for (;;) {
    const del = page.locator('[data-testid^="registry-credential-delete-"]').first();
    if (!(await del.count())) break;
    await del.click();
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
    await page.waitForTimeout(2000);
  }
  console.log('1. empty:', await text(card()));
  await c.shot('registry-creds/1-empty', { around: [header(), card()], pad: 24 });

  console.log('2. Add credential → the form, Save with nothing filled in');
  await page.getByTestId('registry-credential-add').click();
  await page.getByTestId('registry-credential-form').waitFor();
  await page.getByTestId('rc-save').click();
  await page.waitForTimeout(600);
  console.log('   ', await text(card()));
  await c.shot('registry-creds/2-form-errors', { around: [header(), card()], pad: 24 });

  console.log('3. GitHub Container Registry');
  await page.getByTestId('rc-name').fill('GitHub packages');
  await page.getByTestId('rc-username').fill('octo-bot');
  await page.getByTestId('rc-password').fill('made-up-token-for-the-docs');
  await c.shot('registry-creds/3-form-ghcr', { around: [header(), card()], pad: 24 });
  await page.getByTestId('rc-save').click();
  await page.getByTestId('registry-credentials-list').waitFor({ timeout: 20000 });
  console.log('    toast:', await page.locator('[data-sonner-toast]').first().innerText().catch(() => '(none)'));

  console.log('4. Custom registry: the Registry menu, then mcr.microsoft.com');
  await page.getByTestId('registry-credential-add').click();
  await page.getByTestId('rc-name').fill('Microsoft images');
  await page.getByTestId('rc-provider').click();
  await page.waitForTimeout(500);
  await c.shot('registry-creds/4-registry-menu', { around: [page.getByTestId('rc-provider'), page.locator('[role=listbox]').last()], pad: 16 });
  await page.getByTestId('rc-provider-custom').click();
  await page.getByTestId('rc-host').fill('mcr.microsoft.com');
  await page.getByTestId('rc-username').fill('octo-bot');
  await page.getByTestId('rc-password').fill('made-up-token-for-the-docs');
  await page.getByTestId('rc-save').click();
  await page.waitForTimeout(2500);
  console.log('5. list:', await text(card()));
  await c.shot('registry-creds/5-list', { around: [header(), card()], pad: 24 });
}

if (STEP === 'create') {
  await c.goto(`/pipeline/${PROJECT}/apps?phase=${PHASE}`);
  const close = page.getByRole('button', { name: 'Close assistant panel' });
  if (await close.isVisible().catch(() => false)) await close.click();
  await page.getByText('Docker image', { exact: true }).first().click();
  await page.getByTestId('docker-source-page').waitFor();
  await page.getByRole('tab', { name: 'Private registry' }).click();
  const tab = page.getByTestId('private-registry-source');
  await tab.waitFor();
  const dlg = page.locator('[role=dialog]').last();
  console.log('6. tab:', await text(tab));
  const img = page.getByTestId('private-registry-image');
  await img.fill('ghcr.io/nginxinc/nginx-unprivileged:stable-alpine');
  await page.waitForTimeout(800);
  console.log('    help:', await page.getByTestId('private-registry-help').innerText());
  await c.shot('registry-creds/6-private-tab', { locator: '[role=dialog]' });

  console.log('7. Verify and continue with the made-up token');
  await page.getByTestId('private-registry-verify').click();
  await page.getByTestId('private-registry-error').waitFor({ timeout: 30000 });
  console.log('   ', await page.getByTestId('private-registry-error').innerText());
  await c.shot('registry-creds/7-refused', { locator: '[role=dialog]' });

  console.log('8. A tag that does not exist');
  await img.fill('mcr.microsoft.com/dotnet/runtime:no-such-tag');
  await page.waitForTimeout(800);
  await page.getByTestId('private-registry-verify').click();
  await page.getByTestId('private-registry-error').waitFor({ timeout: 30000 });
  console.log('   ', await page.getByTestId('private-registry-error').innerText());
  await c.shot('registry-creds/8-not-found', { locator: '[role=dialog]' });

  console.log('9. + Add credentials opens the form in place');
  await page.getByTestId('private-registry-add').click();
  await page.getByTestId('registry-credential-form').waitFor();
  console.log('   ', (await text(tab)).slice(0, 300));
  await c.shot('registry-creds/9-add-in-place', { locator: '[role=dialog]' });
  await page.getByTestId('private-registry-add-back').click();

  console.log('10. A readable image → Configure');
  await img.fill('mcr.microsoft.com/dotnet/runtime:8.0');
  await page.waitForTimeout(800);
  await page.getByTestId('private-registry-verify').click();
  await page.getByText('Configure deployment').first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(2500);
  console.log('   ', (await text(dlg)).slice(0, 300));
  await c.shot('registry-creds/10-configure', { locator: '[role=dialog]' });
  // Nothing is added: the dialog closes without Add to canvas.
  await page.keyboard.press('Escape');
}

if (STEP === 'delete') {
  await openSettings();
  const del = page.locator('[data-testid^="registry-credential-delete-"]').first();
  await del.click();
  const confirm = page.locator('[role=alertdialog], [data-slot=alert-dialog-content], [data-slot=dialog-content]').last();
  await confirm.waitFor();
  console.log('11. confirm:', await text(confirm));
  await c.shot('registry-creds/11-delete-confirm', { locator: '[role=alertdialog], [data-slot=alert-dialog-content], [data-slot=dialog-content]' });
  await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.waitForTimeout(2500);
  console.log('    toast:', await page.locator('[data-sonner-toast]').first().innerText().catch(() => '(none)'));
  for (;;) {
    const more = page.locator('[data-testid^="registry-credential-delete-"]').first();
    if (!(await more.count())) break;
    await more.click();
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
    await page.waitForTimeout(2000);
  }
  console.log('    after:', await text(card()));
}

await c.done();
