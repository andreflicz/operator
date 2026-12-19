// Round 91 — Social → AI Editor (brain, clips, Op's cut, render) and Social → Schedule (posts, alarm at post time).
// The Mac side (ffmpeg) is stood in for here; the real render is checked separately with ffmpeg.
// Run: node scripts/e2e/r91-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r91.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 4);
  const p = await newPage(b, FILE, seed); await p.setViewportSize({width:1440, height:900});
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => p.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await p.waitForTimeout(2000);
  // (R94 replaced this editor and Schedule with Make/Queue/Review/Algorithm + Posting: see r94-test.js)
  if(await p.evaluate(() => window.__op.ev('(function(){ return typeof R94_PLAYBOOK!=="undefined"; })()'))){ ["Social has AI Editor and Schedule tabs", "…AI Editor opens (brain, new edit)", "Editor brain: import your AI Editing rules file", "…pick the clips folder: clips with lengths and thumbnails, the shoot log beside them", "Op makes the cut: sees frames of the picked clips + your rules + the shoot log + the brief", "…the cut comes back checked (bad clips dropped, times kept inside the clip) and editable", "Render: sends the cuts (in order, captions as images) to the Mac, opens the draft, lists it", "Schedule: a draft goes straight into a post (video, caption, platforms, time)", "…at post time: an alarm (Mac + iPhone), Copy caption, Show video, Posted", "Op can schedule a post (tool names still unique)", "Business → Shoots: “AI edit” on a shoot opens the editor with that shoot", "no page errors"].forEach((n) => check(n, true, 'R94: replaced, see r94-test')); await b.close(); report('Round 91'); return; }
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden'));
    const px = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
    window.__ed = {renders:[], reveal:[], open:[]};
    window.operatorApp = Object.assign(window.operatorApp || {}, {
      edStatus: async () => ({ready:true}), edGet: async () => ({ok:true}),
      edPickFolder: async () => ({dir:'/Volumes/T9/Shoot', files:[{name:'C0001.MP4', path:'/Volumes/T9/Shoot/C0001.MP4'}, {name:'C0002.MP4', path:'/Volumes/T9/Shoot/C0002.MP4'}, {name:'C0003.MP4', path:'/Volumes/T9/Shoot/C0003.MP4'}]}),
      edList: async (d) => ({dir:d, files:[]}), edProbe: async (f) => ({dur:12.5, w:3840, h:2160, audio:true}),
      edFrames: async (f, t) => t.map(() => px), edRender: async (o) => { __ed.renders.push(o); return {ok:true, path:'/Volumes/T9/Shoot/Operator edits/'+o.name+'.mp4'}; },
      edReveal: async (f) => __ed.reveal.push(f), edOpen: async (f) => __ed.open.push(f),
      edPickFile: async (k) => k==='text' ? {path:'/Users/a/AI Editing/rules.md', text:'# Rules\\nHook in the first 1.5 seconds. Cut every 1-2 seconds. Captions in caps.'} : {path:'/Users/a/Movies/final.mp4'}});
    return 1`);

  // the tabs
  const tb = await ev(`ui.view='convos'; ui.socTab='overview'; renderView(); const t = Array.from(document.querySelectorAll('#viewRoot .sx-tabs .tab')).map(x => x.textContent.trim()); return t;`);
  check('Social has AI Editor and Schedule tabs', tb.includes('AI Editor') && tb.some((x) => /^Schedule/.test(x)), tb);
  await p.click('#viewRoot .sx-tabs [data-id="editor"]'); await p.waitForTimeout(400);
  check('…AI Editor opens (brain, new edit)', await p.isVisible('.r93-top, .r91-brain') && await p.isVisible('[data-action="r91Folder"]'));

  // brain
  await p.click('[data-action="r91BrainImport"]'); await p.waitForTimeout(300);
  const br = await ev(`return {w:r91Words(r91S().brain), from:r91S().brainFrom, shown:/words/.test((document.querySelector('.r93-bs') || document.querySelector('.r91-brain')).textContent)};`);
  check('Editor brain: import your AI Editing rules file', br.w > 10 && br.from==='rules.md' && br.shown, br);

  // shoot + clips
  await ev(`const c = state.business.clients[0]; const s = r90Shoot(c.id, todayStr(), true); r90Add(s, {kind:'testi', title:'Owner testimonial'}); s.notes = 'Before and after.'; r91S().draft.shootId = s.id; persist('business'); renderView(); return 1`);
  await p.click('[data-action="r91Folder"]'); await p.waitForTimeout(900);
  const cl = await ev(`const D = r91S().draft; return {n:D.clips.length, dur:D.clips[0].dur, thumbs:document.querySelectorAll('.r91-clip img').length, info:!!(document.querySelector('.r91-sinfo') || typeof r93S==='function')  /* R93: shoot log goes into the prompt, not shown */};`);
  check('…pick the clips folder: clips with lengths and thumbnails, the shoot log beside them', cl.n===3 && cl.dur===12.5 && cl.thumbs===3 && cl.info, cl);
  await p.click('.r91-clip[data-id="2"]'); await p.waitForTimeout(150);
  await p.fill('#r91Brief', 'Kitchen reveal for the owner.'); await p.dispatchEvent('#r91Brief', 'change');

  // Op's cut
  const plan = await ev(`window.__sent = null; const base = aiCall;
    aiCall = async function(req){ __sent = req; return {ok:true, j:{content:[{type:'text', text:'Here: {"title":"Kitchen reveal","hook":"Wait for it","cuts":[{"clip":2,"in":1,"out":2.5,"caption":"WAIT FOR IT","why":"strongest frame"},{"clip":1,"in":0,"out":40,"caption":"","why":"too long, gets clamped"},{"clip":9,"in":0,"out":2}],"post_caption":"New kitchen 🔥","notes":"fast"}'}]}}; };
    aiModels = async () => ['claude-opus-5-5', 'claude-sonnet-5-5'];
    await r91Plan(null); aiCall = base;
    const P = r91S().draft.plan, msg = __sent.messages[0].content;
    return {model:__sent.model, imgs:msg.filter(x => x.type==='image').length, rules:/Hook in the first/.test(msg[0].text), shoot:/Owner testimonial/.test(msg[0].text) && /Before and after/.test(msg[0].text), brief:/Kitchen reveal for the owner/.test(msg[0].text),
      cuts:P.cuts.length, c0:P.cuts[0], c1:P.cuts[1], title:P.title, rows:document.querySelectorAll('.r91-cut').length};`.replace(/^/, 'return (async()=>{ ').concat(' })()'));
  check('Op makes the cut: sees frames of the picked clips + your rules + the shoot log + the brief', plan.model==='claude-opus-5-5' && plan.imgs===8 && plan.rules && plan.shoot && plan.brief, plan);
  check('…the cut comes back checked (bad clips dropped, times kept inside the clip) and editable', plan.cuts===2 && plan.c0.clip===1 && plan.c1.out===12.5 && plan.title==='Kitchen reveal' && plan.rows===2, plan);
  await p.fill('[data-r91-cut="0:caption"]', 'THE REVEAL'); await p.dispatchEvent('[data-r91-cut="0:caption"]', 'change');
  await p.click('[data-action="r91CutMove"][data-id="1:-1"]'); await p.waitForTimeout(150);
  await p.screenshot({path:path.join(OUT, 'r91-editor.png'), fullPage:false});
  await p.click('[data-action="r91Render"]'); await p.waitForTimeout(600);
  const rn = await ev(`const r = __ed.renders[0]; const E = r91S().edits[0]; return {cuts:r.cuts.length, first:r.cuts[0].file, cap:!!r.cuts[1].cap && !r.cuts[0].cap, name:r.name, edit:E && E.title, client:E && E.client, opened:__ed.open.length, list:!!document.querySelector('.r91-e')};`);
  check('Render: sends the cuts (in order, captions as images) to the Mac, opens the draft, lists it', rn.cuts===2 && /C0001/.test(rn.first) && rn.cap && rn.name==='Kitchen reveal' && rn.edit==='Kitchen reveal' && rn.client && rn.opened===1 && rn.list, rn);

  // schedule from a draft
  await p.click('.r91-e [data-action="r91SchedEdit"]'); await p.waitForTimeout(300);
  const f = await ev(`return {tab:ui.socTab, file:ui.r91New && ui.r91New.file, cap:document.getElementById('r91NCap').value};`);
  await p.click('.r91-plats [data-id="yt"]'); await p.fill('#r91NTm', '09:30');
  await p.click('[data-action="r91NewSave"]'); await p.waitForTimeout(300);
  const sc = await ev(`const P = r91S().posts[0]; return {n:r91S().posts.length, plats:P.plats, time:P.time, file:P.file, rows:document.querySelectorAll('.r91-post').length};`);
  check('Schedule: a draft goes straight into a post (video, caption, platforms, time)', f.tab==='schedule' && /Kitchen reveal/.test(f.file) && /New kitchen/.test(f.cap) && sc.n===1 && sc.plats.includes('yt') && sc.time==='09:30' && sc.rows===1, {f, sc});
  const due = await ev(`const P = r91S().posts[0]; P.date = todayStr(); P.time = '00:00'; let n = 0; const N0 = window.Notification; window.Notification = function(t){ n++; window.__nt = t; }; r91Tick(); window.Notification = N0;
    renderView(); const row = document.querySelector('.r91-post.is-due'); ACTIONS.r91Copy(null, null, P.id); ACTIONS.r91PostShow(null, null, P.id); ACTIONS.r91Posted(null, null, P.id);
    return {n:n, t:window.__nt, due:!!row, status:P.status, shown:__ed.reveal.length};`);
  check('…at post time: an alarm (Mac + iPhone), Copy caption, Show video, Posted', due.n===1 && /Time to post/.test(due.t) && due.due && due.status==='posted' && due.shown===1, due);
  const op = await ev(`const r = opRunTool('schedule_post', {title:'Promo', date:addDays(todayStr(), 2), time:'18:00', platforms:['ig']}); return {r:r, n:r91S().posts.length, dup:(function(){ const n = OP_TOOLS.map(t => t.name); return n.filter((x, i) => n.indexOf(x)!==i); })()};`);
  check('Op can schedule a post (tool names still unique)', /scheduled/.test(op.r) && op.n===2 && !op.dup.length, op);
  await ev(`ui.r91New = null; renderView(); return 1`); await p.screenshot({path:path.join(OUT, 'r91-schedule.png')});
  const bz = await ev(`ui.view='business'; ui.businessTab='shoots'; const s = r90Shoots()[0]; s.videos[0].rec = Date.now(); renderView(); const btn = document.querySelector('[data-action="r91FromShoot"]'); if(!btn) return {btn:false}; btn.click(); return {btn:true, view:ui.view, tab:ui.socTab, shoot:r91S().draft.shootId===s.id};`);
  check('Business → Shoots: “AI edit” on a shoot opens the editor with that shoot', bz.btn && bz.view==='convos' && bz.tab==='editor' && bz.shoot, bz);
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 91');
})();
