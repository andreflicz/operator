// Round 130 (4.61.0): Post is a mirror of posting in Business Manager.
// He asked (Dec 25, in the chat):
//  1) "The post section has to be a mirror of posting in Business Manager (that's how I post for all my clients) that loads the
//     captions in and everything so it's easy to post / schedule." → Post opens a composer laid out like Business Manager's:
//     who it posts to, the video, the caption, when, and a phone preview. One button copies the caption, shows the file in
//     Finder and opens that client's Business Manager; then "Posted" or "Scheduled".
//  2) "Something that makes captions for videos." → the caption is written for him when the composer opens (and by the editor
//     for new videos); "Write it again" makes another; a line per client says how their captions should sound.
//  3) "The Post button should upload to Google Drive in the client folders we already made, or have that option, because some
//     of my guys do the posting themselves." → a switch per client, remembered. The folder is found by the client's name
//     ("Batusha Corp Files/Videos"); the video goes in this month's folder with the caption next to it.
//  4) "A way to just look at certain clients" → the client filter on Post is remembered. "A way to mark old videos as done, in a
//     different section" → "Posted" on a row, "Mark all N posted" for the client being looked at, and a Posted section (Undo).

const R130 = {open:null, busy:{}, pre:''};
const R130_BM = 'https://business.facebook.com/latest/reels_composer';
function r130J(j){ j.r130 = j.r130 && typeof j.r130==='object' ? j.r130 : {}; return j.r130; }
function r130K(cid){ return r103Kit(cid); }
function r130Cap(j){ const P = r130J(j); return typeof P.cap==='string' ? P.cap : r115Cap(j); }
function r130Who(cid){ return r130K(cid).post==='them' ? 'them' : 'us'; }
function r130DrvOn(cid){ const K = r130K(cid); return K.r130Drv===undefined ? K.post==='them' : !!K.r130Drv; }
function r130When(P){ return P.when==='later' && P.date ? new Date(P.date+'T'+(P.time || '12:00')).getTime() : 0; }
function r130Day(ms){ const d = new Date(ms); return d.toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'})+', '+d.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }
async function r130Ask(sys, user, max){
  const model = await aiPickModel(), res = await aiCall({model:model, max_tokens:max || 900, system:sys, messages:[{role:'user', content:user}]});
  if(!res || !res.ok) throw new Error((res && res.j && res.j.error && res.j.error.message) || 'no answer');
  // (aiText flattens line breaks: fine for a spoken answer, not for a caption or notes)
  return arr(res.j && res.j.content).filter(function(c){ return c.type==='text'; }).map(function(c){ return c.text; }).join('\n').trim();
}
window.r130Ask = r130Ask;

// ================= captions =================
function r130Past(cid, skip){ return r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.id!==skip && String(r130Cap(j)).trim(); }).slice(-5).map(function(j){ return r130Cap(j).trim().slice(0, 400); }); }
async function r130Script(j){
  const A = r94App(), v = r94Ver(j); let t = '';
  if(A && v && v.srt){ try{ const s = await A.edReadText({file:v.srt}); if(s) t = String(s).split(/\r?\n/).filter(function(l){ return l.trim() && !/^\d+$/.test(l.trim()) && l.indexOf('-->') < 0; }).join(' ').replace(/\s+/g, ' ').slice(0, 1600); }catch(e){} }
  return t;
}
async function r130Prompt(j){
  const c = r126Cli(j.clientId), K = r130K(j.clientId), v = r94Ver(j) || {}, said = await r130Script(j), past = r130Past(j.clientId, j.id);
  let brain = ''; try{ if(typeof r131Brain==='function') brain = r131Brain(j.clientId, 1800); }catch(e){}
  const sys = 'You write the caption for a short vertical video (Instagram Reels / Facebook) that a small agency posts for a local business. Plain, human, specific to this video. No hype words, no “Introducing”, no lines of emojis (two at most), no quotation marks around it.\n'+
    'Shape: a first line that makes someone stop (under 12 words); then 1 to 3 short lines; then one line that tells them what to do (call, message, come by: whatever fits this business); then a blank line and 5 to 8 hashtags, specific to the trade and the area, lowercase.\n'+
    'Answer with JSON only: {"caption":"…the lines, without hashtags…","hashtags":["#…"]}';
  const user = 'Business: '+(c ? r126CliLabel(c) : 'my own page')+(c && r93ClientNiche(c) ? ' ('+r93NicheName(r93ClientNiche(c))+')' : '')+
    (brain ? '\nAbout them:\n'+brain : '')+(K.capStyle ? '\nHow their captions should sound (his words): '+K.capStyle : '')+
    '\n\nThe video: “'+(j.title || 'Video')+'”, '+Math.round((v.plan && v.plan.duration) || 0)+' seconds.'+(j.brief ? '\nWhat it was made to be: '+String(j.brief).slice(0, 700) : '')+(said ? '\nWhat is said in it: '+said : '\nNobody talks in it (music and pictures).')+
    (arr(v.plan && v.plan.notes && v.plan.notes.guesses).length ? '\nEditor’s notes: '+v.plan.notes.guesses.slice(0, 5).join('; ') : '')+
    (past.length ? '\n\nTheir last captions (same voice, but don’t repeat a first line or a call to action word for word):\n'+past.map(function(p){ return '— '+p.replace(/\n+/g, ' / '); }).join('\n') : '');
  return {sys:sys, user:user, max:700};
}
function r130Take(j, t){
  t = String(t || ''); let J = null; try{ J = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }catch(e){}
  const cap = J && typeof J.caption==='string' ? J.caption.trim() : t.replace(/^```\w*|```$/g, '').trim(), tags = J ? arr(J.hashtags).map(function(x){ x = String(x).trim().replace(/\s+/g, ''); return x && x[0]!=='#' ? '#'+x : x; }).filter(Boolean).slice(0, 10) : [];
  if(!cap) throw new Error('no caption'); const P = r130J(j); P.cap = cap+(tags.length ? '\n\n'+tags.join(' ') : ''); P.capBy = 'op'; P.capAt = Date.now(); persist('business'); return P.cap;
}
async function r130Write(j){
  if(R130.busy[j.id]) return R130.busy[j.id];
  const run = (async function(){ const q = await r130Prompt(j); return r130Take(j, await r130Ask(q.sys, q.user, q.max)); })();
  R130.busy[j.id] = run; try{ return await run; } finally { delete R130.busy[j.id]; }
}

// ================= the composer =================
function r130El(q){ const d = document.getElementById('r130Post'); return d ? d.querySelector(q) : null; }
function r130Read(){ const j = R130.open && r94Job(R130.open); if(!j) return null; const P = r130J(j), g = function(q){ const e = r130El(q); return e ? e.value : null; };
  const c = g('#r130Cap'); if(c!=null) P.cap = c; const d = g('#r130D'); if(d) P.date = d; const t = g('#r130T'); if(t) P.time = t; const st = g('#r130Style'); if(st!=null) r130K(j.clientId).capStyle = st.trim().slice(0, 400); const bm = g('#r130BM'); if(bm!=null) r130K(j.clientId).bm = /^https:\/\/[\w.-]*facebook\.com\//.test(bm.trim()) ? bm.trim().slice(0, 400) : ''; return P; }
function r130Short(p){ const s = String(p || '').replace(/^.*\/My Drive\//, ''); return s || 'Google Drive'; }
async function r130DrvDir(cid){
  const A = r94App(), K = r130K(cid); if(K.drive) return K.drive; if(!A || !A.clDriveFind) return '';
  try{ const f = await A.clDriveFind({client:cid ? r90CliName(cid) : r95Name()}); if(f && f.ok && f.best){ K.drive = f.best; persist('business'); } }catch(e){}
  return K.drive || '';
}
function r130Html(j){
  const P = r130J(j), v = r94Ver(j) || {}, K = r130K(j.clientId), who = r130Who(j.clientId), nm = r94CliName(j), cap = r130Cap(j), busy = !!R130.busy[j.id], drv = r130DrvOn(j.clientId), later = P.when==='later';
  const plats = arr(K.plats).length ? K.plats : ['ig', 'fb'], pl = function(id, l){ return '<button class="r130-ch'+(plats.indexOf(id) >= 0 ? ' is-on' : '')+'" data-r130="plat" data-id="'+id+'">'+l+'</button>'; };
  const tags = (cap.match(/#[\w\u00C0-\uFFFF]+/g) || []).length, sent = !!P.sent;
  const left = '<div class="r130-col">'+
    '<section class="r130-s"><h4>Post to</h4><div class="r130-to"><b>'+escapeHtml(nm)+'</b><span class="r91-sp"></span>'+pl('ig', 'Instagram')+pl('fb', 'Facebook')+pl('tt', 'TikTok')+'</div>'+
      '<div class="r130-seg"><button class="'+(who==='us' ? 'is-on' : '')+'" data-r130="who" data-id="us">I post it</button><button class="'+(who==='them' ? 'is-on' : '')+'" data-r130="who" data-id="them">Their team posts it</button></div></section>'+
    '<section class="r130-s"><h4>Media</h4><div class="r130-md"><span class="r130-th" id="r130Th">'+(R130.th && R130.th[j.id] ? '<img alt="" src="'+R130.th[j.id]+'">' : '')+'</span><div><b>'+escapeHtml(j.title || 'Video')+'</b><span>Reel · '+Math.round((v.plan && v.plan.duration) || 0)+' sec · v'+(v.v || 1)+'</span></div><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-r130="finder">Show in Finder</button></div></section>'+
    '<section class="r130-s"><h4>Caption<span class="r91-sp"></span><em id="r130N">'+cap.length+' / 2,200 · '+tags+' hashtag'+(tags===1 ? '' : 's')+'</em></h4><textarea class="input" id="r130Cap" rows="8" placeholder="'+(busy ? 'Writing the caption…' : 'Caption and hashtags')+'"'+(busy ? ' disabled' : '')+'>'+escapeHtml(busy ? '' : cap)+'</textarea>'+
      '<div class="r130-row"><button class="btn btn-sm" data-r130="write"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Writing…' : cap.trim() ? 'Write it again' : 'Write it')+'</button><button class="btn btn-sm btn-ghost" data-r130="copy">Copy</button><span class="r91-sp"></span><input class="input r130-st" id="r130Style" placeholder="How '+escapeHtml(nm)+'’s captions should sound" value="'+escapeHtml(K.capStyle || '')+'"></div></section>'+
    '<section class="r130-s"><h4>When</h4><div class="r130-row"><div class="r130-seg"><button class="'+(later ? '' : 'is-on')+'" data-r130="when" data-id="now">Now</button><button class="'+(later ? 'is-on' : '')+'" data-r130="when" data-id="later">Schedule</button></div>'+
      (later ? '<input class="input" type="date" id="r130D" value="'+escapeHtml(P.date || addDays(todayStr(), 1))+'"><input class="input" type="time" id="r130T" value="'+escapeHtml(P.time || '12:00')+'">' : '')+'</div></section>'+
    '<section class="r130-s"><h4>Google Drive</h4><div class="r130-row"><button class="r129-sw r130-sw'+(drv ? ' is-on' : '')+'" role="switch" aria-checked="'+(drv ? 'true' : 'false')+'" aria-label="Also put it in Google Drive" data-r130="drv"><i></i></button><b class="r130-dl">'+(drv ? (K.drive ? escapeHtml(r130Short(K.drive)) : 'Finding their folder…') : 'Also put it in their Drive folder')+'</b><span class="r91-sp"></span>'+(drv ? '<button class="btn btn-sm btn-ghost" data-r130="drvPick">Change</button>' : '')+
      (j.drive && j.drive.path ? '<button class="btn btn-sm btn-ghost" data-r130="link">Copy link</button>' : '')+'</div></section>'+
    (who==='us' ? '<section class="r130-s"><h4>Business Manager</h4><input class="input" id="r130BM" placeholder="Paste '+escapeHtml(nm)+'’s Business Manager link (once)" value="'+escapeHtml(K.bm || '')+'"></section>' : '')+'</div>';
  const right = '<div class="r130-pv"><div class="r130-ph">'+(v.video ? '<video src="'+escapeHtml('file://'+encodeURI(v.video))+'" playsinline loop muted autoplay preload="metadata"></video>' : '')+
    '<div class="r130-ov"><b>'+escapeHtml(nm)+'</b><p id="r130PvC">'+escapeHtml(cap.split('\n')[0] || '')+'</p></div></div></div>';
  const go = who==='them' ? 'Put it in their Drive' : later ? 'Schedule in Business Manager' : 'Post in Business Manager';
  const foot = sent ? '<div class="r130-ft is-sent"><span class="r130-ok">'+escapeHtml(P.sentNote || 'Caption copied.')+'</span><span class="r91-sp"></span><button class="btn btn-ghost" data-r130="again">Do it again</button><button class="btn btn-primary" data-r130="done">'+(later && r130When(P) ? 'Scheduled for '+escapeHtml(r130Day(r130When(P))) : 'Posted')+'</button></div>'
    : '<div class="r130-ft"><button class="btn btn-ghost" data-r130="mark">Already posted</button><span class="r91-sp"></span><button class="btn btn-primary" data-r130="go"'+(R130.going ? ' disabled' : '')+'>'+(R130.going ? 'Working…' : go)+'</button></div>';
  return '<div class="r130-box"><header class="r130-hd"><b>'+(later ? 'Schedule' : 'Post')+'</b><span>'+escapeHtml(j.title || 'Video')+'</span><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-r130="close">Close</button></header><div class="r130-main">'+left+right+'</div>'+foot+'</div>';
}
function r130Paint(){
  const d = document.getElementById('r130Post'), j = R130.open && r94Job(R130.open); if(!d || !j) return;
  const ta = d.querySelector('#r130Cap'), foc = document.activeElement && document.activeElement.id, sel = ta && foc==='r130Cap' ? [ta.selectionStart, ta.selectionEnd] : null, vd = d.querySelector('video'), t = vd ? vd.currentTime : 0;
  d.innerHTML = r130Html(j); const v2 = d.querySelector('video'); if(v2 && t) v2.addEventListener('loadedmetadata', function(){ try{ v2.currentTime = t; }catch(e){} }, {once:true});
  if(foc){ const e = d.querySelector('#'+foc); if(e){ e.focus(); if(sel && e.setSelectionRange) try{ e.setSelectionRange(sel[0], sel[1]); }catch(x){} } }
}
function r130Close(){ const d = document.getElementById('r130Post'); if(!d) return; r130Read(); persist('business'); const v = d.querySelector('video'); if(v) try{ v.pause(); }catch(e){} d.remove(); document.removeEventListener('keydown', r130Key, true); R130.open = null; R130.going = false; try{ renderView(); }catch(e){} }
function r130Key(e){ if(e.key==='Escape' && R130.open){ e.preventDefault(); e.stopPropagation(); r130Close(); } }
function r130Done(j, when){
  const P = r130J(j); j.postedAt = when && when > Date.now() ? when : Date.now(); P.posted = {at:Date.now(), when:when || 0}; if(j.status==='review') r94DoApprove(j); delete j.skipPost; persist('business');
}
async function r130Drive(j){
  const A = r94App(), v = r94Ver(j); if(!A || !A.clDriveSend || !v || !v.video) return {ok:false, error:'Google Drive needs the Mac app.'};
  const dir = await r130DrvDir(j.clientId); if(!dir) return {ok:false, error:'I couldn’t find '+r94CliName(j)+'’s folder in Google Drive. Press Change and pick it.'};
  const r = await A.clDriveSend({file:(j.fin && j.fin.path) || v.video, dir:dir, name:j.title || 'Video', caption:r130Cap(j)});
  if(!r || !r.ok) return {ok:false, error:'Couldn’t put it in Drive: '+((r && r.error) || 'unknown')+'.'};
  j.drive = {path:r.path, folder:r.folder, v:v.v, at:Date.now(), url:''}; persist('business'); try{ r115Watch(j); }catch(e){} return {ok:true, path:r.path};
}
async function r130Go(){
  const j = R130.open && r94Job(R130.open), A = r94App(); if(!j || R130.going) return; const P = r130Read(), K = r130K(j.clientId), who = r130Who(j.clientId), cap = r130Cap(j), note = [];
  if(P.when==='later' && r130When(P) && r130When(P) < Date.now() - 60000){ showToast('That time has passed. Pick a later one.', {icon:'&#128197;'}); return; }
  R130.going = true; r130Paint();
  try{
    if(cap.trim()){ r115Copy(cap); note.push('Caption copied'); }
    if(r130DrvOn(j.clientId) || who==='them'){ const r = await r130Drive(j); if(!r.ok){ showToast(r.error, {icon:'&#9888;&#65039;', duration:7000}); if(who==='them'){ R130.going = false; r130Paint(); return; } } else note.push('in '+r130Short(r.path).split('/').slice(0, -1).join(' / ')); }
    if(who==='us' && A){ try{ await ACTIONS.r124Finder(null, null, j.id); note.push('file shown in Finder'); }catch(e){} try{ await A.opOpen({url:K.bm || R130_BM}); note.push('Business Manager opened'); }catch(e){} }
  } finally { R130.going = false; }
  P.sent = Date.now(); P.sentNote = note.join(' · ')+'.'; persist('business'); playTick();
  if(who==='them'){ r130Done(j, r130When(P)); const t = j.title; r130Close(); showToast('“'+t+'” is in '+r94CliName(j)+'’s Drive. Copy link once it has uploaded.', {icon:'&#9729;&#65039;', duration:6000}); return; }
  r130Paint();
}
function r130Click(e){
  const b = e.target.closest && e.target.closest('[data-r130]'); if(!b) return; const j = R130.open && r94Job(R130.open); if(!j) return; const k = b.getAttribute('data-r130'), id = b.getAttribute('data-id'), P = r130Read(), K = r130K(j.clientId), A = r94App();
  if(k==='close') return r130Close();
  if(k==='plat'){ const L = arr(K.plats).length ? K.plats.slice() : ['ig', 'fb'], i = L.indexOf(id); if(i >= 0) L.splice(i, 1); else L.push(id); K.plats = L.length ? L : ['ig']; }
  else if(k==='who'){ K.post = id==='them' ? 'them' : 'us'; if(id==='them') r130DrvDir(j.clientId).then(r130Paint); }
  else if(k==='when'){ P.when = id; if(id==='later' && !P.date){ P.date = addDays(todayStr(), 1); P.time = P.time || '12:00'; } }
  else if(k==='drv'){ K.r130Drv = !r130DrvOn(j.clientId); if(K.r130Drv) r130DrvDir(j.clientId).then(r130Paint); }
  else if(k==='drvPick'){ if(A && A.clPickDrive) A.clPickDrive({start:K.drive || ''}).then(function(r){ if(r && r.path){ K.drive = r.path; persist('business'); } else if(r && r.error) showToast(r.error+'.', {icon:'&#9888;&#65039;'}); r130Paint(); }); return; }
  else if(k==='finder'){ ACTIONS.r124Finder(null, null, j.id); return; }
  else if(k==='copy'){ r115Copy(r130Cap(j)); showToast('Caption copied.', {icon:'&#128203;'}); return; }
  else if(k==='link'){ ACTIONS.r115Link(null, null, j.id); return; }
  else if(k==='write'){ r130Write(j).then(function(){ if(R130.open===j.id) r130Paint(); }).catch(function(x){ showToast('Couldn’t write it: '+r126Plain(x)+'.', {icon:'&#9888;&#65039;'}); if(R130.open===j.id) r130Paint(); }); }
  else if(k==='go'){ r130Go(); return; }
  else if(k==='again'){ delete P.sent; }
  else if(k==='done' || k==='mark'){ const when = k==='done' ? r130When(P) : 0, t = j.title; r130Done(j, when); r130Close(); showToast('“'+t+'” '+(when > Date.now() ? 'is scheduled for '+r130Day(when) : 'is posted')+'.', {icon:'&#9989;', duration:7000, actionLabel:'Undo', actionAction:'r130Unpost', actionId:j.id}); return; }
  persist('business'); r130Paint();
}
function r130Open(id){
  const j = r94Job(id), A = r94App(); if(!j || !r94Ver(j)) return; const old = document.getElementById('r130Post'); if(old) old.remove();
  R130.open = j.id; R130.going = false; R130.th = R130.th || {}; const P = r130J(j); if(P.sent && Date.now() - P.sent > 6*3600000) delete P.sent;
  const d = document.createElement('div'); d.id = 'r130Post'; d.className = 'r130-post'; d.innerHTML = r130Html(j); document.body.appendChild(d);
  d.addEventListener('click', function(e){ if(e.target===d) r130Close(); else r130Click(e); });
  d.addEventListener('input', function(e){ if(e.target && e.target.id==='r130Cap'){ const c = e.target.value, n = d.querySelector('#r130N'), pv = d.querySelector('#r130PvC'), tg = (c.match(/#[\w\u00C0-\uFFFF]+/g) || []).length; if(n) n.textContent = c.length+' / 2,200 · '+tg+' hashtag'+(tg===1 ? '' : 's'); if(pv) pv.textContent = c.split('\n')[0] || ''; r130J(j).cap = c; } });
  d.addEventListener('change', function(e){ if(e.target && /^r130(D|T|Style|BM)$/.test(e.target.id)){ r130Read(); persist('business'); if(/^r130(D|T)$/.test(e.target.id)) r130Paint(); } });
  document.addEventListener('keydown', r130Key, true);
  if(A && A.edFrames && !R130.th[j.id]) A.edFrames(r94Ver(j).video, [1], 160).then(function(F){ const u = r129Img(arr(F)[0]); if(u){ R130.th[j.id] = u; const e = r130El('#r130Th'); if(e && R130.open===j.id) e.innerHTML = '<img alt="" src="'+u+'">'; } }).catch(function(){});
  if(r130DrvOn(j.clientId) && !r130K(j.clientId).drive) r130DrvDir(j.clientId).then(function(){ if(R130.open===j.id) r130Paint(); });
  // the caption loads itself
  if(!r130Cap(j).trim() && A && typeof aiCall==='function') r130Write(j).then(function(){ if(R130.open===j.id) r130Paint(); }).catch(function(){ if(R130.open===j.id) r130Paint(); }), r130Paint();
}
ACTIONS.r94PostOpen = (function(base){ return function(el, e, id){ const j = id && r94Job(id); if(j && r94App() && r94Ver(j)) return r130Open(id); return base.apply(this, arguments); }; })(ACTIONS.r94PostOpen);
ACTIONS.r130Open = function(el, e, id){ r130Open(id); };
ACTIONS.r130Posted = function(el, e, id){ const j = r94Job(id); if(!j) return; r130Done(j, 0); playTick(); renderView(); showToast('“'+(j.title || 'Video')+'” is posted.', {icon:'&#9989;', duration:7000, actionLabel:'Undo', actionAction:'r130Unpost', actionId:id}); };
ACTIONS.r130Unpost = function(el, e, id){ const j = r94Job(id); if(!j) return; dismissToast(); delete j.postedAt; const P = r130J(j); delete P.posted; delete P.sent; persist('business'); renderView(); };
ACTIONS.r130All = async function(el, e, id){
  const L = r94Ready().filter(function(j){ return r125PK(j.clientId)===id; }); if(!L.length) return;
  if(!(await uiConfirm({title:'Mark '+L.length+' video'+(L.length===1 ? '' : 's')+' as posted?', text:(id==='me' ? 'Your own' : r90CliName(id)+'’s')+' ready videos move to Posted. You can undo each one there.', ok:'Mark posted'}))) return;
  L.forEach(function(j){ r130Done(j, 0); }); playTick(); renderView();
};
ACTIONS.r130More = function(){ ui.r130More = !ui.r130More; renderView(); };

// ================= the Post page: the filter stays, Posted has its own section =================
ACTIONS.r125PC = (function(base){ return function(){ const r = base.apply(this, arguments); r94S().r130PC = ui.r125PC || ''; persist('business'); return r; }; })(ACTIONS.r125PC);
r91ScheduleHtml = (function(base){ return function(){
  const S = r94S(); if(ui.r125PC===undefined && S.r130PC) ui.r125PC = S.r130PC;
  const h = base.apply(this, arguments); if(typeof h!=='string' || !r94App()) return h;
  const t = r124Tpl(h), root = t.content.querySelector('.r94') || t.content.firstElementChild; if(!root) return h; const f = ui.r125PC || '';
  // every ready row: Post opens the composer (Drive is a switch inside it), and "Posted" takes an old one off the list
  root.querySelectorAll('.r94-q [data-action="r115Send"]').forEach(function(b){ b.setAttribute('data-action', 'r94PostOpen'); b.textContent = 'Post'; });
  root.querySelectorAll('.r94-q [data-action="r94PostOpen"]').forEach(function(b){ const id = b.getAttribute('data-id'), j = id && r94Job(id); if(!j) return;
    b.insertAdjacentHTML('beforebegin', '<button class="btn btn-ghost btn-sm" data-action="r130Posted" data-id="'+id+'">Posted</button>');
    const sub = b.closest('.r94-q').querySelector('.r94-qw span'), cap = r130Cap(j).trim(); if(sub && cap) sub.insertAdjacentHTML('beforeend', ' · <i class="r130-has">caption ready</i>'); });
  if(f){ const n = r94Ready().filter(function(j){ return r125PK(j.clientId)===f; }).length, h2 = [].find.call(root.querySelectorAll('.r94-h2'), function(x){ return /Ready to post/i.test(x.textContent); }); if(h2 && n > 1) h2.insertAdjacentHTML('beforeend', '<button class="r130-all" data-action="r130All" data-id="'+escapeHtml(f)+'">Mark all '+n+' posted</button>'); }
  root.querySelectorAll('.r94-h2').forEach(function(x){ const nx = x.nextElementSibling; if(/^Scheduled$/.test(x.textContent.trim()) && nx && nx.classList.contains('r94-empty')){ nx.remove(); x.remove(); } });
  // Scheduled (marked in the composer) and Posted, newest first
  const mine = S.jobs.filter(function(j){ return !j.drop && j.postedAt && r94Ver(j) && (!f || r125PK(j.clientId)===f); }), now = Date.now();
  const row = function(j){ const P = j.r130 || {}, fut = j.postedAt > now; return '<div class="r94-q" data-r115j="'+j.id+'" data-r128="'+j.id+'"><span class="r94-qn">&#127916;</span><div class="r94-qw"><b>'+escapeHtml(j.title || 'Video')+'</b><span>'+escapeHtml(r94CliName(j))+' · '+(fut ? escapeHtml(r130Day(j.postedAt)) : escapeHtml(fmtDateShort(todayStr(new Date(j.postedAt)))))+(j.drive && j.drive.path ? ' · in Drive' : '')+'</span></div>'+
    (fut ? '<button class="btn btn-ghost btn-sm" data-action="r130Open" data-id="'+j.id+'">Open</button>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r130Unpost" data-id="'+j.id+'">Not posted</button></div>'; };
  const sch = mine.filter(function(j){ return j.postedAt > now; }).sort(function(a, b){ return a.postedAt - b.postedAt; }), done = mine.filter(function(j){ return j.postedAt <= now; }).sort(function(a, b){ return b.postedAt - a.postedAt; });
  let extra = '';
  if(sch.length) extra += '<div class="r94-h2">Scheduled in Business Manager</div><section class="r94-c r94-list">'+sch.map(row).join('')+'</section>';
  if(done.length){ const show = ui.r130More ? done : done.slice(0, 8); extra += '<div class="r94-h2">Posted <small class="r130-cnt">'+done.length+'</small></div><section class="r94-c r94-list">'+show.map(row).join('')+'</section>'+(done.length > 8 ? '<button class="r94-lnk r130-more" data-action="r130More">'+(ui.r130More ? 'Show fewer' : 'Show all '+done.length)+'</button>' : ''); }
  if(extra) root.insertAdjacentHTML('beforeend', extra);
  return t.innerHTML;
}; })(r91ScheduleHtml);
// (the old "Sent to Drive" list said the same thing as Posted now does)
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || !r94App()) return h; const t = r124Tpl(h); t.content.querySelectorAll('.r94-h2').forEach(function(x){ if(/^Sent to Drive$/.test(x.textContent.trim())){ const s = x.nextElementSibling; if(s && s.classList.contains('r94-list')) s.remove(); x.remove(); } }); return t.innerHTML; }; })(r91ScheduleHtml);

// the editor writes the caption with every new version; the Op chat knows what is waiting to be posted
r111Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); if(typeof s!=='string' || !j) return s; const K = r130K(j.clientId);
  return s+'\n\n# The caption\nEvery delivered version carries its caption (post.caption and post.hashtags): a first line that makes someone stop, 1 to 3 short lines, one line that tells them what to do, 5 to 8 specific lowercase hashtags. Plain and human, no hype.'+(K.capStyle ? ' How '+r94CliName(j)+'’s captions should sound (his words): '+K.capStyle : ''); }; })(r111Sys);
// a new version's caption replaces one Op wrote, never one he typed
afterRenderHooks.push(function(){ try{ r94S().jobs.forEach(function(j){ const P = j.r130; if(!P || P.capBy!=='op' || !P.capAt) return; const v = r94Ver(j); if(v && v.at > P.capAt && v.plan && v.plan.post && String(v.plan.post.caption || '').trim()){ delete P.cap; delete P.capBy; delete P.capAt; } }); }catch(e){} });
document.addEventListener('input', function(e){ if(e.target && e.target.id==='r130Cap' && R130.open){ const j = r94Job(R130.open); if(j) r130J(j).capBy = 'me'; } }, true);

// the phone: caption, posted, and the Drive switch for a ready video
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); if(o && j && j.status==='done'){ o.cap = r130Cap(j); o.posted = j.postedAt || 0; } return o; }; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edPosted'){ const j = r94Job(a && a.job); if(j){ if(a.undo) ACTIONS.r130Unpost(null, null, j.id); else { r130Done(j, 0); try{ renderView(); }catch(e){} } } return r94PhoneEd(); }
  if(name==='edCaption'){ const j = r94Job(a && a.job); if(!j) return r94PhoneEd(); if(typeof a.text==='string'){ r130J(j).cap = a.text.slice(0, 2200); r130J(j).capBy = 'me'; persist('business'); return r94PhoneEd(); } return r130Write(j).then(function(){ return r94PhoneEd(); }, function(){ return r94PhoneEd(); }); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);
