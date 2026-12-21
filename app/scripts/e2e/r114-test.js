// Round 114: editing as good as the AI Editing project — clean cuts (engine), his notes on disk, shots he turned down,
// the client's other videos (hooks), several versions per message, asks on every delivery.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r114.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`);
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__w = []; window.__od = [];
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}),
      edWriteEdit: async (o) => { __w.push(o); return {ok:true, path:o.outDir+'/'+o.name}; },
      edOutDir: async (o) => { __od.push(o); return {ok:true, dir:'/Volumes/T9/Ai editing/'+o.client+'/'+o.date+'/'+o.title+'/v'+o.v, v:o.v}; },
      edProbe: async (f) => ({dur:36.0})});
    const cid = state.business.clients[0].id;
    const j = r94NewJob({title:'Why I am on site every day', status:'review', clientId:cid, brief:'Why I am on site', dir:'/Volumes/T9/Content/Vigaan/Dec 16'});
    j.versions = [{v:1, at:Date.now()-50000, video:'/x/v1/A v1.mp4', dir:'/x/v1', plan:{title:'A', notes:{}}}];
    j.chat = [{who:'me', at:Date.now()-60000, text:'No music. Fix the cut at 5 s'}, {who:'op', at:Date.now()-55000, text:'v1 is ready.'}, {who:'me', at:Date.now()-1000, text:'The first clip is bad. Make two more versions'}];
    const o = r94NewJob({title:'Signs your bathroom', status:'review', clientId:cid}); o.versions = [{v:3, at:Date.now(), video:'/y/v3/Signs v3.mp4', dir:'/y/v3', plan:{title:'Signs', notes:{}}}];
    r94S().jobs.push(j, o); window.__j = j; return 1`);

  // ---- his notes on disk
  const n1 = await ev(`const P = await r111Out(__j); const w = __w.find(x => x.name==='his-notes.md'); return {work:P.work, w:w && w.outDir, t:w && w.text}`);
  check('His notes go to $OP_WORK/his-notes.md every turn, numbered, with the version he was looking at', n1.w===n1.work && /## 1\. before v1[\s\S]*No music/.test(n1.t) && /## 2\. after v1[\s\S]*two more versions/.test(n1.t) && n1.t.indexOf('v1 is ready')<0, n1);

  // ---- instructions
  const s1 = await ev(`const s = r111Sys(__j), n = r111Next(__j, {out:'/o/v2', work:'/o/_work'}); return {clean:s.indexOf('Every cut must sit in a real pause')>=0, shots:s.indexOf('shots.md')>=0, several:s.indexOf('unless he asks for several')>=0, once:s.indexOf('deliver once per turn')<0, algo:s.indexOf('# The Algorithm')>s.indexOf('Round 114'), next:/his-notes\\.md[\\s\\S]*opfx edges/.test(n)}`);
  check('Editor instructions: clean cuts in real pauses, shots.md, his notes, several versions per message', Object.values(s1).every(Boolean), s1);

  // ---- others
  const o1 = await ev(`const r = await r109Tool({tool:'others', job:__j.id, args:{}}); return r.text`);
  check('"$OP_ED" others lists the client’s other videos with their shots file (so a hook isn’t reused)', o1.indexOf('Signs your bathroom')>=0 && o1.indexOf('/y/v3/_Signs v3.json')>=0 && o1.indexOf('Why I am on site')<0, o1.slice(0, 200));

  // ---- deliveries: asks first, then two versions in one turn
  const d1 = await ev(`R109.ctx[__j.id] = {renders:0, steps:0, j:__j};
    const a = await r109Tool({tool:'deliver', job:__j.id, args:{video:'/x/v2/A v2.mp4', title:'A', notes:{changed:['x']}}});
    const b = await r109Tool({tool:'deliver', job:__j.id, args:{video:'/x/v2/A v2.mp4', title:'A', notes:{changed:['new opener'], asks:[{ask:'first clip is bad', done:'opens on him at the vanity'}]}}});
    const c = await r109Tool({tool:'deliver', job:__j.id, args:{video:'/x/v3/A v3.mp4', title:'A', notes:{changed:['tighter'], asks:['two more versions']}}});
    const V = __j.versions; return {a:a.text, b:b.text, c:c.text, n:V.length, v2:V[1] && V[1].v, v3:V[2] && V[2].v, asks:V[1] && V[1].plan.notes.asks, asks3:V[2] && V[2].plan.notes.asks}`);
  check('A delivery without “asks” is sent back once (every request + how it was done)', /^Not delivered yet: add notes\.asks/.test(d1.a), d1.a);
  check('Delivered versions keep his asks and how each was done', d1.v2===2 && d1.asks && d1.asks[0].done==='opens on him at the vanity' && d1.asks3 && d1.asks3[0].ask==='two more versions', d1);
  check('One message can deliver several versions; after each the editor gets the next folder', d1.n===3 && d1.v3===3 && /Delivered as v2\. If his message asked for more than one version[\s\S]*\/v3"/.test(d1.b) && /Delivered as v3\./.test(d1.c) && /\/v4"/.test(d1.c), d1);

  check('No page errors', !errs.length, errs.slice(0, 3));
  report(); await b.close();
})();
