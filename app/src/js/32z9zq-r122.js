// ===================== ROUND 122: Studio, lighter and more practical =====================
// 1) Op's starting brief carries a short map of the clips; the full notes go to $OP_WORK/clips.md
// 2) The editor is told to work light (no repeated cd, no re-opening the same picture, small check images)
// 3) What each video took: minutes and plan cost, one line in Review
// 4) Done in Review opens the next video waiting, "N left"
// 5) Queue: when the line should be done
// 6) Make: switching the client drops the other client's footage
// 7) Bringing footage in: a full drive is said plainly (needs / free), waits without piling up "Not complete"
//    cards, and can go to another drive instead
const R122 = {cap:null};

// ---------- 1) the clip map ----------
function r122Said(s, n){ s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1)+'…' : s; }
function r122Map(P){
  return P.map(function(p){
    const c = p[0], l = p[1] || {}, talk = /talk/i.test(l.kind || ''), good = arr(l.good).map(function(g){ return g.in+'–'+g.out+'s'; }).join(', ');
    return '- '+c.path+' ('+(Math.round((l.dur || c.dur || 0)*10)/10)+'s, '+(l.kind || 'other')+'): '+r122Said(l.short, 160)+
      (talk && l.said ? '\n  Said: '+r122Said(l.said, 700) : '')+(good ? '\n  Good: '+good : '')+(l.bad && !/^none\.?$/i.test(l.bad) ? '\n  Bad: '+r122Said(l.bad, 120) : '');
  }).join('\n');
}
r109LogText = (function(base){ return function(P){
  const full = base.apply(this, arguments); if(!R122.cap) return full;
  const m = r122Map(arr(P)); R122.cap.full = full; R122.cap.map = m; R122.cap.n = arr(P).length;
  return '(A short map. The full notes for every clip, with what happens, every word said and what’s bad, are in $OP_WORK/clips.md: grep it for the clips you’re weighing instead of reading it whole.)\n'+m;
}; })(r109LogText);
r111First = (function(base){ return async function(j, P){
  R122.cap = {}; let t, C;
  try{ t = await base.apply(this, arguments); } finally { C = R122.cap; R122.cap = null; }
  if(typeof t!=='string' || !C || !C.map) return t;
  let ok = false; try{ const A = r109App(); if(A && A.edWriteEdit && P && P.work){ const r = await A.edWriteEdit({outDir:P.work, name:'clips.md', text:'# Op’s notes on every clip ('+C.n+')\n\n'+C.full}); ok = !r || r.ok!==false; } }catch(e){ ok = false; }
  if(!ok){ const i = t.indexOf(C.map); if(i >= 0) t = t.slice(0, i)+C.full+t.slice(i + C.map.length); t = t.replace(/\(A short map\.[^\n]*\)\n/, ''); }
  return t;
}; })(r111First);

// ---------- 2) work light ----------
const R122_LIGHT = '\n\n# Work light (his plan is shared by everything he runs)\n'+
  '- Your shell already starts in the right place: use $OP_WORK / $OP_OUT paths instead of a cd before every command.\n'+
  '- Look at each check picture once. Don’t open the same still, sheet or strip again unless you re-rendered it; keep check pictures small (a few frames, not a wall of them).\n'+
  '- Put related checks in one command (render, then qc and xmlcheck together) instead of one turn each.\n'+
  '- Don’t cat whole engine files or the whole clips.md: README.md has what you need; grep the rest.\n'+
  '- Quality comes first: this is about not repeating yourself, never about skipping a check.';
if(typeof r111Sys==='function') r111Sys = (function(base){ return function(){ const s = base.apply(this, arguments); return typeof s==='string' && s.indexOf('# Work light')<0 ? s+R122_LIGHT : s; }; })(r111Sys);

// ---------- 3) what each video took ----------
r109App = (function(base){ return function(){
  const A = base.apply(this, arguments); if(!A || typeof A.opTask!=='function') return A;
  if(R122.A!==A){
    R122.A = A; const W = Object.create(A);
    Object.defineProperty(W, 'opTask', {configurable:true, writable:true, value:async function(o){
      const t0 = Date.now(), r = await A.opTask(o);
      try{ const m = /^ed-(.+)-\d+$/.exec(String(o && o.id || '')), j = m && r94Job(m[1]); if(j){ const c = j.r122 = j.r122 || {cost:0, ms:0, n:0}; c.cost += Number(r && r.cost) || 0; c.ms += Date.now() - t0; c.n++; persist('business'); } }catch(e){}
      return r;
    }});
    R122.W = W;
  }
  return R122.W;
}; })(r109App);
function r122Took(j){
  const c = j && j.r122; if(!c || !c.n) return ''; const m = Math.max(1, Math.round(c.ms/60000));
  return (m >= 60 ? Math.floor(m/60)+' h '+(m % 60 ? (m % 60)+' min' : '') : m+' min').trim()+(c.cost ? ' · about $'+(c.cost >= 10 ? Math.round(c.cost) : (Math.round(c.cost*10)/10))+' of plan' : '');
}
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev), t = r122Took(j); if(!t || typeof h!=='string') return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; const rv = tpl.content.querySelector('.r94-rv'); if(!rv) return h;
  const nm = r94CliName(j), meta = Array.prototype.find.call(rv.querySelectorAll('span, small, em, p, div'), function(n){ return !n.children.length && n.textContent.indexOf(nm)===0 && n.textContent.length < 80; });
  if(meta){ meta.textContent = meta.textContent+' · '+t; meta.classList.add('r122-took'); } else return h;
  return tpl.innerHTML;
}; })(r94ReviewHtml);

// ---------- 4) Done opens the next one ----------
function r122RevList(){ return (typeof r120Live==='function' ? r120Live() : r94S().jobs).filter(function(j){ return j.status==='review' && (typeof r121CliOk!=='function' || r121CliOk(j)); }); }
ACTIONS.r94Approve = (function(base){ return function(el, e, id){
  const L = r122RevList(), i = L.findIndex(function(j){ return j.id===id; }), st = showToast; let r;
  showToast = function(){}; try{ r = base.apply(this, arguments); } finally { showToast = st; }
  const M = r122RevList().filter(function(j){ return j.id!==id; });
  if(M.length){ const nx = M[Math.max(0, Math.min(i, M.length - 1))]; ui.r94Seg = 'review'; ui.r94Rev = nx.id; ui.r107T = nx.id; ui.r94RevV = null; showToast('Done. '+M.length+' left to review.', {icon:'&#9989;'}); renderView(); }
  else showToast('Done. That was the last one to review.', {icon:'&#9989;'});
  return r;
}; })(ACTIONS.r94Approve);

// ---------- 5) when the line is done ----------
function r122Avg(){ let ms = 0, n = 0; r94S().jobs.forEach(function(j){ if(j.r122 && j.r122.n){ ms += j.r122.ms; n += j.r122.n; } }); return n >= 2 ? ms/n : 12*60000; }
r94QueueHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r120-qh')<0) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; const c = tpl.content.querySelector('.r120-qh > span'), n = tpl.content.querySelectorAll('.r120-ql .r94-q').length;
  if(!c || !n) return h; const end = new Date(Date.now() + n*r122Avg());
  c.innerHTML = escapeHtml(c.textContent)+'<i class="r122-eta"> · done around '+escapeHtml(fmt12Hour(nowHM(end)))+'</i>';
  return tpl.innerHTML;
}; })(r94QueueHtml);

// ---------- 6) Make: footage follows the client ----------
function r122Under(p, d){ return !!d && String(p || '').indexOf(d+'/')===0; }
function r122CliFoot(cid){
  const j = r94S().mk; if(!j || !arr(j.clips).length) return false; const own = r103Kit(cid || '').dir, P = j.clips.map(function(c){ return c.path; });
  if(own && P.every(function(p){ return r122Under(p, own); })) return false;
  const K = r94S().r103Kits || {}, me = cid || 'me', other = Object.keys(K).some(function(k){ return k!==me && K[k] && K[k].dir && K[k].dir!==own && P.some(function(p){ return r122Under(p, K[k].dir); }); });
  if(!other) return false;
  j.clips = []; j.dir = ''; j.find = ''; j.r102Lock = false; j.r102Go = false; if(typeof R93!=='undefined') R93.finds = null; persist('business'); return true;
}
document.addEventListener('change', function(e){ const t = e.target; if(!t || t.id!=='r94Cli') return; setTimeout(function(){ if(r122CliFoot(t.value)) renderView(); }, 0); });

// ---------- 7) bringing footage in: a full drive ----------
function r122Gb(b){ return Math.max(0, Math.floor((b || 0)/1e9))+' GB'; }
r121CopyOne = (function(base){ return async function(A, x){
  if(x.r122Room && Date.now() - (x.r122Room.at || 0) < 10*60000) return {ok:false, room:true, error:x.err || 'Not enough room there.'};
  let r;
  if(x.dest){
    const cid = x.cid==='me' ? '' : x.cid, nm = (r90CliName(cid) || 'Footage').replace(/[:\/\\]/g, ' ').trim(), card = x.letter || 'Card A', folder = nm+'/'+x.day+'/'+card;
    R107.imp = {label:nm+' · '+fmtDateShort(x.day)+' · '+card, i:0, n:0, bytes:0, total:0}; try{ renderView(); }catch(e){}
    r = await A.dumpStart({dest:x.dest, folder:folder, files:x.files.map(function(f){ return {path:f.path, sub:''}; })}) || {ok:false};
    const to = r.dir || x.dest+'/'+folder; let chk = null; if(!r.room) try{ chk = A.dumpVerify ? await A.dumpVerify({dir:to, files:x.files}) : null; }catch(e){}
    r = Object.assign({}, r, {to:to, card:card, chk:chk, cid:cid});
  } else r = await base.apply(this, arguments);
  if(r && (r.room || /Not enough room/i.test(r.error || ''))){ r = Object.assign({}, r, {room:true, chk:null}); x.r122Room = {at:Date.now(), need:r.need || 0, free:r.free || 0}; x.tries = -1; }
  else if(r && r.ok) delete x.r122Room;
  return r;
}; })(r121CopyOne);
// the same folder shows one card: the newest
r121Done = (function(base){ return function(){ const D = base.apply(this, arguments), seen = {}; for(let i = 0; i < D.length; i++){ const k = D[i].to || D[i].id; if(seen[k]){ D.splice(i, 1); i--; } else seen[k] = 1; } return D; }; })(r121Done);
r121QHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !h) return h;
  const Q = r121Q(), D = r121Done(), tpl = document.createElement('template'); tpl.innerHTML = h;
  tpl.content.querySelectorAll('.r121-qr').forEach(function(row, i){
    const x = Q[i]; if(!x || !x.r122Room) return; const R = x.r122Room, em = row.querySelector('em'), k = encodeURIComponent(x.k);
    row.classList.add('is-bad', 'r122-room');
    const vol = /^\/Volumes\/([^/]+)/.exec(x.dest || r103Kit(x.cid==='me' ? '' : x.cid).dir || r105S().root || '');
    if(em) em.textContent = (vol ? vol[1] : x.dest ? x.dest.split('/').pop() : 'The drive')+' is full · needs '+r122Gb(R.need)+', '+r122Gb(R.free)+' free';
    const dr = row.querySelector('[data-action="r121QDrop"]'), btn = '<button class="btn btn-sm" data-action="r122Else" data-id="'+k+'">Another drive</button><button class="btn btn-sm btn-ghost" data-action="r122Again" data-id="'+k+'">Try again</button>';
    if(dr) dr.insertAdjacentHTML('beforebegin', btn); else row.insertAdjacentHTML('beforeend', btn);
  });
  tpl.content.querySelectorAll('.r121-ck').forEach(function(card, i){
    const d = D[i]; if(!d || !d.dst || d.dst.n) return; const b = card.querySelectorAll('.r121-cg > div b')[1]; if(b) b.textContent = 'Nothing yet';
  });
  return tpl.innerHTML;
}; })(r121QHtml);
function r122QItem(id){ return r121Q().find(function(q){ return q.k===decodeURIComponent(id); }); }
ACTIONS.r122Again = function(el, e, id){ const x = r122QItem(id); if(!x) return; if(x.r122Room) x.r122Room.at = 0; delete x.wait; x.tries = 0; persist('business'); r121RunQ(); renderView(); };
ACTIONS.r122Else = async function(el, e, id){
  const x = r122QItem(id), A = r107App(); if(!x || !A || !A.dumpPickDest) return; const d = await A.dumpPickDest(); if(!d) return;
  x.dest = d; if(x.r122Room) x.r122Room.at = 0; delete x.wait; x.tries = 0; persist('business'); showToast('It goes to '+d.split('/').pop()+' now. Nothing on the card is touched.', {icon:'&#128190;'}); r121RunQ(); renderView();
};
// once: what a full drive left behind (empty "Not complete" cards, a "trying again" that can't work)
function r122Fix(){
  try{
    if(!state.business) return; const S = r94S(); if(S.r122Fix) return; S.r122Fix = 1; const Q = r121Q();
    Q.forEach(function(x){ if(/Not enough room/i.test(x.err || '') && !x.r122Room){ x.r122Room = {at:x.waitAt || Date.now(), need:x.files.reduce(function(a, f){ return a + (f.size || 0); }, 0), free:0}; x.tries = 0; } });
    const D = r121Done(); for(let i = D.length - 1; i >= 0; i--){ const d = D[i]; if(!d.ok && d.dst && !d.dst.n && Q.some(function(x){ return x.r122Room && x.cid===d.cid && x.day===d.day; })) D.splice(i, 1); }
    persist('business');
  }catch(e){}
}
setTimeout(r122Fix, 0);
