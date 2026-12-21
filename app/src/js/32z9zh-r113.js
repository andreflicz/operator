// ============ ROUND 113 ============
// App updates 12/20 10:48 PM – 11:40 PM, and before bed: "make it so that my phone can stop / snooze / whatever
// alarms + start the morning routine."
// 1) Check (App updates): a note on any item ("works, but…"); it goes back to App updates for the next round.
// 2) Editing progress: plain steps (reading your notes → finding the shots → writing the edit → rendering → checking →
//    Premiere files) and how long it has left, learned from how long versions really take.
// 3) Schedule lives in Calendar (Month | Schedule), not Personal.
// 4) One editor for every part of the routine (Wake up, Work hours, Workout, meals, your own blocks): On, At, For,
//    Days, and "Every time" or "Just this day". Drag a block on the schedule to move it, then pick which.
// 5) Wake up is one time: the alarm you set is the wake-up time everywhere (the week template no longer moves it).
// 6) Content glows on the left when a video needs you (ready to review, a question, stuck).
// 7) The phone: Stop / Snooze / I'm up / Good morning on the alarm (and the wake-up notification opens it), and the
//    end-of-day wrap-up (tomorrow's plan, a note for the morning, tomorrow's alarm, done for the day).
// 8) The screensaver: after a while with nobody at the Mac, every screen goes dark and calm.

const R113 = {drag:null, eta:{}, swallow:0};
function r113T(){ return Date.now(); }

// ================= 1) Check: notes on any item =================
function r113Notes(){ const s = state.settings; if(!s.r113UpNotes || typeof s.r113UpNotes!=='object') s.r113UpNotes = {}; return s.r113UpNotes; }
r108CheckHtml = (function(base){ return function(){
  let h = base.apply(this, arguments);
  // the same order the cards were drawn in
  const L = state.journal.entries.filter(isUpdateEntry).sort(function(a, b){ return (b.timestamp || 0) - (a.timestamp || 0); }), R = r108Rev(), G = {check:[], todo:[], seen:[]};
  L.forEach(function(e){ const x = r108UpSt(e); if(x.st==='old') return; (R[e.id] ? G.seen : x.st==='done' || x.st==='part' ? G.check : G.todo).push(e); });
  const order = G.check.concat(G.todo, G.seen), N = r113Notes(); let i = -1;
  return h.replace(/<\/article>/g, function(){
    i++; const e = order[i]; if(!e) return '</article>';
    const n = N[e.id];
    if(ui.r113Note===e.id) return '<div class="r113-un-ed"><textarea class="input" id="r113NoteT" rows="2" placeholder="Works, but… / one thing to change">'+escapeHtml(n || '')+'</textarea><span><button class="btn btn-ghost btn-sm" data-action="r113Note" data-id="">Cancel</button><button class="btn btn-primary btn-sm" data-action="r113NoteGo" data-id="'+e.id+'">Save note</button></span></div></article>';
    return (n ? '<div class="r113-un">&#128221; '+escapeHtml(n)+'</div>' : '')+'<button class="r94-lnk r113-unb" data-action="r113Note" data-id="'+e.id+'">'+(n ? 'Edit note' : 'Add a note')+'</button></article>';
  });
}; })(r108CheckHtml);
ACTIONS.r113Note = function(el, e, id){ ui.r113Note = id || null; renderView(); setTimeout(function(){ const t = document.getElementById('r113NoteT'); if(t){ t.focus(); t.selectionStart = t.value.length; } }, 40); };
ACTIONS.r113NoteGo = function(el, e, id){
  const o = state.journal.entries.find(function(x){ return x.id===id; }), t = document.getElementById('r113NoteT'), w = t ? t.value.trim() : ''; if(!o) return;
  const N = r113Notes(), was = N[id] || '';
  if(w) N[id] = w; else delete N[id];
  // it reaches the next round: a note in App updates, linked to the one it's about
  if(w && w!==was){
    const first = String(o.title || o.text || '').split('\n')[0].slice(0, 90), tag = updatesTypeId() || (typeof r57UpdateType==='function' ? r57UpdateType() : null);
    if(tag) state.journal.entries.push({id:uid(), date:todayStr(), timestamp:Date.now(), title:'Note on: '+first, text:'Note on my '+fmtDateShort(o.date)+' update (“'+first+'”):\n\n'+w, type:'freeform', mood:tag, pinned:false, photos:[], by:'me'});
    persist('journal');
  }
  ui.r113Note = null; persist('settings'); playTick(); if(w) showToast('Noted. It’s in App updates for the next round.', {icon:'&#128221;'}); renderView();
};

// ================= 2) editing progress: steps you can read + time left =================
const R113_PH = [
  ['Reading your notes', /readme|rules\.md|memory|reading (readme|rules|the last|your)|notes/i],
  ['Finding the shots', /footage|clip|shot|take|strip|sheet|still|steady|probe|transcri|words|hear|island|b-?roll|hook|look/i],
  ['Writing the edit', /writing v\d|v\d+\.py|script|edit the|cut list|overlay|graphic|caption|music|song/i],
  ['Rendering', /render/i],
  ['Checking it', /\bqc\b|check|edges|watch|listen|loudness|verify|compare|re-?hear/i],
  ['Premiere files', /\bkit\b|xml|premiere|srt/i],
  ['Delivering', /deliver/i]];
function r113Phase(step){ const s = String(step || ''); let k = -1; for(let i = R113_PH.length - 1; i >= 0; i--) if(R113_PH[i][1].test(s)){ k = i; break; } return k; }
function r113Durs(){ const s = state.settings; if(!Array.isArray(s.r113Durs)) s.r113Durs = []; return s.r113Durs; }
function r113Est(first){
  const L = r113Durs().filter(function(x){ return !!x.first===!!first; }).map(function(x){ return x.ms; }).sort(function(a, b){ return a - b; });
  return L.length ? L[Math.floor(L.length/2)] : (first ? 15 : 9)*60000;
}
function r113Left(j){
  const E = R113.eta[j.id]; if(!E) return '';
  const left = E.est - (Date.now() - E.at);
  return left > 90000 ? 'about '+Math.round(left/60000)+' min left' : left > -120000 ? 'almost done' : 'taking longer than usual';
}
function r113Stage(j){ const E = R113.eta[j.id]; if(!E) return; const ph = R113_PH[Math.max(0, E.ph)][0], t = r113Left(j); j.stage = ph+(t ? ' · '+t : ''); j.prog = Math.min(0.95, Math.max(0.05, ((E.ph + 1)/R113_PH.length)*0.7 + Math.min(1, (Date.now() - E.at)/E.est)*0.25)); }
(function(){
  const A = r109App(); if(!A || !A.onOpTask) return;
  A.onOpTask(function(x){
    const jid = R109.run[x.id]; if(!jid || !x.step) return; const j = r94Job(jid), E = R113.eta[jid]; if(!j || !E) return;
    const k = r113Phase(x.step); if(k > E.ph) E.ph = k;
    r113Stage(j);
  });
})();
r111Edit = (function(base){ return async function(j){
  const first = !arr(j.versions).length, t0 = Date.now(), n0 = arr(j.versions).length;
  R113.eta[j.id] = {at:t0, est:r113Est(first), ph:0, first:first};
  try{ return await base.apply(this, arguments); }
  finally {
    if(arr(j.versions).length > n0){ const D = r113Durs(); D.push({ms:Date.now() - t0, first:first}); if(D.length > 20) D.splice(0, D.length - 20); persist('settings'); }
    delete R113.eta[j.id];
  }
}; })(r111Edit);
// in the chat: the steps (done ✓, now, still to come), a bar, and the time left
r107Live = (function(base){ return function(j){
  const E = R113.eta[j.id]; if(!E || j.status==='queued') return base.apply(this, arguments);
  const ph = Math.max(0, E.ph), P = R113_PH.slice(0, 6), pct = Math.round((j.prog || 0.05)*100), left = r113Left(j);
  return '<div class="r113-pg"><ol>'+P.map(function(p, i){ return '<li class="'+(i < ph ? 'is-done' : i===ph ? 'is-now' : '')+'"><i>'+(i < ph ? '&#10003;' : '')+'</i>'+escapeHtml(p[0])+'</li>'; }).join('')+'</ol>'+
    '<div class="r113-bar"><i style="width:'+pct+'%"></i></div><div class="r113-left"><span>'+escapeHtml(R113_PH[Math.min(ph, R113_PH.length - 1)][0])+'</span><b>'+escapeHtml(left || '')+'</b></div></div>';
}; })(r107Live);
setInterval(function(){ const K = Object.keys(R113.eta); if(!K.length) return; K.forEach(function(id){ const j = r94Job(id); if(j) r113Stage(j); }); try{ if(ui.view==='content') renderView(); }catch(e){} }, 30000);

// ================= 3) Schedule is in Calendar =================
// Calendar: Month | Day (the day's schedule, drag to move) | Week (the week template, days off, holidays: what used to be
// Personal → Schedule).
r85ModeSwitch = function(){ const m = ui.r85CalMode==='day' || ui.r85CalMode==='week' ? ui.r85CalMode : 'month'; return '<span class="r85-ms">'+[['month', 'Month'], ['day', 'Day'], ['week', 'Week']].map(function(x){ return '<button class="'+(m===x[0] ? 'is-on' : '')+'" data-action="r85CalMode" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</span>'; };
ACTIONS.r85CalMode = function(el, e, m){ ui.r85CalMode = m==='day' || m==='week' ? m : 'month'; if(m==='day' && !ui.r85Day) ui.r85Day = todayStr(); playTick(); renderView(); };
renderCalendar = (function(base){ return function(){
  if(ui.r85CalMode!=='week') return base.apply(this, arguments);
  ui.r85CalMode = 'month'; let h; try{ h = base.apply(this, arguments); } finally { ui.r85CalMode = 'week'; }
  const cut = r85CutSection(h, '<section class="cx-card cx-month"'); if(!cut) return h;
  return h.replace(cut, function(){ return '<section class="cx-card cx-month r113-week"><div class="cx-mh r113-wh"><h3>Your week</h3>'+r85ModeSwitch()+'</div><div class="r113-wb">'+r80SchedHtml()+'</div></section>'; });
}; })(renderCalendar);
function r113ToSchedule(){ ui.view = 'calendar'; ui.r85CalMode = 'week'; }
renderPersonal = (function(base){ return function(){
  if(ui.personalTab==='schedule'){ ui.personalTab = 'goals'; r113ToSchedule(); try{ document.querySelectorAll('.nav-item[data-view]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-view')==='calendar'); }); }catch(e){} return renderCalendar(); }
  return base.apply(this, arguments).replace(/<div class="tab[^"]*" data-action="personalTab" data-tab="schedule">Schedule<\/div>/, '');
}; })(renderPersonal);
try{ const L = typeof R88_PLACES!=='undefined' ? R88_PLACES : null; if(Array.isArray(L) && !L.some(function(x){ return x.id==='schedule'; })){ const i = L.findIndex(function(x){ return x.id==='calendar'; }); L.splice(i < 0 ? L.length : i + 1, 0, {id:'schedule', l:'Your week', i:'&#128338;', v:'calendar', s:{r85CalMode:'week'}}); } }catch(e){}

// ================= 5) Wake up is one time =================
// One wake-up time per morning, everywhere: the week template (Calendar → Week) when it's on, else the alarm's time.
// The editor, the list on the left, the schedule, the phone and the alarm all read wakeTimeFor; switching the alarm
// off now really means no alarm (the week template used to ignore that switch).
wakeTimeFor = (function(base){
  return function(d){
    const w = wakeCfg(); if(!w) return null;
    if(w.override && w.override.date===d) return base.apply(this, arguments);
    if(!w.enabled) return null;
    return base.apply(this, arguments);
  };
})(wakeTimeFor);
function r113Sched(){ try{ const S = typeof r80S==='function' ? r80S() : null; return S && S.on && Array.isArray(S.week) ? S : null; }catch(e){ return null; } }

// ================= 4) one editor for the routine; move things on the schedule =================
const R113_DOW = [[1, 'M'], [2, 'T'], [3, 'W'], [4, 'T'], [5, 'F'], [6, 'S'], [0, 'S']];
function r113Item(key, date){
  key = String(key || '');
  if(key==='wake'){
    const w = wakeCfg(), S = r113Sched(), d = date || (ui.r113E && ui.r113E.date) || r85DayDate(), t = (w.override && w.override.date===d && w.override.time) || (S ? ((r80Day(d) || {}).wake || w.time) : w.time) || '07:00';
    // with the week on, "Days" are the days that wake up at this time
    const days = S ? [0, 1, 2, 3, 4, 5, 6].filter(function(i){ return (S.week[i] || {}).wake===t; }) : arr(w.days).map(Number);
    return {key:key, name:'Wake up', icon:'&#9728;&#65039;', on:!!w.enabled, time:t, days:days, sw:'Alarm', c:'#c3a6ff'};
  }
  if(key==='work'){ const k = workCfg(); return {key:key, name:'Work hours', icon:'&#128188;', on:!!k.enabled, time:k.start || '09:00', end:k.end || '17:00', days:arr(k.days).map(Number), sw:'Work alarm', c:'#7ef0c0'}; }
  if(key==='workout'){ const o = r96Workout(); return {key:key, name:'Workout', icon:'&#127947;&#65039;', on:!!o.on, time:o.time || '17:30', len:Number(o.min) || 60, days:arr(o.days).map(Number), sw:'Reminder', c:'#ff9a6b'}; }
  if(typeof r87Meal==='function' && r87Meal(key)){ const x = r87Meal(key), c = r87Meals()[key]; return {key:key, name:x.label, icon:x.emoji, on:!!c.on, time:c.time, len:Number(c.min) || 30, days:arr(c.days).map(Number), sw:'Reminder', c:'#ffd166'}; }
  if(key.indexOf('r:')===0){ const r = r85RFind(key.slice(2)); if(!r) return null; const s = r85Min(r.start), e = r85Min(r.end); return {key:key, name:r.title, icon:(R85_KINDS[r.kind] || R85_KINDS.block).i, on:r.remind!==false, time:r.start, len:e!=null && s!=null && e > s ? e - s : 30, days:arr(r.days).map(Number), sw:'Reminder', c:(R85_KINDS[r.kind] || R85_KINDS.block).c, own:true}; }
  return null;
}
function r113KeyOf(b){ if(!b) return ''; if(b.src==='wake') return 'wake'; if(b.src==='work' && b.k==='work') return 'work'; if(b.src==='workout') return 'workout'; if(b.src==='meal') return String(b.id); if(b.src==='routine') return 'r:'+b.id; if(b.src==='event') return 'e:'+b.id; if(b.src==='plan') return 'p:'+b.id; return ''; }
function r113DayMoves(date){ const f = state.focus; if(!f.r113Day || typeof f.r113Day!=='object') f.r113Day = {}; return f.r113Day[date] || {}; }
function r113SetDay(date, key, v){ const f = state.focus; if(!f.r113Day || typeof f.r113Day!=='object') f.r113Day = {}; const D = f.r113Day[date] = f.r113Day[date] || {}; if(v) D[key] = v; else delete D[key]; Object.keys(f.r113Day).forEach(function(d){ if(d < addDays(todayStr(), -3) || !Object.keys(f.r113Day[d]).length) delete f.r113Day[d]; }); }
// a change for one day only moves that day's block
r85DayBlocks = (function(base){ return function(date){
  const L = base.apply(this, arguments), M = (state.focus.r113Day || {})[date]; if(!M) return L;
  L.forEach(function(b){ const k = r113KeyOf(b), m = k && M[k]; if(!m) return; const s = r85Min(m.s); if(s==null) return; const d = b.e - b.s; b.s = s; b.e = s + d; b.moved = true; });
  return L.sort(function(a, b){ return a.s - b.s || b.e - a.e; });
}; })(r85DayBlocks);

// the editor
function r113Open(key, date, at){
  const it = r113Item(key, date || r85DayDate()); if(!it) return;
  ui.r113E = {key:it.key, date:date || r85DayDate(), on:it.on, time:at || it.time, end:it.end || '', len:it.len || 0, days:it.days.slice(), scope:at ? 'ask' : 'always'};
  ['routineSheet', 'r85RoutineSheet', 'r87MealSheet'].forEach(function(s){ try{ addSheetClose(s); }catch(e){} });
  addSheetOpen('r113Sheet', r113SheetHtml);
}
function r113DayLabel(d){ const t = todayStr(); return d===t ? 'today' : d===addDays(t, 1) ? 'tomorrow' : new Date(d+'T12:00:00').toLocaleDateString('en-US', {weekday:'long'}); }
function r113SheetHtml(){
  const E = ui.r113E || {}, it = r113Item(E.key, E.date); if(!it) return asHead('&#9200;', 'Routine');
  const row = function(l, v){ return '<div class="r87-ms-r"><span>'+l+'</span>'+v+'</div>'; };
  const lens = it.len!=null && E.key!=='work' && E.key!=='wake' ? row('For', '<span class="r85-lens">'+[15, 20, 30, 45, 60, 90].map(function(n){ return '<button class="'+(Number(E.len)===n ? 'is-on' : '')+'" data-action="r113Len" data-id="'+n+'">'+(n < 60 ? n+'m' : n===60 ? '1h' : '1½h')+'</button>'; }).join('')+'</span>') : '';
  const scope = '<div class="seg-tabs r113-sc"><button class="seg-tab'+(E.scope!=='day' ? ' active' : '')+'" data-action="r113Scope" data-id="always">Every time</button><button class="seg-tab'+(E.scope==='day' ? ' active' : '')+'" data-action="r113Scope" data-id="day">Just '+escapeHtml(r113DayLabel(E.date))+'</button></div>';
  return asHead(it.icon, it.name)+
    '<div class="r87-ms r113-ms">'+scope+
      row(it.sw, cxSwitch(E.on, 'r113On', it.sw))+
      row(E.key==='work' ? 'From' : 'At', '<input class="input" type="time" id="r113At" value="'+escapeHtml(E.time)+'">'+(E.key==='work' ? '<span class="r113-to">to</span><input class="input" type="time" id="r113End" value="'+escapeHtml(E.end)+'">' : ''))+
      lens+
      (E.scope!=='day' ? row('Days', '<span class="r85-rr-d">'+R113_DOW.map(function(d){ return '<button class="'+(E.days.indexOf(d[0]) >= 0 ? 'is-on' : '')+'" style="--c:'+it.c+'" data-action="r113Day" data-id="'+d[0]+'">'+d[1]+'</button>'; }).join('')+'</span>') : '')+
      (E.key==='wake' ? '<button class="r94-lnk r113-more" data-action="r113WakeMore">Sound, snooze and Good morning &#8250;</button>' : '')+
    '</div><div class="as-f"><button class="btn btn-ghost" data-action="r113Close">Cancel</button><button class="btn btn-primary hs-go" data-action="r113Save">Save</button></div>';
}
function r113Read(){ const E = ui.r113E || {}, a = document.getElementById('r113At'), b = document.getElementById('r113End'); if(a && /^\d\d:\d\d$/.test(a.value)) E.time = a.value; if(b && /^\d\d:\d\d$/.test(b.value)) E.end = b.value; return E; }
ACTIONS.r113Open = function(el, e, id){ if(R113.swallow > Date.now()) return; r113Open(id); };
ACTIONS.r113On = function(){ const E = r113Read(); E.on = !E.on; playTick(); addSheetRefresh('r113Sheet'); };
ACTIONS.r113Len = function(el, e, n){ const E = r113Read(); E.len = Number(n); playTick(); addSheetRefresh('r113Sheet'); };
ACTIONS.r113Day = function(el, e, n){ const E = r113Read(), d = Number(n), i = E.days.indexOf(d); if(i >= 0) E.days.splice(i, 1); else E.days.push(d); playTick(); addSheetRefresh('r113Sheet'); };
ACTIONS.r113Scope = function(el, e, id){ const E = r113Read(); E.scope = id==='day' ? 'day' : 'always'; playTick(); addSheetRefresh('r113Sheet'); };
ACTIONS.r113Close = function(){ ui.r113E = null; addSheetClose('r113Sheet'); renderView(); };
ACTIONS.r113WakeMore = function(){ addSheetClose('r113Sheet'); ui.alarmTab = 'wake'; if(typeof openWakeSetup==='function') openWakeSetup(); };
ACTIONS.r113Save = function(){ const E = r113Read(); r113Apply(E); ui.r113E = null; addSheetClose('r113Sheet'); playTick(); renderView(); };
function r113Apply(E){
  const key = E.key, it = r113Item(key, E.date); if(!it) return;
  if(E.scope==='day'){
    if(key==='wake'){ const w = wakeCfg(); w.override = {date:E.date, time:E.time}; if(typeof wakeArm==='function') wakeArm(); }
    else if(key==='work'){ const k = workCfg(); k.override = {date:E.date, start:E.time, end:E.end || k.end}; }
    else r113SetDay(E.date, key, {s:E.time});
    if(key!=='wake' && key!=='work' && E.on!==it.on) r113Always(key, {on:E.on});
    persist('focus'); showToast(it.name+' '+fmt12Hour(E.time)+', just '+r113DayLabel(E.date)+'.', {icon:'&#128197;'});
    return;
  }
  r113Always(key, {on:E.on, time:E.time, end:E.end, len:E.len, days:E.days});
  // an "every time" change also clears a one-day change for that day
  if(key==='wake'){ const w = wakeCfg(); if(w.override && w.override.date===E.date && !w.override.off) w.override = null; }
  else if(key==='work'){ const k = workCfg(); if(k.override && k.override.date===E.date && !k.override.off) k.override = null; }
  else r113SetDay(E.date, key, null);
  persist('focus');
}
function r113Always(key, f){
  if(key.indexOf('r:')===0){
    const r = r85RFind(key.slice(2)); if(!r) return;
    if(f.on!=null) r.remind = !!f.on;
    if(f.time){ const s = r85Min(f.time), len = Number(f.len) || ((r85Min(r.end) || 0) - (r85Min(r.start) || 0)) || 30; r.start = f.time; r.end = r85Hm(s + len); }
    if(f.days) r.days = f.days.map(String);
    persist('focus'); return;
  }
  const o = {}; if(f.on!=null) o.on = f.on; if(f.time) o.time = f.time; if(f.end && key==='work') o.end = f.end; if(f.days) o.days = f.days.map(Number);
  r96Set(key, o);
  if(f.len){ if(key==='workout') r96Workout().min = Number(f.len); else if(typeof r87Meal==='function' && r87Meal(key)) r87Meals()[key].min = Number(f.len); }
  if(key==='wake'){ const S = r113Sched(); if(S && f.time && f.days) f.days.forEach(function(i){ if(S.week[i]) S.week[i].wake = f.time; }); if(typeof wakeArm==='function') wakeArm(); }
  // the week template (Calendar's work days) says the same thing
  if(key==='work' && f.days) try{ const S = state.focus.schedule; if(S && S.on && Array.isArray(S.week)) S.week.forEach(function(d, i){ if(f.days.indexOf(i) >= 0){ if(d.kind==='off') d.kind = 'work'; d.start = f.time || d.start; d.end = f.end || d.end; } else if(d.start){ d.kind = 'off'; d.start = null; d.end = null; } }); }catch(e){}
  persist('focus');
}
// every way in opens the same editor: the list on the left of Calendar, a block on the schedule
ACTIONS.cxAlarmSetup = function(el, e, id){ r113Open(id==='work' ? 'work' : 'wake'); };
ACTIONS.r87MealOpen = function(el, e, id){ r113Open(id); };
ACTIONS.openAlarmSheet = (function(base){ return function(el){ if(el && el.closest && el.closest('.r97-wk')) return r113Open('workout'); return base.apply(this, arguments); }; })(ACTIONS.openAlarmSheet);
ACTIONS.r85WakeOpen = function(){ r113Open('wake'); };
ACTIONS.r85WorkOpen = function(){ r113Open('work'); };
// the schedule: every block knows what it is, so a click opens it and a drag moves it
r85DayHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), date = r85DayDate(), all = r85DayBlocks(date);
  const L = all.filter(function(b){ return b.k==='work'; }).concat(r85Lanes(all.filter(function(b){ return b.k!=='work'; }))).filter(function(b){ return b.e > R85_H0*60; });
  const tpl = document.createElement('template'); tpl.innerHTML = h; const B = tpl.content.querySelectorAll('.r85-b');
  [].forEach.call(B, function(el, i){
    const b = L[i], k = r113KeyOf(b); if(!k) return;
    el.setAttribute('data-r113k', k); el.setAttribute('data-r113s', String(b.s)); el.setAttribute('data-r113e', String(b.e));
    const it = r113Item(k); if(it && !it.own){ el.setAttribute('data-action', 'r113Open'); el.setAttribute('data-id', k); }
    if(b.moved) el.classList.add('is-moved');
  });
  return tpl.innerHTML;
}; })(r85DayHtml);
// drag: 15-minute steps; let go → "Just this day" or "Every time" (events and plans just move)
document.addEventListener('pointerdown', function(e){
  const el = e.target && e.target.closest && e.target.closest('.r85-b[data-r113k]'); if(!el || e.button!==0 || e.target.closest('.r85-hb')) return;
  R113.drag = {el:el, y:e.clientY, top:parseFloat(el.style.top) || 0, k:el.getAttribute('data-r113k'), s:Number(el.getAttribute('data-r113s')), e:Number(el.getAttribute('data-r113e')), d:0};
}, true);
document.addEventListener('pointermove', function(e){
  const D = R113.drag; if(!D) return; const step = R85_PX/4, d = Math.round((e.clientY - D.y)/step);
  if(!D.on && Math.abs(e.clientY - D.y) < 6) return; D.on = true; D.d = d; D.el.classList.add('is-drag'); D.el.style.top = (D.top + d*step).toFixed(1)+'px';
  const s = D.s + d*15, t = D.el.querySelector('small'); if(t) t.textContent = fmt12Hour(r85Hm(s)).replace(':00 ', ' ')+' – '+fmt12Hour(r85Hm(D.e + d*15)).replace(':00 ', ' ');
});
document.addEventListener('pointerup', function(){
  const D = R113.drag; R113.drag = null; if(!D || !D.on) return; R113.swallow = Date.now() + 400; D.el.classList.remove('is-drag');
  if(!D.d){ renderView(); return; }
  const to = r85Hm(D.s + D.d*15), date = r85DayDate();
  r113Move(D.k, date, to);
});
document.addEventListener('click', function(e){ if(R113.swallow > Date.now() && e.target && e.target.closest && e.target.closest('.r85-b')){ e.stopPropagation(); e.preventDefault(); } }, true);
function r113Move(key, date, to){
  if(key.indexOf('e:')===0){ const ev = arr(state.calendar.events).find(function(x){ return x.id===key.slice(2); }); if(ev){ ev.time = to; persist('calendar'); } renderView(); return; }
  if(key.indexOf('p:')===0){ const p = r85PlanFor(date).find(function(x){ return x.id===key.slice(2); }); if(p){ const len = (r85Min(p.end) || 0) - (r85Min(p.start) || 0); p.start = to; p.end = r85Hm(r85Min(to) + Math.max(15, len)); persist('focus'); } renderView(); return; }
  if(!r113Item(key)) { renderView(); return; }
  ui.r113Ask = {key:key, date:date, to:to}; addSheetOpen('r113Ask', r113AskHtml);
}
function r113AskHtml(){
  const A = ui.r113Ask || {}, it = r113Item(A.key) || {name:'', icon:''};
  return asHead(it.icon, it.name+' at '+fmt12Hour(A.to))+'<div class="r113-ask"><button class="btn btn-ghost" data-action="r113AskGo" data-id="day">Just '+escapeHtml(r113DayLabel(A.date))+'</button><button class="btn btn-primary" data-action="r113AskGo" data-id="always">Every time</button></div><div class="as-f"><button class="btn btn-ghost" data-action="r113AskNo">Cancel</button></div>';
}
ACTIONS.r113AskGo = function(el, e, id){ const A = ui.r113Ask; ui.r113Ask = null; addSheetClose('r113Ask'); if(!A) return; const it = r113Item(A.key); if(!it) return;
  r113Apply({key:A.key, date:A.date, on:it.on, time:A.to, end:A.key==='work' && it.end ? r85Hm(r85Min(it.end) + (r85Min(A.to) - r85Min(it.time))) : '', len:it.len, days:it.days, scope:id==='day' ? 'day' : 'always'}); playTick(); renderView(); };
ACTIONS.r113AskNo = function(){ ui.r113Ask = null; addSheetClose('r113Ask'); renderView(); };

// ================= 6) Content glows when a video needs you =================
r55Signals = (function(base){ return function(){
  const out = base.apply(this, arguments);
  try{
    const J = r94S().jobs.filter(function(j){ return !j.drop; }), rv = J.filter(function(j){ return j.status==='review'; }).length, ask = J.filter(function(j){ return j.status==='waiting'; }).length, bad = J.filter(function(j){ return j.status==='failed'; }).length;
    const why = []; if(ask) why.push(ask+' video'+(ask===1 ? '' : 's')+' waiting for your answer'); if(rv) why.push(rv+' to review'); if(bad) why.push(bad+' stopped');
    if(why.length) out.content = why;
  }catch(e){}
  return out;
}; })(r55Signals);
// (it repaints when a video changes, not only on a click)
setInterval(function(){ try{ r55SignalPaint(); }catch(e){} }, 20000);

// ================= 7) the phone: the alarm, Good morning, the end-of-day wrap-up =================
function r113GmOk(){ try{ const h = new Date().getHours(); if(h < 4 || h >= 13) return false; const g = r70Gm(); return !g.played && !g.closed; }catch(e){ return false; } }
function r113NextAlarm(){ const t = todayStr(), nm = new Date().getHours()*60 + new Date().getMinutes(); for(let i = 0; i < 8; i++){ const d = addDays(t, i), w = wakeTimeFor(d); if(w && (i > 0 || r85Min(w) > nm)) return {date:d, time:w, label:fmt12Hour(w)+' '+(i===0 ? 'today' : i===1 ? 'tomorrow' : new Date(d+'T12:00:00').toLocaleDateString('en-US', {weekday:'long'}))}; } return null; }
function r113Wrap(){
  const target = windTarget(), today = todayStr(), np = state.focus.nightPlan && state.focus.nightPlan.date===target ? state.focus.nightPlan : null;
  const T = state.tasks.items, open = T.filter(function(t){ return t.status!=='done' && (t.status==='today' || t.status==='backlog' || t.status==='next'); });
  let plan = np ? arr(np.taskIds).filter(windTask) : [];
  if(!plan.length) plan = lineupOrdered(T.filter(function(t){ return t.status==='today' && !isOngoingDoneToday(t); })).slice(0, 6).map(function(t){ return t.id; });
  const cand = plan.map(windTask).filter(Boolean).concat(lineupOrdered(open).filter(function(t){ return plan.indexOf(t.id) < 0; })).slice(0, 30).map(function(t){ return {id:t.id, title:t.title}; });
  const done = T.filter(function(t){ return t.status==='done' && String(t.completedAt || t.doneAt || '').slice(0, 10)===today; }).length;
  const a = state.modes.active;
  return {target:target, label:morningLabel(target), done:done, plan:plan, cands:cand, alarm:wakeTimeFor(target) || '', usual:wakeBaseTimeFor(target) || '', notes:morningNotesFor(target).map(function(n){ return n.text; }), out:!!(a && (a.clockedOut || a.sleep)), session:!!state.focus.activeSession};
}
function r113WrapSave(a){
  const target = windTarget(), wh = typeof workHoursFor==='function' ? workHoursFor(target) : null, wc = typeof workCfg==='function' ? workCfg() : null;
  const works = !!(wc && (wc.override && wc.override.date===target ? !wc.override.off : arr(wc.days).indexOf(dowOf(target)) >= 0));
  if(state.focus.activeSession){ try{ if(typeof r69LockOutNow==='function') r69LockOutNow(); else endFocusSessionForSwitch(); }catch(e){} }
  ui.wind = {step:'note', plan:arr(a.plan).filter(windTask), target:target, search:'', alarm:a.noAlarm ? '' : String(a.alarm || wakeTimeFor(target) || ''), noAlarm:!!a.noAlarm, workStart:wh ? wh.start : '', workEnd:wh ? wh.end : '', noWork:!works};
  if(String(a.note || '').trim()) addMorningNote(String(a.note).slice(0, 2000));
  windSave(!!a.sleep); ui.wind = null; try{ hideOverlay('windOverlay'); }catch(e){}
  if(!a.sleep && !(state.modes.active && state.modes.active.clockedOut)){ try{ startMode('offtime', {clockedOut:true, note:'Clocked out'}); }catch(e){} }
  try{ renderView(); }catch(e){}
  const t = wakeTimeFor(target);
  return {ok:true, say:(a.sleep ? 'Good night. ' : 'Done for the day. ')+(t ? 'Alarm '+fmt12Hour(t)+' '+morningLabel(target)+'.' : 'No alarm set.')};
}
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    if(name==='alarms'){ const o = base.apply(this, arguments) || {}; o.gm = r113GmOk(); o.next = r113NextAlarm(); return o; }
    if(name==='alarmAct' && a.act==='gm'){ try{ if(r72WakeRinging() || r72WorkRinging() || r72Snoozed()) r70QuietUp(); }catch(e){} try{ ACTIONS.r70GmStart(); }catch(e){} return {say:'Good morning is starting on your Mac.', alarms:r72PhoneCall('alarms')}; }
    if(name==='alarmAct' && a.act==='off'){ const r = base.apply(this, arguments); try{ if(r72Snoozed()){ state.focus.snooze = null; persist('focus'); } }catch(e){} return r; }
    if(name==='wrapInfo') return r113Wrap();
    if(name==='wrapSave') return r113WrapSave(a);
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
// tapping the wake-up notification on the phone opens the alarm there (Stop / Snooze / I'm up / Good morning)
const R113P = {home:''};
(function(){ const A = r109App(); if(A && A.phoneInfo) A.phoneInfo().then(function(i){ R113P.home = (i && (i.home || i.url)) || ''; }).catch(function(){}); })();
r83Push = (function(base){ return function(title, body, opts){
  opts = opts || {};
  if(/get up|Time to work/i.test(String(title)) && R113P.home && !opts.click){
    const N = r83Ntfy(); if(!N.on || !N.topic) return Promise.resolve(false);
    const k = String(title)+'|'+String(body || ''); if(R83P.last[k] && Date.now() - R83P.last[k] < 20000) return Promise.resolve(false); R83P.last[k] = Date.now();
    const h = {'Title':String(title).slice(0, 120), 'Priority':'5', 'Tags':'alarm_clock', 'Click':R113P.home.replace(/\/$/, '')+'/#alarm', 'Actions':'view, Stop or snooze, '+R113P.home.replace(/\/$/, '')+'/#alarm'};
    return fetch('https://ntfy.sh/'+encodeURIComponent(N.topic), {method:'POST', headers:h, body:String(body || title).slice(0, 1000)}).then(function(r){ return r.ok; }).catch(function(){ return false; });
  }
  return base.apply(this, arguments);
}; })(r83Push);

// ================= 8) the screensaver =================
function r113Saver(){ const p = state.profile; if(!p.r113Saver || typeof p.r113Saver!=='object') p.r113Saver = {on:true, min:10}; return p.r113Saver; }
function r113SaverSend(){
  const A = r109App(); if(!A || !A.saverCfg) return; const S = r113Saver(), n = r113NextAlarm();
  try{ A.saverCfg({on:!!S.on, min:Math.max(2, Math.min(120, Number(S.min) || 10)), alarm:n ? 'Alarm '+n.label : '', busy:!!(typeof wakeRing!=='undefined' && wakeRing) || !!(state.modes.active && state.modes.active.type==='shooting')}); }catch(e){}
}
setTimeout(r113SaverSend, 1500); setInterval(r113SaverSend, 60000);
// an alarm going off always wins over the screensaver
fireWake = (function(base){ return function(){ try{ const A = r109App(); if(A && A.saverClose) A.saverClose(); }catch(e){} const r = base.apply(this, arguments); setTimeout(r113SaverSend, 500); return r; }; })(fireWake);
fireWorkAlarm = (function(base){ return function(){ try{ const A = r109App(); if(A && A.saverClose) A.saverClose(); }catch(e){} const r = base.apply(this, arguments); setTimeout(r113SaverSend, 500); return r; }; })(fireWorkAlarm);
function r113SaverCardHtml(){
  const S = r113Saver();
  return '<div class="card section op-settings r113-sv"><div class="section-title">&#127769; Screensaver</div>'+
    '<div class="r45-row r46-line"><span>When nobody’s at the Mac, every screen goes dark and calm</span><button class="r45-sw'+(S.on ? ' on' : '')+'" data-action="r113SaverOn"><span></span></button></div>'+
    (S.on ? '<div class="r45-row r46-line"><span>After</span><span class="r85-lens">'+[5, 10, 20, 30].map(function(n){ return '<button class="'+(Number(S.min)===n ? 'is-on' : '')+'" data-action="r113SaverMin" data-id="'+n+'">'+n+' min</button>'; }).join('')+'</span></div><div class="r113-svf"><button class="btn btn-ghost btn-sm" data-action="r113SaverTry">Show it now</button></div>' : '')+
  '</div>';
}
ACTIONS.r113SaverOn = function(){ const S = r113Saver(); S.on = !S.on; persist('profile'); r113SaverSend(); playTick(); renderView(); };
ACTIONS.r113SaverMin = function(el, e, n){ r113Saver().min = Number(n); persist('profile'); r113SaverSend(); playTick(); renderView(); };
ACTIONS.r113SaverTry = function(){ const A = r109App(); if(A && A.saverShow) A.saverShow(); };
// (in Settings, next to the iPhone alarms card)
afterRenderHooks.push(function(){
  if(ui.view!=='settings') return; const c = document.getElementById('r83Ntfy'); if(!c || document.querySelector('.r113-sv')) return;
  c.insertAdjacentHTML('afterend', r113SaverCardHtml());
});

// ================= App updates → Check =================
Object.assign(R108_LOG, {
  mxwqiwactesm4:['done', '4.44', 'The editor’s rules now carry the old AI Editing lessons it was missing (the hook, music, graphics on the word, logo shots as B-roll, XML updates) and what you taught it tonight.', ''],
  mxwqll0dgeui9:['done', '4.44', 'Every item here has “Add a note”; a note also goes to App updates for the next round.', 'Settings:updates'],
  mxwrtbyn9lkf9:['done', '4.44', 'Editing shows plain steps (reading your notes → finding the shots → writing the edit → rendering → checking → Premiere files) and about how many minutes are left.', 'Content:studio'],
  mxws4ui309r54:['done', '4.44', 'Schedule is in Calendar: Month | Day | Week. Day is today’s schedule: drag anything to move it, then pick “Just today” or “Every time”. Week is your week template, days off and holidays.', 'Calendar'],
  mxws7abqfbjgz:['done', '4.44', 'Workout (and every part of the routine) opens the same small editor: On, At, For, Days, Every time / Just today.', 'Calendar'],
  mxws9339qirml:['done', '4.44', 'Wake up opens the same small editor; sound and snooze are one tap further. Every place shows the same wake-up time, and the alarm switch really turns it off.', 'Calendar'],
  mxwsc1q53jw0o:['done', '4.44', 'Screensaver: after 10 minutes with nobody at the Mac every screen goes dark and calm (Settings → Op, next to Alarms on your iPhone, to change it).', 'Settings'],
  mxwsd3bt0domi:['done', '4.44', 'Phone → Now: “Wrap up the day” — tomorrow’s plan, a note for the morning, tomorrow’s alarm, then done for the day (or good night).', ''],
  mxwsdl3tqttkc:['done', '4.44', 'Content glows on the left when a video is ready to review, has a question for you, or stopped.', 'Content']
});

// ================= 12/19: the emoji on a new routine didn't stick =================
// The picker compared the emoji's code (&#9200;) with the emoji itself (⏰), so the one you tapped never lit up.
function r113Emo(x){ const t = document.createElement('textarea'); t.innerHTML = String(x || ''); return t.value; }
alarmSheetHtml = (function(base){ return function(){
  if(ui.alarmEmoji) ui.alarmEmoji = r113Emo(ui.alarmEmoji);
  const cur = ui.alarmEmoji || r113Emo(ALARM_EMOJI[0]);
  return base.apply(this, arguments).replace(/<button class="as-chip( is-on)?" data-action="alarmEmoji" data-id="([^"]*)">/g, function(m, on, id){ return '<button class="as-chip'+(r113Emo(id)===cur ? ' is-on' : '')+'" data-action="alarmEmoji" data-id="'+id+'">'; });
}; })(alarmSheetHtml);
