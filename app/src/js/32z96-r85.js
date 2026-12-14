// ===================== ROUND 85 (part 1) =====================
// Your time widget fits (and is wider), wake-up songs that rotate, XP: a Today's XP card next to Today by area,
// XP as a tab in Personal, Focus = 40 hours a week, Reliability (deadlines + client weeks + clients on pace) first,
// and clicking a client in the client backlog opens them.

// ---------------- 1. Your time (Focus · Shooting · Break · Off · Awake · Asleep) ----------------
// The "this week" lines no longer run out of their boxes, and the widget takes the full row once (six across).
setTimeout(function(){
  try{
    const dp = state.dashboardPanels; if(!dp || dp.r85Time) return;
    if(!dp.r60Span || typeof dp.r60Span!=='object') dp.r60Span = {};
    if(!(Number(dp.r60Span.r72time) > 6)) dp.r60Span.r72time = 12;
    dp.r85Time = true; persist('dashboardPanels');
  }catch(e){}
}, 0);

// ---------------- 2. Wake-up songs that rotate ----------------
// In the alarm's Apple Music picker: Add to my wake-up songs. With two or more, each morning plays the next one
// (a playlist still works as one entry: pick Playlist and it plays the whole thing).
function r85Songs(){ const w = wakeCfg(); if(!w) return []; if(!Array.isArray(w.r85Songs)) w.r85Songs = []; return w.r85Songs; }
function r85SongForToday(){
  const L = r85Songs(); if(L.length < 2) return null;
  const w = wakeCfg(), t = todayStr();
  if(!w.r85Pick || w.r85Pick.date!==t){ const i = ((w.r85Pick ? w.r85Pick.i : -1) + 1) % L.length; w.r85Pick = {date:t, i:i}; }
  return L[w.r85Pick.i % L.length] || L[0];
}
fireWake = (function(base){
  return function(opts){
    try{
      const w = wakeCfg();
      if(w && w.r85Rotate!==false){ const s = r85SongForToday(); if(s){ w.media = Object.assign({}, s); w.useMusic = true; saveWake(); } }
    }catch(e){}
    return base.apply(this, arguments);
  };
})(fireWake);
wakeMusicPickerHtml = (function(base){
  return function(w){
    let h = base.apply(this, arguments);
    const src = ui.wakeSrc || (w.media ? (w.media.type==='music' ? 'music' : w.media.ref ? 'upload' : 'link') : 'music');
    if(src!=='music') return h;
    const L = r85Songs();
    const list = '<div class="r85-songs"><div class="r85-songs-h"><b>Wake-up songs</b><span>'+(L.length >= 2 ? 'A different one each morning' : L.length ? 'Add one more and they take turns' : 'Add a few and they take turns, one a morning')+'</span>'+
        '<button class="btn btn-sm" data-action="r85SongAdd">+ Add</button></div>'+
      (L.length ? '<div class="r85-songs-l">'+L.map(function(s, i){
        const next = L.length >= 2 && w.r85Pick && w.r85Pick.date===todayStr() && (w.r85Pick.i % L.length)===i;
        return '<span class="r85-song'+(next ? ' is-now' : '')+'"><i>'+(s.k==='playlist' ? '&#9776;' : '&#9835;')+'</i>'+escapeHtml(mediaName(s))+'<button data-action="r85SongDel" data-id="'+i+'" title="Remove">&#10005;</button></span>';
      }).join('')+'</div>' : '')+
    '</div>';
    return h+list;
  };
})(wakeMusicPickerHtml);
ACTIONS.r85SongAdd = function(){
  const inp = document.getElementById('wakeMusicQuery'); const v = inp ? inp.value.trim() : '';
  if(!v){ if(inp){ inp.focus(); inp.placeholder = 'Type a song or playlist, then + Add'; } return; }
  const m = appleMusicFromLink(v) || {type:'music', q:v, k:ui.wakeMusicKind || 'song'};
  const L = r85Songs(); if(!L.some(function(x){ return x.q===m.q && x.k===m.k; })) L.push(m);
  const w = wakeCfg(); if(!w.media){ w.media = Object.assign({}, m); w.useMusic = true; }
  if(inp) inp.value = '';
  saveWake(); playTick(); try{ renderWakeSetupInto(); }catch(e){}
};
ACTIONS.r85SongDel = function(el, e, i){ const L = r85Songs(); L.splice(Number(i), 1); saveWake(); try{ renderWakeSetupInto(); }catch(x){} };

// ---------------- 3. XP ----------------
// (a) next to Today, by area: what you earned today, line by line (or, before anything, the quickest wins)
function r85XpDayHtml(){
  let items = []; try{ items = xpDay(todayStr(), xpCtx()).filter(function(x){ return x.xp > 0; }).sort(function(a, b){ return b.xp - a.xp; }); }catch(e){}
  const sum = items.reduce(function(a, x){ return a + x.xp; }, 0);
  if(items.length){
    return '<section class="card r85-xpd"><div class="r72x-h"><b>Today’s XP</b><span>+'+sum.toLocaleString()+' XP</span></div>'+
      '<div class="r85-xpd-l">'+items.slice(0, 8).map(function(x){ return '<div class="r85-xpd-r"><span>'+escapeHtml(String(x.why || x.k))+'</span><b>+'+x.xp.toLocaleString()+'</b></div>'; }).join('')+
      (items.length > 8 ? '<div class="r85-xpd-r is-more"><span>'+(items.length - 8)+' more</span><b>+'+items.slice(8).reduce(function(a, x){ return a + x.xp; }, 0).toLocaleString()+'</b></div>' : '')+'</div></section>';
  }
  let Q = []; try{ Q = r70Quests().filter(function(q){ return !q.done && !q.weekly; }).sort(function(a, b){ return b.xp - a.xp; }).slice(0, 4); }catch(e){}
  return '<section class="card r85-xpd"><div class="r72x-h"><b>Today’s XP</b><span>Nothing yet</span></div>'+
    '<div class="r85-xpd-l">'+(Q.length ? Q.map(function(q){ return '<button class="r85-xpd-r is-go" data-action="'+q.act+'"><span><i>'+q.icon+'</i>'+escapeHtml(q.label)+'</span><b>+'+q.xp.toLocaleString()+'</b></button>'; }).join('') : '<div class="r85-xpd-r"><span>Everything’s done for today.</span><b></b></div>')+'</div></section>';
}
r72XpPage = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(h.indexOf('r74x-today') < 0 || h.indexOf('r85-xpd') >= 0) return h;
    const i = h.indexOf('</div><section class="r74x-sec">'); if(i < 0) return h;
    return h.slice(0, i)+r85XpDayHtml()+h.slice(i);
  };
})(r72XpPage);

// (b) XP lives in Personal, as a tab (Goals · Streaks · … · XP). The quests chip, "Your card →" and Op open it.
function r85XpInPersonal(){ ui.view = 'personal'; ui.personalTab = 'xp'; if(!ui.r76XpTab) ui.r76XpTab = 'quests'; }
renderPersonal = (function(base){
  return function(){
    const want = ui.personalTab==='xp';
    if(want) ui.personalTab = 'wishlist';
    let h;
    try{ h = base.apply(this, arguments); } finally { if(want) ui.personalTab = 'xp'; }
    const tab = '<div class="tab '+(want ? 'active' : '')+'" data-action="personalTab" data-tab="xp">XP</div>';
    if(h.indexOf('data-tab="xp"') < 0) h = h.replace(/(<div class="tab [^"]*" data-action="personalTab" data-tab="wishlist">[\s\S]*?<\/div>)/, function(m){ return m+tab; });
    if(!want) return h;
    h = h.replace('<div class="tab active" data-action="personalTab" data-tab="wishlist">', '<div class="tab " data-action="personalTab" data-tab="wishlist">');
    const cut = r60Cut(h, '<div class="tab-panel" data-key="personal-wishlist">'); if(!cut) return h;
    let x = ''; try{ x = r72XpPage().replace('<div class="view-header r76x-head"><div><div class="view-title">XP</div></div>', '<div class="r85-xph">'); }catch(e){}
    return h.replace(cut.html, function(){ return '<div class="tab-panel" data-key="personal-xp">'+x+'</div>'; });
  };
})(renderPersonal);
ACTIONS.openYou = function(){ r85XpInPersonal(); ui.r76XpTab = 'quests'; playTick(); renderView(); };
ACTIONS.r72OpenXp = function(){ r85XpInPersonal(); ui.r76XpTab = 'quests'; playTick(); renderView(); };
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='open_page' && (x.page==='xp' || x.page==='quests')){ r85XpInPersonal(); ui.r76XpTab = 'quests'; try{ if(typeof r79Show==='function') r79Show(); }catch(e){} renderView(); return 'opened Personal → XP on Quests'; }
    return base.apply(this, arguments);
  };
})(opRunTool);
// an old "XP page" visit lands in Personal → XP too
renderView = (function(base){ return function(){ if(ui.view==='xp'){ const t = ui.r76XpTab; r85XpInPersonal(); ui.r76XpTab = t || 'quests'; } return base.apply(this, arguments); }; })(renderView);

// (c) Work: Reliability first (deadlines met, client weeks on time, clients on pace in the Log center), then Focus,
// where 40 hours of real work a week is 100.
function r85FocusWeek(){
  const t = todayStr(); let m = 0;
  for(let i = 0; i < 28; i++){ try{ m += deepWorkMinutesFor(addDays(t, -i)) || 0; }catch(e){} }
  return m/4/60;   // hours a week, last 4 weeks
}
function r85OnPace(){
  let n = 0, s = 0;
  arr(state.business.clients).forEach(function(c){
    if(!clientStageActive(c.stage) || c.r84Hold || !arr(c.deliverables).length) return;
    let lv = 'green'; try{ lv = clientHealthStatus(c).level; }catch(e){}
    n++; s += lv==='red' ? 0 : lv==='yellow' ? 0.5 : 1;
  });
  return n ? {f:s/n, n:n, ok:Math.round(s)} : null;
}
function r85Reliability(){
  const dl = r43ByDeadline('work'), cw = r43ClientsOn() ? r43ClientWeeks() : null, op = r43ClientsOn() ? r85OnPace() : null;
  const f = r43Mix([dl ? dl.f : null, cw ? cw.f : null, op ? op.f : null]);
  const note = [dl ? dl.on+' of '+dl.n+' deadlines met' : null, cw ? cw.ok+' of '+cw.n+' client weeks on time' : null, op ? op.ok+' of '+op.n+' clients on pace' : null].filter(Boolean).join(' · ');
  return r43Sub('Reliability', f, note ? note+' (30 days)' : 'Deadlines, client weeks and clients on pace count');
}
r43AreaRatings = (function(base){
  return function(ctx, b){
    const out = base.apply(this, arguments);
    out.forEach(function(a){
      if(a.id!=='work') return;
      const hrs = r85FocusWeek();
      const focus = r43Sub('Focus', Math.min(1, hrs/40), (Math.round(hrs*10)/10)+'h of real work a week (last 4 weeks) · 40h a week is 100');
      const rest = a.subs.filter(function(s){ return s && ['Focus', 'Deadlines', 'Reliability'].indexOf(s.label) < 0; });
      a.subs = [r85Reliability(), focus].concat(rest);
      const f = r43Mix(a.subs.map(r43F));
      a.v = f==null ? 25 : rate99(f); if(b && b.BUS && b.BUS.supercharged) a.v = Math.min(99, a.v + 4);
      a.empty = f==null;
    });
    return out;
  };
})(r43AreaRatings);
try{ if(typeof R72_STAT_DOC!=='undefined'){ R72_STAT_DOC['Focus'] = 'Real, locked-in work a week, over the last 4 weeks. 40 hours a week is 100.'; R72_STAT_DOC['Reliability'] = 'Deadlines met, client weeks done on time, and clients on pace in the Log center, together.'; } }catch(e){}

// ---------------- 4. Client backlog: click a client to open them ----------------
clientBacklogHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    return h.replace(/<div class="cbl-client([^"]*)" data-cid="([^"]+)"([^>]*)>\s*<div class="cbl-h"><span class="r42-cdot"><\/span><span class="cbl-n">/g, function(m, cls, id, rest){
      return '<div class="cbl-client'+cls+'" data-cid="'+id+'"'+rest+'><div class="cbl-h"><span class="r42-cdot"></span><span class="cbl-n r85-open" data-action="openContact" data-kind="client" data-id="'+id+'" title="Open client">';
    });
  };
})(clientBacklogHtml);
