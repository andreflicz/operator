// Round 83 — frames that cancel for real (no loops piling up), nothing drawing under the Command Center, Break / Back
// to work there and a break that runs over counts up, alarms to the iPhone (ntfy), the phone's night controls and
// App update button, pinned updates, journal entries moved to App updates, "Something off?" at the top of the
// check-in, a bill cancelled or yearly, a client's payment following their cycle.
// Run: node scripts/e2e/r83-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r83.html');
instrument(SRC, FILE);
const money = require('./r79-seed')();
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = Object.assign({profile:{name:'Andre'}}, money);
  seed.business = Object.assign({}, money.business || {}, {clients:[{id:'c1', name:'Joe', business:'JJS Management', stage:'active', status:'active', mrr:1800, billingDay:5, startDate:d(-90).slice(0, 8)+'05', createdAt:d(-90), touches:[], deliverables:[]}]});
  seed.journal = {types:[{id:'updates', label:'Updates', emoji:'📣'}], updatesType:'updates', entries:[
    {id:'u1', date:d(-1), timestamp:Date.now() - 86400000, mood:'updates', text:'Make the command center faster.'},
    {id:'u2', date:d(-2), timestamp:Date.now() - 2*86400000, mood:'updates', text:'Fix the break timer.'},
    {id:'j1', date:d(-1), timestamp:Date.now() - 80000000, text:'The app should have a button to pin updates in the journal, please add it.'},
    {id:'j2', date:d(-1), timestamp:Date.now() - 70000000, text:'Great shoot with Key Food today, got all the b-roll.'}]};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:860});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // ---------- frames ----------
  const fr = await ev(`R76_IDLE.on = true; let n = 0; let id = 0; const loop = function(){ n++; }; for(let i = 0; i < 10; i++){ cancelAnimationFrame(id); id = requestAnimationFrame(loop); }
    return new Promise(r=>setTimeout(()=>{ R76_IDLE.on = false; r({n}); }, 1300));`);
  check('in the background a cancelled frame really is cancelled (a restarted loop doesn’t double up)', fr.n===1, fr);
  const sl = await ev(`R79S.asleep = true; let n = 0; let id = 0; const loop = function(){ n++; }; for(let i = 0; i < 10; i++){ cancelAnimationFrame(id); id = requestAnimationFrame(loop); } r79Sleep(false);
    return new Promise(r=>setTimeout(()=>r({n}), 200));`);
  check('…and after the window was closed, each waiting frame runs once', sl.n===1, sl);

  // ---------- Command Center ----------
  const cc = await ev(`startFocus(null); r71Open(); return new Promise(r=>setTimeout(()=>{ const app = getComputedStyle(document.getElementById('app')).visibility; const brk = !!document.querySelector('#r71Full [data-action="r75Break"]'); const out = !!document.querySelector('#r71Full [data-action="r75Lock"]'); r({app, brk, out}); }, 300));`);
  check('the app doesn’t draw under the Command Center', cc.app==='hidden', cc);
  check('the Command Center has Break as well as Lock out', cc.brk && cc.out, cc);
  const bk = await ev(`ACTIONS.r75Break(null, null, ''); const chips = [...document.querySelectorAll('#r71Full [data-action="r75Break"]')].map(b=>b.getAttribute('data-id')).join(','); ACTIONS.r75Break(null, null, '15'); const as = state.focus.activeSession;
    return {chips, on:!!as.onBreak, left:Math.round((as.breakEndsAt - Date.now())/60000), back:!!document.querySelector('#r71Full [data-action="r75Back"]')};`);
  check('Break: 5, 10, 15 or 30 minutes, right there; then Back to work', bk.chips.indexOf('15') >= 0 && bk.on && bk.left===15 && bk.back, bk);
  const ov = await ev(`state.focus.activeSession.breakEndsAt = Date.now() - 125000; return new Promise(r=>setTimeout(()=>{ const t = document.querySelector('#r71Full [data-r74t]').textContent; const over = !!document.querySelector('#r71Full .r75-focus.is-over'); r({t, over}); }, 1300));`);
  check('a break that runs over counts up (not stuck at 0:00) and says so', /^\+02:0\d$/.test(ov.t) && ov.over, ov);
  const bw = await ev(`ACTIONS.r75Back(); const as = state.focus.activeSession; return {on:!!as.onBreak, lock:!!document.querySelector('#r71Full [data-action="r75Break"]')};`);
  check('Back to work ends the break', !bw.on && bw.lock, bw);
  await ev(`ACTIONS.r71Close(); return new Promise(r=>setTimeout(r, 500))`);
  const vis = await ev(`return getComputedStyle(document.getElementById('app')).visibility`);
  check('…and closing it brings the app back', vis==='visible', vis);

  // ---------- iPhone alarms ----------
  const nt = await ev(`window.__posts = []; const f0 = window.fetch; window.fetch = function(u, o){ if(String(u).indexOf('ntfy.sh') >= 0){ const q = new URL(String(u)).searchParams; __posts.push({u:String(u), t:(o.headers && o.headers.Title) || q.get('title'), p:(o.headers && o.headers.Priority) || q.get('priority')})/* R90: title + priority ride in the address */; return Promise.resolve({ok:true}); } return f0.apply(this, arguments); };
    const card = operatorSettingsHtml().indexOf('id="r83Ntfy"') >= 0; ACTIONS.r83NtfyToggle(); const topic = r83Ntfy().topic;
    fireWorkAlarm({}); try{ workRingStop(); hideOverlay('wakeOverlay'); }catch(e){} new Notification('Operator: Reminder test'); return {card, topic, posts:__posts};`);
  check('Settings: alarms on your iPhone (a private ntfy topic)', nt.card && /^operator-[0-9a-f]{24}$/.test(nt.topic), nt);
  check('an alarm goes to the phone, loud (the work alarm), and so does any Mac notification', nt.posts.some((p) => p.t==='Time to work' && p.p==='5') && nt.posts.some((p) => /Reminder test/.test(p.t)), nt.posts);

  // ---------- phone ----------
  const ph = await ev(`const n = r72PhoneCall('night', {}); const s = r72PhoneCall('sleep', {}); const asleep = !!(state.modes.active && state.modes.active.sleep); const w = r72PhoneCall('awake', {}); const awake = !(state.modes.active && state.modes.active.sleep);
    const al = r72PhoneCall('setAlarm', {time:'07:20'}); return {n:typeof n.sleeping, asleep, awake, alarm:al.alarm};`);
  check('the phone: Going to sleep, I’m up, and setting the alarm (7:20)', ph.n==='boolean' && ph.asleep && ph.awake && /7:20/.test(ph.alarm), ph);
  const pu = await ev(`AI.hasKey = false; return Promise.resolve(r72PhoneCall('appUpdate', {text:'Add a button on the phone to mark sleep mode.'})).then(function(r){ const e = state.journal.entries.find(x=>x.src==='phone'); return {ok:r.ok, upd:e && isUpdateEntry(e)}; });`);
  check('“It’s an app update” on the phone files it in App updates (marked as from the phone)', pu.ok && pu.upd, pu);

  // ---------- App updates ----------
  const up = await ev(`ui.view='settings'; ui.settingsTab='updates'; ui.updatesRange='today'; renderView(); ACTIONS.r83UPin(null, null, 'u2'); const L = updateEntries().map(e=>e.id); const pin = !!document.querySelector('.upd-card.r83-pinned'); return {L, pin, find:!!document.querySelector('[data-action="r83JFind"]')};`);
  check('pin an update: it stays at the top, even outside the range you’re looking at', up.L[0]==='u2' && up.pin, up);
  const jf = await ev(`ACTIONS.r83JFind(); const rows = document.querySelectorAll('#r83JFindSheet .r83-jr').length; ACTIONS.r83JMove(); const j1 = state.journal.entries.find(e=>e.id==='j1'), j2 = state.journal.entries.find(e=>e.id==='j2'); return {rows, j1:isUpdateEntry(j1), j2:isUpdateEntry(j2)};`);
  check('journal entries that are really app updates: found, reviewed and moved (the rest stay in the journal)', jf.rows===1 && jf.j1 && !jf.j2, jf);
  const op = await ev(`state.journal.entries.push({id:'j3', date:todayStr(), timestamp:Date.now(), text:'Mind view needs a zoom button.'}); const r = opRunTool('journal_to_updates', {contains:['zoom button']}); return {r, j3:isUpdateEntry(state.journal.entries.find(e=>e.id==='j3'))};`);
  check('Op can move them too', /moved 1/.test(op.r) && op.j3, op);

  // ---------- money ----------
  const mc = await ev(`r55McOpen(); return new Promise(r=>setTimeout(()=>{ const fx = document.querySelector('#r55Money .r79-fix'); const inStep = fx && !!fx.closest('.r55-mc-s'); const vis = fx && fx.getBoundingClientRect().height > 0; addSheetClose('r55Money'); r({fx:!!fx, inStep, vis}); }, 300));`);
  check('“Something off?” (I got paid, mark it) is at the top of the check-in, always open', mc.fx && !mc.inStep && mc.vis, mc);
  const bl = await ev(`const f = r44F(); f.bills.push({id:'bm', name:'Milanote', amount:12.5, dueDay:9, rkey:'milanote', auto:true}); f.bills.push({id:'bg', name:'Google Workspace', amount:14, dueDay:3});
    const before = r44Events(todayStr().slice(0,8)+'01', addDays(todayStr(), 400)).filter(e=>e.billId==='bm').length;
    const r = opRunTool('cancel_bill', {name:'milanote'}); const after = r44Events(todayStr().slice(0,8)+'01', addDays(todayStr(), 400)).filter(e=>e.name==='Milanote').length;
    r79SyncBills(); const back = r44F().bills.some(b=>b.name==='Milanote');
    const g = r83BillFind('google workspace'); r83Cycle(g, 'yearly'); const yr = r44Events(todayStr().slice(0,8)+'01', addDays(todayStr(), 400)).filter(e=>e.billId==='bg');
    return {before, r, after, back, amt:g.amount, yr:yr.length};`);
  check('cancelling Milanote takes it off the calendar, and the bank doesn’t put it back', bl.before > 3 && bl.after===0 && !bl.back && /cancelled/.test(bl.r), bl);
  check('a bill gone yearly: once a year, and the amount follows (×12)', bl.amt===168 && bl.yr >= 1 && bl.yr <= 2, bl);
  const cy = await ev(`const c = state.business.clients[0]; ui.clientSec='settings'; openClientModal('c1'); ui.clientSec='settings'; renderClientModalInto(); const inp = document.querySelector('#clientModalContent [data-r82-cf="startDate"]'); inp.value = todayStr().slice(0,8)+'18'; inp.dispatchEvent(new Event('change', {bubbles:true}));
    return new Promise(r=>setTimeout(()=>{ closeClientModal(); r({day:c.billingDay}); }, 200));`);
  check('change a client’s cycle (when they start) and their payment day moves with it', cy.day===18, cy);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 83');
})();
