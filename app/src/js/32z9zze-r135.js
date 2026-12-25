// ============ ROUND 135 (Dec 25, 2026) ============
// 1) Studio is open to every niche again (Round 120 held it to contracting; he said "open up the other niches in studio").
// 2) The clip editor lives in Review, under the video: a timeline of the shots to scrub, pick, rate and swap.

// ---- 1) every niche ----
ACTIONS.r94Niche = function(el, e, id){ if(!R93_NICHES.some(function(n){ return n[0]===id; })) return; const j = r94S().mk; j.niche = id; const c = r94Cli(j); if(c) c.r93Niche = id; persist('business'); playTick(); renderView(); };
r94Queue = (function(base){ return function(j){ const n = j && j.status==='draft' ? j.niche : null, r = base.apply(this, arguments); if(n && j.niche!==n){ j.niche = n; persist('business'); } return r; }; })(r94Queue);
r94MakeHtml = (function(base){ return function(){
  const mk = r94S().mk, n = R93_NICHES.some(function(x){ return x[0]===mk.niche; }) ? mk.niche : 'contracting', h = base.apply(this, arguments); mk.niche = n; if(typeof h!=='string') return h;
  const t = r124Tpl(h); t.content.querySelectorAll('.r93-ns [data-action="r94Niche"]').forEach(function(b){ b.classList.remove('r120-off'); b.removeAttribute('disabled'); b.removeAttribute('title'); b.classList.toggle('is-on', b.getAttribute('data-id')===n); });
  return t.innerHTML;
}; })(r94MakeHtml);
// videos not started yet take their client's niche (they were all set to contracting while it was the only one)
setTimeout(function(){ try{ const S = r94S(); if(S.r135N) return; S.r135N = 1; [S.mk].concat(arr(S.jobs).filter(function(j){ return j && j.status==='draft'; }), typeof r108Ths==='function' ? arr(r108Ths()) : []).forEach(function(j){ const c = j && j.status==='draft' && r94Cli(j); if(c) j.niche = r93ClientNiche(c); }); persist('business'); }catch(e){} }, 0);

// ---- 2) the clip timeline in Review ----
const R135 = {sh:{}, th:{}, i:{}, in:null, stop:null};
const R135_RATE = [['good', 'Good'], ['shaky', 'Shaky'], ['bad', 'Bad part'], ['soft', 'Out of focus']];
function r135Key(j, v){ return j.id+':'+v.v; }
function r135Vid(){ return document.querySelector('.r94-rv video.r94-vid'); }
// "good" is a rating of the part the video already uses: kept as knowledge, never a change request
r129TagWord = (function(base){ return function(m){ return m && m.tag==='good' ? 'GOOD (he rated it)' : base.apply(this, arguments); }; })(r129TagWord);
r129MarkLine = (function(base){ return function(m){ return m && m.tag==='good' ? '- Shot '+m.shot+' ('+r121Ms(m.at)+', '+r129Base(m.clip)+'): good, keep it.' : base.apply(this, arguments); }; })(r129MarkLine);
function r135Shots(j, v){
  const k = r135Key(j, v), A = r94App(); if(R135.sh[k]) return R135.sh[k]===1 ? null : R135.sh[k]; if(!A || !A.edReadText || !v.video) return null; R135.sh[k] = 1;
  (async function(){
    let L = []; try{ const js = await A.edReadText({file:r121Shots(v)}); L = arr(JSON.parse(js || '{}').shots).filter(function(x){ return x && x.clip && Number(x.dur) > 0; }).map(function(x){ return {at:Number(x.at) || 0, dur:Number(x.dur) || 0, clip:String(x.clip), t:Number(x.t) || 0, speed:Number(x.speed) > 0 ? Number(x.speed) : 1}; }); }catch(e){}
    R135.sh[k] = L; R135.th[k] = {}; try{ renderView(); }catch(e){}
    for(let a = 0; a < L.length; a += 8){ const part = L.slice(a, a + 8); let F = []; try{ F = await A.edFrames(v.video, part.map(function(x){ return x.at + Math.min(x.dur/2, 0.6); }), 120); }catch(e){}
      arr(F).forEach(function(x, n){ const u = r129Img(x); if(!u) return; R135.th[k][a + n] = u; const el = document.querySelector('[data-r135th="'+k+':'+(a + n)+'"]'); if(el) el.innerHTML = '<img alt="" src="'+u+'">'; }); }
  })();
  return null;
}
function r135Need(s){ return Math.max(0.2, s.dur*(s.speed || 1)); }
function r135Of(j, v, i){ return r129S().r129M.filter(function(m){ return m.job===j.id && m.v===v.v && m.shot===i + 1; }); }
function r135Rated(j, v, i){ const L = r135Of(j, v, i); for(let n = L.length - 1; n >= 0; n--) if(R135_RATE.some(function(r){ return r[0]===L[n].tag; })) return L[n].tag; return L.length ? 'note' : ''; }
function r135Cur(j, v){ const L = r135Shots(j, v) || [], k = r135Key(j, v); return Math.max(0, Math.min(L.length - 1, R135.i[k] || 0)); }
function r135InHtml(j, v){
  const L = r135Shots(j, v); if(!L || !L.length) return '';
  const i = r135Cur(j, v), s = L[i], M = r135Of(j, v, i), has = function(t){ return M.some(function(m){ return m.tag===t; }); }, notes = M.filter(function(m){ return m.tag==='note' || m.note; });
  return '<div class="r135-hd"><b>Shot '+(i + 1)+'</b><span>of '+L.length+'</span><span class="r91-sp"></span><button data-action="r135Step" data-id="-1" aria-label="Shot before"'+(i ? '' : ' disabled')+'>&#8249;</button><button data-action="r135Step" data-id="1" aria-label="Next shot"'+(i < L.length - 1 ? '' : ' disabled')+'>&#8250;</button></div>'+
    '<div class="r135-nm">'+escapeHtml(r129Base(s.clip).replace(/\.\w+$/, ''))+' · '+r121Ms(s.at)+' · '+(Math.round(s.dur*10)/10)+' s</div>'+
    '<div class="r135-rate">'+R135_RATE.map(function(r){ return '<button class="is-'+r[0]+(has(r[0]) ? ' is-on' : '')+'" data-action="r135Rate" data-id="'+r[0]+'">'+r[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r135-note"><input class="input" id="r135N" placeholder="What to change here" maxlength="300"><button class="btn btn-sm" data-action="r135Note">Add</button></div>'+
    (notes.length ? '<div class="r135-ml">'+notes.map(function(m){ return '<div><span>'+escapeHtml(m.note || r129TagWord(m))+'</span><button data-action="r135Del" data-id="'+m.id+'" aria-label="Remove">&#215;</button></div>'; }).join('')+'</div>' : '')+
    '<span class="r91-sp"></span><div class="r135-do"><button class="btn btn-sm" data-action="r135Swap">Swap it for me</button><button class="btn btn-sm" data-action="r135Clip">Open the clip</button></div>'+
    '<button class="btn btn-sm r135-op" data-action="r135Op">Ask Op about this shot</button>';
}
function r135TlHtml(j, v){
  const L = r135Shots(j, v); if(!L || !L.length) return ''; const k = r135Key(j, v), i = r135Cur(j, v), T = R135.th[k] || {}, P = r129Marks(j.id, true).filter(function(m){ return m.tag!=='good'; });
  return '<div class="r135-bar" id="r135Bar">'+L.map(function(s, n){ const r = r135Rated(j, v, n); return '<i class="'+(r ? 'is-'+r : '')+(n===i ? ' is-on' : '')+'" style="flex:'+Math.max(0.05, s.dur).toFixed(2)+'"></i>'; }).join('')+'<b class="r135-ph" id="r135Ph"></b></div>'+
    '<div class="r135-strip" id="r135Strip">'+L.map(function(s, n){ const r = r135Rated(j, v, n); return '<button class="r135-sh'+(n===i ? ' is-on' : '')+(r ? ' is-'+r : '')+'" data-action="r135Pick" data-id="'+n+'"><span data-r135th="'+k+':'+n+'">'+(T[n] ? '<img alt="" src="'+T[n]+'">' : '')+'</span><em>'+(n + 1)+'</em><u></u></button>'; }).join('')+'</div>'+
    (P.length ? '<div class="r135-go"><b>'+P.length+' change'+(P.length===1 ? '' : 's')+' marked</b><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r135Clear">Clear</button><button class="btn btn-primary btn-sm" data-action="r135Send">Send to the editor</button></div>' : '');
}
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j) return h;
  const t = r124Tpl(h), rv = t.content.querySelector('.r94-rv'), vid = rv && rv.querySelector('video.r94-vid'), v = r121RevV(j); if(!vid || !v) return h;
  const top = document.createElement('div'); top.className = 'r135-top'; vid.parentNode.insertBefore(top, vid); top.appendChild(vid);
  const cut = !!(R129.cut && R135.in===j.id && R129.cut.job===j.id), side = r135InHtml(j, v);
  if(side){ top.classList.add('has-in'); top.insertAdjacentHTML('beforeend', '<aside class="r135-in" id="r135In">'+side+'</aside>'); top.insertAdjacentHTML('afterend', '<div class="r135-tl" id="r135Tl">'+r135TlHtml(j, v)+'</div>'); }
  if(cut){ rv.classList.add('is-cut'); top.insertAdjacentHTML('beforebegin', '<div class="r135-host" data-key="r135h:'+j.id+'" data-morph-ignore="r135h:'+j.id+'"></div>'); }
  const old = rv.querySelector('.r129-open'); if(old && side) old.remove();
  return t.innerHTML;
}; })(r94ReviewHtml);
function r135Now(){ const j = r94Job(ui.r94Rev), v = j && r121RevV(j); return j && v ? {j:j, v:v, L:r135Shots(j, v) || [], k:r135Key(j, v)} : null; }
// redraw only the timeline's own parts (the video keeps playing)
function r135Draw(){ const X = r135Now(); if(!X) return; const a = document.getElementById('r135In'), tl = document.getElementById('r135Tl'), typing = document.activeElement && document.activeElement.id==='r135N', val = typing ? document.activeElement.value : '';
  if(a) a.innerHTML = r135InHtml(X.j, X.v); if(tl){ const sc = (document.getElementById('r135Strip') || {}).scrollLeft || 0; tl.innerHTML = r135TlHtml(X.j, X.v); const st = document.getElementById('r135Strip'); if(st) st.scrollLeft = sc; }
  if(typing){ const n = document.getElementById('r135N'); if(n){ n.value = val; n.focus(); } } r135Paint(true); }
function r135Paint(show){
  const X = r135Now(), vd = r135Vid(); if(!X || !X.L.length || !vd) return; const last = X.L[X.L.length - 1], total = Math.max(0.1, last.at + last.dur), t = vd.currentTime || 0, ph = document.getElementById('r135Ph'); if(ph) ph.style.left = (Math.max(0, Math.min(1, t/total))*100)+'%';
  let c = 0; X.L.forEach(function(s, n){ if(t >= s.at - 0.02) c = n; });
  const busy = document.activeElement && document.activeElement.id==='r135N' && document.activeElement.value;
  if(c!==r135Cur(X.j, X.v) && !busy && !vd.paused && R135.stop==null){ R135.i[X.k] = c; r135Draw(); return; }
  if(show){ const on = document.querySelector('.r135-sh.is-on'), st = document.getElementById('r135Strip'); if(on && st){ const l = on.offsetLeft - st.offsetLeft; if(l < st.scrollLeft || l + on.offsetWidth > st.scrollLeft + st.clientWidth) st.scrollLeft = Math.max(0, l - st.clientWidth/2 + on.offsetWidth/2); } }
}
function r135Go(i, play){
  const X = r135Now(), vd = r135Vid(); if(!X || !X.L.length) return; i = Math.max(0, Math.min(X.L.length - 1, i)); R135.i[X.k] = i; const s = X.L[i]; R135.stop = null;
  if(vd){ try{ vd.currentTime = s.at + 0.02; }catch(e){} if(play){ const end = s.at + s.dur - 0.04; R135.stop = end; const pr = vd.play(); if(pr && pr.catch) pr.catch(function(){});
    const tick = function(){ if(R135.stop!==end) return; if(vd.paused && vd.currentTime > s.at + 0.1){ R135.stop = null; return; } if(vd.currentTime >= end){ vd.pause(); R135.stop = null; r135Paint(); return; } r135Paint(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); } }
  r135Draw();
}
function r135Mark(tag, note){
  const X = r135Now(); if(!X || !X.L.length) return; const i = r135Cur(X.j, X.v), s = X.L[i], S = r129S();
  if(tag!=='note'){ const had = S.r129M.find(function(m){ return m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && m.tag===tag && !m.note; });
    // one rating per shot: picking another replaces it, picking the same one takes it off
    S.r129M = S.r129M.filter(function(m){ return !(m.job===X.j.id && m.v===X.v.v && m.shot===i + 1 && !m.note && R135_RATE.some(function(r){ return r[0]===m.tag; }) && Math.abs(m.a - s.t) < 0.02); });
    if(had){ persist('business'); playTick(); r135Draw(); return; } }
  const b = Math.round((s.t + r135Need(s))*100)/100;
  S.r129M.push({id:uid(), clip:s.clip, a:Math.round(s.t*100)/100, b:b, tag:tag, note:String(note || '').trim().slice(0, 300), job:X.j.id, v:X.v.v, shot:i + 1, at:s.at, ua:s.t, ub:b, uc:'', ts:Date.now(), sent:tag==='good' ? Date.now() : 0});
  persist('business'); playTick(); r135Draw();
}
ACTIONS.r135Pick = function(el, e, id){ r135Go(Number(id), true); };
ACTIONS.r135Step = function(el, e, id){ const X = r135Now(); if(X) r135Go(r135Cur(X.j, X.v) + Number(id), false); };
ACTIONS.r135Rate = function(el, e, id){ if(R135_RATE.some(function(r){ return r[0]===id; })) r135Mark(id); };
ACTIONS.r135Note = function(){ const n = document.getElementById('r135N'), t = n ? n.value.trim() : ''; if(!t){ if(n) n.focus(); return; } n.value = ''; n.blur(); r135Mark('note', t); };
ACTIONS.r135Del = function(el, e, id){ const S = r129S(); S.r129M = S.r129M.filter(function(m){ return m.id!==id; }); persist('business'); r135Draw(); };
ACTIONS.r135Clear = function(){ const X = r135Now(); if(!X) return; const S = r129S(); S.r129M = S.r129M.filter(function(m){ return !(m.job===X.j.id && !m.sent); }); persist('business'); r135Draw(); };
ACTIONS.r135Send = function(){ const X = r135Now(); if(!X) return; const L = r129Marks(X.j.id, true).filter(function(m){ return m.tag!=='good'; }); if(!L.length) return; const text = r129Text(X.j, X.v.v, L); L.forEach(function(m){ m.sent = Date.now(); }); persist('business'); try{ r94Chat(X.j.id, text); }catch(e){} renderView(); };
ACTIONS.r135Op = function(){ const X = r135Now(); if(!X || !X.L.length) return; const i = r135Cur(X.j, X.v), s = X.L[i]; r124Put(X.j.id, '[v'+X.v.v+' '+r121Ms(s.at)+' shot '+(i + 1)+' · '+r129Base(s.clip).replace(/\.\w+$/, '').replace(/[\[\]]/g, '')+']'); };
ACTIONS.r135Clip = async function(){ const X = r135Now(), vd = r135Vid(); if(!X || !X.L.length) return; const s = X.L[r135Cur(X.j, X.v)]; if(vd){ try{ vd.pause(); vd.currentTime = s.at + 0.02; }catch(e){} } return r129Open(X.j, X.v); };
ACTIONS.r135Swap = async function(){ if(await ACTIONS.r135Clip()) r129AutoSwap(); };
document.addEventListener('keydown', function(e){
  if(ui.view!=='content' || R129.cut || e.metaKey || e.ctrlKey || e.altKey || !document.getElementById('r135Tl')) return; const el = e.target, typing = el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
  if(typing){ if(el.id==='r135N' && e.key==='Enter'){ e.preventDefault(); ACTIONS.r135Note(); } return; } if(document.querySelector('.as-ov:not(.hidden)')) return;
  if((e.key==='ArrowLeft' || e.key==='ArrowRight') && !e.shiftKey){ const X = r135Now(); if(!X || !X.L.length) return; e.preventDefault(); e.stopPropagation(); r135Go(r135Cur(X.j, X.v) + (e.key==='ArrowLeft' ? -1 : 1), true); }
}, true);
document.addEventListener('pointerdown', function(e){
  const bar = e.target && e.target.closest && e.target.closest('#r135Bar'); if(!bar) return; const X = r135Now(), vd = r135Vid(); if(!X || !X.L.length || !vd) return; e.preventDefault(); R135.stop = null;
  const last = X.L[X.L.length - 1], total = last.at + last.dur, was = !vd.paused; vd.pause();
  const move = function(ev){ const r = bar.getBoundingClientRect(), t = Math.max(0, Math.min(1, (ev.clientX - r.left)/Math.max(1, r.width)))*total; try{ vd.currentTime = Math.min(total - 0.03, t); }catch(x){} let c = 0; X.L.forEach(function(s, n){ if(t >= s.at - 0.001) c = n; }); const ph = document.getElementById('r135Ph'); if(ph) ph.style.left = (t/total*100)+'%'; if(c!==R135.i[X.k]){ R135.i[X.k] = c; r135Draw(); } };
  const up = function(){ window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if(was){ const pr = vd.play(); if(pr && pr.catch) pr.catch(function(){}); } };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); move(e);
});
// ---- the clip itself opens in the page, in place of the video (not over it) ----
function r135Mount(){ const d = document.getElementById('r129Cut'), h = document.querySelector('.r135-host'); if(d && h && d.parentNode!==h) h.appendChild(d); return !!(d && h); }
r129Open = (function(base){ return async function(j){
  const ok = await base.apply(this, arguments), d = document.getElementById('r129Cut');
  if(ok && d && j && ui.r94Rev===j.id && document.querySelector('.r94-rv')){ R135.in = j.id; d.classList.add('is-in'); const x = d.querySelector('[data-r129="close"]'); if(x) x.textContent = 'Back to the video'; try{ renderView(); }catch(e){} r135Mount(); }
  return ok;
}; })(r129Open);
r129Close = (function(base){ return function(){ R135.in = null; return base.apply(this, arguments); }; })(r129Close);
afterRenderHooks.push(function(){
  const vd = r135Vid(); if(vd && !vd._r135){ vd._r135 = 1; ['timeupdate', 'seeked', 'play'].forEach(function(n){ vd.addEventListener(n, function(){ r135Paint(n!=='timeupdate'); }); }); r135Paint(true); }
  if(R135.in && R129.cut && !r135Mount()) setTimeout(function(){ if(R135.in && R129.cut && !document.querySelector('.r135-host')) r129Close(); }, 0);
});
// Op knows the shots of the version in Review, so "shot 4" means something
r108Sys = (function(base){ return function(j){
  let s = base.apply(this, arguments); try{ const v = j && j.status==='review' && arr(j.versions).length ? r121RevV(j) : null, L = v && R135.sh[r135Key(j, v)]; if(typeof s==='string' && Array.isArray(L) && L.length){
    s += '\n\n# The shots of v'+v.v+' (he may say “shot 4”, or send a chip like [v'+v.v+' 0:12 shot 4 · name])\n'+L.slice(0, 60).map(function(x, n){ const r = r135Rated(j, v, n); return (n + 1)+') '+r121Ms(x.at)+', '+(Math.round(x.dur*10)/10)+' s, '+r129Base(x.clip)+' from '+r129F(x.t)+' s'+(r && r!=='note' ? ', he rated it '+({good:'good', shaky:'shaky', bad:'bad', soft:'out of focus'})[r] : ''); }).join('\n'); } }catch(e){}
  return s;
}; })(r108Sys);
window.r135Go = r135Go;
