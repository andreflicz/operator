// Round 129: clip by clip (marking parts of raw clips), Autopilot, the footage warning's button.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r129.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r129-'+n+'.png')});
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
    window.clean = function(){ if(typeof r149S==='function'){ const E9 = r149S().ed; E9.ask = false; E9.free = true; r149S().day = null; }   /* (Round 149: these checks are about the Editor working without asking) */ r94S().jobs.length = 0; r129S().r129M.length = 0; const A = r129S().r129A; A.on = false; A.off = {}; A.miss = {}; A.until = 0; ui.r107T = null; ui.r94Rev = null; ui.r124L = false; ui.r121Cli = ''; __calls.length = 0; R119.draft = {}; R125.live = {}; R125.focus = ''; R125.open = null; R129.last = 0; R129.why = ''; window.__noDrive = false; dismissToast(); };
    window.go = async function(seg, j){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = seg; ui.r107T = j ? j.id : null; if(seg==='review' && j){ ui.r94Rev = j.id; ui.r94RevV = null; } renderView(); await wait(150); };
    window.__chat = []; r94Chat = function(id, text){ __chat.push([id, text]); return Promise.resolve(); };
    r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'planning'; await new Promise(r => { __gate[j.id] = r; }); if(j.cancel) throw new Error('Stopped'); j.status = 'review'; };
    r90Shoots().length = 0; clean(); return 1`);
  await ev(`r94Work0 = r94Work; await wait(700); const C = state.business.clients; C.forEach((c, i) => { if(i > 1) c.stage = 'churned'; }); r103Kit(C[0].id).dir = '/V/JJS'; r103Kit(C[1].id).dir = '/V/BM'; return r94Clients().length`);

  // ---- 1) clip by clip
  const c1 = await ev(`clean(); const j = vid('Walk', 2); await go('review', j); await wait(300); const btn = document.querySelector('[data-action="r135Clip"]'); btn.click(); await wait(500);
    const d = document.getElementById('r129Cut'), px = calls('proxy')[0]; window.__j = j;
    return {btn:btn.textContent.trim(), open:!!d, shots:d ? d.querySelectorAll('.r129-sh').length : 0, on:d ? [].indexOf.call(d.querySelectorAll('.r129-sh'), d.querySelector('.r129-sh.is-on')) : -1, px, name:d.querySelector('.r129-nm b').textContent, t:d.querySelector('#r129T').textContent, thumbs:d.querySelectorAll('.r129-th img').length, film:d.querySelectorAll('.r129-film img').length, src:d.querySelector('video').getAttribute('src')};`); await shot('cut');
  check('Review has “Clip by clip”: every shot of the version, the raw clip, and the part that was used', c1.open && c1.btn==='Pick another part' && c1.shots===3 && c1.on===0 && c1.name==='C001.MP4' && /^1\.20 – 3\.70/.test(c1.t) && c1.thumbs===3, c1);
  check('It opens a small scrub copy of just that stretch of the clip (6 s either side)', c1.px && c1.px[1]==='/V/JJS/Dec 16/C001.MP4' && c1.px[2]===0 && c1.px[3]===10 && /px\.mp4$/.test(c1.src) && c1.film===8, c1);
  const c2 = await ev(`const C = R129.cut; C.at = 2.0; r129Edge('a'); C.at = 2.8; r129Edge('b'); document.querySelector('[data-r129="tag"][data-id="shaky"]').click(); await wait(60);
    document.querySelectorAll('.r129-sh')[1].click(); await wait(200); const C2 = R129.cut, sel = [C2.a, C2.b];
    C2.at = 12; r129Edge('a'); C2.at = 13.25; r129Edge('b'); document.querySelector('[data-r129="tag"][data-id="use"]').click(); await wait(60);
    document.querySelector('#r129N').value = 'his hand covers the lens'; C2.a = 10.2; C2.b = 10.6; document.querySelector('[data-r129="add"]').click(); await wait(60);
    const M = r129S().r129M; return {n:M.length, m0:M[0], m1:M[1], m2:M[2], sel, rows:document.querySelectorAll('.r129-m').length, send:document.querySelector('.r129-send').textContent, dots:document.querySelectorAll('.r129-sh.has-mk').length, bands:document.querySelectorAll('.r129-mk').length};`); await shot('marks');
  check('He marks a part of the clip, not the clip: 2.00–2.80 shaky, and “use 12.00–13.25 instead” on the next shot', c2.n===3 && c2.m0.tag==='shaky' && c2.m0.a===2 && c2.m0.b===2.8 && c2.m0.shot===1 && c2.m1.tag==='use' && c2.m1.a===12 && c2.m1.b===13.25 && c2.m1.shot===2 && c2.m2.tag==='note' && c2.m2.note==='his hand covers the lens', c2);
  check('A new shot starts on the part the video used; marks list, dots on the shots and bands on the bar', c2.sel[0]===10 && c2.sel[1]===11.25 && c2.rows===3 && c2.send==='Send 3 to the editor' && c2.dots===2 && c2.bands===2, c2);
  const c3 = await ev(`document.querySelector('[data-r129="send"]').click(); await wait(200); const t = (__chat[0] || [])[1] || ''; return {closed:!document.getElementById('r129Cut'), id:(__chat[0] || [])[0]===__j.id, t, sent:r129S().r129M.every(m => m.sent), pend:r129Marks(__j.id, true).length};`);
  check('Send: one message to the editor with each shot, clip and the exact seconds', c3.closed && c3.id && c3.sent && c3.pend===0 && /^Clip by clip on v2:\n- Shot 1 \(0:00, C001\.MP4, the video uses 1\.20–3\.70\): 2\.00–2\.80 is shaky\.\n- Shot 2 \(0:03, C002\.MP4, the video uses 10\.00–11\.25\): use 12\.00–13\.25 of this clip instead\.\n- Shot 2 .*10\.20–10\.60: “his hand covers the lens”\nChange only these parts/.test(c3.t), c3);
  const c4 = await ev(`const other = vid('Another', 1, 'queued'); const s = r111Sys(other); const m = /# Parts of clips he marked himself[^\\n]*\\n[^\\n]*\\n([\\s\\S]*)$/.exec(s); const o2 = vid('BM one', 1, 'queued', {clientId:__c2.id, dir:'/V/BM/x'}); return {l:m ? m[1].split('\\n').slice(0, 2) : [], bm:/Parts of clips he marked/.test(r111Sys(o2))};`);
  check('Every later edit that can see that clip is told its bad and good parts; another client’s edit is not', c4.l[0]==='- /V/JJS/Dec 16/C001.MP4: 2.00–2.80 shaky' && /C002\.MP4: 12\.00–13\.25 GOOD \(he picked it\); 10\.20–10\.60 note “his hand covers the lens”/.test(c4.l[1]) && !c4.bm, c4);
  const c5 = await ev(`clean(); const j = vid('Keys', 1); await go('review', j); await r129Open(j, r94Ver(j)); await wait(300); const ph0 = R129.cut.at;
    const k = (key, o) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({key, bubbles:true, cancelable:true}, o || {})));
    k('ArrowRight'); const a1 = R129.cut.at; k('ArrowRight', {shiftKey:true}); const a2 = R129.cut.at; k('ArrowDown'); await wait(150); const i1 = R129.cut.i; k('2'); const n = r129S().r129M.length, tag = (r129S().r129M[0] || {}).tag;
    document.querySelector('[data-r129="zoom"]').click(); await wait(150); const z = calls('proxy').pop(); k('Escape'); await wait(80);
    return {d1:Math.round((a1 - ph0)*24), d2:Math.round((a2 - a1)*24), i1, n, tag, z, closed:!document.getElementById('r129Cut')};`);
  check('Keys: arrows step a frame (shift = 10), down = next shot, 1–4 mark, Esc closes; “Whole clip” reloads the whole clip', c5.d1===1 && c5.d2===10 && c5.i1===1 && c5.n===1 && c5.tag==='bad' && c5.z[2]===0 && c5.z[3]===40 && c5.closed, c5);
  const c6 = await ev(`clean(); window.__shots0 = __shots; __shots = {shots:[]}; const j = vid('Old', 1); await go('review', j); const ok = await r129Open(j, r94Ver(j)); __shots = __shots0; return {ok, open:!!document.getElementById('r129Cut'), toast:(document.querySelector('.toast') || {}).textContent || ''};`);
  check('A version with no shot list says so', c6.ok===false && !c6.open && /no shot list/.test(c6.toast), c6);

  // ---- 2) the footage warning's button
  const f1 = await ev(`clean(); const j = vid('Mix', 1); r94Ver(j).clips = ['/V/JJS/Dec 16/a.mp4', '/V/BM/x/b.mp4']; await go('review', j); const b2 = document.querySelector('[data-action="r126MixFix"]'); return {t:b2 ? b2.textContent : ''};`);
  check('The footage warning says where the clip sits, and its buttons say what they do', f1.t==='Re-edit without it', f1);
  const f2 = await ev(`const j = r94Job(ui.r94Rev), box = document.querySelector('.r126-mx'); const txt = box.querySelector('b').textContent, btns = [].map.call(box.querySelectorAll('button'), x => x.textContent);
    document.querySelector('[data-action="r126MixOk"]').click(); await wait(150); const gone = !document.querySelector('.r126-mx');
    const k = vid('Other JJS video', 1); r94Ver(k).clips = ['/V/BM/x/b.mp4', '/V/BM/x/c.mp4']; const M = r126Mix(k); const sys = r111Sys(k);
    return {txt, btns, gone, left:M.length ? M[0].files : [], told:/# Clips filed in another client’s folder that are JJS Construction’s \\(he confirmed\\)\\n\\/V\\/BM\\/x\\/b\\.mp4/.test(sys)};`);
  check('“It’s JJS Construction’s” is remembered for that clip in every video, and the editor is told', f2.txt==='1 clip is in Brothers Mechanical’s folder' && f2.btns.join('|')==='It’s JJS Construction’s|Move it to their folder|Re-edit without it' && f2.gone && f2.left.join()==='/V/BM/x/c.mp4' && f2.told, f2);
  const f3 = await ev(`clean(); r129S().r129Own = {}; const j = vid('Mv', 1); r94Ver(j).clips = ['/V/JJS/Dec 16/a.mp4', '/V/BM/x/b.mp4']; const k = vid('Mv2', 1); r94Ver(k).clips = ['/V/BM/x/b.mp4']; r129S().r129M.push({id:'m1', clip:'/V/BM/x/b.mp4', a:1, b:2, tag:'shaky', job:j.id, shot:1, at:0, ua:0, ub:1});
    window.operatorApp.ftMove = async (o) => { __calls.push(['move', o.files.join(), o.to, o.from.join()]); return {ok:true, moved:[{from:'/V/BM/x/b.mp4', to:'/V/JJS/x/b.mp4'}], failed:[]}; };
    await go('review', j); document.querySelector('[data-action="r129Move"]').click(); await wait(400);
    return {call:calls('move')[0], a:r94Ver(j).clips, b:r94Ver(k).clips, mark:r129S().r129M[0].clip, gone:!document.querySelector('.r126-mx'), sys:/# Clips he moved on the drive[^\\n]*\\n\\/V\\/BM\\/x\\/b\\.mp4 → \\/V\\/JJS\\/x\\/b\\.mp4/.test(r111Sys(j)), toast:(document.querySelector('.toast') || {}).textContent || ''};`);
  check('“Move it to their folder” asks, moves the file, and every video and mark that used it follows', f3.call && f3.call[1]==='/V/BM/x/b.mp4' && f3.call[2]==='/V/JJS' && f3.call[3]==='/V/BM' && f3.a[1]==='/V/JJS/x/b.mp4' && f3.b[0]==='/V/JJS/x/b.mp4' && f3.mark==='/V/JJS/x/b.mp4' && f3.gone && f3.sys && /1 clip moved to JJS Construction’s folder/.test(f3.toast), f3);

  // ---- 2b) fast edit
  await ev(`window.__scan = {'/V/JJS/Dec 16/C001.MP4':[9, 9, 9, 9, 1, 1, 1, 6, 6, 6], '/V/JJS/Dec 16/C002.MP4':[5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], '/V/JJS/Dec 16/C004.MP4':[7, 7, 0.5, 0.5, 0.5, 7], '/V/JJS/Dec 16/C009.MP4':[1, 1, 1, 1]};
    Object.assign(window.operatorApp, {edScan: async (o) => { __calls.push(['scan', o.clips[0], o.cache]); const S = __scan[o.clips[0]]; return S ? {ok:true, clips:[{clip:o.clips[0], dur:S.length, fps:24, secs:S.map((x, i) => ({t:i, shake:x, pan:0, sharp:400}))}]} : {ok:false}; },
      edSwap: async (o) => { __calls.push(['swap', o]); const sh = JSON.parse(JSON.stringify(__shots.shots)); o.swaps.forEach(w => { sh[w.i].clip = w.clip; sh[w.i].t = w.t; }); return {ok:true, video:o.out, shots:sh, dur:20}; },
      ftFiles: async (o) => [{path:'/V/JJS/Dec 16/C001.MP4', note:''}, {path:'/V/JJS/Dec 16/C002.MP4', note:''}, {path:'/V/JJS/Dec 16/C004.MP4', note:'kitchen island'}, {path:'/V/JJS/Dec 16/C009.MP4', note:'van outside'}],
      edHear: async () => ({ok:true, text:'too shaky'})}); return 1`);
  const s1 = await ev(`clean(); R129.scan = {}; R129.scanV = {}; R129.bank = {}; const j = vid('Fast', 2); r94Ver(j).dir = '/V/Ai editing/JJS/2026-12-16/Fast/v2'; r94Ver(j).video = '/V/Ai editing/JJS/2026-12-16/Fast/v2/Fast v2.mp4'; window.__j = j; await go('review', j); await r129Open(j, r94Ver(j)); await wait(400);
    const cells = [].map.call(document.querySelectorAll('.r129-st i'), x => x.className).join(' '); document.querySelector('[data-r129="better"]').click(); await wait(300);
    const C = R129.cut; return {cells, a:C.a, b:C.b, put:!document.querySelector('[data-r129="put"]').hidden, cache:(calls('scan')[0] || [])[2]};`);
  check('The bar shows which seconds of the clip are steady; “Steadier part” moves the selection to the steadiest stretch', /is-bad/.test(s1.cells) && /is-ok/.test(s1.cells) && s1.a===4 && s1.b===6.5 && s1.put && s1.cache==='/V/Ai editing/JJS/_cache', s1);
  const s2 = await ev(`document.querySelector('[data-r129="put"]').click(); await wait(500); const C = R129.cut, j = __j, q = r94Ver(j), sw = calls('swap')[0][1];
    return {n:j.versions.length, v:q.v, quick:!!q.r129Q, base:q.r129Q && q.r129Q.base, video:q.video, meta:sw.meta, swaps:sw.swaps, shot:[C.shots[0].clip, C.shots[0].t], notes:q.plan.notes.guesses, rows:[].map.call(document.querySelectorAll('.r129-m.is-swap b'), x => x.textContent), btn:document.querySelector('.r129-send').textContent, watch:!document.querySelector('#r129W').hidden, revV:ui.r94RevV};`);
  check('“Put it in” makes a quick copy as the next version in seconds, from the version he opened', s2.n===3 && s2.v===3 && s2.quick && s2.base===2 && s2.video==='/V/Ai editing/JJS/2026-12-16/Fast/v3/Fast v3 quick.mp4' && /v2\/_Fast v2\.json$/.test(s2.meta) && s2.swaps.length===1 && s2.swaps[0].i===0 && s2.swaps[0].t===4 && s2.shot[1]===4, s2);
  check('The swap is listed, the shot plays in the new video, and Review will show that version', s2.rows.join()==='Shot 1 · Swapped' && s2.btn==='Done' && s2.watch && s2.revV===3 && /^Shot 1 \(0:00\): now C001\.MP4 from 4\.00 \(was C001\.MP4 from 1\.20\)$/.test(s2.notes[0]), s2);
  const s3 = await ev(`document.querySelectorAll('.r129-sh')[1].click(); await wait(200); document.querySelector('[data-r129="bank"]').click(); await wait(400);
    const names = [].map.call(document.querySelectorAll('.r129-bc'), x => x.querySelector('b').textContent+':'+(x.querySelector('em') ? x.querySelector('em').textContent : '')), marksHidden = document.querySelector('#r129Marks').hidden;
    document.querySelector('.r129-bc[data-p="/V/JJS/Dec 16/C004.MP4"]').click(); await wait(400); const C = R129.cut, t1 = {alt:C.alt, a:C.a, zoom:C.zoom, nm:document.querySelector('.r129-nm').textContent, px:calls('proxy').pop()};
    document.querySelector('[data-r129="put"]').click(); await wait(500); const j = __j, q = r94Ver(j), sw = calls('swap')[1][1];
    return {names, marksHidden, t1, n:j.versions.length, video:q.video, drop:sw.drop, swaps:sw.swaps.map(w => w.i+':'+w.clip.split('/').pop()+'@'+w.t), clips:q.clips.filter(p => /C004/.test(p)).length};`);
  check('“Other clips” is the client’s footage, nearest clips first; picking one puts its steadiest part on the bar', s3.names[0]==='C001:in the video' && /C004:kitchen island/.test(s3.names.join('|')) && s3.marksHidden && /C004\.MP4$/.test(s3.t1.alt) && s3.t1.a===2 && s3.t1.zoom==='all' && /Trying it for shot 2/.test(s3.t1.nm), s3);
  check('A second swap re-renders the same quick version with both swaps (the first copy is cleaned up)', s3.n===3 && /Fast v3 quick 2\.mp4$/.test(s3.video) && /Fast v3 quick\.mp4$/.test(s3.drop) && s3.swaps.join()==='0:C001.MP4@4,1:C004.MP4@2' && s3.clips===1, s3);
  const s4 = await ev(`document.querySelectorAll('.r129-sh')[2].click(); await wait(200); window.__shots.shots[2].clip = '/V/JJS/Dec 16/C003.MP4'; document.querySelector('[data-r129="auto"]').click(); await wait(700);
    const sw = calls('swap').pop()[1], w = sw.swaps.find(x => x.i===2); document.querySelector('[data-r129="close"]').click(); await wait(300);
    const bar = document.querySelector('.r129-qk'), txt = bar ? bar.querySelector('b').textContent : ''; document.querySelector('[data-action="r129Polish"]').click(); await wait(100);
    return {w, txt, chat:(__chat.pop() || [])[1] || ''};`);
  check('“Swap it for me”: the clip has no scan of its own, so it takes the nearest clip that is not in the video, at its steadiest part', s4.w && /C009\.MP4$/.test(s4.w.clip) && s4.w.t===0, s4);
  check('Review shows it is a quick version; “Polish it” gives the editor the exact picks', s4.txt==='Quick version: 3 shots swapped by hand, not stabilized' && /^v3 is my quick version of v2: I swapped these shots by hand\.\n- Shot 1: now C001\.MP4 from 4\.00 s \(was C001\.MP4 from 1\.20 s\)\. Full path: \/V\/JJS\/Dec 16\/C001\.MP4\n- Shot 2: now C004\.MP4/.test(s4.chat) && /Keep my picks/.test(s4.chat), s4);
  const s5 = await ev(`const j = __j; await r129Open(j, r94Ver(j)); await wait(300); const C = R129.cut, pre = Object.keys(C.swaps).length, base = C.base;
    for(const i of [0, 1, 2]){ r129Unswap(i); await wait(450); } const n = j.versions.length; r129Close();
    const mic = (await (async () => { await go('review', j); return document.querySelectorAll('.r94-in .r129-mic').length; })());
    return {pre, base, n, last:r94Ver(j).v, mic};`);
  check('Opening a quick version carries on from its swaps; putting every old shot back removes it', s5.pre===3 && s5.base===2 && s5.n===2 && s5.last===2, s5);
  check('The Studio chat has a “say it” button', s5.mic===1, s5);

  // ---- 3) Autopilot
  const a1 = await ev(`clean(); r94Work = function(){}; await go('queue'); const card = document.querySelector('.r129-ap'); const off = {on:card.classList.contains('is-on'), chips:card.querySelectorAll('.r129-apc button').length};
    await r129Tick(); const n0 = r94S().jobs.length; card.querySelector('.r129-sw').click(); await wait(100); const c2 = document.querySelector('.r129-ap');
    return {off, n0, on:c2.classList.contains('is-on'), chips:[].map.call(c2.querySelectorAll('.r129-apc button'), x => x.textContent.trim()), line:c2.querySelector('.r129-apt span').textContent};`);
  check('Queue has the Autopilot switch; off = it never starts anything', a1.off.on===false && a1.off.chips===0 && a1.n0===0 && a1.on && a1.chips.length===2 && /JJS Construction 0\/2/.test(a1.chips.join('|')) && a1.line==='Starting the next one', a1);
  const a2 = await ev(`__c1.deliverables = [{id:'d1', title:'8 reels', recurring:true, weeklyTarget:2, completedDates:[todayStr(), todayStr(), todayStr()]}]; __c2.deliverables = [{id:'d2', title:'8 reels', recurring:true, weeklyTarget:2, completedDates:[]}];
    const old = vid('Past idea', 1, 'done'); r94Ver(old).clips = ['/V/JJS/Dec 16/C001.MP4']; R129.last = 0; await r129Tick(); renderView(); await wait(150);
    const L = r94S().jobs.filter(j => j.r129A), j = L[0] || {}; window.__a = j;
    return {n:L.length, cli:j.clientId===__c2.id, st:j.status, mode:j.r109M, dir:j.dir, title:j.title, brief:String(j.brief).slice(0, 60), ls:calls('ls').length, tag:document.querySelectorAll('.r94-q .r129-tg').length, line:document.querySelector('.r129-apt span').textContent};`); await shot('auto');
  check('On and idle: it starts one video, for the client furthest behind on reels, in Auto mode, from their footage folder', a2.n===1 && a2.cli && a2.st==='queued' && a2.mode==='auto' && a2.dir==='/V/BM' && /^Editor · Brothers Mechanical · /.test(a2.title) && /^Autopilot: nobody asked for this one/.test(a2.brief) && a2.ls===1, a2);
  check('The row is tagged Autopilot and the card says what it is doing', a2.tag===1 && a2.line==='Making “a new video” for Brothers Mechanical', a2);
  const a3 = await ev(`R129.last = 0; await r129Tick(); const n1 = r94S().jobs.filter(j => j.r129A).length; __a.status = 'review'; __a.versions.push(ver(1, 'Winter boiler check')); r94Ver(__a).plan.title = 'Winter boiler check';
    R129.last = 0; await r129Tick(); const L = r94S().jobs.filter(j => j.r129A); const b2 = L[1] || {};
    return {n1, title:__a.title, n2:L.length, next:b2.clientId===__c1.id ? 'jjs' : b2.clientId===__c2.id ? 'bm' : '', brief:/Already made for Brothers Mechanical: Winter boiler check/.test(String(b2.brief))};`);
  check('One at a time; when it lands in Review it takes the editor’s title, and the next one starts (still the client furthest behind)', a3.n1===1 && a3.title==='Winter boiler check' && a3.n2===2 && a3.next==='bm' && a3.brief, a3);
  const a4 = await ev(`const L = r94S().jobs.filter(j => j.r129A); L[1].status = 'review'; L[1].versions.push(ver(1, 'Two')); R129.last = 0; await r129Tick(); const L2 = r94S().jobs.filter(j => j.r129A), c = L2[2] || {};
    c.status = 'review'; c.versions.push(ver(1, 'Three')); R129.last = 0; await r129Tick(); const L3 = r94S().jobs.filter(j => j.r129A); const d = L3[3] || {}; d.status = 'review'; d.versions.push(ver(1, 'Four')); R129.last = 0; await r129Tick(); renderView(); await wait(100);
    return {third:c.clientId===__c1.id, usedTold:/Clips already used in their videos: C001\\.MP4/.test(String(c.brief)), pastTold:/Already made for JJS Construction: Past idea/.test(String(c.brief)), total:r94S().jobs.filter(j => j.r129A).length, line:document.querySelector('.r129-apt span').textContent, chips:[].map.call(document.querySelectorAll('.r129-apc button'), x => x.textContent.trim())};`);
  check('2 waiting for a client = it moves on to the next client, and is told what was already made and which clips were used', a4.third && a4.usedTold && a4.pastTold, a4);
  check('Every client has 2 waiting: it stops and says so', a4.total===4 && a4.line==='Every client has 2 waiting. Review some and it makes more.' && /Brothers Mechanical 2\/2/.test(a4.chips.join('|')), a4);
  const a5 = await ev(`clean(); r129S().r129A.on = true; const mine = vid('Mine', 0, 'queued'); await r129Tick(); const n1 = r94S().jobs.filter(j => j.r129A).length; const l1 = r129Line(); mine.status = 'done';
    window.__noDrive = true; R129.last = 0; await r129Tick(); const n2 = r94S().jobs.filter(j => j.r129A).length, l2 = r129Line(); window.__noDrive = false;
    r129S().r129A.off[__c1.id] = 1; r129S().r129A.off[__c2.id] = 1; R129.last = 0; R129.why = ''; await r129Tick(); const n3 = r94S().jobs.filter(j => j.r129A).length;
    return {n1, l1, n2, l2, n3};`);
  check('His own videos go first; no drive = it waits and says so; a client switched off is skipped', a5.n1===0 && a5.l1==='Your videos go first' && a5.n2===0 && a5.l2==='Their footage drive isn’t plugged in' && a5.n3===0, a5);
  const a6 = await ev(`clean(); const A = r129S().r129A; A.on = true; A.off[__c1.id] = 1; await r129Tick(); const j1 = r94S().jobs.find(j => j.r129A); j1.status = 'failed'; j1.err = 'nothing'; R129.last = 0; await r129Tick(); const j2 = r94S().jobs.filter(j => j.r129A)[1]; j2.status = 'waiting';
    R129.last = 0; await r129Tick(); const n = r94S().jobs.filter(j => j.r129A).length, miss = (A.miss[__c2.id] || {}).n;
    clean(); A.on = true; A.off = {}; A.off[__c1.id] = 1; await r129Tick(); const k = r94S().jobs.find(j => j.r129A); k.status = 'failed'; k.err = 'You’ve hit your usage limit'; R129.last = 0; await r129Tick(); const until = A.until > Date.now(), line = r129Line(), n2 = r94S().jobs.filter(j => j.r129A).length;
    return {n, miss, until, line, n2};`);
  check('Two misses in a row for a client = it leaves them for the day; a used-up plan = it waits 45 minutes', a6.n===2 && a6.miss===2 && a6.until && /^Waiting until .+: the plan hit its limit$/.test(a6.line) && a6.n2===1, a6);
  const a7 = await ev(`clean(); const A = r129S().r129A; A.off[__c1.id] = 1; r90Shoots().push({id:'s1', clientId:__c2.id, date:todayStr(), videos:[], guide:{ov:{}, ideas:[], videos:[{id:'v1', title:'Ad 3: The cheap bid', type:'ad', len:'35', script:['Line one'], shots:[], rec:true}, {id:'v2', title:'Not filmed', script:[], shots:[]}]}});
    A.on = true; await r129Tick(); const j = r94S().jobs.find(x => x.r129A) || {}; const d0 = await r72PhoneCall('edState', {}); const d1 = await r72PhoneCall('edAuto', {on:false}); r90Shoots().length = 0;
    return {title:j.title, shoot:j.shootId, brief:/Script \\/ transcript:\\nLine one/.test(String(j.brief)), mode:j.r109M, ph:d0.auto, pj:(d0.jobs.find(x => x.id===j.id) || {}).autopilot, off:d1.auto.on, real:A.on};`);
  check('A script that was filmed and never edited comes before a free idea', a7.title==='Ad 3: The cheap bid' && a7.shoot==='s1' && a7.brief && a7.mode==='auto', a7);
  check('The phone gets the switch and what it is doing, and can turn it off', a7.ph && a7.ph.on===true && /^Making “Ad 3/.test(a7.ph.line) && a7.pj===1 && a7.off===false && a7.real===false, a7);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
