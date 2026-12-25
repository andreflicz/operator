// Round 129 (4.60.0): clip by clip, and Autopilot.
// He asked (Dec 25, in the chat):
//  1) "A way to really scrub through the video clip by clip. Mark clips (NOT THE WHOLE CLIP, the AI picks bad parts of a
//     clip to stabilize) as bad / shaky / change this." → Review has "Clip by clip": every shot of the version, the raw
//     clip it came from, frame by frame, with the part that was used. He marks a stretch of the clip (not the clip) as
//     shaky / bad / out of focus / "use this part" / a note. The marks go to the editor as one message, and stay with
//     the clip: every later edit that can see that clip is told which parts are bad and which he picked.
//  2) "A part of the app where Op will continuously make videos without being told. It has to be toggled." → Autopilot
//     (Studio → Queue). His answers: keep 2 waiting per client; any time nothing else is editing. Clients behind on
//     their reels go first; a filmed script that was never edited comes before a free idea; never a remake.
//  3) His note my3ac2lj4la6e: "when you say swap, what do you mean? like fix it in the folders?" → the button says what
//     it does: "Re-edit without them".
// His camera files are 4K 10-bit, which the app's player can't step through, so the Mac makes a small all-keyframe copy
// of the stretch being looked at (ed:proxy in main.js).

const R129 = {cut:null, strip:{}, busy:false, last:0, why:''};
const R129_TAGS = [['shaky', 'Shaky'], ['bad', 'Bad part'], ['soft', 'Out of focus'], ['use', 'Use this part']];
function r129S(){
  const S = r94S(); S.r129M = arr(S.r129M);
  if(!S.r129A || typeof S.r129A!=='object') S.r129A = {on:false, per:2};
  const A = S.r129A; A.off = A.off && typeof A.off==='object' ? A.off : {}; A.miss = A.miss && typeof A.miss==='object' ? A.miss : {}; A.log = arr(A.log); A.per = Number(A.per) || 2;
  return S;
}
function r129F(n){ return (Math.round((Number(n) || 0)*100)/100).toFixed(2); }
function r129Base(p){ return String(p || '').split('/').pop(); }
function r129Img(x){ return !x ? '' : /^data:image\//.test(x) ? x : /^[A-Za-z0-9+/=]+$/.test(String(x).slice(0, 80)) ? 'data:image/jpeg;base64,'+x : ''; }

// ================= 1) clip by clip =================
function r129Marks(jobId, pending){ return r129S().r129M.filter(function(m){ return m.job===jobId && (!pending || !m.sent); }); }
function r129TagWord(m){ const t = R129_TAGS.find(function(x){ return x[0]===m.tag; }); return t ? t[1] : 'Change'; }
function r129MarkLine(m){
  const part = r129F(m.a)+'–'+r129F(m.b), head = m.uc ? 'Shot '+m.shot+' ('+r121Ms(m.at)+', now '+r129Base(m.uc)+'), another clip, '+r129Base(m.clip) : 'Shot '+m.shot+' ('+r121Ms(m.at)+', '+r129Base(m.clip)+', the video uses '+r129F(m.ua)+'–'+r129F(m.ub)+')';
  const n = m.note ? ' “'+m.note+'”' : '';
  if(m.tag==='use') return '- '+head+': use '+part+(m.uc ? ' of it' : ' of this clip')+' instead.'+n;
  if(m.tag==='note') return '- '+head+': '+part+':'+n;
  return '- '+head+': '+part+' is '+({shaky:'shaky', bad:'a bad part', soft:'out of focus'})[m.tag]+'.'+n;
}
function r129Text(j, v, L){
  return 'Clip by clip on v'+v+':\n'+L.map(r129MarkLine).join('\n')+
    '\nChange only these parts and keep everything else. For a shaky, soft or bad part, don’t stabilize it harder: find a steadier, cleaner stretch (measure it), in the same clip first, then in another clip. Never use a part I marked again.';
}
// what every edit is told about the clips it can see
function r129Known(j){
  const D = r111Dirs(j), L = r129S().r129M.filter(function(m){ return m.job===j.id || D.some(function(d){ return String(m.clip).indexOf(d+'/')===0; }); }).slice(-80);
  if(!L.length) return '';
  const by = {}; L.forEach(function(m){ (by[m.clip] = by[m.clip] || []).push(r129F(m.a)+'–'+r129F(m.b)+' '+(m.tag==='use' ? 'GOOD (he picked it)' : m.tag==='note' ? 'note' : r129TagWord(m).toLowerCase())+(m.note ? ' “'+m.note+'”' : '')); });
  return '\n\n# Parts of clips he marked himself (seconds inside the raw clip)\nHe scrubbed these clips frame by frame. Never use a part marked shaky, bad or out of focus, in any video, even stabilized; a GOOD part is safe to use.\n'+
    Object.keys(by).map(function(c){ return '- '+c+': '+by[c].join('; '); }).join('\n');
}
r111Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); if(typeof s!=='string' || !j) return s; let x = ''; try{ x = r129Known(j); }catch(e){} return s+x; }; })(r111Sys);

function r129Clip(C){ return C.alt || C.shots[C.i].clip; }
function r129Need(C){ const s = C.shots[C.i]; return Math.max(0.2, s.dur*(s.speed || 1)); }
function r129Win(C){ const s0 = C.shots[C.i], clip = r129Clip(C), s = C.alt ? {t:C.a, dur:C.b - C.a} : s0, D = C.dur[clip] || 0; let a, b;
  if(C.zoom==='all'){ a = 0; b = D ? Math.min(D, 180) : s.t + s.dur + 30; if(D > 180){ a = Math.max(0, Math.min(D - 180, s.t - 60)); b = a + 180; } }
  else { a = Math.max(0, s.t - 6); b = s.t + s.dur + 6; if(D) b = Math.min(D, b); }
  return [a, Math.max(a + 2, b)]; }
function r129El(q){ const d = document.getElementById('r129Cut'); return d ? d.querySelector(q) : null; }
function r129Vid(){ return r129El('#r129V'); }
function r129Now(){ const C = R129.cut, v = r129Vid(); if(!C) return 0; return C.px && v && v.readyState >= 1 && isFinite(v.currentTime) ? C.px.from + v.currentTime : C.at; }
function r129Seek(t){ const C = R129.cut, v = r129Vid(); if(!C) return; const w = C.win; t = Math.max(w[0], Math.min(w[1], t)); C.at = t; if(C.px && v && v.readyState >= 1){ try{ v.currentTime = Math.max(0, t - C.px.from); }catch(e){} } r129Paint(); }
function r129Pct(t){ const w = R129.cut.win; return Math.max(0, Math.min(100, (t - w[0])/(w[1] - w[0])*100)); }
function r129Paint(){
  const C = R129.cut; if(!C) return; const s = C.shots[C.i], tr = r129El('#r129Tr'); if(!tr) return;
  const now = r129Now(), set = function(q, l, r){ const e = tr.querySelector(q); if(e){ e.style.left = r129Pct(l)+'%'; if(r!=null) e.style.width = Math.max(0.4, r129Pct(r) - r129Pct(l))+'%'; } };
  const us = tr.querySelector('.r129-used'); if(us) us.hidden = !!C.alt; set('.r129-used', s.t, s.t + r129Need(C)); set('.r129-sel', C.a, C.b); set('.r129-ph', now);
  const T = r129El('#r129T'); if(T) T.textContent = r129F(C.a)+' – '+r129F(C.b)+' · '+(Math.round((C.b - C.a)*10)/10)+' s';
  const N = r129El('#r129At'); if(N) N.textContent = r129F(now);
}
function r129Bands(){
  const C = R129.cut, tr = r129El('#r129Tr'); if(!C || !tr) return; const s = C.shots[C.i];
  tr.querySelectorAll('.r129-mk').forEach(function(e){ e.remove(); });
  const clip = r129Clip(C); r129Steady(tr, clip);
  r129S().r129M.filter(function(m){ return m.clip===clip; }).forEach(function(m){ const e = document.createElement('i'); e.className = 'r129-mk is-'+(m.tag==='use' ? 'good' : m.tag==='note' ? 'note' : 'bad'); e.style.left = r129Pct(m.a)+'%'; e.style.width = Math.max(0.4, r129Pct(m.b) - r129Pct(m.a))+'%'; tr.insertBefore(e, tr.querySelector('.r129-sel')); });
}
function r129ListHtml(){
  const C = R129.cut, L = r129Marks(C.job, true), SW = Object.keys(C.swaps).map(Number).sort(function(a, b){ return a - b; });
  return SW.map(function(i){ const w = C.swaps[i]; return '<div class="r129-m is-swap"><button data-r129="shot" data-i="'+i+'"><b>Shot '+(i + 1)+' · Swapped</b><span>'+escapeHtml(r129Base(w.clip))+' from '+r129F(w.t)+'</span></button><button class="r129-x" data-r129="unswap" data-id="'+i+'" aria-label="Put the old shot back">&times;</button></div>'; }).join('')+(L.length ? L.map(function(m){ return '<div class="r129-m is-'+(m.tag==='use' ? 'good' : m.tag==='note' ? 'note' : 'bad')+'"><button data-r129="goto" data-id="'+m.id+'"><b>Shot '+m.shot+' · '+escapeHtml(r129TagWord(m))+'</b><span>'+escapeHtml(r129Base(m.clip))+' · '+r129F(m.a)+'–'+r129F(m.b)+(m.note ? ' · '+escapeHtml(m.note) : '')+'</span></button><button class="r129-x" data-r129="del" data-id="'+m.id+'" aria-label="Remove">&times;</button></div>'; }).join('') : '')+
    (L.length ? '<button class="btn btn-primary r129-send" data-r129="send">Send '+L.length+' to the editor</button>' : SW.length ? '<button class="btn btn-primary r129-send" data-r129="close">Done</button>' : '<button class="btn btn-primary r129-send" disabled>Mark a part, or swap the shot</button>');
}
function r129Side(){ const C = R129.cut, s = C.shots[C.i], nm = r129El('.r129-nm'), ml = r129El('#r129Marks');
  if(nm) nm.innerHTML = '<b>'+escapeHtml(r129Base(r129Clip(C)))+'</b><span>'+(C.alt ? 'Trying it for shot '+(C.i + 1) : 'Shot '+(C.i + 1)+' of '+C.shots.length+' · '+r121Ms(s.at)+' in the video')+'</span>';
  const put = r129El('[data-r129="put"]'); if(put) put.hidden = !r129CanPut(C);
  if(ml) ml.innerHTML = r129ListHtml();
  const sh = r129El('#r129Shots'); if(sh) sh.querySelectorAll('.r129-sh').forEach(function(b, i){ b.classList.toggle('is-on', i===C.i); const n = r129S().r129M.filter(function(m){ return m.job===C.job && !m.sent && m.shot===i + 1; }).length; b.classList.toggle('has-mk', n > 0); }); }
async function r129Load(){
  const C = R129.cut, A = r94App(); if(!C) return; const s = {clip:r129Clip(C)}, k = ++C.seq; C.win = r129Win(C); C.px = null; r129WatchOff();
  const v = r129Vid(), ld = r129El('.r129-load'), st = r129El('#r129Still'); if(v){ try{ v.pause(); }catch(e){} v.removeAttribute('src'); try{ v.load(); }catch(e){} } if(ld){ ld.textContent = 'Opening the clip…'; ld.hidden = false; }
  r129Side(); r129Bands(); r129Paint(); const film = r129El('.r129-film'); if(film) film.innerHTML = '';
  const cur = r129El('#r129Shots .is-on'); if(cur && cur.scrollIntoView) try{ cur.scrollIntoView({block:'nearest', inline:'center'}); }catch(e){}
  if(!A || !A.edProxy){ if(ld) ld.textContent = 'Clip by clip needs the Mac app.'; return; }
  if(st){ st.hidden = true; A.edFrames(s.clip, [C.at], 480).then(function(f){ const u = r129Img(arr(f)[0]); if(u && R129.cut===C && C.seq===k && !C.px){ st.src = u; st.hidden = false; } }).catch(function(){}); }
  let r = null; try{ r = await A.edProxy({file:s.clip, from:C.win[0], len:Math.ceil(C.win[1] - C.win[0])}); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  if(R129.cut!==C || C.seq!==k) return;
  if(!r || !r.ok){ if(ld) ld.textContent = (r && r.error) || 'Couldn’t open that clip.'; return; }
  if(r.dur){ C.dur[s.clip] = r.dur; C.win[1] = Math.min(C.win[1], r.dur); } C.fps = r.fps || 30; C.px = {from:r.from, len:r.len};
  if(v){ v.src = 'file://'+encodeURI(r.path); v.addEventListener('loadedmetadata', function(){ if(R129.cut!==C || C.seq!==k) return; try{ v.currentTime = Math.max(0, C.at - r.from); }catch(e){} if(ld) ld.hidden = true; if(st) st.hidden = true; r129Bands(); r129Paint(); }, {once:true}); }
  // a strip of stills under the bar, to find the spot by eye
  const n = 8, w = C.win, times = []; for(let i = 0; i < n; i++) times.push(w[0] + (w[1] - w[0])*(i + 0.5)/n);
  const fk = s.clip+'|'+r129F(w[0])+'|'+r129F(w[1]), put = function(F){ if(R129.cut!==C || C.seq!==k || !film) return; film.innerHTML = arr(F).map(function(x){ const u = r129Img(x); return u ? '<img alt="" src="'+u+'">' : '<span></span>'; }).join(''); };
  if(R129.strip[fk]) put(R129.strip[fk]); else A.edFrames(s.clip, times, 160).then(function(F){ R129.strip[fk] = F; put(F); }).catch(function(){});
}
function r129Pick(i, keep){ const C = R129.cut; if(!C) return; C.i = Math.max(0, Math.min(C.shots.length - 1, i)); C.alt = null; C.zoom = 'near'; const zb = r129El('[data-r129="zoom"]'); if(zb) zb.textContent = 'Whole clip'; const s = C.shots[C.i]; if(!keep){ C.a = s.t; C.b = s.t + r129Need(C); C.at = s.t; } r129Load(); }
function r129Play(){ const C = R129.cut, v = r129Vid(); if(!C || !C.px || !v) return;
  if(!v.paused){ v.pause(); return; } let t = r129Now(); if(t < C.a - 0.02 || t >= C.b - 0.05) { t = C.a; try{ v.currentTime = Math.max(0, t - C.px.from); }catch(e){} }
  const pr = v.play(); if(pr && pr.catch) pr.catch(function(){});
  const stop = C.b, tick = function(){ if(R129.cut!==C || v.paused) { r129Paint(); return; } if(C.px.from + v.currentTime >= stop){ v.pause(); r129Paint(); return; } r129Paint(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function r129Step(n){ const C = R129.cut, v = r129Vid(); if(!C) return; if(v && !v.paused) v.pause(); r129Seek(r129Now() + n/(C.fps || 30)); }
function r129Add(tag, note){
  const C = R129.cut; if(!C) return; const s0 = C.shots[C.i], s = Object.assign({}, s0, {clip:r129Clip(C)}); note = String(note || '').trim().slice(0, 300);
  if(tag==='note' && !note){ const inp = r129El('#r129N'); if(inp) inp.focus(); return; }
  if(C.b - C.a < 0.04) return;
  r129S().r129M.push({id:uid(), clip:s.clip, a:Math.round(C.a*100)/100, b:Math.round(C.b*100)/100, tag:tag, note:note, job:C.job, v:C.v, shot:C.i + 1, at:s.at, ua:s0.t, ub:Math.round((s0.t + r129Need(C))*100)/100, uc:s0.clip===s.clip ? '' : s0.clip, ts:Date.now(), sent:0});
  persist('business'); playTick(); const inp = r129El('#r129N'); if(inp) inp.value = ''; r129Side(); r129Bands();
}
function r129Close(){ r129MicOff(); const d = document.getElementById('r129Cut'); if(d){ d.querySelectorAll('video').forEach(function(v){ try{ v.pause(); }catch(e){} }); d.remove(); } document.removeEventListener('keydown', r129Key, true); const had = R129.cut; R129.cut = null; if(had) try{ renderView(); }catch(e){} }
function r129Send(){
  const C = R129.cut; if(!C) return; const j = r94Job(C.job), L = r129Marks(C.job, true); if(!j || !L.length) return;
  const text = r129Text(j, C.v, L); L.forEach(function(m){ m.sent = Date.now(); }); persist('business'); r129Close();
  try{ r94Chat(j.id, text); }catch(e){}
}
function r129Key(e){
  const C = R129.cut; if(!C) return; const typing = e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); if(typing) e.target.blur(); else r129Close(); return; }
  if(typing){ if(e.key==='Enter'){ e.preventDefault(); r129Add('note', e.target.value); } e.stopPropagation(); return; }
  const k = e.key, done = function(){ e.preventDefault(); e.stopPropagation(); };
  if(k==='ArrowLeft'){ r129Step(e.shiftKey ? -10 : -1); done(); } else if(k==='ArrowRight'){ r129Step(e.shiftKey ? 10 : 1); done(); }
  else if(k===' '){ r129Play(); done(); } else if(k==='i' || k==='I'){ r129Edge('a'); done(); } else if(k==='o' || k==='O'){ r129Edge('b'); done(); }
  else if(k==='ArrowUp'){ r129Pick(C.i - 1); done(); } else if(k==='ArrowDown'){ r129Pick(C.i + 1); done(); }
  else if(/^[1-4]$/.test(k)){ r129Add(R129_TAGS[Number(k) - 1][0]); done(); }
  else if(k==='s' || k==='S'){ r129AutoSwap(); done(); } else if(k==='Enter' && r129CanPut(C)){ r129Put(); done(); } else if(k==='w' || k==='W'){ r129Watch(); done(); }
}
function r129Edge(h){ const C = R129.cut; if(!C) return; const t = r129Now(); if(h==='a'){ C.a = Math.min(t, C.win[1] - 0.05); if(C.b <= C.a) C.b = Math.min(C.win[1], C.a + 1); } else { C.b = Math.max(t, C.win[0] + 0.05); if(C.a >= C.b) C.a = Math.max(C.win[0], C.b - 1); } r129Paint(); }
function r129Click(e){
  const b = e.target.closest && e.target.closest('[data-r129]'); if(!b) return; const C = R129.cut, k = b.getAttribute('data-r129'), id = b.getAttribute('data-id'); if(!C) return;
  if(k==='close') r129Close(); else if(k==='shot') r129Pick(Number(b.getAttribute('data-i')));
  else if(k==='back') r129Step(-1); else if(k==='fwd') r129Step(1); else if(k==='play') r129Play(); else if(k==='in') r129Edge('a'); else if(k==='out') r129Edge('b');
  else if(k==='used'){ if(C.alt){ r129Pick(C.i); return; } const s = C.shots[C.i]; C.a = s.t; C.b = s.t + r129Need(C); r129Seek(s.t); }
  else if(k==='better') r129Better(); else if(k==='auto') r129AutoSwap(); else if(k==='bank') r129BankToggle(); else if(k==='clip') r129Try(b.getAttribute('data-p')); else if(k==='put') r129Put(); else if(k==='watch') r129Watch(); else if(k==='mic') r129Mic(b, r129El('#r129N')); else if(k==='unswap') r129Unswap(Number(id));
  else if(k==='zoom'){ C.zoom = C.zoom==='all' ? 'near' : 'all'; b.textContent = C.zoom==='all' ? 'Close up' : 'Whole clip'; C.at = r129Now(); r129Load(); }
  else if(k==='tag') r129Add(id); else if(k==='add'){ const inp = r129El('#r129N'); r129Add('note', inp ? inp.value : ''); }
  else if(k==='del'){ const S = r129S(); S.r129M = S.r129M.filter(function(m){ return m.id!==id; }); persist('business'); r129Side(); r129Bands(); }
  else if(k==='goto'){ const m = r129S().r129M.find(function(x){ return x.id===id; }); if(m){ const own = C.shots[m.shot - 1] && C.shots[m.shot - 1].clip===m.clip; if(C.i===m.shot - 1 && r129Clip(C)===m.clip && C.px && m.a >= C.win[0] && m.b <= C.win[1]){ C.a = m.a; C.b = m.b; r129Seek(m.a); } else { C.i = Math.max(0, Math.min(C.shots.length - 1, m.shot - 1)); C.alt = own ? null : m.clip; C.zoom = own ? 'near' : 'all'; C.a = m.a; C.b = m.b; C.at = m.a; r129Load(); } } }
  else if(k==='send') r129Send();
}
function r129Drag(e){
  const C = R129.cut, tr = r129El('#r129Tr'); if(!C || !tr || !tr.contains(e.target)) return; e.preventDefault();
  const h = e.target.getAttribute && e.target.getAttribute('data-h'), v = r129Vid(); if(v && !v.paused) v.pause();
  const at = function(ev){ const r = tr.getBoundingClientRect(); return C.win[0] + Math.max(0, Math.min(1, (ev.clientX - r.left)/Math.max(1, r.width)))*(C.win[1] - C.win[0]); };
  const move = function(ev){ const t = at(ev); if(h==='a'){ C.a = Math.min(t, C.b - 0.05); r129Seek(C.a); } else if(h==='b'){ C.b = Math.max(t, C.a + 0.05); r129Seek(C.b); } else r129Seek(t); };
  const up = function(){ window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(e);
}
async function r129Open(j, v){
  const A = r94App(); if(!A || !j || !v) return false; let js = null; try{ js = await A.edReadText({file:r121Shots(v)}); }catch(e){}
  let shots = []; try{ shots = arr(JSON.parse(js || '{}').shots).filter(function(x){ return x && x.clip && Number(x.dur) > 0; }).map(function(x){ return {at:Number(x.at) || 0, dur:Number(x.dur) || 0, clip:String(x.clip), t:Number(x.t) || 0, speed:Number(x.speed) > 0 ? Number(x.speed) : 1}; }); }catch(e){}
  if(!shots.length){ showToast('This version has no shot list to go through.', {icon:'&#127916;'}); return false; }
  r129Close(); const rv = document.querySelector('.r94-rv video'); let i0 = 0; if(rv){ try{ rv.pause(); }catch(e){} const t = rv.currentTime || 0; shots.forEach(function(s, i){ if(t >= s.at - 0.01) i0 = i; }); }
  const Q = v.r129Q || null, C = R129.cut = {job:j.id, v:v.v, shots:shots, i:i0, zoom:'near', dur:{}, seq:0, px:null, fps:30, alt:null, swaps:{}, base:Q ? Q.base : v.v, qv:Q ? v : null}; if(Q) arr(Q.swaps).forEach(function(w){ if(w && w.was) C.swaps[w.i] = {i:w.i, clip:w.clip, t:w.t, was:w.was}; });
  const s = shots[i0]; C.a = s.t; C.b = s.t + r129Need(C); C.at = s.t; C.win = r129Win(C);
  const d = document.createElement('div'); d.id = 'r129Cut'; d.className = 'r129-cut';
  d.innerHTML = '<div class="r129-box"><header class="r129-hd"><b>Clip by clip</b><span>'+escapeHtml(j.title || 'Video')+' · v'+v.v+'</span><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-r129="close">Close</button></header>'+
    '<div class="r129-shots" id="r129Shots">'+shots.map(function(x, i){ return '<button class="r129-sh" data-r129="shot" data-i="'+i+'"><span class="r129-th" data-th="'+i+'"></span><em>'+(i + 1)+'</em><small>'+r121Ms(x.at)+' · '+escapeHtml(r129Base(x.clip).replace(/\.\w+$/, ''))+'</small></button>'; }).join('')+'</div>'+
    '<div class="r129-main"><div class="r129-stage"><video id="r129V" playsinline preload="auto"></video><img id="r129Still" alt="" hidden><video id="r129W" playsinline preload="auto" hidden></video><div class="r129-load">Opening the clip…</div></div>'+
    '<aside class="r129-side"><div class="r129-nm"></div><div class="r129-tags">'+R129_TAGS.map(function(t, i){ return '<button class="r129-tag is-'+t[0]+'" data-r129="tag" data-id="'+t[0]+'"><kbd>'+(i + 1)+'</kbd>'+t[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r129-note"><input class="input" id="r129N" placeholder="Something else about this part" maxlength="300"><button class="r129-mic" data-r129="mic" aria-label="Say it">'+R129_MIC+'</button><button class="btn btn-sm" data-r129="add">Add</button></div>'+
    '<div class="r129-swp"><button class="r129-tag" data-r129="auto"><kbd>S</kbd>Swap it for me</button><button class="r129-tag" data-r129="better">Steadier part</button><button class="r129-tag" data-r129="bank">Other clips</button><button class="r129-tag is-go" data-r129="put" hidden>Put it in</button></div>'+
    '<div class="r129-bank" id="r129Bank" hidden></div><div class="r129-marks" id="r129Marks"></div></aside></div>'+
    '<div class="r129-bar"><div class="r129-ctl"><button data-r129="back" aria-label="Back one frame">&#8249;</button><button data-r129="play" class="is-play">Play</button><button data-r129="fwd" aria-label="Forward one frame">&#8250;</button><span class="r129-at" id="r129At"></span>'+
    '<button data-r129="in">Start here</button><button data-r129="out">End here</button><span class="r129-t" id="r129T"></span><span class="r91-sp"></span><button data-r129="watch">Watch it in the video</button><button data-r129="used">The part in the video</button><button data-r129="zoom">Whole clip</button></div>'+
    '<div class="r129-track" id="r129Tr"><div class="r129-film"></div><div class="r129-st"></div><i class="r129-used"></i><i class="r129-sel"><b data-h="a"></b><b data-h="b"></b></i><i class="r129-ph"></i></div></div></div>';
  document.body.appendChild(d); d.addEventListener('click', function(e){ if(e.target===d) r129Close(); else r129Click(e); }); d.addEventListener('pointerdown', r129Drag);
  document.addEventListener('keydown', r129Key, true);
  const vd = r129Vid(); if(vd){ vd.addEventListener('timeupdate', r129Paint); vd.addEventListener('click', r129Play); }
  // a still per shot from the finished video (small file, quick)
  (async function(){ for(let a = 0; a < shots.length && R129.cut===C; a += 8){ const part = shots.slice(a, a + 8); let F = []; try{ F = await A.edFrames(v.video, part.map(function(x){ return x.at + Math.min(x.dur/2, 0.6); }), 120); }catch(e){} if(R129.cut!==C) return; arr(F).forEach(function(x, n){ const u = r129Img(x), el = d.querySelector('[data-th="'+(a + n)+'"]'); if(u && el) el.innerHTML = '<img alt="" src="'+u+'">'; }); } })();
  r129Load(); return true;
}
ACTIONS.r129Cut = function(el, e, id){ const j = r94Job(id); if(j) r129Open(j, r121RevV(j)); };
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j) return h;
  const t = r124Tpl(h), bar = t.content.querySelector('.r121-mk'), pin = bar && bar.querySelector('.r121-pin'); if(!pin) return h;
  const n = r129Marks(j.id, true).length;
  pin.insertAdjacentHTML('afterend', '<button class="r121-pin r129-open" data-action="r129Cut" data-id="'+j.id+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v12M16 6v12"/></svg>Clip by clip'+(n ? ' <small>'+n+'</small>' : '')+'</button>');
  return t.innerHTML;
}; })(r94ReviewHtml);

// ================= 1b) fast edit: swap a shot by hand, see it right away =================
// He asked (Dec 25): "If a clip is bad, we click a button and instead of it going to review, we can edit it in real time. The
// button will swap the clip out with another one… the human can edit on top, see different clips, swap them out easily, and
// even have a bank of clips we can pick from. Edit by speaking." → in Clip by clip: "Swap it for me" (the steadiest other part
// of the same clip, else the nearest clip that isn't in the video), "Steadier part", "Other clips" (the client's footage), "Put
// it in". A swap makes a quick copy of the version in seconds (same look, speed, framing and graphics; not stabilized), kept as
// the next version; "Polish it" in Review has the editor make the real one with exactly those picks.
const R129_MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
R129.scan = {}; R129.scanV = {}; R129.bank = {}; R129.thumb = {};
function r129Cache(j, v){ const d = String(v && v.dir || ''); return d ? d.split('/').slice(0, -3).join('/')+'/_cache' : ''; }
function r129BaseV(C){ const j = r94Job(C.job); return j ? arr(j.versions).find(function(x){ return x.v===C.base; }) || null : null; }
function r129ScanGet(clip){
  if(R129.scan[clip]) return R129.scan[clip]; const A = r94App(), C = R129.cut; if(!A || !A.edScan) return Promise.resolve(null);
  const j = C && r94Job(C.job), v = C && r129BaseV(C);
  const p = A.edScan({clips:[clip], cache:r129Cache(j, v)}).then(function(r){ const x = r && r.ok && arr(r.clips).find(function(q){ return q.clip===clip && arr(q.secs).length; }) || null; if(x) R129.scanV[clip] = x; else delete R129.scan[clip]; return x; }).catch(function(){ delete R129.scan[clip]; return null; });
  R129.scan[clip] = p; return p;
}
function r129Grade(x, med){ return x.shake >= 4 || x.sharp < 0.6*med ? 'bad' : x.shake >= 2 || x.sharp < 0.8*med ? 'mid' : 'ok'; }
function r129Med(S){ const a = S.map(function(x){ return x.sharp; }).sort(function(p, q){ return p - q; }); return a[Math.floor(a.length/2)] || 1; }
// every second of the clip on the bar: green = steady and sharp, amber = a little shake, red = shaky or soft
function r129Steady(tr, clip){
  const st = tr.querySelector('.r129-st'), C = R129.cut; if(!st || !C) return; const X = R129.scanV[clip];
  if(!X){ st.innerHTML = ''; r129ScanGet(clip).then(function(x){ if(x && R129.cut===C && r129Clip(C)===clip){ const t2 = r129El('#r129Tr'); if(t2) r129Steady(t2, clip); } }); return; }
  const med = r129Med(X.secs), w = C.win;
  st.innerHTML = X.secs.filter(function(x){ return x.t + 1 > w[0] && x.t < w[1]; }).map(function(x){ const l = r129Pct(x.t), r = r129Pct(x.t + 1); return '<i class="is-'+r129Grade(x, med)+'" style="left:'+l+'%;width:'+Math.max(0.2, r - l)+'%"></i>'; }).join('');
}
// the steadiest sharp stretch of `need` seconds that doesn't touch a part he marked bad (or the part already in the video)
function r129Best(clip, need, avoid){
  const X = R129.scanV[clip]; if(!X) return null; const S = X.secs, med = r129Med(S), n = Math.max(1, Math.ceil(need)), D = X.dur || S.length;
  const bad = r129S().r129M.filter(function(m){ return m.clip===clip && m.tag!=='use' && m.tag!=='note'; }).map(function(m){ return [m.a, m.b]; }).concat(avoid || []);
  let best = null;
  for(let i = 0; i + n <= S.length; i++){
    const a = S[i].t, b = Math.min(D, a + need); if(a + need > D + 0.05) continue; if(bad.some(function(z){ return a < z[1] && b > z[0]; })) continue;
    const W = S.slice(i, i + n), sh = W.reduce(function(q, x){ return q + x.shake; }, 0)/n, sp = W.reduce(function(q, x){ return q + x.sharp; }, 0)/n, score = sh + (sp >= 0.8*med ? 0 : 2.5);
    if(!best || score < best.score) best = {t:a, score:score, shake:Math.round(sh*10)/10};
  }
  return best;
}
function r129CanPut(C){ const s = C.shots[C.i]; return !!C.alt || Math.abs(C.a - s.t) > 0.04; }
function r129Say(t){ const ld = r129El('.r129-load'); if(ld){ ld.textContent = t; ld.hidden = !t; } }
function r129Fit(C, t){ const need = r129Need(C); C.a = Math.max(0, t); C.b = C.a + need; C.at = C.a; }
async function r129Better(){
  const C = R129.cut; if(!C || C.working) return; const clip = r129Clip(C), s = C.shots[C.i]; r129Say('Looking for the steadiest part…');
  const x = await r129ScanGet(clip); if(R129.cut!==C || r129Clip(C)!==clip) return; r129Say('');
  const b = x && r129Best(clip, r129Need(C), C.alt ? [] : [[s.t - 0.2, s.t + r129Need(C) + 0.2]]);
  if(!b){ showToast(x ? 'No other steady part in this clip. Try “Other clips”.' : 'Couldn’t look at this clip.', {icon:'&#127916;'}); return; }
  r129Fit(C, b.t); if(C.px && C.a >= C.win[0] && C.b <= C.win[1]){ r129Seek(C.a); r129Side(); } else { C.zoom = C.alt ? 'all' : 'near'; r129Load(); }
}
// the client's footage, to pick from
async function r129BankLoad(C){
  const j = r94Job(C.job), A = r94App(); if(R129.bank[C.job]) return R129.bank[C.job]; let L = [];
  for(const d of r111Dirs(j)){ try{ arr(await A.ftFiles({dir:d})).forEach(function(f){ if(f && f.path && !L.some(function(x){ return x.path===f.path; })) L.push({path:f.path, name:r129Base(f.path), note:String(f.note || '')}); }); }catch(e){} }
  arr(j.clips).forEach(function(c){ if(c && c.path && !L.some(function(x){ return x.path===c.path; })) L.push({path:c.path, name:r129Base(c.path), note:''}); });
  R129.bank[C.job] = L; return L;
}
function r129BankHtml(C, q){
  const L = arr(R129.bank[C.job]), inV = {}; C.shots.forEach(function(s){ inV[s.clip] = 1; }); const own = C.shots[C.i].clip, M = r129S().r129M; q = String(q || '').toLowerCase().trim();
  const num = function(p){ const m = /(\d+)\D*$/.exec(r129Base(p).replace(/\.\w+$/, '')); return m ? Number(m[1]) : 0; }, n0 = num(own);
  const F = L.filter(function(x){ return x.path!==own && (!q || (x.name+' '+x.note).toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return Math.abs(num(a.path) - n0) - Math.abs(num(b.path) - n0); }).slice(0, 60);
  return '<input class="input" id="r129BQ" placeholder="Find a clip" value="'+escapeHtml(q)+'"><div class="r129-bl">'+(F.length ? F.map(function(x){
    const bad = M.some(function(m){ return m.clip===x.path && m.tag!=='use' && m.tag!=='note'; }), th = R129.thumb[x.path];
    return '<button class="r129-bc'+(C.alt===x.path ? ' is-on' : '')+'" data-r129="clip" data-p="'+escapeHtml(x.path)+'"><span class="r129-bt" data-bt="'+escapeHtml(x.path)+'">'+(th ? '<img alt="" src="'+th+'">' : '')+'</span><b>'+escapeHtml(x.name.replace(/\.\w+$/, ''))+'</b>'+(inV[x.path] ? '<em>in the video</em>' : bad ? '<em class="is-bad">marked</em>' : x.note ? '<em>'+escapeHtml(x.note.slice(0, 40))+'</em>' : '')+'</button>'; }).join('') : '<div class="r129-be">'+(L.length ? 'No clip by that name.' : 'No footage found for this client.')+'</div>')+'</div>';
}
function r129BankPaint(){
  const C = R129.cut, box = r129El('#r129Bank'), A = r94App(); if(!C || !box || box.hidden) return; const inp = box.querySelector('#r129BQ'), q = inp ? inp.value : '', foc = inp && document.activeElement===inp;
  box.innerHTML = r129BankHtml(C, q); const i2 = box.querySelector('#r129BQ'); if(i2){ i2.addEventListener('input', function(){ clearTimeout(R129.bq); R129.bq = setTimeout(r129BankPaint, 160); }); if(foc){ i2.focus(); try{ i2.setSelectionRange(q.length, q.length); }catch(e){} } }
  // stills, a few at a time
  const want = [].map.call(box.querySelectorAll('[data-bt]'), function(e){ return e.getAttribute('data-bt'); }).filter(function(p){ return !R129.thumb[p]; }).slice(0, 12), k = ++R129.bseq;
  (async function(){ for(const p of want){ if(R129.cut!==C || R129.bseq!==k) return; let u = ''; try{ u = r129Img(arr(await A.edFrames(p, [1], 140))[0]); }catch(e){} R129.thumb[p] = u || 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; const e2 = r129El('[data-bt="'+String(p).replace(/"/g, '\\"')+'"]'); if(u && e2) e2.innerHTML = '<img alt="" src="'+u+'">'; } if(want.length===12 && R129.cut===C && R129.bseq===k) r129BankPaint(); })();
}
R129.bseq = 0;
async function r129BankToggle(){
  const C = R129.cut, box = r129El('#r129Bank'), ml = r129El('#r129Marks'); if(!C || !box) return; box.hidden = !box.hidden; if(ml) ml.hidden = !box.hidden; const b = r129El('[data-r129="bank"]'); if(b) b.classList.toggle('is-on', !box.hidden);
  if(box.hidden) return; if(!R129.bank[C.job]){ box.innerHTML = '<div class="r129-be">Looking through the footage…</div>'; await r129BankLoad(C); } if(R129.cut===C) r129BankPaint();
}
// look at another clip for this shot: whole clip on the bar, the selection on its steadiest part
async function r129Try(path){
  const C = R129.cut; if(!C || !path) return; C.alt = path===C.shots[C.i].clip ? null : path; if(!C.alt){ r129Pick(C.i); return; }
  C.zoom = 'all'; const zb = r129El('[data-r129="zoom"]'); if(zb) zb.textContent = 'Close up'; r129Fit(C, 0); r129Load(); r129BankMark();
  const x = await r129ScanGet(path); if(R129.cut!==C || C.alt!==path) return; const b = x && r129Best(path, r129Need(C), []); if(b && Math.abs(b.t - C.a) > 0.04){ r129Fit(C, b.t); if(C.px) r129Seek(C.a); else r129Paint(); }
}
function r129BankMark(){ const C = R129.cut, box = r129El('#r129Bank'); if(C && box) box.querySelectorAll('.r129-bc').forEach(function(b){ b.classList.toggle('is-on', b.getAttribute('data-p')===C.alt); }); }
function r129Describe(C){ return Object.keys(C.swaps).map(Number).sort(function(a, b){ return a - b; }).map(function(i){ const w = C.swaps[i]; return 'Shot '+(i + 1)+' ('+r121Ms(C.shots[i].at)+'): now '+r129Base(w.clip)+' from '+r129F(w.t)+(w.was ? ' (was '+r129Base(w.was.clip)+' from '+r129F(w.was.t)+')' : ''); }); }
// make the quick copy with every swap so far (always from the version he opened, so swaps never pile up errors)
async function r129Render(C){
  const j = r94Job(C.job), A = r94App(), vb = r129BaseV(C); if(!j || !A || !A.edSwap || !vb) return {ok:false, error:'The quick version needs the Mac app.'};
  const L = Object.keys(C.swaps).map(function(i){ return C.swaps[i]; });
  if(!L.length){   // every swap was undone: back to the version he opened
    if(C.qv){ j.versions = arr(j.versions).filter(function(x){ return x!==C.qv; }); C.qv = null; ui.r94RevV = null; persist('business'); } return {ok:true, shots:null, back:true};
  }
  const n = C.qv ? C.qv.v : arr(j.versions).reduce(function(m, x){ return Math.max(m, x.v || 0); }, 0) + 1;
  const dir = C.qv ? C.qv.dir : String(vb.dir || '').replace(/\/[^/]+$/, '')+'/v'+n, k = (C.qn = (C.qn || 0) + 1), title = String(j.title || 'Video').replace(/[\/:*?"<>|]+/g, ' ').trim().slice(0, 70) || 'Video';
  const out = dir+'/'+title+' v'+n+' quick'+(k > 1 ? ' '+k : '')+'.mp4';
  const r = await A.edSwap({meta:r121Shots(vb), out:out, swaps:L.map(function(w){ return {i:w.i, clip:w.clip, t:w.t}; }), cache:r129Cache(j, vb), drop:C.qv ? C.qv.video : ''});
  if(!r || !r.ok) return r || {ok:false, error:'The quick version didn’t render.'};
  const notes = {guesses:r129Describe(C).slice(0, 8), questions:[], not_checked:['Quick version: the swapped shots are not stabilized yet']};
  if(!C.qv){ const pl = JSON.parse(JSON.stringify(vb.plan || {})); C.qv = {v:n, at:Date.now(), plan:pl, cutlist:vb.cutlist, dir:dir, video:r.video, xml:'', srt:vb.srt || '', script:vb.script || '', redo:'', steps:0, fx:1, r129Q:{base:vb.v, swaps:[]}}; j.versions.push(C.qv); }
  C.qv.video = r.video; C.qv.at = Date.now(); C.qv.plan.notes = notes; if(r.dur) C.qv.plan.duration = r.dur; C.qv.r129Q.swaps = L.map(function(w){ return {i:w.i, clip:w.clip, t:w.t, was:w.was || null}; });
  const used = {}; arr(vb.clips).forEach(function(p){ used[p] = 1; }); arr(r.shots).forEach(function(x){ if(x && x.clip) used[x.clip] = 1; }); C.qv.clips = Object.keys(used);
  ui.r94RevV = n; persist('business'); return r;
}
async function r129Put(clip, t){
  const C = R129.cut; if(!C || C.working) return; const i = C.i, s = C.shots[i]; clip = clip || r129Clip(C); t = t==null ? C.a : t;
  const was = C.swaps[i] ? C.swaps[i].was : {clip:s.clip, t:s.t}, prev = C.swaps[i] || null;
  if(was && was.clip===clip && Math.abs(was.t - t) < 0.03) delete C.swaps[i]; else C.swaps[i] = {i:i, clip:clip, t:Math.round(t*100)/100, was:was};
  C.working = true; r129Say('Swapping the shot…'); const d = document.getElementById('r129Cut'); if(d) d.classList.add('is-work');
  let r = null; try{ r = await r129Render(C); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  if(R129.cut!==C) return; C.working = false; if(d) d.classList.remove('is-work');
  if(!r || !r.ok){ if(prev) C.swaps[i] = prev; else delete C.swaps[i]; r129Say(''); showToast((r && r.error) || 'The quick version didn’t render.', {icon:'&#9888;&#65039;'}); r129Side(); return; }
  const w = C.swaps[i]; s.clip = w ? w.clip : was.clip; s.t = w ? w.t : was.t; C.alt = null; C.zoom = 'near'; const zb = r129El('[data-r129="zoom"]'); if(zb) zb.textContent = 'Whole clip'; r129Fit(C, s.t); playTick();
  const th = r129El('[data-th="'+i+'"]'), A = r94App(), vid = C.qv ? C.qv.video : (r129BaseV(C) || {}).video;
  if(th && A && vid) A.edFrames(vid, [s.at + Math.min(s.dur/2, 0.6)], 120).then(function(F){ const u = r129Img(arr(F)[0]); if(u && R129.cut===C) th.innerHTML = '<img alt="" src="'+u+'">'; }).catch(function(){});
  await r129Load(); if(R129.cut===C) r129Watch();
}
function r129Unswap(i){ const C = R129.cut; if(!C || C.working || !C.swaps[i]) return; const w = C.swaps[i]; C.i = i; C.alt = null; r129Put(w.was.clip, w.was.t); }
// one press: the steadiest other part of this clip; if it has none, the nearest clip (shot right before or after) that isn't in the video
async function r129AutoSwap(){
  const C = R129.cut; if(!C || C.working) return; const i = C.i, s = C.shots[i], need = r129Need(C); r129Say('Finding a better shot…');
  const tried = (C.tried = C.tried || {}); tried[i] = tried[i] || []; tried[i].push([s.clip, s.t]);
  const skip = function(clip){ return tried[i].filter(function(x){ return x[0]===clip; }).map(function(x){ return [x[1] - 0.2, x[1] + need + 0.2]; }); };
  let pick = null; const x0 = await r129ScanGet(s.clip); if(R129.cut!==C || C.i!==i) return;
  const b0 = x0 && r129Best(s.clip, need, skip(s.clip)); if(b0 && b0.score < 4) pick = {clip:s.clip, t:b0.t};
  if(!pick){
    const L = await r129BankLoad(C); if(R129.cut!==C || C.i!==i) return; const inV = {}; C.shots.forEach(function(q){ inV[q.clip] = 1; });
    const num = function(p){ const m = /(\d+)\D*$/.exec(r129Base(p).replace(/\.\w+$/, '')); return m ? Number(m[1]) : 0; }, n0 = num(s.clip), dir = s.clip.replace(/\/[^/]+$/, '');
    const near = L.filter(function(q){ return !inV[q.path] && q.path.replace(/\/[^/]+$/, '')===dir; }).sort(function(a, b){ return Math.abs(num(a.path) - n0) - Math.abs(num(b.path) - n0); }).slice(0, 4);
    for(const q of near){ const x = await r129ScanGet(q.path); if(R129.cut!==C || C.i!==i) return; const b = x && r129Best(q.path, need, skip(q.path)); if(b && b.score < 4){ pick = {clip:q.path, t:b.t}; break; } }
    if(!pick && b0) pick = {clip:s.clip, t:b0.t};
  }
  r129Say(''); if(!pick){ showToast('Nothing steadier nearby. Pick one from “Other clips”.', {icon:'&#127916;'}); return; }
  r129Put(pick.clip, pick.t);
}
// the shot in the finished video (the quick copy once there is one)
function r129WatchOff(){ const w = r129El('#r129W'); if(w && !w.hidden){ try{ w.pause(); }catch(e){} w.hidden = true; } }
function r129Watch(){
  const C = R129.cut, w = r129El('#r129W'); if(!C || !w) return; if(!w.hidden){ r129WatchOff(); return; }
  const j = r94Job(C.job), v = C.qv || arr(j && j.versions).find(function(x){ return x.v===C.v; }); if(!v || !v.video) return; const s = C.shots[C.i], main = r129Vid(); if(main) try{ main.pause(); }catch(e){}
  const src = 'file://'+encodeURI(v.video)+'#'+(v.at || 0), a = Math.max(0, s.at - 0.8), b = s.at + s.dur + 0.8;
  const go = function(){ try{ w.currentTime = a; const pr = w.play(); if(pr && pr.catch) pr.catch(function(){}); }catch(e){} const tick = function(){ if(R129.cut!==C || w.hidden || w.paused) return; if(w.currentTime >= b){ w.pause(); return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  w.hidden = false; if(w.getAttribute('data-src')!==src){ w.setAttribute('data-src', src); w.src = src; w.addEventListener('loadedmetadata', go, {once:true}); } else go();
}
// say it instead of typing it (the Mac's own transcriber; nothing leaves the Mac)
function r129MicOff(){ const M = R129.mic; if(!M) return; R129.mic = null; try{ M.rec.onstop = null; if(M.rec.state!=='inactive') M.rec.stop(); }catch(e){} try{ M.stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} if(M.btn) M.btn.classList.remove('is-rec', 'is-busy'); }
async function r129Mic(btn, input){
  const A = r94App(); if(!btn || !input || !A || !A.edHear) return;
  if(R129.mic){ const M = R129.mic; try{ M.rec.stop(); }catch(e){} return; }
  if(btn.classList.contains('is-busy')) return;
  let stream = null; try{ stream = await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ showToast('The microphone isn’t allowed for Operator.', {icon:'&#127908;'}); return; }
  let rec; try{ rec = new MediaRecorder(stream); }catch(e){ stream.getTracks().forEach(function(t){ t.stop(); }); return; }
  const parts = [], M = R129.mic = {rec:rec, stream:stream, btn:btn}; btn.classList.add('is-rec');
  rec.ondataavailable = function(e){ if(e.data && e.data.size) parts.push(e.data); };
  rec.onstop = async function(){
    try{ stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} if(R129.mic===M) R129.mic = null; btn.classList.remove('is-rec'); btn.classList.add('is-busy');
    try{
      const buf = await new Blob(parts).arrayBuffer(), u8 = new Uint8Array(buf); let bin = ''; for(let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      const r = await A.edHear({b64:btoa(bin)});
      if(r && r.ok && r.text){ input.value = (input.value ? input.value.replace(/\s+$/, '')+' ' : '')+r.text; try{ input.dispatchEvent(new Event('input', {bubbles:true})); input.focus(); }catch(e){} }
      else showToast((r && r.error) || 'I didn’t catch that.', {icon:'&#127908;'});
    }catch(e){} btn.classList.remove('is-busy');
  };
  try{ rec.start(); }catch(e){ r129MicOff(); return; } setTimeout(function(){ if(R129.mic===M) try{ rec.stop(); }catch(e){} }, 90000);
}
// the Studio chats get the same button
ACTIONS.r129Say = function(el){ const box = el.closest('.r94-in') || el.parentElement, ta = box && box.querySelector('textarea'); if(ta) r129Mic(el, ta); };
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments), A = r94App(); if(typeof h!=='string' || !A || !A.edHear) return h;
  const t = r124Tpl(h), inp = t.content.querySelector('.r94-in'), ta = inp && inp.querySelector('textarea'); if(!ta || inp.querySelector('.r129-mic')) return h;
  const send = inp.querySelector('[data-action="r94Send"]'); const b = '<button class="r129-mic'+(R129.mic && R129.mic.chat===(j && j.id) ? ' is-rec' : '')+'" data-action="r129Say" data-id="'+escapeHtml(j && j.id || '')+'" aria-label="Say it" title="Say it">'+R129_MIC+'</button>';
  if(send) send.insertAdjacentHTML('beforebegin', b); else inp.insertAdjacentHTML('beforeend', b); return t.innerHTML;
}; })(r94ChatHtml);

// a quick version in Review: what it is, and one button to have it made properly
ACTIONS.r129Polish = function(el, e, id){
  const j = r94Job(id), v = j && r121RevV(j), Q = v && v.r129Q; if(!Q) return;
  const L = arr(Q.swaps).map(function(w){ return '- Shot '+(w.i + 1)+': now '+r129Base(w.clip)+' from '+r129F(w.t)+' s'+(w.was ? ' (was '+r129Base(w.was.clip)+' from '+r129F(w.was.t)+' s)' : '')+'. Full path: '+w.clip; });
  r94Chat(j.id, 'v'+v.v+' is my quick version of v'+Q.base+': I swapped these shots by hand.\n'+L.join('\n')+'\nMake the real version: exactly v'+Q.base+' with exactly these swaps and the same timing, stabilized, graded and framed properly. Keep my picks; if one of them can’t be made steady, tell me which instead of changing it.');
};
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j) return h; const v = r121RevV(j); if(!v || !v.r129Q || r107Busy(j)) return h;
  const t = r124Tpl(h), rv = t.content.querySelector('.r94-rv'), sh = rv && rv.querySelector('.r94-sh'); if(!sh) return h; const n = arr(v.r129Q.swaps).length;
  sh.insertAdjacentHTML('afterend', '<div class="r126-mx r129-qk"><i></i><b>Quick version: '+n+' shot'+(n===1 ? '' : 's')+' swapped by hand, not stabilized</b><span class="r91-sp"></span><button class="btn btn-sm btn-primary" data-action="r129Polish" data-id="'+j.id+'">Polish it</button></div>');
  return t.innerHTML;
}; })(r94ReviewHtml);

// ================= 1c) whose footage: he says once, or moves it =================
// He said (Dec 25): "it said it was from another client but that's just not true… I want a way to easily move the footage."
// The warning only knows which folder a clip sits in, so it says that. "It's theirs" is remembered for that clip everywhere;
// "Move it to their folder" really moves the file on the drive (after asking), and every video that used it follows.
function r129Own(){ const S = r129S(); S.r129Own = S.r129Own && typeof S.r129Own==='object' ? S.r129Own : {}; return S.r129Own; }
r126Mix = (function(base){ return function(j, v){ const M = base.apply(this, arguments), O = r129Own(); if(!j || !M.length) return M; return M.map(function(x){ return Object.assign({}, x, {files:x.files.filter(function(p){ return O[p]!==j.clientId; })}); }).filter(function(x){ return x.files.length; }); }; })(r126Mix);
r126MixLine = (function(base){ return function(M){ const n = M.reduce(function(a, x){ return a + x.files.length; }, 0); return n+' clip'+(n===1 ? ' is' : 's are')+' in '+M.map(function(x){ return r126CliLabel(x.c); }).join(' and ')+'’s folder'; }; })(r126MixLine);
ACTIONS.r126MixOk = (function(base){ return function(el, e, id){ const j = r94Job(id), F = j && j.clientId ? [].concat.apply([], r126Mix(j).map(function(x){ return x.files; })) : []; const r = base.apply(this, arguments); if(F.length){ const O = r129Own(); F.forEach(function(p){ O[p] = j.clientId; }); persist('business'); } return r; }; })(ACTIONS.r126MixOk);
function r129Repath(map){
  const S = r129S(), f = function(p){ return map[p] || p; }; let n = 0;
  S.jobs.concat([S.mk]).forEach(function(j){ if(!j) return; arr(j.clips).forEach(function(c){ if(c && map[c.path]){ c.path = map[c.path]; n++; } }); arr(j.versions).forEach(function(v){ if(arr(v.clips).some(function(p){ return map[p]; })){ v.clips = v.clips.map(f); j.r129Mv = arr(j.r129Mv).concat(Object.keys(map).filter(function(p){ return v.clips.indexOf(map[p]) >= 0; }).map(function(p){ return {from:p, to:map[p]}; })).slice(-60); n++; } arr(v.r129Q && v.r129Q.swaps).forEach(function(w){ w.clip = f(w.clip); }); }); if(j.r126Fine) j.r126Fine = arr(j.r126Fine).map(f); });
  S.r129M.forEach(function(m){ m.clip = f(m.clip); if(m.uc) m.uc = f(m.uc); }); const O = r129Own(); Object.keys(map).forEach(function(p){ if(O[p]){ O[map[p]] = O[p]; delete O[p]; } });
  R129.bank = {}; return n;
}
ACTIONS.r129Move = async function(el, e, id){
  const j = r94Job(id), A = r94App(); if(!j || !A || !A.ftMove) return; const M = r126Mix(j), to = r103Kit(j.clientId).dir; if(!M.length) return;
  if(!to){ showToast('Set '+r94CliName(j)+'’s footage folder first (Footage tab).', {icon:'&#128193;'}); return; }
  const files = [].concat.apply([], M.map(function(x){ return x.files; })), n = files.length, who = M.map(function(x){ return r126CliLabel(x.c); }).join(' and ');
  if(!(await uiConfirm({title:'Move '+n+' clip'+(n===1 ? '' : 's')+' to '+r94CliName(j)+'’s folder?', text:files.map(r129Base).slice(0, 8).join(', ')+(n > 8 ? '…' : '')+' · from '+who+'’s folder, on the drive.', ok:'Move'}))) return;
  let r = null; try{ r = await A.ftMove({files:files, to:to, from:[].concat.apply([], M.map(function(x){ return r126KitDirs(x.c.id); }))}); }catch(x){ r = {ok:false, error:String(x && x.message || x), moved:[]}; }
  const map = {}; arr(r && r.moved).forEach(function(x){ map[x.from] = x.to; }); const k = Object.keys(map).length;
  if(k){ r129Repath(map); persist('business'); playTick(); }
  showToast(k ? k+' clip'+(k===1 ? '' : 's')+' moved to '+r94CliName(j)+'’s folder.'+(arr(r.failed).length ? ' '+r.failed.length+' couldn’t be moved.' : '') : ((r && r.error) || 'Couldn’t move them.'), {icon:k ? '&#128193;' : '&#9888;&#65039;'}); renderView();
};
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j || h.indexOf('r126MixOk') < 0) return h;
  const t = r124Tpl(h), ok = t.content.querySelector('[data-action="r126MixOk"]'), fix = t.content.querySelector('[data-action="r126MixFix"]'); if(!ok || !fix) return h;
  const M = r126Mix(j), n = M.reduce(function(a, x){ return a + x.files.length; }, 0), nm = r94CliName(j), one = n===1;
  ok.textContent = (one ? 'It’s ' : 'They’re ')+nm+(/s$/i.test(nm) ? '’' : '’s'); fix.textContent = 'Re-edit without '+(one ? 'it' : 'them'); fix.className = 'btn btn-sm btn-ghost';
  if(r94App() && r94App().ftMove) ok.insertAdjacentHTML('afterend', '<button class="btn btn-sm btn-ghost" data-action="r129Move" data-id="'+j.id+'">Move '+(one ? 'it' : 'them')+' to their folder</button>');
  return t.innerHTML;
}; })(r94ReviewHtml);
r111Sys = (function(base){ return function(j){
  const s = base.apply(this, arguments); if(typeof s!=='string' || !j) return s; let x = '';
  try{
    const O = r129Own(), mine = Object.keys(O).filter(function(p){ return O[p]===j.clientId; }).slice(-40), mv = arr(j.r129Mv).slice(-30);
    if(mine.length) x += '\n\n# Clips filed in another client’s folder that are '+r94CliName(j)+'’s (he confirmed)\n'+mine.join('\n');
    if(mv.length) x += '\n\n# Clips he moved on the drive (older scripts still have the old path: use the new one)\n'+mv.map(function(m){ return m.from+' → '+m.to; }).join('\n');
  }catch(e){}
  return s+x;
}; })(r111Sys);

// ================= 2) Autopilot =================
function r129Count(cid){ return r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && ['review', 'queued', 'planning', 'rendering', 'waiting'].indexOf(j.status) >= 0; }).length; }
function r129Pace(c){ const d = r127Reel(c); if(!d) return 1; const t = monthlyTargetFor(d) || 0; return t ? deliverableMonthCount(d)/t : 1; }
function r129Missed(cid){ const m = r129S().r129A.miss[cid]; return !!m && m.n >= 2 && Date.now() - m.at < 20*3600000; }
function r129Cands(){
  const A = r129S().r129A;
  return r94Clients().filter(function(c){ return !A.off[c.id] && r126KitDirs(c.id).length && r129Count(c.id) < A.per && !r129Missed(c.id); })
    .sort(function(a, b){ return r129Pace(a) - r129Pace(b) || r129Count(a.id) - r129Count(b.id); });
}
// a script that was filmed and never edited comes before a free idea
function r129Filmed(cid){
  const lo = addDays(todayStr(), -75); let hit = null;
  r90Shoots().filter(function(s){ return (s.clientId || '')===cid && s.guide && s.date >= lo; }).sort(function(a, b){ return a.date > b.date ? -1 : 1; }).forEach(function(s){
    if(hit) return; const v = arr(s.guide.videos).find(function(x){ return x.rec && !(x.job && r94Job(x.job) && !r94Job(x.job).drop) && !x.r129No; }); if(v) hit = {s:s, v:v}; });
  return hit;
}
function r129Used(cid){ const seen = {}; r94S().jobs.forEach(function(j){ if(j.drop || j.clientId!==cid) return; arr(j.versions).slice(-1).forEach(function(v){ arr(v.clips).forEach(function(p){ seen[r129Base(p)] = 1; }); }); }); return Object.keys(seen); }
function r129Brief(c){
  const name = r126CliLabel(c), used = r129Used(c.id), titles = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===c.id && j.title; }).map(function(j){ return j.title; });
  return 'Autopilot: nobody asked for this one. Make one new, finished video for '+name+' that is ready to post.\n'+
    '1. Look first: what has already been made for them (the list below and their folder under Ai editing) and what footage they have. Pick an idea they don’t have yet: a different angle and hook, built mostly from clips that were never used. Never remake a past video, and never the same hook twice.\n'+
    '2. Newest footage first. Everything in the Algorithm and in this client’s rules applies.\n'+
    '3. Name it yourself: a short title (the title when you deliver), and write the caption.\n'+
    '4. If there isn’t enough unused footage for something good, don’t force it: say so in one line and stop without delivering.\n'+
    (titles.length ? '\nAlready made for '+name+': '+titles.slice(-60).join('; ')+'.' : '')+
    (used.length ? '\nClips already used in their videos: '+used.slice(-160).join(', ')+'.' : '');
}
function r129Make(c){
  const S = r129S(), A = S.r129A, f = r129Filmed(c.id); let j = null;
  if(f && typeof r97DoEdit==='function'){ try{ j = r97DoEdit(f.s.id, f.v.id); }catch(e){ j = null; } if(!j) f.v.r129No = 1; }
  if(!j){
    j = r94NewJob({clientId:c.id, niche:r93ClientNiche(c), len:30, title:'Autopilot · '+r126CliLabel(c)+' · '+new Date().toLocaleDateString(undefined, {month:'short', day:'numeric'}), brief:r129Brief(c), dir:r103Kit(c.id).dir || '', find:r126CliLabel(c)});
    j.r129Name = 1; S.jobs.push(j); j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; j.queuedAt = Date.now();
  }
  j.r129A = Date.now(); j.r109M = 'auto'; A.log.unshift({at:Date.now(), cid:c.id, job:j.id}); A.log = A.log.slice(0, 40);
  persist('business'); setTimeout(r94Work, 50); return j;
}
function r129Idle(){ return !Object.keys(R125.live).length && !r125Line().length && !r94S().jobs.some(function(j){ return !j.drop && ['planning', 'rendering'].indexOf(j.status) >= 0; }); }
function r129Line(){
  const A = r129S().r129A; if(!A.on) return '';
  const run = r94S().jobs.find(function(j){ return j.r129A && !j.drop && ['queued', 'planning', 'rendering'].indexOf(j.status) >= 0; });
  if(run) return 'Making “'+(run.r129Name ? 'a new video' : run.title)+'” for '+r94CliName(run);
  if(!r94App()) return 'Runs on the Mac';
  if(typeof navigator!=='undefined' && navigator.onLine===false) return 'Waiting for the internet';
  if(A.until && A.until > Date.now()) return 'Waiting until '+new Date(A.until).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})+': the plan hit its limit';
  if(R91.ready===false) return 'Waiting for the editing engine';
  if(!r129Idle()) return 'Your videos go first';
  if(R129.why) return R129.why;
  return r129Cands().length ? 'Starting the next one' : 'Every client has '+A.per+' waiting. Review some and it makes more.';
}
async function r129Tick(){
  const S = r129S(), A = S.r129A, App = r94App(); r129After();
  if(!A.on || !App || R129.busy || R129.cut) return; if(typeof navigator!=='undefined' && navigator.onLine===false) return;
  if(A.until && A.until > Date.now()) return; if(!r129Idle() || Date.now() - R129.last < 60000) return;
  const L = r129Cands(); if(!L.length){ R129.why = ''; return; }
  R129.busy = true;
  try{
    try{ const st = await App.edStatus(); R91.ready = !!(st && st.ready); }catch(e){} if(!R91.ready) return;
    let c = null; for(let i = 0; i < L.length && !c; i++){ const d = r126KitDirs(L[i].id)[0]; let ok = false; try{ const r = await App.edLs({path:d}); ok = !!(r && r.ok && arr(r.items).length); }catch(e){} if(ok) c = L[i]; }
    if(!c){ R129.why = 'Their footage drive isn’t plugged in'; try{ renderView(); }catch(e){} return; }
    R129.why = ''; if(!A.on || !r129Idle()) return;
    R129.last = Date.now(); r129Make(c); try{ renderView(); }catch(e){}
  } finally { R129.busy = false; }
}
// what happened to the ones it started: a name of its own, a miss when it came back empty, a wait when the plan is used up
function r129After(){
  const S = r129S(), A = S.r129A; let ch = false;
  S.jobs.forEach(function(j){
    if(!j.r129A || j.drop) return; const v = r94Ver(j);
    if(j.r129Name && v && v.plan && v.plan.title && v.plan.title!==j.title){ j.title = String(v.plan.title).slice(0, 90); delete j.r129Name; ch = true; }
    if(j.r129End || r107Busy(j)) return;
    if(j.status==='review' && v){ j.r129End = 1; delete A.miss[j.clientId]; ch = true; }
    else if(j.status==='failed' || j.status==='waiting'){
      j.r129End = 1; ch = true;
      if(R126_LIMIT.test(String(j.err || '')+' '+String((arr(j.chat).slice(-1)[0] || {}).text || ''))) A.until = Date.now() + 45*60000;
      else { const m = A.miss[j.clientId] = A.miss[j.clientId] || {n:0, at:0}; m.n = Date.now() - m.at > 20*3600000 ? 1 : m.n + 1; m.at = Date.now(); }
    }
  });
  if(ch) persist('business');
}
ACTIONS.r129Auto = function(){ const A = r129S().r129A; A.on = !A.on; A.until = 0; if(A.on) A.miss = {}; R129.why = ''; R129.last = 0; persist('business'); playTick(); renderView(); if(A.on) setTimeout(r129Tick, 1500); };
ACTIONS.r129AutoCli = function(el, e, id){ const A = r129S().r129A; if(A.off[id]) delete A.off[id]; else A.off[id] = 1; persist('business'); renderView(); };
function r129AutoHtml(){
  const A = r129S().r129A, L = r94Clients().filter(function(c){ return r126KitDirs(c.id).length; });
  return '<section class="r129-ap'+(A.on ? ' is-on' : '')+'"><button class="r129-sw" role="switch" aria-checked="'+(A.on ? 'true' : 'false')+'" aria-label="Autopilot" data-action="r129Auto"><i></i></button>'+
    '<div class="r129-apt"><b>Autopilot</b>'+(A.on ? '<span>'+escapeHtml(r129Line())+'</span>' : '')+'</div><span class="r91-sp"></span>'+
    (A.on ? '<div class="r129-apc">'+L.map(function(c){ const off = !!A.off[c.id]; return '<button class="'+(off ? '' : 'is-on')+'" data-action="r129AutoCli" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+(off ? '' : ' <small>'+Math.min(r129Count(c.id), A.per)+'/'+A.per+'</small>')+'</button>'; }).join('')+'</div>' : '')+'</section>';
}
r94QueueHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !r94App()) return h;
  const t = r124Tpl(h), root = t.content.querySelector('.r94') || t.content.firstElementChild; if(!root) return r129AutoHtml()+h;
  root.insertAdjacentHTML('afterbegin', r129AutoHtml());
  r94S().jobs.forEach(function(j){ if(!j.r129A || j.drop) return; const b = root.querySelector('.r94-q [data-id="'+j.id+'"]'), row = b && b.closest('.r94-q'), w = row && row.querySelector('.r94-qw b'); if(w && !w.querySelector('.r129-tg')) w.insertAdjacentHTML('beforeend', ' <span class="r129-tg">Autopilot</span>'); });
  return t.innerHTML;
}; })(r94QueueHtml);
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j || !j.r129A) return h;
  const t = r124Tpl(h), h3 = t.content.querySelector('.r94-rv .r94-sh h3'); if(!h3) return h; h3.insertAdjacentHTML('beforeend', ' <span class="r129-tg">Autopilot</span>'); return t.innerHTML;
}; })(r94ReviewHtml);
setInterval(function(){ try{ r129Tick(); }catch(e){} }, 45000);
setTimeout(function(){ try{ r129Tick(); }catch(e){} }, 20000);

// the phone: the switch, and what it's doing
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ const A = r129S().r129A; o.auto = {on:!!A.on, line:r129Line()}; }catch(e){} return o; }; })(r94PhoneEd);
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); if(o && j && j.r129A) o.autopilot = 1; return o; }; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edAuto'){ const A = r129S().r129A; if(!!A.on!==!!(a && a.on)) ACTIONS.r129Auto(); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

if(typeof R108_LOG==='object') Object.assign(R108_LOG, {
  my3ac2lj4la6e:['done', '4.60', 'The warning now says what it knows (“1 clip is in Brothers Mechanical’s folder”) and the buttons say what they do: “It’s Key Foods’” (remembered for that clip everywhere), “Move it to their folder” (moves the file on the drive after asking), “Re-edit without it” (a new version with only that client’s clips).', 'Content → Studio → Review'],
});
