// Round 148: the + ball sits in the page margin on Content, so it covers no button.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r148.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r148-'+n+'.png')});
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

  const a1 = await ev(`clean5(); await go('make'); await wait(500); const f = q('#r101Fab'), fr = f.getBoundingClientRect(), edge = q('.r95c-tabs').getBoundingClientRect().right, hit = (r) => r.right > fr.left + 2 && r.left < fr.right - 2 && r.bottom > fr.top + 2 && r.top < fr.bottom - 2;
    const out = {dock:document.body.classList.contains('r148-dock'), w:Math.round(fr.width), inMargin:fr.left >= edge - 1 && fr.right <= innerWidth, under:qa('.view button, main button').filter(b => b.getBoundingClientRect().width && !f.contains(b) && hit(b.getBoundingClientRect())).map(b => b.textContent.trim().slice(0, 20))};
    q('#r101Fab .r101-ball').click(); await wait(500); const o = q('#r101Fab').getBoundingClientRect(); out.open = {is:q('#r101Fab').classList.contains('is-open'), w:Math.round(o.width)}; q('#r101Fab .r101-ball').click(); await wait(400);
    ui.view = 'today'; renderView(); await wait(500); const t = q('#r101Fab').getBoundingClientRect(); out.today = {dock:document.body.classList.contains('r148-dock'), w:Math.round(t.width), right:Math.round(innerWidth - t.right)}; return out;`); await shot('ball');
  check('On Content the + ball is small and sits in the page margin: no button is under it', a1.dock && a1.w < 45 && a1.inMargin && a1.under.length===0, a1);
  check('Opening it brings it back to full size; on other pages it is where it was', a1.open.is && a1.open.w===64 && !a1.today.dock && a1.today.w===64 && a1.today.right===28, a1);
  check('No page errors', !errs.length, errs.slice(0, 3));
  process.exitCode = report() ? 1 : 0; await b.close();
})();
