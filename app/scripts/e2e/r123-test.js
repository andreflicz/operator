// Round 123: the folder is a button (Review + chat), Your files in Settings (scans always kept), Bring footage in starts
// nothing after the copy, pairing calmer, and a shoot doc paired with footage folders by hand (Shoot header, menu, Footage).
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r123.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r123-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); r94Work = function(){}; window.__calls = [];
    const ROOT = '/Volumes/T9/Content/JJS', A1 = ROOT+'/2nd Big Prop', A2 = ROOT+'/Architect Meeting 1', t0 = new Date('2026-12-20T10:00:00').getTime();
    const W = {'C1096.MP4':'okay rolling if a contractor tells you your bathroom will take one week you need to ask him one question what happens when we open the wall and find rot because that is where the week turns into three and nobody tells you that up front so ask',
      'C0575.MP4':'all right this or that for the first one would you rather do a full gut renovation or a cosmetic refresh i would say the full gut every time because you know what you get behind the walls and then tile or wood floors in a bathroom tile all day'};
    window.__F = {}; __F[A1] = [{path:A1+'/C1096.MP4', name:'C1096.MP4', size:1e8, at:t0, note:''}, {path:A1+'/C1097.MP4', name:'C1097.MP4', size:1e8, at:t0 + 60000, note:'B-roll: tile'}];
    __F[A2] = [{path:A2+'/C0575.MP4', name:'C0575.MP4', size:1e8, at:t0 - 864e5*30, note:''}];
    window.__A1 = A1; window.__A2 = A2;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), netUp: async () => true, setLoginItem: async (on) => on,
      ftDay: async () => '', ftFiles: async (o) => __F[o.dir] || [], ftDirs: async () => ({ok:true, dirs:[]}), dumpVols: async () => [],
      ftLib: async (o) => (o.clients || []).map((c) => ({id:c.id, dir:c.dir, ok:true, shoots:[{dir:A1, name:'2nd Big Prop', n:2, size:2e8, first:t0, last:t0 + 60000}, {dir:A2, name:'Architect Meeting 1', n:1, size:1e8, first:t0 - 864e5*30, last:t0 - 864e5*30}, {dir:ROOT+'/B-roll', name:'B-roll', all:true, n:0, size:0}]})),
      edTranscribe: async (o) => ({ok:true, words:String(W[o.file.split('/').pop()] || '').split(' ').filter(Boolean).map((w) => ({w:w}))}),
      edReveal: async (f) => { __calls.push(['reveal', f]); return true; }, edOpen: async (f) => { __calls.push(['open', f]); return true; },
      ftPickDir: async () => { __calls.push(['pickDir']); return ['/Volumes/KINGSTON/JJS extra']; },
      dumpStop: async () => { __calls.push(['stop']); return {finder:true}; },
      stMap: async (o) => { __calls.push(['map', (o.keep || []).length, (o.roots || []).length]); return {ok:true, mem:'/Users/x/Library/Application Support/Operator/Editor/analysis', scans:{n:1059, bytes:5e5}, pics:{n:1475, bytes:64e6}, roots:['/Volumes/T9/Ai editing'], all:27e9, old:6.7e9, oldN:26, temp:3.5e9, tempN:13, cache:0.66e9, caches:['/Volumes/T9/Ai editing/Batusha Corp/_cache'], newest:16e9, chats:{bytes:0.79e9, dirs:['/Users/x/.claude/projects/-Volumes-T9']}, tools:{bytes:1.33e9, dirs:['/Users/x/py']}, oldTools:[{dir:'/Volumes/T9/tools', bytes:0.65e9}], others:[{dir:'/Volumes/T9/Content/coral/AI edits', bytes:1.54e9}]}; },
      edStorageClear: async (o) => { __calls.push(['clear', o.what, (o.keep || []).length]); return {ok:true, n:3, left:0}; }});
    aiModels = async () => ['claude-sonnet-5-5']; window.__asked = 0; aiCall = async () => { __asked++; return {ok:true, j:{content:[{type:'text', text:'{"pairs":[]}'}]}}; };
    window.uiConfirm = async () => true; uiConfirm = window.uiConfirm;
    const c = state.business.clients[0]; window.__cid = c.id; r103Kit(c.id).dir = ROOT; r105S().root = '/Volumes/T9/Content';
    const G = r99Norm({videos:[{title:'How long does a bathroom really take?', script:['If a contractor tells you your bathroom will take one week, you need to ask him one question.', 'What happens when we open the wall and find rot?']},
      {title:'This or that', type:'game', prompts:['Full gut renovation or a cosmetic refresh?', 'Tile or wood floors in a bathroom?']}, {title:'Guess the price', script:['What do you think this cost? Comment your guess.']}]});
    G.ov = {}; G.interview = []; G.broll = []; G.reminders = []; G.ideas = [];
    const s = {id:'s123', clientId:c.id, date:'2026-12-23', videos:[], guide:G}; r90Shoots().push(s); window.__s = s; window.__V = G.videos; persist('business');
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:c.id, dir:'/x'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title){ return {v:v, at:Date.now(), video:'/Volumes/T9/Ai editing/C/2026-12-16/'+title+'/v'+v+'/'+title+' v'+v+'.mp4', xml:'/Volumes/T9/Ai editing/C/2026-12-16/'+title+'/v'+v+'/'+title+' v'+v+'.xml', plan:{title:title, duration:20, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    return 1`);

  // 1) Review: Folder by Script / Shots; a path in Op's message is a folder button; Op is told not to write paths
  const f1 = await ev(`const j = mk({title:'Kitchen money', status:'review'}); j.versions = [ver(1, 'Kitchen money'), ver(2, 'Kitchen money')];
    j.chat = [{who:'me', text:'is it done', at:Date.now() - 5000}, {who:'op', text:'v2 is your final. The video, captions and Premiere file are all in the v2 folder:\\n\`/Volumes/T9/Ai editing/C/2026-12-16/Kitchen money/v2/\`\\n\\nListen once at 0:20.', at:Date.now()}];
    window.__j = j; ui.view='content'; ui.ctTab='studio'; ui.r94Seg='review'; ui.r94Rev=j.id; ui.r107T=j.id; renderView(); await new Promise(r => setTimeout(r, 500));
    const fd = document.querySelector('.r121-mk .r123-fd'), row = fd && fd.parentNode, order = row ? Array.from(row.querySelectorAll('button')).map(b => b.textContent.trim()) : [];
    if(fd) fd.click(); await new Promise(r => setTimeout(r, 50));
    const pl = document.querySelector('.r94-m.is-op .r123-pl'), txt = document.querySelector('.r94-m.is-op') ? document.querySelector('.r94-m.is-op').textContent : '';
    if(pl) pl.click(); await new Promise(r => setTimeout(r, 50));
    const sys = r111Sys(j);
    return {order, rev:__calls.filter(c => c[0]==='reveal').map(c => c[1]), pl:pl ? pl.textContent : '', open:__calls.filter(c => c[0]==='open').map(c => c[1]), noPath:txt.indexOf('/Volumes/')<0, ts:!!document.querySelector('.r94-m.is-op .r120-t'), sys:/# Folders\\nNever write a file or folder path/.test(sys), once:sys.split('# Folders').length===2}`);
  check('Review: a Folder button next to Script and Shots shows that version in Finder', f1.order.join('|').indexOf('Folder|Script|Shots') >= 0 && f1.rev.length===1 && /Kitchen money v2\.mp4$/.test(f1.rev[0]), f1);
  check('A path in Op’s message is a small “the v2 folder” button that opens it; no path text left', f1.pl==='the v2 folder' && f1.open.length===1 && f1.open[0]==='/Volumes/T9/Ai editing/C/2026-12-16/Kitchen money/v2' && f1.noPath && f1.ts, f1);
  check('Op is told never to write paths (the Folder button is on the right)', f1.sys && f1.once, f1);
  await shot('1-review');

  // 2) Your files: every version of a Review video kept; scans always kept; Clear only what's safe
  const k1 = await ev(`const K = r106Keep(); const d = mk({title:'Done one', status:'done'}); d.versions = [ver(1, 'Done one'), ver(2, 'Done one')]; const K2 = r106Keep();
    return {v1:K.indexOf(__j.versions[0].video) >= 0, v2:K.indexOf(__j.versions[1].video) >= 0, d1:K2.indexOf(d.versions[0].video) >= 0, d2:K2.indexOf(d.versions[1].video) >= 0}`);
  check('Older versions keep every version of a video in Review (and the newest of a done one)', k1.v1 && k1.v2 && !k1.d1 && k1.d2, k1);
  const s1 = await ev(`ui.view='settings'; ui.settingsTab='system'; ui.r52Sub = {}; renderView(); await new Promise(r => setTimeout(r, 300)); const yb = Array.from(document.querySelectorAll('.r52-sub button')).find(x => /Your data/.test(x.textContent)); if(yb) yb.click(); await new Promise(r => setTimeout(r, 400)); renderView(); await new Promise(r => setTimeout(r, 300));
    const box = document.querySelector('.r123-sto'); if(box) box.scrollIntoView(); const R = box ? Array.from(box.querySelectorAll('.r123-r')).map(r => ({n:r.querySelector('b').textContent, s:r.querySelector('em').textContent, t:r.querySelector('.r123-tag').textContent, clear:!!r.querySelector('[data-action="r123Clear"]'), dir:!!r.querySelector('[data-action="r123Open"]')})) : [];
    return {box:!!box, R, old:!!document.querySelector('.r106-sto'), map:__calls.filter(c => c[0]==='map').length}`);
  const by = (n) => (s1.R || []).find((r) => r.n===n) || {};
  check('Settings → Your files: what Op keeps on the Mac and on T9, sizes, Keep / Safe to clear, a Finder button each', s1.box && !s1.old && s1.R.length===10 && s1.R.every((r) => r.dir) && by('Newest versions').t==='Keep' && by('Older versions').t==='Safe to clear' && by('Older versions').s==='6.7 GB', s1);
  check('Your scans are always kept (no Clear); only clip pictures, older versions and temp files can be cleared', by('Your scans').t==='Always kept' && !by('Your scans').clear && by('Your scans').s==='1,059 clips' && by('Clip pictures + transcripts').clear && by('Temp files').clear && !by('Newest versions').clear && !by('Voice cache').clear && !by('coral · AI edits').clear && by('coral · AI edits').t==='Keep', s1);
  await shot('2-files');
  const c1 = await ev(`ACTIONS.r123Clear(null, null, 'cache'); await new Promise(r => setTimeout(r, 300)); const c = __calls.filter(c => c[0]==='clear'); const t = Array.from(document.querySelectorAll('.toast, [class*="toast"]')).map(x => x.textContent).join(' | ');
    return {c, t:t.slice(-200), again:__calls.filter(c => c[0]==='map').length}`);
  check('Clear (clip pictures) asks, clears, says your scans are still there, and measures again', c1.c.length===1 && c1.c[0][1]==='cache' && /Your scans are all still there/.test(c1.t) && c1.again >= 2, c1);

  // 3) Bring footage in: nothing starts after the copy; Stop points to Finder; pairing waits after a copy
  const b1 = await ev(`r103Kit(__cid).dir = '/Volumes/T9/Content/JJS'; const q0 = R107.scanQ.length + arr(r119ScanL ? r119ScanL() : []).length;
    const before = r121CopyOne; window.__baseCopy = 0;
    let r; try{ r = await r121CopyOne({dumpStart: async () => ({ok:true, dir:'/Volumes/T9/Content/JJS/Dec 23/Card A'}), dumpVerify: async () => ({complete:true, src:{n:1}, dst:{n:1}, missing:[]}), ftDay: async () => 'Dec 23', ftDirs: async () => ({ok:true, dirs:[]})}, {cid:__cid, day:'2026-12-23', files:[{path:'/Volumes/CARD/A.MP4', size:1}], card:'k', letter:'Card A'}); }catch(x){ r = {err:String(x && x.stack || x).slice(0, 300)}; }
    r107ScanAdd([{cid:__cid, dir:'/Volumes/T9/Content/JJS/Dec 23/Card A', loose:false, sort:true}]);
    const q1 = R107.scanQ.length + arr(r119ScanL ? r119ScanL() : []).length, wasScan = !!R107.scan;
    const last = Number(localStorage.getItem('opsdash:r123LastCopy'));
    return {ok:r && r.ok, r:JSON.stringify(r).slice(0, 300), q0, q1, wasScan, last:Date.now() - last < 5000, copied:Object.keys(R123.copied)}`);
  check('After a copy nothing starts by itself: no scan, no B-roll sorting', b1.ok && b1.q1===b1.q0 && !b1.wasScan && b1.last, b1);
  const b2 = await ev(`R107.imp = {label:'JJS · Dec 23 · Card A', i:3, n:80, bytes:1, total:2, finder:true}; ACTIONS.r104Stop(); await new Promise(r => setTimeout(r, 100)); R107.imp = null;
    const t = Array.from(document.querySelectorAll('.toast, [class*="toast"]')).map(x => x.textContent).join(' | ');
    return {stop:__calls.filter(c => c[0]==='stop').length, t:(t.match(/Finder is doing the copy[^|]*/) || [''])[0]}`);
  check('Stop while Finder copies says to stop it in Finder’s copy window (nothing half-stopped)', b2.stop===0 && /press the ✕ in Finder’s copy window/.test(b2.t), b2);
  const b3 = await ev(`R116.q = []; await r116Catch(); const q1 = R116.q.slice(); localStorage.setItem('opsdash:r123LastCopy', '0'); R116.busy = true; await r116Catch(); const q2 = R116.q.slice(); R116.q = []; R116.busy = false; return {q1, q2}`);
  check('Pairing doesn’t start by itself in the 2 hours after a copy (a never-paired doc pairs later)', b3.q1.indexOf('s123') < 0 && b3.q2.indexOf('s123') >= 0, b3);

  // 4) pairing a doc with footage folders by hand
  const p0 = await ev(`R97.sel = 's123'; ui.view = 'content'; ui.ctTab = 'shoot'; renderView(); await new Promise(r => setTimeout(r, 300));
    const fs = document.querySelector('.r98-hd .r123-fs'); return {fs:fs ? fs.textContent : '', none:fs ? fs.classList.contains('is-none') : false, first:fs ? fs.parentNode.firstElementChild===fs : false}`);
  check('Shoot header: a Footage block first in the row; “Pick” when it has none', /Pick/.test(p0.fs) && /Footage/.test(p0.fs) && p0.none && p0.first, p0);
  await shot('3-shoot-none');
  const p1 = await ev(`r103Kit(__cid).dir = '/Volumes/T9/Content/JJS'; window.__perr = ''; try{ await ACTIONS.r123Pick(null, null, 's123'); }catch(x){ __perr = String(x && x.stack || x).slice(0, 300); } await new Promise(r => setTimeout(r, 300)); const o = document.getElementById('r123Pick');
    const rows = o ? Array.from(o.querySelectorAll('.r123-pr')).map(r => r.querySelector('b').textContent) : [];
    const go = o && o.querySelector('[data-action="r123PickGo"]'); return {open:!!(o && !o.classList.contains('hidden')), rows, dis:go ? go.disabled : null, err:__perr, list:JSON.stringify(R123.pick && R123.pick.list).slice(0, 300), html:o ? o.innerHTML.slice(0, 300) : ''}`);
  check('Pick the footage: the client’s folders with any name (“2nd Big Prop”, “Architect Meeting 1”), Pair disabled until one is picked', p1.open && p1.rows.indexOf('2nd Big Prop') >= 0 && p1.rows.indexOf('Architect Meeting 1') >= 0 && p1.dis===true, p1);
  await shot('4-picker-empty');
  const p2 = await ev(`const o = document.getElementById('r123Pick'); o.querySelectorAll('.r123-pr')[0].click(); await new Promise(r => setTimeout(r, 80)); document.getElementById('r123Pick').querySelectorAll('.r123-pr')[1].click(); await new Promise(r => setTimeout(r, 80));
    const go = document.querySelector('#r123Pick [data-action="r123PickGo"]'), lab = go ? go.textContent : ''; await new Promise(r => setTimeout(r, 50));
    return {lab, on:document.querySelectorAll('#r123Pick .r123-pr.is-on').length}`);
  await shot('5-picker');
  check('Pick two folders: “Pair the doc with 2 folders”', p2.on===2 && p2.lab==='Pair the doc with 2 folders', p2);
  const p3 = await ev(`document.querySelector('#r123Pick [data-action="r123PickGo"]').click(); for(let i = 0; i < 40 && (R116.busy || R116.q.length || R116.pair['s123']); i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 200)); const P = __s.pair || {}, by = P.by || {};
    return {dirs:__s.r123Dirs, pd:P.dirs, hand:P.hand, n:P.n, a:(by[__V[0].id] || []).map(c => c.n), b:(by[__V[1].id] || []).map(c => c.n), c:(by[__V[2].id] || []).length, rec:__V.map(v => !!v.rec), closed:document.getElementById('r123Pick').classList.contains('hidden')}`);
  check('Paired over both folders: each doc video gets its takes from whichever folder they’re in; the rest say Not filmed', p3.closed && p3.dirs.length===2 && p3.pd.length===2 && p3.hand===1 && p3.n===3 && p3.a.join()==='C1096.MP4' && p3.b.join()==='C0575.MP4' && p3.c===0 && p3.rec.join()==='true,true,false', p3);
  const p4 = await ev(`renderView(); await new Promise(r => setTimeout(r, 300)); const fs = document.querySelector('.r98-hd .r123-fs'), fl = document.querySelector('.r98-hd .r119-fl');
    ACTIONS.r119ShootMenu(document.querySelector('.r119-gear'), null, 's123'); await new Promise(r => setTimeout(r, 80)); const m = document.getElementById('appCtxMenu'), t = m ? m.textContent : ''; ctxClose();
    return {fs:fs ? fs.textContent : '', fl:fl ? fl.textContent : '', menu:/Pick the footage…/.test(t)}`);
  check('Header: Footage “2nd Big Prop +1” next to Filmed 2/3; the settings menu has “Pick the footage…”', /2nd Big Prop \+1/.test(p4.fs) && /2\/3/.test(p4.fl) && p4.menu, p4);
  await shot('6-shoot-paired');
  const p5 = await ev(`const d = await r116Dir(__s); const r = r116Edit('s123', __V[0].id); await new Promise(r => setTimeout(r, 200)); const j = r && r.j;
    return {d, n:j ? j.clips.length : 0, names:j ? j.clips.map(c => c.name).sort().join() : ''}`);
  check('Edit it from the doc gets clips from both folders', p5.d===`/Volumes/T9/Content/JJS/2nd Big Prop` && p5.names.indexOf('C0575.MP4') >= 0 && p5.names.indexOf('C1096.MP4') >= 0, p5);
  const p6 = await ev(`const s = __s; const was = s.guide.videos.map(v => !!v.rec);
    r123Set(s, [__A2]); for(let i = 0; i < 40 && (R116.busy || R116.q.length || R116.pair['s123']); i++) await new Promise(r => setTimeout(r, 100));
    return {was, now:s.guide.videos.map(v => !!v.rec), dirs:s.r123Dirs}`);
  check('Picking other footage undoes what the last pairing ticked by itself (his own ticks stay)', p6.was.join()==='true,true,false' && p6.now.join()==='false,true,false' && p6.dirs.length===1, p6);
  const p7 = await ev(`ACTIONS.r123Pick(null, null, 's123'); await new Promise(r => setTimeout(r, 300)); await ACTIONS.r123PickOther(); await new Promise(r => setTimeout(r, 80));
    const rows = Array.from(document.querySelectorAll('#r123Pick .r123-pr.is-on b')).map(b => b.textContent); addSheetClose('r123Pick'); R123.pick = null; return {rows, call:__calls.filter(c => c[0]==='pickDir').length}`);
  check('“Another folder…” picks any folder in Finder (another drive too)', p7.call===1 && p7.rows.indexOf('JJS extra') >= 0 && p7.rows.indexOf('Architect Meeting 1') >= 0, p7);

  // 5) Footage: right-click a folder → pair it with a shoot doc; the row says which doc it's paired with
  const f5 = await ev(`ui.ctTab = 'footage'; R107.lib = await operatorApp.ftLib({clients:[{id:__cid, dir:'/Volumes/T9/Content/JJS'}]}); R107.libAt = Date.now(); ui.r119Cl = __cid; renderView(); await new Promise(r => setTimeout(r, 300));
    const rows = Array.from(document.querySelectorAll('.r107-r')); const row = rows.find(r => /2nd Big Prop/.test(r.textContent)), row2 = rows.find(r => /Architect Meeting 1/.test(r.textContent));
    if(!row) return {row:false, n:rows.length, h:(document.querySelector('.r107-ft') || document.body).innerHTML.slice(0, 300)};
    const lab2 = row2 ? row2.querySelector('.r107-rn span').textContent : '';
    const rc = row.getBoundingClientRect(); row.dispatchEvent(new MouseEvent('contextmenu', {bubbles:true, cancelable:true, clientX:rc.left + 40, clientY:rc.top + 10})); await new Promise(r => setTimeout(r, 100));
    const m = document.getElementById('appCtxMenu'), t = m ? m.textContent : '', it = m && Array.from(m.querySelectorAll('.ctx-item')).find(b => /Pair with today’s shoot doc|Pair with the Dec 23 shoot doc/.test(b.textContent));
    if(it) it.click(); await new Promise(r => setTimeout(r, 150)); for(let i = 0; i < 40 && (R116.busy || R116.q.length || R116.pair['s123']); i++) await new Promise(r => setTimeout(r, 100));
    return {row:true, lab2, t, clicked:!!it, dirs:__s.r123Dirs}`);
  check('Footage: right-click a folder → “Pair with the … shoot doc”; the paired folder’s row names the doc', f5.row && f5.clicked && /Show in Finder/.test(f5.t) && f5.dirs.indexOf(`/Volumes/T9/Content/JJS/2nd Big Prop`) >= 0 && f5.dirs.length===2 && /doc/.test(f5.lab2), f5);
  await shot('7-footage');

  check('No page errors', errs.length===0, errs.slice(0, 3));
  report(); await b.close();
})();
