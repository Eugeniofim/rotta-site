const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + __dirname + '/manual.html', {waitUntil:'networkidle'}); await p.waitForTimeout(800);
  await p.pdf({path:__dirname + '/manual-anirvana.pdf', format:'A4', printBackground:true, preferCSSPageSize:true});
  await b.close(); })();
