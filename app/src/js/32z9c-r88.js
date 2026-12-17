// ============ ROUND 88 ============
// Past touches, more client colours, the Clients widget fills its space, Business tabs tidied, Your time cleaned up,
// held reels don't count against you, "reach out" goes to the Log center, the top right is just the bell and one
// quick menu, the sidebar works like the tabs, Settings is a gear, Reset is calmer and writes to its own journal
// section, and holidays look after themselves.

// ---------------- 1. Past touches ----------------
// In the Log center (and the ⌄ menu on a client) pick when it happened: Today, Yesterday, 2 or 3 days ago, or a date.
// Every touch you log there goes on that day until you set it back to Today.
const R88_WHEN = [[0, 'Today'], [1, 'Yesterday'], [2, '2 days ago'], [3, '3 days ago']];
function r88When(){ const w = ui.r88When; if(!w || !w.d || w.d >= todayStr() || Date.now() - w.at > 20*60000){ ui.r88When = null; return null; } return w.d; }
function r88WhenLabel(d){ const n = r63Diff ? r63Diff(d, todayStr()) : null; return n===1 ? 'yesterday' : n > 1 && n < 7 ? n+' days ago' : fmtDateShort(d); }
function r88WhenHtml(cls){
  const L = cls==='is-menu' ? R88_WHEN.slice(0, 3) : R88_WHEN;
  const d = r88When(), n = d ? Math.round((new Date(todayStr()+'T12:00') - new Date(d+'T12:00'))/864e5) : 0, picked = d && L.every(function(o){ return o[0]!==n; });
  return '<div class="r88-when'+(cls ? ' '+cls : '')+(d ? ' is-past' : '')+'">'+L.map(function(o){ return '<button type="button" class="'+(o[0]===n && !picked ? 'is-on' : '')+'" data-action="r88When" data-id="'+o[0]+'">'+o[1]+'</button>'; }).join('')+
    '<label class="r88-wd'+(picked ? ' is-on' : '')+'" title="Pick a day">'+(picked ? escapeHtml(fmtDateShort(d)) : '&#128197;')+'<input type="date" data-r88-when="1" max="'+addDays(todayStr(), -1)+'" value="'+(d || '')+'"></label></div>';
}
ACTIONS.r88When = function(el, e, id){
  if(e && e.stopPropagation) e.stopPropagation();
  const n = Number(id) || 0;
  ui.r88When = n ? {d:addDays(todayStr(), -n), at:Date.now()} : null;
  playTick(); renderView(); try{ if(overlayOpen('clientModalOverlay')) renderClientModalInto(); }catch(x){}
};
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.dataset || !t.dataset.r88When) return;
  ui.r88When = t.value && t.value < todayStr() ? {d:t.value, at:Date.now()} : null;
  renderView();
});
// only the log buttons next to the picker use the picked day (a quick ✓ somewhere else is still today)
document.addEventListener('click', function(e){
  const b = e.target && e.target.closest && e.target.closest('[data-action="logTouchType"], [data-action="quickTouch"]');
  ui.r88Ctx = b ? (b.closest('.touch-menu') ? 'menu' : b.closest('.lc') ? 'lc' : null) : null;
}, true);
logTouch = (function(base){
  return function(kind, id, type, date, note){
    const d = !date && ui.r88Ctx ? r88When() : null, ctx = ui.r88Ctx; ui.r88Ctx = null;
    if(!d) return base.apply(this, arguments);
    const toast = showToast, lab = r88WhenLabel(d);
    showToast = function(t, o){ return toast.call(this, String(t)+' · '+lab, o); };
    let r; try{ r = base.call(this, kind, id, type, d, note); } finally { showToast = toast; }
    if(ctx==='menu') ui.r88When = null; else if(ui.r88When) ui.r88When.at = Date.now();
    return r;
  };
})(logTouch);
touchMenuHtml = (function(base){
  return function(kind, x){
    const h = base.apply(this, arguments); if(!h) return h;
    return h.replace(/<\/div>$/, function(){ return r88WhenHtml('is-menu')+'</div>'; });
  };
})(touchMenuHtml);

// ---------------- 2. More client colours ----------------
// 24 to pick from, and a client without a pick gets a colour nobody else has (the ones you have now stay the same).
const R88_BASE8 = CLIENT_PALETTE.slice(0, 8);
['#FF6B6B', '#FF9F68', '#FFD166', '#C5E86C', '#6EE7B7', '#34D3C9', '#38BDF8', '#818CF8', '#C084FC', '#F472B6', '#FB7185', '#A3E635', '#FDE68A', '#93C5FD', '#D8B4FE', '#FDBA74'].forEach(function(c){ if(CLIENT_PALETTE.indexOf(c) < 0) CLIENT_PALETTE.push(c); });
function r88Hex(c){ return !!(c && c.color && /^#[0-9a-f]{6}$/i.test(c.color)); }
function r88AutoColors(){
  const cl = arr(state.business && state.business.clients), key = cl.map(function(c){ return c.id+':'+(c.color || ''); }).join('|');
  if(r88AutoColors.k===key) return r88AutoColors.m;
  const used = {}, m = {};
  cl.forEach(function(c){ if(r88Hex(c)) used[c.color.toLowerCase()] = 1; });
  cl.forEach(function(c){
    if(r88Hex(c)) return;
    const s = String((c.business || '')+(c.name || '')+c.id); let h = 2166136261;
    for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    let col = R88_BASE8[Math.abs(h) % R88_BASE8.length];
    if(used[col.toLowerCase()]) col = CLIENT_PALETTE.find(function(x){ return !used[x.toLowerCase()]; }) || col;
    used[col.toLowerCase()] = 1; m[c.id] = col;
  });
  r88AutoColors.k = key; r88AutoColors.m = m; return m;
}
clientAccent = (function(base){
  return function(c){
    if(c && !r88Hex(c) && c.id){ const m = r88AutoColors(); if(m[c.id]) return m[c.id]; }
    return base.apply(this, arguments);
  };
})(clientAccent);

// ---------------- 3. Today: the Clients widget fills the space under it ----------------
// When the widget next to it is taller, the Clients card grows down to line up instead of leaving a hole.
function r88Fill(){
  const g = document.querySelector('.today-panels'), w = g && g.querySelector(':scope > .r60w[data-wid="clientHub"]'), card = w && w.querySelector('.r82-hub-c');
  if(!card) return;
  if(!g.classList.contains('r82-pack')){ if(ui.r88FillH){ ui.r88FillH = 0; card.style.minHeight = ''; w.classList.remove('r88-fill'); } return; }
  const R = w.getBoundingClientRect(), kids = Array.prototype.slice.call(g.children).filter(function(o){ return o!==w; }).map(function(o){ return o.getBoundingClientRect(); }).filter(function(r){ return r.height > 0; });
  const over = function(r){ return r.left < R.right - 2 && r.right > R.left + 2; };
  let limit = null;
  kids.forEach(function(r){ if(over(r) && r.top >= R.bottom - 4) limit = limit==null ? r.top : Math.min(limit, r.top); });
  if(limit==null){ let b = null; kids.forEach(function(r){ if(!over(r) && r.top < R.bottom && r.bottom > R.top) b = Math.max(b || 0, r.bottom); }); if(b!=null) limit = b + R82_GAP; }
  const ch = card.getBoundingClientRect().height, space = limit==null ? -1e4 : limit - R82_GAP - R.bottom;
  let H = Math.round(ch + space); if(H < ch - 1 && !ui.r88FillH) return;
  if(Math.abs(H - (ui.r88FillH || 0)) < 6 && Math.abs(space) < 6) return;
  if(space < -1e3 || H <= 0){ H = 0; }
  ui.r88FillH = H;
  card.style.minHeight = H ? H+'px' : '';
  w.classList.toggle('r88-fill', !!H);
}
let r88FillT = 0;
function r88FillSoon(){ if(r88FillT) return; r88FillT = requestAnimationFrame(function(){ r88FillT = 0; r88Fill(); }); }
r82Pack = (function(base){ return function(){ const r = base.apply(this, arguments); r88FillSoon(); return r; }; })(r82Pack);
// (right after each render, before it paints: keep the last height so it doesn't jump)
afterRenderHooks.push(function(){
  if(!ui.r88FillH || ui.view!=='today') return;
  const w = document.querySelector('.today-panels.r82-pack > .r60w[data-wid="clientHub"]'), card = w && w.querySelector('.r82-hub-c'); if(!card) return;
  card.style.minHeight = ui.r88FillH+'px'; w.classList.add('r88-fill');
});

// ---------------- 4. Business tabs ----------------
// Setup is a gear at the end of the tab row (it stays there when a tab is picked). The Log center's switches sit in one
// row: Clients / Leads and Who needs a touch / Recent on the left, List / Calendar on the right; the counts and "when"
// on the row under it.
logCenterHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const by = h.match(/<div class="r47-by r48-lsw">[\s\S]*?<\/div>/);
    if(by && h.indexOf('<div class="r54-lcw">') >= 0){
      h = h.replace(by[0], '');
      h = h.replace(/(<div class="r54-lcw">[\s\S]*?<\/div>)/, function(m){ return m+by[0]; });
    }
    h = h.replace('<div class="r59-lct">', '<div class="r59-lct r88-lct">');
    let done = false;
    h = h.replace(/(<div class="lc-h r48-lch2">)(<div class="lc-k">[\s\S]*?<\/div>)<\/div>/, function(m, a, k){ done = true; return '<div class="lc-h r48-lch2 r88-lck">'+k+r88WhenHtml()+'</div>'; });
    if(!done) h = h.replace(/(<div class="lc-k r54-lk">[\s\S]*?<\/div>)/, function(m){ done = true; return '<div class="r88-lck">'+m+r88WhenHtml()+'</div>'; });
    return h;
  };
})(logCenterHtml);
afterRenderHooks.push(function(){
  const g = document.querySelector('#viewRoot .biz-tabs .biz-gear'); if(!g || g.classList.contains('r88-gearb')) return;
  g.classList.add('r88-gearb'); g.title = 'Business setup';
  g.innerHTML = r88GearSvg();
});
function r88GearSvg(){ return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 8.9 4.6 1.7 1.7 0 0 0 9.93 3.04V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z"/></svg>'; }

// ---------------- 5. Your time ----------------
// "+ Log time" moves up next to the title (no empty row under the tiles), and the tiles are solid and easier to read.
afterRenderHooks.push(function(){
  const w = document.querySelector('.r60w[data-wid="r72time"]'); if(!w) return;
  w.classList.add('r88-yt');
  const t = w.querySelector('.section-title'); if(t && !t.querySelector('.r88-lt')) t.insertAdjacentHTML('beforeend', '<span class="view-all-link r88-lt" data-action="r72LogOpen">+ Log time</span>');
});

// ---------------- 6. Held reels don't count against you ----------------
// While a client's reels are on hold their weeks don't count toward Reliability, and a hold you've let go of keeps
// covering its weeks (and the two weeks before it). The weeks that come back after a hold are catch-up, not late.
r84Release = (function(base){
  return function(c){
    if(c && c.r84Hold){ c.r88Holds = arr(c.r88Holds).concat([{from:c.r84Hold.since, to:todayStr()}]).slice(-12); }
    const held = arr(state.tasks.items).filter(function(t){ const m = t.master; return m && m.kind==='dvw' && m.r84Held && c && m.clientId===c.id; });
    const r = base.apply(this, arguments);
    held.forEach(function(t){ if(t.master && t.master.r70Late) t.master.r88Catch = true; });
    return r;
  };
})(r84Release);
function r88HeldOn(c, p){
  if(c.r84Hold) return true;
  return arr(c.r88Holds).some(function(h){ return h && h.from && p >= addDays(h.from, -14) && p <= (h.to || todayStr()); });
}
r43ClientWeeks = function(){
  if(typeof r42Alloc!=='function') return null;
  const today = todayStr(); let n = 0, ok = 0;
  arr(state.business.clients).forEach(function(c){ arr(c.deliverables).forEach(function(d){ let a; try{ a = r42Alloc(d); }catch(e){ return; } a.posts.forEach(function(p){ if(p > today || !(a.need[p] > 0) || r88HeldOn(c, p)) return; n++; if((a.fill[p]||0) >= a.need[p] && arr(a.dates[p]).every(function(x){ return x < p; })) ok++; }); }); });
  return n ? {f:ok/n, ok:ok, n:n} : null;
};
r70LateDays = (function(base){ return function(t){ if(t && t.master && t.master.r88Catch) return 0; return base.apply(this, arguments); }; })(r70LateDays);

// ---------------- 7. "Reach out" goes to the Log center ----------------
function r88Go(view, set){
  const b = document.createElement('button'); b.dataset.action = 'nav'; b.dataset.view = view; b.style.display = 'none';
  document.body.appendChild(b); try{ b.click(); } finally { b.remove(); }
  if(set){ Object.assign(ui, set); renderView(); }
}
function r88ToLog(who){ r88Go('business', {businessTab:'log', r54Lc:who==='leads' ? 'leads' : 'clients', r59LcCal:false}); }
document.addEventListener('click', function(e){
  const t = e.target && e.target.closest && e.target.closest('.r82-hub-top > div, .crm-stats > span, .r54-lk > span, .cc2-stat, .hub-leads > .kind-label');
  if(!t || !/reach out to/i.test(t.textContent)) return;
  e.preventDefault(); e.stopPropagation();
  const leads = /leads/i.test(t.textContent) || (ui.view==='business' && ui.businessTab==='leads');
  if(ui.view==='business' && ui.businessTab==='log'){ ui.r54Lc = leads ? 'leads' : 'clients'; renderView(); return; }
  r88ToLog(leads ? 'leads' : 'clients');
}, true);
afterRenderHooks.push(function(){
  document.querySelectorAll('#viewRoot .r82-hub-top > div, #viewRoot .crm-stats > span, #viewRoot .r54-lk > span, #viewRoot .hub-leads > .kind-label').forEach(function(x){ if(/reach out to/i.test(x.textContent)) x.classList.add('r88-reach'); });
});
openTaskEditModal = (function(base){
  return function(id){
    const t = arr(state.tasks.items).find(function(x){ return x.id===id; }), k = t && t.master && t.master.kind;
    if(!ui.r55Raw && t && t.status!=='done' && (k==='reach' || k==='reachLeads')){ r88ToLog(k==='reachLeads' ? 'leads' : 'clients'); return; }
    return base.apply(this, arguments);
  };
})(openTaskEditModal);

// ---------------- 8. Top right: the bell, and one quick menu ----------------
// Everything else lives in the quick menu: music and volume, Command View, Op, Reset, your level, places you pin
// (Edit picks them) and your links.
const R88_PLACES = [
  {id:'today', l:'Today', i:'&#9728;&#65039;', v:'today'},
  {id:'timer', l:'Focus timer', i:'&#9201;&#65039;', v:'focus', s:{focusTab:'timer'}},
  {id:'tasks', l:'Tasks', i:'&#9989;', v:'focus', s:{focusTab:'tasks', focusTasksSubTab:'overview'}},
  {id:'cbl', l:'Client backlog', i:'&#128230;', v:'focus', s:{focusTab:'tasks', focusTasksSubTab:'clientBacklog'}},
  {id:'bizov', l:'Business', i:'&#128188;', v:'business', s:{businessTab:'overview'}},
  {id:'clients', l:'Clients', i:'&#129309;', v:'business', s:{businessTab:'clients'}},
  {id:'leads', l:'Leads', i:'&#127919;', v:'business', s:{businessTab:'leads'}},
  {id:'log', l:'Log center', i:'&#128222;', v:'business', s:{businessTab:'log'}},
  {id:'packages', l:'Packages', i:'&#128203;', v:'business', s:{businessTab:'packages'}},
  {id:'bizfin', l:'Business money', i:'&#128181;', v:'business', s:{businessTab:'finances'}},
  {id:'social', l:'Social', i:'&#128202;', v:'convos'},
  {id:'calendar', l:'Calendar', i:'&#128197;', v:'calendar'},
  {id:'goals', l:'Goals', i:'&#127937;', v:'personal', s:{personalTab:'goals'}},
  {id:'schedule', l:'Schedule', i:'&#128338;', v:'personal', s:{personalTab:'schedule'}},
  {id:'streaks', l:'Streaks', i:'&#128293;', v:'personal', s:{personalTab:'streaks'}},
  {id:'health', l:'Health', i:'&#127947;&#65039;', v:'personal', s:{personalTab:'fitness'}},
  {id:'journal', l:'Journal', i:'&#128221;', v:'personal', s:{personalTab:'journal'}},
  {id:'money', l:'Money', i:'&#128176;', v:'personal', s:{personalTab:'finances'}},
  {id:'xp', l:'XP', i:'&#11088;', v:'personal', s:{personalTab:'xp'}},
  {id:'wishlist', l:'Wishlist', i:'&#127873;', v:'personal', s:{personalTab:'wishlist'}},
  {id:'settings', l:'Settings', i:'&#9881;&#65039;', v:'settings'}
];
const R88_PINS = ['tasks', 'cbl', 'log', 'leads', 'journal', 'health', 'money', 'calendar'];
function r88Pins(){ const s = state.settings; if(!Array.isArray(s.r88Pins)) s.r88Pins = R88_PINS.slice(); return s.r88Pins.filter(function(id){ return R88_PLACES.some(function(p){ return p.id===id; }); }); }
function r88GridSvg(){ return '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="3.25"/></svg>'; }
dockHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), bell = (h.match(/<button class="r66-bell[\s\S]*?<\/button>/) || [''])[0], on = musicOn();
    return '<div class="md-in r88-dock'+(on ? ' is-playing' : '')+'">'+bell+
      '<button class="r88-ub'+(ui.r88Qm ? ' is-on' : '')+(on ? ' is-mu' : '')+'" data-action="r88Quick" title="Quick menu" aria-label="Quick menu">'+(on ? '<span class="wk2-eq"><i></i><i></i><i></i><i></i></span>' : r88GridSvg())+'</button></div>';
  };
})(dockHtml);
function r88QmHtml(){
  const on = musicOn(), name = typeof dockSrcName==='function' ? dockSrcName() : '', edit = !!ui.r88QmEdit, pins = r88Pins();
  let lv = null; try{ lv = typeof lvlInfo==='function' ? lvlInfo() : null; }catch(e){}
  const tool = function(act, ic, label, extra){ return '<button class="r88-qt" data-action="'+act+'"'+(extra || '')+'><i>'+ic+'</i><span>'+label+'</span></button>'; };
  const tools = tool('r88QmCv', '&#128421;&#65039;', 'Command View')+tool('r88QmOp', '&#9898;', 'Op')+tool('r88QmReset', '&#127807;', 'Reset')+tool('r88QmLog', '&#9201;&#65039;', 'Log time')+
    tool('r88QmInsp', '&#10023;', 'Inspiration')+tool('r88QmMind', '&#129504;', 'Mind view')+tool('r88QmLvl', '&#11088;', 'Level')+tool('r88QmSet', '&#9881;&#65039;', 'Settings');
  const music = '<div class="r88-qm-mu"><button class="r88-mu-p'+(on ? ' is-on' : '')+'" data-action="r88QmMusic" aria-label="Play or pause">'+(on ? '&#10074;&#10074;' : '&#9654;')+'</button>'+
    '<span class="r88-mu-n">'+escapeHtml(on && name ? name : 'Focus music')+'</span>'+(on ? '<button class="r88-mu-x" data-action="r88QmNext" aria-label="Next track">&#9197;</button>' : '')+
    (function(){ let H = null; try{ H = typeof r76HolMusic==='function' ? r76HolMusic() : null; }catch(e){} return H ? '<button class="r88-mu-x r76-holb" data-action="r76HolMusic" title="'+escapeHtml(H.q)+' on Apple Music">'+H.icon+'</button>' : ''; })()+
    (typeof musicVolSliderHtml==='function' ? musicVolSliderHtml('r88-vol') : '')+'</div>';
  const placeBtn = function(p){ return '<button class="r88-qp" data-action="r88QmGo" data-id="'+p.id+'"><i>'+p.i+'</i><span>'+escapeHtml(p.l)+'</span></button>'; };
  const go = edit
    ? '<div class="r88-qm-go is-edit">'+R88_PLACES.map(function(p){ const pin = pins.indexOf(p.id) >= 0; return '<button class="r88-qp'+(pin ? ' is-pin' : '')+'" data-action="r88QmPin" data-id="'+p.id+'"><i>'+p.i+'</i><span>'+escapeHtml(p.l)+'</span><b>'+(pin ? '&#10003;' : '+')+'</b></button>'; }).join('')+'</div>'
    : '<div class="r88-qm-go">'+pins.map(function(id){ return placeBtn(R88_PLACES.find(function(p){ return p.id===id; })); }).join('')+'</div>';
  let links = '';
  try{
    const q = quickLinksSettings();
    const L = QUICK_LINK_DEFS.filter(function(d){ return d.key!=='ghl'; }).map(function(d){ const u = quickLinkHrefUrl(d.key); return u ? {u:u, l:d.label, e:d.emoji} : null; }).filter(Boolean);
    if(q.driveUrl) L.push({u:safariizeUrl(q.driveUrl), l:'Drive', e:'&#128193;'});
    const ai = AI_TOOLS.find(function(t){ return t.id===q.lastAiUsed; }) || AI_TOOLS[0]; if(ai) L.push({u:safariizeUrl(ai.url), l:ai.label, e:ai.emoji});
    links = L.map(function(x){ return '<a class="r88-ql" href="'+escapeHtml(x.u)+'" target="_blank" rel="noopener" draggable="false">'+x.e+'<span>'+escapeHtml(x.l)+'</span></a>'; }).join('');
  }catch(e){}
  return '<div class="r88-qm-tools">'+tools+'</div>'+music+
    '<div class="r88-qm-h"><b>Go to</b><button data-action="r88QmEdit">'+(edit ? 'Done' : 'Edit')+'</button></div>'+go+
    (links && !edit ? '<div class="r88-qm-h"><b>Links</b></div><div class="r88-qm-links">'+links+'</div>' : '');
}
function r88QmRefresh(){
  let m = document.getElementById('r88Qm');
  if(!ui.r88Qm){ if(m){ m.classList.remove('is-in'); setTimeout(function(){ if(!ui.r88Qm && m) m.remove(); }, 180); } return; }
  if(!m){ m = document.createElement('div'); m.id = 'r88Qm'; m.className = 'r88-qm'; document.body.appendChild(m); requestAnimationFrame(function(){ m.classList.add('is-in'); }); }
  const h = r88QmHtml(); if(m._h!==h){ m.innerHTML = h; m._h = h; try{ musicVolSync(); }catch(e){} }
  const b = document.querySelector('#musicDock .r88-ub');
  if(b){ const r = b.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 10)+'px'; m.style.right = Math.max(12, Math.round(window.innerWidth - r.right - 4))+'px'; }
}
function r88QmClose(){ if(!ui.r88Qm) return; ui.r88Qm = false; ui.r88QmEdit = false; r88QmRefresh(); try{ dockRefresh(); }catch(e){} }
ACTIONS.r88Quick = function(){ ui.r88Qm = !ui.r88Qm; ui.r88QmEdit = false; if(ui.r88Qm && ui.notifOpen) try{ ACTIONS.toggleNotifs(); }catch(e){} playTick(); try{ dockRefresh(); }catch(e){} r88QmRefresh(); };
ACTIONS.r88QmEdit = function(){ ui.r88QmEdit = !ui.r88QmEdit; playTick(); r88QmRefresh(); };
ACTIONS.r88QmPin = function(el, e, id){ const s = state.settings, p = r88Pins().slice(), i = p.indexOf(id); if(i >= 0) p.splice(i, 1); else p.push(id); s.r88Pins = p; persist('settings'); playTick(); r88QmRefresh(); };
ACTIONS.r88QmGo = function(el, e, id){ const p = R88_PLACES.find(function(x){ return x.id===id; }); if(!p) return; r88QmClose(); r88Go(p.v, p.s || null); };
ACTIONS.r88QmMusic = function(){ ACTIONS.dockFm(); setTimeout(r88QmRefresh, 60); setTimeout(r88QmRefresh, 600); };
ACTIONS.r88QmNext = function(){ ACTIONS.dockNext(); setTimeout(r88QmRefresh, 600); };
ACTIONS.r88QmCv = function(){ const b = document.querySelector('#musicDock .r88-ub'); r88QmClose(); ACTIONS.r74Cv(b); };
ACTIONS.r88QmOp = function(){ r88QmClose(); ACTIONS.r57OpOpen(); };
ACTIONS.r88QmReset = function(){ r88QmClose(); ACTIONS.r86Reset(); };
ACTIONS.r88QmLog = function(){ r88QmClose(); ACTIONS.r72LogOpen(); };
ACTIONS.r88QmInsp = function(){ r88QmClose(); ACTIONS.openInspire(); };
ACTIONS.r88QmMind = function(){ r88QmClose(); ACTIONS.r73NavMind(); };
ACTIONS.r88QmLvl = function(){ r88QmClose(); ACTIONS.lvlPop(); };
ACTIONS.r88QmSet = function(){ r88QmClose(); r88Go('settings'); };
document.addEventListener('mousedown', function(e){ if(!ui.r88Qm) return; const t = e.target; if(t && t.closest && (t.closest('#r88Qm') || t.closest('.r88-ub'))) return; r88QmClose(); }, true);
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && ui.r88Qm){ e.stopPropagation(); r88QmClose(); } }, true);
window.addEventListener('resize', function(){ if(ui.r88Qm) r88QmRefresh(); });
dockRefresh = (function(base){ return function(){ const r = base.apply(this, arguments); if(ui.r88Qm) r88QmRefresh(); return r; }; })(dockRefresh);

// ---------------- 9. The sidebar works like the tabs ----------------
// Click a section (Business, Personal…): it moves to the top, its tabs line up under it (the picked one's own sub-tabs
// under that), the rest slide away. ‹ brings every section back. Settings is the gear next to ☰.
function r88SbTabs(){
  const row = typeof r87TabRow==='function' ? r87TabRow() : null; if(!row) return null;
  return Array.prototype.filter.call(row.children, function(x){ return x.classList.contains('tab'); });
}
function r88SbSubs(){
  const panel = document.querySelector('#viewRoot'); if(!panel || typeof R87_SUBS==='undefined') return [];
  for(const sel of R87_SUBS){ const c = panel.querySelector(sel); if(c && !c.closest('.r87-subs')){ return Array.prototype.filter.call(c.querySelectorAll('[data-action]'), function(b){ return b.textContent.trim(); }); } }
  return [];
}
function r88SbClean(h){ return String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\sdata-[a-z0-9-]+="[^"]*"/g, '').replace(/\sid="[^"]*"/g, ''); }
afterRenderHooks.push(function(){
  const nav = document.getElementById('sidebarNav'); if(!nav) return;
  // the gear
  const bb = nav.querySelector('.brand-btns');
  if(bb && !bb.querySelector('.r88-gear')) bb.insertAdjacentHTML('afterbegin', '<button class="r88-gear" data-action="nav" data-view="settings" title="Settings" aria-label="Settings">'+r88GearSvg()+'</button>');
  const g = bb && bb.querySelector('.r88-gear'); if(g) g.classList.toggle('is-on', ui.view==='settings');
  nav.classList.add('r88-sb');
  // the focused section
  const tabs = ui.r88Sb && ui.view!=='today' && ui.view!=='settings' ? r88SbTabs() : null;
  const on = !!(tabs && tabs.length);
  let box = nav.querySelector(':scope > .r88-sbx');
  if(!on){ nav.classList.remove('r88-sbf'); if(box) box.remove(); return; }
  const item = nav.querySelector('.nav-item[data-view="'+ui.view+'"]');
  const head = item ? '<span class="r88-sbh-i">'+(item.querySelector('.nav-icon') || {}).innerHTML+'</span><b>'+escapeHtml((item.querySelector('.nav-label') || item).textContent.trim())+'</b>' : '<b>'+escapeHtml(ui.view)+'</b>';
  const subs = r88SbSubs();
  const list = tabs.map(function(t, i){
    const act = t.classList.contains('active');
    return '<button class="r88-sbt'+(act ? ' is-on' : '')+'" data-action="r88SbTab" data-id="'+i+'" style="--i:'+i+'"><span>'+r88SbClean(t.innerHTML)+'</span></button>'+
      (act && subs.length > 1 ? '<div class="r88-sbs">'+subs.map(function(s, j){ const sOn = s.classList.contains('active') || s.classList.contains('is-on'); return '<button class="r88-sbsb'+(sOn ? ' is-on' : '')+'" data-action="r88SbSub" data-id="'+j+'">'+r88SbClean(s.innerHTML)+'</button>'; }).join('')+'</div>' : '');
  }).join('');
  const html = '<div class="r88-sbh"><button class="r88-sbback" data-action="r88SbBack" title="All sections" aria-label="All sections"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>'+head+'</div><div class="r88-sbl">'+list+'</div>';
  if(!box){ nav.insertAdjacentHTML('beforeend', '<div class="r88-sbx"></div>'); box = nav.querySelector(':scope > .r88-sbx'); box._v = null; }
  if(box._h!==html){ box.innerHTML = html; box._h = html; }
  if(box._v!==ui.view){ box._v = ui.view; box.classList.remove('is-anim'); void box.offsetWidth; box.classList.add('is-anim'); }
  nav.classList.add('r88-sbf');
});
document.addEventListener('click', function(e){
  const t = e.target && e.target.closest && e.target.closest('#sidebarNav .nav-item[data-action="nav"]'); if(!t) return;
  ui.r88Sb = true;
}, true);
ACTIONS.r88SbBack = function(){ ui.r88Sb = false; playTick(); renderView(); };
ACTIONS.r88SbTab = function(el, e, id){ const t = (r88SbTabs() || [])[Number(id)]; if(t) t.click(); };
ACTIONS.r88SbSub = function(el, e, id){ const s = r88SbSubs()[Number(id)]; if(s) s.click(); };

// ---------------- 10. Reset ----------------
// The app's music stops (your calm music takes over, or nothing plays). Breathing is just breathing: a bigger, brighter
// orb that counts, nothing else on screen. Every screen has the same background. "Leaving behind" is gone.
r87CalmOpen = (function(base){
  return function(){
    if(document.getElementById('r87Calm')) return;
    try{ if(typeof FM!=='undefined' && FM.playing) focusMusicStop(); }catch(e){}
    try{ if(!r86Calm() && typeof musicApp==='function') musicApp('pause'); }catch(e){}
    try{ if(typeof stopWakeMedia==='function') stopWakeMedia(true); }catch(e){}
    // (every other screen: the same background, just the breathing)
    const C = r87C(), scr = C.screens;
    C.screens = false;
    let r; try{ r = base.apply(this, arguments); } finally { C.screens = scr; }
    try{ if(scr!==false && window.operatorApp && operatorApp.calmOpen) operatorApp.calmOpen({lines:[], breath:true}); }catch(e){}
    try{ dockRefresh(); }catch(e){}
    return r;
  };
})(r87CalmOpen);
r87CalmFrame = (function(base){
  return function(){
    return base.apply(this, arguments).replace(/<div class="r87c-vb">[\s\S]*?<div class="r87c-top">/, '<div class="r87c-top">').replace(/<i class="b4"><\/i>/, '').replace('<div class="r87c-grain"></div>', '');
  };
})(r87CalmFrame);
function r88Orb(){
  const orb = document.querySelector('#r87Calm .r87s-breathe .r87-orb'); if(!orb) return null;
  if(!orb.querySelector('.r88-ring')){ orb.insertAdjacentHTML('afterbegin', '<u class="r88-ring"></u>'); orb.insertAdjacentHTML('beforeend', '<em class="r88-cnt">4</em>'); }
  return orb;
}
r87Stage = (function(base){
  return function(){
    const r = base.apply(this, arguments), R = ui.r87, el = document.getElementById('r87Stage');
    if(!R || !el) return r;
    if(R.step===3){ const a = el.querySelector('.r87-why.is-away'); if(a) a.remove(); }
    if(R.step===0){ const p = el.querySelector('.r87s-breathe .r87-soft'); if(p) p.remove(); r88Orb(); }
    return r;
  };
})(r87Stage);
r87BreathRun = (function(base){
  return function(){
    const r = base.apply(this, arguments);
    clearInterval(ui.r88Cnt);
    let last = null, n = 4;
    ui.r88Cnt = setInterval(function(){
      const orb = r88Orb(); if(!orb){ clearInterval(ui.r88Cnt); return; }
      const ph = orb.dataset.ph || '', c = orb.querySelector('.r88-cnt');
      if(ph!==last){ last = ph; n = ph==='out' ? 6 : 4; } else n = Math.max(1, n - 1);
      if(c) c.textContent = n;
      const R = ui.r87; if(R && R.breaths >= 1){ const nx = document.querySelector('#r87Calm .r87s-breathe .r87-next'); if(nx) nx.classList.add('is-show'); }
    }, 1000);
    return r;
  };
})(r87BreathRun);

// ---------------- 11. The journal's Reset section ----------------
// Every Reset is saved with its questions and your answers, under Reset in the journal.
function r88ResetType(){ const j = state.journal; j.types = arr(j.types); let t = j.types.find(function(x){ return x.id==='reset'; }); if(!t){ t = {id:'reset', label:'Reset', emoji:'🌿', color:'#86EFAC'}; j.types.push(t); persist('journal'); } return t; }
const R88_QS = {write:'Get it out', way:'What’s actually in the way right now?', ctrl:'What’s one thing in your control?', remind:'Something to tell yourself'};
r87Save = function(finished){
  const R = ui.r87; if(!R || R.saved) return;
  r87Read();
  const qa = [];
  ['write', 'way', 'ctrl', 'remind'].forEach(function(k){ const a = String(R[k] || '').trim(); if(a) qa.push({q:R88_QS[k], a:a}); });
  if(qa.length){
    if(R.r88Did) qa.push({q:'One small thing', a:R.r88Did});
    r88ResetType();
    state.journal.entries.unshift({id:uid(), date:todayStr(), timestamp:Date.now(), title:'Reset', text:qa.map(function(x){ return x.q+'\n'+x.a; }).join('\n\n'), type:'freeform', mood:'reset', photos:[], r86Reset:true, r88QA:qa});
    persist('journal');
  }
  if(String(R.remind || '').trim()) state.profile.r87Remind = {text:R.remind.trim().slice(0, 160), date:todayStr()};
  state.profile.r86Reset = todayStr(); persist('profile');
  R.saved = true;
};
ACTIONS.r87Go = (function(base){ return function(el, e, id){ const R = ui.r87, t = arr(state.tasks.items).find(function(x){ return x.id===id; }); if(R && t) R.r88Did = 'Started 5 minutes on: '+t.title; return base.apply(this, arguments); }; })(ACTIONS.r87Go);
ACTIONS.r87Rest = (function(base){ return function(){ const R = ui.r87; if(R) R.r88Did = 'Rested. Tomorrow’s mine.'; return base.apply(this, arguments); }; })(ACTIONS.r87Rest);
function r88QA(e){
  if(Array.isArray(e.r88QA) && e.r88QA.length) return e.r88QA;
  const out = [], map = {'In my way:':R88_QS.way, 'In my control:':R88_QS.ctrl, 'Reminder to myself:':R88_QS.remind};
  String(e.text || '').split(/\n\n+/).forEach(function(p){
    p = p.trim(); if(!p) return;
    const k = Object.keys(map).find(function(x){ return p.indexOf(x)===0; });
    if(k) out.push({q:map[k], a:p.slice(k.length).trim()}); else out.push({q:R88_QS.write, a:p});
  });
  return out;
}
journalEntryRow = (function(base){
  return function(e){
    const h = base.apply(this, arguments);
    if(!e || e.mood!=='reset') return h;
    const qa = r88QA(e); if(!qa.length) return h;
    const box = '<div class="r88-qa">'+qa.map(function(x){ return '<div class="r88-qa-i"><small>'+escapeHtml(x.q)+'</small><p>'+escapeHtml(x.a)+'</p></div>'; }).join('')+'</div>';
    return h.replace(/<div class="journal-text">[\s\S]*?<\/div>/, function(){ return box; }).replace(/<button class="btn btn-ghost btn-sm" data-action="toggleJournalExpand"[^>]*>[^<]*<\/button>/, '');
  };
})(journalEntryRow);
setTimeout(function(){
  try{
    r88ResetType(); let ch = false;
    arr(state.journal.entries).forEach(function(e){ if(e && e.r86Reset && !e.mood){ e.mood = 'reset'; ch = true; } });
    if(ch) persist('journal');
  }catch(e){}
}, 0);

// ---------------- 12. Holidays look after themselves ----------------
// The look follows the date for every holiday (Christmas all December), no picking. Settings only has On / Off and
// your birthday. "Let's set you up" fills itself in from your time zone.
holToday = function(d){
  d = d || todayStr(); const y = Number(d.slice(0, 4)), md = d.slice(5), p = state.profile;
  if(p.birthday && /^\d{4}-\d\d-\d\d$/.test(p.birthday) && p.birthday.slice(5)===md) return 'birthday';
  if(md==='12-31' || md==='01-01') return 'newyear';
  if(md >= '12-01' && md <= '12-25') return 'christmas';
  if(md >= '10-24' && md <= '10-31') return 'halloween';
  const tg = holThanksgiving(y); if(d >= addDays(tg, -3) && d <= tg) return 'thanksgiving';
  if(md==='02-14') return 'valentines';
  if(md==='03-17') return 'stpatricks';
  if(typeof r60Easter==='function'){ const ea = r60Easter(y); if(d >= addDays(ea, -2) && d <= ea) return 'easter'; }
  if(md==='07-04') return 'july4';
  return null;
};
holActive = function(){
  if(ui.holPreview) return ui.holPreview;
  if(state.profile.holidayMode==='off') return null;
  return holToday();
};
holMode = function(){ return state.profile.holidayMode==='off' ? 'off' : 'fx'; };
ACTIONS.r88HolOn = function(el, e, id){ state.profile.holidayMode = id==='off' ? 'off' : 'fx'; state.profile.holidayPick = null; persist('profile'); playTick(); renderView(); };
themeSettingsHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), cut = r60Cut(h, '<div class="section hol-set');
    if(!cut) return h;
    const on = holMode()!=='off', b = state.profile.birthday || '', age = typeof holAge==='function' ? holAge() : null;
    const sec = '<div class="section hol-set r88-hol"><div class="section-title">Holiday looks</div>'+
      '<div class="hol-row"><span>Holidays</span><div class="r43-seg"><button type="button" class="'+(on ? 'is-on' : '')+'" data-action="r88HolOn" data-id="on">Automatic</button><button type="button" class="'+(on ? '' : 'is-on')+'" data-action="r88HolOn" data-id="off">Off</button></div></div>'+
      '<div class="hol-row"><span>Your birthday</span><input class="input" type="date" id="holBirthday" value="'+escapeHtml(b)+'">'+(age!=null ? '<em>you’re '+age+'</em>' : '')+'</div></div>';
    return h.replace(cut.html, function(){ return sec; });
  };
})(themeSettingsHtml);
function r88TzCountry(){
  let tz = ''; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; }catch(e){}
  if(/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau|Adak|Nome|Sitka|Yakutat|Menominee|North_Dakota)/.test(tz) || /^Pacific\/Honolulu/.test(tz)) return 'United States';
  if(/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina)/.test(tz)) return 'Canada';
  if(/^America\/(Mexico_City|Cancun|Monterrey|Tijuana)/.test(tz)) return 'Mexico';
  if(tz==='Europe/London') return 'United Kingdom';
  if(tz==='Europe/Dublin') return 'Ireland';
  return 'United States';
}
setTimeout(function(){
  try{
    if(typeof r66Me!=='function' || r66Me()) return;
    const country = r88TzCountry(), us = country==='United States';
    state.profile.r66Me = {country:country, hols:['newyear', 'memorial', 'july4', 'labor', 'thanksgiving', 'christmas'].filter(function(id){ return us || ['memorial', 'july4', 'labor', 'thanksgiving'].indexOf(id) < 0; }), off:true, ext:0, own:[], r88Auto:true};
    state.profile.holidayPick = null;
    persist('profile');
  }catch(e){}
}, 0);
