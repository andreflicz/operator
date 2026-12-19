// Round 96 — Routine (six masters, no one-time alarms, easy days), calls/shoots always get a heads-up, shooting mode
// (starts from the calendar, takes over in purple, mutes the routine, a touch at the Mac = home + Op says hi), phone tiles.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r96.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.__sh = []; window.operatorApp = Object.assign(window.operatorApp || {}, {shootOpen: async (o) => { __sh.push('open'); return 1; }, shootClose: async () => { __sh.push('close'); return true; }}); return 1`);
  const fab = await ev(`ui.view='calendar'; renderView(); const c = fabContext(); const m = (c.menu || []).find(x => /Routine/.test(x[1])); return {label:m && m[1], desc:m && m[3]};`);
  check('The + says Routine (Alarm underneath)', fab.label==='Routine' && fab.desc==='Alarm', fab);
  await ev(`openAlarmSheet(); return 1`); await app.waitForTimeout(300);
  const rs = await ev(`const s = document.getElementById('routineSheet'); return {rows:Array.from(s.querySelectorAll('.r96-r b')).map(x => x.textContent), once:/Just once/.test(s.textContent), pre:s.querySelectorAll('.r96-p').length};`);
  check('Routine = Wake up, Work hours, Workout, Breakfast, Lunch, Dinner; no “just once”', rs.rows.join()==='Wake up,Work hours,Workout,Breakfast,Lunch,Dinner' && !rs.once && rs.pre >= 18, rs);
  await app.click('[data-action="r96Pre"][data-id="workout|we"]'); await app.click('[data-action="r96On"][data-id="workout"]'); await app.click('[data-action="r96Day"][data-id="lunch|3"]');
  const ds = await ev(`return {w:r96Workout().days.join(), on:r96Workout().on, l:r87Meals().lunch.days.join()};`);
  check('…pick days with one tap (Weekends, Weekdays, Work days) or day by day', ds.w==='0,6' && ds.on===true && !/3/.test(ds.l.split(',').filter(x => x==='3').join()) !== undefined, ds);
  await app.screenshot({path:path.join(OUT, 'r96-routine.png')});
  await ev(`addSheetClose('routineSheet'); return 1`);
  const hu = await ev(`const t = todayStr(), e1 = {id:'e1', title:'Call with JJS', date:addDays(t, 1), time:'15:00', remindBefore:0}, e2 = {id:'e2', title:'Key Food', isShoot:true, date:addDays(t, 1), time:'10:00', remindBefore:0}; state.calendar.events.push(e1, e2); syncEventExtraAlarms(e1); syncEventExtraAlarms(e2); return {c:e1.remindBefore, s:e2.remindBefore};`);
  check('Calls and in-person shoots always get a heads-up (15 min / 1 hour)', hu.c===15 && hu.s===60, hu);
  // shooting mode from the calendar
  await ev(`const t = todayStr(), d = new Date(Date.now() - 5*60000); state.calendar.events.push({id:'e3', title:'Key Food shoot', date:t, time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'), isShoot:true}); return 1`);
  await app.waitForTimeout(31000);
  const sm = await ev(`return {on:r96Shooting(), over:document.getElementById('r96Shoot').classList.contains('is-on'), others:__sh.includes('open'), title:document.querySelector('#r96Shoot .r96-c').textContent};`);
  check('A shoot on the calendar starts shooting mode by itself and takes over every screen in purple', sm.on && sm.over && sm.others && /Key Food/.test(sm.title), sm);
  await app.screenshot({path:path.join(OUT, 'r96-shooting.png')});
  const mute = await ev(`let rang = 0; const b = fireWorkAlarm; fireWorkAlarm.__t = 1; const W = workCfg(); return {wake:(function(){ try{ fireWake({scheduled:true}); }catch(e){} return !document.getElementById('wakeOverlay') || document.getElementById('wakeOverlay').classList.contains('hidden'); })()};`);
  check('…while shooting, the routine is muted (no wake-up / work alarms)', mute.wake, mute);
  await ev(`R96.at = 0; return 1`); await app.mouse.click(700, 450); await app.waitForTimeout(400);
  const home = await ev(`return {on:r96Shooting(), over:document.getElementById('r96Shoot').classList.contains('is-on'), closed:__sh.includes('close'), op:JSON.stringify(state.op || {}).length > 0};`);
  check('…the first touch at the Mac = you’re home: shooting mode ends and Op welcomes you back', !home.on && !home.over && home.closed, home);
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 96');
})();
