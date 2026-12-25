// Round 137: the front-end editor in Review: six ratings, select many, cut shorter, music notes, one tray, one message.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r137.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r137-'+n+'.png')});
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

  // ---- 1) rating never sends anything
  const a1 = await ev(`const j = await setup(); const labels = qa('.r135-rate button').map(b => b.textContent).join('|'); r135Go(1, false); await wait(150); q('.r135-rate .is-shaky1').click(); await wait(150);
    const m = Object.assign({}, M()[0]), a = {still:qa('.r135-sh')[1].className, seg:qa('.r135-bar i')[1].className, on:q('.r135-rate .is-shaky1').classList.contains('is-on'), tray:q('.r137-th b').textContent, chips:qa('.r137-ch span').map(x => x.textContent).join('|'), btn:q('[data-action="r135Send"]').textContent, sent:__chat.length, st:j.status, hd:q('.r135-hd b').textContent};
    q('.r135-rate .is-shaky').click(); await wait(120); const b = M().map(x => x.tag).join(); q('.r135-rate .is-shaky').click(); await wait(120); const c = {n:M().length, tray:!!q('.r137-tray')};
    q('.r135-rate .is-ok').click(); await wait(120); r135Go(0, false); await wait(120); q('.r135-rate .is-good').click(); await wait(120);
    return {labels, m:{clip:m.clip, a:m.a, b:m.b, tag:m.tag, shot:m.shot, sent:m.sent}, a, b, c, keep:{tags:M().map(x => x.tag+':'+!!x.sent).join(), tray:!!q('.r137-tray'), stills:qa('.r135-sh').map(x => (/is-(good|ok)/.exec(x.className) || [''])[0]).join(), known:r129Known(j)}};`); await shot('rate');
  check('Six ratings: Good · OK · A bit shaky · Very shaky · Bad · Out of focus', a1.labels==='1Good|2OK|3A bit shaky|4Very shaky|5Bad|6Out of focus', a1);
  check('Rating a shot marks the part of the raw clip the video uses, shows it on the still and the bar, and SENDS NOTHING: the video stays in Review, on the same shot', a1.m.clip==='/V/JJS/Dec 16/C002.MP4' && a1.m.a===10 && a1.m.b===11.25 && a1.m.tag==='shaky1' && a1.m.shot===2 && !a1.m.sent && /is-shaky1/.test(a1.a.still) && /is-shaky1/.test(a1.a.seg) && a1.a.on && a1.a.sent===0 && a1.a.st==='review' && a1.a.hd==='Shot 2', a1);
  check('The change waits in one tray (“1 change for v3”, a chip per change, “Make v3”); another rating replaces it, the same again removes it', a1.a.tray==='1 change for v3' && a1.a.chips==='2A bit shaky×' && a1.a.btn==='Make v3' && a1.b==='shaky' && a1.c.n===0 && !a1.c.tray, a1);
  check('Good and OK are not changes: they are kept for every future edit', a1.keep.tags==='ok:true,good:true' && !a1.keep.tray && a1.keep.stills==='is-good,is-ok,' && /C001\.MP4: 1\.20–3\.70 good \(he rated it\)/i.test(a1.keep.known) && /C002\.MP4: 10\.00–11\.25 ok/.test(a1.keep.known) && /“ok” parts are fine/.test(a1.keep.known), a1);

  // ---- 2) many at once
  const b1 = await ev(`const j = await setup(); click(qa('.r135-sh')[0]); await wait(120); click(qa('.r135-sh')[2], {shiftKey:true}); await wait(150);
    const a = {hd:q('.r135-hd').textContent, nm:q('.r135-nm').textContent, on:qa('.r135-sh.is-on').length, single:!!q('[data-action="r135Clip"]')}; q('.r135-rate .is-bad').click(); await wait(150);
    const b = {tags:M().map(x => x.shot+x.tag).join(), on:q('.r135-rate .is-bad').classList.contains('is-on'), tray:q('.r137-th b').textContent}; click(qa('.r135-sh')[1], {metaKey:true}); await wait(120); const c = q('.r135-nm').textContent;
    q('[data-action="r137None"]').click(); await wait(120); const d = q('.r135-hd b').textContent; key('a', {metaKey:true}); await wait(120); const all = qa('.r135-sh.is-on').length; q('.r135-rate .is-bad').click(); await wait(120); const off = M().length; key('Escape'); await wait(100);
    q('#r135Strip').scrollIntoView({block:'center'}); await wait(150); const S = qa('.r135-sh'), r0 = S[0].getBoundingClientRect(), r2 = S[2].getBoundingClientRect(), pe = (t, r, el) => (el || document).dispatchEvent(new PointerEvent(t, {bubbles:true, clientX:r.left + r.width/2, clientY:r.top + r.height/2, button:0}));
    pe('pointerdown', r0, S[0]); pe('pointermove', r2); pe('pointerup', r2); click(qa('.r135-sh')[2]); await wait(200); const drag = {hd:q('.r135-hd').textContent, on:qa('.r135-sh.is-on').length};
    return {a, b, c, d, all, off, drag};`); await shot('many');
  check('Shift-click (or drag across the stills) selects a run; one click then rates them all', /^3 shotsselected/.test(b1.a.hd) && b1.a.nm==='Shots 1, 2, 3' && b1.a.on===3 && !b1.a.single && b1.b.tags==='1bad,2bad,3bad' && b1.b.on && b1.b.tray==='3 changes for v3' && /^3 shotsselected/.test(b1.drag.hd) && b1.drag.on===3, b1);
  check('⌘-click adds or takes away one, ⌘A takes all, Clear / Esc go back to one; the same rating on all takes it off all', b1.c==='Shots 1, 3' && /^Shot \d$/.test(b1.d) && b1.all===3 && b1.off===0, b1);

  // ---- 3) keys
  const c1 = await ev(`const j = await setup(); key('1'); await wait(150); const a = {tags:M().map(x => x.shot+x.tag).join(), hd:q('.r135-hd b').textContent}; key('4'); await wait(150); key('ArrowLeft', {shiftKey:true}); await wait(120); const two = q('.r135-hd').textContent; key('Escape'); await wait(100);
    const p0 = __p; key(' '); const p1 = __p; return {a, b:M().map(x => x.shot+x.tag).join(), hd:q('.r135-hd b').textContent, two, space:p1 - p0};`);
  check('Keys: 1–6 rate the shot and move to the next one; Shift+arrow grows the selection; Space plays', c1.a.tags==='1good' && c1.a.hd==='Shot 2' && c1.b==='1good,2shaky' && c1.hd==='Shot 2' && /^2 shots/.test(c1.two) && c1.space===1, c1);

  // ---- 4) cut it shorter, fixes, the music
  const d1 = await ev(`const j = await setup(); r135Go(1, false); await wait(150); const vd = q('.r94-rv video.r94-vid'); q('[data-action="r137Trim"][data-id="b"]').click(); await wait(150); const toast = (q('.toast') || {}).textContent || ''; dismissToast();
    vd.currentTime = 2.5 + 0.6; q('[data-action="r137Trim"][data-id="b"]').click(); await wait(150); const tr = Object.assign({}, V()[0]), cut = q('.r137-cut span').textContent, still = qa('.r135-sh')[1].className;
    q('[data-action="r137Fix"][data-id="long"]').click(); await wait(100); q('[data-action="r137Fix"][data-id="point"]').click(); await wait(100); q('[data-action="r137Wv"][data-id="beat"]').click(); await wait(100); q('[data-action="r137Wv"][data-id="song"]').click(); await wait(100); q('[data-action="r137Wv"][data-id="song"]').click(); await wait(100);
    const fix = qa('.r137-fix .is-on').map(x => x.textContent).join('|'), wv = qa('.r137-wv button').map(x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join('|'), chips = qa('.r137-ch span').map(x => x.textContent).join('|');
    const ta = q('#r137More'); ta.focus(); ta.value = 'Make it feel faster.'; ta.dispatchEvent(new Event('input', {bubbles:true})); await wait(80); q('.r135-rate .is-good').click(); await wait(150);
    return {toast, tr:{tag:tr.tag, shot:tr.shot, a:tr.a, b:tr.b}, cut, still, fix, wv, chips, point:M().some(x => x.tag==='point' && x.clip==='/V/JJS/Dec 16/C002.MP4'), more:q('#r137More').value, kept:r137S().r137T[j.id], tray:q('.r137-th b').textContent, sent:__chat.length};`); await shot('tray');
  check('“End here” at the playhead cuts the shot down for the next version (and says so when the playhead isn’t inside the shot)', /Scrub inside the shot first, then press End here\./.test(d1.toast) && d1.tr.tag==='trim' && d1.tr.shot===2 && d1.tr.a===10 && d1.tr.b===10.6 && d1.cut.replace(/\s/g, ' ')==='Cut to 0.6 s' && /has-fix/.test(d1.still), d1);
  check('Per shot: Too long · Off the beat · No point…; for the whole video: the beat, the song, the level, the length', d1.fix==='Too long|No point' && d1.wv==='Off the beat*|New song|Music loud|Music quiet|Too long|Too short|Colors off|Captions' && d1.point, d1);
  check('Everything is in the tray with room for his own words; still nothing has been sent', d1.chips==='2No point×|2Cut shorter×|2Too long×|♫Off the beat×' && d1.more==='Make it feel faster.' && d1.kept==='Make it feel faster.' && d1.tray==='4 changes for v3' && d1.sent===0, d1);

  // ---- 5) one message, after one question
  const e1 = await ev(`window.__yes = false; q('[data-action="r135Send"]').click(); await wait(200); const no = {ask:__ask.slice(-1)[0], sent:__chat.length, tray:!!q('.r137-tray')}; window.__yes = true; r135Go(0, false); await wait(100); q('.r135-rate .is-good').click(); await wait(100); r135Go(2, false); await wait(100); q('.r135-rate .is-shaky').click(); await wait(100);
    q('[data-action="r135Send"]').click(); await wait(300); return {no, chat:__chat.slice(-1)[0], jid:__j.id, n:__chat.length, left:M().filter(x => !x.sent).length + V().filter(x => !x.sent).length, tray:!!q('.r137-tray'), text:r137S().r137T[__j.id]};`);
  const T = (e1.chat || [])[1] || '';
  check('“Make v3” asks once (“5 changes go to the editor. The video leaves Review…”); saying no sends nothing', e1.no.ask && e1.no.ask.title==='Make v3?' && /^4 changes go to the editor\. The video leaves Review while it is re-cut and comes back as v3\.$/.test(e1.no.ask.text) && e1.no.ask.ok==='Make v3' && e1.no.sent===0 && e1.no.tray, e1.no);
  check('Then ONE specific message goes to the editor: every shot with its clip and seconds and exactly what to do', e1.n===1 && e1.chat[0]===e1.jid && /^Make v3 from v2\. He went through it shot by shot; do exactly this and nothing else\.\n\nShot by shot:\n- Shot 2 \(2\.50–3\.75 s in the video, C002\.MP4 10\.00–11\.25\): no point: nothing relevant is on screen for most of it\.[^\n]*Also: he cut it down: keep only 10\.00–10\.60 of the raw clip \(0\.60 s on screen instead of 1\.25 s\)\.[^\n]*Also: too long\.[^\n]*\n- Shot 3 \(3\.75–5\.75 s in the video, C003\.MP4 0\.50–2\.50\): very shaky\. Take this part out and never use it again/.test(T), {T});
  check('…plus the music, his own words, what to keep, and that the rest stays the same; the tray is empty afterwards', /\n\nThe whole video:\n- The cuts are off the beat\. Find the song’s beat grid/.test(T) && /\n\nIn his words: “Make it feel faster\.”/.test(T) && /\n\nHe rated these GOOD, keep them exactly as they are: shot 1\./.test(T) && /Everything not listed stays the same: same order, song, text and look\./.test(T) && e1.left===0 && !e1.tray && !e1.text, {T:T.slice(-700), left:e1.left});

  // ---- 6) his three rules
  const f1 = await ev(`const R = r91S().rules.filter(r => /App updates notes, Dec 25/.test(r.from || '')), j = r94NewJob({clientId:__c1.id, status:'queued', title:'New'}); r94S().jobs.push(j); const sys = r111Sys(j), brain = r94Brain('contracting');
    return {n:R.length, scope:R.every(r => r.scope==='general'), sys:/# Picking footage \\(his rules, Dec 25, never broken\\)\\n- Steady first:[^\\n]*opfx pick[^\\n]*\\n- Every shot has a point:[^\\n]*\\n- The music leads: every cut lands on a beat/.test(sys), brain:/Steady footage first: compare every take/.test(brain) && /Every clip has a point/.test(brain) && /The music leads/.test(brain)};`);
  check('His three rules (steady first, every clip has a point, the music leads) are in the Algorithm and in every edit', f1.n>=3 && f1.scope && f1.sys && f1.brain, f1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
