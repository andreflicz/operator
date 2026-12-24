// Round 111: the editor from the AI Editing project: the old engine (opfx), every version checked, short messages.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r111.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 4); ['Batusha Corp', 'Key Foods Yonkers', 'Coral Energy', 'Zed Plumbing'].forEach((n, i) => { if(seed.business.clients[i]) seed.business.clients[i].business = n; });
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r111-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__c = []; window.__ai = []; const rec = (n, r) => async (o) => { __c.push([n, o]); return typeof r==='function' ? r(o) : r; }; const px = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    window.__vols = []; window.__notes = {}; const day = new Date(); day.setHours(12,0,0,0); const F = (n, at, x) => Object.assign({path:'/Volumes/Card/DCIM/'+n, name:n, size:1e9, at:at, video:true}, x || {});
    window.__lib = (id, dir) => ({id:id, dir:dir, ok:true, shoots:[{dir:dir+'/Dec 16', name:'Dec 16', n:40, size:120e9, last:2, noted:Object.keys(__notes).length ? 40 : 0, broll:12, sorted:0}, {dir:dir, name:'', loose:true, n:3, size:2e9, last:1, noted:3, broll:0, sorted:0}]});
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}), edTools: async () => ({engine:true}), ccStatus: async () => ({found:true}), ccCall: async (q) => { __ai.push(q); const r = typeof window.__say==='function' ? window.__say(q) : window.__say; return {ok:true, j:{content:[{type:'text', text:JSON.stringify(r || {reply:'ok'})}]}}; },
      dumpVols: async () => __vols, dumpScan: async () => ({files:[]}), dumpPickDest: async () => window.__dest, dumpStart: rec('copy', (o) => ({ok:true, dir:o.dest+'/'+o.folder, copied:o.files.length, skipped:0})), onDump: () => {}, dumpStop: async () => 1,
      clMake: rec('make', (o) => ({ok:true, root:o.root, clients:o.clients.map((c) => ({id:c.id, ok:true, dir:o.root+'/'+c.name, broll:0, assets:0, finished:0, last:[], logo:''}))})), clInfo: async (L) => L.map((d) => ({ok:true, dir:d, broll:3, assets:2, finished:1, last:[], logo:''})), clShoots: async () => [], clFiles: async () => ({total:0, files:[]}), clNote: async (o) => { __notes[o.file] = o.text; return true; }, clFinish: async () => ({ok:true, path:'x'}), fnList: async () => [], stKey: async () => ({}), stMine: async () => [],
      edList: async (d) => ({dir:d, files:[]}), edPickFolder: async () => '/Volumes/Old', edProbe: async () => ({dur:5, w:1, h:1, fps:24}), edFrames: async () => [px], edSheet: async () => ({ok:true, img:px, times:[0]}), edOpen: async () => 1, edReveal: async () => 1,
      ftDirs: rec('dirs', (o) => ({ok:true, dirs:o.root==='/Volumes/T/Content' ? ['Vigaan:BatushaCorp', 'Key Foods', 'Key Foods + BM', 'coral', 'Camping', 'personal'] : ['Nov 10', 'Dec 16']})), ftSub: rec('sub', (o) => ({ok:true, id:o.id, dir:o.dir, broll:0, assets:1, finished:0, last:[], logo:''})), ftLib: async (o) => o.clients.map((c) => __lib(c.id, c.dir)),
      ftFiles: async (o) => Array.from({length:8}, (_, i) => ({path:o.dir+'/C'+(100 + i)+'.MP4', name:'C'+(100 + i)+'.MP4', size:1, at:1, note:__notes[o.dir+'/C'+(100 + i)+'.MP4'] || ''})), ftNew: async () => ({files:[F('C1.MP4', +day), F('C2.MP4', +day + 1e5), F('C3.MP4', +day - 3*864e5, {have:'/Volumes/T/Content/Key Foods/C3.MP4'}), F('C4.MP4', +day - 3*864e5 + 1000)]}), ftDay: async () => 'Dec 20', ftSort: rec('sort', (o) => ({ok:true, moved:o.files.map((f) => [f, f.replace(/\\/([^/]+)$/, '/B-roll/$1')])})),
      ftLost: async () => ['v1', 'v4', 'v5'].map((n, i) => ({client:'Batusha Corp', date:'2026-12-16', title:'Explain it '+n, dir:'/Volumes/T/Ai editing/B/2026-12-16/Explain it '+n+'/v'+(i + 1), video:'/Volumes/T/'+n+'.mp4', xml:'/x.xml', at:i, cut:{project:{client:'Batusha Corp', title:'Explain it '+n, niche:'contracting', shoot_folder:'/Volumes/T/s'}, cuts:[{file:'/Volumes/T/s/C1.MP4', in:0, out:2}], duration:30, notes:{questions:['Song ok?']}}})), edAwake: rec('awake', true), pathOf: () => '/Volumes/Old'});
    window.__C = state.business.clients.map(c => c.id); const K = r103Kit(__C[0]); r105S().root = '/Volumes/T/Content/Vigaan:BatushaCorp'; __C.forEach((id, i) => { r103Kit(id).dir = r105S().root+'/x'+i; }); R91.ready = true; return 1`);
  // the Mac side for this round: the saved analysis, the edit tools, and a fake Claude Code session
  await ev(`window.__deep = {}; window.__an = 0; window.__tasks = []; window.__render = 0; window.__cap = 0;
    window.__claude = null; // (task) => what the fake session does
    Object.assign(operatorApp, {clDeep: async (o) => { if(o.log){ __deep[o.file] = o.log; return true; } return __deep[o.file] ? {log:__deep[o.file]} : null; },
      edTools: async () => ({engine:true, whisper:true, model:true}), edTranscribe: async () => ({ok:true, words:[{w:'Fresh', s:0.2, e:0.5}, {w:'flowers.', s:0.5, e:0.9}]}), edBeats: async () => ({ok:true, bpm:120, beat:0.5, drop:8, beats:[0, 0.5]}),
      edSheet: async () => ({ok:true, img:'iVBORw0KGgo=', times:[0, 1], dur:6}), edOutDir: async (o) => ({ok:true, dir:'/Volumes/T/Ai editing/K/v'+o.v, v:o.v}),
      edRender2: async (o) => { __render++; return {ok:true, path:o.outDir+'/'+o.name+'.mp4', dur:12}; }, edRender3: async (o) => { __render++; return {ok:true, path:(o.outDir || '/tmp')+'/x.mp4', dur:12}; },
      edGfxStart: async () => true, edGfxFrame: async () => true, edGfxMov: async (o) => ({ok:true, path:'/tmp/g.mov'}), edWriteEdit: async (o) => ({ok:true, path:(o.outDir || '/tmp')+'/'+o.name}), edProbe: async () => ({dur:12, w:1080, h:1920, fps:30}),
      opTaskStop: async () => true, edLuts: async () => [], edReadImg: async () => 'iVBORw0KGgo=', edScores: async () => ({ok:true, s:[]}),
      opTask: async (o) => { __tasks.push(o); const f = __claude; return f ? await f(o) : {ok:true, text:'ok', session:'S1'}; }});
    const base = aiCall; aiCall = async function(q){ const t = JSON.stringify(q.messages || '').slice(0, 400); if(/You log them once/.test(t)){ __an++; const n = (JSON.stringify(q.messages).match(/"Clip \\d+:/g) || []).length; return {ok:true, j:{content:[{type:'text', text:JSON.stringify({clips:Array.from({length:n}, (_, i) => ({i:i + 1, kind:i ? 'broll' : 'talking', short:'Owner by the flowers '+i, what:'0–3s wide; 3–6s close', said:'0.2–0.9s Fresh flowers.', good:[{in:0, out:3, why:'sharp'}], bad:'none'}))})}]}}; } return base.apply(this, arguments); };
    const r = base; window.__cap0 = r94CapPng; return 1`);
  // the Mac side of Round 111: the engine's status and setup
  await ev(`window.__fx = {ready:true, engine:'/E', py:'/E/py'}; window.__setup = 0;
    Object.assign(operatorApp, {fxStatus: async () => window.__fx, fxSetup: async () => { __setup++; return window.__fxSet ? window.__fxSet() : {ok:false, error:'no python'}; },
      ftFiles: async (o) => [{path:o.dir+'/C1.MP4', note:'B-roll: tiler on the floor'}, {path:o.dir+'/Dec 16/C2011.MP4', note:'Talking: Vigan, bathroom signs'}]});
    const S = r94S(); const j = r94NewJob({title:'Why I am on site', status:'queued', clientId:__C[0], dir:'/Volumes/T/Content/Vigaan:BatushaCorp/Dec 16', brief:'His reason to hire him'}); j.clips = [{path:j.dir+'/C2011.MP4', name:'C2011.MP4', on:true}]; S.jobs.push(j); window.__j = j;
    r103Kit(__C[0]).dir = '/Volumes/T/Content/Vigaan:BatushaCorp'; r103Kit(__C[0]).logo = '/Volumes/T/Content/Vigaan:BatushaCorp/Assets/logo.png';
    __deep[j.dir+'/C2011.MP4'] = {kind:'talking', short:'Vigan in the bathroom', what:'0–90s talking', said:'Signs your bathroom', good:[], bad:'none', dur:94}; return 1`);
  // ---- 1) a turn: the session gets the engine, the client's folders, its own version folder; it says a line first, delivers once
  await ev(`window.__claude = async (o) => { const T = (n, a) => window.r109Tool({tool:n, job:o.env.OP_JOB, args:a});
      window.__said = await T('say', {text:'On it. First I am finding the best take of the hook.'});
      window.__foot = await T('footage', {}); window.__as = await T('assets', {});
      window.__d1 = await T('deliver', {video:o.env.OP_OUT+'/Why I am on site v1.mp4', xml:o.env.OP_OUT+'/x.xml', srt:o.env.OP_OUT+'/x.srt', script:o.env.OP_WORK+'/v1.py', title:'Why I am on site v1', notes:{changed:['Hook is his bathroom line'], questions:['Music or none?'], asks:[{ask:'make it', done:'v1'}]}});
      window.__d2 = await T('deliver', {video:o.env.OP_OUT+'/again.mp4'});
      return {ok:true, text:'v1 is ready.\\n- Opens on his bathroom line\\n\\n1. Music or none?', session:'S1'}; };
    window.__tasks = []; await r109Edit(__j); return 1`);
  const t1 = await ev(`const o = __tasks[__tasks.length - 1] || {}, j = __j, v = j.versions[j.versions.length - 1] || {}; return {fx:o.fx, cwd:o.cwd, tools:o.tools, turns:o.turns, env:o.env, model:o.model,
    readme:/README\.md/.test(o.sys) && /RULES\.md/.test(o.sys), say:o.sys.indexOf('"$OP_ED" say "') >= 0, check:/Never deliver a video you haven’t checked/.test(o.sys), noOld:!/at most one check render|Trust the log/.test(o.sys), short:/vN is ready/.test(o.sys),
    where:/This version’s folder/.test(o.task) && o.task.indexOf('Client logo: /Volumes/T/Content/Vigaan:BatushaCorp/Assets/logo.png') >= 0, map:/a map: look at a shot yourself/.test(o.task),
    said:__said.text, chat:j.chat.map(m => m.who+': '+m.text.slice(0, 60)), foot:__foot.text, as:__as.text, d1:__d1.text, d2:__d2.text, n:j.versions.length, v:{fx:v.fx, video:v.video, script:v.script, title:v.plan && v.plan.title, q:v.plan && v.plan.notes.questions}, st:j.status, cc:j.cc, r111:j.r111};`);
  check('The session runs on the engine: fx on, in the footage drive (the AI Editing memory), Edit + Skill tools, room for a long check loop', t1.fx===true && t1.cwd==='/Volumes/T' && /Edit/.test(t1.tools) && /Skill/.test(t1.tools) && t1.turns >= 400, t1);
  check('It knows where things go: its version folder, work folder, the client’s shared cache, every client folder', /\/v1$/.test(t1.env.OP_OUT) && /\/_work$/.test(t1.env.OP_WORK) && /Ai editing\/K\/_cache$|_cache$/.test(t1.env.OP_FX_CACHE) && t1.env.OP_FOOTAGE.split('|')[0]==='/Volumes/T/Content/Vigaan:BatushaCorp' && t1.where, t1.env);
  check('Its instructions: read the manual and Andre’s rules, say a line first, check every version, short replies; the old one-render rule is gone', t1.readme && t1.say && t1.check && t1.noOld && t1.short && t1.map, t1);
  check('“say” puts his line in the chat right away; the reply after it is the short one', t1.chat.some(m => /^op: On it\. First I am finding/.test(m)) && t1.chat[t1.chat.length - 1].indexOf('op: v1 is ready.')===0, t1.chat);
  check('footage lists this client’s clips with Op’s notes; assets gives the logo', /C2011\.MP4 — Talking: Vigan/.test(t1.foot) && /logo\.png/.test(t1.as), {f:t1.foot, a:t1.as});
  check('deliver makes one version and it lands in Review (Round 114: a second deliver without asks is sent back)', t1.n===1 && /Delivered as v1/.test(t1.d1) && /Already delivered|Not delivered yet/.test(t1.d2) && t1.v.fx===1 && /v1\.mp4$/.test(t1.v.video) && t1.v.title==='Why I am on site' && t1.st==='review', t1);
  // ---- 2) his next message continues the same session; an older Round 109 session starts fresh on the engine
  await ev(`window.__claude = async (o) => ({ok:true, text:'v2 is ready.', session:'S1'}); window.__tasks = []; r94Push(__j, 'me', 'Take out the cough at 0:08'); await r109Edit(__j);
    const k = r94NewJob({title:'Old', status:'queued', clientId:__C[0], dir:__j.dir}); k.cc = 'OLD109'; r94S().jobs.push(k); await r109Edit(k); return 1`);
  const t2 = await ev(`const a = __tasks[0], b = __tasks[1]; return {r1:a.resume, task:a.task.slice(0, 200), out:a.env.OP_OUT, r2:b.resume || ''};`);
  check('A new message resumes the session with just what he said (plus where v2 goes)', t2.r1==='S1' && /Take out the cough/.test(t2.task) && /\/v2$/.test(t2.out), t2);
  check('A video from the old cut-list sessions starts a fresh engine session (no resuming the old one)', t2.r2==='', t2);
  // ---- 3) the engine isn't installed yet: it installs once; if that fails, the old editor still works
  await ev(`window.__fx = {ready:false}; R111.st = null; window.__claude = async (o) => ({ok:true, text:'asked', session:'S9'}); window.__tasks = []; const m = r94NewJob({title:'Fresh', status:'queued', clientId:__C[0], dir:__j.dir}); r94S().jobs.push(m); await r109Edit(m);
    window.__fx = {ready:false}; window.__fxSet = () => { window.__fx = {ready:true}; return {ok:true}; }; R111.st = null; const n = r94NewJob({title:'Fresh 2', status:'queued', clientId:__C[0], dir:__j.dir}); r94S().jobs.push(n); await r109Edit(n); return 1`);
  const t3 = await ev(`return {setup:__setup, a:__tasks[0] && !!__tasks[0].fx, b:__tasks[1] && !!__tasks[1].fx};`);
  check('Engine missing: it installs it; if the install fails, that video uses the old editor instead of breaking', t3.setup===2 && t3.a===false && t3.b===true, t3);
  // ---- 4) a Mac side without the engine (an older app) keeps the Round 109 editor
  await ev(`delete operatorApp.fxStatus; R111.st = null; window.__tasks = []; const m = r94NewJob({title:'Older app', status:'queued', clientId:__C[0], dir:__j.dir}); r94S().jobs.push(m); await r109Edit(m); return 1`);
  const t4 = await ev(`return {fx:!!(__tasks[0] && __tasks[0].fx), sys:__tasks[0] && /at most one check render/.test(__tasks[0].sys)};`);
  check('Without the engine on the Mac side, the Round 109 editor runs as before', t4.fx===false && t4.sys, t4);
  const ex = await ev(`return typeof window.r109Tool==='function' && window.r109Tool===r109Tool;`);   // (whatever wrapped it last, main.js must reach that one)
  check('The Mac reaches the new tools (window.r109Tool is the Round 111 one)', ex, ex);
  check('No page errors', !errs.length, errs.slice(0, 3));
  report(); await b.close();
})();
