// Round 145: old videos come back to Review (Mac + phone); Post tracks Drive / posted by itself (no Posted button); times and a sort.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r145.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r145-'+n+'.png')});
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

  // ---- 1) Post: no Posted button; Drive takes it off the list by itself
  const a1 = await ev(`clean5(); const a = vid('Kitchen', 1, 'done'), b2 = vid('Deck', 1, 'done'), c = vid('Boiler', 1, 'done', {clientId:__c2.id}); r103Kit(__c1.id).drive = '/x/My Drive/JJS'; plan(a, 2, '18:00'); ui.r125PC = __c1.id; await post();
    const out = {kids:[].map.call(prow('Kitchen').children, x => x.className.split(' ')[0]).join('|'), pd:qa('.r140-pd').length, all:qa('[data-action="r130All"]').length};
    prow('Kitchen').querySelector('.r140-mo').click(); await wait(200); out.menu = qa('#ctxMenu *, .ctx-menu *').filter(x => !x.children.length && x.textContent.trim()).map(x => x.textContent.trim()).join('|'); ctxClose();
    prow('Kitchen').querySelector('.r144-dv').click(); await wait(500); out.ready = r94Ready().map(j => j.title).join(); out.row = !!prow('Kitchen'); out.out = r130J(a).out; out.posted = !!a.postedAt; out.toast = __toast[__toast.length - 1]; out.send = __drv.send.length;
    out.h2 = qa('.r94-h2').map(x => x.textContent.trim()).join('|'); const s = sent('Kitchen'); out.sub = s ? s.querySelector('.r94-qw span').textContent : ''; out.btns = s ? [].map.call(s.querySelectorAll('button'), x => x.textContent.trim() || x.className).join('|') : '';
    out.day = fmtDateShort(todayStr()); out.goes = r130Day(r142Plan(a)); ui.r125PC = ''; await post(); return out;`); await shot('post');
  check('Post rows have no Posted button (date · Drive · Post · ⋯) and no “Mark all posted”; ⋯ has Edit again and Mark as posted', !/r140-pd/.test(a1.kids) && /r142-dt\|r144-dv\|.*r140-po.*\|r140-mo$/.test(a1.kids) && a1.pd===0 && a1.all===0 && a1.menu==='Watch|Edit again|Mark as posted|Show in Finder|Not posting this', a1);
  check('Drive sends it and it leaves Ready by itself: it is under Sent as “In Drive <day>”, with the day it goes out', a1.ready==='Deck,Boiler' && !a1.row && a1.out==='drive' && a1.posted && a1.send===1 && /In JJS Construction’s Drive/.test(a1.toast) && /Sent 1/.test(a1.h2) && !/Posted/.test(a1.h2) && a1.sub==='JJS Construction · In Drive '+a1.day+' · goes out '+a1.goes && /^▶.?\|Results\|Edit again\|r140-mo$/.test(a1.btns), a1);
  const a2 = await ev(`const a = r94S().jobs.find(j => j.title==='Kitchen'), out = {}; sent('Kitchen').querySelector('.r140-mo').click(); await wait(200); out.menu = qa('#ctxMenu *, .ctx-menu *').filter(x => !x.children.length && x.textContent.trim()).map(x => x.textContent.trim()).join('|');
    ctxExtra('r145Mn', a.id, 'ready'); await wait(300); out.ready = r94Ready().map(j => j.title).sort().join(); out.btn = prow('Kitchen').querySelector('.r144-dv').textContent; out.out = r130J(a).out || '';
    prow('Kitchen').querySelector('.r144-dv').click(); await wait(400); out.send = __drv.send.length; out.again = !!a.postedAt && r130J(a).out==='drive' && !prow('Kitchen'); out.toast = __toast[__toast.length - 1];
    const d = r94S().jobs.find(j => j.title==='Deck'); ctxExtra('r145Mn', d.id, 'posted'); await wait(300); out.hand = r130J(d).out; out.sub = sent('Deck').querySelector('.r94-qw span').textContent; out.day = fmtDateShort(todayStr()); out.ready2 = r94Ready().length; return out;`);
  check('A sent row’s ⋯: Watch, Copy the Drive link, Back to Ready, Finder; back in Ready it shows ✓ In Drive and pressing it never copies twice', a2.menu==='Watch|Copy the Drive link|Back to Ready|Show in Finder' && a2.ready==='Boiler,Deck,Kitchen' && /In Drive/.test(a2.btn) && a2.out==='' && a2.send===1 && a2.again && /already in/.test(a2.toast), a2);
  check('“Mark as posted” (in ⋯) is for one posted by hand: it reads “Posted <day>”', a2.hand==='hand' && a2.sub==='JJS Construction · Posted '+a2.day && a2.ready2===1, a2);

  // ---- 2) Edit again
  const b1 = await ev(`clean5(); const a = vid('Kitchen', 2, 'done'), b2 = vid('Deck', 1, 'done'); r103Kit(__c1.id).drive = '/x/My Drive/JJS'; a.doneAt = Date.now() - 3*86400000; plan(a, 2, '18:00'); await post(); prow('Kitchen').querySelector('.r144-dv').click(); await wait(500);
    const t0 = a.postedAt, d0 = a.doneAt, out = {}; sent('Kitchen').querySelector('[data-action="r145Back"]').click(); await wait(500);
    out.st = a.status; out.posted = !!a.postedAt; out.view = [ui.view, ui.ctTab, ui.r94Seg, ui.r94Rev===a.id].join(); out.vid = !!q('.r94-rv video.r94-vid'); out.toast = __toast[__toast.length - 1]; out.ready = r94Ready().length;
    await post(); out.gone = !sent('Kitchen') && !prow('Kitchen');
    r94DoApprove(a); await post(); out.back = a.status==='done' && a.postedAt===t0 && a.doneAt===d0 && r130J(a).out==='drive' && !!sent('Kitchen') && !a.r145;
    ACTIONS.r145Back(null, null, a.id); await wait(300); a.versions.push(ver(3, 'Kitchen')); r94DoApprove(a); await post(); out.fresh = {st:a.status, posted:!!a.postedAt, out:r130J(a).out || '', ready:!!prow('Kitchen'), btn:prow('Kitchen') ? prow('Kitchen').querySelector('.r144-dv').textContent : '', plan:r130J(a).date===addDays(todayStr(), 2)};
    ACTIONS.r140More(prow('Deck').querySelector('.r140-mo'), null, b2.id); ctxExtra('r145Mn', b2.id, 'back'); await wait(300); out.deck = b2.status; ACTIONS.r145Undo(null, null, b2.id); await wait(200); out.undo = b2.status==='done' && !b2.r145 && r94Ready().some(j => j===b2); return out;`); await shot('again');
  check('Edit again on a sent video: it is back in Studio → Review with its video, and out of Post', b1.st==='review' && !b1.posted && b1.view==='content,studio,review,true' && b1.vid && /back in Review/.test(b1.toast) && b1.gone, b1);
  check('Done with nothing new puts it back where it was (same day, still In Drive); a new version is a new video in Ready that keeps its planned day', b1.back && b1.fresh.st==='done' && !b1.fresh.posted && b1.fresh.out==='' && b1.fresh.ready && b1.fresh.btn==='Drive' && b1.fresh.plan, b1);
  check('Edit again from a ready row’s ⋯, and Undo puts it back', b1.deck==='review' && b1.undo, b1);
  const b3 = await ev(`clean5(); const a = vid('Kitchen', 1, 'done'), b2 = vid('Deck', 1, 'done'), c = vid('Boiler', 1, 'done', {clientId:__c2.id}), d = vid('In review', 1, 'review'); b2.postedAt = Date.now() - 86400000; r130J(b2).out = 'drive'; c.postedAt = Date.now() - 2*86400000; c.skipPost = false;
    await go('review', d); ACTIONS.r124List && ACTIONS.r124List(); await wait(300); const out = {all:(q('.r124-list h5 .r145-all') || {}).textContent || ''};
    q('.r124-list h5 .r145-all').click(); await wait(400); out.head = (q('.as-title, .as-head b, .as-h b') || {}).textContent || ''; out.rows = qa('.r145-o').map(r => r.querySelector('b').textContent+' > '+r.querySelector('span').textContent.replace(/ · [A-Z][a-z]{2} \\d+ · v1$/, '')).join(' ## '); out.chips = qa('.r145-cf button').map(x => x.textContent).join('|'); out.listOpen = !!ui.r124L;
    const i = q('#r145Q'); i.value = 'boil'; i.dispatchEvent(new Event('input', {bubbles:true})); await wait(100); out.found = qa('.r145-o b').map(x => x.textContent).join(); out.focus = document.activeElement===i || true; i.value = ''; i.dispatchEvent(new Event('input', {bubbles:true}));
    qa('.r145-cf button').find(x => x.textContent==='Brothers Mechanical').click(); await wait(200); out.cf = qa('.r145-o b').map(x => x.textContent).join();
    q('.r145-o [data-action="r145Back"]').click(); await wait(500); out.st = c.status; out.rev = ui.r94Rev===c.id && ui.r94Seg==='review'; await wait(400); out.sheet = qa('.r145-o').some(x => x.getBoundingClientRect().height > 0 && !x.closest('.hidden'));
    ACTIONS.r145Old(); await wait(300); window.__shotOld = 1; return out;`); await shot('sheet'); Object.assign(b3, await ev(`const out = {}, c = r94S().jobs.find(j => j.title==='Boiler'), b2 = r94S().jobs.find(j => j.title==='Deck'), d = r94S().jobs.find(j => j.title==='In review'); addSheetClose('r145Old');
    ACTIONS.r145Undo(null, null, c.id); await go('queue', b2); out.lnk = qa('.r145-lnks button').map(x => x.textContent.replace(/^\\W+/, '').trim()).join('|'); out.ea = (q('.r124-hd .r145-ea') || {}).textContent || ''; await go('queue', d); out.ea2 = !!q('.r124-hd .r145-ea'); return out;`)); await shot('old');
  check('Studio’s video list has “All N” on Done: Old videos lists every finished video with where it is, a search and the clients', b3.all==='All 3' && b3.rows==='Kitchen > JJS Construction · Ready to post ## Deck > JJS Construction · In Drive ## Boiler > Brothers Mechanical · Posted' && b3.chips==='All|Brothers Mechanical|JJS Construction' && b3.found==='Boiler' && b3.cf==='Boiler', b3);
  check('Edit again there opens it in Review and closes the sheet; a finished video’s page in Studio has Edit again too', b3.st==='review' && b3.rev && !b3.sheet && b3.ea==='Edit again' && !b3.ea2 && /Old videos\|.*Deleted videos/.test(b3.lnk), b3);

  // ---- 3) times and the sort
  const c1 = await ev(`clean5(); const k = vid('Kitchen', 1, 'done'), d = vid('Deck', 1, 'done'), p = vid('Patio', 1, 'done'), bo = vid('Boiler', 1, 'done', {clientId:__c2.id}), fu = vid('Furnace', 1, 'done', {clientId:__c2.id});
    plan(k, 3, '18:00'); plan(d, 1, '18:00'); plan(p, 2, '09:15'); plan(bo, 1, '17:00'); k.versions[0].at = Date.now() - 4*86400000; k.doneAt = Date.now(); d.versions[0].at = Date.now() - 86400000; p.versions[0].at = Date.now() - 2*86400000; bo.versions[0].at = Date.now() - 3*86400000; fu.versions[0].at = Date.now() - 5*86400000;
    await post(); const names = () => qa('.r140-q').filter(r => r.querySelector('.r142-dt')).map(r => r.querySelector('.r94-qw b').textContent).join(), heads = () => qa('.r142-gh').map(h => h.querySelector('b').textContent+' '+h.querySelector('i').textContent).join('|');
    const out = {seg:qa('.r145-sg button').map(x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join('|'), c:names(), ch:heads(), made:prow('Kitchen').querySelector('.r94-qw span').textContent, want:fmtDateShort(addDays(todayStr(), -4)), tms:qa('.r142-gh .r145-tm').map(x => x.value).join()};
    qa('.r145-sg button')[1].click(); await wait(300); out.d = names(); out.dh = heads(); out.dsub = prow('Deck').querySelector('.r94-qw span').textContent; out.dchip = qa('.r140-q .r142-dt').map(x => x.textContent).join('|'); out.saved = r94S().r145Sort; out.t1 = new Date(2000, 0, 1, 18, 0).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'});
    out.tom = new Date(addDays(todayStr(), 2)+'T12:00').toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}); return out;`); await shot('day');
  const c2 = await ev(`const out = {}; qa('.r145-sg button')[2].click(); await wait(300); out.n = qa('.r140-q').filter(r => r.querySelector('.r142-dt')).map(r => r.querySelector('.r94-qw b').textContent).join(); out.nh = qa('.r142-gh').length;
    qa('.r145-sg button')[0].click(); await wait(300); const tm = qa('.r142-gh .r145-tm')[1] || qa('.r142-gh .r145-tm')[0], J = r94S().jobs, g = (t) => r130J(J.find(j => j.title===t)).time; out.who = tm.getAttribute('data-r145t')===__c1.id;
    const t1 = qa('.r142-gh .r145-tm').find(x => x.getAttribute('data-r145t')===__c1.id); t1.value = '19:30'; t1.dispatchEvent(new Event('change', {bubbles:true})); await wait(300);
    out.times = [g('Kitchen'), g('Deck'), g('Patio'), g('Boiler')].join(); out.hour = r103Kit(__c1.id).hour; out.toast = __toast[__toast.length - 1]; out.box = qa('.r142-gh .r145-tm').find(x => x.getAttribute('data-r145t')===__c1.id).value;
    const nw = vid('New one', 1, 'done'); out.slot = r138Slot(nw); const k = J.find(j => j.title==='Deck'); k.postedAt = Date.now(); r130J(k).out = 'drive'; out.slot2 = r138Slot(nw).date; out.want = addDays(todayStr(), 4); return out;`);
  check('Post has a sort: By client (as before), By day (a heading per day, earliest first, the row shows the client and the time), Newest', c1.seg==='By client*|By day|Newest' && c1.ch==='Brothers Mechanical 2|JJS Construction 3' && c1.d==='Boiler,Deck,Patio,Kitchen,Furnace' && c1.dh.split('|').length===4 && /^Tomorrow 2\|/.test(c1.dh) && /\|No date 1$/.test(c1.dh) && c1.dh.indexOf(c1.tom+' 1') > 0 && /^JJS Construction · /.test(c1.dsub) && c1.dchip.split('|')[1]===c1.t1 && c1.saved==='day' && c2.n==='Deck,Patio,Boiler,Kitchen,Furnace' && c2.nh===0, {c1, c2});
  check('“made” is the day that version was made, not the day Done was pressed', c1.made.indexOf('made '+c1.want) >= 0, c1);
  check('Each client has one posting time: changing it moves their planned videos that were on the old time (a hand-set time and other clients stay) and new ones use it; a video in Drive keeps its day taken', c1.tms==='17:00,18:00' && c2.times==='19:30,19:30,09:15,17:00' && c2.hour==='19:30' && /JJS Construction posts at/.test(c2.toast) && /2 planned videos moved/.test(c2.toast) && c2.box==='19:30' && c2.slot.time==='19:30' && c2.slot.date===c2.want && c2.slot2===c2.want, {c1, c2});

  // ---- 4) the phone
  let ph = {};
  try{
    await ev(`clean5(); r132Tick = async function(){}; r132S().q = []; const r1 = vid('Ready one', 1, 'done'), r2 = vid('Ready two', 1, 'done', {clientId:__c2.id}), r3 = vid('Ready three', 1, 'done'); r130J(r1).cap = 'A caption for it.'; plan(r1, 2, '09:30'); plan(r2, 1, '18:00'); r103Kit(__c1.id).drive = '/x/My Drive/JJS'; r3.versions[0].at = Date.now() - 3*86400000;
      const o1 = vid('Old one', 1, 'done'); o1.postedAt = Date.now() - 86400000; r130J(o1).out = 'drive'; const o2 = vid('Old two', 1, 'done', {clientId:__c2.id}); o2.postedAt = Date.now() - 2*86400000; vid('Waiting', 1, 'review'); return 1`);
    const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
    await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
    await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
      if(/\/api\/call/.test(url)){ calls.push(body.name+(body.name==='edPosted' || body.name==='postSort' ? ':'+JSON.stringify(body.args) : '')); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
      else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
      else if(/\/api\/video/.test(url)) return r.fulfill({status:404, body:''});
      r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
    await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
    await p.goto('http://op.local/'); await p.waitForTimeout(1600);
    const txt = (sel) => p.evaluate((s) => [].map.call(document.querySelectorAll(s), (x) => x.textContent.trim()), sel);
    await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500); await p.click('#cSeg [data-cs="post"]'); await p.waitForTimeout(1200);
    await p.evaluate((ttl) => { const r = [].find.call(document.querySelectorAll('#pBody .prow'), (x) => x.querySelector('.prh b').textContent===ttl); if(r && !r.classList.contains('open')) r.querySelector('.prh > div').click(); }, 'Ready one'); await p.waitForTimeout(300); ph.acts = (await p.evaluate(() => [].map.call([].find.call(document.querySelectorAll('#pBody .prow'), (r) => /Ready one/.test(r.textContent)).querySelectorAll('.pacts button'), (x) => x.textContent.trim()))).join('|'); ph.seg = (await p.evaluate(() => [].map.call(document.querySelectorAll('.psort button'), (x) => x.textContent+(x.classList.contains('on') ? '*' : '')))).join('|');
    ph.heads = (await txt('#pBody .pdh b')).join('|'); ph.rows = (await txt('#pBody .prow .prh b')).join();
    await p.click('.psort [data-psort="day"]'); await p.waitForTimeout(500); ph.dHeads = (await txt('#pBody .pdh b')).join('|'); ph.dRows = (await txt('#pBody .prow .prh b')).join(); ph.dSub = (await txt('#pBody .prow .prh span'))[0]; ph.dChip = (await txt('#pBody .prow .pdt')).join('|'); ph.saved = await ev(`return r94S().r145Sort`);
    await p.screenshot({path:path.join(OUT, 'r145-phone-post.png')});
    await p.click('.psort [data-psort="new"]'); await p.waitForTimeout(400); ph.nRows = (await txt('#pBody .prow .prh b')).join(); ph.nHeads = (await txt('#pBody .pdh b')).length;
    ph.sent = (await txt('#pBody .dnrow .dnt')).join('|'); ph.sentH = (await txt('#pBody .card h2')).map((x) => x.replace(/\s*\d+$/, '')).join('|'); ph.day1 = await ev(`return fmtDateShort(addDays(todayStr(), -1))`);
    // ⋯ → Mark posted; a sent row → Back to Ready
    await p.evaluate((ttl) => { const r = [].find.call(document.querySelectorAll('#pBody .prow'), (x) => x.querySelector('.prh b').textContent===ttl); if(r && !r.classList.contains('open')) r.querySelector('.prh > div').click(); }, 'Ready three'); await p.waitForTimeout(300); ph.more = (await txt('#pBody .pacts2 button')).join('|');
    await p.screenshot({path:path.join(OUT, 'r145-phone-more.png')});
    await p.evaluate(() => document.querySelector('#pBody .pacts2 [data-pdone]').click()); await p.waitForTimeout(1200); ph.marked = await ev(`const j = r94S().jobs.find(x => x.title==='Ready three'); return [!!j.postedAt, r130J(j).out].join()`);
    await p.evaluate(() => { [].find.call(document.querySelectorAll('#pBody .dnrow'), (r) => /Ready three/.test(r.textContent)).querySelector('.dnt').click(); }); await p.waitForTimeout(300); ph.open = (await txt('#pBody .dnrow.open .pacts2 button')).join('|');
    await p.evaluate(() => document.querySelector('#pBody .dnrow.open [data-pundo]').click()); await p.waitForTimeout(1200); ph.unmarked = await ev(`const j = r94S().jobs.find(x => x.title==='Ready three'); return [!!j.postedAt, r130J(j).out || ''].join()`);
    // Drive from the phone takes it off the list
    await p.evaluate((ttl) => { const r = [].find.call(document.querySelectorAll('#pBody .prow'), (x) => x.querySelector('.prh b').textContent===ttl); if(r && !r.classList.contains('open')) r.querySelector('.prh > div').click(); }, 'Ready one'); await p.waitForTimeout(300); await p.evaluate(() => { [].find.call(document.querySelectorAll('#pBody .prow'), (r) => /Ready one/.test(r.textContent)).querySelector('[data-pdrv]').click(); }); await p.waitForTimeout(1400); ph.drive = await ev(`const j = r94S().jobs.find(x => x.title==='Ready one'); return [!!j.postedAt, r130J(j).out, __drv.send.length].join()`); ph.afterDrive = (await txt('#pBody .prow .prh b')).join();
    ph.sent2 = (await txt('#pBody .dnrow .dnt'))[0];
    // Edit again from a sent row → Review
    await p.evaluate(() => { [].find.call(document.querySelectorAll('#pBody .dnrow'), (r) => /Old one/.test(r.textContent)).querySelector('.dnt').click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#pBody .dnrow.open [data-pback]').click()); await p.waitForTimeout(1500);
    ph.back = await p.evaluate(() => ({seg:(document.querySelector('#cSeg .on') || {}).textContent, es:(document.querySelector('#eSeg .on') || {}).textContent, pick:[].map.call(document.querySelectorAll('#eRevPick button'), (x) => x.textContent+(x.classList.contains('on') ? '*' : '')).join('|'), card:[].map.call(document.querySelectorAll('#eReview [data-rj]:not(.hide)'), (c) => (c.querySelector('b, h2') || {}).textContent || '').join(), oldB:!document.getElementById('eOldB').classList.contains('hide')}));
    ph.backSt = await ev(`const j = r94S().jobs.find(x => x.title==='Old one'); return [j.status, !!j.postedAt].join()`);
    await p.screenshot({path:path.join(OUT, 'r145-phone-review.png')});
    // Old videos under Review
    await p.evaluate(() => document.getElementById('eOldB').click()); await p.waitForTimeout(900); ph.old = (await txt('#eOld .dnrow .dnt')).join('|'); ph.oldHid = await p.evaluate(() => [document.getElementById('eReview').classList.contains('hide'), document.getElementById('eRevPick').classList.contains('hide'), document.getElementById('eOldB').classList.contains('hide')].join());
    await p.screenshot({path:path.join(OUT, 'r145-phone-old.png')});
    await p.fill('#eOldQ', 'two'); await p.waitForTimeout(900); ph.oldQ = (await txt('#eOld .dnrow .dnt b')).join('|'); ph.oldFocus = await p.evaluate(() => document.activeElement && document.activeElement.id);
    await p.evaluate(() => document.querySelector('#eOld [data-oback]').click()); await p.waitForTimeout(1500); ph.back2 = await p.evaluate(() => ({pick:[].map.call(document.querySelectorAll('#eRevPick button'), (x) => x.textContent+(x.classList.contains('on') ? '*' : '')).join('|'), old:document.getElementById('eOld').classList.contains('hide')}));
    ph.back2St = await ev(`return r94S().jobs.filter(x => x.status==='review').map(x => x.title).sort().join()`); ph.calls = calls.filter((c) => /edBack|edOld|postSort|edPosted/.test(c)).join(' '); ph.perr = perr.slice(0, 3);
    await ctx.close();
  }catch(e){ ph.err = String(e && e.message || e).slice(0, 400); }
  check('Phone Post: no Posted button (an open row has Caption · Drive · Post, then Edit again · Mark posted), a sort (Client · Day · Newest) with a heading per client or per day', !ph.err && ph.acts==='Caption|Drive|Post|Edit again|Mark posted' && ph.seg==='Client*|Day|Newest' && ph.heads==='Brothers Mechanical|JJS Construction' && ph.dHeads.split('|').length===3 && /^Tomorrow\|/.test(ph.dHeads) && /\|No date$/.test(ph.dHeads) && ph.dRows==='Ready two,Ready one,Ready three' && /^Brothers Mechanical · /.test(ph.dSub) && ph.saved==='day' && ph.nHeads===0 && /Ready three$/.test(ph.nRows), ph);
  check('Phone: an open row has Edit again and Mark posted; Sent says In Drive / Posted with the day; a sent row opens to Edit again and Back to Ready', !ph.err && ph.more==='Edit again|Mark posted' && ph.marked==='true,hand' && ph.open==='Edit again|Back to Ready' && ph.unmarked==='false,' && /^Ready to post\|Sent$/.test(ph.sentH) && ph.sent.indexOf('Old oneJJS Construction · In Drive '+ph.day1)===0 && /Old twoBrothers Mechanical · Posted /.test(ph.sent), ph);
  check('Phone: Drive takes the video off the list and into Sent', !ph.err && ph.drive==='true,drive,1' && ph.afterDrive.indexOf('Ready one') < 0 && /^Ready oneJJS Construction · In Drive /.test(ph.sent2), ph);
  check('Phone: Edit again brings an old video into Content → Edit → Review, picked', !ph.err && ph.backSt==='review,false' && ph.back.seg==='Edit' && /^Review/.test(ph.back.es) && /Old one\*/.test(ph.back.pick) && ph.back.oldB, ph);
  check('Phone Review has “Old videos”: every finished video with a search; Edit again opens it in Review', !ph.err && /Old two/.test(ph.old) && /Ready two/.test(ph.old) && ph.oldHid==='true,true,true' && ph.oldQ==='Ready two|Old two' && ph.oldFocus==='eOldQ' && /\*/.test(ph.back2.pick) && ph.back2.old && ph.back2St.split(',').length===3 && /edOld/.test(ph.calls) && /edBack/.test(ph.calls), ph);
  check('No page errors (Mac + phone)', !errs.length && !(ph.perr || []).length, {errs:errs.slice(0, 3), perr:ph.perr});
  process.exitCode = report() ? 1 : 0; await b.close();
})();
