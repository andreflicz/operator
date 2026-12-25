// Round 127 (4.58.0): Studio and the clients are one thing.
// Second pass of the check-over. Found in his data: 26 finished Studio videos, and every client "Behind" on reels, because
// finishing a video never counted toward the client's plan. A client's page and card said nothing about its videos.

const R127 = {};
function r127Jobs(cid){ return r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid; }); }
// the client's "reels" line in their plan (the one a finished video counts toward)
function r127Reel(c){ return arr(c && c.deliverables).find(function(d){ return d.recurring && /reel|video|short|tiktok|edit/i.test(String(d.title || '')); }) || null; }
function r127Tick(j, quiet){
  const c = r126Cli(j.clientId), d = r127Reel(c); if(!d) return false;
  const date = todayStr(new Date(j.doneAt || Date.now())); d.completedDates = arr(d.completedDates); d.completedDates.push(date); j.r127Tick = {d:d.id, date:date};
  // (no pop-up of its own: “… is done · Undo” stays on screen, and undoing Done uncounts it)
  return true;
}
function r127Untick(j){
  const t = j.r127Tick; if(!t || t.off) return; const c = r126Cli(j.clientId), d = arr(c && c.deliverables).find(function(x){ return x.id===t.d; });
  if(d){ const L = arr(d.completedDates), i = L.lastIndexOf(t.date); if(i >= 0){ L.splice(i, 1); d.completedDates = L; } }
}
ACTIONS.r127Undo = function(el, e, id){ const j = r94Job(id); if(!j || !j.r127Tick || j.r127Tick.off) return; r127Untick(j); j.r127Tick = {off:1}; persist('business'); renderView(); };
// done = counted once; taken back out of done = not counted; videos finished before this version are left to him ("Count them")
function r127Sync(){
  try{
    const S = r94S(); let ch = false; if(!S.r127At){ S.r127At = Date.now(); ch = true; }
    S.jobs.forEach(function(j){
      if(!j.clientId) return;
      if(j.status==='done' && !j.drop){ if(!j.r127Tick && j.doneAt > S.r127At && r127Tick(j)) ch = true; }
      else if(j.r127Tick && !j.drop){ r127Untick(j); delete j.r127Tick; ch = true; }
    });
    if(ch) persist('business');
  }catch(e){}
}
afterRenderHooks.push(r127Sync);
function r127Uncounted(cid){ const mk = thisMonthKey(); return r127Jobs(cid).filter(function(j){ return j.status==='done' && !j.r127Tick && j.doneAt && monthKeyOf(todayStr(new Date(j.doneAt)))===mk; }); }
ACTIONS.r127Count = function(el, e, id){
  const L = r127Uncounted(id); let n = 0; L.forEach(function(j){ if(r127Tick(j, true)) n++; }); if(!n) return;
  persist('business'); playTick(); renderView(); showToast(n+' finished video'+(n===1 ? '' : 's')+' counted.', {icon:'&#127916;'});
};
// what Studio is doing for one client
function r127Stat(cid){
  const L = r127Jobs(cid), mk = thisMonthKey();
  return {rev:L.filter(function(j){ return j.status==='review'; }).length, ask:L.filter(function(j){ return j.status==='waiting' || j.status==='failed'; }).length, busy:L.filter(function(j){ return r107Busy(j); }).length,
    done:L.filter(function(j){ return j.status==='done' && j.doneAt && monthKeyOf(todayStr(new Date(j.doneAt)))===mk; }).length, all:L.length};
}
function r127Line(s){ const P = []; if(s.rev) P.push(s.rev+' to review'); if(s.ask) P.push(s.ask+' waiting on you'); if(s.busy) P.push(s.busy+' being edited'); return P; }
ACTIONS.r127Studio = function(el, e, id){
  const s = r127Stat(id); closeClientModal(); ui.view = 'content'; ui.ctTab = 'studio'; ui.r121Cli = id; ui.r94Seg = s.rev ? 'review' : (s.busy || s.ask) ? 'queue' : 'make';
  if(ui.r94Seg==='review'){ const j = r127Jobs(id).find(function(x){ return x.status==='review'; }); if(j){ ui.r94Rev = j.id; ui.r107T = j.id; } }
  playTick(); renderView();
};
ACTIONS.r127New = function(el, e, id){
  const S = r94S(), j = S.mk, c = r126Cli(id); if(!c) return;
  if(j && !r126Dirty(j) || (j && !j.clientId && !arr(j.chat).length)){ j.clientId = id; j.niche = r93ClientNiche(c); j.r126Def = 1; }
  closeClientModal(); ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'make'; ui.r107T = null; persist('business'); playTick(); renderView();
  const b = document.getElementById('r94Brief'); if(b) b.focus();
};
// the client's page: a Studio block under the plan
clientCardFrontHtml = (function(base){ return function(c){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !c || typeof r94App!=='function' || !r94App()) return h;
  const s = r127Stat(c.id), un = r127Reel(c) ? r127Uncounted(c.id).length : 0, P = r127Line(s);
  const box = '<div class="cf-sec r127-sec"><div class="cf-sec-k">Studio</div><div class="r127-row">'+
    '<div class="r127-n"><b>'+s.done+'</b><span>finished this month</span></div>'+
    (P.length ? '<div class="r127-n is-go"><b>'+escapeHtml(P.join(' · '))+'</b></div>' : '')+
    '<span class="r91-sp"></span>'+
    (un ? '<button class="btn btn-ghost btn-sm" data-action="r127Count" data-id="'+c.id+'" title="Count them toward the plan">Count '+un+'</button>' : '')+
    (s.all ? '<button class="btn btn-ghost btn-sm" data-action="r127Studio" data-id="'+c.id+'">Open</button>' : '')+
    '<button class="btn btn-primary btn-sm" data-action="r127New" data-id="'+c.id+'">New video</button></div></div>';
  const i = h.lastIndexOf('<div class="cf-sec"><div class="cf-sec-k">Notes</div>');
  return i >= 0 ? h.slice(0, i)+box+h.slice(i) : h.replace(/<\/div>\s*$/, function(){ return box+'</div>'; });
}; })(clientCardFrontHtml);
// the client's card: a Studio tile when there is something to do
clientCardV2 = (function(base){ return function(c){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !c || h.indexOf('r48-cts') < 0) return h;
  const s = r127Stat(c.id), P = r127Line(s); if(!P.length) return h;
  const t = r124Tpl(h), g = t.content.querySelector('.r48-cts'); if(!g) return h;
  g.insertAdjacentHTML('beforeend', '<div class="r48-ct r127-ct" data-action="r127Studio" data-id="'+c.id+'"><small>Studio</small><b>'+escapeHtml(P[0])+'</b>'+(P[1] ? '<span>'+escapeHtml(P.slice(1).join(' · '))+'</span>' : '')+'</div>');
  return t.innerHTML;
}; })(clientCardV2);
