// Round 127: Studio and the clients. A finished video counts toward the client's reels; the client's page and card show Studio.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r127.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r127-'+n+'.png')});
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
  await ev(`r94Work = function(){}; await wait(700); const C = state.business.clients; C[0].deliverables = [{id:'d1', title:'8 reels', recurring:true, weeklyTarget:2, completedDates:[]}, {id:'d2', title:'Meta Ads', recurring:true, weeklyTarget:1, completedDates:[]}]; C[1].deliverables = [{id:'d3', title:'Website', recurring:false, status:'open'}];
    ui.view = 'content'; renderView(); await wait(100); window.__d = C[0].deliverables[0]; return 1`);

  // ---- 1) a finished video counts toward the client's reels, once
  const a1 = await ev(`clean(); const j = vid('Fresh', 2, 'review'); renderView(); await wait(50); const n0 = __d.completedDates.length; r94DoApprove(j); renderView(); await wait(80); renderView(); await wait(80); const n1 = __d.completedDates.length, tick = j.r127Tick && j.r127Tick.date===todayStr();
    await wait(500); const toast = (document.querySelector('.toast, [class*="toast"]') || {}).textContent || '';
    j.status = 'review'; renderView(); await wait(80); const n2 = __d.completedDates.length, gone = !j.r127Tick;
    r94DoApprove(j); renderView(); await wait(80); const n3 = __d.completedDates.length; ACTIONS.r127Undo(null, null, j.id); const n4 = __d.completedDates.length; renderView(); await wait(80); const n5 = __d.completedDates.length;
    return {n:[n0, n1, n2, n3, n4, n5], tick, gone, toast:toast.slice(0, 90)};`);
  check('Done in Studio = one reel counted for that client (once); back out of done = uncounted; Undo holds', a1.n.join()==='0,1,0,1,0,0' && a1.tick && a1.gone && !/counts toward/.test(a1.toast), a1);
  const a2 = await ev(`clean(); __d.completedDates = []; const C = state.business.clients; const k = vid('For BM', 1, 'review', {clientId:C[1].id}); r94DoApprove(k); const me = vid('Mine', 1, 'review', {clientId:''}); r94DoApprove(me); renderView(); await wait(80);
    return {bm:!!k.r127Tick, me:!!me.r127Tick, n:__d.completedDates.length};`);
  check('A client without a reels line, and his own videos, count nothing', !a2.bm && !a2.me && a2.n===0, a2);

  // ---- 2) videos finished before this version: his call
  const b1 = await ev(`clean(); __d.completedDates = []; const C = state.business.clients, S = r94S(); const o1 = vid('Old one', 1, 'done'), o2 = vid('Old two', 1, 'done'); o1.doneAt = o2.doneAt = S.r127At - 5000; vid('In review', 1, 'review'); vid('In line', 1, 'queued');
    ui.view = 'business'; ui.businessTab = 'clients'; renderView(); await wait(150); const n0 = __d.completedDates.length;
    const card = document.querySelector('[data-key="cc2-'+C[0].id+'"]'), tile = card && card.querySelector('.r127-ct'), tt = tile ? tile.textContent : ''; const other = !!document.querySelector('[data-key="cc2-'+C[1].id+'"] .r127-ct');
    openClientModal(C[0].id); await wait(300); const sec = document.querySelector('.r127-sec'), txt = sec ? sec.textContent : '', btn = sec && sec.querySelector('[data-action="r127Count"]');
    return {n0, tt, other, txt, btn:btn && btn.textContent};`); await shot('client');
  check('Old finished videos aren’t counted by themselves; the client’s page offers to count them', b1.n0===0 && b1.btn==='Count 2' && /2finished this month/.test(b1.txt) && /1 to review · 1 being edited/.test(b1.txt), b1);
  check('The client’s card has a Studio tile only when there’s something going on', /Studio1 to review1 being edited/.test(b1.tt) && !b1.other, b1);
  const b2 = await ev(`document.querySelector('[data-action="r127Count"]').click(); await wait(200); const n = __d.completedDates.length, btn = !!document.querySelector('[data-action="r127Count"]'); return {n, btn};`);
  check('“Count 2 toward the plan” counts them, on the day each was finished', b2.n===2 && !b2.btn, b2);

  // ---- 3) from the client to Studio
  const c1 = await ev(`const C = state.business.clients; document.querySelector('.r127-sec [data-action="r127Studio"]').click(); await wait(250); const a = [ui.view, ui.ctTab, ui.r94Seg, ui.r121Cli===C[0].id, (r94Job(ui.r94Rev) || {}).title, !document.getElementById('clientModalOverlay') || document.getElementById('clientModalOverlay').classList.contains('hidden')];
    r94S().mk = r94NewJob(); r94S().mk.r126Def = 1; ui.view = 'business'; renderView(); openClientModal(C[1].id); await wait(250); document.querySelector('.r127-sec [data-action="r127New"]').click(); await wait(250);
    return {a, b:[ui.view, ui.ctTab, ui.r94Seg, r94S().mk.clientId===C[1].id]};`); await shot('make');
  check('Open goes to that client’s videos in Review; New video opens Make on that client', c1.a.join()==='content,studio,review,true,In review,true' && c1.b.join()==='content,studio,make,true', c1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
