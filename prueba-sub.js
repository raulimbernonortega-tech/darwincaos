const { chromium, webkit, devices } = require('playwright');
(async () => {
  for (const [nombre, eng, dev] of [['Chrome PC', chromium, 'Desktop Chrome'], ['iPhone (Chrome emulando)', chromium, 'iPhone 13']]) {
    const b = await eng.launch(); const c = await b.newContext({ ...devices[dev], locale: 'es-ES' }); const p = await c.newPage();
    const umami = []; p.on('request', r => { if (/umami|api\/send/.test(r.url()) && r.method() === 'POST') umami.push((r.postData() || '').slice(0, 300)); });
    for (const u of ['https://planetarium.darwincaos.com/v/gaia', 'https://planetarium.darwincaos.com/v/gaia?c', 'https://darwincaos.com/v/gaia']) {
      const nav = []; p.on('framenavigated', f => f === p.mainFrame() && nav.push(f.url()));
      await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => nav.push('ERR ' + e.message.slice(0, 80)));
      await p.waitForTimeout(4000);
      console.log(`${nombre} | ${u}\n   → pasos: ${nav.join('  ⇒  ')}\n   → final: ${p.url()}`);
      p.removeAllListeners('framenavigated');
    }
    await p.waitForTimeout(6000);
    console.log('   Umami recibió:', umami.filter(x => /llegada|utm/.test(x)).slice(0, 3));
    // buscador en WebKit (Safari)
    if (await p.isVisible('#splashStart').catch(() => false)) await p.click('#splashStart').catch(() => {});
    await p.waitForTimeout(3000);
    for (const q of ['55 Cancri', 'Úpsilon Andrómeda', 'PDS 70']) {
      await p.fill('#search', '').catch(() => {}); await p.focus('#search').catch(() => {}); await p.keyboard.type(q); await p.waitForTimeout(900);
      console.log('   busca', q, '→', (await p.$$eval('#skyList button', l => l.slice(0, 1).map(x => x.textContent.trim().replace(/\s+/g, ' ').slice(0, 40))).catch(() => [])).join() || '(nada)');
    }
    await b.close();
  }
})();
