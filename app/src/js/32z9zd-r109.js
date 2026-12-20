// ============ ROUND 109: edit like a Claude chat, and look at footage once ============
// Andre (12/20, evening): Studio is slow and burns credits. Every version started over (re-listening to the song,
// re-watching the B-roll, redrawing the graphics, rendering check after check), and a change from the chat started a
// whole new run. "Bring back what it was like just editing in Claude." His answers: one Claude session per video;
// analyse a shoot day once, for real (Op has to actually see the clips), and always remember it; Ask first by default
// with an Automatic switch; one render per change; no target length.
//
//  1) Footage is analysed once: each clip's contact sheet + what was said → a full log (what happens when, the lines
//     with their times, good and bad moments), kept on the Mac by the clip's name, size and date (cl:deep). The Footage
//     scan does this; an edit analyses only clips that were never seen.
//  2) Each video is one Claude Code session (op:task, resumed with --resume). It gets the logs as text, calls the
//     editor's tools through `op-ed` (the bridge in main.js), reads pictures as files. A message in the video's chat goes
//     straight into that session: no extra "what did he mean" call, no starting over.
//  3) Renders: one check on the first version; a change goes straight to the final. Captions are drawn once.
//  4) Ask first / Automatic, per video (default in Make). No length setting.

const R109 = {ctx:{}, run:{}, cap:{}};
function r109App(){ return r94App(); }
function r109On(){ const A = r109App(); return !!(A && A.opTask && A.clDeep); }
function r109Mode(j){ return (j && j.r109M) || r107S().r109M || 'ask'; }
function r109Name(f){ return String(f || '').split('/').pop(); }
async function r109Model(pref){ const ids = arr(await aiModels()); return ids.indexOf(pref) >= 0 ? pref : ids.indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel(); }

// ================= 1) analyse once =================
function r109Words(t){
  const W = arr(t && t.words); if(!W.length) return '';
  const L = []; let cur = [], at = null;
  W.forEach(function(w){ if(at==null) at = w.s; cur.push(w.w); if(cur.length >= 10 || /[.?!]$/.test(w.w)){ L.push('['+at+'s] '+cur.join(' ')); cur = []; at = null; } });
  if(cur.length) L.push('['+at+'s] '+cur.join(' '));
  return L.join(' ').slice(0, 3000)+' [ends '+W[W.length - 1].e+'s]';
}
async function r109Analyze(files, o){
  o = o || {}; const A = r109App(); if(!A || !files.length) return 0;
  let ear = false; try{ const t = await A.edTools(); ear = !!(t && t.whisper && t.model); }catch(e){}
  const model = await r109Model('claude-sonnet-5-5'); let done = 0, fails = 0;
  for(let i = 0; i < files.length; i += 3){
    if(o.stop && o.stop()) break;
    const B = [], body = [{type:'text', text:'Raw clips from a shoot'+(o.cid && typeof r90CliName==='function' ? ' for '+r90CliName(o.cid) : '')+'. You log them once, carefully, so the editor never has to watch them again. For each clip: a contact sheet (frames left→right, top→bottom) and what was said, word times in seconds.'}];
    for(const f of files.slice(i, i + 3)){
      let s = null; try{ s = await A.edSheet({file:f.path, n:12}); }catch(e){} if(!s || !s.ok) continue;
      let w = ''; if(ear) try{ w = r109Words(await A.edTranscribe({file:f.path})); }catch(e){}
      B.push({f:f, dur:s.dur});
      body.push({type:'text', text:'Clip '+B.length+': '+(f.name || r109Name(f.path))+(s.dur ? ' ('+Math.round(s.dur*10)/10+'s)' : '')+'. Frames at '+arr(s.times).join(', ')+'s. '+(w ? 'Said: '+w : (ear ? 'Nothing said.' : 'No transcript on this Mac.'))});
      body.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:s.img}});
    }
    if(!B.length){ if(++fails > 1) throw new Error('Couldn’t read those clips. Is the drive plugged in?'); done += Math.min(3, files.length - i); if(o.step) o.step(done); continue; }
    body.push({type:'text', text:'Answer with JSON only: {"clips":[{"i":1,"kind":"talking|broll|other","short":"who or what, under 20 words","what":"what happens in order, with times, e.g. 0–3s wide of the storefront; 3–7s owner walks in, smiles","said":"the lines worth using with start–end seconds; flubs and retakes (which take is best)","good":[{"in":0,"out":3.5,"why":"sharp, steady, nice light"}],"bad":"soft, shaky, flash frames, bad sound, with times; or none"}]}'});
    const res = await aiCall({model:model, max_tokens:5000, messages:[{role:'user', content:body}]});
    if(!res || !res.ok) throw new Error(aiErrLine(res));
    const t = arr(res.j.content).map(function(b){ return b.text || ''; }).join(''); let J = null;
    try{ J = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }catch(e){ if(++fails > 2) throw new Error('Op’s notes came back unreadable.'); continue; }
    for(const c of arr(J.clips)){
      const b = B[Number(c.i) - 1]; if(!b) continue;
      const log = {kind:String(c.kind || 'other'), short:String(c.short || '').slice(0, 200), what:String(c.what || '').slice(0, 1500), said:String(c.said || '').slice(0, 2500), good:arr(c.good).slice(0, 12), bad:String(c.bad || '').slice(0, 600), dur:b.dur || 0};
      await A.clDeep({file:b.f.path, log:log});
      await A.clNote({file:b.f.path, text:({talking:'Talking', broll:'B-roll'}[log.kind] || 'Other')+': '+log.short});
    }
    done += B.length; if(o.step) o.step(done);
  }
  return done;
}
// the Footage scan is the one-time analysis now (clips with only a short note from before get the full look once)
R109.scan0 = r107ScanRun;
r107ScanRun = async function(){
  if(!r109On()) return R109.scan0.apply(this, arguments);
  if(R107.scan) return; const A = r107App(), x = R107.scanQ.shift(); if(!A || !x) return;
  const T = R107.scan = {dir:x.dir, loose:x.loose, n:0, total:0, stop:false}; let err = '';
  try{
    const F = arr(await A.ftFiles({dir:x.dir, loose:x.loose})), todo = F.filter(function(f){ return !f.deep; }); T.total = F.length; T.n = F.length - todo.length; renderView();
    await r109Analyze(todo, {cid:x.cid, stop:function(){ return T.stop; }, step:function(k){ T.n = F.length - todo.length + k; if(ui.ctTab==='footage' && ui.view==='content') renderView(); }});
    if(x.sort && !T.stop) await r107SortDir(x.dir);
  }catch(e){ err = String(e && e.message || e).slice(0, 200); }
  R107.scan = null; if(err){ R107.scanQ = []; showToast('The scan stopped: '+err, {icon:'&#9888;&#65039;', duration:8000}); }
  await r107Lib(true); if(R107.scanQ.length) r107ScanRun(); else if(!err && !T.stop) showToast('Scanned. Op has seen every clip now.', {icon:'&#128269;'}); renderView();
};
// the old per-edit analysis and clip picking aren't needed: the log is already there
r102Analyze = (function(base){ return async function(j){ if(r109On()) return; return base.apply(this, arguments); }; })(r102Analyze);
r107Choose = (function(base){ return async function(j){ if(r109On()) return; return base.apply(this, arguments); }; })(r107Choose);

// ================= 2) the session =================
function r109Sys(j){
  const name = r95Name(), S = r95S();
  return 'You are Op, the video editor in '+name+'’s app. You edit the way an editor does in a Claude chat: direct, fast, no wasted work. Talk to '+name+' plainly and briefly.\n\n'+
    '# Your tools (run them with Bash)\n"$OP_ED" TOOL \'{json}\'   or   "$OP_ED" TOOL @/path/to/file.json\n'+
    '- sheet {"file","start","dur","n"}: a contact sheet of a clip (a picture: Read it)\n- frames {"file","times":[seconds]}: full frames (pictures)\n'+
    '- transcript {"file"}: every word with its time\n- beats {"file"}: the song’s tempo, beats and drop\n- sounds {"query"}: files in '+name+'’s sound folders\n'+
    '- render @cut.json: a check render of {"cutlist":…}; returns a contact sheet of the result\n'+
    '- finish @cut.json: the version: {"cutlist":…,"post":{"caption","hashtags":[]},"notes":{"guesses":[],"questions":[],"not_checked":[]}}. Renders it, writes the Premiere XML, captions and cut list, and shows it to '+name+'.\n'+
    '- rule {"text","scope"}: suggest a rule for the Algorithm ('+name+' approves it). scope: general or a niche id.\n'+
    '- approve {}: mark the video done, only when '+name+' says so.\n- mode {"auto":true|false}: switch Automatic on or off when '+name+' asks.\n'+
    'Cut list: {"title","cuts":[{"file","in","out","speed","why"}],"captions":[{"start","end","text","style"}],"music":{"file","in","gain_db"},"sfx":[{"file","at","gain_db"}]}. Times in seconds; in/out inside the source file; captions/sfx on the finished timeline. style: caption_talking | caption_offcam | hype_small | title | stamp. 9:16.\n'+
    'Write cut files in '+'/tmp'+' (e.g. /tmp/op-'+j.id+'.json). Raw footage is read only.\n\n'+
    '# Speed: this matters most\n- Every clip was already watched and logged (below in the first message): what happens when, what was said with times, good and bad moments. Trust the log. Open a sheet, frames or a transcript only to check one exact detail, for one clip.\n'+
    '- Never look at or listen to the same thing twice in this conversation. The song’s beats: once.\n'+
    '- First version: at most one check render, then finish. Every change after that: no check render, change what was asked, finish.\n'+
    '- There is no target length: make it as long as the story needs, no longer.\n\n'+
    '# Asking\n'+(r109Mode(j)==='auto' ? 'Automatic is on: don’t ask, make it. Stop to ask only if something essential is missing (like the song for a music-led video).' :
      'Ask first is on: before the first version, say your plan in 2–4 short lines (the story, which clips, the length) and ask what you really need to know, then stop. When '+name+' answers, make it. Questions are fine whenever something is unclear.')+'\n'+
    'When you finish a version, say in one or two lines what you did. When you stop to ask, just ask.\n\n'+
    '# The Algorithm (always rules are never broken)\n'+r94Brain(j.niche)+'\n\n# Sound folders\n'+(S.setup.audio.length ? S.setup.audio.join('\n') : '(none set: no sound effects unless given)');
}
async function r109Logs(j, onStep){
  const A = r109App(), L = arr(j.clips).filter(function(c){ return c.on!==false; }).slice(0, 120), out = [], miss = [];
  for(const c of L){ let d = null; try{ d = await A.clDeep({file:c.path}); }catch(e){} if(d && d.log) out.push([c, d.log]); else miss.push(c); }
  if(miss.length){
    r94Set(j, 'Watching the footage (first time only): 0 of '+miss.length, 0.03);
    await r109Analyze(miss.map(function(c){ return {path:c.path, name:r109Name(c.path)}; }), {cid:j.clientId, stop:function(){ return !!j.cancel; }, step:function(k){ r94Set(j, 'Watching the footage (first time only): '+k+' of '+miss.length, 0.03 + 0.25*k/miss.length); }});
    r94Stop(j);
    for(const c of miss){ let d = null; try{ d = await A.clDeep({file:c.path}); }catch(e){} if(d && d.log) out.push([c, d.log]); }
  }
  return out;
}
function r109LogText(P){
  return P.map(function(p){ const c = p[0], l = p[1]; return '## '+c.path+' ('+(Math.round((l.dur || c.dur || 0)*10)/10)+'s, '+l.kind+')\n'+l.short+'\nWhat happens: '+l.what+(l.said ? '\nSaid: '+l.said : '')+(arr(l.good).length ? '\nGood: '+l.good.map(function(g){ return g.in+'–'+g.out+'s '+(g.why || ''); }).join('; ') : '')+(l.bad && !/^none\.?$/i.test(l.bad) ? '\nBad: '+l.bad : ''); }).join('\n\n');
}
async function r109First(j){
  const c = r94Cli(j), sh = j.shootId && typeof r90Find==='function' ? r90Find(j.shootId) : null, last = r94Ver(j);
  const said = arr(j.chat).filter(function(m){ return m.who==='me'; }).slice(-14).map(function(m){ return '- '+m.text; }).join('\n');
  const P = await r109Logs(j);
  return '# The video\nClient: '+(c ? (c.business || c.name) : r95Name()+' (their own brand)')+'\nNiche: '+r93NicheName(j.niche)+'\n'+
    (j.title ? 'Working title: '+j.title+'\n' : '')+(j.brief ? 'What '+r95Name()+' wants: '+j.brief+'\n' : '')+
    (said ? 'What '+r95Name()+' said in the chat:\n'+said+'\n' : '')+
    (j.doc && j.doc.text ? 'Shoot doc “'+j.doc.name+'”:\n'+String(j.doc.text).slice(0, 30000)+'\n' : '')+
    (j.song ? 'Song (use it): '+j.song.path+'\n' : 'Song: none given.\n')+(arr(j.sfx).length ? 'Sounds to use: '+j.sfx.map(function(x){ return x.path; }).join(', ')+'\n' : '')+
    (j.ref ? 'Reference to match in structure and pace (look at it once): '+j.ref+'\n' : '')+
    (sh ? 'Shoot log ('+sh.date+'):\n'+arr(sh.videos).map(function(v){ return '- '+v.title+(v.rec ? ' (recorded)' : ' (planned)')+(v.note ? ' — '+v.note : ''); }).join('\n')+'\n' : '')+
    (last ? '\nThe last version’s cut list (v'+last.v+'):\n'+JSON.stringify(last.cutlist || last.plan).slice(0, 20000)+'\n' : '')+
    (j.redo ? '\nWhat to change: '+j.redo+'\n' : '')+
    '\n# The footage, already watched and logged ('+P.length+' clips)\n'+r109LogText(P);
}
function r109Next(j){
  const since = j.r109At || 0, M = arr(j.chat).filter(function(m){ return m.who==='me' && m.at > since; }).map(function(m){ return m.text; });
  if(j.redo && M.indexOf(j.redo) < 0) M.push(j.redo);
  return M.join('\n\n') || 'Carry on.';
}
async function r109Edit(j){
  const A = r109App(), C = R109.ctx[j.id] = {renders:0, steps:0, od:null, first:!arr(j.versions).length, j:j};
  j.status = 'planning'; j.err = '';
  const resume = j.cc || '', prompt = resume ? r109Next(j) : await r109First(j);
  r94Stop(j); j.r109At = Date.now(); r94Set(j, resume ? 'Op is on it' : 'Op is reading the log', 0.3);
  const id = 'ed-'+j.id+'-'+Date.now(); R109.run[id] = j.id;
  let r; try{ r = await A.opTask({id:id, task:prompt, resume:resume || undefined, sys:r109Sys(j), model:'opus', tools:'Bash,Read,Write,Glob,Grep', env:{OP_JOB:j.id}, timeout:3*3600000}); }
  finally { delete R109.run[id]; }
  if(r && r.session) j.cc = r.session;
  if(j.cancel) throw new Error('Stopped');
  const t = String((r && r.text) || '').trim()+(r && r.ask ? '\n'+r.ask : '');
  if(!r || (!r.ok && !C.done)){
    // a session that can't be picked up again starts fresh next time (from the log: still nothing re-watched)
    if(resume && /session|conversation/i.test(String(r && r.error || ''))) j.cc = '';
    throw new Error(String(r && r.error || 'Claude Code stopped').slice(0, 200));
  }
  j.redo = '';
  if(C.done){
    const v = r94Ver(j); j.status = 'review'; j.prog = 1; j.stage = R94_STAGE.review; j.title = v.plan.title;
    r94Push(j, 'op', (t || 'v'+v.v+' is ready.')+'\n\nv'+v.v+' · '+Math.round(v.plan.duration)+' sec · files in '+String(v.dir || '').replace(/^\/Volumes\//, ''));
    try{ new Notification('Edit ready: '+v.plan.title, {body:r94CliName(j)+' · v'+v.v}); }catch(e){}
  } else {
    j.status = arr(j.versions).length ? 'review' : 'waiting'; j.stage = j.status==='review' ? R94_STAGE.review : (R94_STAGE.waiting || 'Waiting for you'); j.prog = j.status==='review' ? 1 : j.prog;
    r94Push(j, 'op', t || 'Tell me what to do next.');
    if(j.status==='waiting') try{ new Notification('Op: '+(j.title || 'a new video'), {body:(t || '').slice(0, 140)}); }catch(e){}
  }
  // something said while he was working goes in next
  if(arr(j.chat).some(function(m){ return m.who==='me' && m.at > j.r109At; })){ j.status = 'queued'; j.stage = R94_STAGE.queued; setTimeout(r94Work, 80); }
}
// his steps show live
(function(){ const A = r109App(); if(A && A.onOpTask) A.onOpTask(function(x){ const jid = R109.run[x.id]; if(!jid || !x.step) return; const j = r94Job(jid); if(!j) return; const C = R109.ctx[jid]; if(C) C.steps++; j.stage = String(x.step).slice(0, 120); j.prog = Math.min(0.94, Math.max(j.prog || 0, 0.3 + 0.6*((C ? C.steps : 1)/((C ? C.steps : 1) + 12)))); if(R107.log && R107.log[jid]) R107.log[jid].push(j.stage); try{ if(ui.view==='content' || ui.view==='today' || ui.view==='business') renderView(); }catch(e){} }); })();
// stopping a video stops its session
ACTIONS.r94Cancel = (function(base){ return function(el, e, id){ const r = base ? base.apply(this, arguments) : undefined; try{ const A = r109App(); Object.keys(R109.run).forEach(function(k){ if(R109.run[k]===id) A.opTaskStop(k); }); }catch(x){} return r; }; })(ACTIONS.r94Cancel);

// the tools, called by op-ed through the Mac
async function r109Tool(q){
  q = q || {}; const j = r94Job(q.job), a = q.args && typeof q.args==='object' ? q.args : {}, name = String(q.tool || '');
  if(!j) return {text:'No video with that id is open in the app.'};
  const C = R109.ctx[j.id] = R109.ctx[j.id] || {renders:0, steps:0, od:null, first:!arr(j.versions).length, j:j};
  const out = function(parts){ return {text:arr(parts).filter(function(p){ return p.type==='text'; }).map(function(p){ return p.text; }).join('\n'), imgs:arr(parts).filter(function(p){ return p.type==='image'; }).map(function(p){ return p.source.data; })}; };
  try{
    if(name==='sheet') return out(await r95Tool(j, 'look', Object.assign({mode:'sheet'}, a), C));
    if(name==='frames') return out(await r95Tool(j, 'look', Object.assign({mode:'frames'}, a), C));
    if(name==='info') return out(await r95Tool(j, 'look', Object.assign({mode:'info'}, a), C));
    if(name==='transcript') return out(await r95Tool(j, 'listen', Object.assign({mode:'transcript'}, a), C));
    if(name==='beats') return out(await r95Tool(j, 'listen', Object.assign({mode:'beats'}, a), C));
    if(name==='sounds'){ const L = await r95FindSounds(a.query || '', 30); return {text:L.length ? L.map(function(f){ return f.path; }).join('\n') : 'Nothing found for “'+(a.query || '')+'”.'}; }
    if(name==='render'){
      if(!C.first) return {text:'This is a change: skip the check render and finish.'};
      if(C.renders >= 1) return {text:'You’ve had your check render: finish now.'};
      j.status = 'rendering'; const r = out(await r95Tool(j, 'render', {cutlist:a.cutlist || a}, C)); j.status = 'planning'; return r;
    }
    if(name==='finish'){
      if(!a.cutlist) return {text:'finish needs {"cutlist":…,"post":…,"notes":…}.'};
      C.lastRender = C.lastRender || null; j.status = 'rendering';
      const r = out(await r95Tool(j, 'finish', a, C)); j.status = 'planning';
      if(C.done) return {text:'Saved as v'+arr(j.versions).length+' and shown to '+r95Name()+'. Now say in one or two lines what you did, and stop.'};
      return r;
    }
    if(name==='rule'){ if(a.text) r108PendAdd({text:String(a.text).slice(0, 600), scope:R93_NICHES.some(function(n){ return n[0]===a.scope; }) ? a.scope : 'general'}, 'Op, while editing '+(j.title || 'a video'), {job:j.id, at:Date.now()}); persist('business'); return {text:'Suggested. '+r95Name()+' will approve it on the Algorithm tab.'}; }
    if(name==='approve'){ if(arr(j.versions).length){ r94DoApprove(j); persist('business'); return {text:'Marked done. It’s in Posting.'}; } return {text:'There’s no version to approve yet.'}; }
    if(name==='mode'){ j.r109M = a.auto ? 'auto' : 'ask'; persist('business'); return {text:a.auto ? 'Automatic is on.' : 'Ask first is on.'}; }
    return {text:'Tools: sheet, frames, info, transcript, beats, sounds, render, finish, rule, approve, mode.'};
  }catch(e){ return {text:'Error: '+String(e && e.message || e).slice(0, 300)}; }
  finally { try{ renderView(); }catch(e){} }
}

// a message in a video's chat goes straight into its session (like talking to Claude); a draft still gets set up first
r94Chat = (function(base){
  return async function(id, text){
    const j = r94Job(id); text = String(text || '').trim();
    if(!r109On() || !j || !text || j===r94S().mk || !arr(r94S().jobs).some(function(x){ return x===j; }) || ['review', 'waiting', 'failed', 'done', 'queued', 'planning', 'rendering'].indexOf(j.status) < 0 || (!j.cc && j.status!=='waiting' && !arr(j.versions).length)) return base.apply(this, arguments);
    r94Push(j, 'me', text); persist('business');
    if(['review', 'waiting', 'failed', 'done'].indexOf(j.status) >= 0){ j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; setTimeout(r94Work, 50); }
    try{ renderView(); }catch(e){}
    return {ok:true, job:j.id};
  };
})(r94Chat);

// ================= 3) captions are drawn once =================
r94CapPng = (function(base){ return function(text, style){ const k = String(style || '')+'|'+String(text || ''); if(R109.cap[k]) return R109.cap[k]; const r = base.apply(this, arguments); if(r){ const K = Object.keys(R109.cap); if(K.length > 400) delete R109.cap[K[0]]; R109.cap[k] = r; } return r; }; })(r94CapPng);

// ================= 4) Make: no length; Ask first / Automatic =================
function r109ModeHtml(j){ const m = r109Mode(j); return '<div class="r109-md"><button class="'+(m==='ask' ? 'is-on' : '')+'" data-action="r109M" data-id="ask">Ask first</button><button class="'+(m==='auto' ? 'is-on' : '')+'" data-action="r109M" data-id="auto">Automatic</button></div>'; }
ACTIONS.r109M = function(el, e, id){ const m = id==='auto' ? 'auto' : 'ask', j = r94Job(ui.r107T) || r94S().mk; r107S().r109M = m; r94S().mk.r109M = m; if(j && j!==r94S().mk && arr(r94S().jobs).indexOf(j) >= 0) j.r109M = m; persist('business'); playTick(); renderView(); };
r94MakeHtml = (function(base){ return function(){ let h = base.apply(this, arguments); h = h.replace(/<select class="input r94-len"[\s\S]*?<\/select>/, ''); const i = h.indexOf('<div class="r108-rm"'); return i >= 0 ? h.slice(0, i)+r109ModeHtml(r94S().mk)+h.slice(i) : h; }; })(r94MakeHtml);
// a new video takes the switch with it
r94Queue = (function(base){ return function(j){ if(j && !j.r109M) j.r109M = r109Mode(j); if(j) j.len = 0; return base.apply(this, arguments); }; })(r94Queue);

// Op in the general chat: editing goes through the video's own chat (he has no editing tools of his own)
aiSystem = (function(base){ return function(){ return base.apply(this, arguments)+'\n\nEditing videos: you don’t edit in this chat. To change or make a video, use video_chat with the video and the message; the video’s editor (its own Claude session, which remembers the footage) does it. Never say a tool is missing for editing.'; }; })(aiSystem);
// (the hint in an empty chat no longer suggests a length)
afterRenderHooks.push(function(){ document.querySelectorAll('.r94-hint').forEach(function(h){ if(/, 1?5 seconds/.test(h.textContent)) h.textContent = h.textContent.replace(/, 1?5 seconds/, ''); }); });
