// Round 136: the workers are one team: results on posted videos → Analyst → Script writer → Editor → Copywriter.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r136.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r136-'+n+'.png')});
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

  await ev(`window.__chat = []; r94Chat = function(id, text){ __chat.push([id, text]); return Promise.resolve(); }; window.__srt = {};
    window.operatorApp.edReadText = async (o) => window.__srt[o.file] || null; window.operatorApp.cdSave = async () => ({ok:true, file:'/App/x.txt'}); window.operatorApp.cdRead = async () => ''; window.operatorApp.cdDel = async () => ({ok:true});
    window.STUDY = JSON.stringify({about:'Three ads; the price one did best.', topics:[{name:'Hooks used', points:['The cheapest bid cost her forty grand.']}, {name:'What did well', points:['“Big one”: 9K views, opened on a number']}, {name:'What fell flat', points:['“Small one”: a slow walk-through']}], quotes:[], angles:['A second price story: the change order'], never:['Slow walk-throughs']});
    window.hold = () => { const W = r132S(); r94Clients().forEach(c => { W.did['scr:'+c.id] = Date.now(); }); }; return 1`);

  // ---- 1) how a posted video did
  const a1 = await ev(`clean(); const j = vid('Posted one', {postedAt:Date.now() - 2*86400000}); vid('Ready one'); ui.view = 'content'; ui.ctTab = 'post'; renderView(); await wait(300);
    const B = () => [].map.call(document.querySelectorAll('[data-action="r136Res"]'), b => b.textContent+':'+b.className.replace(/btn\\S*\\s*/g, '').trim()), b0 = B(); document.querySelector('[data-action="r136Res"]').click(); await wait(250);
    const sh = [].filter.call(document.querySelectorAll('.as-ov'), o => !o.classList.contains('hidden')).pop(), labels = [].map.call(sh.querySelectorAll('.r136-g span'), x => x.textContent).join('|'), seg = [].map.call(sh.querySelectorAll('.r136-seg button'), x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join('|');
    sh.querySelector('[data-r136="views"]').value = '12.4k'; sh.querySelector('[data-r136="likes"]').value = '310'; sh.querySelector('[data-action="r136Rate"][data-id="up"]').click(); await wait(150);
    const kept = document.querySelector('.r136-res [data-r136="views"]').value, seg2 = document.querySelector('.r136-seg .is-on').textContent; document.querySelector('[data-action="r136Save"]').click(); await wait(300); const P = Object.assign({}, j.r136), b1 = B();
    const t1 = await opRunTool('video_results', {video:'posted', views:20000, comments:12, worked:false}), t2 = await opRunTool('video_results', {video:'zzz'}), t3 = await opRunTool('video_results', {video:'one', views:5}); await wait(100); const b2 = B();
    document.querySelector('[data-action="r136Res"]').click(); await wait(200); document.querySelectorAll('.r136-res [data-r136]').forEach(i => { i.value = ''; }); document.querySelector('[data-action="r136Rate"][data-id=""]').click(); await wait(120); document.querySelector('[data-action="r136Save"]').click(); await wait(250);
    return {b0, labels, seg, kept, seg2, P:{views:P.views, likes:P.likes, rate:P.rate}, b1, t1, t2, t3, b2, gone:!j.r136, b3:B(), tool:OP_TOOLS.some(t => t.name==='video_results')};`); await shot('results');
  check('Post → Posted: each posted video has “Results” (views, likes, comments, shares, saves, leads, worked or not)', a1.b0.join()==='Results:r136-rb' && a1.labels==='Views|Likes|Comments|Shares|Saves|Leads' && a1.seg==='It worked|Not sure*|It didn’t' && a1.kept==='12400' && a1.seg2==='It worked' && a1.P.views===12400 && a1.P.likes===310 && a1.P.rate==='up' && a1.b1.join()==='12.4K views:r136-rb is-set is-up', a1);
  check('Op can take the numbers in the chat; it asks when the video is unclear; clearing them takes the results away', a1.tool && a1.t1==='Saved for “Posted one”: 20K views, 310 likes, 12 comments, he says it did not work.' && /^No video called that/.test(a1.t2) && /^More than one matches: “Posted one” \(JJS Construction\), “Ready one”/.test(a1.t3) && /is-down/.test(a1.b2[0]) && a1.gone && a1.b3.join()==='Results:r136-rb', a1);

  // ---- 2) the Analyst looks, then the Script writer writes
  const b1 = await ev(`clean(); const A = vid('Small one', {postedAt:Date.now() - 86400000}), B = vid('Big one', {postedAt:Date.now() - 86400000}), C = vid('Mid one'); r136Set(A, {views:1000}); r136Set(B, {views:'9k', rate:'up'}); r136Set(C, {views:3000});
    const W = r132S(); W.on.review = true; W.on.scripts = true; W.did.review = todayStr(); await go(); const line = [].map.call(document.querySelectorAll('.r132-w'), w => w.querySelector('b').textContent+':'+w.querySelector(':scope > span').textContent)[0], flow = !!document.querySelector('.r132-ws.r136-flow');
    r132Plan(); const q0 = W.q.map(q => q.kind+':'+(q.ref===__c1.id ? 'JJS' : q.ref===__c2.id ? 'BM' : '')+':'+q.label);
    __say.push(STUDY); await r132Tick(); await wait(300); const ask = __ai[0], d = r134Docs(__c1.id).find(x => x.kind==='videos'), log = W.log[0].t;
    r132Plan(); const q1 = W.q.filter(q => q.st==='wait').map(q => q.kind+':'+(q.ref===__c1.id ? 'JJS' : 'BM')); const sq = W.q.find(q => q.kind==='scripts' && q.ref===__c1.id), p = await r132Prompt(sq);
    await wait(20); r136Set(C, {views:4000, rate:'up'}); r132Plan(); const again = W.q.filter(q => q.kind==='look').length; delete W.did['look:'+__c1.id]; W.q = W.q.filter(q => q.kind!=='scripts'); r132Plan(); const again2 = W.q.filter(q => q.st==='wait').map(q => q.kind).join();
    return {line, flow, q0, sys:/You are the analyst/.test(ask.system) && /What did well/.test(ask.system), user:ask.messages[0].content, d:d && {n:d.n, res:d.res, about:d.study.about}, log, q1, pu:p.user, ps:/"notes":"to the editor: the first shot for the hook/.test(p.sys), again, again2};`); await shot('team');
  check('Workers are one line: Analyst → Script writer → Editor → Copywriter; the Analyst says how many clients it has to look over', b1.flow && b1.line==='Analyst:1 client to look over', b1);
  check('The Analyst goes first: a client’s scripts wait for its look at that client (others are not held up)', b1.q0[0]==='look:JJS:Look over JJS Construction’s videos' && !b1.q0.some(q => /^scripts:JJS/.test(q)) && b1.q0.some(q => /^scripts:BM/.test(q)), b1);
  check('It reads every video with its results (and how each compares with their usual)', b1.sys && /### Small one \(30 sec, [^)]*, posted\)\nResults: 1K views \(below their usual\)\nNobody talks/.test(b1.user) && /### Big one[^\n]*\nResults: 9K views, he says it worked \(above their usual\)/.test(b1.user) && /### Mid one \(30 sec, [^)]*, not posted\)\nResults: 3K views\n/.test(b1.user), b1);
  check('What it found becomes the client’s “Their videos” study and is handed to the Script writer', b1.d && b1.d.n===3 && b1.d.res===3 && /price one did best/.test(b1.d.about) && b1.log==='Analyst → Script writer: JJS Construction, 3 videos looked over, 3 with results' && b1.q1.indexOf('scripts:JJS') >= 0 && b1.q1.indexOf('look:JJS') < 0, b1);
  check('The Script writer is told what worked and what fell flat, and writes notes for the editor on every script', /From the analyst \(how their videos did\):\nWorked: “Big one”: 9K views, opened on a number\nFell flat: “Small one”: a slow walk-through\nBuild most of the new ones on what worked[^\n]*\n\nWrite \d new scripts\./.test(b1.pu) && b1.ps, {pu:b1.pu.slice(0, 700), ps:b1.ps});
  check('New results bring the Analyst back (at most once a day per client), again before more scripts', b1.again===0 && /^look/.test(b1.again2), {again:b1.again, again2:b1.again2});

  // ---- 3) the Script writer checks the editor's cut
  const c1 = await ev(`clean(); const W = r132S(); const s = r90Shoot(__c1.id, todayStr(), true); s.guide = {ov:{}, videos:[{id:'gv1', title:'The ask', script:['The cheapest bid cost her forty grand.', 'Here is why.', 'Call us before you sign.'], shots:[], notes:'Fast, end on the phone number'}], interview:[], broll:[], reminders:[], ideas:[]};
    const j = vid('The ask', {status:'review', shootId:s.id, r98Vid:'gv1'}); j.versions[0].srt = '/V/ask.srt'; __srt['/V/ask.srt'] = '1\\n00:00:00,000 --> 00:00:02,000\\nThe cheapest bid cost her forty grand.\\n\\n2\\n00:00:02,000 --> 00:00:04,000\\nHere is why.\\n'; const k = vid('No script', {status:'review'}); k.versions[0].srt = '/V/ask.srt';
    W.on.scripts = true; hold(); r132Plan(); const q = W.q.map(x => x.kind+':'+x.label); __say.push(JSON.stringify({ok:false, missing:['Call us before you sign.'], note:'The ask at the end is gone.'})); await r132Tick(); await wait(250); const ask = __ai[0], chk = Object.assign({}, j.versions[0].r136Chk), log = W.log[0].t;
    r132Plan(); const more = W.q.filter(x => x.kind==='check' && x.st==='wait').length; ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = j.id; ui.r94RevV = null; ui.r107T = j.id; renderView(); await wait(350);
    const card = document.querySelector('.r136-chk'), txt = card && card.textContent.replace(/\\s+/g, ' ').trim(); if(card) card.querySelector('[data-action="r136ChkSend"]').click(); await wait(250);
    return {q, sys:/You are the script writer/.test(ask.system), user:ask.messages[0].content, chk:{ok:chk.ok, n:chk.missing && chk.missing.length, note:chk.note}, log, more, txt, chat:__chat.slice(-1)[0], jid:j.id, gone:!document.querySelector('.r136-chk')};`); await shot('check');
  check('When the editor’s cut of a script reaches Review, the Script writer compares what is said with the script', c1.q.join()==='check:Check “The ask” against its script' && c1.sys && /^Script “The ask”:\nThe cheapest bid cost her forty grand\.\nHere is why\.\nCall us before you sign\.\n\nEdit notes: Fast, end on the phone number\n\nWhat the cut \(v1\) says:\nThe cheapest bid cost her forty grand\. Here is why\./.test(c1.user) && c1.more===0, c1);
  check('If lines that matter are missing, Review says so and one button sends it to the editor', c1.chk.ok===false && c1.chk.n===1 && c1.log==='Script writer → Editor: “The ask” leaves out 1 line' && /^Script writer ?Send to the editor ?× ?The ask at the end is gone\. ?Call us before you sign\.$/.test(c1.txt || '') && c1.chat && c1.chat[0]===c1.jid && c1.chat[1]==='From the script writer: The ask at the end is gone.\nMissing from the cut:\n- “Call us before you sign.”\nPut these back and keep everything else.' && c1.gone, c1);

  // ---- 4) the editor hands the video to the Copywriter
  const d1 = await ev(`clean(); r94S().r136T0 = Date.now() - 3600000; const W = r132S(); const old = vid('Old cut'); old.versions[0].at = Date.now() - 2*3600000; old.versions[0].plan.post.caption = 'Editor wrote this';
    const fin = vid('New cut'); fin.versions[0].plan.post.caption = 'Editor wrote this too'; const rev = vid('In review', {status:'review'}); rev.versions[0].plan.post.caption = 'Rough'; const mine = vid('Mine'); r130J(mine).cap = 'I wrote it'; r130J(mine).capBy = 'me';
    r134Docs(__c1.id).push({id:'vd', title:'Their videos', kind:'videos', src:'auto', on:true, n:4, res:0, study:JSON.parse(STUDY)});
    W.on.caps = true; await go(); const line = [].map.call(document.querySelectorAll('.r132-w'), w => w.querySelector('b').textContent+':'+w.querySelector(':scope > span').textContent)[3]; r132Plan(); const q = W.q.map(x => x.label);
    __say.push(JSON.stringify({caption:'She saved forty grand.\\nHere is how.', hashtags:['nyc']})); await r132Tick(); await wait(250); const ask = __ai[0];
    return {line, q, cap:r130Cap(fin), by:fin.r130 && fin.r130.capBy, user:/What has worked for this client \\(from the analyst\\): “Big one”: 9K views, opened on a number/.test(ask.messages[0].content), log:W.log[0].t, oldCap:r130Cap(old), mineCap:r130Cap(mine)};`);
  check('Every video the editor finishes goes to the Copywriter (finished first, then the ones in Review); older videos and captions he wrote are left alone', d1.line==='Copywriter:2 videos waiting for copy' && d1.q.join('|')==='Copy for “New cut”|Copy for “In review”' && d1.oldCap==='Editor wrote this' && d1.mineCap==='I wrote it', d1);
  check('The Copywriter writes it knowing what has worked for the client, and the hand-off is logged', d1.cap==='She saved forty grand.\nHere is how.\n\n#nyc' && d1.by==='op' && d1.user && d1.log==='Editor → Copywriter: copy for “New cut”', d1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
