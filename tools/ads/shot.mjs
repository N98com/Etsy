// node shot.mjs <workdir>: screenshots every html/<name>.html in list.json to out/<name>.png
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const wd = process.argv[2];
const list = JSON.parse(fs.readFileSync(wd + '/list.json'));
const b = await chromium.launch();
for (const [n, H] of list) {
  const p = await b.newPage({ viewport: { width: 1080, height: H } });
  await p.goto('file://' + wd + '/html/' + n + '.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: wd + '/out/' + n + '.png' }); await p.close();
}
await b.close();
