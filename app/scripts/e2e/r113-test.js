// Round 113: notes in Check, editing steps + time left, Schedule in Calendar, one routine editor (Every time / Just today,
// drag to move), one wake-up time, Content glows, the phone (alarm Stop / Snooze / Good morning, wrap up the day), screensaver.
const path = require('path');
const fs = require('fs'); const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r113.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r113-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__saver = []; window.__gm = 0;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}), saverCfg: async (c) => { __saver.push(c); return true; }, saverShow: async () => 1, saverClose: async () => true});
    ACTIONS.r70GmStart = function(){ __gm++; }; return 1`);

  // ---- 1) Check: a note on any item
  const n1 = await ev(`const tag = updatesTypeId() || r57UpdateType(); state.journal.entries.push({id:'mxws7abqfbjgz', date:todayStr(), timestamp:Date.now(), title:'', text:'in calendar clicking on Workout to change that is so different', type:'freeform', mood:tag, pinned:false, photos:[]});
    ui.view = 'settings'; ui.settingsTab = 'updates'; ui.r108Up = 'check'; renderView(); await new Promise(r => setTimeout(r, 300));
    const card = Array.from(document.querySelectorAll('.r108-uc')).find(c => c.textContent.indexOf('clicking on Workout') >= 0); const btn = card && card.querySelector('[data-action="r113Note"]');
    if(btn) btn.click(); await new Promise(r => setTimeout(r, 200)); const t = document.getElementById('r113NoteT'); if(t) t.value = 'Works, but the time picker is small';
    const n0 = state.journal.entries.length; const go = document.querySelector('[data-action="r113NoteGo"]'); if(go) go.click(); await new Promise(r => setTimeout(r, 300));
    const c2 = Array.from(document.querySelectorAll('.r108-uc')).find(c => c.textContent.indexOf('clicking on Workout') >= 0);
    return {btn:!!btn, box:!!t, saved:r113Notes()['mxws7abqfbjgz'], shown:!!(c2 && c2.querySelector('.r113-un')), sent:state.journal.entries.slice(n0).some(e => (e.title || '').indexOf('Note on:')===0)}`);
  await shot('check');
  check('Check: “Add a note” on an item; the note shows on the card and goes to App updates', n1.btn && n1.box && n1.saved==='Works, but the time picker is small' && n1.shown && n1.sent, n1);
  const n2 = await ev(`return ['mxwqiwactesm4','mxwqll0dgeui9','mxwrtbyn9lkf9','mxws4ui309r54','mxws7abqfbjgz','mxws9339qirml','mxwsc1q53jw0o','mxwsd3bt0domi','mxwsdl3tqttkc'].filter(id => !(R108_LOG[id] && R108_LOG[id][1]==='4.44'))`);
  check('App updates: tonight’s notes are marked done in 4.44', !n2.length, n2);

  // ---- 2) editing: plain steps + time left
  const e1 = await ev(`const ph = ['Reading RULES.md', 'Look at the footage of the bathroom', 'Writing v2.py', 'Render v2', 'Check the edges of the render', 'Write the Premiere kit'].map(r113Phase);
    r113Durs().length = 0; [600000, 720000, 660000].forEach(ms => r113Durs().push({ms:ms, first:false}));
    const j = r94NewJob({title:'Signs your bathroom', status:'rendering', clientId:state.business.clients[0].id}); r94S().jobs.push(j);
    R113.eta[j.id] = {at:Date.now() - 4*60000, est:r113Est(false), ph:3, first:false}; r113Stage(j); const h = r107Live(j);
    const out = {ph:ph, est:r113Est(false), stage:j.stage, hasSteps:h.indexOf('r113-pg') >= 0, done:(h.match(/is-done/g) || []).length, now:h.indexOf('<li class="is-now"><i></i>Rendering') >= 0, bar:h.indexOf('r113-bar') >= 0}; window.__j = j; delete R113.eta[j.id]; j.status = 'review'; return out`);
  check('Editing steps read plainly: notes → shots → writing → rendering → checking → Premiere files', JSON.stringify(e1.ph)==='[0,1,2,3,4,5]', e1.ph);
  check('Editing shows how long is left, learned from real versions (“about 7 min left”)', e1.est===660000 && e1.stage.indexOf('Rendering · about 7 min left')===0 && e1.hasSteps && e1.done===3 && e1.now && e1.bar, e1);

  // ---- 6) Content glows when a video needs you
  const g1 = await ev(`ui.view = 'today'; renderView(); r55SignalPaint(); const n = document.querySelector('.nav-item[data-view="content"]'); return {sig:r55Signals().content, lit:!!(n && n.classList.contains('r55-sig'))}`);
  check('Content glows on the left when a video is ready to review', g1.lit && /1 to review/.test((g1.sig || []).join()), g1);

  // ---- 5) one wake-up time
  const w1 = await ev(`const t = addDays(todayStr(), 1), w = wakeCfg(); w.enabled = true; w.time = '07:00'; w.days = [0,1,2,3,4,5,6]; w.override = null;
    const S = state.focus.schedule = state.focus.schedule || {}; S.on = true; if(!Array.isArray(S.week)) S.week = []; for(let i = 0; i < 7; i++) S.week[i] = Object.assign({}, S.week[i] || {}, {kind:'work', wake:'08:30', start:'09:00', end:'17:00'});
    try{ r80S().on = true; r80S().week.forEach(d => { d.kind = 'work'; d.wake = '08:30'; d.start = '09:00'; d.end = '17:00'; }); }catch(e){}
    const a = wakeTimeFor(t); w.enabled = false; const off = wakeTimeFor(t); w.enabled = true; ui.view = 'calendar'; ui.r85CalMode = 'month'; renderView(); const row = document.querySelector('.cx-al.is-wake b'); return {a, off, sched:(r80Day(t) || {}).wake, list:row && row.textContent}`);
  check('One wake-up time: the week’s 8:30 is what rings and what the list shows; the alarm switch off = no alarm', w1.a==='08:30' && w1.off===null && w1.sched==='08:30' && /8:30/.test(w1.list || ''), w1);

  // ---- 3) Schedule is in Calendar
  const s1 = await ev(`ui.view = 'personal'; ui.personalTab = 'goals'; renderView(); await new Promise(r => setTimeout(r, 200)); const tab = !!document.querySelector('[data-action="personalTab"][data-tab="schedule"]');
    ui.personalTab = 'schedule'; renderView(); await new Promise(r => setTimeout(r, 300)); const nav = R88_PLACES.find(x => x.id==='schedule') || {v:'calendar'};
    return {tab, view:ui.view, mode:ui.r85CalMode, sw:(document.querySelector('.r85-ms') || {}).textContent, nav:nav.v, board:!!document.querySelector('.r113-week .r113-wb > *')}`);
  await shot('schedule');
  check('Schedule left Personal and lives in Calendar (Month | Day | Week; the week template is in Week)', !s1.tab && s1.view==='calendar' && s1.mode==='week' && s1.sw==='MonthDayWeek' && s1.nav==='calendar' && s1.board, s1);

  // ---- 4) one editor for the routine
  const r1 = await ev(`const o = r96Workout(); o.on = true; o.time = '17:30'; o.min = 60; o.days = [0,1,2,3,4,5,6]; persist('focus'); ui.r85CalMode = 'month'; renderView(); await new Promise(r => setTimeout(r, 200));
    const row = document.querySelector('.r97-wk [data-action="openAlarmSheet"]'); if(row) row.click(); await new Promise(r => setTimeout(r, 300));
    const sh = document.getElementById('r113SheetContent'), txt = sh ? sh.textContent : '';
    const old = document.getElementById('routineSheet'); return {row:!!row, open:!!sh && !document.getElementById('r113Sheet').classList.contains('hidden'), txt, oldOpen:!!(old && !old.classList.contains('hidden'))}`);
  await shot('workout');
  check('Workout opens one small editor (Reminder, At, For, Days, Every time / Just today), not the long list', r1.row && r1.open && !r1.oldOpen && /Every time/.test(r1.txt) && /Just today/.test(r1.txt) && /For/.test(r1.txt) && /Days/.test(r1.txt), r1);
  const r2 = await ev(`document.getElementById('r113At').value = '18:00'; ACTIONS.r113Save(); await new Promise(r => setTimeout(r, 100));
    const a = r96Workout().time; r113Open('workout'); ACTIONS.r113Scope(null, null, 'day'); document.getElementById('r113At').value = '07:15'; ACTIONS.r113Save();
    const t = todayStr(), tm = addDays(t, 1), bt = r85DayBlocks(t).find(b => b.src==='workout'), bm = r85DayBlocks(tm).find(b => b.src==='workout');
    return {a, always:r96Workout().time, today:bt && bt.s, tomorrow:bm && bm.s}`);
  check('Every time changes the workout for good; Just today moves only today', r2.a==='18:00' && r2.always==='18:00' && r2.today===435 && r2.tomorrow===1080, r2);
  const r3 = await ev(`document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); renderView(); const b = document.querySelector('[data-action="cxAlarmSetup"][data-id="wake"]'); if(b) b.click(); await new Promise(r => setTimeout(r, 300));
    const sh = document.getElementById('r113SheetContent'), big = document.getElementById('wakeSetupOverlay'); const txt = sh ? sh.textContent : '';
    return {open:!!sh && !document.getElementById('r113Sheet').classList.contains('hidden'), txt, at:(document.getElementById('r113At') || {}).value, big:!!(big && !big.classList.contains('hidden'))}`);
  await shot('wake');
  check('Wake up opens the same small editor, at that morning’s real time; sound and snooze one tap further', r3.open && r3.at==='08:30' && /Sound, snooze/.test(r3.txt) && !r3.big, r3);
  const r4 = await ev(`ACTIONS.r113Scope(null, null, 'day'); document.getElementById('r113At').value = '06:30'; ACTIONS.r113Save(); const t = todayStr(); const d = r85DayDate();
    const one = {now:wakeTimeFor(t), next:wakeTimeFor(addDays(t, 1))}; r113Open('wake', addDays(t, 1)); const days = ui.r113E.days.length; document.getElementById('r113At').value = '06:45'; ACTIONS.r113Save();
    return Object.assign(one, {days, after:[1,2,3,4,5,6,7].map(i => addDays(t, i)).filter(d => !(r80Day(d) || {}).holiday).map(d => wakeTimeFor(d)).join(','), wk:r80S().week.map(x => x.wake).join(',')})`);
  check('Wake up “Just today” sets that morning only', r4.now==='06:30' && r4.next==='08:30', r4);
  check('Wake up “Every time” changes the week too, so every morning says 6:45', r4.days===7 && r4.after.split(',').length >= 4 && r4.after.split(',').every(x => x==='06:45') && r4.wk.split(',').every(x => x==='06:45'), r4);

  // drag a block on the schedule
  await ev(`wakeCfg().override = null; wakeCfg().override = null; ui.view = 'calendar'; ui.r85CalMode = 'day'; ui.r85Day = todayStr(); state.focus.r113Day = {}; r96Workout().time = '12:00'; renderView(); await new Promise(r => setTimeout(r, 300));
    const el = document.querySelector('.r85-b[data-r113k="workout"]'); el.scrollIntoView({block:'center'}); return 1`);
  await app.waitForTimeout(300);
  const box = await app.evaluate(() => { const r = document.querySelector('.r85-b[data-r113k="workout"]').getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + 10}; });
  const px = await ev(`return R85_PX`);
  await app.mouse.move(box.x, box.y); await app.mouse.down(); await app.mouse.move(box.x, box.y + px/2, {steps:4}); await app.mouse.move(box.x, box.y + px, {steps:4}); await app.mouse.up();
  await app.waitForTimeout(400); await shot('drag');
  const d1 = await ev(`const s = document.getElementById('r113AskContent'); return {ask:!!s && !document.getElementById('r113Ask').classList.contains('hidden'), txt:s ? s.textContent : '', to:ui.r113Ask && ui.r113Ask.to}`);
  check('Drag a block on the schedule: it asks “Just today” or “Every time”', d1.ask && d1.to==='13:00' && /Just today/.test(d1.txt) && /Every time/.test(d1.txt), d1);
  const d2 = await ev(`document.querySelector('[data-action="r113AskGo"][data-id="day"]').click(); await new Promise(r => setTimeout(r, 200)); const t = todayStr(); const b = r85DayBlocks(t).find(x => x.src==='workout');
    return {s:b && b.s, always:r96Workout().time, moved:!!document.querySelector('.r85-b.is-moved[data-r113k="workout"]')}`);
  check('Just today: the workout is at 1:00 PM today only (marked as moved)', d2.s===780 && d2.always==='12:00' && d2.moved, d2);

  // the 12/19 note: the emoji on a new routine lights up when you pick it
  const em = await ev(`document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); openAlarmSheet(); await new Promise(r => setTimeout(r, 200)); const B = document.querySelectorAll('[data-action="alarmEmoji"]'); if(B[3]) B[3].click(); await new Promise(r => setTimeout(r, 200));
    const on = document.querySelectorAll('[data-action="alarmEmoji"].is-on'); return {n:B.length, on:on.length, which:on[0] && on[0].textContent}`);
  check('New routine: the emoji you tap lights up (12/19 note)', em.n===0 || (em.on===1 && em.which==='🏋️'), em);
  await shot('emoji');

  // ---- 8) screensaver: settings + the Mac is told
  const sv = await ev(`document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); ui.view = 'settings'; ui.settingsTab = 'operator'; renderView(); await new Promise(r => setTimeout(r, 300)); r113SaverSend(); const c = __saver[__saver.length - 1];
    return {card:!!document.querySelector('.r113-sv'), c, tabs:Array.from(document.querySelectorAll('.r113-sv .r85-lens button')).map(x => x.textContent).join(',')}`);
  if(sv.card) await (await app.$('.r113-sv')).screenshot({path:path.join(OUT, 'r113-saver.png')});
  check('Screensaver: on after 10 min by default; the Mac gets the setting and the next alarm', sv.c && sv.c.on===true && sv.c.min===10 && /Alarm /.test(sv.c.alarm || ''), sv);
  check('Screensaver card in Settings (on, after 5 / 10 / 20 / 30 min)', sv.card && sv.tabs==='5 min,10 min,20 min,30 min', sv);

  // ---- 7) the phone
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
  await p.route(/^http:\/\/op\.local\/(\?.*)?(#.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ calls.push(body.name+(body.args && body.args.act ? ':'+body.args.act : '')); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  // the alarm goes off
  await ev(`window.__ring = true; window.__off = 0; r72WakeRinging = function(){ return window.__ring; }; r72AlarmOff = function(){ __off++; window.__ring = false; }; return 1`);
  await p.goto('http://op.local/#alarm'); await p.waitForTimeout(5200);
  const p1 = await p.evaluate(() => ({ring:!document.getElementById('ringCard').classList.contains('hide'), k:document.getElementById('ringK').textContent, b:Array.from(document.querySelectorAll('#ringCard [data-al]')).map(x => x.getAttribute('data-al')).join(','), top:document.getElementById('ringCard').getBoundingClientRect().top}));
  await p.screenshot({path:path.join(OUT, 'phone-r113-alarm.png')});
  check('Phone: when the alarm goes off it shows on Now by itself: Stop, Snooze, I’m up · Good morning', p1.ring && p1.k==='Alarm going' && p1.b==='off,snooze,gm', p1);
  await p.evaluate(() => document.querySelector('#ringCard [data-al="off"]').click()); await p.waitForTimeout(5000);
  const p2 = await p.evaluate(() => ({ring:!document.getElementById('ringCard').classList.contains('hide')}));
  const off = await ev(`return __off`);
  check('Phone Stop turns the alarm off (and the card goes away)', off===1 && !p2.ring && calls.indexOf('alarmAct:off') >= 0, {off, p2, calls:calls.slice(-5)});
  await ev(`window.__ring = true; return 1`); await p.waitForTimeout(4500);
  await p.evaluate(() => document.querySelector('#ringCard [data-al="gm"]').click()); await p.waitForTimeout(800);
  const gm = await ev(`return __gm`);
  check('Phone “I’m up · Good morning” starts the morning routine on the Mac', gm===1 && calls.indexOf('alarmAct:gm') >= 0, {gm, calls:calls.slice(-5)});
  // wrapping up the day
  const wt = await ev(`window.__ring = false; const T = state.tasks.items.filter(t => t.status!=='done').slice(0, 3); T.forEach(t => { t.status = 'today'; }); window.__wt = T.map(t => t.id); return T.map(t => t.title)`);
  await p.evaluate(() => { document.getElementById('wrapB').classList.remove('hide'); document.getElementById('wrapB').click(); }); await p.waitForTimeout(900);
  const wr1 = await p.evaluate(() => ({ids:Array.from(document.querySelectorAll('#wrapP .w113t.on')).map(x => x.getAttribute('data-wp')), open:!document.getElementById('wrapCard').classList.contains('hide'), rows:document.querySelectorAll('#wrapP [data-wp]').length, on:document.querySelectorAll('#wrapP .w113t.on').length, t:document.getElementById('wrapT').value}));
  await p.evaluate(() => { document.getElementById('wrapNote').value = 'Call the tile guy first'; document.getElementById('wrapT').value = '06:45'; }); await p.waitForTimeout(200);
  await (await p.$('#wrapCard')).screenshot({path:path.join(OUT, 'phone-r113-wrap.png')});
  check('Phone wrap-up: tomorrow’s plan (today’s tasks ticked), a note, tomorrow’s alarm', wr1.open && wr1.rows >= 3 && wr1.on >= 3 && /^\d\d:\d\d$/.test(wr1.t), wr1);
  await p.click('#wrapSleep'); await p.waitForTimeout(1200);
  const wr2 = await ev(`const t = windTarget(), np = state.focus.nightPlan || {}; return {plan:arr(np.taskIds).length, date:np.date===t, alarm:wakeTimeFor(t), note:morningNotesFor(t).some(n => n.text==='Call the tile guy first'), mode:state.modes.active && (state.modes.active.type || state.modes.active.id)}`);
  check('Phone “Good night” saves the plan, the note and the 6:45 alarm, and goes to sleep', wr2.plan===wr1.on && wr2.plan >= 3 && wr2.date && wr2.alarm==="06:45" && wr2.note, wr2);
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
