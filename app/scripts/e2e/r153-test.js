// Round 153: Op can be answered in words (Mac and phone); the ball steps aside for a wide one-line button; hover glow follows the app's colour.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r153.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r153-'+n+'.png')});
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
  const a1 = await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; const calls = [];
    operatorApp.opTask = async (o) => { calls.push({task:o.task, resume:o.resume || ''}); return calls.length===1 ? {ok:true, ask:'Which folder should they go in?', session:'s1'} : {ok:true, text:'Moved them to Archive.', session:'s1'}; };
    r151OpAddTask('Sort my screenshots'); r151OpTick(); await wait(600); await W('op', 'tasks');
    const out = {ask:q('.r151-ask') ? q('.r151-ask').textContent : '', btns:qa('.r151-t.is-ask .r151-ta > *').map(b => b.tagName==='INPUT' ? 'input:'+b.placeholder : b.textContent).slice(0, 4)};
    const i = q('[data-r153say]'); i.value = ' x '; q('[data-action="r153Send"]').click(); await wait(200); out.short = O.q[0].st; out.n1 = calls.length;
    const i2 = q('[data-r153say]'); i2.value = 'Put them in the Archive folder'; i2.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', bubbles:true})); await wait(900);
    out.calls = calls; out.st = O.q[0].st; out.outT = O.q[0].out; out.gone = !q('[data-r153say]'); const r = q('.r151-t'); out.lint = r ? r.scrollWidth <= r.clientWidth + 1 : null; O.q.length = 0; R151.run = ''; return out`);
  check('Op’s question can be answered in words: the reply goes back to him on the same task; one letter is not an answer', a1.ask==='Which folder should they go in?' && a1.btns.join('|')==='Yes, do it|No|input:Or tell him what to do|Send' && a1.short==='ask' && a1.n1===1 && a1.calls.length===2 && a1.calls[1].task==='Put them in the Archive folder' && a1.calls[1].resume==='s1' && a1.st==='done' && /Archive/.test(a1.outT) && a1.gone, a1);

  const a0 = await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; operatorApp.opTask = async () => ({ok:true, ask:'Which folder should they go in?', session:'s1'}); r151OpAddTask('Sort my screenshots'); r151OpTick(); await wait(600); await W('op', 'tasks'); const t = q('.r151-t.is-ask'), i = q('[data-r153say]'), y = q('[data-action="r151OpYes"]'), ri = i.getBoundingClientRect(), ry = y.getBoundingClientRect(); const out = {level:Math.abs((ri.top + ri.height/2) - (ry.top + ry.height/2)) <= 2, iw:Math.round(ri.width), in:ri.right <= t.getBoundingClientRect().right + 1}; return out`);
  await app.screenshot({path:path.join(OUT, 'r153-ask.png')});
  check('The reply box sits level with Yes / No, inside the task row', a0.level && a0.iw >= 180 && a0.in, a0);
  const a4 = await ev(`const i = q('[data-r153say]'); i.focus(); i.value = 'Put them in'; i.dispatchEvent(new Event('input', {bubbles:true})); renderView(); await wait(250); r151Paint(); await wait(250); const j = q('[data-r153say]'); const out = {v:j ? j.value : null}; ui.view = 'today'; renderView(); await wait(200); await W('op', 'tasks'); out.back = q('[data-r153say]') ? q('[data-r153say]').value : null; return out`);
  check('What he is typing to Op stays through a redraw and a trip to another page', a4.v==='Put them in' && a4.back==='Put them in', a4);
  await ev(`const O = r151S().op; O.q.length = 0; R151.run = ''; return 1`);

  const a2 = await ev(`ui.view = 'today'; renderView(); await wait(500); const f = q('#r101Fab'); r151Ball(); await wait(450); const base = Math.round(innerHeight - f.getBoundingClientRect().bottom);
    const b = document.createElement('button'); b.textContent = 'Make this video'; b.style.cssText = 'position:fixed; right:20px; bottom:'+(base + 2)+'px; width:640px; height:46px; z-index:5'; document.body.appendChild(b); r151Ball(); await wait(450);
    const r = f.getBoundingClientRect(), rb = b.getBoundingClientRect(); const out = {base, lift:Math.round(innerHeight - r.bottom), clear:r.bottom <= rb.top + 1, w:Math.round(r.width)}; b.disabled = true; b.style.pointerEvents = 'none'; r151Ball(); await wait(450); out.off = Math.round(innerHeight - f.getBoundingClientRect().bottom); b.remove();
    const c = document.createElement('button'); c.textContent = 'A big card'; c.style.cssText = 'position:fixed; right:20px; bottom:20px; width:640px; height:260px; z-index:5'; document.body.appendChild(c); r151Ball(); await wait(450); out.card = Math.round(innerHeight - f.getBoundingClientRect().bottom); c.remove(); r151Ball(); await wait(450); out.back = Math.round(innerHeight - f.getBoundingClientRect().bottom); return out`);
  check('The ball steps aside for a wide one-line button (Studio’s “Make this video”), stays there while that button is switched off, leaves a big card alone, and comes back', a2.lift > a2.base && a2.clear && a2.w===64 && a2.off===a2.lift && a2.card===a2.base && a2.back===a2.base, a2);

  const a3 = await ev(`let last = ''; for(const ss of document.styleSheets){ let R; try{ R = ss.cssRules; }catch(e){ continue; } for(const r of R){ if(r.selectorText==='.btn-primary:hover' && r.style && r.style.boxShadow) last = r.style.boxShadow; } } return last`);
  check('The main buttons’ hover glow follows the app’s colour', /color-mix|--accent/.test(a3) && !/232, ?162, ?61/.test(a3), a3);

  let ph = {};
  try{
    await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; window.__calls = []; operatorApp.opTask = async (o) => { __calls.push({task:o.task, resume:o.resume || ''}); return __calls.length===1 ? {ok:true, ask:'Which folder should they go in?', session:'s1'} : {ok:true, text:'Moved them to Archive.', session:'s1'}; }; r151OpAddTask('Sort my screenshots'); r151OpTick(); await wait(600); return O.q[0].st`);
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
    ph.row = await p.evaluate(() => { const i = document.querySelector('#bOp [data-osay]'); return {has:!!i, ph:i ? i.placeholder : '', send:!!document.querySelector('#bOp [data-osend]'), q:(document.querySelector('#bOp .idx') || {}).textContent || ''}; });
    await p.screenshot({path:path.join(OUT, 'r153-phone.png')});
    await p.evaluate(() => { const i = document.querySelector('#bOp [data-osay]'); i.value = 'Put them in Archive'; i.focus(); });
    await p.evaluate(() => document.querySelector('#bOp [data-oop]').click()); await p.waitForTimeout(300);
    ph.kept = await p.evaluate(() => { const i = document.querySelector('#bOp [data-osay]'); return i ? {v:i.value, f:document.activeElement===i} : null; });
    await p.evaluate(() => document.querySelector('#bOp [data-osend]').click()); await p.waitForTimeout(1400);
    ph.mac = await ev(`return {calls:__calls, st:r151S().op.q[0].st}`);
    ph.after = await p.evaluate(() => ({say:!!document.querySelector('#bOp [data-osay]')})); ph.err = perr.slice(0, 3); await ctx.close();
  }catch(e){ ph.crash = String(e && e.message || e).slice(0, 300); }
  check('Phone: Op’s question can be answered in words, and typed words survive a repaint', ph.row && ph.row.has && ph.row.send && ph.row.ph==='Or tell him what to do' && /Which folder/.test(ph.row.q) && ph.kept && ph.kept.v==='Put them in Archive' && ph.kept.f && ph.mac && ph.mac.calls.length===2 && ph.mac.calls[1].task==='Put them in Archive' && ph.mac.calls[1].resume==='s1' && ph.mac.st==='done' && !ph.after.say && !(ph.err || []).length && !ph.crash, ph);
  check('No page errors', !errs.length, errs.slice(0, 3));
  process.exitCode = report() ? 1 : 0; await b.close();
})();
