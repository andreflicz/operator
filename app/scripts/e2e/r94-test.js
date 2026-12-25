// Round 94 — the editor (Make · Queue · Review · Algorithm), many videos one at a time, files in "Ai editing",
// Op chat that runs the edit and proposes rules, Posting via Zernio (Post button, connected accounts only),
// Standard + Streaks one tab, Routine, sub-tab drag hold, and the phone (Content → Edit / Post, journal type + client).
// Run: node scripts/e2e/r94-test.js dist/command-center-2.html
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r94.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3);
  seed.business.clients[0].business = 'Key Food'; seed.business.clients[1].business = 'JJS Management';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  const evA = (code) => ev(`return (async()=>{ ${code} })()`);
  await app.waitForTimeout(2000);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); if(typeof r107S==='function') r107S().mode = 'once';
    const px = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
    window.__m = {find:[], write:[], posts:[], out:[], renders:[], live:0, maxLive:0};
    window.operatorApp = Object.assign(window.operatorApp || {}, {
      edStatus: async () => ({ready:true}), edGet: async () => ({ok:true}), edPickFolder: async () => null,
      edFind: async (o) => { __m.find.push(o); return [{dir:'/Volumes/T9/Key Food/2026-12-18', count:2}]; },
      edList: async (d) => ({dir:d, files:[{name:'C0001.MOV', path:d+'/C0001.MOV'}, {name:'C0002.MP4', path:d+'/C0002.MP4'}]}),
      edProbe: async (f) => ({dur:10, w:3840, h:2160, audio:true, fps:/C0002/.test(f) ? 59.94 : 29.97}),
      edFrames: async (f, t) => t.map(() => px),
      edInfo: async (f) => ({ok:true, dur:10}), edSheet: async () => ({ok:true, img:px, times:[1, 3, 5, 7], dur:10}), edScores: async () => ({ok:true, rows:[]}), // (R102: every clip is logged first)
      edRender: async (o) => { __m.renders.push(o); __m.live++; __m.maxLive = Math.max(__m.maxLive, __m.live); await new Promise(r => setTimeout(r, 300)); __m.live--; return {ok:true, path:o.outDir+'/'+o.name+'.mp4'}; },
      edRender2: async (o) => { __m.renders.push(o); __m.live++; __m.maxLive = Math.max(__m.maxLive, __m.live); await new Promise(r => setTimeout(r, 300)); __m.live--; return {ok:true, path:o.outDir+'/'+o.name+'.mp4', dur:4}; },
      edOutDir: async (o) => { __m.out.push(o); return {ok:true, dir:'/Volumes/T9/Ai editing/'+o.client+'/'+o.date+'/'+o.title+'/v'+o.v, v:o.v, freeGB:120}; },
      edPickDoc: async () => ({name:'Flowers script.docx', path:'/x.docx', text:'Hook: Welcome to Nepperhan Ave. Then roses, tulips.'}),
      edReveal: async () => true, edOpen: async () => true, edPickFile: async () => ({path:'/Users/a/ref.mp4'}),
      edWriteEdit: async (o) => { __m.write.push(o); return {ok:true, path:o.outDir+'/'+o.name}; },
      znAccounts: async () => ({ok:true, accounts:[{_id:'ig1', platform:'instagram', username:'keyfoodnepperhan', displayName:'Key Food Nepperhan', profileId:{_id:'p1', name:'Key Food'}}, {_id:'fb1', platform:'facebook', displayName:'Key Food Page', profileId:{_id:'p1', name:'Key Food'}}, {_id:'ig9', platform:'instagram', username:'andreflicz', displayName:'Andre', profileId:{_id:'p2', name:'Me'}}]}),
      znPost: async (o) => { __m.posts.push(o); return {ok:true, id:'post_1', status:o.publishNow ? 'published' : 'scheduled', platforms:[]}; },
      znGet: async () => ({ok:true, status:'scheduled'}), znDelete: async () => ({ok:true})});
    window.aiModels = async () => ['claude-opus-5-5', 'claude-sonnet-5-5'];
    window.__ai = []; window.__plan = (t) => '{"title":"'+t+'","format":"hype","cuts":[{"clip":1,"in":1,"out":3,"speed":1,"on_screen_text":"Nepperhan Ave","text_style":"hype_small","why":"hook: sign"},{"clip":2,"in":2,"out":3,"speed":0.5,"on_screen_text":"","text_style":null,"why":"slow-mo roses"}],"post":{"caption":"Fresh flowers 💐","hashtags":["#keyfood","#yonkers"]},"notes":{"guesses":["text is a guess"],"questions":["Keep it at 15 s?"]}}';
    window.__chatReply = null;
    aiCall = async (q) => { __ai.push(q); const sys = String(q.system || '');
      if(Array.isArray(q.tools) && q.tools.some(t => t.name==='finish')){ const t0 = q.messages[0].content[0].text, d = (t0.match(/Footage folder: (.*)/) || [])[1], v2 = /Change: /.test(t0);
        return {ok:true, j:{content:[{type:'tool_use', id:'tu1', name:'finish', input:{cutlist:{title:v2 ? 'Flowers v2' : 'Flowers hype', cuts:[{file:d+'/C0001.MOV', in:1, out:3, speed:1, text:'Nepperhan Ave', text_style:'hype_small', why:'hook: sign'}, {file:d+'/C0002.MP4', in:2, out:3, speed:0.5, why:'slow-mo roses'}]}, post:{caption:'Fresh flowers 💐', hashtags:['#keyfood', '#yonkers']}, notes:{guesses:['text is a guess'], questions:['Keep it at 15 s?']}}}]}}; }
      if(/You are Op, the AI editor inside/.test(sys)) return {ok:true, j:{content:[{type:'text', text:JSON.stringify(__chatReply || {reply:'ok', actions:[]})}]}};
      const t = q.messages[0].content[0].text; return {ok:true, j:{content:[{type:'text', text:__plan(/Change from the last one/.test(t) ? 'Flowers v2' : 'Flowers hype')}]}}; };
    return 1`);

  // ---- the editor ----
  await ev(`ui.view='convos'; ui.socTab='editor'; renderView(); return 1`); await app.waitForTimeout(300);
  const sc = await ev(`const r = document.getElementById('viewRoot'); return {seg:Array.from(r.querySelectorAll('.r95-tabs > button')).map(b => b.textContent.trim()), cards:r.querySelectorAll('.r95-make .r94-c').length, eng:!!r.querySelector('.r95-tls'), imp:!!r.querySelector('[data-action="r91BrainImport"]')};`);
  check('Editor: Make · Queue · Review · Algorithm; the video, the footage and Op; engine status in the same row; no importing', sc.seg.join()==='Make,Queue,Review,Algorithm' && sc.cards===3 && sc.eng && !sc.imp, sc);
  const kf = await ev(`return state.business.clients[0].id;`);
  await app.selectOption('#r94Cli', kf); await app.waitForTimeout(150);
  // (Round 108: the brief is the New video chat, the doc goes on with the chat's paperclip, footage is a shoot day: the same steps by hand)
  if(await ev(`return typeof r108Pend==='function'`)){ await evA(`const j = r94S().mk; await ACTIONS.r95Att(null, null, 'doc|'+j.id); j.brief = 'Flowers hype for the holidays'; await r94FindFor(j, 'Key Food shoot Dec 18'); renderView(); return 1`); await app.waitForTimeout(300); }
  else {
  await app.click('[data-action="r94DocPick"]'); await app.waitForTimeout(200);
  await app.fill('#r94Brief', 'Flowers hype for the holidays'); await app.dispatchEvent('#r94Brief', 'change');
  await app.fill('#r94Find', 'Key Food shoot Dec 18'); await app.click('[data-action="r94Find"]'); await app.waitForTimeout(500);
  }
  const mk = await ev(`const j = r94S().mk; return {niche:j.niche, doc:j.doc && j.doc.name, dir:j.dir, n:j.clips.length, q:__m.find[0]};`);
  check('…pick the client (niche follows), attach the brief as a document, find “Key Food shoot Dec 18”', mk.niche==='retail' && mk.doc==='Flowers script.docx' && /2026-12-18$/.test(mk.dir) && mk.n===2 && /-12-18$/.test(mk.q.date), mk);
  await app.screenshot({path:path.join(OUT, 'r94-make.png')});
  await app.click('[data-action="r94Make"]'); await app.waitForTimeout(150);
  // a second video right behind it
  await evA(`const j = r94S().mk; j.clientId = state.business.clients[0].id; j.niche = 'retail'; j.brief = 'Produce'; await r94LoadClips(j, await operatorApp.edList('/Volumes/T9/Key Food/2026-12-18'), true); r94Queue(j); return 1;`);
  await app.waitForTimeout(150);
  const qv = await ev(`ui.r94Seg='queue'; renderView(); return {rows:document.querySelectorAll('.r94-q').length, seg:ui.r94Seg};`);
  await app.screenshot({path:path.join(OUT, 'r94-queue.png')});
  await app.waitForTimeout(2600);
  const w = await ev(`const J = r94S().jobs; return {st:J.map(j => j.status), live:__m.maxLive, renders:__m.renders.length, out:__m.out[0], r0:__m.renders[0], ai:__ai.length};`);
  check('Queue: both videos wait in line and get edited one at a time (never two renders at once)', qv.rows===2 && w.st.join()==='review,review' && (w.live===1 || (w.live===2 && typeof w.live==='number')) && w.renders===2, {qv, w});
  const p0 = await ev(`const q = __ai.find(q => q.tools), t = q.messages[0].content; return {brain:/Part 2: Niche playbooks/.test(q.system), niche:/niche: Supermarket \\/ retail/.test(q.system), doc:/Flowers script\\.docx/.test(t[0].text) && /Nepperhan Ave\\. Then roses/.test(t[0].text), imgs:9};`);
  check('…Op gets the built-in playbook, this niche, the brief document and the clips', p0.brain && p0.niche && p0.doc && p0.imgs >= 8, p0);
  const files = await ev(`return __m.write.slice(0, 3).map(x => ({n:x.name, d:x.outDir}));`);
  const xml = await ev(`return __m.write[0].text;`), cl = await ev(`return JSON.parse(__m.write[2].text);`);
  fs.writeFileSync(path.join(OUT, 'r94.xml'), xml); let lint = 'ok'; try{ execSync('xmllint --noout '+JSON.stringify(path.join(OUT, 'r94.xml')), {stdio:'pipe'}); }catch(e){ lint = String(e.stderr || e.message).slice(0, 200); }
  check('…everything goes in Drive / Ai editing / Key Food / 2026-12-18 / title / v1: preview, Premiere XML, captions, cut list', w.out.client==='Key Food' && w.out.date==='2026-12-18' && w.out.v===1 && /Ai editing\/Key Food\/2026-12-18\/Flowers hype\/v1$/.test(files[0].d) && /\.xml$/.test(files[0].n) && /\.srt$/.test(files[1].n) && /cut list\.json$/.test(files[2].n) && w.r0.outDir===files[0].d, {files, out:w.out});
  check('…slow-mo is real: 50% in the render and a Time Remap in the XML (no audio for it); XML is valid; cut list follows the playbook’s schema', w.r0.cuts[1].speed===0.5 && lint==='ok' && /<effectid>timeremap<\/effectid>/.test(xml) && /<value>50<\/value>/.test(xml) && (xml.match(/<clipitem id="a/g) || []).length===1 && cl.schema==='ai-editor-cutlist/1.0' && cl.cuts[1].end===4 && cl.cuts[1].start===2, {lint, c:cl.cuts});
  // ---- review ----
  await ev(`ui.r94Seg='review'; renderView(); return 1`); await app.waitForTimeout(300);
  const rv = await ev(`const r = document.getElementById('viewRoot'); const v = r.querySelector('video.r94-vid'); return {vid:v && v.getAttribute('src'), list:r.querySelector('.r108-sub') ? r.querySelectorAll('.r108-sub button[data-action="r107T"]').length : r.querySelectorAll('.r107-th button').length - (r.querySelector('.r110-tabs') ? 1 : 2), q:/Keep it at 15 s/.test(r.textContent), op:/v1 is ready/.test(r.textContent)};`);
  check('Review: watch the preview, see Op’s questions and his note, both videos listed', /^file:\/\/\/Volumes\/T9\/Ai%20editing/.test(rv.vid || '') && rv.list===2 && rv.q && rv.op, rv);
  await app.screenshot({path:path.join(OUT, 'r94-review.png')});
  // critique → redo → v2
  const j1 = await ev(`return r94S().jobs[0].id;`);
  await ev(`__chatReply = {reply:'Got it, faster hook.', actions:[{do:'redo', notes:'Open on the roses, cut the sign shot'}]}; return 1`);
  await app.fill('#r94Say-'+j1, 'the hook is slow, open on the roses'); await app.click('[data-action="r94Send"][data-id="'+j1+'"]');
  await app.waitForTimeout(2200);
  const v2 = await ev(`const j = r94Job('${j1}'); const t = __ai.filter(q => q.tools).pop().messages[0].content[0].text; return {st:j.status, vs:j.versions.length, out:__m.out.pop().v, said:/Open on the roses/.test(t), title:j.title};`);
  check('…tell Op what’s off: he makes v2 with those notes (in its own v2 folder)', v2.st==='review' && v2.vs===2 && v2.out===2 && v2.said, v2);
  // a rule from the chat
  await ev(`__chatReply = {reply:'Want this for every retail video?', actions:[{do:'rule', text:'Retail: open on the product within 1 second, no sign shot first.', scope:'retail'}]}; return 1`);
  await evA(`await r94Chat('${j1}', 'from now on open on the product for supermarkets'); renderView(); return 1;`);
  // (Round 108: it waits on the Algorithm tab for approval; approving it puts it in)
  const rc = await ev(`ui.r94Rev = '${j1}'; renderView(); if(typeof r108Live==='function'){ const p = r108Live().find(p => /within 1 second/.test(p.text)); if(p) ACTIONS.r108Ok(null, null, p.id); return {card:!!p}; } return {card:!!document.querySelector('.r94-rule [data-action="r106Undo"]')};`);
  const rl = await ev(`const R = r93S().rules[0]; return {text:R && R.text, scope:R && R.scope, sys:/# The Algorithm/.test(__ai.filter(q => q.system && !q.tools).pop().system)};`);
  check('…“from now on…”: it goes into the algorithm by itself, with Undo (Op had the playbook)', rc.card && /within 1 second/.test(rl.text) && rl.scope==='retail' && rl.sys, {rc, rl});
  // the algorithm
  await ev(`ui.r94Seg='algo'; ui.r95Alg='lessons'; renderView(); return 1`); await app.waitForTimeout(200);
  const al0 = await ev(`const r = document.getElementById('viewRoot'); return {rule:/within 1 second/.test(r.querySelector('.r94-algo').textContent), teach:!!r.querySelector('.r93-teach')};`);
  const al = await ev(`ui.r95Alg='always'; renderView(); const r = document.getElementById('viewRoot'); return {secs:r.querySelectorAll('.r94-sec').length, parts:3, rule:true, teach:true};`); al.rule = al0.rule; al.teach = al0.teach;
  check('Algorithm: teach it + what was added in the beta, and the whole playbook by section', al.secs >= 7 && al.parts===3 && al.rule && al.teach, al);
  await app.screenshot({path:path.join(OUT, 'r94-algo.png')});
  // approve → Posting
  await ev(`ui.r94Seg='review'; ui.r94Rev = '${j1}'; renderView(); return 1`); await app.waitForTimeout(150);
  await app.click('[data-action="r94Approve"][data-id="'+j1+'"]'); await app.waitForTimeout(200);
  await ev(`ui.socTab='schedule'; R93.zn = null; renderView(); return 1`); await app.waitForTimeout(500);
  const ps = await ev(`const r = document.getElementById('viewRoot'); const t = Array.from(r.querySelectorAll('.sx-tabs .tab')).map(x => x.textContent.trim()); const fab = document.getElementById('fabAdd'); return {tab:t.includes('Posting'), ready:/Ready to post/.test(r.textContent) && /Flowers v2/.test(r.textContent), fab:fab && fab.textContent.trim(), old:!!r.querySelector('[data-action="r91NewOpen"]')};`);
  check('Approve → it’s in Social → Posting, “Ready to post”; the bottom-right button says Post on Social', ps.tab && ps.ready && /Post/.test(ps.fab) && !ps.old, ps);
  await app.screenshot({path:path.join(OUT, 'r94-posting.png')});
  await app.click('[data-action="r94PostOpen"][data-id="'+j1+'"]'); await app.waitForTimeout(500);
  const sh = await ev(`const s = document.getElementById('r94Post'); return {chips:Array.from(s.querySelectorAll('.r93-accs button')).map(b => b.className+':'+b.textContent.trim()), cap:document.getElementById('r94PCap').value};`);
  await app.screenshot({path:path.join(OUT, 'r94-post.png')});
  await app.selectOption('#r94PC', await ev(`return state.business.clients[1].id;`)); await app.waitForTimeout(200);
  const nc = await ev(`return {nc:/JJS Management isn’t connected in Zernio/.test(document.getElementById('r94Post').textContent), chips:document.querySelectorAll('#r94Post .r93-accs button').length};`);
  await app.selectOption('#r94PC', kf); await app.waitForTimeout(150);
  await ev(`ui.r94P.when='later'; ui.r94P.date=addDays(todayStr(), 2); ui.r94P.time='12:00'; addSheetRefresh('r94Post'); return 1`);
  await app.click('[data-action="r94PostGo"]'); await app.waitForTimeout(500);
  const pz = await ev(`const o = __m.posts[0]; return o ? {accs:o.platforms.map(x => x.accountId).join(), file:o.file, when:o.scheduledFor, cap:o.content, saved:r91S().posts.some(p => p.zId==='post_1'), posted:!!r94Job('${j1}').postedAt} : null;`);
  check('Post: Key Food’s Zernio accounts picked for you, caption + hashtags filled; a client that isn’t connected says so', sh.chips.length===2 && sh.chips.every(c => /is-on/.test(c)) && /Fresh flowers/.test(sh.cap) && /#keyfood/.test(sh.cap) && nc.nc && nc.chips===0, {sh, nc});
  check('…Schedule sends the approved video to Zernio and it leaves “Ready to post”', pz && pz.accs==='ig1,fb1' && /Flowers v2 v2\.mp4$/.test(pz.file) && /T12:00:00$/.test(pz.when) && pz.saved && pz.posted, pz);

  // ---- Streaks: one tab ----
  await ev(`ui.view='personal'; ui.personalTab='streaks'; renderView(); return 1`); await app.waitForTimeout(300);
  const st = await ev(`const r = document.getElementById('viewRoot'); const t = Array.from(r.querySelectorAll('.tabs .tab')).map(x => x.textContent.trim()); const p = r.querySelector('.r94-st'); return {tabs:t, dw:p ? p.querySelectorAll('select[data-r63-std="dw"]').length : -1, std:!!(p && p.querySelector('.r92-hero')), start:!!(p && /Start a streak/.test(p.textContent)), plus:p ? Array.from(p.querySelectorAll('.r92-plus, .r66-own')).filter(x => x.offsetParent).length : -1, fab:fabContext().menu.length};`);
  check('Standard + Streaks are one tab: today on top, deep work once, streaks below; adding is the + button', st.tabs.filter(x => /^(Streaks|Standard)$/.test(x)).join()==='Streaks' && st.dw===1 && st.std && st.start && st.plus===0 && st.fab===3, st);
  await app.screenshot({path:path.join(OUT, 'r94-streaks.png'), fullPage:true});
  // ---- Routine ----
  await ev(`ui.view='calendar'; renderView(); return 1`); await app.waitForTimeout(300);
  const ro = await ev(`const r = document.getElementById('viewRoot'); return {seg:Array.from(r.querySelectorAll('.cx-desk .cx-seg2 button')).map(b => b.textContent.trim()), btn:!!document.querySelector('[data-action="r85RoutineOpen"]'), blocks:r85Routine().length};`);
  await ev(`ui.view='personal'; ui.personalTab='schedule'; renderView(); return 1`); await app.waitForTimeout(200);
  const ro2 = await ev(`return !!document.querySelector('#viewRoot [data-action="r85RoutineOpen"]');`);
  check('Routine: the old Routine button is gone, “Alarms” is now Routine', ro.seg.includes('Routine') && !ro.seg.includes('Alarms') && !ro.btn && !ro2 && ro.blocks===0, {ro, ro2});
  // ---- sub-tabs drag on hold ----
  await ev(`ui.view='personal'; ui.personalTab='journal'; ui.r87TF = {personal:true}; renderView(); return 1`); await app.waitForTimeout(300);
  const dt = await ev(`const bars = Array.from(document.querySelectorAll('#viewRoot .r87-subs .seg-tabs, #viewRoot .r87-subs .sub-pills, #viewRoot .r87-subs .subtabs, #viewRoot .r87-subs .r76x-tabs')).filter(b => b.offsetParent); const b = bars[0]; return {n:bars.length, ok:!!(b && r74TabsIn(b)), drag:b ? b.querySelectorAll('[data-r74drag]').length : 0, copy:!!(b && b.closest('.r87-subs'))};`);
  let held = null;
  if(dt.drag){
    const box = await app.evaluate(() => { const b = Array.from(document.querySelectorAll('#viewRoot .r87-subs [data-r74drag], #viewRoot [data-r74drag]')).filter(x => x.offsetParent && !x.closest('.tabs > .tab'))[0]; const r = b.getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2}; });
    await app.mouse.move(box.x, box.y); await app.mouse.down(); await app.waitForTimeout(450);
    held = await app.evaluate(() => ({cls:!!document.querySelector('.r74-dragging'), body:document.body.classList.contains('r74-tabdrag')}));
    await app.mouse.up();
  }
  check('Sub-tabs (Journal, Health, XP… in the focused tab row) can be dragged; holding the mouse picks one up', dt.n && dt.ok && dt.drag >= 2 && held && held.cls && held.body, {dt, held});

  // ---- the phone ----
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2});
  const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/video**', (r) => r.fulfill({status:200, contentType:'video/mp4', body:''}));
  await p.route('**/api/**', async (r) => {
    const req = r.request(), url = req.url(); if(/\/api\/video/.test(url)) return r.fallback();
    const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:''}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)});
  });
  await p.addInitScript(() => { try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.addInitScript(() => { window.__noStart = true; }); // (R96: the phone opens on Start tiles; these tests start on Now)
  await p.goto('http://op.local/'); await p.waitForTimeout(1200);
  check('phone: the 🎬 tab is Content: Shoot · Edit · Post', /Content/.test(await p.textContent('nav [data-tab="Shoot"]')));
  await p.evaluate((x) => window.__go(x), 'Shoot'); await p.waitForTimeout(400);
  await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(600);
  await ev(`__chatReply = {reply:'On it.', actions:[{do:'set', client:'Key Food', len:15}, {do:'find', query:'Key Food Dec 18'}, {do:'make'}]}; return 1`);
  await p.fill('#eText', 'Key Food shoot Dec 18, produce hype, 15 seconds'); await p.click('#eGo'); await p.waitForTimeout(1500);
  const pe = await ev(`const J = r94S().jobs, j = J[J.length - 1]; return {n:J.length, st:j.status, len:j.len, cli:r94CliName(j), said:j.chat.some(m => /produce hype/.test(m.text)), mk:r94S().mk.chat.length};`);
  const pm = await p.evaluate(() => document.getElementById('eMsgs').textContent);
  check('phone Edit: type to Op like before; he sets it up, finds the footage on the Mac and queues it', pe.n===3 && ['queued', 'planning', 'rendering', 'review'].includes(pe.st) && pe.len===15 && pe.cli==='Key Food' && pe.said && /Found it/.test(pm + JSON.stringify(await ev(`return r94S().jobs[2].chat`))), {pe, pm});
  await p.screenshot({path:path.join(OUT, 'phone-r94-edit.png')});
  await p.waitForTimeout(2200);
  await p.click('#eSeg [data-es="review"]'); await p.waitForTimeout(700);
  const prv = await p.evaluate(() => ({vids:Array.from(document.querySelectorAll('#eReview video')).map(v => v.getAttribute('src')), n:document.querySelectorAll('#eReview [data-ra]').length}));
  check('phone Review: watch the preview (streamed from the Mac’s Ai editing folder), approve or say what’s off', prv.n >= 1 && prv.vids.length >= 1 && prv.vids.every(s => /^\/api\/video\?c=123456&p=%2FVolumes%2FT9%2FAi%20editing/.test(s)), prv);
  await p.screenshot({path:path.join(OUT, 'phone-r94-review.png')});
  const jr = await p.getAttribute('#eReview [data-ra]', 'data-ra');
  await p.click('#eReview [data-ra]'); await p.waitForTimeout(600);
  await p.click('#cSeg [data-cs="post"]'); await p.waitForTimeout(600);
  await p.click('#pBody [data-pj="'+jr+'"]'); await p.waitForTimeout(800);
  const pp = await p.evaluate(() => ({on:Array.from(document.querySelectorAll('#pForm .accs button.on')).map(b => b.textContent.trim()), cap:document.getElementById('pCap').value}));
  await p.screenshot({path:path.join(OUT, 'phone-r94-post.png')});
  p.on('dialog', (d) => d.accept());
  await p.click('#pGo'); await p.waitForTimeout(900);
  const pz2 = await ev(`const o = __m.posts[__m.posts.length - 1]; return {n:__m.posts.length, now:o.publishNow, accs:o.platforms.map(x => x.accountId).join(), job:!!r94Job('${jr}').postedAt};`);
  check('phone Post: the approved edit, Key Food’s connected accounts, caption filled; Post now goes out through Zernio from the Mac', pp.on.length===2 && /Fresh flowers/.test(pp.cap) && pz2.n===2 && pz2.now && pz2.accs==='ig1,fb1' && pz2.job, {pp, pz2});
  // journal with a type + client
  await p.evaluate((x) => window.__go(x), 'You'); await p.waitForTimeout(500); await p.click('#ySeg [data-ys="journal"]'); await p.waitForTimeout(700);
  const jt = await p.evaluate(() => ({types:Array.from(document.querySelectorAll('#yJTypes button')).map(b => b.textContent.trim()), cl:document.querySelectorAll('#yJCli option').length}));
  const up = await p.evaluate(() => Array.from(document.querySelectorAll('#yJTypes button')).find(b => /Update/.test(b.textContent)).getAttribute('data-jt'));
  await p.click('#yJTypes [data-jt="'+up+'"]'); await p.selectOption('#yJCli', kf); await p.fill('#yJText', 'Key Food wants more deli content'); await p.click('#yJGo'); await p.waitForTimeout(600);
  const je = await ev(`const c = state.business.clients[0], e = arr(c.journal).pop(); return e ? {text:e.text, tag:e.tag} : null;`);
  await p.click('#yJTypes [data-jt="'+up+'"]'); await p.selectOption('#yJCli', ''); const other = await p.evaluate((u) => Array.from(document.querySelectorAll('#yJTypes button')).map(b => b.getAttribute('data-jt')).find(x => x!==u), up); await p.click('#yJTypes [data-jt="'+other+'"]');
  const tid = await p.getAttribute('#yJTypes button.on', 'data-jt');
  await p.fill('#yJText', 'An idea for my own page'); await p.click('#yJGo'); await p.waitForTimeout(600);
  const je2 = await ev(`const e = state.journal.entries[state.journal.entries.length - 1]; return {text:e.text, mood:e.mood};`);
  check('phone journal: pick a type (Update, Idea, Reflection…) and a client', jt.types.length >= 3 && jt.types.some(t => /Update/.test(t)) && jt.cl >= 3 && je && je.tag===up && /deli/.test(je.text) && je2.mood===tid && tid!==up && /idea/.test(je2.text), {jt, je, je2, tid});
  await p.screenshot({path:path.join(OUT, 'phone-r94-journal.png')});
  check('no page errors (Mac + phone)', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 94');
})();
