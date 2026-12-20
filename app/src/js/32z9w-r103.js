// ============ ROUND 103 ============
// The engine from the Ai editing chat, inside Operator: the grade, punch-ins, word-by-word captions, the megaphone
// bubble, title bar, labels, stamps, badges, checklists, logo. Plus a kit per client: B-roll, videos to match, logo.
const R103 = {cl:null, img:{}, imgs:new Map(), fonts:null, refs:{}};
const R103_C = {y:'#ffcc00', r:'#e62e34', g:'#1ea054', b:'#266eff', o:'#ff7a1a', p:'#8a4fff', n:'#10183c', w:'#ffffff', k:'#000000'};
const R103_W = {y:'#ffcc00', r:'#ff5c54', g:'#5cf08c', w:'#ffffff'};
function r103Kit(id){ const S = r94S(); S.r103Kits = S.r103Kits && typeof S.r103Kits==='object' ? S.r103Kits : {}; const k = S.r103Kits[id || 'me'] = S.r103Kits[id || 'me'] || {}; k.broll = arr(k.broll); k.refs = arr(k.refs); k.logo = k.logo || ''; return k; }
function r103Rate(j){ const c = r102On(j)[0]; return c && c.fps > 25 ? 30 : 24; }
function r103R(rate){ return (rate===30 ? 30000 : 24000)/1001; }
function r103Fps(){ return r103R(R103.rate || 24); }
function r103Fonts(){
  if(!R103.fonts) R103.fonts = Promise.all([['OpCond', 'HelveticaNeue-CondensedBlack'], ['OpCap', 'HelveticaNeue-BoldItalic'], ['OpMed', 'HelveticaNeue-Medium'], ['OpRound', 'ArialRoundedMTBold'], ['OpImpact', 'Impact']].map(function(f){ const x = new FontFace(f[0], "local('"+f[1]+"')"); return x.load().then(function(){ document.fonts.add(x); }).catch(function(){}); }));
  return R103.fonts;
}
// ---- drawing: every piece is made once on its own little canvas, then placed and animated ----
function r103Cv(w, h){ const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
const R103_M = r103Cv(8, 8).getContext('2d');
function r103Wd(font, t){ R103_M.font = font; return R103_M.measureText(t).width; }
function r103Sh(c){ const o = r103Cv(c.width + 60, c.height + 60), x = o.getContext('2d'); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.drawImage(c, 30, 30); return o; }
function r103RR(x, a, b, w, h, r, fill, line, lw){ x.beginPath(); x.roundRect(a, b, w, h, r); if(fill){ x.fillStyle = fill; x.fill(); } if(line){ x.lineWidth = lw; x.strokeStyle = line; x.stroke(); } }
function r103Fit(t, fam, size, max){ const L = String(t).split('\n'); while(size > 30 && Math.max.apply(null, L.map(function(l){ return r103Wd(size+'px '+fam, l); })) > max) size -= 2; return size; }
function r103Box(t, fam, size, fg, bg, max){
  size = r103Fit(t, fam, size, max || 900); const L = String(t).split('\n'), f = size+'px '+fam, lh = size*1.16, w = Math.max.apply(null, L.map(function(l){ return r103Wd(f, l); })) + 56, c = r103Cv(w, lh*L.length + 28), x = c.getContext('2d');
  r103RR(x, 0, 0, c.width, c.height, 12, bg); x.font = f; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach(function(l, i){ x.fillText(l, c.width/2, 14 + lh*(i + .5) + size*.04); }); return r103Sh(c);
}
function r103Stamp(t, col, size){
  size = r103Fit(t, 'OpImpact', size || 190, 760); const f = size+'px OpImpact', w = r103Wd(f, t) + 80, h = size*1.12 + 56, c = r103Cv(w, h), x = c.getContext('2d');
  r103RR(x, 7, 7, w - 14, h - 14, 20, '#fff', R103_C[col], 14); x.font = f; x.fillStyle = R103_C[col]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w/2, h/2 + size*.04);
  const s = r103Sh(c), a = 7*Math.PI/180, o = r103Cv(s.width*Math.cos(a) + s.height*Math.sin(a), s.width*Math.sin(a) + s.height*Math.cos(a)), y = o.getContext('2d'); y.translate(o.width/2, o.height/2); y.rotate(col==='g' ? -a*.8 : a); y.drawImage(s, -s.width/2, -s.height/2); return o;
}
function r103Emoji(ch, s){ const c = r103Cv(s*1.25, s*1.25), x = c.getContext('2d'); x.font = s+'px "Apple Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, c.width/2, c.height/2 + s*.06); return c; }
function r103Badge(n, t, col){
  const size = r103Fit(t, 'OpCond', 88, 700), f = size+'px OpCond', D = 190, w = D + r103Wd(f, t) + 64, c = r103Cv(w, D), x = c.getContext('2d');
  r103RR(x, D/2, 28, w - D/2, D - 56, 26, R103_C.n); x.beginPath(); x.arc(D/2, D/2, D/2 - 5, 0, 7); x.fillStyle = R103_C[col]; x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke();
  x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = '128px OpImpact'; x.fillStyle = R103_C.n; x.fillText(n, D/2, D/2 + 6); x.textAlign = 'left'; x.font = f; x.fillStyle = '#fff'; x.fillText(t, D + 26, D/2 + 4); return r103Sh(c);
}
function r103List(title, items, n){
  const rh = 104, w = 780, c = r103Cv(w, 136 + rh*items.length), x = c.getContext('2d'); r103RR(x, 0, 0, w, c.height, 34, '#fff'); r103RR(x, 0, 0, w, 110, [34, 34, 0, 0], R103_C.n);
  x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = r103Fit(title, 'OpCond', 66, 700)+'px OpCond'; x.fillStyle = R103_C.y; x.fillText(title, w/2, 59);
  items.slice(0, n).forEach(function(it, i){ const y = 122 + rh*(i + .5); if(i){ x.fillStyle = '#dee0e8'; x.fillRect(34, y - rh/2, w - 68, 3); }
    if(it.emoji) x.drawImage(r103Emoji(it.emoji, 56), 34, y - 35); const R = String(it.right || '').toUpperCase(), rf = '58px OpCond', rw = R ? r103Wd(rf, R) + 30 : 0, l = String(it.left || '').toUpperCase();
    x.textAlign = 'left'; x.fillStyle = R103_C.n; x.font = r103Fit(l, 'OpCond', 58, w - 80 - rw - (it.emoji ? 72 : 0))+'px OpCond'; x.fillText(l, it.emoji ? 112 : 40, y + 3); if(R){ x.textAlign = 'right'; x.font = rf; x.fillStyle = R103_C[it.color] || R103_C.b; x.fillText(R, w - 40, y + 3); } });
  return r103Sh(c);
}
function r103Bubble(words, n){
  const size = 92, f = size+'px OpRound', sp = 26, L = [[]]; let w = 0; words.forEach(function(t, k){ const ww = r103Wd(f, t); if(L[L.length - 1].length && w + sp + ww > 740){ L.push([]); w = 0; } w += (L[L.length - 1].length ? sp : 0) + ww; L[L.length - 1].push({k:k, t:t, w:ww}); });
  const lw = L.map(function(l){ return l.reduce(function(a, q){ return a + q.w; }, 0) + sp*(l.length - 1); }), em = r103Emoji('📣', 112), bw = Math.max.apply(null, lw) + em.width + 112, bh = L.length*110 + 84, c = r103Cv(bw, bh + 66), x = c.getContext('2d'), m = bw/2;
  const tri = function(a, b, h, col){ x.beginPath(); x.moveTo(m - a, bh - 12); x.lineTo(m + a, bh - 12); x.lineTo(m, bh + h); x.fillStyle = col; x.fill(); };
  tri(46, 0, 60, R103_C.n); r103RR(x, 0, 0, bw, bh, 58, R103_C.n); tri(30, 0, 40, '#fff'); r103RR(x, 9, 9, bw - 18, bh - 18, 50, '#fff'); x.fillStyle = '#fff'; x.fillRect(m - 29, bh - 22, 58, 14); x.drawImage(em, 30, (bh - em.height)/2);
  const x0 = 30 + em.width + 18, aw = bw - x0 - 46; x.font = f; x.textBaseline = 'middle'; x.textAlign = 'left'; L.forEach(function(l, i){ let a = x0 + (aw - lw[i])/2; l.forEach(function(q){ x.fillStyle = q.k < n ? R103_C.n : '#c4c9d4'; x.fillText(q.t, a, 42 + i*110 + 58); a += q.w + sp; }); }); return r103Sh(c);
}
// the logo on a white card, with the file's own empty margins cut off
function r103Trim(img){
  const c = r103Cv(Math.min(800, img.width), Math.min(800, img.width)*img.height/img.width), x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, r = -1, t = -1;
  for(let y = 0; y < c.height; y++) for(let i = 0; i < c.width; i++){ const k = (y*c.width + i)*4; if(d[k + 3] > 40 && Math.min(d[k], d[k + 1], d[k + 2]) < 235){ if(i < a) a = i; if(i > r) r = i; if(y < b) b = y; if(y > t) t = y; } }
  const z = img.width/c.width; return r < a ? [0, 0, img.width, img.height] : [a*z, b*z, (r - a + 1)*z, (t - b + 1)*z];
}
function r103Logo(img){ const q = r103Trim(img), h = Math.min(180, 360*q[3]/q[2]), w = h*q[2]/q[3], c = r103Cv(w + 72, h + 52), x = c.getContext('2d'); r103RR(x, 0, 0, c.width, c.height, 22, '#fff'); x.drawImage(img, q[0], q[1], q[2], q[3], 36, 26, w, h); return r103Sh(c); }
function r103Memo(k, f){ if(!R103.imgs.has(k)){ if(R103.imgs.size > 600) R103.imgs.clear(); R103.imgs.set(k, f()); } return R103.imgs.get(k); }
const R103_POP = [.62, .9, 1.08, 1.04, 1.01], R103_SLAM = [2.1, 1.5, .94, 1.03, 1];
// one graphic at frame f: what to draw and a signature (same signature = same picture)
function r103El(g, f, img){
  if(f < g.f0 || f >= g.f1) return null; const q = f - g.f0, r = g.f1 - f; let sc = 1, al = 1, dy = 0, sub = 0, pic; const T = String(g.text || '').toUpperCase();
  if(g.type==='checklist') sub = Math.max(1, g.items.filter(function(it){ return it.f <= f; }).length);
  if(g.type==='bubble') sub = g.words.filter(function(w){ return w.f <= f; }).length;
  if(g.type==='stamp'){ sc = q < 5 ? R103_SLAM[q] : 1; al = Math.min(1, (q + 1)/2); } else if(g.f0 > 0 || g.type!=='title'){ sc = q < 5 ? R103_POP[q] : 1; al = Math.min(1, (q + 1.5)/3); }
  if(r <= 3 && !g.hold){ al *= r/4; sc *= .82 + .06*r; }
  const k = [g.type, g.text, g.color, g.n, sub, g.id].join('|');
  pic = r103Memo(k, function(){ const y = g.color==='y';
    return g.type==='title' ? r103Box(T, 'OpMed', 56, '#fff', '#000', 900) : g.type==='label' ? r103Box(T, 'OpCond', 76, y ? R103_C.n : '#fff', R103_C[g.color], 860) : g.type==='tag' ? r103Box(T, 'OpCond', 92, y || g.color==='w' ? R103_C.n : '#fff', R103_C[g.color], 800) :
      g.type==='stamp' ? r103Stamp(T, g.color) : g.type==='badge' ? r103Badge(String(g.n || 1), T, g.color) : g.type==='checklist' ? r103List(T, g.items, sub) : g.type==='bubble' ? r103Bubble(g.words.map(function(w){ return w.t.toUpperCase(); }), sub) : g.type==='emoji' ? r103Emoji(g.text, 230) : g.type==='logo' && img ? r103Logo(img) : r103Cv(2, 2); });
  return {pic:pic, x:g.x, y:g.y + dy, sc:sc, al:al, sig:k+'@'+sc.toFixed(3)+','+al.toFixed(2)};
}
function r103Cap(x, c, f){
  const q = f - c.f0, pop = q < 3 ? [.78, 1.07, 1.03][q] : 1, size = 72, font = size+'px OpCap', sp = r103Wd(font, ' '), L = [[]]; let w = 0;
  c.words.forEach(function(o, i){ const ww = r103Wd(font, o.t); if(L[L.length - 1].length && w + sp + ww > 900){ L.push([]); w = 0; } w += (L[L.length - 1].length ? sp : 0) + ww; L[L.length - 1].push({o:o, i:i, w:ww}); });
  let act = -1; c.words.forEach(function(o, i){ if(o.f <= f) act = i; }); if(act < 0) act = 0;
  if(x){ x.save(); x.translate(540, 1120 + (q < 2 ? [16, 4][q] : 0)); x.scale(pop, pop); x.font = font; x.textBaseline = 'middle'; x.textAlign = 'center'; x.lineJoin = 'round';
    L.forEach(function(l, li){ const tw = l.reduce(function(a, z){ return a + z.w; }, 0) + sp*(l.length - 1), y = (li - (L.length - 1)/2)*size*1.2; let a = -tw/2;
      l.forEach(function(z){ const on = z.i===act, k = on && f - z.o.f < 3 && f >= z.o.f ? 1.06 : 1; x.save(); x.translate(a + z.w/2, y); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 12; x.shadowOffsetY = 5; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText(z.o.t, 0, 0); x.shadowColor = 'transparent'; x.fillStyle = z.o.c!=='w' ? R103_W[z.o.c] : on ? R103_W.y : '#fff'; x.fillText(z.o.t, 0, 0); x.restore(); a += z.w + sp; }); }); x.restore(); }
  return c.id+':'+act+':'+Math.min(q, 3)+':'+(c.words[act] && f - c.words[act].f < 3 ? f - c.words[act].f : 9);
}
// ---- from Op's cut list to frames ----
function r103Heard(cl){ const W = []; cl.cuts.forEach(function(c){ if(c.speed!==1) return; arr(R102.words[c.file]).forEach(function(w){ if(w.s >= c.in - .12 && w.s < c.out - .03) W.push({t:w.w, s:Math.max(c.start, c.start + w.s - c.in), e:Math.min(c.end, c.start + w.e - c.in)}); }); }); return W; }
function r103Words(cap, H, R){
  const raw = String(cap.text).split(/\s+/).filter(Boolean), n = raw.length, near = H.filter(function(w){ return w.s >= cap.start - .35 && w.s < cap.end; }), tok = function(x){ return r102Tok(x).join(''); }; let p = 0, last = cap.start;
  const at = raw.map(function(t){ const k = tok(t); for(let i = p; i < near.length; i++) if(k && tok(near[i].t)===k){ p = i + 1; return near[i].s; } return null; }); const tot = raw.join('').length || 1; let seen = 0;
  return raw.map(function(t, i){ const m = /^([*!+])(.+)$/.exec(t), guess = cap.start + (cap.end - cap.start)*seen/tot; seen += t.length; let s = at[i]==null ? guess : at[i]; s = Math.max(last, Math.min(cap.end - .04, s)); if(!i) s = cap.start; last = s; return {t:m ? m[2] : t, c:m ? {'*':'y', '!':'r', '+':'g'}[m[1]] : 'w', f:Math.round(s*R)}; });
}
function r103Scene(cl, j, R){
  const T = Math.round(cl.duration*R), F = function(s){ return Math.max(0, Math.min(T, Math.round(s*R))); }, H = r103Heard(cl), G = [], C = []; let id = 0;
  const caps = cl.captions.slice().sort(function(a, b){ return a.start - b.start; });
  caps.forEach(function(c, i){ const nx = caps[i + 1], end = nx && nx.start - c.end < .4 ? Math.max(c.end, nx.start) : c.end, words = r103Words(c, H, R);
    if(c.style==='caption_offcam') G.push({id:'b'+(id++), type:'bubble', words:words, f0:F(c.start), f1:F(end), x:540, y:1370, hold:true});
    else if(c.style==='title') G.push({id:'t'+(id++), type:'title', text:c.text, color:'k', f0:F(c.start), f1:F(c.end), x:540, y:180}); else if(c.style==='stamp') G.push({id:'s'+(id++), type:'tag', text:c.text, color:'y', f0:F(c.start), f1:F(c.end), x:540, y:1430});
    else C.push({id:'c'+(id++), words:words, f0:F(c.start), f1:nx ? Math.min(F(end), F(nx.start)) : F(end)}); });
  arr(cl.graphics).forEach(function(g){ const top = g.type==='title' ? 180 : g.type==='label' ? 290 : g.type==='logo' ? 200 : 1430;
    G.push({id:'g'+(id++), type:g.type, text:g.text, color:g.color, n:g.n, x:g.x || 540, y:g.y || top, f0:F(g.start), f1:F(g.end), hold:g.end >= cl.duration - .05 || g.type==='label', items:arr(g.items).map(function(it){ return Object.assign({}, it, {f:F(it.at==null ? g.start : it.at)}); }), words:g.type==='bubble' ? r103Words({text:g.text, start:g.start, end:g.end}, H, R) : null}); });
  return {T:T, G:G.filter(function(g){ return g.f1 > g.f0; }), C:C.filter(function(c){ return c.f1 > c.f0; })};
}
function r103Draw(x, S, f, img){ const sig = []; S.G.forEach(function(g){ const e = r103El(g, f, img); if(!e) return; sig.push(e.sig, e.x, e.y); if(x){ x.globalAlpha = e.al; const w = e.pic.width*e.sc, h = e.pic.height*e.sc; x.drawImage(e.pic, e.x - w/2, e.y - h/2, w, h); x.globalAlpha = 1; } }); S.C.forEach(function(c){ if(f >= c.f0 && f < c.f1) sig.push(r103Cap(x, c, f)); }); return sig.join(';'); }
async function r103Img(f){ if(!f) return null; if(R103.img[f]) return R103.img[f]; const u = await r94App().edReadImg(f); if(!u) return null; const i = new Image(); i.src = u; try{ await i.decode(); }catch(e){ return null; } return (R103.img[f] = i); }
async function r103Lut(cl){ const g = cl.grade || {}; if(/^(none|off)$/i.test(g.lut || '')) return 'none'; const L = arr(await r94App().edLuts(r98A().lut)), w = String(g.lut || 'Corktown').toLowerCase(); const f = L.find(function(x){ return x.name.toLowerCase()===w; }) || L.find(function(x){ return x.name.toLowerCase().indexOf(w) >= 0; }) || L.find(function(x){ return x.name==='Corktown'; }); return f ? f.path : ''; }
async function r103Render(o, j, cl){
  const A = r94App(), rate = r103Rate(j), R = r103R(rate), S = r103Scene(cl, j, R), F = function(s){ return Math.round(s*R); }; R103.rate = rate;
  for(const c of cl.cuts) if(!R102.words[c.file] && c.speed===1){ const t = await A.edTranscribe({file:c.file}); if(t && t.ok) R102.words[c.file] = arr(t.words); }
  const S2 = r103Scene(cl, j, R); S.G = S2.G; S.C = S2.C;
  await r103Fonts(); const img = await r103Img(r103Kit(j.clientId).logo), cv = r103Cv(1080, 1920), x = cv.getContext('2d'); let prev = null; await A.edGfxStart();
  for(let f = 0; f < S.T; f++){ r94Stop(j); const sig = r103Draw(null, S, f, img); if(sig===prev) await A.edGfxFrame(f, null); else { x.clearRect(0, 0, 1080, 1920); r103Draw(x, S, f, img); const b = await new Promise(function(y){ cv.toBlob(y, 'image/png'); }); await A.edGfxFrame(f, new Uint8Array(await b.arrayBuffer())); prev = sig; } if(f % 48===0){ j.stage = 'Drawing the graphics '+Math.round(100*f/S.T)+'%'; r102Paint(j); } }
  // the picture: the talking cuts, with B-roll laid over them (the voice keeps going underneath)
  const vis = [], br = arr(cl.broll).slice().sort(function(a, b){ return a.start - b.start; });
  cl.cuts.forEach(function(c){ const a = F(c.start), b = F(c.end); let f = a; const talk = function(to){ if(to > f) vis.push({file:c.file, t:c.in + (f - a)/R*c.speed, n:to - f, speed:c.speed, zoom:c.zoom, x:c.x, y:c.y, push:c.push, punch:c.punch && f===a, gamma:c.gamma}); f = Math.max(f, to); };
    br.forEach(function(q){ const s = Math.max(a, F(q.start)), e = Math.min(b, F(q.end)); if(e <= s || e <= f) return; talk(s); vis.push({file:q.file, t:q.in + (f - F(q.start))/R*q.speed, n:e - f, speed:q.speed, zoom:q.zoom, x:q.x, y:q.y, push:q.push}); f = e; }); talk(b); });
  j.stage = 'Grading and rendering'; r102Paint(j);
  return A.edRender3({rate:rate, vis:vis, aud:cl.cuts.map(function(c){ return {file:c.file, t:c.in, n:F(c.end) - F(c.start), speed:c.speed, gain:c.gain_db, mute:c.mute}; }), voice:r103Heard(cl).length > 3, lut:await r103Lut(cl), gfx:true, music:cl.music, sfx:cl.sfx, name:o.name, outDir:o.outDir});
}
r94App = (function(base){ return function(){ const A = base.apply(this, arguments); if(!A || !A.edRender3) return A; if(!R103.app) R103.app = Object.create(A, {edRender2:{value:function(o){ return R103.cl && R94.render ? r103Render(o, R94.render, R103.cl).catch(function(e){ return {ok:false, error:String(e && e.message || e)}; }) : A.edRender2(o); }}}); return R103.app; }; })(r94App);
// the cut list keeps its directions
const R103_T = ['title', 'label', 'stamp', 'tag', 'badge', 'checklist', 'emoji', 'logo', 'bubble'];
r95Clean = (function(base){
  return function(c, j){
    const cl = base.apply(this, arguments), n = function(v, a, b, d){ v = Number(v); return v || v===0 ? Math.max(a, Math.min(b, v)) : d; }, D = cl.duration;
    arr(c.cuts).filter(function(x){ return x && x.file && (Number(x.out) || 0) - Math.max(0, Number(x.in) || 0) >= .15; }).forEach(function(x, i){ const k = cl.cuts[i]; if(!k) return; k.zoom = n(x.zoom, 1, 1.6, 1); k.x = n(x.x, 0, 1, .5); k.y = n(x.y, 0, 1, .42); k.push = n(x.push, 0, .12, .03); k.punch = !!x.punch; k.gain_db = n(x.gain_db, -20, 14, 0); k.mute = !!x.mute; k.gamma = n(x.gamma, .8, 1.6, 1.17); });
    cl.graphics = arr(c.graphics).filter(function(g){ return g && R103_T.indexOf(g.type) >= 0 && Number(g.end) > Number(g.start); }).slice(0, 60).map(function(g){ return {type:g.type, text:String(g.text || '').slice(0, 90), color:R103_C[g.color] ? g.color : g.type==='stamp' ? 'r' : 'y', n:String(g.n || '').slice(0, 2), start:Math.max(0, Number(g.start)), end:Math.min(D, Number(g.end)), x:n(g.x, 150, 930, 0), y:n(g.y, 220, 1620, 0), items:arr(g.items).slice(0, 5).map(function(i){ return {emoji:String(i.emoji || '').slice(0, 8), left:String(i.left || '').slice(0, 28), right:String(i.right || '').slice(0, 16), color:i.color, at:i.at==null ? null : Number(i.at)}; })}; });
    cl.broll = arr(c.broll).filter(function(b){ return b && b.file && Number(b.end) > Number(b.start); }).slice(0, 40).map(function(b){ return {file:String(b.file), in:Math.max(0, Number(b.in) || 0), start:Math.max(0, Number(b.start)), end:Math.min(D, Number(b.end)), speed:n(b.speed, .25, 2, 1), zoom:n(b.zoom, 1, 1.6, 1), x:n(b.x, 0, 1, .5), y:n(b.y, 0, 1, .5), push:n(b.push, 0, .12, .03)}; });
    cl.grade = c.grade && typeof c.grade==='object' ? {lut:String(c.grade.lut || '')} : {}; R103.cl = cl; return cl;
  };
})(r95Clean);
// ---- Op learns what he can direct ----
(function(){
  const F = R95_TOOLS.find(function(t){ return t.name==='files'; }); F.input_schema.properties.action.enum.push('broll'); F.description += ' "broll" lists this client’s B-roll clips (query filters by name).';
  const how = ' The app draws everything itself, so direct it fully. Extra fields: each cut can have zoom (1–1.6), x,y (0–1, the point to keep centred; a standing speaker’s face is about x .5, y .33), push (slow push-in, 0–0.06), punch (true = quick zoom-in on the cut), gamma (brightness, 1.17 normal), gain_db (lift a quiet off-camera voice, up to 14). "broll":[{"file","in","start","end","zoom","speed"}] covers the speaker while the voice continues (timeline times). "grade":{"lut":"Corktown"}. "graphics":[{"type","text","color","start","end","n","items","x","y"}]: title (black bar at the top), label (coloured topic label under the title), stamp (big tilted stamp, e.g. -$3,000), tag (bold coloured box), badge (number n in a circle + text), checklist (card: text is its heading, items [{"emoji","left","right","color","at"}] appear at their times), emoji, logo (the client’s), bubble. Colours: y r g b o p n w k. Canvas 1080x1920; the title sits at y 180, the label at 290, the logo at 200 (drop the title by then), other graphics at 1430 unless you set y; captions are at y 1120. In captions, put * ! or + in front of a word to make it yellow, red or green; the word being spoken turns yellow by itself and word timing comes from the transcript. style "caption_offcam" = the white megaphone bubble for the person behind the camera: one caption holding the whole line.';
  R95_TOOLS.forEach(function(t){ if(t.name==='render') t.description += how; if(t.name==='finish') t.description += ' Same extra fields as render.'; });
})();
r95AgentSys = (function(base){
  return function(j){
    const k = r103Kit(j.clientId);
    return base.apply(this, arguments)+'\n\n# Directing (how the approved videos are made)\nA flat wide shot with white captions is a failed edit. In every talking or game video:\n- Title bar from 0 s; a label or badge for each topic, a different colour each time, up for the whole topic.\n- Off-camera prompts are caption_offcam bubbles (lift that voice with gain_db if it’s quiet). Never caption them like the speaker.\n- Change the framing: wide for the prompt, zoomed (about 1.2–1.45 on the face) for the answer, and again before 5 s in one framing. Plain cuts; punch at most twice a video.\n- One graphic per topic that shows the idea, landing on the spoken word and gone before the next topic. Mix the types. Never cover the face or hair: look at the render’s sheet for it. Zooming can’t add space above a head. Keep every graphic up at least 1.2 s.\n- Colour 1 key word in most captions (red = bad/cost, green = good, yellow = key).\n- A light pop from his sound folders on graphics, about -16 dB.\n- End on the logo with the CTA as a tag, held 2.5 s.\n- Leave 0.1 s after the last word of every cut. The render result tells you which caption words it could not hear: fix clipped words.\n'+
      'Never list the title, bubble, coloured words, grade, zooms or logo as “to do in Premiere”: the app does them.\n'+
      (k.logo ? 'The client’s logo is linked: use type "logo".\n' : 'No logo is linked: don’t use type "logo".\n')+(k.broll.length ? 'B-roll is linked: call files "broll", look at likely clips, and cover lines it really matches.\n' : 'No B-roll folder is linked for this client.\n')+
      (k.refs.length ? 'The first message shows approved videos. They are the standard: before finishing, compare your render’s contact sheet with them and fix what looks weaker.\n' : '');
  };
})(r95AgentSys);
aiCall = (function(base){
  return async function(q){
    try{ if(q && q.tools===R95_TOOLS && q.messages.length===1 && !q.messages[0].r103 && R94.job){ const j = r94Job(R94.job), L = j ? r103Kit(j.clientId).refs.slice(0, 3) : [], add = [];
      for(const f of L){ const s = R103.refs[f] || (R103.refs[f] = await r94App().edSheet({file:f, n:12})); if(s && s.ok) add.push({type:'text', text:'APPROVED VIDEO to match: '+r95Short(f)}, {type:'image', source:{type:'base64', media_type:'image/jpeg', data:s.img}}); else delete R103.refs[f]; }
      q.messages[0].content = q.messages[0].content.concat(add); Object.defineProperty(q.messages[0], 'r103', {value:true, enumerable:false}); } }catch(e){}
    return base.apply(this, arguments);
  };
})(aiCall);
r102Ok = (function(base){ return function(j, f){ if(base.apply(this, arguments)) return true; f = String(f || ''); if(/\/\.\.?(\/|$)/.test(f)) return false; const k = r103Kit(j.clientId); return k.refs.indexOf(f) >= 0 || k.broll.some(function(d){ return f.indexOf(d+'/')===0; }); }; })(r102Ok);
async function r103Check(cl, file){
  const t = await r94App().edTranscribe({file:file}); if(!t || !t.ok) return '';
  const H = arr(t.words).map(function(w){ return r102Tok(w.w).join(''); }), miss = []; let p = 0;
  cl.captions.filter(function(c){ return c.style==='caption_talking' || c.style==='caption_offcam'; }).forEach(function(c){ c.text.split(/\s+/).forEach(function(w){ const k = r102Tok(w).join(''); if(!k) return; const i = H.slice(p, p + 7).indexOf(k); if(i >= 0) p += i + 1; else miss.push(w.replace(/^[*!+]/, '')+' (~'+c.start.toFixed(1)+'s)'); }); });
  return '\nHeard in the finished render: '+arr(t.words).map(function(w){ return w.w; }).join(' ').slice(0, 3000)+'\nCaption words not heard (clipped, misheard or wrong, check each): '+(miss.slice(0, 25).join(', ') || 'none');
}
r95Tool = (function(base){
  return async function(j, name, x, ctx){
    x = x || {}; const A = r94App(), K = r103Kit(j.clientId);
    if(name==='files' && x.action==='broll'){ let L = []; for(const d of K.broll){ const r = await A.edList(d); L = L.concat(arr(r && r.files)); } const q = String(x.query || '').toLowerCase(); L = L.filter(function(f){ return !q || f.path.toLowerCase().indexOf(q) >= 0; }).slice(0, 200); const out = []; for(const f of L){ const g = A.edClipLog ? await A.edClipLog({file:f.path}) : null; out.push({file:f.path, known:g && g.log ? String(g.log.summary).slice(0, 220) : undefined}); } return [{type:'text', text:L.length ? JSON.stringify(out).slice(0, 30000) : 'No B-roll linked for this client.'}]; }
    if((name==='render' || name==='finish') && x.cutlist){ const bad = arr(x.cutlist.broll).find(function(b){ return !r102Ok(j, b && b.file); }); if(bad) return [{type:'text', text:'Not in this client’s B-roll or this session: '+bad.file}]; }
    const before = ctx.lastRender, r = await base.apply(this, arguments);
    if(name==='render' && ctx.lastRender && ctx.lastRender!==before && R103.cl){ j.stage = 'Listening back to the render'; r102Paint(j); r.push({type:'text', text:await r103Check(R103.cl, ctx.lastRender.path)}); }
    return r;
  };
})(r95Tool);
// ---- Premiere: the real frame rate, B-roll on V2, the graphics as a transparent clip on top ----
r95Xml = (function(base){
  return function(P, meta, name, cl){
    Object.keys(meta).forEach(function(k){ const m = meta[k]; if(m && m.rot % 180===90 && m.w > m.h){ const w = m.w; m.w = m.h; m.h = w; } });
    let x = base.apply(this, arguments); const R = r103Fps(), tb = Math.round(R), fr = function(s){ return Math.round(s*R); }, rt = '<rate><timebase>'+tb+'</timebase><ntsc>TRUE</ntsc></rate>';
    const item = function(id, f, st, en, a, w, h, sc){ return '<clipitem id="'+id+'"><name>'+r93X(r95Short(f))+'</name><enabled>TRUE</enabled>'+rt+'<start>'+st+'</start><end>'+en+'</end><in>'+a+'</in><out>'+(a + en - st)+'</out><file id="file-'+id+'"><name>'+r93X(r95Short(f))+'</name><pathurl>'+r93X(r93Url(f))+'</pathurl>'+rt+'<media><video><samplecharacteristics>'+rt+'<width>'+w+'</width><height>'+h+'</height></samplecharacteristics></video></media></file><filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype><parameter authoringApp="PremierePro"><parameterid>scale</parameterid><name>Scale</name><valuemin>0</valuemin><valuemax>1000</valuemax><value>'+sc+'</value></parameter></effect></filter></clipitem>'; };
    let tr = ''; if(arr(cl.broll).length) tr += '<track>'+cl.broll.slice().sort(function(a, b){ return a.start - b.start; }).map(function(b, i){ return item('br'+(i + 1), b.file, fr(b.start), fr(b.end), fr(b.in), 2160, 3840, Math.round(500*b.zoom)/10); }).join('')+'</track>';
    if(R103.mov) tr += '<track>'+item('gfx', R103.mov, 0, fr(cl.duration), 0, 1080, 1920, 100)+'</track>';
    return x.replace('</track></video>', function(){ return '</track>'+tr+'</video>'; });
  };
})(r95Xml);
r95Plan = (function(base){ return function(cl){ return base.apply(this, arguments); }; })(r95Plan);
r95Srt = (function(base){ return function(cl){ return base.call(this, Object.assign({}, cl, {captions:cl.captions.map(function(c){ return Object.assign({}, c, {text:c.text.replace(/(^|\s)[*!+](?=\S)/g, '$1')}); })})); }; })(r95Srt);
// ---- the client's kit: B-roll, videos to match, logo ----
function r103KitHtml(j){
  const K = r103Kit(j.clientId), nm = r94CliName(j)==='Me' ? 'Your' : escapeHtml(r94CliName(j))+'’s';
  const row = function(k, t, sub, L, b){ return '<div class="r103-k"><div class="r103-h"><b>'+t+'</b><span>'+sub+'</span><span class="r91-sp"></span><button class="btn btn-sm" data-action="r103Add" data-id="'+k+'">'+b+'</button></div>'+L.map(function(f){ return '<div class="r103-f"><span title="'+escapeHtml(f)+'">'+escapeHtml(f.split('/').filter(Boolean).pop())+'</span><button class="r90-x" data-action="r103Del" data-id="'+k+'|'+encodeURIComponent(f)+'" aria-label="Remove">&times;</button></div>'; }).join('')+'</div>'; };
  return '<section class="r94-c r103-kit"><div class="r94-sh"><h3>'+nm+' kit</h3><span class="r94-opt">kept for every video</span></div>'+row('broll', 'B-roll folder', 'Op covers lines with it', K.broll, '+ Add folder')+row('refs', 'Videos to match', 'Finished ones you like', K.refs, '+ Add video')+row('logo', 'Logo', 'For the ending', K.logo ? [K.logo] : [], K.logo ? 'Change' : '+ Add')+'</section>';
}
ACTIONS.r103Add = async function(el, e, k){ const A = r94App(), K = r103Kit(r94S().mk.clientId); if(!A) return; let f = k==='broll' ? await A.edPickFolder() : k==='logo' ? await A.edPickImg() : await A.edPickFile('video'); f = f && (f.dir || f.path || f); if(!f || typeof f!=='string') return; if(k==='logo') K.logo = f; else if(K[k].indexOf(f) < 0) K[k].push(f); persist('business'); renderView(); };
ACTIONS.r103Del = function(el, e, id){ const p = String(id).split('|'), f = decodeURIComponent(p[1]), K = r103Kit(r94S().mk.clientId); if(p[0]==='logo') K.logo = ''; else K[p[0]] = K[p[0]].filter(function(x){ return x!==f; }); persist('business'); renderView(); };
r94MakeHtml = (function(base){ return function(){ const j = r94S().mk; return base.apply(this, arguments).replace(/<button class="btn btn-primary r94-make"/, function(m){ return r103KitHtml(j)+m; }); }; })(r94MakeHtml);
// ---- one-time setup left on this Mac (LUTs, a client's kit, a video to remake) ----
setTimeout(async function(){
  try{
    const A = r94App(), s = A && A.edSeed ? await A.edSeed() : null, S = r94S(); if(!s || !s.id || S.r103Seed===s.id) return; S.r103Seed = s.id; const L = r98A();
    arr(s.luts).forEach(function(d){ if(L.lut.indexOf(d) < 0) L.lut.push(d); });
    const c = s.client && arr(state.business.clients).find(function(x){ return String(x.business || x.name || '').toLowerCase().indexOf(s.client) >= 0; });
    if(c){ const K = r103Kit(c.id); arr(s.refs).forEach(function(f){ if(K.refs.indexOf(f) < 0) K.refs.push(f); }); if(s.logo && !K.logo) K.logo = s.logo; }
    const j = s.redo && S.jobs.filter(function(x){ return x.status==='review' && !x.drop && arr(x.clips).some(function(q){ return q.path.split('/').pop()===s.redo.clip; }); }).pop();
    if(j){ j.redo = s.redo.text; r94Push(j, 'me', s.redo.text); j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; } persist('business'); if(j) r94Work(); renderView();
  }catch(e){}
}, 5000);
