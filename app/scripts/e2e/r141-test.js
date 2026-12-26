// Round 141: the Analyst is a content analyst: what is working, what is not, and a brief that sets the Script writer going.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r141.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r141-'+n+'.png')});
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
  await ev(`window.clean1 = () => { clean0(); r94Clients().forEach(c => { delete r131C(c.id).r141; r131C(c.id).scripts = []; }); const W = r132S(); W.q = []; W.did = {}; W.on = {review:false, scripts:false, caps:false}; ui.r141C = ''; }; r132Tick = async function(){}; return 1`);
  const ANS = JSON.stringify({about:'Six videos, the price ones lead.', topics:[{name:'What did well', points:['Price ad: 9.4K views']}], angles:['A day on site'], never:['Truck wraps'],
    working:[{what:'Opening on a price mistake', proof:'Price ad 9.4K views against a usual 800'}, {what:'The owner talking on site', proof:'Both top videos'}], notWorking:[{what:'Crew intros with music only', proof:'Crew intro 55 views'}],
    next:[{title:'The quote that left out the permit', hook:'This quote was eight grand cheaper. Here is what it left out.', why:'Price mistakes are working'}, {title:'Three things I check before I sign', hook:'I walk away if I see this.', why:'The owner on site'}, 'What a change order really costs']});

  // ---- 1) the Analyst is asked to analyse the content
  const a1 = await ev(`clean1(); const a = vid('Price ad', 1, 'done', {postedAt:Date.now() - 3*86400000}), b = vid('Crew intro', 1, 'done', {postedAt:Date.now() - 9*86400000}); r136Set(a, {views:9400, likes:310}); r136Set(b, {views:55});
    const p = await r132Prompt({kind:'look', ref:__c1.id, key:'look:'+__c1.id, label:'x'}); return {sys:p.sys, max:p.max, user:/Price ad/.test(p.user)};`);
  check('The Analyst’s look is a content analysis: patterns against the numbers, what is working, what is not, and the next videos to make', /You are a content analyst first\. Set the videos against each other and against the numbers: the hook, the topic, the format, the length, who is on screen, the ask\./.test(a1.sys) && /"working":\[\{"what":/.test(a1.sys) && /"notWorking":\[/.test(a1.sys) && /"next":\[\{"title":"a video to make next","hook":/.test(a1.sys) && /"about":/.test(a1.sys) && /working and notWorking need numbers behind them/.test(a1.sys) && a1.max >= 2600 && a1.user, {max:a1.max, sys:a1.sys.slice(0, 500)});

  // ---- 2) his answer becomes the brief, and the Script writer is set going
  const b1 = await ev(`const W = r132S(); W.on.review = true; W.on.scripts = true; r131C(__c1.id).scripts = [1, 2, 3, 4, 5].map(i => ({id:'s'+i, title:'Old '+i, st:'draft', script:['x'], at:Date.now()})); W.did['scr:'+__c1.id] = Date.now(); W.log.length = 0;
    await r136LookTake(__c1.id, ${JSON.stringify(ANS)}); await wait(150); const B = JSON.parse(JSON.stringify(r141B(__c1.id))), q = W.q.find(x => x.kind==='scripts' && x.ref===__c1.id), d = r134Docs(__c1.id).find(x => x.kind==='videos');
    r132Plan(); const once = W.q.filter(x => x.kind==='scripts' && x.ref===__c1.id).length, other = W.q.filter(x => x.kind==='scripts' && x.ref===__c2.id && x.r141).length;
    return {B, q:q && {n:q.n, label:q.label, r141:q.r141}, once, other, log:W.log[0].t, study:!!(d && d.study && d.study.about)};`);
  check('His answer is kept as the brief: what is working and what is not (each with its proof), and the next videos with their opening lines', b1.B.working.length===2 && b1.B.working[0].what==='Opening on a price mistake' && /9\.4K views/.test(b1.B.working[0].proof) && b1.B.not.length===1 && b1.B.next.length===3 && b1.B.next[0].hook==='This quote was eight grand cheaper. Here is what it left out.' && b1.B.next[2].title==='What a change order really costs' && b1.study, b1);
  check('A new brief is work for the Script writer right away, even with five scripts already waiting; only for that client, only once', b1.q && b1.q.n===3 && b1.q.r141===1 && b1.q.label==='Scripts from the Analyst’s brief for JJS Construction' && b1.once===1 && b1.other===0 && b1.log==='Analyst → Script writer: JJS Construction, 2 working, 1 not working, 3 to make next', b1);
  const b2 = await ev(`const W = r132S(), q = W.q.find(x => x.kind==='scripts' && x.ref===__c1.id), p = await r132Prompt(q);
    const line = r132Apply(q, JSON.stringify({scripts:[{title:'The quote that left out the permit', type:'organic', len:'30 seconds', goal:'Builds on price mistakes', on:'owner', script:['This quote was eight grand cheaper.', 'Here is what it left out.'], shots:['the quote'], notes:''}, {title:'Three things I check before I sign', type:'organic', len:'30 seconds', goal:'Owner on site', on:'owner', script:['I walk away if I see this.'], shots:[], notes:''}]}), 'mac');
    const B = r141B(__c1.id), rows = r131C(__c1.id).scripts.filter(x => x.r141).map(x => x.title); W.q = W.q.filter(x => x!==q); r132Plan(); const again = W.q.filter(x => x.kind==='scripts' && x.ref===__c1.id && x.r141).length;
    return {user:p.user, line, used:!!B.usedAt, wrote:B.wrote, rows, again};`);
  check('The Script writer is told the brief: his picks first, in his order; every script says what it builds on; nothing that is not working', /The Analyst’s brief \(from how their content is doing\):\nWorking:\n- Opening on a price mistake \(Price ad 9\.4K views against a usual 800\)\n- The owner talking on site \(Both top videos\)\nNot working:\n- Crew intros with music only \(Crew intro 55 views\)\nMake next, his picks, best first:\n1\. The quote that left out the permit · opens with “This quote was eight grand cheaper\. Here is what it left out\.” · Price mistakes are working\n2\. /.test(b2.user) && /Write his “Make next” picks first, in his order, then your own ideas\./.test(b2.user) && /\nWrite 3 new scripts\./.test(b2.user) && !/From the analyst \(how their videos did\)/.test(b2.user), b2.user.slice(-900));
  check('What he writes from it is marked and logged, and the same brief is not handed over twice', /^Script writer: wrote 2 scripts for JJS Construction from the Analyst’s brief$/.test(b2.line) && b2.used && b2.wrote===2 && b2.rows.length===2 && b2.again===0, b2);
  const b3 = await ev(`clean1(); const W = r132S(); W.on.review = true; W.on.scripts = true; await r136LookTake(__c1.id, JSON.stringify({about:'x', topics:[], angles:['a']})); const none = r141B(__c1.id), q0 = W.q.filter(x => x.r141).length;
    W.on.scripts = false; await r136LookTake(__c1.id, ${JSON.stringify(ANS)}); await wait(100); const off = W.q.filter(x => x.kind==='scripts').length, has = !!r141B(__c1.id), p = await r132Prompt({kind:'scripts', key:'scr:'+__c1.id, ref:__c1.id, n:2, label:'x'});
    return {none:!!none, q0, off, has, told:/The Analyst’s brief/.test(p.user)};`);
  check('An answer with no brief changes nothing; with the Script writer off nothing is queued, and he still gets the brief when he next writes', !b3.none && b3.q0===0 && b3.off===0 && b3.has && b3.told, b3);

  // ---- 3) Workers shows it
  const c1 = await ev(`ui.view = 'content'; ui.ctTab = 'workers'; ui.r151W = 'full'; renderView(); await wait(400); const s = q('.r141'), cols = q('.r132').children.length, right = q('.r141-r'), kids = [].map.call(right.children, x => (x.querySelector('h3') || {}).textContent).join('|');
    const out = {cols, kids, h:s.querySelector('h3').textContent, chips:[].map.call(s.querySelectorAll('.r141-cl button'), x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join('|'), groups:[].map.call(s.querySelectorAll('.r141-g'), g => g.querySelector('h4').textContent+':'+g.querySelectorAll('li').length).join('|'), first:s.querySelector('.r141-g.is-up li').textContent, next:s.querySelector('.r141-g ol li').textContent, by:s.querySelector('.r132-by').textContent, btn:s.querySelector('[data-action="r141Look"]').textContent};
    s.querySelectorAll('.r141-cl button')[1].click(); await wait(250); out.other = (q('.r141 .r131-be') || {}).textContent; out.btn2 = q('.r141 [data-action="r141Look"]').textContent; q('.r141-cl button').click(); await wait(200);
    out.team = await opRunTool('team_status', {}); out.ph = r94PhoneEd().briefs; return out;`); await shot('brief');
  check('Workers has “What’s working” per client: Working, Not working (with the proof) and what goes to the Script writer', c1.cols===2 && c1.kids==='What’s working|Research|Daily report' && c1.h==='What’s working' && /^JJS Construction\*\|Brothers Mechanical$/.test(c1.chips) && c1.groups==='Working:2|Not working:1|To the Script writer:3' && c1.first==='Opening on a price mistakePrice ad 9.4K views against a usual 800' && c1.next==='The quote that left out the permit“This quote was eight grand cheaper. Here is what it left out.”' && c1.btn==='Look again' && c1.other==='No brief yet.' && c1.btn2==='Look now', c1);
  check('Op and the phone get the brief too', /The Analyst’s brief to the Script writer:\n## JJS Construction\nWorking:\n- Opening on a price mistake/.test(c1.team) && c1.ph.length===1 && c1.ph[0].client==='JJS Construction' && c1.ph[0].working.length===2 && c1.ph[0].next[0]==='The quote that left out the permit', {team:c1.team.slice(-400), ph:c1.ph});
  {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
    check('The phone page shows the brief in Workers → Reports, with the Daily report', /function briefsHtml\(\)/.test(src) && /What’s working · /.test(src) && /<h2>Daily report<\/h2>/.test(src) && /<h2>What’s working<\/h2>'\+briefsHtml\(\)/.test(src), 0);
  }
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
