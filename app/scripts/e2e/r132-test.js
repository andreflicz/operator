// Round 132: workers (script writer, caption writer, analyst), idle only, other computers through the phone's door.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r132.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r132-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__idle = 9999;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}), edFrames: async () => [], edLs: async () => [],
      opTaskStop: async () => 1, opTaskStopJob: async () => 1, opTask: async () => ({ok:true, text:'ok'}), edReadText: async () => null, edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]}),
      sysIdle: async () => window.__idle, phoneInfo: async () => ({on:true, code:'123456', url:'http://192.168.1.20:8940'}), opOpen: async () => ({ok:true})});
    aiModels = async () => ['claude-sonnet-5-5']; window.__ai = []; window.__say = [];
    aiCall = async (q) => { __ai.push(q); await new Promise(r => setTimeout(r, 40)); if(window.__aiFail) return {ok:false, j:{error:{message:'overloaded'}}}; const next = __say.shift(); return {ok:true, j:{content:[{type:'text', text:next || 'x'}], stop_reason:'end_turn'}}; };
    window.uiConfirm = async () => true; uiConfirm = window.uiConfirm; navigator.clipboard.writeText = async (t) => { window.__clip = t; };
    const C = state.business.clients; window.__c1 = C[0]; window.__c2 = C[1]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; C[1][k] = 'Brothers Mechanical'; }); state.business.clients = C.slice(0, 2);
    window.wait = (ms) => new Promise(r => setTimeout(r, ms));
    window.vid = function(title, o){ const j = r94NewJob(Object.assign({clientId:__c1.id, status:'done', title:title, doneAt:Date.now() - 9*86400000}, o || {})); j.versions.push({v:1, at:Date.now() - 60000, video:'/V/Ai editing/'+title+'.mp4', plan:{title:title, duration:30, cuts:[], post:{caption:'', hashtags:[]}, notes:{guesses:[], questions:[]}}}); r94S().jobs.push(j); return j; };
    window.clean = function(){ r94S().jobs.length = 0; r94S().r131 = {cli:{}, tab:''}; r94S().r132 = null; r90Shoots().length = 0; __ai.length = 0; __say.length = 0; window.__aiFail = false; window.__idle = 9999; r129S().r129A.on = false; dismissToast(); document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); };
    window.go = async function(){ ui.view = 'content'; ui.ctTab = 'workers'; renderView(); await wait(200); };
    window.scripts = (n, tag) => JSON.stringify({scripts:Array.from({length:n}, (x, i) => ({title:(tag || 'Idea')+' '+(i + 1), type:'ad', len:'30 seconds', script:['Hook '+i, 'Ask '+i], shots:['Shot']}))});
    r94Work = function(){}; clean(); return 1`);

  // ---- 1) the tab; nothing runs until switched on
  const a1 = await ev(`clean(); vid('Old one'); await go(); await r132Tick(); await wait(120);
    return {tab:[].map.call(document.querySelectorAll('.r95c-tabs .tab'), x => x.textContent.trim().replace(/\\s*\\d+$/, '')).pop(), names:[].map.call(document.querySelectorAll('.r132-w b'), x => x.textContent).join('|'), on:document.querySelectorAll('.r132-w.is-on').length, heads:[].map.call(document.querySelectorAll('.r132 h3'), x => x.textContent).join('|'), mac:document.querySelector('.r132-pc span').textContent, asked:__ai.length, q:r132S().q.length, idle:r132S().idle};`);
  check('Content → Workers: Analyst → Script writer → Editor → Copywriter (Round 136 order), all off; nothing runs by itself', a1.tab==='Workers' && a1.names==='Analyst|Script writer|Editor|Copywriter' && a1.on===0 && a1.heads==='Computers|Done lately|What’s working|Research|Daily report' && a1.mac==='Nothing switched on' && a1.asked===0 && a1.q===0 && a1.idle===true, a1);

  // ---- 2) this Mac works only when nobody is at it
  const b1 = await ev(`document.querySelector('[data-action="r132Sw"][data-id="caps"]').click(); await wait(150); window.__idle = 20; __say.push('{"caption":"Stop scrolling.\\\\nWe build it right.","hashtags":["#a"]}'); await r132Tick(); await wait(150); await go();
    const used = __ai.length, line = document.querySelector('.r132-pc span').textContent; window.__idle = 400; await r132Tick(); await wait(200); await go(); const j = r94S().jobs[0];
    return {used, line, asked:__ai.length, cap:r130Cap(j), by:j.r130 && j.r130.capBy, log:r132S().log.map(l => l.t), today:r132S().day.n, q:r132S().q.length, card:document.querySelector('.r132-w.is-on b').textContent, capLine:[].map.call(document.querySelectorAll('.r132-w > span'), x => x.textContent)[3]};`);
  check('While he is at the Mac it waits (“Waiting until you step away”)', b1.used===0 && b1.line==='Waiting until you step away', b1);
  check('After 5 minutes away the Caption writer writes the missing caption and logs it', b1.asked===1 && b1.cap==='Stop scrolling.\nWe build it right.\n\n#a' && b1.by==='op' && b1.log.indexOf('Editor → Copywriter: copy for “Old one”') >= 0 && b1.today===1 && b1.q===0 && b1.card==='Copywriter' && b1.capLine==='1 post set up for you', b1);
  const b2 = await ev(`r132S().on.caps = false; document.querySelector('[data-action="r132Sw"][data-id="scripts"]').click(); await wait(150); __say.push(scripts(5, 'JJS')); __say.push(scripts(5, 'JJS')); await r132Tick(); await wait(150); const q1 = __ai[__ai.length - 1], n1 = r131C(__c1.id).scripts.length; await r132Tick(); await wait(150);
    const n2 = r131C(__c2.id).scripts.length, q2 = __ai[__ai.length - 1]; const before = __ai.length; await r132Tick(); await wait(150);
    return {n1, n2, sys:/script writer of a small agency/.test(q1.system) && /Answer with JSON only/.test(q1.system), u1:/Client: JJS Construction/.test(q1.messages[0].content) && /Write 5 new scripts\\./.test(q1.messages[0].content), known:/They already have these[\\s\\S]*Old one/.test(q1.messages[0].content), dupe:r131C(__c2.id).scripts.map(x => x.title).join(), more:__ai.length - before, log:r132S().log.slice(0, 2).map(l => l.t)};`);
  check('The Script writer fills each client to 5 drafts, told what they already have, then stops', b2.n1===5 && b2.n2===5 && b2.sys && b2.u1 && b2.known && b2.more===0 && /wrote 5 scripts for Brothers Mechanical/.test(b2.log[0]), b2);
  const b3 = await ev(`r132S().on.scripts = false; __say.push('Batusha has 12 ready.\\nDo today:\\n1. Post two.'); document.querySelector('[data-action="r132Now"]').click(); await wait(300); await go(); const q = __ai[__ai.length - 1];
    return {note:(document.querySelector('.r132-note') || {}).textContent, sys:/operations analyst/.test(q.system), dig:/JJS Construction: 1 videos ready to post \\(oldest waiting 9 days\\)/.test(q.messages[0].content) && /scripts: 5 drafts/.test(q.messages[0].content) && /not connected to the app/.test(q.messages[0].content), raw:q.messages[0].content.slice(0, 700)};`); await shot('workers');
  check('The Analyst writes today’s note from the app’s own numbers (and is told ads aren’t connected)', b3.note==='Batusha has 12 ready.\nDo today:\n1. Post two.' && b3.sys && b3.dig, b3);
  const b4 = await ev(`clean(); vid('Fails'); r132S().on.caps = true; window.__aiFail = true; await r132Tick(); await wait(100); await r132Tick(); await wait(100); const tries = __ai.length; await r132Tick(); await wait(100); await r132Tick(); await wait(100);
    return {tries, after:__ai.length, log:r132S().log.map(l => l.t), q:r132S().q.length};`);
  check('A job that fails twice is given up on and said plainly, not retried forever', b4.tries===2 && b4.after===2 && /^Couldn’t do: Copy for “Fails”/.test(b4.log[0]) && b4.q===0, b4);

  // ---- 3) another computer
  const c1 = await ev(`clean(); vid('Remote cap'); const off = await r72PhoneCall('wkHello', {id:'pc1', name:'Gaming PC', os:'Windows', idle:900, free:true}); const none = await r72PhoneCall('wkNext', {id:'pc1', name:'Gaming PC'});
    r132S().on.caps = true; const on = await r72PhoneCall('wkHello', {id:'pc1', name:'Gaming PC', os:'Windows', idle:900, free:true}); const nx = await r72PhoneCall('wkNext', {id:'pc1', name:'Gaming PC'}); await go();
    const row = [].map.call(document.querySelectorAll('.r132-pc'), x => x.textContent.replace(/\\s+/g, ' ').trim())[1]; window.__idle = 9999; await r132Tick(); await wait(100); const macTook = __ai.length;
    const bad = await r72PhoneCall('wkDone', {id:'pc2', name:'Other', job:nx.job.id, ok:true, text:'{"caption":"Hijack"}'}); const mid = r130Cap(r94S().jobs[0]);
    const done = await r72PhoneCall('wkDone', {id:'pc1', name:'Gaming PC', job:nx.job.id, ok:true, text:'{"caption":"From the PC.","hashtags":["#pc"]}'}); await go();
    return {off, none, on, job:nx.job && {kind:nx.job.kind, label:nx.job.label, sys:/caption for a short vertical video/.test(nx.job.sys), user:/Remote cap/.test(nx.job.user), model:nx.job.model}, row, macTook, bad, mid, cap:r130Cap(r94S().jobs[0]), log:r132S().log.find(l => /copy for/.test(l.t)) || r132S().log[0], n:r132S().pcs.pc1.n, row2:[].map.call(document.querySelectorAll('.r132-pc'), x => x.textContent.replace(/\\s+/g, ' ').trim())[1]};`);
  check('Another computer says hello; with workers off it gets nothing', c1.off.ok && c1.off.on===false && c1.none.job===null && c1.on.on===true, c1);
  check('It takes a job with the full instructions, shows as working, and this Mac doesn’t do the same job', c1.job && c1.job.kind==='cap' && c1.job.sys && c1.job.user && !!c1.job.model && /Gaming PC · Windows ?Working: Copy for “Remote cap”/.test(c1.row) && c1.macTook===0, c1);
  check('Its answer is applied and credited to it; an answer from a computer that didn’t take the job is ignored', c1.bad.late===true && c1.mid==='' && c1.cap==='From the PC.\n\n#pc' && c1.log.by==='Gaming PC' && c1.n===1 && /1 done/.test(c1.row2), c1);
  const c2 = await ev(`document.querySelector('[data-action="r132Add"]').click(); await wait(250); const s = document.querySelector('.as-ov:not(.hidden)'); const mac = document.getElementById('r132Mac').textContent, win = document.getElementById('r132Win').textContent; document.querySelector('[data-action="r132Copy"][data-id="r132Mac"]').click(); await wait(80);
    const ph = r94PhoneEd(); const sw = await r72PhoneCall('wkSwitch', {id:'review', on:true}); return {mac, win, clip:window.__clip, steps:s.querySelectorAll('.r132-st').length, ph:ph.workers.map(w => w.id+':'+w.on).join(), sw:sw.workers.find(w => w.id==='review').on, rev:r132S().on.review};`);
  check('“Add a computer”: one line to paste for Mac and for Windows, with this Mac’s address and code', /^curl -o operator-worker\.py http:\/\/192\.168\.1\.20:8940\/worker\.py && python3 operator-worker\.py http:\/\/192\.168\.1\.20:8940 123456( --install)?$/.test(c2.mac) && /^curl\.exe -o operator-worker\.py http:\/\/192\.168\.1\.20:8940\/worker\.py; python operator-worker\.py/.test(c2.win) && c2.clip===c2.mac && c2.steps===4, c2);
  check('The phone sees the workers and can switch one', c2.ph==='review:false,scripts:false,edit:false,caps:true' && c2.sw===true && c2.rev===true, c2);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
