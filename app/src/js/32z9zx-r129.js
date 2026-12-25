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
  const part = r129F(m.a)+'–'+r129F(m.b), head = 'Shot '+m.shot+' ('+r121Ms(m.at)+', '+r129Base(m.clip)+', the video uses '+r129F(m.ua)+'–'+r129F(m.ub)+')';
  const n = m.note ? ' “'+m.note+'”' : '';
  if(m.tag==='use') return '- '+head+': use '+part+' of this clip instead.'+n;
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

function r129Win(C){ const s = C.shots[C.i], D = C.dur[s.clip] || 0; let a, b;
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
  set('.r129-used', s.t, s.t + s.dur); set('.r129-sel', C.a, C.b); set('.r129-ph', now);
  const T = r129El('#r129T'); if(T) T.textContent = r129F(C.a)+' – '+r129F(C.b)+' · '+(Math.round((C.b - C.a)*10)/10)+' s';
  const N = r129El('#r129At'); if(N) N.textContent = r129F(now);
}
function r129Bands(){
  const C = R129.cut, tr = r129El('#r129Tr'); if(!C || !tr) return; const s = C.shots[C.i];
  tr.querySelectorAll('.r129-mk').forEach(function(e){ e.remove(); });
  r129S().r129M.filter(function(m){ return m.clip===s.clip; }).forEach(function(m){ const e = document.createElement('i'); e.className = 'r129-mk is-'+(m.tag==='use' ? 'good' : m.tag==='note' ? 'note' : 'bad'); e.style.left = r129Pct(m.a)+'%'; e.style.width = Math.max(0.4, r129Pct(m.b) - r129Pct(m.a))+'%'; tr.insertBefore(e, tr.querySelector('.r129-sel')); });
}
function r129ListHtml(){
  const C = R129.cut, L = r129Marks(C.job, true);
  return (L.length ? L.map(function(m){ return '<div class="r129-m is-'+(m.tag==='use' ? 'good' : m.tag==='note' ? 'note' : 'bad')+'"><button data-r129="goto" data-id="'+m.id+'"><b>Shot '+m.shot+' · '+escapeHtml(r129TagWord(m))+'</b><span>'+escapeHtml(r129Base(m.clip))+' · '+r129F(m.a)+'–'+r129F(m.b)+(m.note ? ' · '+escapeHtml(m.note) : '')+'</span></button><button class="r129-x" data-r129="del" data-id="'+m.id+'" aria-label="Remove">&times;</button></div>'; }).join('') : '')+
    '<button class="btn btn-primary r129-send" data-r129="send"'+(L.length ? '' : ' disabled')+'>'+(L.length ? 'Send '+L.length+' to the editor' : 'Mark a part first')+'</button>';
}
function r129Side(){ const C = R129.cut, s = C.shots[C.i], nm = r129El('.r129-nm'), ml = r129El('#r129Marks');
  if(nm) nm.innerHTML = '<b>'+escapeHtml(r129Base(s.clip))+'</b><span>Shot '+(C.i + 1)+' of '+C.shots.length+' · '+r121Ms(s.at)+' in the video</span>';
  if(ml) ml.innerHTML = r129ListHtml();
  const sh = r129El('#r129Shots'); if(sh) sh.querySelectorAll('.r129-sh').forEach(function(b, i){ b.classList.toggle('is-on', i===C.i); const n = r129S().r129M.filter(function(m){ return m.job===C.job && !m.sent && m.shot===i + 1; }).length; b.classList.toggle('has-mk', n > 0); }); }
async function r129Load(){
  const C = R129.cut, A = r94App(); if(!C) return; const s = C.shots[C.i], k = ++C.seq; C.win = r129Win(C); C.px = null;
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
function r129Pick(i, keep){ const C = R129.cut; if(!C) return; C.i = Math.max(0, Math.min(C.shots.length - 1, i)); const s = C.shots[C.i]; if(!keep){ C.a = s.t; C.b = s.t + s.dur; C.at = s.t; } r129Load(); }
function r129Play(){ const C = R129.cut, v = r129Vid(); if(!C || !C.px || !v) return;
  if(!v.paused){ v.pause(); return; } let t = r129Now(); if(t < C.a - 0.02 || t >= C.b - 0.05) { t = C.a; try{ v.currentTime = Math.max(0, t - C.px.from); }catch(e){} }
  const pr = v.play(); if(pr && pr.catch) pr.catch(function(){});
  const stop = C.b, tick = function(){ if(R129.cut!==C || v.paused) { r129Paint(); return; } if(C.px.from + v.currentTime >= stop){ v.pause(); r129Paint(); return; } r129Paint(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function r129Step(n){ const C = R129.cut, v = r129Vid(); if(!C) return; if(v && !v.paused) v.pause(); r129Seek(r129Now() + n/(C.fps || 30)); }
function r129Add(tag, note){
  const C = R129.cut; if(!C) return; const s = C.shots[C.i]; note = String(note || '').trim().slice(0, 300);
  if(tag==='note' && !note){ const inp = r129El('#r129N'); if(inp) inp.focus(); return; }
  if(C.b - C.a < 0.04) return;
  r129S().r129M.push({id:uid(), clip:s.clip, a:Math.round(C.a*100)/100, b:Math.round(C.b*100)/100, tag:tag, note:note, job:C.job, v:C.v, shot:C.i + 1, at:s.at, ua:s.t, ub:Math.round((s.t + s.dur)*100)/100, ts:Date.now(), sent:0});
  persist('business'); playTick(); const inp = r129El('#r129N'); if(inp) inp.value = ''; r129Side(); r129Bands();
}
function r129Close(){ const d = document.getElementById('r129Cut'); if(d){ const v = d.querySelector('video'); if(v) try{ v.pause(); }catch(e){} d.remove(); } document.removeEventListener('keydown', r129Key, true); const had = R129.cut; R129.cut = null; if(had) try{ renderView(); }catch(e){} }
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
}
function r129Edge(h){ const C = R129.cut; if(!C) return; const t = r129Now(); if(h==='a'){ C.a = Math.min(t, C.win[1] - 0.05); if(C.b <= C.a) C.b = Math.min(C.win[1], C.a + 1); } else { C.b = Math.max(t, C.win[0] + 0.05); if(C.a >= C.b) C.a = Math.max(C.win[0], C.b - 1); } r129Paint(); }
function r129Click(e){
  const b = e.target.closest && e.target.closest('[data-r129]'); if(!b) return; const C = R129.cut, k = b.getAttribute('data-r129'), id = b.getAttribute('data-id'); if(!C) return;
  if(k==='close') r129Close(); else if(k==='shot') r129Pick(Number(b.getAttribute('data-i')));
  else if(k==='back') r129Step(-1); else if(k==='fwd') r129Step(1); else if(k==='play') r129Play(); else if(k==='in') r129Edge('a'); else if(k==='out') r129Edge('b');
  else if(k==='used'){ const s = C.shots[C.i]; C.a = s.t; C.b = s.t + s.dur; r129Seek(s.t); }
  else if(k==='zoom'){ C.zoom = C.zoom==='all' ? 'near' : 'all'; b.textContent = C.zoom==='all' ? 'Close up' : 'Whole clip'; C.at = r129Now(); r129Load(); }
  else if(k==='tag') r129Add(id); else if(k==='add'){ const inp = r129El('#r129N'); r129Add('note', inp ? inp.value : ''); }
  else if(k==='del'){ const S = r129S(); S.r129M = S.r129M.filter(function(m){ return m.id!==id; }); persist('business'); r129Side(); r129Bands(); }
  else if(k==='goto'){ const m = r129S().r129M.find(function(x){ return x.id===id; }); if(m){ C.a = m.a; C.b = m.b; C.at = m.a; if(C.i===m.shot - 1 && C.px && m.a >= C.win[0] && m.b <= C.win[1]) r129Seek(m.a); else r129Pick(m.shot - 1, true); } }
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
  let shots = []; try{ shots = arr(JSON.parse(js || '{}').shots).filter(function(x){ return x && x.clip && Number(x.dur) > 0; }).map(function(x){ return {at:Number(x.at) || 0, dur:Number(x.dur) || 0, clip:String(x.clip), t:Number(x.t) || 0}; }); }catch(e){}
  if(!shots.length){ showToast('This version has no shot list to go through.', {icon:'&#127916;'}); return false; }
  r129Close(); const rv = document.querySelector('.r94-rv video'); let i0 = 0; if(rv){ try{ rv.pause(); }catch(e){} const t = rv.currentTime || 0; shots.forEach(function(s, i){ if(t >= s.at - 0.01) i0 = i; }); }
  const C = R129.cut = {job:j.id, v:v.v, shots:shots, i:i0, zoom:'near', dur:{}, seq:0, px:null, fps:30}; const s = shots[i0]; C.a = s.t; C.b = s.t + s.dur; C.at = s.t; C.win = r129Win(C);
  const d = document.createElement('div'); d.id = 'r129Cut'; d.className = 'r129-cut';
  d.innerHTML = '<div class="r129-box"><header class="r129-hd"><b>Clip by clip</b><span>'+escapeHtml(j.title || 'Video')+' · v'+v.v+'</span><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-r129="close">Close</button></header>'+
    '<div class="r129-shots" id="r129Shots">'+shots.map(function(x, i){ return '<button class="r129-sh" data-r129="shot" data-i="'+i+'"><span class="r129-th" data-th="'+i+'"></span><em>'+(i + 1)+'</em><small>'+r121Ms(x.at)+' · '+escapeHtml(r129Base(x.clip).replace(/\.\w+$/, ''))+'</small></button>'; }).join('')+'</div>'+
    '<div class="r129-main"><div class="r129-stage"><video id="r129V" playsinline preload="auto"></video><img id="r129Still" alt="" hidden><div class="r129-load">Opening the clip…</div></div>'+
    '<aside class="r129-side"><div class="r129-nm"></div><div class="r129-tags">'+R129_TAGS.map(function(t, i){ return '<button class="r129-tag is-'+t[0]+'" data-r129="tag" data-id="'+t[0]+'"><kbd>'+(i + 1)+'</kbd>'+t[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r129-note"><input class="input" id="r129N" placeholder="Something else about this part" maxlength="300"><button class="btn btn-sm" data-r129="add">Add</button></div><div class="r129-marks" id="r129Marks"></div></aside></div>'+
    '<div class="r129-bar"><div class="r129-ctl"><button data-r129="back" aria-label="Back one frame">&#8249;</button><button data-r129="play" class="is-play">Play</button><button data-r129="fwd" aria-label="Forward one frame">&#8250;</button><span class="r129-at" id="r129At"></span>'+
    '<button data-r129="in">Start here</button><button data-r129="out">End here</button><span class="r129-t" id="r129T"></span><span class="r91-sp"></span><button data-r129="used">The part in the video</button><button data-r129="zoom">Whole clip</button></div>'+
    '<div class="r129-track" id="r129Tr"><div class="r129-film"></div><i class="r129-used"></i><i class="r129-sel"><b data-h="a"></b><b data-h="b"></b></i><i class="r129-ph"></i></div></div></div>';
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
  // (the footage warning says what its button does)
  const fix = t.content.querySelector('[data-action="r126MixFix"]'); if(fix) fix.textContent = 'Re-edit without them';
  return t.innerHTML;
}; })(r94ReviewHtml);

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
    (A.on ? '<div class="r129-apc">'+L.map(function(c){ const off = !!A.off[c.id]; return '<button class="'+(off ? '' : 'is-on')+'" data-action="r129AutoCli" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+(off ? '' : ' <small>'+Math.min(r129Count(c.id), 9)+'/'+A.per+'</small>')+'</button>'; }).join('')+'</div>' : '')+'</section>';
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
  my3ac2lj4la6e:['done', '4.60', '“Swap them” now says what it does: “Re-edit without them”. It asks the editor for a new version that uses only that client’s own clips; nothing in your folders is touched.', 'Content → Studio → Review'],
});
