// ============ ROUND 119 ============
// App updates 12/22 12:43 – 12:58 PM:
//  - "an auto mode… things just start automatically after computer turn off" → Operator opens at login (he said yes)
//    and edits, the scans he started and pairing carry on by themselves.
//  - "The ai edits at the top of the screen look terrible… somewhere like the top right" → a pill with a ring by the
//    bell (click for the list), a proper AI editing card lower on Today and Business, and a Studio sector in Mind view.
//  - "the "Something else" should be like claude, click the fourth option then you type into it"
//  - "putting a journal entry deleted the text i had typed in message op"
//  - answers came back with question marks after them; can't highlight / copy; the boxes / font look bad
//  - scans keep coming back and not finishing; "Op's notes came back unreadable": a scan he starts carries on by itself
//  - Bring footage in: one button; it splits the card by gaps in filming (9–1, then 2:15…), fills in who from the
//    calendar, you fix it and press one button; also offered after Shooting mode ends
//  - Shoot: the client name / recorded part minimal, one settings button (footage, doc, teleprompter, pair again)
//  - Footage: a card for each client

const R119 = {draft:{}, pop:false, split:{}, cid:{}, tries:{}};
function r119App(){ return typeof r94App==='function' ? r94App() : null; }

// ================= 1) auto mode: opens at login; everything carries on =================
setTimeout(function(){ try{ const A = r119App(), s = state.settings; if(!A || !A.setLoginItem || s.r119Login) return; s.r119Login = 1; persist('settings'); A.setLoginItem(true); }catch(e){} }, 4000);

// ================= 2) AI edit progress: a pill by the bell, a card on the dashboards, Mind view =================
function r119Jobs(){ if(!state.business || typeof r94S!=='function') return {A:[], R:[]}; const S = r94S(); return {A:S.jobs.filter(function(j){ return !j.drop && (r107Busy(j) || j.status==='waiting' || j.status==='failed'); }), R:S.jobs.filter(function(j){ return !j.drop && j.status==='review'; })}; }
function r119Pct(j){ return j.status==='queued' ? 0 : Math.round(Math.max(0, Math.min(1, j.prog || 0))*100); }
function r119Kind(j){ return j.status==='waiting' ? 'ask' : j.status==='failed' ? 'bad' : j.status==='review' ? 'new' : j.status==='queued' ? 'line' : 'on'; }
function r119Ring(p, k, sz){ const r = sz/2 - 2.5, c = 2*Math.PI*r; return '<svg class="r119-ring is-'+k+'" width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'"><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" class="r119-rt"/><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" class="r119-rf" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1 - p/100)).toFixed(1)+'" transform="rotate(-90 '+sz/2+' '+sz/2+')"/></svg>'; }
function r119Stage(j){ return j.status==='waiting' ? 'Has a question' : j.status==='failed' ? (j.err || 'Stopped') : j.status==='review' ? 'Ready to review' : j.status==='queued' ? (j.r116Net ? 'Waiting for internet' : 'In line') : (j.stage || 'Op is on it'); }
function r119Tile(j){
  const k = r119Kind(j), p = r119Pct(j), mid = k==='on' ? '<i>'+p+'</i>' : k==='ask' ? '<i>?</i>' : k==='bad' ? '<i>!</i>' : k==='new' ? '<i>&#10003;</i>' : '<i>&middot;</i>';
  return '<button class="r119-tile is-'+k+'" data-action="r119Open" data-id="'+j.id+'"><span class="r119-rw">'+r119Ring(k==='new' ? 100 : p, k, 40)+mid+'</span><span class="r119-tx"><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j))+'</span><em>'+escapeHtml(r119Stage(j))+'</em></span></button>';
}
ACTIONS.r119Open = function(el, e, id){ R119.pop = false; r119Pill(); const j = r94Job(id); if(!j) return; ui.view = 'content'; ui.ctTab = 'studio'; ui.r107T = j.id; ui.r94Seg = j.status==='review' ? 'review' : typeof r107Seg==='function' ? r107Seg(j) : 'queue'; if(j.status==='review') ui.r94Rev = j.id; renderView(); };
// the dashboard card (Today, Business): same element the old one used, so it keeps updating
r108EditsHtml = function(){
  const J = r119Jobs(), t = typeof r108T==='function' ? (r108T()[todayStr()] || 0) : 0; if(!J.A.length && !J.R.length) return '';
  const L = J.A.concat(J.R.slice(0, Math.max(0, 6 - J.A.length)));
  return '<section class="card r108-ed r119-ed"><div class="r119-eh"><b>AI editing</b><span>'+(t ? r108Dur(t)+' today · '+r108Dur(r108Week())+' this week' : '')+'</span><span class="r91-sp"></span>'+(J.R.length ? '<button class="btn btn-sm" data-action="r108ToRev">'+J.R.length+' to review</button>' : '')+'</div><div class="r119-tiles">'+L.map(r119Tile).join('')+'</div></section>';
};
function r119Move(h){ if(typeof h!=='string' || h.indexOf('r119-ed')<0) return h; const t = document.createElement('template'); t.innerHTML = h; const c = t.content.querySelector('.r119-ed'), hero = t.content.querySelector('.today-hero'); if(!c || !hero) return h; const n = hero.closest('section, .card') || hero; if(n.contains(c)) return h; c.remove(); n.insertAdjacentElement('afterend', c); return t.innerHTML; }
renderToday = (function(base){ return function(){ const h = base.apply(this, arguments); return ui.view==='today' ? r119Move(h) : h; }; })(renderToday);
// the pill by the bell
function r119PillHtml(){
  const J = r119Jobs(); if(!J.A.length && !J.R.length) return '';
  const on = J.A.filter(function(j){ return r119Kind(j)==='on'; }), ask = J.A.filter(function(j){ return j.status==='waiting'; }).length;
  if(!J.A.length) return '<button class="r119-pl is-new" data-action="r119Pop">'+r119Ring(100, 'new', 18)+'<span>'+J.R.length+' to review</span></button>';
  const p = on.length ? Math.round(on.reduce(function(a, j){ return a + r119Pct(j); }, 0)/on.length) : 0, k = ask ? 'ask' : on.length ? 'on' : r119Kind(J.A[0]);
  return '<button class="r119-pl is-'+k+'" data-action="r119Pop">'+r119Ring(p, k, 18)+'<span>'+(ask ? ask+' question'+(ask===1 ? '' : 's') : J.A.length+' edit'+(J.A.length===1 ? '' : 's')+(on.length ? ' · '+p+'%' : ''))+'</span></button>';
}
function r119Pill(){
  let el = document.getElementById('r119Pill'); const h = r119PillHtml();
  if(!h){ if(el) el.remove(); const p0 = document.getElementById('r119Pop'); if(p0) p0.remove(); R119.pop = false; return; }
  if(!el){ el = document.createElement('div'); el.id = 'r119Pill'; document.body.appendChild(el); }
  if(el.innerHTML!==h) el.innerHTML = h;
  const d = document.getElementById('musicDock'), r = d && d.getBoundingClientRect(); el.style.right = (r && r.width ? Math.round(window.innerWidth - r.left + 8) : 120)+'px';
  let pp = document.getElementById('r119Pop');
  if(R119.pop){ const J = r119Jobs(), ph = '<div class="r119-ph"><b>AI editing</b><button class="r94-lnk" data-action="r119All">Open Studio</button></div>'+J.A.concat(J.R).slice(0, 8).map(r119Tile).join(''); if(!pp){ pp = document.createElement('div'); pp.id = 'r119Pop'; document.body.appendChild(pp); } if(pp.innerHTML!==ph) pp.innerHTML = ph; const rr = el.getBoundingClientRect(); pp.style.right = Math.round(window.innerWidth - rr.right)+'px'; }
  else if(pp) pp.remove();
}
ACTIONS.r119Pop = function(){ R119.pop = !R119.pop; r119Pill(); };
ACTIONS.r119All = function(){ R119.pop = false; r119Pill(); ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'queue'; renderView(); };
document.addEventListener('click', function(e){ if(!R119.pop) return; if(e.target.closest && (e.target.closest('#r119Pop') || e.target.closest('#r119Pill'))) return; R119.pop = false; r119Pill(); }, true);
afterRenderHooks.push(r119Pill); setInterval(function(){ if(!document.hidden) r119Pill(); }, 2000);
// Mind view: a Studio sector, each video a moon with its progress
if(typeof R73M_SECTORS!=='undefined' && !R73M_SECTORS.some(function(s){ return s.id==='studio'; })) R73M_SECTORS.push({id:'studio', label:'STUDIO', clock:3, color:'#22D3EE', key:'8', dive:{view:'content', ctTab:'studio'}});
if(typeof r73MindBuild==='function') r73MindBuild = (function(base){ return function(){
  const r = base.apply(this, arguments);
  try{
    const S = MIND.byId && MIND.byId['s:studio']; if(!S) return r; const J = r119Jobs(), L = J.A.concat(J.R).slice(0, 9), n = L.length, step = Math.min(0.5, 2.4/Math.max(1, n - 1));
    L.forEach(function(j, i){ const a = S.a + (i - (n - 1)/2)*step, d = 90 + (n > 5 && i % 2 ? 24 : 0), k = r119Kind(j);
      const m = {id:'ed:'+j.id, kind:'content', tier:2, r:11, label:j.title || 'Edit', sub:r94CliName(j)+' · '+r119Stage(j)+(k==='on' ? ' · '+r119Pct(j)+'%' : ''), frac:k==='on' ? r119Pct(j)/100 : k==='new' ? 1 : null, color:k==='ask' || k==='bad' ? '#F87171' : k==='new' ? '#34D399' : '#22D3EE', x:S.x + Math.cos(a)*d, y:S.y + Math.sin(a)*d, parent:S};
      MIND.nodes.push(m); MIND.links.push({a:S, b:m, kind:'moon'}); MIND.byId[m.id] = m; });
  }catch(e){}
  return r;
}; })(r73MindBuild);
if(typeof r73SectorSum==='function') r73SectorSum = (function(base){ return function(id){ if(id!=='studio') return base.apply(this, arguments); const J = r119Jobs(), row = function(k, v){ return '<div class="r73i-r"><span>'+k+'</span><b>'+v+'</b></div>'; }; return row('Editing', J.A.filter(function(j){ return r119Kind(j)==='on'; }).length)+row('In line', J.A.filter(function(j){ return j.status==='queued'; }).length)+row('To review', J.R.length)+row('Questions', J.A.filter(function(j){ return j.status==='waiting'; }).length); }; })(r73SectorSum);
ACTIONS.r73mGoContent = (function(base){ return function(el, e, id){ if(String(id || '').indexOf('ed:')===0){ const j = r94Job(String(id).slice(3)); if(j && typeof r73Dive==='function') return r73Dive({view:'content', ctTab:'studio', r107T:j.id, r94Seg:j.status==='review' ? 'review' : 'queue', r94Rev:j.id}); } return base.apply(this, arguments); }; })(ACTIONS.r73mGoContent);
setInterval(function(){ try{ if(typeof r73MindOn==='function' && r73MindOn() && r119Jobs().A.length) r73MindBuild(); }catch(e){} }, 5000);

// ================= 3) questions: "Something else" is the last option, typed into; answers without question marks =================
R119.else = {};
r117Card = function(j, i){
  const m = j.chat[i], A = m.ask, open = r117Open(j, i), k = r117Key(j.id, i), S = R117.sel[k] || {};
  return '<div class="r117-q'+(open ? ' is-open' : ' is-done')+'">'+A.items.map(function(it, qi){
    const picked = A.ans ? arr(A.ans[qi]) : arr(S[qi]).map(function(o){ return it.opts[o] ? it.opts[o].l : ''; });
    const typed = A.ans ? arr(A.ans[qi]).filter(function(x){ return !it.opts.some(function(o){ return o.l===x; }); }) : [], val = (R117.oth[k] || {})[qi] || '', ek = k+'|'+qi, eOn = open && (R119.else[ek] || val || !it.opts.length), N = it.opts.length + 1;
    const opt = it.opts.map(function(o, oi){ const on = picked.indexOf(o.l) >= 0;
      return '<button class="r117-o'+(on ? ' is-on' : '')+'" '+(open ? 'data-action="r117Pick" data-id="'+k+'|'+qi+'|'+oi+'"' : 'disabled')+'><span class="r117-n">'+(on ? '&#10003;' : (oi + 1))+'</span><span class="r117-t"><b>'+escapeHtml(o.l)+(o.rec ? ' <em>Recommended</em>' : '')+'</b>'+(o.d ? '<small>'+escapeHtml(o.d)+'</small>' : '')+'</span></button>'; }).join('');
    const other = !open ? (typed.length ? '<div class="r117-o is-on r119-else" ><span class="r117-n">&#10003;</span><span class="r117-t"><b>'+escapeHtml(typed.join(', '))+'</b></span></div>' : '')
      : eOn ? '<div class="r117-o r119-else is-typing"><span class="r117-n">'+N+'</span><input class="r119-ein" data-r117o="'+k+'|'+qi+'" placeholder="'+(it.opts.length ? 'Something else' : 'Your answer')+'" value="'+escapeHtml(val)+'" autocomplete="off"></div>'
      : '<button class="r117-o r119-else" data-action="r119Else" data-id="'+ek+'"><span class="r117-n">'+N+'</span><span class="r117-t"><b class="r119-dim">Something else</b></span></button>';
    return '<div class="r117-it"><b class="r117-qq">'+escapeHtml(it.q)+(it.multi ? ' <small>pick any</small>' : '')+'</b><div class="r117-os">'+opt+other+'</div></div>';
  }).join('')+(open && (A.items.length > 1 || A.items.some(function(it){ return it.multi || !it.opts.length; }) || Object.keys(R117.oth[k] || {}).some(function(q){ return String(R117.oth[k][q] || '').trim(); }) || Object.keys(R119.else).some(function(x){ return x.indexOf(k+'|')===0; })) ? '<div class="r117-f"><button class="btn btn-primary btn-sm" data-action="r117Send" data-id="'+k+'">Send</button></div>' : '')+'</div>';
};
ACTIONS.r119Else = function(el, e, id){ R119.else[id] = 1; const p = String(id).split('|'), k = p[0]+'|'+p[1]; if(R117.sel[k] && !(r94Job(p[0]) || {chat:[]}).chat[Number(p[1])].ask.items[Number(p[2])].multi) delete R117.sel[k][Number(p[2])]; renderView(); setTimeout(function(){ const i = document.querySelector('.r119-ein[data-r117o="'+id+'"]'); if(i) i.focus(); }, 30); };
// picking an option closes "Something else" (single answer)
ACTIONS.r117Pick = (function(base){ return function(el, e, id){ const p = String(id).split('|'), j = r94Job(p[0]), m = j && j.chat[Number(p[1])], it = m && m.ask && m.ask.items[Number(p[2])]; if(it && !it.multi){ delete R119.else[p[0]+'|'+p[1]+'|'+p[2]]; const k = p[0]+'|'+p[1]; if(R117.oth[k]) delete R117.oth[k][Number(p[2])]; } return base.apply(this, arguments); }; })(ACTIONS.r117Pick);
// the message he sends: just the answers (numbered when there are several), no question marks
r117Answer = function(j, i, ans){
  const m = arr(j.chat)[i]; if(!m || !m.ask) return '';
  const txt = ans.length===1 ? ans[0].join(', ') : ans.map(function(a, k){ return (k + 1)+'. '+a.join(', '); }).join('\n');
  m.ask.ans = ans; persist('business'); return txt;
};

// ================= 4) what he's typing to Op survives anything else redrawing the page =================
document.addEventListener('input', function(e){ const t = e.target; if(t && t.id && t.id.indexOf('r94Say-')===0) R119.draft[t.id] = t.value; }, true);
r94Chat = (function(base){ return function(id, text){ Object.keys(R119.draft).forEach(function(k){ if(R119.draft[k] && String(text || '').trim()===R119.draft[k].trim()) delete R119.draft[k]; }); delete R119.draft['r94Say-'+id]; return base.apply(this, arguments); }; })(r94Chat);
afterRenderHooks.push(function(){ Object.keys(R119.draft).forEach(function(k){ const el = document.getElementById(k); if(el && !el.value && R119.draft[k]) el.value = R119.draft[k]; }); });

// ================= 5) scans finish: notes read however they come back, and it scans by itself =================
function r119Clips(t){
  const out = [], re = /\{[^{}]*"i"\s*:\s*"?(\d+)"?[^{}]*\}/g; let m;
  while((m = re.exec(String(t || '')))){ try{ const o = JSON.parse(m[0]); out.push({i:Number(o.i), kind:String(o.kind || 'other'), note:String(o.note || '')}); }catch(x){ const k = /"kind"\s*:\s*"(\w+)"/.exec(m[0]), n = /"note"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(m[0]); out.push({i:Number(m[1]), kind:k ? k[1] : 'other', note:n ? n[1].replace(/\\"/g, '"') : ''}); } }
  return out;
}
aiCall = (function(base){ return async function(req){
  const c = req && req.messages && req.messages[0] && req.messages[0].content, first = Array.isArray(c) && c[0] && c[0].text || '';
  if(String(first).indexOf('Raw clips from a shoot')!==0) return base.apply(this, arguments);
  const n = c.filter(function(b){ return b && b.type==='text' && /^Clip \d+/.test(String(b.text || '')); }).length;
  for(let k = 0; k < 2; k++){
    const res = await base.apply(this, arguments); if(!res || !res.ok) return res;
    const t = arr(res.j && res.j.content).map(function(b){ return b.text || ''; }).join(''), L = r119Clips(t);
    if(L.length){ res.j.content = [{type:'text', text:JSON.stringify({clips:L})}]; return res; }
    if(k===1){ res.j.content = [{type:'text', text:JSON.stringify({clips:Array.from({length:Math.max(1, n)}, function(x, i){ return {i:i + 1, kind:'other', note:'(Op couldn’t describe this one.)'}; })})}]; return res; }
  }
}; })(aiCall);
// scans he started are remembered (on disk) until they're done: after the Mac turns off, or a scan stops on a
// problem, they carry on by themselves. Nothing new is ever scanned without him starting it.
function r119ScanL(){ const S = r94S(); if(!Array.isArray(S.r119Scan)) S.r119Scan = []; return S.r119Scan; }
r107ScanAdd = (function(base){ return function(L){ const M = r119ScanL(); arr(L).forEach(function(x){ if(!M.some(function(y){ return y.dir===x.dir && !!y.loose===!!x.loose; })) M.push({cid:x.cid || '', dir:x.dir, loose:!!x.loose, sort:!!x.sort}); }); persist('business'); return base.apply(this, arguments); }; })(r107ScanAdd);
async function r119Resume(){
  const M = r119ScanL(); if(!M.length || !r107App() || !r105S().root || R107.scan || R107.imp || R107.scanQ.length) return;
  try{ await r107Lib(true); }catch(e){ return; } const L = arr(R107.lib); if(!L.length) return;
  const left = M.filter(function(x){ const c = L.find(function(c){ return c.shoots.some(function(s){ return s.dir===x.dir && !!s.loose===!!x.loose; }); }); if(!c) return !L.some(function(c){ return c.ok && x.dir.indexOf(c.dir)===0; }); if(!c.ok) return true; const s = c.shoots.find(function(s){ return s.dir===x.dir && !!s.loose===!!x.loose; }); return s.n > s.noted; });
  if(left.length!==M.length){ M.splice(0, M.length); left.forEach(function(x){ M.push(x); }); persist('business'); }
  const go = left.filter(function(x){ const c = L.find(function(c){ return c.shoots.some(function(s){ return s.dir===x.dir; }); }); return c && c.ok && (R119.tries[x.dir] || 0) < 3; });
  go.forEach(function(x){ R119.tries[x.dir] = (R119.tries[x.dir] || 0) + 1; }); if(go.length) r107ScanAdd(go);
}
setTimeout(function(){ r119Resume().catch(function(){}); }, 45000);
// when a run ends: drop what's finished; if it stopped on a problem, the rest goes again in 90 s (3 tries a folder)
r107ScanRun = (function(base){ return async function(){ const r = await base.apply(this, arguments); if(!R107.scanQ.length && !R107.scan){ clearTimeout(R119.scanTo); R119.scanTo = setTimeout(function(){ r119Resume().catch(function(){}); }, 90000); } return r; }; })(r107ScanRun);
// Stop means stop: nothing carries on by itself
ACTIONS.r107Stop = (function(base){ return function(){ r119ScanL().splice(0); persist('business'); return base.apply(this, arguments); }; })(ACTIONS.r107Stop);
// a drag that starts in the chat selects text, not cards
if(typeof marqIsEmptySpot==='function') marqIsEmptySpot = (function(base){ return function(t){ if(t && t.closest && t.closest('.r94-msgs, .r117-q, #r119Pop')) return false; return base.apply(this, arguments); }; })(marqIsEmptySpot);

// ================= 6) Bring footage in: the card split into shoots by the gaps in filming =================
const R119_GAP = 60*60000;
function r119Fmt(ms){ try{ return new Date(ms).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }catch(e){ return ''; } }
function r119Days(C){ const by = {}; C.G.forEach(function(g){ g.files.forEach(function(f){ const d = r107Day(f.at); (by[d] = by[d] || []).push(Object.assign({}, f, {r119Home:g.cid, r119Sid:g.sid})); }); }); Object.keys(by).forEach(function(d){ by[d].sort(function(a, b){ return a.at - b.at; }); }); return by; }
function r119Times(day){ const T = []; r90Shoots().forEach(function(s){ if(s.date!==day) return; let ev = null; try{ ev = r104Ev(s); }catch(e){} if(ev && ev.time) T.push(localTs(day, ev.time)); }); arr(state.calendar.events).forEach(function(e){ if(e.date===day && e.time && (e.linkedClient || e.isShoot)) T.push(localTs(day, e.time)); }); return T.sort(function(a, b){ return a - b; }).filter(function(t, i, A){ return !i || t - A[i - 1] > 30*60000; }); }
function r119Cut(F, n, day){
  if(F.length < 2) return [F]; if(n){ const A0 = r119Cut(F, 0, day); if(A0.length===n) return A0; } const gaps = F.slice(1).map(function(f, i){ return {i:i + 1, g:f.at - F[i].at}; }); let cuts = [];
  const T = n ? [] : r119Times(day).filter(function(t){ return t > F[0].at + 20*60000 && t < F[F.length - 1].at + 60000; });
  if(n) cuts = gaps.slice().sort(function(a, b){ return b.g - a.g; }).slice(0, Math.max(0, Math.min(n, F.length) - 1)).map(function(x){ return x.i; });
  else if(T.length) T.forEach(function(t){ const c = gaps.filter(function(x){ return x.g >= 15*60000; }).sort(function(a, b){ return Math.abs(F[a.i].at - t) - Math.abs(F[b.i].at - t); })[0]; if(c && Math.abs(F[c.i].at - t) < 3*3600000 && cuts.indexOf(c.i) < 0) cuts.push(c.i); });
  else if(r90Shoots().filter(function(x){ return x.date===day; }).length!==1) cuts = gaps.filter(function(x){ return x.g > R119_GAP; }).map(function(x){ return x.i; });
  cuts.sort(function(a, b){ return a - b; }); const out = []; let s0 = 0; cuts.concat([F.length]).forEach(function(c){ out.push(F.slice(s0, c)); s0 = c; }); return out;
}
function r119Who(day, F){
  // who it was for: the latest shoot / client event that started before this block did (an hour's grace), else the first one
  const a = F[0].at, S = r90Shoots().filter(function(s){ return s.date===day; }), T = [];
  S.forEach(function(s){ let ev = null; try{ ev = r104Ev(s); }catch(e){} T.push({t:ev && ev.time ? localTs(day, ev.time) : null, cid:s.clientId || 'me', sid:s.id}); });
  arr(state.calendar.events).forEach(function(e){ if(e.date===day && e.linkedClient && e.time && !T.some(function(x){ return x.cid===e.linkedClient; })) T.push({t:localTs(day, e.time), cid:e.linkedClient, sid:''}); });
  const timed = T.filter(function(x){ return x.t!=null; }).sort(function(x, y){ return x.t - y.t; }), before = timed.filter(function(x){ return x.t <= a + 3600000; }).pop();
  if(before) return before; if(timed[0]) return timed[0]; if(T.length===1) return T[0];
  const h = F.map(function(f){ return f.r119Home; }).filter(Boolean); return {cid:h[0] || '', sid:F[0].r119Sid || ''};
}
function r119Groups(key){
  const C = R116.cards[key]; if(!C) return []; const by = r119Days(C), out = [];
  Object.keys(by).sort().forEach(function(d){ const n = R119.split[key+'|'+d] || 0, P = r119Cut(by[d], n, d); P.forEach(function(F, i){ const w = r119Who(d, F), k = key+'|'+d+'|'+i, cid = R119.cid[k]!==undefined ? R119.cid[k] : w.cid; out.push({k:k, day:d, i:i, n:P.length, files:F, cid:cid, sid:w.sid, on:true, from:F[0].at, to:F[F.length - 1].at}); }); });
  return out;
}
r116CardHtml = function(key){
  const C = R116.cards[key]; if(!C) return ''; const name = C.dirs[0].split('/').pop(), G = r119Groups(key), n = G.reduce(function(a, g){ return a + g.files.length; }, 0), ready = G.filter(function(g){ return g.cid; });
  if(!G.length) return '<div class="r116-card"><div class="r116-ch"><b>&#128190; '+escapeHtml(name)+'</b><span>'+(C.all ? 'All '+C.all+' clips are already in your client folders &#10003;' : 'No clips on it')+'</span></div></div>';
  const days = []; G.forEach(function(g){ if(days.indexOf(g.day) < 0) days.push(g.day); });
  return '<div class="r116-card"><div class="r116-ch"><b>&#128190; '+escapeHtml(name)+'</b><span>'+n+' new clip'+(n===1 ? '' : 's')+'</span><span class="r91-sp"></span><button class="btn btn-primary btn-sm" data-action="r119BringAll" data-id="'+encodeURIComponent(key)+'"'+(ready.length ? '' : ' disabled')+'>Bring in '+(ready.length===G.length ? (G.length > 1 ? 'all' : '') : ready.length+' of '+G.length)+'</button></div>'+
    days.map(function(d){ const D = G.filter(function(g){ return g.day===d; });
      return '<div class="r119-day"><div class="r119-dh"><b>'+escapeHtml(d===todayStr() ? 'Today' : fmtDateShort(d))+'</b><span class="r91-sp"></span><span class="r119-st"><button data-action="r119Split" data-id="'+encodeURIComponent(key+'|'+d)+'|-1"'+(D.length < 2 ? ' disabled' : '')+' aria-label="Fewer shoots">&minus;</button><em>'+D.length+' shoot'+(D.length===1 ? '' : 's')+'</em><button data-action="r119Split" data-id="'+encodeURIComponent(key+'|'+d)+'|1"'+(D.length >= D.reduce(function(a, g){ return a + g.files.length; }, 0) ? ' disabled' : '')+' aria-label="More shoots">+</button></span></div>'+
        D.map(function(g){ const b = g.files.reduce(function(a, f){ return a + (f.size || 0); }, 0), s = g.sid && r90Find(g.sid);
          return '<div class="r116-day"><div class="r107-rn"><b>'+escapeHtml(r119Fmt(g.from)+(g.to - g.from > 60000 ? ' – '+r119Fmt(g.to) : ''))+'</b><span>'+g.files.length+' clip'+(g.files.length===1 ? '' : 's')+' · '+r116Sz(b)+(s && s.guide ? ' · has a shoot doc' : '')+'</span></div>'+
            '<select class="input input-sm" data-r119c="'+encodeURIComponent(g.k)+'">'+r116CliOpt(g.cid)+'</select><button class="btn btn-sm" data-action="r119Bring" data-id="'+encodeURIComponent(g.k)+'"'+(g.cid ? '' : ' disabled')+'>Bring in</button></div>'; }).join('')+'</div>'; }).join('')+'</div>';
};
ACTIONS.r119Split = function(el, e, id){ const p = String(id).split('|'), kd = decodeURIComponent(p[0]), dir = Number(p[1]), key = kd.slice(0, kd.lastIndexOf('|')), d = kd.slice(kd.lastIndexOf('|') + 1); const cur = r119Groups(key).filter(function(g){ return g.day===d; }).length; R119.split[kd] = Math.max(1, cur + dir); Object.keys(R119.cid).forEach(function(k){ if(k.indexOf(kd+'|')===0) delete R119.cid[k]; }); renderView(); };
document.addEventListener('change', function(e){ const k = e.target && e.target.getAttribute && e.target.getAttribute('data-r119c'); if(!k) return; R119.cid[decodeURIComponent(k)] = e.target.value; renderView(); });
function r119Key(k){ const p = k.split('|'); return p.slice(0, p.length - 2).join('|'); }
ACTIONS.r119Bring = function(el, e, id){ const k = decodeURIComponent(id), key = r119Key(k), g = r119Groups(key).find(function(x){ return x.k===k; }); if(g && g.cid) r116BringG(key, [g]); };
ACTIONS.r119BringAll = function(el, e, id){ const key = decodeURIComponent(id); r116BringG(key, r119Groups(key).filter(function(g){ return g.cid; })); };
r116Inbox = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string') return h; return h.replace(/<div class="r116-e">[\s\S]*?<\/div>/, '').replace('<button class="btn btn-ghost btn-sm" data-action="r107Add">', function(m){ return (h.indexOf('r116-card')<0 && h.indexOf('r107From')<0 && h.indexOf('r116-day')<0 ? '<span class="r119-chip">No card in</span>' : '')+m; }); }; })(r116Inbox);
// Shooting mode ends: bring the footage in
finishActiveMode = (function(base){ return function(){ const a = state.modes && state.modes.active, t = a && a.type; const r = base.apply(this, arguments); if(t==='shooting' && r119App()) setTimeout(function(){ showToast('Done shooting. Plug in the SD card and bring the footage in.', {icon:'&#128190;', duration:12000, actionLabel:'Bring it in', actionAction:'r119GoFoot'}); }, 600); return r; }; })(finishActiveMode);
ACTIONS.r119GoFoot = function(){ ui.view = 'content'; ui.ctTab = 'footage'; renderView(); try{ r107Cards(); }catch(e){} };

// ================= 7) Footage: a card for each client =================
function r119CliCard(c){
  const S = c.shoots.filter(function(s){ return !s.all; }), n = c.shoots.reduce(function(a, s){ return a + s.n; }, 0), left = c.shoots.reduce(function(a, s){ return a + Math.max(0, s.n - s.noted); }, 0), on = ui.r119Cl===c.id;
  const busy = R107.scan && c.shoots.some(function(s){ return s.dir===R107.scan.dir; }), last = S[0];
  return '<button class="r119-cc'+(on ? ' is-on' : '')+(!c.ok ? ' is-off' : '')+'" data-action="r119Cl" data-id="'+escapeHtml(c.id)+'"><span class="r119-cn">'+(c.id ? r98CliDot(c.id) : '')+'<b>'+escapeHtml(c.id ? r90CliName(c.id) : 'Me')+'</b></span>'+
    (!c.ok ? '<span class="r119-cs">Drive not plugged in</span>' : '<span class="r119-cs">'+S.length+' shoot day'+(S.length===1 ? '' : 's')+' · '+n+' clips</span><span class="r119-cs">'+(last ? 'Last: '+escapeHtml(r107When(last)) : 'No footage yet')+'</span>')+
    '<span class="r119-cb">'+(busy ? '<i class="is-on"></i>Scanning' : left ? '<i></i>'+left+' to scan' : n ? '<i class="is-ok"></i>All scanned' : '')+'</span></button>';
}
ACTIONS.r119Cl = function(el, e, id){ ui.r119Cl = ui.r119Cl===id ? null : id; renderView(); };
r107Html = (function(base){ return function(){
  // the client sections the app already draws (with their icons and rows) stay; only the opened client's shows, under a card per client
  let h = base.apply(this, arguments); const L = arr(R107.lib); if(!L.length) return h;
  const S = h.match(/<section class="r94-c r107-cl">[\s\S]*?<\/section>/g) || []; if(S.length!==L.length) return h;
  const at = L.findIndex(function(c){ return c.id===ui.r119Cl; }); S.forEach(function(x){ h = h.replace(x, function(){ return ''; }); });
  const grid = '<div class="r119-grid">'+L.map(r119CliCard).join('')+'</div>'+(at >= 0 ? S[at].replace('class="r94-c r107-cl"', 'class="r94-c r107-cl r119-det"') : '');
  const m = /<div class="r107-lh">[\s\S]*?<\/div>/.exec(h); if(m) return h.slice(0, m.index + m[0].length)+grid+h.slice(m.index + m[0].length);
  const e = h.lastIndexOf('</div>'); return e > 0 ? h.slice(0, e)+grid+h.slice(e) : h+grid;
}; })(r107Html);

// ================= 8) Shoot: a minimal header, one settings button =================
r97Html = (function(base){ return function(){
  const h = base.apply(this, arguments), s = typeof r97Shoot==='function' ? r97Shoot() : null; if(!s) return h;
  const t = document.createElement('template'); t.innerHTML = h; const hd = t.content.querySelector('.r98-hd'); if(!hd) return h;
  const ha = hd.querySelector('.r98-ha'); if(ha) ha.innerHTML = '<button class="r119-gear" data-action="r119ShootMenu" data-id="'+s.id+'" aria-label="Shoot settings" title="Footage, the doc, teleprompter">&#9881;&#65039;</button>';
  const p = hd.querySelector('.r116-hd'); if(p) p.remove();
  const G = s.guide, st = hd.querySelector('.r98-stats');
  if(G && st && typeof r116Clips==='function'){
    const V = G.videos, P = R116.pair[s.id], f = V.filter(function(v){ return r116Clips(s, v).length || v.rec; }).length;
    const first = st.querySelector('.r98-st'); if(first) first.outerHTML = '<div class="r98-st r119-fl"><b>'+(P ? (P.total ? P.n+'<small>/'+P.total+'</small>' : '…') : f+'<small>/'+V.length+'</small>')+'</b><span>'+(P ? 'Pairing' : 'Filmed')+'</span></div>';
  }
  return t.innerHTML;
}; })(r97Html);
ACTIONS.r119ShootMenu = function(el, e, id){
  const s = r90Find(id); if(!s) return; const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : {left:e && e.clientX || 400, bottom:e && e.clientY || 200}, G = s.guide, d = s.pair && s.pair.dir || s.footage && s.footage.dir;
  const tp = G && G.videos.some(function(x){ return arr(x.script).length; });
  ctxShow('<div class="ctx-title">'+escapeHtml(r90CliName(s.clientId))+' · '+escapeHtml(fmtDateShort(s.date))+'</div>'+
    (d ? ci('r119Finder', '&#128193; Footage in Finder', {a:s.id}) : '')+ci('r119Upload', '&#128190; '+(d ? 'Bring in more footage' : 'Bring the footage in'), {a:s.id})+SEP+
    (G ? ci('r119Doc', '&#128196; Look at / edit the doc', {a:s.id}) : '')+(tp ? ci('r119Tp', '&#127908; Teleprompter', {a:s.id}) : '')+
    (G ? SEP+ci('r119Pair', '&#128260; Match the clips to the doc again'+(s.pair && s.pair.at ? ' <small>(last: '+escapeHtml(r90Time(s.pair.at))+')</small>' : ''), {a:s.id}) : '')+SEP+ci('r119More', '&#8943; Client, date, remove…', {a:s.id}), Math.round(r.left - 180), Math.round(r.bottom + 6));
};
ctxExtra = (function(base){ return function(op, a, b){
  const A = r119App(), s = r90Find(a);
  if(op==='r119Finder'){ const d = s && (s.pair && s.pair.dir || s.footage && s.footage.dir); if(A && d) A.edReveal(d); return; }
  if(op==='r119Upload'){ if(r104App && r104App()) return ACTIONS.r104Open(null, null, a); return ACTIONS.r119GoFoot(); }
  if(op==='r119Doc') return ACTIONS.r97EditText(null, null, a);
  if(op==='r119Tp') return ACTIONS.r99Tp(null, null, a);
  if(op==='r119Pair') return ACTIONS.r116Pair(null, null, a);
  if(op==='r119More') return ACTIONS.r98ShootMenu(null, null, a);
  return base.apply(this, arguments);
}; })(ctxExtra);

Object.assign(R108_LOG, {
  mxyzthbz1umhe:['done', '4.50', 'Operator opens at login and carries on with edits, the scans you started and pairing by itself. AI edit progress: a pill with a ring next to the bell (click it for each edit), an AI editing card under the greeting on Today (and on Business), and a Studio sector in Mind view.', 'Today'],
  mxyzxm17lpwa4:['done', '4.50', '“Something else” is the last option of every question: click it and type right there.', 'Content → Studio'],
  mxyzyqncu9slb:['done', '4.50', 'What you type to Op stays when something else (a journal entry, anything) redraws the page.', 'Content → Studio'],
  mxz004nod1apg:['done', '4.50', 'Answers go to Op as just the answers (numbered when there are several), no question marks. Op’s messages can be selected and copied; the option boxes use the app’s font.', 'Content → Studio'],
  mxz01kvqz0z89:['done', '4.50', 'Scans finish: one bad answer no longer stops them. A scan you start is remembered: after the Mac turns off or a problem, it carries on by itself (3 tries a folder). Nothing is scanned unless you start it.', 'Content → Footage'],
  mxz06zdo0uy0c:['done', '4.50', 'Bring footage in: the card is split into shoots by the gaps in filming (with − / + if it guessed wrong), who it was for comes from the shoot or the calendar, then one button. Ending Shooting mode offers it.', 'Content → Footage'],
  mxz0aspkd5qwv:['done', '4.50', 'The Shoot header is just the client, date and Filmed / Shots, with one ⚙ button: footage in Finder, bring in footage, the doc, teleprompter, match the clips again.', 'Content → Shoot'],
  mxz0biqjluxvl:['done', '4.50', '“Op’s notes came back unreadable” is gone: the notes are read however they come back, and asked again once if they can’t be.', 'Content → Footage'],
  mxz0bxi9sriuj:['done', '4.50', 'Footage: a card for each client (shoot days, clips, last shoot, scanned). Click one for its days.', 'Content → Footage'],
});
