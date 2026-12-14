// Round 85 — Your time fits, wake-up songs, XP (Today's XP, XP in Personal, Focus 40h/week, Reliability first),
// client name opens the client, packages Business/Personal + weekday posting, right-click redone, Calendar → Day
// (routine, habits, plan an hour, heads-ups), and the nudges on Today.
// Run: node scripts/e2e/r85-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r85.html');
instrument(SRC, FILE);
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = {profile:{name:'Andre'},
    focus:{work:{enabled:true, start:'09:00', end:'17:00', days:[0, 1, 2, 3, 4, 5, 6], lunch:'12:30', lunchMin:45, lunchOn:true, brk:'15:30', brkMin:15, brkOn:true}},
    business:{clients:[{id:'c1', name:'Mike', business:'Coral Energy', status:'active', stage:'active', mrr:2000, billingDay:1, touches:[], touchpoints:[], deliverables:[{id:'dv1', title:'Reels', recurring:true, monthlyTarget:8, completedDates:[]}]}], pipeline:[],
      packages:[{id:'pk1', name:'Starter', price:2000, deliverables:[{id:'pd1', title:'Reels', weeklyTarget:3}], schedule:{pd1:[1, 3, 5]}}, {id:'pk2', name:'My page', personal:true, type:'self', deliverables:[{id:'pd2', title:'Reels', weeklyTarget:5}], schedule:{}}]},
    tasks:{items:[{id:'t1', title:'Edit Coral reels', status:'today', priority:'high', createdAt:d(-3), clients:[]}]},
    journal:{entries:[{id:'j1', date:d(-6), timestamp:Date.now() - 6*86400000, text:'Old entry'}]}};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:900});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // ---------- Your time ----------
  const yt = await ev(`return {span:r60Span('r72time'), wrap:(function(){ ui.view='today'; renderView(); const s = document.querySelector('.r72t-k small'); return s ? getComputedStyle(s).whiteSpace : 'none'; })()};`);
  check('Your time takes the full row and its lines wrap instead of running out of the box', yt.span===12 && yt.wrap!=='nowrap', yt);

  // ---------- wake-up songs ----------
  const ws = await ev(`const w = wakeCfg(); w.r85Songs = [{type:'music', q:'Song A', k:'song'}, {type:'music', q:'Song B', k:'song'}, {type:'music', q:'Morning mix', k:'playlist'}]; w.r85Pick = {date:addDays(todayStr(), -1), i:0};
    const a = r85SongForToday().q, again = r85SongForToday().q; w.r85Pick = {date:addDays(todayStr(), -1), i:2}; const wrap = r85SongForToday().q;
    ui.wakeSrc = 'music'; const h = wakeMusicPickerHtml(w); return {a, again, wrap, list:/r85-songs/.test(h) && /Morning mix/.test(h)};`);
  check('wake-up songs take turns, one a morning (a playlist counts as one)', ws.a==='Song B' && ws.again==='Song B' && ws.wrap==='Song A' && ws.list, ws);

  // ---------- XP ----------
  const xp = await ev(`ACTIONS.r72OpenXp(); const v = ui.view, t = ui.personalTab; ui.r76XpTab = 'progress'; renderView();
    return {v, t, tab:!!document.querySelector('.tab.active[data-tab="xp"]'), today:!!document.querySelector('.r85-xpd'), byArea:!!document.querySelector('.r74x-today'), qs:(ui.r76XpTab='quests', renderView(), document.querySelectorAll('.r76q').length)};`);
  check('XP is a tab in Personal (the quests chip and Your card open it)', xp.v==='personal' && xp.t==='xp' && xp.tab && xp.qs >= 8, xp);
  check('XP Progress: Today’s XP sits next to Today, by area', xp.today && xp.byArea, xp);
  const wk = await ev(`const subs = (function(){ try{ const b = {BUS:{subs:[]}, PER:{subs:[]}, HLT:{subs:[]}, DIS:{subs:[]}}; return r43AreaRatings(xpCtx(), b).find(a=>a.id==='work').subs.map(s=>s.label+':'+s.v); }catch(e){ return ['err '+e.message]; } })();
    const hrs = r85FocusWeek(); return {subs, hrs};`);
  check('Work: Reliability is first, then Focus', /^Reliability/.test(wk.subs[0] || '') && /^Focus/.test(wk.subs[1] || '') && !wk.subs.some(s=>/^Deadlines/.test(s)), wk);
  const f40 = await ev(`const was = deepWorkMinutesFor; deepWorkMinutesFor = function(){ return 40*60/7; }; const s = r43AreaRatings(xpCtx(), {BUS:{subs:[]}, PER:{subs:[]}, HLT:{subs:[]}, DIS:{subs:[]}}).find(a=>a.id==='work').subs.find(x=>x.label==='Focus'); deepWorkMinutesFor = function(){ return 20*60/7; }; const h = r43AreaRatings(xpCtx(), {BUS:{subs:[]}, PER:{subs:[]}, HLT:{subs:[]}, DIS:{subs:[]}}).find(a=>a.id==='work').subs.find(x=>x.label==='Focus'); deepWorkMinutesFor = was; return {full:s.v, half:h.v};`);
  check('Focus: 40 hours a week is 100 (99 on the scale), 20 hours is about halfway', f40.full >= 99 && f40.half > 50 && f40.half < 75, f40);
  const rl = await ev(`const r = r85Reliability(); return {note:r.note};`);
  check('Reliability counts deadlines, client weeks and clients on pace (Log center) together', /clients on pace/.test(rl.note) || /Deadlines, client weeks/.test(rl.note), rl);

  // ---------- client backlog ----------
  const cb = await ev(`ui.view='focus'; ui.focusTab='tasks'; ui.focusTasksSubTab='clientBacklog'; masterTasksSync(); renderView(); const n = document.querySelector('.cbl-client[data-cid="c1"] .cbl-n'); let opened = null; const b = openContact; openContact = function(k, id){ opened = k+':'+id; }; if(n) n.click(); openContact = b; return {act:n && n.dataset.action, opened};`);
  check('clicking a client in the client backlog opens them', cb.act==='openContact' && cb.opened==='client:c1', cb);

  // ---------- packages ----------
  const pk = await ev(`ui.view='business'; ui.businessTab='packages'; renderView(); return {biz:!!document.querySelector('.r85-pks.is-biz .pk-card[data-id="pk1"]'), me:!!document.querySelector('.r85-pks.is-me .pk-card[data-id="pk2"]'), tagB:!!document.querySelector('.pk-card[data-id="pk1"] .r85-tag.is-biz'), tagM:!!document.querySelector('.pk-card[data-id="pk2"] .r85-tag.is-me')};`);
  check('packages split into Business and Personal sections, each card tagged', pk.biz && pk.me && pk.tagB && pk.tagM, pk);
  const pd = await ev(`openPackageEditModal('pk1'); ui.r85PkMonth = 'week:pk1'; addSheetRefresh('r59PkSheet'); const has = !!document.querySelector('.r85-pr');
    ACTIONS.r85PkPreset(null, null, 'pd1|wk'); const pkg = r59Pk('pk1'); const W = pkg.weekly.pd1;
    const tm = document.querySelector('[data-r85-time="pd1"]'); tm.value = '19:30'; tm.dispatchEvent(new Event('change', {bubbles:true}));
    state.business.clients[0].packageId = 'pk1'; state.business.clients[0].startDate = todayStr(); const plan = r59PlanFor(pkg, todayStr(), todayStr(), addDays(todayStr(), 13), function(){ return []; }, null);
    const dows = Array.from(new Set(plan.map(x=>new Date(x.date+'T12:00:00').getDay()))).sort();
    return {has, days:W.days.join(','), time:pkg.weekly.pd1.time, target:pkg.deliverables[0].weeklyTarget, n:plan.length, dows:dows.join(','), at:plan[0] && plan[0].time, post:r57PostDays(state.business.clients[0]).sort().join(',')};`);
  check('posting days are picked by weekday (Mon–Fri) with a time', pd.has && pd.days==='1,2,3,4,5' && pd.time==='19:30' && pd.target===5, pd);
  check('…and the plan puts them on those weekdays, at that time', pd.n===10 && pd.dows==='1,2,3,4,5' && pd.at==='19:30' && pd.post==='1,2,3,4,5', pd);
  await ev(`addSheetClose('r59PkSheet'); return 1`);

  // ---------- right-click ----------
  const rc = async (sel) => { const r = await ev(`ctxClose(); const e = document.querySelector('${sel}'); if(!e) return null; e.scrollIntoView({block:'center'}); const b = e.getBoundingClientRect(); return [b.left + Math.min(40, b.width/2), b.top + Math.min(14, b.height/2)];`); if(!r) return null; await page.mouse.click(r[0], r[1], {button:'right'}); await page.waitForTimeout(150); return ev(`const m = document.getElementById('appCtxMenu'); const t = m ? [...m.querySelectorAll('.ctx-item')].map(x=>x.textContent.trim()) : []; ctxClose(); return {title:m ? m.querySelector('.ctx-title').textContent : '', items:t};`); };
  await ev(`ui.view='focus'; ui.focusTab='tasks'; ui.focusTasksSubTab='clientBacklog'; renderView(); return 1`);
  const m1 = await rc('.cbl-w.r51-wk[data-id] .r51-wl');
  check('right-click a client’s week: +1 done, Week done, Today, Open, Hold (not every button on the card)', m1 && /Week/.test(m1.title) && m1.items.some(x=>/One more done/.test(x)) && m1.items.some(x=>/Week done/.test(x)) && m1.items.some(x=>/Hold reels|Resume/.test(x)) && !m1.items.some(x=>/^\d done$/.test(x)), m1);
  const m2 = await rc('.cbl-client .cbl-h .cbl-hs');
  check('right-click a client: Open, Log, Hold, Client backlog, Stage', m2 && m2.title==='Coral Energy' && m2.items.some(x=>/Open client/.test(x)) && m2.items.some(x=>/Hold reels/.test(x)), m2);
  await ev(`ui.view='business'; ui.businessTab='packages'; renderView(); return 1`);
  const m3 = await rc('.pk-card[data-id="pk1"]');
  check('right-click a package: Open, Duplicate, Business ⇄ Personal', m3 && m3.items.some(x=>/Duplicate/.test(x)) && m3.items.some(x=>/Make it Personal/.test(x)), m3);
  await ev(`ui.view='calendar'; ui.r85CalMode='month'; renderView(); return 1`);
  const m4 = await rc('.cx-d[data-date]');
  check('right-click a calendar day: New event, Plan this day', m4 && m4.items.some(x=>/New event/.test(x)) && m4.items.some(x=>/Plan this day/.test(x)), m4);
  await ev(`ui.view='today'; renderView(); return 1`);
  const m5 = await ev(`ctxShow(appMenuHtml(), 300, 300); const m = document.getElementById('appCtxMenu'); const t = m.textContent; ctxClose(); return {lock:/Lock in/.test(t), go:/Go to/.test(t), plan:/Plan tomorrow/.test(t), news:/New/.test(t)};`);
  check('the app menu: what’s happening, New, Go to, Plan tomorrow, Day recap, Ask Op', m5.lock && m5.go && m5.plan && m5.news, m5);

  // ---------- Calendar → Day ----------
  const cd = await ev(`ui.view='calendar'; ui.r85CalMode='month'; renderView(); const sw = !!document.querySelector('.cx-month .r85-ms');
    ACTIONS.r85CalMode(null, null, 'day'); const day = !!document.querySelector('.r85-day .r85-tl');
    const ks = [...document.querySelectorAll('.r85-b')].map(b=>b.className.match(/is-(\\w+)/)[1]);
    return {sw, day, work:ks.indexOf('work') >= 0, meal:ks.indexOf('meal') >= 0};`);
  check('Calendar has Month · Day; Day is a timeline with your work hours and lunch', cd.sw && cd.day && cd.work && cd.meal, cd);
  const rt = await ev(`ACTIONS.r85RoutineOpen(); ACTIONS.r85RAdd(null, null, 'Gym|habit|07:00|08:00'); const r = r85Routine()[0]; addSheetClose('r85RoutineSheet'); ui.r85Day = todayStr(); renderView();
    const b = document.querySelector('.r85-b.is-habit'); ACTIONS.r85Habit(null, null, todayStr()+'|'+r.id); const done = r85HabitDone(todayStr(), r.id); const after = document.querySelector('.r85-b.is-habit.is-done');
    return {n:r85Routine().length, title:r.title, block:!!b, done, after:!!after, streak:r85HabitStreak(r.id)};`);
  check('the routine: add Gym as a habit, it’s on the day, and you can check it off', rt.n===1 && rt.title==='Gym' && rt.block && rt.done && rt.after && rt.streak===1, rt);
  const pl = await ev(`const date = addDays(todayStr(), 1); ACTIONS.r85Slot(null, null, date+'|14:00'); document.getElementById('r85PlanTitle').value = 'Edit Coral reels'; ACTIONS.r85PlanLen(null, null, 120); ACTIONS.r85PlanSave();
    const p = r85PlanFor(date)[0]; ui.r85Day = date; renderView(); return {p, shown:!!document.querySelector('.r85-b.is-plan')};`);
  check('Plan tomorrow: tap 2 PM, name it, 2 hours, and it’s on the timeline', pl.p && pl.p.start==='14:00' && pl.p.end==='16:00' && pl.p.title==='Edit Coral reels' && pl.shown, pl);
  const hu = await ev(`const now = new Date(); const hm = String(now.getHours()).padStart(2, '0')+':'+String(now.getMinutes()).padStart(2, '0'); r85PlanFor(todayStr()).push({id:'pnow', title:'Call Mike', start:hm, end:r85Hm(r85Min(hm) + 30), remind:true});
    let shown = ''; const b = showToast; showToast = function(t){ shown = t; }; r85Remind(); const once = shown; shown = ''; r85Remind(); showToast = b; return {once, twice:shown};`);
  check('a planned block gives a heads-up when it starts (once)', /Call Mike/.test(hu.once) && !hu.twice, hu);
  const op = await ev(`const a = opRunTool('add_to_routine', {title:'Read', start:'21:30', end:'22:00', habit:true}); const b = opRunTool('plan_day', {start:'09:00', end:'11:00', title:'Shoot JJS'}); return {a, b, r:r85Routine().some(x=>x.title==='Read' && x.kind==='habit'), p:r85PlanFor(addDays(todayStr(), 1)).some(x=>x.title==='Shoot JJS')};`);
  check('Op can add to the routine and plan a day', op.r && op.p, op);

  // ---------- nudges ----------
  const nd = await ev(`r85Hour = function(){ return 11; }; const S = r85Seen(); delete S.nAt; delete S.off; ui.r85NShown = null; ui.view='today'; renderView();
    const c = document.querySelector('.r85-nudge'); const t = c ? c.textContent : ''; const k = ui.r85NShown;
    ACTIONS.r85NOff(null, null, k.split(':')[0]); const gone = !document.querySelector('.r85-nudge');
    state.focus.activeSession = {start:Date.now(), id:'x'}; ui.r85NShown = null; delete r85Seen().nAt; renderView(); const busy = !!document.querySelector('.r85-nudge'); state.focus.activeSession = null;
    r85Hour = function(){ return 23; }; delete r85Seen().nAt; renderView(); const late = !!document.querySelector('.r85-nudge');
    const kinds = r85Nudges().map(n=>n.k.split(':')[0]);
    return {shown:!!c, t, k, gone, busy, late, kinds};`);
  check('a quiet nudge on Today points at what you’ve left longest (journal, Inspiration, a task)', nd.shown && nd.kinds.indexOf('journal') >= 0 && nd.kinds.indexOf('insp') >= 0 && nd.kinds.indexOf('task') >= 0, nd);
  check('✕ hides it; never while you’re locked in, never at night, and at most every two hours', nd.gone && !nd.busy && !nd.late, nd);
  const nt = await ev(`r85Hour = function(){ return 11; }; let opened = false; const b = openLockSeq; openLockSeq = function(){ opened = true; }; ACTIONS.r85NTask(null, null, 't1'); openLockSeq = b; return {opened, staged:ui.stagedTaskId};`);
  check('the task nudge starts the first five minutes on it (Pomodoro, task staged)', nt.opened && nt.staged==='t1', nt);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 85');
})();
