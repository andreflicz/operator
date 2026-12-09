// ================= Round 82: Orbit, and Mind fixes =================
// Orbit is the Focus planet's own view (part of Mind): your sun in the middle, today's tasks as rocks circling it in
// 3D, with a belt of dust that blocks its light. Finish a task and its rock burns into the sun: the dust thins and
// the sun gets brighter, until everything's done and it's clear skies. Open it from Tasks (the Orbit button), from
// the Focus planet in Mind, or by locking in from Mind.
// Mind: the names don't blink every 5 seconds any more (the map rebuilt itself and every label faded out and back),
// and locking in doesn't pin you to one task.

// ---------------- Mind: a rebuild keeps what's on screen ----------------
r73MindBuild = (function(base){
  return function(){
    const old = MIND.byId || {}, hov = MIND.hover && MIND.hover.id, sel = MIND.sel && MIND.sel.id;
    const r = base.apply(this, arguments);
    try{
      MIND.nodes.forEach(function(n){ const o = old[n.id]; if(!o) return; ['la', 'sp', 'fp', 'spk', 'gl'].forEach(function(k){ if(o[k]!==undefined && n[k]===undefined) n[k] = o[k]; }); });
      if(hov) MIND.hover = MIND.byId[hov] || null;
      if(sel) MIND.sel = MIND.byId[sel] || null;
    }catch(e){}
    return r;
  };
})(r73MindBuild);
// Mind's Lock in: just lock in (not on whatever was lined up), and go to the Focus planet
ACTIONS.r73mLock = (function(base){
  return function(){
    const was = !!state.focus.activeSession;
    if(!was){ ui.stagedTaskId = null; if(state.focus.nextTaskId){ state.focus.nextTaskId = null; persist('focus'); } }
    const r = base.apply(this, arguments);
    if(!was && state.focus.activeSession){ ui.currentTaskId = null; ui.currentTaskStartedAt = null; setTimeout(function(){ r82OrbitOpen({from:'mind'}); }, 450); }
    return r;
  };
})(ACTIONS.r73mLock);
// the Focus planet opens its own view (Orbit) instead of the whole page
r73Dive = (function(base){
  return function(go){
    const fs = (typeof R73M_SECTORS!=='undefined' ? R73M_SECTORS : []).find(function(s){ return s.id==='focus'; });
    if(go && fs && go===fs.dive && !ui.r82NoOrbit && r73MindOn()){ r82OrbitOpen({from:'mind'}); return; }
    return base.apply(this, arguments);
  };
})(r73Dive);

// ---------------- Tasks: Orbit is a button, not a setting ----------------
(function(){ const i = R73_TASK_LOOKS.findIndex(function(l){ return l[0]==='orbit'; }); if(i >= 0) R73_TASK_LOOKS.splice(i, 1); })();
r73TaskLook = (function(base){ return function(){ const v = base.apply(this, arguments); return v==='orbit' ? 'classic' : v; }; })(r73TaskLook);
renderFocusTasksOverview = (function(base){
  return function(){
    return '<div class="r82-orbrow"><button class="r82-orbb" data-action="r82Orbit" title="Your tasks in orbit around the sun (part of Mind)"><i></i>Orbit</button></div>'+base.apply(this, arguments);
  };
})(renderFocusTasksOverview);
ACTIONS.r82Orbit = function(){ r82OrbitOpen({from:'tasks'}); };

// ---------------- Orbit ----------------
const ORB = {on:false, rocks:{}, spin:0, tilt:0.42, tiltTo:0.42, zoom:1, sel:null, hover:null, burns:[], flare:0, dust:[], t0:0, last:0, sync:0};
function r82OrbitData(){
  const B = r73TaskBuckets(), td = todayStr();
  const gone = ORB.gone || {}, now = Date.now(), keep = function(t){ return !(gone[t.id] && now - gone[t.id] < 6000); };
  const open = B.today.filter(keep).slice(0, 12), soon = B.soon.filter(function(t){ return open.indexOf(t) < 0 && keep(t); }).slice(0, 8);
  const all = B.today.length + B.done.length;
  const done = B.done.concat(B.today.filter(function(t){ return !keep(t); }));
  return {open:open, soon:soon, done:done, total:all, power:all ? done.length/all : (done.length ? 1 : 0.35), td:td};
}
function r82OrbitSync(){
  const D = r82OrbitData(), keep = {};
  const place = function(list, ring){
    list.forEach(function(t, i){
      keep[t.id] = 1;
      let R = ORB.rocks[t.id];
      if(!R){ R = ORB.rocks[t.id] = {id:t.id, a:(i/Math.max(1, list.length))*Math.PI*2 + (ring ? 0.4 : 0), seed:Math.random()*1000, shape:[]};
        for(let k = 0; k < 9; k++) R.shape.push(0.78 + Math.random()*0.4); }
      R.t = t; R.ring = ring; R.ta = (i/Math.max(1, list.length))*Math.PI*2 + (ring ? 0.4 : 0);
      const late = t.deadline && t.deadline < D.td, today = t.deadline===D.td;
      R.c = late ? '#F87171' : today || (!t.deadline && !ring) ? '#FB923C' : ring ? '#60A5FA' : '#FBBF24';
      const pr = String(t.priority || 'med').toLowerCase();
      R.size = (pr==='high' ? 1.25 : pr==='low' ? 0.8 : 1)*(ring ? 0.7 : 1);
    });
  };
  place(D.open, 0); place(D.soon, 1);
  Object.keys(ORB.rocks).forEach(function(id){ if(!keep[id] && !ORB.burns.some(function(b){ return b.id===id; })) delete ORB.rocks[id]; });
  // (a task finished somewhere else burns in too)
  if(ORB.prevOpen){ ORB.prevOpen.forEach(function(id){ if(!keep[id] && ORB.rocks[id] && !ORB.burns.some(function(b){ return b.id===id; })){ const tk = state.tasks.items.find(function(x){ return x.id===id; }); if(tk && tk.status==='done') ORB.burns.push({id:id, t:performance.now(), c:ORB.rocks[id].c, parts:[]}); } }); }
  ORB.prevOpen = Object.keys(keep);
  if(ORB.sel && !ORB.rocks[ORB.sel]) ORB.sel = null;
  ORB.D = D;
  // the dust belt: thicker the more is left today
  const want = Math.round(D.open.length*26);
  while(ORB.dust.length < want) ORB.dust.push({a:Math.random()*Math.PI*2, r:0.86 + Math.random()*0.32, y:(Math.random() - 0.5)*0.07, s:0.4 + Math.random()*1.2, v:0.6 + Math.random()*0.8});
  if(ORB.dust.length > want) ORB.dust.length = want;
  r82OrbitHud();
}
function r82OrbitOpen(o){
  o = o || {};
  if(ORB.on){ r82OrbitSync(); return; }
  let ov = document.getElementById('r82Orbit');
  if(!ov){
    ov = document.createElement('div'); ov.id = 'r82Orbit'; ov.className = 'r82o';
    ov.innerHTML = '<canvas id="r82OrbC"></canvas>'+
      '<div class="r82o-top"><div class="r82o-tt"><b>Orbit</b><span id="r82OrbSub"></span></div>'+
        '<div class="r82o-btns"><button id="r82OrbLock" data-action="r82OrbLock"></button><button data-action="r82OrbAdd">+ Task</button><button data-action="r82OrbPage" title="The whole Focus page">Focus page</button><button data-action="r82OrbMind" title="Mind view">&#9678; Mind</button><button class="r82o-x" data-action="r82OrbClose" title="Close (Esc)">&#10005;</button></div></div>'+
      '<div class="r82o-card" id="r82OrbCard" hidden></div>'+
      '<div class="r82o-hint">drag to turn &middot; scroll to zoom &middot; click a rock &middot; Esc to leave</div>'+
      '<div class="r82o-key"><span><i style="background:#F87171"></i>Late</span><span><i style="background:#FB923C"></i>Today</span><span><i style="background:#FBBF24"></i>Due soon</span><span><i style="background:#60A5FA"></i>This week</span></div>';
    document.body.appendChild(ov);
    r82OrbitWire(ov);
  }
  ORB.on = true; ORB.t0 = performance.now(); ORB.zoom = 0.35; ORB.zoomTo = 1; ORB.sel = null; ORB.from = o.from || '';
  ov.classList.remove('is-out'); ov.hidden = false; requestAnimationFrame(function(){ ov.classList.add('is-in'); });
  document.body.classList.add('r82o-on');
  r82OrbitSync(); r82OrbitFit();
  cancelAnimationFrame(ORB.raf); ORB.last = performance.now(); ORB.raf = requestAnimationFrame(r82OrbitDraw);
  try{ playTick(); }catch(e){}
}
function r82OrbitClose(){
  const ov = document.getElementById('r82Orbit'); if(!ov || !ORB.on) return;
  ORB.on = false; cancelAnimationFrame(ORB.raf); ov.classList.remove('is-in'); ov.classList.add('is-out');
  document.body.classList.remove('r82o-on');
  setTimeout(function(){ if(!ORB.on) ov.hidden = true; }, 380);
}
function r82OrbitFit(){
  const c = document.getElementById('r82OrbC'); if(!c) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ORB.W = window.innerWidth; ORB.H = window.innerHeight; ORB.dpr = dpr;
  c.width = ORB.W*dpr; c.height = ORB.H*dpr; c.style.width = ORB.W+'px'; c.style.height = ORB.H+'px';
  if(!ORB.stars || ORB.starsW!==ORB.W){ ORB.starsW = ORB.W; ORB.stars = []; for(let i = 0; i < 260; i++) ORB.stars.push({x:Math.random()*ORB.W, y:Math.random()*ORB.H, s:Math.random()*1.3 + 0.2, p:Math.random()*6.28}); }
}
window.addEventListener('resize', function(){ if(ORB.on) r82OrbitFit(); });
// a point on the orbit (radius in "sun radii"), in 3D, onto the screen
function r82OrbP(a, rr, yoff){
  const Rs = ORB.Rs, R = rr*Rs*2.8*ORB.zoom;
  const x = Math.cos(a)*R, z = Math.sin(a)*R, y = (yoff || 0)*Rs*2.8*ORB.zoom;
  const ct = Math.cos(ORB.tilt), st = Math.sin(ORB.tilt);
  const Y = y*ct - z*st, Z = y*st + z*ct, f = 1100, k = Math.max(0.08, f/Math.max(60, f + Z));
  return [ORB.cx + x*k, ORB.cy + Y*k, k, Z];
}
function r82OrbitDraw(now){
  if(!ORB.on) return;
  ORB.raf = requestAnimationFrame(r82OrbitDraw);
  const dt = Math.min(0.05, (now - ORB.last)/1000 || 0.016); ORB.last = now;
  const c = document.getElementById('r82OrbC'); if(!c) return;
  const x = c.getContext('2d'), dpr = ORB.dpr, W = ORB.W, H = ORB.H, t = now/1000;
  if(now - ORB.sync > 2000){ ORB.sync = now; r82OrbitSync(); }
  const D = ORB.D || r82OrbitData();
  ORB.zoom += ((ORB.zoomTo || 1) - ORB.zoom)*Math.min(1, dt*3.2);
  ORB.tilt += (ORB.tiltTo - ORB.tilt)*Math.min(1, dt*6);
  if(!ORB.drag) ORB.spin += dt*0.07;
  ORB.cx = W/2; ORB.cy = H*0.52; ORB.Rs = Math.min(W, H)*0.1;
  ORB.flare = Math.max(0, ORB.flare - dt*0.9);
  const live = Math.min(1, D.power + ORB.flare*0.3), Rs = Math.max(4, ORB.Rs*ORB.zoom);
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  // space
  x.fillStyle = '#03050B'; x.fillRect(0, 0, W, H);
  const neb = x.createRadialGradient(ORB.cx, ORB.cy, 0, ORB.cx, ORB.cy, Math.max(W, H)*0.7);
  neb.addColorStop(0, 'rgba(255,140,60,'+(0.05 + live*0.12)+')'); neb.addColorStop(0.45, 'rgba(80,40,120,0.06)'); neb.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = neb; x.fillRect(0, 0, W, H);
  ORB.stars.forEach(function(s){ x.globalAlpha = 0.35 + 0.35*Math.sin(t*0.8 + s.p); x.fillStyle = '#DDE6FF'; x.fillRect(s.x, s.y, s.s, s.s); });
  x.globalAlpha = 1;
  // the orbits
  [1, 1.5].forEach(function(rr, i){
    x.beginPath();
    for(let k = 0; k <= 96; k++){ const p = r82OrbP(k/96*Math.PI*2, rr, 0); if(k) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }
    x.strokeStyle = i ? 'rgba(96,165,250,0.12)' : 'rgba(251,146,60,0.16)'; x.lineWidth = 1; x.setLineDash(i ? [2, 6] : []); x.stroke(); x.setLineDash([]);
  });
  // what's behind the sun, then the sun, then what's in front
  const items = [];
  ORB.dust.forEach(function(d){ d.a += dt*0.05*d.v; const p = r82OrbP(d.a + ORB.spin*0.6, d.r, d.y); items.push({z:p[3], dust:d, p:p}); });
  Object.keys(ORB.rocks).forEach(function(id){
    const R = ORB.rocks[id]; R.a += (R.ta - R.a)*Math.min(1, dt*2);
    let p = r82OrbP(R.a + ORB.spin*(R.ring ? 0.7 : 1), R.ring ? 1.5 : 1, Math.sin(R.seed + t*0.4)*0.02);
    const burn = ORB.burns.find(function(b){ return b.id===id; });
    if(burn){ const q = Math.min(1, (now - burn.t)/900), e = q*q; p = [p[0] + (ORB.cx - p[0])*e, p[1] + (ORB.cy - p[1])*e, p[2], p[3]*(1 - e) - 1]; R.burnQ = q; }
    R.sp = p; items.push({z:p[3], rock:R, p:p});
  });
  items.sort(function(a, b){ return b.z - a.z; });
  const drawItem = function(it){
    const p = it.p;
    if(it.dust){ const d = it.dust, front = p[3] < 0;
      x.globalAlpha = (front ? 0.55 : 0.3)*(0.4 + 0.6*(1 - live)); x.fillStyle = front ? '#5B4A3A' : '#3A3042';
      x.fillRect(p[0], p[1], d.s*p[2]*1.6, d.s*p[2]*1.6); x.globalAlpha = 1; return; }
    const R = it.rock, sz = Math.max(0.5, Rs*0.22*R.size*p[2]*(R.burnQ ? 1 - R.burnQ*0.7 : 1)), sel = ORB.sel===R.id, hov = ORB.hover===R.id;
    // glow
    x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], sz*(sel || hov ? 3.4 : 2.4));
    g.addColorStop(0, r82A(R.c, sel || hov ? 0.55 : 0.3)); g.addColorStop(1, r82A(R.c, 0));
    x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], sz*(sel || hov ? 3.4 : 2.4), 0, Math.PI*2); x.fill();
    x.globalCompositeOperation = 'source-over';
    // the rock: lit from the sun
    const ang = Math.atan2(ORB.cy - p[1], ORB.cx - p[0]);
    x.save(); x.translate(p[0], p[1]); x.rotate(R.seed + t*0.3);
    x.beginPath(); R.shape.forEach(function(m, k){ const a = k/R.shape.length*Math.PI*2, rx = Math.cos(a)*sz*m, ry = Math.sin(a)*sz*m; if(k) x.lineTo(rx, ry); else x.moveTo(rx, ry); }); x.closePath();
    x.restore();
    const lx = p[0] + Math.cos(ang)*sz*0.5, ly = p[1] + Math.sin(ang)*sz*0.5;
    const rg = x.createRadialGradient(lx, ly, sz*0.1, p[0], p[1], sz*1.3);
    rg.addColorStop(0, r82Mix(R.c, '#FFFFFF', 0.35)); rg.addColorStop(0.55, R.c); rg.addColorStop(1, r82Mix(R.c, '#000000', 0.75));
    x.fillStyle = rg; x.fill();
    if(sel){ x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(p[0], p[1], sz + 7, 0, Math.PI*2); x.stroke(); }
    // its name: on hover, when picked, or the first few in front
    if((sel || hov || (p[3] < -Rs*1.2 && !R.ring)) && !R.burnQ){
      const txt = String(taskName(R.t) || '').slice(0, 34);
      x.font = (sel || hov ? '600 13px ' : '500 11.5px ')+'"Inter", -apple-system, sans-serif'; x.textAlign = 'center';
      const w = x.measureText(txt).width + 16, ty = p[1] + sz + 20;
      x.globalAlpha = sel || hov ? 0.95 : 0.7; x.fillStyle = 'rgba(8,10,18,0.78)'; r82RR(x, p[0] - w/2, ty - 14, w, 21, 10); x.fill();
      x.fillStyle = '#F1F5F9'; x.fillText(txt, p[0], ty + 1); x.globalAlpha = 1;
    }
  };
  items.filter(function(i){ return i.z >= 0; }).forEach(drawItem);
  // the sun
  const corona = Rs*(1.9 + live*1.8);
  x.globalCompositeOperation = 'lighter';
  const cg = x.createRadialGradient(ORB.cx, ORB.cy, Rs*0.6, ORB.cx, ORB.cy, corona);
  cg.addColorStop(0, 'rgba(255,190,90,'+(0.25 + live*0.55)+')'); cg.addColorStop(0.4, 'rgba(255,120,40,'+(0.08 + live*0.25)+')'); cg.addColorStop(1, 'rgba(255,80,20,0)');
  x.fillStyle = cg; x.beginPath(); x.arc(ORB.cx, ORB.cy, corona, 0, Math.PI*2); x.fill();
  // rays, more of them the brighter it is
  const rays = Math.round(6 + live*18);
  for(let i = 0; i < rays; i++){
    const a = i/rays*Math.PI*2 + t*0.05, len = Rs*(1.3 + live*1.6)*(0.75 + 0.25*Math.sin(t*1.3 + i*1.7));
    const rg2 = x.createLinearGradient(ORB.cx, ORB.cy, ORB.cx + Math.cos(a)*len, ORB.cy + Math.sin(a)*len);
    rg2.addColorStop(0, 'rgba(255,200,120,'+(0.08 + live*0.22)+')'); rg2.addColorStop(1, 'rgba(255,200,120,0)');
    x.strokeStyle = rg2; x.lineWidth = Rs*0.06; x.beginPath(); x.moveTo(ORB.cx, ORB.cy); x.lineTo(ORB.cx + Math.cos(a)*len, ORB.cy + Math.sin(a)*len); x.stroke();
  }
  x.globalCompositeOperation = 'source-over';
  const sg = x.createRadialGradient(ORB.cx - Rs*0.35, ORB.cy - Rs*0.35, Rs*0.1, ORB.cx, ORB.cy, Rs);
  const hot = r82Mix('#9A3412', '#FFF7E0', 0.25 + live*0.75);
  sg.addColorStop(0, hot); sg.addColorStop(0.6, r82Mix('#7C2D12', '#FDBA74', 0.2 + live*0.8)); sg.addColorStop(1, r82Mix('#431407', '#F97316', 0.15 + live*0.85));
  x.fillStyle = sg; x.beginPath(); x.arc(ORB.cx, ORB.cy, Rs, 0, Math.PI*2); x.fill();
  // the dust in front of it: a veil that thins as you finish
  if(live < 0.999){ x.globalAlpha = (1 - live)*0.55; const vg = x.createRadialGradient(ORB.cx, ORB.cy, 0, ORB.cx, ORB.cy, Rs); vg.addColorStop(0, 'rgba(30,20,25,0.2)'); vg.addColorStop(1, 'rgba(20,14,20,0.95)'); x.fillStyle = vg; x.beginPath(); x.arc(ORB.cx, ORB.cy, Rs, 0, Math.PI*2); x.fill(); x.globalAlpha = 1; }
  if(ORB.flare > 0){ x.globalCompositeOperation = 'lighter'; x.globalAlpha = ORB.flare; const fg = x.createRadialGradient(ORB.cx, ORB.cy, 0, ORB.cx, ORB.cy, Rs*4); fg.addColorStop(0, 'rgba(255,240,200,0.9)'); fg.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = fg; x.beginPath(); x.arc(ORB.cx, ORB.cy, Rs*4, 0, Math.PI*2); x.fill(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  // in the sun: what's left, or the lock-in clock
  const as = state.focus.activeSession;
  x.textAlign = 'center'; x.fillStyle = live > 0.6 ? '#3B1A08' : '#FFF1E0';
  if(as){ const s = Math.max(0, Math.floor((Date.now() - as.startedAt)/1000)), hh = Math.floor(s/3600), mm = Math.floor(s%3600/60), ss = s%60;
    x.font = '700 '+Math.round(Rs*0.36)+'px "Space Grotesk", -apple-system, sans-serif'; x.fillText((hh ? hh+':'+String(mm).padStart(2, '0') : mm)+':'+String(ss).padStart(2, '0'), ORB.cx, ORB.cy + Rs*0.08);
    x.font = '700 '+Math.round(Rs*0.13)+'px "JetBrains Mono", monospace'; x.fillText('LOCKED IN', ORB.cx, ORB.cy + Rs*0.36);
  } else if(D.open.length){
    x.font = '700 '+Math.round(Rs*0.5)+'px "Space Grotesk", -apple-system, sans-serif'; x.fillText(String(D.open.length), ORB.cx, ORB.cy + Rs*0.12);
    x.font = '600 '+Math.round(Rs*0.13)+'px "Inter", -apple-system, sans-serif'; x.fillText('left today', ORB.cx, ORB.cy + Rs*0.4);
  } else {
    x.font = '700 '+Math.round(Rs*0.2)+'px "Space Grotesk", -apple-system, sans-serif'; x.fillText('Clear skies', ORB.cx, ORB.cy + Rs*0.07);
  }
  items.filter(function(i){ return i.z < 0; }).forEach(drawItem);
  // burns: when a rock reaches the sun, a burst
  ORB.burns = ORB.burns.filter(function(b){
    const q = (now - b.t)/900;
    if(q >= 1 && !b.hit){ b.hit = true; ORB.flare = 1; for(let i = 0; i < 26; i++) b.parts.push({a:Math.random()*Math.PI*2, v:60 + Math.random()*160, c:b.c}); try{ tone([659, 880, 1175], 0.18, 0.06); }catch(e){} }
    if(b.hit){ const age = (now - b.t - 900)/1000; b.parts.forEach(function(pp){ const r = pp.v*age; x.globalAlpha = Math.max(0, 1 - age*1.4); x.fillStyle = pp.c; x.fillRect(ORB.cx + Math.cos(pp.a)*r, ORB.cy + Math.sin(pp.a)*r, 2.4, 2.4); }); x.globalAlpha = 1; if(age > 0.8){ delete ORB.rocks[b.id]; return false; } }
    return true;
  });
}
function r82A(hex, a){ const n = parseInt(hex.slice(1), 16); return 'rgba('+(n >> 16 & 255)+','+(n >> 8 & 255)+','+(n & 255)+','+a+')'; }
function r82Mix(a, b, f){ const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); const m = function(s){ return Math.round(((p >> s) & 255)*(1 - f) + ((q >> s) & 255)*f); }; return 'rgb('+m(16)+','+m(8)+','+m(0)+')'; }
function r82RR(x, X, Y, w, h, r){ x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function r82OrbPick(mx, my){
  let best = null, bd = 1e9;
  Object.keys(ORB.rocks).forEach(function(id){ const R = ORB.rocks[id]; if(!R.sp || R.burnQ) return; const sz = ORB.Rs*ORB.zoom*0.22*R.size*R.sp[2] + 12, dx = R.sp[0] - mx, dy = R.sp[1] - my, d = Math.sqrt(dx*dx + dy*dy); if(d < sz + 6 && d - (R.sp[3] < 0 ? 4 : 0) < bd){ bd = d; best = R; } });
  return best;
}
function r82OrbitWire(ov){
  const c = ov.querySelector('canvas');
  c.addEventListener('pointerdown', function(e){ ORB.drag = {x:e.clientX, y:e.clientY, spin:ORB.spin, tilt:ORB.tiltTo, moved:false}; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', function(e){
    const d = ORB.drag;
    if(d){ const dx = e.clientX - d.x, dy = e.clientY - d.y; if(Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
      if(d.moved){ ORB.spin = d.spin + dx*0.006; ORB.tiltTo = Math.max(-1.35, Math.min(1.35, d.tilt + dy*0.004)); } return; }
    const R = r82OrbPick(e.clientX, e.clientY), id = R ? R.id : null;
    if(id!==ORB.hover){ ORB.hover = id; c.style.cursor = id ? 'pointer' : 'grab'; }
  });
  c.addEventListener('pointerup', function(e){
    const d = ORB.drag; ORB.drag = null; if(d && d.moved) return;
    const R = r82OrbPick(e.clientX, e.clientY); ORB.sel = R ? R.id : null; r82OrbitCard(); if(R) try{ playTick(); }catch(x){}
  });
  c.addEventListener('dblclick', function(e){ const R = r82OrbPick(e.clientX, e.clientY); if(R) try{ openTaskEditModal(R.id); }catch(x){} });
  c.addEventListener('wheel', function(e){ e.preventDefault(); ORB.zoomTo = Math.max(0.6, Math.min(1.8, (ORB.zoomTo || 1)*Math.exp(-e.deltaY*0.0015))); }, {passive:false});
}
document.addEventListener('keydown', function(e){
  if(!ORB.on) return;
  if(e.key==='Escape' && !document.querySelector('.overlay:not(.hidden), .as-ov:not(.hidden)')){ e.preventDefault(); if(ORB.sel){ ORB.sel = null; r82OrbitCard(); } else r82OrbitClose(); }
}, true);
function r82OrbitHud(){
  const D = ORB.D; if(!D) return;
  const sub = document.getElementById('r82OrbSub');
  if(sub) sub.textContent = D.total ? D.done.length+' of '+D.total+' done today · sunlight '+Math.round(D.power*100)+'%' : (D.soon.length ? 'Nothing for today yet · '+D.soon.length+' due this week' : 'Nothing lined up');
  const lk = document.getElementById('r82OrbLock'); if(lk){ const on = !!state.focus.activeSession; lk.innerHTML = on ? '&#9632; Lock out' : '&#128274; Lock in'; lk.className = on ? 'is-on' : 'is-lock'; }
  r82OrbitCard();
}
function r82OrbitCard(){
  const el = document.getElementById('r82OrbCard'); if(!el) return;
  const R = ORB.sel && ORB.rocks[ORB.sel], t = R && R.t;
  if(!t){ el.hidden = true; return; }
  const cl = (function(){ try{ const k = r42ClientOf(t); return k ? (k.business || k.name) : ''; }catch(e){ return ''; } })();
  const due = t.deadline ? (t.deadline < todayStr() ? 'Late · was due '+fmtDateShort(t.deadline) : t.deadline===todayStr() ? 'Due today' : 'Due '+fmtDateShort(t.deadline)) : (R.ring ? 'This week' : 'Today');
  const now = ui.currentTaskId===t.id;
  const html = '<i style="background:'+R.c+'"></i><div class="r82o-cm"><b>'+escapeHtml(taskName(t))+'</b><span>'+escapeHtml([cl, due].filter(Boolean).join(' · '))+'</span></div>'+
    '<div class="r82o-ca"><button class="is-pri" data-action="r82OrbDone" data-id="'+t.id+'">&#10003; Done</button>'+(now ? '' : '<button data-action="nnStartNext" data-id="'+t.id+'">&#9654; Start</button>')+(state.focus.activeSession ? '' : '<button data-action="nnLockInNext" data-id="'+t.id+'">&#128274; Lock in on it</button>')+'<button data-action="r82OrbOpenTask" data-id="'+t.id+'">Open</button></div>';
  if(el.r82h!==html){ el.innerHTML = html; el.r82h = html; }
  el.hidden = false;
}
ACTIONS.r82OrbDone = function(el, e, id){
  const R = ORB.rocks[id]; if(!R) return;
  ORB.burns.push({id:id, t:performance.now(), c:R.c, parts:[]}); ORB.sel = null; r82OrbitCard();
  ORB.gone = ORB.gone || {}; ORB.gone[id] = Date.now();
  try{ completeTask(id); }catch(x){}
};
ACTIONS.r82OrbOpenTask = function(el, e, id){ try{ openTaskEditModal(id); }catch(x){} };
ACTIONS.r82OrbClose = function(){ r82OrbitClose(); };
ACTIONS.r82OrbLock = function(){
  if(state.focus.activeSession){ try{ r70LockOutNow(); }catch(e){ try{ opRunTool('lock_out', {}); }catch(x){} } }
  else { ui.stagedTaskId = null; try{ opRunTool('lock_in', {}); }catch(e){} ui.currentTaskId = null; }
  ORB.flare = 0.6; setTimeout(function(){ r82OrbitHud(); if(!ORB.on) return; const ov = document.getElementById('r82Orbit'); if(ov) ov.hidden = false; }, 60);
};
ACTIONS.r82OrbAdd = function(){ try{ openAddTaskModal(); }catch(e){} };
ACTIONS.r82OrbPage = function(){ r82OrbitClose(); ui.r82NoOrbit = true; try{ const fs = (typeof R73M_SECTORS!=='undefined' ? R73M_SECTORS : []).find(function(s){ return s.id==='focus'; }); if(r73MindOn() && fs) r73Dive(fs.dive); else { ui.view = 'focus'; ui.focusTab = 'tasks'; renderView(); } } finally { ui.r82NoOrbit = false; } };
ACTIONS.r82OrbMind = function(){ r82OrbitClose(); try{ if(typeof r73MindSwitch==='function') r73MindSwitch('mind'); }catch(e){} };
// anything that changes your tasks shows up in Orbit right away
afterRenderHooks.push(function(){ if(ORB.on){ ORB.sync = 0; } });
