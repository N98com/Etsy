import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const list = JSON.parse(fs.readFileSync('/home/claude/ads/list.json'));
const b = await chromium.launch();
for (const [n,H] of list) {
  const p = await b.newPage({ viewport: { width: 1080, height: H } });
  await p.goto('file:///home/claude/ads/html/'+n+'.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: '/home/claude/ads/out/'+n+'.png' }); await p.close();
}
await b.close();
