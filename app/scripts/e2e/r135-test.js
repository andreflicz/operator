// Round 135: every niche in Studio; the clip timeline in Review (scrub, pick, rate, ask Op, the clip opens in the page).
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r135.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r135-'+n+'.png')});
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

  // ---- 1) every niche
  const n1 = await ev(`clean(); await go('make', null); ACTIONS.r107T(null, null, 'main'); ui.r94Seg = 'make'; r94S().mk.clientId = __c1.id; r94S().mk.niche = 'contracting'; renderView(); await wait(300);
    const B = () => [].map.call(document.querySelectorAll('.r93-ns [data-action="r94Niche"]'), b => b.getAttribute('data-id')+(b.disabled ? ':off' : '')+(b.classList.contains('is-on') ? ':on' : '')).join(','), a = B();
    document.querySelector('.r93-ns [data-action="r94Niche"][data-id="retail"]').click(); await wait(250); const b = B(); renderView(); await wait(150);
    return {a, b, c:B(), mk:r94S().mk.niche, cli:__c1.r93Niche, toast:(document.querySelector('.toast') || {}).textContent || ''};`);
  check('Studio → Make: every niche can be picked, and it stays picked', n1.a==='contracting:on,retail,personal' && n1.b==='contracting,retail:on,personal' && n1.c===n1.b && n1.mk==='retail' && n1.cli==='retail' && !/Only contracting/.test(n1.toast), n1);

  // ---- 2) the timeline under the video
  const t1 = await ev(`clean(); __c1.r93Niche = 'contracting'; const j = vid('Walk', 2); window.__j = j; await go('review', j); await wait(500); const rv = document.querySelector('.r94-rv'), kids = [].map.call(rv.children, c => c.className.split(' ')[0]);
    return {kids:kids.join(','), top:[].map.call(rv.querySelector('.r135-top').children, c => c.tagName+'.'+c.className.split(' ')[0]).join(','), shots:rv.querySelectorAll('.r135-sh').length, thumbs:rv.querySelectorAll('.r135-sh img').length, segs:[].map.call(rv.querySelectorAll('.r135-bar i'), i => i.style.flex.split(' ')[0]).join(','),
      hd:rv.querySelector('.r135-hd').textContent, nm:rv.querySelector('.r135-nm').textContent, rate:[].map.call(rv.querySelectorAll('.r135-rate button'), b => b.textContent).join('|'), old:!!rv.querySelector('.r129-open'), frames:calls('frames').length, pop:!!document.getElementById('r129Cut')};`); await shot('timeline');
  check('Review: next to the video, the shot you are on; under it, a scrub bar and a still of every shot', /r135-top,r135-tl/.test(t1.kids) && t1.top==='VIDEO.r94-vid,ASIDE.r135-in' && t1.shots===3 && t1.thumbs===3 && t1.segs==='2.5,1.25,2' && /^Shot 1of 3/.test(t1.hd) && t1.nm==='C001 · 0:00 · 2.5 s' && t1.rate==='Good|Shaky|Bad part|Out of focus' && !t1.old && !t1.pop, t1);
  const t2 = await ev(`const vd = document.querySelector('.r94-rv video.r94-vid'); vd.play = () => ({catch(){}}); document.querySelectorAll('.r135-sh')[1].click(); await wait(200); const a = {hd:document.querySelector('.r135-hd b').textContent, t:Math.round(vd.currentTime*100)/100, on:[].indexOf.call(document.querySelectorAll('.r135-sh'), document.querySelector('.r135-sh.is-on')), same:vd===document.querySelector('.r94-rv video.r94-vid')};
    document.querySelector('[data-action="r135Step"][data-id="1"]').click(); await wait(150); const b = document.querySelector('.r135-hd b').textContent; document.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowLeft', shiftKey:true, bubbles:true})); await wait(150); const c = document.querySelector('.r135-hd b').textContent;
    return {a, b, c, t2:Math.round(vd.currentTime*100)/100, same:vd===document.querySelector('.r94-rv video.r94-vid')};`);
  check('Click a still (or ‹ ›, or the arrow keys) and the video jumps to that shot; the video itself is not reloaded', t2.a.hd==='Shot 2' && t2.a.t===2.52 && t2.a.on===1 && t2.b==='Shot 3' && t2.c==='Shot 2' && t2.t2===2.52 && t2.same && t2.a.same, t2);

  // ---- 3) rating
  const r1 = await ev(`const q = (s) => document.querySelector(s), M = () => r129S().r129M; q('.r135-rate .is-shaky').click(); await wait(120); const m = Object.assign({}, M()[0]), a = {n:M().length, on:q('.r135-rate .is-shaky').classList.contains('is-on'), th:document.querySelectorAll('.r135-sh')[1].className, seg:document.querySelectorAll('.r135-bar i')[1].className, go:(q('.r135-go b') || {}).textContent};
    q('.r135-rate .is-bad').click(); await wait(120); const b = M().map(x => x.tag).join(','); q('.r135-rate .is-bad').click(); await wait(120); const c = M().length, goOff = !q('.r135-go');
    q('.r135-rate .is-good').click(); await wait(120); const g = Object.assign({}, M()[0]), d = {on:q('.r135-rate .is-good').classList.contains('is-on'), go:!!q('.r135-go'), th:document.querySelectorAll('.r135-sh')[1].className, known:r129Known(__j)};
    q('.r135-rate .is-shaky').click(); await wait(120); const n = q('#r135N'); n.focus(); n.value = 'Hold it a beat longer'; n.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', bubbles:true})); await wait(150);
    return {m, a, b, c, goOff, g:{tag:g.tag, sent:!!g.sent}, d, list:[].map.call(document.querySelectorAll('.r135-ml span'), x => x.textContent).join('|'), go:q('.r135-go b').textContent, tags:M().map(x => x.tag).join(',')};`); await shot('rated');
  check('One click rates the shot: it marks the exact part of the raw clip the video uses, and shows on the still and the bar', r1.m.clip==='/V/JJS/Dec 16/C002.MP4' && r1.m.a===10 && r1.m.b===11.25 && r1.m.tag==='shaky' && r1.m.shot===2 && r1.m.v===2 && r1.a.n===1 && r1.a.on && /is-shaky/.test(r1.a.th) && /is-shaky/.test(r1.a.seg) && r1.a.go==='1 change marked', r1);
  check('A shot has one rating (another replaces it, the same again takes it off); “Good” is kept for every future edit and is not a change', r1.b==='bad' && r1.c===0 && r1.goOff && r1.g.tag==='good' && r1.g.sent && r1.d.on && !r1.d.go && /is-good/.test(r1.d.th) && /C002\.MP4: 10\.00–11\.25 good \(he rated it\)/i.test(r1.d.known), r1);
  check('A note on the shot: type it, Enter', r1.list==='Hold it a beat longer' && r1.go==='2 changes marked' && r1.tags==='shaky,note', r1);
  const s1 = await ev(`ACTIONS.r135Op(); await wait(200); const say = (document.getElementById('r94Say-'+__j.id) || {}).value; const sys = r108Sys(__j);
    document.querySelector('[data-action="r135Send"]').click(); await wait(250); return {jid:__j.id, say, sys:(/# The shots of v2[^\\n]*\\n[\\s\\S]*/.exec(sys) || [''])[0].slice(0, 400), chat:__chat.slice(-1)[0], left:r129Marks(__j.id, true).length, go:!!document.querySelector('.r135-go')};`);
  check('“Ask Op about this shot” puts the shot in the chat box, and Op knows the shot list and the ratings', /\[v2 0:03 shot 2 · C002\]/.test(s1.say || '') && /1\) 0:00, 2\.5 s, C001\.MP4 from 1\.20 s\n2\) 0:03, 1\.3 s, C002\.MP4 from 10\.00 s, he rated it shaky\n3\)/.test(s1.sys), s1);
  check('“Send to the editor” sends every change as one message (the same wording as before)', s1.chat && s1.chat[0]===s1.jid && /^Clip by clip on v2:\n- Shot 2 \(0:03, C002\.MP4, the video uses 10\.00–11\.25\): 10\.00–11\.25 is shaky\.\n- Shot 2 [^\n]*“Hold it a beat longer”\nChange only these parts/.test(s1.chat[1]) && s1.left===0 && !s1.go, s1);

  // ---- 4) the clip itself opens in the page
  const o1 = await ev(`document.querySelector('[data-action="r135Clip"]').click(); await wait(500); const d = document.getElementById('r129Cut'), h = document.querySelector('.r135-host'), a = {in:!!(h && d && h.contains(d)), cls:d && d.className, i:R129.cut && R129.cut.i, cut:document.querySelector('.r94-rv').classList.contains('is-cut'), back:d && d.querySelector('[data-r129="close"]').textContent, hid:getComputedStyle(document.querySelector('.r135-top')).display, pos:d && getComputedStyle(d).position, chat:!!document.getElementById('r94Say-'+__j.id)};
    renderView(); await wait(200); const same = document.getElementById('r129Cut')===d && document.querySelector('.r135-host').contains(d);
    document.querySelector('[data-r129="tag"][data-id="bad"]').click(); await wait(100); d.querySelector('[data-r129="close"]').click(); await wait(300);
    const b = {gone:!document.getElementById('r129Cut') && !document.querySelector('.r135-host'), back:getComputedStyle(document.querySelector('.r135-top')).display, go:(document.querySelector('.r135-go b') || {}).textContent, seg:document.querySelectorAll('.r135-bar i')[1].className};
    await ACTIONS.r135Clip(); await wait(300); ui.ctTab = 'post'; renderView(); await wait(300); const c = {cut:!!R129.cut, el:!!document.getElementById('r129Cut')};
    return {a, same, b, c};`); await shot('clip');
  check('“Open the clip” opens the raw clip in the page, in place of the video (not a pop-up), on the shot you were on; the chat stays', o1.a.in && /is-in/.test(o1.a.cls) && o1.a.i===1 && o1.a.cut && o1.a.back==='Back to the video' && o1.a.hid==='none' && o1.a.pos==='static' && o1.a.chat && o1.same, o1);
  check('A part marked there shows on the timeline when you go back; leaving the page closes it', o1.b.gone && o1.b.back!=='none' && o1.b.go==='1 change marked' && /is-bad/.test(o1.b.seg) && !o1.c.cut && !o1.c.el, o1);
  const z1 = await ev(`clean(); window.__keep = __shots; window.__shots = {shots:[]}; const j = vid('Bare', 1); await go('review', j); await wait(400); const rv = document.querySelector('.r94-rv'); const r = {top:!!rv.querySelector('.r135-top video'), side:!!rv.querySelector('.r135-in'), tl:rv.querySelectorAll('.r135-sh').length}; window.__shots = __keep; return r;`);
  check('A video with no shot list just shows the video', z1.top && !z1.side && z1.tl===0, z1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
