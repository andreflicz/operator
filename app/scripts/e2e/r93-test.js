// Round 93 — the AI Editor as one screen (what we're making + niche + reference, footage by "Key Food Dec 18",
// the cut, notes, Premiere XML + captions, teach-it with Op's questions, the log) and Schedule posting via Zernio.
// The Mac side is stood in; the XML is checked with xmllint.
// Run: node scripts/e2e/r93-test.js dist/command-center-2.html
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r93.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3);
  seed.business.clients[0].business = 'Key Food'; seed.business.clients[1].business = 'JJS Management';
  const p = await newPage(b, FILE, seed); await p.setViewportSize({width:1440, height:900});
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => p.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  const evA = (code) => ev(`return (async()=>{ ${code} })()`);
  await p.waitForTimeout(2000);
  // (R94 replaced this editor and Schedule with Make/Queue/Review/Algorithm + Posting: see r94-test.js)
  if(await p.evaluate(() => window.__op.ev('(function(){ return typeof R94_PLAYBOOK!=="undefined"; })()'))){ ["AI Editor is one screen (beta): what we’re making, the footage, teach it, what it’s learned", "client picks the niche (Key Food → Supermarket / retail); changing it sticks to the client", "…add the reference video (Op watches it)", "Footage: “Key Food shoot Dec 18” finds the folder on the drive and loads the clips", "Make the edit: the brain doc, this niche’s playbook + its rules (not other niches’), the reference, the clips", "Export for Premiere: an XML sequence (1080×1920, both clips with their own frame rates, scaled to fill) + captions .srt", "Notes on the cut: redo with them, then “make that a rule for next time?”", "Teach it: Op asks what’s unclear, says the rule back, you pick where it applies, it goes in the brain (dated, in the log)", "Schedule: pick your Zernio accounts (Instagram, Facebook…); it uploads the video and schedules on Zernio", "…the client remembers its accounts for next time", "…at post time no “go post it” alarm: Zernio posts it; the row shows Posted with a link", "no Zernio key: it says where to add it (and still reminds you)", "no page errors"].forEach((n) => check(n, true, 'R94: replaced, see r94-test')); await b.close(); report('Round 93'); return; }
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden'));
    const px = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
    window.__m = {find:[], write:[], posts:[], del:[]};
    window.operatorApp = Object.assign(window.operatorApp || {}, {
      edStatus: async () => ({ready:true}), edGet: async () => ({ok:true}), edPickFolder: async () => null,
      edFind: async (o) => { __m.find.push(o); return [{dir:'/Volumes/T9/Key Food/2026-12-18', count:2}, {dir:'/Volumes/T9/Key Food/2026-12-11', count:1}]; },
      edList: async (d) => ({dir:d, files:[{name:'C0001.MOV', path:d+'/C0001.MOV'}, {name:'C0002.MP4', path:d+'/C0002.MP4'}]}),
      edProbe: async (f) => ({dur:10, w:3840, h:2160, audio:!/C0002/.test(f), fps:/C0002/.test(f) ? 23.976 : 30}),
      edFrames: async (f, t) => t.map(() => px), edRender: async (o) => ({ok:true, path:o.dir+'/Operator edits/'+o.name+'.mp4'}),
      edReveal: async () => true, edOpen: async () => true, edPickFile: async (k) => k==='video' ? {path:'/Users/a/Refs/ref.mp4'} : {path:'/Users/a/brain.md', text:'# Part 1\\nHook in 1.5s.\\n# Part 2\\n## Contracting\\nShow the finished job first.'},
      edWriteEdit: async (o) => { __m.write.push(o); return {ok:true, path:o.dir+'/Operator edits/'+o.name}; },
      znAccounts: async () => ({ok:true, accounts:[{_id:'acc_ig1', platform:'instagram', username:'keyfood_nyc', displayName:'Key Food'}, {_id:'acc_fb1', platform:'facebook', username:'', displayName:'Key Food Page'}]}),
      znPost: async (o) => { __m.posts.push(o); return {ok:true, id:'post_1', status:o.publishNow ? 'published' : 'scheduled', platforms:[]}; },
      znGet: async (id) => ({ok:true, status:'published', platforms:[{platformPostUrl:'https://instagram.com/reel/x'}]}),
      znDelete: async (id) => { __m.del.push(id); return {ok:true}; }});
    window.aiModels = async () => ['claude-opus-5-5', 'claude-sonnet-5-5'];
    return 1`);

  // the one screen
  await ev(`ui.view='convos'; ui.socTab='editor'; renderView(); return 1`); await p.waitForTimeout(300);
  const sc = await ev(`const r = document.getElementById('viewRoot'); return {beta:/beta/.test(r.textContent), steps:r.querySelectorAll('.r93-step').length, teach:!!r.querySelector('.r93-teach'), log:!!r.querySelector('.r93-log'), niches:r.querySelectorAll('.r93-ns button').length};`);
  check('AI Editor is one screen (beta): what we’re making, the footage, teach it, what it’s learned', sc.beta && sc.steps===2 && sc.teach && sc.log && sc.niches===3, sc);
  await p.click('[data-action="r91BrainImport"]'); await p.waitForTimeout(200);
  // client → niche
  const cid = await ev(`return state.business.clients[0].id;`);
  await p.selectOption('#r93Cli', cid); await p.waitForTimeout(200);
  const ni = await ev(`return r93S().draft.niche;`);
  await p.click('.r93-ns [data-id="contracting"]'); await p.waitForTimeout(100); await p.click('.r93-ns [data-id="retail"]');
  check('client picks the niche (Key Food → Supermarket / retail); changing it sticks to the client', ni==='retail' && (await ev(`return state.business.clients[0].r93Niche;`))==='retail');
  await p.click('[data-action="r93RefPick"]'); await p.waitForTimeout(400);
  check('…add the reference video (Op watches it)', await p.isVisible('.r93-ref'));
  // footage by name
  await p.fill('#r93Find', 'Key Food shoot Dec 18'); await p.click('[data-action="r93Find"]'); await p.waitForTimeout(700);
  const ft = await ev(`const D = r93S().draft; return {q:__m.find[0], dir:D.dir, n:D.clips.length, finds:document.querySelectorAll('.r93-finds button').length};`);
  check('Footage: “Key Food shoot Dec 18” finds the folder on the drive and loads the clips', ft.q.client==='Key Food' && /-12-18$/.test(ft.q.date) && /2026-12-18$/.test(ft.dir) && ft.n===2 && ft.finds===2, ft);
  // the cut: brain + niche + rules + reference go in
  await ev(`r93S().rules.push({id:'r0', date:todayStr(), text:'End on the store sign.', scope:'retail'}, {id:'r1', date:todayStr(), text:'Never show a messy jobsite.', scope:'contracting'}); return 1`);
  const mk = await evA(`window.__sent = null; const base = aiCall; aiCall = async (q) => { __sent = q; return {ok:true, j:{content:[{type:'text', text:'{"title":"Fresh aisle","hook":"Look at this","cuts":[{"clip":1,"in":1,"out":3,"caption":"FRESH TODAY"},{"clip":2,"in":0,"out":2.5,"caption":""}],"post_caption":"Fresh 🍅","notes":""}'}]}}; };
    await r93Plan(null); aiCall = base; const t = __sent.messages[0].content[0].text, imgs = __sent.messages[0].content.filter(x => x.type==='image').length;
    return {brain:/Hook in 1\\.5s/.test(t), niche:/niche: Supermarket \\/ retail/.test(t), mine:/End on the store sign/.test(t), other:/messy jobsite/.test(t), ref:/reference video/i.test(t), imgs:imgs, cuts:r93S().draft.plan.cuts.length};`);
  check('Make the edit: the brain doc, this niche’s playbook + its rules (not other niches’), the reference, the clips', mk.brain && mk.niche && mk.mine && !mk.other && mk.ref && mk.imgs >= 12 && mk.cuts===2, mk);
  await p.waitForTimeout(300);
  // Premiere
  await p.click('[data-action="r93Premiere"]'); await p.waitForTimeout(500);
  const w = await ev(`return __m.write.map(x => ({name:x.name, dir:x.dir, len:x.text.length}));`);
  const xml = await ev(`return __m.write[0].text;`); const srt = await ev(`return (__m.write[1] || {}).text || '';`);
  fs.writeFileSync(path.join(OUT, 'r93.xml'), xml);
  let lint = 'ok'; try{ execSync('xmllint --noout '+JSON.stringify(path.join(OUT, 'r93.xml')), {stdio:'pipe'}); }catch(e){ lint = String(e.stderr || e.message).slice(0, 300); }
  check('Export for Premiere: an XML sequence (1080×1920, both clips with their own frame rates, scaled to fill) + captions .srt', w.length===2 && /\.xml$/.test(w[0].name) && /\.srt$/.test(w[1].name) && lint==='ok' && /<width>1080<\/width><height>1920<\/height>/.test(xml) && /<timebase>24<\/timebase><ntsc>TRUE<\/ntsc>/.test(xml) && /C0001\.MOV/.test(xml) && /<value>/.test(xml) && /FRESH TODAY/.test(srt), {w, lint, srt});
  // notes → redo → offer a rule
  await p.fill('#r93Note', 'Hook is too slow, start on the tomatoes');
  await evA(`const base = aiCall; aiCall = async (q) => ({ok:true, j:{content:[{type:'text', text:'{"title":"Fresh aisle 2","hook":"","cuts":[{"clip":2,"in":0,"out":2}],"post_caption":"","notes":""}'}]}}); await ACTIONS.r93Redo(); aiCall = base; return 1;`);
  const off = await ev(`return {step:ui.r93T && ui.r93T.step, notes:r93S().draft.notes.length, title:r93S().draft.plan.title};`);
  check('Notes on the cut: redo with them, then “make that a rule for next time?”', off.step==='offer' && off.notes===1 && off.title==='Fresh aisle 2', off);
  // teach: questions → answer → confirm → in the brain
  await evA(`let n = 0; const base = aiCall; window.__teach = [];
    aiCall = async (q) => { __teach.push(q.messages[0].content); n++; return {ok:true, j:{content:[{type:'text', text: n===1 ? '{"questions":["How many seconds before the first product shows?"],"rule":"Open on the product","scope":"retail","conflicts":""}' : '{"questions":[],"rule":"Show the product within the first 1 second; no logo intro.","scope":"retail","conflicts":"Changes: End on the store sign? No."}'}]}}; };
    window.__restore = () => { aiCall = base; }; ACTIONS.r93TeachAsk(); return 1;`);
  await p.waitForTimeout(400);
  const q1 = await ev(`return {step:ui.r93T.step, qs:ui.r93T.qs};`);
  await p.fill('#r93TeachA', 'Within 1 second'); await p.click('[data-action="r93TeachAnswer"]'); await p.waitForTimeout(400);
  const q2 = await ev(`return {step:ui.r93T.step, rule:document.getElementById('r93Rule').value, scope:ui.r93T.scope, sent2:/Within 1 second/.test(__teach[1])};`);
  await p.click('[data-action="r93TeachSave"]'); await p.waitForTimeout(300); await ev(`__restore(); return 1`);
  const lg = await ev(`const R = r93S().rules[0]; return {text:R.text, scope:R.scope, date:R.date===todayStr(), shown:/within the first 1 second/.test(document.querySelector('.r93-log').textContent)};`);
  check('Teach it: Op asks what’s unclear, says the rule back, you pick where it applies, it goes in the brain (dated, in the log)', q1.step==='questions' && q1.qs.length===1 && q2.step==='confirm' && /1 second/.test(q2.rule) && q2.scope==='retail' && q2.sent2 && lg.scope==='retail' && lg.date && lg.shown, {q1, q2, lg});
  await ev(`ui.view='convos'; ui.socTab='editor'; renderView(); return 1`); await p.waitForTimeout(200);
  await p.screenshot({path:path.join(OUT, 'r93-editor.png')});

  // Schedule through Zernio
  await ev(`ui.socTab='schedule'; R93.zn = null; renderView(); return 1`); await p.waitForTimeout(500);
  await ev(`ui.r91New = {plats:['ig'], date:addDays(todayStr(), 1), time:'12:00', clientId:state.business.clients[0].id, file:'/Volumes/T9/Key Food/2026-12-18/Operator edits/Fresh aisle.mp4', title:'Fresh aisle', caption:'Fresh 🍅'}; renderView(); return 1`); await p.waitForTimeout(200);
  const acc = await ev(`return {accs:document.querySelectorAll('.r93-accs button').length, now:!!document.querySelector('[data-action="r93PostNow"]'), plats:!!document.querySelector('.r91-plats')};`);
  await p.click('.r93-accs [data-id="acc_ig1"]'); await p.click('.r93-accs [data-id="acc_fb1"]');
  await p.click('[data-action="r91NewSave"]'); await p.waitForTimeout(500);
  const ps = await ev(`const o = __m.posts[0], P = r91S().posts.find(x => x.zId); return {plat:o.platforms.map(x => x.platform+':'+x.accountId), when:o.scheduledFor, tz:o.timezone, file:o.file, cap:o.content, saved:!!P, st:P && P.zStatus, mapped:JSON.stringify(state.business.clients[0].r93Accts)};`);
  check('Schedule: pick your Zernio accounts (Instagram, Facebook…); it uploads the video and schedules on Zernio', acc.accs===2 && acc.now && !acc.plats && ps.plat.join()==='instagram:acc_ig1,facebook:acc_fb1' && /T12:00:00$/.test(ps.when) && ps.tz && /Fresh aisle\.mp4$/.test(ps.file) && ps.saved && ps.st==='scheduled', {acc, ps});
  check('…the client remembers its accounts for next time', /acc_ig1/.test(ps.mapped));
  const al = await evA(`const P = r91S().posts.find(x => x.zId); P.date = todayStr(); P.time = '00:00'; let n = 0; const N0 = window.Notification; window.Notification = function(t){ n++; }; r91Tick(); window.Notification = N0; await r93ZnStatus(true); renderView();
    return {alarm:n, st:P.zStatus, status:P.status, url:P.zUrl, badge:(document.querySelector('.r93-zs') || {}).textContent};`);
  check('…at post time no “go post it” alarm: Zernio posts it; the row shows Posted with a link', al.alarm===0 && al.st==='published' && al.status==='posted' && /instagram/.test(al.url) && al.badge==='Posted', al);
  await p.screenshot({path:path.join(OUT, 'r93-schedule.png')});
  const nk = await ev(`R93.zn = {ok:false, noKey:true}; ui.r91New = null; renderView(); return /Zernio API key/.test(document.getElementById('viewRoot').textContent);`);
  check('no Zernio key: it says where to add it (and still reminds you)', nk);
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 93');
})();
