// ============ ROUND 120 (4.51.0): Studio, cleaner and on Auto ============
// Andre's App updates notes, 12/22 3:57–4:08 PM, and his answers:
//  1) Op's questions: a ▶ time button on any moment Op talks about (jumps the video there, or opens the raw clip there).
//     One Send: tapping an option only picks it; the chat box's Send sends the answers + whatever he typed.
//  2) Review: one Files button (everything about the files), no "Make it better", Remove → "Delete this video…" in
//     the Files menu with a clear confirm.
//  3) Queue: one list in order; a video that needs him is marked ("Needs you" / "Stopped") right in its row.
//  4) Auto, like Claude's: a switch by each video's message box + "Auto for every video". Auto = Op takes its
//     recommended answer, and gets back to work by itself when it stopped (Mac asleep, a dropped session). Videos not on
//     Auto that stopped get "Carry on" / "Auto from now on" in the chat.
//  5) The ♫ in the chat box is gone; Send is a round arrow inside the box.
//  6) A reference video: asked for on Review and in Make ("shoot doc + reference = the best edit").
//  7) Contracting only for now (Supermarket and Personal brand greyed out).
//  8) Make: the brief is an Op prompt (Op asks, you type, the doc / reference / music / sounds sit in the box); a proper
//     folder button on Footage.
//  9) Credits: a video's Claude session starts fresh (from the notes, the last version and what he said) after 8 h
//     quiet or 8 runs; the main Op chat starts clean after 8 h quiet. One session per video, ever (a second one is stopped).
// 10) Several videos made in one go become separate videos (each with its own chat), not versions of one.

const R120 = {stall:{}, peek:null};
const R120_IDLE = 8*3600000, R120_RUNS = 8;
function r120Live(){ return typeof r94S==='function' && state.business ? r94S().jobs.filter(function(j){ return !j.drop; }) : []; }
function r120Auto(j){ return typeof r109Mode==='function' && r109Mode(j)==='auto'; }
function r120AllOn(){ const S = r107S(); return S.r109M==='auto' && r120Live().every(function(j){ return j.status==='done' || r120Auto(j); }); }
// the open question in a video's chat (newest Op message, nothing from him after it)
function r120Ask(j){ const L = arr(j && j.chat); for(let i = L.length - 1; i >= 0; i--){ if(L[i].who==='me') return -1; if(L[i].ask) return r117Open(j, i) ? i : -1; } return -1; }
// stopped without a version or a question: the Mac slept, the session dropped, an error
function r120Stalled(j){
  if(!j || j.drop || j.cancel) return false;
  if(j.status==='waiting') return r120Ask(j) < 0;
  if(j.status==='failed') return !/^Stopped/.test(String(j.err || '')) && !j.r116Net;
  return false;
}
function r120Soft(j){ return j.status==='waiting' || /sleep|time ?out|timed out|stopped|ECONN|network|internet|connection|killed|SIGTERM|exit|Claude Code|session|overloaded|rate/i.test(String(j.err || '')); }
function r120Carry(j, why){
  if(!j || r107Busy(j)) return;
  r94Push(j, 'me', why || 'Carry on.'); j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; j.err = ''; j.cancel = false;
  persist('business'); setTimeout(r94Work, 60); try{ renderView(); }catch(e){}
}
ACTIONS.r120Carry = function(el, e, id){ const j = r94Job(id); if(!j) return; delete R120.stall[id]; playTick(); r120Carry(j); };
ACTIONS.r120AutoOn = function(el, e, id){ const j = r94Job(id); if(!j) return; j.r109M = 'auto'; persist('business'); playTick(); if(r120Stalled(j)) r120Carry(j); else renderView(); showToast('Auto is on for “'+(j.title || 'this video')+'”', {icon:'&#9193;'}); };
ACTIONS.r120Auto = function(el, e, id){ const j = r94Job(id); if(!j || j.id==='main') return; j.r109M = r120Auto(j) ? 'ask' : 'auto'; persist('business'); playTick(); renderView(); };
ACTIONS.r120All = function(){
  const on = !r120AllOn(), m = on ? 'auto' : 'ask'; r107S().r109M = m; r94S().mk.r109M = m;
  r120Live().forEach(function(j){ j.r109M = m; }); persist('business'); playTick(); renderView();
  showToast(on ? 'Auto for every video: Op takes its recommended answers and keeps going by itself' : 'Auto is off: Op asks first', {icon:'&#9193;'});
};

// ================= 1) questions: one Send, and ▶ to the moment =================
// tapping an option only picks it (tap it again to unpick)
ACTIONS.r117Pick = function(el, e, id){
  const p = String(id).split('|'), k = r117Key(p[0], p[1]), qi = Number(p[2]), oi = Number(p[3]), j = r94Job(p[0]), m = j && j.chat[Number(p[1])]; if(!m || !m.ask) return;
  const it = m.ask.items[qi], S = R117.sel[k] = R117.sel[k] || {}; let cur = arr(S[qi]);
  if(it.multi) cur = cur.indexOf(oi) >= 0 ? cur.filter(function(x){ return x!==oi; }) : cur.concat([oi]);
  else { cur = cur[0]===oi ? [] : [oi]; delete R119.else[k+'|'+qi]; if(R117.oth[k]) delete R117.oth[k][qi]; }
  S[qi] = cur; playTick(); renderView();
};
// no Send inside the card
r117Card = (function(base){ return function(){ return base.apply(this, arguments).replace(/<div class="r117-f"><button[^>]*data-action="r117Send"[^>]*>Send<\/button><\/div>/, ''); }; })(r117Card);
// the answers (numbered when there are several; unanswered ones left out)
r117Answer = function(j, i, ans){
  const m = arr(j.chat)[i]; if(!m || !m.ask) return '';
  const L = ans.map(function(a, k){ return [k + 1, arr(a)]; }).filter(function(x){ return x[1].length; });
  const txt = ans.length===1 ? arr(ans[0]).join(', ') : L.map(function(x){ return x[0]+'. '+x[1].join(', '); }).join('\n');
  m.ask.ans = ans; persist('business'); return txt;
};
function r120Picked(k, j, i){ return r117Ans(k, j, i).some(function(a){ return a.length; }); }
// the one Send: the answers, then what he typed
r117Go = function(k){
  const p = String(k).split('|'), j = r94Job(p[0]), i = Number(p[1]); if(!j || !r117Open(j, i)) return;
  const ta = document.getElementById('r94Say-'+j.id), note = ta ? ta.value.trim() : '', any = r120Picked(k, j, i);
  if(!any && !note){ showToast('Pick an answer, or type one.', {icon:'&#10067;'}); return; }
  if(ta) ta.value = ''; if(typeof R119!=='undefined'){ delete R119.draft['r94Say-'+j.id]; Object.keys(R119.else).forEach(function(x){ if(x.indexOf(k+'|')===0) delete R119.else[x]; }); }
  const t = any ? r117Answer(j, i, r117Ans(k, j, i)) : ''; delete R117.sel[k]; delete R117.oth[k];
  playTick(); r94Chat(j.id, t && note ? t+'\n\n'+note : (t || note)); try{ renderView(); }catch(e){}
};
ACTIONS.r94Send = (function(base){ return function(el, e, id){
  const j = r94Job(id), i = j ? r120Ask(j) : -1;
  if(i >= 0){ const k = r117Key(j.id, i); if(r120Picked(k, j, i)) return r117Go(k); }
  return base.apply(this, arguments);
}; })(ACTIONS.r94Send);

// times in what Op says → ▶ buttons. "[v2 0:12]" / "at 0:31" / "About 5 s" (a version), "[C0012.MP4 0:12]" (a raw clip)
const R120_CLIP = /\[?\s*([\w.\-]+\.(?:mp4|mov|mxf|m4v|avi))\s*(?:at|@|,)?\s*(\d{1,2}:[0-5]\d(?:\.\d+)?|\d{1,4}(?:\.\d+)?\s?s(?:ec)?)\s*\]?/i;
const R120_VER = /\[\s*v(\d+)\s*(?:at|@|,)?\s*(\d{1,2}:[0-5]\d(?:\.\d+)?|\d{1,4}(?:\.\d+)?\s?s(?:ec)?)\s*\]/i;
const R120_MSS = /(^|[^\d:])(\d{1,2}):([0-5]\d)(?!\d)(?!:\d)(?!\s?[AaPp]\.?[Mm]\b)/;
const R120_SEC = /\b(at|about|around|from|near|~)\s+(\d{1,3}(?:\.\d)?)(?:\s?[–-]\s?\d{1,3}(?:\.\d)?)?\s?(s|sec|secs|seconds)\b/i;
function r120Sec(s){ s = String(s).trim(); const m = /^(\d{1,2}):([0-5]\d(?:\.\d+)?)$/.exec(s); return m ? Number(m[1])*60 + Number(m[2]) : parseFloat(s); }
function r120Fmt(t){ t = Math.max(0, Math.round(t)); return Math.floor(t/60)+':'+String(t%60).padStart(2, '0'); }
function r120VerAt(j, m){ const L = arr(j.versions).filter(function(v){ return !m.at || !v.at || v.at <= m.at + 60000; }); return L.length ? L[L.length - 1].v : 0; }
function r120Btn(id, label){ return '<button class="r120-t" data-action="r120Seek" data-id="'+escapeHtml(id)+'" title="Show me">&#9654;&#xFE0E; '+escapeHtml(label)+'</button>'; }
// one text node → HTML with buttons
function r120Link(j, m, s, ver){
  let out = '', rest = s, guard = 0;
  while(rest && guard++ < 12){
    const c = R120_CLIP.exec(rest), v = R120_VER.exec(rest), a = R120_MSS.exec(rest), b = R120_SEC.exec(rest);
    const hits = [];
    if(c){ const cl = arr(j.clips).find(function(x){ return String(x.path || '').split('/').pop().toLowerCase()===c[1].toLowerCase(); }); if(cl) hits.push({at:c.index, len:c[0].length, id:j.id+'|0|'+r120Sec(c[2])+'|'+cl.path, l:c[1].replace(/\.[^.]+$/, '')+' '+r120Fmt(r120Sec(c[2]))}); }
    if(v && arr(j.versions).some(function(x){ return x.v===Number(v[1]); })) hits.push({at:v.index, len:v[0].length, id:j.id+'|'+v[1]+'|'+r120Sec(v[2])+'|', l:'v'+v[1]+' '+r120Fmt(r120Sec(v[2]))});
    if(ver && a) hits.push({at:a.index + a[1].length, len:a[0].length - a[1].length, id:j.id+'|'+ver+'|'+(Number(a[2])*60 + Number(a[3]))+'|', l:a[2]+':'+a[3]});
    if(ver && b) hits.push({at:b.index + b[1].length + 1, len:b[0].length - b[1].length - 1, id:j.id+'|'+ver+'|'+parseFloat(b[2])+'|', l:b[0].slice(b[1].length + 1).trim()});
    if(!hits.length) break;
    hits.sort(function(x, y){ return x.at - y.at; }); const h = hits[0];
    out += escapeHtml(rest.slice(0, h.at))+r120Btn(h.id, h.l); rest = rest.slice(h.at + h.len);
  }
  return out + escapeHtml(rest);
}
function r120Times(box, j){
  const L = arr(j.chat).slice(-30), M = box.querySelectorAll('.r94-m:not(.is-busy)');
  L.forEach(function(m, n){
    const el = M[n]; if(!el || m.who!=='op') return;
    const vs = /\bv(\d+)\b/g, nums = []; let x; while((x = vs.exec(String(m.text || ''))) && nums.length < 3) nums.push(Number(x[1]));
    const one = nums.filter(function(v, i, A){ return A.indexOf(v)===i; }), ver = one.length===1 && arr(j.versions).some(function(z){ return z.v===one[0]; }) ? one[0] : r120VerAt(j, m);
    el.querySelectorAll(':scope > p, .r117-qq, .r117-t b, .r117-t small').forEach(function(p){
      const W = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), T = []; let t; while((t = W.nextNode())) T.push(t);
      T.forEach(function(tn){ if(tn.parentNode && tn.parentNode.closest && tn.parentNode.closest('button.r120-t, em')) return; const s = tn.nodeValue, h = r120Link(j, m, s, ver); if(h===escapeHtml(s)) return; const sp = document.createElement('span'); sp.innerHTML = h; tn.parentNode.replaceChild(sp, tn); });
    });
  });
}
ACTIONS.r120Seek = function(el, e, id){
  if(e && e.stopPropagation) e.stopPropagation();
  const p = String(id).split('|'), j = r94Job(p[0]), v = Number(p[1]), t = Number(p[2]) || 0, clip = p.slice(3).join('|'); if(!j) return;
  if(clip) return r120Peek(clip, t);
  const L = arr(j.versions); if(!L.length) return;
  ui.view = 'content'; ui.ctTab = 'studio'; ui.r107T = j.id; ui.r94Seg = 'review'; ui.r94Rev = j.id; ui.r94RevV = v && v!==L[L.length - 1].v ? v : null;
  renderView();
  setTimeout(function(){
    const vd = document.querySelector('.r94-rv .r94-vid'); if(!vd) return;
    const go = function(){ try{ vd.currentTime = Math.max(0, t - 0.5); const pr = vd.play(); if(pr && pr.catch) pr.catch(function(){}); }catch(x){} };
    if(vd.readyState >= 1) go(); else vd.addEventListener('loadedmetadata', go, {once:true});
    vd.classList.add('r120-flash'); setTimeout(function(){ vd.classList.remove('r120-flash'); }, 900);
  }, 80);
};
// a raw clip, at that moment, on top
function r120Peek(path, t){
  r120PeekOff(); const d = document.createElement('div'); d.id = 'r120Pk'; d.className = 'r120-pk';
  d.innerHTML = '<div class="r120-pkb"><div class="r120-pkh"><b>'+escapeHtml(String(path).split('/').pop())+'</b><span>'+r120Fmt(t)+'</span><button data-r120pk aria-label="Close">&times;</button></div><video controls playsinline preload="metadata" src="file://'+encodeURI(path)+'"></video></div>';
  document.body.appendChild(d); R120.peek = d;
  const vd = d.querySelector('video'); vd.addEventListener('loadedmetadata', function(){ try{ vd.currentTime = Math.max(0, t - 0.5); const pr = vd.play(); if(pr && pr.catch) pr.catch(function(){}); }catch(x){} }, {once:true});
  d.addEventListener('click', function(e){ if(e.target===d || (e.target.closest && e.target.closest('[data-r120pk]'))) r120PeekOff(); });
}
function r120PeekOff(){ const d = document.getElementById('r120Pk'); if(d){ const v = d.querySelector('video'); if(v) try{ v.pause(); }catch(e){} d.remove(); } R120.peek = null; }
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && R120.peek) r120PeekOff(); });

// Op is taught to mark the moment
const R120_HOW = '\n\nWhen a question or a note is about a moment, add the moment in brackets so '+'he can jump to it: [v2 0:12] for a version, [C0012.MP4 0:12] for a raw clip (its file name).';
if(typeof r111Sys==='function') r111Sys = (function(base){ return function(){ return base.apply(this, arguments)+R120_HOW+'\n\nSeveral videos from one: if he asks for more than one video, deliver each one separately with its own title. The app makes each its own video with its own chat.'; }; })(r111Sys);
if(typeof r109Sys==='function') r109Sys = (function(base){ return function(){ return base.apply(this, arguments)+R120_HOW; }; })(r109Sys);

// ================= the chat: composer like Claude's, Auto switch, "Op stopped" =================
const R120_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
const R120_CLIPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5 12.6 19.4a5 5 0 0 1-7.1-7.1l8.3-8.3a3.4 3.4 0 0 1 4.8 4.8l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/></svg>';
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h;
  const box = tpl.content.querySelector('.r94-msgs'); if(box && j.id!=='main') r120Times(box, j);
  // "Op stopped" with Carry on / Auto from now on
  if(box && r120Stalled(j) && arr(r94S().jobs).indexOf(j) >= 0) box.insertAdjacentHTML('beforeend', '<div class="r120-stall"><b>'+(j.status==='failed' ? 'Op stopped before finishing' : 'Op paused before finishing')+'</b><div><button class="btn btn-primary btn-sm" data-action="r120Carry" data-id="'+j.id+'">Carry on</button>'+(r120Auto(j) ? '' : '<button class="btn btn-ghost btn-sm" data-action="r120AutoOn" data-id="'+j.id+'">Auto from now on</button>')+'</div></div>');
  const inn = tpl.content.querySelector('.r94-in'); if(!inn) return tpl.innerHTML;
  const ta = inn.querySelector('textarea'), old = inn.querySelector('[data-action="r94Send"]'), tools = inn.querySelector('.r112-tools');
  if(tools){ const s = tools.querySelector('[data-action="r112Song"]'); if(s) s.remove(); const f = tools.querySelector('[data-action="r112File"]'); if(f){ f.innerHTML = R120_CLIPI; f.className = 'r120-ic'; } }
  const ask = r120Ask(j) >= 0, real = arr(r94S().jobs).indexOf(j) >= 0;
  if(ta){ ta.rows = 1; if(ask) ta.placeholder = 'Pick above, add anything here'; }
  inn.classList.add('r120-in'); inn.innerHTML = '';
  if(ta) inn.appendChild(ta);
  const bar = document.createElement('div'); bar.className = 'r120-bar';
  bar.innerHTML = (tools ? tools.innerHTML.replace(/^\s+|\s+$/g, '') : '')+
    (real ? '<button class="r120-au'+(r120Auto(j) ? ' is-on' : '')+'" data-action="r120Auto" data-id="'+j.id+'" title="Auto: Op takes its recommended answers and keeps going by itself">&#9193;&#xFE0E; Auto</button>' : '')+
    '<span class="r91-sp"></span><button class="r120-go" data-action="r94Send" data-id="'+j.id+'" aria-label="Send"'+(old && old.disabled ? ' disabled' : '')+'>'+R120_UP+'</button>';
  inn.appendChild(bar);
  return tpl.innerHTML;
}; })(r94ChatHtml);
// the composer grows with what he types
document.addEventListener('input', function(e){ const t = e.target; if(t && t.id && t.id.indexOf('r94Say-')===0 && t.closest('.r120-in')){ t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 180)+'px'; } }, true);

// ================= Auto: answers itself, gets back to work =================
function r120Tick(){
  if(!state.business || typeof r94S!=='function' || !r94App()) return;
  const now = Date.now(); let n = 0;
  r120Live().forEach(function(j){
    if(!r120Auto(j) || r107Busy(j)) return;
    // a question: the recommended answers (or the first), half a minute later
    const i = r120Ask(j);
    if(i >= 0 && j.status!=='failed'){
      const m = j.chat[i]; if(now - (m.at || 0) < 30000 || m.r120Auto) return;
      const k = r117Key(j.id, i); if(r120Picked(k, j, i)) return;
      const ans = m.ask.items.map(function(it){ const r = it.opts.find(function(o){ return o.rec; }) || it.opts[0]; return [r ? r.l : 'Your call']; });
      m.r120Auto = 1; const t = r117Answer(j, i, ans); n++;
      r94Chat(j.id, t+'\n\n(Auto: your recommended picks.)'); return;
    }
    // stopped: carry on by itself, twice at most per stop, a minute after
    if(r120Stalled(j) && r120Soft(j)){
      const last = arr(j.chat)[j.chat.length - 1], since = last && last.at || 0; if(now - since < 60000) return;
      const k = j.id+'|'+since, t = j.r120Try || {n:0}; if(t.n >= 2 || R120.stall[k]) return;
      R120.stall[k] = 1; j.r120Try = {n:t.n + 1}; n++;
      r120Carry(j, 'Carry on (Auto).');
    }
  });
  if(n) persist('business');
}
setInterval(function(){ try{ r120Tick(); }catch(e){} }, 20000);
// a new version or anything he says resets the "carry on" count
r94Push = (function(base){ return function(j, who, text){ const r = base.apply(this, arguments); if(j && (who==='me' && !/^Carry on/.test(String(text || '')))) j.r120Try = null; return r; }; })(r94Push);

// ================= 9) credits: fresh sessions, one per video =================
r109Edit = (function(base){ return async function(j){
  const A = r94App(), now = Date.now();
  // a second session for the same video never runs: stop any that is still going
  try{ Object.keys(R109.run).forEach(function(id){ if(R109.run[id]===j.id && A && A.opTaskStop) A.opTaskStop(id); }); if(A && A.opTaskStopJob) await A.opTaskStopJob('ed-'+j.id+'-'); }catch(e){}
  // an old or long session starts fresh from the notes, the last version and what he said
  if(j.cc && ((j.r120Use && now - j.r120Use > R120_IDLE) || (j.r120Runs || 0) >= R120_RUNS)){
    j.cc = ''; j.r111 = 0; j.r120Runs = 0; r94Push(j, 'op', 'New session to save credits. I have the last version, your notes and what you said.', {r120New:1});
  }
  const n0 = arr(j.versions).length;
  try{ return await base.apply(this, arguments); }
  finally { j.r120Use = Date.now(); j.r120Runs = (j.r120Runs || 0) + 1; if(arr(j.versions).length > n0) j.r120Try = null; r120SplitRun(j, n0); }
}; })(r109Edit);
// the main Op chat (and side threads) start clean after 8 h quiet; the old messages are kept aside
r94Chat = (function(base){ return function(id, text){
  const j = id==='main' ? r107Main() : (typeof r108Ths==='function' ? r108Ths().find(function(t){ return t.id===id; }) : null);
  if(j && arr(j.chat).length){ const last = j.chat[j.chat.length - 1]; if(last.at && Date.now() - last.at > R120_IDLE){ j.old = arr(j.old).concat(j.chat).slice(-80); j.chat = []; persist('business'); } }
  return base.apply(this, arguments);
}; })(r94Chat);

// ================= 10) several videos in one go → separate videos =================
function r120SplitOff(j, V){
  const S = r94S(), at = S.jobs.indexOf(j); let made = [];
  V.forEach(function(v){
    const k = r94NewJob({title:v.plan && v.plan.title || j.title, status:'review', clientId:j.clientId, dir:j.dir});
    ['niche', 'clips', 'doc', 'ref', 'song', 'sfx', 'shootId', 'brief', 'r109M', 'find'].forEach(function(f){ if(j[f]!=null) k[f] = JSON.parse(JSON.stringify(j[f])); });
    k.versions = [Object.assign({}, v, {v:1})]; k.prog = 1; k.stage = R94_STAGE.review; k.r120From = j.id; k.at = v.at || Date.now();
    k.chat = []; r94Push(k, 'op', 'Its own video now (made together with “'+(j.title || 'Edit')+'”). Tell me what to change.');
    made.push(k);
  });
  j.versions = j.versions.filter(function(v){ return V.indexOf(v) < 0; });
  S.jobs.splice(at + 1, 0, ...made);
  return made;
}
function r120SplitRun(j, n0){
  const V = arr(j.versions).slice(n0); if(V.length < 2) return;
  const T = V.map(function(v){ return String(v.plan && v.plan.title || '').trim().toLowerCase(); });
  if(T.some(function(t){ return !t; }) || T.filter(function(t, i){ return T.indexOf(t)===i; }).length < V.length) return;
  const made = r120SplitOff(j, V.slice(1)); if(V[0].plan && V[0].plan.title) j.title = V[0].plan.title;
  persist('business');
  showToast(made.length + 1+' separate videos: '+[j].concat(made).map(function(x){ return '“'+x.title+'”'; }).join(', '), {icon:'&#127902;&#65039;', duration:8000});
}
// the ones already made that way ("v2, v3 and v4 are ready" with different titles): split once
function r120SplitOld(){
  try{
    if(!state.business || typeof r94S!=='function' || r107S().r120Split) return 0; let n = 0;
    r94S().jobs.slice().forEach(function(j){
      if(j.drop || r107Busy(j)) return;
      arr(j.chat).forEach(function(m){
        const x = m.who==='op' && /^\s*((?:v\d+,\s*)*v\d+,?\s+and\s+v\d+) are ready/i.exec(String(m.text || '')); if(!x) return;
        const nums = (x[1].match(/\d+/g) || []).map(Number), V = nums.map(function(k){ return arr(j.versions).find(function(v){ return v.v===k; }); });
        if(V.some(function(v){ return !v; })) return;
        const T = V.map(function(v){ return String(v.plan && v.plan.title || '').toLowerCase(); }); if(T.filter(function(t, i){ return t && T.indexOf(t)===i; }).length < V.length) return;
        r120SplitOff(j, V.slice(1)); if(V[0].plan && V[0].plan.title) j.title = V[0].plan.title; n++;
      });
    });
    r107S().r120Split = 1; persist('business'); if(n) try{ renderView(); }catch(e){}
    return n;
  }catch(e){ return 0; }
}
setTimeout(r120SplitOld, 0);

// ================= 2) Review: one Files button, no "Make it better", Delete with friction; reference prompt =================
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(!j) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h;
  const ra = tpl.content.querySelector('.r94-ra');
  if(ra){
    ra.querySelectorAll('[data-action="r94Reveal"], [data-action="r94OpenVid"], [data-action="r94Cancel"], [data-action="r107Better"]').forEach(function(b){ b.remove(); });
    const f = ra.querySelector('[data-action="r115Files"]'); if(f){ f.innerHTML = '&#128193;&#xFE0E; Files &#9662;'; ra.insertBefore(f, ra.firstChild); }
  }
  const rv = tpl.content.querySelector('.r94-rv');
  if(rv && !j.ref && !j.r120NoRef && ra) ra.insertAdjacentHTML('beforebegin', r120RefAsk(j.id));
  return tpl.innerHTML;
}; })(r94ReviewHtml);
function r120RefAsk(id){ return '<div class="r120-ra"><span class="r120-ri">&#127902;&#65039;</span><b>Add a reference video?</b><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r120RefNo" data-id="'+id+'">Not now</button><button class="btn btn-sm r120-rb" data-action="r120Ref" data-id="'+id+'">Add reference</button></div>'; }
ACTIONS.r120Ref = async function(el, e, id){
  const A = r94App(), j = r94Job(id); if(!A || !j) return; const r = await A.edPickFile('video'); if(!r || !r.path) return;
  j.ref = r.path; if(arr(r94S().jobs).indexOf(j) >= 0){ r94Push(j, 'me', '🎞️ Reference video: '+r.path+' (match its structure and pace on the next version)'); showToast('Op will match it on the next version.', {icon:'&#127902;&#65039;'}); }
  persist('business'); renderView();
};
ACTIONS.r120RefNo = function(el, e, id){ const j = r94Job(id); if(j){ j.r120NoRef = 1; persist('business'); renderView(); } };
r115Menu = (function(base){ return function(j){
  return base.apply(this, arguments)+SEP+
    (j.ref ? ci('r120RefC', '&#127902;&#65039; Reference: '+escapeHtml(String(j.ref).split('/').pop()), {a:j.id}) : ci('r120RefC', '&#127902;&#65039; Add a reference video', {a:j.id}))+SEP+
    ci('r120Del', '&#128465;&#65039; Delete this video from Studio…', {a:j.id, cls:'ctx-danger'});
}; })(r115Menu);
function r120Del(j){
  const n = arr(j.versions).length;
  return uiConfirm({title:'Delete “'+(j.title || 'this video')+'” from Studio?', text:'Its chat'+(n ? ' and '+n+' version'+(n===1 ? '' : 's') : '')+' go to Deleted videos (you can bring it back from there). The video files stay in their folder.', ok:'Delete video', danger:true}).then(function(y){
    if(!y) return; if(R94.job===j.id) j.cancel = true;
    try{ const A = r109App(); Object.keys(R109.run).forEach(function(k){ if(R109.run[k]===j.id) A.opTaskStop(k); }); if(A && A.opTaskStopJob) A.opTaskStopJob('ed-'+j.id+'-'); }catch(x){}
    r98Drop(j); playTick(); renderView();
  });
}
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r120Del'){ const j = r94Job(a); if(j) r120Del(j); return; }
  if(op==='r120RefC'){ return ACTIONS.r120Ref(null, null, a); }
  return base.apply(this, arguments);
}; })(ctxExtra);
// the Queue's ×: say what it does
ACTIONS.r94Cancel = (function(base){ return function(el, e, id){
  const j = r94Job(id); if(!j) return; const busy = r107Busy(j);
  if(busy && arr(j.versions).length) return base.apply(this, arguments);
  return r120Del(j);
}; })(ACTIONS.r94Cancel);

// ================= 3) Queue: one list, the ones that need him marked =================
r94QueueHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), tpl = document.createElement('template'); tpl.innerHTML = h;
  const root = tpl.content.querySelector('.r107-main') || tpl.content;
  const rows = [].slice.call(root.querySelectorAll('.r94-q')); if(!rows.length && !r120Live().length) return h;
  const S = r94S(), idOf = function(r){ const b = r.querySelector('[data-id]'); return b ? b.getAttribute('data-id') : ''; };
  const pos = function(r){ const j = r94Job(idOf(r)); return j ? (j.queuedAt || j.at || S.jobs.indexOf(j)) : 0; };
  rows.sort(function(a, b){ return pos(a) - pos(b); });
  rows.forEach(function(r){
    const j = r94Job(idOf(r)); if(!j) return; const b = r.querySelector('.r94-qw > b');
    const need = j.status==='waiting' && r120Ask(j) >= 0, stop = r120Stalled(j);
    if((need || stop) && b){
      r.classList.add('r120-need'); if(stop) r.classList.add('is-stop');
      const qn = r.querySelector('.r94-qn'); if(qn) qn.innerHTML = '<i class="r120-dot"></i>';
      b.insertAdjacentHTML('afterend', '<em class="r120-tag">'+(need ? 'Needs you' : 'Stopped')+'</em>');
      if(stop){ const an = r.querySelector('[data-action="r95Answer"]'); const cb = '<button class="btn btn-sm btn-primary" data-action="r120Carry" data-id="'+j.id+'">Carry on</button>'; if(an) an.outerHTML = cb; else { const x = r.querySelector('.r90-x'); if(x) x.insertAdjacentHTML('beforebegin', cb); } }
    }
    if(r120Auto(j)) r.classList.add('r120-isau');
  });
  root.querySelectorAll('.r94-h2, section.r94-list').forEach(function(n){ n.remove(); });
  const head = document.createElement('template');
  head.innerHTML = '<div class="r120-qh"><span>'+(rows.length ? rows.length+' video'+(rows.length===1 ? '' : 's') : 'Nothing in line')+'</span><span class="r91-sp"></span><button class="r120-allb'+(r120AllOn() ? ' is-on' : '')+'" data-action="r120All"><i></i>Auto for every video</button></div>'+(rows.length ? '<section class="r94-c r94-list r120-ql"></section>' : '');
  const list = head.content.querySelector('.r120-ql'); rows.forEach(function(r){ list.appendChild(r); });
  root.insertBefore(head.content, root.firstChild);
  return tpl.innerHTML;
}; })(r94QueueHtml);

// ================= 7 + 8) Make: contracting only; the brief as an Op prompt; doc + reference; a folder button =================
ACTIONS.r94Niche = (function(base){ return function(el, e, id){ if(id && id!=='contracting'){ showToast('Only contracting for now.', {icon:'&#128296;'}); return; } return base.apply(this, arguments); }; })(ACTIONS.r94Niche);
r94Queue = (function(base){ return function(j){ if(j && j.status==='draft') j.niche = 'contracting'; return base.apply(this, arguments); }; })(r94Queue);
const R120_FOLDER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>';
r94MakeHtml = (function(base){ return function(){
  const mk = r94S().mk; if(mk.niche!=='contracting'){ mk.niche = 'contracting'; }
  const h = base.apply(this, arguments), tpl = document.createElement('template'); tpl.innerHTML = h;
  tpl.content.querySelectorAll('.r93-ns [data-action="r94Niche"]').forEach(function(b){ const id = b.getAttribute('data-id'); if(id!=='contracting'){ b.classList.add('r120-off'); b.classList.remove('is-on'); b.setAttribute('disabled', ''); b.title = 'Coming later'; } else b.classList.add('is-on'); });
  const brief = tpl.content.getElementById ? tpl.content.getElementById('r94Brief') : tpl.content.querySelector('#r94Brief');
  if(brief){
    const att = [].slice.call(tpl.content.querySelectorAll('.r94-c .r94-att')), items = [];
    att.forEach(function(a){ [].slice.call(a.children).forEach(function(c){ items.push(c); }); a.remove(); });
    const is = function(c, re){ return re.test(c.getAttribute('data-action') || '') || re.test(c.innerHTML) ; };
    const doc = items.filter(function(c){ return is(c, /doc\||r95Att|Shoot doc|r95DocDel/); }), mus = items.filter(function(c){ return is(c, /r105Mu|r112Song|music|song/i); }), snd = items.filter(function(c){ return is(c, /r95Sfx|Sounds|sfx/i); });
    const other = items.filter(function(c){ return doc.indexOf(c) < 0 && mus.indexOf(c) < 0 && snd.indexOf(c) < 0 && !/r94Ref/.test(c.outerHTML); });
    const hasDoc = !!(mk.doc && (mk.doc.name || mk.doc.text)), ref = mk.ref ? String(mk.ref).split('/').pop() : '';
    const docB = hasDoc ? '<span class="r120-ch is-ok"><i>&#10003;</i>'+escapeHtml(String(mk.doc.name || 'Shoot doc'))+'</span>' : '<button class="r120-ch" data-action="r95Att" data-id="doc|'+mk.id+'"><i>+</i>Shoot doc</button>';
    const refB = ref ? '<span class="r120-ch is-ok"><i>&#10003;</i>'+escapeHtml(ref)+'<button class="r120-x" data-action="r94RefDel" aria-label="Remove">&times;</button></span>' : '<button class="r120-ch" data-action="r94RefPick"><i>+</i>Reference video</button>';
    const clean = function(c){ c.className = (c.className.replace(/\br94-(chip|lnk)\b/g, '').trim()+' r120-tl').trim(); c.innerHTML = c.innerHTML.replace(/^\s*(&#127925;|🎵|🎶|&#128266;|🔊|&#9835;|♫)\s*/u, ''); return c.outerHTML; };
    const box = '<div class="r120-pr"><div class="r120-op"><span class="r120-av">Op</span><p>What are we making?</p></div>'+
      '<div class="r120-box">'+brief.outerHTML.replace(/placeholder="[^"]*"/, 'placeholder="The idea, the hook, or a line from the shoot doc. Leave it empty and I’ll pick from the footage."')+
      '<div class="r120-bar r120-mb">'+mus.map(clean).join('')+snd.map(clean).join('')+other.map(function(c){ return c.outerHTML; }).join('')+'</div></div>'+
      '<div class="r120-best"><span>&#10024; Best edit</span>'+docB+refB+'</div></div>';
    brief.outerHTML = box;
  }
  // footage: a proper folder button
  tpl.content.querySelectorAll('.r108-foot .r108-ic[data-action="r94Folder"]').forEach(function(b){ b.className = 'r120-fb'; b.innerHTML = R120_FOLDER+'<span>Folder</span>'; });
  tpl.content.querySelectorAll('.r109-md [data-id="auto"]').forEach(function(b){ b.innerHTML = '&#9193;&#xFE0E; Auto'; });
  return tpl.innerHTML;
}; })(r94MakeHtml);

// ================= the phone: answers + the message with one Send =================
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edAnswer' && a && (a.note || arr(a.ans).some(function(x){ return !arr(x).length; }))){
    const j = r94Job(a.job), i = Number(a.i), note = String(a.note || '').trim().slice(0, 4000);
    if(!j || !r117Open(j, i)) return base.call(this, 'edState', {});
    const ans = arr(a.ans).map(function(x){ return arr(x).map(String).filter(Boolean).slice(0, 6); }), any = ans.some(function(x){ return x.length; });
    const t = any ? r117Answer(j, i, ans) : '';
    return base.call(this, 'edChat', {job:j.id, text:t && note ? t+'\n\n'+note : (t || note)});
  }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

// a version without a question list never breaks the phone's Review
r94PhoneJob = (function(base){ return function(){ const o = base.apply(this, arguments); if(o && o.v) o.v.questions = arr(o.v.questions); return o; }; })(r94PhoneJob);

// ================= his notes: done =================
if(typeof R108_LOG==='object') Object.assign(R108_LOG, {
  'mxz6qrdt5at32':['done', '4.51', 'Op’s questions get a ▶ button on the moment they’re about (jumps the video there, or opens the raw clip there). One Send: tap to pick, then the chat box’s Send sends the answers with your message.', 'Content → Studio'],
  'mxz6skdynkx65':['done', '4.51', 'Review: one Files button, no “Make it better”, and Delete is in Files as “Delete this video from Studio…” with a clear confirm.', 'Content → Studio → Review'],
  'mxz6tpli0f0c4':['done', '4.51', 'Queue is one list; a video that needs you is marked in its row (Needs you / Stopped).', 'Content → Studio → Queue'],
  'mxz6u3s6s7sup':['done', '4.51', 'No more “Waiting for you” block on top: one list in order.', 'Content → Studio → Queue'],
  'mxz71dd8i4pzr':['done', '4.51', 'Auto switch by each chat box (and Carry on / Auto from now on when Op stops), Send is a round arrow, ♫ gone, reference video asked for in Review and Make, contracting only, Make’s brief is an Op prompt with the doc / reference / music / sounds in it, a proper folder button, and Op’s sessions start fresh to save credits.', 'Content → Studio'],
  'mxz73u517izwq':['done', '4.51', 'Several videos made in one go become separate videos with their own chats (Rank it was split).', 'Content → Studio → Review'],
  'mxz74jrvdt5rc':['done', '4.51', 'Auto for every video (Queue), or per video by the chat box.', 'Content → Studio → Queue']
});
