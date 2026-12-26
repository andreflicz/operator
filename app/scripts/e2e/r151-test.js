// Round 151: Workers as its own page with a tab per worker, Op as a worker, the bell's Editing and Workers sections,
// one Instagram tile, our approach, Deep Research in Gemini, the ball back at full size, the calm top of Focus.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r151.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r151-'+n+'.png')});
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

  await ev(`window.menu = () => qa('.ctx-item, .ctx-menu button, #ctxMenu button, #ctxMenu .ctx-item').filter(x => x.textContent.trim());
    window.W = async (w, s) => { ui.r151W = w; ui.r151Sub = ui.r151Sub || {}; if(s) ui.r151Sub[w] = s; ui.view = 'content'; ui.ctTab = 'workers'; renderView(); await wait(220);
      return {sub:qa('.r151-sub .sub-pill').map(b => b.textContent.trim()), on:(q('.r151-sub .sub-pill.is-on') || {}).textContent, head:(q('.r151-h') || {}).textContent || '', cards:qa('.r151-p .r94-sh h3').map(h => h.textContent.trim()), txt:((q('.r151-p') || {}).textContent || '').slice(0, 300)}; }; return 1`);

  // ---- Workers: its own page on the left ----
  const a1 = await ev(`clean9(); ui.r151W = ''; ui.ctTab = 'studio'; ui.view = 'today'; renderView(); await wait(250);
    const nav = qa('#sidebarNav .nav-item').map(b => (b.querySelector('.nav-label') || b).textContent.trim()), wi = nav.indexOf('Workers'), ci = nav.indexOf('Content');
    q('#sidebarNav [data-r151nav]').click(); await wait(300);
    const out = {nav:nav, after:wi===ci + 1, title:(q('.view-title') || {}).textContent, act:qa('#sidebarNav .nav-item.active').map(b => b.querySelector('.nav-label').textContent), tabs:qa('.r151-tabs .tab').map(t => t.textContent.trim().replace(/\\s*\\d+$/, '')), ctTabs:qa('[data-action="contentTab"]').length};
    q('#sidebarNav .nav-item[data-view="content"]').click(); await wait(300);
    out.ct = {title:(q('.view-title') || {}).textContent, tabs:qa('[data-action="contentTab"]').map(t => t.textContent.trim().replace(/\\s*\\d+$/, '')), act:qa('#sidebarNav .nav-item.active').map(b => b.querySelector('.nav-label').textContent), tab:ui.ctTab}; return out`);
  check('Workers is its own page on the left, right under Content, and Content no longer has a Workers tab', a1.after && a1.title==='Workers' && a1.act.join()==='Workers' && a1.ctTabs===0 && a1.ct.title==='Content' && a1.ct.tabs.indexOf('Workers') < 0 && a1.ct.tabs.length >= 3 && a1.ct.act.join()==='Content' && a1.ct.tab!=='workers', a1);
  check('A tab per worker: Overview, Analyst, Script writer, Editor, Copywriter, Builder, Op', a1.tabs.join('|')==='Overview|Analyst|Script writer|Editor|Copywriter|Builder|Op', a1.tabs);

  const a2 = await ev(`clean9(); const out = {}; out.all = await W('all'); out.all.cards = qa('.r132 .r94-sh h3').map(h => h.textContent.trim()); out.all.ws = qa('.r132-w').length; out.all.gl = !!q('.r138-gl'); out.all.op = (q('.r151-ops') || {}).textContent || '';
    out.an = await W('review', 'research'); out.anW = await W('review', 'works'); out.anR = await W('review', 'report'); out.anS = await W('review', 'set'); out.anS.rows = qa('.r151-set .r149-row > b').map(b => b.textContent); out.anS.who = !!q('.r151-set [data-action="r139Who"][data-id="review"]');
    out.sc = await W('scripts', 'scripts'); out.sc.rows = qa('.r151-row').map(r => r.textContent); out.ed = await W('edit', 'ideas'); out.edS = await W('edit', 'set'); out.edS.rows = qa('.r151-set .r149-row > b').map(b => b.textContent);
    out.cp = await W('caps', 'caps'); out.bd = await W('build', 'report'); out.op = await W('op', 'tasks'); out.op.input = !!q('#r151OpT'); return out`);
  check('Overview is short: your green light, the four, Op, the computers and what was done lately', a2.all.gl && a2.all.ws===4 && /Op/.test(a2.all.op) && a2.all.cards.join('|')==='Computers|Done lately' && a2.all.sub.length===0, a2.all);
  check('The Analyst has Research, What’s working, Daily report and Settings; his settings are right there', a2.an.sub.join('|')==='Research|What’s working|Report|Settings' && a2.an.on==='Research' && /Analyst/.test(a2.an.head) && a2.an.cards.join()==='Research' && a2.anR.cards.indexOf('Daily report') >= 0 && a2.anS.rows.indexOf('Trend research') >= 0 && a2.anS.who, {an:a2.an, w:a2.anW, r:a2.anR, s:a2.anS});
  check('The Script writer has Scripts (a line per client) and Ideas for the Editor; the Editor has Ideas, His videos and his own settings', a2.sc.sub.join('|')==='Scripts|Ideas for the Editor|Report|Settings' && a2.sc.rows.length===2 && /JJS Construction/.test(a2.sc.rows.join()) && a2.ed.sub.join('|')==='Ideas|His videos|Report|Settings' && a2.edS.rows.indexOf('Ask me before he makes an idea') >= 0, {sc:a2.sc, ed:a2.ed, s:a2.edS});
  check('The Copywriter, the Builder and Op each have their own sub-tabs', a2.cp.sub.join('|')==='Captions|Report|Settings' && a2.bd.sub.join('|')==='Report|Settings' && /Builder/.test(a2.bd.head) && a2.op.sub.join('|')==='Tasks|Done|Report|Settings' && a2.op.input && /Op/.test(a2.op.head), {cp:a2.cp, bd:a2.bd, op:a2.op});

  const a3 = await ev(`clean9(); r149S().ed.ask = true; const F = r138Foot(__c1.id); F.length = 0; F.push({id:'f1', title:'Deck rebuild in a day', goal:'Show the speed', text:['one'], shots:[], notes:'', at:Date.now()}); await W('all');
    const out = {tab:qa('.r151-tabs .tab').map(t => t.textContent.trim().replace(/\\s+/g, ' ')).find(t => /^Editor/.test(t)), badge:(q('#r151Badge') || {}).textContent, light:!!q('.r138-gl [data-id="ideas"]')}; if(out.light) q('.r138-gl [data-id="ideas"]').click(); await wait(350);
    out.w = ui.r151W; out.on = (q('.r151-sub .sub-pill.is-on') || {}).textContent; out.idea = ((q('.r151-p .r149-id') || {}).textContent || '').slice(0, 120); const v = vid('Made by him', 1, 'review'); v.r129A = Date.now(); const s = await W('edit', 'videos'); out.vids = qa('.r151-row').map(r => r.textContent); F.length = 0; return out`);
  check('An idea waiting shows as a number on the Editor’s tab and on Workers in the left menu; the green light opens his Ideas; His videos lists what he made', /^Editor 1$/.test(a3.tab || '') && a3.badge==='4' && a3.light && a3.w==='edit' && a3.on==='Ideas' && /Deck rebuild in a day/.test(a3.idea) && a3.vids.length===1 && /Made by him/.test(a3.vids[0]) && /Ready to review/.test(a3.vids[0]), a3);

  // ---- Op, the worker for everything else ----
  const a4 = await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; O.model = 'fast'; R151.run = ''; window.__opq = []; window.__opr = null; operatorApp.opTask = (o) => { __opq.push(o); return new Promise(r => { window.__opr = r; }); }; r132S().log.length = 0;
    await W('op', 'tasks'); q('#r151OpT').value = 'Find three roofing suppliers near Yonkers'; q('[data-action="r151OpAdd"]').click(); await wait(300);
    const out = {q1:O.q.map(t => t.st), sent:__opq.map(o => [String(o.id).slice(0, 4), o.task, o.model, !!o.resume]), row:(q('.r151-t') || {}).textContent, head:(q('.r151-h') || {}).textContent};
    q('#r151OpT').value = 'Second job for later'; q('[data-action="r151OpAdd"]').click(); await wait(250); out.q2 = O.q.map(t => t.st); out.n2 = __opq.length;
    __opr({ok:true, ask:'Email the list to the client?', session:'s1', text:'Found three.'}); await wait(700); out.q3 = O.q.map(t => t.st); out.n3 = __opq.length; out.ask = (q('.r151-ask') || {}).textContent; out.count = qa('.r151-tabs .tab').map(t => t.textContent.trim().replace(/\\s+/g, ' ')).find(t => /^Op/.test(t));
    q('[data-action="r151OpYes"]').click(); await wait(200); out.q4 = O.q.map(t => t.st); __opr({ok:true, text:'**Booked** it'}); await wait(800); out.q5 = O.q.map(t => t.st); out.third = __opq[2] ? [__opq[2].task, __opq[2].resume] : null;
    __opr({ok:true, text:'Sent to the client.'}); await wait(600); out.q6 = O.q.map(t => t.st); const d = await W('op', 'done'); out.done = qa('.r151-t').map(t => t.textContent.replace(/\\s+/g, ' ')); out.bold = !!q('.r151-t .r132-note b'); out.log = r132S().log.map(l => l.t);
    out.phone = r72PhoneCall('opTaskAdd', {text:'From the phone'}); out.phone = {n:out.phone.optasks.list.length, first:out.phone.optasks.list[0].text, by:O.q[O.q.length - 1].by}; await wait(200); __opr({ok:false, error:'no internet'}); await wait(500); out.fail = O.q[O.q.length - 1].st+' '+O.q[O.q.length - 1].out; return out`);
  check('Op takes a task and starts it; a second one waits its turn (one at a time)', a4.q1.join()==='run' && a4.sent.length===1 && a4.sent[0][0]==='opw-' && a4.sent[0][1]==='Find three roofing suppliers near Yonkers' && a4.sent[0][2]==='sonnet' && a4.sent[0][3]===false && /Working|Starting/.test(a4.row) && a4.q2.join()==='run,wait' && a4.n2===1, a4);
  check('When Op needs your OK it stops and asks; the next task starts meanwhile; Yes carries the first one on where it stopped', a4.q3.join()==='ask,run' && a4.n3===2 && a4.ask==='Email the list to the client?' && /^Op 1$/.test(a4.count || '') && a4.q4.join()==='wait,run' && a4.third && a4.third[0]==='Yes, go ahead.' && a4.third[1]==='s1' && a4.q6.join()==='done,done', a4);
  check('Done lists what he did, with his words; it is in Done lately; a task from the phone lands in the same list; a failure says why', a4.done.length===2 && /Sent to the client/.test(a4.done.join()) && a4.bold && a4.log.filter(t => /^Op finished: /.test(t)).length===2 && a4.phone.by==='phone' && a4.phone.first==='From the phone' && /^fail It stopped: no internet/.test(a4.fail), a4);

  // ---- the bell: Editing and Workers ----
  const a5 = await ev(`clean9(); r151S().op.q.length = 0; operatorApp.opTask = async () => ({ok:true, text:'ok'}); vid('Walk', 1, 'review'); const k = vid('Roof', 0, 'queued'); r132S().on.scripts = true; ui.view = 'today'; renderView(); await wait(500);
    const out = {pill:!!q('#r119Pill .r119-pl')}; ui.notifOpen = false; ACTIONS.toggleNotifs(); await wait(300);
    out.ed = qa('#r151NtEd .nt-t').map(t => t.textContent); out.edSub = qa('#r151NtEd .nt-s').map(t => t.textContent); out.wk = qa('#r151NtWk .nt-t').map(t => t.textContent); out.heads = qa('#notifPanel .r151-ng .nt-k').map(k => k.firstChild.textContent.trim()); out.empty = !!q('#notifPanel .nt-empty');
    qa('#r151NtEd [data-action="r151NtJob"]')[1].click(); await wait(300); out.went = {view:ui.view, tab:ui.ctTab, seg:ui.r94Seg, open:ui.notifOpen, hidden:q('#notifPanel').hidden};
    ui.view = 'today'; renderView(); ui.notifOpen = false; ACTIONS.toggleNotifs(); await wait(250); qa('#r151NtWk [data-action="r151NtW"]').find(b => /Script writer/.test(b.textContent)).click(); await wait(300); out.wwent = {on:ui.view==='content' && ui.ctTab==='workers', w:ui.r151W, hidden:q('#notifPanel').hidden}; r132S().on.scripts = false; return out`);
  check('The edits pill by the bell is gone; the notifications have an Editing section (what is in line, what is ready to review) and a Workers section', !a5.pill && a5.heads.join('|')==='Editing|Workers' && a5.ed.join('|')==='Roof|Walk' && /Ready to review/.test(a5.edSub[1]) && a5.wk.indexOf('Script writer') >= 0 && !a5.empty, a5);
  check('A video in the bell opens it in the Studio; a worker opens his tab', a5.went.view==='content' && a5.went.tab==='studio' && a5.went.seg==='review' && a5.went.open===false && a5.went.hidden && a5.wwent.on && a5.wwent.w==='scripts' && a5.wwent.hidden, a5);

  // ---- a client's page: one Instagram tile, our approach ----
  const a6 = await ev(`clean9(); r131C(__c1.id).r151Ap = null; ui.view = 'content'; ui.ctTab = 'scripts'; r131S().tab = __c1.id; renderView(); await wait(350);
    const tiles = () => qa('.r134-g > *').map(t => (t.querySelector('small, b') || {}).textContent); const out = {t0:tiles(), vid:qa('.r134-g [data-action="r134Vid"]').length, igIn:!!q('[data-r151ig]')};
    window.__read = []; const read0 = r139ProfRead; r139ProfRead = async (cid, f) => { __read.push([cid===__c1.id, f]); }; q('[data-r151ig]').value = 'https://instagram.com/jjs.construction/'; q('[data-action="r151IgLink"]').click(); await wait(350);
    out.ig = r103Kit(__c1.id).ig; out.read = __read; out.t1 = tiles(); out.igTile = ((q('.r134-g .r142-ig') || {}).textContent || '');
    qa('.r151-chips button').find(b => b.textContent==='Run and gun').click(); await wait(250); qa('.r151-chips button').find(b => b.textContent==='Storytelling').click(); await wait(250);
    const i = q('[data-r151ap]'); i.value = 'Show the crew, never stock footage'; i.dispatchEvent(new Event('change', {bubbles:true})); await wait(120);
    out.ap = JSON.parse(JSON.stringify(r131C(__c1.id).r151Ap)); out.on = qa('.r151-chips button.is-on').map(b => b.textContent); out.brain = r131Brain(__c1.id, 400); out.other = r131Brain(__c2.id, 400); r139ProfRead = read0; return out`);
  check('“Their videos” and “Their Instagram” are one tile: type their @ and Link; it is saved and read', a6.t0.indexOf('Instagram') >= 0 && a6.t0.join().indexOf('Their videos') < 0 && a6.t0.join().indexOf('Their Instagram') < 0 && a6.vid===0 && a6.igIn && a6.ig==='jjs.construction' && a6.read.length===1 && a6.read[0][0] && a6.read[0][1]===true && /^.*Instagram@jjs\.construction/.test(a6.igTile), a6);
  check('“Our approach” sits right after Our offer: pick how we work with them, add a line, and every worker reads it first (only for that client)', a6.t0.indexOf('Our approach')===a6.t0.indexOf('Our offer') + 1 && a6.on.join('|')==='Run and gun|Storytelling' && a6.ap.note==='Show the crew, never stock footage' && a6.brain.indexOf('How we approach this client: Run and gun, Storytelling. Show the crew, never stock footage.')===0 && !/How we approach/.test(a6.other), a6);

  // ---- Deep Research on his Gemini plan; the paid key never starts by itself ----
  const a7 = await ev(`clean9(); window.__open = []; operatorApp.opOpen = async (o) => { __open.push(o.url); return {ok:true}; }; window.__runs = []; const run0 = r149Run; r149Run = async (cid, how) => { __runs.push(how); return true; };
    R149.gg = true; r149S().an.google = true; R149.busy = ''; await W('review', 'research'); q('[data-action="r149Go"]').click(); await wait(150); const out = {go:__runs.slice()};
    q('[data-action="r149More"]').click(); await wait(250); out.menu = menu().map(i => i.textContent.trim()); menu().find(i => /Gemini/.test(i.textContent)).click(); await wait(450);
    out.open = __open; out.btns = qa('.r138-ar button').filter(b => b.offsetParent).map(b => b.textContent); out.ph = (q('#r149PT') || {}).placeholder; out.prompt = String(R151.gem || '').slice(0, 400); out.secret = /How we approach|SECRET/.test(R151.gem || ''); out.runs = __runs.slice(); r149Run = run0; R149.gg = false; r149S().an.google = false; try{ addSheetClose('r149Paste'); }catch(e){} return out`);
  check('“Research now” stays on his Claude plan even with a Google key saved; the menu offers Deep Research in Gemini', a7.go.join()==='own' && a7.menu.indexOf('Deep Research in Gemini') >= 0 && a7.menu.indexOf('Google Deep Research by key') >= 0 && a7.runs.join()==='own', a7);
  check('Gemini: the prompt is copied, Gemini opens, and the sheet waits for the report (Copy the prompt, Open Gemini, Use it)', a7.open.join()==='https://gemini.google.com/app' && a7.btns.join('|')==='Copy the prompt|Open Gemini|Use it' && /Gemini/.test(a7.ph || '') && /JJS Construction/.test(a7.prompt), a7);

  // ---- the ball, the top of Focus ----
  const a8 = await ev(`clean9(); await go('make'); await wait(500); r151Ball(); await wait(350); const f = q('#r101Fab'), r = f.getBoundingClientRect(), out = {w:Math.round(r.width), right:Math.round(innerWidth - r.right), bottom:Math.round(innerHeight - r.bottom)};
    const b = document.createElement('button'); b.textContent = 'Save'; b.style.cssText = 'position:fixed; right:40px; bottom:'+(out.bottom + 12)+'px; width:60px; height:30px; z-index:5'; document.body.appendChild(b); r151Ball(); await wait(400);
    const r2 = f.getBoundingClientRect(), rb = b.getBoundingClientRect(); out.lift = Math.round(innerHeight - r2.bottom); out.clear = r2.bottom <= rb.top + 1 || r2.top >= rb.bottom - 1; b.remove(); r151Ball(); await wait(400); out.back = Math.round(innerHeight - f.getBoundingClientRect().bottom);
    ui.view = 'today'; renderView(); await wait(400); r151Ball(); await wait(450);   // a plain page: on Make the switched-off “Make this video” reaches into the margin (Round 153)
    const col = []; for(let i = 0; i < 16; i++){ const x = document.createElement('button'); x.textContent = '…'; x.style.cssText = 'position:fixed; right:60px; bottom:'+(10 + i*40)+'px; width:30px; height:30px; z-index:5'; document.body.appendChild(x); col.push(x); } r151Ball(); await wait(450); const r3 = f.getBoundingClientRect();
    out.tuck = {on:f.classList.contains('r151-tuck'), w:Math.round(r3.width), right:Math.round(innerWidth - r3.right), bottom:Math.round(innerHeight - r3.bottom), clear:col.every(x => { const rx = x.getBoundingClientRect(); return rx.right <= r3.left + 1 || rx.left >= r3.right - 1 || rx.bottom <= r3.top + 1 || rx.top >= r3.bottom - 1; })};
    col.forEach(x => x.remove()); r151Ball(); await wait(450); out.back2 = {on:f.classList.contains('r151-tuck'), w:Math.round(f.getBoundingClientRect().width)}; return out`);
  check('The round ball is full size and out of the corner on Content too, and it steps aside when a small button would be under it', a8.w===64 && a8.right===28 && a8.bottom >= 28 && a8.lift > a8.bottom && a8.clear && a8.back===a8.bottom, a8);
  check('Next to a whole column of small buttons (a list) the ball goes a little smaller into the page margin, still well off the corner, and comes back after', a8.tuck.on && a8.tuck.w===51 && a8.tuck.right===8 && a8.tuck.bottom===72 && a8.tuck.clear && !a8.back2.on && a8.back2.w===64, a8);
  const a9 = await ev(`const d = document.createElement('div'); d.innerHTML = '<div class="nn-cell nn-now has-task"><div class="nn-k">Now</div><span class="nn-timer">1</span><div class="nn-acts"><button class="btn btn-good btn-sm">Done</button></div></div><div class="nn-cell nn-next"><div class="nn-acts"><button class="btn btn-primary btn-sm">Switch</button><button class="btn btn-good btn-sm">Lock</button></div></div>'; document.body.appendChild(d);
    const a0 = state.profile.accentColor; state.profile.accentColor = '#E8636B'; applyTheme(); await wait(100); const cs = (s) => getComputedStyle(d.querySelector(s));
    const nv = document.createElement('button'); nv.className = 'nav-item r55-sig'; d.appendChild(nv); const out = {sig:getComputedStyle(nv, '::after').boxShadow, glow:cs('.nn-next .btn-primary').boxShadow, done:cs('.nn-now .btn-good').backgroundColor, timer:cs('.nn-timer').color, k:cs('.nn-k').color, sw:cs('.nn-next .btn-primary').backgroundColor, lock:cs('.nn-next .btn-good').backgroundColor, text:getComputedStyle(document.body).color, edge:cs('.nn-now').boxShadow}; state.profile.accentColor = a0; applyTheme(); d.remove(); return out`);
  check('The top of Focus → Overview is one colour: the running task’s Done is the app’s colour, the timer is plain, the buttons next to it are quiet', a9.done==='rgb(232, 99, 107)' && a9.timer===a9.k && a9.sw==='rgba(0, 0, 0, 0)' && a9.lock==='rgba(0, 0, 0, 0)' && a9.edge==='none', a9);
  check('The “something is here” glow in the left menu follows the app’s colour, not the default amber', !!a9.sig && a9.sig!=='none' && !/232, 162, 61/.test(a9.sig), a9);

  const a10 = await ev(`clean9(); r131C(__c1.id).r151Ap = {tags:['Edits'], note:''}; const t = r151OpTaskText({text:'Write a follow-up email to jjs construction about Friday'}), t2 = r151OpTaskText({text:'Clean my Downloads folder'});
    const F = r138Foot(__c1.id); F.length = 0; const w0 = r151Worth(__c1.id); for(let i = 0; i < 4; i++) F.push({id:'w'+i, title:'Idea '+i, text:[], shots:[], at:Date.now()}); const w1 = r151Worth(__c1.id); F.length = 0; r131C(__c1.id).r151Ap = null;
    r131C(__c1.id).r149 = {at:Date.now(), sum:'Quick before and after cuts are winning.', trends:[{what:'Before and after', how:'3 second reveal'}], ideas:[], avoid:[]}; const j = vid('Roof', 1, 'done'); const p = await r132Prompt({kind:'cap', ref:j.id}); const ps = await r132Prompt({kind:'cap', ref:vid('Other', 1, 'done', {clientId:__c2.id}).id}); delete r131C(__c1.id).r149;
    return {t:t, t2:t2, w0:w0, w1:w1, cap:p && typeof p.user==='string' ? /What is working right now[^]*Before and after/.test(p.user) : null, other:ps && typeof ps.user==='string' ? /What is working right now/.test(ps.user) : null}`);
  check('Op gets what we know about a client when the task names them; the Analyst holds new research while 4 ideas still wait; the Copywriter reads the research for that client only', /What we know about JJS Construction:\nHow we approach this client: Edits\./.test(a10.t) && a10.t2==='Clean my Downloads folder' && a10.w0===true && a10.w1===false && a10.cap===true && a10.other===false, a10);

  const a11 = await ev(`clean9(); window.__mdl = []; const ai0 = aiCall; aiCall = async (o) => { __mdl.push(o.model); return {ok:true, j:{content:[{type:'text', text:'{}'}]}}; }; r149S().think = {}; const one = async () => { const p = await r132Prompt({kind:'scripts', ref:__c1.id, n:3}); try{ await r130Ask(p.sys, p.user, p.max); }catch(e){} };
    await one(); const auto = __mdl.pop(); const s = await W('scripts', 'set'); const row = qa('.r151-set .r149-row').find(r => /How hard he thinks/.test(r.textContent)), opts = row ? [].map.call(row.querySelectorAll('button'), b => b.textContent+(b.classList.contains('is-on') ? '*' : '')) : [];
    [].find.call(row.querySelectorAll('button'), b => b.textContent==='Deep').click(); await wait(250); await one(); const deep = __mdl.pop(); r149S().think.scripts = 'fast'; await one(); const fast = __mdl.pop(); r149S().think = {}; await one(); const back = __mdl.pop(); const ed = await W('edit', 'set'); const edHas = qa('.r151-set .r149-row').some(r => /How hard he thinks/.test(r.textContent)); aiCall = ai0;
    return {auto:auto, opts:opts, saved:JSON.stringify(r149S().think), deep:deep, fast:fast, back:back, edHas:edHas}`);
  check('Each writer has “How hard he thinks”: Auto follows Op’s model, Deep is the most capable one, Fast is the one that is light on his plan', a11.opts.join('|')==='Auto*|Fast|Deep' && /fable/.test(a11.deep) && /sonnet/.test(a11.fast) && a11.back===a11.auto && /think/.test(a11.saved)===false && !a11.edHas, a11);

  // ---- the phone: Op takes tasks there too ----
  let ph = {};
  try{
    await ev(`clean9(); const O = r151S().op; O.q.length = 0; O.on = true; R151.run = ''; window.__opq = []; operatorApp.opTask = (o) => { __opq.push(o); return new Promise(r => { window.__opr = r; }); }; r151OpAddTask('Mac task one'); O.q[0].st = 'ask'; O.q[0].ask = 'Move the 3 files?'; O.q[0].session = 's9'; return 1`);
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
    ph.card = await p.evaluate(() => { const c = document.getElementById('bOp'); return c ? {h:c.querySelector('h2').textContent, input:!!document.getElementById('opT'), rows:[].map.call(c.querySelectorAll('.opr'), (r) => r.textContent.replace(/\s+/g, ' ').trim()), ask:(c.querySelector('.idx') || {}).textContent} : null; });
    await p.evaluate(() => { document.getElementById('opT').value = 'Book the van for Friday'; document.getElementById('opAdd').click(); }); await p.waitForTimeout(1000);
    ph.mac = await ev(`return r151S().op.q.map(t => [t.text, t.st, t.by])`); ph.rows = await p.evaluate(() => [].map.call(document.querySelectorAll('#bOp .opr'), (r) => r.textContent.replace(/\s+/g, ' ').trim())); ph.cleared = await p.evaluate(() => document.getElementById('opT').value);
    await p.evaluate(() => document.querySelector('#bOp [data-oyes]').click()); await p.waitForTimeout(900); ph.yes = await ev(`return r151S().op.q.map(t => [t.st, t.reply || ''])`);
    await p.screenshot({path:path.join(OUT, 'r151-phone.png')}); ph.err = perr.slice(0, 3); await ctx.close();
  }catch(e){ ph.crash = String(e && e.message || e).slice(0, 300); }
  check('Phone: Op has his own card under For you: give him a task, and answer his question with Yes or No', ph.card && ph.card.h==='Op' && ph.card.input && /Mac task one/.test(ph.card.rows.join()) && ph.card.ask==='Move the 3 files?' && ph.mac && ph.mac.length===2 && ph.mac[1][0]==='Book the van for Friday' && ph.mac[1][2]==='phone' && /Book the van for Friday/.test((ph.rows || []).join()) && ph.cleared==='' && ph.yes && ph.yes[0][0]==='wait' && ph.yes[0][1]==='Yes, go ahead.' && !(ph.err || []).length && !ph.crash, ph);
  await ev(`clean9(); r151S().op.q.length = 0; R151.run = ''; ui.r151W = 'all'; await W('all'); return 1`); await shot('workers');
  await ev(`r151S().op.q.length = 0; r151OpAddTask('Find three roofing suppliers near Yonkers'); const O = r151S().op; O.q[0].st = 'done'; O.q[0].out = 'Found three:\\n- **ABC Supply**, Yonkers\\n- Beacon, Mount Vernon\\n- SRS, the Bronx'; O.q[0].t1 = Date.now(); r151OpAddTask('Book the van for Friday'); O.q[1].st = 'ask'; O.q[1].ask = 'Pay the $80 deposit with the card on file?'; await W('op', 'tasks'); return 1`); await shot('op');
  await ev(`r151S().op.q.length = 0; await W('review', 'set'); return 1`); await shot('analyst-set');
  await ev(`ui.view = 'content'; ui.ctTab = 'scripts'; r131S().tab = __c1.id; renderView(); await wait(300); return 1`); await shot('client');
  check('No page errors', !errs.length, errs.slice(0, 3));
  process.exitCode = report() ? 1 : 0; await b.close();
})();
