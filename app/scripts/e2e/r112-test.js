// Round 112: Op listens (newest note wins, songs, files), Stop / edit / take back, Review stays, older clips get scanned, the phone matches.
const path = require('path');
const fs = require('fs'); const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r112.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 4); ['Batusha Corp', 'Key Foods Yonkers', 'Coral Energy', 'Zed Plumbing'].forEach((n, i) => { if(seed.business.clients[i]) seed.business.clients[i].business = n; });
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r112-'+n+'.png')});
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
  const wait = (ms) => app.waitForTimeout(ms);
  const old = '/Volumes/T/Content/Vigaan:BatushaCorp/Nov 10/C1.MP4';
  // ---- 1) v1: what he said is history (newest wins); the version records its clips; the older one gets logged
  await ev(`r94Push(__j, 'me', 'No music on this one'); r94Push(__j, 'me', 'Something low, not too chill');
    window.__claude = async (o) => { const T = (n, a) => window.r109Tool({tool:n, job:o.env.OP_JOB, args:a});
      await T('deliver', {video:o.env.OP_OUT+'/Why v1.mp4', title:'Why I am on site', clips:[__j.dir+'/C2011.MP4', ${JSON.stringify(old)}], notes:{changed:['Music in'], asks:['music in']}}); return {ok:true, text:'v1 is ready.', session:'S1'}; };
    window.__tasks = []; await r109Edit(__j); return 1`);
  await wait(900);
  const t1 = await ev(`const o = __tasks[0], v = __j.versions[0]; return {ears:/# Reading his messages/.test(o.sys) && /His newest message wins/.test(o.sys) && /“No X” or “There’s no X”|"No X" or "There’s no X"/.test(o.sys) && /skill he names/.test(o.sys) && /no new version/.test(o.sys),
    order:o.task.indexOf('said in the chat, oldest first (the newest wins when they disagree):') >= 0, song:o.task.indexOf('Song: none set when the video was made (he may ask for one in the chat).') >= 0 && o.task.indexOf('Song: none given') < 0,
    clips:v.clips, logged:!!__deep[${JSON.stringify(old)}], an:__an, st:__j.status};`);
  check('The editor is told how to listen: newest message wins over older notes, rules and memory; “no X” after a version without X means add it; a named skill gets used; a question gets an answer', t1.ears, t1);
  check('Its first message lists what he said oldest first with “the newest wins”, and no longer says “Song: none given”', t1.order && t1.song, t1);
  check('A version records the clips it used, and an older clip from another shoot gets logged once (scanned) so later videos consider it', t1.clips.length===2 && t1.logged && t1.an >= 1 && t1.st==='review', t1);
  // ---- 2) he talks to it in Review: it stays in Review (and in the Queue) while Op works; Stop is there
  await ev(`window.__hold = null; window.__claude = (o) => new Promise((res) => { window.__hold = res; }); window.__stopped = 0;
    operatorApp.opTaskStop = async (id) => { __stopped++; if(__hold) __hold({ok:false, error:'stopped', session:'S1'}); return true; };
    ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = __j.id; ui.r107T = __j.id; renderView(); await r94Chat(__j.id, 'Put music in, something low'); return 1`);
  await wait(700);
  const t2 = await ev(`const h = r94ReviewHtml(), c = r94ChatHtml(__j); return {st:__j.status, seg:r107Seg(__j), busy:r107Busy(__j), working:r112Working(__j), rev:/Working on v2/.test(h), done:/data-action="r94Approve"[^>]*disabled/.test(h), stop:/data-action="r112Stop"/.test(c), mine:(c.match(/data-action="r112Edit"/g) || []).length, tools:(/r112Song/.test(c) || /r120-in/.test(c)) && /r112File/.test(c), q:!!document.querySelector('.r112-wk, .r112-bar')};`);
  check('Talking to a video in Review keeps it in Review (“Working on v2”) and in the Queue at the same time', t2.seg==='review' && t2.busy && t2.working && t2.rev && t2.done, t2);
  check('While Op works: Stop, and ✎ / × on what he just said; ♪ and 📎 next to Send', t2.stop && t2.mine===1 && t2.tools, t2);
  await shot('working');
  // ---- 3) Stop: Op stops, nothing breaks, the video is back in Review
  await ev(`ACTIONS.r112Stop(null, null, __j.id); return 1`); await wait(500);
  const t3 = await ev(`const L = __j.chat; return {st:__j.status, last:L[L.length - 1].text, n:__stopped, err:__j.err || '', working:r112Working(__j)};`);
  check('Stop stops the session; the video goes back to Review with “Stopped.” (not Failed)', t3.st==='review' && t3.last==='Stopped.' && t3.n===1 && !t3.err && !t3.working, t3);
  // ---- 4) edit a message Op is already working on: the turn stops, his words come back to the box, the new wording goes in
  await ev(`window.__tasks = []; await r94Chat(__j.id, 'Use song A'); return 1`); await wait(500);
  const i4 = await ev(`return __j.chat.map(m => m.text).lastIndexOf('Use song A');`);
  await ev(`ACTIONS.r112Edit(null, null, __j.id+'|'+${i4}); return 1`); await wait(500);
  const box = await ev(`const b = document.getElementById('r94Say-'+__j.id); return {v:b ? b.value : null, has:__j.chat.some(m => m.text==='Use song A'), st:__j.status, n:__stopped};`);
  await ev(`window.__claude = async (o) => ({ok:true, text:'Sure.', session:'S1'}); window.__tasks = []; await r94Chat(__j.id, 'Use song B'); return 1`); await wait(900);
  const t4 = await ev(`const o = __tasks[__tasks.length - 1] || {}; return {task:o.task || '', resume:o.resume};`);
  check('✎ on a message Op is working on: the turn stops and the words go back in the box', box.v==='Use song A' && !box.has && box.n===2, box);
  check('…the next turn says he changed it, and only the new wording counts', /He changed his message “Use song A”/.test(t4.task) && /Use song B/.test(t4.task) && t4.resume==='S1', t4.task.slice(0, 300));
  check('A plain question gets an answer, not a forced new version', /If he only asked something: just answer, no new version/.test(t4.task), t4.task.slice(-200));
  // ---- 5) × on a message Op hasn't started on yet: it's just gone, nothing stops
  await ev(`window.__claude = (o) => new Promise((res) => { window.__hold = res; }); await r94Chat(__j.id, 'make it 20 seconds'); return 1`); await wait(500);
  await ev(`r94Push(__j, 'me', 'actually use the van at the end'); return 1`);
  const i5 = await ev(`return __j.chat.map(m => m.text).lastIndexOf('actually use the van at the end');`);
  const n5 = await ev(`const n = __stopped; ACTIONS.r112Undo(null, null, __j.id+'|'+${i5}); return {n:n, after:__stopped, has:__j.chat.some(m => m.text==='actually use the van at the end'), working:r112Working(__j)};`);
  check('× on a message Op hasn’t picked up yet takes it back without stopping the current turn', n5.n===n5.after && !n5.has && n5.working, n5);
  // ---- 6) songs from his music folders, and any file with 📎
  await ev(`r95S().setup.audio = ['/Volumes/T/artlist music']; operatorApp.edSounds = async (o) => ({files:[{path:'/Volumes/T/artlist music/Building Tomorrow.mp3', name:'Building Tomorrow.mp3'}, {path:'/Volumes/T/artlist music/Low Drive.wav', name:'Low Drive.wav'}, {path:'/Volumes/T/sfx/pop.png', name:'pop.png'}].filter(f => !o.query || f.name.toLowerCase().indexOf(o.query.toLowerCase()) >= 0)});
    operatorApp.edPickFile = async (k) => (k==='any' ? {path:'/Users/a/Downloads/ref.mp4'} : null); ACTIONS.r112Song(null, null, __j.id); return 1`); await wait(500);
  const s6 = await ev(`return Array.from(document.querySelectorAll('.r112-songs [data-action="r112Pick"]')).map(b => b.textContent);`);
  await shot('songs');
  await ev(`const b = document.querySelector('.r112-songs [data-action="r112Pick"]'); ACTIONS.r112Pick(b, null, __j.id); return 1`); await wait(200);
  await ev(`await ACTIONS.r112File(null, null, __j.id); return 1`); await wait(100);
  const v6 = await ev(`return document.getElementById('r94Say-'+__j.id).value;`);
  check('♪ lists the songs in his music folders (songs only); picking one puts it in his message with its file', s6.join('|')==='Building Tomorrow|Low Drive' && /Use this song: Building Tomorrow \[file: \/Volumes\/T\/artlist music\/Building Tomorrow\.mp3\]/.test(v6), {s6, v6});
  check('📎 gives Op any file (a song, a clip, a logo, a reference) by its path', /\[file: \/Users\/a\/Downloads\/ref\.mp4\]/.test(v6), v6);
  // ---- 7) the phone: Op + each video as tabs, the working bar with Stop, ✎ / ×, songs, Review keeps it
  await ev(`r94Push(__j, 'me', 'and brighter captions'); return 1`);
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ calls.push(body.name); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1600);
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500);
  await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(900);
  const tabs = await p.evaluate(() => Array.from(document.querySelectorAll('#eTabs [data-ev]')).map(b => b.textContent));
  await p.click('#eTabs [data-ev]:nth-child(2)'); await p.waitForTimeout(300);
  const ph = await p.evaluate(() => ({work:!!document.querySelector('#eWork .ework [data-estop]'), mine:document.querySelectorAll('#eMsgs .em.me.mine [data-eu]').length, song:!document.getElementById('eSongB').classList.contains('hide'), rev:document.querySelector('#eSeg [data-es="review"]').textContent}));
  check('Phone Edit: Op + each video as tabs, like the Mac', tabs[0]==='Op' && tabs.some(t => /Why I am on site/.test(t)), tabs);
  check('Phone: the video’s chat shows what Op is on with Stop, ✎ / × on his latest messages, ♪ Song; it counts in the Queue, not in Review', ph.work && ph.mine >= 1 && ph.song && ph.rev==='Review', ph);
  await p.screenshot({path:path.join(OUT, 'phone-r112-chat.png')});
  await p.click('#eSongB'); await p.waitForTimeout(600);
  const ps = await p.evaluate(() => Array.from(document.querySelectorAll('#eSong [data-song]')).map(b => b.textContent));
  await p.click('#eSong [data-song]'); await p.waitForTimeout(100);
  const pv = await p.evaluate(() => document.getElementById('eText').value);
  check('Phone ♪: his songs; tapping one puts it in the message', ps.join('|')==='Building Tomorrow|Low Drive' && /Use this song: Building Tomorrow \[file: /.test(pv), {ps, pv});
  await p.click('#eMsgs .em.me.mine [data-eu$="|1"] >> nth=-1'); await p.waitForTimeout(600);
  const pe = await p.evaluate(() => document.getElementById('eText').value);
  check('Phone ✎ puts his message back in the box to change it', /and brighter captions/.test(pe), pe);
  await p.click('#cEdit [data-es="queue"]'); await p.waitForTimeout(500);
  const pr = await p.evaluate(() => ({card:!!document.querySelector('#eQueue .qrow [data-estop]'), vid:/v2/.test((document.querySelector('#eQueue .qrow .ever') || {}).textContent || ''), rev:document.querySelectorAll('#eReview [data-rj]').length}));
  await p.screenshot({path:path.join(OUT, 'phone-r112-review.png')});
  check('Phone Queue: the video being made again is there as v2, with Stop (and not in Review)', pr.card && pr.vid && pr.rev===0, pr);
  await p.evaluate(() => document.querySelector('#eQueue [data-estop]').click()); await p.waitForTimeout(700);
  const pst = await ev(`return {st:__j.status, n:__stopped};`);
  check('Phone Stop stops Op', pst.st==='review' && calls.indexOf('edStop') >= 0, {pst, calls:calls.slice(-6)});
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
