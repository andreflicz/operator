// ============================================================
// ROUND 144: "make it easy to access the bots from our phone / change up the UI for the phone so everything new is
// included … I also want to make posting the videos straight to gdrive easy from post" and "all the scrolling is annoying
// on the phone content section. can we clean that up and make what's in review actually be review stuff?"
//  Mac:   every Ready row in Post has a Drive button (one press puts the video and its caption in the client's Google
//         Drive folder; the first time it asks which folder), "All to Drive" per client, "In Drive" copies the link.
//  Phone: (phone.html) a Workers tile and screen, Content → Scripts, one review at a time, short Queue and Post lists.
//         This file gives the phone what it needs for that.
// ============================================================
const R144 = {dv:{}};
function r144In(j){ const v = r94Ver(j); return !!(j && j.drive && j.drive.path && v && j.drive.v===v.v); }
function r144Name(cid){ return cid ? r90CliName(cid) : r95Name(); }
// the client's Drive folder. The first time: find it, show it, and let him say yes or pick another. (quiet = the phone: never opens a window on the Mac)
async function r144Dir(cid, quiet){
  const A = r94App(), K = r130K(cid); if(K.drive) return K.drive; if(!A || !A.clDriveFind) return '';
  let f = null; try{ f = await A.clDriveFind({client:r144Name(cid)}); }catch(e){}
  if(!f || !f.ok){ if(!quiet) showToast(((f && f.error) || 'Google Drive isn’t on this Mac')+'.', {icon:'&#9888;&#65039;', duration:7000}); return ''; }
  if(quiet) return '';
  if(f.best && await uiConfirm({title:'Use this Google Drive folder?', text:r144Name(cid)+'’s videos go in “'+r130Short(f.best)+'”, in a folder per month.', ok:'Use it', cancel:'Pick another'})){ K.drive = f.best; persist('business'); return K.drive; }
  if(!A.clPickDrive) return ''; const r = await A.clPickDrive({start:f.best || f.root}); if(!r) return ''; if(r.error){ showToast(r.error+'.', {icon:'&#9888;&#65039;'}); return ''; }
  K.drive = r.path; persist('business'); return K.drive;
}
async function r144Drive(j, o){
  o = o || {}; const A = r94App(), v = r94Ver(j); if(!j || R144.dv[j.id]) return {ok:false, error:''}; if(!A || !A.clDriveSend || !v || !v.video) return {ok:false, error:'Google Drive needs the Mac app.'};
  const dir = await r144Dir(j.clientId, o.quiet); if(!dir) return {ok:false, error:o.quiet ? 'Pick '+r144Name(j.clientId)+'’s Drive folder on the Mac once (Post → Drive).' : ''};
  R144.dv[j.id] = 1; try{ renderView(); }catch(e){} let r;
  try{ r = await r130Drive(j); }catch(e){ r = {ok:false, error:'Couldn’t put it in Drive.'}; } delete R144.dv[j.id];
  if(!r || !r.ok){ try{ renderView(); }catch(e){} return {ok:false, error:(r && r.error) || 'Couldn’t put it in Drive.'}; }
  const them = r130Who(j.clientId)==='them'; if(them) r130Done(j, 0); persist('business'); try{ renderView(); }catch(e){}
  return {ok:true, path:r.path, them:them};
}
window.r144Drive = r144Drive;
function r144Where(p){ const s = r130Short(p).split('/'); return s.slice(Math.max(0, s.length - 3), -1).join(' / '); }
ACTIONS.r144Drive = async function(el, e, id){ const j = r94Job(id); if(!j) return; if(r144In(j)){ r115Link(j); return; }
  const r = await r144Drive(j); if(r.ok){ playTick(); showToast('In '+r94CliName(j)+'’s Drive · '+r144Where(r.path)+'.'+(r.them ? ' Marked delivered.' : ''), {icon:'&#9729;&#65039;', duration:6000}); } else if(r.error) showToast(r.error, {icon:'&#9888;&#65039;', duration:7000}); };
ACTIONS.r144DriveAll = async function(el, e, id){
  const L = r94Ready().filter(function(j){ return r125PK(j.clientId)===id && !r144In(j); }); if(!L.length) return; const cid = id==='me' ? '' : id, nm = r144Name(cid);
  if(!(await uiConfirm({title:'Put '+L.length+' video'+(L.length===1 ? '' : 's')+' in '+nm+'’s Google Drive?', text:'Each video and its caption are copied to their Drive folder. Nothing is posted.', ok:'Send to Drive'}))) return;
  if(!(await r144Dir(cid))) return; let ok = 0, bad = '';
  for(const j of L){ const r = await r144Drive(j); if(r.ok) ok++; else { bad = r.error || bad; if(/folder/i.test(bad)) break; } }
  if(ok) playTick(); showToast(ok ? ok+' video'+(ok===1 ? '' : 's')+' in '+nm+'’s Drive.'+(ok < L.length ? ' '+(L.length - ok)+' didn’t go: '+bad : '') : (bad || 'Nothing was sent.'), {icon:ok ? '&#9729;&#65039;' : '&#9888;&#65039;', duration:7000}); };
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r140-q') < 0) return h; const A = r94App(); if(!A || !A.clDriveSend) return h;
  const t = r124Tpl(h), left = {};
  t.content.querySelectorAll('.r140-q').forEach(function(row){ const po = row.querySelector('[data-action="r94PostOpen"]'), j = po && r94Job(po.getAttribute('data-id')), pd = row.querySelector('.r140-pd'); if(!j || !pd || j.postedAt) return;
    const inD = r144In(j), busy = !!R144.dv[j.id]; if(!inD){ const k = r125PK(j.clientId); left[k] = (left[k] || 0) + 1; }
    pd.insertAdjacentHTML('beforebegin', '<button class="r144-dv'+(inD ? ' is-in' : '')+(busy ? ' is-busy' : '')+'" data-action="r144Drive" data-id="'+j.id+'"'+(busy ? ' disabled' : '')+' aria-label="'+(inD ? 'In Google Drive: copy the link' : 'Send to Google Drive')+'">'+(busy ? 'Sending…' : inD ? '&#10003; In Drive' : 'Drive')+'</button>'); });
  // "All to Drive" on a client's heading (or on the list's heading when one client is picked)
  t.content.querySelectorAll('.r142-gh').forEach(function(hd){ let x = hd.nextElementSibling; const po = x && x.querySelector && x.querySelector('[data-action="r94PostOpen"]'), j = po && r94Job(po.getAttribute('data-id')); if(!j) return; const k = r125PK(j.clientId); if(left[k] > 1) hd.insertAdjacentHTML('beforeend', '<button class="r144-all" data-action="r144DriveAll" data-id="'+escapeHtml(k)+'">All '+left[k]+' to Drive</button>'); });
  if(ui.r125PC && left[ui.r125PC] > 1){ const h2 = [].find.call(t.content.querySelectorAll('.r94-h2'), function(x){ return /Ready to post/i.test(x.textContent); }); if(h2) h2.insertAdjacentHTML('beforeend', '<button class="r130-all r144-all2" data-action="r144DriveAll" data-id="'+escapeHtml(ui.r125PC)+'">All '+left[ui.r125PC]+' to Drive</button>'); }
  return t.innerHTML; }; })(r91ScheduleHtml);

// ================= what the phone needs =================
// Post rows: Drive for every client, and the dates
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); try{ if(o && j && j.status==='done' && r94Ver(j)){ o.drv = 1; o.inDrive = r144In(j); o.them = r130Who(j.clientId)==='them'; o.made = r142Made(j); const w = r142Plan(j); o.plan = w ? r130Day(w) : ''; o.late = !!(w && w < Date.now()); } }catch(e){} return o; }; })(r94PhoneJob);
function r144PhScripts(cid){ const L = r94Clients(); if(!L.some(function(c){ return c.id===cid; })) cid = typeof r131Tab==='function' ? r131Tab() : (L[0] || {}).id; if(!cid) return {cid:'', cl:[], rows:[]};
  const C = r131C(cid), rows = r131Rows(cid).slice(0, 40).map(function(r){ let x = null;
    if(r.src==='draft') x = C.scripts.find(function(s){ return s.id===r.id; }); else { const s = r90Shoots().find(function(q){ return q.id===r.sid; }); x = s && s.guide ? arr(s.guide.videos).find(function(v){ return v.id===r.id; }) : null; }
    return {id:r.id, title:r.title, sub:[r.type, r.len].filter(Boolean).join(' · '), st:r.st, label:r.label, lines:arr(x && x.script).map(function(l){ return String(l && l.text!=null ? l.text : l).slice(0, 400); }).slice(0, 60), shots:arr(x && x.shots).map(function(l){ return String(l && l.text!=null ? l.text : l).slice(0, 200); }).slice(0, 30)}; });
  return {cid:cid, cl:L.map(function(c){ return [c.id, r126CliLabel(c), r131Stat(c.id).draft]; }), rows:rows, busy:!!R143.mk[cid]}; }
r94PhoneEd = (function(base){ return function(){ const d = base.apply(this, arguments); try{ if(d && typeof d==='object'){ d.r144 = 1;
  d.log = r132S().log.slice(0, 6).map(function(x){ return {t:x.t, ago:r132Ago(x.at)}; });
  d.revN = r94S().jobs.filter(function(j){ return !j.drop && j.status==='review'; }).length; } }catch(e){} return d; }; })(r94PhoneEd);
window.r94PhoneEd = r94PhoneEd;
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edScriptList') return r144PhScripts(String((a && a.client) || ''));
  if(name==='postDrive'){ const j = r94Job(a && a.job); if(!j) return {ok:false, say:'That video isn’t there anymore.'}; if(r144In(j)) return {ok:true, say:'Already in '+r94CliName(j)+'’s Drive.'};
    return r144Drive(j, {quiet:true}).then(function(r){ return {ok:!!r.ok, say:r.ok ? 'In '+r94CliName(j)+'’s Drive.'+(r.them ? ' Marked delivered.' : '') : (r.error || 'Couldn’t put it in Drive.')}; }); }
  return base.apply(this, arguments); }; })(r72PhoneCall);
window.r72PhoneCall = r72PhoneCall;
