// Round 140: marks stay out of the chat, a stopped re-cut gives the changes back, tidy tray, Post rows, the Meta key, leaner prompts.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r140.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r140-'+n+'.png')});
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
  // the editor path, with the real chat function (the stub from the shared head is taken off)
  await ev(`window.__real = window.__real || null; return typeof r109On==='function' ? r109On() : null`);

  // ---- 1) the tray is one row per shot
  const a1 = await ev(`clean0(); const j = await setup(); r135Go(1, false); await wait(100); q('.r135-rate .is-shaky1').click(); await wait(120); r135Go(1, false); r135Mark('note', 'this one drags, cut when he turns around'); ACTIONS.r137Fix(null, null, 'long'); r135Go(2, false); await wait(80); q('.r135-rate .is-bad').click(); await wait(120); q('[data-action="r137Wv"][data-id="beat"]').click(); await wait(200);
    const rows = qa('.r140-row').map(r => (r.querySelector('.r140-n').textContent)+':'+[].map.call(r.querySelectorAll('.r140-its span u'), u => u.textContent).join('|')), box = q('.r140-ch'), mh = getComputedStyle(box).maxHeight, fits = box.scrollHeight <= box.clientHeight + 1, note = q('.r140-its .is-note').getBoundingClientRect().width > q('.r140-its').getBoundingClientRect().width - 4;
    q('.r140-row .r140-n').click(); await wait(150); const cur = r135Cur(r135Now().j, r135Now().v); qa('.r140-row')[0].querySelector('span button').click(); await wait(200);
    return {rows, fits, mh, note, cur, after:qa('.r140-row').length, head:q('.r137-th b').textContent};`); await shot('tray');
  check('The changes tray is a list: one row per shot, every change on it, nothing clipped, a long note gets its own line', a1.rows.length===3 && /^2:A bit shaky\|“this one drags, cut when he turns around”\|Too long$/.test(a1.rows[0]) && a1.rows[1]==='3:Bad' && a1.rows[2]==='♫:Off the beat' && a1.fits && a1.mh==='none' && a1.note, a1);
  check('The shot number jumps to that shot; × takes one change off', a1.cur===1 && a1.head==='4 changes for v3', a1);

  // ---- 2) Make vN: one short line in the chat, the full list goes to the editor
  const b1 = await ev(`clean0(); const j = await setup(); j.cc = 'sess'; j.r109At = Date.now() - 5000; r135Go(1, false); await wait(100); q('.r135-rate .is-bad').click(); await wait(100); r135Go(0, false); ACTIONS.r137Fix(null, null, 'long'); q('[data-action="r137Wv"][data-id="beat"]').click(); await wait(150); r137S().r137T[j.id] = 'more energy at the start';
    const full = r137Text(j, r94Ver(j), r135Now().L); const W0 = window.r94Work; r94Chat(j.id, full); await wait(200); j.status = 'review';
    const me = j.chat.filter(m => m.who==='me'), last = me[me.length - 1], next = r109Next(j);
    return {n:me.length, text:last.text, hid:last.r140===full, next:next===full, st:j.status, more:last.r140More, plain:(await (async () => { r94Push(j, 'me', 'make the logo bigger'); return r109Next(j); })()).split('\\n\\n').pop()};`);
  check('“Make v3” shows in the chat as one short line; his marks are not written into the chat', b1.n===1 && b1.text==='Make v3 · 2 shots · the whole video · a note' && b1.hid && b1.more==='more energy at the start', b1);
  check('…and the editor still gets the whole list, with anything he types after it', b1.next && b1.plain==='make the logo bigger', b1);
  const b2 = await ev(`clean0(); const j = await setup(); const old = 'Make v3 from v2. He went through it shot by shot; do exactly this and nothing else.\\n\\nShot by shot:\\n- Shot 1 (x): too long.\\n\\nEverything not listed stays the same.'; r94Push(j, 'me', old); await go('review', j); await wait(300);
    const m = j.chat[j.chat.length - 1], shown = qa('.r94-m.is-me p').map(p => p.textContent).join('|'); return {text:m.text, kept:m.r140===old, shown};`);
  check('Older long lists already in a chat are folded into one line too', /^Make v3 · /.test(b2.text) && b2.kept && !/He went through it/.test(b2.shown), b2);

  // ---- 3) a re-cut that was stopped gives the changes back
  const c1 = await ev(`clean0(); const j = await setup(); j.cc = 'sess'; j.r109At = Date.now() - 5000; r135Go(1, false); await wait(100); q('.r135-rate .is-bad').click(); await wait(100); q('[data-action="r137Wv"][data-id="beat"]').click(); await wait(150); r137S().r137T[j.id] = 'faster';
    const X = r135Now(), full = r137Text(j, X.v, X.L), now = Date.now(); r129S().r129M.forEach(m => { if(m.job===j.id && !m.sent) m.sent = now; }); r137S().r137V.forEach(m => { if(m.job===j.id && !m.sent) m.sent = now; }); delete r137S().r137T[j.id];
    r94Chat(j.id, full); await wait(150); const gone = r137Changes(j, X.v).length; j.status = 'queued'; const during = r140Back(j);
    j.status = 'review'; await go('review', j); await wait(400);   // (he pressed Stop: same version, back in Review)
    const back = r137Changes(j, r94Ver(j)).map(c => c.text).join('|'), more = r137S().r137T[j.id], btn = (q('[data-action="r135Send"]') || {}).textContent, line = j.chat.filter(m => m.who==='me').pop().text, nxt = r109Next(j);
    // …pressing it again sends once, not twice
    const full2 = r137Text(j, r94Ver(j), r135Now().L); r129S().r129M.forEach(m => { if(m.job===j.id && !m.sent) m.sent = Date.now(); }); r137S().r137V.forEach(m => { if(m.job===j.id && !m.sent) m.sent = Date.now(); }); delete r137S().r137T[j.id]; r94Chat(j.id, full2); await wait(150); j.status = 'review'; const nx2 = r109Next(j);
    // …and when the version does come, nothing returns
    const o = JSON.parse(JSON.stringify(j.versions[1])); o.v = 3; j.versions.push(o); const later = r140Back(j);
    return {gone, during, back, more, btn, line, nxt, once:nx2===full2, later};`);
  check('He sent his changes and stopped the edit: the changes (and his note) are back in the tray, and Make v3 is there again', c1.gone===0 && c1.during===0 && c1.back==='Bad|Off the beat' && c1.more==='faster' && c1.btn==='Make v3' && c1.line==='Make v3 · not made', c1);
  check('…the stopped list is not sent a second time, and nothing comes back once the version exists', c1.nxt==='Carry on.' && c1.once && c1.later===0, c1);

  // ---- 4) what Op knows about the clips
  const d1 = await ev(`clean0(); const j = await setup(); r135Go(0, false); await wait(100); q('.r135-rate .is-good').click(); await wait(150); r135Go(1, false); await wait(100); q('.r135-rate .is-shaky').click(); await wait(150); const chat = j.chat.length, kb = q('.r140-kb'), kt = kb.textContent; kb.click(); await wait(300);
    const sh = qa('.as-ov').filter(o => !o.classList.contains('hidden')).pop(), title = sh.querySelector('h3, .as-head b, .as-t') ? sh.textContent.slice(0, 60) : sh.textContent.slice(0, 60), rows = [].map.call(sh.querySelectorAll('.r140-mr'), r => r.querySelector('b').textContent+':'+r.querySelector('em').textContent), sums = [].map.call(sh.querySelectorAll('.r140-ms span'), s => s.textContent).join('|');
    const known = r129Known(j); sh.querySelector('.r140-mr button').click(); await wait(250); const left = qa('.r140-mr').length;
    return {chat, kt, title, rows, sums, known:/C001/.test(known), left, wide:sh.querySelector('.r140-mem').scrollWidth <= sh.querySelector('.r140-mem').clientWidth + 1};`); await shot('notes');
  check('A rating never touches the chat; it goes to “Clip notes”, the list Op reads before every later video', d1.chat===0 && d1.kt==='Clip notes' && /What Op knows about your clips/.test(d1.title) && d1.rows.length===2 && d1.rows.slice().sort().join()==='C001:Good,C002:Very shaky' && d1.sums==='1Good|1Very shaky' || d1.sums==='1Very shaky|1Good' && d1.known && d1.left===1 && d1.wide, d1);

  // ---- 5) Post rows
  const e1 = await ev(`clean0(); const a = vid('Ready one', 1, 'done'), b = vid('Ready two', 1, 'done'); ui.view = 'content'; ui.ctTab = 'post'; renderView(); await wait(400); const row = q('.r140-q'), kids = [].map.call(row.children, c => c.tagName==='BUTTON' ? (c.textContent.trim() || c.getAttribute('aria-label')) : c.className.split(' ')[0]).join('|');
    const pd = (q('.r142-dt') || q('.r140-po')).getBoundingClientRect(), po = q('.r140-po').getBoundingClientRect(); q('.r140-mo').click(); await wait(250); const menu = qa('.ctx-item').map(x => x.textContent).join('|'); qa('.ctx-item').find(x => /Not posting/.test(x.textContent)).click(); await wait(300);
    return {kids, play:true, same:Math.abs(pd.height - po.height) < 1 && Math.abs(pd.top - po.top) < 1 && !q('.r140-pd'), menu, left:qa('.r140-q').length, old:qa('.r94-q [data-action="r124Finder"], .r94-q .r90-x').length};`); await shot('post');
  check('A Post row is: play · title · date · Post · ⋯ (Finder, “Not posting this” and, since Round 145, Edit again and Mark as posted are in the menu)', e1.kids==='r94-qn|r94-qw|No date|Post|More' && e1.play && e1.same && e1.menu==='Watch|Edit again|Mark as posted|Show in Finder|Not posting this' && e1.left===1 && e1.old===0, e1);

  // ---- 6) leaner instructions
  const f1 = await ev(`clean0(); const j = vid('Lean', 1); j.niche = 'retail'; const s = r111Sys(j), all = r95Book(); j.niche = 'other-niche'; const s2 = r111Sys(j);
    return {retail:/## 9\\. Supermarket/.test(s), others:/## 8\\. Contracting/.test(s) || /## 10\\. Personal brand/.test(s), p1:/# Part 1: The general editor/.test(s), p3:/# Part 3: What you/.test(s), saved:r94Brain('zzz').length - r94Brain('retail').length, allIn:/## 8\\. Contracting/.test(s2) && /## 10\\. Personal brand/.test(s2)};`);
  check('The editor gets only this video’s niche playbook (the general rules and what he learned stay); an unknown niche still gets all of them', f1.retail && !f1.others && f1.p1 && f1.p3 && f1.saved > 8000 && f1.allIn, f1);

  // ---- 7) one Meta key for the team
  await ev(`window.__mt = {key:false, calls:[], post:[]}; const A = window.operatorApp;
    A.mtAccounts = async () => __mt.key ? {ok:true, who:'Operator', accounts:[{_id:'meta:fb:11', platform:'facebook', displayName:'JJS Construction', pageId:'11', canPost:true}, {_id:'meta:ig:21', platform:'instagram', displayName:'JJS Construction', username:'jjsbuilds', pageId:'11', igId:'21', canPost:true}, {_id:'meta:ig:22', platform:'instagram', displayName:'Someone Else', username:'other', pageId:'12', igId:'22', canPost:true}]} : {ok:false, noKey:true};
    A.mtKey = async (t) => { if(!/^EAA/.test(t)) return {ok:false, error:'That doesn’t look like a Meta access token.'}; __mt.key = true; return {ok:true}; }; A.mtForget = async () => { __mt.key = false; return {ok:true}; };
    const day = (n) => new Date(Date.now() - n*86400000).toISOString();
    A.mtGet = async (p, q) => { __mt.calls.push(p);
      if(p==='/me/adaccounts') return {ok:true, data:{data:[{account_id:'901', name:'JJS Construction', currency:'USD'}, {account_id:'902', name:'Other Co', currency:'USD'}]}};
      if(p==='/21') return {ok:true, data:{username:'jjsbuilds', followers_count:1840, media_count:3}};
      if(p==='/21/media') return {ok:true, data:{data:[{id:'m1', caption:'The cheapest bid cost her forty grand. Here is why.', media_product_type:'REELS', timestamp:day(3), like_count:310, comments_count:12}, {id:'m2', caption:'Meet the crew that shows up on time', media_product_type:'REELS', timestamp:day(40), like_count:40, comments_count:1}, {id:'m3', caption:'Our old truck wrap', media_type:'IMAGE', timestamp:day(200), like_count:22, comments_count:0}]}};
      if(/^\\/m\\d\\/insights$/.test(p)) return /views/.test(q.metric) ? {ok:true, data:{data:[{name:'views', values:[{value:p==='/m1/insights' ? 9400 : 800}]}, {name:'reach', values:[{value:5000}]}, {name:'saved', values:[{value:31}]}, {name:'shares', values:[{value:7}]}]}} : {ok:true, data:{data:[{name:'reach', values:[{value:300}]}]}};
      if(p==='/act_901/ads') return {ok:true, data:{data:[{id:'a1', name:'Price ad boost', effective_status:'ACTIVE', creative:{effective_instagram_media_id:'m1', body:'The cheapest bid cost her forty grand.'}, insights:{data:[{spend:'120.50', impressions:'8000', reach:'6000', clicks:'96', ctr:'1.2', actions:[{action_type:'lead', value:'14'}]}]}}, {id:'a2', name:'Old brand ad', effective_status:'PAUSED', creative:{body:'Family owned since 1998'}, insights:{data:[{spend:'300', impressions:'20000', clicks:'60', ctr:'0.3'}]}}, {id:'a3', name:'Never ran', effective_status:'PAUSED', creative:{}}]}};
      return {ok:false, error:'nope'}; };
    A.znAccounts = async () => { const m = await A.mtAccounts(); return m.ok ? {ok:true, accounts:m.accounts, meta:{key:true, ok:true, who:m.who}} : {ok:false, status:401, error:'no posting key'}; };
    A.znPost = async (o) => { __mt.post.push(o); return {ok:true, id:'mt_1', status:o.publishNow ? 'posting' : 'scheduled', platforms:o.platforms.map(x => ({platform:x.platform, accountId:x.accountId, status:'pending'}))}; }; return 1`);
  const g1 = await ev(`clean0(); r132S().on = {review:true}; ui.view = 'content'; ui.ctTab = 'workers'; ui.r151W = 'full'; renderView(); await wait(300); const row0 = q('.r140-mrow').textContent; q('.r140-mrow [data-action="r140Meta"]').click(); await wait(400);
    const sh = () => qa('.as-ov').filter(o => !o.classList.contains('hidden')).pop(); const how = sh().querySelectorAll('.r140-how li').length; sh().querySelector('#r140Key').value = 'nope'; await ACTIONS.r140Key(); await wait(200); const bad = (sh().querySelector('.r139-pe') || {}).textContent;
    sh().querySelector('#r140Key').value = 'EAAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'; await ACTIONS.r140Key(); await wait(500);
    const L = Object.assign({}, r103Kit(__c1.id).mt), L2 = Object.assign({}, r103Kit(__c2.id).mt || {}), okb = sh().querySelector('.r140-ok b').textContent, sels = sh().querySelectorAll('.r140-cr select').length, opt = [].map.call(sh().querySelector('[data-r140ig="'+__c2.id+'"]').options, o => o.textContent).join('|');
    const s2 = sh().querySelector('[data-r140ig="'+__c2.id+'"]'); s2.value = '22'; s2.dispatchEvent(new Event('change', {bubbles:true})); await wait(200); const L3 = Object.assign({}, r103Kit(__c2.id).mt); const s3 = sh().querySelector('[data-r140ig="'+__c2.id+'"]'); s3.value = ''; s3.dispatchEvent(new Event('change', {bubbles:true})); await wait(200);
    qa('.as-ov').forEach(o => o.classList.add('hidden')); renderView(); await wait(300);
    return {row0, how, bad, L, L2, okb, sels, opt, L3, L4:Object.assign({}, r103Kit(__c2.id).mt), row1:q('.r140-mrow').textContent, team:await opRunTool('team_status', {})};`); await shot('meta');
  check('Workers has one Meta row: paste one key (with the four steps beside it); a wrong key says why', /^MetaOne key lets the team read posts and ads, and post what you approveConnect$/.test(g1.row0) && g1.how===4 && /doesn’t look like a Meta access token/.test(g1.bad || ''), g1);
  check('Connected: each client is matched to their Instagram and ad account by name, and he can change it', g1.okb==='Connected as Operator' && g1.L.ig==='21' && g1.L.user==='jjsbuilds' && g1.L.page==='11' && g1.L.ad==='act_901' && !g1.L2.ig && g1.sels===4 && g1.opt==='No Instagram|@jjsbuilds|@other' && g1.L3.ig==='22' && !g1.L4.ig && g1.row1==='MetaConnected as Operator · 1 client linkedClients', g1);
  check('Op can see the connection', /Meta key: connected as Operator\. Clients linked \(posts and ads are read, approved posts can go out\): JJS Construction/.test(g1.team), g1.team.slice(-200));
  const g2 = await ev(`const a = vid('Price ad', 1, 'done', {postedAt:Date.now() - 3*86400000}), b = vid('Crew intro', 1, 'done'); r130J(a).cap = 'The cheapest bid cost her forty grand. Here is why.'; r130J(b).cap = 'Meet the crew that shows up on time'; r136Set(b, {views:55}); __mt.calls.length = 0; r132S().log.length = 0;
    await r139ProfRead(__c1.id, true); const P = r139S().prof[__c1.id], D = r140S().mt[__c1.id], txt = r139ProfText(__c1.id), look = await r132Prompt({kind:'look', ref:__c1.id, key:'look:'+__c1.id, label:'x'});
    return {via:P.via, n:P.posts.length, hit:P.hit, f:P.followers, m1:P.posts[0], A:Object.assign({}, a.r136), B:Object.assign({}, b.r136), ads:D.ads.map(x => x.name+':'+x.spend+':'+x.res+':'+(x.ours || '')), txt, look:/Their ads \\(through Meta/.test(look.user) && /Compare paid and organic/.test(look.user), log:r132S().log[0].t, get:__mt.calls.filter(p => !/insights/.test(p)).join(), ins:__mt.calls.filter(p => /insights/.test(p)).length};`);
  check('The Analyst reads a linked client through the key: posts with views, reach, saves and shares, matched to our videos; typed numbers stay', g2.via==='meta' && g2.n===3 && g2.hit===2 && g2.f===1840 && g2.m1.views===9400 && g2.m1.saves===31 && g2.m1.shares===7 && g2.A.views===9400 && g2.A.from==='social' && g2.B.views===55 && g2.get==='/21,/21/media,/act_901/ads' && g2.ins===3, g2);
  check('…and the ads: spend and results per ad, which ad is one of our videos (its spend lands on that video), and he is told to compare paid with organic', g2.ads.join('|')==='Old brand ad:300:0:|Price ad boost:120.5:14:Price ad' && g2.A.spend===120.5 && /Price ad boost \(running\): \$121 spent, 8K shown, 1\.20% clicked, 14 leads \(\$8\.61 each\) · our video “Price ad”/.test(g2.txt) && /\$421 spent in all, 14 results/.test(g2.txt) && g2.look && g2.log==='Analyst: read @jjsbuilds, 3 posts and 2 ads through Meta, 2 matched to our videos', g2);

  // ---- 8) a post goes out through Meta after his OK
  const h1 = await ev(`const j = vid('Go live', 1, 'done'); r130J(j).cap = 'A caption #jjs'; r130J(j).when = 'later'; r130J(j).date = addDays(todayStr(), 2); r130J(j).time = '18:00'; await r93ZnLoad(true); await wait(200); __mt.post.length = 0;
    const o = vid('Not linked', 1, 'done', {clientId:__c2.id}); r130J(o).cap = 'x'; ACTIONS.r94PostOpen(null, null, o.id); await wait(400); const plain = qa('#r130Post .r130-ft button').map(x => x.textContent).join('|'); r130Close();
    ACTIONS.r94PostOpen(null, null, j.id); await wait(400); const ft = qa('#r130Post .r130-ft button').map(x => x.textContent).join('|'); __ask.length = 0; __yes = false; q('#r130Post [data-r140="post"]').click(); await wait(350);
    const A0 = __ask[0] || {}, asked = A0.title==='Schedule this post?' && /^“Go live” goes to Instagram @jjsbuilds and the Facebook Page JJS Construction on .*\\. It is public once it is out\\.$/.test(A0.text) && A0.ok==='Schedule', before = __mt.post.length;
    return {plain, ft, asked, before};`); await shot('ask');
  check('The composer of a linked client offers “Schedule through Meta” (Business Manager stays beside it); an unlinked client is as before', h1.plain==='Already posted|Schedule in Business Manager' || /Post in Business Manager$/.test(h1.plain) ? h1.ft==='Already posted|In Business Manager|Schedule through Meta' : false, h1);
  check('Pressing it asks first, naming the accounts and the time; nothing is sent before his yes', h1.asked && h1.before===0, h1);
  const h2 = await ev(`__yes = true; q('#r130Post [data-r140="post"]').click(); await wait(900); const j = r94S().jobs.find(x => x.title==='Go live'), o = __mt.post[0] || {};
    return {n:__mt.post.length, plats:(o.platforms || []).map(p => p.accountId).sort().join(), cap:o.content, now:o.publishNow, when:o.scheduledFor, file:/\\.mp4$/i.test(o.file || ''), posted:!!j.postedAt, open:!!document.getElementById('r130Post'), log:r132S().log[0].t, ready:r94Ready().some(x => x.id===j.id)};`);
  check('After his yes it goes to Meta once: both accounts, his caption, the day and time; the video leaves “Ready to post”', h2.n===1 && h2.plats==='meta:fb:11,meta:ig:21' && h2.cap==='A caption #jjs' && h2.now===false && /T18:00:00$/.test(h2.when) && h2.posted && !h2.open && !h2.ready && /^Scheduled through Meta after your OK: “Go live”/.test(h2.log), h2);
  const h3 = await ev(`A = window.operatorApp; const z = A.znPost; A.znPost = async () => ({ok:false, error:'Meta won’t let the key post to JJS Construction.'}); const j = vid('Refused', 1, 'done'); r130J(j).cap = 'c'; const r = await r72PhoneCall('edPostGo', {job:j.id}); A.znPost = z; const ed = r94PhoneEd();
    return {ok:r.ok, err:r.error, posted:!!j.postedAt, meta:ed.meta, posts:ed.posts.map(p => p.title+':'+p.when+':'+p.to)};`);
  check('Meta says no: he is told why and the video stays ready to post', h3.ok===false && /won’t let the key post/.test(h3.err) && !h3.posted, h3);

  // ---- 9) the phone
  check('The phone gets the Meta state and the posts he can approve there', h3.meta && h3.meta.ok && h3.meta.linked===1 && h3.posts.some(p => /^Refused:now:Instagram @jjsbuilds and the Facebook Page JJS Construction$/.test(p)), h3);
  {
    await ev(`__mt.post.length = 0; __yes = true; return 1`);
    const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message)); const said = []; p.on('dialog', (d) => { said.push(d.message()); d.accept(); });
    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
    await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
    await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
      if(/\/api\/call/.test(url)){ calls.push(body.name); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
      else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
      else if(/\/api\/video/.test(url)) return r.fulfill({status:404, body:''});
      r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
    await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
    await p.goto('http://op.local/'); await p.waitForTimeout(1600);
    await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500);
    await p.evaluate(() => window.__go('Bots')); await p.waitForTimeout(900);
    const pq = await p.evaluate(() => ({head:(document.querySelector('.epost > b') || {}).textContent || '', rows:[].map.call(document.querySelectorAll('.epo'), (x) => x.querySelector('b').textContent+':'+x.querySelector('button').textContent)}));
    await p.screenshot({path:path.join(OUT, 'r140-phone.png')});
    await p.evaluate(() => { window.__said = []; window.confirm = (m) => { window.__said.push(String(m)); return true; }; }); await p.click('.epo [data-pgo]'); await p.waitForTimeout(1500); (await p.evaluate(() => window.__said)).forEach((m) => said.push(m));
    const after = await p.evaluate(() => document.querySelectorAll('.epo').length), sent = await ev(`return {n:__mt.post.length, posted:!!r94S().jobs.find(x => x.title==='Refused').postedAt}`);
    check('The phone lists “Posts to approve”; a tap asks first, then it goes out through Meta and leaves the list', pq.head==='Posts to approve' && pq.rows.join()==='Refused:Post now' && /^Post this now to Instagram @jjsbuilds and the Facebook Page JJS Construction\? It is public once it is out\.$/.test(said[0] || '') && calls.indexOf('edPostGo') >= 0 && sent.n===1 && sent.posted && after===0 && perr.length===0, {pq, said, sent, after, perr});
    await ctx.close();
  }
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
