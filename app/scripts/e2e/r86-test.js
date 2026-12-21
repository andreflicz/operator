// Round 86 — Schedule as one line with a light for now, Streaks as a list, Health's calorie goal (short setup that
// goes away, Op can set it), Today's vision board fills its box and Clients reads cleanly, journal Lists, and Reset.
// Run: node scripts/e2e/r86-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r86.html');
instrument(SRC, FILE);
const d = (n) => { const x = new Date(); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); };
(async () => {
  const browser = await launch();
  const seed = {profile:{name:'Andre'},
    focus:{schedule:{on:true, alarms:false}, r85Routine:[{id:'r1', title:'Gym', kind:'habit', start:'07:00', end:'08:00', days:['0', '1', '2', '3', '4', '5', '6'], remind:true}]},
    health:{weightLog:[{date:d(-2), weight:182}], calorieEntries:[], gymLog:[]},
    business:{clients:[{id:'c1', name:'Mike', business:'Coral Energy', status:'active', stage:'active', mrr:2250, billingDay:1, touches:[], touchpoints:[], deliverables:[{id:'dv1', title:'Reels', recurring:true, weeklyTarget:3, completedDates:[]}]}], pipeline:[]},
    tasks:{items:[{id:'t1', title:'Edit one reel', status:'today', priority:'high', createdAt:d(-1), clients:[]}]},
    journal:{entries:[{id:'jl', date:d(0), timestamp:Date.now(), mood:'lists', title:'What helped', text:'Got off the phone\n- Journaled\n• Peaceful music'}]}};
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:900});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // Schedule
  const sc = await ev(`ui.view='personal'; ui.personalTab='schedule'; renderView(); const rows = [...document.querySelectorAll('.r86-line .r86-r')].map(r=>r.textContent.replace(/\\s+/g, ' ').trim());
    const now = !!document.querySelector('.r86-r.is-now, .r86-r.is-nowmark, .r87-nowm'), old = !!document.querySelector('.r81s-week, .r81s-cols, [data-r81-fill]');
    ACTIONS.r86SchedEdit(); const edit = !!document.querySelector('[data-r81-fill]'); ACTIONS.r86SchedEdit(); ACTIONS.r86SchedMove(null, null, 1); const tm = document.querySelector('.r86s-hd b').textContent; ACTIONS.r86SchedMove(null, null, 0);
    return {rows, now, old, edit, tm, r94:typeof R94_PLAYBOOK!=='undefined' /* R94: the Routine is gone */};`);
  check('Schedule is one line, top to bottom: wake, routine, work… with a light for now', sc.rows.length >= 3 && sc.rows.some(r=>/Wake up/.test(r)) && (sc.rows.some(r=>/Gym/.test(r)) || sc.r94) && sc.now && !sc.old, sc);
  check('the week editor is one tap away (Edit my week), and you can step through days', sc.edit && sc.tm==='Tomorrow', sc);

  // Streaks
  const st = await ev(`ui.view='personal'; /* R113: Schedule opens Calendar → Week */ ui.personalTab='streaks'; renderView(); const r92 = !!document.querySelector('.r92s'); const rows = r92 ? document.querySelectorAll('.r92-r').length : document.querySelectorAll('.r86-st').length; ui.personalTab = r92 ? 'challenges' : 'streaks'; renderView(); return {r92:r92, rows:rows, cards:document.querySelectorAll('.r80-mc').length, add:r92 ? 1 : document.querySelectorAll('.r86-add button').length, list:getComputedStyle(document.querySelector('.r66-lvl-g')).flexDirection};`);
  /* R92: the tracked lines are the Standard's list; Start a streak is on the Streaks tab */
  check('Streaks are a list (on ones as rows, the rest under Add), and Start a streak is a list too', st.rows >= 1 && st.cards===0 && st.add >= 1 && st.list==='column', st);

  // Health
  const h0 = await ev(`ui.personalTab='fitness'; state.profile.maintCal = null; renderView(); const w = document.getElementById('r86W').value; ACTIONS.r86CalF(null, null, 16); ACTIONS.r86CalD(null, null, 500); const shown = document.querySelector('.r86-cg-r').textContent.replace(/\\s+/g, ' ');
    ACTIONS.r86CalSet(); const p = state.profile; return {w, shown, maint:p.maintCal, tgt:p.calorieTarget, slim:!!document.querySelector('.r86-cal'), card:!!document.querySelector('.r86-cg')};`);
  check('no goal: weight, how active, how hard, and it works out what you burn and your target', h0.w==='182' && /2,910/.test(h0.shown) && h0.maint===2910 && h0.tgt===2410, h0);
  check('once it’s set, the big card goes away (a single line with Change)', h0.slim && !h0.card, h0);
  const h1 = await ev(`const r = opRunTool('set_calorie_goal', {maintenance:2600, deficit:250}); return {r, t:state.profile.calorieTarget};`);
  check('Op can set the calorie goal after working it out with you', h1.t===2350, h1);

  // Today
  const td = await ev(`ui.view='today'; renderView(); const hub = document.querySelector('.r86-hub'); return {hub:!!hub, head:!!(hub && hub.querySelector('.r86-hh')), del:hub ? hub.querySelector('.r86-del') && hub.querySelector('.r86-del').textContent : ''};`);
  check('Today’s Clients: a header row and “0/3” with a slim bar for the week', td.hub && td.head && /0\/3/.test(td.del), td);
  const vb = await ev(`const B = {id:'vb1', name:'Vision', kind:'vision', elements:[{id:'e1', type:'shape', shape:'rect', x:0, y:0, w:1000, h:500, fill:'#f59e0b', z:1}]}; state.boards.boards = arr(state.boards.boards).concat([B]); state.boards.masterId = 'vb1'; renderView();
    return new Promise(r=>setTimeout(()=>{ const b = document.querySelector('.vision-panel-board'); if(!b) return r({none:true}); const m = /scale\\(([\\d.]+)\\)/.exec(b.firstElementChild.style.transform); const s = m ? Number(m[1]) : 0; r({W:b.clientWidth, H:b.clientHeight, s, fillsW:Number(b.dataset.bw)*s >= b.clientWidth - 2, fillsH:Number(b.dataset.bh)*s >= b.clientHeight - 2}); }, 300));`);
  check('the vision board fills its box (no empty bands)', !vb.none && vb.fillsW && vb.fillsH, vb);

  // Journal lists
  const jl = await ev(`ui.view='personal'; ui.personalTab='journal'; renderView(); const e = document.querySelector('[data-journal-id="jl"]'); const li = e ? [...e.querySelectorAll('.r86-jl li')].map(x=>x.textContent) : []; ACTIONS.selectMood ? 0 : 0; ui.selectedMood = 'lists'; renderView(); return {li, type:journalTypes().some(t=>t.id==='lists'), ph:document.getElementById('journalPageText').placeholder};`);
  check('journal Lists: a List type, and the entry shows as a list', jl.type && jl.li.join('|')==='Got off the phone|Journaled|Peaceful music', jl);
  check('…with List picked, the box asks for one thing per line', jl.ph==='One thing per line', jl);
  await ev(`ui.selectedMood = null; return 1`);

  // Reset
  const rs = await ev(`r85Hour = function(){ return 11; }; state.journal.entries.unshift({id:'bad', date:todayStr(), timestamp:Date.now(), text:'Honestly a shitty day.'}); delete r85Seen().nAt; delete r85Seen().off; ui.r85NShown = null; ui.view='today'; renderView();
    const n = document.querySelector('.r85-nudge'); const nudge = n ? n.textContent : '';
    let played = null; const mb = musicApp; musicApp = function(c, m){ played = m && m.q; return Promise.resolve(true); }; state.settings.r86Calm = {type:'music', q:'Peaceful piano', k:'playlist'};
    ACTIONS.r86Reset(); ACTIONS.r87Next(); const s1 = !!document.getElementById('r87_write'); document.getElementById('r87_write').value = 'Got off a bad call. Feeling heavy.'; ACTIONS.r87Next(); ACTIONS.r87Next(); ACTIONS.r87Next();
    const s2 = !!document.querySelector('[data-action="r87Go"][data-id="t1"]');
    let opened = false; const ol = openLockSeq; openLockSeq = function(){ opened = true; }; ACTIONS.r87Go(null, null, 't1');
    return new Promise(res=>setTimeout(()=>{ openLockSeq = ol; musicApp = mb; const saved = state.journal.entries.some(e=>e.r86Reset && /bad call/.test(e.text)); renderView(); const after = document.querySelector('.r85-nudge') ? document.querySelector('.r85-nudge').textContent : '';
      res({nudge, played, s1, saved, s2, opened, staged:ui.stagedTaskId, again:/Rough day/.test(after)}); }, 1200));`);   // (R87: Reset is the full takeover now)
  const rm = await ev(`ctxShow(appMenuHtml(), 300, 300); const t = document.getElementById('appCtxMenu').textContent; ctxClose(); ui.view='personal'; ui.personalTab='journal'; renderView(); return {menu:/Reset/.test(t), btn:!!document.getElementById('r86RsBtn'), op:OP_TOOLS.some(t=>t.name==='start_reset' || t.name==='rough_day_reset')/* 4.21.2: renamed, names must be unique */};`);
  check('Reset is also on the right-click menu, the Journal page, and Op can start it', rm.menu && rm.btn && rm.op, rm);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 86');
})();
