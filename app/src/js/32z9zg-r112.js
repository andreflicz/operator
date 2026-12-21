// ============ ROUND 112 ============
// Andre: "The op chat does not seem as versatile as the claude chat i used to have. I tell it to put songs, and do
// specific things, and it doesn't listen to me." + App updates 12/20 10:34–10:47 PM:
//   "cant cancel messages in studio op", "no way to cancel or edit messages",
//   "Speaking to op in review throws it straight to queue, but we should stay in review",
//   "it used some older footage we had… have this marked as footage that's scanned / have it considered".
// 1) How the editor reads him: his newest message wins over older notes, rules and memory; "no X" after a version
//    without X means X is missing; a skill he names gets used; a question gets an answer, not a new version.
// 2) Songs and files in the chat: ♪ picks a song from his music folders, 📎 (or dropping a file) gives Op any file.
// 3) Stop a turn; edit or take back his last messages.
// 4) A video he talks to in Review stays in Review while Op works (and shows in the Queue too).
// 5) Older clips a version used get logged once (scanned), so every video after considers them.
// 6) The phone's Edit screen matches: Op + each video as tabs, Stop, edit / undo, songs, Review stays.

const R112 = {songs:null, q:'', busy:false, scan:[], scanning:false};

// ================= 1) listening =================
function r112Ears(){
  const n = r95Name();
  return '\n\n# Reading his messages (this is how you listen)\n'+
    '- His newest message wins. "What he said" is history, oldest first: when a newer note disagrees with an older one (he said "No music" on one version, later "something low, not too chill"), do the newer one and never bring the older one back.\n'+
    '- His message beats RULES.md, your memory and the Algorithm. If it goes against a saved rule, do what he says now and update that memory note.\n'+
    '- "No X" or "There’s no X" after a version that had no X means X is missing: add it. Only "take out / remove / without / get rid of / drop" means remove. If a note could mean the opposite of what you’re about to do, ask one short question instead of rendering.\n'+
    '- A skill he names (/greenscreen-overlays or any other) means: run that skill for this version.\n'+
    '- Specific instructions ("put this song", "cut at 0:12", "end on the van") are done exactly, even if you’d choose differently. A better idea goes in one bullet after.\n'+
    '- A song: a [file: …] in his message is the exact file to use. A song he names: find it (README, Sound). Never deliver without the song he asked for: if you can’t find it, say so in one line and ask for the file.\n'+
    '- A question ("is this after the update?", "how many versions are there?") gets a plain answer and no new version, unless he also asks for a change.\n'+
    '- Before you deliver, reread his message and check that every request in it is in the video. Your bullets say how you did each one.\n'+
    '- "He took back" a message: ignore it completely. "He changed his message": only the new wording counts.';
}
r111Sys = (function(base){ return function(j){ return base.apply(this, arguments).replace('\n\n# The Algorithm', r112Ears()+'\n\n# The Algorithm'); }; })(r111Sys);
r111First = (function(base){ return async function(j, P){
  let t = await base.apply(this, arguments); const n = r95Name();
  t = t.replace('What '+n+' said in the chat:\n', 'What '+n+' said in the chat, oldest first (the newest wins when they disagree):\n').replace('Song: none given.\n', 'Song: none set when the video was made (he may ask for one in the chat).\n');
  return r112Took(j)+t;
}; })(r111First);
r111Next = function(j, P){
  return r112Took(j)+r109Next(j)+'\n\n(This version’s folder is now $OP_OUT = '+P.out+'. If he asked for a change: say your first step, render, check, deliver, then the short reply. If he only asked something: just answer, no new version.)';
};
// what he took back or changed while Op was working on it
function r112Took(j){
  const T = arr(j.r112Took); if(!T.length) return ''; j.r112Took = [];
  return T.map(function(x){ return x.edit ? '(He changed his message “'+x.text+'”. Only the new wording below counts.)' : '(He took back his message “'+x.text+'”. Ignore it.)'; }).join('\n')+'\n\n';
}

// ================= 3) Stop; edit or take back his messages =================
function r112Working(j){ return !!j && Object.keys(R109.run).some(function(k){ return R109.run[k]===j.id; }); }
function r112Halt(j){ if(!r112Working(j)) return false; j.r112Halt = true; const A = r109App(); Object.keys(R109.run).forEach(function(k){ if(R109.run[k]===j.id) try{ A.opTaskStop(k); }catch(e){} }); return true; }
function r112Back(j){ j.status = arr(j.versions).length ? 'review' : 'waiting'; j.stage = j.status==='review' ? R94_STAGE.review : (R94_STAGE.waiting || 'Waiting for you'); j.prog = j.status==='review' ? 1 : (j.prog || 0); }
r111Edit = (function(base){ return async function(j){
  try{ const r = await base.apply(this, arguments); j.r112Done = Date.now(); return r; }
  catch(e){
    if(!j.r112Halt) throw e;
    j.r112Halt = false; j.r112Done = Date.now(); r112Back(j); r94Push(j, 'op', 'Stopped.'); persist('business');
    // he changed a message: the new one goes straight in
    if(arr(j.chat).some(function(m){ return m.who==='me' && m.at > j.r109At; })){ j.status = 'queued'; j.stage = R94_STAGE.queued; setTimeout(r94Work, 80); }
    try{ renderView(); }catch(x){} return;
  }
}; })(r111Edit);
// his messages since Op last finished can be changed or taken back
function r112Mine(j){ const since = j.r112Done || 0; return arr(j.chat).map(function(m, i){ return {m:m, i:i}; }).filter(function(x){ return x.m.who==='me' && (x.m.at || 0) > since; }); }
function r112Undo(j, i, edit){
  const m = arr(j.chat)[i]; if(!m || m.who!=='me' || !r112Mine(j).some(function(x){ return x.i===i; })) return null;
  const taken = r112Working(j) && (m.at || 0) <= (j.r109At || 0);
  j.chat.splice(i, 1);
  if(taken){ j.r112Took = arr(j.r112Took).concat([{text:String(m.text).slice(0, 300), edit:!!edit}]); j.r109At = j.r112Done || 0; r112Halt(j); }
  else if(j.status==='queued' && !arr(j.chat).some(function(x){ return x.who==='me' && x.at > (j.r109At || 0); })) r112Back(j);
  persist('business'); try{ renderView(); }catch(e){}
  return m.text;
}
ACTIONS.r112Stop = function(el, e, id){ const j = r94Job(id); if(j && r112Halt(j)){ j.stage = 'Stopping…'; playTick(); renderView(); } };
ACTIONS.r112Undo = function(el, e, id){ const p = String(id).split('|'), j = r94Job(p[0]); if(!j) return; const t = r112Undo(j, Number(p[1]), false); if(t!=null) showToast('Taken back.', {icon:'&#8617;&#65039;'}); };
ACTIONS.r112Edit = function(el, e, id){
  const p = String(id).split('|'), j = r94Job(p[0]); if(!j) return; const t = r112Undo(j, Number(p[1]), true); if(t==null) return;
  setTimeout(function(){ const b = document.getElementById('r94Say-'+j.id); if(b){ b.value = t+(b.value ? '\n'+b.value : ''); b.focus(); } }, 30);
};
// the chat: Stop while Op works, edit / take back on his latest messages, ♪ and 📎 next to Send
r94ChatHtml = (function(base){ return function(j){
  let h = base.apply(this, arguments); if(!j || !r109App()) return h;
  const mine = r112Mine(j), at = {}; mine.forEach(function(x){ at[x.i] = 1; });
  if(mine.length){
    const tpl = document.createElement('template'); tpl.innerHTML = h; const box = tpl.content.querySelector('.r94-msgs');
    const M = box ? box.querySelectorAll('.r94-m:not(.is-busy)') : [], L = arr(j.chat), from = L.length - Math.min(30, L.length);
    [].forEach.call(M, function(el, k){ const i = from + k; if(at[i] && el.classList.contains('is-me')){ el.classList.add('r112-mine'); el.insertAdjacentHTML('afterbegin', '<span class="r112-ma"><button data-action="r112Edit" data-id="'+j.id+'|'+i+'" title="Edit">&#9998;</button><button data-action="r112Undo" data-id="'+j.id+'|'+i+'" title="Take it back">&times;</button></span>'); } });
    h = tpl.innerHTML;
  }
  if(j.id!=='main' && j.id!==r94S().mk.id){
    const work = r112Working(j) || ['queued', 'planning', 'rendering'].indexOf(j.status) >= 0;
    if(work) h = h.replace('<div class="r94-in">', '<div class="r112-bar"><span><i></i>'+escapeHtml(j.stage || 'Op is on it')+'</span><button class="btn btn-ghost btn-sm" data-action="r112Stop" data-id="'+j.id+'">Stop</button></div><div class="r94-in">');
    h = h.replace(/<button class="r108-pc"[^>]*>[^<]*<\/button>/, '').replace(/(<div class="r94-in">)/, '$1<span class="r112-tools"><button data-action="r112Song" data-id="'+j.id+'" title="A song from your music">&#9835;</button><button data-action="r112File" data-id="'+j.id+'" title="Give Op a file">&#128206;</button></span>');
    // you can always send: a message while he works goes in next (or Stop and edit)
    h = h.replace(/(data-action="r94Send" data-id="[^"]*") disabled/, '$1');
    if(ui.r112Song===j.id) h = h.replace(/(<div class="r94-in">)/, r112SongsHtml(j)+'$1');
  }
  return h;
}; })(r94ChatHtml);

// ================= 2) songs and files =================
function r112Put(id, text){ const b = document.getElementById('r94Say-'+id); if(!b) return; b.value = (b.value.trim() ? b.value.replace(/\s*$/, ' ') : '')+text+' '; b.focus(); }
function r112SongName(p){ return String(p || '').split('/').pop().replace(/\.[a-z0-9]+$/i, ''); }
function r112SongsHtml(j){
  const L = R112.songs, none = !r95S().setup.audio.length;
  return '<div class="r112-songs"><input class="input" id="r112Q" placeholder="Find a song" value="'+escapeHtml(R112.q)+'" autocomplete="off">'+
    (none ? '<p>Add your music folder in Settings → Op → Editing assets.</p>' : L==null ? '<p>…</p>' : L.length ? '<div>'+L.map(function(f){ return '<button data-action="r112Pick" data-id="'+j.id+'" data-p="'+escapeHtml(f.path)+'">'+escapeHtml(r112SongName(f.path))+'</button>'; }).join('')+'</div>' : '<p>Nothing called that.</p>')+'</div>';
}
async function r112Find(q){ R112.q = q; const L = await r95FindSounds(q || '', 40); if(R112.q!==q) return; R112.songs = L.filter(function(f){ return /\.(mp3|wav|m4a|aif|aiff|aac|flac)$/i.test(f.path); }); renderView(); }
ACTIONS.r112Song = function(el, e, id){ ui.r112Song = ui.r112Song===id ? null : id; if(ui.r112Song){ R112.songs = null; r112Find(R112.q); } renderView(); setTimeout(function(){ const q = document.getElementById('r112Q'); if(q) q.focus(); }, 40); };
ACTIONS.r112Pick = function(el, e, id){ const p = el && el.getAttribute('data-p'); if(!p) return; ui.r112Song = null; renderView(); setTimeout(function(){ r112Put(id, 'Use this song: '+r112SongName(p)+' [file: '+p+']'); }, 30); };
ACTIONS.r112File = async function(el, e, id){ const A = r109App(); if(!A || !A.edPickFile) return; const r = await A.edPickFile('any'); if(r && r.path) r112Put(id, '[file: '+r.path+']'); };
document.addEventListener('input', function(e){ if(e.target && e.target.id==='r112Q'){ const q = e.target.value; clearTimeout(R112.t); R112.t = setTimeout(function(){ r112Find(q); }, 200); } });
// drop a file on a video's chat: Op gets its path
['dragover', 'drop'].forEach(function(n){ document.addEventListener(n, function(e){
  const box = e.target && e.target.closest && e.target.closest('.r110-chat, .r94-op'), ta = box && box.querySelector('textarea[id^="r94Say-"]'); if(!ta || !e.dataTransfer || !arr(e.dataTransfer.types).some(function(t){ return t==='Files'; })) return;
  e.preventDefault(); if(n!=='drop') return; const A = r109App();
  [].forEach.call(e.dataTransfer.files || [], function(f){ const p = A && A.pathOf ? A.pathOf(f) : ''; if(p) r112Put(ta.id.slice(7), (/\.(mp3|wav|m4a|aif|aiff|aac|flac)$/i.test(p) ? 'Use this song: '+r112SongName(p)+' ' : '')+'[file: '+p+']'); });
}, true); });

// ================= 4) talking to a video in Review keeps it in Review =================
function r112InRev(j){ return !!j && !j.drop && (j.status==='review' || (arr(j.versions).length > 0 && r107Busy(j))); }
r107Seg = (function(base){ return function(j){ return j && j.status!=='review' && r112InRev(j) ? 'review' : base.apply(this, arguments); }; })(r107Seg);
function r112AsRev(fn){ return function(){
  const B = r94S().jobs.filter(function(j){ return j.status!=='review' && r112InRev(j); }), was = B.map(function(j){ return j.status; });
  B.forEach(function(j){ j.status = 'review'; }); try{ return fn.apply(this, arguments); } finally { B.forEach(function(j, i){ j.status = was[i]; }); }
}; }
r94ReviewHtml = (function(base){ const asRev = r112AsRev(base); return function(){
  let h = asRev.apply(this, arguments); const cur = r94Job(ui.r94Rev);
  if(cur && cur.status!=='review' && r112InRev(cur)) h = h.replace('<div class="r94-ra">', '<div class="r112-wk"><i></i>Working on v'+(arr(cur.versions).length + 1)+' · '+escapeHtml(cur.stage || 'Op is on it')+'</div><div class="r94-ra">').replace(/(data-action="r94Approve"[^>]*)>/, '$1 disabled>');
  return h;
}; })(r94ReviewHtml);
r107Thread = (function(base){ const asRev = r112AsRev(base); return function(){ if(r95cSeg()==='review') return asRev.apply(this, arguments); const p = ui.r107T && ui.r107T!=='main' && r94Job(ui.r107T); return r95cSeg()==='queue' && p && !p.drop && r107Busy(p) ? p : base.apply(this, arguments); }; })(r107Thread);

// ================= 5) older clips it used get logged (scanned) once =================
r109Tool = (function(base){ return async function(q){
  const r = await base.apply(this, arguments);
  try{
    q = q || {}; const a = q.args || {}, j = r94Job(q.job);
    if(String(q.tool)==='deliver' && j && arr(a.clips).length && /^Delivered/.test(String(r && r.text || ''))){
      const own = {}; arr(j.clips).forEach(function(c){ own[String(c.path || '').toLowerCase()] = 1; });
      const extra = arr(a.clips).map(String).filter(function(p){ return p.charAt(0)==='/' && !own[p.toLowerCase()]; });
      const v = r94Ver(j); if(v) v.clips = arr(a.clips).slice(0, 400);
      if(extra.length) r112Scan(extra, j.clientId);
    }
  }catch(e){}
  return r;
}; })(r109Tool);
window.r109Tool = r109Tool;
async function r112Scan(files, cid){
  const A = r109App(); if(!A || !A.ftFiles) return;
  // which of them aren't logged yet (one folder listing each)
  const by = {}; files.forEach(function(p){ const d = p.slice(0, p.lastIndexOf('/')); (by[d] = by[d] || []).push(p.toLowerCase()); });
  for(const d of Object.keys(by)){
    let F = []; try{ F = arr(await A.ftFiles({dir:d, loose:true})); }catch(e){}
    F.forEach(function(f){ if(!f.deep && by[d].indexOf(String(f.path).toLowerCase()) >= 0 && !R112.scan.some(function(x){ return x.path===f.path; })) R112.scan.push({path:f.path, cid:cid}); });
  }
  if(R112.scanning || !R112.scan.length) return;
  R112.scanning = true;
  try{
    while(R112.scan.length){
      const B = R112.scan.splice(0, 3), n = await r109Analyze(B.map(function(x){ return {path:x.path}; }), {cid:B[0].cid});
      if(n) showToast('Logged '+n+' older clip'+(n===1 ? '' : 's')+' Op used. Every video considers '+(n===1 ? 'it' : 'them')+' now.', {icon:'&#127902;&#65039;'});
    }
  } finally { R112.scanning = false; }
}

// ================= 6) the phone =================
r94PhoneJob = (function(base){ return function(j){
  const o = base.apply(this, arguments); if(!o) return o; const mine = r112Mine(j), at = {}; mine.forEach(function(x){ at[x.i] = 1; });
  o.chat.forEach(function(m){ if(at[m.i]) m.mine = 1; });
  o.working = r112Working(j) || r107Busy(j); o.rev = r112InRev(j); o.n = arr(j.versions).length;
  return o;
}; })(r94PhoneJob);
r94PhoneEd = (function(base){ return function(){
  const d = base.apply(this, arguments); d.r112 = 1;
  d.main = r94PhoneJob(r107Main());
  d.vids = r110Vids().map(function(j){ return j.id; });
  return d;
}; })(r94PhoneEd);
r72PhoneCall = (function(base){
  const mine = async function(name, a){
    a = a || {};
    if(name==='edStop'){ const j = r94Job(a.job); if(j) r112Halt(j); return r94PhoneEd(); }
    if(name==='edUndo'){ const j = r94Job(a.job), t = j ? r112Undo(j, Number(a.i), !!a.edit) : null; const d = r94PhoneEd(); d.text = t || ''; return d; }
    if(name==='edSongs'){ if(!r95S().setup.audio.length) return {none:true, songs:[]}; const L = await r95FindSounds(String(a.q || ''), 40); return {songs:L.filter(function(f){ return /\.(mp3|wav|m4a|aif|aiff|aac|flac)$/i.test(f.path); }).map(function(f){ return {path:f.path, name:r112SongName(f.path)}; })}; }
  };
  return function(name){ return ['edStop', 'edUndo', 'edSongs'].indexOf(name) >= 0 ? mine.apply(this, arguments) : base.apply(this, arguments); };
})(r72PhoneCall);

// ================= App updates → Check =================
Object.assign(R108_LOG, {
  mxwq0ww71j0al:['done', '4.43', 'Stop stops Op mid-version; ✎ and × on your latest messages. Talking to a video in Review keeps it in Review (and in the Queue) with “Working on v3”.', 'Content:studio'],
  mxwq7uku6es93:['done', '4.43', 'Your messages since Op’s last reply have ✎ (edit) and × (take back), on the Mac and the phone.', 'Content:studio'],
  mxwqhr1mayds3:['done', '4.43', 'Older clips a version uses get logged once, so they count as scanned and every video after considers them.', 'Content:studio']
});
