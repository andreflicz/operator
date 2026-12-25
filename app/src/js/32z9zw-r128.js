// Round 128 (4.59.0): third pass of the check-over (the whole app).
//  - Post: every finished video shows a real frame of itself, not the same icon 26 times.
//  - Op in the Studio chat knows where each client stands this month (plan + Studio), so "who am I behind on?" has an answer.
//  - The phone's Review shows the other-client footage warning too.
//  - Footage: a card that didn't fit had two "Try again" buttons.

const R128 = {th:{}, q:[], busy:false, bad:0};
function r128App(){ return typeof r94App==='function' ? r94App() : null; }

// ================= 1) Post: a frame of each finished video =================
function r128Key(j){ const v = r94Ver(j); return v && v.video ? j.id+':'+v.v : ''; }
function r128Img(src){ return '<img src="'+src+'" alt="" draggable="false">'; }
function r128Put(id, src){ document.querySelectorAll('.r94-q[data-r128="'+id+'"] .r94-qn').forEach(function(n){ n.classList.add('r128-th'); n.innerHTML = r128Img(src); }); }
async function r128Pump(){
  if(R128.busy) return; R128.busy = true;
  try{
    const A = r128App();
    while(R128.q.length && A && A.edFrames && R128.bad < 4){
      const id = R128.q.shift(), j = r94Job(id), k = j && r128Key(j), v = j && r94Ver(j); if(!k || R128.th[k]) continue;
      try{ const f = await A.edFrames(v.video, [Math.min(1.5, Math.max(0.2, ((v.plan && v.plan.duration) || 3)/3))], 200); if(f && /^data:image\/[a-z+]+;base64,[A-Za-z0-9+\/=]+$/.test(String(f[0]))){ R128.th[k] = f[0]; R128.bad = 0; r128Put(id, f[0]); } else R128.bad++; }
      catch(e){ R128.bad++; }
    }
  } finally { R128.busy = false; R128.q.length = 0; }
}
r91ScheduleHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r94-q') < 0) return h;
  const t = r124Tpl(h); let want = false;
  t.content.querySelectorAll('.r94-q').forEach(function(row){
    const b = row.querySelector('[data-action="r94OpenVid"], [data-action="r94PostOpen"]'), id = b && b.getAttribute('data-id'), j = id && r94Job(id), k = j && r128Key(j), n = row.querySelector('.r94-qn'); if(!k || !n) return;
    row.setAttribute('data-r128', id);
    if(R128.th[k]){ n.classList.add('r128-th'); n.innerHTML = r128Img(R128.th[k]); }
    else if(R128.q.indexOf(id) < 0){ R128.q.push(id); want = true; }
  });
  if(want) setTimeout(r128Pump, 60);
  return t.innerHTML;
}; })(r91ScheduleHtml);
window.addEventListener('focus', function(){ R128.bad = 0; });   // the drive may be back

// ================= 2) Op knows where each client stands =================
function r128Clients(){
  return r94Clients().map(function(c){
    const d = r127Reel(c), s = r127Stat(c.id), P = r127Line(s);
    return '- '+r126CliLabel(c)+': '+(d ? String(d.title || 'reels')+' '+deliverableMonthCount(d)+'/'+monthlyTargetFor(d)+' this month ('+delivPaceWord(d)+')' : 'no reels in the plan')+' · Studio: '+s.done+' finished this month'+(P.length ? ', '+P.join(', ') : '');
  }).join('\n');
}
r108Sys = (function(base){ return function(){
  const s = base.apply(this, arguments); if(typeof s!=='string') return s; let L = ''; try{ L = r128Clients(); }catch(e){}
  return L ? s+'\n\n# Where each client stands this month\n'+L+'\nA video marked Done in Studio counts toward that client’s plan by itself. Use this when he asks who is behind or what to make next.' : s;
}; })(r108Sys);

// ================= 3) the phone: the footage warning in Review =================
r94PhoneJob = (function(base){ return function(j){
  const o = base.apply(this, arguments); if(!o || !j || !r126Real(j)) return o;
  try{ const M = j.status==='review' ? r126Mix(j) : []; o.mix = M.length ? r126MixLine(M) : ''; }catch(e){ o.mix = ''; }
  return o;
}; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edMixOk' || name==='edMixFix'){ const j = r94Job(a && a.job); if(j) ACTIONS[name==='edMixOk' ? 'r126MixOk' : 'r126MixFix'](null, null, j.id); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

// ================= 4) Footage: one "Try again" =================
r121QHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r122-room') < 0) return h;
  const t = r124Tpl(h);
  t.content.querySelectorAll('.r122-room').forEach(function(row){ const L = Array.prototype.filter.call(row.querySelectorAll('button'), function(b){ return /^Try again$/.test(b.textContent.trim()); }); L.forEach(function(b){ if(L.length > 1 && b.getAttribute('data-action')!=='r122Again') b.remove(); }); });
  return t.innerHTML;
}; })(r121QHtml);
