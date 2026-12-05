// ================= Round 82 =================
// Goals: hitting your monthly revenue goal moves it a real step (and the ring starts again from where you hit it,
// so you're not stuck at 88%). Money check-ins scroll, and walk you through one step at a time.

// ---------------- Monthly revenue: a real next step, counted from the last one ----------------
// (Round 43 put the goal up $1k: hit $7k and it read $7k of $8k, 88%, forever. Now: hit $7k, the next goal is
// $9k, and the ring counts the $2k between them.)
function r82MrrFrom(){
  const p = state.profile, r = p.xpRaised && Number(p.xpRaised.mrr);
  return r > 0 && Number(p.revenueGoalMonthly) > r ? r : 0;
}
masterPct = (function(base){
  return function(m){
    if(m && m.key==='mrr' && m.cur!=null && m.target > 0){
      const from = r82MrrFrom();
      if(from && m.cur < m.target) return clamp((m.cur - from)/(m.target - from)*100, 0, 99);
    }
    return base.apply(this, arguments);
  };
})(masterPct);
masterToGo = (function(base){
  return function(m){
    const s = base.apply(this, arguments), from = m && m.key==='mrr' ? r82MrrFrom() : 0;
    return from && m.cur < m.target ? s+' · up from '+m.fmt(from) : s;
  };
})(masterToGo);
r43AutoRaise = (function(base){
  return function(){
    const p = state.profile;
    if(typeof masterGoalDefs==='function'){
      const m = masterGoalDefs().find(function(x){ return x.key==='mrr'; });
      const raised = p.xpRaised && typeof p.xpRaised==='object' ? p.xpRaised : (p.xpRaised = {});
      if(m && m.cur!=null && m.target > 0 && m.cur >= m.target && arr((p.xpMasterHit || {}).mrr).indexOf(Number(m.target)) >= 0 && raised.mrr!==Number(m.target)){
        const t = Number(m.target), next = Math.max(t + 2000, Math.ceil(Math.max(m.cur, t)*1.25/1000)*1000);
        raised.mrr = t; p[m.field] = next; persist('profile');
        if(typeof sysNote==='function') setTimeout(function(){ sysNote('Monthly revenue goal hit: '+m.fmt(t)+'. Next: '+m.fmt(next)+'. Change it any time in Personal → Goals.'); }, 700);
      }
    }
    return base.apply(this, arguments);
  };
})(r43AutoRaise);
// a goal that was already bumped by only $1k (7k → 8k) gets the real step once
(function(){
  try{
    const p = state.profile, r = p.xpRaised && Number(p.xpRaised.mrr), g = Number(p.revenueGoalMonthly);
    if(r > 0 && g===r + 1000 && !p.r82MrrFix){ p.revenueGoalMonthly = Math.max(r + 2000, Math.ceil(r*1.25/1000)*1000); p.r82MrrFix = true; persist('profile'); }
  }catch(e){}
})();

// ---------------- Check-ins: one step at a time ----------------
function r82Steps(id, h){
  const tpl = document.createElement('template'); tpl.innerHTML = h;
  const secs = Array.prototype.slice.call(tpl.content.querySelectorAll('.r55-mc-s'));
  if(!secs.length) return h;
  const open = (ui.r82Open || {})[id];
  let cur = open!=null && secs[open] ? open : secs.findIndex(function(s){ return !s.classList.contains('is-ok'); });
  secs.forEach(function(s, i){
    if(i===cur){ s.classList.add('is-cur'); s.classList.remove('is-ok'); return; }
    if(!s.classList.contains('is-ok')) s.classList.add('is-later');
    const hd = s.querySelector('.r55-mc-h'); if(hd){ hd.setAttribute('data-action', 'r82StepOpen'); hd.setAttribute('data-id', id+'|'+i); }
  });
  return tpl.innerHTML;
}
ACTIONS.r82StepOpen = function(el, e, v){ const a = String(v).split('|'); ui.r82Open = ui.r82Open || {}; ui.r82Open[a[0]] = Number(a[1]); playTick(); addSheetRefresh(a[0]); };
// marking a step done moves you on to the next one
['r79Ms', 'r55McOk'].forEach(function(k){
  if(typeof ACTIONS[k]!=='function') return;
  ACTIONS[k] = (function(base){ return function(){ if(ui.r82Open){ delete ui.r82Open.r79Month; delete ui.r82Open.r55Money; } return base.apply(this, arguments); }; })(ACTIONS[k]);
});
r79MonthHtml = (function(base){ return function(){ return r82Steps('r79Month', base.apply(this, arguments)); }; })(r79MonthHtml);
r55McHtml = (function(base){ return function(){ return r82Steps('r55Money', base.apply(this, arguments)); }; })(r55McHtml);
r79MonthOpen = (function(base){ return function(){ ui.r82Open = ui.r82Open || {}; delete ui.r82Open.r79Month; return base.apply(this, arguments); }; })(r79MonthOpen);
r55McOpen = (function(base){ return function(){ ui.r82Open = ui.r82Open || {}; delete ui.r82Open.r55Money; return base.apply(this, arguments); }; })(r55McOpen);

// ---------------- Clients: a real settings page; bring someone back in one click; new clients come through leads ----------------
function r82Client(id){ return arr(state.business.clients).find(function(x){ return x.id===id; }) || null; }
function r82ClientSettingsHtml(c){
  const active = clientStageActive(c.stage), pk = c.packageId ? arr(state.business.packages).find(function(x){ return x.id===c.packageId; }) || null : null;
  const f = function(label, field, val, type, ph){ return '<label class="r82-cf"><span>'+label+'</span><input class="input" '+(type ? 'type="'+type+'" ' : '')+'data-r82-cf="'+field+'" data-id="'+c.id+'" value="'+escapeHtml(val==null ? '' : String(val))+'"'+(ph ? ' placeholder="'+escapeHtml(ph)+'"' : '')+'></label>'; };
  return '<div class="cm-h">Settings</div>'+
    (active ? '' : '<div class="r82-back"><div><b>Not working together right now</b><span>'+escapeHtml((crmStage('client', c.stage) || {}).label || 'Paused')+(c.reactivatedAt ? ' · last back '+fmtDateShort(c.reactivatedAt) : '')+'</span></div><button class="btn btn-primary" data-action="r82ClientBack" data-id="'+c.id+'">&#8634; Bring them back</button></div>')+
    '<div class="r82-cs"><div class="r82-csh">Who</div><div class="r82-cg">'+
      f('Business', 'business', c.business, '', 'Business name')+f('Contact', 'name', c.name, '', 'Their name')+
      f('Phone', 'phone', c.phone, 'tel', '')+f('Email', 'email', c.email, 'email', '')+
    '</div></div>'+
    '<div class="r82-cs"><div class="r82-csh">Money</div><div class="r82-cg">'+
      '<label class="r82-cf"><span>Monthly (MRR)</span><div class="r82-money"><i>$</i><input class="input" type="number" min="0" step="50" data-r82-cf="mrr" data-id="'+c.id+'" value="'+(Number(c.mrr) || '')+'" placeholder="0"><em>/mo</em></div></label>'+
      '<label class="r82-cf"><span>Bills on day</span><input class="input" type="number" min="1" max="28" id="clientModalBillingDay" data-r82-cf="billingDay" data-id="'+c.id+'" value="'+(c.billingDay || 1)+'"></label>'+
      '<div class="r82-cf is-wide"><span>Package</span><div class="r82-pk">'+(pk ? '<b>'+escapeHtml(pk.name || 'Package')+'</b>'+(pk.price ? '<small>$'+Number(pk.price).toLocaleString()+'/mo</small>' : '')+(pk.price && Number(pk.price)!==Number(c.mrr) ? '<button class="r43-link" data-action="r82MrrFromPk" data-id="'+c.id+'">Use $'+Number(pk.price).toLocaleString()+' as MRR</button>' : '') : '<small>No package</small>')+'<button class="r43-link" data-action="clientSec" data-id="plan">'+(pk ? 'Change' : 'Pick one')+' &#8594;</button></div></div>'+
    '</div></div>'+
    '<div class="r82-cs"><div class="r82-csh">Status</div><div class="r82-cg">'+
      '<label class="r82-cf"><span>Stage</span><select class="input" data-r82-cf="stage" data-id="'+c.id+'">'+crmStages('client').map(function(s){ return '<option value="'+s.id+'"'+(s.id===c.stage ? ' selected' : '')+'>'+escapeHtml(s.label)+'</option>'; }).join('')+'</select></label>'+
      '<label class="r82-cf"><span>Started</span><input class="input" type="date" id="clientModalStartDate" data-r82-cf="startDate" data-id="'+c.id+'" value="'+escapeHtml(c.startDate || '')+'"></label>'+
      (c.reactivated ? '<label class="r82-cf"><span>Back since</span><input class="input" type="date" data-r82-cf="reactivatedAt" data-id="'+c.id+'" value="'+escapeHtml(c.reactivatedAt || '')+'"></label>' : '')+
      (active ? '<div class="r82-cf is-wide r82-stop"><button class="btn btn-ghost btn-sm" data-action="r82ClientStop" data-id="'+c.id+'|paused">Pause</button><button class="btn btn-ghost btn-sm" data-action="r82ClientStop" data-id="'+c.id+'|churned">They left</button></div>' : '')+
    '</div></div>'+
    '<div class="cm-danger">'+renderClientDeleteControl(c)+'</div>';
}
renderClientModal = (function(base){
  return function(){
    const sec = ui.clientSec;
    if(sec!=='settings'){
      const h = base.apply(this, arguments);
      return h.replace(/(<button class="cm-nav-i[^"]*" data-action="clientSec" data-id="overview">[\s\S]*?<\/button>)/, function(m){ return m+'<button class="cm-nav-i" data-action="clientSec" data-id="settings"><span>&#9881;</span>Settings</button>'; });
    }
    const c = r82Client(ui.showClientModal); if(!c) return '';
    ui.clientSec = 'overview'; let h; try{ h = base.apply(this, arguments); } finally { ui.clientSec = 'settings'; }
    h = h.replace(/(<button class="cm-nav-i) is-on(" data-action="clientSec" data-id="overview")/, '$1$2')
      .replace(/(<button class="cm-nav-i[^"]*" data-action="clientSec" data-id="overview">[\s\S]*?<\/button>)/, function(m){ return m+'<button class="cm-nav-i is-on" data-action="clientSec" data-id="settings"><span>&#9881;</span>Settings</button>'; });
    return h.replace(/<div class="cm-pane" data-key="cm-overview">[\s\S]*?(<button class="cm-x")/, function(m0, x){ return '<div class="cm-pane r82-cm-set" data-key="cm-settings">'+r82ClientSettingsHtml(c)+'</div>'+x; });
  };
})(renderClientModal);
document.addEventListener('change', function(e){
  const t = e.target; if(!t || !t.dataset || !t.dataset.r82Cf) return;
  const c = r82Client(t.dataset.id); if(!c) return;
  const k = t.dataset.r82Cf, v = String(t.value || '').trim();
  if(k==='mrr') c.mrr = Math.max(0, Number(v) || 0);
  else if(k==='billingDay') c.billingDay = clamp(Number(v) || 1, 1, 28);
  else if(k==='stage'){ const was = clientStageActive(c.stage); c.stage = v; syncClientStatus(c); if(!was && clientStageActive(v)){ c.reactivated = true; c.reactivatedAt = todayStr(); } }
  else if(k==='business'){ if(!v && !c.name){ t.value = c.business || ''; return; } c.business = v; }
  else if(k==='startDate' || k==='reactivatedAt') c[k] = v || null;
  else c[k] = v;
  persist('business'); try{ xpLast = null; }catch(x){} renderView(); renderClientModalInto();
  if(k==='mrr') showToast((c.business || c.name || 'Client')+': $'+Number(c.mrr).toLocaleString()+'/mo.', {icon:'&#128176;'});
});
ACTIONS.r82MrrFromPk = function(el, e, id){ const c = r82Client(id), pk = c && c.packageId && arr(state.business.packages).find(function(x){ return x.id===c.packageId; }); if(!c || !pk) return; c.mrr = Number(pk.price) || 0; persist('business'); renderView(); renderClientModalInto(); };
ACTIONS.r82ClientBack = function(el, e, id){
  const c = r82Client(id); if(!c) return;
  c.stage = 'active'; syncClientStatus(c); c.reactivated = true; c.reactivatedAt = todayStr();
  persist('business'); try{ xpLast = null; }catch(x){} playPositive(); renderView(); if(ui.showClientModal===id) renderClientModalInto();
  showToast((c.business || c.name || 'Client')+' is back. Check their MRR and package in Settings.', {icon:'&#8634;', duration:5000});
};
ACTIONS.r82ClientStop = function(el, e, v){
  const a = String(v).split('|'), c = r82Client(a[0]); if(!c) return;
  c.stage = a[1]; syncClientStatus(c); persist('business'); playTick(); renderView(); renderClientModalInto();
};
// paused and past clients: Bring back right on the card
clientCardV2 = (function(base){
  return function(c){
    const h = base.apply(this, arguments);
    if(!c || clientStageActive(c.stage)) return h;
    return h.replace(/<\/div>\s*$/, '<button class="btn btn-sm btn-ghost r82-cback" data-action="r82ClientBack" data-id="'+c.id+'">&#8634; Bring back</button></div>');
  };
})(clientCardV2);
// a new client comes in as a lead; if they already said yes, Won makes them a client straight away
openNewContactModal = (function(base){
  return function(kind){ ui.r82Signed = kind==='client'; return base.call(this, 'lead'); };
})(openNewContactModal);
renderNewContact = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    const pbs = typeof pbAll==='function' ? pbAll().filter(function(p){ return pbFor(p)==='client'; }) : [];
    const box = '<div class="r82-signed"><label><input type="checkbox" id="ncSigned"'+(ui.r82Signed ? ' checked' : '')+'><span><b>They already said yes</b><small>Make them a client now (it still goes through your pipeline as Won, so it counts).</small></span></label>'+
      (pbs.length ? '<label class="r82-signed-pb"><span>Their client playbook</span><select class="input" id="r82CliPb"><option value="">None for now</option>'+pbs.map(function(p){ return '<option value="'+p.id+'">'+escapeHtml(p.name)+'</option>'; }).join('')+'</select></label>' : '')+'</div>';
    return h.replace('<div class="row" style="margin-top:18px;justify-content:flex-end;">', function(m){ return box+m; });
  };
})(renderNewContact);
ACTIONS.saveNewContact = (function(base){
  return function(){
    const s = document.getElementById('ncSigned'), signed = !!(s && s.checked), n = state.business.pipeline.length, cpb = (document.getElementById('r82CliPb') || {}).value || '';
    const r = base.apply(this, arguments);
    if(signed && state.business.pipeline.length > n){
      const p = state.business.pipeline[state.business.pipeline.length - 1];
      const won = crmStages('lead').find(function(x){ return x.kind==='won'; }); if(won) p.stage = won.id;
      convertToClient(p.id);
      if(p.convertedClientId){ const c = r82Client(p.convertedClientId); if(c && !(Number(c.mrr) > 0) && Number(p.value) > 0) c.mrr = Number(p.value);
        if(c && cpb && typeof pbStart==='function' && pbById(cpb)){ try{ crm().pbKnown = arr(crm().pbKnown).concat([c.id]); pbStart('client', c, cpb, todayStr(), true); masterTasksSync(); }catch(x){} } persist('business'); ui.clientSec = 'settings'; openClientModal(p.convertedClientId); ui.clientSec = 'settings'; renderClientModalInto(); }
    }
    ui.r82Signed = false;
    return r;
  };
})(ACTIONS.saveNewContact);

// ---------------- Today's widgets pack together (no tall empty cards next to a short one) ----------------
// Each widget keeps its own height; the grid fills the space under a short one with the next widget that fits.
const R82_ROW = 4, R82_GAP = 16;
function r82Pack(){
  const g = document.querySelector('.today-panels'); if(!g) return;
  if(g.classList.contains('is-editing') || (typeof todayEditing==='function' && todayEditing())){ g.classList.remove('r82-pack'); Array.prototype.forEach.call(g.children, function(w){ w.style.gridRowEnd = ''; }); return; }
  g.classList.add('r82-pack');
  Array.prototype.forEach.call(g.children, function(w){
    const h = w.getBoundingClientRect().height;
    const n = h > 0 ? Math.ceil((h + R82_GAP)/R82_ROW) : 0;
    const v = n ? 'span '+n : '';
    if(w.style.gridRowEnd!==v) w.style.gridRowEnd = v;
    if(!w.r82ro && typeof ResizeObserver!=='undefined'){ w.r82ro = new ResizeObserver(function(){ r82PackSoon(); }); w.r82ro.observe(w); }
  });
}
let r82PackT = 0;
function r82PackSoon(){ if(r82PackT) return; r82PackT = requestAnimationFrame(function(){ r82PackT = 0; r82Pack(); }); }
afterRenderHooks.push(r82PackSoon);
window.addEventListener('resize', r82PackSoon);

// ---------------- Today: the Clients widget, redone as one clean list ----------------
function r82DelivWeek(c){
  const ws = weekKey(todayStr()); let done = 0, want = 0;
  arr(c.deliverables).forEach(function(d){
    if(!d.recurring) return;
    const t = Number(d.weeklyTarget) || 1; want += t;
    done += Math.min(t, arr(d.completedDates).filter(function(x){ return x >= ws && x <= todayStr(); }).length);
  });
  return {done:done, want:want};
}
renderClientHubPanel = (function(base){
  return function(){
    const old = base.apply(this, arguments); if(!old) return old;
    const clients = crmList('client').filter(function(c){ return clientStageActive(c.stage); }).sort(clientSortFn('health'));
    if(!clients.length) return old;
    const leads = (function(){ const i = old.indexOf('<div class="hub-leads">'); if(i < 0) return ''; const cut = r60Cut(old.slice(i), '<div class="hub-leads">'); return cut ? cut.html : ''; })();
    const mrr = clients.reduce(function(s, c){ return s + (Number(c.mrr) || 0); }, 0);
    const lv = clients.map(function(c){ return clientHealthStatus(c).level; });
    const behind = lv.filter(function(l){ return l==='red'; }).length, due = clients.filter(function(c){ const n = crmOverdueDays('client', c); return n!=null && n >= 0; }).length;
    const rows = clients.map(function(c){
      const hs = clientHealthStatus(c), w = r82DelivWeek(c), pct = w.want ? Math.round(w.done/w.want*100) : null;
      return '<div class="r82-hr hl-'+hs.level+'" data-key="hub-'+c.id+'">'+
        '<div class="r82-hr-who" data-action="openContact" data-kind="client" data-id="'+c.id+'" title="'+escapeHtml(clientHealthTitle(c))+'">'+clientAvatarHtml(c, true, true)+
          '<span><b>'+escapeHtml(crmName('client', c))+'</b><small>'+(Number(c.mrr) ? '$'+Number(c.mrr).toLocaleString()+'/mo' : 'no MRR set')+'</small></span></div>'+
        '<div class="r82-hr-del">'+(pct==null ? '<small class="r82-hr-none">No weekly deliverables</small>' : '<i><u style="width:'+pct+'%"></u></i><small>'+w.done+' of '+w.want+' this week</small>')+'</div>'+
        '<div class="r82-hr-t">'+clientNextTouchHtml(c)+'</div>'+
        '<div class="r82-hr-a">'+touchButtonsHtml('client', c)+'</div>'+touchMenuHtml('client', c)+
      '</div>';
    }).join('');
    return '<div class="section client-hub r82-hub">'+
      '<div class="section-title">Clients<span class="view-all-link" data-action="goToClients">All clients &rarr;</span></div>'+
      '<div class="card r82-hub-c"><div class="r82-hub-top"><div><b>$'+mrr.toLocaleString()+'</b><small>a month</small></div><div><b>'+clients.length+'</b><small>active</small></div><div class="'+(behind ? 'is-bad' : '')+'"><b>'+behind+'</b><small>behind</small></div><div class="'+(due ? 'is-warn' : '')+'"><b>'+due+'</b><small>to reach out to</small></div></div>'+
        '<div class="r82-hub-l">'+rows+'</div>'+leads+'</div>'+
    '</div>';
  };
})(renderClientHubPanel);

// ---------------- Opening the app again: no pile-up ----------------
// While the window was closed, anything that wanted a frame was queued. A loop that restarts itself when it sees
// "no frame scheduled" queued itself over and over (up to 64 copies), so on wake 64 copies ran at once: the lag.
// Now each callback waits once, the wait has a real id (so nothing restarts it), and cancelling it works.
(function(){
  if(typeof R79S==='undefined' || !R79S.raf) return;
  const prev = R79S.raf, fake = new Map(); let nid = 1e9;
  window.requestAnimationFrame = function(cb){
    if(R79S.asleep && !(typeof R74CV!=='undefined' && R74CV.ext)){
      for(const [id, f] of fake){ if(f===cb) return id; }
      const id = ++nid; fake.set(id, cb); R79S.q = Array.from(fake.values()); return id;
    }
    return prev(cb);
  };
  const cancel = window.cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = function(id){ if(fake.has(id)){ fake.delete(id); R79S.q = Array.from(fake.values()); return; } return cancel(id); };
  r79Sleep = (function(base){
    return function(on){
      if(!on && R79S.asleep){
        // wake: run each waiting frame once (spread over two frames), then draw the page
        const q = Array.from(fake.values()); fake.clear(); R79S.q = [];
        r82Away.until = Date.now() + 15000;
        const r = base.apply(this, arguments);
        q.forEach(function(cb, i){ (i < 16 ? prev : function(f){ setTimeout(function(){ prev(f); }, 120); })(cb); });
        setTimeout(r82SocialFresh, 4000);
        return r;
      }
      return base.apply(this, arguments);
    };
  })(r79Sleep);
})();

// ---------------- Notifications: one card for everything that came in while you were away ----------------
const r82Away = {until:Date.now() + 25000};
function r82AwaySum(list){
  const by = {}; list.forEach(function(n){ const k = (typeof r66Cat==='function' ? r66Cat(n) : n.cat) || 'other'; by[k] = (by[k] || 0) + 1; });
  const names = {social:'social', ads:'ads', money:'money', business:'clients & leads', tasks:'tasks', calendar:'calendar'};
  return Object.keys(by).map(function(k){ return by[k]+' '+(names[k] || k); }).join(' · ');
}
r66Pop = (function(base){
  return function(){
    if(document.hidden || (typeof R79S!=='undefined' && R79S.asleep)) return;
    const away = Date.now() < r82Away.until;
    const S = r66Seen(); let list; try{ list = notifList(); }catch(e){ return base.apply(this, arguments); }
    const fresh = list.filter(function(n){ return !S[n.key]; });
    if(!state.focus.r66SeenInit || fresh.length <= 1 || (!away && fresh.length <= 2)) return base.apply(this, arguments);
    const today = todayStr(); fresh.forEach(function(n){ S[n.key] = today; }); persist('focus');
    r66Show({key:'r82:away', icon:'&#128276;', title:fresh.length+' new while you were away', sub:r82AwaySum(fresh)}, 'corner');
  };
})(r66Pop);
// the summary card opens the list
ACTIONS.notifOpen = (function(base){ return function(el, e, key){ if(key==='r82:away'){ if(!ui.notifOpen) ACTIONS.toggleNotifs(); return; } return base.apply(this, arguments); }; })(ACTIONS.notifOpen);
// ---------------- Social numbers stay fresh (they only refreshed once a session before) ----------------
function r82SocialFresh(){
  try{
    if(typeof igOn!=='function' || !igOn() || ui.igLoading) return;
    if(typeof R79S!=='undefined' && R79S.deep) return;
    const c = igCfg(); if(c.cache && Date.now() - c.cache.at < 15*60000) return;
    ui.igTried = 0; igRefresh(true).then(function(){ try{ r66SocialTick(); r66AdsTick(); }catch(e){} });
  }catch(e){}
}
setInterval(r82SocialFresh, 15*60000);

// ---------------- Time capsules and entries that come back ----------------
// One a day at most. It opens with a little unsealing. You read it (long ones fold, the thread folds to the latest),
// and only if you want: add to it, or bring it back. Everything that came back stays in Journal → Came back.
function r82BackLog(){ const j = state.journal; if(!Array.isArray(j.r82Back)) j.r82Back = []; return j.r82Back; }
r57SurfaceTick = (function(base){
  return function(){
    const t = todayStr();
    if(state.journal.entries.some(function(e){ return e.back && e.back.shownOn===t; }) || r82BackLog().some(function(x){ return x.date===t; })) return;
    const was = ui.r57Thread, open = !!document.querySelector('#r57ThreadSheet:not(.hidden)');
    base.apply(this, arguments);
    if(!open && document.querySelector('#r57ThreadSheet:not(.hidden)') && ui.r57Thread && ui.r57Thread!==was){
      const L = r82BackLog(); L.push({id:ui.r57Thread, date:t, at:Date.now()}); if(L.length > 200) L.splice(0, L.length - 200);
      ui.r82Unseal = true; persist('journal'); addSheetRefresh('r57ThreadSheet');
      setTimeout(function(){ ui.r82Unseal = false; }, 1800);
    }
  };
})(r57SurfaceTick);
r57ThreadOpen = (function(base){ return function(){ ui.r82Th = {}; return base.apply(this, arguments); }; })(r57ThreadOpen);
r57ThreadHtml = function(){
  const e = r57Entry(ui.r57Thread); if(!e) return '';
  const D = ui.r57ThreadDraft || (ui.r57ThreadDraft = {mode:e.back && e.back.mode || null, date:e.back && e.back.date || '', repeat:!!(e.back && e.back.repeat)});
  const T = ui.r82Th || (ui.r82Th = {}), th = arr(e.thread), mood = e.mood ? moodById(e.mood) : null;
  const cap = !!e.capsuleFrom, ago = Math.max(0, Math.round((new Date(todayStr()) - new Date(e.date))/86400000));
  const agoTxt = ago >= 365 ? Math.round(ago/36.5)/10+' years ago' : ago >= 60 ? Math.round(ago/30)+' months ago' : ago >= 14 ? Math.round(ago/7)+' weeks ago' : ago+' day'+(ago===1 ? '' : 's')+' ago';
  const long = String(e.text || '').length > 420;
  const shown = T.all ? th : th.slice(-1);
  if(!ui.r57ThreadDue && T.back==null) T.back = true;   // (opened from the journal to set when it comes back: the choices are right there)
  return '<div class="r82-th'+(ui.r82Unseal || ui.r57ThreadDue ? ' is-unseal' : '')+'">'+
    '<div class="r82-th-seal"><span>'+(cap ? '&#9203;' : '&#10227;')+'</span></div>'+
    '<div class="r82-th-k">'+(ui.r57ThreadDue ? (cap ? 'A time capsule opened' : 'It’s back') : (cap ? 'Time capsule' : 'From your journal'))+'</div>'+
    '<div class="r82-th-h">'+escapeHtml(e.title || (mood ? mood.label : 'An entry'))+'</div>'+
    '<div class="r82-th-d">You wrote this '+escapeHtml(fmtDateShort(e.date))+' · '+agoTxt+'</div>'+
    '<blockquote class="r82-th-q'+(long && !T.full ? ' is-clip' : '')+'">'+escapeHtml(e.text || '')+'</blockquote>'+
    (long ? '<button class="r43-link r82-th-more" data-action="r82Th" data-id="full">'+(T.full ? 'Show less' : 'Read all of it')+'</button>' : '')+
    (th.length ? '<div class="r82-th-t"><div class="r82-th-tk">The thread · '+th.length+' added'+(th.length > 1 ? '<button class="r43-link" data-action="r82Th" data-id="all">'+(T.all ? 'Only the latest' : 'See all '+th.length)+'</button>' : '')+'</div>'+
      shown.map(function(x){ return '<div class="r57-th-i"><small>'+fmtDateShort(x.date)+'</small><p>'+escapeHtml(x.text)+'</p></div>'; }).join('')+'</div>' : '')+
    (T.add ? '<textarea class="input r57-th-in" id="r57ThreadText" rows="3" placeholder="What’s different now?">'+escapeHtml(T.txt || '')+'</textarea>' : '')+
    (T.back ? '<div class="r57-bk"><div class="r57-bk-h">Bring it back</div>'+
      '<div class="r57-bk-o">'+R57_BACK.map(function(o){ const on = (D.mode || '')===o[0]; return '<button class="'+(on ? 'is-on' : '')+'" data-action="r57BackPick" data-id="'+o[0]+'">'+o[1]+'</button>'; }).join('')+
        (D.mode && D.mode!=='date' ? '<button class="r70-rep'+(D.repeat ? ' is-on' : '')+'" data-action="r57BackRepeat" title="Keep bringing it back, not just the once">&#8635; Repeat</button>' : '')+'</div>'+
      (D.mode==='date' ? '<input class="input r57-bk-d" type="date" id="r57BackDate" min="'+addDays(todayStr(), 1)+'" value="'+escapeHtml(D.date || '')+'">' : '')+
    '</div>' : '')+
    '<div class="r82-th-f">'+
      (T.add ? '' : '<button class="btn btn-ghost btn-sm" data-action="r82Th" data-id="add">&#9998; Add to it</button>')+
      (T.back ? '' : '<button class="btn btn-ghost btn-sm" data-action="r82Th" data-id="back">&#10227; Bring it back '+(e.back && e.back.next && !ui.r57ThreadDue ? '('+escapeHtml(r57BackLabel(e.back).replace(/^Back /, ''))+')' : 'later')+'</button>')+
      '<span style="flex:1"></span>'+
      (T.add || T.back ? '<button class="btn btn-primary hs-go" data-action="r57ThreadSave">Save</button>' : '<button class="btn btn-primary hs-go" data-action="r82ThDone">Done</button>')+
    '</div>'+
  '</div>';
};
ACTIONS.r82Th = function(el, e, k){
  const T = ui.r82Th || (ui.r82Th = {}), ta = document.getElementById('r57ThreadText'); if(ta) T.txt = ta.value;
  T[k] = !T[k]; if(k==='back' && T.back){ const D = ui.r57ThreadDraft || (ui.r57ThreadDraft = {}); if(!D.mode) D.mode = 'month'; }
  playTick(); addSheetRefresh('r57ThreadSheet');
  if(k==='add') setTimeout(function(){ const t = document.getElementById('r57ThreadText'); if(t) t.focus(); }, 40);
};
ACTIONS.r82ThDone = function(){
  const e = r57Entry(ui.r57Thread);
  if(e && ui.r57ThreadDue && e.back && !e.back.repeat) delete e.back;
  persist('journal'); addSheetClose('r57ThreadSheet'); ui.r57Thread = null; renderView();
  if(ui.r57ThreadDue) showToast('It’s kept in Journal → Came back.', {icon:'&#10227;', duration:3200});
};
// (saving without opening Bring it back keeps it from coming back again)
ACTIONS.r57ThreadSave = (function(base){ return function(){ const T = ui.r82Th || {}; if(!T.back && ui.r57ThreadDraft){ const e = r57Entry(ui.r57Thread); ui.r57ThreadDraft.mode = e && e.back && e.back.next && !ui.r57ThreadDue ? e.back.mode : null; } return base.apply(this, arguments); }; })(ACTIONS.r57ThreadSave);
// Journal → Came back
function r82CameBackHtml(){
  const L = r82BackLog().slice().reverse(), seen = {};
  const rows = L.filter(function(x){ if(seen[x.id]) return false; seen[x.id] = 1; return !!r57Entry(x.id); }).map(function(x){
    const e = r57Entry(x.id), mood = e.mood ? moodById(e.mood) : null;
    return '<button class="r82-cb" data-action="r82CbOpen" data-id="'+e.id+'"><span>'+(e.capsuleFrom ? '&#9203;' : '&#10227;')+'</span><div><b>'+escapeHtml(e.title || (mood ? mood.label : String(e.text || '').slice(0, 60) || 'An entry'))+'</b><small>Came back '+escapeHtml(fmtDateShort(x.date))+' · written '+escapeHtml(fmtDateShort(e.date))+(arr(e.thread).length ? ' · '+arr(e.thread).length+' added' : '')+'</small></div></button>';
  });
  const next = state.journal.entries.filter(function(e){ return e.back && e.back.next && e.back.next > todayStr(); }).sort(function(a, b){ return a.back.next.localeCompare(b.back.next); });
  return asHead('&#10227;', 'Came back', 'Time capsules and entries you brought back')+
    '<div class="r82-cbl">'+(rows.length ? rows.join('') : '<div class="r44-empty">Nothing has come back yet.</div>')+'</div>'+
    (next.length ? '<div class="r82-cbn"><div class="r57-bk-h">Coming back</div>'+next.slice(0, 8).map(function(e){ return '<div class="r82-cbn-r"><span>'+escapeHtml(e.title || String(e.text || '').slice(0, 50) || 'An entry')+'</span><small>'+escapeHtml(e.back.mode==='random' ? 'some day' : fmtDateShort(e.back.next))+'</small></div>'; }).join('')+'</div>' : '');
}
ACTIONS.r82CameBack = function(){ addSheetOpen('r82CbSheet', r82CameBackHtml); };
ACTIONS.r82CbOpen = function(el, e, id){ addSheetClose('r82CbSheet'); r57ThreadOpen(id, false); };
afterRenderHooks.push(function(){
  if(ui.view!=='personal' || ui.personalTab!=='journal') return;
  const anchor = document.querySelector('#viewRoot [data-action="r70JfToggle"]') || document.querySelector('#viewRoot [data-action="toggleJournalSearch"]'); if(!anchor || document.getElementById('r82CbBtn')) return;
  const n = r82BackLog().length;
  anchor.insertAdjacentHTML('beforebegin', '<button class="btn btn-ghost btn-sm" id="r82CbBtn" data-action="r82CameBack">&#10227; Came back'+(n ? ' <span class="r82-cbc">'+n+'</span>' : '')+'</button>');
});

// ---------------- The work alarm: snooze for as long as you want, go straight to shooting, or not today ----------------
workRingHtml = (function(base){
  return function(){
    return base.apply(this, arguments).replace('<button class="wk2-snooze" data-action="workSnooze">5 more minutes</button>', function(){
      return '<div class="r82-wa"><span>Snooze</span>'+[5, 10, 15, 30, 60].map(function(m){ return '<button class="r82-wa-s" data-action="r82WorkSnooze" data-id="'+m+'">'+(m===60 ? '1 hr' : m+' min')+'</button>'; }).join('')+'</div>'+
        '<div class="r82-wa2"><button class="wk2-snooze" data-action="r82WorkShoot">&#127916; Shooting</button><button class="wk2-snooze" data-action="r82WorkOff">&#10005; Not today</button></div>';
    });
  };
})(workRingHtml);
ACTIONS.r82WorkSnooze = function(el, e, m){
  m = Number(m) || 5; workRingStop(); hideOverlay('wakeOverlay'); ui.wakeMode = null;
  state.focus.snooze = {ts:Date.now() + m*60000, work:true}; persist('focus');
  showToast('Ringing again in '+(m===60 ? 'an hour' : m+' minutes')+'.', {icon:'&#128188;'});
};
ACTIONS.r82WorkShoot = function(){
  workRingStop(); hideOverlay('wakeOverlay'); ui.wakeMode = null;
  const d = workDayState(); d.rangAt = d.rangAt || Date.now(); persist('focus');
  try{ startMode('shooting'); }catch(x){ try{ clockIn({from:'workalarm'}); }catch(y){} }
  renderView();
};
ACTIONS.r82WorkOff = function(){
  workRingStop(); hideOverlay('wakeOverlay'); ui.wakeMode = null;
  const d = workDayState(); d.rangAt = d.rangAt || Date.now(); d.r82Off = true; state.focus.snooze = null; persist('focus');
  showToast('No more work alarms today.', {icon:'&#128188;'});
};
checkWorkAlarm = (function(base){ return function(){ if(workDayState().r82Off) return; return base.apply(this, arguments); }; })(checkWorkAlarm);

// ---------------- The crosshair: pick one you can see on any background ----------------
const R82_CROSS = [['accent', 'Accent'], ['white', 'White'], ['black', 'Black'], ['contrast', 'High contrast'], ['dot', 'Just a dot']];
applyCursorSetting = function(){
  const p = state.profile, on = p.crosshairCursor!==false, st = p.r82Cross || 'contrast', sz = Number(p.r82CrossSize) || 24;
  document.body.classList.toggle('crosshair-cursor', on);
  const accent = p.accentColor || '#E8A23D';
  const col = st==='white' ? '#FFFFFF' : st==='black' ? '#111318' : accent, edge = st==='black' ? '#FFFFFF' : '#000000';
  const svg = function(dot){
    const c = sz/2, a = sz*0.08, b = sz*0.36, w = Math.max(1.5, sz/16);
    let g = '';
    if(st!=='dot'){
      const lines = '<line x1="'+c+'" y1="'+a+'" x2="'+c+'" y2="'+(c - sz*0.17)+'"/><line x1="'+c+'" y1="'+(c + sz*0.17)+'" x2="'+c+'" y2="'+(sz - a)+'"/><line x1="'+a+'" y1="'+c+'" x2="'+(c - sz*0.17)+'" y2="'+c+'"/><line x1="'+(c + sz*0.17)+'" y1="'+c+'" x2="'+(sz - a)+'" y2="'+c+'"/>';
      g += '<g stroke="'+edge+'" stroke-opacity=".75" stroke-width="'+(w + 2)+'" stroke-linecap="round">'+lines+'</g>';
      g += '<g stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round">'+lines+'</g>';
    }
    const r = dot ? Math.max(3, sz*0.13) : (st==='dot' ? Math.max(3, sz*0.12) : Math.max(1.4, sz*0.06));
    g += '<circle cx="'+c+'" cy="'+c+'" r="'+(r + 1.3)+'" fill="'+edge+'" fill-opacity=".75"/><circle cx="'+c+'" cy="'+c+'" r="'+r+'" fill="'+col+'"/>';
    if(st==='contrast') void b;
    return "url(\"data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'">'+g+'</svg>')+"\") "+c+" "+c;
  };
  document.documentElement.style.setProperty('--cursor-default', svg(false)+', crosshair');
  document.documentElement.style.setProperty('--cursor-pointer', svg(true)+', pointer');
};
afterRenderHooks.push(function(){
  const cb = document.getElementById('setCrosshair'); if(!cb || document.getElementById('r82Cross')) return;
  const p = state.profile, st = p.r82Cross || 'contrast', sz = Number(p.r82CrossSize) || 24;
  const lab = cb.closest('label');
  (lab || cb).insertAdjacentHTML('afterend', '<div class="r82-cross" id="r82Cross"><div class="r43-seg">'+R82_CROSS.map(function(o){ return '<button type="button" class="'+(st===o[0] ? 'is-on' : '')+'" data-action="r82Cross" data-id="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r43-seg">'+[[20, 'Small'], [24, 'Medium'], [32, 'Large']].map(function(o){ return '<button type="button" class="'+(sz===o[0] ? 'is-on' : '')+'" data-action="r82CrossSize" data-id="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'+
    '<small>“High contrast” has a dark edge, so it shows up on light backgrounds too.</small></div>');
});
ACTIONS.r82Cross = function(el, e, v){ state.profile.r82Cross = v; persist('profile'); applyCursorSetting(); playTick(); renderView(); };
ACTIONS.r82CrossSize = function(el, e, v){ state.profile.r82CrossSize = Number(v); persist('profile'); applyCursorSetting(); playTick(); renderView(); };
setTimeout(function(){ try{ applyCursorSetting(); }catch(e){} }, 0);

// ---------------- Settings: search ----------------
let R82SX = null;
function r82SetIndex(){
  if(R82SX) return R82SX;
  const was = ui.settingsTab, out = []; ui.r82Indexing = true;
  let tabs = [];
  try{ const h0 = renderSettings(); tabs = (h0.match(/data-action="settingsTab" data-tab="[^"]+"[^>]*>[\s\S]*?<\/button>/g) || []).map(function(b){ const id = /data-tab="([^"]+)"/.exec(b)[1]; const t = document.createElement('div'); t.innerHTML = b.slice(b.indexOf('>') + 1); return [id, (t.textContent || '').replace(/^[^A-Za-z]+/, '').trim()]; }); }catch(e){}
  tabs.forEach(function(t){
    if(t[0]==='morning') return;
    try{
      ui.settingsTab = t[0];
      const tpl = document.createElement('template'); tpl.innerHTML = renderSettings();
      const cont = tpl.content.querySelector('.settings-content'); if(!cont) return;
      Array.prototype.forEach.call(cont.querySelectorAll(R82_SX_SEL), function(n, i){
        const txt = (n.textContent || '').replace(/\s+/g, ' ').trim(); if(!txt || txt.length > 90) return;
        out.push({tab:t[0], tabName:t[1], i:i, text:txt, low:txt.toLowerCase()});
      });
    }catch(e){}
  });
  ui.settingsTab = was; ui.r82Indexing = false;
  R82SX = out; return out;
}
const R82_SX_SEL = '.set-part-h, .section-title, label, .kpi-label, .r51-rl, .set-h, h3, h4';
function r82SetHits(q){
  q = String(q || '').trim().toLowerCase(); if(q.length < 2) return null;
  const words = q.split(/\s+/);
  return r82SetIndex().filter(function(x){ return words.every(function(w){ return x.low.indexOf(w) >= 0 || x.tabName.toLowerCase().indexOf(w) >= 0; }); }).slice(0, 12);
}
function r82SetResHtml(q){
  const hits = r82SetHits(q); if(!hits) return '';
  return hits.length ? hits.map(function(x){ return '<button data-action="r82SetGo" data-id="'+x.tab+'|'+x.i+'"><small>'+escapeHtml(x.tabName)+'</small><b>'+escapeHtml(x.text)+'</b></button>'; }).join('') : '<div class="r82-ssn">Nothing in Settings matches “'+escapeHtml(q)+'”.</div>';
}
renderSettings = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(ui.r82Indexing) return h;
    const res = ui.r82SetQ ? r82SetResHtml(ui.r82SetQ) : '';
    return h.replace('<div class="settings-sidenav">', '<div class="settings-sidenav"><div class="r82-ss"><input class="input" id="r82SetQ" placeholder="Search settings" autocomplete="off" spellcheck="false" value="'+escapeHtml(ui.r82SetQ || '')+'"><div class="r82-ssr" id="r82SetR"'+(res ? '' : ' hidden')+'>'+res+'</div></div>');
  };
})(renderSettings);
document.addEventListener('input', function(e){
  if(!e.target || e.target.id!=='r82SetQ') return;
  ui.r82SetQ = e.target.value; const box = document.getElementById('r82SetR'); if(!box) return;
  const res = r82SetResHtml(ui.r82SetQ); box.hidden = !res; box.innerHTML = res;
}, true);
document.addEventListener('keydown', function(e){ if(e.target && e.target.id==='r82SetQ' && e.key==='Enter'){ const b = document.querySelector('#r82SetR button'); if(b){ e.preventDefault(); b.click(); } } }, true);
ACTIONS.r82SetGo = function(el, e, v){
  const a = String(v).split('|'); ui.view = 'settings'; ui.settingsTab = a[0]; ui.r82SetQ = ''; renderView();
  setTimeout(function(){
    const cont = document.querySelector('.settings-content'); if(!cont) return;
    const n = cont.querySelectorAll(R82_SX_SEL)[Number(a[1])]; if(!n) return;
    const box = n.closest('.card, .section, .set-part, .r51-row') || n;
    box.scrollIntoView({block:'center', behavior:'smooth'}); box.classList.remove('r82-flash'); void box.offsetWidth; box.classList.add('r82-flash');
  }, 80);
};

// ---------------- iPhone: You (your level, your ratings, your streaks, your journal) ----------------
function r82PhoneYou(){
  let x = {}; try{ x = xpSummary() || {}; }catch(e){}
  let rank = ''; try{ rank = (RANKS[x.rank] || {}).name || ''; }catch(e){}
  const areas = (x.attrs && Array.isArray(x.attrs.areas) ? x.attrs.areas : []).filter(function(a){ return !a.empty; }).map(function(a){ return {name:a.name, v:a.v, color:a.color || '#94A3B8', subs:arr(a.subs).filter(function(s){ return s.v!=null; }).map(function(s){ return {label:s.label, v:s.v}; })}; });
  const streaks = [];
  try{ streaks.push({label:'Day streak', n:computeStreak(), icon:'🔥'}); }catch(e){}
  try{ if(typeof R80_MASTER!=='undefined') R80_MASTER.forEach(function(m){ if(!r80MOn(m.id) || !R80_TRACK[m.id]) return; const r = r80Run(m.id, r80M()[m.id]); streaks.push({label:R80_TRACK[m.id].label, n:r && typeof r==='object' ? r.run : r, icon:String(R80_TRACK[m.id].icon || '').replace(/&#(\d+);/g, function(_, n){ return String.fromCodePoint(Number(n)); })}); }); }catch(e){}
  const back = {}; try{ r82BackLog().forEach(function(b){ back[b.id] = b.date; }); }catch(e){}
  const journal = arr(state.journal.entries).slice().sort(function(a, b){ return String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date)); }).slice(0, 40).map(function(e){
    const mood = e.mood ? moodById(e.mood) : null;
    return {id:e.id, date:e.date, label:fmtDateShort(e.date), title:e.title || '', text:String(e.text || '').slice(0, 4000), mood:mood ? mood.emoji+' '+mood.label : '', thread:arr(e.thread).map(function(t){ return {date:fmtDateShort(t.date), text:String(t.text || '').slice(0, 2000)}; }), capsule:!!e.capsuleFrom, back:back[e.id] ? fmtDateShort(back[e.id]) : '', next:e.back && e.back.next ? (e.back.mode==='random' ? 'some day' : fmtDateShort(e.back.next)) : ''};
  });
  return {level:x.level || 0, total:x.total || 0, pct:x.canLevel ? 1 : (x.levelPct || 0), toNext:x.levelHi ? Math.max(0, x.levelHi - x.total) : null, canLevel:!!x.canLevel,
    today:x.todayXp || 0, week:x.week || 0, rank:rank, ovr:x.ovr || null, areas:areas, streaks:streaks.slice(0, 8), journal:journal};
}
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    if(String(name)==='you') return r82PhoneYou();
    if(String(name)==='journalThread'){
      const e = r57Entry(String(a.id || '')), txt = String(a.text || '').trim().slice(0, 6000);
      if(!e || !txt) return {ok:false};
      e.thread = arr(e.thread).concat([{id:uid(), date:todayStr(), at:Date.now(), text:txt}]); persist('journal'); try{ renderView(); }catch(x){}
      return {ok:true, say:'Added to it.'};
    }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
