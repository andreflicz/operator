// Round 90 — the shoot log (phone + Mac) and iPhone alarms set up from the phone. The phone page talks to the real
// app page here (its /api/call is forwarded into r72PhoneCall).
// Run: node scripts/e2e/r90-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r90.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 5);
  const app = await newPage(b, FILE, seed);
  await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(2000);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // ---- the phone, wired to the app ----
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2});
  const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => {
    const req = r.request(), url = req.url(), body = JSON.parse(req.postData() || '{}');
    let out = {out:{}};
    if(/\/api\/call/.test(url)){
      const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body);
      out = {ok:o != null, out:o};
    } else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:''}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)});
  });
  await p.addInitScript(() => { try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.addInitScript(() => { window.__noStart = true; }); // (R96: the phone opens on Start tiles; these tests start on Now)
  await p.goto('http://op.local/'); await p.waitForTimeout(1200);

  await p.evaluate((x) => window.__go(x), 'Shoot'); await p.waitForTimeout(500);
  check('phone: a Shoot tab asks who you’re shooting with', await p.isVisible('#shBody [data-shc]'));
  await p.click('#shBody [data-shc]'); await p.waitForTimeout(500);
  check('…tap a client: today’s shoot opens with “+ Just recorded”', await p.isVisible('#shPlus'));
  // plan one, then tick it
  await p.click('#shPlan'); await p.waitForTimeout(200); await p.click('#shK [data-shk="testi"]'); await p.fill('#shTitle', 'Owner testimonial'); await p.click('#shGo'); await p.waitForTimeout(500);
  const planned = await p.textContent('#shBody');
  await p.click('#shBody .shv'); await p.waitForTimeout(500);
  const ticked = await p.isVisible('#shBody .shv.rec');
  check('…plan a video and tick it off when you get it', /Planned/.test(planned) && /Owner testimonial/.test(planned) && ticked, {planned:planned.slice(0, 120), ticked});
  // + just recorded
  await p.click('#shPlus'); await p.waitForTimeout(200); await p.click('#shK [data-shk="qa"]'); await p.fill('#shTitle', 'Asked him about pricing'); await p.fill('#shNote', 'Cut the first 10s'); await p.click('#shRv'); await p.click('#shGo'); await p.waitForTimeout(500);
  const extra = await p.textContent('#shBody');
  check('…+ Just recorded logs it with a note and “needs a look”', /Also recorded/.test(extra) && /Asked him about pricing/.test(extra) && /Needs a look/.test(extra), extra.slice(0, 200));
  await p.fill('#shNotes', 'Story: before/after of the kitchen.'); await p.click('#shNotesGo'); await p.waitForTimeout(400);
  await p.screenshot({path:path.join(OUT, 'phone-r90-shoot.png')});
  await p.click('#shPlus'); await p.waitForTimeout(250); await p.screenshot({path:path.join(OUT, 'phone-r90-plus.png')}); await p.click('#shSheet', {position:{x:20, y:20}}); await p.waitForTimeout(200);

  // ---- the Mac side ----
  const mac = await ev(`const s = r90Shoots()[0]; ui.view='business'; ui.businessTab='shoots'; renderView();
    const root = document.getElementById('viewRoot'), tab = root.querySelector('.biz-tabs [data-tab="shoots"]') || (ui.view==='content' && root.querySelector('.tabs [data-tab="shoot"]')) /* R95.1: Shoots moved to Content → Shoot */;
    return {n:s.videos.length, rec:s.videos.filter(v => v.rec).length, notes:s.notes, tab:!!tab && tab.classList.contains('active'), queue:root.querySelectorAll('.r90-qg .r90-v').length, card:!!root.querySelector('.r90-s'), over:!!root.querySelector('.biz-tabs [data-tab="overview"].active')};`);
  check('Mac: Business → Shoots shows the edit queue and the shoot (with its notes)', mac.n===2 && mac.rec===2 && /kitchen/.test(mac.notes) && mac.tab && !mac.over && mac.queue===2 && mac.card, mac);
  await ev(`document.querySelectorAll('.modal-overlay, .as-ov, .overlay, [class*="recap"]').forEach(o => { if(getComputedStyle(o).position==='fixed') o.style.display='none'; }); document.body.classList.remove('r84-typing'); return 1`); await app.waitForTimeout(300); await app.screenshot({path:path.join(OUT, 'r90-mac.png')});
  const tk = await ev(`const s = r90Shoots()[0]; ACTIONS.r90Tasks(null, null, s.id); const t = state.tasks.items.filter(x => /^Edit: /.test(x.title));
    const v = s.videos[0]; ACTIONS.r90Edited(null, null, s.id+':'+v.id); return {tasks:t.length, client:t[0] && t[0].client===s.clientId, left:r90Queue().length, note:/Cut the first/.test(t.map(x => x.notes).join(' '))};`);
  check('…“+ Tasks for all” makes edit tasks (with the notes); “Edited” takes it off the list', tk.tasks===2 && tk.client && tk.left===1 && tk.note, tk);
  const pl = await ev(`const s = r90Shoots()[0]; renderView(); document.getElementById('r90T_'+s.id).value = 'Drone shot'; ACTIONS.r90Plan(null, null, s.id); return s.videos.some(v => v.title==='Drone shot' && v.planned && !v.rec);`);
  check('…plan videos for a shoot on the Mac too', pl, pl);
  const op = await ev(`const s = r90Shoots()[0]; const r = opRunTool('shoot_video', {title:'Edit of the day', kind:'eod'}); return {r:r, ok:s.videos.some(v => v.title==='Edit of the day' && v.rec)};`);
  check('Op: “we just got the edit of the day” goes in today’s shoot', op.ok, op);

  // ---- iPhone alarms ----
  const sent = [];
  await app.route('https://ntfy.sh/**', (r) => { sent.push({url:r.request().url(), headers:r.request().headers()}); r.fulfill({status:200, contentType:'application/json', headers:{'Access-Control-Allow-Origin':'*'}, body:'{}'}); });
  await p.evaluate((x) => window.__go(x), 'More'); await p.waitForTimeout(200); await p.click('#moreSeg [data-more="alarms"]'); await p.waitForTimeout(600);
  check('phone: More → Alarms has the 3 steps for iPhone alarms', (await p.$$('#ntSteps .step')).length===3);
  await p.click('#ntCopy'); await p.waitForTimeout(400);
  const on = await ev(`return r83Ntfy();`);
  await p.click('#ntTest'); await p.waitForTimeout(1200);
  const asked = await p.isVisible('#ntYes');
  await p.click('#ntYes'); await p.waitForTimeout(400);
  const ok = await p.textContent('#ntSteps');
  await p.screenshot({path:path.join(OUT, 'phone-r90-alarms.png')});
  check('…Copy turns it on, Test sends (title in the address, no custom headers), “It buzzed” marks it done', on.on && /^operator-/.test(on.topic) && sent.length >= 1 && /title=Operator/.test(sent[0].url) && !sent[0].headers.title && asked && /Alarms reach this iPhone/.test(ok), {on, sent:sent.map(s => s.url), asked});

  check('no page errors', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 90');
})();
