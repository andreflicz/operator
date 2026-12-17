// Round 87 — Streaks without Your rules; Before you say yes; Schedule wake-up → bed; meals as their own alarms;
// XP opens on Progress; sub-tabs (the row collapses to the picked tab, its sub-tabs on the right); Reset (full takeover).
// Run: node scripts/e2e/r87-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r87.html');
instrument(SRC, FILE);
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = {profile:{name:'Andre', bedtime:'23:30'},
    focus:{schedule:{on:true, alarms:false}, work:{enabled:true, start:'09:00', end:'17:00', days:[0, 1, 2, 3, 4, 5, 6], lunch:'12:15', lunchMin:40, lunchOn:true},
      r85Routine:[{id:'r1', title:'Gym', kind:'habit', start:'07:00', end:'08:00', days:['0', '1', '2', '3', '4', '5', '6'], remind:true}, {id:'r2', title:'Dinner', kind:'meal', start:'19:30', end:'20:15', days:['1', '2', '3'], remind:true}],
      motivations:{toward:[{text:'Build the agency'}], away:[{text:'Staying stuck'}]}},
    tasks:{items:[{id:'t1', title:'Edit one reel', status:'today', priority:'high', createdAt:d(-1), clients:[]}]}};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:900});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // Streaks
  const st = await ev(`ui.view='personal'; ui.personalTab='streaks'; renderView(); const t = document.getElementById('viewRoot').textContent; return {rules:/Your rules/.test(t), social:/Social nights/.test(t), ask:/Before you say yes/.test(t), old:/Should I say yes/.test(t), cap:r81S().social};`);
  check('Streaks: no more “Your rules” or social-nights cap', !st.rules && !st.social && st.cap===7, st);
  const ak = await ev(`document.getElementById('r80AskWhat').value = 'Dinner with Jay'; ACTIONS.r80AskKind(null, null, 'date'); document.getElementById('r80AskTime').value = '19:00'; ACTIONS.r80AskGo(); const r = document.querySelector('.r87a-r'); return {title:!!document.querySelector('.r87a-h'), verdict:r ? r.querySelector('b').textContent : '', why:r ? r.querySelector('.r87a-v span').textContent : ''};`);
  check('“Before you say yes” (renamed, redone) gives a clear verdict', st.ask && !st.old && ak.title && /Go for it|Not this one/.test(ak.verdict) && !/of \\d+ this week/.test(ak.why), ak);

  // Meals
  const ml = await ev(`const M = r87Meals(), w = workCfg(); return {lunch:M.lunch, dinner:M.dinner, workLunch:w.lunchOn, routine:r85Routine().map(r=>r.title), presets:R85_PRESETS.map(p=>p[0])};`);
  check('Lunch moved out of Work hours into its own alarm (same time and length)', ml.lunch.time==='12:15' && ml.lunch.min===40 && ml.lunch.on && ml.workLunch===false, ml);
  check('…a routine “Dinner” became the Dinner alarm; no Lunch preset in the routine (no doubles)', ml.dinner.on && ml.dinner.time==='19:30' && ml.routine.indexOf('Dinner') < 0 && ml.presets.indexOf('Lunch') < 0, ml);
  const mc = await ev(`ui.view='calendar'; ui.r85CalMode='month'; renderView(); const al = [...document.querySelectorAll('.r87-al small')].map(x=>x.textContent); ACTIONS.r87MealOn(null, null, 'breakfast'); const on = r87Meals().breakfast.on; ACTIONS.r87MealOpen(null, null, 'breakfast'); const sheet = !!document.querySelector('[data-r87-meal="time:breakfast"]'); addSheetClose('r87MealSheet');
    const ws = workSetupHtml(); return {al, on, sheet, workHasLunch:/data-work="lunch"/.test(ws), moved:/Lunch is its own alarm/.test(ws)};`);
  check('Calendar → Alarms shows Breakfast, Lunch, Dinner, each with a switch and its own setup', mc.al.join(',')==='Breakfast,Lunch,Dinner' && mc.on && mc.sheet, mc);
  check('Work hours no longer set a lunch', !mc.workHasLunch && mc.moved, mc);
  const md = await ev(`const b = r85DayBlocks(todayStr()).filter(x=>x.k==='meal').map(x=>x.title); const now = new Date(); const hm = String(now.getHours()).padStart(2, '0')+':'+String(now.getMinutes()).padStart(2, '0'); const M = r87Meals(); M.breakfast.time = hm; M.breakfast.days = [0, 1, 2, 3, 4, 5, 6]; return {b, ph:typeof r87MealNow==='function' && !!r87MealNow()};`);
  check('meals are on the day (Schedule and Calendar → Day), and Op leaves you alone while you eat', md.b.indexOf('Lunch') >= 0 && md.b.indexOf('Breakfast') >= 0 && md.ph, md);

  // Schedule
  const sc = await ev(`ui.view='personal'; ui.personalTab='schedule'; ui.r86SchedDay = null; renderView(); const rows = [...document.querySelectorAll('.r87-line .r86-r')]; const hs = rows.map(r=>r.getBoundingClientRect().height); const first = rows[0] && rows[0].textContent, last = rows[rows.length - 1] && rows[rows.length - 1].textContent;
    const total = rows.length ? rows[rows.length - 1].getBoundingClientRect().bottom - rows[0].getBoundingClientRect().top : 0; return {n:rows.length, first, last, total, varied:new Set(hs.map(Math.round)).size > 2};`);
  check('Schedule uses the page: wake-up at the top, bed at the bottom, gaps as long as the time between', /Wake up/.test(sc.first) && /Bed/.test(sc.last) && sc.total > 520 && sc.varied, sc);

  // XP
  const xp = await ev(`ui.r76XpTab = undefined; ui.personalTab='goals'; renderView(); document.querySelector('[data-action="personalTab"][data-tab="xp"]').click(); const btns = [...document.querySelectorAll('.r76x-tabs button')].map(b=>b.dataset.id); return {tab:ui.r76XpTab, order:btns.slice(0, 2).join(',')};`);
  check('XP opens on Progress, and Progress is on the left', xp.tab==='progress' && xp.order==='progress,quests', xp);

  // Sub-tabs
  const sb = await ev(`ui.r87TF = {}; ui.personalTab='goals'; renderView(); const row = document.querySelector('.r87-tabs'); const before = row.classList.contains('r87-focus');
    document.querySelector('[data-action="personalTab"][data-tab="fitness"]').click(); const r2 = document.querySelector('.r87-tabs'); const focus = r2.classList.contains('r87-focus');
    const vis = [...r2.querySelectorAll(':scope > .tab')].filter(t=>getComputedStyle(t).maxWidth!=='0px').map(t=>t.textContent.trim());
    const subs = [...r2.querySelectorAll('.r87-subs [data-action]')].map(b=>b.textContent.trim()), lifted = !!document.querySelector('#viewRoot .sub-pills.r87-lifted');
    r2.querySelector('.r87-subs [data-action="healthSub"][data-id="body"], .r87-subs [data-action="healthSub"]:nth-child(2)').click(); const sub = ui.healthSub || ui.fitnessSub || '';
    const all = !!document.querySelector('.r87-tabs.r87-focus > .r87-all'); ACTIONS.r87TabsAll(); const back = !document.querySelector('.r87-tabs').classList.contains('r87-focus');
    return {before, focus, vis, subs, lifted, all, back, sub};`);
  check('pick a tab: the others slide away, it moves left, its sub-tabs line up on the right', !sb.before && sb.focus && sb.vis.length===1 && sb.vis[0]==='Health' && sb.subs.join('|')==='Overview|Weight & fuel|Training' && sb.lifted, sb);
  check('…the sub-tabs work from there, and ☰ brings every tab back', sb.all && sb.back, sb);
  const sj = await ev(`ui.r87TF = {personal:true}; ui.personalTab='journal'; renderView(); return {subs:[...document.querySelectorAll('.r87-subs [data-action]')].map(b=>b.textContent.trim()).slice(0, 3)};`);
  check('…same for Journal (Entries · Boards · …)', sj.subs[0]==='Entries', sj);

  // Reset
  const rs = await ev(`let played = null, imm = null, calm = null; const mb = musicApp; musicApp = function(c, m){ if(m) played = m.q; return Promise.resolve(true); };
    window.operatorApp = Object.assign(window.operatorApp || {}, {immersive:function(on){ imm = on; return Promise.resolve(true); }, calmOpen:function(p){ calm = p; return Promise.resolve(1); }, calmClose:function(){ calm = 'closed'; return Promise.resolve(true); }});
    state.settings.r86Calm = {type:'music', q:'Peaceful Piano', k:'playlist'};
    ui.view='today'; renderView(); const pill = document.querySelector('.r87-tp'); pill.click();
    const c = document.getElementById('r87Calm'), steps = [];
    steps.push(!!c.querySelector('.r87-orb')); ACTIONS.r87Next();
    document.getElementById('r87_write').value = 'A rough call.'; steps.push(!!document.getElementById('r87_write')); ACTIONS.r87Next();
    document.getElementById('r87_way').value = 'Tired'; document.getElementById('r87_ctrl').value = 'One reel'; ACTIONS.r87Next();
    const why = c.textContent.indexOf('Build the agency') >= 0; document.getElementById('r87_remind').value = 'One bad day doesn’t undo the work.'; ACTIONS.r87Next();
    const one = !!c.querySelector('[data-action="r87Go"][data-id="t1"]');
    let opened = false; const ol = openLockSeq; openLockSeq = function(){ opened = true; }; ACTIONS.r87Go(null, null, 't1');
    return new Promise(r=>setTimeout(()=>{ openLockSeq = ol; musicApp = mb; const e = state.journal.entries.find(x=>x.r86Reset); renderView();
      r({pill:!!pill, played, imm, lines:calm && calm.lines ? calm.lines.length : calm, steps, why, one, opened, gone:!document.getElementById('r87Calm'), entry:e ? e.text : '', remind:(document.querySelector('.r87-tr') || {}).textContent || ''}); }, 1200));`);
  check('Reset is on Today; it takes over (full screen, other screens go calm) and your calm music plays', rs.pill && rs.played==='Peaceful Piano' && rs.imm===false && (rs.lines==='closed' || rs.lines >= 1), rs);
  check('…breathe, get it out, make sense of it, remember (your why), one small thing', rs.steps.every(Boolean) && rs.why && rs.one && rs.opened && rs.gone, rs);
  check('…it saves as one journal entry, and the line you told yourself shows on Today', /A rough call/.test(rs.entry) && /(In my control: |in your control\?\n)One reel/.test(rs.entry) && /(Reminder to myself|Something to tell yourself)/.test(rs.entry)/* R88: saved as questions and answers */ && (/One bad day/.test(rs.remind) || !rs.remind)/* R89: no line under Reset on Today */, rs);
  const se = await ev(`ui.view='settings'; ui.settingsTab='reset'; renderView(); const t = document.getElementById('viewRoot').textContent; const esc = (function(){ ACTIONS.r86Reset(); document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true})); return true; })();
    return new Promise(r=>setTimeout(()=>r({music:/Calm music/.test(t), screens:/Cover all my screens/.test(t), esc:!document.getElementById('r87Calm')}), 900));`);
  check('Settings → Reset: calm music, cover all screens, breathing, vision board; Esc leaves Reset', se.music && se.screens && se.esc, se);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 87');
})();
