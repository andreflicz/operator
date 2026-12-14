// Round 84 — faster typing / pages / Op, a due day comes with 11:49 PM, tapping Op opens him, Quests (progress,
// Claim, the way in from the level card and Op), holding a client's reels, and only real feedback in App updates.
// Run: node scripts/e2e/r84-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r84.html');
instrument(SRC, FILE);
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = {profile:{name:'Andre'},
    business:{clients:[{id:'c1', name:'Mike', business:'Coral Energy', status:'active', stage:'active', mrr:2000, billingDay:1, touches:[], touchpoints:[], deliverables:[{id:'dv1', title:'Reels', recurring:true, monthlyTarget:8, completedDates:[]}]}], pipeline:[]},
    tasks:{items:[{id:'old', title:'Old one', status:'backlog', priority:'med', deadline:d(3), deadlineTime:null, createdAt:d(-3), clients:[]}]},
    journal:{types:[{id:'updates', label:'Updates', emoji:'📣'}], updatesType:'updates', entries:[
      {id:'junk', date:d(0), timestamp:Date.now() - 3600000, mood:'updates', by:'op', title:'I can’t write that one up, because it isn’t feedback about the app.', text:'I can’t write that one up, because it isn’t feedback about the app. There’s no request, bug, or change in it, so there’s nothing for the developer to act on.', said:'who is real'},
      {id:'real', date:d(0), timestamp:Date.now() - 7200000, mood:'updates', by:'op', text:'Make the journal faster.'},
      {id:'j-old', date:d(-90), timestamp:Date.now() - 90*86400000, text:'The app should have a button for this, please add it.'},
      {id:'j-new', date:d(-1), timestamp:Date.now() - 86400000, text:'The app should have a button to pin things, please add it.'},
      {id:'j-day', date:d(-1), timestamp:Date.now() - 86400000, text:'I need to make the calendar for next week and call the page designer about the shoot.'}]}};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:860});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // ---------- speed ----------
  const fm = await ev(`const a = new Date(2026, 11, 11, 13, 7, 5); return {t:a.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'}), t0:a.toLocaleTimeString('en-US'), d:a.toLocaleDateString('en-US', {month:'short', day:'numeric'}), d0:a.toLocaleDateString('en-US'), s:a.toLocaleString('en-US'), n:(1234567.891).toLocaleString(), m:(12.5).toLocaleString('en-US', {style:'currency', currency:'USD'}), bad:new Date('x').toLocaleDateString()};`);
  check('dates and numbers still format the same (now from one cached formatter)', fm.t==='1:07 PM' && fm.t0==='1:07:05 PM' && fm.d==='Dec 11' && fm.d0==='12/11/2026' && fm.s==='12/11/2026, 1:07:05 PM' && fm.n==='1,234,567.891' && fm.m==='$12.50' && fm.bad==='Invalid Date', fm);
  const ty = await ev(`ui.view='personal'; ui.personalTab='journal'; renderView(); const t = document.getElementById('journalPageText'); t.focus(); let n = 0; const H = Element.prototype.getBoundingClientRect; t.value = 'hello there'; const before = t.style.height; t.dispatchEvent(new Event('input', {bubbles:true})); return {draft:ui.journalDraftText, inline:t.style.height, sizing:getComputedStyle(t).fieldSizing};`);
  check('typing in the journal keeps the draft, without the old measure-every-key resize', ty.draft==='hello there' && !ty.inline && ty.sizing==='content', ty);
  const pk = await ev(`ui.view='today'; renderView(); return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{ const g = document.querySelector('.today-panels'); const n = g ? [...g.children].filter(w=>w.style.gridRowEnd).length : -1; r({n, kids:g ? g.children.length : 0}); })));`);
  check('Today’s widgets still pack (heights read once, then written)', pk.kids===0 || pk.n > 0, pk);
  const tp = await ev(`const t = document.querySelector('input,textarea'); document.dispatchEvent(new KeyboardEvent('keydown', {bubbles:true})); const i = document.createElement('input'); i.type='text'; document.body.appendChild(i); i.dispatchEvent(new KeyboardEvent('keydown', {bubbles:true})); const on = document.body.classList.contains('r84-typing'); i.remove(); return new Promise(r=>setTimeout(()=>r({on, off:!document.body.classList.contains('r84-typing')}), 1100));`);
  check('while you type the decorative loops hold still, then carry on', tp.on && tp.off, tp);

  // ---------- due time ----------
  const du = await ev(`state.tasks.items.push({id:'n1', title:'New', status:'backlog', priority:'med', deadline:'${d(2)}', deadlineTime:null, createdAt:'${d(0)}', clients:[]}); persist('tasks');
    const n = state.tasks.items.find(t=>t.id==='n1'), o = state.tasks.items.find(t=>t.id==='old');
    n.deadlineTime = null; persist('tasks'); const kept = n.deadlineTime;
    n.deadline = '${d(4)}'; persist('tasks');
    return {n:n.deadlineTime, kept, moved:n.deadlineTime, old:o.deadlineTime};`);
  check('a task given a day gets 11:49 PM; older tasks are left alone; clearing the time keeps it clear', du.n==='23:49' && du.kept===null && du.old===null, du);
  check('…and picking a new day fills it again', du.moved==='23:49', du);
  const df = await ev(`ui.view='focus'; ui.focusTab='tasks'; renderView(); openAddTaskModal(); const dl = document.getElementById('newTaskDeadline'), tm = document.getElementById('newTaskDeadlineTime'); if(!dl || !tm) return {none:true}; dl.value = '${d(5)}'; dl.dispatchEvent(new Event('change', {bubbles:true})); return {t:tm.value};`);
  check('in the new task form, picking a day fills the time with 11:49 PM', !df.none && df.t==='23:49', df);
  await ev(`document.querySelectorAll('.modal-overlay,.overlay').forEach(o=>{ if(o.id!=='quickJournalOverlay') o.classList.remove('active'); }); try{ closeModal(); }catch(e){} return 1`);

  // ---------- Op ----------
  const op = await ev(`let opened = 0; const b = ACTIONS.r57OpOpen; ACTIONS.r57OpOpen = function(){ opened++; }; AI.listening = false; AI.busy = false; ACTIONS.opLightTap(); ACTIONS.r57OpOpen = b; return {opened};`);
  check('tapping Op (bottom left) opens him big', op.opened===1, op);

  // ---------- quests ----------
  const q = await ev(`ui.view='xp'; ui.r76XpTab='progress'; renderView(); ACTIONS.openYou(); const tab = ui.r76XpTab; const cards = document.querySelectorAll('.r76q').length; const bar = !!document.querySelector('.r76q .r84-qbar');
    state.health.weightLog = (state.health.weightLog||[]).concat([{date:todayStr(), weight:180}]); state.health.calorieEntries = (state.health.calorieEntries||[]).concat([{date:todayStr(), calories:500}]); renderView();
    const claim = document.querySelectorAll('.r76q.is-claim').length, all = !!document.querySelector('[data-action="r84QClaimAll"]');
    const t0 = xpSummary().total; ACTIONS.r84QClaim(document.querySelector('.r76q.is-claim'), null, document.querySelector('.r76q.is-claim').dataset.id);
    const after = document.querySelectorAll('.r76q.is-claim').length, claimed = document.querySelectorAll('.r76q.is-claimed').length, burst = !!document.querySelector('.r84-burst');
    return {tab, cards, bar, claim, all, after, claimed, burst, same:xpSummary().total===t0};`);
  check('every way into XP opens on Quests, each quest listed with its reward', q.tab==='quests' && q.cards >= 8, q);
  check('a quest in progress shows how far along it is (deep work)', q.bar, q);
  check('finished quests can be claimed (and Claim all when there are several)', q.claim >= 2 && q.all && q.after===q.claim - 1 && q.claimed===1 && q.burst, q);
  const ch = await ev(`ui.view='today'; renderView(); const c = document.querySelector('.pcf .r84-qchip'); return {chip:!!c, txt:c ? c.textContent : '', act:c && c.dataset.action};`);
  check('the level card on Today shows the quests done and opens them', ch.chip && /quests/.test(ch.txt) && /to claim/.test(ch.txt) && ch.act==='r72OpenXp', ch);
  const oq = await ev(`ui.view='today'; renderView(); const r = opRunTool('open_page', {page:'xp'}); return {r, v:ui.view, tab:ui.r76XpTab, enumOk:OP_TOOLS.find(t=>t.name==='open_page').input_schema.properties.page.enum.indexOf('quests') >= 0};`);
  check('asking Op to open XP (or quests) lands on Quests, not How XP works', (oq.v==='xp' || oq.v==='personal') && oq.tab==='quests' && oq.enumOk, oq);   // (R85: XP lives in Personal)

  // ---------- hold reels ----------
  const h = await ev(`ui.view='focus'; ui.focusTab='tasks'; ui.focusTasksSubTab='clientBacklog'; masterTasksSync(); renderView();
    const c = state.business.clients[0]; const open = state.tasks.items.filter(t=>t.master && t.master.kind==='dvw' && t.master.clientId==='c1' && t.status!=='done');
    const btn = !!document.querySelector('[data-action="r84Hold"][data-id="c1"]');
    r84Hold(c, 'waiting for the job to finish'); masterTasksSync(); renderView();
    const held = state.tasks.items.filter(t=>t.master && t.master.r84Held);
    const card = document.querySelector('.cbl-client[data-cid="c1"]');
    const res = {btn, open:open.length, held:held.length, noDl:held.every(t=>!t.deadline), noToday:held.every(t=>t.status!=='today'), note:!!(card && card.querySelector('.r84-holdnote')), onHold:card ? card.querySelectorAll('.r84-wheld').length : 0, label:card ? (card.querySelector('.cbl-hs')||{}).textContent : '', resume:!!document.querySelector('[data-action="r84Release"]'), pace:deliverablePaceStatus(c.deliverables[0])};
    r84Release(c); masterTasksSync(); renderView();
    const back = state.tasks.items.filter(t=>t.master && t.master.kind==='dvw' && t.master.clientId==='c1' && t.status!=='done');
    res.after = back.filter(t=>t.master.r84Held).length; res.dl = back.every(t=>!!t.deadline); res.gone = !document.querySelector('.r84-holdnote');
    return res;`);
  check('each client in the backlog has Hold', h.btn && h.open > 0, h);
  check('held: their reels say On hold (no due date, off Today), with a note and Resume', h.held===h.open && h.noDl && h.noToday && h.note && h.onHold > 0 && h.label==='On hold' && h.resume && h.pace==='good', h);
  check('resume: the held reels come back with due dates', h.after===0 && h.dl && h.gone, h);
  const ho = await ev(`const r = opRunTool('hold_client_reels', {client:'Coral', reason:'job not done'}); const on = !!state.business.clients[0].r84Hold; opRunTool('hold_client_reels', {client:'Coral', on:false}); return {r, on, off:!state.business.clients[0].r84Hold};`);
  check('Op can hold and resume a client’s reels', ho.on && ho.off && /holding/.test(ho.r), ho);

  // ---------- App updates ----------
  const up = await ev(`const ids = r58UpdateEntries().map(e=>e.id); return {junkGone:ids.indexOf('junk') < 0, realKept:ids.indexOf('real') >= 0};`);
  check('the “I can’t write that one up” entry is cleaned out of App updates (real ones stay)', up.junkGone && up.realKept, up);
  const g = await ev(`const n0 = r58UpdateEntries().length;
    const a = r59File('I can’t write that one up, because it isn’t feedback about the app.', 'who is real');
    R84U.lastRaw = 'who is real'; const b = r59File('who is real', '');
    R84U.lastRaw = 'the journal is laggy please fix it'; const c = r59File('the journal is laggy please fix it', '');
    r84Force(); R84U.lastRaw = 'random thing'; const f = r59File('random thing', ''); R84U.forceUntil = 0;
    return {a:a, b:b, c:!!(c && c.e), f:!!(f && f.e), n:r58UpdateEntries().length - n0};`);
  check('a write-up saying it isn’t feedback is never filed; small talk isn’t filed on its own', g.a===null && g.b===null, g);
  check('real feedback still files, and anything you file on purpose goes in', g.c && g.f && g.n===2, g);
  const jr = await ev(`return r83JournalUpdates().map(e=>e.id);`);
  check('“journal entries that look like updates” only offers recent ones that really are about the app', jr.indexOf('j-new') >= 0 && jr.indexOf('j-old') < 0 && jr.indexOf('j-day') < 0, jr);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 84');
})();
