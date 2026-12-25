// ============ ROUND 137 (Dec 25, 2026) ============ the front-end editor in Review
// His notes (Dec 25, after using 4.68): "I marked a clip as shaky, then I just lost it… Let us make all the edits, then you
// can send it to queue. Maybe have a front end editor that is simple to use, then take all those inputs and feed it to the
// studio editor as a powerful and specific prompt." · "mark how shaky a clip is… if it's only a bit shaky there's probably
// a better part of that clip… If it's hella shaky, then just can that whole part." · "a way to show that clips are ok" ·
// "easier mark a bunch of clips as good or bad… highlighting the video thumbnail at the bottom" · "a clip that's good, but
// it's too long… a way to initiate a cut in them for the next version" · "audio isn't matching up or the beats just aren't
// hitting… a way to change that on the front end".
//  - Ratings: Good · OK · A bit shaky · Very shaky · Bad · Out of focus (keys 1–6; a key rates and moves on).
//  - Select many stills (drag across them, Shift-click, ⌘-click, ⌘A) and rate them all at once.
//  - Per shot: Too long · Too short · Off the beat · No point · Looks bad stabilized; "Start here / End here" cuts it down.
//  - Whole video: cuts off the beat, change the song, music too loud / quiet, too long / short.
//  - Nothing is sent while he marks. One tray lists every change, with room for his own words; "Make vN" asks once, then
//    sends ONE specific message to the editor. Rating pauses the video and the selection stays where he put it.
const R137 = {sel:{}, drag:null, skip:false};
R135_RATE.length = 0; [['good', 'Good'], ['ok', 'OK'], ['shaky1', 'A bit shaky'], ['shaky', 'Very shaky'], ['bad', 'Bad'], ['soft', 'Out of focus']].forEach(function(x){ R135_RATE.push(x); });
const R137_FIX = [['long', 'Too long'], ['short', 'Too short'], ['beat', 'Off the beat'], ['point', 'No point'], ['warp', 'Looks bad stabilized']];
const R137_WV = [['beat', 'Off the beat'], ['song', 'New song'], ['loud', 'Music loud'], ['quiet', 'Music quiet'], ['long', 'Too long'], ['short', 'Too short']];
const R137_KEEP = {good:1, ok:1};                      // ratings that are knowledge, not a change
const R137_CLIP = {point:1, warp:1};                   // fixes that say something about the raw clip (kept for every video)
function r137S(){ const S = r94S(); S.r137V = arr(S.r137V); if(!S.r137T || typeof S.r137T!=='object') S.r137T = {}; return S; }
function r137Sel(X){ const L = arr(R137.sel[X.k]).filter(function(n){ return n >= 0 && n < X.L.length; }); return L.length ? L : (X.L.length ? [r135Cur(X.j, X.v)] : []); }
function r137V(j, v, pending){ return r137S().r137V.filter(function(m){ return m.job===j.id && m.v===v.v && (!pending || !m.sent); }); }
function r137Whole(m){ return Math.abs(m.a - m.ua) < 0.03 && Math.abs(m.b - m.ub) < 0.03 && !m.uc; }
r129TagWord = (function(base){ return function(m){ const t = m && m.tag; return t==='ok' ? 'ok' : t==='shaky1' ? 'A BIT SHAKY' : t==='point' ? 'NO POINT (nothing relevant on screen)' : t==='warp' ? 'looks bad stabilized' : base.apply(this, arguments); }; })(r129TagWord);
r129Known = (function(base){ return function(j){ const s = base.apply(this, arguments); return s ? s+'\n“A bit shaky” parts can be used only as a steadier stretch of the same clip, or left unstabilized; “no point” parts are never used; “ok” parts are fine but not his favourites.' : s; }; })(r129Known);
r135Rated = function(j, v, i){ const L = r135Of(j, v, i); for(let n = L.length - 1; n >= 0; n--) if(R135_RATE.some(function(r){ return r[0]===L[n].tag; }) && r137Whole(L[n])) return L[n].tag; return L.length || r137V(j, v).some(function(m){ return m.shot===i + 1; }) ? 'note' : ''; };
function r137Fixes(j, v, i){ return r137V(j, v).filter(function(m){ return m.shot===i + 1; }).concat(r135Of(j, v, i).filter(function(m){ return R137_CLIP[m.tag]; })); }

// ---- what he sees ----
r135InHtml = function(j, v){
  const L = r135Shots(j, v); if(!L || !L.length) return ''; const X = {j:j, v:v, L:L, k:r135Key(j, v)}, sel = r137Sel(X), many = sel.length > 1, i = sel[sel.length - 1], s = L[i];
  const rate = function(t){ return sel.every(function(n){ return r135Rated(j, v, n)===t; }); }, fix = function(t){ return sel.every(function(n){ return r137Fixes(j, v, n).some(function(m){ return m.tag===t; }); }); };
  const M = many ? [] : r135Of(j, v, i).filter(function(m){ return m.tag==='note' || m.note; }), tr = many ? null : r137V(j, v).find(function(m){ return m.shot===i + 1 && m.tag==='trim'; });
  return '<div class="r135-hd"><b>'+(many ? sel.length+' shots' : 'Shot '+(i + 1))+'</b><span>'+(many ? 'selected' : 'of '+L.length)+'</span><span class="r91-sp"></span>'+(many ? '<button class="r137-clr" data-action="r137None">Clear</button>' : '<button data-action="r135Step" data-id="-1" aria-label="Shot before"'+(i ? '' : ' disabled')+'>&#8249;</button><button data-action="r135Step" data-id="1" aria-label="Next shot"'+(i < L.length - 1 ? '' : ' disabled')+'>&#8250;</button>')+'</div>'+
    '<div class="r135-nm">'+(many ? 'Shots '+sel.map(function(n){ return n + 1; }).join(', ') : escapeHtml(r129Base(s.clip).replace(/\.\w+$/, ''))+' · '+r121Ms(s.at)+' · '+(Math.round(s.dur*10)/10)+' s')+'</div>'+
    '<div class="r135-rate r137-rate">'+R135_RATE.map(function(r, n){ return '<button class="is-'+r[0]+(rate(r[0]) ? ' is-on' : '')+'" data-action="r135Rate" data-id="'+r[0]+'"><kbd>'+(n + 1)+'</kbd>'+r[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r137-fix">'+R137_FIX.map(function(f){ return '<button class="'+(fix(f[0]) ? 'is-on' : '')+'" data-action="r137Fix" data-id="'+f[0]+'">'+f[1]+'</button>'; }).join('')+'</div>'+
    (many ? '' : '<div class="r137-cut">'+(tr ? '<span>Cut to '+(Math.round((tr.b - tr.a)/(s.speed || 1)*10)/10)+'&nbsp;s</span><button data-action="r137TrimX" aria-label="Undo the cut">&#215;</button>' : '<span>Cut it</span>')+'<span class="r91-sp"></span><button data-action="r137Trim" data-id="a">Start here</button><button data-action="r137Trim" data-id="b">End here</button></div>'+
      '<div class="r135-note"><input class="input" id="r135N" placeholder="A note on this shot" maxlength="300"><button class="btn btn-sm" data-action="r135Note">Add</button></div>'+
      (M.length ? '<div class="r135-ml">'+M.map(function(m){ return '<div><span>'+escapeHtml(m.note || r129TagWord(m))+'</span><button data-action="r135Del" data-id="'+m.id+'" aria-label="Remove">&#215;</button></div>'; }).join('')+'</div>' : ''))+
    '<span class="r91-sp"></span>'+(many ? '' : '<div class="r135-do"><button class="btn btn-sm" data-action="r135Swap">Swap it for me</button><button class="btn btn-sm" data-action="r135Clip">Open the clip</button></div><button class="btn btn-sm r135-op" data-action="r135Op">Ask Op about this shot</button>');
};
function r137Changes(j, v){
  const o = [], S = r129S(); S.r129M.filter(function(m){ return m.job===j.id && !m.sent && !R137_KEEP[m.tag]; }).forEach(function(m){ o.push({id:m.id, k:'m', shot:m.shot, text:m.tag==='note' ? '“'+m.note+'”' : ((R135_RATE.concat(R137_FIX).find(function(x){ return x[0]===m.tag; }) || [0, r129TagWord(m)])[1])+(r137Whole(m) ? '' : ' (part of the clip)')}); });
  r137V(j, v, true).forEach(function(m){ const f = (m.shot ? R137_FIX : R137_WV).find(function(x){ return x[0]===m.tag; }); o.push({id:m.id, k:'v', shot:m.shot, text:R137_VLBL[m.tag] ? R137_VLBL[m.tag](m) : m.tag==='trim' ? 'Cut shorter' : f ? f[1] : m.tag}); });
  return o.sort(function(a, b){ return (a.shot || 999) - (b.shot || 999); });
}
r135TlHtml = function(j, v){
  const L = r135Shots(j, v); if(!L || !L.length) return ''; const k = r135Key(j, v), X = {j:j, v:v, L:L, k:k}, sel = r137Sel(X), T = R135.th[k] || {}, C = r137Changes(j, v), W = r137V(j, v, true), more = r137S().r137T[j.id] || '', next = Math.max.apply(null, arr(j.versions).map(function(x){ return x.v; })) + 1;
  return '<div class="r135-bar" id="r135Bar">'+L.map(function(s, n){ const r = r135Rated(j, v, n); return '<i class="'+(r ? 'is-'+r : '')+(sel.indexOf(n) >= 0 ? ' is-on' : '')+'" style="flex:'+Math.max(0.05, s.dur).toFixed(2)+'"></i>'; }).join('')+'<b class="r135-ph" id="r135Ph"></b></div>'+
    '<div class="r135-strip" id="r135Strip">'+L.map(function(s, n){ const r = r135Rated(j, v, n), fx = r137V(j, v).some(function(m){ return m.shot===n + 1; }); return '<button class="r135-sh'+(sel.indexOf(n) >= 0 ? ' is-on' : '')+(r ? ' is-'+r : '')+(fx ? ' has-fix' : '')+'" data-action="r135Pick" data-id="'+n+'"><span data-r135th="'+k+':'+n+'">'+(T[n] ? '<img alt="" src="'+T[n]+'" draggable="false">' : '')+'</span><em>'+(n + 1)+'</em><u></u></button>'; }).join('')+'</div>'+
    '<div class="r137-wv">'+R137_WV.map(function(f){ return '<button class="'+(W.some(function(m){ return !m.shot && m.tag===f[0]; }) ? 'is-on' : '')+'" data-action="r137Wv" data-id="'+f[0]+'">'+f[1]+'</button>'; }).join('')+'</div>'+
    (C.length || more ? '<div class="r137-tray"><div class="r137-th"><b>'+C.length+' change'+(C.length===1 ? '' : 's')+' for v'+next+'</b><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r135Clear">Clear</button><button class="btn btn-primary btn-sm" data-action="r135Send">Make v'+next+'</button></div>'+
      (C.length ? '<div class="r137-ch">'+C.map(function(c){ return '<span><i>'+(c.shot ? c.shot : '&#9835;')+'</i>'+escapeHtml(c.text)+'<button data-action="r137ChX" data-id="'+c.k+c.id+'" aria-label="Remove">&#215;</button></span>'; }).join('')+'</div>' : '')+
      '<textarea class="input" id="r137More" rows="2" placeholder="Anything else for v'+next+'">'+escapeHtml(more)+'</textarea></div>' : '');
};
r135Draw = (function(base){ return function(){ const ta = document.getElementById('r137More'), had = ta && document.activeElement===ta, pos = had ? ta.selectionStart : 0; base.apply(this, arguments); if(had){ const n = document.getElementById('r137More'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } } }; })(r135Draw);
document.addEventListener('input', function(e){ if(e.target && e.target.id==='r137More'){ const X = r135Now(); if(X){ r137S().r137T[X.j.id] = e.target.value.slice(0, 2000); persist('business'); } } }, true);

// ---- marking: everything stays here until "Make vN" ----
function r137Pause(){ const vd = r135Vid(); R135.stop = null; if(vd && !vd.paused) try{ vd.pause(); }catch(e){} }
r135Mark = function(tag, note, X0){            // (X0: the phone marks a video that may not be open on the Mac)
  const X = X0 || r135Now(); if(!X || !X.L.length) return; const S = r129S(), sel = X0 ? arr(X0.sel) : tag==='note' ? [r135Cur(X.j, X.v)] : r137Sel(X); if(!X0) r137Pause();
  const isRate = R135_RATE.some(function(r){ return r[0]===tag; }), all = isRate && sel.every(function(n){ return r135Rated(X.j, X.v, n)===tag; });
  sel.forEach(function(i){ const s = X.L[i], b = Math.round((s.t + r135Need(s))*100)/100;
    if(isRate) S.r129M = S.r129M.filter(function(m){ return !(m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && !m.note && R135_RATE.some(function(r){ return r[0]===m.tag; }) && r137Whole(m)); });
    if(isRate && all) return;                                   // the same rating again takes it off
    S.r129M.push({id:uid(), clip:s.clip, a:Math.round(s.t*100)/100, b:b, tag:tag, note:String(note || '').trim().slice(0, 300), job:X.j.id, v:X.v.v, shot:i + 1, at:s.at, ua:Math.round(s.t*100)/100, ub:b, uc:'', ts:Date.now(), sent:R137_KEEP[tag] ? Date.now() : 0}); });
  persist('business'); if(!X0) playTick(); r135Draw();
};
function r137Tog(shot, tag, extra, X0){ const X = X0 || r135Now(); if(!X) return; const S = r137S(), sel = shot===0 ? [-1] : X0 ? arr(X0.sel) : r137Sel(X), on = sel.every(function(i){ return r137V(X.j, X.v, true).some(function(m){ return m.shot===i + 1 && m.tag===tag; }); });
  sel.forEach(function(i){ S.r137V = S.r137V.filter(function(m){ return !(m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && m.tag===tag && !m.sent); }); if(!on || extra) S.r137V.push(Object.assign({id:uid(), job:X.j.id, v:X.v.v, shot:i + 1, tag:tag, ts:Date.now(), sent:0}, extra || {})); });
  persist('business'); if(!X0) playTick(); r135Draw(); }
function r137Fix(id, X0){ if(!R137_FIX.some(function(f){ return f[0]===id; })) return; if(!X0) r137Pause();
  if(!R137_CLIP[id]) return r137Tog(1, id, null, X0);               // about this video only
  const X = X0 || r135Now(); if(!X) return; const S = r129S(), sel = X0 ? arr(X0.sel) : r137Sel(X), on = sel.every(function(i){ return r135Of(X.j, X.v, i).some(function(m){ return m.tag===id; }); });
  sel.forEach(function(i){ const s = X.L[i], b = Math.round((s.t + r135Need(s))*100)/100; S.r129M = S.r129M.filter(function(m){ return !(m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && m.tag===id); });
    if(!on) S.r129M.push({id:uid(), clip:s.clip, a:Math.round(s.t*100)/100, b:b, tag:id, note:'', job:X.j.id, v:X.v.v, shot:i + 1, at:s.at, ua:Math.round(s.t*100)/100, ub:b, uc:'', ts:Date.now(), sent:0}); });
  persist('business'); if(!X0) playTick(); r135Draw(); }
ACTIONS.r137Fix = function(el, e, id){ r137Fix(id); };
ACTIONS.r137Wv = function(el, e, id){ if(R137_WV.some(function(f){ return f[0]===id; })) r137Tog(0, id); };
ACTIONS.r137Trim = function(el, e, id){
  const X = r135Now(), vd = r135Vid(); if(!X || !X.L.length || !vd) return; r137Pause(); const i = r135Cur(X.j, X.v), s = X.L[i], sp = s.speed || 1, rel = Math.max(0, Math.min(s.dur, (vd.currentTime || 0) - s.at)), at = Math.round((s.t + rel*sp)*100)/100;
  const old = r137V(X.j, X.v, true).find(function(m){ return m.shot===i + 1 && m.tag==='trim'; }), a0 = Math.round(s.t*100)/100, b0 = Math.round((s.t + r135Need(s))*100)/100; let a = old ? old.a : a0, b = old ? old.b : b0;
  if(id==='a') a = Math.min(at, b - 0.2); else b = Math.max(at, a + 0.2); a = Math.max(a0, a); b = Math.min(b0, b);
  if(rel < 0.12 || rel > s.dur - 0.12 || b - a >= b0 - a0 - 0.05){ showToast('Scrub inside the shot first, then press '+(id==='a' ? 'Start' : 'End')+' here.', {icon:'&#9986;&#65039;'}); return; }
  r137Tog(1, 'trim', {a:Math.round(a*100)/100, b:Math.round(b*100)/100, was:[a0, b0]});
};
ACTIONS.r137TrimX = function(){ const X = r135Now(); if(!X) return; const i = r135Cur(X.j, X.v), S = r137S(); S.r137V = S.r137V.filter(function(m){ return !(m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && m.tag==='trim' && !m.sent); }); persist('business'); r135Draw(); };
ACTIONS.r137ChX = function(el, e, id){ const k = String(id)[0], x = String(id).slice(1); if(k==='m'){ const S = r129S(); S.r129M = S.r129M.filter(function(m){ return m.id!==x; }); } else { const S = r137S(); S.r137V = S.r137V.filter(function(m){ return m.id!==x; }); } persist('business'); r135Draw(); };
ACTIONS.r137None = function(){ const X = r135Now(); if(X){ R137.sel[X.k] = []; r135Draw(); } };
ACTIONS.r135Clear = function(){ const X = r135Now(); if(!X) return; const S = r129S(), V = r137S(); S.r129M = S.r129M.filter(function(m){ return !(m.job===X.j.id && !m.sent); }); V.r137V = V.r137V.filter(function(m){ return !(m.job===X.j.id && !m.sent); }); delete V.r137T[X.j.id]; persist('business'); r135Draw(); };

// ---- selecting: click, Shift-click (a run), ⌘-click (add or take away), drag across the stills ----
ACTIONS.r135Pick = function(el, e, id){
  if(R137.skip){ R137.skip = false; return; } const X = r135Now(); if(!X) return; const n = Number(id), cur = r135Cur(X.j, X.v);
  if(e && e.shiftKey){ const a = Math.min(cur, n), b = Math.max(cur, n), L = []; for(let i = a; i <= b; i++) L.push(i); R137.sel[X.k] = L; r137Pause(); r135Draw(); return; }
  if(e && (e.metaKey || e.ctrlKey)){ let L = r137Sel(X).slice(); L = L.indexOf(n) >= 0 ? L.filter(function(x){ return x!==n; }) : L.concat([n]).sort(function(a, b){ return a - b; }); R137.sel[X.k] = L; if(L.length) R135.i[X.k] = L[L.length - 1]; r137Pause(); r135Draw(); return; }
  R137.sel[X.k] = []; r135Go(n, true);
};
r135Go = (function(base){ return function(i){ const X = r135Now(); if(X) R137.sel[X.k] = []; return base.apply(this, arguments); }; })(r135Go);
window.r135Go = r135Go;
document.addEventListener('pointerdown', function(e){ const b = e.target && e.target.closest && e.target.closest('.r135-sh'); if(!b || e.button || e.shiftKey || e.metaKey || e.ctrlKey) return; R137.drag = {from:Number(b.getAttribute('data-id')), x:e.clientX, moved:false}; });
document.addEventListener('pointermove', function(e){
  const D = R137.drag; if(!D) return; if(!D.moved && Math.abs(e.clientX - D.x) < 8) return; const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.r135-sh'); if(!b) return;
  const n = Number(b.getAttribute('data-id')), X = r135Now(); if(!X || (n===D.from && !D.moved)) return; D.moved = true; const a = Math.min(D.from, n), z = Math.max(D.from, n), L = []; for(let i = a; i <= z; i++) L.push(i);
  if(String(R137.sel[X.k])===String(L)) return; R137.sel[X.k] = L; R135.i[X.k] = n; r137Pause(); document.querySelectorAll('.r135-sh').forEach(function(x, i){ x.classList.toggle('is-on', i >= a && i <= z); });
});
document.addEventListener('pointerup', function(){ const D = R137.drag; R137.drag = null; if(D && D.moved){ R137.skip = true; setTimeout(function(){ R137.skip = false; }, 80); r135Draw(); } });
// the playhead moves the selection only while a single shot is selected and the video is playing by itself
r135Paint = (function(base){ return function(show){ const X = r135Now(); if(X && arr(R137.sel[X.k]).length > 1){ const vd = r135Vid(), ph = document.getElementById('r135Ph'); if(vd && ph && X.L.length){ const last = X.L[X.L.length - 1]; ph.style.left = (Math.max(0, Math.min(1, (vd.currentTime || 0)/Math.max(0.1, last.at + last.dur)))*100)+'%'; } return; } return base.apply(this, arguments); }; })(r135Paint);
document.addEventListener('keydown', function(e){
  if(ui.view!=='content' || R129.cut || e.altKey || !document.getElementById('r135Tl') || !document.querySelector('.r135-sh')) return; const el = e.target; if(el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return; if(document.querySelector('.as-ov:not(.hidden)')) return;
  const X = r135Now(); if(!X || !X.L.length) return; const done = function(){ e.preventDefault(); e.stopPropagation(); }, cur = r135Cur(X.j, X.v), vd = r135Vid();
  if((e.metaKey || e.ctrlKey) && (e.key==='a' || e.key==='A')){ R137.sel[X.k] = X.L.map(function(s, i){ return i; }); r137Pause(); r135Draw(); return done(); }
  if(e.metaKey || e.ctrlKey) return;
  if(e.shiftKey && (e.key==='ArrowLeft' || e.key==='ArrowRight')){ const L = r137Sel(X), a = L[0], b = L[L.length - 1], n = Math.max(0, Math.min(X.L.length - 1, (e.key==='ArrowLeft' ? (cur===a ? a - 1 : b - 1) : (cur===b ? b + 1 : a + 1)))), lo = Math.min(cur===a ? b : a, n), hi = Math.max(cur===a ? b : a, n), R = []; for(let i = lo; i <= hi; i++) R.push(i); R137.sel[X.k] = R; R135.i[X.k] = n; r137Pause(); r135Draw(); return done(); }
  if(/^[1-6]$/.test(e.key)){ const single = r137Sel(X).length===1; r135Mark(R135_RATE[Number(e.key) - 1][0]); if(single && cur < X.L.length - 1 && r135Rated(X.j, X.v, cur)) r135Go(cur + 1, true); return done(); }
  if(e.key===' '){ if(vd){ R135.stop = null; if(vd.paused){ const p = vd.play(); if(p && p.catch) p.catch(function(){}); } else vd.pause(); } return done(); }
  if(e.key===',' || e.key==='.'){ if(vd){ r137Pause(); try{ vd.currentTime = Math.max(0, (vd.currentTime || 0) + (e.key===',' ? -1 : 1)/30); }catch(x){} } return done(); }
  if(e.key==='Escape' && arr(R137.sel[X.k]).length > 1){ R137.sel[X.k] = []; r135Draw(); return done(); }
}, true);

// ---- one message to the editor ----
const R137_SAY = {shaky1:'a bit shaky. Keep this moment: use the steadiest stretch of the same clip (opfx finest), or the same action from another take (opfx pick). If stabilizing makes it bend or wobble, leave it unstabilized.',
    shaky:'very shaky. Take this part out and never use it again; put in a steady shot of the same thing (opfx pick across every take).', bad:'a bad shot. Replace it with a different clip that carries the same idea.', soft:'out of focus. Replace it with a sharp take.',
    point:'no point: nothing relevant is on screen for most of it. Replace it with a clip where the owner, a worker, the logo or the job being done is on screen for most of the shot.', warp:'looks bad stabilized. Use it without the stabilizer, or a steadier stretch that needs none.',
    long:'too long. Shorten it to its best part and keep the next cut on a beat.', short:'too short. Hold it longer if the take allows, ending on a beat.', beat:'this cut is off the beat. Move it onto the nearest beat.'};
const R137_WVSAY = {beat:'The cuts are off the beat. Find the song’s beat grid and put every cut on a beat; where a shot has to change length for that, shorten rather than stretch.', song:'Change the song: pick a different one from his library that fits this video, and re-cut to its beat.', loud:'The music is too loud: bring it down so it sits under the picture (and well under any voice).', quiet:'The music is too quiet: bring it up.', long:'The whole video is too long: tighten it, cutting the weakest shots first.', short:'The whole video is too short: add strong shots, do not stretch weak ones.'};
const R137_VSAY = {}, R137_VLBL = {};          // (later rounds: other marks, as text for the editor and as a chip label)
function r137Text(j, v, L){
  const S = r129S(), P = S.r129M.filter(function(m){ return m.job===j.id && !m.sent && !R137_KEEP[m.tag]; }), V = r137V(j, v, true), more = String(r137S().r137T[j.id] || '').trim(), next = Math.max.apply(null, arr(j.versions).map(function(x){ return x.v; })) + 1;
  const head = function(n){ const s = L[n - 1]; return s ? 'Shot '+n+' ('+r129F(s.at)+'–'+r129F(s.at + s.dur)+' s in the video, '+r129Base(s.clip)+' '+r129F(s.t)+'–'+r129F(s.t + r135Need(s))+')' : 'Shot '+n; };
  const SAY = R137_SAY;
  const by = {}; const add = function(n, t){ (by[n] = by[n] || []).push(t); };
  P.forEach(function(m){ if(m.tag==='note') add(m.shot, 'he says: “'+m.note+'”'); else if(SAY[m.tag] && r137Whole(m)) add(m.shot, SAY[m.tag]); else add(m.shot, r129MarkLine(m).replace(/^- Shot \d+ \([^)]*\)(, another clip, [^:]*)?: /, 'in the raw clip, ')); });
  V.filter(function(m){ return m.shot; }).forEach(function(m){ const s = L[m.shot - 1]; if(m.tag==='trim') add(m.shot, 'he cut it down: keep only '+r129F(m.a)+'–'+r129F(m.b)+' of the raw clip ('+r129F((m.b - m.a)/((s && s.speed) || 1))+' s on screen instead of '+r129F(s ? s.dur : 0)+' s). Close the gap and keep the following cuts on the beat.'); else if(R137_VSAY[m.tag]) add(m.shot, R137_VSAY[m.tag](m, s)); else if(SAY[m.tag]) add(m.shot, SAY[m.tag]); });
  const WV = R137_WVSAY;
  const whole = V.filter(function(m){ return !m.shot; }).map(function(m){ return '- '+(R137_VSAY[m.tag] ? R137_VSAY[m.tag](m) : WV[m.tag] || m.tag); });
  const shots = Object.keys(by).map(Number).sort(function(a, b){ return a - b; }).map(function(n){ return '- '+head(n)+': '+by[n].join(' Also: '); });
  const keep = L.map(function(s, n){ return r135Rated(j, v, n)==='good' && !by[n + 1] ? n + 1 : 0; }).filter(Boolean), ok = L.map(function(s, n){ return r135Rated(j, v, n)==='ok' && !by[n + 1] ? n + 1 : 0; }).filter(Boolean);
  return 'Make v'+next+' from v'+v.v+'. He went through it shot by shot; do exactly this and nothing else.\n'+
    (shots.length ? '\nShot by shot:\n'+shots.join('\n') : '')+(whole.length ? '\n\nThe whole video:\n'+whole.join('\n') : '')+(more ? '\n\nIn his words: “'+more+'”' : '')+
    (keep.length ? '\n\nHe rated these GOOD, keep them exactly as they are: shot'+(keep.length===1 ? ' ' : 's ')+keep.join(', ')+'.' : '')+(ok.length ? '\nThese are OK and stay unless a change above moves them: shot'+(ok.length===1 ? ' ' : 's ')+ok.join(', ')+'.' : '')+
    '\n\nEverything not listed stays the same: same order, song, text and look. For every shot you replace or re-cut, tell him which clip and stretch you used and its shake number, and look at the new stretch before you render (the point of the shot must be on screen for most of it).';
}
ACTIONS.r135Send = async function(){
  const X = r135Now(); if(!X) return; const C = r137Changes(X.j, X.v), more = String(r137S().r137T[X.j.id] || '').trim(); if(!C.length && !more) return; const next = Math.max.apply(null, arr(X.j.versions).map(function(x){ return x.v; })) + 1;
  if(!(await uiConfirm({title:'Make v'+next+'?', text:(C.length ? C.length+' change'+(C.length===1 ? '' : 's') : 'Your note')+' go'+(C.length===1 || !C.length ? 'es' : '')+' to the editor. The video leaves Review while it is re-cut and comes back as v'+next+'.', ok:'Make v'+next}))) return;
  const text = r137Text(X.j, X.v, X.L), now = Date.now(); r129S().r129M.forEach(function(m){ if(m.job===X.j.id && !m.sent) m.sent = now; }); r137S().r137V.forEach(function(m){ if(m.job===X.j.id && !m.sent) m.sent = now; }); delete r137S().r137T[X.j.id]; R137.sel[X.k] = []; persist('business');
  try{ r94Chat(X.j.id, text); }catch(e){} renderView();
};
window.r137Text = r137Text;
// Op's shot list says the new ratings in plain words
r108Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); return typeof s==='string' ? s.replace(/, he rated it undefined/g, function(){ return ', he rated it'; }) : s; }; })(r108Sys);
// the editor is told his three rules of Dec 25 on every edit
r111Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); if(typeof s!=='string') return s;
  return s+'\n\n# Picking footage (his rules, Dec 25, never broken)\n- Steady first: he films many takes and nearly every take has 1 to 2 steady seconds. For every shot compare all the takes (`opfx pick 1.5 TAKE…` or a folder) and use the steadiest stretch, even if the shot is then only 1 to 2 s; then stabilize lightly (stab=1). Never choose a part by where it sits in the clip. If it bends or wobbles stabilized, use it unstabilized or take the next stretch.\n- Every shot has a point: the owner or a worker, the logo or sign, the job being done or the finished work is on screen for MOST of the shot. A clip that is good for one second and shows nothing for the rest is cut down to that second or left out.\n- The music leads: every cut lands on a beat, and a shot ends when it stops giving something new. Never hold a shot to fill time.'; }; })(r111Sys);
// his three rules also go into the Algorithm, where he can see and edit them (once)
setTimeout(function(){ try{ const S = r91S(); if(S.r137R) return; S.r137R = 1; S.rules = arr(S.rules); const add = function(t){ if(!S.rules.some(function(r){ return r.text===t; })) S.rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:t, scope:'general', from:'Your App updates notes, Dec 25'}); };
  add('The music leads: every cut lands on a beat, and a shot ends when it stops giving something new. Never hold a shot to fill time.');
  add('Every clip has a point: the owner or a worker, the logo, or the job being done is on screen for most of the shot. No clips that are good for one second and show nothing relevant for the rest.');
  add('Steady footage first: compare every take and use its steadiest 1 to 2 seconds, then stabilize lightly. A short steady shot beats a longer shaky one. A bit shaky: a steadier part of the same clip, or no stabilizer if it warps. Very shaky: never used.');
  persist('business'); }catch(e){} }, 0);
