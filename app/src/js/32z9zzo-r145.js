// ============================================================
// ROUND 145: "add options to go into old videos and bring them back to be edited, on the phone too" and "make sure the
// app keeps track of what it post on GD / is posted so it can get rid of it by itself, remove posted button. Make sure
// the times are right, and add a way to sort the times."
//  1) Edit again: any finished video (ready, in Drive, posted) goes back to Studio → Review with its chat and clips.
//     Done with nothing new puts it back where it was; a new version is a new video in Post.
//     From: Post (⋯ on a ready row, the button on a sent row), Studio's video list (All N → Old videos), the phone.
//  2) Post: a video leaves "Ready to post" by itself once it is in the client's Drive or posted. No Posted button
//     ("Mark as posted" is in ⋯ for one posted by hand). The list under it is "Sent": In Drive / Posted, with the day.
//  3) Times: "made" is when that version was made (it was when Done was pressed); each client has one posting time
//     (change it once and their planned videos follow); sort Ready by client, by day, or newest.
// ============================================================
const R145 = {q:''};
function r145Pad(n){ return (n < 10 ? '0' : '')+n; }
function r145Clock(t){ const m = /^(\d\d):(\d\d)$/.exec(String(t || '')); if(!m) return ''; const d = new Date(2000, 0, 1, +m[1], +m[2]); return d.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }

// ================= 1) Edit again =================
const R145_KEEP = ['posted', 'out', 'sent', 'sentNote', 'r140'];
function r145Back(j){
  if(!j || j.drop || j.status!=='done' || !r94Ver(j)) return false; const P = r130J(j), B = {at:Date.now(), nv:arr(j.versions).length, doneAt:j.doneAt || 0, postedAt:j.postedAt || 0, skip:!!j.skipPost, P:{}};
  R145_KEEP.forEach(function(k){ if(P[k]!=null){ B.P[k] = P[k]; delete P[k]; } });
  delete j.postedAt; delete j.skipPost; j.r145 = B; j.status = 'review'; persist('business'); return true;
}
// Done again: nothing new → back where it was (Ready or Sent); a new version → a new video in Ready
r94DoApprove = (function(base){ return function(j){ const B = j && j.r145, r = base.apply(this, arguments);
  if(B){ delete j.r145; if(arr(j.versions).length <= B.nv){ const P = r130J(j); if(B.doneAt) j.doneAt = B.doneAt; if(B.postedAt) j.postedAt = B.postedAt; if(B.skip) j.skipPost = true; Object.keys(B.P || {}).forEach(function(k){ P[k] = B.P[k]; }); } persist('business'); }
  return r; }; })(r94DoApprove);
function r145Show(j){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = j.id; ui.r107T = j.id; ui.r94RevV = null; ui.r124L = false; if(ui.r121Cli && typeof r121Cid==='function' && r121Cid(j)!==ui.r121Cli) ui.r121Cli = ''; }
ACTIONS.r145Back = function(el, e, id){ const j = r94Job(id); if(!j) return; try{ ctxClose(); }catch(x){} const was = j.status==='done'; if(was && !r145Back(j)) return; if(j.status!=='review') return;
  r145Show(j); try{ addSheetClose('r145Old'); }catch(x){} playTick(); renderView(); if(was) showToast('“'+(j.title || 'Video')+'” is back in Review.', {icon:'&#9998;&#65039;', duration:7000, actionLabel:'Undo', actionAction:'r145Undo', actionId:id}); };
ACTIONS.r145Undo = function(el, e, id){ const j = r94Job(id); if(!j || !j.r145 || j.status!=='review') return; dismissToast(); r94DoApprove(j); renderView(); };
function r145Olds(){ return r120Live().filter(function(j){ return j.status==='done' && r94Ver(j); }).sort(function(a, b){ return r145MadeAt(b) - r145MadeAt(a); }); }
function r145MadeAt(j){ const v = r94Ver(j) || {}; return v.at || j.doneAt || j.at || 0; }
function r145Where(j){ const P = j.r130 || {}; return j.skipPost ? 'Not posting' : j.postedAt ? (j.postedAt > Date.now() ? 'Scheduled' : P.out==='drive' ? 'In Drive' : 'Posted') : 'Ready to post'; }
function r145OldL(){ const q = String(R145.q || '').toLowerCase().trim(), f = ui.r145C || ''; return r145Olds().filter(function(j){ return (!f || r125PK(j.clientId)===f) && (!q || (String(j.title || '')+' '+r94CliName(j)).toLowerCase().indexOf(q) >= 0); }); }
function r145OldRows(){ const L = r145OldL(); return L.length ? L.slice(0, 200).map(function(j){ const v = r94Ver(j);
  return '<div class="r145-o"><button class="r145-pl" data-action="r94OpenVid" data-id="'+j.id+'" aria-label="Watch">&#9654;&#xFE0E;</button><div><b>'+escapeHtml(j.title || 'Video')+'</b><span>'+escapeHtml([r94CliName(j), r145Where(j), r142Made(j), 'v'+v.v].filter(Boolean).join(' · '))+'</span></div><button class="btn btn-sm btn-primary" data-action="r145Back" data-id="'+j.id+'">Edit again</button></div>'; }).join('') : '<div class="r131-be">Nothing here.</div>'; }
function r145OldHtml(){ const all = r145Olds(), ks = []; all.forEach(function(j){ const k = r125PK(j.clientId); if(!ks.some(function(x){ return x[0]===k; })) ks.push([k, r94CliName(j)]); }); ks.sort(function(a, b){ return a[1].localeCompare(b[1]); }); if(ui.r145C && !ks.some(function(x){ return x[0]===ui.r145C; })) ui.r145C = '';
  return asHead('&#127916;', 'Old videos')+'<div class="r145-s"><input class="input" id="r145Q" placeholder="Search" value="'+escapeHtml(R145.q || '')+'">'+
    (ks.length > 1 ? '<div class="r139-af r145-cf">'+[['', 'All']].concat(ks).map(function(k){ return '<button class="'+((ui.r145C || '')===k[0] ? 'is-on' : '')+'" data-action="r145OldC" data-id="'+escapeHtml(k[0])+'">'+escapeHtml(k[1])+'</button>'; }).join('')+'</div>' : '')+'<div class="r145-l">'+r145OldRows()+'</div></div>'; }
ACTIONS.r145Old = function(){ R145.q = ''; ui.r124L = false; addSheetOpen('r145Old', r145OldHtml); };
ACTIONS.r145OldC = function(el, e, id){ ui.r145C = id || ''; addSheetRefresh('r145Old'); };
document.addEventListener('input', function(e){ const t = e.target; if(t && t.id==='r145Q'){ R145.q = t.value; const l = document.querySelector('.r145-l'); if(l) l.innerHTML = r145OldRows(); } }, true);
// Studio: the video list's "Done" has "All N"; a finished video's page has Edit again
function r145Studio(h){ if(typeof h!=='string' || h.indexOf('r124-hd') < 0) return h; const t = r124Tpl(h), R = t.content, n = r145Olds().length, cur = r107Thread();
  const h5 = [].find.call(R.querySelectorAll('.r124-list h5'), function(x){ return x.textContent.trim()==='Done'; });
  if(h5 && n) h5.insertAdjacentHTML('beforeend', '<button class="r145-all" data-action="r145Old">All '+n+'</button>'); else if(n){ const l = R.querySelector('.r124-list'); if(l) l.insertAdjacentHTML('beforeend', '<h5>Done<button class="r145-all" data-action="r145Old">All '+n+'</button></h5>'); }
  const hd = R.querySelector('.r124-hd'); if(hd && cur && cur.status==='done' && r94Ver(cur) && !hd.querySelector('.r145-ea')) hd.insertAdjacentHTML('beforeend', '<button class="btn btn-sm btn-primary r145-ea" data-action="r145Back" data-id="'+cur.id+'">Edit again</button>');
  return t.innerHTML; }
// …and "Old videos" sits beside "Deleted videos" under the queue
r107BinBtn = (function(base){ return function(){ const h = base.apply(this, arguments), n = r145Olds().length; return h && n ? '<span class="r145-lnks"><button class="r94-lnk r145-ol" data-action="r145Old">&#127916; Old videos</button>'+h+'</span>' : h; }; })(r107BinBtn);
r94QueueHtml = (function(base){ return function(){ return r145Studio(base.apply(this, arguments)); }; })(r94QueueHtml);
r94MakeHtml = (function(base){ return function(){ return r145Studio(base.apply(this, arguments)); }; })(r94MakeHtml);
r94ReviewHtml = (function(base){ return function(){ return r145Studio(base.apply(this, arguments)); }; })(r94ReviewHtml);

// ================= 2) Post keeps track by itself =================
// in the client's Drive = sent: it leaves Ready
r144Drive = (function(base){ return async function(j){ const r = await base.apply(this, arguments); if(r && r.ok && j){ if(!j.postedAt) r130Done(j, 0); r130J(j).out = 'drive'; persist('business'); try{ renderView(); }catch(e){} r.out = true; } return r; }; })(r144Drive);
window.r144Drive = r144Drive;
ACTIONS.r144Drive = async function(el, e, id){ const j = r94Job(id); if(!j) return;
  if(r144In(j)){ if(j.postedAt){ r115Link(j); return; } r130Done(j, 0); r130J(j).out = 'drive'; persist('business'); playTick(); renderView(); showToast('“'+(j.title || 'Video')+'” is already in '+r94CliName(j)+'’s Drive. Off the list.', {icon:'&#9729;&#65039;', duration:7000, actionLabel:'Undo', actionAction:'r130Unpost', actionId:id}); return; }   // (never copied twice)
  const r = await r144Drive(j); if(r.ok){ playTick(); showToast('In '+r94CliName(j)+'’s Drive · '+r144Where(r.path)+'.', {icon:'&#9729;&#65039;', duration:7000, actionLabel:'Undo', actionAction:'r130Unpost', actionId:id}); } else if(r.error) showToast(r.error, {icon:'&#9888;&#65039;', duration:7000}); };
ACTIONS.r130Unpost = (function(base){ return function(el, e, id){ const j = r94Job(id); if(j && j.r130) delete j.r130.out; return base.apply(this, arguments); }; })(ACTIONS.r130Unpost);
ACTIONS.r130Posted = (function(base){ return function(el, e, id){ const j = r94Job(id); if(j) r130J(j).out = 'hand'; return base.apply(this, arguments); }; })(ACTIONS.r130Posted);
// a post the Analyst found on their Instagram is posted (it already left Ready: say how we know)
r139Match = (function(base){ return function(cid){ const r = base.apply(this, arguments); try{ r94S().jobs.forEach(function(j){ if(j.drop || j.clientId!==cid || !j.postedAt) return; const P = r130J(j); if(!P.posted && !P.out) P.out = 'ig'; }); }catch(e){} return r; }; })(r139Match);
// the Copywriter's day and time: a video in Drive still holds its day; a client's own time wins
r138Hour = function(cid){ const H = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.postedAt && (j.r130 || {}).out!=='drive'; }).map(function(j){ return new Date(j.postedAt).getHours(); }).sort(function(a, b){ return a - b; }); return H.length >= 3 ? H[Math.floor(H.length/2)] : 18; };
r138Slot = function(j){ const cid = j.clientId, taken = {};
  r94S().jobs.forEach(function(x){ if(x.drop || x.clientId!==cid || x===j) return; const P = x.r130 || {}, drv = P.out==='drive'; if(x.postedAt && !drv) taken[todayStr(new Date(x.postedAt))] = 1; if((!x.postedAt || drv) && P.when==='later' && P.date) taken[P.date] = 1; });
  let d = addDays(todayStr(), 1); for(let i = 0; i < 60 && taken[d]; i++) d = addDays(d, 1); return {date:d, time:r130K(cid).hour || r145Pad(r138Hour(cid))+':00'}; };

// ================= 3) times =================
r142Made = function(j){ const t = r145MadeAt(j); return t ? fmtDateShort(todayStr(new Date(t))) : ''; };
function r145Sort(){ const s = r94S().r145Sort; return s==='day' || s==='new' ? s : 'client'; }
ACTIONS.r145Sort = function(el, e, id){ r94S().r145Sort = id; persist('business'); playTick(); renderView(); };
// one posting time per client
function r145Time(cid){ const K = r130K(cid); if(/^\d\d:\d\d$/.test(K.hour || '')) return K.hour; const n = {}; let best = '', bn = 0;
  r94S().jobs.forEach(function(j){ if(j.drop || j.clientId!==cid || j.status!=='done' || j.postedAt) return; const P = j.r130 || {}; if(P.when!=='later' || !P.date) return; const t = P.time || '12:00'; n[t] = (n[t] || 0) + 1; if(n[t] > bn){ bn = n[t]; best = t; } });
  return best || r145Pad(r138Hour(cid))+':00'; }
function r145SetTime(cid, t){ if(!/^\d\d:\d\d$/.test(String(t || ''))) return -1; const old = r145Time(cid), K = r130K(cid); let n = 0; K.hour = t;
  r94S().jobs.forEach(function(j){ if(j.drop || j.clientId!==cid || j.status!=='done' || j.postedAt) return; const P = j.r130 || {}; if(P.when==='later' && P.date && (P.time || '12:00')===old && old!==t){ P.time = t; n++; } });
  persist('business'); return n; }
document.addEventListener('change', function(e){ const t = e.target, k = t && t.getAttribute && t.getAttribute('data-r145t'); if(k==null) return; const cid = k==='me' ? '' : k, n = r145SetTime(cid, t.value); if(n < 0) return;
  renderView(); showToast(r144Name(cid)+' posts at '+r145Clock(t.value)+'.'+(n ? ' '+n+' planned video'+(n===1 ? '' : 's')+' moved.' : ''), {icon:'&#128338;'}); }, true);
function r145DayLabel(ds){ const t = todayStr(); return ds===t ? 'Today' : ds===addDays(t, 1) ? 'Tomorrow' : new Date(ds+'T12:00').toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}); }
function r145TimeBox(k){ const cid = k==='me' ? '' : k; return '<input type="time" class="r145-tm" data-r145t="'+escapeHtml(k)+'" value="'+r145Time(cid)+'" step="900" title="The time '+escapeHtml(r144Name(cid))+'’s videos go out" aria-label="Posting time for '+escapeHtml(r144Name(cid))+'">'; }

r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || !r94App()) return h; const t = r124Tpl(h), R = t.content, now = Date.now(), mode = r145Sort();
  // --- Ready rows: no Posted button
  R.querySelectorAll('.r140-q .r140-pd').forEach(function(b){ b.remove(); });
  R.querySelectorAll('[data-action="r130All"]').forEach(function(b){ if(!b.classList.contains('r144-all2')) b.remove(); });
  const rows = [].slice.call(R.querySelectorAll('.r140-q')), list = rows.length ? rows[0].parentNode : null;
  const L = rows.map(function(row){ const po = row.querySelector('[data-action="r94PostOpen"]'), j = po && r94Job(po.getAttribute('data-id')); return {row:row, j:j}; }).filter(function(x){ return x.j && x.row.parentNode===list; });
  const many = !ui.r125PC && r94Clients().length > 1, h2 = [].find.call(R.querySelectorAll('.r94-h2'), function(x){ return /Ready to post/i.test(x.textContent); });
  if(L.length > 1 && list){
    const bar = '<div class="r145-bar"><div class="r145-sg">'+[['client', 'By client'], ['day', 'By day'], ['new', 'Newest']].filter(function(s){ return many || s[0]!=='client' || mode==='client'; }).map(function(s){ return '<button class="'+(mode===s[0] ? 'is-on' : '')+'" data-action="r145Sort" data-id="'+s[0]+'">'+s[1]+'</button>'; }).join('')+'</div>'+(ui.r125PC ? r145TimeBox(ui.r125PC) : '')+'</div>';
    (list.closest('section') || list).insertAdjacentHTML('beforebegin', bar);
    if(mode==='client') R.querySelectorAll('.r142-gh').forEach(function(hd){ const x = hd.nextElementSibling, po = x && x.querySelector && x.querySelector('[data-action="r94PostOpen"]'), j = po && r94Job(po.getAttribute('data-id')); if(!j) return; const i = hd.querySelector('i'); (i || hd.firstElementChild).insertAdjacentHTML('afterend', r145TimeBox(r125PK(j.clientId))); });
    else {
      R.querySelectorAll('.r142-gh').forEach(function(x){ if(x.parentNode===list) x.remove(); });
      L.forEach(function(x){ const sub = x.row.querySelector('.r94-qw > span'), nm = r94CliName(x.j); if(many && sub && sub.textContent.indexOf(nm)!==0) sub.insertBefore(document.createTextNode(nm+' · '), sub.firstChild); });
      if(mode==='new') L.sort(function(a, b){ return r145MadeAt(b.j) - r145MadeAt(a.j); });
      else L.sort(function(a, b){ const wa = r142Plan(a.j), wb = r142Plan(b.j); if(!!wa!==!!wb) return wa ? -1 : 1; if(wa!==wb) return wa - wb; return r94CliName(a.j).localeCompare(r94CliName(b.j)); });
      let last = null; L.forEach(function(x){ if(mode==='day'){ const w = r142Plan(x.j), k = w ? todayStr(new Date(w)) : ''; if(k!==last){ last = k; const n = L.filter(function(y){ const wy = r142Plan(y.j); return (wy ? todayStr(new Date(wy)) : '')===k; }).length, hd = document.createElement('div'); hd.className = 'r142-gh r145-dh'+(w && w < now ? ' is-late' : ''); hd.innerHTML = '<b>'+escapeHtml(k ? r145DayLabel(k) : 'No date')+'</b><i>'+n+'</i>'; list.appendChild(hd); }
          const dt = x.row.querySelector('.r142-dt'); if(dt && w) dt.textContent = new Date(w).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})+(w < now ? ' · late' : ''); }
        list.appendChild(x.row); });
    }
  }
  // --- Sent: what is in Drive or posted, and how we know
  R.querySelectorAll('.r94-h2').forEach(function(x){ if(/^Posted\b/.test(x.textContent.trim()) && x.querySelector('.r130-cnt')){ const c = x.querySelector('.r130-cnt'); x.textContent = 'Sent '; x.appendChild(c); } });
  R.querySelectorAll('[data-action="r130Unpost"]').forEach(function(b){ const id = b.getAttribute('data-id'), j = r94Job(id), row = b.closest('.r94-q'); if(!j || !row) return; const P = j.r130 || {}, sub = row.querySelector('.r94-qw > span'), fut = j.postedAt > now, w = r142Plan(j), day = fmtDateShort(todayStr(new Date(j.postedAt)));
    if(sub && !fut) sub.textContent = r94CliName(j)+' · '+(P.out==='drive' ? 'In Drive '+day+(w ? ' · goes out '+r130Day(w) : '') : 'Posted '+day+(j.drive && j.drive.path ? ' · in Drive' : ''));
    row.classList.add('r145-sent'); const pl = row.querySelector('.r94-qn'); if(pl && !pl.getAttribute('data-action')){ pl.outerHTML = '<button class="r94-qn r145-pl" data-action="r94OpenVid" data-id="'+id+'" aria-label="Watch">&#9654;&#xFE0E;</button>'; }
    b.outerHTML = '<button class="btn btn-ghost btn-sm" data-action="r145Back" data-id="'+id+'">Edit again</button><button class="r140-mo" data-action="r145More" data-id="'+id+'" aria-label="More"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button>'; });
  return t.innerHTML; }; })(r91ScheduleHtml);
// ⋯ on a ready row and on a sent row
ACTIONS.r140More = function(el, e, id){ const b = el.getBoundingClientRect(); ctxShow(ci('r145Mn', 'Watch', {a:id, b:'watch'})+ci('r145Mn', 'Edit again', {a:id, b:'back'})+ci('r145Mn', 'Mark as posted', {a:id, b:'posted'})+ci('r145Mn', 'Show in Finder', {a:id, b:'finder'})+ci('r145Mn', 'Not posting this', {a:id, b:'skip'}), Math.max(12, b.right - 190), b.bottom + 6); };
ACTIONS.r145More = function(el, e, id){ const b = el.getBoundingClientRect(), j = r94Job(id); ctxShow(ci('r145Mn', 'Watch', {a:id, b:'watch'})+(j && j.drive && j.drive.path ? ci('r145Mn', 'Copy the Drive link', {a:id, b:'link'}) : '')+ci('r145Mn', 'Back to Ready', {a:id, b:'ready'})+ci('r145Mn', 'Show in Finder', {a:id, b:'finder'}), Math.max(12, b.right - 190), b.bottom + 6); };
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r145Mn'){ ctxClose(); if(b==='watch') ACTIONS.r94OpenVid(null, null, a); else if(b==='back') ACTIONS.r145Back(null, null, a); else if(b==='posted') ACTIONS.r130Posted(null, null, a); else if(b==='finder') ACTIONS.r124Finder(null, null, a); else if(b==='skip') ACTIONS.r98Skip(null, null, a); else if(b==='link'){ const j = r94Job(a); if(j) r115Link(j); } else if(b==='ready'){ ACTIONS.r130Unpost(null, null, a); showToast('Back in Ready to post.', {icon:'&#8617;&#65039;'}); } return; }
  return base.apply(this, arguments); }; })(ctxExtra);

// ================= the phone =================
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); try{ if(o && j && j.status==='done' && r94Ver(j)){ const w = r142Plan(j); o.planAt = w || 0; o.madeAt = r145MadeAt(j); o.planDay = w ? r145DayLabel(todayStr(new Date(w))) : ''; o.planTime = w ? new Date(w).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}) : ''; } if(o && j && j.r145) o.again = 1; }catch(e){} return o; }; })(r94PhoneJob);
function r145PhOld(a){ const q = String((a && a.q) || '').toLowerCase().trim(); return {rows:r145Olds().filter(function(j){ return !q || (String(j.title || '')+' '+r94CliName(j)).toLowerCase().indexOf(q) >= 0; }).slice(0, 80).map(function(j){ return {id:j.id, title:j.title || 'Video', client:r94CliName(j), where:r145Where(j), made:r142Made(j)}; }), n:r145Olds().length}; }
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edOld') return r145PhOld(a);
  if(name==='edBack'){ const j = r94Job(a && a.job), ok = !!(j && (j.status==='review' || r145Back(j))); if(ok){ try{ renderView(); }catch(e){} } const d = r94PhoneEd(); if(d && typeof d==='object'){ d.back = ok ? j.id : ''; d.say = ok ? '' : 'That video can’t be opened again.'; } return d; }
  if(name==='postSort'){ const s = a && a.sort; if(s==='client' || s==='day' || s==='new'){ r94S().r145Sort = s; persist('business'); try{ renderView(); }catch(e){} } return {ok:true, sort:r145Sort()}; }
  if(name==='edPosted'){ const j = r94Job(a && a.job); if(j && !(a && a.undo)) r130J(j).out = 'hand'; else if(j && j.r130) delete j.r130.out; }
  const r = base.apply(this, arguments);
  if(name==='postList') return Promise.resolve(r).then(function(x){ try{ if(x && typeof x==='object'){ const now = Date.now(); x.sort = r145Sort(); x.old = r145Olds().length;
      x.done = r94S().jobs.filter(function(j){ return !j.drop && j.status==='done' && j.postedAt && j.postedAt <= now && r94Ver(j); }).sort(function(p, q){ return q.postedAt - p.postedAt; }).slice(0, 40).map(function(j){ const P = typeof r136R==='function' ? r136R(j) : null, O = j.r130 || {};
        return {id:j.id, title:j.title || 'Video', client:r94CliName(j), how:O.out==='drive' ? 'In Drive' : 'Posted', at:fmtDateShort(todayStr(new Date(j.postedAt))), res:P ? Object.assign({}, P) : null, line:P ? (P.views ? r136Num(P.views)+' views' : P.leads ? r136Num(P.leads)+' leads' : P.likes ? r136Num(P.likes)+' likes' : P.rate==='up' ? 'Worked' : P.rate==='down' ? 'Didn’t work' : '') : ''}; }); } }catch(e){} return x; });
  if(name==='postDrive') return Promise.resolve(r).then(function(x){ if(x && x.ok && x.say) x.say = String(x.say).replace(' Marked delivered.', '')+' Off the list.'; return x; });
  return r; }; })(r72PhoneCall);
window.r72PhoneCall = r72PhoneCall;
