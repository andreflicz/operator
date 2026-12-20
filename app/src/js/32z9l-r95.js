// ============ ROUND 95 ============
// Op edits the way Claude does in chat: he works through the footage himself on this Mac with real tools (contact
// sheets, sharpness/shake per second, transcripts with word times, beats, the sound library), renders, looks at his own
// render, fixes it, then hands over the Premiere XML + captions + preview. You pick the song; sounds come from your own
// folders (the app finds them). The Algorithm is three layers: Always · Niches · Lessons. You just talk to Op — on the
// Mac or the phone — he figures out which video, which client, which niche. Built for anyone: nothing here is tied to
// one person's drives, clients or name.

function r95Name(){ const n = String(state.profile && (state.profile.name || state.profile.firstName) || '').trim().split(/\s+/)[0]; return n || 'you'; }
function r95Book(){ const n = r95Name(); return n==='you' ? R94_PLAYBOOK.replace(/\bAndre’s\b|\bAndre's\b/g, 'the user’s').replace(/\bAndre\b/g, 'the user') : R94_PLAYBOOK.replace(/\bAndre\b/g, n); }
function r95S(){ const S = r94S(); S.setup = S.setup && typeof S.setup==='object' ? S.setup : {}; S.setup.audio = arr(S.setup.audio); S.niches = arr(S.niches); return S; }
// ---- niches: the three from the Algorithm, plus any you add ----
function r95SyncNiches(){ r95S().niches.forEach(function(n){ if(!R93_NICHES.some(function(x){ return x[0]===n.id; })) R93_NICHES.push([n.id, n.name, n.icon || '🎯']); }); }
setTimeout(r95SyncNiches, 0);
function r95AddNiche(name){ name = String(name || '').trim().slice(0, 40); if(!name) return null; const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); const S = r95S(); if(R93_NICHES.some(function(x){ return x[0]===id; })) return id; S.niches.push({id:id, name:name, icon:'🎯'}); r95SyncNiches(); persist('business'); return id; }
const R95 = {tools:null, setupStep:'', audioFound:null};

// ================= the editor's row: Make · Queue · Review ……… Algorithm =================
r91EditorHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    // the tab row sits on the line, Algorithm on the right
    h = h.replace(/<div class="r94-seg">([\s\S]*?)<\/div><span class="r94-beta">beta<\/span><span class="r91-sp"><\/span>/, function(m, inner){
      const alg = inner.match(/<button[^>]*data-id="algo"[^>]*>[\s\S]*?<\/button>/), rest = inner.replace(alg ? alg[0] : '', '');
      return '<div class="r95-tabs">'+rest+'<span class="r94-beta">beta</span><span class="r91-sp"></span>'+r95ToolsHtml()+(alg ? alg[0] : '')+'</div>';
    });
    h = h.replace(/<span class="r94-eng is-ok">Engine ready<\/span>|<button class="btn btn-primary btn-sm" data-action="r91GetEngine"[^>]*>[^<]*<\/button>/, '');
    return h;
  };
})(r91EditorHtml);
function r95ToolsHtml(){
  const A = r94App(); if(A && A.edTools && !R95.tools){ R95.tools = {}; A.edTools().then(function(t){ R95.tools = t || {}; renderView(); }).catch(function(){}); }
  const T = R95.tools || {}, S = r95S();
  const bits = [];
  if(!R91.ready) bits.push('<button class="r95-tl is-todo" data-action="r91GetEngine"'+(R91.getting ? ' disabled' : '')+'>'+(R91.getting ? 'Getting the engine…' : 'Get the editing engine')+'</button>');
  if(R91.ready && T.engine!==undefined && !(T.whisper && T.model)) bits.push('<button class="r95-tl is-todo" data-action="r95Whisper"'+(R95.setupStep ? ' disabled' : '')+'>'+(R95.setupStep ? escapeHtml(R95.setupStep) : 'Set up transcripts')+'</button>');
  if(!S.setup.audio.length) bits.push('<button class="r95-tl is-todo" data-action="r95Setup">Find my sounds</button>');
  if(!bits.length) bits.push('<button class="r95-tl" data-action="r95Setup" title="Engine, transcripts and your sound folders">Ready</button>');
  return '<span class="r95-tls">'+bits.join('')+'</span>';
}
ACTIONS.r95Whisper = async function(){
  const A = r94App(); if(!A || !A.edWhisperSetup) return;
  R95.setupStep = 'Setting up…'; renderView();
  const r = await A.edWhisperSetup(); R95.setupStep = ''; R95.tools = null;
  showToast(r && r.ok ? 'Transcripts are ready. Op can hear what people say now.' : ((r && r.error) || 'Couldn’t set up transcripts.'), {icon:r && r.ok ? '&#9989;' : '&#9888;&#65039;', duration:10000}); renderView();
};
if(r94App() && operatorApp.onEdSetup) operatorApp.onEdSetup(function(p){ R95.setupStep = p.step || ''; renderView(); });
// ---- setup: where your sounds and music live (found on any drive, you confirm) ----
function r95SetupHtml(){
  const S = r95S(), F = R95.audioFound, on = S.setup.audio;
  const list = (F || []).concat(on.filter(function(d){ return !(F || []).some(function(x){ return x.dir===d; }); }).map(function(d){ return {dir:d, count:'', mine:true}; }));
  return asHead('&#127925;', 'Your sounds and music')+'<div class="r94-ps">'+
    '<p class="r95-sp">Op uses sound effects and songs from these folders, and only these. Your song still comes from you.</p>'+
    (F===null ? '<div class="r94-hint">Looking through your drives…</div>' : !list.length ? '<div class="r94-hint">No sound folders found. Plug in the drive they’re on, or pick the folder.</div>' :
      '<div class="r95-dirs">'+list.map(function(x){ const sel = on.indexOf(x.dir) >= 0; return '<button class="'+(sel ? 'is-on' : '')+'" data-action="r95Dir" data-id="'+escapeHtml(x.dir)+'"><i>'+(sel ? '&#10003;' : '')+'</i><b>'+escapeHtml(x.dir.split('/').pop())+'</b><span>'+escapeHtml(x.dir.replace(/^\/Volumes\//, '').split('/').slice(0, -1).join(' / ') || x.dir)+(x.count ? ' · '+x.count+' files' : '')+'</span></button>'; }).join('')+'</div>')+
    '<button class="r94-lnk" data-action="r95DirPick">Pick a folder</button></div>'+
    '<div class="as-f"><button class="btn btn-primary hs-go" data-action="r95SetupDone">Done</button></div>';
}
ACTIONS.r95Setup = async function(){
  const A = r94App(); if(!A || !A.edFindAudio) return;
  R95.audioFound = null; addSheetOpen('r95Setup', r95SetupHtml);
  let F = []; try{ F = await A.edFindAudio(); }catch(e){}
  R95.audioFound = arr(F); const S = r95S(); if(!S.setup.audio.length) S.setup.audio = R95.audioFound.filter(function(x){ return x.named; }).map(function(x){ return x.dir; }).slice(0, 4);
  addSheetRefresh('r95Setup');
};
ACTIONS.r95Dir = function(el, e, id){ const L = r95S().setup.audio, i = L.indexOf(id); if(i >= 0) L.splice(i, 1); else L.push(id); persist('business'); addSheetRefresh('r95Setup'); };
ACTIONS.r95DirPick = async function(){ const A = r94App(); if(!A) return; const d = await A.edPickFolder(); if(d){ const L = r95S().setup.audio; if(L.indexOf(d) < 0) L.push(d); persist('business'); addSheetRefresh('r95Setup'); } };
ACTIONS.r95SetupDone = function(){ r95S().setup.done = true; persist('business'); addSheetClose('r95Setup'); renderView(); };

// ================= Make: talk to Op; what he knows sits beside it =================
r94MakeHtml = (function(base){
  return function(){
    const j = r94S().mk;
    let h = base.apply(this, arguments);
    // pull the three cards apart: Op goes first and big, the details card beside it
    const tpl = document.createElement('template'); tpl.innerHTML = h;
    const cards = tpl.content.querySelectorAll('.r94-c'), make = tpl.content.querySelector('.r94-make');
    if(cards.length < 3) return h;
    const c1 = cards[0], c2 = cards[1], c3 = cards[2];
    c1.querySelector('.r94-sh h3').textContent = 'This video'; c2.querySelector('.r94-sh h3').textContent = 'Footage';
    [c1, c2, c3].forEach(function(c){ const em = c.querySelector('.r94-sh em'); if(em) em.remove(); });
    c3.querySelector('.r94-sh h3').textContent = 'Op'; const opt = c3.querySelector('.r94-opt'); if(opt) opt.textContent = 'tell him what you want';
    // the song + sounds line on the details card
    const att = c1.querySelector('.r94-att'); if(att) att.insertAdjacentHTML('beforeend', r95SongChip(j)+r95SfxChip(j));
    return '<div class="r95-make"><div class="r94-col r95-chatc">'+c3.outerHTML+'</div><div class="r94-col">'+c1.outerHTML+c2.outerHTML+(make ? make.outerHTML : '')+'</div></div>';
  };
})(r94MakeHtml);
function r95SongChip(j){ return j.song ? '<span class="r94-chip">&#127925; '+escapeHtml(j.song.name || String(j.song.path).split('/').pop())+'<button data-action="r95SongDel" data-id="'+j.id+'" aria-label="Remove">&times;</button></span>' : '<button class="r94-lnk" data-action="r95SongPick" data-id="'+j.id+'">&#127925; Song</button>'; }
function r95SfxChip(j){ const n = arr(j.sfx).length; return n ? '<span class="r94-chip">&#128266; '+n+' sound'+(n===1 ? '' : 's')+'<button data-action="r95SfxDel" data-id="'+j.id+'" aria-label="Remove">&times;</button></span>' : '<button class="r94-lnk" data-action="r95SfxPick" data-id="'+j.id+'">&#128266; Sounds</button>'; }
ACTIONS.r95SongPick = async function(el, e, id){ const A = r94App(), j = r94Job(id); if(!A || !j) return; const r = await A.edPickFile('audio'); if(r && r.path){ j.song = {path:r.path, name:r.path.split('/').pop()}; r94Push(j, 'me', '🎵 Song: '+j.song.name); persist('business'); renderView(); } };
ACTIONS.r95SongDel = function(el, e, id){ const j = r94Job(id); if(j){ j.song = null; persist('business'); renderView(); } };
ACTIONS.r95SfxPick = async function(el, e, id){ const A = r94App(), j = r94Job(id); if(!A || !j) return; const r = await A.edPickFile('audio'); if(r && r.path){ j.sfx = arr(j.sfx).concat([{path:r.path, name:r.path.split('/').pop()}]); r94Push(j, 'me', '🔊 Use this sound: '+r.path.split('/').pop()); persist('business'); renderView(); } };
ACTIONS.r95SfxDel = function(el, e, id){ const j = r94Job(id); if(j){ j.sfx = []; persist('business'); renderView(); } };
// the chat box gets the attach row (document, song, sound, reference) — in Make and in Review
r94ChatHtml = (function(base){
  return function(j){
    let h = base.apply(this, arguments);
    if(!r94App()) return h;
    const row = '<div class="r95-att"><button data-action="r95Att" data-id="doc|'+j.id+'" title="A brief, script or notes">&#128196; Document</button><button data-action="r95Att" data-id="song|'+j.id+'">&#127925; Song</button><button data-action="r95Att" data-id="sfx|'+j.id+'">&#128266; Sound</button><button data-action="r95Att" data-id="ref|'+j.id+'">&#127902;&#65039; Reference</button></div>';
    return h.replace('<div class="r94-in">', function(){ return row+'<div class="r94-in">'; });
  };
})(r94ChatHtml);
ACTIONS.r95Att = async function(el, e, id){
  const p = String(id).split('|'), j = r94Job(p[1]), A = r94App(); if(!j || !A) return;
  if(p[0]==='song') return ACTIONS.r95SongPick(null, null, j.id);
  if(p[0]==='sfx') return ACTIONS.r95SfxPick(null, null, j.id);
  if(p[0]==='ref'){ const r = await A.edPickFile('video'); if(r){ j.ref = r.path; r94Push(j, 'me', '🎞️ Reference: '+r.path.split('/').pop()); persist('business'); renderView(); } return; }
  if(p[0]==='doc'){ const r = await A.edPickDoc(); if(!r) return; if(r.error){ showToast('Couldn’t read '+r.name+': '+r.error, {icon:'&#9888;&#65039;'}); return; }
    j.doc = {name:r.name, path:r.path || '', text:r.text ? String(r.text).slice(0, 120000) : '', pdf:!!r.pdf}; if(r.pdf) R94.pdf[j.id] = r.pdf; r94Push(j, 'me', '📄 '+r.name); persist('business'); renderView(); }
};
// Review: "Done" (it goes to Posting)
r94ReviewHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/(data-action="r94Approve"[^>]*>)Approve</, '$1Done<'); }; })(r94ReviewHtml);
ACTIONS.r94Approve = function(el, e, id){ const j = r94Job(id); if(!j) return; r94DoApprove(j); playTick(); showToast('Done. It’s in Posting.', {icon:'&#9989;'}); renderView(); };

// ================= the Algorithm: Always · Niches · Lessons =================
function r95Lessons(){
  // the Algorithm's own lessons (Part 3), each marked Always or with its niche
  if(R95.lessons) return R95.lessons;
  const L = [], body = r95Book().split('## 11. Lessons so far')[1] || '', part = body.split('## 12.')[0];
  let date = '';
  part.split('\n').forEach(function(l){
    const d = l.match(/^### (\d{4}-\d\d-\d\d)/); if(d){ date = d[1]; return; }
    const m = l.match(/^\d+\.\s+\*\*\[(G|CON|RET|PB)\]\*\*\s+(.*)$/); if(m) L.push({date:date, scope:{G:'general', CON:'contracting', RET:'retail', PB:'personal'}[m[1]], text:m[2], book:true});
  });
  R95.lessons = L; return L;
}
r94AlgoHtml = function(){
  const S = r95S(), secs = r94Sections(), tab = ui.r95Alg || 'always';
  const always = secs.filter(function(s){ return /Part 1/.test(s.part) && s.title; });
  const niches = secs.filter(function(s){ return /Part 2/.test(s.part) && s.title; });
  const beta = S.rules.map(function(r){ return {date:r.date, scope:r.scope, text:r.text, id:r.id}; });
  const lessons = beta.concat(r95Lessons().slice().reverse());
  const sec = function(s, i){ const k = s.title; return '<details class="r94-sec"'+(ui.r95Open===k ? ' open' : '')+'><summary data-r95-sec="'+escapeHtml(k)+'">'+escapeHtml(s.title.replace(/^\d+\.\s*/, ''))+'</summary><div class="r94-md">'+r94Md(s.body)+'</div></details>'; };
  const ruleRow = function(r){ return '<div class="r93-lr"><span class="r93-ld">'+escapeHtml(r.date ? fmtDateShort(r.date) : '')+'</span><p>'+r94Md(r.text).replace(/^<p>|<\/p>$/g, '')+'</p><em class="'+(r.scope==='general' ? 'is-al' : '')+'">'+(r.scope==='general' ? 'Always' : escapeHtml(r93NicheName(r.scope)))+'</em>'+(r.id ? '<button class="r90-x" data-action="r93RuleDel" data-id="'+r.id+'" aria-label="Remove">&times;</button>' : '<span class="r95-x0"></span>')+'</div>'; };
  let body = '';
  if(tab==='always'){
    const mine = beta.filter(function(r){ return r.scope==='general'; });
    body = (mine.length ? '<div class="r95-h3">Added during the beta</div>'+mine.map(ruleRow).join('') : '')+'<div class="r95-h3">Every video</div>'+always.map(sec).join('');
  } else if(tab==='niches'){
    const extra = r95S().niches.map(function(n){ const R = beta.filter(function(r){ return r.scope===n.id; }); return '<details class="r94-sec"><summary>'+escapeHtml(n.name)+'</summary><div class="r94-md">'+(R.length ? R.map(ruleRow).join('') : '<p>Nothing yet. Teach it what’s different for '+escapeHtml(n.name)+'.</p>')+'</div></details>'; }).join('');
    body = niches.map(function(s){ const id = /Contracting/i.test(s.title) ? 'contracting' : /Supermarket|retail/i.test(s.title) ? 'retail' : /Personal/i.test(s.title) ? 'personal' : ''; const R = beta.filter(function(r){ return id && r.scope===id; });
      return '<details class="r94-sec"'+(ui.r95Open===s.title ? ' open' : '')+'><summary data-r95-sec="'+escapeHtml(s.title)+'">'+escapeHtml(s.title.replace(/^\d+\.\s*/, ''))+(R.length ? ' <small>+'+R.length+'</small>' : '')+'</summary><div class="r94-md">'+(R.length ? R.map(ruleRow).join('') : '')+r94Md(s.body)+'</div></details>'; }).join('')+extra;
  } else {
    body = lessons.map(ruleRow).join('');
  }
  const tabs = [['always', 'Always'], ['niches', 'Niches'], ['lessons', 'Lessons']].map(function(t){ return '<button class="'+(tab===t[0] ? 'is-on' : '')+'" data-action="r95Alg" data-id="'+t[0]+'">'+t[1]+'</button>'; }).join('');
  let teach = r93TeachHtml().replace(/&#127891; Teach it/, 'Teach it').replace(/🌐 Every video/, 'Always');
  return '<div class="r94-algo"><div class="r94-col">'+teach+'<section class="r94-c r95-lay"><p><b>Always</b> rules apply to every video and never break. <b>Niches</b> only change what’s different for that kind of video. <b>Lessons</b> are corrections, each one Always or for one niche.</p></section></div>'+
    '<div class="r94-col"><section class="r94-c r94-book"><div class="r94-seg is-sm r95-algs">'+tabs+'</div>'+body+'</section></div></div>';
};
ACTIONS.r95Alg = function(el, e, id){ ui.r95Alg = id; renderView(); };
document.addEventListener('click', function(e){ const s = e.target.closest && e.target.closest('[data-r95-sec]'); if(s){ const k = s.getAttribute('data-r95-sec'); ui.r95Open = ui.r95Open===k ? null : k; } }, true);
// the teach box's "Every video" is "Always" now
r93TeachHtml = (function(base){ return function(){ return base.apply(this, arguments).replace('🌐 Every video', '🌐 Always'); }; })(r93TeachHtml);

// ================= Op, wherever you talk to him =================
// He knows every video (draft, queue, review, done) and picks the one you mean; finds the song by name; adds niches.
r94ChatSys = (function(base){
  return function(){
    return base.apply(this, arguments)+'\n\nMore actions:\n'+
      '{"do":"use","job":"<id from the list>"}  — switch to the video he means (“the Key Food one”, “the last one”) before acting on it; new requests stay on the draft\n'+
      '{"do":"new"}  — start a fresh draft for a different video\n'+
      '{"do":"song","query":"name or words from the file name"}  — find his song in his sound folders and use it (he picks songs, you never choose one yourself; for a music-led video with no song, ask him for one)\n'+
      '{"do":"sounds","query":"words"}  — find sound effects in his folders to use on this video\n'+
      '{"do":"niche","name":"Restaurants"}  — add a new niche to the Algorithm\n'+
      'When a request is clear enough (which shoot + what video), set it up, find the footage and make it in one go. Ask only what you truly need.';
  };
})(r94ChatSys);
r94JobBrief = (function(base){
  return function(j){
    const o = JSON.parse(base.apply(this, arguments));
    o.id = j.id; o.song = j.song ? j.song.name : null; o.sounds = arr(j.sfx).map(function(x){ return x.name; });
    o.all_videos = r94S().jobs.slice(-20).map(function(x){ return {id:x.id, title:x.title, client:r94CliName(x), status:x.status, versions:arr(x.versions).length}; });
    o.niches = R93_NICHES.map(function(n){ return n[0]; });
    return JSON.stringify(o);
  };
})(r94JobBrief);
// Op's chat, rewritten so he can act on whichever video you mean (and do the new things)
r94Chat = async function(id, text){
  let j = r94Job(id); text = String(text || '').trim(); if(!j || !text) return null;
  if(R94.chat[j.id]) return {busy:true};
  const start = j, wasDraft = j===r94S().mk, wasWaiting = j.status==='waiting';
  r94Push(j, 'me', text); R94.chat[start.id] = true; persist('business'); try{ renderView(); }catch(e){}
  try{
    const S = r95S(), cl = r94Clients().map(function(c){ return c.business || c.name; }).filter(Boolean);
    const ctx = 'Today: '+todayStr()+'\nClients: '+cl.join(', ')+'\nNiches: '+R93_NICHES.map(function(n){ return n[0]+' ('+n[1]+')'; }).join(', ')+'\nSound folders: '+(S.setup.audio.join(', ') || 'none set')+
      '\nRules added during the beta: '+(S.rules.slice(0, 40).map(function(r){ return '('+(r.scope==='general' ? 'always' : r.scope)+') '+r.text; }).join(' | ') || 'none')+
      '\n\nThe video this chat is on:\n'+r94JobBrief(j)+'\n\nThe chat so far:\n'+arr(j.chat).slice(-14).map(function(m){ return (m.who==='me' ? r95Name()+': ' : 'Op: ')+m.text+(m.rule ? ' [proposed rule: '+m.rule.text+' → '+m.rule.state+']' : ''); }).join('\n');
    const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
    const res = await aiCall({model:model, max_tokens:1500, system:r94ChatSys()+'\n\n# The Algorithm (what the editor follows)\n'+r95Book(), messages:[{role:'user', content:ctx}]});
    if(!res || !res.ok) throw new Error(aiErrLine(res));
    const t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
    const m = t.match(/\{[\s\S]*\}/); let J = null; try{ J = m && JSON.parse(m[0]); }catch(e){}
    if(!J){ r94Push(j, 'op', t.slice(0, 1500) || '…'); return {ok:true}; }
    let reply = String(J.reply || ''), rule = null; const notes = [];
    for(const a of arr(J.actions)){
      if(!a || !a.do) continue;
      if(a.do==='use'){ const k = r94Job(a.job); if(k && k!==j){ const last = j.chat[j.chat.length - 1]; if(last && last.who==='me' && last.text===text){ j.chat.pop(); r94Push(k, 'me', text); } j = k; } continue; }
      if(a.do==='new'){ const S2 = r94S(); if(S2.mk!==j){ const last = j.chat[j.chat.length - 1]; if(last && last.who==='me' && last.text===text){ j.chat.pop(); r94Push(S2.mk, 'me', text); } j = S2.mk; } continue; }
      if(a.do==='set'){
        if(a.client!=null){ const k = String(a.client).toLowerCase(); if(/^me$|myself|personal/.test(k)) j.clientId = ''; else { const c = arr(state.business.clients).find(function(c){ const n = String(c.business || c.name || '').toLowerCase(); return n && (n===k || n.indexOf(k) >= 0 || k.indexOf(n) >= 0); }); if(c){ j.clientId = c.id; j.niche = r93ClientNiche(c); } } }
        if(a.niche && R93_NICHES.some(function(n){ return n[0]===a.niche; })) j.niche = a.niche;
        if(a.len!=null && a.len!=='' && Number(a.len)===0) j.len = 0; else if(Number(a.len) > 4) j.len = Math.min(180, Math.round(Number(a.len)));
        if(a.title) j.title = String(a.title).slice(0, 80);
        if(a.brief) j.brief = String(a.brief).slice(0, 8000);
      }
      if(a.do==='find' && a.query){ j.find = String(a.query); const r = await r94FindFor(j, j.find); notes.push(r.ok ? 'Found it: '+r.dir.replace(/^\/Volumes\//, '')+' ('+r.n+' clips).' : 'I couldn’t find “'+j.find+'” on your drives. Is it plugged in? Folders look like Drive / Client / YYYY-MM-DD.'); }
      if(a.do==='song' && a.query){ const f = await r95FindSound(a.query); if(f){ j.song = {path:f.path, name:f.name}; notes.push('🎵 Using “'+f.name+'”.'); } else notes.push('I couldn’t find a song called “'+a.query+'” in your sound folders.'); }
      if(a.do==='sounds' && a.query){ const L = await r95FindSounds(a.query, 8); if(L.length){ j.sfx = arr(j.sfx).concat(L.slice(0, 4).map(function(f){ return {path:f.path, name:f.name}; })); notes.push('🔊 '+L.slice(0, 4).map(function(f){ return f.name; }).join(', ')); } else notes.push('No sounds matching “'+a.query+'” in your folders.'); }
      if(a.do==='niche' && a.name){ if(r95AddNiche(a.name)) notes.push('New niche: '+a.name+'.'); }
      if(a.do==='make' && j.status==='draft'){ if(r94Queue(j)) notes.push('It’s in the queue.'); else notes.push(r102On(j).length ? 'I need the shoot doc or a few notes to go with the clips first.' : 'I need the footage first.'); }
      if(a.do==='redo' && ['review', 'done', 'failed', 'waiting'].indexOf(j.status) >= 0){ j.redo = String(a.notes || text).slice(0, 2000); j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; setTimeout(r94Work, 50); }
      if(a.do==='approve' && j.status==='review') r94DoApprove(j);
      if(a.do==='cancel' && j.status==='queued'){ const S3 = r94S(); S3.jobs = S3.jobs.filter(function(x){ return x!==j; }); }
      if(a.do==='rule' && a.text) rule = {text:String(a.text).slice(0, 600), scope:R93_NICHES.some(function(n){ return n[0]===a.scope; }) ? a.scope : 'general', state:'ask', from:text.slice(0, 600)};
    }
    // your answer to Op's question puts the video back in line
    if(j.status==='waiting'){ j.redo = (j.redo ? j.redo+'\n' : '')+text; j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; setTimeout(r94Work, 50); }
    r94Push(j, 'op', (reply.trim()+(notes.length ? '\n\n'+notes.join('\n') : '')).trim() || 'Done.', rule ? {rule:rule} : null);
    // (a draft that just went in line: the conversation carries on in the next draft)
    const S4 = r94S(); if(wasDraft && j===start && j!==S4.mk && !S4.mk.chat.length) S4.mk.chat = j.chat.slice(-6).map(function(x){ return Object.assign({}, x, {rule:null}); });
    if(j!==start && start===S4.mk && !start.chat.length){ start.chat = j.chat.slice(-4).map(function(x){ return Object.assign({}, x, {rule:null}); }); }
    return {ok:true, job:j.id};
  } catch(e){ r94Push(j, 'op', 'I couldn’t answer: '+String(e && e.message || e).slice(0, 200)); return {ok:false}; }
  finally { R94.chat[start.id] = false; persist('business'); try{ renderView(); }catch(e){} }
};
async function r95FindSounds(q, n){ const A = r94App(), S = r95S(); if(!A || !A.edSounds || !S.setup.audio.length) return []; try{ const r = await A.edSounds({dirs:S.setup.audio, query:q, limit:n || 20}); return arr(r && r.files); }catch(e){ return []; } }
async function r95FindSound(q){ const L = await r95FindSounds(q, 5); return L[0] || null; }
R94_STAGE.waiting = 'Waiting for you';

// ================= the editor itself: Op works through it with tools =================
const R95_TOOLS = [
  {name:'files', description:'Browse folders, find a shoot, or find sounds/songs in the user’s sound folders. action: "list" (path), "find_shoot" (query like "Key Food Dec 18"), "find_sounds" (query).',
    input_schema:{type:'object', properties:{action:{type:'string', enum:['list', 'find_shoot', 'find_sounds']}, path:{type:'string'}, query:{type:'string'}}, required:['action']}},
  {name:'look', description:'Look at a video file. mode "info": length, size, fps, when shot, camera. "sheet": a contact sheet (one picture of n frames across the clip or start..start+dur, with their times). "frames": full frames at given times. "scores": per-second blur (higher = softer) and motion (higher = shake or a swing) to pick steady, sharp sections.',
    input_schema:{type:'object', properties:{file:{type:'string'}, mode:{type:'string', enum:['info', 'sheet', 'frames', 'scores']}, start:{type:'number'}, dur:{type:'number'}, n:{type:'number'}, times:{type:'array', items:{type:'number'}}}, required:['file', 'mode']}},
  {name:'listen', description:'Listen to a file. mode "transcript": every spoken word with its start/end time (so you never cut a speaker off and can find takes and soundbites). mode "beats": tempo, every beat time and where the drop is (for the song).',
    input_schema:{type:'object', properties:{file:{type:'string'}, mode:{type:'string', enum:['transcript', 'beats']}, start:{type:'number'}, dur:{type:'number'}}, required:['file', 'mode']}},
  {name:'render', description:'Render a preview of a cut list (9:16, 1080x1920) and get back its length and a contact sheet of the result to check your own work. Cut list: {"title","cuts":[{"file","in","out","speed","why"}],"captions":[{"start","end","text","style"}],"music":{"file","in","gain_db"},"sfx":[{"file","at","gain_db"}]}. Times in seconds; captions/sfx times are on the finished timeline; in/out are inside the source file. style: caption_talking | caption_offcam | hype_small | title | stamp.',
    input_schema:{type:'object', properties:{cutlist:{type:'object'}}, required:['cutlist']}},
  {name:'finish', description:'Hand the edit over: the final cut list (same shape as render), the post caption + hashtags, and notes (guesses, what you couldn’t check, 2–3 questions). Writes the Premiere XML, captions (.srt), cut list and the preview. If something essential is missing (like the song for a music-led video), call with "ask" set to your question instead, and no cutlist.',
    input_schema:{type:'object', properties:{cutlist:{type:'object'}, post:{type:'object', properties:{caption:{type:'string'}, hashtags:{type:'array', items:{type:'string'}}}}, notes:{type:'object', properties:{guesses:{type:'array', items:{type:'string'}}, questions:{type:'array', items:{type:'string'}}, not_checked:{type:'array', items:{type:'string'}}}}, ask:{type:'string'}}}}
];
function r95AgentSys(j){
  const c = r94Cli(j), name = r95Name(), S = r95S();
  return 'You are Op, the video editor inside '+name+'’s app. You edit the way a careful editor working with Claude does: step by step, with real tools on '+name+'’s Mac, checking your own work before handing it over.\n\n'+
    '# How you work\n1. Read the Algorithm below (Always rules, the niche, the lessons). Always rules are never broken.\n'+
    '2. Log the footage: look at each usable clip (contact sheets; info when the date/camera matters), score the ones you might use for blur and shake, and transcribe any clip with speech.\n'+
    '3. If it’s music-led: listen to the song for beats and the drop first, then cut to it. You never choose a song yourself: use the one given; if there is none and the format needs one, finish with "ask".\n'+
    '4. Pick the best takes (sharp, steady, complete sentences, the later retake), set the story order, pace it, place captions/text (held long enough to read, no gaps), sound effects only from the given sounds or the user’s sound folders.\n'+
    '5. Render, look at the render’s contact sheet, fix what’s wrong (shaky or soft shots, flash frames, cut-off words, text timing), render again if needed (at most 3 renders).\n'+
    '6. finish with the cut list, the post caption and honest notes.\n'+
    'Raw footage is read only. Use real file paths from the tools. Keep tool calls purposeful: contact sheets first, frames only to check details.\n\n'+
    '# The Algorithm\n'+r94Brain(j.niche)+'\n\n'+
    '# Sound folders\n'+(S.setup.audio.length ? S.setup.audio.join('\n') : '(none set: use no sound effects unless given)');
}
function r95AgentTask(j){
  const c = r94Cli(j), sh = j.shootId && typeof r90Find==='function' ? r90Find(j.shootId) : null, last = r94Ver(j);
  const said = arr(j.chat).filter(function(m){ return m.who==='me'; }).slice(-14).map(function(m){ return '- '+m.text; }).join('\n');
  return '# The job\nClient: '+(c ? (c.business || c.name) : r95Name()+' (their own personal brand)')+'\nNiche: '+r93NicheName(j.niche)+'\nTarget length: about '+j.len+' seconds (shorter if the footage can’t fill it).\n'+
    'Footage folder: '+(j.dir || '(not found yet: use files.find_shoot with "'+(j.find || '')+'")')+'\n'+
    (arr(j.clips).length ? 'Clips:\n'+j.clips.filter(function(x){ return x.on!==false; }).slice(0, 80).map(function(x){ return '- '+x.path+(x.dur ? ' ('+x.dur+'s)' : ''); }).join('\n')+'\n' : '')+
    'Brief: '+(j.brief || '(none in the box)')+'\n'+
    (j.doc && j.doc.text ? 'Brief document “'+j.doc.name+'”:\n'+j.doc.text.slice(0, 50000)+'\n' : '')+
    (j.song ? 'Song (given by the user, use it): '+j.song.path+'\n' : 'Song: none given.\n')+
    (arr(j.sfx).length ? 'Sounds to use: '+j.sfx.map(function(x){ return x.path; }).join(', ')+'\n' : '')+
    (j.ref ? 'Reference video to match in structure, pacing and feel (look at it first): '+j.ref+'\n' : '')+
    (sh ? 'Shoot log ('+sh.date+'):\n'+arr(sh.videos).map(function(v){ return '- '+r90Kind(v.kind)[1]+': '+v.title+(v.rec ? ' (recorded)' : ' (planned)')+(v.note ? ' — '+v.note : ''); }).join('\n')+'\n' : '')+
    (said ? 'What '+r95Name()+' said about it:\n'+said+'\n' : '')+
    (j.redo ? '\nThis is a new version. Change: '+j.redo+'\nLast version’s cut list: '+JSON.stringify(last && (last.cutlist || last.plan))+'\n' : '');
}
function r95Trim(msgs){
  // images stay only in the last few results (the model already saw the rest)
  let seen = 0;
  for(let i = msgs.length - 1; i >= 0; i--){
    const m = msgs[i]; if(m.role!=='user' || !Array.isArray(m.content)) continue;
    m.content.forEach(function(b){ if(b.type!=='tool_result' || !Array.isArray(b.content)) return; const has = b.content.some(function(x){ return x.type==='image'; }); if(!has) return; seen++; if(seen > 3) b.content = b.content.map(function(x){ return x.type==='image' ? {type:'text', text:'[picture already seen]'} : x; }); });
  }
}
function r95Short(f){ return String(f || '').split('/').pop(); }
async function r95Tool(j, name, x, ctx){
  const A = r94App(); x = x || {};
  if(name==='files'){
    if(x.action==='list'){ j.stage = 'Looking through folders'; const r = await A.edLs({path:x.path || j.dir}); return [{type:'text', text:JSON.stringify(r).slice(0, 20000)}]; }
    if(x.action==='find_shoot'){ j.stage = 'Finding the shoot'; const r = await r94FindFor(j, x.query || j.find); return [{type:'text', text:r.ok ? JSON.stringify({folder:r.dir, other_matches:r.L.slice(1, 5).map(function(f){ return f.dir; }), clips:j.clips.map(function(c){ return {file:c.path, dur:c.dur}; })}) : 'Not found ('+(r.why || '')+'). Try another wording or ask.'}]; }
    if(x.action==='find_sounds'){ j.stage = 'Looking for sounds'; const L = await r95FindSounds(x.query || '', 30); return [{type:'text', text:L.length ? JSON.stringify(L) : 'No matches in the sound folders ('+(r95S().setup.audio.join(', ') || 'none set')+').'}]; }
  }
  if(name==='look'){
    const f = x.file; j.stage = (x.mode==='scores' ? 'Checking sharpness and shake: ' : 'Looking at ')+r95Short(f);
    if(x.mode==='info'){ return [{type:'text', text:JSON.stringify(await A.edInfo(f))}]; }
    if(x.mode==='scores'){ const r = await A.edScores({file:f, start:x.start, dur:x.dur}); return [{type:'text', text:JSON.stringify(r).slice(0, 12000)}]; }
    if(x.mode==='frames'){ const T = arr(x.times).slice(0, 6); const fr = await A.edFrames(f, T, 480); const out = [{type:'text', text:'Frames of '+f+' at '+T.join('s, ')+'s'}]; arr(fr).forEach(function(b){ if(b) out.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); }); return out; }
    const r = await A.edSheet({file:f, start:x.start, dur:x.dur, n:x.n});
    if(!r || !r.ok) return [{type:'text', text:'Couldn’t read it: '+((r && r.error) || '')}];
    return [{type:'text', text:'Contact sheet of '+f+(r.dur ? ' ('+Math.round(r.dur*10)/10+'s)' : '')+', '+r.times.length+' frames left→right, top→bottom at '+r.times.join(', ')+'s'}, {type:'image', source:{type:'base64', media_type:'image/jpeg', data:r.img}}];
  }
  if(name==='listen'){
    const f = x.file;
    if(x.mode==='beats'){ j.stage = 'Finding the beat in '+r95Short(f); const r = await A.edBeats({file:f, start:x.start, dur:x.dur}); return [{type:'text', text:JSON.stringify(r && r.ok ? {bpm:r.bpm, beat:r.beat, drop:r.drop, beats:r.beats.slice(0, 200)} : r)}]; }
    j.stage = 'Listening to '+r95Short(f);
    const r = await A.edTranscribe({file:f, start:x.start, dur:x.dur});
    if(!r || !r.ok) return [{type:'text', text:r && r.setup ? 'Transcripts aren’t set up on this Mac yet. Work from what you can see, and say in your notes that speech wasn’t checked.' : 'No transcript: '+((r && r.error) || 'no speech')}];
    const W = r.words; if(!W.length) return [{type:'text', text:'No speech in '+f}];
    // a line every ~8 words, each word with its start time
    let lines = [], cur = []; W.forEach(function(w, i){ cur.push(w.w+'@'+w.s); if(cur.length >= 8 || /[.?!]$/.test(w.w)){ lines.push(cur.join(' ')); cur = []; } }); if(cur.length) lines.push(cur.join(' '));
    return [{type:'text', text:'Transcript of '+f+' (word@start seconds; last word ends at '+W[W.length - 1].e+'s):\n'+lines.join('\n').slice(0, 30000)}];
  }
  if(name==='render' || name==='finish'){
    if(name==='finish' && x.ask && !x.cutlist){ ctx.ask = String(x.ask); return [{type:'text', text:'Asked. Stop here.'}]; }
    const cl = r95Clean(x.cutlist || {}, j); if(!cl.cuts.length) return [{type:'text', text:'The cut list has no usable cuts (check the file paths and in/out times).'}];
    let rr = ctx.lastRender && ctx.lastKey===JSON.stringify(cl) ? ctx.lastRender : null;
    if(!rr){
      if(ctx.renders >= 4 && name==='render') return [{type:'text', text:'That’s enough renders: finish with the best one.'}];
      ctx.renders++; j.status = 'rendering'; j.stage = name==='finish' ? 'Rendering the final' : 'Rendering a check ('+ctx.renders+')';
      if(!ctx.od){ ctx.od = await A.edOutDir({dir:j.dir, client:r94CliName(j), date:r94ShootDate(j), title:cl.title, v:arr(j.versions).length + 1}); if(!ctx.od || !ctx.od.ok) throw new Error('Couldn’t make the Ai editing folder'); }
      const caps = cl.captions.map(function(c){ return {start:c.start, end:c.end, png:r94CapPng(c.text, c.style)}; }).filter(function(c){ return c.png; });
      R94.render = j;
      rr = await A.edRender2({cuts:cl.cuts, caps:caps, music:cl.music, sfx:cl.sfx, name:(cl.title.replace(/[^\w .-]+/g, '').trim() || 'Edit')+' v'+(arr(j.versions).length + 1), outDir:ctx.od.dir});
      R94.render = null; j.status = 'planning';
      if(!rr || !rr.ok) return [{type:'text', text:'Render failed: '+((rr && rr.error) || 'unknown')+'. Fix the cut list and try again.'}];
      ctx.lastRender = rr; ctx.lastKey = JSON.stringify(cl);
    }
    if(name==='render'){
      j.stage = 'Checking the render';
      const sh = await A.edSheet({file:rr.path, n:Math.max(8, Math.min(30, Math.round((rr.dur || cl.duration)*1.5)))});
      return [{type:'text', text:'Rendered '+(Math.round((rr.dur || cl.duration)*10)/10)+'s. Contact sheet of the render at '+(sh && sh.times ? sh.times.join(', ') : '?')+'s:'}].concat(sh && sh.ok ? [{type:'image', source:{type:'base64', media_type:'image/jpeg', data:sh.img}}] : []);
    }
    // finish: the Premiere files
    j.stage = 'Writing the Premiere files';
    const v = arr(j.versions).length + 1, base = (cl.title.replace(/[^\w .-]+/g, '').trim() || 'Edit')+' v'+v;
    const P = r95Plan(cl); const meta = {}; for(const c of P.clips){ try{ meta[c.path] = await A.edProbe(c.path) || {}; }catch(e){ meta[c.path] = {}; } }
    R103.mov = ''; if(A.edGfxMov){ const mv = await A.edGfxMov({outDir:ctx.od.dir, name:base, rate:R103.rate}); if(mv && mv.ok) R103.mov = mv.path; }
    const xml = await A.edWriteEdit({outDir:ctx.od.dir, name:base+'.xml', text:r95Xml(P, meta, base, cl)});
    const srt = r95Srt(cl); if(srt) await A.edWriteEdit({outDir:ctx.od.dir, name:base+'.srt', text:srt});
    const post = {caption:String(x.post && x.post.caption || ''), hashtags:arr(x.post && x.post.hashtags).map(String).slice(0, 12)};
    const notes = {guesses:arr(x.notes && x.notes.guesses).map(String).slice(0, 8), questions:arr(x.notes && x.notes.questions).map(String).slice(0, 4), not_checked:arr(x.notes && x.notes.not_checked).map(String).slice(0, 6)};
    await A.edWriteEdit({outDir:ctx.od.dir, name:base+' cut list.json', text:JSON.stringify({schema:'ai-editor-cutlist/1.0', project:{client:r94CliName(j), shoot_folder:j.dir, title:cl.title, version:'v'+v, niche:j.niche, canvas:{width:1080, height:1920, fps:30}, duration:cl.duration}, cuts:cl.cuts, captions:cl.captions, graphics:cl.graphics, broll:cl.broll, grade:cl.grade, music:cl.music, sfx:cl.sfx, post:post, notes:notes}, null, 2)});
    const plan = {title:cl.title, format:cl.format || '', cuts:P.cuts, duration:cl.duration, post:post, notes:notes};
    j.versions.push({v:v, at:Date.now(), plan:plan, cutlist:cl, dir:ctx.od.dir, video:rr.path, xml:xml && xml.path, redo:j.redo || '', steps:ctx.steps});
    ctx.done = true; return [{type:'text', text:'Delivered.'}];
  }
  return [{type:'text', text:'Unknown tool'}];
}
// a cut list as Op wrote it → checked numbers, timeline times
function r95Clean(c, j){
  const cuts = []; let t = 0;
  arr(c.cuts).forEach(function(x){
    const f = String(x.file || ''), sp = Math.max(0.25, Math.min(2, Number(x.speed) || 1)); let a = Math.max(0, Number(x.in) || 0), b = Number(x.out) || 0;
    if(!f || b - a < 0.15) return; const len = (b - a)/sp;
    cuts.push({file:f, in:Math.round(a*1000)/1000, out:Math.round(b*1000)/1000, speed:sp, start:Math.round(t*1000)/1000, end:Math.round((t + len)*1000)/1000, text:String(x.text || x.on_screen_text || '').slice(0, 140), text_style:x.text_style || null, why:String(x.why || '').slice(0, 300)});
    t += len;
  });
  const D = Math.round(t*1000)/1000;
  let caps = arr(c.captions).map(function(x){ return {start:Math.max(0, Number(x.start) || 0), end:Math.min(D, Number(x.end) || 0), text:String(x.text || '').slice(0, 140), style:x.style || x.text_style || 'caption_talking', speaker:x.speaker || ''}; }).filter(function(x){ return x.text && x.end > x.start; });
  if(!caps.length) caps = cuts.filter(function(x){ return x.text; }).map(function(x){ return {start:x.start, end:x.end, text:x.text, style:x.text_style || 'hype_small'}; });
  const mu = c.music && c.music.file ? {file:String(c.music.file), in:Math.max(0, Number(c.music.in) || 0), gain_db:Number(c.music.gain_db) || -6} : (j && j.song ? {file:j.song.path, in:0, gain_db:-6} : null);
  const sfx = arr(c.sfx).map(function(x){ return {file:String(x.file || ''), at:Math.max(0, Number(x.at) || 0), gain_db:Number(x.gain_db) || -4}; }).filter(function(x){ return x.file && x.at < D; });
  return {title:String(c.title || (j && j.title) || 'Edit').slice(0, 80), format:String(c.format || ''), cuts:cuts, captions:caps, music:mu, sfx:sfx, duration:D};
}
function r95Plan(cl){
  const clips = [], idx = {};
  const cuts = cl.cuts.map(function(c){ if(idx[c.file]==null){ idx[c.file] = clips.length; clips.push({path:c.file, name:r95Short(c.file)}); } return Object.assign({}, c, {clip:idx[c.file], on_screen_text:c.text}); });
  return {clips:clips, cuts:cuts, duration:cl.duration, title:cl.title};
}
function r95Xml(P, meta, name, cl){
  let x = r94Xml({cuts:P.cuts.map(function(c){ return Object.assign({}, c, {on_screen_text:''}); }), duration:P.duration, title:P.title}, P.clips, meta, name);
  // captions as markers, the song on A2, sound effects on A3
  const SEQ = r103Fps(), fr = function(s){ return Math.round(s*SEQ); };
  const af = function(id, f, dur){ return '<file id="'+id+'"><name>'+r93X(r95Short(f))+'</name><pathurl>'+r93X(r93Url(f))+'</pathurl><rate><timebase>'+Math.round(SEQ)+'</timebase><ntsc>TRUE</ntsc></rate><duration>'+fr(dur || 600)+'</duration><media><audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio></media></file>'; };
  const item = function(id, nm, fileXml, st, en, inF){ return '<clipitem id="'+id+'"><name>'+r93X(nm)+'</name><enabled>TRUE</enabled><rate><timebase>'+Math.round(SEQ)+'</timebase><ntsc>TRUE</ntsc></rate><start>'+st+'</start><end>'+en+'</end><in>'+inF+'</in><out>'+(inF + en - st)+'</out>'+fileXml+'<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>'; };
  let extra = '';
  if(cl.music) extra += '<track>'+item('music-1', r95Short(cl.music.file), af('file-music', cl.music.file, cl.duration + (cl.music.in || 0) + 2), 0, fr(cl.duration), fr(cl.music.in || 0))+'</track>';
  if(cl.sfx.length) extra += '<track>'+cl.sfx.map(function(s, i){ return item('sfx-'+(i + 1), r95Short(s.file), af('file-sfx-'+(i + 1), s.file, 4), fr(s.at), fr(Math.min(cl.duration, s.at + 1.5)), 0); }).join('')+'</track>';
  if(extra){ const k = x.lastIndexOf('</audio></media>'); x = x.slice(0, k)+extra+x.slice(k); }
  const marks = cl.captions.map(function(c){ return '<marker><name>'+r93X(c.text)+'</name><comment>'+r93X(c.style || '')+'</comment><in>'+fr(c.start)+'</in><out>'+fr(c.end)+'</out></marker>'; }).join('');
  return x.replace('</sequence></xmeml>', function(){ return marks+'</sequence></xmeml>'; });
}
function r95Srt(cl){
  const ts = function(s){ const ms = Math.round(s*1000), h = Math.floor(ms/3600000), m = Math.floor(ms/60000) % 60, sec = Math.floor(ms/1000) % 60; return String(h).padStart(2, '0')+':'+String(m).padStart(2, '0')+':'+String(sec).padStart(2, '0')+','+String(ms % 1000).padStart(3, '0'); };
  return cl.captions.map(function(c, i){ return (i + 1)+'\n'+ts(c.start)+' --> '+ts(c.end)+'\n'+c.text+'\n'; }).join('\n');
}
// the run: Op and his tools, until he hands it over (or asks you something)
r94Run = async function(j){
  const A = r94App(); j.status = 'planning'; j.err = '';
  if(!j.dir && j.find){ r94Set(j, 'Finding the shoot', 0.03); const r = await r94FindFor(j, j.find); if(!r.ok) throw new Error('Couldn’t find the footage for “'+j.find+'”'); }
  if(!j.dir) throw new Error('No footage folder');
  if(!arr(j.clips).length) await r94LoadClips(j, await A.edList(j.dir), true);
  if(typeof r109On==='function' && r109On()) return r109Edit(j); // Round 109: one Claude Code session per video
  const ids = await aiModels(); const model = arr(ids).indexOf('claude-opus-5-5') >= 0 ? 'claude-opus-5-5' : arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
  const first = [{type:'text', text:r95AgentTask(j)}];
  if(j.doc && j.doc.pdf && R94.pdf[j.id]) first.push({type:'document', source:{type:'base64', media_type:'application/pdf', data:R94.pdf[j.id]}, title:j.doc.name});
  const msgs = [{role:'user', content:first}], ctx = {renders:0, steps:0, od:null};
  const sys = r95AgentSys(j), MAX = 48;
  for(let step = 0; step < MAX; step++){
    r94Stop(j); r95Trim(msgs); ctx.steps = step + 1;
    j.prog = Math.min(0.94, 0.05 + 0.9*(step/(step + 14)));
    const res = await aiCall({model:model, max_tokens:16000, system:sys, tools:R95_TOOLS, messages:msgs});
    if(!res || !res.ok) throw new Error(aiErrLine(res));
    const content = arr(res.j.content); msgs.push({role:'assistant', content:content});
    const uses = content.filter(function(b){ return b.type==='tool_use'; });
    if(!uses.length){
      const t = content.filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n').trim();
      ctx.ask = t || 'I stopped without finishing. Want me to try again?'; break;
    }
    const results = [];
    for(const u of uses){
      let out; try{ out = await r95Tool(j, u.name, u.input, ctx); }catch(e){ if(j.cancel) throw e; out = [{type:'text', text:'Error: '+String(e && e.message || e).slice(0, 300)}]; }
      results.push({type:'tool_result', tool_use_id:u.id, content:out});
      try{ if(ui.view==='convos' || ui.view==='content') renderView(); }catch(e){}
      if(ctx.done || ctx.ask) break;
    }
    msgs.push({role:'user', content:results});
    if(ctx.done || ctx.ask) break;
  }
  if(ctx.ask && !ctx.done){ j.status = 'waiting'; j.stage = R94_STAGE.waiting; r94Push(j, 'op', ctx.ask); try{ new Notification('Op needs you: '+(j.title || 'an edit'), {body:ctx.ask.slice(0, 140)}); }catch(e){} return; }
  if(!ctx.done) throw new Error('Op ran out of steps before finishing');
  const v = r94Ver(j);
  j.redo = ''; j.status = 'review'; j.prog = 1; j.stage = R94_STAGE.review; j.title = v.plan.title;
  const qs = v.plan.notes.questions;
  r94Push(j, 'op', 'v'+v.v+' is ready ('+Math.round(v.plan.duration)+' sec, '+v.plan.cuts.length+' cut'+(v.plan.cuts.length===1 ? '' : 's')+(v.cutlist.music ? ', your song' : '')+(v.cutlist.sfx.length ? ', '+v.cutlist.sfx.length+' sound'+(v.cutlist.sfx.length===1 ? '' : 's') : '')+'). The Premiere XML and captions are in '+v.dir.replace(/^\/Volumes\//, '')+'.'+(v.plan.notes.not_checked.length ? '\n\nCouldn’t check: '+v.plan.notes.not_checked.join('; ') : '')+(qs.length ? '\n\n'+qs.map(function(q){ return '• '+q; }).join('\n') : ''));
  try{ new Notification('Edit ready: '+v.plan.title, {body:r94CliName(j)+' · v'+v.v}); }catch(e){}
};
// a waiting video shows in the queue as waiting for you
r94QueueHtml = (function(base){
  return function(){
    const S = r94S(), W = S.jobs.filter(function(j){ return j.status==='waiting'; });
    const h = base.apply(this, arguments);
    if(!W.length) return h;
    const w = '<div class="r94-h2">Waiting for you</div><section class="r94-c r94-list">'+W.map(function(j){ const last = arr(j.chat).filter(function(m){ return m.who==='op'; }).pop(); return '<div class="r94-q is-wait"><span class="r94-qn">?</span><div class="r94-qw"><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j))+'</span><small>'+escapeHtml(last ? last.text.slice(0, 160) : '')+'</small></div><button class="btn btn-sm btn-primary" data-action="r95Answer" data-id="'+j.id+'">Answer</button></div>'; }).join('')+'</section>';
    return w+(/r94-empty/.test(h) ? '' : h);
  };
})(r94QueueHtml);
ACTIONS.r95Answer = function(el, e, id){ ui.r95Ans = id; addSheetOpen('r95Ans', function(){ const j = r94Job(ui.r95Ans); return asHead('&#128172;', escapeHtml(j ? j.title || 'Edit' : 'Edit'))+(j ? r94ChatHtml(j) : ''); }); };

// ================= Updates: no pin =================
updateCardHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/<button class="r83-upin[^"]*"[^>]*>[\s\S]*?<\/button>/, ''); }; })(updateCardHtml);
document.addEventListener('contextmenu', function(){ setTimeout(function(){ const m = document.querySelector('[data-action="jPin"]'); if(m && ui.view==='business' || (m && /updates/.test(String(ui.r83Tab || ui.personalTab || '')))) m.remove(); }, 0); }, true);

// ================= the phone: one more call, and "Done" =================
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='edState') return Promise.resolve(base.apply(this, arguments)).then(function(d){ if(d && d.jobs){ d.jobs.forEach(function(x){ if(x.status==='waiting') x.stage = 'Waiting for you'; }); } return d; });
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
// Op (anywhere) knows how to run the editor
if(typeof OP_TOOLS!=='undefined'){ const t = OP_TOOLS.find(function(x){ return x.name==='ai_edit'; }); if(t) t.description = 'The AI video editor. Pass what the user said about an edit, in their words: start one (which shoot, what video, length, song), change one, answer its question, approve it, or teach it a rule. The editor’s own assistant figures out which video, finds the footage and runs it.'; }
afterRenderHooks.push(function(){ const o = document.getElementById('r95Ans'); if(o && !o.classList.contains('hidden')) try{ addSheetRefresh('r95Ans'); }catch(e){} });
