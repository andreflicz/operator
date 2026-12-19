// ============ ROUND 96 ============
// Routine = six master alarms (wake up, work hours, workout, breakfast, lunch, dinner), no one-time alarms, easy days.
// Calls and in-person shoots always get a heads-up. Shooting mode starts by itself (a shoot on the calendar, the NFC
// tag), takes over the screens in purple, mutes the routine while you're out, and the first touch at the Mac = you're
// home: it ends and Op welcomes you back.

// ================= Routine =================
const R96_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
function r96Workout(){ const f = state.focus; if(!f.r96Workout || typeof f.r96Workout!=='object') f.r96Workout = {on:false, time:'17:30', min:60, days:[1, 2, 3, 4, 5]}; return f.r96Workout; }
// one shape for all six: {on, time, end?, days}
function r96Masters(){
  const w = wakeCfg(), k = workCfg(), M = r87Meals(), o = r96Workout();
  return [
    {id:'wake', name:'Wake up', icon:'&#9728;&#65039;', c:w, on:!!w.enabled, time:w.time || '07:00', days:arr(w.days).map(Number)},
    {id:'work', name:'Work hours', icon:'&#128188;', c:k, on:!!k.enabled, time:k.start || '09:00', end:k.end || '17:00', days:arr(k.days).map(Number)},
    {id:'workout', name:'Workout', icon:'&#127947;&#65039;', c:o, on:!!o.on, time:o.time, days:arr(o.days).map(Number)},
    {id:'breakfast', name:'Breakfast', icon:'&#127859;', c:M.breakfast, on:!!M.breakfast.on, time:M.breakfast.time, days:arr(M.breakfast.days).map(Number)},
    {id:'lunch', name:'Lunch', icon:'&#129367;', c:M.lunch, on:!!M.lunch.on, time:M.lunch.time, days:arr(M.lunch.days).map(Number)},
    {id:'dinner', name:'Dinner', icon:'&#127837;', c:M.dinner, on:!!M.dinner.on, time:M.dinner.time, days:arr(M.dinner.days).map(Number)}];
}
function r96Set(id, f){
  const m = r96Masters().find(function(x){ return x.id===id; }); if(!m) return;
  const c = m.c;
  if(f.on!=null){ if(id==='wake' || id==='work') c.enabled = !!f.on; else c.on = !!f.on; }
  if(f.time){ if(id==='work') c.start = f.time; else c.time = f.time; if(id==='wake' || id==='work'){ c.armedAt = Date.now(); } }
  if(f.end && id==='work') c.end = f.end;
  if(f.days) c.days = f.days.slice().sort();
  persist('focus');
}
function r96DaysLabel(d){
  const s = arr(d).map(Number).sort().join(',');
  if(s==='0,1,2,3,4,5,6') return 'Every day'; if(s==='1,2,3,4,5') return 'Weekdays'; if(s==='0,6') return 'Weekends'; if(!s) return 'No days';
  return arr(d).map(Number).sort().map(function(n){ return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n]; }).join(' ');
}
function r96WorkDays(){ try{ return arr(workCfg().days).map(Number); }catch(e){ return [1, 2, 3, 4, 5]; } }
function routineSheetHtml(){
  const rows = r96Masters().map(function(m){
    const pre = [['all', 'Every day', [0, 1, 2, 3, 4, 5, 6]], ['wk', 'Weekdays', [1, 2, 3, 4, 5]], ['we', 'Weekends', [0, 6]]].concat(m.id!=='work' ? [['wd', 'Work days', r96WorkDays()]] : []);
    const cur = m.days.slice().sort().join(',');
    return '<div class="r96-r'+(m.on ? ' is-on' : '')+'"><div class="r96-rh"><i>'+m.icon+'</i><b>'+m.name+'</b>'+
      '<input class="input r96-t" type="time" data-r96-time="'+m.id+'" value="'+escapeHtml(m.time)+'">'+(m.id==='work' ? '<span class="r96-to">to</span><input class="input r96-t" type="time" data-r96-end="work" value="'+escapeHtml(m.end)+'">' : '')+
      '<button class="r96-sw'+(m.on ? ' on' : '')+'" data-action="r96On" data-id="'+m.id+'" aria-label="On or off"></button></div>'+
      '<div class="r96-d">'+R96_DAYS.map(function(d, n){ return '<button class="'+(m.days.indexOf(n) >= 0 ? 'is-on' : '')+'" data-action="r96Day" data-id="'+m.id+'|'+n+'">'+d+'</button>'; }).join('')+
      '<span class="r96-br"></span>'+pre.map(function(p){ return '<button class="r96-p'+(p[2].slice().sort().join(',')===cur ? ' is-on' : '')+'" data-action="r96Pre" data-id="'+m.id+'|'+p[0]+'">'+p[1]+'</button>'; }).join('')+'</div></div>';
  }).join('');
  return asHead('&#9200;', 'Routine')+'<div class="r96-s">'+rows+'</div>';
}
function openRoutineSheet(){ addSheetOpen('routineSheet', routineSheetHtml); }
// every way in opens the Routine: the + button, the old alarm sheet, Calendar
openAlarmSheet = function(){ openRoutineSheet(); };
ACTIONS.openAlarmSheet = function(){ openRoutineSheet(); };
if(typeof R32_ADD!=='undefined') R32_ADD.alarm = function(){ return ['&#9200;', 'Routine', function(){ openRoutineSheet(); }, 'Alarm']; };
ACTIONS.r96On = function(el, e, id){ const m = r96Masters().find(function(x){ return x.id===id; }); if(!m) return; r96Set(id, {on:!m.on}); playTick(); addSheetRefresh('routineSheet'); try{ renderView(); }catch(x){} };
ACTIONS.r96Day = function(el, e, v){ const q = String(v).split('|'), m = r96Masters().find(function(x){ return x.id===q[0]; }); if(!m) return; const n = Number(q[1]), L = m.days.slice(), i = L.indexOf(n); if(i >= 0) L.splice(i, 1); else L.push(n); r96Set(m.id, {days:L}); addSheetRefresh('routineSheet'); try{ renderView(); }catch(x){} };
ACTIONS.r96Pre = function(el, e, v){ const q = String(v).split('|'), P = {all:[0, 1, 2, 3, 4, 5, 6], wk:[1, 2, 3, 4, 5], we:[0, 6], wd:r96WorkDays()}; r96Set(q[0], {days:P[q[1]] || P.all}); playTick(); addSheetRefresh('routineSheet'); try{ renderView(); }catch(x){} };
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.getAttribute) return;
  const a = t.getAttribute('data-r96-time'), b = t.getAttribute('data-r96-end');
  if(a && /^\d\d:\d\d$/.test(t.value)){ r96Set(a, {time:t.value}); try{ renderView(); }catch(x){} }
  if(b && /^\d\d:\d\d$/.test(t.value)){ r96Set('work', {end:t.value}); try{ renderView(); }catch(x){} }
});
// the Calendar's Routine card: a line for the whole routine (Workout included) that opens it
cxAlarmsBodyHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), o = r96Workout();
    return h+'<button class="r96-cx" data-action="openAlarmSheet"><i>&#127947;&#65039;</i><b>Workout</b><span>'+(o.on ? escapeHtml(fmt12Hour(o.time))+' · '+escapeHtml(r96DaysLabel(o.days)) : 'Off')+'</span><em>Edit the routine &#8250;</em></button>';
  };
})(cxAlarmsBodyHtml);
// the workout rings like the meals do
const R96W = {fired:{}};
setInterval(function(){
  try{
    const o = r96Workout(), d = new Date(), t = todayStr(), m = d.getHours()*60 + d.getMinutes();
    if(!o.on || arr(o.days).map(Number).indexOf(d.getDay()) < 0 || r85Min(o.time)!==m || R96W.fired[t] || r96Shooting()) return;
    R96W.fired[t] = 1;
    showToast('Workout time. Go.', {icon:'&#127947;&#65039;', duration:9000});
    try{ playTick(); }catch(e){}
    try{ if('Notification' in window && Notification.permission==='granted') new Notification('Workout', {body:'Time to train.'}); }catch(e){}
    try{ r83Push('Workout', 'Time to train.', {tags:'muscle'}); }catch(e){}
  }catch(e){}
}, 20000);
// the phone's Routine lists all six
r72PhoneAlarms = (function(base){
  return function(){
    const r = base.apply(this, arguments);
    try{ const o = r96Workout(); r.meals = [{id:'workout', name:'Workout', emoji:'&#127947;&#65039;', on:!!o.on, label:fmt12Hour(o.time), days:r96DaysLabel(o.days)}].concat(arr(r.meals)); }catch(e){}
    return r;
  };
})(r72PhoneAlarms);
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='alarm' && a && a.which==='meal:workout'){ if(typeof a.on==='boolean') r96Set('workout', {on:a.on}); try{ renderView(); }catch(e){} return r72PhoneAlarms(); }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
// old one-time alarms are gone; new ones can't be made (the alarm sheet is the Routine now)
setTimeout(function(){ try{ const n = state.focus.alarms.length; state.focus.alarms = state.focus.alarms.filter(function(a){ return !(a.date && !a.eventId); }); if(state.focus.alarms.length!==n) persist('focus'); }catch(e){} }, 0);

// ================= calls and in-person shoots always get a heads-up =================
function r96NeedsHeadsUp(ev){ return !!ev && (ev.isShoot || /\b(call|shoot|shooting|zoom|facetime|meeting|meet)\b/i.test(String(ev.title || ''))); }
syncEventExtraAlarms = (function(base){
  return function(ev){
    if(r96NeedsHeadsUp(ev) && ev.time && !(Number(ev.remindBefore) > 0)) ev.remindBefore = (ev.isShoot || /shoot/i.test(String(ev.title || ''))) ? 60 : 15;
    return base.apply(this, arguments);
  };
})(syncEventExtraAlarms);
setTimeout(function(){ try{ const t = todayStr(); let ch = false; arr(state.calendar.events).forEach(function(ev){ if(ev.date >= t && r96NeedsHeadsUp(ev) && ev.time && !(Number(ev.remindBefore) > 0)){ syncEventExtraAlarms(ev); ch = true; } }); if(ch){ persist('calendar'); persist('focus'); } }catch(e){} }, 1200);

// ================= Shooting mode =================
function r96Shooting(){ return !!(state.modes && state.modes.active && state.modes.active.type==='shooting'); }
const R96 = {open:false, at:0};
// it mutes the routine: no wake-up, work-hours, meal or workout alarms while you're out shooting
fireWake = (function(base){ return function(o){ if(r96Shooting() && o && o.scheduled) return; return base.apply(this, arguments); }; })(fireWake);
fireWorkAlarm = (function(base){ return function(){ if(r96Shooting()) return; return base.apply(this, arguments); }; })(fireWorkAlarm);
setInterval(function(){ try{ if(!r96Shooting()) return; const t = todayStr(), d = new Date(), m = d.getHours()*60 + d.getMinutes(), M = r87Meals(); R87_MEALS.forEach(function(x){ const c = M[x.id]; if(c && Math.abs((r85Min(c.time) || -99) - m) <= 1) R87M.fired[t+'|'+x.id] = 1; }); const o = r96Workout(); if(Math.abs((r85Min(o.time) || -99) - m) <= 1) R96W.fired[t] = 1; }catch(e){} }, 15000);
// it starts by itself when a shoot on the calendar begins
setInterval(function(){
  try{
    if(r96Shooting()) return;
    const t = todayStr(), now = Date.now();
    const ev = arr(state.calendar.events).find(function(e){
      if(e.date!==t || !e.time || e.shootStartedOn===t) return false;
      if(!(e.isShoot || /\bshoot(ing)?\b/i.test(String(e.title || '')))) return false;
      const s = localTs(e.date, e.time), end = e.endTime ? localTs(e.date, e.endTime) : s + 3*3600000;
      return now >= s && now < end;
    });
    if(ev) startShootFromEvent(ev);
  }catch(e){}
}, 30000);
// it takes over the screens: purple here, and on every other display
function r96ShootHtml(){
  const a = state.modes.active || {}, title = a.note || 'Out shooting', min = Math.max(0, Math.floor((Date.now() - (a.startedAt || Date.now()))/60000));
  return '<div class="r96-g"></div><div class="r96-w"><div class="r96-k">&#127916; Shooting mode</div><div class="r96-big" id="r96T">'+Math.floor(min/60)+':'+String(min % 60).padStart(2, '0')+'</div><div class="r96-c">'+escapeHtml(title)+'</div></div><div class="r96-h">Touch anything when you’re back home</div>';
}
function r96Open(){
  let o = document.getElementById('r96Shoot');
  if(!o){ o = document.createElement('div'); o.id = 'r96Shoot'; document.body.appendChild(o);
    const home = function(e){ if(Date.now() - R96.at < 4000) return; e.preventDefault(); e.stopPropagation(); r96ShootHome('mac'); };
    o.addEventListener('mousedown', home, true); }
  o.innerHTML = r96ShootHtml(); o.classList.add('is-on'); R96.open = true; R96.at = Date.now();
  try{ if(window.operatorApp && operatorApp.shootOpen) operatorApp.shootOpen({title:(state.modes.active || {}).note || 'Out shooting', since:(state.modes.active || {}).startedAt}); }catch(e){}
}
function r96Close(){ const o = document.getElementById('r96Shoot'); if(o) o.classList.remove('is-on'); R96.open = false; try{ if(window.operatorApp && operatorApp.shootClose) operatorApp.shootClose(); }catch(e){} }
document.addEventListener('keydown', function(e){ if(R96.open && Date.now() - R96.at > 4000){ e.preventDefault(); r96ShootHome('mac'); } }, true);
// back home: shooting mode ends, Op says hi and what's next
window.r96ShootHome = function(){
  if(!r96Shooting()){ r96Close(); return; }
  const a = state.modes.active, min = Math.max(1, Math.round((Date.now() - a.startedAt)/60000));
  endMode(); r96Close();
  let line = 'Welcome back. You were out shooting for '+(min >= 60 ? Math.floor(min/60)+'h '+(min % 60)+'m' : min+'m')+'.';
  try{ const sh = typeof r90Shoots==='function' ? r90Shoots().filter(function(s){ return s.date===todayStr(); }) : []; const n = sh.reduce(function(x, s){ return x + arr(s.videos).filter(function(v){ return v.rec; }).length; }, 0); if(n) line += ' '+n+' video'+(n===1 ? '' : 's')+' recorded. Want me to start the edits? Content → Studio.'; else line += ' Plug the card in and tell me which shoot to edit.'; }catch(e){}
  try{ opNotify(line, 'calm'); }catch(e){ showToast(line, {icon:'&#127916;', duration:12000}); }
};
function r96Sync(){ const s = r96Shooting(); if(s && !R96.open) r96Open(); else if(!s && R96.open) r96Close(); else if(s){ const t = document.getElementById('r96T'); if(t){ const min = Math.floor((Date.now() - state.modes.active.startedAt)/60000); t.textContent = Math.floor(min/60)+':'+String(min % 60).padStart(2, '0'); } } }
afterRenderHooks.push(r96Sync);
setInterval(function(){ try{ r96Sync(); }catch(e){} }, 5000);
