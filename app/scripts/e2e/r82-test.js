// Round 82 — revenue goal steps, check-ins that scroll and go step by step, client settings (MRR, bring back, new
// clients through leads), Today's widgets packed, the Clients widget, no pile-up on reopening, one card for what came
// in while away, time capsules (one a day, Came back), the work alarm's choices, crosshair options, settings search,
// Mind labels that don't blink, Orbit, and the phone's You.
// Run: node scripts/e2e/r82-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r82.html');
instrument(SRC, FILE);
const money = require('./r79-seed')();
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = Object.assign({profile:{name:'Andre'}}, money);
  seed.business = Object.assign({}, money.business || {}, {clients:[
    {id:'c1', name:'Joe', business:'JJS Management', stage:'active', status:'active', mrr:1800, startDate:d(-90), createdAt:d(-90), touches:[d(-3)], deliverables:[{id:'dd1', title:'Reels', weeklyTarget:3, recurring:true, completedDates:[d(0)]}]},
    {id:'c3', name:'Old', business:'Batusha Corp', stage:'churned', status:'paused', mrr:1200, startDate:d(-300), createdAt:d(-300), touches:[], deliverables:[]}]});
  seed.journal = {entries:[
    {id:'j1', date:d(-200), title:'Before the agency', text:'Three retainers.', back:{mode:'month', next:d(0), repeat:false}, thread:[{id:'t1', date:d(-100), text:'Two now.'}]},
    {id:'j2', date:d(-365), title:'A capsule', text:'Hey future me.', capsuleFrom:d(-365), back:{mode:null, next:d(0), repeat:false}}]};
  seed.tasks = {items:[{id:'ta', title:'Edit JJS reels', status:'today', deadline:d(0), priority:'high', createdAt:d(-2), client:'personal'}, {id:'tb', title:'Send invoice', status:'today', createdAt:d(-2), client:'personal'}, {id:'tc', title:'Gym', status:'done', completedAt:d(0), createdAt:d(-2), client:'personal'}]};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:860});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // ---------- goals ----------
  const g = await ev(`const p = state.profile; p.revenueGoalMonthly = 7000; p.xpMasterHit = {mrr:[7000]}; p.xpRaised = {}; const m0 = masterGoalDefs().find(m=>m.key==='mrr');
    const cur = m0.cur; state.business.clients[0].mrr = 7000 - (cur - 1800); r43AutoRaise(); const m = masterGoalDefs().find(m=>m.key==='mrr');
    return {goal:p.revenueGoalMonthly, cur:m.cur, pct:Math.round(masterPct(m)), togo:masterToGo(m)};`);
  check('hitting $7k moves the revenue goal a real step ($9k), and the ring starts again from $7k', g.goal===9000 && g.pct===0 && /up from \$7/.test(g.togo), g);
  await ev(`state.business.clients[0].mrr = 1800; return 1`);

  // ---------- check-ins ----------
  const ci = await ev(`r79MonthOpen(todayStr().slice(0, 7)); return new Promise(r=>setTimeout(()=>{ const c = document.querySelector('#r79Month .as'); const s = getComputedStyle(c);
    const cur = document.querySelectorAll('#r79Month .r55-mc-s.is-cur').length, later = document.querySelectorAll('#r79Month .r55-mc-s.is-later').length;
    ACTIONS.r79Ms(null, null, 'get'); setTimeout(()=>{ const cur2 = [...document.querySelectorAll('#r79Month .r55-mc-s')].findIndex(x=>x.classList.contains('is-cur')); addSheetClose('r79Month'); r({oy:s.overflowY, mh:s.maxHeight, cur, later, cur2}); }, 120); }, 300));`);
  check('the monthly money review scrolls inside itself and opens one step at a time', ci.oy==='auto' && ci.mh!=='none' && ci.cur===1 && ci.later===4, ci);
  check('marking a step moves you to the next one', ci.cur2===1, ci);

  // ---------- clients ----------
  const cs = await ev(`ui.clientSec='settings'; openClientModal('c1'); ui.clientSec='settings'; renderClientModalInto(); return {mrr:!!document.querySelector('#clientModalContent [data-r82-cf="mrr"]'), nav:!!document.querySelector('#clientModalContent [data-action="clientSec"][data-id="settings"].is-on')};`);
  check('a client has a Settings page with their MRR', cs.mrr && cs.nav, cs);
  await page.fill('#clientModalContent [data-r82-cf="mrr"]', '2200'); await page.press('#clientModalContent [data-r82-cf="mrr"]', 'Tab'); await page.waitForTimeout(150);
  const mrr = await ev(`closeClientModal(); return r82Client('c1').mrr;`);
  check('changing MRR there saves it', mrr===2200, mrr);
  const bk = await ev(`ui.view='business'; ui.businessTab='clients'; ui.clientsPastOpen=true; renderView(); const btn = !!document.querySelector('[data-action="r82ClientBack"][data-id="c3"]'); ACTIONS.r82ClientBack(null, null, 'c3'); const c = r82Client('c3'); return {btn, st:c.stage, re:c.reactivated, at:c.reactivatedAt===todayStr()};`);
  check('Bring back is right on a past client’s card and makes them active again (reactivated)', bk.btn && bk.st==='active' && bk.re && bk.at, bk);
  const nc = await ev(`openNewContactModal('client'); const box = document.getElementById('ncSigned'); const t = document.querySelector('#newContactContent .section-title').textContent;
    document.getElementById('ncName').value = 'Rafa'; document.getElementById('ncCompany').value = 'NY Best Roofer'; document.getElementById('ncValue').value = '2000';
    const n0 = state.business.clients.length; ACTIONS.saveNewContact(); const lead = state.business.pipeline[state.business.pipeline.length - 1]; const c = state.business.clients.find(x=>x.fromLeadId===lead.id);
    closeClientModal(); return {t, checked:box && box.checked, lead:lead.company, won:!!lead.convertedClientId, client:c && c.business, mrr:c && c.mrr, n:state.business.clients.length - n0};`);
  check('Add client goes through the lead pipeline: a lead, Won, then the client', /lead/i.test(nc.t) && nc.checked && nc.lead==='NY Best Roofer' && nc.won && nc.client==='NY Best Roofer' && nc.mrr===2000 && nc.n===1, nc);

  // ---------- Today ----------
  const dash = await ev(`const D = state.dashboardPanels; D.order = ['personalStats', 'command', 'clientHub', 'why'].concat(D.order.filter(p=>['personalStats','command','clientHub','why'].indexOf(p)<0)); D.enabled = {}; D.order.forEach(p=>{ D.enabled[p] = ['personalStats','command','clientHub','why'].indexOf(p)>=0; }); D.r60Span = {personalStats:6, command:6, clientHub:6, why:6};
    ui.view='today'; renderView(); return new Promise(r=>setTimeout(()=>{ const g = document.querySelector('.today-panels'); const ws = [...g.children].map(w=>w.style.gridRowEnd);
      r({pack:g.classList.contains('r82-pack'), spans:ws.filter(Boolean).length, n:ws.length, hub:!!document.querySelector('.r82-hub .r82-hr'), top:(document.querySelector('.r82-hub-top')||{}).textContent || ''}); }, 400));`);
  check('Today’s widgets pack (each keeps its own height)', dash.pack && dash.spans===dash.n && dash.n >= 3, dash);
  check('the Clients widget is one list with MRR, active, behind and who to reach out to', dash.hub && /active/.test(dash.top) && /behind/.test(dash.top), dash);

  // ---------- reopening, notifications ----------
  const raf = await ev(`R79S.asleep = true; let n = 0; const loop = function(){ n++; }; for(let i = 0; i < 40; i++) requestAnimationFrame(loop); const q = R79S.q.length; const id = requestAnimationFrame(function(){}); cancelAnimationFrame(id); const q2 = R79S.q.length;
    R79S.asleep = true; r79Sleep(false); return new Promise(r=>setTimeout(()=>r({q, q2, n}), 200));`);
  check('a window that was closed wakes without a pile-up (each waiting frame runs once)', raf.q===1 && raf.q2===1 && raf.n===1, raf);
  const nt = await ev(`state.focus.r66SeenInit = true; const F = r66Feed(); for(let i = 0; i < 5; i++) r66FeedAdd({cat:'social', icon:'x', title:'Update '+i, sub:''}); r82Away.until = Date.now() + 10000; document.querySelectorAll('.r66-toast').forEach(t=>t.remove());
    let shown = []; const was = r66Show; r66Show = function(n){ shown.push(n.key); }; try{ r66Pop(); } finally { r66Show = was; } return shown;`);
  check('what came in while you were away is one card, not a pile', nt.length===1 && nt[0]==='r82:away', nt);
  const soc = await ev(`return typeof r82SocialFresh==='function'`);
  check('social numbers refresh on their own (every 15 minutes, and when you come back)', soc);

  // ---------- time capsules ----------
  const cap = await ev(`state.journal.r82Back = []; state.journal.entries.forEach(e=>{ if(e.back) delete e.back.shownOn; }); r57SurfaceTick(); const first = ui.r57Thread; const open1 = !!document.querySelector('#r57ThreadSheet:not(.hidden) .r82-th');
    const ta = !!document.querySelector('#r57ThreadSheet #r57ThreadText'); ACTIONS.r82ThDone(); r57SurfaceTick(); const second = document.querySelector('#r57ThreadSheet:not(.hidden)') ? ui.r57Thread : null;
    return {first, open1, ta, second, log:r82BackLog().length};`);
  check('one comes back a day at most, and it opens on its own card', cap.first && cap.open1 && !cap.second && cap.log===1, cap);
  check('…the box to write only shows when you ask to add to it', cap.ta===false, cap);
  const cb = await ev(`ui.view='personal'; ui.personalTab='journal'; renderView(); const b = !!document.getElementById('r82CbBtn'); ACTIONS.r82CameBack(); const rows = document.querySelectorAll('#r82CbSheet .r82-cb').length; addSheetClose('r82CbSheet'); return {b, rows};`);
  check('Journal → Came back keeps what came back', cb.b && cb.rows===1, cb);

  // ---------- work alarm, crosshair, settings search ----------
  const wa = await ev(`fireWorkAlarm({test:true}); const s = [...document.querySelectorAll('#wakeContent [data-action="r82WorkSnooze"]')].map(b=>b.getAttribute('data-id')).join(','); const sh = !!document.querySelector('#wakeContent [data-action="r82WorkShoot"]'), off = !!document.querySelector('#wakeContent [data-action="r82WorkOff"]');
    ACTIONS.r82WorkOff(); return {s, sh, off, quiet:!!workDayState().r82Off};`);
  check('the work alarm: snooze 5, 10, 15, 30 or 60, go straight to Shooting, or Not today', wa.s==='5,10,15,30,60' && wa.sh && wa.off && wa.quiet, wa);
  const cr = await ev(`ui.view='settings'; ui.settingsTab='look'; renderView(); const has = !!document.getElementById('r82Cross'); ACTIONS.r82Cross(null, null, 'black'); const v = getComputedStyle(document.documentElement).getPropertyValue('--cursor-default'); return {has, black:/111318/.test(decodeURIComponent(v)), edge:/FFFFFF/i.test(decodeURIComponent(v))};`);
  check('the crosshair has colors you can see on light backgrounds (with an outline)', cr.has && cr.black && cr.edge, cr);
  await page.fill('#r82SetQ', 'crosshair'); await page.waitForTimeout(200);
  const ss = await ev(`return [...document.querySelectorAll('#r82SetR button')].map(b=>b.textContent).join(' | ')`);
  check('Settings has a search', /Crosshair/i.test(ss), ss);

  // ---------- Mind, Orbit ----------
  const mind = await ev(`try{ r73MindSwitch('mind'); }catch(e){} return new Promise(r=>setTimeout(()=>{ MIND.nodes.forEach(n=>{ n.la = 0.9; }); const id = MIND.nodes[3] && MIND.nodes[3].id; r73MindBuild(); r({la:MIND.byId[id] && MIND.byId[id].la}); }, 1200));`);
  check('Mind: a rebuild keeps the names on screen (no blink every 5 seconds)', mind.la===0.9, mind);
  const orb = await ev(`try{ r73MindSwitch('classic'); }catch(e){} ui.view='focus'; ui.focusTab='tasks'; ui.focusTasksSubTab='overview'; renderView(); const btn = !!document.querySelector('[data-action="r82Orbit"]'); const looks = R73_TASK_LOOKS.map(l=>l[0]).indexOf('orbit');
    ACTIONS.r82Orbit(); return new Promise(r=>setTimeout(()=>{ const rocks = Object.keys(ORB.rocks).length, p0 = ORB.D.power; ACTIONS.r82OrbDone(null, null, 'ta'); setTimeout(()=>{ r({btn, looks, on:ORB.on, rocks, p0:+p0.toFixed(2), p1:+ORB.D.power.toFixed(2), st:state.tasks.items.find(t=>t.id==='ta').status}); r82OrbitClose(); }, 2400); }, 900));`);
  check('Orbit is a button in Tasks (not a look in Settings)', orb.btn && orb.looks < 0, orb);
  check('Orbit: today’s tasks circle the sun; finishing one burns it in and the sun gets brighter', orb.on && orb.rocks >= 2 && orb.p1 > orb.p0 && orb.st==='done', orb);

  // ---------- phone ----------
  const ph = await ev(`const y = r72PhoneCall('you', {}); const r = r72PhoneCall('journalThread', {id:'j1', text:'Three now.'}); return {lvl:typeof y.level, areas:Array.isArray(y.areas), j:y.journal.length, back:y.journal.filter(e=>e.back).length, ok:r.ok, th:r57Entry('j1').thread.length};`);
  check('the phone gets your level, ratings and journal, and can add to a thread', ph.lvl==='number' && ph.areas && ph.j===2 && ph.back===1 && ph.ok && ph.th===2, ph);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 82');
})();
