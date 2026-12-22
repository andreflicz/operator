// ============ ROUND 116 ============
// Andre (chat, 12/21): "on the phone we cant pick a video from the doc and edit it. The app should also be able to look at
// the doc and pair it with the video it goes with automatically. Start doing that for video files already downloaded."
// "the app should also auto-edit once the internet is back on." "If we pair a doc / shoot day with the clips it should also
// be able to automatically tell what we have or have not recorded… revamp the uploading footage section, a click of a
// button and we can upload all the video footage from a certain day to our hard drive / client files."
// App updates 12/21 8:28 PM + 8:30 PM: messages sent while the automatic v2 is being made go into it, all at once.
// His answers: pair only (he picks what to edit); the phone gets its own Videos tab in Edit; edits wait for the internet.

const R116 = {pair:{}, q:[], busy:false, off:false, cards:{}, looking:{}, open:{}};
function r116App(){ return typeof r94App==='function' ? r94App() : null; }
function r116Sleep(ms){ return new Promise(function(r){ const t = setTimeout(r, ms); window.addEventListener('online', function f(){ clearTimeout(t); window.removeEventListener('online', f); setTimeout(r, 1500); }); }); }

// ================= 1) no internet: edits wait, then go by themselves =================
const R116_NET = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|EHOSTUNREACH|network|internet|connection error|fetch failed|getaddrinfo|socket hang up|offline|unable to connect|could not connect|couldn.t connect|dns/i;
async function r116Up(){ if(navigator.onLine===false) return false; const A = r116App(); if(!A || !A.netUp) return true; try{ return !!(await A.netUp()); }catch(e){ return true; } }
async function r116WaitNet(j){
  R116.off = true; j.r116Net = 1; r94Set(j, 'Waiting for internet · it carries on by itself', j.prog || 0); persist('business');
  for(;;){ await r116Sleep(20000); if(j.cancel || j.r112Halt) throw new Error('Stopped'); if(await r116Up()) break; }
  R116.off = false; delete j.r116Net; r94Set(j, 'Internet’s back · carrying on', j.prog || 0);
}
// before a video starts: no internet = it waits in line, showing why
r94Run = (function(base){ return async function(j){ if(!(await r116Up())) await r116WaitNet(j); return base.apply(this, arguments); }; })(r94Run);
// an edit the internet cut off picks up where it was, once it's back (with what he'd said, again)
r109Edit = (function(base){ return async function(j){
  for(let k = 0; ; k++){
    const at0 = j.r109At;
    try{ return await base.apply(this, arguments); }
    catch(e){
      const msg = String(e && e.message || e);
      if(j.cancel || j.r112Halt || /^Stopped/.test(msg) || k >= 40) throw e;
      const up = await r116Up(); if(up && !R116_NET.test(msg)) throw e;
      if(up){ if(k >= 3) throw e; r94Set(j, 'The connection dropped · trying again', j.prog || 0); await r116Sleep(20000); } else await r116WaitNet(j);
      if(at0 != null) j.r109At = at0;
    }
  }
}; })(r109Edit);
// edits that stopped on "no internet" before this version: back in line when it's there
async function r116Revive(){
  const L = r94S().jobs.filter(function(j){ return !j.drop && j.status==='failed' && R116_NET.test(String(j.err || '')); }); if(!L.length || !(await r116Up())) return 0;
  L.forEach(function(j){ j.status = 'queued'; j.err = ''; j.prog = 0; j.stage = R94_STAGE.queued; r94Push(j, 'op', 'The internet’s back, so I’m carrying on.'); });
  persist('business'); setTimeout(r94Work, 100); try{ renderView(); }catch(e){} return L.length;
}
window.addEventListener('online', function(){ R116.off = false; setTimeout(function(){ r116Revive().catch(function(){}); try{ r94Work(); }catch(e){} }, 3000); });
setTimeout(function(){ if(r116App()) r116Revive().catch(function(){}); }, 6000);
setInterval(function(){ if(r116App() && r94S().jobs.some(function(j){ return j.status==='failed' && R116_NET.test(String(j.err || '')); })) r116Revive().catch(function(){}); }, 60000);

// ================= 2) messages while Op is making a version go into that version, all at once =================
function r116New(j){ const since = Math.max(j.r109At || 0, j.r116Seen || 0); return arr(j.chat).filter(function(m){ return m.who==='me' && (m.at || 0) > since; }); }
function r116Took(j, N){ const last = N.reduce(function(a, m){ return Math.max(a, m.at || 0); }, 0); j.r116Seen = last; j.r109At = Math.max(j.r109At || 0, last); j.r107At = Math.max(j.r107At || 0, last); N.forEach(function(m){ m.r116 = 1; }); persist('business'); }
function r116List(N){ return N.map(function(m, i){ return (N.length > 1 ? (i + 1)+'. ' : '')+String(m.text || '').trim(); }).join('\n'); }
r109Tool = (function(base){ return async function(q){
  q = q || {}; const j = r94Job(q.job), N = j && typeof r112Working==='function' && r112Working(j) ? r116New(j) : [];
  if(N.length && String(q.tool)==='deliver'){
    r116Took(j, N); r94Set(j, 'Op got your message'+(N.length > 1 ? 's' : '')+' · putting '+(N.length > 1 ? 'them' : 'it')+' in this version', j.prog || 0);
    return {text:'Not delivered yet. While you were working he sent '+(N.length > 1 ? 'these notes' : 'this')+':\n'+r116List(N)+'\n\nPut '+(N.length > 1 ? 'all of them' : 'it')+' into this version now (together, in one version, not one version each), render, check it, then deliver.'};
  }
  const r = await base.apply(this, arguments);
  if(N.length){
    r116Took(j, N); r94Set(j, 'Op got your message'+(N.length > 1 ? 's' : '')+' · putting '+(N.length > 1 ? 'them' : 'it')+' in this version', j.prog || 0);
    const add = '\n\n---\nNEW FROM HIM, sent while you were working. Put all of this into the version you’re making now, before you deliver (one version with everything):\n'+r116List(N);
    if(r && typeof r==='object'){ r.text = String(r.text || '')+add; return r; } return {text:String(r || '')+add};
  }
  return r;
}; })(r109Tool);
window.r109Tool = r109Tool;
// several notes sent while he worked: once each in the next turn (not once each and then again all together)
r109Next = (function(base){ return function(j){
  const red = j.redo; if(!red) return base.apply(this, arguments);
  const since = j.r109At || 0, M = arr(j.chat).filter(function(m){ return m.who==='me' && m.at > since; }).map(function(m){ return m.text; });
  if(M.length && M.join('\n')===red){ j.redo = ''; try{ return base.apply(this, arguments); } finally { j.redo = red; } }
  return base.apply(this, arguments);
}; })(r109Next);

// ================= 3) the shoot doc ↔ the clips: paired by what's said in them =================
function r116Words(t){ return String(t || '').toLowerCase().replace(/[’‘]/g, "'").match(/[a-z0-9']+/g) || []; }
function r116Tri(w){ const S = new Set(); for(let i = 0; i + 2 < w.length; i++) S.add(w[i]+' '+w[i + 1]+' '+w[i + 2]); return S; }
function r116VText(v){ return [v.title].concat(arr(v.script), arr(v.prompts).map(function(p){ return p.t; })).join(' . '); }
function r116Base(p){ return String(p || '').split('/').pop(); }
function r116Kit(s){ return r103Kit(s.clientId || ''); }
async function r116Dir(s){
  const A = r116App(); if(!A || !s) return '';
  const has = async function(d){ try{ return arr(await A.ftFiles({dir:d})).some(function(f){ return ED_VID_RE.test(f.path); }) ? d : ''; }catch(e){ return ''; } };
  if(s.footage && s.footage.dir){ const d = await has(s.footage.dir); if(d) return d; }
  const K = r116Kit(s); if(!K.dir || !A.ftDay) return '';
  let n = ''; try{ n = await A.ftDay({dir:K.dir, day:s.date}); }catch(e){} return n ? has(K.dir+'/'+n) : '';
}
const ED_VID_RE = /\.(mp4|mov|m4v|mxf|avi|mts)$/i;
function r116IsB(f){ return /\/B-?roll\//i.test(f.path) || /^B-?roll/i.test(String(f.note || '')); }
function r116Add(by, vid, c){ (by[vid] = by[vid] || []).push(c); }
// the ones the words can't settle (no script, an interview, a game): Op reads how each clip starts
async function r116Ask(s, left, by){
  const V = s.guide.videos; if(!left.length || !V.length) return [];
  const ids = arr(await aiModels()), model = ids.indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
  const vt = V.map(function(v){ const L = arr(v.script).slice(0, 2).concat(arr(v.prompts).slice(0, 3).map(function(p){ return p.t; })); return '- '+v.id+': '+v.title+(v.type ? ' ['+v.type+']' : '')+(L.length ? ' — '+L.join(' / ').slice(0, 260) : ''); }).join('\n');
  const ct = left.map(function(c){ const w = c.raw; return '- '+c.f.name+(c.f.note ? ' (seen: '+String(c.f.note).slice(0, 140)+')' : '')+': "'+w.slice(0, 70).join(' ')+(w.length > 95 ? ' … '+w.slice(-25).join(' ') : w.length > 70 ? ' '+w.slice(70).join(' ') : '')+'"'; }).join('\n');
  const res = await aiCall({model:model, max_tokens:2000, messages:[{role:'user', content:'A shoot day: the videos planned in the shoot doc, and the clips filmed that day that talk (with how each starts and ends). Say which video each clip was filmed for. A clip can be a take of one video only. Small talk, set-up, phone calls or a clip that fits nothing = "none". Only pair when the words or what’s seen clearly fit.\n\nThe videos:\n'+vt+'\n\nThe clips:\n'+ct+'\n\nAnswer with JSON only: {"pairs":[{"clip":"C1234.MP4","video":"<video id or none>"}]}'}]});
  if(!res || !res.ok) throw new Error((res && res.j && res.j.error && res.j.error.message) || 'no answer');
  const t = aiText(res.j); let J = null; try{ J = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }catch(e){ return []; }
  const got = []; arr(J && J.pairs).forEach(function(p){ const c = left.find(function(x){ return x.f.name===p.clip; }), v = V.find(function(x){ return x.id===p.video; }); if(c && v){ r116Add(by, v.id, {p:c.f.path, n:c.f.name, by:'op', at:c.f.at}); got.push(c); } });
  return got;
}
async function r116Pair(sid){
  const s = r90Find(sid), A = r116App(); if(!s || !s.guide || !A || !A.edTranscribe) return false;
  const P = R116.pair[sid] = {n:0, total:0, step:'Finding the clips'}; r116Paint();
  try{
    const dir = await r116Dir(s); if(!dir){ s.pair = {at:Date.now(), none:1}; persist('business'); return false; }
    const F = arr(await A.ftFiles({dir:dir})).filter(function(f){ return ED_VID_RE.test(f.path); }), talk = F.filter(function(f){ return !r116IsB(f); });
    P.total = talk.length; P.step = 'Listening to the clips'; r116Paint();
    const T = [];
    for(const f of talk){ let w = []; try{ const t = await A.edTranscribe({file:f.path}); w = arr(t && t.words).map(function(x){ return x.w; }); }catch(e){} const raw = String(w.join(' ')).split(/\s+/).filter(Boolean); T.push({f:f, raw:raw, w:r116Words(raw.join(' '))}); P.n++; if(P.n % 3===0) r116Paint(); }
    const V = s.guide.videos.map(function(v){ return {v:v, t:r116Tri(r116Words(r116VText(v)))}; }), by = {}, left = [];
    T.forEach(function(c){
      if(c.w.length < 25) return; const ct = r116Tri(c.w);
      const sc = V.map(function(x){ let n = 0; x.t.forEach(function(k){ if(ct.has(k)) n++; }); return [n, x.v]; }).sort(function(a, b){ return b[0] - a[0]; });
      if(sc[0] && sc[0][0] >= 6 && sc[0][0] >= 3*(sc[1] ? sc[1][0] : 0)) r116Add(by, sc[0][1].id, {p:c.f.path, n:c.f.name, by:'words', sc:sc[0][0], at:c.f.at}); else left.push(c);
    });
    let asked = !left.length, err = '';
    if(left.length){ P.step = 'Op is reading the rest'; r116Paint(); if(await r116Up()){ try{ await r116Ask(s, left, by); asked = true; }catch(e){ err = String(e && e.message || e).slice(0, 160); } } else err = 'no internet'; }
    Object.keys(by).forEach(function(k){ by[k].sort(function(a, b){ return (a.at || 0) - (b.at || 0) || a.n.localeCompare(b.n, undefined, {numeric:true}); }); });
    s.pair = {dir:dir, at:Date.now(), n:F.length, talk:talk.length, by:by, asked:asked, err:err};
    r116Rec(s); persist('business'); return true;
  } finally { delete R116.pair[sid]; r116Paint(); }
}
// what was filmed: every video with clips is ticked (from when its first take was shot); his own ticks stay as they are
function r116Rec(s){
  if(!s.pair || !s.pair.by || typeof r97Sync!=='function') return; r97Sync(s);
  s.guide.videos.forEach(function(gv){
    const C = arr(s.pair.by[gv.id]); if(!C.length || gv.rec) return;
    const v = arr(s.videos).find(function(x){ return x.id===gv.r90Id; }); if(!v) return;
    v.rec = C[0].at || new Date(s.date+'T12:00:00').getTime(); v.r116 = 1; gv.rec = true; gv.r116 = 1;
  });
}
function r116Clips(s, v){ return s && s.pair && s.pair.by ? arr(s.pair.by[v.id]) : []; }
function r116St(s, v){
  const j = v.job && r94Job(v.job);
  if(j && !j.drop){ if(j.status==='review') return ['Ready to review', 'new']; if(j.status==='done') return ['Edited', 'ok']; if(j.status==='waiting') return ['Op has a question', 'ask']; if(j.status==='failed') return ['Stopped', 'bad']; return [j.r116Net ? 'Waiting for internet' : 'Editing', 'on']; }
  const C = r116Clips(s, v); if(C.length) return ['Filmed · '+C.length+' take'+(C.length===1 ? '' : 's'), 'ok'];
  if(s.pair && !s.pair.none && s.pair.asked) return [v.rec ? 'Ticked · not found in the clips' : 'Not filmed', 'no'];
  if(s.pair && !s.pair.none) return [v.rec ? 'Recorded' : 'Not matched yet', ''];
  return [v.rec ? 'Recorded' : '', ''];
}
// the queue: one shoot at a time, in the background
function r116Queue(sid){ if(R116.q.indexOf(sid) < 0 && !R116.pair[sid]) R116.q.push(sid); r116Next(); }
async function r116Next(){ if(R116.busy) return; const sid = R116.q.shift(); if(!sid) return; R116.busy = true; try{ await r116Pair(sid); }catch(e){} finally { R116.busy = false; } setTimeout(r116Next, 300); }
function r116Shoots(){ const lo = addDays(todayStr(), -60), hi = todayStr(); return r90Shoots().filter(function(s){ return s.guide && arr(s.guide.videos).length && s.date >= lo && s.date <= hi; }).sort(function(a, b){ return a.date > b.date ? -1 : 1; }); }
// footage already on the drive: every shoot with a doc gets paired once (and again when more clips come in)
async function r116Catch(){
  const A = r116App(); if(!A || !A.edTranscribe) return;
  for(const s of r116Shoots()){
    if(s.pair && !s.pair.none && s.pair.asked){ if(Date.now() - (s.pair.chk || 0) < 6*3600000) continue; s.pair.chk = Date.now(); try{ const n = arr(await A.ftFiles({dir:s.pair.dir})).filter(function(f){ return ED_VID_RE.test(f.path); }).length; if(n===s.pair.n) continue; }catch(e){ continue; } }
    else if(s.pair && s.pair.none && Date.now() - s.pair.at < 3600000) continue;
    r116Queue(s.id);
  }
}
setTimeout(function(){ r116Catch().catch(function(){}); }, 20000);
setInterval(function(){ r116Catch().catch(function(){}); }, 30*60000);
// scanned or brought in: its shoot gets paired straight after
r107ScanRun = (function(base){ return async function(){
  const x = !R107.scan && R107.scanQ[0]; const r = await base.apply(this, arguments);
  if(x && x.dir) r116Shoots().forEach(function(s){ if((s.pair && s.pair.dir===x.dir) || (s.footage && s.footage.dir===x.dir) || x.dir.split('/').pop()===s.date || r116Kit(s).dir===x.dir.slice(0, x.dir.lastIndexOf('/'))){ s.pair = s.pair ? Object.assign(s.pair, {chk:0, n:-1}) : null; r116Queue(s.id); } });
  return r;
}; })(r107ScanRun);
let R116_PT = null;
function r116Paint(){ clearTimeout(R116_PT); R116_PT = setTimeout(function(){ try{ if(ui.view==='content' && (ui.ctTab==='shoot' || ui.ctTab==='footage')) renderView(); }catch(e){} }, 250); }

// ---- an edit for one doc video, with its own clips (and the day's B-roll) ----
function r116Edit(sid, vid, note){
  const F = r97Find(sid, vid); if(!F.v) return null; const s = F.s, v = F.v;
  const o = v.job && r94Job(v.job); if(o && !o.drop){ if(note && String(note).trim()){ r94Push(o, 'me', String(note).trim()); if(['review', 'done', 'waiting', 'failed'].indexOf(o.status) >= 0) r107Again(o, undefined, String(note).trim()); persist('business'); } return {j:o, old:true}; }
  const j = r97DoEdit(sid, vid); if(!j) return null;
  j.r98Vid = vid; j.r98From = sid+'|'+vid; if(typeof r98Brief==='function') try{ j.brief = r98Brief(s, v); }catch(e){}
  const C = r116Clips(s, v), d = s.pair && s.pair.dir;
  if(C.length) j.brief += '\n\nIts clips (matched by what he says in them): '+C.map(function(c){ return c.n; }).join(', ')+'. The rest of the day’s clips are there for B-roll.';
  if(note && String(note).trim()){ j.brief += '\n\nHis note for this one: '+String(note).trim(); r94Push(j, 'me', String(note).trim()); }
  if(d){
    const on = {}; C.forEach(function(c){ on[c.p] = 1; });
    const A = r116App(); j.dir = d;
    j.clips = C.map(function(c){ return {path:c.p, name:c.n, dur:0, on:true}; });
    if(A) A.ftFiles({dir:d}).then(function(L){ const B = arr(L).filter(function(f){ return ED_VID_RE.test(f.path) && !on[f.path]; }); B.sort(function(a, b){ return r116IsB(b) - r116IsB(a); }); B.slice(0, Math.max(0, 80 - j.clips.length)).forEach(function(f){ j.clips.push({path:f.path, name:f.name, dur:0, on:r116IsB(f)}); }); persist('business'); }).catch(function(){});
  }
  persist('business'); return {j:j, old:false};
}

// ---- the Mac: Shoot tab shows what's filmed, with the clips, and Edit it ----
function r116Line(s, v){
  const C = r116Clips(s, v), st = r116St(s, v), j = v.job && r94Job(v.job);
  const clips = C.length ? '<div class="r116-cl">'+C.map(function(c){ return '<button class="r116-c" data-action="r116Clip" data-id="'+encodeURIComponent(c.p)+'" title="'+(c.by==='op' ? 'Op paired it' : 'Paired by what’s said')+'">&#127902;&#65039; '+escapeHtml(c.n)+'</button>'; }).join('')+'</div>' : '';
  return '<div class="r116-ln"><div class="r116-lt"><span class="r116-st is-'+st[1]+'">'+escapeHtml(st[0] || 'Not paired yet')+'</span>'+clips+'</div>'+
    (j && !j.drop ? '<button class="btn btn-ghost btn-sm" data-action="r116Open" data-id="'+j.id+'">Open the edit</button>' : '<button class="btn btn-primary btn-sm" data-action="r116Ed" data-id="'+s.id+'|'+v.id+'"'+(C.length || v.rec ? '' : ' title="No clips found for it yet. Op will look through the day."')+'>Edit it</button>')+'</div>';
}
function r116Head(s){
  const P = R116.pair[s.id], q = R116.q.indexOf(s.id) >= 0, V = s.guide.videos, f = V.filter(function(v){ return r116Clips(s, v).length; }).length;
  if(P) return '<div class="r116-hd">'+r101Load(P.step+(P.total ? ' · '+P.n+' of '+P.total : ''))+'</div>';
  if(q) return '<div class="r116-hd"><span>Pairing the clips next</span></div>';
  if(!s.pair) return '<div class="r116-hd"><span>Not paired with the clips yet</span><button class="r94-lnk" data-action="r116Pair" data-id="'+s.id+'">Pair now</button></div>';
  if(s.pair.none) return '<div class="r116-hd"><span>No footage for this day on the drive yet</span><button class="r94-lnk" data-action="r116Pair" data-id="'+s.id+'">Look again</button></div>';
  return '<div class="r116-hd"><span>&#127902;&#65039; '+f+' of '+V.length+' filmed · '+escapeHtml(r116Base(s.pair.dir))+' · '+s.pair.n+' clips'+(s.pair.err ? ' · Op couldn’t read the rest ('+escapeHtml(s.pair.err)+')' : '')+'</span><button class="r94-lnk" data-action="r116Pair" data-id="'+s.id+'">Pair again</button></div>';
}
r97Html = (function(base){ return function(){
  const h = base.apply(this, arguments), s = typeof r97Shoot==='function' ? r97Shoot() : null; if(!s || !s.guide || !r116App()) return h;
  const t = document.createElement('template'); t.innerHTML = h;
  t.content.querySelectorAll('.r98-vr[data-id]').forEach(function(b){ const p = b.getAttribute('data-id').split('|'), v = s.guide.videos.find(function(x){ return x.id===p[1]; }); if(!v) return; b.setAttribute('data-r116v', p[0]+'|'+p[1]); const st = r116St(s, v); if(st[0]){ const sp = b.querySelector('div > span'); if(sp) sp.insertAdjacentHTML('afterend', '<i class="r116-st is-'+st[1]+'">'+escapeHtml(st[0])+'</i>'); } });
  const d = t.content.querySelector('.r98-vd'), on = t.content.querySelector('.r98-vr.is-on'), k = on && on.getAttribute('data-id').split('|'), v = k && s.guide.videos.find(function(x){ return x.id===k[1]; });
  if(d && v){ d.setAttribute('data-r116v', s.id+'|'+v.id); const vh = d.querySelector('.r98-vh'); if(vh) vh.insertAdjacentHTML('afterend', r116Line(s, v)); const jl = d.querySelector('.r98-jl, .r98-job'); if(jl) jl.remove(); }
  const hd = t.content.querySelector('.r98-hd'); if(hd) hd.insertAdjacentHTML('beforeend', r116Head(s));
  return t.innerHTML;
}; })(r97Html);
ACTIONS.r116Pair = function(el, e, id){ const s = r90Find(id); if(!s) return; if(s.pair) s.pair.chk = 0; r116Queue(id); playTick(); renderView(); };
ACTIONS.r116Ed = function(el, e, id){ const p = String(id).split('|'), r = r116Edit(p[0], p[1]); if(!r) return; playTick(); showToast(r.old ? 'It’s already being edited.' : 'Op’s on it: “'+r.j.title+'”'+(r116Clips(r90Find(p[0]), {id:p[1]}).length ? ' with its own clips.' : '. He finds the clips in the day.'), {icon:'&#10024;'}); renderView(); };
ACTIONS.r116Open = function(el, e, id){ const j = r94Job(id); if(!j) return; ui.view = 'content'; ui.ctTab = 'studio'; ui.r107T = j.id; ui.r94Seg = typeof r107Seg==='function' ? r107Seg(j) : 'queue'; if(ui.r94Seg==='review') ui.r94Rev = j.id; renderView(); };
ACTIONS.r116Clip = function(el, e, id){ const A = r116App(); if(A && A.edReveal) A.edReveal(decodeURIComponent(id)); };
// right-click a doc video
document.addEventListener('contextmenu', function(e){
  if(e.defaultPrevented || e.altKey) return; const t = e.target; if(!t || !t.closest || t.closest('input, textarea, select, .ctx-menu, video')) return;
  const el = t.closest('[data-r116v]'); if(!el) return; const p = el.getAttribute('data-r116v').split('|'), F = r97Find(p[0], p[1]); if(!F.v) return;
  e.preventDefault(); const s = F.s, v = F.v, C = r116Clips(s, v), j = v.job && r94Job(v.job), key = s.id+'|'+v.id;
  ctxShow('<div class="ctx-title">'+escapeHtml(v.title)+'</div>'+(j && !j.drop ? ci('r116OpenC', '&#127916; Open the edit', {a:j.id}) : ci('r116EdC', '&#10024; Edit it', {a:key}))+
    (C.length ? ci('r116ShowC', '&#128193; Show its clips in Finder', {a:key}) : '')+ci('r116RecC', v.rec ? '&#8617;&#65039; Mark not filmed' : '&#10003; Mark filmed', {a:key})+SEP+ci('r116PairC', '&#128260; Pair the day’s clips again', {a:s.id}), e.clientX, e.clientY);
});
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r116EdC') return ACTIONS.r116Ed(null, null, a);
  if(op==='r116OpenC') return ACTIONS.r116Open(null, null, a);
  if(op==='r116PairC') return ACTIONS.r116Pair(null, null, a);
  if(op==='r116ShowC'){ const p = String(a).split('|'), F = r97Find(p[0], p[1]), C = F.v ? r116Clips(F.s, F.v) : [], A = r116App(); if(A && C[0]) A.edReveal(C[0].p); return; }
  if(op==='r116RecC'){ const p = String(a).split('|'); if(typeof r97DoRec==='function' && r97DoRec(p[0], p[1])){ playTick(); renderView(); } return; }
  return base.apply(this, arguments);
}; })(ctxExtra);

// ---- the phone: its own Videos tab in Edit ----
function r116Phone(){
  return {shoots:r116Shoots().slice(0, 8).map(function(s){
    const P = R116.pair[s.id], V = s.guide.videos;
    return {id:s.id, client:r90CliName(s.clientId), day:s.date===todayStr() ? 'Today' : fmtDateShort(s.date), date:s.date,
      pairing:P ? {step:P.step, n:P.n, total:P.total} : R116.q.indexOf(s.id) >= 0 ? {step:'Next in line', n:0, total:0} : null,
      paired:!!(s.pair && !s.pair.none), none:!!(s.pair && s.pair.none), folder:s.pair && s.pair.dir ? r116Base(s.pair.dir) : '', filmed:V.filter(function(v){ return r116Clips(s, v).length || v.rec; }).length,
      vids:V.map(function(v){ const st = r116St(s, v), j = v.job && r94Job(v.job); return {id:v.id, title:v.title, type:v.type || '', len:v.len || '', st:st[0], c:st[1], rec:!!v.rec,
        clips:r116Clips(s, v).map(function(c){ return c.n; }), lines:arr(v.script).slice(0, 3).concat(arr(v.prompts).slice(0, 3).map(function(p){ return p.t; })).slice(0, 4), notes:String(v.notes || '').slice(0, 300), job:j && !j.drop ? j.id : ''}; })};
  })};
}
r72PhoneCall = (function(base){ return function(name, a){
  a = a || {};
  if(name==='docVids') return r116Phone();
  if(name==='docPair'){ const s = r90Find(a.sid); if(!s) return {ok:false, say:'That shoot isn’t there anymore.'}; if(s.pair) s.pair.chk = 0; r116Queue(s.id); return {ok:true, say:'Pairing the clips on the Mac.'}; }
  if(name==='docEdit'){ const r = r116Edit(a.sid, a.vid, a.note); try{ renderView(); }catch(e){} return r ? {ok:true, job:r.j.id, old:r.old, say:r.old ? (a.note ? 'Sent to Op.' : 'It’s already being edited.') : 'In the queue: '+r.j.title} : {ok:false, say:'That video isn’t in the doc anymore.'}; }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

// ================= 4) Footage: a card's days, one button each =================
function r116Sz(b){ return typeof r107Sz==='function' ? r107Sz(b) : Math.round(b/1e9)+' GB'; }
r107Look = async function(dirs, quiet){
  const A = r107App(); if(!A || !r105S().root){ if(!quiet){ ui.ctTab = 'footage'; showToast('First pick the folder that holds all your clients.', {icon:'&#128193;'}); renderView(); } return null; }
  const key = dirs.join('|'); if(R107.imp || R116.looking[key]) return null; R116.looking[key] = 1; R107.looking = true; if(!quiet) renderView();
  let r = null; try{ r = await A.ftNew({dirs:dirs, root:r105S().root}); }catch(e){} R107.looking = false; delete R116.looking[key];
  const G = r107Groups(arr(r && r.files)), n = G.reduce(function(a, g){ return a + g.files.length; }, 0), all = arr(r && r.files).filter(function(f){ return f.video; }).length;
  R116.cards[key] = {dirs:dirs, G:G, all:all, at:Date.now()};
  if(quiet && n && !r107S().no[key+'|'+n]) try{ new Notification('New footage on '+dirs[0].split('/').pop(), {body:n+' clips from '+G.length+' day'+(G.length===1 ? '' : 's')+'. Open Operator → Footage to bring them in.'}); }catch(e){}
  if(!quiet){ ui.view = 'content'; ui.ctTab = 'footage'; } try{ renderView(); }catch(e){} return G;
};
function r116CliOpt(sel){ return '<option value="">Whose is it?</option>'+r94Clients().map(function(c){ return '<option value="'+c.id+'"'+(sel===c.id ? ' selected' : '')+'>'+escapeHtml(r90CliName(c.id))+'</option>'; }).join('')+'<option value="me"'+(sel==='me' ? ' selected' : '')+'>Me</option>'; }
function r116CardHtml(key){
  const C = R116.cards[key]; if(!C) return ''; const name = C.dirs[0].split('/').pop(), G = C.G, n = G.reduce(function(a, g){ return a + g.files.length; }, 0), ready = G.filter(function(g){ return g.cid; });
  if(!G.length) return '<div class="r116-card"><div class="r116-ch"><b>&#128190; '+escapeHtml(name)+'</b><span>'+(C.all ? 'All '+C.all+' clips are already in your client folders &#10003;' : 'No clips on it')+'</span></div></div>';
  return '<div class="r116-card"><div class="r116-ch"><b>&#128190; '+escapeHtml(name)+'</b><span>'+n+' new clip'+(n===1 ? '' : 's')+' · '+G.length+' day'+(G.length===1 ? '' : 's')+'</span><span class="r91-sp"></span>'+(G.length > 1 ? '<button class="btn btn-primary btn-sm" data-action="r116BringAll" data-id="'+encodeURIComponent(key)+'"'+(ready.length ? '' : ' disabled')+'>Bring in all'+(ready.length < G.length ? ' ('+ready.length+')' : '')+'</button>' : '')+'</div>'+
    G.map(function(g, i){ const b = g.files.reduce(function(a, f){ return a + (f.size || 0); }, 0), s = g.sid && r90Find(g.sid), to = g.cid ? (g.cid==='me' ? 'Me' : r90CliName(g.cid)) : '';
      return '<div class="r116-day"><div class="r107-rn"><b>'+escapeHtml(fmtDateShort(g.day))+'</b><span>'+g.files.length+' clip'+(g.files.length===1 ? '' : 's')+' · '+r116Sz(b)+(g.had ? ' · '+g.had+' already in' : '')+(s && s.guide ? ' · has a shoot doc' : '')+'</span></div>'+
        '<select class="input input-sm" data-r116c="'+encodeURIComponent(key)+'|'+i+'">'+r116CliOpt(g.cid)+'</select><button class="btn btn-sm'+(G.length===1 ? ' btn-primary' : '')+'" data-action="r116Bring" data-id="'+encodeURIComponent(key)+'|'+i+'"'+(g.cid ? '' : ' disabled')+' title="'+(to ? 'Copies them into '+escapeHtml(to)+'’s folder, then scans and pairs them' : 'Pick whose it is')+'">Bring in</button></div>'; }).join('')+'</div>';
}
function r116Inbox(){
  const P = R107.imp; if(P) return null;
  const keys = Object.keys(R107.seen || {}).filter(function(p){ return R116.cards[p]; }).concat(Object.keys(R116.cards).filter(function(k){ return !(R107.seen || {})[k] && Date.now() - R116.cards[k].at < 3600000 && !/^\/Volumes\/[^/]+$/.test(k); }));
  const looking = Object.keys(R116.looking).length;
  const cards = (R107.seen ? Object.keys(R107.seen) : []).filter(function(p){ return !R116.cards[p] && !R116.looking[p]; }).map(function(p){ return '<button class="btn btn-sm" data-action="r107From" data-id="'+encodeURIComponent(p)+'">&#128190; '+escapeHtml(p.split('/').pop())+'</button>'; }).join('');
  return '<section class="r94-c r107-add r116-in" data-r107-drop="1"><div class="r94-sh"><h3>Bring footage in</h3><span class="r91-sp"></span>'+cards+'<button class="btn btn-ghost btn-sm" data-action="r107Add">Pick a folder</button></div>'+
    (looking ? '<div class="r116-day">'+r101Load('Looking at the clips')+'</div>' : '')+keys.map(r116CardHtml).join('')+
    (!keys.length && !looking ? '<div class="r116-e">Plug in a card (or drop a folder here). Its days show up here, with whose they are. One button copies a day into their folder, then it’s scanned and paired with the shoot doc.</div>' : '')+'</section>';
}
r107Html = (function(base){ return function(){
  const h = base.apply(this, arguments), I = r116Inbox(); if(!I) return h;
  return h.replace(/<section class="r94-c r107-add" data-r107-drop="1">[\s\S]*?<\/section>/, function(){ return I; });
}; })(r107Html);
// a card that shows up is looked at by itself
setInterval(function(){ try{ if(!r107App() || !r105S().root || R107.imp) return; Object.keys(R107.seen || {}).forEach(function(p){ if(!R116.cards[p] && !R116.looking[p]) r107Look([p], true); }); Object.keys(R116.cards).forEach(function(k){ if(/^\/Volumes\/[^/]+$/.test(k) && !(R107.seen || {})[k]) delete R116.cards[k]; }); }catch(e){} }, 5000);
document.addEventListener('change', function(e){ const k = e.target && e.target.getAttribute && e.target.getAttribute('data-r116c'); if(!k) return; const p = k.split('|'), C = R116.cards[decodeURIComponent(p[0])], g = C && C.G[Number(p[1])]; if(g){ g.cid = e.target.value; renderView(); } });
async function r116BringG(key, G){
  if(!G.length || R107.imp) return; ui.view = 'content'; ui.ctTab = 'footage';
  const ok = await r107Bring(G); const C = R116.cards[key];
  if(C) r107Look(C.dirs, true); return ok;
}
ACTIONS.r116Bring = function(el, e, id){ const p = String(id).split('|'), key = decodeURIComponent(p[0]), C = R116.cards[key], g = C && C.G[Number(p[1])]; if(!g || !g.cid) return; r116BringG(key, [g]); };
ACTIONS.r116BringAll = function(el, e, id){ const key = decodeURIComponent(id), C = R116.cards[key]; if(!C) return; r116BringG(key, C.G.filter(function(g){ return g.cid; })); };

Object.assign(R108_LOG, {
  mxy0z16q0oz3z:['done', '4.47', 'Messages you send while Op is making a version (the automatic v2 too) go into that version: Op gets them at its next step, all together, and doesn’t deliver until they’re in. The queue line says “Op got your message”.', 'Content → Studio'],
  mxy114282yqst:['done', '4.47', 'Checked: you can always type while it’s working, and everything you sent goes in at once, in one version.', 'Content → Studio'],
});
