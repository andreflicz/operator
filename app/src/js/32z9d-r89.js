// ============ ROUND 89 ============
// No line under Reset on Today; Reset gives you a moment and a 3-2-1 before breathing; New Year runs from the 26th to
// the 2nd; the sidebar stays a plain list (sections use the ☰ tab system on the page); Social gets the real tab row.

// ---------------- 1. Today: no "line you told yourself" under Reset ----------------
afterRenderHooks.push(function(){ document.querySelectorAll('#viewRoot .r87-tr').forEach(function(x){ x.remove(); }); });

// ---------------- 2. Reset: a moment before the breathing ----------------
// "Get comfortable." then 3 · 2 · 1, then the first breath. Your other screens go calm when the breathing starts.
r87CalmOpen = (function(base){
  return function(){
    if(document.getElementById('r87Calm')) return;
    const C = r87C(), scr = C.screens, breathe = C.breathe!==false;
    if(breathe) C.screens = false;
    ui.r89Scr = scr;
    let r; try{ r = base.apply(this, arguments); } finally { C.screens = scr; }
    return r;
  };
})(r87CalmOpen);
function r89OtherScreens(){
  if(ui.r89Scr===false || ui.r89Scr==='done') return;
  ui.r89Scr = 'done';
  try{ if(window.operatorApp && operatorApp.calmOpen && document.getElementById('r87Calm')) operatorApp.calmOpen({lines:[], breath:true}); }catch(e){}
}
r87BreathRun = (function(base){
  return function(){
    const R = ui.r87, self = this, args = arguments;
    if(!R || R.r89Go) return base.apply(this, arguments);
    const orb = document.querySelector('#r87Calm .r87-orb'), t = document.getElementById('r87BreathT');
    if(!orb || !t) return base.apply(this, arguments);
    orb.classList.add('r89-wait'); delete orb.dataset.ph;
    const cnt = function(v){ const c = orb.querySelector('.r88-cnt'); if(c) c.textContent = v; };
    const seq = [['Get comfortable.', '', 2600], ['Starting in', '3', 1000], ['Starting in', '2', 1000], ['Starting in', '1', 1000]];
    let i = 0;
    const next = function(){
      if(!ui.r87 || ui.r87!==R || R.step!==0 || !document.body.contains(orb)) return;
      if(i >= seq.length){ R.r89Go = true; orb.classList.remove('r89-wait'); r89OtherScreens(); base.apply(self, args); return; }
      const s = seq[i++]; t.textContent = s[0]; cnt(s[1]);
      orb.classList.toggle('r89-tick', !!s[1]); void orb.offsetWidth;
      ui.r87Breath = setTimeout(next, s[2]);
    };
    next();
  };
})(r87BreathRun);
// (if you skip ahead or breathing is off, the other screens still go calm)
r87Stage = (function(base){ return function(){ const r = base.apply(this, arguments); if(ui.r87 && ui.r87.step > 0) r89OtherScreens(); return r; }; })(r87Stage);

// ---------------- 3. New Year: from the 26th through the 2nd ----------------
holToday = (function(base){
  return function(d){
    const h = base.apply(this, arguments); if(h==='birthday') return h;
    const md = String(d || todayStr()).slice(5);
    if((md >= '12-26' && md <= '12-31') || md==='01-01' || md==='01-02') return 'newyear';
    return h;
  };
})(holToday);

// ---------------- 4. The sidebar stays a plain list ----------------
// (the section's tabs aren't repeated on the side; the page's own tab row and its ☰ do that)
document.addEventListener('click', function(e){
  const t = e.target && e.target.closest && e.target.closest('#sidebarNav .nav-item[data-action="nav"]'); if(t) ui.r88Sb = false;
}, true);
ui.r88Sb = false;

// ---------------- 5. Social: the same tab row as every other page ----------------
renderConversations = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    return h.replace(/<div class="seg-tabs sx-tabs">([\s\S]*?)<\/div>/, function(m, inner){
      const tabs = inner.replace(/<button class="seg-tab( active)?"([^>]*)>([\s\S]*?)<\/button>/g, function(x, act, attrs, label){
        const l = label.replace(/^(?:&#\d+;|[\u2600-\u27BF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]|\uFE0F|\u200D|\s)+/, '');
        return '<div class="tab'+(act ? ' active' : '')+'"'+attrs+'>'+l+'</div>';
      });
      return '<div class="tabs sx-tabs r89-sxt">'+tabs+'</div>';
    });
  };
})(renderConversations);

// ---------------- 6. Focus orbit: no "Focus page" button (✕ already does it) — CSS ----------------
