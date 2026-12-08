const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const dev of ['Desktop Chrome', 'iPhone 13']) {
    const c = await b.newContext({ ...devices[dev], locale: 'es-ES' });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text().slice(0, 150)));
    await p.goto('https://darwincaos.com/', { waitUntil: 'networkidle', timeout: 60000 });
    console.log(`\n== ${dev} == versión:`, await p.evaluate(() => document.getElementById('appVersion')?.textContent));
    await p.waitForSelector('#splash.ready', { timeout: 60000 }).catch(() => console.log('splash no listo'));
    if (await p.isVisible('#splashStart')) await p.click('#splashStart');
    await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 30000 }).catch(() => console.log('splash no se quita'));
    await p.waitForTimeout(3000);
    for (const sel of ['#tourSkip', '#tourClose', '#nvClose']) if (await p.isVisible(sel).catch(() => false)) await p.click(sel).catch(() => {});
    for (const q of ['Saturno', '55 Cancri', 'Copérnico', 'Úpsilon Andrómeda', 'Titawin', 'HR 8799', 'PDS 70', 'Próxima']) {
      await p.fill('#search', ''); await p.focus('#search'); await p.keyboard.type(q); await p.waitForTimeout(900);
      const r = await p.$$eval('#skyList button', l => l.slice(0, 2).map(x => x.textContent.trim().replace(/\s+/g, ' ').slice(0, 45)));
      console.log(q.padEnd(18), '→', r.join(' | ') || '(nada)', '| lista abierta:', await p.$eval('#modalSky', e => e.classList.contains('open')));
    }
    await p.screenshot({ path: `busca-${dev.replace(/\W/g, '')}.png` });
    console.log('errores:', errs.slice(0, 8));
    await c.close();
  }
  await b.close();
})();
