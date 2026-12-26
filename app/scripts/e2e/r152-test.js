// Round 152: the phone's turn: Op on the Team list and right under “Waiting on you”; three starters on Op's Tasks page.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r152.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r152-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__calls = []; window.__gate = {};
    window.__shots = {shots:[{at:0, dur:2.5, clip:'/V/JJS/Dec 16/C001.MP4', t:1.2, broll:true}, {at:2.5, dur:1.25, clip:'/V/JJS/Dec 16/C002.MP4', t:10, broll:true}, {at:3.75, dur:2, clip:'/V/JJS/Dec 16/C003.MP4', t:0.5}]};
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edTranscribe: async () => ({ok:true, words:[]}), edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}),
      opTaskStop: async () => 1, opTaskStopJob: async () => 1, opTask: async (o) => { __calls.push(['task', o.id]); return {ok:true, text:'ok'}; },
      edFrames: async (f, t) => { __calls.push(['frames', f, t.length]); return t.map(() => 'R0lGODlhAQABAAAAACw='); },
      edReadText: async (o) => /\\/_[^/]+\\.json$/.test(o.file) ? JSON.stringify(__shots) : null,
      edProxy: async (o) => { __calls.push(['proxy', o.file, o.from, o.len]); return {ok:true, path:'/tmp/px.mp4', from:o.from, len:o.len, dur:40, fps:24}; },
      edLs: async (o) => { __calls.push(['ls', o.path]); return window.__noDrive ? {ok:false} : {ok:true, items:[{name:'a.mp4', video:true}]}; },
      ftMove: async () => ({ok:false, moved:[], failed:[]}), edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]})});
    aiModels = async () => ['claude-sonnet-5-5', 'claude-haiku-5-5']; aiCall = async () => ({ok:true, j:{content:[{type:'text', text:'{}'}]}}); window.uiConfirm = async () => true; uiConfirm = window.uiConfirm;
    const C = state.business.clients; window.__c1 = C[0]; window.__c2 = C[1]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; C[1][k] = 'Brothers Mechanical'; });
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:C[0].id, status:'review', dir:'/V/JJS/Dec 16'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title){ return {v:v, at:Date.now() - 60000, video:'/V/Ai editing/JJS/'+title+'/v'+v+'/'+title+' v'+v+'.mp4', script:'/V/x/v'+v+'.py', dir:'/V/Ai editing/JJS/'+title+'/v'+v, xml:'', fx:1, plan:{title:title, duration:20, cuts:[], post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    window.vid = function(title, n, st, o){ const j = mk(Object.assign({title:title, status:st || 'review'}, o || {})); for(let i = 1; i <= n; i++) j.versions.push(ver(i, title)); return j; };
    window.wait = (ms) => new Promise(r => setTimeout(r, ms)); window.calls = (k) => __calls.filter(c => c[0]===k);
    window.clean = function(){ r94S().jobs.length = 0; r129S().r129M.length = 0; const A = r129S().r129A; A.on = false; A.off = {}; A.miss = {}; A.until = 0; ui.r107T = null; ui.r94Rev = null; ui.r124L = false; ui.r121Cli = ''; __calls.length = 0; R119.draft = {}; R125.live = {}; R125.focus = ''; R125.open = null; R129.last = 0; R129.why = ''; window.__noDrive = false; dismissToast(); };
    window.go = async function(seg, j){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = seg; ui.r107T = j ? j.id : null; if(seg==='review' && j){ ui.r94Rev = j.id; ui.r94RevV = null; } renderView(); await wait(150); };
    window.__chat = []; r94Work = function(){};
    r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'planning'; await new Promise(r => { __gate[j.id] = r; }); if(j.cancel) throw new Error('Stopped'); j.status = 'review'; };
    r90Shoots().length = 0; clean(); return 1`);
  await ev(`r94Work0 = r94Work; await wait(700); const C = state.business.clients; C.forEach((c, i) => { if(i > 1) c.stage = 'churned'; }); r103Kit(C[0].id).dir = '/V/JJS'; r103Kit(C[1].id).dir = '/V/BM'; return r94Clients().length`);

  await ev(`window.__ask = []; window.__yes = true; window.uiConfirm = async (o) => { __ask.push(o); return __yes; }; uiConfirm = window.uiConfirm;
    window.q = (s) => document.querySelector(s); window.qa = (s) => [].slice.call(document.querySelectorAll(s)); window.M = () => r129S().r129M; window.V = () => r137S().r137V;
    window.setup = async function(){ clean(); r137S().r137V.length = 0; r137S().r137T = {}; const j = vid('Walk', 2); window.__j = j; await go('review', j); await wait(500); const vd = q('.r94-rv video.r94-vid'); window.__p = 0; vd.play = () => { __p++; return {catch(){}}; }; vd.pause = () => { __p--; }; return j; };
    window.click = (el, o) => el.dispatchEvent(new MouseEvent('click', Object.assign({bubbles:true, cancelable:true}, o || {}))); window.key = (k, o) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({key:k, bubbles:true, cancelable:true}, o || {}))); return 1`);

  await ev(`window.clean9 = () => { clean(); r137S().r137V.length = 0; r137S().r137T = {}; r94S().r139 = null; r132S().who = {}; r94Clients().forEach(c => { const K = r103Kit(c.id); delete K.r139Cap; delete K.ig; delete K.adAcc; }); ui.r139AdF = ''; qa('.as-ov').forEach(o => o.classList.add('hidden')); }; return 1`);

  await ev(`window.W = async (w, s) => { ui.r151W = w; ui.r151Sub = ui.r151Sub || {}; if(s) ui.r151Sub[w] = s; ui.view = 'content'; ui.ctTab = 'workers'; renderView(); await wait(220); }; return 1`);
  const a1 = await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; operatorApp.opTask = () => new Promise(() => {}); await W('op', 'tasks');
    const out = {st:qa('.r152-st button').map(b => b.textContent)}; qa('.r152-st button')[1].click(); await wait(100); out.val = q('#r151OpT').value; out.focus = document.activeElement===q('#r151OpT');
    q('[data-action="r151OpAdd"]').click(); await wait(300); out.after = qa('.r152-st button').length; out.q = O.q.map(t => t.text+':'+t.st); await W('op', 'done'); out.done = qa('.r152-st button').length; O.q.length = 0; R151.run = ''; return out`);
  check('Op’s Tasks page starts with three things he can do; a tap fills the box; they step away once he has a task', a1.st.length===3 && a1.val===a1.st[1] && a1.focus && a1.after===0 && a1.q.join()===a1.st[1]+':run' && a1.done===0, a1);

  const a2 = await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; const N = []; const oldN = window.Notification, oldF = document.hasFocus; window.Notification = function(t, o){ N.push(t+' | '+(o && o.body || '')); };
    Object.defineProperty(document, 'hidden', {configurable:true, get:() => false}); document.hasFocus = () => false;
    operatorApp.opTask = async () => ({ok:true, text:'Moved 14 files.'}); r151OpAddTask('Tidy my Downloads folder'); r151OpTick(); await wait(600);
    operatorApp.opTask = async () => ({ok:true, ask:'Delete the 3 old installers?', session:'s1'}); r151OpAddTask('Clean up installers'); r151OpTick(); await wait(600);
    operatorApp.opTask = async () => ({ok:false, error:'no answer'}); r151OpAddTask('A broken one'); r151OpTick(); await wait(600);
    document.hasFocus = () => true; operatorApp.opTask = async () => ({ok:true, text:'Quiet one.'}); r151OpAddTask('A fourth task'); r151OpTick(); await wait(600);
    window.Notification = oldN; document.hasFocus = oldF; delete document.hidden; const out = {N:N, st:O.q.map(t => t.text+':'+t.st).sort()}; O.q.length = 0; R151.run = ''; return out`);
  check('Away from the app, the Mac says when Op finished, stopped or needs an OK; nothing extra while he is looking at the app', a2.N.length===3 && a2.N[0]==='Op finished: Tidy my Downloads folder | Moved 14 files.' && a2.N[1]==='Op needs your OK | Delete the 3 old installers?' && /^Op stopped on: A broken one \| It stopped: no answer$/.test(a2.N[2]) && a2.st.join()==='A broken one:fail,A fourth task:done,Clean up installers:ask,Tidy my Downloads folder:done', a2);

  let ph = {};
  try{
    await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; operatorApp.opTask = () => new Promise(() => {}); vid('Walk', 1, 'review'); return 1`);
    const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
    await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
    await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
      if(/\/api\/call/.test(url)){ const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
      else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
      else if(/\/api\/video/.test(url)) return r.fulfill({status:404, body:''});
      r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
    await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
    await p.goto('http://op.local/'); await p.waitForTimeout(3200);
    await p.evaluate(() => document.getElementById('hWait').click()); await p.waitForTimeout(1000);
    ph.you = await p.evaluate(() => { const c = document.getElementById('bOp'), prev = c && c.previousElementSibling; return {cards:[].map.call(document.querySelectorAll('#bYou .card h2'), (h) => h.textContent), prev:prev && prev.querySelector('h2') ? prev.querySelector('h2').textContent : ''}; });
    ph.team = await p.evaluate(() => { const r = document.querySelector('#bTeam .eop'); return r ? {t:r.textContent.replace(/\s+/g, ' ').trim(), on:r.classList.contains('on'), n:document.querySelectorAll('#bTeam .eop').length, last:r===r.parentNode.lastElementChild} : null; });
    await p.evaluate(() => document.querySelector('#bTeam [data-opsw]').click()); await p.waitForTimeout(900); ph.off = await ev(`return r151S().op.on`); ph.row = await p.evaluate(() => { const r = document.querySelector('#bTeam .eop'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : ''; });
    await p.evaluate(() => document.querySelector('#bTeam [data-opsw]').click()); await p.waitForTimeout(900); ph.on = await ev(`return r151S().op.on`); ph.n2 = await p.evaluate(() => document.querySelectorAll('#bTeam .eop').length);
    await p.evaluate(() => document.querySelector('#bSeg [data-bs="team"]').click()); await p.waitForTimeout(400); await p.screenshot({path:path.join(OUT, 'r152-team.png')}); ph.err = perr.slice(0, 3); await ctx.close();
  }catch(e){ ph.crash = String(e && e.message || e).slice(0, 300); }
  check('Phone: Op’s card sits right under “Waiting on you”, and Op is on the Team list with the others', ph.you && ph.you.prev==='Waiting on you' && ph.you.cards.indexOf('Op') >= 0 && ph.team && /^Op ?Ready for a task ?Turn off$/.test(ph.team.t) && ph.team.on && ph.team.n===1 && !ph.crash, ph);
  check('Phone: Turn off and Turn on switch Op on the Mac', ph.off===false && /^Op ?Off ?Turn on$/.test(ph.row || '') && ph.on===true && ph.n2===1 && !(ph.err || []).length, ph);
  check('No page errors', !errs.length, errs.slice(0, 3));
  process.exitCode = report() ? 1 : 0; await b.close();
})();
