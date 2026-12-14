// ===================== ROUND 85 (part 2) =====================
// Packages: Business and Personal, each in its own section with its own tag; posting by weekday + time
// (Mon–Fri at 6 PM) instead of clicking day numbers; and a right-click menu worth opening.

// ---------------- 1. Packages: Business · Personal ----------------
renderPackagesTab = (function(base){
  return function(){
    const h = base.apply(this, arguments), L = arr(state.business.packages);
    if(!L.length || h.indexOf('pk-grid') < 0) return h;
    const biz = L.filter(function(p){ return !r60Personal(p); }), me = L.filter(r60Personal);
    const sec = function(kind, list){
      const isMe = kind==='me';
      return '<section class="r85-pks is-'+kind+'">'+
        '<div class="r85-pks-h"><i>'+(isMe ? '&#128100;' : '&#128188;')+'</i><b>'+(isMe ? 'Personal' : 'Business')+'</b><span>'+(isMe ? 'Your own pages' : 'What clients buy')+(list.length ? ' · '+list.length : '')+'</span>'+
          '<button class="r85-pks-add" data-action="r85PkNew" data-id="'+kind+'">+ New</button></div>'+
        (list.length ? '<div class="pk-grid">'+list.map(packageRow).join('')+'</div>' : '<div class="r85-pks-e">'+(isMe ? 'A personal package is your own posting plan. Lock in on it from Social.' : 'No client packages yet.')+'</div>')+
      '</section>';
    };
    return '<div class="r85-pkw">'+sec('biz', biz)+sec('me', me)+'</div>';
  };
})(renderPackagesTab);
packageRow = (function(base){
  return function(pk){
    let h = base.apply(this, arguments);
    const me = r60Personal(pk);
    h = h.replace('<span class="r60-me">Personal</span>', '');
    const tag = '<span class="r85-tag is-'+(me ? 'me' : 'biz')+'">'+(me ? 'Personal' : 'Business')+'</span>';
    h = h.replace(/^(<button class="pk-card[^"]*"[^>]*>)/, function(m){ return m+tag; });
    arr(pk.deliverables).forEach(function(d){ const W = r85Wk(pk, d); if(!W) return; const n = r59PkDays(pk, d).length; h = h.replace('<i></i>'+n+' '+escapeHtml(d.title)+'</span>', function(){ return '<i></i>'+W.days.length+' '+escapeHtml(d.title)+' a week</span>'; }); });
    return h;
  };
})(packageRow);
ACTIONS.r85PkNew = function(el, e, kind){ openNewPackageModal(); ui.r60NewPersonal = kind==='me'; addSheetRefresh('r59PkNew'); };

// ---------------- 2. Posting days: weekdays and a time ----------------
// A package's deliverable posts on weekdays (Mon–Fri, Mon/Wed/Fri, every day…) at a time. The month view with day
// numbers is still there under "By day of the month" for anything set up that way.
const R85_DOW = [['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu'], ['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun']];
function r85Wk(pk, d){ const W = pk && pk.weekly && pk.weekly[d.id]; return W && arr(W.days).length ? {days:arr(W.days).map(String), time:W.time || ''} : null; }
function r85WkOn(pk){ return !!(pk && arr(pk.deliverables).some(function(d){ return r85Wk(pk, d); })); }
function r85Dow(date){ return String(new Date(date+'T12:00:00').getDay()); }
// what the rest of the app counts: the days of a 30-day stretch starting on a Monday
r59PkDays = (function(base){
  return function(pk, d){
    const W = d && r85Wk(pk, d); if(!W) return base.apply(this, arguments);
    const out = []; for(let i = 1; i <= 30; i++){ const dow = String(i % 7); if(W.days.indexOf(dow) >= 0) out.push(i); } return out;
  };
})(r59PkDays);
// the real dates: every matching weekday in the cycle, with its time
r59PlanFor = (function(base){
  return function(pk, anchor, from, to, doneDates, delivFor){
    if(!r85WkOn(pk)) return base.apply(this, arguments);
    const weekly = arr(pk.deliverables).filter(function(d){ return r85Wk(pk, d); });
    const other = Object.assign({}, pk, {deliverables:arr(pk.deliverables).filter(function(d){ return !r85Wk(pk, d); })});
    const out = other.deliverables.length ? base.call(this, other, anchor, from, to, doneDates, delivFor) : [], today = todayStr();
    r59Cycles(anchor, from, to).forEach(function(cy){
      weekly.forEach(function(pd){
        const W = r85Wk(pk, pd), d = delivFor ? delivFor(pd) : pd; if(!d) return;
        const dates = []; for(let x = cy.start; x <= cy.end; x = addDays(x, 1)) if(W.days.indexOf(r85Dow(x)) >= 0) dates.push(x);
        const done = arr(doneDates(d)).filter(function(x){ return x >= cy.start && x <= cy.end; }).sort(), one = (typeof delivOne==='function' ? delivOne(d) : '') || pd.title;
        dates.forEach(function(date, k){ if(date < from || date > to) return; out.push({n:k + 1, of:dates.length, what:one, date:date, time:W.time || '', st:k < done.length ? 'done' : date < today ? 'late' : date===today ? 'today' : 'planned', doneOn:done[k] || null, d:d, cycle:cy}); });
      });
    });
    return out.sort(function(a, b){ return a.date.localeCompare(b.date) || String(a.time).localeCompare(String(b.time)) || a.n - b.n; });
  };
})(r59PlanFor);
// posting reminders follow the weekdays too
r57PostDays = (function(base){
  return function(c){
    const pk = c && c.packageId ? r59Pk(c.packageId) : null;
    if(pk && r85WkOn(pk)){ const s = {}; arr(pk.deliverables).forEach(function(d){ const W = r85Wk(pk, d); if(W) W.days.forEach(function(x){ s[x] = 1; }); }); return Object.keys(s); }
    return base.apply(this, arguments);
  };
})(r57PostDays);
function r85T(hm){ return fmt12Hour(hm).replace(':00 ', ' '); }
function r85PostingHtml(pk){
  const D = arr(pk.deliverables); if(!D.length) return '';
  const rows = D.map(function(d){
    const W = r85Wk(pk, d) || {days:[], time:''}, c = r59DelivColor(pk, d);
    return '<div class="r85-pr" style="--c:'+c+'"><span class="r85-pr-n"><i></i>'+escapeHtml(d.title)+'</span>'+
      '<span class="r85-pr-d">'+R85_DOW.map(function(x){ return '<button class="'+(W.days.indexOf(x[0]) >= 0 ? 'is-on' : '')+'" data-action="r85PkDow" data-id="'+d.id+'|'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</span>'+
      '<span class="r85-pr-q"><button data-action="r85PkPreset" data-id="'+d.id+'|wk">Mon–Fri</button><button data-action="r85PkPreset" data-id="'+d.id+'|mwf">M/W/F</button><button data-action="r85PkPreset" data-id="'+d.id+'|all">Every day</button></span>'+
      '<input class="input input-sm r85-pr-t" type="time" data-r85-time="'+d.id+'" value="'+escapeHtml(W.time || '')+'" aria-label="Time">'+
    '</div>';
  }).join('');
  const week = '<div class="r85-wk">'+R85_DOW.map(function(x){
    const on = D.filter(function(d){ const W = r85Wk(pk, d); return W && W.days.indexOf(x[0]) >= 0; });
    return '<div class="r85-wk-d'+(on.length ? ' has' : '')+'"><span>'+x[1]+'</span>'+on.map(function(d){ const W = r85Wk(pk, d); return '<b style="--c:'+r59DelivColor(pk, d)+'" title="'+escapeHtml(d.title)+'">'+escapeHtml(W.time ? (/:00$/.test(W.time) ? r85T(W.time) : r85T(W.time).replace(/ ([AP])M$/, function(m, x){ return x.toLowerCase(); })) : d.title)+'</b>'; }).join('')+'</div>';
  }).join('')+'</div>';
  return '<div class="r59-pk-sec">Posting days<button class="r85-pk-mode" data-action="r85PkMode" data-id="month">By day of the month</button></div><div class="r85-prs">'+rows+'</div>'+week;
}
r59PkSheetHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), pk = r59Pk(ui.r59PkId); if(!pk || !h) return h;
    const month = ui.r85PkMonth===pk.id || (!r85WkOn(pk) && arr(pk.deliverables).some(function(d){ return arr(pk.schedule && pk.schedule[d.id]).length; }) && ui.r85PkMonth!=='week:'+pk.id);
    const re = /<div class="r59-pk-sec">The month[\s\S]*?<div class="r59-cal">[\s\S]*?<\/div>/;
    if(month) return h.replace(/<div class="r59-pk-sec">The month/, '<div class="r59-pk-sec">The month<button class="r85-pk-mode" data-action="r85PkMode" data-id="week">By weekday</button>');
    if(!re.test(h)) return h;
    return h.replace(re, function(){ return r85PostingHtml(pk); });
  };
})(r59PkSheetHtml);
function r85PkSet(dId, fn){
  const pk = r59Pk(ui.r59PkId), d = pk && arr(pk.deliverables).find(function(x){ return x.id===dId; }); if(!d) return;
  pk.weekly = pk.weekly || {}; const W = pk.weekly[d.id] = pk.weekly[d.id] || {days:[], time:''};
  fn(W, d);
  W.days = R85_DOW.map(function(x){ return x[0]; }).filter(function(x){ return arr(W.days).map(String).indexOf(x) >= 0; });
  if(W.days.length) d.weeklyTarget = W.days.length;
  if(pk.schedule) delete pk.schedule[d.id];
  r59PkSave(); playTick(); addSheetRefresh('r59PkSheet');
}
ACTIONS.r85PkDow = function(el, e, v){ const q = String(v).split('|'); r85PkSet(q[0], function(W){ const L = arr(W.days).map(String), i = L.indexOf(q[1]); if(i >= 0) L.splice(i, 1); else L.push(q[1]); W.days = L; if(L.length && !W.time) W.time = '18:00'; }); };
ACTIONS.r85PkPreset = function(el, e, v){ const q = String(v).split('|'); r85PkSet(q[0], function(W){ W.days = q[1]==='wk' ? ['1', '2', '3', '4', '5'] : q[1]==='mwf' ? ['1', '3', '5'] : ['0', '1', '2', '3', '4', '5', '6']; if(!W.time) W.time = '18:00'; }); };
ACTIONS.r85PkMode = function(el, e, m){ const pk = r59Pk(ui.r59PkId); if(!pk) return; ui.r85PkMonth = m==='month' ? pk.id : 'week:'+pk.id; playTick(); addSheetRefresh('r59PkSheet'); };
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.matches || !t.matches('[data-r85-time]')) return;
  r85PkSet(t.getAttribute('data-r85-time'), function(W){ W.time = t.value || ''; });
}, true);
// the package card's little calendar becomes the week
r59MiniCal = (function(base){
  return function(pk){
    if(!r85WkOn(pk)) return base.apply(this, arguments);
    const D = arr(pk.deliverables);
    return '<div class="r85-mini" aria-hidden="true">'+R85_DOW.map(function(x){
      const on = D.filter(function(d){ const W = r85Wk(pk, d); return W && W.days.indexOf(x[0]) >= 0; });
      return '<i class="'+(on.length ? 'has' : '')+'"'+(on.length ? ' style="--c:'+r59DelivColor(pk, on[0])+'"' : '')+'><span>'+x[1].slice(0, 1)+'</span></i>';
    }).join('')+(function(){ const d = D.find(function(x){ return r85Wk(pk, x) && r85Wk(pk, x).time; }); return d ? '<em>'+escapeHtml(r85T(r85Wk(pk, d).time))+'</em>' : ''; })()+'</div>';
  };
})(r59MiniCal);

// ---------------- 3. Right-click, redone ----------------
// One clear menu for what you clicked, then the app's essentials. No more lists of every button on the card.
//   anywhere: what's happening (lock in / break / shooting / clock out), New (task, event, journal), Go to (pages),
//             Plan tomorrow, Day recap, Ask Op
//   a client (backlog, cards, Log center): Open, Log a touch, Hold / Resume reels, stage
//   a client's week: +1 done, Week done, → Today, Open client
//   a calendar day: New event, Plan the day
//   a package: Open, Duplicate, Business ⇄ Personal
//   a quest: Claim / Go do it   ·   a Today widget: Bigger / Smaller / Hide
const R85C = {t:null};
document.addEventListener('contextmenu', function(e){ R85C.t = e.target; }, true);
function r85Row(k, chips){ return '<div class="ctx-row r85-crow">'+(k ? '<span class="ctx-k">'+k+'</span>' : '')+'<div class="ctx-chips">'+chips+'</div></div>'; }
function r85Pages(){
  const P = [['today', '&#9728;&#65039;', 'Today'], ['focus', '&#127919;', 'Focus'], ['business', '&#128188;', 'Business'], ['social', '&#128172;', 'Social'], ['calendar', '&#128197;', 'Calendar'], ['personal', '&#128100;', 'Personal']];
  return r85Row('Go to', P.filter(function(p){ return p[0]!==ui.view; }).map(function(p){ return chip('go', p[1]+' '+p[2], {a:p[0]}); }).join(''));
}
appMenuHtml = function(){
  const s = state.focus.activeSession, m = state.modes && state.modes.active;
  const now = s ? (s.onBreak ? ci('backin', '&#128274; Back to work')+ci('stop', '&#9632; Lock out') : ci('break', '&#9749; Take a break')+ci('stop', '&#9632; Lock out'))
    : m && m.type==='shooting' ? ci('r85EndMode', '&#9632; End shooting')
    : ci('lockin', '&#128274; Lock in <span class="ctx-kbd">L</span>')+ci('r85Shoot', '&#127916; Shooting');
  const sess = s ? ci('r68Sess', '&#9201; Edit this session’s start') : '';
  return '<div class="ctx-title">Operator</div>'+now+sess+SEP+
    r85Row('New', chip('add', '&#9745; Task', {a:'task'})+chip('add', '&#128197; Event', {a:'event'})+chip('add', '&#9998; Journal', {a:'journal'}))+
    r85Pages()+SEP+
    ci('r85Plan', '&#128336; Plan tomorrow')+
    (!s ? ci('recap', '&#128202; Day recap') : '')+
    ci('r85Op', '&#9679; Ask Op')+
    (selectableView() && selVisibleCards().length ? ci('selAll', '&#9745; Select all tasks <span class="ctx-kbd">&#8984;A</span>') : '')+
    (ui.view==='today' && !s && typeof focusMinimalOn==='function' && !focusMinimalOn() ? ci('minimal', '&#9974; Full-screen view <span class="ctx-kbd">M</span>') : '');
};
function r85ClientMenu(c){
  const held = !!c.r84Hold;
  return '<div class="ctx-title">'+escapeHtml(c.business || c.name)+'</div>'+
    ci('open', '&#8599; Open client', {a:'client', b:c.id})+
    r85Row('Log', TOUCH_TYPES.map(function(t){ return chip('touch', t.icon, {a:'client:'+c.id, b:t.id, title:'Log a '+t.label.toLowerCase()}); }).join(''))+
    (arr(c.deliverables).length ? ci(held ? 'r85Resume' : 'r85Hold', held ? '&#9654; Resume reels' : '&#9208;&#65039; Hold reels', {a:c.id}) : '')+
    ci('r85Backlog', '&#128230; Client backlog', {a:c.id})+
    SEP+r85Row('Stage', crmStages('client').map(function(st){ return chip('stage', escapeHtml(st.label), {a:'client:'+c.id, b:st.id, on:c.stage===st.id}); }).join(''));
}
function r85WeekMenu(t){
  const x = dvwFind(t); if(!x) return '';
  const c = x.c, done = x.need > 0 && x.done >= x.need;
  return '<div class="ctx-title">'+escapeHtml((c.business || c.name)+' · Week '+x.k)+'</div>'+
    (!done ? ci('r85Plus', '&#65291; One more done <span class="ctx-kbd">'+x.done+' / '+x.need+'</span>', {a:t.id})+ci('r85WeekDone', '&#10003; Week done', {a:t.id}) : ci('r85Minus', '&#8722; One less done', {a:t.id}))+
    (t.status!=='done' && !(t.master && t.master.r84Held) ? ci('r85ToToday', t.status==='today' ? '&#8617; Off Today' : '&#8594; Put on Today', {a:t.id}) : '')+
    SEP+ci('open', '&#8599; Open '+escapeHtml(c.business || c.name), {a:'client', b:c.id})+
    (c.r84Hold ? ci('r85Resume', '&#9654; Resume reels', {a:c.id}) : ci('r85Hold', '&#9208;&#65039; Hold reels', {a:c.id}));
}
function r85PkMenu(pk){
  const me = r60Personal(pk);
  return '<div class="ctx-title">'+escapeHtml(pk.name)+'</div>'+ci('r85PkOpen', '&#8599; Open', {a:pk.id})+ci('r85PkDup', '&#10697; Duplicate', {a:pk.id})+
    ci('r85PkKind', me ? '&#128188; Make it Business' : '&#128100; Make it Personal', {a:pk.id});
}
function r85DayMenu(date){
  return '<div class="ctx-title">'+escapeHtml(fmtDateShort(date))+'</div>'+ci('r85NewEv', '&#65291; New event', {a:date})+ci('r85DayPlan', '&#128336; Plan this day', {a:date});
}
function r85WidgetMenu(id){
  return '<div class="ctx-title">This widget</div>'+ci('r85WBig', '&#8596; Bigger', {a:id})+ci('r85WSmall', '&#8597; Smaller', {a:id})+ci('editPage', '&#9998; Edit Today')+SEP+ci('r85WHide', '&#10005; Hide it', {a:id, cls:'ctx-danger'});
}
document.addEventListener('contextmenu', function(e){
  if(e.defaultPrevented || e.altKey) return;
  const t = e.target; if(!t || !t.closest) return;
  if(t.closest('input, textarea, select, [contenteditable="true"], .ctx-menu, #boardHost, .journal-entry, .task-card')) return;
  if(window.getSelection && String(window.getSelection()).trim()) return;
  let html = '';
  const wk = t.closest('.cbl-w[data-id]'), wt = wk && state.tasks.items.find(function(x){ return x.id===wk.getAttribute('data-id'); });
  if(wt && wt.master && wt.master.kind==='dvw') html = r85WeekMenu(wt);
  if(!html){ const cc = t.closest('.cbl-client[data-cid]'); const c = cc && arr(state.business.clients).find(function(x){ return x.id===cc.getAttribute('data-cid'); }); if(c) html = r85ClientMenu(c); }
  if(!html){ const cf = contactFromEl(t); if(cf && cf.kind==='client') html = r85ClientMenu(cf.x); }
  if(!html){ const pc = t.closest('.pk-card[data-id]'); const pk = pc && r59Pk(pc.getAttribute('data-id')); if(pk) html = r85PkMenu(pk); }
  if(!html){ const d = t.closest('.cx-d[data-date], .cx-d[data-id]'); const ds = d && (d.getAttribute('data-date') || d.getAttribute('data-id')); if(ds && /^\d{4}-\d{2}-\d{2}$/.test(ds)) html = r85DayMenu(ds); }
  if(!html){ const w = t.closest('.r60w[data-wid]'); if(w && ui.view==='today') html = r85WidgetMenu(w.getAttribute('data-wid')); }
  if(!html) return;
  e.preventDefault();
  ctxShow(html, e.clientX, e.clientY);
});
ctxExtra = (function(base){
  return function(op, a, b){
    const T = function(id){ return state.tasks.items.find(function(x){ return x.id===id; }); }, C = function(id){ return arr(state.business.clients).find(function(x){ return x.id===id; }); };
    if(op==='r85Shoot'){ ACTIONS.r72Shoot(); return; }
    if(op==='r85EndMode'){ endMode(); return; }
    if(op==='r85Plan'){ r85PlanOpen(addDays(todayStr(), 1)); return; }
    if(op==='r85DayPlan'){ r85PlanOpen(a); return; }
    if(op==='r85NewEv'){ ui.calendarSelectedDate = a; openCalEventModal(); setTimeout(function(){ const d = document.getElementById('calEventDate'); if(d) d.value = a; }, 30); return; }
    if(op==='r85Op'){ if(ACTIONS.r57OpOpen) ACTIONS.r57OpOpen(); return; }
    if(op==='r85Hold'){ ACTIONS.r84Hold(null, null, a); return; }
    if(op==='r85Resume'){ ACTIONS.r84Release(null, null, a); return; }
    if(op==='r85Backlog'){ ui.view = 'focus'; ui.focusTab = 'tasks'; ui.focusTasksSubTab = 'clientBacklog'; renderView(); setTimeout(function(){ const el = document.querySelector('.cbl-client[data-cid="'+a+'"]'); if(el) el.scrollIntoView({block:'start', behavior:'smooth'}); }, 60); return; }
    if(op==='r85Plus' || op==='r85Minus'){ const t = T(a), x = t && dvwFind(t); if(x){ r42SetCount(t, Math.max(0, Math.min(x.need, x.done + (op==='r85Plus' ? 1 : -1)))); } return; }
    if(op==='r85WeekDone'){ ACTIONS.dvwDone(null, null, a); return; }
    if(op==='r85ToToday'){ ACTIONS.dvwToday(null, null, a); return; }
    if(op==='r85PkOpen'){ openPackageEditModal(a); return; }
    if(op==='r85PkDup'){ const pk = r59Pk(a); if(!pk) return; const n = JSON.parse(JSON.stringify(pk)); n.id = uid(); n.name = pk.name+' copy'; state.business.packages.push(n); persist('business'); renderView(); showToast('Duplicated '+pk.name+'.', {icon:'&#10697;'}); return; }
    if(op==='r85PkKind'){ const pk = r59Pk(a); if(!pk) return; const me = !r60Personal(pk); pk.personal = me; if(me){ pk.type = 'self'; pk.price = 0; } else if(pk.type==='self') pk.type = ''; persist('business'); renderView(); return; }
    if(op==='r85WBig' || op==='r85WSmall'){ const S = r60Spans(), cur = r60Span(a); S[a] = Math.max(3, Math.min(12, cur + (op==='r85WBig' ? 3 : -3))); persist('dashboardPanels'); renderView(); return; }
    if(op==='r85WHide'){ const dp = state.dashboardPanels; if(dp.enabled && typeof dp.enabled==='object') dp.enabled[a] = false; persist('dashboardPanels'); renderView(); showToast('Hidden. Bring it back from Edit Today.', {icon:'&#10005;'}); return; }
    return base.apply(this, arguments);
  };
})(ctxExtra);
