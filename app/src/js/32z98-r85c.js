// ===================== ROUND 85 (part 3) =====================
// Calendar → Day: your day as a timeline, hour by hour. Your routine (wake up, work, lunch, the gym, habits) is on
// it every day it applies, with a heads-up when each block starts; tap an empty hour to plan it (Plan tomorrow).
// And on Today, a quiet nudge (like the 🍅 "first five minutes" card) toward the parts you haven't used lately:
// the journal, your vision board, Inspiration, or five minutes on a task.

// ---------------- data ----------------
function r85Routine(){ const f = state.focus; if(!Array.isArray(f.r85Routine)) f.r85Routine = []; return f.r85Routine; }
function r85PlanFor(date){ const f = state.focus; if(!f.r85Plan || typeof f.r85Plan!=='object') f.r85Plan = {}; if(!Array.isArray(f.r85Plan[date])) f.r85Plan[date] = []; return f.r85Plan[date]; }
function r85HabitDone(date, id){ const f = state.focus; return !!(f.r85Hab && f.r85Hab[date] && f.r85Hab[date][id]); }
function r85HabitStreak(id){ let n = 0; for(let i = 0; i < 365; i++){ const d = addDays(todayStr(), -i); const r = r85Routine().find(function(x){ return x.id===id; }); if(!r) break; if(arr(r.days).map(String).indexOf(r85Dow(d)) < 0) continue; if(r85HabitDone(d, id)) n++; else if(i > 0) break; } return n; }
function r85Min(hm){ const m = /^(\d{1,2}):(\d{2})/.exec(hm || ''); return m ? Number(m[1])*60 + Number(m[2]) : null; }
function r85Hm(min){ min = Math.max(0, Math.min(24*60 - 1, Math.round(min))); return pad2(Math.floor(min/60))+':'+pad2(min % 60); }
const R85_KINDS = {work:{c:'#7ef0c0', i:'&#128188;'}, alarm:{c:'#c3a6ff', i:'&#9200;'}, meal:{c:'#ffd166', i:'&#127869;&#65039;'}, habit:{c:'#ff9a6b', i:'&#10024;'}, block:{c:'#8fd3ff', i:'&#9632;'}, event:{c:'#F5B342', i:'&#128197;'}, plan:{c:'#93C5FD', i:'&#9998;'}, bed:{c:'#6366F1', i:'&#128164;'}};
const R85_PRESETS = [['Lunch', 'meal', '12:30', '13:15'], ['Gym', 'habit', '07:00', '08:00'], ['Walk', 'habit', '18:00', '18:30'], ['Read', 'habit', '21:30', '22:00'], ['Meditate', 'habit', '07:00', '07:15'], ['Deep work', 'block', '09:00', '11:00'], ['Wind down', 'block', '22:00', '22:30']];

// ---------------- what's on a day ----------------
function r85DayBlocks(date){
  const out = [], dow = r85Dow(date);
  try{ const wt = wakeTimeFor(date); if(wt) out.push({k:'alarm', title:'Wake up', s:r85Min(wt), e:r85Min(wt) + 15, src:'wake'}); }catch(e){}
  try{
    const w = workCfg(), h = workHoursFor(date), on = w.enabled && !h.off && (arr(w.days).map(String).indexOf(dow) >= 0 || (w.override && w.override.date===date && !w.override.off));
    if(on){
      out.push({k:'work', title:'Work', s:r85Min(h.start), e:r85Min(h.end), src:'work'});
      if(h.lunch) out.push({k:'meal', title:'Lunch', s:r85Min(h.lunch), e:r85Min(h.lunch) + (Number(w.lunchMin) || 45), src:'work'});
      if(h.brk) out.push({k:'block', title:'Break', s:r85Min(h.brk), e:r85Min(h.brk) + (Number(w.brkMin) || 15), src:'work'});
    }
  }catch(e){}
  r85Routine().forEach(function(r){ if(arr(r.days).map(String).indexOf(dow) < 0) return; const s = r85Min(r.start); if(s==null) return; out.push({k:r.kind || 'block', title:r.title, s:s, e:Math.max(s + 15, r85Min(r.end) || s + 30), src:'routine', id:r.id, habit:r.kind==='habit', remind:r.remind!==false}); });
  arr(state.calendar && state.calendar.events).forEach(function(ev){ if(ev.date!==date || !ev.time) return; const s = r85Min(ev.time); if(s==null) return; out.push({k:'event', title:ev.title, s:s, e:s + (Number(ev.duration) || 60), src:'event', id:ev.id}); });
  r85PlanFor(date).forEach(function(p){ out.push({k:'plan', title:p.title, s:r85Min(p.start), e:r85Min(p.end), src:'plan', id:p.id, remind:!!p.remind, taskId:p.taskId}); });
  try{ const b = state.profile.bedtime; if(b && /^\d\d:\d\d$/.test(b)) out.push({k:'bed', title:'Bed', s:r85Min(b), e:r85Min(b) + 15, src:'bed'}); }catch(e){}
  if(!state.focus.r85Plan || !arr(state.focus.r85Plan[date]).length){ try{ delete state.focus.r85Plan[date]; }catch(e){} }
  return out.filter(function(b){ return b.s!=null && b.e!=null && b.e > b.s; }).sort(function(a, b){ return a.s - b.s || b.e - a.e; });
}
// side by side when they overlap
function r85Lanes(L){
  let group = [], end = -1;
  const flush = function(){ const lanes = []; group.forEach(function(b){ let i = lanes.findIndex(function(e){ return e <= b.s; }); if(i < 0){ i = lanes.length; lanes.push(0); } lanes[i] = b.e; b.lane = i; }); group.forEach(function(b){ b.lanes = lanes.length; }); group = []; };
  L.forEach(function(b){ if(b.s >= end && group.length) flush(); group.push(b); end = Math.max(end, b.e); });
  if(group.length) flush();
  return L;
}

// ---------------- the Day view ----------------
const R85_H0 = 5, R85_PX = 52;
function r85DayDate(){ return ui.r85Day || todayStr(); }
function r85DayHtml(){
  const date = r85DayDate(), today = todayStr(), all = r85DayBlocks(date), L = all.filter(function(b){ return b.k==='work'; }).map(function(b){ b.lane = 0; b.lanes = 1; return b; }).concat(r85Lanes(all.filter(function(b){ return b.k!=='work'; })));
  const lab = date===today ? 'Today' : date===addDays(today, 1) ? 'Tomorrow' : date===addDays(today, -1) ? 'Yesterday' : '';
  const dn = new Date(date+'T12:00:00').toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'});
  let hours = '';
  for(let h = R85_H0; h < 24; h++) hours += '<button class="r85-hr" data-action="r85Slot" data-id="'+date+'|'+pad2(h)+':00" style="top:'+((h - R85_H0)*R85_PX)+'px"><span>'+(h===12 ? '12 PM' : h > 12 ? (h - 12)+' PM' : h+' AM')+'</span></button>';
  const blocks = L.map(function(b){
    const K = R85_KINDS[b.k] || R85_KINDS.block, top = (Math.max(b.s, R85_H0*60) - R85_H0*60)/60*R85_PX, ht = Math.max(20, (b.e - Math.max(b.s, R85_H0*60))/60*R85_PX - 2);
    if(b.e <= R85_H0*60) return '';
    const done = b.habit && r85HabitDone(date, b.id);
    const act = b.src==='plan' ? 'r85PlanEdit' : b.src==='routine' ? 'r85RoutineOpen' : b.src==='event' ? 'r85EvOpen' : b.src==='wake' ? 'r85WakeOpen' : b.src==='work' ? 'r85WorkOpen' : '';
    return '<div class="r85-b is-'+b.k+(done ? ' is-done' : '')+(ht < 34 ? ' is-thin' : '')+'" style="--c:'+K.c+';top:'+top.toFixed(1)+'px;height:'+ht.toFixed(1)+'px;left:calc('+(b.lane/b.lanes*100).toFixed(2)+'% + 2px);width:calc('+(100/b.lanes).toFixed(2)+'% - 4px)"'+(act ? ' data-action="'+act+'" data-id="'+escapeHtml(b.src==='plan' ? date+'|'+b.id : (b.id || ''))+'"' : '')+'>'+
      (b.habit ? '<button class="r85-hb'+(done ? ' is-on' : '')+'" data-action="r85Habit" data-id="'+date+'|'+b.id+'" title="Done">'+(done ? '&#10003;' : '')+'</button>' : '<i>'+K.i+'</i>')+
      '<b>'+escapeHtml(b.title)+'</b><small>'+escapeHtml(fmt12Hour(r85Hm(b.s)).replace(':00 ', ' '))+' – '+escapeHtml(fmt12Hour(r85Hm(b.e)).replace(':00 ', ' '))+'</small></div>';
  }).join('');
  const nowM = new Date().getHours()*60 + new Date().getMinutes();
  const now = date===today && nowM >= R85_H0*60 ? '<div class="r85-now" style="top:'+((nowM - R85_H0*60)/60*R85_PX).toFixed(1)+'px"><i></i></div>' : '';
  return '<section class="cx-card cx-month r85-day">'+
    '<div class="cx-mh r85-dh"><button class="cx-arrow" data-action="r85DayMove" data-id="-1" aria-label="Previous day">&#8249;</button><b>'+(lab ? lab+' · ' : '')+escapeHtml(dn)+'</b><button class="cx-arrow" data-action="r85DayMove" data-id="1" aria-label="Next day">&#8250;</button>'+
      '<span class="r85-dq">'+(date!==today ? '<button class="cx-chip" data-action="r85DayGo" data-id="0">Today</button>' : '')+(date!==addDays(today, 1) ? '<button class="cx-chip" data-action="r85DayGo" data-id="1">Tomorrow</button>' : '')+'</span>'+
      '<span style="flex:1"></span>'+(r85PlanFor(date).length ? '<button class="cx-chip" data-action="r85PlanClear" data-id="'+date+'">Clear plan</button>' : '')+'<button class="cx-chip r85-rt" data-action="r85RoutineOpen">&#10024; Routine</button>'+r85ModeSwitch()+'</div>'+
    '<div class="r85-tl" id="r85Tl"><div class="r85-tl-in" style="height:'+((24 - R85_H0)*R85_PX)+'px">'+hours+'<div class="r85-bs">'+blocks+'</div>'+now+'</div></div>'+
    
  '</section>';
}
function r85ModeSwitch(){ const d = ui.r85CalMode==='day'; return '<span class="r85-ms"><button class="'+(d ? '' : 'is-on')+'" data-action="r85CalMode" data-id="month">Month</button><button class="'+(d ? 'is-on' : '')+'" data-action="r85CalMode" data-id="day">Day</button></span>'; }
function r85CutSection(h, marker){
  const i = h.indexOf(marker); if(i < 0) return null;
  let depth = 0, j = -1; const re = /<\/?section\b[^>]*>/g; re.lastIndex = i; let m;
  while((m = re.exec(h))){ depth += m[0][1]==='/' ? -1 : 1; if(depth===0){ j = re.lastIndex; break; } }
  return j > i ? h.slice(i, j) : null;
}
renderCalendar = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const mk = '<section class="cx-card cx-month"';
    if(ui.r85CalMode!=='day'){
      return h.replace(/(<section class="cx-card cx-month"[^>]*>\s*<div class="cx-mh">[\s\S]*?<button class="cx-arrow"[\s\S]*?<\/button>[\s\S]*?<button class="cx-arrow"[\s\S]*?<\/button>)/, function(m){ return m+r85ModeSwitch(); });
    }
    const cut = r85CutSection(h, mk); if(!cut) return h;
    return h.replace(cut, function(){ return r85DayHtml(); });
  };
})(renderCalendar);
// open on the hour that matters (now, or the morning)
afterRenderHooks.push(function(){
  const tl = document.getElementById('r85Tl'); if(!tl || tl.r85Scrolled===r85DayDate()) return;
  tl.r85Scrolled = r85DayDate();
  const m = r85DayDate()===todayStr() ? new Date().getHours()*60 + new Date().getMinutes() - 90 : 7*60;
  tl.scrollTop = Math.max(0, (m - R85_H0*60)/60*R85_PX);
});
ACTIONS.r85CalMode = function(el, e, m){ ui.r85CalMode = m==='day' ? 'day' : 'month'; if(m==='day' && !ui.r85Day) ui.r85Day = todayStr(); playTick(); renderView(); };
ACTIONS.r85DayMove = function(el, e, n){ ui.r85Day = addDays(r85DayDate(), Number(n)); playTick(); renderView(); };
ACTIONS.r85DayGo = function(el, e, n){ ui.r85Day = addDays(todayStr(), Number(n)); playTick(); renderView(); };
function r85PlanOpen(date){ ui.view = 'calendar'; ui.r85CalMode = 'day'; ui.r85Day = date || addDays(todayStr(), 1); renderView(); }
ACTIONS.r85WakeOpen = function(){ try{ addSheetClose('r85RoutineSheet'); }catch(e){} openWakeSetup(); ui.alarmTab = 'wake'; try{ renderWakeSetupInto(); }catch(e){} };
ACTIONS.r85WorkOpen = function(){ try{ addSheetClose('r85RoutineSheet'); }catch(e){} openWakeSetup(); ui.alarmTab = 'work'; try{ renderWakeSetupInto(); }catch(e){} };
ACTIONS.r85EvOpen = function(el, e, id){ openCalEventModal(id); };
ACTIONS.r85Habit = function(el, e, v){
  if(e && e.stopPropagation) e.stopPropagation();
  const q = String(v).split('|'), f = state.focus; f.r85Hab = f.r85Hab || {}; const D = f.r85Hab[q[0]] = f.r85Hab[q[0]] || {};
  if(D[q[1]]) delete D[q[1]]; else { D[q[1]] = Date.now(); const r = r85Routine().find(function(x){ return x.id===q[1]; }); const n = r85HabitStreak(q[1]); showToast((r ? r.title : 'Habit')+' done'+(n > 1 ? ' · '+n+' in a row' : '')+'.', {icon:'&#10024;'}); }
  persist('focus'); playTick(); renderView();
};

// ---------------- planning an hour ----------------
ACTIONS.r85Slot = function(el, e, v){
  const q = String(v).split('|'); ui.r85Edit = {date:q[0], id:null, start:q[1], end:r85Hm(r85Min(q[1]) + 60), title:'', remind:true};
  addSheetOpen('r85PlanSheet', r85PlanSheetHtml, 'r85PlanTitle');
};
ACTIONS.r85PlanEdit = function(el, e, v){
  const q = String(v).split('|'), p = r85PlanFor(q[0]).find(function(x){ return x.id===q[1]; }); if(!p) return;
  ui.r85Edit = {date:q[0], id:p.id, start:p.start, end:p.end, title:p.title, remind:!!p.remind, taskId:p.taskId || null};
  addSheetOpen('r85PlanSheet', r85PlanSheetHtml, 'r85PlanTitle');
};
function r85PlanSheetHtml(){
  const E = ui.r85Edit || {}; if(!E.date) return '';
  const T = state.tasks.items.filter(function(t){ return t.status!=='done' && !(t.master && t.master.kind); }).sort(function(a, b){ return (a.status==='today' ? 0 : 1) - (b.status==='today' ? 0 : 1); }).slice(0, 8);
  const lens = [[30, '30m'], [60, '1h'], [90, '1.5h'], [120, '2h'], [180, '3h']], len = r85Min(E.end) - r85Min(E.start);
  return asHead('&#128336;', (E.id ? 'Edit ' : 'Plan ')+fmt12Hour(E.start)+' · '+new Date(E.date+'T12:00:00').toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'}))+
    '<div class="r85-ps"><input class="input r85-pt" id="r85PlanTitle" maxlength="80" placeholder="What are you doing then?" value="'+escapeHtml(E.title || '')+'">'+
      (T.length && !E.id ? '<div class="r85-ptk"><small>Or a task</small>'+T.map(function(t){ return '<button class="'+(E.taskId===t.id ? 'is-on' : '')+'" data-action="r85PlanTask" data-id="'+t.id+'">'+escapeHtml(t.title.slice(0, 40))+'</button>'; }).join('')+'</div>' : '')+
      '<div class="r85-prow"><span>Starts</span><input class="input input-sm" type="time" id="r85PlanStart" value="'+escapeHtml(E.start)+'"><span>For</span><span class="r85-lens">'+lens.map(function(l){ return '<button class="'+(len===l[0] ? 'is-on' : '')+'" data-action="r85PlanLen" data-id="'+l[0]+'">'+l[1]+'</button>'; }).join('')+'</span></div>'+
      '<label class="r85-prow r85-rem"><input type="checkbox" id="r85PlanRemind"'+(E.remind ? ' checked' : '')+'> Heads-up when it starts</label>'+
    '</div>'+
    '<div class="as-f">'+(E.id ? '<button class="btn btn-ghost" data-action="r85PlanDel">Remove</button>' : '')+'<button class="btn btn-primary hs-go" data-action="r85PlanSave">'+(E.id ? 'Save' : 'Add to the plan')+'</button></div>';
}
function r85PlanRead(){ const E = ui.r85Edit || {}; const t = document.getElementById('r85PlanTitle'), s = document.getElementById('r85PlanStart'), r = document.getElementById('r85PlanRemind'); if(t) E.title = t.value; if(s && s.value){ const len = r85Min(E.end) - r85Min(E.start); E.start = s.value; E.end = r85Hm(r85Min(s.value) + len); } if(r) E.remind = r.checked; return E; }
ACTIONS.r85PlanTask = function(el, e, id){ const E = r85PlanRead(), t = state.tasks.items.find(function(x){ return x.id===id; }); if(!t) return; E.taskId = E.taskId===id ? null : id; if(E.taskId) E.title = t.title; playTick(); addSheetRefresh('r85PlanSheet'); };
ACTIONS.r85PlanLen = function(el, e, n){ const E = r85PlanRead(); E.end = r85Hm(r85Min(E.start) + Number(n)); playTick(); addSheetRefresh('r85PlanSheet'); };
ACTIONS.r85PlanSave = function(){
  const E = r85PlanRead(); const title = String(E.title || '').trim(); if(!title){ const t = document.getElementById('r85PlanTitle'); if(t) t.focus(); return; }
  const L = r85PlanFor(E.date); let p = E.id ? L.find(function(x){ return x.id===E.id; }) : null;
  if(!p){ p = {id:uid()}; L.push(p); }
  Object.assign(p, {title:title.slice(0, 80), start:E.start, end:E.end, remind:!!E.remind, taskId:E.taskId || null});
  L.sort(function(a, b){ return a.start.localeCompare(b.start); });
  persist('focus'); addSheetClose('r85PlanSheet'); playTick(); renderView();
};
ACTIONS.r85PlanDel = function(){ const E = ui.r85Edit || {}; const L = r85PlanFor(E.date), i = L.findIndex(function(x){ return x.id===E.id; }); if(i >= 0) L.splice(i, 1); persist('focus'); addSheetClose('r85PlanSheet'); renderView(); };
ACTIONS.r85PlanClear = function(el, e, date){ uiConfirm({title:'Clear the plan for this day?', text:'Your routine stays.', ok:'Clear'}).then(function(ok){ if(!ok) return; state.focus.r85Plan[date] = []; persist('focus'); renderView(); }); };

// ---------------- the routine ----------------
ACTIONS.r85RoutineOpen = function(){ addSheetOpen('r85RoutineSheet', r85RoutineSheetHtml); const o = document.getElementById('r85RoutineSheet'); if(o) o.classList.add('r59-wide'); };
function r85RoutineSheetHtml(){
  const L = r85Routine().slice().sort(function(a, b){ return String(a.start).localeCompare(String(b.start)); });
  const DOW = [['1', 'M'], ['2', 'T'], ['3', 'W'], ['4', 'T'], ['5', 'F'], ['6', 'S'], ['0', 'S']];
  const row = function(r){
    const K = R85_KINDS[r.kind] || R85_KINDS.block, st = r.kind==='habit' ? r85HabitStreak(r.id) : 0;
    return '<div class="r85-rr" style="--c:'+K.c+'"><i>'+K.i+'</i>'+
      '<input class="input input-sm r85-rr-t" data-r85r="title:'+r.id+'" value="'+escapeHtml(r.title)+'" maxlength="40">'+
      '<span class="r85-rr-tm"><input class="input input-sm" type="time" data-r85r="start:'+r.id+'" value="'+escapeHtml(r.start || '')+'"><em>–</em><input class="input input-sm" type="time" data-r85r="end:'+r.id+'" value="'+escapeHtml(r.end || '')+'"></span>'+
      '<span class="r85-rr-d">'+DOW.map(function(d){ return '<button class="'+(arr(r.days).map(String).indexOf(d[0]) >= 0 ? 'is-on' : '')+'" data-action="r85RDay" data-id="'+r.id+'|'+d[0]+'">'+d[1]+'</button>'; }).join('')+'</span>'+
      '<span class="r85-rr-act"><button class="r85-rr-k'+(r.kind==='habit' ? ' is-on' : '')+'" data-action="r85RHabit" data-id="'+r.id+'" title="A habit you check off">'+(r.kind==='habit' ? '&#10024; Habit'+(st > 1 ? ' · '+st : '') : 'Block')+'</button>'+
      '<button class="r85-rr-b'+(r.remind!==false ? ' is-on' : '')+'" data-action="r85RRemind" data-id="'+r.id+'" title="Heads-up when it starts">&#128276;</button>'+
      '<button class="r85-rr-x" data-action="r85RDel" data-id="'+r.id+'" title="Remove">&#10005;</button></span></div>';
  };
  let fixed = '';
  try{ const w = wakeCfg(); if(w && w.enabled) fixed += '<button class="r85-fx" data-action="r85WakeOpen"><i>&#9200;</i>Wake up '+escapeHtml(fmt12Hour(w.time))+'</button>'; }catch(e){}
  try{ const w = workCfg(); if(w.enabled) fixed += '<button class="r85-fx" data-action="r85WorkOpen"><i>&#128188;</i>Work '+escapeHtml(fmt12Hour(w.start))+' – '+escapeHtml(fmt12Hour(w.end))+(w.lunchOn!==false && w.lunch ? ' · lunch '+escapeHtml(fmt12Hour(w.lunch)) : '')+'</button>'; }catch(e){}
  return asHead('&#10024;', 'Your routine')+
    '<div class="r85-rt-s">'+(fixed ? '<div class="r85-fxs">'+fixed+'</div>' : '')+
      (L.length ? '<div class="r85-rrs">'+L.map(row).join('')+'</div>' : '<div class="r85-rt-e">What happens most days: lunch, the gym, reading, a walk. It shows on Calendar → Day, and habits get a check.</div>')+
      '<div class="r85-rt-add"><small>Add</small>'+R85_PRESETS.filter(function(p){ return !L.some(function(r){ return r.title===p[0]; }); }).map(function(p){ return '<button data-action="r85RAdd" data-id="'+escapeHtml(p.join('|'))+'">'+escapeHtml(p[0])+'</button>'; }).join('')+'<button data-action="r85RAdd" data-id="">+ Your own</button></div>'+
    '</div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r85RoutineDone">Done</button></div>';
}
function r85RFind(id){ return r85Routine().find(function(x){ return x.id===id; }); }
function r85RSave(){ persist('focus'); addSheetRefresh('r85RoutineSheet'); }
ACTIONS.r85RAdd = function(el, e, v){
  const p = String(v || '').split('|');
  r85Routine().push({id:uid(), title:p[0] || 'New block', kind:p[1] || 'block', start:p[2] || '09:00', end:p[3] || '10:00', days:p[1]==='meal' || p[0]==='Deep work' ? ['1', '2', '3', '4', '5'] : ['0', '1', '2', '3', '4', '5', '6'], remind:true});
  playTick(); r85RSave();
};
ACTIONS.r85RDay = function(el, e, v){ const q = String(v).split('|'), r = r85RFind(q[0]); if(!r) return; const L = arr(r.days).map(String), i = L.indexOf(q[1]); if(i >= 0) L.splice(i, 1); else L.push(q[1]); r.days = L; playTick(); r85RSave(); };
ACTIONS.r85RHabit = function(el, e, id){ const r = r85RFind(id); if(!r) return; r.kind = r.kind==='habit' ? 'block' : 'habit'; playTick(); r85RSave(); };
ACTIONS.r85RRemind = function(el, e, id){ const r = r85RFind(id); if(!r) return; r.remind = r.remind===false; playTick(); r85RSave(); };
ACTIONS.r85RDel = function(el, e, id){ const L = r85Routine(), i = L.findIndex(function(x){ return x.id===id; }); if(i >= 0) L.splice(i, 1); playTick(); r85RSave(); };
ACTIONS.r85RoutineDone = function(){ addSheetClose('r85RoutineSheet'); renderView(); };
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.getAttribute) return; const a = t.getAttribute('data-r85r'); if(!a) return;
  const q = a.split(':'), r = r85RFind(q[1]); if(!r) return;
  if(q[0]==='title') r.title = t.value.trim().slice(0, 40) || r.title; else r[q[0]] = t.value;
  persist('focus');
}, true);

// ---------------- heads-ups when a block starts ----------------
const R85R = {fired:{}};
function r85Remind(){
  const d = todayStr(), m = new Date().getHours()*60 + new Date().getMinutes();
  r85DayBlocks(d).forEach(function(b){
    if(!(b.src==='routine' || b.src==='plan') || !b.remind || b.s!==m) return;
    const k = d+'|'+b.src+'|'+(b.id || b.title)+'|'+b.s; if(R85R.fired[k]) return; R85R.fired[k] = 1;
    const K = R85_KINDS[b.k] || R85_KINDS.block;
    showToast(b.title+' · now until '+fmt12Hour(r85Hm(b.e)), {icon:K.i, duration:9000});
    try{ if('Notification' in window && Notification.permission==='granted') new Notification('Operator: '+b.title, {body:'Now until '+fmt12Hour(r85Hm(b.e)), silent:false}); }catch(e){}
  });
}
setInterval(function(){ try{ r85Remind(); }catch(e){} }, 20000);

// ---------------- Op ----------------
OP_TOOLS.push({name:'add_to_routine', description:'Add a block or habit to his daily routine (shows on Calendar → Day every day it applies, with a heads-up when it starts). days: 0=Sun … 6=Sat, default every day. habit:true for something he checks off (gym, read, walk).',
  input_schema:{type:'object', properties:{title:{type:'string'}, start:{type:'string', description:'HH:MM 24h'}, end:{type:'string', description:'HH:MM 24h'}, days:{type:'array', items:{type:'integer'}}, habit:{type:'boolean'}}, required:['title', 'start'], additionalProperties:false}});
OP_TOOLS.push({name:'plan_day', description:'Put a block on his hour-by-hour plan for a day (default tomorrow): e.g. "edit Coral reels 9 to 11".',
  input_schema:{type:'object', properties:{date:{type:'string', description:'YYYY-MM-DD, default tomorrow'}, start:{type:'string', description:'HH:MM 24h'}, end:{type:'string', description:'HH:MM 24h'}, title:{type:'string'}}, required:['start', 'title'], additionalProperties:false}});
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='add_to_routine'){ const s = r85Min(x.start); if(s==null) throw new Error('start must be HH:MM'); const e = r85Min(x.end) || s + 30; r85Routine().push({id:uid(), title:String(x.title).slice(0, 40), kind:x.habit ? 'habit' : 'block', start:r85Hm(s), end:r85Hm(e), days:arr(x.days).length ? x.days.map(String) : ['0', '1', '2', '3', '4', '5', '6'], remind:true}); persist('focus'); renderView(); return 'added '+x.title+' to the routine at '+fmt12Hour(r85Hm(s)); }
    if(name==='plan_day'){ const date = /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : addDays(todayStr(), 1), s = r85Min(x.start); if(s==null) throw new Error('start must be HH:MM'); const e = r85Min(x.end) || s + 60; r85PlanFor(date).push({id:uid(), title:String(x.title).slice(0, 80), start:r85Hm(s), end:r85Hm(e), remind:true}); persist('focus'); renderView(); return 'planned '+x.title+' '+fmt12Hour(r85Hm(s))+'–'+fmt12Hour(r85Hm(e))+' on '+date; }
    return base.apply(this, arguments);
  };
})(opRunTool);

// ---------------- nudges on Today ----------------
// One quiet card at a time (the same look as the 🍅 one), only when you're not working, in the day, and never more
// than once every two hours. It points at whatever you've left longest: the journal, your vision board,
// Inspiration, or five minutes on a task. ✕ hides that one for today.
function r85Seen(){ const p = state.profile; if(!p.r85Seen || typeof p.r85Seen!=='object') p.r85Seen = {}; return p.r85Seen; }
function r85Mark(k){ r85Seen()[k] = Date.now(); persist('profile'); }
openInspire = (function(base){ return function(){ try{ r85Mark('insp'); }catch(e){} return base.apply(this, arguments); }; })(openInspire);
showBoardsPage = (function(base){ return function(){ try{ r85Mark('vision'); }catch(e){} return base.apply(this, arguments); }; })(showBoardsPage);
function r85DaysSince(ts){ return ts ? (Date.now() - ts)/86400000 : 999; }
function r85LastJournal(){ let t = 0; const up = typeof updatesTypeId==='function' ? updatesTypeId() : null; arr(state.journal.entries).forEach(function(e){ if(!e || e.by==='op' || (up && e.mood===up)) return; t = Math.max(t, Number(e.timestamp) || 0); }); return t; }
function r85NudgeTask(){
  const L = state.tasks.items.filter(function(t){ return t.status!=='done' && !(t.master && t.master.kind) && !t.isVideoIdea; });
  const w = function(t){ return (t.status==='today' ? 0 : 10) + (t.priority==='high' ? 0 : t.priority==='med' ? 2 : 4); };
  return L.sort(function(a, b){ return w(a) - w(b) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')); })[0] || null;
}
function r85Nudges(){
  const out = [], S = r85Seen();
  const jd = r85DaysSince(r85LastJournal());
  if(jd >= 2) out.push({k:'journal', w:jd, i:'&#9998;&#65039;', t:jd > 30 ? 'Two minutes in the journal. What’s on your mind?' : 'It’s been '+Math.floor(jd)+' days. Two minutes in the journal?', b:'Write', act:'r85NJournal'});
  if(typeof masterVisionBoard==='function' && masterVisionBoard()){ const vd = r85DaysSince(S.vision); if(vd >= 4) out.push({k:'vision', w:vd, i:'&#127775;', t:'One minute with your vision board. Remember what it’s for.', b:'Open it', act:'r85NVision'}); }
  const id = r85DaysSince(S.insp); if(id >= 4) out.push({k:'insp', w:id, i:'&#10024;', t:'Five minutes of inspiration. Save one thing that moves you.', b:'Open', act:'r85NInsp'});
  const t = r85NudgeTask(); if(t) out.push({k:'task:'+t.id, w:3.5, i:'&#127813;', t:'The first five minutes of “'+t.title.slice(0, 60)+'”. Just those.', b:'Start 5 min', act:'r85NTask', id:t.id});
  return out.sort(function(a, b){ return b.w - a.w; });
}
function r85Hour(){ return new Date().getHours(); }
function r85NudgeNow(){
  if(state.focus.activeSession || (state.modes && state.modes.active)) return null;
  if(typeof stuckNow==='function' && stuckNow()) return null;
  const h = r85Hour(); if(h < 8 || h >= 22) return null;
  const S = r85Seen(), d = todayStr(); if(S.nAt && Date.now() - S.nAt < 2*3600000 && S.nKey!==ui.r85NShown) return null;
  const off = (S.off && S.off.date===d) ? S.off.k : [];
  return r85Nudges().find(function(n){ return off.indexOf(n.k.split(':')[0]) < 0; }) || null;
}
function r85NudgeHtml(){
  const n = r85NudgeNow(); if(!n) return '';
  if(ui.r85NShown!==n.k){ ui.r85NShown = n.k; const S = r85Seen(); S.nAt = Date.now(); S.nKey = n.k; }
  return '<div class="stuck r85-nudge"><i class="r85-ni">'+n.i+'</i><span class="stuck-h">'+escapeHtml(n.t)+'</span>'+
    '<button class="op-btn" data-action="'+n.act+'" data-id="'+escapeHtml(n.id || '')+'">'+escapeHtml(n.b)+'</button><button class="stuck-x" data-action="r85NOff" data-id="'+escapeHtml(n.k.split(':')[0])+'" title="Not today">&#10005;</button></div>';
}
renderToday = (function(base){
  return function(){
    const h = base.apply(this, arguments), card = r85NudgeHtml();
    if(!card || h.indexOf('<div class="today-panels') < 0) return h;
    return h.replace('<div class="today-panels', function(){ return card+'<div class="today-panels'; });
  };
})(renderToday);
ACTIONS.r85NOff = function(el, e, k){ const S = r85Seen(), d = todayStr(); if(!S.off || S.off.date!==d) S.off = {date:d, k:[]}; if(S.off.k.indexOf(k) < 0) S.off.k.push(k); S.nAt = Date.now(); ui.r85NShown = null; persist('profile'); renderView(); };
ACTIONS.r85NJournal = function(){ r85Mark('journal'); ui.view = 'personal'; ui.personalTab = 'journal'; ui.journalMode = 'entries'; renderView(); setTimeout(function(){ const t = document.getElementById('journalPageText'); if(t) t.focus(); }, 80); };
ACTIONS.r85NVision = function(){ ACTIONS.openVisionFull(); };
ACTIONS.r85NInsp = function(){ openInspire(); };
ACTIONS.r85NTask = function(el, e, id){
  r85Mark('task'); const S = r85Seen(); S.off = S.off && S.off.date===todayStr() ? S.off : {date:todayStr(), k:[]}; if(S.off.k.indexOf('task') < 0) S.off.k.push('task'); persist('profile');
  const t = state.tasks.items.find(function(x){ return x.id===id; }); if(t && t.status!=='today'){ t.status = 'today'; persist('tasks'); }
  ui.stagedTaskId = id; openLockSeq(); if(ui.lockSeq){ ui.lockSeq.method = 'pomodoro'; renderLockSeqInto(); }
};
