// Round 122: Studio lighter and more practical: a short clip map in Op's brief (full notes in clips.md), work-light rules,
// what each video took, Done opens the next one, the queue's finish time, Make's footage follows the client, and a full
// drive when bringing footage in (said plainly, no pile of "Not complete" cards, another drive).
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r122.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r122-'+n+'.png')});
  await ev(`window.__calls = []; window.__room = 1;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), setLoginItem: async (on) => on, ftLib: async () => [], ftFiles: async () => [], dumpVols: async () => [], edReveal: async () => 1,
      edWriteEdit: async (o) => { __calls.push(['write', o.name, o.text.length]); return {ok:true}; },
      opTask: async (o) => { __calls.push(['task', o.id]); await new Promise(r => setTimeout(r, 120)); return {ok:true, text:'ok', session:'s1', cost:1.75}; },
      ftDay: async () => 'Dec 18', ftDirs: async () => ({ok:true, dirs:[]}), dumpHas: async (o) => o.paths.length, dumpPickDest: async () => '/Volumes/KINGSTON/Footage',
      dumpStart: async (o) => { __calls.push(['copy', o.dest, o.folder]); if(window.__room && !/KINGSTON/.test(o.dest)) return {ok:false, room:true, need:77e9, free:52e9, error:'Not enough room there: this needs 77 GB and 52 GB is free.'}; return {ok:true, dir:o.dest+'/'+o.folder, copied:o.files.length}; },
      dumpVerify: async (o) => { const n = o.files.length, by = o.files.reduce((a, f) => a + f.size, 0); return {ok:true, src:{n, bytes:by}, dst:{n, bytes:by}, missing:[], complete:true}; }}); return 1`);
  await app.waitForTimeout(4600);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); r94Work = function(){}; const C = state.business.clients; window.__c0 = C[0]; window.__c1 = C[1];
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:C[0].id, dir:'/x'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title){ return {v:v, at:Date.now(), video:'/V/'+title+' v'+v+'.mp4', plan:{title:title, duration:20, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    return 1`);

  // 1) the clip map
  const m1 = await ev(`const j = mk({title:'Rank it', status:'queued'}); j.clips = [{path:'/D/C1.MP4', on:true}, {path:'/D/C2.MP4', on:true}];
    const long = 'x'.repeat(900);
    r109Logs = async function(){ return [[{path:'/D/C1.MP4'}, {dur:4.5, kind:'broll', short:'Kitchen corner, slow push-in.', what:long, said:'Yeah big money '+long, good:[{in:0, out:4.4, why:'clean'}], bad:'none'}],
      [{path:'/D/C2.MP4'}, {dur:20, kind:'talking', short:'Vigan to camera.', what:long, said:'As a contractor I would rank demo first.', good:[{in:1, out:9, why:'clean take'}], bad:'Mic bump at 12s'}]]; };
    const t = await r111First(j, {out:'/o', work:'/w'}); const w = __calls.filter(c => c[0]==='write' && c[1]==='clips.md');
    return {len:t.length, map:/clips\\.md: grep it/.test(t), hasLong:t.indexOf(long) >= 0, said:/As a contractor I would rank demo first/.test(t), brollSaid:/Yeah big money/.test(t), good:/Good: 0–4\\.4s/.test(t), w:w.length, wlen:w[0] && w[0][2]}`);
  check('Op’s brief: a short clip map (talking clips keep their words), the full notes go to clips.md', m1.map && !m1.hasLong && m1.said && !m1.brollSaid && m1.good && m1.w===1 && m1.wlen > 1800, m1);
  const m2 = await ev(`operatorApp.edWriteEdit = async () => ({ok:false}); const j = r94S().jobs.find(j => j.title==='Rank it'); const t = await r111First(j, {out:'/o', work:'/w'}); operatorApp.edWriteEdit = async (o) => { __calls.push(['write', o.name, o.text.length]); return {ok:true}; };
    return {full:/What happens:/.test(t), noMap:!/clips\\.md: grep it/.test(t)}`);
  check('If clips.md can’t be written, the full notes stay in the brief', m2.full && m2.noMap, m2);
  const s1 = await ev(`const j = r94S().jobs.find(j => j.title==='Rank it'); const s = r111Sys(j); return {light:/# Work light/.test(s), once:s.split('# Work light').length===2, cd:/instead of a cd/.test(s), q:/never about skipping a check/.test(s)}`);
  check('Op is told to work light: no cd each time, each check picture once, checks together, quality first', s1.light && s1.once && s1.cd && s1.q, s1);

  // 3) what it took
  const c1 = await ev(`const j = mk({title:'Kitchen money', status:'review'}); j.versions = [ver(1, 'Kitchen money'), ver(2, 'Kitchen money')];
    const A = r109App(); await A.opTask({id:'ed-'+j.id+'-'+Date.now(), task:'x'}); await A.opTask({id:'ed-'+j.id+'-'+(Date.now()+1), task:'y'}); await A.opTask({id:'other-1', task:'z'});
    const same = r109App()===A, ft = typeof A.ftLib==='function';
    ui.view='content'; ui.ctTab='studio'; ui.r94Seg='review'; ui.r94Rev=j.id; ui.r107T=j.id; renderView(); await new Promise(r => setTimeout(r, 400));
    const el = document.querySelector('.r122-took'); return {id:j.id, calls:__calls.filter(c => c[0]==='task').slice(-3), isW:A!==operatorApp, c:j.r122, same, ft, r124:typeof R124!=='undefined', txt:el ? el.textContent : ''}`);
  check('Each video keeps what it took (runs, minutes, plan cost); Review shows it in one line by the client', c1.c && c1.c.n===2 && Math.abs(c1.c.cost - 3.5) < 0.01 && c1.same && c1.ft && (/min · about \$3\.5 of plan/.test(c1.txt) || (c1.r124 && /· 1 min$/.test(c1.txt) && !/\$/.test(c1.txt))), c1);   // (Round 124: no dollars)
  await shot('1-took');

  // 4) Done → next
  const d1 = await ev(`const a = mk({title:'Ad one', status:'review'}); a.versions = [ver(1, 'Ad one')]; const b2 = mk({title:'Ad two', status:'review'}); b2.versions = [ver(1, 'Ad two')];
    const L = r122RevList().map(j => j.id); ui.r94Rev = L[0]; ui.r107T = L[0]; renderView(); const was = L[0];
    ACTIONS.r94Approve(null, null, was); await new Promise(r => setTimeout(r, 200));
    const t = Array.from(document.querySelectorAll('.toast, [class*="toast"]')).map(x => x.textContent).join(' | ');
    return {n:L.length, was, now:ui.r94Rev, seg:ui.r94Seg, st:r94Job(was).status, left:r122RevList().length, t:t.slice(0, 300)}`);
  check('Done opens the next video waiting for review and says how many are left', d1.now!==d1.was && d1.seg==='review' && d1.st!=='review' && d1.left===d1.n - 1 && new RegExp('Done\\. '+(d1.n - 1)+' left to review').test(d1.t), d1);

  // 5) queue finish time
  const q1 = await ev(`const j = mk({title:'In line one', status:'queued'}); const k = mk({title:'In line two', status:'queued'}); ui.r94Seg='queue'; ui.r107T='main'; renderView(); await new Promise(r => setTimeout(r, 300));
    const h = document.querySelector('.r120-qh > span'); return h ? h.textContent : ''`);
  check('Queue says when the line should be done', /videos? · done around \d{1,2}:\d\d/.test(q1), q1);
  await shot('2-queue');

  // 6) Make: footage follows the client
  const k1 = await ev(`const K0 = r103Kit(__c0.id), K1 = r103Kit(__c1.id); K0.dir = '/Volumes/T9/Content/Coral'; K1.dir = '/Volumes/T9/Content/Batusha';
    const m = r94S().mk; m.clientId = __c0.id; m.dir = K0.dir+'/2'; m.clips = [{path:K0.dir+'/2/C1.MP4', name:'C1.MP4', on:true}, {path:K0.dir+'/2/C2.MP4', name:'C2.MP4', on:true}];
    ui.r94Seg='make'; ui.r107T='main'; renderView(); await new Promise(r => setTimeout(r, 300));
    const sel = document.getElementById('r94Cli'); if(!sel) return {no:1}; sel.value = __c1.id; sel.dispatchEvent(new Event('change', {bubbles:true})); await new Promise(r => setTimeout(r, 200));
    const after = {cid:m.clientId, n:m.clips.length, dir:m.dir};
    m.clips = [{path:K1.dir+'/Dec 16/C9.MP4', name:'C9.MP4', on:true}]; m.dir = K1.dir+'/Dec 16'; const keep = r122CliFoot(__c1.id);
    m.clips = [{path:'/Users/me/Downloads/a.mov', name:'a.mov', on:true}]; const loose = r122CliFoot(__c1.id);
    return {after, keepN:m.clips.length, keep, loose}`);
  check('Make: switching the client drops the other client’s footage, keeps their own or a loose folder', k1.after && k1.after.n===0 && k1.after.dir==='' && k1.keep===false && k1.loose===false, k1);

  // 7) full drive
  const f1 = await ev(`ui.ctTab='footage'; r105S().root = '/Volumes/T9/Content'; r103Kit(__c0.id).dir = '/Volumes/T9/Content/Coral';
    r121Q().push({k:'room1', cid:__c0.id, day:'2026-12-18', sid:'', card:'/Volumes/Untitled|C2184.MP4', letter:'Card A', at:Date.now(), files:Array.from({length:35}, (x, i) => ({path:'/Volumes/Untitled/PRIVATE/M4ROOT/CLIP/C2'+(184+i)+'.MP4', size:2.2e9, at:Date.now()}))});
    await r121RunQ(); await r121RunQ(); renderView(); await new Promise(r => setTimeout(r, 300));
    const x = r121Q().find(q => q.k==='room1'), row = document.querySelector('.r122-room');
    return {wait:x.wait, tries:x.tries, room:!!x.r122Room, cards:r121Done().length, copies:__calls.filter(c => c[0]==='copy').length, txt:row ? row.textContent : '', btns:row ? Array.from(row.querySelectorAll('button')).map(b => b.textContent) : []}`);
  check('A full drive: said plainly (needs / free), no “Not complete” card, no pile of retries', f1.room && f1.cards===0 && f1.copies===1 && /T9 is full · needs 77 GB, 52 GB free/.test(f1.txt) && f1.tries===0, f1);
  check('…with “Another drive” and “Try again”', f1.btns.indexOf('Another drive') >= 0 && f1.btns.indexOf('Try again') >= 0, f1.btns);
  await shot('3-room');
  const f2 = await ev(`ACTIONS.r122Else(null, null, encodeURIComponent('room1')); await new Promise(r => setTimeout(r, 900)); await (R121.run || Promise.resolve());
    const c = __calls.filter(c => c[0]==='copy').pop(), D = r121Done();
    return {left:r121Q().filter(q => q.k==='room1').length, c, ok:D[0] && D[0].ok, to:D[0] && D[0].to}`);
  check('Another drive: copies into <drive>/<client>/<day>/Card A and checks it', f2.left===0 && f2.c && /KINGSTON/.test(f2.c[1]) && /\/2026-12-18\/Card A$/.test(f2.c[2]) && f2.ok, f2);
  const f3 = await ev(`const D = r121Done(); D.unshift({id:'a', at:1, cid:'x', day:'2026-12-01', card:'Card A', to:'/T/x', src:{n:2, bytes:2}, dst:{n:0, bytes:0}, missing:['a', 'b'], ok:false}); D.unshift({id:'b', at:2, cid:'x', day:'2026-12-01', card:'Card A', to:'/T/x', src:{n:2, bytes:2}, dst:{n:0, bytes:0}, missing:['a', 'b'], ok:false});
    const n = r121Done().filter(d => d.to==='/T/x').length; renderView(); await new Promise(r => setTimeout(r, 200)); const c = document.querySelector('.r121-ck.is-bad'); return {n, txt:c ? c.textContent : ''}`);
  check('One card per folder (the newest), and an empty folder says “Nothing yet”', f3.n===1 && /Nothing yet/.test(f3.txt), f3);
  await shot('4-cards');
  // his real leftovers: an old "trying again" from a full drive and its empty cards
  const f5 = await ev(`const S = r94S(); delete S.r122Fix; S.r121Q = [{k:'old', cid:__c0.id, day:'2026-12-18', card:'c', files:[{path:'/V/a.MP4', size:5e9}], tries:2, err:'Not enough room there: this needs 77 GB.', wait:'retry', waitAt:Date.now()}];
    S.r121Done = [{id:'d1', cid:__c0.id, day:'2026-12-18', to:'/T/c/2026-12-18/Card A', src:{n:1, bytes:5e9}, dst:{n:0, bytes:0}, missing:['a.MP4'], ok:false}, {id:'d2', cid:'zz', day:'2026-12-01', to:'/T/z', src:{n:1, bytes:1}, dst:{n:1, bytes:1}, missing:[], ok:true}];
    r122Fix(); return {room:!!r121Q()[0].r122Room, tries:r121Q()[0].tries, ids:r121Done().map(d => d.id)}`);
  check('The one-time fix turns an old full-drive retry into the plain “full” state and drops its empty cards', f5.room && f5.tries===0 && f5.ids.join()==='d2', f5);

  check('No page errors', !errs.length, errs.slice(0, 5));
  report(); await b.close();
})();
