// ============ ROUND 100 ============
// Phone, on site: the Shoot tab only shows shoots that have something in them (a doc from the Mac, videos, notes)
// and opens the one that does, so the doc you put on the Mac is the one you see. "+ Just recorded" on top logs a
// video that wasn't planned; then the doc's videos. No doc pasting or edit notes on the phone. A "+" starts a shoot.
// Phone calendar like the iPhone's: month grid with dots, the day's list under it. Client journals on the phone
// (More → Clients → Journal). Every chat with Op looks like Op.

// ---- the phone's shoots: only ones with something in them ----
function r100Has(s){ return !!(s && (s.guide || arr(s.videos).length || String(s.notes || '').trim())); }
function r100Best(){
  const t = todayStr(), L = r90Shoots().filter(r100Has);
  return L.filter(function(x){ return x.date >= t; }).sort(function(a, b){ return a.date < b.date ? -1 : 1; })[0] || L.filter(function(x){ return x.date >= addDays(t, -14); }).sort(function(a, b){ return a.date > b.date ? -1 : 1; })[0] || null;
}
r90PhoneHub = (function(base){
  return function(a){
    a = a || {};
    let o = base.apply(this, arguments);
    const cur = o.shoot && r90Find(o.shoot.id);
    if(!a.shootId && (!cur || !r100Has(cur))){ const b = r100Best(); if(b && (!cur || b.id!==cur.id)){ state.business.r90Active = b.id; o.shoot = r90PhoneShoot(b); } }
    const t = todayStr(), curId = o.shoot && o.shoot.id;
    o.shoots = r90Shoots().filter(function(s){ return s.id===curId || (r100Has(s) && s.date >= addDays(t, -14)); }).sort(function(x, y){ return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; }).slice(-10)
      .map(function(s){ return {id:s.id, client:r90CliName(s.clientId), when:s.date===t ? 'Today' : fmtDateShort(s.date), on:s.id===curId, doc:!!s.guide}; });
    return o;
  };
})(r90PhoneHub);
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    if(name==='shootNew'){ const s = r90Shoot(a.clientId ? String(a.clientId) : null, /^\d{4}-\d\d-\d\d$/.test(String(a.date || '')) ? a.date : todayStr(), true); state.business.r90Active = s.id; r90Save(); return r90PhoneHub({shootId:s.id}); }
    if(name==='calMonth') return r100CalMonth(String(a.ym || ''));
    if(name==='cliJournal') return r100CliJournal(String(a.clientId || ''));
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
// (once) the empty shoots the old phone tabs made by just being tapped
setTimeout(function(){ try{ const B = state.business; if(B.r100Clean) return; const t = todayStr(); if(Array.isArray(B.r90Shoots)) B.r90Shoots = B.r90Shoots.filter(function(s){ return r100Has(s) || s.date > t; }); B.r100Clean = true; persist('business'); }catch(e){} }, 0);

// ---- the phone's calendar: one month at a time ----
function r100CalMonth(ym){
  if(!/^\d{4}-\d\d$/.test(ym)) ym = todayStr().slice(0, 7);
  const y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7)) - 1, n = new Date(y, m + 1, 0).getDate(), days = {};
  for(let d = 1; d <= n; d++){
    const ds = ym+'-'+String(d).padStart(2, '0'); let info; try{ info = calDayInfo(ds); }catch(e){ info = {events:[], deadlines:[]}; }
    const ev = arr(info.events).slice().sort(function(a, b){ return (a.time || '').localeCompare(b.time || ''); }).map(function(e){
      const c = e.clientId && arr(state.business.clients).find(function(x){ return x.id===e.clientId; });
      return {time:e.time ? fmt12Hour(e.time) : 'All day', end:e.endTime ? fmt12Hour(e.endTime) : '', title:e.title || 'Event', kind:e.isShoot ? 'shoot' : 'event', color:e.color || (c && c.color) || (e.isShoot ? '#c58fff' : '#6bc5ff')};
    });
    const due = arr(info.deadlines).filter(function(t){ return t.status!=='done'; }).map(function(t){ const R = typeof r92Reel==='function' ? r92Reel(t) : null; return {time:'Due', title:R ? R.name : t.title, kind:'due', color:R && R.c || '#ff8f6b'}; });
    if(ev.length || due.length) days[ds] = ev.concat(due);
  }
  return {ym:ym, today:todayStr(), days:days};
}
// ---- client journals on the phone ----
function r100CliJournal(cid){
  const c = arr(state.business.clients).find(function(x){ return x.id===cid; }); if(!c) return {entries:[]};
  const T = typeof journalTypes==='function' ? journalTypes() : [];
  return {client:c.business || c.name || 'Client', entries:arr(c.journal).slice(-20).reverse().map(function(e){ const ty = T.find(function(x){ return x.id===e.tag; }); return {date:e.date, text:e.text, type:ty ? (ty.label || ty.name || '') : ''}; })};
}
