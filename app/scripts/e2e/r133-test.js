// Round 133: the computers share the work; he picks what each one does; a computer is added once.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r133.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r133-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__idle = 9999;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}), edFrames: async () => [], edLs: async () => [],
      opTaskStop: async () => 1, opTaskStopJob: async () => 1, opTask: async () => ({ok:true, text:'ok'}), edReadText: async () => null, edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]}),
      sysIdle: async () => window.__idle, phoneInfo: async () => ({on:true, code:'123456', url:'http://192.168.1.20:8940'}), opOpen: async () => ({ok:true})});
    aiModels = async () => ['claude-sonnet-5-5']; window.__ai = [];
    aiCall = async (q) => { __ai.push(q); await new Promise(r => setTimeout(r, 40)); return {ok:true, j:{content:[{type:'text', text:/operations analyst/.test(q.system) ? 'All fine.' : '{"caption":"Mac wrote it.","hashtags":[]}'}], stop_reason:'end_turn'}}; };
    const C = state.business.clients; window.__c1 = C[0]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; }); state.business.clients = C.slice(0, 1);
    window.wait = (ms) => new Promise(r => setTimeout(r, ms));
    window.vid = function(title){ const j = r94NewJob({clientId:__c1.id, status:'done', title:title, doneAt:Date.now()}); j.versions.push({v:1, at:Date.now() - 60000, video:'/V/Ai editing/'+title+'.mp4', plan:{title:title, duration:30, cuts:[], post:{caption:'', hashtags:[]}, notes:{guesses:[], questions:[]}}}); r94S().jobs.push(j); return j; };
    window.clean = function(){ r94S().jobs.length = 0; r94S().r131 = {cli:{}, tab:''}; r94S().r132 = null; r90Shoots().length = 0; __ai.length = 0; window.__idle = 9999; r129S().r129A.on = false; dismissToast(); document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); };
    window.go = async function(){ ui.view = 'content'; ui.ctTab = 'workers'; ui.r151W = 'full'; renderView(); await wait(200); };
    window.hello = (id, name, free) => r72PhoneCall('wkHello', {id, name, os:id==='pc' ? 'Windows' : 'Darwin', idle:free ? 900 : 5, free});
    r94Work = function(){}; clean(); return 1`);

  // ---- 1) this Mac leaves the writing to a free computer
  const a1 = await ev(`clean(); vid('A'); r132S().on.caps = true; const h = await hello('pc', 'Gaming PC', true); await r132Tick(); await wait(150); await go();
    const left = __ai.length, line = document.querySelector('.r132-pc span').textContent; r132S().q.forEach(q => { q.at = Date.now() - 11*60000; }); await r132Tick(); await wait(200);
    return {wv:h.wv, left, line, late:__ai.length, cap:r130Cap(r94S().jobs[0])};`);
  check('With another computer free, this Mac leaves the writing to it (“Leaving the writing to Gaming PC”)', a1.left===0 && a1.line==='Leaving the writing to Gaming PC' && a1.wv===2, a1);
  check('A job that has waited 10 minutes is done by this Mac anyway', a1.late===1 && /^Mac wrote it\./.test(a1.cap), a1);
  const a2 = await ev(`clean(); vid('B'); r132S().on.caps = true; await hello('pc', 'Gaming PC', false); await r132Tick(); await wait(200); return {asked:__ai.length};`);
  check('If the other computer is being used, this Mac does the job', a2.asked===1, a2);

  // ---- 2) he picks what each computer does
  const b1 = await ev(`clean(); vid('C'); const W = r132S(); W.on.caps = true; W.on.review = true; W.did = {}; await hello('pc', 'Gaming PC', true); await hello('mb', 'Edit Mac', true); await go();
    const rows = [].map.call(document.querySelectorAll('.r132-pc'), r => r.querySelector('b').textContent+':'+[].map.call(r.querySelectorAll('.r133-can .is-on'), x => x.textContent).join('+'));
    document.querySelector('[data-action="r133Can"][data-id="pc|caps"]').click(); await wait(120); document.querySelector('[data-action="r133Can"][data-id="mb|review"]').click(); await wait(120); document.querySelector('[data-action="r133Can"][data-id="mac|caps"]').click(); await wait(150);
    const off = [].map.call(document.querySelectorAll('.r133-can button:not(.is-on)'), x => x.getAttribute('data-id')).sort().join();
    const hr = new Date().getHours(); const p1 = await r72PhoneCall('wkNext', {id:'pc', name:'Gaming PC'}), m1 = await r72PhoneCall('wkNext', {id:'mb', name:'Edit Mac'}), p2 = await r72PhoneCall('wkNext', {id:'pc', name:'Gaming PC'});
    return {rows, off, hr, pc:p1.job && p1.job.kind, mb:m1.job && m1.job.kind, pc2:p2.job, kept:r132S().pcs.pc.can.caps===false};`); await shot('computers');
  check('Each computer has its own picks (Scripts · Copy · Analyst), all on to start', b1.rows.length===3 && b1.rows.every(r => /:Scripts\+Copy\+Analyst$/.test(r)) && b1.off==='mac|caps,mb|review,pc|caps', b1);
  check('A computer only takes the kinds of work lit for it', b1.pc==='look' && b1.mb==='cap' && (b1.hr < 6 ? b1.pc2===null : b1.pc2 && b1.pc2.kind==='review') && b1.kept, b1);
  const b2 = await ev(`clean(); vid('D'); r132S().on.caps = true; r133Can('mac').caps = false; await r132Tick(); await wait(150); return {asked:__ai.length, q:r132S().q.filter(q => q.st==='wait').length};`);
  check('This Mac too: with Captions off for it, the caption waits for a computer that does them', b2.asked===0 && b2.q===1, b2);

  // ---- 3) added once
  const c1 = await ev(`await go(); document.querySelector('[data-action="r132Add"]').click(); await wait(250); return {mac:document.getElementById('r132Mac').textContent, win:document.getElementById('r132Win').textContent, last:[].map.call(document.querySelectorAll('.r132-st b'), x => x.textContent).pop()};`);
  check('“Add a computer”: the line installs the worker (starts with the computer, no window to leave open)', / 123456 --install$/.test(c1.mac) && / 123456 --install$/.test(c1.win) && c1.last==='Done: you can close that window', c1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
