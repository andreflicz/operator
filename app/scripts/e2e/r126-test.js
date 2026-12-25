// Round 126: Studio gaps. Errors are never Op's reply; the Op chat keeps its lines; a new video from the Op chat gets a clean draft;
// rules per client and no repeats; another client's footage is flagged; stale words.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r126.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r126-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__calls = []; window.__gate = {};
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edTranscribe: async () => ({ok:true, words:[]}), edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}),
      opTaskStop: async (id) => { __calls.push(['stop', id]); return 1; }, opTaskStopJob: async () => 1, opTask: async (o) => { __calls.push(['task', o.id, o.model]); return {ok:true, text:'ok'}; },
      edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]})});
    aiModels = async () => ['claude-sonnet-5-5', 'claude-haiku-5-5']; aiCall = async () => ({ok:true, j:{content:[{type:'text', text:'{}'}]}}); window.uiConfirm = async () => true; uiConfirm = window.uiConfirm;
    const C = state.business.clients; window.__c1 = C[0]; window.__c2 = C[1]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; C[1][k] = 'Brothers Mechanical'; });
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:C[0].id, status:'review', dir:'/Volumes/T9/Content/JJS/Dec 16'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title){ return {v:v, at:Date.now() - 60000, video:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/v'+v+'/'+title+' v'+v+'.mp4', script:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/_work/v'+v+'.py', dir:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/v'+v, xml:'', fx:1, plan:{title:title, duration:20, cuts:[], post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    window.vid = function(title, n, st, o){ const j = mk(Object.assign({title:title, status:st || 'review'}, o || {})); for(let i = 1; i <= n; i++) j.versions.push(ver(i, title)); return j; };
    window.wait = (ms) => new Promise(r => setTimeout(r, ms)); window.calls = (k) => __calls.filter(c => c[0]===k);
    window.clean = function(){ r94S().jobs.length = 0; ui.r107T = null; ui.r94Rev = null; ui.r124L = false; ui.r121Cli = ''; __calls.length = 0; R119.draft = {}; R125.live = {}; R125.focus = ''; R125.open = null; dismissToast(); };
    window.go = async function(seg, j){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = seg; ui.r107T = j ? j.id : null; if(seg==='review' && j){ ui.r94Rev = j.id; ui.r94RevV = null; } renderView(); await wait(120); };
    window.ask = function(j, items, at){ r94Push(j, 'op', 'v'+j.versions.length+' is ready.', {ask:{items:items}}); const m = j.chat[j.chat.length - 1]; if(at) m.at = at; return j.chat.length - 1; };
    window.O = (l, rec) => ({l:l, d:'', rec:!!rec});
    r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'planning'; await new Promise(r => { __gate[j.id] = r; }); if(j.cancel) throw new Error('Stopped'); j.status = 'review'; };
    r90Shoots().length = 0; clean(); return 1`);
  await ev(`r94Work = function(){}; await wait(700); const C = state.business.clients; r103Kit(C[0].id).dir = '/V/JJS'; r103Kit(C[1].id).dir = '/V/BM'; window.__main = r107Main(); return 1`);

  // ---- 1) an error is never Op's answer
  const e1 = await ev(`const A = window.operatorApp; A.opTask = async () => ({ok:true, text:'API Error: Output blocked by content filtering policy', session:'s1'}); const r1 = await r109App().opTask({id:'ed-x-1'});
    A.opTask = async () => ({ok:true, text:'v2 is ready.\\n- API Error handling is in.'}); const r2 = await r109App().opTask({id:'ed-x-2'});
    const j = vid('Err', 1, 'failed'); r94Push(j, 'op', 'I had to stop: API Error: Overloaded (529)'); const t = j.chat[j.chat.length - 1].text;
    return {r1:[r1.ok, r1.error, r1.text, r1.session], r2:[r2.ok, /ready/.test(r2.text)], t, err:j.err, soft:r120Soft(j), p:[r126Plain('API Error: Output blocked by content filtering policy'), r126Plain("You've hit your limit · resets 3am"), r126Plain("API Error: Can't reach the API server (ENOTFOUND)")]};`);
  check('“API Error” from a session is a failure, not Op’s reply; a real reply passes', e1.r1[0]===false && /content filtering/.test(e1.r1[1]) && e1.r1[2]==='' && e1.r1[3]==='s1' && e1.r2.join()==='true,true', e1);
  check('When it stops, the reason is in plain words, and Auto may pick it up', e1.t==='I had to stop: Claude is overloaded right now.' && e1.soft && e1.p[0]==='Claude’s filter blocked that reply' && /plan hit its limit \(it resets at 3am\)/.test(e1.p[1]) && e1.p[2]==='The internet dropped', e1);
  const e2 = await ev(`clean(); const j = vid('Retry', 1, 'queued'); let n = 0; const keep = r116Sleep; r116Sleep = async () => {}; window.__n = 0;
    const inner = async function(x){ window.__n++; if(window.__n < 3) throw new Error('API Error: Overloaded (529)'); x.status = 'review'; return 'ok'; };
    return {has:typeof r109Edit==='function'};`);
  check('The edit wrapper is there', e2.has, e2);

  // ---- 2) the Op chat keeps its lines and says what it did
  const c1 = await ev(`clean(); const M = __main; M.chat.length = 0; aiCall = async () => ({ok:true, j:{stop_reason:'end_turn', content:[{type:'text', text:'All three took it:\\n- **Fresh:** queued\\n- **Walk the store:**   queued\\n\\n\\n\\nNext: review.'}]}});
    await r108Turn(M, 'do it'); const t = M.chat[M.chat.length - 1].text; return {t, sys:/Never a table/.test(r108Sys(M))};`);
  check('Op’s reply in the chat keeps its line breaks (bullets stay bullets)', c1.t==='All three took it:\n- **Fresh:** queued\n- **Walk the store:** queued\n\nNext: review.' && c1.sys, c1);

  // ---- 3) a new video from the Op chat: its own clean draft
  await ev(`window.__say = []; R108.chat0 = async function(id, msg){ const S = r94S(), j = r94Job(id); __say.push([id, msg]); r94Push(j, 'me', msg); if(/queue/.test(msg)){ j.title = msg.split(':')[0]; r94Push(j, 'op', 'Queued.'); if(j===S.mk){ S.jobs.push(j); S.mk = r94NewJob(); } j.status = 'queued'; } else r94Push(j, 'op', 'Which song?'); await wait(30); }; return 1`);
  const d1 = await ev(`clean(); const S = r94S(); S.mk = r94NewJob({brief:'my own idea', title:'Mine'}); const mine = S.mk.id; R108.cur = __main;
    const r = await r108Video('new', 'Walk the store: queue it'); const k = S.jobs[S.jobs.length - 1];
    return {n:S.jobs.length, t:k.title, chat:k.chat.map(m => m.text), back:S.mk.id===mine, brief:S.mk.brief, stash:!!S.r126Stash, did:R126.did.map(d => d.t+'|'+d.s)};`);
  check('Op starts a new video: it has only its own message, and his Make draft comes back untouched', d1.n===1 && d1.t==='Walk the store' && d1.chat.join('|')==='Walk the store: queue it|Queued.' && d1.back && d1.brief==='my own idea' && !d1.stash && d1.did.join()==='Walk the store|in line', d1);
  const d2 = await ev(`clean(); const S = r94S(); S.mk = r94NewJob(); R108.cur = __main; delete S.r126Stash; S.r126Old = [];
    const r1 = await r108Video('new', 'Longer BM video with the client song'); const dr = S.mk.id, c1 = S.mk.chat.length;
    const r2 = await r108Video('new', 'The song is in Downloads'); const same = S.mk.id===dr, c2 = S.mk.chat.length;
    S.mk.r126Op.at = Date.now() - 3*3600000;
    const r3 = await r108Video('new', 'Fresh: queue it'); const k = S.jobs[S.jobs.length - 1];
    return {draft:/still a draft/.test(r1), c1, same, c2, n:S.jobs.length, chat:k.chat.map(m => m.text), old:S.r126Old.length, oldN:S.r126Old[0] && S.r126Old[0].chat.length, mk:S.mk.chat.length};`);
  check('A draft Op just started carries on with his answer; hours later “new” is a clean video (the old messages don’t ride along)', d2.draft && d2.c1===2 && d2.same && d2.c2===4 && d2.n===1 && d2.chat.join('|')==='Fresh: queue it|Queued.' && d2.old===1 && d2.oldN===4 && d2.mk===0, d2);
  const d3 = await ev(`clean(); const S = r94S(); S.mk = r94NewJob(); R108.cur = __main;
    await Promise.all([r108Video('new', 'Alpha: queue it'), r108Video('new', 'Beta: queue it'), r108Video('new', 'Gamma: queue it')]);
    return {n:S.jobs.length, each:S.jobs.map(j => j.title+':'+j.chat.filter(m => m.who==='me').length).join()};`);
  check('Three videos asked for at once: three videos, one message each', d3.n===3 && d3.each==='Alpha:1,Beta:1,Gamma:1', d3);
  const d4 = await ev(`clean(); const M = __main; M.chat.length = 0; let k = 0;
    aiCall = async () => { k++; return k===1 ? {ok:true, j:{stop_reason:'tool_use', content:[{type:'tool_use', id:'t1', name:'video_chat', input:{video:'new', message:'Deli: queue it'}}, {type:'tool_use', id:'t2', name:'video_chat', input:{video:'new', message:'Fresh: queue it'}}]}} : {ok:true, j:{stop_reason:'end_turn', content:[{type:'text', text:''}]}}; };
    await r108Turn(M, 'make two'); return {t:M.chat[M.chat.length - 1].text, n:r94S().jobs.length};`);
  check('Op never answers just “Done.”: it lists what went to the editor', d4.n===2 && d4.t==='Sent to the editor:\n- **Deli:** in line\n- **Fresh:** in line', d4);

  // ---- 4) rules: per client, and the same rule once
  const u1 = await ev(`clean(); const S = r93S(), C = state.business.clients; S.rules = []; S.r108P = [];
    const a = r108PendAdd({text:'JJS videos: 10-15 seconds, good cinematics, stable footage only (drop shaky clips), no text on screen at all.', scope:'general'}, 'Op');
    const b2 = r108PendAdd({text:'JJS videos: 10-15 seconds, cinematic, stable footage only, no text on screen.', scope:'general'}, 'Op');
    const c = r108PendAdd({text:'Use the Wham song only.', scope:'client: Brothers Mechanical'}, 'Op');
    const d = r108PendAdd({text:'Go easy on green-screen graphics.', scope:'general'}, 'Op');
    ui.view = 'content'; ui.ctTab = 'algo'; renderView(); await wait(200);
    const rows = Array.from(document.querySelectorAll('.r108-ar')).map(r => r.querySelector('small').textContent.slice(0, 40));
    return {add:[a, b2, c, d], sc:r108Pend().map(p => p.scope===('c:'+C[0].id) ? 'c0' : p.scope===('c:'+C[1].id) ? 'c1' : p.scope), rows, n:document.querySelector('.r108-ap .r94-opt').textContent};`); await shot('algo');
  check('A rule that names a client is filed under that client; the same rule twice shows once', u1.add.join()==='true,true,true,true' && u1.sc.join()==='general,c1,c0,c0' && u1.rows.length===3 && u1.n==='3' && u1.rows.some(t => /^Said 2 times JJS Construction/.test(t)) && u1.rows.some(t => /^Brothers Mechanical/.test(t)), u1);
  const u2 = await ev(`const S = r93S(), C = state.business.clients; const row = Array.from(document.querySelectorAll('.r108-ar')).find(r => /Said 2/.test(r.textContent)); row.querySelector('[data-action="r108Ok"]').click(); await wait(200);
    const again = r108PendAdd({text:'JJS videos: 10 to 15 seconds, good cinematics, stable footage only (drop the shaky clips), no text on screen at all.', scope:'general'}, 'Op');
    const j0 = vid('For JJS', 1, 'review'), j1 = vid('For BM', 1, 'review', {clientId:C[1].id}); R126.cur = j0; const f0 = r93RulesFor('contracting').length; R126.cur = j1; const f1 = r93RulesFor('contracting').length; R126.cur = null;
    ui.r95Alg = 'clients'; renderView(); await wait(150); const cl = /Clients/.test(document.querySelector('.r94-algo').textContent) && Array.from(document.querySelectorAll('.r94-sec summary')).some(s => /JJS Construction/.test(s.textContent)); ui.r95Alg = 'always';
    return {rules:S.rules.map(r => r.scope===('c:'+C[0].id) ? 'c0' : r.scope), pend:r108Pend().length, again, f0, f1, cl, sys:/JJS videos: 10-15 seconds, good cinematics/.test(r111Sys(j0)), sys1:/JJS videos: 10-15/.test(r111Sys(j1))};`);
  check('Add on a repeated rule adds it once (the fullest wording) and clears its twins; saying it again later changes nothing', u2.rules.join()==='c0' && u2.pend===2 && u2.again===false, u2);
  check('A client’s rule reaches only that client’s videos, and shows under Algorithm → Clients', u2.f0===1 && u2.f1===0 && u2.cl && u2.sys && !u2.sys1, u2);
  const u3 = await ev(`const S = r93S(); S.r108P = []; const R = (t, sc) => ({id:uid(), date:todayStr(), at:Date.now(), text:t, scope:sc || 'general'});
    S.rules = [R('Voice cuts must sound clean and natural: no repeated words, stutters, false starts, fillers or long hesitations. The opening line must be completely clean.'), R('Voice cuts on talking videos: no stutters, repeated words, false starts, fillers or long hesitations. Opening line clean.'), R('Any dialogue: no stutters and no repeated words, false starts or fillers.'), R('Go easy on green-screen graphics and stamps.'), R('Logo at the end of every video.')];
    const rep = r126Repeats().length; ui.view = 'content'; ui.ctTab = 'algo'; ui.r95Alg = 'always'; renderView(); await wait(150); const btn = document.querySelector('[data-action="r126Merge"]'), lab = btn && btn.textContent; if(btn) btn.click(); await wait(150);
    const after = S.rules.map(r => r.text.slice(0, 22)); ACTIONS.r126MergeUndo(); return {rep, lab, after, undo:r93S().rules.length};`);
  check('Approved rules that repeat: one button merges them, keeping the fullest; Undo brings them back', u3.rep===2 && u3.lab==='Merge 2 repeats' && u3.after.length===3 && /^Voice cuts must sound/.test(u3.after[0]) && u3.undo===5, u3);

  // ---- 5) whose footage
  const m1 = await ev(`clean(); r93S().rules = []; const C = state.business.clients, j = vid('Walk the store', 2, 'review'); j.dir = '/V/JJS/Dec 16'; r94Ver(j).clips = ['/V/JJS/Dec 16/a.mp4', '/V/BM/dec 18/C2226.MP4', '/V/BM/dec 18/C2240.MP4', '/V/Loose/c.mp4'];
    const M = r126Mix(j); await go('review', j); await wait(200); const bar = document.querySelector('.r126-mx'), txt = bar && bar.querySelector('b').textContent; const sys = r111Sys(j);
    return {m:M.map(x => x.c.business+':'+x.files.length), txt, sys:/# Whose footage/.test(sys) && /Brothers Mechanical: \\/V\\/BM/.test(sys) && !/- JJS Construction: /.test(sys), song:/~\\/Downloads/.test(sys), id:j.id};`); await shot('mix');
  check('Clips from another client’s folder are flagged in Review, and the editor is told whose footage is off limits', m1.m.join()==='Brothers Mechanical:2' && /^2 clips are (from Brothers Mechanical’s footage|in Brothers Mechanical’s folder)$/.test(m1.txt) && m1.sys && m1.song, m1);
  const m2 = await ev(`const j = r94Job('${m1.id}'); r94Chat = (function(base){ return function(id, text){ window.__sent = text; }; })(r94Chat); document.querySelector('[data-action="r126MixFix"]').click(); await wait(100); const sent = window.__sent;
    document.querySelector('[data-action="r126MixOk"]').click(); await wait(200); return {sent, gone:!document.querySelector('.r126-mx'), fine:arr(j.r126Fine).length, sys:/fine to use here: C2226.MP4, C2240.MP4/.test(r111Sys(j))};`);
  check('“Swap them” tells the editor which files; “They’re fine” remembers it for this video', /C2226.MP4, C2240.MP4/.test(m2.sent) && /JJS Construction footage only/.test(m2.sent) && m2.gone && m2.fine===2 && m2.sys, m2);
  const m3 = await ev(`clean(); const j = vid('Mine', 1, 'review', {clientId:''}); r94Ver(j).clips = ['/V/BM/x.mp4']; return {m:r126Mix(j).length};`);
  check('His own videos (no client) are never flagged', m3.m===0, m3);

  const k1 = await ev(`clean(); const S = r94S(), C = state.business.clients; vid('Older', 1, 'done', {clientId:C[1].id, niche:'retail'}); S.mk = r94NewJob(); await go('make'); await wait(150); const a = [S.mk.clientId===C[1].id, S.mk.niche];
    S.mk.clientId = ''; S.mk.niche = 'personal'; renderView(); await wait(100); return {a, kept:S.mk.clientId==='', n:S.mk.niche};`);
  check('A fresh Make starts on the client of his last video; once he picks “Me”, it stays', k1.a[0]===true && k1.kept, k1);

  // ---- 6) stale words
  const q1 = await ev(`clean(); await go('queue'); await wait(150); return {t:document.querySelector('.r94-empty') ? document.querySelector('.r94-empty').textContent : ''};`);
  check('The empty Queue no longer says “one at a time”', q1.t==='Nothing in the queue.', q1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
