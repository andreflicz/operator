// ============ ROUND 92 ============
// Personal → Standard (what used to be Streaks: today's standard, one clean list) and a new Personal → Streaks
// (commitments for a set time: 75 Hard, NNN, New Year…, with the numbers). "Before you say yes" is gone.
// The routine says what it is (on your work days by default; "check it off" means a daily tick with a streak).
// Edit my week shows the days reels are due. Calendar (Mac + phone) shows reels as the client, short, in its colour.
// NFC tags can be made for a client (shoot there, log a touch) and for the journal (an app update, a section).
// The phone gets a Personal tab: today's standard, health (workout, food, weight), journal, streaks, level.

// ---------------- the standard: one list ----------------
function r92Short(t){ return t.label==='Reach out to a client or lead' ? 'Reach out' : t.label; }
function r92Off(d){ try{ return r80Met('work', d)===null; }catch(e){ return false; } }
function r92ItemRun(id){
  let n = 0; const t = todayStr(), C = arr(state.standards.completions);
  const has = function(d){ const r = C.find(function(x){ return x.date===d; }); return !!(r && arr(r.doneIds).indexOf(id) >= 0); };
  for(let i = 0; i < 120; i++){ const d = addDays(t, -i); if(has(d)) n++; else if(i > 0) break; }
  return n;
}
function r92Rows(d){
  d = d || todayStr();
  const rows = [], M = typeof r80M==='function' ? r80M() : {};
  const dw = state.standards.deepWorkTargetMinutes || 180;
  const R = function(id){ try{ return r80Run(id); }catch(e){ return {run:0, today:null}; } };
  let wm = 0; try{ wm = standardWorkMinutesFor(d); }catch(e){}
  const off = r92Off(d);
  rows.push({id:'work', icon:'&#9201;', label:'Deep work', auto:true, core:true, met:off ? null : wm >= dw, sub:off ? 'Day off' : fmtDurationLabel(Math.min(wm, dw))+' of '+fmtDurationLabel(dw), pct:off ? 0 : Math.min(1, wm/dw), run:R('work').run});
  let tr = false; try{ tr = trainedDoneFor(d); }catch(e){}
  rows.push({id:'workout', icon:'&#128170;', label:'Workout', auto:true, core:true, met:!!tr, sub:tr ? 'Done' : 'Not yet', run:R('workout').run});
  (typeof R80_MASTER!=='undefined' ? R80_MASTER : []).forEach(function(m){
    if(m.id==='work' || m.id==='workout' || !M[m.id] || !R80_TRACK[m.id]) return;
    const T = R80_TRACK[m.id], v = r80Met(m.id, d);
    rows.push({id:m.id, icon:T.icon, label:r92Short(T), auto:true, met:v, sub:T.sub ? T.sub(d) : (v===null ? 'Day off' : v ? 'Done' : 'Not yet'), run:R(m.id).run});
  });
  const C = arr(state.standards.completions).find(function(x){ return x.date===d; });
  arr(state.standards.items).forEach(function(it){ const on = !!(C && arr(C.doneIds).indexOf(it.id) >= 0); rows.push({id:it.id, icon:'', label:it.label, auto:false, met:on, sub:'', run:r92ItemRun(it.id)}); });
  return rows;
}
function r92DayRun(){
  let n = 0; const t = todayStr();
  try{ if(dayStandardsComplete(t)) n++; }catch(e){}
  for(let i = 1; i < 200; i++){ const d = addDays(t, -i); if(r92Off(d)) continue; let ok = false; try{ ok = dayStandardsComplete(d); }catch(e){} if(ok) n++; else break; }
  return n;
}
function r92Ring(p){ const r = 46, c = 2*Math.PI*r; return '<svg viewBox="0 0 108 108" class="r92-ring"><circle cx="54" cy="54" r="'+r+'" class="t"/><circle cx="54" cy="54" r="'+r+'" class="a" style="stroke-dasharray:'+c.toFixed(1)+';stroke-dashoffset:'+(c*(1 - p)).toFixed(1)+'"/></svg>'; }
function r92StandardHtml(){
  const d = todayStr(), rows = r92Rows(d), live = rows.filter(function(r){ return r.met!==null; }), met = live.filter(function(r){ return r.met; }).length;
  const left = live.filter(function(r){ return !r.met; }).map(function(r){ return r.label; });
  const run = r92DayRun(), off = r92Off(d), M = typeof r80M==='function' ? r80M() : {};
  const q = typeof r66Quote==='function' ? r66Quote() : null;
  const dwOpts = [60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480], dw = state.standards.deepWorkTargetMinutes || 180;
  const hero = '<section class="r92-hero">'+
    '<div class="r92-rw">'+r92Ring(live.length ? met/live.length : 0)+'<div class="r92-rn"><b>'+met+'</b><span>of '+live.length+'</span></div></div>'+
    '<div class="r92-hm"><small>'+escapeHtml(new Date().toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'}))+(off ? ' · day off' : '')+'</small>'+
      '<h2>'+(live.length && met===live.length ? 'Standard met.' : 'Today’s standard')+'</h2>'+
      '<p>'+(live.length && met===live.length ? 'Every line done. That’s the bar.' : left.length ? escapeHtml(left.length===1 ? 'Left: '+left[0] : 'Left: '+left.slice(0, -1).join(', ')+' and '+left[left.length - 1]) : '')+'</p></div>'+
    '<div class="r92-run"><b>'+run+'</b><span>'+(run===1 ? 'day' : 'days')+' in a row</span></div></section>';
  const row = function(r){
    const st = r.met===null ? 'is-off' : r.met ? 'is-ok' : '';
    return '<div class="r92-r '+st+'">'+
      (r.auto ? '<span class="r92-ck" title="Checks itself">'+(r.met ? '&#10003;' : '')+'</span>' : '<button class="r92-ck" data-action="toggleStandard" data-id="'+escapeHtml(r.id)+'" aria-label="Done">'+(r.met ? '&#10003;' : '')+'</button>')+
      '<span class="r92-i">'+r.icon+'</span>'+
      '<span class="r92-n"><b>'+escapeHtml(r.label)+'</b>'+(r.sub ? '<small>'+escapeHtml(r.sub)+'</small>' : '')+(r.pct!=null && r.met!==null ? '<u><i style="width:'+Math.round(r.pct*100)+'%"></i></u>' : '')+'</span>'+
      (r.id==='work' ? '<select class="input r92-dw" data-r63-std="dw" title="Deep work goal">'+dwOpts.map(function(m){ return '<option value="'+m+'"'+(m===dw ? ' selected' : '')+'>'+fmtDurationLabel(m)+'</option>'; }).join('')+'</select>' : '')+
      (r.auto ? '<em class="r92-auto">auto</em>' : '')+
      '<span class="r92-c">'+(r.run ? '<b>'+r.run+'</b>'+(r.run===1 ? 'day' : 'days') : '')+'</span>'+
      (r.core ? '<span class="r92-x"></span>' : '<button class="r92-x" data-action="'+(r.auto ? 'r80Master' : 'r63StdDel')+'" data-id="'+escapeHtml(r.id)+'" aria-label="Take it off">&times;</button>')+
    '</div>';
  };
  const offAuto = (typeof R80_MASTER!=='undefined' ? R80_MASTER : []).filter(function(m){ return m.id!=='work' && m.id!=='workout' && !M[m.id] && R80_TRACK[m.id]; });
  const add = ui.r92Add ? '<div class="r92-add"><div class="r92-adds">'+offAuto.map(function(m){ const T = R80_TRACK[m.id]; return '<button data-action="r80Master" data-id="'+m.id+'" title="'+escapeHtml(m.line || '')+'">'+T.icon+' '+escapeHtml(r92Short(T))+'</button>'; }).join('')+'</div>'+
      '<div class="r92-addo"><input class="input" id="r63StdNew" placeholder="Something you tick yourself, e.g. No phone in bed"><button class="btn btn-sm btn-primary" data-action="r63StdAdd">Add</button><button class="btn btn-sm btn-ghost" data-action="r92Add">Done</button></div></div>'
    : '<button class="r92-plus" data-action="r92Add">+ Add to the standard</button>';
  // the last 14 days
  let dots = '';
  for(let i = 13; i >= 0; i--){ const x = addDays(d, -i), o = r92Off(x); let ok = false; try{ ok = dayStandardsComplete(x); }catch(e){}
    dots += '<div class="r92-d '+(o ? 'is-off' : ok ? 'is-ok' : x===d ? 'is-t' : 'is-miss')+'"><i></i><small>'+escapeHtml(weekdayShort(x).slice(0, 1))+'</small></div>'; }
  return '<div class="r92s">'+hero+
    '<section class="r92-card"><div class="r92-ch"><h3>The list</h3><span>Auto lines check themselves. Tap the circle on your own.</span></div>'+rows.map(row).join('')+add+'</section>'+
    '<section class="r92-card r92-hist"><div class="r92-ch"><h3>Last two weeks</h3><button class="r43-link" data-action="r92GoSched">Work days come from your week &#8594;</button></div><div class="r92-ds">'+dots+'</div></section>'+
    (q ? '<div class="r92-q">“'+escapeHtml(q[0])+'”<small>'+escapeHtml(q[1])+'</small></div>' : '')+
  '</div>';
}
ACTIONS.r92Add = function(){ ui.r92Add = !ui.r92Add; playTick(); renderView(); if(ui.r92Add) setTimeout(function(){ const i = document.getElementById('r63StdNew'); if(i) i.focus(); }, 30); };
ACTIONS.r92GoSched = function(){ ui.personalTab = 'schedule'; ui.r86SchedEdit = true; renderView(); };
// "Before you say yes": gone everywhere
r80AskHtml = function(){ return ''; };
r81RulesHtml = function(){ return ''; };

// ---------------- Streaks: commitments for a set time ----------------
(function(){
  const drop = ['soft', 'medium', 'eat30', 'habit66', 'monk90'];
  for(let i = R63_PRESETS.length - 1; i >= 0; i--) if(drop.indexOf(R63_PRESETS[i].id) >= 0) R63_PRESETS.splice(i, 1);
  const before = function(o, id){ const i = R63_PRESETS.findIndex(function(p){ return p.id===id; }); R63_PRESETS.splice(i < 0 ? R63_PRESETS.length : i, 0, o); };
  before({id:'nnn', level:2, name:'No Nut November', days:30, strict:'reset', icon:'&#128683;', line:'30 days. Slip once and it’s day 1. Any month counts.', rules:[{label:'Stayed clean today', cue:''}, {label:'No porn', cue:''}]}, 'clean30');
  before({id:'newyear', level:2, name:'New Year 31', days:31, strict:'twice', icon:'&#127878;', line:'The first month sets the year: up early, train, read, plan tomorrow.', rules:[{label:'Up by 7', cue:''}, {label:'Train', cue:''}, {label:'Read 10 pages', cue:''}, {label:'Plan tomorrow tonight', cue:'Before bed'}]}, 'clean30');
  R63_LADDER.length = 0; ['reset7', 'first', 'monk30', 'hard'].forEach(function(x){ R63_LADDER.push(x); });
})();
function r92ChStats(c){
  const s = r63Status(c), end = c.ended ? c.ended.date : todayStr();
  let done = 0, total = 0; for(let d = c.start; d <= end; d = addDays(d, 1)){ total++; if(r63DayDone(c, d)) done++; }
  return {s:s, done:done, total:total, rate:total ? done/total : 0};
}
function r92StatsHtml(){
  const L = r63List(); if(!L.length) return '';
  const fin = L.filter(function(c){ return c.ended && c.ended.done; }), quit = L.filter(function(c){ return c.ended && !c.ended.done; }), act = L.filter(function(c){ return !c.ended; });
  let days = 0, best = 0, resets = 0; const per = L.map(function(c){ const x = r92ChStats(c); days += x.done; best = Math.max(best, x.s.best); resets += x.s.restarts; return {c:c, x:x}; });
  const rate = fin.length + quit.length ? Math.round(fin.length/(fin.length + quit.length)*100) : null;
  const tile = function(v, l){ return '<div><b>'+v+'</b><span>'+l+'</span></div>'; };
  const bars = per.slice(-8).reverse().map(function(p){
    const c = p.c, x = p.x, n = Math.min(c.days, 90); let row = '';
    for(let i = 0; i < n; i++){ const d = addDays(c.start, i), past = d <= (c.ended ? c.ended.date : todayStr()); row += '<i class="'+(!past ? '' : r63DayDone(c, d) ? 'is-ok' : d===todayStr() ? 'is-t' : 'is-miss')+'"></i>'; }
    return '<div class="r92-cb"><div class="r92-cbh"><b>'+escapeHtml(c.name)+'</b><span>'+(c.ended ? (c.ended.done ? '&#127942; finished' : 'stopped') : 'day '+x.s.day+' of '+c.days)+' · '+Math.round(x.rate*100)+'% of days'+(x.s.restarts ? ' · '+x.s.restarts+' restart'+(x.s.restarts===1 ? '' : 's') : '')+'</span></div><div class="r92-cbd" style="--n:'+Math.min(n, 45)+'">'+row+'</div></div>';
  }).join('');
  return '<section class="r65-sec r92-an"><div class="r65-h">Your streaks in numbers</div><div class="r92-tiles">'+tile(act.length, 'running')+tile(fin.length, 'finished')+tile(rate==null ? '–' : rate+'%', 'finish rate')+tile(days, 'days kept')+tile(best, 'best run')+tile(resets, 'restarts')+'</div>'+bars+'</section>';
}
function r92StreaksHtml(){
  let h = r63Tab();
  ['<section class="r65-sec r65-std"', '<div class="r63-sec r80-ms', '<section class="r65-sec r81-ask'].forEach(function(mk){ for(let g = 0; g < 3; g++){ const cut = r60Cut(h, mk); if(!cut) break; h = h.replace(cut.html, ''); } });
  const an = r92StatsHtml();
  if(an){ const i = h.indexOf('<section class="r65-sec"><div class="r65-h">Past streaks'); h = i >= 0 ? h.slice(0, i)+an+h.slice(i) : h.replace(/<div class="r65-foot">/, function(m){ return an+m; }); }
  return h;
}
renderPersonal = (function(base){
  return function(){
    const want = ui.personalTab, ch = want==='challenges';
    if(ch) ui.personalTab = 'streaks';
    let h; try{ h = base.apply(this, arguments); } finally { if(ch) ui.personalTab = 'challenges'; }
    h = h.replace(/(<div class="tab[^"]*" data-action="personalTab" data-tab="streaks">)Streaks(<\/div>)/, function(m, a, b){ return (ch ? a.replace(' active', '').replace('tab active', 'tab ') : a)+'Standard'+b+'<div class="tab'+(ch ? ' active' : '')+'" data-action="personalTab" data-tab="challenges">Streaks</div>'; });
    if(want==='streaks' || ch){
      const cut = r60Cut(h, '<div class="tab-panel" data-key="personal-streaks">');
      if(cut) h = h.replace(cut.html, function(){ return '<div class="tab-panel" data-key="personal-'+(ch ? 'challenges' : 'standard')+'">'+(ch ? r92StreaksHtml() : r92StandardHtml())+'</div>'; });
    }
    return h;
  };
})(renderPersonal);
// the old "Start a streak" sheet and Op still land on the right tab
ACTIONS.openStreaks = function(){ ui.view = 'personal'; ui.personalTab = 'challenges'; renderView(); };
if(typeof R88_PLACES!=='undefined'){ const p = R88_PLACES.find(function(x){ return x.id==='streaks'; }); if(p){ p.l = 'Standard'; } R88_PLACES.splice(R88_PLACES.indexOf(p) + 1, 0, {id:'challenges', l:'Streaks', i:'&#128293;', v:'personal', s:{personalTab:'challenges'}}); }

// ---------------- reels: the client, short, in its colour ----------------
function r92Reel(t){
  const m = t && t.master; if(!m || m.kind!=='dvw') return null;
  const c = arr(state.business.clients).find(function(x){ return x.id===m.clientId; }); if(!c) return null;
  const d = arr(c.deliverables).find(function(x){ return x.id===m.delivId; });
  let n = 0; try{ n = d ? (m.wk ? dvwNeeds(d)[m.wk - 1] : Number(d.quantity || d.qty || 0)) : 0; }catch(e){}
  const name = String(c.business || c.name || 'Client').trim(), short = name.length > 14 ? name.split(/\s+/)[0].slice(0, 14) : name;
  return {name:name, short:short, n:n, c:clientAccent(c), kind:/reel|video|tiktok|short/i.test(String(d && d.title || t.title)) ? 'reels' : String(d && d.title || 'due').toLowerCase()};
}
cxMonthCardHtml = (function(base){
  return function(){
    const out = base.apply(this, arguments);
    if(typeof r59CalClient==='function' && r59CalClient()) return out;
    return out.replace(/(<button class="cx-d[^"]*" data-action="selectCalDay" data-date="(\d{4}-\d{2}-\d{2})"[^>]*><span>\d+<\/span>)(?:<small class="cx-(?:peek|more)[\s\S]*?)?(?=<em>)/g, function(m0, open, ds){
      let info; try{ info = calDayInfo(ds); }catch(e){ return m0; }
      const evs = arr(info.events).slice().sort(function(a, b){ return (a.time || '').localeCompare(b.time || ''); });
      const all = evs.map(function(e){ return {t:e.title, c:(categoryById(e.categoryId) || {}).color || '#8A90A2'}; });
      arr(info.deadlines).forEach(function(t){ const R = r92Reel(t); all.push(R ? {t:R.short, n:R.n, c:R.c, reel:true, full:R.name+': '+(R.n ? R.n+' ' : '')+R.kind+' due'} : {t:t.title, c:'#ff6b6b', dl:true}); });
      if(!all.length) return open;
      const show = all.slice(0, 3), more = all.length - show.length;
      return open+show.map(function(x){ return '<small class="cx-peek'+(x.reel ? ' r92-reel' : x.dl ? ' is-dl' : '')+'" style="--c:'+x.c+'"'+(x.full ? ' title="'+escapeHtml(x.full)+'"' : '')+'>'+(x.n ? '<b>'+x.n+'</b>' : '')+escapeHtml(x.t)+'</small>'; }).join('')+(more > 0 ? '<small class="cx-more">+'+more+'</small>' : '');
    });
  };
})(cxMonthCardHtml);
r72PhoneCal = (function(base){
  return function(){
    const out = base.apply(this, arguments);
    out.forEach(function(day){
      let info; try{ info = calDayInfo(day.date); }catch(e){ return; }
      const ev = day.items.filter(function(x){ return x.kind!=='due'; });
      const due = arr(info.deadlines).map(function(t){ const R = r92Reel(t); return R ? {time:R.n ? R.n+' '+R.kind : 'Due', title:R.name, kind:'due', color:R.c} : {time:'Due', title:t.title, kind:'due'}; });
      day.items = ev.concat(due);
    });
    return out;
  };
})(r72PhoneCal);
r72PhoneTasks = (function(base){
  return function(){
    const out = base.apply(this, arguments), fix = function(x){ const t = arr(state.tasks.items).find(function(q){ return q.id===x.id; }), R = r92Reel(t); if(R){ x.title = R.name+' · '+(R.n ? R.n+' ' : '')+R.kind; x.color = R.c; } return x; };
    arr(out.today).forEach(fix); arr(out.backlog).forEach(fix);
    return out;
  };
})(r72PhoneTasks);

// ---------------- Edit my week: the days reels are due ----------------
function r92DueOn(d){
  const L = []; let info; try{ info = calDayInfo(d); }catch(e){ return L; }
  arr(info.deadlines).forEach(function(t){ const R = r92Reel(t); if(R) L.push(R); });
  return L;
}
r80SchedHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const t = todayStr();
    // the two-week strip: whose reels are due that day
    h = h.replace(/(<div class="r81s-cd[^"]*" style="--c:[^"]*" title="[^"]*"><small>[^<]*<\/small><b>(\d+)<\/b>)/g, function(m, all, dn){
      let d = null; for(let i = 0; i < 14; i++){ const x = addDays(t, i); if(Number(x.slice(8))===Number(dn)){ d = x; break; } }
      const R = d ? r92DueOn(d) : []; if(!R.length) return m;
      const n = R.reduce(function(a, r){ return a + (r.n || 1); }, 0);
      return m+'<u class="r92-due" title="'+escapeHtml('Reels due: '+R.map(function(r){ return r.name+(r.n ? ' ('+r.n+')' : ''); }).join(', '))+'">'+R.slice(0, 4).map(function(r){ return '<i style="background:'+r.c+'"></i>'; }).join('')+'<em>'+n+'</em></u>';
    });
    // the week board: each day lists whose reels land on it (looking two weeks ahead)
    h = h.replace(/(data-action="r81Day" data-id="(\d)">[\s\S]*?<div class="r81s-cf">)/g, function(m, all, dow){
      const hits = {}; for(let i = 0; i < 14; i++){ const d = addDays(t, i); if(dowOf(d)!==Number(dow)) continue; r92DueOn(d).forEach(function(r){ hits[r.name] = r; }); }
      const L = Object.keys(hits).map(function(k){ return hits[k]; }); if(!L.length) return m;
      return m+'<span class="r92-wd">'+L.slice(0, 3).map(function(r){ return '<i style="--c:'+r.c+'">&#127916; '+escapeHtml(r.short)+'</i>'; }).join('')+(L.length > 3 ? '<i>+'+(L.length - 3)+'</i>' : '')+'</span>';
    });
    return h;
  };
})(r80SchedHtml);

// ---------------- the routine, clearer ----------------
// Each line: what, when, which days (work days by default, one tap for every day or weekends) and whether you tick
// it off each day (that's what keeps a streak) or it just sits on your calendar.
function r92WorkDays(){ try{ return arr(workCfg().days).map(String).sort(); }catch(e){ return ['1', '2', '3', '4', '5']; } }
function r92DaysLabel(days){
  const D = arr(days).map(String).sort(), W = r92WorkDays();
  if(D.length===7) return 'Every day';
  if(D.join()===W.join()) return 'Work days';
  if(D.join()===['0', '6'].join()) return 'Weekends';
  return '';
}
r85RoutineSheetHtml = function(){
  const L = r85Routine().slice().sort(function(a, b){ return String(a.start).localeCompare(String(b.start)); });
  const DOW = [['1', 'M'], ['2', 'T'], ['3', 'W'], ['4', 'T'], ['5', 'F'], ['6', 'S'], ['0', 'S']], W = r92WorkDays();
  const wl = W.length===5 && W.join()==='1,2,3,4,5' ? 'Mon–Fri' : W.map(function(x){ return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][Number(x)]; }).join(', ');
  const row = function(r){
    const K = R85_KINDS[r.kind] || R85_KINDS.block, st = r.kind==='habit' ? r85HabitStreak(r.id) : 0, lab = r92DaysLabel(r.days);
    return '<div class="r92-rr" style="--c:'+K.c+'">'+
      '<div class="r92-rr1"><i>'+K.i+'</i><input class="input input-sm r92-rt" data-r85r="title:'+r.id+'" value="'+escapeHtml(r.title)+'" maxlength="40">'+
        '<span class="r92-tm"><input class="input input-sm" type="time" data-r85r="start:'+r.id+'" value="'+escapeHtml(r.start || '')+'"><em>to</em><input class="input input-sm" type="time" data-r85r="end:'+r.id+'" value="'+escapeHtml(r.end || '')+'"></span>'+
        '<button class="r85-rr-x" data-action="r85RDel" data-id="'+r.id+'" title="Remove">&#10005;</button></div>'+
      '<div class="r92-rr2"><span class="r92-dl">'+['Work days', 'Every day', 'Weekends'].map(function(x){ return '<button class="'+(lab===x ? 'is-on' : '')+'" data-action="r92RDays" data-id="'+r.id+'|'+x+'">'+x+'</button>'; }).join('')+'</span>'+
        '<span class="r85-rr-d">'+DOW.map(function(d){ return '<button class="'+(arr(r.days).map(String).indexOf(d[0]) >= 0 ? 'is-on' : '')+'" data-action="r85RDay" data-id="'+r.id+'|'+d[0]+'">'+d[1]+'</button>'; }).join('')+'</span>'+
        '<span class="r92-sp"></span>'+
        '<button class="r92-tick'+(r.kind==='habit' ? ' is-on' : '')+'" data-action="r85RHabit" data-id="'+r.id+'">'+(r.kind==='habit' ? '&#10003; I tick it off'+(st > 1 ? ' · '+st+' in a row' : '') : 'Just on the calendar')+'</button>'+
        '<button class="r85-rr-b'+(r.remind!==false ? ' is-on' : '')+'" data-action="r85RRemind" data-id="'+r.id+'" title="A heads-up when it starts">&#128276;</button></div>'+
    '</div>';
  };
  let fixed = '';
  try{ const w = wakeCfg(); if(w && w.enabled) fixed += '<button class="r85-fx" data-action="r85WakeOpen"><i>&#9200;</i>Up at '+escapeHtml(fmt12Hour(w.time))+'</button>'; }catch(e){}
  try{ const w = workCfg(); if(w.enabled) fixed += '<button class="r85-fx" data-action="r85WorkOpen"><i>&#128188;</i>Work '+escapeHtml(fmt12Hour(w.start))+' – '+escapeHtml(fmt12Hour(w.end))+' · '+escapeHtml(wl)+'</button>'; }catch(e){}
  return asHead('&#10024;', 'Your routine')+
    '<div class="r85-rt-s"><p class="r92-rl">What you do on a schedule. It shows on Calendar → Day and gives you a heads-up. New ones follow your work days ('+escapeHtml(wl)+'). “I tick it off” puts a check on it each day and counts the days in a row.</p>'+
      (fixed ? '<div class="r85-fxs">'+fixed+'</div>' : '')+
      (L.length ? '<div class="r92-rrs">'+L.map(row).join('')+'</div>' : '')+
      '<div class="r85-rt-add"><small>Add</small>'+R85_PRESETS.filter(function(p){ return !L.some(function(r){ return r.title===p[0]; }); }).map(function(p){ return '<button data-action="r85RAdd" data-id="'+escapeHtml(p.join('|'))+'">'+escapeHtml(p[0])+'</button>'; }).join('')+'<button data-action="r85RAdd" data-id="">+ Your own</button></div>'+
    '</div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r85RoutineDone">Done</button></div>';
};
ACTIONS.r85RAdd = (function(base){ return function(){ const n = r85Routine().length; const r = base.apply(this, arguments); const L = r85Routine(); if(L.length > n){ const x = L[L.length - 1]; if(x.kind!=='meal') x.days = r92WorkDays(); persist('focus'); addSheetRefresh('r85RoutineSheet'); } return r; }; })(ACTIONS.r85RAdd);
ACTIONS.r92RDays = function(el, e, v){ const q = String(v).split('|'), r = r85RFind(q[0]); if(!r) return; r.days = q[1]==='Every day' ? ['0', '1', '2', '3', '4', '5', '6'] : q[1]==='Weekends' ? ['0', '6'] : r92WorkDays(); playTick(); r85RSave(); };

// ---------------- NFC tags: for a client, for the journal ----------------
function r92CliOpts(){ return arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); }).map(function(c){ return [c.id, c.business || c.name || 'Client']; }); }
function r92JOpts(){ return arr(state.journal && state.journal.types).map(function(t){ return [t.id, t.label]; }); }
(function(){
  const at = R70T_ACTS.findIndex(function(a){ return a.id==='task'; });
  const mk = function(o){ return o; };
  const cli = {key:'kind', get opts(){ return r92CliOpts(); }, get def(){ const o = r92CliOpts(); return o[0] ? o[0][0] : ''; }};
  const jt = {key:'kind', get opts(){ return r92JOpts(); }, get def(){ const o = r92JOpts(); return o[0] ? o[0][0] : ''; }};
  R70T_ACTS.splice(at < 0 ? R70T_ACTS.length : at, 0,
    mk({id:'clientshoot', g:'Clients', label:'Shooting at a client', icon:'&#127916;', place:'the client’s place', pick:cli}),
    mk({id:'clienttouch', g:'Clients', label:'Log a touch with a client', icon:'&#129309;', place:'anywhere', pick:cli}),
    mk({id:'appupdate', g:'Log', label:'An app update (say it)', icon:'&#128161;', place:'the desk', value:'text'}),
    mk({id:'jsection', g:'Log', label:'A journal entry in a section (say it)', icon:'&#128209;', place:'anywhere', value:'text', pick:jt}));
})();
r70TRunStep = (function(base){
  return function(s, g, value){
    s = s || {};
    if(s.act==='clientshoot'){
      const c = arr(state.business.clients).find(function(x){ return x.id===s.kind; }); if(!c) return 'Pick the client for this tag on the Mac.';
      const sh = r90Shoot(c.id, todayStr(), true); state.business.r90Active = sh.id; persist('business');
      let on = false; try{ const m = state.modes && state.modes.active; on = !!(m && m.type==='shooting'); }catch(e){}
      if(!on){ try{ startMode('shooting', {note:c.business || c.name}); }catch(e){} }
      try{ renderView(); }catch(e){}
      return 'Shooting at '+(c.business || c.name)+'. The shoot log is open on your phone.';
    }
    if(s.act==='clienttouch'){
      const c = arr(state.business.clients).find(function(x){ return x.id===s.kind; }); if(!c) return 'Pick the client for this tag on the Mac.';
      try{ logTouch('client', c.id, 'meeting'); }catch(e){ try{ logTouch('client', c.id); }catch(x){} }
      try{ renderView(); }catch(e){}
      return 'Touch logged with '+(c.business || c.name)+'.';
    }
    if(s.act==='appupdate'){
      const t = String(value || '').trim(); if(!t) return 'Say the update.';
      try{ r84Force(); }catch(e){}
      try{ return Promise.resolve(r72PhoneCall('appUpdate', {text:t})).then(function(r){ return (r && r.say) || 'Filed in App updates.'; }); }catch(e){ return 'Couldn’t file it.'; }
    }
    if(s.act==='jsection'){
      const t = String(value || '').trim(); if(!t) return 'Nothing to write down.';
      const ty = r92JOpts().find(function(o){ return o[0]===s.kind; });
      state.journal.entries.push({id:uid(), title:'', text:t.slice(0, 20000), date:todayStr(), createdAt:new Date().toISOString(), timestamp:Date.now(), mood:ty ? ty[0] : null, tag:null, photos:[]});
      persist('journal'); try{ renderView(); }catch(e){}
      return 'In your journal'+(ty ? ', under '+ty[1] : '')+'.';
    }
    return base.apply(this, arguments);
  };
})(r70TRunStep);
// on a tag: pick the client / the section right on the step
r70TCardHtml = (function(base){
  return function(g){
    let h = base.apply(this, arguments);
    arr(g.steps).forEach(function(s, i){
      const a = r70TAct(s.act); if(!a || !a.pick || (s.act!=='clientshoot' && s.act!=='clienttouch' && s.act!=='jsection')) return;
      const sel = '<select class="input input-sm r92-tsel" data-r92-tk="'+g.id+'|'+i+'">'+a.pick.opts.map(function(o){ return '<option value="'+escapeHtml(o[0])+'"'+(o[0]===s.kind ? ' selected' : '')+'>'+escapeHtml(o[1])+'</option>'; }).join('')+'</select>';
      h = h.replace('<button class="r70t-x" data-action="r70TStepDel" data-id="'+g.id+'|'+i+'"', function(m){ return sel+m; });
    });
    return h;
  };
})(r70TCardHtml);
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.dataset || !t.dataset.r92Tk) return;
  const q = t.dataset.r92Tk.split('|'), g = r70TagList().find(function(x){ return x.id===q[0]; }), s = g && g.steps[Number(q[1])]; if(!s) return;
  s.kind = t.value; persist('tags'); renderView();
});
// two starters: a client's place, and App updates
R70T_STARTERS.push({id:'client', name:'A client', place:'the client’s place', icon:'&#127916;', about:'Shooting there: shooting mode and today’s shoot log for them.', steps:[{act:'clientshoot'}]},
  {id:'appupd', name:'App update', place:'the desk', icon:'&#128161;', about:'Say what to change in the app; it goes in App updates.', steps:[{act:'appupdate'}]});

// ---------------- the phone: Personal ----------------
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {}; const n = String(name);
    try{
      if(n==='std'){ const rows = r92Rows(); const live = rows.filter(function(r){ return r.met!==null; }); return {rows:rows.map(function(r){ return {id:r.id, icon:r.auto ? r.icon : '&#9675;', label:r.label, sub:r.sub, met:r.met, auto:r.auto, run:r.run}; }), met:live.filter(function(r){ return r.met; }).length, total:live.length, run:r92DayRun(), off:r92Off(todayStr())}; }
      if(n==='stdTick'){ const id = String(a.id || ''); if(arr(state.standards.items).some(function(x){ return x.id===id; })) toggleStandard(id); return {ok:true}; }
      if(n==='chList'){ return r63Active().map(function(c){ const s = r63Status(c), L = (c.log || {})[todayStr()] || []; const p = R63_PRESETS.find(function(x){ return x.id===c.preset; });
        return {id:c.id, name:c.name, icon:p ? p.icon : '&#128293;', day:s.day, days:c.days, pct:Math.min(1, s.day/c.days), left:c.rules.filter(function(r){ return L.indexOf(r.id) < 0; }).length, rules:c.rules.map(function(r){ return {id:r.id, label:r.label, cue:r.cue || '', done:L.indexOf(r.id) >= 0}; })}; }); }
      if(n==='chTick'){ const c = r63List().find(function(x){ return x.id===a.cid; }); if(c){ r63Tick(c, String(a.rid || '')); try{ renderView(); }catch(e){} } return {ok:true}; }
    }catch(e){ return {ok:false, error:String(e && e.message || e)}; }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
