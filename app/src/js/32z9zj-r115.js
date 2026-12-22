// ============ ROUND 115 ============
// App updates 12/21 7:19 PM (mxxyiplkcqqhk): "I made a video thru the app, but some of my clients, they prefer to post
// themselves. We just need to upload it into google drive. Account for this issue."
// ================= clients who post their own videos: Send to Drive =================
// "some of my clients, they prefer to post themselves. We just need to upload it into google drive." He chose: a
// "Send to Drive" button (Done stays the same), the client's Drive Videos folder with his two-month folders inside
// ("Dec-Jan"), the caption as a text file next to it, Copy link; and every way to the files (video, XML, raw clips)
// one right-click away.
function r115Who(cid){ return r103Kit(cid).post==='them' ? 'them' : 'us'; }
function r115Copy(t){ try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).catch(function(){ fallbackCopy(t); }); return; } }catch(e){} try{ fallbackCopy(t); }catch(e){} }
function r115Cap(j){ const v = r94Ver(j) || {}, p = (v.plan && v.plan.post) || {}; return String(p.caption || '').trim()+(arr(p.hashtags).length ? '\n\n'+p.hashtags.join(' ') : ''); }
function r115Short(p){ return String(p || '').replace(/^.*\/My Drive\//, '').replace(/\/[^/]+$/, ''); }
async function r115DriveDir(cid, pick){
  const A = r94App(), K = r103Kit(cid); if(!A || !A.clDriveFind) return '';
  if(K.drive && !pick) return K.drive;
  const nm = cid ? r90CliName(cid) : r95Name(); let f = await A.clDriveFind({client:nm});
  if(!f || !f.ok){ showToast((f && f.error) || 'Google Drive isn’t on this Mac.', {icon:'&#9888;'}); return ''; }
  const r = await A.clPickDrive({start:K.drive || f.best || f.root}); if(!r) return '';
  if(r.error){ showToast(r.error+'.', {icon:'&#9888;'}); return ''; }
  K.drive = r.path; K.post = 'them'; persist('business'); return K.drive;
}
async function r115Send(j){
  const A = r94App(), v = r94Ver(j); if(!A || !A.clDriveSend || !v || !v.video) return;
  const dir = await r115DriveDir(j.clientId); if(!dir) return;
  const r = await A.clDriveSend({file:v.video, dir:dir, name:j.title || 'Video', caption:r115Cap(j)});
  if(!r || !r.ok){ showToast('Couldn’t put it in Drive: '+((r && r.error) || 'unknown')+'.', {icon:'&#9888;', duration:7000}); return; }
  if(j.status==='review') r94DoApprove(j);
  j.drive = {path:r.path, folder:r.folder, v:v.v, at:Date.now(), url:''}; j.postedAt = j.postedAt || Date.now(); persist('business');
  playTick(); showToast('In '+r94CliName(j)+'’s Drive · '+r115Short(r.path).split('/').slice(-1)[0]+'. Copy link once it’s uploaded.', {icon:'&#9729;&#65039;', duration:6000});
  try{ renderView(); }catch(e){} r115Watch(j);
}
// Drive for desktop puts the file's id on it once it has uploaded: check for a few minutes
function r115Watch(j){
  const A = r94App(); let n = 0; if(!A || !A.clDriveLink || !j.drive) return;
  const go = async function(){ if(!j.drive || j.drive.url) return; const r = await A.clDriveLink({path:j.drive.path}); if(r && r.ok){ j.drive.url = r.url; persist('business'); try{ renderView(); }catch(e){} return; } if(++n < 36) setTimeout(go, 5000); };
  setTimeout(go, 1500);
}
async function r115Link(j){
  const A = r94App(); if(!j.drive) return;
  if(!j.drive.url && A && A.clDriveLink){ const r = await A.clDriveLink({path:j.drive.path}); if(r && r.ok){ j.drive.url = r.url; persist('business'); } }
  if(j.drive.url){ r115Copy(j.drive.url); showToast('Drive link copied.', {icon:'&#128279;'}); }
  else showToast('Still uploading to Drive. Try again in a minute.', {icon:'&#9203;'});
}
ACTIONS.r115Send = function(el, e, id){ const j = r94Job(id); if(j) r115Send(j); };
ACTIONS.r115Link = function(el, e, id){ const j = r94Job(id); if(j) r115Link(j); };
ACTIONS.r115Files = function(el, e, id){ const j = r94Job(id), b = el.getBoundingClientRect(); if(j) ctxShow(r115Menu(j), b.left, b.bottom+4); };

// Review: "Send to Drive" next to Done for clients who post their own; once sent, "Copy link"
r94ReviewHtml = (function(base){ return function(){
  let h = base.apply(this, arguments); const j = r94Job(ui.r94Rev); if(!j) return h;
  h = h.replace('<section class="r94-c r94-rv">', '<section class="r94-c r94-rv" data-r115j="'+j.id+'">');
  return h.replace(/(<button class="btn btn-primary btn-sm" data-action="r94Approve")/, function(m){
    const files = '<button class="btn btn-ghost btn-sm" data-action="r115Files" data-id="'+j.id+'">Files &#9662;</button>';
    if(r115Who(j.clientId)!=='them') return files+m;
    return files+(j.drive ? '<button class="btn btn-ghost btn-sm" data-action="r115Link" data-id="'+j.id+'">Copy link</button>' : '<button class="btn btn-ghost btn-sm r115-dr" data-action="r115Send" data-id="'+j.id+'">&#9729;&#65039; Send to Drive</button>')+m;
  });
}; })(r94ReviewHtml);
// Posting: their videos get "Send to Drive" instead of Post; a "Sent to Drive" list with Copy link
r91ScheduleHtml = (function(base){ return function(){
  let h = base.apply(this, arguments);
  h = h.replace(/<div class="r94-q"><span class="r94-qn">&#127916;<\/span>([\s\S]*?)<button class="btn btn-primary btn-sm" data-action="r94PostOpen" data-id="([^"]+)">Post<\/button>/g, function(m, mid, id){
    const j = r94Job(id), them = j && r115Who(j.clientId)==='them';
    return '<div class="r94-q" data-r115j="'+id+'"><span class="r94-qn">&#127916;</span>'+mid+(them ? '<button class="btn btn-primary btn-sm" data-action="r115Send" data-id="'+id+'">&#9729;&#65039; Send to Drive</button>' : '<button class="btn btn-primary btn-sm" data-action="r94PostOpen" data-id="'+id+'">Post</button>');
  });
  const S = r94S().jobs.filter(function(j){ return j.drive && !j.drop; }).sort(function(a, b){ return (b.drive.at || 0) - (a.drive.at || 0); }).slice(0, 12);
  if(!S.length) return h;
  const sec = '<div class="r94-h2">Sent to Drive</div><section class="r94-c r94-list">'+S.map(function(j){
    return '<div class="r94-q" data-r115j="'+j.id+'"><span class="r94-qn">&#9729;&#65039;</span><div class="r94-qw"><b>'+escapeHtml(j.title || 'Video')+'</b><span>'+escapeHtml(r94CliName(j))+' · '+escapeHtml(r115Short(j.drive.path))+' · '+escapeHtml(fmtDateShort(todayStr(new Date(j.drive.at))))+'</span></div>'+
      '<span class="r93-zs is-'+(j.drive.url ? 'ok">In Drive' : 'wait">Uploading')+'</span><button class="btn btn-ghost btn-sm" data-action="r115Link" data-id="'+j.id+'">Copy link</button></div>';
  }).join('')+'</section>';
  return h.replace(/(<div class="r94-h2">Scheduled<\/div>)/, function(m){ return sec+m; });
}; })(r91ScheduleHtml);

// right-click a video (Review, Ready to post, Sent to Drive): every way to its files
function r115Menu(j){
  const v = r94Ver(j) || {}, them = r115Who(j.clientId)==='them';
  return '<div class="ctx-title">'+escapeHtml(j.title || 'Video')+(v.v ? ' · v'+v.v : '')+'</div>'+
    (v.video ? ci('r115Open', '&#9654;&#65039; Open the video', {a:j.id})+ci('r115Show', '&#128193; Show the video in Finder', {a:j.id}) : '')+
    (v.xml ? ci('r115Xml', '&#127916; Open the XML in Premiere', {a:j.id})+ci('r115Kit', '&#128194; Show the Premiere files', {a:j.id}) : '')+
    (j.dir ? ci('r115Raw', '&#127902;&#65039; Show the raw clips', {a:j.id}) : '')+SEP+
    (them || j.drive ? ci('r115SendC', j.drive ? '&#9729;&#65039; Send to Drive again' : '&#9729;&#65039; Send to Drive', {a:j.id}) : ci('r115SendC', '&#9729;&#65039; Send to their Drive instead', {a:j.id}))+
    (j.drive ? ci('r115LinkC', '&#128279; Copy the Drive link', {a:j.id})+ci('r115DriveShow', '&#128193; Show it in Drive', {a:j.id}) : '');
}
// right-click a client: who posts, and their Drive folder
r85ClientMenu = (function(base){ return function(c){
  const K = r103Kit(c.id), them = K.post==='them';
  return base.apply(this, arguments)+SEP+r85Row('Posts', chip('r115Who', 'We do', {a:c.id, b:'us', on:!them})+chip('r115Who', 'They do', {a:c.id, b:'them', on:them, title:'Finished videos go to their Google Drive'}))+
    (them ? ci('r115DriveSet', '&#9729;&#65039; '+(K.drive ? 'Drive: '+escapeHtml(r115Short(K.drive+'/x')) : 'Pick their Drive folder'), {a:c.id}) : '');
}; })(r85ClientMenu);
document.addEventListener('contextmenu', function(e){
  if(e.defaultPrevented || e.altKey) return;
  const t = e.target; if(!t || !t.closest || t.closest('input, textarea, select, [contenteditable="true"], .ctx-menu, video')) return;
  const el = t.closest('[data-r115j]'), j = el && r94Job(el.getAttribute('data-r115j')); if(!j) return;
  e.preventDefault(); ctxShow(r115Menu(j), e.clientX, e.clientY);
});
ctxExtra = (function(base){ return function(op, a, b){
  const A = r94App(), j = r94Job(a), v = j && r94Ver(j);
  if(op==='r115Open'){ if(A && v && v.video) A.edOpen(v.video); return; }
  if(op==='r115Show'){ if(A && v && v.video) A.edReveal(v.video); return; }
  if(op==='r115Xml'){ if(A && v && v.xml) A.edOpen(v.xml); return; }
  if(op==='r115Kit'){ if(A && v && v.xml) A.edReveal(v.xml); return; }
  if(op==='r115Raw'){ if(A && j && j.dir) A.edOpen(j.dir); return; }
  if(op==='r115SendC'){ if(j) r115Send(j); return; }
  if(op==='r115LinkC'){ if(j) r115Link(j); return; }
  if(op==='r115DriveShow'){ if(A && j && j.drive) A.edReveal(j.drive.path); return; }
  if(op==='r115Who'){ const K = r103Kit(a); K.post = b==='them' ? 'them' : 'us'; persist('business'); playTick(); if(K.post==='them' && !K.drive) r115DriveDir(a, true).then(function(){ try{ renderView(); }catch(e){} }); else try{ renderView(); }catch(e){} return; }
  if(op==='r115DriveSet'){ r115DriveDir(a, true).then(function(d){ if(d) showToast('Their videos go to '+r115Short(d+'/x')+'.', {icon:'&#9729;&#65039;'}); }); return; }
  return base.apply(this, arguments);
}; })(ctxExtra);
// links that were still uploading when the app closed
setTimeout(function(){ try{ r94S().jobs.forEach(function(j){ if(j.drive && !j.drive.url && Date.now() - (j.drive.at || 0) < 864e5) r115Watch(j); }); }catch(e){} }, 0);

// the phone's Posting: their videos get "Send to Drive" too
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); o.drive = r115Who(j.clientId)==='them'; o.sent = !!j.drive; return o; }; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='postDrive'){ const j = r94Job(a && a.job); if(!j) return {ok:false, say:'That video isn’t there anymore.'}; if(r115Who(j.clientId)==='them' && !r103Kit(j.clientId).drive) return {ok:false, say:'Pick their Drive folder on the Mac first (right-click the client).'};
    return r115Send(j).then(function(){ return {ok:!!j.drive, say:j.drive ? 'In '+r94CliName(j)+'’s Drive.' : 'Couldn’t put it in Drive.'}; }); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

Object.assign(R108_LOG, {
  mxxyiplkcqqhk:['done', '4.46', 'Clients who post their own: right-click the client → Posts: They do, and pick their Drive folder (it suggests their "… Files/Videos"). Their videos get "Send to Drive" in Review and Posting (and on the phone): the video goes into this month’s folder (like Dec-Jan) with the caption as a text file, then Copy link. Right-click any finished video for the video, the XML, the Premiere files and the raw clips.', 'Content → Posting'],
});
