// Round 146: the phone's Post list folds and rows are one line; Op's bold and lists show properly; "waiting on you" on the phone's first screen; Mac Post groups fold.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r146.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r146-'+n+'.png')});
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

  await ev(`window.clean0 = () => { clean9(); delete r94S().r140; R140.mt = null; R140.brief = {}; r94Clients().forEach(c => { delete r103Kit(c.id).mt; }); r94S().jobs.forEach(j => { j.chat = []; }); r132S().log.length = 0; const d = document.getElementById('r130Post'); if(d) r130Close(); }; return 1`);
  await ev(`window.clean4 = () => { clean0(); r94Clients().forEach(c => { const K = r103Kit(c.id); delete K.drive; delete K.r130Drv; K.post = 'us'; const C = r131C(c.id); C.scripts = []; delete C.r141; }); R143.inp = {}; R143.mk = {}; ui.r125PC = ''; R144.dv = {}; };
    const A = r94App(); window.__drv = {find:[], send:[], pick:[], fail:false}; const MY = '/Users/x/Library/CloudStorage/GoogleDrive-a/My Drive';
    A.clDriveFind = async (o) => { __drv.find.push(o.client); return {ok:true, root:MY, best:MY+'/Clients/'+o.client}; };
    A.clDriveSend = async (o) => { __drv.send.push(o); if(__drv.fail) return {ok:false, error:'that Google Drive folder isn’t there'}; return {ok:true, path:o.dir+'/2026-12 December/'+o.name+'.mp4', folder:o.dir+'/2026-12 December'}; };
    A.clPickDrive = async (o) => { __drv.pick.push(o.start); return {path:MY+'/Picked by hand'}; }; A.clDriveLink = async () => ({ok:true, url:'https://drive.google.com/file/d/abc/view'});
    window.__toast = []; showToast = (function(b){ return function(t){ if(!/day recap/i.test(String(t))) __toast.push(String(t)); return b.apply(this, arguments); }; })(showToast);   // (the evening's recap pop-up is not what these checks read)
    window.__copied = []; r115Copy = (t) => { __copied.push(t); };
    window.__ai = []; aiCall = async (q) => { __ai.push(q); const m = /Write (\\d+) new scripts/.exec(q.messages[0].content), n = m ? Number(m[1]) : 3; return {ok:true, j:{content:[{type:'text', text:JSON.stringify({scripts:Array.from({length:n}, (x, i) => ({title:'Made '+__ai.length+'-'+(i + 1), type:'organic', len:'30 seconds', script:['Line one', 'Line two'], shots:['a']}))})}]}}; };
    window.post = async () => { ui.view = 'content'; ui.ctTab = 'post'; renderView(); await wait(450); }; window.prow = (t) => qa('.r140-q').find(r => r.querySelector('.r94-qw b').textContent.indexOf(t)===0); return 1`);

  await ev(`window.clean5 = () => { clean4(); delete r94S().r145Sort; ui.r145C = ''; r94Clients().forEach(c => { delete r103Kit(c.id).hour; }); try{ addSheetClose('r145Old'); ctxClose(); }catch(e){} __toast.length = 0; __drv.send.length = 0; __drv.fail = false; };
    window.sent = (t) => qa('.r145-sent').find(r => r.querySelector('.r94-qw b').textContent.indexOf(t)===0); window.menu = () => qa('.ctx-item, .ctx-menu button, #ctxMenu button, #ctxMenu .ctx-item').map(x => x.textContent.trim()).filter(Boolean);
    window.plan = (j, days, time) => { const P = r130J(j); P.when = 'later'; P.date = addDays(todayStr(), days); P.time = time; }; return 1`);

  // ---- 1) Mac: a client's videos in Post fold
  const a1 = await ev(`clean5(); for(let i = 0; i < 4; i++) plan(vid('K'+i, 1, 'done'), i + 1, '18:00'); for(let i = 0; i < 2; i++) vid('B'+i, 1, 'done', {clientId:__c2.id}); ui.r146F = {}; await post();
    const names = () => qa('.r140-q').filter(r => r.querySelector('.r142-dt')).map(r => r.querySelector('.r94-qw b').textContent).join(), out = {n0:names(), heads:qa('.r142-gh .r146-f').map(x => x.textContent.trim()+':'+x.getAttribute('aria-expanded')).join('|')};
    qa('.r142-gh .r146-f')[1].click(); await wait(300); out.n1 = names(); out.h1 = qa('.r142-gh').map(h => h.querySelector('b').textContent+' '+h.querySelector('i').textContent+(h.classList.contains('is-shut') ? ' shut' : '')).join('|'); out.tm = qa('.r142-gh .r145-tm').length; out.all = qa('.r142-gh .r144-all').length;
    qa('.r145-sg button')[1].click(); await wait(300); out.day = qa('.r142-gh .r146-f').length; out.dn = names().split(',').length; qa('.r142-gh .r146-f')[0].click(); await wait(300); out.dn2 = names().split(',').length; qa('.r145-sg button')[0].click(); await wait(300); out.keep = names();
    qa('.r142-gh .r146-f')[1].click(); await wait(300); out.n2 = names(); return out;`); await shot('fold');
  check('Mac Post: a click on a client’s heading folds their videos (the count, the time and All to Drive stay); it stays folded while you sort, and opens again', a1.n0==='B0,B1,K0,K1,K2,K3' && a1.heads==='Brothers Mechanical:true|JJS Construction:true' && a1.n1==='B0,B1' && a1.h1==='Brothers Mechanical 2|JJS Construction 4 shut' && a1.tm===2 && a1.all===2 && a1.day >= 4 && a1.dn===6 && a1.dn2 < 6 && a1.keep==='B0,B1' && a1.n2==='B0,B1,K0,K1,K2,K3', a1);

  // ---- 2) the phone
  let ph = {};
  try{
    await ev(`clean5(); r132Tick = async function(){}; r132S().q = []; ui.r146F = {}; for(let i = 0; i < 9; i++){ const j = vid('JJS '+(i + 1), 1, 'done'); plan(j, i + 1, '18:00'); r130J(j).cap = 'Caption '+(i + 1)+'.\\nSecond line.'; j.versions[0].at = Date.now() - i*3600000; } for(let i = 0; i < 5; i++){ const j = vid('BM '+(i + 1), 1, 'done', {clientId:__c2.id}); plan(j, i + 1, '17:00'); j.versions[0].at = Date.now() - (20 + i)*3600000; }
      const w = vid('Waiting', 1, 'review'); w.chat = [{who:'me', text:'make it **louder**', at:Date.now() - 5000}, {who:'op', text:'v1 is ready.\\n- **More hands-on Vic:** three shots\\n- Shorter open\\n## Next\\nTell me what is off.', at:Date.now() - 1000}];
      r132S().notes.unshift({at:Date.now(), text:'- All clients: 14 videos are ready to post.\\n- JJS Construction: 9 are ready.\\n- Brothers Mechanical: 5 are ready, the oldest waiting two days, and there is a lot more to say here so the whole report is long enough to need its own screen in Reports.\\n\\nDo today:\\n1. Post the JJS videos.\\n2. Review **Waiting**.', by:'mac'}); return 1`);
    const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
    await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
    await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
      if(/\/api\/call/.test(url)){ calls.push(body.name); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
      else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
      else if(/\/api\/video/.test(url)) return r.fulfill({status:404, body:''});
      r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
    await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
    await p.goto('http://op.local/'); await p.waitForTimeout(3200);
    const txt = (sel) => p.evaluate((s) => [].map.call(document.querySelectorAll(s), (x) => x.textContent.trim()), sel), H = () => p.evaluate(() => document.documentElement.scrollHeight);
    ph.home = await p.evaluate(() => ({t:document.getElementById('hWaitT').textContent, on:!document.getElementById('hWait').classList.contains('hide'), top:Math.round(document.getElementById('hWait').getBoundingClientRect().top)})); await p.screenshot({path:path.join(OUT, 'r146-phone-home.png')});
    await p.evaluate(() => document.getElementById('hWait').click()); await p.waitForTimeout(900);
    ph.bots = await p.evaluate(() => ({rows:[].map.call(document.querySelectorAll('#bYou .brow b'), (x) => x.textContent).join('|'), h2:[].map.call(document.querySelectorAll('#bYou .card h2'), (x) => x.textContent).join('|'), todo:(document.querySelector('#bYou .enote p') || {}).innerHTML || '', vis:!document.getElementById('tBots').classList.contains('hide')})); ph.botsH = await H(); await p.screenshot({path:path.join(OUT, 'r146-phone-foryou.png')});
    await p.evaluate(() => document.querySelector('#bSeg [data-bs="rep"]').click()); await p.waitForTimeout(400); ph.rep = await p.evaluate(() => (document.querySelector('#bRep .enote p') || {}).innerHTML || '');
    // Post: folded, one line a video
    await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500); await p.click('#cSeg [data-cs="post"]'); await p.waitForTimeout(1200);
    ph.fold = await p.evaluate(() => ({heads:[].map.call(document.querySelectorAll('#pBody .pdh'), (x) => x.querySelector('b').textContent+' '+x.querySelector('i').textContent+' '+x.getAttribute('aria-expanded')).join('|'), rows:document.querySelectorAll('#pBody .prow').length})); ph.foldH = await H(); await p.screenshot({path:path.join(OUT, 'r146-phone-folded.png')});
    await p.evaluate(() => document.querySelectorAll('#pBody .pdh')[1].click()); await p.waitForTimeout(300);
    ph.open = await p.evaluate(() => { const R = [].slice.call(document.querySelectorAll('#pBody .prow')); return {rows:R.length, first:R[0].querySelector('.prh b').textContent+' / '+R[0].querySelector('.prh span').textContent+' / '+R[0].querySelector('.pdt').textContent, h:Math.round(R[0].getBoundingClientRect().height), btns:document.querySelectorAll('#pBody .prow .pacts').length, cap:document.querySelectorAll('#pBody .prow .pcap').length, chipR:Math.round(innerWidth - R[0].querySelector('.pdt').getBoundingClientRect().right), want:new Date(Date.now() + 86400000).toLocaleDateString(undefined, {month:'short', day:'numeric'})}; }); ph.openH = await H();
    await p.evaluate(() => document.querySelector('#pBody .prow .prh > div').click()); await p.waitForTimeout(300);
    ph.row = await p.evaluate(() => { const r = document.querySelector('#pBody .prow.open'); return {n:document.querySelectorAll('#pBody .prow.open').length, cap:(r.querySelector('.pcap') || {}).textContent || '', btns:[].map.call(r.querySelectorAll('.pacts .chip'), (b) => b.textContent).join('|'), dt:r.querySelector('.pdt').textContent}; }); await p.screenshot({path:path.join(OUT, 'r146-phone-open.png')});
    await p.evaluate(() => document.querySelectorAll('#pBody .prow .prh > div')[1].click()); await p.waitForTimeout(300); ph.one = await p.evaluate(() => [].map.call(document.querySelectorAll('#pBody .prow.open .prh b'), (x) => x.textContent).join());
    await p.evaluate(() => document.querySelector('#pBody .pdh.open').click()); await p.waitForTimeout(300); ph.shut = await p.evaluate(() => document.querySelectorAll('#pBody .prow').length);
    await p.click('.psort [data-psort="day"]'); await p.waitForTimeout(500); ph.day = await p.evaluate(() => ({heads:[].map.call(document.querySelectorAll('#pBody .pdh'), (x) => x.getAttribute('aria-expanded')).join(), rows:[].map.call(document.querySelectorAll('#pBody .prow .prh b'), (x) => x.textContent).join(), chip:[].map.call(document.querySelectorAll('#pBody .prow:not(.open) .pdt'), (x) => x.textContent).join('|')}));
    await p.click('.psort [data-psort="new"]'); await p.waitForTimeout(500); ph.neu = await p.evaluate(() => ({rows:document.querySelectorAll('#pBody .prow').length, more:(document.querySelector('#pBody [data-pnall]') || {}).textContent || '', heads:document.querySelectorAll('#pBody .pdh').length})); await p.evaluate(() => document.querySelector('#pBody [data-pnall]').click()); await p.waitForTimeout(300); ph.neuAll = await p.evaluate(() => document.querySelectorAll('#pBody .prow').length);
    // Op's bold and lists
    await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(1000); await p.click('#eSeg [data-es="review"]'); await p.waitForTimeout(700); await p.evaluate(() => { const m = document.querySelector('#eReview .emsgs'); if(m) m.classList.add('open'); });
    ph.chat = await p.evaluate(() => ({op:(document.querySelector('#eReview .em.op') || {}).innerHTML || '', me:[].map.call(document.querySelectorAll('#eReview .em.me'), (x) => x.textContent).join('|')}));
    await p.click('#eSeg [data-es="chat"]'); await p.waitForTimeout(300); ph.perr = perr.slice(0, 3); ph.calls = calls.slice(0, 6).join();
    await ctx.close();
  }catch(e){ ph.err = String(e && e.message || e).slice(0, 400); }
  check('The phone’s first screen says what is waiting on him (one tap to Workers)', !ph.err && ph.home.on && ph.home.t==='1 to review · 9 to post' && ph.home.top < 844 && ph.bots.vis && /1 video to review/.test(ph.bots.rows), ph);
  check('Workers → For you shows only “Do today” from the report, with Op’s bold as bold; the whole report is in Reports', !ph.err && /^Waiting on you(\|Op)?(\|Questions for you)?\|Do today(\|Op)?$/.test(ph.bots.h2) && /^1\. Post the JJS videos\.\n2\. Review <b>Waiting<\/b>\.$/.test(ph.bots.todo) && ph.botsH <= 900 && /^• All clients: 14 videos/.test(ph.rep) && /Do today:/.test(ph.rep), ph);
  check('Phone Post with many videos: each client is one folded heading with its count (one screen); a tap opens it', !ph.err && ph.fold.heads==='Brothers Mechanical 5 false|JJS Construction 9 false' && ph.fold.rows===0 && ph.foldH <= 844 && ph.open.rows===9, ph);
  check('A video is one short line (title, made, the day on the right); a tap opens its caption and Caption · Drive · Post / Edit again · Mark posted, one at a time', !ph.err && ph.open.first==='JJS 1 / 20 sec · v1 · made '+a1Day()+' / '+ph.open.want && ph.open.h < 80 && ph.open.btns===0 && ph.open.cap===0 && ph.open.chipR < 60 && ph.openH < 1100 && ph.row.n===1 && /^Caption 1\./.test(ph.row.cap) && ph.row.btns==='Caption|Drive|Post|Edit again|Mark posted' && /6:00 PM/.test(ph.row.dt) && ph.one==='JJS 2' && ph.shut===0, ph);
  check('By day: the first day is open, later days are folded and rows show the time; Newest shows 12 and “All 14”', !ph.err && /^true(,false)+$/.test(ph.day.heads) && ph.day.rows==='BM 1,JJS 1' && ph.day.chip==='5:00 PM|6:00 PM' && ph.neu.rows===12 && ph.neu.more==='All 14' && ph.neu.heads===0 && ph.neuAll===14, ph);
  check('Op’s **bold**, - lists and # headings show as bold and bullets on the phone; what he typed stays as typed', !ph.err && /^v1 is ready\.\n• <b>More hands-on Vic:<\/b> three shots\n• Shorter open\n<b>Next<\/b>\nTell me what is off\./.test(ph.chat.op) && !/\*\*/.test(ph.chat.op) && /make it \*\*louder\*\*/.test(ph.chat.me), ph);
  check('No page errors (Mac + phone)', !errs.length && !(ph.perr || []).length, {errs:errs.slice(0, 3), perr:ph.perr});
  process.exitCode = report() ? 1 : 0; await b.close();
})();
function a1Day(){ const d = new Date(); return d.toLocaleDateString('en-US', {month:'short', day:'numeric'}); }
