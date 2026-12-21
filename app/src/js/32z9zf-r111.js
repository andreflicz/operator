// ============ ROUND 111: the editor from the AI Editing project is back ============
// Andre (12/20, night): the app's edits were far worse than what the "AI Editing" Claude project made on Dec 15–18
// (the Batusha, Coral and Brothers Mechanical videos he approved). "The AI barely listens to me." Why:
//  - the app's renderer could only do hard cuts and a zoom (no whips, dissolves, stabilising, word captions, custom effects);
//  - Round 109 made it fast and cheap: one check render on v1, none after, so every change reached him unwatched;
//  - the session only got a summary of his rules, could only use one shoot's clips, and guessed setting names.
// His answers: bring back the old engine (the editor writes its own Python per version on the effects library), render and
// check EVERY version before he sees it, install the Python tools once. And the old short messages: one line when it
// starts ("On it. First I'm …"), then a short list of what changed + 1–2 questions.
//
//  1) The engine (mac/engine: opfx) is copied to Editor/engine; Python lives in Editor/py (main.js fx:setup, once).
//  2) The edit session runs in the footage drive's folder (so it has the AI Editing project's memory), with the engine on
//     its PATH, reads README.md + RULES.md, and renders/checks every version itself.
//  3) New op-ed tools: say (a line in the chat right away), deliver (a version the session rendered), footage (every clip
//     of this client, all shoots), assets (logo, folders, finished videos).

const R111 = {st:null, at:0};
async function r111Status(force){
  const A = r109App(); if(!A || !A.fxStatus) return null;
  if(force || !R111.st || Date.now() - R111.at > 30000){ try{ R111.st = await A.fxStatus(); R111.at = Date.now(); }catch(e){ R111.st = null; } }
  return R111.st;
}
async function r111Ready(j){
  const st = await r111Status(); if(!st) return false; if(st.ready) return true;
  r94Set(j, 'Setting up the video engine (first time only, a few minutes)', 0.05);
  let r = null; try{ r = await r109App().fxSetup(); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  r94Stop(j); const s2 = await r111Status(true);
  if(!(s2 && s2.ready)){ showToast('The video engine didn’t install: '+String(r && r.error || 'unknown').slice(0, 160), {icon:'&#9888;&#65039;', duration:9000}); return false; }
  return true;
}
function r111Drive(p){ const m = String(p || '').match(/^\/Volumes\/[^/]+/); return m ? m[0] : ''; }
function r111Dirs(j){
  const K = r103Kit(j.clientId), L = [K.dir, j.dir].concat(arr(K.broll).map(function(b){ return b && (b.dir || b); })).filter(function(d){ return typeof d==='string' && d; });
  const out = []; L.forEach(function(d){ if(!out.some(function(o){ return d===o || d.indexOf(o+'/')===0; })) out.push(d); }); return out;
}
// the version's folder: Ai editing / Client / date / title / vN (the title is kept from the first version so files stay together)
async function r111Out(j){
  const A = r109App(); j.r111B = j.r111B || {client:r94CliName(j), date:r94ShootDate(j), title:(j.title || 'Edit').replace(/[^\w .,'&-]+/g, '').trim() || 'Edit'};
  const od = await A.edOutDir({dir:j.dir || (r103Kit(j.clientId).dir || ''), client:j.r111B.client, date:j.r111B.date, title:j.r111B.title, v:arr(j.versions).length + 1});
  if(!od || !od.ok) throw new Error('Couldn’t make the Ai editing folder');
  const up = function(p, n){ for(let i = 0; i < n; i++) p = p.slice(0, p.lastIndexOf('/')); return p; };
  return {out:od.dir, work:up(od.dir, 1)+'/_work', cache:up(od.dir, 3)+'/_cache'};
}

// ================= the session's instructions =================
function r111Sys(j){
  const name = r95Name(), S = r95S(), auto = r109Mode(j)==='auto';
  return 'You are Op, '+name+'’s video editor, inside his app. You work exactly the way the "AI Editing" project did, the one he loved: a Claude Code session on his Mac with a real engine, cutting his clients’ short-form videos (Reels, TikTok, Shorts; 9:16).\n\n'+
    '# Before anything else in this session\nRead "$OP_FX/README.md" (how you edit: the engine, the loop, the tools) and "$OP_FX/RULES.md" (his rules). Your memory has what you learned about him and each client.\n\n'+
    '# Talking to '+name+'\n'+
    '- The moment a message comes in, before any other step: "$OP_ED" say "…" with one line of at most 20 words saying what you’ll do first ("On it. First I’m finding the stutter in the tile line."). Then stay quiet until you deliver: say again only if something blocks you.\n'+
    '- After you deliver a version, your whole reply is: "vN is ready." then 2–4 short bullets of what changed (his words, not technical ones), then at most 2 short questions about what to change next. No apologies, no lists of caveats, no explaining tools, scripts, renders or settings. Mention something you couldn’t check only if he has to look at it, in one bullet.\n'+
    '- When you stop to ask: only the questions, numbered and short.\n\n'+
    '# The work\n'+
    '- Do exactly what he asked and keep everything he liked. If a note is unclear, take the likely reading and say which in one bullet.\n'+
    '- Every version: render it, then watch it and listen to it yourself (README steps 5–7) and fix what you find before he sees it. Never deliver a video you haven’t checked. Render as many times as it takes.\n'+
    '- One message from him = one delivered version (deliver once per turn). Each version goes in its own folder: $OP_OUT. Your scripts and notes live in $OP_WORK (mkdir -p it), the client’s shared cache in $OP_FX_CACHE.\n'+
    '- Footage: every folder of this client ($OP_FOOTAGE, split by |), all shoots, not only this one. "$OP_ED" footage \'{}\' lists them with Op’s notes. Raw footage is read only.\n'+
    '- Never use rm (temporary files go in $OP_WORK/tmp or /tmp). One render at a time, at most 2 parts: he works in Adobe apps while you render.\n'+
    (auto ? '- Automatic is on: don’t ask, make it. Stop to ask only if something essential is missing.\n' : '- Ask first is on: before the FIRST version only, say your plan in 2–4 short lines (the hook, the story, which shots) and ask what you really need to know, then stop. After that, just make the changes he asks for.\n')+
    '- New general rules he gives you: save them in your memory and send them with "$OP_ED" rule \'{"text":"…","scope":"general"}\' so they show in the app.\n\n'+
    '# The Algorithm (rules he approved in the app; never broken)\n'+r94Brain(j.niche)+'\n\n'+
    '# Music and sound folders\n'+(S.setup.audio.length ? S.setup.audio.join('\n') : '(none set)')+'\nUse only songs he gave or ones from these folders ("$OP_ED" sounds \'{"query":"…"}\').';
}
function r111Where(j, P){
  const K = r103Kit(j.clientId);
  return '\n# Where things are\nThis version’s folder ($OP_OUT): '+P.out+'\nWork folder ($OP_WORK): '+P.work+(K.logo ? '\nClient logo: '+K.logo : '')+'\nClient folders ($OP_FOOTAGE): '+r111Dirs(j).join(' | ');
}
async function r111First(j, P){
  let t = await r109First(j); const last = r94Ver(j);
  if(last && last.fx) t = t.replace(/\nThe last version’s cut list[\s\S]*?(\n# The footage|$)/, function(m, k){ return '\nThe last version (v'+last.v+'): '+last.video+(last.script ? '\nIts script: '+last.script : '')+'\n'+k; });
  t = t.replace('# The footage, already watched and logged', '# Op’s notes on this shoot’s clips (a map: look at a shot yourself before you use it)');
  return t+'\n'+r111Where(j, P);
}
function r111Next(j, P){
  return r109Next(j)+'\n\n(This version’s folder is now $OP_OUT = '+P.out+'. Say your first step, render, check, deliver, then the short reply.)';
}

// ================= one turn of the session =================
async function r111Edit(j){
  if(!(await r111Ready(j))) return r111Prev(j);
  const A = r109App(), C = R109.ctx[j.id] = {renders:0, steps:0, od:null, first:!arr(j.versions).length, j:j, fx:1};
  j.status = 'planning'; j.err = '';
  const P = await r111Out(j); C.P = P;
  const resume = j.cc && j.r111 ? j.cc : '', prompt = resume ? r111Next(j, P) : await r111First(j, P);
  r94Stop(j); j.r109At = Date.now(); r94Set(j, resume ? 'Op is on it' : 'Op is reading your notes', 0.3);
  const id = 'ed-'+j.id+'-'+Date.now(); R109.run[id] = j.id;
  const drive = r111Drive(j.dir) || r111Drive(r103Kit(j.clientId).dir);
  const env = {OP_JOB:j.id, OP_OUT:P.out, OP_WORK:P.work, OP_FX_CACHE:P.cache, OP_FOOTAGE:r111Dirs(j).join('|'), OP_SOUNDS:r95S().setup.audio.join('|')};
  let r; try{ r = await A.opTask({id:id, task:prompt, resume:resume || undefined, sys:r111Sys(j), model:'opus', fx:true, cwd:drive || undefined, tools:'Bash,Read,Write,Edit,Glob,Grep,Skill', turns:500, env:env, timeout:4*3600000}); }
  finally { delete R109.run[id]; }
  if(r && r.session){ j.cc = r.session; j.r111 = 1; }
  if(j.cancel) throw new Error('Stopped');
  const t = String((r && r.text) || '').trim()+(r && r.ask ? '\n'+r.ask : '');
  if(!r || (!r.ok && !C.done)){
    if(resume && /session|conversation/i.test(String(r && r.error || ''))){ j.cc = ''; j.r111 = 0; }
    throw new Error(String(r && r.error || 'Claude Code stopped').slice(0, 200));
  }
  j.redo = '';
  if(C.done){
    const v = r94Ver(j); j.status = 'review'; j.prog = 1; j.stage = R94_STAGE.review; if(v.plan && v.plan.title) j.title = v.plan.title;
    r94Push(j, 'op', t || 'v'+v.v+' is ready.');
    try{ new Notification('Edit ready: '+(j.title || 'your video'), {body:r94CliName(j)+' · v'+v.v}); }catch(e){}
  } else {
    j.status = arr(j.versions).length ? 'review' : 'waiting'; j.stage = j.status==='review' ? R94_STAGE.review : (R94_STAGE.waiting || 'Waiting for you'); j.prog = j.status==='review' ? 1 : j.prog;
    r94Push(j, 'op', t || 'Tell me what to do next.');
    if(j.status==='waiting') try{ new Notification('Op: '+(j.title || 'a new video'), {body:(t || '').slice(0, 140)}); }catch(e){}
  }
  persist('business');
  if(arr(j.chat).some(function(m){ return m.who==='me' && m.at > j.r109At; })){ j.status = 'queued'; j.stage = R94_STAGE.queued; setTimeout(r94Work, 80); }
}
const r111Prev = r109Edit;
r109Edit = async function(j){ const st = await r111Status(); return st ? r111Edit(j) : r111Prev(j); };

// ================= the new tools =================
r109Tool = (function(base){ return async function(q){
  q = q || {}; const name = String(q.tool || ''), a = q.args && typeof q.args==='object' ? q.args : {}, j = r94Job(q.job);
  if(['say', 'deliver', 'footage', 'assets'].indexOf(name) < 0 || !j) return base.apply(this, arguments);
  const A = r109App(), C = R109.ctx[j.id] = R109.ctx[j.id] || {renders:0, steps:0, first:!arr(j.versions).length, j:j};
  try{
    if(name==='say'){ const t = String(a.text || '').trim().slice(0, 400); if(t){ r94Push(j, 'op', t); persist('business'); } return {text:'Said.'}; }
    if(name==='deliver'){
      if(C.done) return {text:'Already delivered in this turn. Reply to him and stop.'};
      const f = String(a.video || ''), pr = f ? await A.edProbe(f) : null; if(!pr || !pr.dur) return {text:'Can’t read that video: '+f};
      const n = arr(j.versions).length + 1, title = String(a.title || j.title || 'Edit').replace(/\s+v\d+$/i, '').slice(0, 90), nt = a.notes || {};
      const notes = {guesses:arr(nt.changed || nt.guesses).map(String).slice(0, 8), questions:arr(nt.questions).map(String).slice(0, 4), not_checked:arr(nt.not_checked).map(String).slice(0, 6)};
      const post = {caption:String(a.post && a.post.caption || ''), hashtags:arr(a.post && a.post.hashtags).map(String).slice(0, 12)};
      const cl = {title:title, cuts:arr(a.cuts).filter(function(c){ return c && c.file; }).slice(0, 300), captions:[], graphics:[], broll:[], sfx:[], music:a.music ? {file:String(a.music)} : null, duration:pr.dur};
      j.versions.push({v:n, at:Date.now(), plan:{title:title, format:'', cuts:[], duration:pr.dur, post:post, notes:notes}, cutlist:cl, dir:f.slice(0, f.lastIndexOf('/')), video:f, xml:String(a.xml || ''), srt:String(a.srt || ''), script:String(a.script || ''), redo:j.redo || '', steps:C.steps, fx:1});
      C.done = true; persist('business');
      return {text:'Delivered as v'+n+'. Now reply to him in the short style and stop.'};
    }
    if(name==='footage'){
      const qy = String(a.query || '').toLowerCase(), out = [];
      for(const d of r111Dirs(j)){
        const F = arr(await A.ftFiles({dir:d}));
        for(const f of F){ if(qy && (f.path+' '+(f.note || '')).toLowerCase().indexOf(qy) < 0) continue; out.push(f.path+(f.note ? ' — '+f.note : '')); if(out.length >= 900) break; }
      }
      return {text:out.length ? out.join('\n').slice(0, 60000) : 'No clips found'+(qy ? ' for “'+qy+'”' : '')+' in '+r111Dirs(j).join(', ')};
    }
    if(name==='assets'){
      const K = r103Kit(j.clientId), o = {client:r94CliName(j), folder:K.dir || '', logo:K.logo || '', finished_videos_to_match:arr(K.refs).slice(0, 8), music_and_sound_folders:r95S().setup.audio};
      if(K.dir && A.edLs) for(const s of ['Assets', 'Graphics', 'Finished']){ try{ const L = await A.edLs({path:K.dir+'/'+s}); if(L) o[s.toLowerCase()] = JSON.stringify(L).slice(0, 4000); }catch(e){} }
      return {text:JSON.stringify(o, null, 1).slice(0, 20000)};
    }
  }catch(e){ return {text:'Error: '+String(e && e.message || e).slice(0, 300)}; }
  finally { try{ renderView(); }catch(e){} }
}; })(r109Tool);
window.r109Tool = r109Tool;   // main.js calls it from outside the page's closure (Round 110 lesson)
