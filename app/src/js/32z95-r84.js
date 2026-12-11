// ===================== ROUND 84 =====================
// Faster (typing, opening pages and Op, less layout thrash, cached date/number formatting), a task's due day comes
// with 11:49 PM, tapping Op opens him, the XP page's Quests are easy to reach (progress + Claim), holding a client's
// reels on purpose shows in the client backlog, and only real app feedback lands in App updates.

// ---------------- 1. speed ----------------
// (a) Dates and numbers: toLocaleString / toLocaleTimeString / toLocaleDateString build a new formatter every call.
// Chat stamps, money and XP call them hundreds of times a render. Same output, one formatter per format.
(function(){
  const DF = new Map(), NF = new Map();
  const key = function(l, o){ try{ return JSON.stringify([l === undefined ? null : l, o === undefined ? null : o]); }catch(e){ return null; } };
  const has = function(o, ks){ return !!o && ks.some(function(k){ return o[k] !== undefined; }); };
  const DATE = ['weekday', 'year', 'month', 'day', 'dateStyle', 'timeStyle'], TIME = ['dayPeriod', 'hour', 'minute', 'second', 'fractionalSecondDigits', 'dateStyle', 'timeStyle'];
  const fmt = function(kind, d, l, o){
    let opts = o === undefined || o === null ? {} : Object.assign({}, o);
    if(kind==='time' && !has(opts, TIME)) opts = Object.assign(opts, {hour:'numeric', minute:'numeric', second:'numeric'});
    else if(kind==='date' && !has(opts, DATE)) opts = Object.assign(opts, {year:'numeric', month:'numeric', day:'numeric'});
    else if(kind==='all' && !has(opts, DATE.concat(TIME))) opts = Object.assign(opts, {year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'numeric', second:'numeric'});
    const k = key(l, o); if(k===null) return null;
    let f = DF.get(kind+k); if(!f){ f = new Intl.DateTimeFormat(l, opts); if(DF.size > 200) DF.clear(); DF.set(kind+k, f); }
    return f.format(d);
  };
  const wrapD = function(name, kind){
    const base = Date.prototype[name];
    Date.prototype[name] = function(l, o){
      if(isNaN(this.getTime())) return base.apply(this, arguments);
      try{ const s = fmt(kind, this, l, o); if(s !== null) return s; }catch(e){}
      return base.apply(this, arguments);
    };
  };
  wrapD('toLocaleTimeString', 'time'); wrapD('toLocaleDateString', 'date'); wrapD('toLocaleString', 'all');
  const nb = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function(l, o){
    try{
      const k = key(l, o); if(k===null) return nb.apply(this, arguments);
      let f = NF.get(k); if(!f){ f = new Intl.NumberFormat(l, o); if(NF.size > 200) NF.clear(); NF.set(k, f); }
      return f.format(Number(this));
    }catch(e){ return nb.apply(this, arguments); }
  };
})();

// (b) Today's widgets packed by measuring each one, then writing, then measuring the next: a full page layout per
// widget. Now every height is read first and written once, and only on Today.
r82Pack = function(){
  const g = document.querySelector('.today-panels'); if(!g) return;
  const kids = Array.prototype.slice.call(g.children);
  if(g.classList.contains('is-editing') || (typeof todayEditing==='function' && todayEditing())){ g.classList.remove('r82-pack'); kids.forEach(function(w){ if(w.style.gridRowEnd) w.style.gridRowEnd = ''; }); return; }
  if(!g.classList.contains('r82-pack')) g.classList.add('r82-pack');
  const hs = kids.map(function(w){ return w.getBoundingClientRect().height; });
  kids.forEach(function(w, i){
    const n = hs[i] > 0 ? Math.ceil((hs[i] + R82_GAP)/R82_ROW) : 0, v = n ? 'span '+n : '';
    if(w.style.gridRowEnd!==v) w.style.gridRowEnd = v;
    if(!w.r82ro && typeof ResizeObserver!=='undefined'){ w.r82ro = new ResizeObserver(function(){ r82PackSoon(); }); w.r82ro.observe(w); }
  });
};
// (the page-edge padding: only written when it changed, so it doesn't force another layout every render)
carouselBleedMeasure = (function(){
  let last = '';
  return function(){
    const vr = document.getElementById('viewRoot'), main = vr && vr.parentElement; if(!vr || !main) return;
    const a = vr.getBoundingClientRect(), m = main.getBoundingClientRect();
    const l = Math.max(16, Math.round(a.left - m.left)), r = Math.max(16, Math.round(m.right - a.right - (main.offsetWidth - main.clientWidth)));
    const k = l+'|'+r+'|'+(vr.style.getPropertyValue('--bleed-l') ? 1 : 0); if(k===last && vr.style.getPropertyValue('--bleed-l')) return; last = k;
    vr.style.setProperty('--bleed-l', l+'px'); vr.style.setProperty('--bleed-r', r+'px');
  };
})();
(function(){ const i = afterRenderHooks.findIndex(function(f){ return f && /carouselBleed|--bleed-l/.test(String(f)) && f!==carouselBleedMeasure; }); if(i >= 0) afterRenderHooks[i] = function(){ carouselBleedMeasure(); }; })();

// (c) Typing in the journal (and Op's box): two old listeners collapsed the box and measured it on every key, which
// lays out the whole page twice per letter. The boxes now size themselves (CSS), and the draft is still kept.
window.addEventListener('input', function(e){
  const t = e.target; if(!t || !t.id) return;
  if(t.id==='journalPageText'){ ui.journalDraftText = t.value; if(t.style.height) t.style.height = ''; e.stopImmediatePropagation(); }
  else if(t.id==='opfInput'){ if(t.style.height) t.style.height = ''; e.stopImmediatePropagation(); }
}, true);

// (d) While you type anywhere, the decorative loops (the orbs breathing, the shine) hold still, so every key paints less.
(function(){
  let t = 0;
  const on = function(){ document.body.classList.add('r84-typing'); clearTimeout(t); t = setTimeout(function(){ document.body.classList.remove('r84-typing'); }, 900); };
  document.addEventListener('keydown', function(e){ const a = e.target; if(a && (a.tagName==='TEXTAREA' || (a.tagName==='INPUT' && /^(text|search|email|url|)$/.test(a.type || '')) || a.isContentEditable)) on(); }, true);
})();

// ---------------- 2. a due day comes with 11:49 PM ----------------
// Pick a day for a task and its time fills in as 11:49 PM (change it if you want). Tasks that already had a day and
// no time are left alone; clearing the time on purpose keeps it clear.
const R84_DUE = '23:49';
document.addEventListener('change', function(e){
  const d = e.target; if(!d || d.type!=='date' || !/^(editDeadline-|newTaskDeadline$)/.test(d.id || '') || !d.value) return;
  const tm = document.getElementById(d.id.replace('Deadline', 'DeadlineTime')); if(tm && !tm.value) tm.value = R84_DUE;
}, true);
function r84DueFill(){
  const T = state.tasks; if(!T) return;
  if(!T.r84DueInit){ T.r84DueInit = true; arr(T.items).forEach(function(t){ if(t && t.deadline) t.r84Dl = t.deadline; }); return; }
  arr(T.items).forEach(function(t){
    if(!t) return;
    if(!t.deadline){ if(t.r84Dl) delete t.r84Dl; return; }
    if(t.r84Dl===t.deadline) return;
    if(!t.deadlineTime && !(t.master && t.master.kind)) t.deadlineTime = R84_DUE;
    t.r84Dl = t.deadline;
  });
}
persist = (function(base){ return function(k){ if(k==='tasks'){ try{ r84DueFill(); }catch(e){} } return base.apply(this, arguments); }; })(persist);
setTimeout(function(){ try{ if(!state.tasks.r84DueInit){ r84DueFill(); persist('tasks'); } }catch(e){} }, 0);

// ---------------- 3. tap Op and he opens ----------------
// His light (bottom left) opens Op big, with your chats. While he's listening or talking, a tap still stops him.
ACTIONS.opLightTap = (function(base){
  return function(){
    const busy = (typeof AI!=='undefined' && (AI.listening || AI.transcribing || AI.busy)) || (typeof OV!=='undefined' && (OV.speaking || OV.pending));
    if(busy || typeof ACTIONS.r57OpOpen!=='function') return base.apply(this, arguments);
    playTick(); ACTIONS.r57OpOpen();
  };
})(ACTIONS.opLightTap);

// ---------------- 4. Quests: easy to reach, progress on each, and Claim ----------------
function r84QStore(){ const p = state.profile, t = todayStr(); if(!p.r84Q || p.r84Q.date!==t) p.r84Q = {date:t, got:{}}; return p.r84Q; }
function r84QWeek(){ try{ return weekKey(todayStr()); }catch(e){ return ''; } }
function r84QClaimed(q){ const S = r84QStore(); if(q.weekly){ const w = state.profile.r84QW || {}; return w[q.id]===r84QWeek(); } return !!S.got[q.id]; }
function r84QProg(q){
  try{
    if(q.id==='deep'){ const m = deepWorkMinutesFor(todayStr()), t = state.standards.deepWorkTarget || 240; return {v:Math.min(1, m/t), txt:fmtMinShort(m)+' of '+fmtMinShort(t)}; }
  }catch(e){}
  return null;
}
function fmtMinShort(m){ m = Math.round(m || 0); const h = Math.floor(m/60), r = m % 60; return h ? h+'h'+(r ? ' '+r+'m' : '') : r+'m'; }
r76QuestsHtml = (function(base){
  return function(Q){
    let h = base.apply(this, arguments);
    const byLabel = {}; arr(Q).forEach(function(q){ byLabel[q.label] = q; });
    const tpl = document.createElement('template'); tpl.innerHTML = h;
    let can = 0;
    tpl.content.querySelectorAll('.r76q').forEach(function(b){
      const lab = b.querySelector('.r76q-t b'), q = lab && byLabel[lab.textContent]; if(!q) return;
      const sm = b.querySelector('.r76q-t small'), x = b.querySelector('.r76q-x');
      if(q.done){
        if(r84QClaimed(q)){ b.classList.add('is-claimed'); if(sm) sm.textContent = 'Claimed'; }
        else { can++; b.classList.add('is-claim'); b.setAttribute('data-action', 'r84QClaim'); b.setAttribute('data-id', q.id); if(sm) sm.textContent = 'Done · tap to claim'; if(x) x.insertAdjacentHTML('afterbegin', '<em class="r84-claim">Claim</em>'); }
      } else {
        const p = r84QProg(q);
        if(p && sm){ sm.textContent = p.txt; b.querySelector('.r76q-t').insertAdjacentHTML('beforeend', '<i class="r84-qbar"><u style="width:'+(p.v*100).toFixed(1)+'%"></u></i>'); }
      }
    });
    if(can > 1){ const hm = tpl.content.querySelector('.r76x-hm'); if(hm) hm.insertAdjacentHTML('beforeend', '<button class="r84-qall" data-action="r84QClaimAll">Claim all '+can+'</button>'); }
    return tpl.innerHTML;
  };
})(r76QuestsHtml);
function r84QClaimOne(id){
  const q = r70Quests().find(function(x){ return x.id===id; }); if(!q || !q.done || r84QClaimed(q)) return 0;
  if(q.weekly){ state.profile.r84QW = state.profile.r84QW || {}; state.profile.r84QW[q.id] = r84QWeek(); }
  else r84QStore().got[q.id] = Date.now();
  return q.xp;
}
function r84QBurst(el, xp){
  try{
    const r = el ? el.getBoundingClientRect() : {left:innerWidth/2, top:innerHeight/2, width:0, height:0};
    const b = document.createElement('div'); b.className = 'r84-burst'; b.style.left = (r.left + r.width/2)+'px'; b.style.top = (r.top + r.height/2)+'px';
    b.innerHTML = '<b>+'+Number(xp).toLocaleString()+' XP</b>'+Array.from({length:10}, function(_, i){ return '<i style="--a:'+(i*36)+'deg"></i>'; }).join('');
    document.body.appendChild(b); setTimeout(function(){ b.remove(); }, 1100);
  }catch(e){}
}
ACTIONS.r84QClaim = function(el, e, id){
  const xp = r84QClaimOne(id); if(!xp) return;
  persist('profile'); try{ playTick(); }catch(x){}
  r84QBurst(el, xp); renderView();
};
ACTIONS.r84QClaimAll = function(el){
  let xp = 0; r70Quests().forEach(function(q){ if(q.done) xp += r84QClaimOne(q.id); }); if(!xp) return;
  persist('profile'); try{ playTick(); }catch(x){}
  r84QBurst(el, xp); renderView();
};
// every way into XP lands on Quests (How XP works stays on the ? and under Progress)
ACTIONS.openYou = function(){ ui.view = 'xp'; ui.r76XpTab = 'quests'; playTick(); renderView(); };
ACTIONS.r72OpenXp = function(){ ui.view = 'xp'; ui.r76XpTab = 'quests'; playTick(); renderView(); };
// the level card on Today shows how many quests are done, and opens them
playerCardMiniHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    let Q = []; try{ Q = r70Quests().filter(function(q){ return !q.weekly; }); }catch(e){}
    if(!Q.length) return h;
    const d = Q.filter(function(q){ return q.done; }).length, c = Q.filter(function(q){ return q.done && !r84QClaimed(q); }).length;
    const chip = '<button class="r84-qchip'+(c ? ' has-claim' : '')+'" data-action="r72OpenXp" title="Today’s quests">&#9876;&#65039; <span><b>'+d+'</b>/'+Q.length+' quests</span>'+(c ? ' <em>'+c+' to claim</em>' : '')+'</button>';
    return h.replace(/<\/div>$/, function(){ return chip+'</div>'; });
  };
})(playerCardMiniHtml);
// Op: "open my quests" / "open XP" goes to Quests
(function(){ const t = OP_TOOLS.find(function(x){ return x.name==='open_page'; }); if(t && t.input_schema.properties.page.enum.indexOf('quests') < 0) t.input_schema.properties.page.enum.push('quests'); })();
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='open_page' && (x.page==='xp' || x.page==='quests')){ ui.view = 'xp'; ui.r76XpTab = 'quests'; try{ if(typeof r79Show==='function') r79Show(); }catch(e){} renderView(); return 'opened XP on Quests'; }
    if(name==='claim_quests'){ let xp = 0; r70Quests().forEach(function(q){ if(q.done) xp += r84QClaimOne(q.id); }); persist('profile'); renderView(); return xp ? 'claimed '+xp+' XP of quests' : 'nothing done and unclaimed yet'; }
    if(name==='hold_client_reels'){
      const c = opFindClient(x.client); if(!c) throw new Error('no client called '+x.client);
      if(x.on===false){ r84Release(c); return 'resumed '+(c.business || c.name)+'’s reels; the held ones are owed again with new due dates'; }
      r84Hold(c, x.reason || ''); return 'holding '+(c.business || c.name)+'’s reels'+(x.reason ? ' ('+x.reason+')' : '')+'; they show as On hold in the client backlog, not late';
    }
    return base.apply(this, arguments);
  };
})(opRunTool);
OP_TOOLS.push({name:'claim_quests', description:'Claim every finished quest on the XP page.', input_schema:{type:'object', properties:{}, additionalProperties:false}});
OP_TOOLS.push({name:'hold_client_reels', description:'He is holding off a client’s reels on purpose (for the client’s benefit, e.g. waiting for a job to finish). on:false resumes them. While held, their reels show as On hold in the client backlog instead of late, and they carry over until resumed.',
  input_schema:{type:'object', properties:{client:{type:'string'}, on:{type:'boolean'}, reason:{type:'string'}}, required:['client'], additionalProperties:false}});

// ---------------- 5. holding a client's reels on purpose ----------------
// In the client backlog each client has Hold. While held: their open weekly reels say On hold (no due date, not
// late, not missed, off Today), the count says how many are held, and their pace doesn't turn them red.
// Resume: this cycle's weeks get their dates back; anything older is owed, due a week apart from today.
function r84Client(id){ return arr(state.business.clients).find(function(c){ return c.id===id; }); }
function r84Held(c){ return !!(c && c.r84Hold); }
// held reels whose week has started (the ones you'd owe); upcoming weeks just wait
function r84Owed(c){ const today = todayStr(); return arr(state.tasks.items).filter(function(t){ const m = t.master; if(!m || !m.r84Held || m.clientId!==c.id || t.status==='done') return false; let x = null; try{ x = dvwFind(t); }catch(e){} return !x || !x.wkStart || x.wkStart <= today; }).length; }
function r84HoldPass(){
  const today = todayStr(); let ch = false;
  arr(state.tasks.items).forEach(function(t){
    const m = t.master; if(!m || m.kind!=='dvw' || m.oneOff || t.status==='done') return;
    const c = r84Client(m.clientId);
    if(r84Held(c)){
      if(!m.r84Held){ m.r84Held = true; m.r84Dl = t.deadline || null; m.r84Ret = !!m.retired; ch = true; }
      if(!m.retired){ m.retired = true; ch = true; }
      if(t.deadline){ if(!m.r84Dl) m.r84Dl = t.deadline; t.deadline = null; ch = true; }
      if(t.status==='today'){ t.status = 'backlog'; ch = true; }
    }
  });
  return ch;
}
function r84Hold(c, reason){
  c.r84Hold = {since:todayStr(), reason:String(reason || '').slice(0, 200)};
  r84HoldPass(); persist('business'); persist('tasks'); try{ renderView(); }catch(e){}
}
function r84Release(c){
  const today = todayStr(); let k = 0;
  delete c.r84Hold;
  arr(state.tasks.items).filter(function(t){ const m = t.master; return m && m.kind==='dvw' && m.r84Held && m.clientId===c.id && t.status!=='done'; })
    .sort(function(a, b){ return String(a.master.cycle + a.master.wk).localeCompare(String(b.master.cycle + b.master.wk)); })
    .forEach(function(t){
      const m = t.master;
      if(m.cycleEnd >= today && m.r84Dl && m.r84Dl >= today){ t.deadline = m.r84Dl; m.retired = !!m.r84Ret; }
      else { k++; t.deadline = addDays(today, 7*k); m.retired = true; m.r70Late = true; }
      delete m.r84Held; delete m.r84Dl; delete m.r84Ret;
    });
  persist('business'); persist('tasks'); try{ renderView(); }catch(e){}
}
masterTasksSync = (function(base){
  return function(){
    const r = base.apply(this, arguments);
    try{ if(!(typeof mt38Busy!=='undefined' && mt38Busy) && r84HoldPass()) persist('tasks'); }catch(e){}
    return r;
  };
})(masterTasksSync);
deliverablePaceStatus = (function(base){
  return function(d){ try{ const c = arr(state.business.clients).find(function(x){ return arr(x.deliverables).indexOf(d) >= 0; }); if(r84Held(c)) return 'good'; }catch(e){} return base.apply(this, arguments); };
})(deliverablePaceStatus);
clientBacklogHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    const tpl = document.createElement('template'); tpl.innerHTML = h;
    tpl.content.querySelectorAll('.cbl-client').forEach(function(card){
      const c = r84Client(card.getAttribute('data-cid')); if(!c) return;
      const head = card.querySelector('.cbl-h');
      if(!r84Held(c)){ if(head) head.insertAdjacentHTML('beforeend', '<button class="r84-hold" data-action="r84Hold" data-id="'+escapeHtml(c.id)+'" title="Holding their reels back on purpose">Hold reels</button>'); return; }
      card.classList.add('r84-held');
      const hs = card.querySelector('.cbl-hs'); if(hs) hs.innerHTML = '<i class="lc-hs is-hold"></i>On hold';
      if(head) head.insertAdjacentHTML('beforeend', '<button class="r84-hold is-on" data-action="r84Release" data-id="'+escapeHtml(c.id)+'">Resume</button>');
      card.querySelectorAll('.cbl-w').forEach(function(w){
        const t = state.tasks.items.find(function(x){ return x.id===w.getAttribute('data-id'); }); if(!t || !t.master || !t.master.r84Held) return;
        w.classList.remove('is-late', 'is-now', 'is-missed', 'r70-islate'); w.classList.add('r84-wheld');
        w.querySelectorAll('.r51-sub, .cbl-wk small').forEach(function(s){ s.textContent = 'On hold'; });
        w.querySelectorAll('.cbl-today').forEach(function(b){ b.remove(); });
      });
      const owed = r84Owed(c);
      card.querySelectorAll('.cbl-dh > span, .r51-dh > span, .cbl-dh small').forEach(function(s){ if(/this cycle/.test(s.textContent) && owed) s.textContent = s.textContent+' · '+owed+' held'; });
      card.querySelectorAll('.r70-lateadd').forEach(function(b){ b.remove(); });
      const note = '<div class="r84-holdnote"><b>Holding their reels</b><span>since '+escapeHtml(fmtDateShort(c.r84Hold.since))+(c.r84Hold.reason ? ' · '+escapeHtml(c.r84Hold.reason) : '')+'</span>'+(owed ? '<em>'+owed+' owed when you resume</em>' : '')+'</div>';
      if(head) head.insertAdjacentHTML('afterend', note);
    });
    return tpl.innerHTML;
  };
})(clientBacklogHtml);
ACTIONS.r84Hold = function(el, e, id){
  const c = r84Client(id); if(!c) return;
  uiDialog({title:'Hold '+(c.business || c.name)+'’s reels?', text:'They’ll show as On hold, not late, until you resume. Why? (optional)', input:true, placeholder:'Waiting for the job to finish', ok:'Hold'}).then(function(v){
    if(v===null) return; r84Hold(c, v); showToast('Holding '+(c.business || c.name)+'’s reels.', {icon:'&#9208;'});
  });
};
ACTIONS.r84Release = function(el, e, id){ const c = r84Client(id); if(!c) return; r84Release(c); showToast((c.business || c.name)+'’s reels are back on.', {icon:'&#9654;'}); };

// ---------------- 6. App updates: only real feedback ----------------
// Op (or the app's safety net) sometimes filed things that weren't about the app, even a "this isn't feedback"
// note. Now: anything filed on its own has to read as feedback about the app; a write-up that says it isn't one is
// never filed; what you file on purpose (It's an app update, File, mark it) always goes in.
const R84U = {forceUntil:0, lastRaw:''};
const R84_REFUSE = /(\bi can['’]?t write (that|this|it)( one)? up\b|\bisn['’]?t (feedback|about (the|this|your) app)\b|\bnothing for the developer\b|\bnot (app )?feedback\b|\bthere['’]?s no (request|bug|change)\b|^\s*none\.?\s*$)/i;
const R84_APP = /\b(app|operator|op|button|tab|page|screen|widget|feature|bug|glitch|ui|layout|font|animation|sidebar|menu|toggle|setting|settings|notification|widget|journal|calendar|dashboard|quest|xp|backlog|tracker|lag|laggy|slow|crash)\b/i;
const R84_ASK = /\b(should|can you|could you|i want|i'd like|i would like|please|pls|fix|add|remove|change|move|get rid|make (it|the|this|that)|needs? to|has to|it'?s (broken|laggy|slow)|doesn['’]?t work|not working|where('?s| is))\b/i;
function r84Forced(){ return Date.now() < R84U.forceUntil; }
function r84Force(){ R84U.forceUntil = Date.now() + 30000; }
function r84LooksApp(t){ t = String(t || ''); return t.length >= 12 && R84_APP.test(t) && R84_ASK.test(t); }
r59Summarize = function(words){
  words = String(words || '').trim();
  if(typeof aiWrite!=='function' || AI.hasKey!==true){ R84U.lastRaw = words; return Promise.resolve(''); }
  return aiWrite('He said this to you. If it is about his app (a change, a fix, a bug, an idea for it), write it up as an app update for the developer: what he wants changed or fixed, in clear plain sentences, covering every point he made and nothing he didn\'t. No intro, no quotes.\nIf it is not about his app at all (small talk, a joke, a question, something about his day), reply with exactly: NONE\n\nHe said: “'+words+'”', {max:300})
    .then(function(t){ t = String(t || '').trim(); if(!t || R84_REFUSE.test(t)){ if(r84Forced()){ R84U.lastRaw = words; return ''; } return 'R84_NONE'; } return t; })
    .catch(function(){ R84U.lastRaw = words; return ''; });
};
r59File = (function(base){
  return function(summary, words, at){
    const s = String(summary || '').trim(), w = String(words || '').trim();
    if(s==='R84_NONE') return null;
    if(R84_REFUSE.test(s)) return null;
    if(!r84Forced() && !w && s && s===R84U.lastRaw && !r84LooksApp(s)) return null;
    return base.apply(this, arguments);
  };
})(r59File);
// what counts as filed on purpose
['r64File', 'r64FileAll'].forEach(function(n){ if(ACTIONS[n]) ACTIONS[n] = (function(base){ return function(){ r84Force(); return base.apply(this, arguments); }; })(ACTIONS[n]); });
r72PhoneCall = (function(base){ return function(name){ if(String(name)==='appUpdate') r84Force(); return base.apply(this, arguments); }; })(r72PhoneCall);
opRunTool = (function(base){ return function(name){ if(name==='mark_update' || name==='file_updates' || name==='journal_to_updates') r84Force(); return base.apply(this, arguments); }; })(opRunTool);
// "Not in App updates yet" and the journal review only offer things that really read like app feedback (the journal
// one looks at the last 30 days, not your whole journal)
r64Unfiled = (function(base){ return function(){ return base.apply(this, arguments).filter(function(e){ return r84LooksApp(e.t) && !R84_REFUSE.test(e.t); }); }; })(r64Unfiled);
r83LooksUpdate = function(e){
  if(!e || isUpdateEntry(e) || e.capsuleFrom) return false;
  if((state.settings.r83NotUpd || {})[e.id]) return false;
  if((e.timestamp || 0) < Date.now() - 30*86400000) return false;
  const t = String(e.text || '')+' '+String(e.title || '');
  return t.length >= 20 && t.length <= 1200 && /\b(app|operator|button|tab|screen|widget|feature|bug|glitch|ui|sidebar|layout)\b/i.test(t) && R84_ASK.test(t);
};
// clean out what was filed by mistake: write-ups that say they aren't app feedback
setTimeout(function(){
  try{
    const id = updatesTypeId(); if(!id) return;
    const before = state.journal.entries.length;
    state.journal.entries = state.journal.entries.filter(function(e){ return !(e && e.mood===id && e.by==='op' && (R84_REFUSE.test(String(e.text || '')) || R84_REFUSE.test(String(e.title || '')))); });
    const n = before - state.journal.entries.length;
    if(n){ persist('journal'); state.settings.r84Cleaned = (state.settings.r84Cleaned || 0) + n; persist('settings'); }
  }catch(e){}
}, 0);
