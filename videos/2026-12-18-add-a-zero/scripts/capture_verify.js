// Real captures of voluntrack.site/verify for the «verify» beat, on a phone-sized viewport (432×768 at 2.5× =
// 1080×1920). The page is scrolled by a few CSS px so "No account needed, and checking is free." sits inside the 9:16
// safe zone; the example ID is typed one character per screenshot, then Check is hovered and pressed (the press is
// captured before the page navigates). At the end it opens the example ID's own page and prints whether the site
// answers "No certificate with this ID": the example must belong to no one.
//
// Usage (from this project's folder; Playwright's Chromium must be installed):
//   node scripts/capture_verify.js remotion/public/capture VT-00047-0019-2612-5C1D8E 80
// Writes v_000.png (page), v_001.png (field focused), v_002…v_026.png (one per typed character), v_hover.png and
// v_press.png. The folder is gitignored: the captures show the live site, so they stay local and are made again here.
const {chromium} = require('playwright');

(async () => {
  const [out, demo, scroll] = process.argv.slice(2);
  if (!out || !demo) throw new Error('usage: node scripts/capture_verify.js <out_dir> <example_id> [scroll_px]');
  const scrollBy = Number(scroll || 80);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 432, height: 768}, deviceScaleFactor: 2.5});
  const page = await ctx.newPage();
  await page.goto('https://voluntrack.site/set-language/en', {waitUntil: 'networkidle'});
  await page.goto('https://voluntrack.site/verify', {waitUntil: 'networkidle'});
  const essential = page.getByText('Essential only'); // the cookie banner: technical cookies only
  if ((await essential.count()) && (await essential.first().isVisible())) await essential.first().click();
  await page.waitForTimeout(900);
  await page.evaluate((y) => window.scrollTo(0, y), scrollBy);
  await page.waitForTimeout(500);
  await page.screenshot({path: `${out}/v_000.png`});
  await page.locator('input[name=code]').click();
  await page.waitForTimeout(300);
  await page.screenshot({path: `${out}/v_001.png`, caret: 'initial'});
  for (let i = 0; i < demo.length; i++) {
    await page.keyboard.type(demo[i]);
    await page.waitForTimeout(60);
    await page.screenshot({path: `${out}/v_${String(i + 2).padStart(3, '0')}.png`, caret: 'initial'});
  }
  const check = page.locator('form[action$="/verify"] button[type=submit]');
  await check.hover();
  await page.waitForTimeout(400);
  await page.screenshot({path: `${out}/v_hover.png`, caret: 'hide'});
  await page.mouse.down();
  await page.waitForTimeout(120);
  await page.screenshot({path: `${out}/v_press.png`, caret: 'hide'});
  await page.mouse.up();

  const probe = await ctx.newPage();
  await probe.goto(`https://voluntrack.site/verify/${demo}`, {waitUntil: 'networkidle'});
  const free = /No certificate with this ID/.test(await probe.evaluate(() => document.body.innerText));
  console.log(`example ID ${demo}: ${free ? 'not found (belongs to no one)' : 'FOUND — pick another example ID'}`);
  await browser.close();
  if (!free) process.exit(1);
})();
