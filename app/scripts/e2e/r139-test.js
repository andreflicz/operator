// Round 139: ratings carry over, use-here, bad colors, clip use, caption look, model versions, worker names, Analyst profiles, ads.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r139.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r139-'+n+'.png')});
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
    window.__chat = []; r94Chat = function(id, text){ __chat.push([id, text]); return Promise.resolve(); };
    r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'planning'; await new Promise(r => { __gate[j.id] = r; }); if(j.cancel) throw new Error('Stopped'); j.status = 'review'; };
    r90Shoots().length = 0; clean(); return 1`);
  await ev(`r94Work0 = r94Work; await wait(700); const C = state.business.clients; C.forEach((c, i) => { if(i > 1) c.stage = 'churned'; }); r103Kit(C[0].id).dir = '/V/JJS'; r103Kit(C[1].id).dir = '/V/BM'; return r94Clients().length`);

  await ev(`window.__ask = []; window.__yes = true; window.uiConfirm = async (o) => { __ask.push(o); return __yes; }; uiConfirm = window.uiConfirm;
    window.q = (s) => document.querySelector(s); window.qa = (s) => [].slice.call(document.querySelectorAll(s)); window.M = () => r129S().r129M; window.V = () => r137S().r137V;
    window.setup = async function(){ clean(); r137S().r137V.length = 0; r137S().r137T = {}; const j = vid('Walk', 2); window.__j = j; await go('review', j); await wait(500); const vd = q('.r94-rv video.r94-vid'); window.__p = 0; vd.play = () => { __p++; return {catch(){}}; }; vd.pause = () => { __p--; }; return j; };
    window.click = (el, o) => el.dispatchEvent(new MouseEvent('click', Object.assign({bubbles:true, cancelable:true}, o || {}))); window.key = (k, o) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({key:k, bubbles:true, cancelable:true}, o || {}))); return 1`);

  await ev(`window.clean9 = () => { clean(); r137S().r137V.length = 0; r137S().r137T = {}; r94S().r139 = null; r132S().who = {}; r94Clients().forEach(c => { const K = r103Kit(c.id); delete K.r139Cap; delete K.ig; delete K.adAcc; }); ui.r139AdF = ''; qa('.as-ov').forEach(o => o.classList.add('hidden')); }; return 1`);

  // ---- 1) good once is good everywhere
  const a1 = await ev(`clean9(); const j = await setup(); r135Go(0, false); await wait(120); q('.r135-rate .is-good').click(); await wait(150); const own = M().length;
    const j2 = vid('Walk again', 1); await go('review', j2); await wait(500); const st = qa('.r135-sh').map(x => (/is-(good|ok|bad)/.exec(x.className) || [''])[0]).join(), on = q('.r135-rate .is-good').classList.contains('is-on'), n = M().length;
    r137S().r137T[j2.id] = 'x'; const T = r137Text(j2, r94Ver(j2), r135Now().L); r135Go(0, false); await wait(100); q('.r135-rate .is-bad').click(); await wait(150);
    return {own, st, on, n, keep:/keep them exactly as they are: shot 1\\./.test(T), over:qa('.r135-sh')[0].className, tray:(q('.r137-th b') || {}).textContent};`);
  check('A clip he rated Good in one video shows as Good in the next video that uses it: no second click, and the editor is told to keep it', a1.own===1 && a1.st==='is-good,,' && a1.on && a1.n===1 && a1.keep, a1);
  check('…and a rating he gives in this video still wins', /is-bad/.test(a1.over) && a1.tray==='1 change for v2', a1);

  // ---- 2) use here, too similar, bad colors
  const b1 = await ev(`clean9(); const j = await setup(); r135Go(1, false); await wait(120); const fixes = qa('.r137-fix button:not(.r139-wb)').map(x => x.textContent).join('|'), lbl = q('.r139-wb').textContent; q('.r139-wb').click(); await wait(200); const kinds = qa('.ctx-item').map(x => x.textContent).join('|'), khd = q('.ctx-k').textContent; window.pick = async (re) => { if(!q('.ctx-item')){ q('.r139-wb').click(); await wait(200); } qa('.ctx-item').find(x => re.test(x.textContent)).click(); await wait(200); }; const btns = qa('.r135-do button, .r135-op').map(x => x.textContent).join('|');
    await pick(/Working/); const c1 = qa('.r137-ch span').map(x => x.textContent).join('|'), on1 = q('.r139-wb').classList.contains('is-on') && q('.r139-wb').textContent==='Use: Working';
    await pick(/The logo/); const c2 = qa('.r137-ch span').map(x => x.textContent).join('|'); await pick(/The logo/); const c3 = qa('.r137-ch span').length;
    await pick(/Working/); q('[data-action="r137Fix"][data-id="similar"]').click(); await wait(100); r135Go(2, false); await wait(100); q('[data-action="r137Fix"][data-id="color"]').click(); await wait(100); q('[data-action="r137Wv"][data-id="color"]').click(); await wait(100);
    const T = r137Text(j, r94Ver(j), r135Now().L), known = r129Known(j); const fits = q('#r135In').getBoundingClientRect().height <= q('.r94-rv video.r94-vid').getBoundingClientRect().height + 2, strip = q('#r135Strip').getBoundingClientRect().top < window.innerHeight; return {fixes, kinds, lbl, khd, fits, strip, btns, c1, on1, c2, c3, T, known, sent:__chat.length};`); await shot('usehere');
  check('Per shot there is now Too similar and Bad colors, and “Use here”: Working · The owner · The team · The logo · Finished work · The place', b1.fixes==='Too long|Too short|Off the beat|No point|Looks bad stabilized|Too similar|Bad colors' && b1.lbl==='Use here' && b1.khd==='Put here a clip of' && b1.kinds==='Working|The owner|The team|The logo|Finished work|The place' && b1.fits, b1);
  check('“Use here” is one choice per shot (another replaces it, the same again removes it) and waits in the tray', b1.c1==='2Use: Working×' && b1.on1 && b1.c2==='2Use: The logo×' && b1.c3===0 && b1.sent===0, b1);
  check('The editor is told: good clip, not for this spot, put someone doing the job there; colors get fixed or the shot replaced', /- Shot 2 [^\n]*a good clip, but not for this spot \(he wants variety\)\. Put a clip that shows someone doing the job[^\n]*Also: a good clip, but too similar to the shots around it/.test(b1.T) && /- Shot 3 [^\n]*bad exposure or colors\. Fix the exposure and white balance/.test(b1.T) && /- The colors are off across the video/.test(b1.T) && /bad exposure or colors \(grade it or avoid it\)/.test(b1.known), b1);
  check('The three shot buttons say what they do: Find another clip · Pick another part · Talk to Op about this shot', b1.btns==='Find another clip|Pick another part|Talk to Op about this shot', b1);

  // ---- 3) how often a clip was used
  const c1 = await ev(`clean9(); const j = await setup(); const o1 = vid('Old 1', 1, 'done'), o2 = vid('Old 2', 1, 'done'); [o1, o2].forEach(x => { x.versions[0].clips = ['/V/JJS/Dec 16/C001.MP4', '/V/JJS/Dec 16/C009.MP4']; }); j.versions.forEach(v => { v.clips = ['/V/JJS/Dec 16/C001.MP4', '/V/JJS/Dec 16/C002.MP4']; }); r135Go(0, false); await wait(150);
    const nm = q('.r135-nm').textContent; r135Go(1, false); await wait(120); const nm2 = q('.r135-nm').textContent, U = r139Uses(j.clientId), sys = r111Sys(j);
    return {nm, nm2, U, sys:/Used in 2 or more of this client’s videos \\(rest these\\): C001 ×3, C009 ×2\\./.test(sys), rule:/find the good clips once before any clip is used again/.test(sys) && /Pictures follow the words/.test(sys) && /Stay creative: never the same type of video twice in a row/.test(sys)};`);
  check('The shot shows how many videos its clip is in, and the editor gets the list of clips to rest', /C001 · 0:00 · 2\.5 s · in 3 videos$/.test(c1.nm) && !/in \d+ videos/.test(c1.nm2) && c1.U['C001.MP4']===3 && c1.sys, c1);
  check('His new rules are in every edit: pictures follow the words, stay creative, use the footage', c1.rule, c1);

  // ---- 4) the caption look
  const d1 = await ev(`clean9(); const j = await setup(); const b = q('[data-action="r139Cap"]'), txt = b.textContent; b.click(); await wait(200); const items = qa('.ctx-item').map(x => x.textContent).join('|'), heads = qa('.ctx-k').map(x => x.textContent).join('|');
    qa('.ctx-item').find(x => /Word by word/.test(x.textContent)).click(); await wait(200); q('[data-action="r139Cap"]').click(); await wait(200); qa('.ctx-item').find(x => x.textContent==='Top').click(); await wait(200);
    const chip = qa('.r137-ch span').map(x => x.textContent).join('|'), on = q('[data-action="r139Cap"]').classList.contains('is-on'), T = r137Text(j, r94Ver(j), r135Now().L);
    q('[data-action="r139Cap"]').click(); await wait(200); qa('.ctx-item').find(x => /^Every video of theirs/.test(x.textContent)).click(); await wait(200); const K = Object.assign({}, r103Kit(j.clientId).r139Cap), sys = r111Sys(j), rules = r91S().rules.filter(r => /No rule fixes one caption style/.test(r.text)).length;
    q('[data-action="r139Cap"]').click(); await wait(200); const item2 = qa('.ctx-item').find(x => /Every video of theirs/.test(x.textContent)).textContent; qa('.ctx-item').find(x => /Leave the captions as they are/.test(x.textContent)).click(); await wait(200);
    return {txt, items, heads, chip, on, T, K, sys:/# Caption look for this client \\(his choice\\)\\none or two words at a time, big and centred[^\\n]*placed near the top \\(capy around 420\\)\\./.test(sys), rules, item2, gone:qa('.r137-ch span').length, sent:__chat.length};`); await shot('captions');
  check('Review has a Captions chip: five looks and four places for the text', d1.txt==='Captions' && /^His usual\|Word by word\|Bold caps\|Small and clean\|No captions\|Top\|Middle\|Chest\|Low\|Every video of theirs$/.test(d1.items) && /^Caption look\|Where\|/.test(d1.heads), d1);
  check('The choice waits in the tray and goes to the editor in words he can follow', d1.chip==='♫Captions: Word by word · Top×' && d1.on && /- Captions: restyle them: one or two words at a time, big and centred, the key word in the client’s colour, placed near the top \(capy around 420\)\./.test(d1.T) && d1.gone===0 && d1.sent===0, d1);
  check('“Every video of theirs” keeps the look for the client; a rule in the Algorithm says no caption style is fixed', d1.K.style==='word' && d1.K.pos==='top' && d1.sys && d1.rules===1 && /^✓ Every video of theirs: Word by word · Top$/.test(d1.item2), d1);

  // ---- 5) model versions
  const e1 = await ev(`clean9(); const j = vid('Model', 1); await go('review', j); await wait(300); window.__m = []; const A0 = window.operatorApp.opTask; window.operatorApp.opTask = async (o) => { __m.push(r110EdModel()); return {ok:true, text:''}; };
    const menu = r125ModelMenu(j), rows = (menu.match(/data-b="[^"]+"/g) || []).map(x => x.slice(8, -1)).join(); await r109App().opTask({id:'ed-'+j.id+'-1'}); ctxExtra('r139SetM', j.id, 'opus@5.5'); await wait(150); await r109App().opTask({id:'ed-'+j.id+'-2'}); const cur = r139Cur(j), lab = (q('.r125-mb[data-id="'+j.id+'"]') || {}).textContent || '';
    ctxExtra('r139SetM', j.id, 'sonnet@5.6'); await wait(100); await r109App().opTask({id:'ed-'+j.id+'-3'}); window.operatorApp.opTask = A0; return {rows, m:__m, cur, lab, v:j.r139V, k:j.r125M};`);
  check('The model menu lists versions (Opus 5.6 and 5.5, Sonnet 5.6 and 5.5, Fable 5.2); an older version is used for that video’s edits', e1.rows==='opus@5.6,opus@5.5,fable@5.2,sonnet@5.6,sonnet@5.5' && e1.m[0]==='opus' && e1.m[1]==='claude-opus-5-5' && e1.cur.v==='5.5' && /^Opus 5\.5/.test(e1.lab) && e1.m[2]==='sonnet' && e1.k==='sonnet', e1);

  // ---- 6) the workers have names; Op can see them; Autopilot is the Editor
  const f1 = await ev(`clean9(); const W = r132S(); W.on = {review:true, scripts:false, caps:false}; W.log.length = 0; r132Log('Analyst → Script writer: JJS, 2 videos looked over'); ui.view = 'content'; ui.ctTab = 'workers'; renderView(); await wait(250);
    const names0 = qa('.r132-w .r139-nm').map(x => x.textContent).join('|'); q('.r132-w .r139-nm[data-id="review"]').click(); await wait(250); const sh = qa('.as-ov').filter(o => !o.classList.contains('hidden')).pop(), rows = sh.querySelectorAll('.r139-pr').length;
    sh.querySelector('#r139Nm').value = 'Mia'; sh.querySelector('#r139How').value = 'Be blunt. Numbers first.'; sh.querySelector('[data-r139ig]').value = 'https://www.instagram.com/jjsbuilds/'; sh.querySelector('[data-r139ad]').value = 'JJS Ads'; sh.querySelector('[data-action="r139WhoSave"]').click(); await wait(250);
    const names1 = qa('.r132-w .r139-nm').map(x => x.textContent).join('|'), lg = (q('.r132-lg span') || {}).textContent, K = r103Kit(__c1.id), p = await r132Prompt({kind:'review', key:'x', label:'x'}), team = await opRunTool('team_status', {}), ph = r94PhoneEd().workers.map(w => w.name).join('|');
    r129S().r129A.on = true; const j = vid('Auto one', 1, 'queued'); j.r129A = Date.now(); r132S().who.edit = {name:'', how:'Cut fast.'}; await go('queue'); await wait(300); const page = q('[data-key="content-studio"], .tab-panel').textContent, sys = r111Sys(j); r129S().r129A.on = false;
    return {names0, rows, names1, lg, ig:K.ig, ad:K.adAcc, sys:/The owner calls you Mia\\. How the owner wants you to work: Be blunt\\. Numbers first\\./.test(p.sys), team, ph, auto:/Autopilot/.test(page), ed:/Editor/.test(page), how:/# From the owner, how you work\\nCut fast\\./.test(sys), tool:OP_TOOLS.some(t => t.name==='team_status')};`); await shot('names');
  check('Each worker card opens a sheet: a name and how they should work; the name shows on the card, in the log and in their instructions', f1.names0==='Analyst|Script writer|Editor|Copywriter' && f1.names1==='MiaAnalyst|Script writer|Editor|Copywriter' && f1.lg==='Mia → Script writer: JJS, 2 videos looked over' && f1.sys && f1.how && /^Mia · Analyst\|/.test(f1.ph), f1);
  check('The Analyst’s sheet is where he is set up: each client’s Instagram profile and ad account', f1.rows===2 && f1.ig==='jjsbuilds' && f1.ad==='JJS Ads', f1);
  check('Op can see the team: who is on, what they are doing, what was done, what waits for his green light', f1.tool && /^The team:\n- Mia \(the Analyst\): on\./.test(f1.team) && /- The Editor: /.test(f1.team) && /- The Builder: off\./.test(f1.team) && /Done lately:\n- Mia → Script writer/.test(f1.team) && /Waiting for his green light: /.test(f1.team), f1);
  check('Autopilot is the Editor: Studio says Editor, never Autopilot', f1.ed && !f1.auto, {auto:f1.auto, ed:f1.ed});

  // ---- 7) the Analyst reads the client's profile
  const g1 = await ev(`clean9(); const a = vid('Price ad', 1, 'done', {postedAt:Date.now() - 3*86400000}), b = vid('Crew intro', 1, 'done'); r130J(a).cap = 'The cheapest bid cost her forty grand. Here is why.'; r130J(b).cap = 'Meet the crew that shows up on time'; r136Set(b, {views:55}); r103Kit(__c1.id).ig = 'jjsbuilds'; window.__ap = [];
    apLoadAccount = async (x) => { __ap.push(x); return {username:'jjsbuilds', followers:1840, posts:[{id:'p1', date:todayStr(new Date(Date.now() - 3*86400000)), at:new Date(Date.now() - 3*86400000).toISOString(), cap:'The cheapest bid cost her forty grand. Here is why. #contractor', type:'REELS', likes:310, comments:12, views:9400}, {id:'p2', date:'2026-10-02', at:'2026-10-02T12:00:00Z', cap:'Meet the crew that shows up on time', type:'REELS', likes:40, comments:1, views:800}, {id:'p3', date:'2026-08-11', at:'', cap:'Our old truck wrap', type:'IMAGE', likes:22, comments:0, views:null}]}; };
    r132S().on = {review:true}; r132S().log.length = 0; const P = await r139ProfRead(__c1.id, true), txt = r139ProfText(__c1.id), lookP = await r132Prompt({kind:'look', ref:__c1.id, key:'look:'+__c1.id, label:'x'});
    const none = await r139ProfRead(__c2.id, true); apLoadAccount = async () => { throw new Error('Apify token missing'); }; r103Kit(__c2.id).ig = 'bros'; const bad = await r139ProfRead(__c2.id, true);
    return {ap:__ap[0], P:{user:P.user, n:P.posts.length, hit:P.hit, f:P.followers}, A:Object.assign({}, a.r136), B:Object.assign({}, b.r136), bPosted:!!b.postedAt, txt, look:/Their Instagram profile @jjsbuilds \\(1\\.8K followers\\), 3 posts read, old content included/.test(lookP.user), stale:r136Stale(__c1.id), log:r132S().log[0].t, none, bad:bad && bad.err};`);
  check('With a client’s @profile set, the Analyst reads their posts and matches them to our videos: the numbers fill in by themselves', g1.ap.username==='jjsbuilds' && g1.P.n===3 && g1.P.hit===2 && g1.A.views===9400 && g1.A.likes===310 && g1.A.from==='social' && g1.log==='Analyst: read @jjsbuilds, 3 posts, 2 matched to our videos', g1);
  check('…numbers he typed himself stay; old content (not made here) goes into the Analyst’s look', g1.B.views===55 && g1.B.from!=='social' && g1.bPosted && g1.look && g1.stale && /not made here · “Our old truck wrap”/.test(g1.txt) && /our video “Price ad”/.test(g1.txt) && /our video “Crew intro”/.test(g1.txt), g1);
  check('No profile set: nothing is read; a failed read says why', g1.none===null && /Apify token missing/.test(g1.bad || ''), g1);

  // ---- 8) a video can be an ad
  const h1 = await ev(`clean9(); const j = await setup(); const b = q('.r94-rv .r139-ad'); if(!b) return {err:'no ad button', hd:(q('.r94-rv') || {}).innerHTML.slice(0, 600)}; const t0 = b.textContent+':'+b.classList.contains('is-on'); b.click(); await wait(250); const on = q('.r94-rv .r139-ad').classList.contains('is-on'), sys = r111Sys(j);
    const r1 = vid('Ready ad', 1, 'done'), r2 = vid('Ready organic', 1, 'done'); r1.r139Ad = true; ui.view = 'content'; ui.ctTab = 'post'; renderView(); await wait(300); const F = qa('.r139-af button').map(x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join('|'), tags = qa('.r139-tag').length, all = qa('.r94-q [data-action="r94PostOpen"]').length;
    q('.r139-af [data-id="ads"]').click(); await wait(250); const ads = qa('.r94-q [data-action="r94PostOpen"]').length; q('.r139-af [data-id="org"]').click(); await wait(250); const org = qa('.r94-q [data-action="r94PostOpen"]').length; q('.r139-af [data-id=""]').click(); await wait(200);
    const cap = await r132Prompt({kind:'cap', ref:r1.id, key:'c', label:'c'}); return {t0, on, ad:j.r139Ad, sys:/# This video is an AD \\(paid\\)[\\s\\S]*Ad playbook/.test(sys), F, tags, all, ads, org, cap:cap ? /paid AD/.test(cap.user) : null};`); await shot('ads');
  check('Review has an Ad switch; the editor and the Copywriter are told it is a paid ad (and to follow an Ad playbook when there is one)', h1.t0==='Ad:false' && h1.on && h1.ad===true && h1.sys && h1.cap!==false, h1);
  check('Post can show All · Organic · Ads, and ads carry an Ad tag', h1.F==='All*|Organic|Ads' && h1.tags>=1 && h1.all>=2 && h1.ads===1 && h1.org===h1.all - 1, h1);

  // ---- 9) the phone
  const i1 = await ev(`clean9(); const j = vid('Walk', 1), v = r94Ver(j); const s0 = await r72PhoneCall('edShots', {job:j.id}), s1 = await r72PhoneCall('edShotWant', {job:j.id, shots:[2], tag:'work'}), ad = r72PhoneCall('edAd', {job:j.id, on:true});
    return {kinds:(s0.kinds || []).map(k => k[1]).join('|'), fixes:s0.fixes.map(f => f[1]).join('|'), want:s1.shots.map(s => s.want).join(), ch:s1.changes.map(c => c.shot+c.text).join('|'), ad, isAd:j.r139Ad};`);
  check('The phone gets the new fixes and “Use here”, and can mark an ad', i1.kinds==='Working|The owner|The team|The logo|Finished work|The place' && /Too similar\|Bad colors$/.test(i1.fixes) && i1.want===',work,' && i1.ch==='2Use: Working' && i1.ad.ok && i1.isAd===true, i1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
