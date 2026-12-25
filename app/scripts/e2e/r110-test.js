// Round 110: the editor tools reach the page (the Mac sees r109Tool), Studio tabs are Op + active videos, Make on the right makes the video.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r110.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 4); ['Batusha Corp', 'Key Foods Yonkers', 'Coral Energy', 'Zed Plumbing'].forEach((n, i) => { if(seed.business.clients[i]) seed.business.clients[i].business = n; });
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r110-'+n+'.png')});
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
  // ---- 1) what the Mac calls is reachable from outside the app's closure (that's how executeJavaScript sees the page)
  const out = await app.evaluate(() => ({t:typeof window.r109Tool, p:typeof window.r99TeleText}));
  const tr = await app.evaluate(() => window.r109Tool({tool:'sheet', job:'nope', args:{}}).then(r => r.text));
  check('The Mac can reach the editor tools and the teleprompter text (no more “The editor isn’t loaded”)', out.t==='function' && out.p==='function' && /No video with that id/.test(tr), {out, tr});
  // ---- 2) the tabs: Op + the active videos
  await ev(`const S = r94S(); const mk = (t, st) => { const j = r94NewJob({title:t, status:st, clientId:__C[1], dir:'/Volumes/T/Content/K/Dec 16'}); S.jobs.push(j); return j; };
    window.__a = mk('Flowers hype', 'review'); window.__b = mk('Price drop', 'waiting'); window.__d = mk('Old one', 'done'); S.mk.title = '';
    ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'make'; ui.r107T = null; renderView(); return 1`);
  await app.waitForTimeout(400);
  // (Round 124: the row of tabs is one switcher: Op, the open videos by client, then the last done ones under “Done”)
  const R124 = await ev(`return typeof r124Groups==='function'`); await ev(`window.__tabs = () => { const L = [...document.querySelectorAll('.r110-tabs > button')].map(b => b.textContent.trim()); return L.length ? L : [...document.querySelectorAll('.r124-row span')].map(b => b.textContent.trim()); }; window.__on = () => (document.querySelector('.r110-tabs .is-on') || document.querySelector('.r124-cur b') || {}).textContent; return 1`);
  const tb = await ev(`return {tabs:__tabs(), on:__on(), grp:!!document.querySelector('.r108-g'), brief:!!document.querySelector('#r94Brief'), go:(document.querySelector('.r94-make') || {}).textContent, newT:OP_TOOLS.some(t => t.name==='new_thread'), sys:/new_thread/.test(r108Sys(r107Main()))};`);
  await shot('make');
  check('Left side: Op, then the videos still going (no “New video” tab, nothing finished)', JSON.stringify(tb.tabs)===JSON.stringify(R124 ? ['Op', 'Flowers hype', 'Price drop', 'Old one'] : ['Op', 'Price drop', 'Flowers hype']) && !tb.grp, tb);
  check('On Make the chat is Op; the right side has the brief and “Make this video”', tb.on==='Op' && tb.brief && tb.go==='Make this video', tb);
  check('Op doesn’t open threads by himself any more', !tb.newT && !tb.sys, tb);
  // ---- 3) Make on the right → the new video gets its own tab, open
  await ev(`const S = r94S(); S.mk.clientId = __C[1]; S.mk.dir = '/Volumes/T/Content/K/Dec 16'; S.mk.clips = [{path:S.mk.dir+'/C100.MP4', name:'C100.MP4', on:true}]; window.r94Work = async () => 1; renderView(); return 1`);
  await app.fill('#r94Brief', 'Why fresh flowers sell');
  await ev(`ACTIONS.r94Make(); return 1`); await app.waitForTimeout(300);
  const mv = await ev(`const j = r94S().jobs[r94S().jobs.length - 1]; return {t:j.title, brief:j.brief, cur:r107Thread().id===j.id, tabs:__tabs(), on:__on()};`);
  await shot('made');
  check('Make this video: it shows up as a tab next to Op and its chat opens', mv.brief==='Why fresh flowers sell' && mv.cur && (R124 ? mv.tabs.indexOf(mv.t) > 0 : mv.tabs[1]===mv.t) && mv.on===mv.t, mv);
  // ---- 3b) Ask first: the version stops in Review (no automatic remake); Automatic keeps Remakes
  const af = await ev(`const j = r94S().jobs[r94S().jobs.length - 1]; ui.r94Seg = 'make'; ui.r107T = null; renderView(); const a = {auto:j.auto, rm:!!document.querySelector('.r108-rm')}; r107S().r109M = 'auto'; renderView(); a.rmAuto = !!document.querySelector('.r108-rm'); r107S().r109M = 'ask'; renderView(); return a;`);
  check('Ask first: nothing is remade by itself (each version waits in Review); Remakes only shows in Automatic', af.auto===null && !af.rm && af.rmAuto, af);
  // ---- 3c) the session knows B-roll over the voice, graphics, zooms, the grade
  const sy = await ev(`const s = r109Sys(r94S().jobs[r94S().jobs.length - 1]); return {broll:/B-roll goes in "broll"/.test(s), how:s.indexOf('"broll":[{"file","in","start","end"') >= 0, gfx:s.indexOf('"graphics":[') >= 0, dir:/# Directing/.test(s), len:s.length};`);
  check('The editor session is told everything the renderer does: B-roll laid over the voice, graphics, zooms, grade, directing', sy.broll && sy.how && sy.gfx && sy.dir, sy);
  // ---- 3d) Settings → Op: the video editor's model
  const md = await ev(`const h = opSettingsHtml(); const a = /Video editor/.test(h) && />Opus( 5\\.5)?</.test(h); await r109App().opTask({id:'ed-x-1', model:'opus'}); const m1 = __tasks[__tasks.length - 1].model; ACTIONS.r110Ed(null, null, 'sonnet'); await r109App().opTask({id:'ed-x-2', model:'opus'}); const m2 = __tasks[__tasks.length - 1].model; await r109App().opTask({id:'mac-1', model:'opus'}); const m3 = __tasks[__tasks.length - 1].model; ACTIONS.r110Ed(null, null, 'opus'); return {a, m1, m2, m3};`);
  check('Settings → Op → Video editor: Opus 5.5 or Sonnet 5.5, and the edit sessions use it', md.a && md.m1==='opus' && md.m2==='sonnet' && md.m3==='opus', md);
  // ---- 4) a finished video opened from Review shows while it's open; clicking Op goes back
  const fin = await ev(`ACTIONS.r107T(null, null, __d.id); const a = __tabs(), on = __on(); ACTIONS.r107T(null, null, 'main'); return {a, on, cur:r107Thread().id};`);
  check('A finished video shows as a tab while it’s open; Op goes back to Op', fin.a.indexOf('Old one') > 0 && fin.on==='Old one' && fin.cur==='main', fin);
  check('No page errors', !errs.length, errs.slice(0, 3));
  report(); await b.close();
})();
