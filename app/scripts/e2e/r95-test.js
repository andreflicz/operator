// Round 95 — Op edits like Claude: a real multi-step run with tools (contact sheets, scores, transcript, beats, render,
// look at his own render, finish); he asks when he needs the song; you just talk to him (he picks the video you mean,
// finds the song by name); sound folders found on the drives; the Algorithm in three layers; the tab row; no pin on updates.
// Run: node scripts/e2e/r95-test.js dist/command-center-2.html
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r95.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3);
  seed.business.clients[0].business = 'Key Food'; seed.business.clients[1].business = 'JJS Management'; seed.profile = Object.assign(seed.profile || {}, {name:'Sam Rivera'});
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  const evA = (code) => ev(`return (async()=>{ ${code} })()`);
  await app.waitForTimeout(2000);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden'));
    const px = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
    window.__m = {calls:[], r2:[], write:[]};
    const D = '/Volumes/Kingston/Clients/Key Food/2026-12-18';
    window.operatorApp = Object.assign(window.operatorApp || {}, {
      edStatus: async () => ({ready:true}), edTools: async () => ({engine:true, whisper:true, model:true}),
      edFind: async (o) => [{dir:D, count:3}], edList: async (d) => ({dir:d, files:['A001.MP4', 'A002.MP4', 'A003.MP4'].map(n => ({name:n, path:d+'/'+n}))}),
      edProbe: async () => ({dur:12, w:3840, h:2160, audio:true, fps:29.97}), edFrames: async (f, t) => t.map(() => px),
      edInfo: async (f) => { __m.calls.push('info'); return {ok:true, dur:12, camera:'Sony A7C II', created:'2026-12-18T15:00:00Z'}; },
      edSheet: async (o) => { __m.calls.push('sheet:'+o.file.split('/').pop()); return {ok:true, img:px, times:[0.5, 1.5, 2.5, 3.5], dur:12}; },
      edScores: async (o) => { __m.calls.push('scores'); return {ok:true, rows:[{t:0, blur:3, motion:1}, {t:1, blur:9, motion:14}]}; },
      edTranscribe: async (o) => { __m.calls.push('transcribe'); return {ok:true, words:[{w:'Fresh', s:0.4, e:0.7}, {w:'flowers', s:0.7, e:1.1}, {w:'today.', s:1.1, e:1.6}]}; },
      edBeats: async (o) => { __m.calls.push('beats'); return {ok:true, bpm:82.5, beat:0.727, drop:7.5, beats:[0.1, 0.827, 1.554]}; },
      edSounds: async (o) => { __m.calls.push('sounds:'+o.query); return {ok:true, files:/get ready/i.test(o.query) ? [{name:'Midnight Noise - Get Ready.wav', path:'/Volumes/Kingston/Artlist/Midnight Noise - Get Ready.wav'}] : /pop/.test(o.query) ? [{name:'pop 1.wav', path:'/Volumes/Kingston/SFX/pop 1.wav'}] : []}; },
      edFindAudio: async () => [{dir:'/Volumes/Kingston/SFX', count:340, named:true}, {dir:'/Volumes/Kingston/Artlist', count:120, named:true}, {dir:'/Users/sam/Music/Misc', count:20, named:false}],
      edLs: async (o) => ({ok:true, items:[]}),
      edOutDir: async (o) => ({ok:true, dir:'/Volumes/Kingston/Ai editing/'+o.client+'/'+o.date+'/'+o.title+'/v'+o.v, v:o.v}),
      edRender2: async (o) => { __m.r2.push(o); return {ok:true, path:o.outDir+'/'+o.name+'.mp4', dur:4.9}; },
      edWriteEdit: async (o) => { __m.write.push(o); return {ok:true, path:o.outDir+'/'+o.name}; },
      edPickFile: async (k) => ({path:k==='audio' ? '/Volumes/Kingston/Artlist/Song.wav' : '/x.mp4'}), edPickDoc: async () => null, edPickFolder: async () => null, edReveal: async () => true, edOpen: async () => true});
    window.aiModels = async () => ['claude-opus-5-5', 'claude-sonnet-5-5'];
    window.__ai = []; window.__chat = null; window.__script = null;
    aiCall = async (q) => { __ai.push(JSON.parse(JSON.stringify({sys:q.system, tools:(q.tools || []).map(t => t.name), n:(q.messages || []).length, last:q.messages[q.messages.length - 1]})));
      if(q.tools && q.tools.some(t => t.name==='finish')){ const step = __script.shift(); return {ok:true, j:{content:step}}; }
      return {ok:true, j:{content:[{type:'text', text:JSON.stringify(__chat.shift() || {reply:'ok', actions:[]})}]}}; };
    return 1`);
  const D = '/Volumes/Kingston/Clients/Key Food/2026-12-18';
  const tu = (name, input, id) => ({type:'tool_use', id:id || ('t'+Math.random().toString(36).slice(2, 8)), name, input});

  // ---- the tab row ----
  await ev(`ui.view='convos'; ui.socTab='editor'; ui.r94Seg='make'; renderView(); return 1`); await app.waitForTimeout(300);
  const tr = await ev(`const r = document.querySelector('.r95-tabs'); const bs = Array.from(r.children).filter(x => x.tagName==='BUTTON'); const last = bs[bs.length - 1], rr = r.getBoundingClientRect(), lr = last.getBoundingClientRect();
    return {order:bs.map(x => x.textContent.trim()), right:Math.abs(rr.right - lr.right) < 4, line:getComputedStyle(r).borderBottomWidth, chat:!!document.querySelector('.r95-make .r95-chatc .r94-op'), att:document.querySelectorAll('.r95-chatc .r95-att button').length, tools:document.querySelector('.r95-tls').textContent};`);
  check('Editor tabs on the line: Make · Queue · Review on the left, Algorithm on the right', tr.order.join()==='Make,Queue,Review,Algorithm' && tr.right && tr.line==='1px', tr);
  check('Make is Op first (big chat with Document · Song · Sound · Reference), the details beside him', tr.chat && tr.att===4, tr);
  await app.screenshot({path:path.join(OUT, 'r95-make.png')});
  // ---- sounds: found on any drive, you confirm ----
  await app.click('.r95-tls [data-action="r95Setup"]'); await app.waitForTimeout(500);
  const su = await ev(`const s = document.getElementById('r95Setup'); return {rows:s.querySelectorAll('.r95-dirs button').length, on:Array.from(s.querySelectorAll('.r95-dirs button.is-on b')).map(x => x.textContent)};`);
  await app.screenshot({path:path.join(OUT, 'r95-sounds.png')});
  await app.click('[data-action="r95SetupDone"]'); await app.waitForTimeout(200);
  check('Sounds: the app finds the folders on your drives (Kingston here), picks the sound ones, you confirm', su.rows===3 && su.on.join()==='SFX,Artlist' && (await ev(`return r95S().setup.audio.length;`))===2, su);

  // ---- just talk to Op: he sets it up, finds the song by name and queues it ----
  await ev(`__chat = [{reply:'On it: flowers hype for Key Food.', actions:[{do:'set', client:'Key Food', len:15}, {do:'find', query:'Key Food Dec 18'}, {do:'song', query:'Get Ready'}, {do:'make'}]}];
    __script = [
      [{type:'text', text:'Looking at the footage first.'}, ${JSON.stringify(tu('look', {file:D+'/A001.MP4', mode:'sheet'}))}, ${JSON.stringify(tu('look', {file:D+'/A002.MP4', mode:'scores'}))}],
      [${JSON.stringify(tu('listen', {file:D+'/A003.MP4', mode:'transcript'}))}, ${JSON.stringify(tu('listen', {file:'/Volumes/Kingston/Artlist/Midnight Noise - Get Ready.wav', mode:'beats'}))}, ${JSON.stringify(tu('files', {action:'find_sounds', query:'pop'}))}],
      [${JSON.stringify(tu('render', {cutlist:{title:'Flowers hype', cuts:[{file:D+'/A001.MP4', in:1, out:3.2, why:'hook: the sign'}, {file:D+'/A002.MP4', in:4, out:5.4, speed:0.5, why:'slow-mo roses'}], captions:[{start:0.2, end:2.7, text:'Nepperhan Ave', style:'hype_small'}], music:{file:'/Volumes/Kingston/Artlist/Midnight Noise - Get Ready.wav', in:4.2, gain_db:-3}, sfx:[{file:'/Volumes/Kingston/SFX/pop 1.wav', at:0.2}]}}))}],
      [{type:'text', text:'The second shot is soft at the start, moving it.'}, ${JSON.stringify(tu('finish', {cutlist:{title:'Flowers hype', cuts:[{file:D+'/A001.MP4', in:1, out:3.2, why:'hook'}, {file:D+'/A002.MP4', in:4.4, out:5.8, speed:0.5, why:'slow-mo roses, sharp part'}], captions:[{start:0.2, end:2.7, text:'Nepperhan Ave', style:'hype_small'}], music:{file:'/Volumes/Kingston/Artlist/Midnight Noise - Get Ready.wav', in:4.2, gain_db:-3}, sfx:[{file:'/Volumes/Kingston/SFX/pop 1.wav', at:0.2}]}, post:{caption:'Fresh flowers 💐', hashtags:['#keyfood']}, notes:{questions:['Keep it at 15 s?'], not_checked:['music level by ear']}}))}]
    ]; return 1`);
  const mk = await ev(`return r94S().mk.id;`);
  await app.fill('#r94Say-'+mk, 'edit the Key Food shoot from Dec 18, flowers hype, 15 sec, use Get Ready'); await app.click('[data-action="r94Send"][data-id="'+mk+'"]');
  await app.waitForTimeout(2500);
  const run = await ev(`const j = r94S().jobs[0]; const v = j && j.versions[0]; return j ? {st:j.status, cli:r94CliName(j), len:j.len, song:j.song && j.song.name, v:!!v, calls:__m.calls, renders:__m.r2.length, r2:__m.r2[1] || __m.r2[0], sys:__ai.find(q => q.tools && q.tools.includes('look')), files:__m.write.map(w => w.name), chat:j.chat.map(m => m.text).join(' | ')} : null;`);
  check('Talk to Op (no clicking): he sets client + length, finds the footage and your song by name, and queues it', run && run.cli==='Key Food' && run.len===15 && /Get Ready/.test(run.song) && /Found it/.test(run.chat) && /Using “Midnight Noise - Get Ready\.wav”/.test(run.chat), run && {cli:run.cli, len:run.len, song:run.song, chat:run.chat.slice(0, 300)});
  check('Op edits like Claude: contact sheets, sharpness/shake, transcript, the song’s beats, your sounds, a check render, then fixes and finishes', run && run.st==='review' && run.v && ['sheet:A001.MP4', 'scores', 'transcribe', 'beats', 'sounds:pop'].every(c => run.calls.includes(c)) && run.renders===2, run && {st:run.st, calls:run.calls, renders:run.renders});
  const r2 = run.r2;
  check('…the final render carries slow-mo, the caption, the song (from the drop) and the sound effect; files in Kingston / Ai editing', r2.cuts[1].speed===0.5 && r2.caps.length===1 && r2.music.in===4.2 && r2.sfx.length===1 && /^\/Volumes\/Kingston\/Ai editing\/Key Food\/2026-12-18\/Flowers hype\/v1$/.test(r2.outDir) && run.files.some(f => /\.xml$/.test(f)) && run.files.some(f => /\.srt$/.test(f)), {r2:{cuts:r2.cuts, music:r2.music, out:r2.outDir}, files:run.files});
  const xml = await ev(`return __m.write.find(w => /\\.xml$/.test(w.name)).text;`); fs.writeFileSync(path.join(OUT, 'r95.xml'), xml);
  let lint = 'ok'; try{ execSync('xmllint --noout '+JSON.stringify(path.join(OUT, 'r95.xml')), {stdio:'pipe'}); }catch(e){ lint = String(e.stderr || e.message).slice(0, 300); }
  check('…the Premiere XML: picture, the song on its own track, sound effects on another, caption markers, slow-mo', lint==='ok' && /Get%20Ready\.wav/.test(xml) && /pop%201\.wav/.test(xml) && /<marker><name>Nepperhan Ave/.test(xml) && /timeremap/.test(xml) && (xml.match(/<track>/g) || []).length >= 4, {lint});
  const sysOk = await ev(`const q = __ai.find(q => q.tools && q.tools.includes('look')); return {name:/Sam’s app/.test(q.sys), noAndre:!/Andre/.test(q.sys), algo:/Part 1: The general editor/.test(q.sys), sounds:/\\/Volumes\\/Kingston\\/SFX/.test(q.sys), tools:q.tools.join()};`);
  check('Built for anyone: Op calls the user by their own name (no “Andre” anywhere), uses their sound folders; 5 tools, no web search', sysOk.name && sysOk.noAndre && sysOk.algo && sysOk.sounds && sysOk.tools==='files,look,listen,render,finish', sysOk);
  const said = await ev(`const j = r94S().jobs[0]; return j.chat.filter(m => m.who==='op').pop().text;`);
  check('…when it’s done he says what he couldn’t check and asks his questions', /Couldn’t check: music level by ear/.test(said) && /Keep it at 15 s/.test(said), said);
  // ---- he asks when he needs something; you answer and it goes again ----
  await ev(`const S = r94S(), j = S.mk; j.clientId = state.business.clients[1].id; j.niche = 'contracting'; j.dir = '/Volumes/Kingston/Clients/JJS/2026-12-17'; j.title = 'JJS hype'; j.clips = [{path:j.dir+'/C1.MP4', name:'C1.MP4', dur:10, on:true}]; r94Queue(j);
    __script = [[{type:'text', text:'Hype cut needs a song.'}, ${JSON.stringify(tu('finish', {ask:'This is a hype cut. Which song do you want?'}))}]]; return 1`);
  await app.waitForTimeout(1200);
  const w = await ev(`const j = r94S().jobs.find(x => x.title==='JJS hype'); ui.r94Seg='queue'; renderView(); return {st:j.status, q:/Which song/.test(j.chat.map(m => m.text).join(' ')), row:!!document.querySelector('.r94-q.is-wait [data-action="r95Answer"]'), id:j.id};`);
  check('No song for a hype cut: Op stops and asks (Queue shows “Waiting for you”)', w.st==='waiting' && w.q && w.row, w);
  await app.screenshot({path:path.join(OUT, 'r95-queue.png')});
  await ev(`__chat = [{reply:'Got it, Kick It.', actions:[{do:'song', query:'Get Ready'}]}]; __script = [[${JSON.stringify(tu('finish', {cutlist:{title:'JJS hype', cuts:[{file:'/Volumes/Kingston/Clients/JJS/2026-12-17/C1.MP4', in:0, out:3}]}, post:{caption:'x'}, notes:{}}))}]]; return 1`);
  await evA(`await r94Chat('${w.id}', 'use Get Ready'); return 1;`); await app.waitForTimeout(1200);
  const w2 = await ev(`const j = r94Job('${w.id}'); return {st:j.status, song:j.song && j.song.name, vs:j.versions.length};`);
  check('…you answer (Mac or phone) and it goes back in line with the song', w2.st==='review' && /Get Ready/.test(w2.song) && w2.vs===1, w2);
  // ---- he works on the video you mean ----
  const k = await ev(`return r94S().jobs[0].id;`);
  await ev(`__chat = [{reply:'Making the Key Food one shorter.', actions:[{do:'use', job:'${k}'}, {do:'redo', notes:'cut it to 10 seconds'}]}]; __script = [[${JSON.stringify(tu('finish', {cutlist:{title:'Flowers hype', cuts:[{file:D+'/A001.MP4', in:1, out:3}]}, post:{caption:'x'}, notes:{}}))}]]; return 1`);
  await evA(`await r94Chat(null, 'make the Key Food flowers one 10 seconds'); return 1;`); await app.waitForTimeout(1200);
  const u = await ev(`const j = r94Job('${k}'); return {vs:j.versions.length, said:j.chat.some(m => /10 seconds/.test(m.text) && m.who==='me'), task:/Change: cut it to 10 seconds/.test(JSON.stringify(__ai.filter(q => q.tools).pop().last) + JSON.stringify(__ai.filter(q => q.tools).pop()))};`);
  check('“make the Key Food one 10 seconds” from anywhere: Op finds that video and makes v2', u.vs===2 && u.said, u);
  // ---- a new niche, the Algorithm in three layers ----
  await ev(`__chat = [{reply:'Added.', actions:[{do:'niche', name:'Restaurants'}, {do:'rule', text:'Restaurants: open on the food, never on the sign.', scope:'restaurants'}]}]; return 1`);
  await evA(`await r94Chat(null, 'add a niche for restaurants: always open on the food'); return 1;`);
  await ev(`const j = r94S().mk, i = j.chat.findIndex(m => m.rule); r94RuleSet(j.id+'|'+i, true); ui.r94Seg='algo'; ui.r95Alg='niches'; renderView(); return 1`); await app.waitForTimeout(200);
  const al = await ev(`const r = document.querySelector('.r94-algo'); const tabs = Array.from(r.querySelectorAll('.r95-algs button')).map(b => b.textContent); const nich = r.textContent; ui.r95Alg='lessons'; renderView(); const les = document.querySelector('.r94-algo').textContent; ui.r95Alg='always'; renderView(); const alw = document.querySelector('.r94-algo').textContent;
    return {tabs:tabs.join(), rest:/Restaurants/.test(nich) && /open on the food/.test(nich), contracting:/Contracting/.test(nich), les:/open on the food/.test(les) && /Never cut a speaker off/.test(les), always:/What you make/.test(alw) && /Your rules, with numbers/.test(alw), niche:R93_NICHES.some(n => n[0]==='restaurants'), lessonTag:/Always/.test(les)};`);
  check('Algorithm: Always · Niches · Lessons; a new niche (Restaurants) with its rule; lessons tagged Always or a niche', al.tabs==='Always,Niches,Lessons' && al.rest && al.contracting && al.les && al.always && al.niche && al.lessonTag, al);
  await ev(`ui.r95Alg='lessons'; renderView(); return 1`); await app.waitForTimeout(150);
  await app.screenshot({path:path.join(OUT, 'r95-algo.png')});
  // ---- review: talk, attach, teach, Done ----
  await ev(`ui.r94Seg='review'; ui.r94Rev='${k}'; renderView(); return 1`); await app.waitForTimeout(200);
  const rv = await ev(`const r = document.getElementById('viewRoot'); return {att:r.querySelectorAll('.r94-rev .r95-att button').length, done:(r.querySelector('[data-action="r94Approve"]') || {}).textContent};`);
  await app.click('.r94-rev [data-action="r95Att"][data-id="song|'+k+'"]'); await app.waitForTimeout(200);
  const rs = await ev(`return r94Job('${k}').song.path;`);
  check('Review: talk to Op, attach a song / sound / document / reference, teach it; “Done” sends it to Posting', rv.att===4 && rv.done==='Done' && /Song\.wav$/.test(rs), {rv, rs});
  await app.screenshot({path:path.join(OUT, 'r95-review.png')});
  // ---- updates: no pin ----
  const up = await ev(`const e = {id:'u1', text:'Shipped the editor', timestamp:Date.now(), date:todayStr(), mood:'update', pinned:false}; return updateCardHtml(e);`);
  check('Updates: no “pin to the top” button', !/r83-upin|Pin it to the top/.test(up), up.slice(0, 200));
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 95');
})();
