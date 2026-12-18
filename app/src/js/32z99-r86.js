// ===================== ROUND 86 =====================
// Simpler pages: Schedule is one line, top to bottom, with a light where you are now (the week editor is one tap
// away); Streaks are a plain list; Health's calorie goal is a short setup that goes away once it's set. On Today the
// vision board fills its box and Clients reads cleanly. Journal gets Lists. And Reset, for a rough day: your calm
// music, two minutes of getting it out, then one small thing.

// ---------------- 1. Schedule: one line ----------------
function r86SchedDay(d){
  let day = null; try{ day = r80Day(d); }catch(e){}
  if(!day){ try{ const S = r80S(), b = Object.assign({}, S.week[dowOf(d)] || R80_DAYT.off); b.label = (R80_KIND[b.kind] || {}).label || 'Day'; if(!b.start) b.start = null; day = b; }catch(e){ day = null; } }
  return day;
}
function r86Train(d){ try{ const se = r81Season(); return !!(se && se.train && se.train[dowOf(d)]); }catch(e){ return false; } }
function r86Line(date){
  const day = r86SchedDay(date), L = [];
  const work = day && day.start && day.end ? {s:r85Min(day.start), e:r85Min(day.end)} : null;
  const verb = day && day.kind==='shoot' ? 'Shoot' : day && day.kind==='light' ? 'Light work' : 'Work';
  if(day && day.wake) L.push({s:r85Min(day.wake), i:'&#9728;&#65039;', t:'Wake up', k:'wake'});
  if(work) L.push({s:work.s, e:work.e, i:day.kind==='shoot' ? '&#127916;' : '&#128188;', t:verb, sub:'until '+fmt12Hour(day.end), k:'work'});
  r85DayBlocks(date).forEach(function(b){
    if(b.src==='wake' || (b.src==='work' && b.k==='work')) return;
    if(b.src==='work' && work && (b.s < work.s || b.s >= work.e)) return;
    const K = R85_KINDS[b.k] || R85_KINDS.block;
    L.push({s:b.s, e:b.e, i:K.i, t:b.title, sub:b.e - b.s >= 20 ? 'until '+fmt12Hour(r85Hm(b.e)) : '', k:b.k, habit:b.habit, id:b.id, done:b.habit && r85HabitDone(date, b.id)});
  });
  if(r86Train(date)) L.push({s:work ? work.e + 30 : 17*60 + 30, i:'&#128170;', t:'Train', k:'habit', loose:true});
  if(!work && day) L.push({s:null, i:day.kind==='off' ? '&#127796;' : '&#128197;', t:day.label || 'Day off', k:'off'});
  return {day:day, list:L.filter(function(x){ return x.s!=null; }).sort(function(a, b){ return a.s - b.s; }), head:L.find(function(x){ return x.s==null; }) || null};
}
function r86SchedHtml(){
  const date = ui.r86SchedDay || todayStr(), today = todayStr(), R = r86Line(date);
  const nowM = new Date().getHours()*60 + new Date().getMinutes(), isToday = date===today;
  const lab = isToday ? 'Today' : date===addDays(today, 1) ? 'Tomorrow' : date===addDays(today, -1) ? 'Yesterday' : new Date(date+'T12:00:00').toLocaleDateString('en-US', {weekday:'long'});
  let rows = '', placed = false;
  const nowRow = '<div class="r86-r is-nowmark"><span class="r86-t">'+escapeHtml(fmt12Hour(r85Hm(nowM)))+'</span><span class="r86-d"><i></i></span><span class="r86-w"><b>Now</b></span></div>';
  R.list.forEach(function(x){
    const end = x.e || x.s, cur = isToday && x.s <= nowM && nowM < end, past = isToday && end <= nowM && !cur;
    if(isToday && !placed && !cur && x.s > nowM){ rows += nowRow; placed = true; }
    if(cur) placed = true;
    rows += '<div class="r86-r'+(cur ? ' is-now' : '')+(past ? ' is-past' : '')+(x.done ? ' is-done' : '')+' k-'+x.k+'">'+
      '<span class="r86-t">'+(x.loose ? '' : escapeHtml(fmt12Hour(r85Hm(x.s))))+'</span><span class="r86-d"><i></i></span>'+
      '<span class="r86-w"><b>'+x.i+' '+escapeHtml(x.t)+'</b>'+(cur ? '<em>now</em>' : '')+(x.sub ? '<small>'+escapeHtml(x.sub)+'</small>' : '')+'</span>'+
      (x.habit && x.id ? '<button class="r86-hb'+(x.done ? ' is-on' : '')+'" data-action="r85Habit" data-id="'+date+'|'+x.id+'" title="Done">'+(x.done ? '&#10003;' : '')+'</button>' : '')+
    '</div>';
  });
  if(isToday && !placed && R.list.length) rows += nowRow;
  return '<div class="r86s">'+
    '<div class="r86s-h"><button class="cx-arrow" data-action="r86SchedMove" data-id="-1" aria-label="Previous day">&#8249;</button>'+
      '<div class="r86s-hd"><b>'+escapeHtml(lab)+'</b><span>'+escapeHtml(new Date(date+'T12:00:00').toLocaleDateString('en-US', {month:'long', day:'numeric'}))+(R.day && R.day.label ? ' · '+escapeHtml(R.day.label) : '')+'</span></div>'+
      '<button class="cx-arrow" data-action="r86SchedMove" data-id="1" aria-label="Next day">&#8250;</button></div>'+
    (R.head && !R.list.length ? '<div class="r86-off">'+R.head.i+' '+escapeHtml(R.head.t)+'</div>' : '')+
    (R.list.length ? '<div class="r86-line">'+rows+'</div>' : '')+
    '<div class="r86s-f">'+(!isToday ? '<button class="btn btn-sm btn-ghost" data-action="r86SchedMove" data-id="0">Back to today</button>' : '')+
      '<button class="btn btn-sm btn-ghost" data-action="r85RoutineOpen">&#10024; Routine</button><button class="btn btn-sm btn-ghost" data-action="r86SchedEdit">Edit my week</button></div>'+
  '</div>';
}
r80SchedHtml = (function(base){
  return function(){
    if(!ui.r86SchedEdit) return r86SchedHtml();
    return '<div class="r86-back"><button class="btn btn-sm btn-ghost" data-action="r86SchedEdit">&#8592; Done</button></div>'+base.apply(this, arguments);
  };
})(r80SchedHtml);
ACTIONS.r86SchedEdit = function(){ ui.r86SchedEdit = !ui.r86SchedEdit; playTick(); renderView(); };
ACTIONS.r86SchedMove = function(el, e, n){ n = Number(n); ui.r86SchedDay = n===0 ? todayStr() : addDays(ui.r86SchedDay || todayStr(), n); playTick(); renderView(); };

// ---------------- 2. Streaks: a list ----------------
r80MasterHtml = function(){
  const M = r80M(), on = R80_MASTER.filter(function(m){ return M[m.id]; }), off = R80_MASTER.filter(function(m){ return !M[m.id]; });
  const name = function(T){ return T.label==='Reach out to a client or lead' ? 'Reach out' : T.label; };
  const row = function(m){
    const T = R80_TRACK[m.id], R = r80Run(m.id), td = T.sub ? T.sub(todayStr()) : (R.today===null ? 'day off' : R.today ? 'done' : 'not yet');
    return '<div class="r86-st'+(R.today ? ' is-done' : '')+'"><span class="r86-st-i">'+T.icon+'</span>'+
      '<span class="r86-st-n"><b>'+escapeHtml(name(T))+'</b><small>Today: '+escapeHtml(td)+'</small></span>'+
      '<span class="r86-st-c"><b>'+R.run+'</b><small>'+(R.run===1 ? 'day' : 'days')+(R.best > R.run ? ' · best '+R.best : '')+'</small></span>'+
      '<button class="r45-sw on" data-action="r80Master" data-id="'+m.id+'" aria-label="Stop tracking"><span></span></button></div>';
  };
  return '<div class="r63-sec r80-ms r86-ms"><div class="r63-h">Streaks</div>'+
    (on.length ? '<div class="r86-sts">'+on.map(row).join('')+'</div>' : '')+
    (off.length ? '<div class="r86-add"><span>Add</span>'+off.map(function(m){ const T = R80_TRACK[m.id]; return '<button data-action="r80Master" data-id="'+m.id+'" title="'+escapeHtml(m.line)+'">'+T.icon+' '+escapeHtml(name(T))+'</button>'; }).join('')+'</div>' : '')+
    (M.deficit && !state.profile.maintCal ? '<button class="r43-link" data-action="r80GoHealth">Set your calorie goal &#8594;</button>' : '')+
  '</div>';
};

// ---------------- 3. Health: the calorie goal ----------------
// Not set: three quick answers (your weight, how active you are, how hard you want to go) and it works out what you
// burn and your target. Op can do it with you instead. Set: a single line with today's numbers; Change reopens it.
const R86_ACT = [[13, 'Desk most of the day'], [14.5, 'On my feet some'], [16, 'Active most days']];
function r86Weight(){ const wl = arr(state.health.weightLog).slice().sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); }); return wl.length ? Number(wl[wl.length - 1].weight) || null : null; }
r80HealthGoalHtml = function(){
  const p = state.profile, maint = Number(p.maintCal) || 0, tgt = r80CalTarget(), d = todayStr();
  if(maint && !ui.r86CalEdit){
    const eaten = r80Cals(d).reduce(function(s, c){ return s + Number(c.calories || 0); }, 0), left = tgt - eaten;
    return '<div class="r86-cal"><span class="r86-cal-i">&#129367;</span><span><b>'+tgt.toLocaleString()+'</b> a day</span><span class="r86-cal-s">'+(eaten ? (left >= 0 ? '<b>'+left.toLocaleString()+'</b> left today' : '<b class="is-over">'+Math.abs(left).toLocaleString()+'</b> over today') : 'nothing logged today')+'</span>'+
      '<button class="r43-link" data-action="r86CalEdit">Change</button></div>';
  }
  const E = ui.r86Cal || (ui.r86Cal = {w:r86Weight() || '', f:14.5, def:Number(p.deficitCal) || 500});
  const est = Number(E.w) > 0 ? Math.round(Number(E.w)*E.f/10)*10 : 0, t = est ? Math.max(1200, est - E.def) : 0;
  return '<div class="card r86-cg"><div class="r86-cg-h"><b>&#129367; Your calorie goal</b>'+(maint ? '<button class="r43-link" data-action="r86CalEdit">Close</button>' : '')+'</div>'+
    '<div class="r86-q"><span>Your weight</span><span class="r86-qw"><input class="input" type="number" id="r86W" value="'+escapeHtml(String(E.w || ''))+'" placeholder="180"><em>lb</em></span></div>'+
    '<div class="r86-q"><span>Your days</span><span class="r86-seg">'+R86_ACT.map(function(a){ return '<button class="'+(E.f===a[0] ? 'is-on' : '')+'" data-action="r86CalF" data-id="'+a[0]+'">'+a[1]+'</button>'; }).join('')+'</span></div>'+
    '<div class="r86-q"><span>How hard</span><span class="r86-seg">'+[[0, 'Just maintain'], [250, 'Easy'], [500, 'Steady'], [750, 'Hard']].map(function(o){ return '<button class="'+(E.def===o[0] ? 'is-on' : '')+'" data-action="r86CalD" data-id="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</span></div>'+
    (est ? '<div class="r86-cg-r"><div><small>You burn about</small><b>'+est.toLocaleString()+'</b></div><div><small>Eat</small><b>'+t.toLocaleString()+'</b></div><div><small>That’s</small><b>'+(E.def ? (Math.round(E.def*7/3500*10)/10)+' lb' : '±0')+'</b><small>'+(E.def ? 'a week' : 'steady')+'</small></div></div>' : '')+
    '<div class="r86-cg-f"><button class="btn btn-ghost btn-sm" data-action="r86CalOp">&#9679; Work it out with Op</button><button class="btn btn-primary btn-sm" data-action="r86CalSet"'+(est ? '' : ' disabled')+'>Set it</button></div>'+
  '</div>';
};
ACTIONS.r86CalEdit = function(){ ui.r86CalEdit = !ui.r86CalEdit; ui.r86Cal = null; playTick(); renderView(); };
ACTIONS.r86CalF = function(el, e, f){ r86CalRead(); ui.r86Cal.f = Number(f); playTick(); renderView(); };
ACTIONS.r86CalD = function(el, e, d){ r86CalRead(); ui.r86Cal.def = Number(d); playTick(); renderView(); };
function r86CalRead(){ ui.r86Cal = ui.r86Cal || {w:r86Weight() || '', f:14.5, def:500}; const w = document.getElementById('r86W'); if(w) ui.r86Cal.w = w.value; }
document.addEventListener('change', function(e){ if(e.target && e.target.id==='r86W'){ r86CalRead(); renderView(); } }, true);
ACTIONS.r86CalSet = function(){
  r86CalRead(); const E = ui.r86Cal, w = Number(E.w); if(!(w > 0)) return;
  const p = state.profile; p.maintCal = Math.round(w*E.f/10)*10; p.deficitCal = E.def; p.calorieTarget = Math.max(1200, p.maintCal - E.def);
  if(!r86Weight()){ state.health.weightLog = arr(state.health.weightLog).concat([{date:todayStr(), weight:w}]); persist('health'); }
  persist('profile'); ui.r86CalEdit = false; ui.r86Cal = null; playTick(); renderView();
  showToast('Your target: '+p.calorieTarget.toLocaleString()+' a day.', {icon:'&#129367;'});
};
ACTIONS.r86CalOp = function(){ try{ aiAsk('Help me work out how many calories I burn a day and what I should eat to '+(ui.r86Cal && ui.r86Cal.def===0 ? 'maintain' : 'lose weight steadily')+'. Ask me the few things you need (weight, height, age, how active I am), then set my calorie goal with set_calorie_goal.'); }catch(e){} };
OP_TOOLS.push({name:'set_calorie_goal', description:'Set his calorie goal once you have worked it out with him: maintenance = what he burns a day; deficit = 0 to maintain, 250 easy, 500 steady, 750 hard.',
  input_schema:{type:'object', properties:{maintenance:{type:'integer'}, deficit:{type:'integer'}}, required:['maintenance'], additionalProperties:false}});
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='set_calorie_goal'){ const p = state.profile, m = Math.max(1200, Math.min(6000, Math.round(Number(x.maintenance) || 0))); if(!m) throw new Error('maintenance needed'); p.maintCal = m; p.deficitCal = Math.max(0, Math.min(1000, Number(x.deficit)==null || isNaN(Number(x.deficit)) ? 500 : Number(x.deficit))); p.calorieTarget = Math.max(1200, m - p.deficitCal); persist('profile'); renderView(); return 'calorie goal set: burns '+m+', target '+p.calorieTarget+' a day'; }
    return base.apply(this, arguments);
  };
})(opRunTool);

// ---------------- 4. Today: the vision board fills its box; Clients reads cleanly ----------------
fitStaticBoards = (function(base){
  return function(root){
    const r = base.apply(this, arguments);
    (root || document).querySelectorAll('.board-static.vision-panel-board').forEach(function(box){
      const w = Number(box.dataset.bw) || 1, h = Number(box.dataset.bh) || 1, W = box.clientWidth; if(!W) return;
      // the box takes the board's shape (within reason), so it fills it with almost nothing cut off
      const pb = box.closest('.vision-panel-box'), want = Math.max(260, Math.min(480, Math.round(W*h/w)));
      if(pb && Math.abs(pb.clientHeight - want) > 2){ pb.style.height = want+'px'; requestAnimationFrame(function(){ try{ fitStaticBoards(pb); }catch(e){} }); }
      const H = box.clientHeight; if(!H) return;
      const s = Math.max(W/w, H/h), world = box.firstElementChild;
      world.style.transform = 'translate('+Math.round((W - w*s)/2)+'px,'+Math.round((H - h*s)/2)+'px) scale('+s+')';
    });
    return r;
  };
})(fitStaticBoards);
renderClientHubPanel = (function(base){
  return function(){
    let h = base.apply(this, arguments); if(!h || h.indexOf('r82-hub') < 0) return h;
    // the week: "2 / 6" with a slim bar; a header row names the columns once
    h = h.replace(/<div class="r82-hr-del"><i><u style="width:(\d+)%"><\/u><\/i><small>(\d+) of (\d+) this week<\/small><\/div>/g, function(m, pct, a, b){
      return '<div class="r82-hr-del r86-del'+(Number(a) >= Number(b) ? ' is-full' : '')+'"><b>'+a+'<span>/'+b+'</span></b><i><u style="width:'+pct+'%"></u></i></div>';
    });
    h = h.replace('<div class="r82-hub-l">', '<div class="r82-hub-l"><div class="r86-hh"><span>Client</span><span>This week</span><span>Next touch</span><span></span></div>');
    return h.replace('class="section client-hub r82-hub"', 'class="section client-hub r82-hub r86-hub"');
  };
})(renderClientHubPanel);

// ---------------- 5. Journal: Lists ----------------
// A "List" type next to Starred and Updates. Pick it, write one thing per line, and the entry shows as a list.
function r86ListType(){ const j = state.journal; j.types = arr(j.types); let t = j.types.find(function(x){ return x.id==='lists'; }); if(!t){ t = {id:'lists', label:'List', emoji:'☰', color:'#93C5FD'}; j.types.push(t); persist('journal'); } return t; }
setTimeout(function(){ try{ r86ListType(); }catch(e){} }, 0);
journalEntryRow = (function(base){
  return function(e){
    const h = base.apply(this, arguments);
    if(!e || e.mood!=='lists') return h;
    const items = String(e.text || '').split(/\n+/).map(function(x){ return x.replace(/^\s*([-*•]|\d+[.)])\s*/, '').trim(); }).filter(Boolean);
    const list = '<ul class="r86-jl">'+items.map(function(x){ return '<li>'+escapeHtml(x)+'</li>'; }).join('')+'</ul>';
    return h.replace(/<div class="journal-text">[\s\S]*?<\/div>/, function(){ return list; }).replace(/<button class="btn btn-ghost btn-sm" data-action="toggleJournalExpand"[^>]*>[^<]*<\/button>/, '');
  };
})(journalEntryRow);
// while List is picked in the journal box, the box asks for one thing per line
afterRenderHooks.push(function(){
  const t = document.getElementById('journalPageText'); if(!t) return;
  const on = ui.selectedMood==='lists';
  t.placeholder = on ? 'One thing per line' : 'What’s on your mind?';
});

// ---------------- 6. Reset (for a rough day) ----------------
// What worked: off the phone, get it out in the journal, calm music on, then one small thing. Reset does those in
// order: your calm music starts, a quiet box to get it out (it saves as a journal entry), then the first five minutes
// of one small thing. On Today it shows up as the nudge when your journal says the day's been rough.
const R86_ROUGH = /\b(shitty|shit day|bad day|rough day|awful|terrible|stressed|stressful|overwhelmed|anxious|anxiety|burnt? out|exhausted|drained|sad|depressed|angry|pissed|frustrated|can'?t focus|cannot focus|no motivation|unmotivated|lost)\b/i;
function r86Calm(){ const s = state.settings; return s.r86Calm && s.r86Calm.q ? s.r86Calm : null; }
function r86RoughToday(){
  const t = todayStr(), up = typeof updatesTypeId==='function' ? updatesTypeId() : null;
  return arr(state.journal.entries).some(function(e){ return e && e.date===t && e.by!=='op' && e.mood!==up && R86_ROUGH.test(String(e.text || '')+' '+String(e.title || '')); });
}
r85Nudges = (function(base){
  return function(){
    const L = base.apply(this, arguments);
    if(r86RoughToday() && !(state.profile.r86Reset && state.profile.r86Reset===todayStr())) L.unshift({k:'reset', w:1000, i:'&#127807;', t:'Rough day. Reset: calm music, get it out, then one small thing.', b:'Reset', act:'r86Reset'});
    return L;
  };
})(r85Nudges);
ACTIONS.r86Reset = function(){ ui.r86R = {step:1}; addSheetOpen('r86ResetSheet', r86ResetHtml, 'r86RText'); r86CalmPlay(); };
function r86CalmPlay(){ const m = r86Calm(); if(!m) return; try{ musicApp('play', m).then(function(ok){ if(!ok) showToast('Couldn’t start the music here. Open Operator from its icon.', {icon:'&#9835;'}); }); }catch(e){} }
function r86ResetHtml(){
  const R = ui.r86R || {step:1}, m = r86Calm();
  if(R.step===1) return asHead('&#127807;', 'Reset')+
    '<div class="r86-rs">'+
      '<div class="r86-rs-m">'+(m ? '<span>&#9835; '+escapeHtml(m.q)+'</span><button class="r43-link" data-action="r86CalmPick">Change</button>' : '<span>&#9835; Calm music</span><input class="input input-sm" id="r86CalmQ" placeholder="A song or playlist in Apple Music"><button class="btn btn-sm btn-ghost" data-action="r86CalmSave">Play</button>')+'</div>'+
      '<textarea class="input r86-rs-t" id="r86RText" placeholder="Get it out. What happened? Nobody reads this but you."></textarea>'+
    '</div><div class="as-f"><button class="btn btn-ghost" data-action="r86ResetNext" data-id="skip">Skip</button><button class="btn btn-primary hs-go" data-action="r86ResetNext">Done, I’m lighter</button></div>';
  const t = typeof r85NudgeTask==='function' ? r85NudgeTask() : null;
  return asHead('&#127807;', 'One small thing')+
    '<div class="r86-rs"><p class="r86-rs-p">Not the whole day. Just the first five minutes of one thing.</p>'+
      (t ? '<div class="r86-rs-task"><b>'+escapeHtml(t.title)+'</b></div>' : '')+
    '</div><div class="as-f"><button class="btn btn-ghost" data-action="r86ResetEnd">Not now</button>'+(t ? '<button class="btn btn-primary hs-go" data-action="r86ResetGo" data-id="'+t.id+'">Start 5 minutes</button>' : '<button class="btn btn-primary hs-go" data-action="r86ResetEnd">Done</button>')+'</div>';
}
ACTIONS.r86ResetNext = function(el, e, how){
  const ta = document.getElementById('r86RText'), txt = ta ? ta.value.trim() : '';
  if(txt && how!=='skip'){ state.journal.entries.unshift({id:uid(), date:todayStr(), timestamp:Date.now(), text:txt, title:'Reset', type:'freeform', mood:'', photos:[], r86Reset:true}); persist('journal'); }
  state.profile.r86Reset = todayStr(); persist('profile');
  ui.r86R = {step:2}; addSheetRefresh('r86ResetSheet');
};
ACTIONS.r86ResetEnd = function(){ addSheetClose('r86ResetSheet'); renderView(); };
ACTIONS.r86ResetGo = function(el, e, id){ addSheetClose('r86ResetSheet'); ACTIONS.r85NTask(el, e, id); };
ACTIONS.r86CalmSave = function(){ const q = document.getElementById('r86CalmQ'), v = q ? q.value.trim() : ''; if(!v){ if(q) q.focus(); return; } const m = appleMusicFromLink(v) || {type:'music', q:v, k:/playlist|mix/i.test(v) ? 'playlist' : 'song'}; state.settings.r86Calm = m; persist('settings'); r86CalmPlay(); addSheetRefresh('r86ResetSheet'); };
ACTIONS.r86CalmPick = function(){ state.settings.r86Calm = null; persist('settings'); addSheetRefresh('r86ResetSheet'); };
// Reset is also on the right-click menu and the Journal page, and Op can start it
appMenuHtml = (function(base){ return function(){ const h = base.apply(this, arguments); return h.indexOf('r86Reset') >= 0 ? h : h.replace(ci('r85Op', '&#9679; Ask Op'), function(m){ return ci('r86Reset', '&#127807; Reset (rough day)')+m; }); }; })(appMenuHtml);
ctxExtra = (function(base){ return function(op){ if(op==='r86Reset'){ ACTIONS.r86Reset(); return; } return base.apply(this, arguments); }; })(ctxExtra);
OP_TOOLS.push({name:'rough_day_reset', description:'He is having a rough day: start Reset (his calm music, a quiet place to get it out in the journal, then the first five minutes of one small thing).', input_schema:{type:'object', properties:{}, additionalProperties:false}});
opRunTool = (function(base){ return function(name){ if(name==='rough_day_reset'){ ACTIONS.r86Reset(); return 'started Reset'; } return base.apply(this, arguments); }; })(opRunTool);
// the Reset button sits with Came back and Filter, above your entries
afterRenderHooks.push(function(){
  const cb = document.getElementById('r82CbBtn'); if(!cb || document.getElementById('r86RsBtn')) return;
  cb.insertAdjacentHTML('beforebegin', '<button class="btn btn-ghost btn-sm r86-rt" id="r86RsBtn" data-action="r86Reset">&#127807; Reset</button>');
});
