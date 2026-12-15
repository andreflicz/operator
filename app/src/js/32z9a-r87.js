// ===================== ROUND 87 (part 1) =====================
// Streaks lose "Your rules" (and the social-nights cap); "Should I say yes?" becomes "Before you say yes", redone.
// Schedule uses the whole page: wake-up at the top, bed at the bottom, the gaps as long as the time between.
// Breakfast, Lunch and Dinner are their own alarms (lunch is out of Work hours). XP opens on Progress (left).
// Sub-tabs: pick a tab and the others slide away, that tab moves left, and its sub-tabs line up on the right;
// one button brings the tabs back.

// ---------------- 1. Streaks ----------------
setTimeout(function(){ try{ const S = r81S(); if(!S.r87){ S.social = 7; S.r87 = true; persist('focus'); } }catch(e){} }, 0);
r81RulesHtml = function(){ return '<section class="r65-sec r81-ask r87-ask">'+r80AskHtml()+'</section>'; };
r80Decide = (function(base){
  return function(q){
    const out = base.apply(this, arguments);
    if(out && out.why) out.why = out.why.replace(/\s*That’s \d+ of \d+ this week\.?/, '').replace(/^Yes\.\s*$/, 'Yes. Nothing in the way.');
    return out;
  };
})(r80Decide);
const R87_ASK = [['social', '&#127867;', 'Going out'], ['date', '&#10084;&#65039;', 'A date'], ['family', '&#127968;', 'Family'], ['opp', '&#128176;', 'Work / money'], ['favor', '&#129309;', 'A favor']];
r80AskHtml = function(){
  const A = ui.r80Ask || (ui.r80Ask = {kind:'social', date:todayStr(), time:'19:00', what:''}), R = A.result;
  return '<div class="r87a"><div class="r87a-h"><b>Before you say yes</b><span>Check it against your day first.</span></div>'+
    '<input class="r87a-what" id="r80AskWhat" placeholder="What did they ask you to?" value="'+escapeHtml(A.what || '')+'" autocomplete="off">'+
    '<div class="r87a-k">'+R87_ASK.map(function(o){ return '<button class="'+(A.kind===o[0] ? 'is-on' : '')+'" data-action="r80AskKind" data-id="'+o[0]+'"><i>'+o[1]+'</i>'+o[2]+'</button>'; }).join('')+'</div>'+
    '<div class="r87a-w"><label><span>When</span><input class="input" type="date" id="r80AskDate" value="'+escapeHtml(A.date)+'"></label><label><span>At</span><input class="input" type="time" id="r80AskTime" value="'+escapeHtml(A.time)+'"></label>'+
      '<button class="btn btn-primary r87a-go" data-action="r80AskGo">Check</button></div>'+
    (R ? '<div class="r87a-r '+(R.yes ? 'is-yes' : 'is-no')+'"><div class="r87a-v"><b>'+(R.yes ? 'Go for it.' : 'Not this one.')+'</b><span>'+escapeHtml(R.why)+'</span></div>'+
      '<div class="r87a-ra">'+(R.yes ? '<button class="btn btn-sm btn-primary" data-action="r80AskLog" data-id="go">I’m going</button>' : '')+'<button class="btn btn-sm btn-ghost" data-action="r80AskLog" data-id="pass">'+(R.yes ? 'Pass anyway' : 'I’ll pass')+'</button></div></div>' : '')+
  '</div>';
};

// ---------------- 2. Meals: Breakfast, Lunch, Dinner ----------------
const R87_MEALS = [{id:'breakfast', label:'Breakfast', emoji:'&#127859;', time:'08:00', min:20}, {id:'lunch', label:'Lunch', emoji:'&#129367;', time:'12:30', min:45}, {id:'dinner', label:'Dinner', emoji:'&#127837;', time:'19:00', min:45}];
function r87Meals(){
  const f = state.focus; if(!f.r87Meals || typeof f.r87Meals!=='object') f.r87Meals = {};
  R87_MEALS.forEach(function(m){ if(!f.r87Meals[m.id]) f.r87Meals[m.id] = {time:m.time, min:m.min, on:false, days:[0, 1, 2, 3, 4, 5, 6]}; });
  return f.r87Meals;
}
function r87Meal(id){ return R87_MEALS.find(function(m){ return m.id===id; }); }
// once: lunch moves out of Work hours (same time and length, on if it was on); routine meal blocks become meals
setTimeout(function(){
  try{
    const f = state.focus; if(f.r87MealsInit) return;
    const M = r87Meals(), w = workCfg();
    if(w && w.lunch){ M.lunch.time = w.lunch; M.lunch.min = Number(w.lunchMin) || 45; M.lunch.on = w.lunchOn!==false && !!w.enabled; M.lunch.days = arr(w.days).length ? arr(w.days).map(Number) : M.lunch.days; }
    if(w){ w.lunchOn = false; }
    const R = arr(f.r85Routine);
    for(let i = R.length - 1; i >= 0; i--){ const r = R[i], k = String(r.title || '').trim().toLowerCase(); if(['breakfast', 'lunch', 'dinner'].indexOf(k) < 0) continue;
      const m = M[k]; m.time = r.start || m.time; m.min = Math.max(10, (r85Min(r.end) || 0) - (r85Min(r.start) || 0)) || m.min; m.on = true; m.days = arr(r.days).map(Number); R.splice(i, 1); }
    f.r87MealsInit = true; persist('focus');
  }catch(e){}
}, 0);
// work hours never carry a lunch again
workSetupHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const i = h.indexOf('<div class="field"><label>Lunch'); if(i < 0) return h;
    const cut = r60Cut(h.slice(i), '<div class="field"><label>Lunch'); if(!cut) return h;
    return h.replace(cut.html, '<div class="field r87-lmove"><label>Lunch</label><button class="r43-link" data-action="r87MealOpen" data-id="lunch">Lunch is its own alarm now &#8594;</button></div>');
  };
})(workSetupHtml);
// while you're eating, Op treats it like lunch used to be (no check-ins)
workPhase = (function(base){
  return function(){
    const p = base.apply(this, arguments);
    if(p==='work' && r87MealNow()) return 'lunch';
    return p;
  };
})(workPhase);
function r87MealNow(){ const M = r87Meals(), d = new Date(), m = d.getHours()*60 + d.getMinutes(), dow = d.getDay(); return R87_MEALS.find(function(x){ const c = M[x.id], s = r85Min(c.time); return c.on && arr(c.days).map(Number).indexOf(dow) >= 0 && s!=null && m >= s && m < s + (Number(c.min) || 30); }) || null; }
// meals on Calendar → Day and Schedule
r85DayBlocks = (function(base){
  return function(date){
    const L = base.apply(this, arguments).filter(function(b){ return !(b.src==='work' && b.k==='meal'); });
    const M = r87Meals(), dow = Number(r85Dow(date));
    R87_MEALS.forEach(function(x){ const c = M[x.id]; if(!c.on || arr(c.days).map(Number).indexOf(dow) < 0) return; const s = r85Min(c.time); if(s==null) return; L.push({k:'meal', title:x.label, s:s, e:s + (Number(c.min) || 30), src:'meal', id:x.id, remind:true}); });
    return L.sort(function(a, b){ return a.s - b.s || b.e - a.e; });
  };
})(r85DayBlocks);
// no Lunch preset in the routine any more (it's a meal); the presets never repeat what's already there
try{ for(let i = R85_PRESETS.length - 1; i >= 0; i--) if(R85_PRESETS[i][1]==='meal') R85_PRESETS.splice(i, 1); }catch(e){}
// the heads-up when a meal starts
const R87M = {fired:{}};
setInterval(function(){
  try{
    const d = new Date(), t = todayStr(), m = d.getHours()*60 + d.getMinutes(), M = r87Meals();
    R87_MEALS.forEach(function(x){
      const c = M[x.id]; if(!c.on || arr(c.days).map(Number).indexOf(d.getDay()) < 0 || r85Min(c.time)!==m) return;
      const k = t+'|'+x.id; if(R87M.fired[k]) return; R87M.fired[k] = 1;
      showToast(x.label+'. Eat something real.', {icon:x.emoji, duration:9000});
      try{ playTick(); }catch(e){}
      try{ if('Notification' in window && Notification.permission==='granted') new Notification(x.label, {body:'Take '+(c.min || 30)+' minutes. Eat something real.'}); }catch(e){}
    });
  }catch(e){}
}, 20000);
// Calendar → Alarms: a Meals row (three, each with its time and a switch)
cxAlarmsBodyHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), M = r87Meals();
    const row = R87_MEALS.map(function(x){ const c = M[x.id];
      return '<div class="cx-al is-other r87-al'+(c.on ? '' : ' is-off')+'"><span class="cx-al-i">'+x.emoji+'</span><button class="cx-al-main" data-action="r87MealOpen" data-id="'+x.id+'"><small>'+x.label+'</small><b>'+escapeHtml(fmt12Hour(c.time))+'</b><span>'+(typeof wakeDaysLabel==='function' ? wakeDaysLabel(c.days || []) : '')+'</span></button>'+
        cxSwitch(c.on, 'r87MealOn" data-id="'+x.id, x.label)+'</div>'; }).join('');
    return h.replace(/<\/div>$/, function(){ return row+'</div>'; });
  };
})(cxAlarmsBodyHtml);
ACTIONS.r87MealOn = function(el, e, id){ const c = r87Meals()[id]; if(!c) return; c.on = !c.on; persist('focus'); playTick(); renderView(); };
ACTIONS.r87MealOpen = function(el, e, id){ ui.r87MealId = id; try{ addSheetClose('r85RoutineSheet'); }catch(x){} addSheetOpen('r87MealSheet', r87MealSheetHtml); };
function r87MealSheetHtml(){
  const x = r87Meal(ui.r87MealId) || R87_MEALS[1], c = r87Meals()[x.id];
  const D = [[1, 'M'], [2, 'T'], [3, 'W'], [4, 'T'], [5, 'F'], [6, 'S'], [0, 'S']];
  return asHead(x.emoji, x.label)+
    '<div class="r87-ms"><div class="r87-ms-r"><span>On</span>'+cxSwitch(c.on, 'r87MealOn" data-id="'+x.id, x.label)+'</div>'+
      '<div class="r87-ms-r"><span>At</span><input class="input" type="time" data-r87-meal="time:'+x.id+'" value="'+escapeHtml(c.time)+'"></div>'+
      '<div class="r87-ms-r"><span>For</span><span class="r85-lens">'+[15, 20, 30, 45, 60].map(function(n){ return '<button class="'+(Number(c.min)===n ? 'is-on' : '')+'" data-action="r87MealMin" data-id="'+x.id+'|'+n+'">'+n+'m</button>'; }).join('')+'</span></div>'+
      '<div class="r87-ms-r"><span>Days</span><span class="r85-rr-d">'+D.map(function(dd){ return '<button class="'+(arr(c.days).map(Number).indexOf(dd[0]) >= 0 ? 'is-on' : '')+'" style="--c:#ffd166" data-action="r87MealDay" data-id="'+x.id+'|'+dd[0]+'">'+dd[1]+'</button>'; }).join('')+'</span></div>'+
    '</div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r87MealDone">Done</button></div>';
}
ACTIONS.r87MealMin = function(el, e, v){ const q = String(v).split('|'), c = r87Meals()[q[0]]; c.min = Number(q[1]); persist('focus'); playTick(); addSheetRefresh('r87MealSheet'); };
ACTIONS.r87MealDay = function(el, e, v){ const q = String(v).split('|'), c = r87Meals()[q[0]], n = Number(q[1]), L = arr(c.days).map(Number), i = L.indexOf(n); if(i >= 0) L.splice(i, 1); else L.push(n); c.days = L; persist('focus'); playTick(); addSheetRefresh('r87MealSheet'); };
ACTIONS.r87MealDone = function(){ addSheetClose('r87MealSheet'); renderView(); };
document.addEventListener('change', function(e){ const t = e.target, a = t && t.getAttribute && t.getAttribute('data-r87-meal'); if(!a) return; const q = a.split(':'), c = r87Meals()[q[1]]; if(c && t.value){ c.time = t.value; persist('focus'); } }, true);
// the meal sheet's switch refreshes it in place
ACTIONS.r87MealOn = (function(base){ return function(){ base.apply(this, arguments); if(document.getElementById('r87MealSheet')) addSheetRefresh('r87MealSheet'); }; })(ACTIONS.r87MealOn);
// the routine sheet lists the meals at the top with wake-up and work
r85RoutineSheetHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), M = r87Meals();
    const meals = R87_MEALS.filter(function(x){ return M[x.id].on; }).map(function(x){ return '<button class="r85-fx" data-action="r87MealOpen" data-id="'+x.id+'"><i>'+x.emoji+'</i>'+x.label+' '+escapeHtml(fmt12Hour(M[x.id].time))+'</button>'; }).join('');
    if(!meals) return h;
    return h.indexOf('<div class="r85-fxs">') >= 0 ? h.replace('<div class="r85-fxs">', function(m){ return m+meals; }) : h.replace('<div class="r85-rt-s">', function(m){ return m+'<div class="r85-fxs">'+meals+'</div>'; });
  };
})(r85RoutineSheetHtml);
// Op can set them
OP_TOOLS.push({name:'set_meal', description:'Set his Breakfast, Lunch or Dinner alarm (its own alarm, not part of work hours).', input_schema:{type:'object', properties:{meal:{type:'string', enum:['breakfast', 'lunch', 'dinner']}, time:{type:'string', description:'HH:MM 24h'}, minutes:{type:'integer'}, on:{type:'boolean'}}, required:['meal'], additionalProperties:false}});
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='set_meal'){ const c = r87Meals()[x.meal]; if(!c) throw new Error('breakfast, lunch or dinner'); if(x.time && r85Min(x.time)!=null) c.time = r85Hm(r85Min(x.time)); if(x.minutes) c.minutes = c.min = Math.max(5, Math.min(120, Number(x.minutes))); c.on = x.on!==false; persist('focus'); renderView(); return x.meal+(c.on ? ' at '+fmt12Hour(c.time) : ' off'); }
    return base.apply(this, arguments);
  };
})(opRunTool);

// ---------------- 3. Schedule: the whole day, wake-up to bed ----------------
function r87Bed(date){ try{ const b = state.profile.bedtime; if(b && /^\d\d:\d\d$/.test(b)) return r85Min(b); }catch(e){} return 23*60; }
r86SchedHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    const date = ui.r86SchedDay || todayStr(), R = r86Line(date), L = R.list.filter(function(x){ return x.k!=='bed'; });
    if(!L.length) return h;
    const bed = Math.max(r87Bed(date), L[L.length - 1].s + 30);
    L.push({s:bed, i:'&#127769;', t:'Bed', k:'bed'});
    const isToday = date===todayStr(), nowM = new Date().getHours()*60 + new Date().getMinutes();
    const span = Math.max(60, bed - L[0].s), avail = Math.max(520, Math.round((window.innerHeight || 900) - 300)), k = avail/span;
    let rows = '';
    L.forEach(function(x, i){
      const nx = L[i + 1], gap = nx ? nx.s - x.s : 0, ht = nx ? Math.max(46, Math.round(gap*k)) : 46;
      const end = x.e || (nx ? nx.s : x.s), cur = isToday && x.s <= nowM && nowM < (x.e || x.s + 1), past = isToday && (x.e || x.s) <= nowM && !cur;
      const nowIn = isToday && nx && nowM >= x.s && nowM < nx.s && !cur;
      rows += '<div class="r86-r r87-r'+(cur ? ' is-now' : '')+(past ? ' is-past' : '')+(x.done ? ' is-done' : '')+' k-'+x.k+'" style="height:'+ht+'px">'+
        '<span class="r86-t">'+(x.loose ? '' : escapeHtml(fmt12Hour(r85Hm(x.s))))+'</span><span class="r86-d"><i></i></span>'+
        '<span class="r86-w"><b>'+x.i+' '+escapeHtml(x.t)+'</b>'+(cur ? '<em>now</em>' : '')+(x.sub ? '<small>'+escapeHtml(x.sub)+'</small>' : '')+'</span>'+
        (x.habit && x.id ? '<button class="r86-hb'+(x.done ? ' is-on' : '')+'" data-action="r85Habit" data-id="'+date+'|'+x.id+'" title="Done">'+(x.done ? '&#10003;' : '')+'</button>' : '')+
        (nowIn ? '<div class="r87-nowm" style="top:'+Math.round(Math.min(ht - 14, Math.max(18, (nowM - x.s)*k)))+'px"><span class="r86-t">'+escapeHtml(fmt12Hour(r85Hm(nowM)))+'</span><span class="r86-d"><i></i></span><span class="r86-w"><b>Now</b></span></div>' : '')+
      '</div>';
    });
    return h.replace(/<div class="r86-line">[\s\S]*<\/div>(?=<div class="r86s-f">)/, function(){ return '<div class="r86-line r87-line">'+rows+'</div>'; });
  };
})(r86SchedHtml);

// ---------------- 4. XP opens on Progress (on the left) ----------------
r72XpPage = (function(base){
  return function(){
    if(ui.r76XpTab!=='quests' && ui.r76XpTab!=='progress') ui.r76XpTab = 'progress';
    const h = base.apply(this, arguments);
    return h.replace(/(<div class="r76x-tabs">)(<button[^>]*data-id="quests">[\s\S]*?<\/button>)(<button[^>]*data-id="progress">[\s\S]*?<\/button>)/, function(m, a, q, p){ return a+p+q; });
  };
})(r72XpPage);
document.addEventListener('click', function(e){ const t = e.target && e.target.closest && e.target.closest('[data-action="personalTab"][data-tab="xp"]'); if(t && ui.personalTab!=='xp') ui.r76XpTab = 'progress'; }, true);

// ---------------- 5. Sub-tabs ----------------
// The page's tab row (Personal, Business, Focus…). Pick a tab: the rest slide away, it moves to the left, and its own
// sub-tabs (Health → Overview · Weight & fuel · Training; Journal → Entries · Boards…; XP → Progress · Quests;
// Focus → Tasks → Overview · Backlog · Content) line up on the right. ☰ brings every tab back.
const R87_SUBS = ['.r62-jtabs', '.sub-pills', '.r76x-tabs', '.subtabs'];
function r87TabRow(){ const r = document.querySelector('#viewRoot .tabs'); return r && r.querySelector(':scope > .tab') ? r : null; }
function r87Focused(){ ui.r87TF = ui.r87TF || {}; return !!ui.r87TF[ui.view]; }
afterRenderHooks.push(function(){
  const row = r87TabRow(); if(!row) return;
  row.classList.add('r87-tabs');
  // the back button (left) and the slot for sub-tabs (right)
  if(!row.querySelector(':scope > .r87-all')) row.insertAdjacentHTML('afterbegin', '<button class="r87-all" data-action="r87TabsAll" title="All tabs" aria-label="All tabs"><i></i><i></i><i></i></button>');
  let slot = row.querySelector(':scope > .r87-subs'); if(!slot){ row.insertAdjacentHTML('beforeend', '<div class="r87-subs"></div>'); slot = row.querySelector(':scope > .r87-subs'); }
  const on = r87Focused() && !!row.querySelector(':scope > .tab.active');
  row.classList.toggle('r87-focus', on);
  // lift the active tab's own sub-tabs into the slot (a copy; the original hides)
  slot.innerHTML = '';
  document.querySelectorAll('#viewRoot .r87-lifted').forEach(function(x){ x.classList.remove('r87-lifted'); });
  if(!on) return;
  const panel = document.querySelector('#viewRoot');
  let src = null;
  for(const sel of R87_SUBS){ const c = panel.querySelector(sel); if(c && (sel==='.r62-jtabs' || !c.closest('.r87-subs'))){ src = c; break; } }
  if(!src) return;
  const copy = src.cloneNode(true); copy.removeAttribute('id'); copy.querySelectorAll('[id]').forEach(function(x){ x.removeAttribute('id'); }); copy.classList.add('r87-copy');
  slot.appendChild(copy); src.classList.add('r87-lifted');
});
document.addEventListener('click', function(e){
  const t = e.target && e.target.closest && e.target.closest('.r87-tabs > .tab'); if(!t) return;
  ui.r87TF = ui.r87TF || {};
  if(t.classList.contains('active') && ui.r87TF[ui.view]){ ui.r87TF[ui.view] = false; const row = t.parentElement; row.classList.remove('r87-focus'); return; }
  ui.r87TF[ui.view] = true;
}, true);
ACTIONS.r87TabsAll = function(el){
  ui.r87TF = ui.r87TF || {};
  ui.r87TF[ui.view] = !ui.r87TF[ui.view];
  const row = r87TabRow(); if(row) row.classList.toggle('r87-focus', ui.r87TF[ui.view]);
  playTick(); renderView();
};
