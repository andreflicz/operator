// Round 128: Post thumbnails, Op knows where each client stands, the phone's footage warning.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r128.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r128-'+n+'.png')});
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
  await ev(`r94Work = function(){}; await wait(700); const C = state.business.clients; C[0].deliverables = [{id:'d1', title:'8 reels', recurring:true, weeklyTarget:2, completedDates:[todayStr()]}]; r103Kit(C[0].id).dir = '/V/JJS'; r103Kit(C[1].id).dir = '/V/BM';
    window.__fr = []; window.operatorApp.edFrames = async (f, t, w) => { __fr.push(f); await wait(20); return ['data:image/gif;base64,R0lGODlhAQABAAAAACw=']; }; return 1`);

  // ---- 1) Post: a frame per finished video
  const p1 = await ev(`clean(); const a = vid('One', 2, 'done'), b2 = vid('Two', 1, 'done'), c = vid('Three', 3, 'done'); [a, b2, c].forEach(j => { j.doneAt = Date.now(); }); ui.view = 'content'; ui.ctTab = 'post'; renderView(); await wait(500);
    const rows = document.querySelectorAll('.r94-q'), th = document.querySelectorAll('.r94-q .r94-qn.r128-th img').length, n1 = __fr.length; renderView(); await wait(300); const th2 = document.querySelectorAll('.r94-q .r94-qn.r128-th img').length;
    return {rows:rows.length, th, n1, n2:__fr.length, th2, f:__fr[0]};`); await shot('post');
  check('Post: every finished video shows a frame of itself; each is fetched once', p1.rows===3 && p1.th===3 && p1.n1===3 && p1.n2===3 && p1.th2===3 && /v\d\.mp4$/.test(p1.f), p1);
  const p2 = await ev(`clean(); R128.th = {}; __fr.length = 0; window.operatorApp.edFrames = async () => { __fr.push(1); throw new Error('no drive'); }; for(let i = 0; i < 8; i++){ const j = vid('V'+i, 1, 'done'); j.doneAt = Date.now(); } renderView(); await wait(500);
    return {tries:__fr.length, icons:document.querySelectorAll('.r94-q .r94-qn').length, th:document.querySelectorAll('.r128-th').length};`);
  check('No drive: it stops trying after a few and the rows keep their icon', p2.tries===4 && p2.icons===8 && p2.th===0, p2);

  // ---- 2) Op knows where each client stands
  const o1 = await ev(`clean(); vid('In review', 1, 'review'); const s = r108Sys(r107Main()); const m = /# Where each client stands this month\\n([\\s\\S]*?)\\nA video marked Done/.exec(s); return {l:m ? m[1].split('\\n')[0] : '', has:!!m};`);
  check('The Op chat is told each client’s plan and Studio numbers', o1.has && /^- JJS Construction: 8 reels \d+\/\d+ this month \(.+\) · Studio: 0 finished this month, 1 to review$/.test(o1.l), o1);

  // ---- 3) the phone's Review has the footage warning
  const f1 = await ev(`clean(); const j = vid('Walk', 2, 'review'); j.dir = '/V/JJS/Dec 16'; r94Ver(j).clips = ['/V/JJS/Dec 16/a.mp4', '/V/BM/x/b.mp4'];
    const d0 = await r72PhoneCall('edState', {}); const x0 = d0.jobs.find(x => x.id===j.id); const d1 = await r72PhoneCall('edMixOk', {job:j.id}); const x1 = d1.jobs.find(x => x.id===j.id); return {a:x0.mix, b:x1.mix, fine:arr(j.r126Fine).length};`);
  check('The phone gets “1 clip is from Brothers Mechanical’s footage”, and They’re fine clears it', /^1 clip is (from Brothers Mechanical’s footage|in Brothers Mechanical’s folder)$/.test(f1.a) && f1.b==='' && f1.fine===1, f1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
