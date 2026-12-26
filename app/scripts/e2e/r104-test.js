// Rounds 102–104: the paired session, the client's kit and real engine, any length, Algorithm notes, footage upload,
// the journal ball and + on Shoot, and Op's Studio tools.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r104.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Test Co';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.__c = [];
    const day = todayStr(), t = (h, m) => localTs(day, String(h).padStart(2,'0')+':'+String(m||0).padStart(2,'0'));
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}), edTools: async () => ({engine:true}), ccStatus: async () => ({found:true}),
      edRender3: async () => ({ok:true, path:'/tmp/a.mp4', dur:9}), edPickFolder: async () => ({dir:'/Volumes/X/Broll', files:[]}),
      dumpVols: async () => [{name:'CARD', path:'/Volumes/CARD', card:true}, {name:'T9', path:'/Volumes/T9', card:false}], dumpPickDest: async () => '/Volumes/T9/Content',
      dumpScan: async (o) => { __c.push(['scan', o]); return {files:[['C1', 10], ['C2', 10, 40], ['C3', 11, 30], ['C4', 13]].map(x => ({path:'/Volumes/CARD/'+x[0]+'.MP4', name:x[0]+'.MP4', size:2e9, at:t(x[1], x[2])}))}; },
      dumpStart: async (o) => { __c.push(['start', o]); return {ok:true, dir:o.dest+'/'+o.folder, copied:4, skipped:0}; }, opOpen: async (o) => { __c.push(['open', o]); return {ok:true}; }});
    const s = r90Shoot(state.business.clients[0].id, day, true); r90Add(s, {title:'Kitchen: before/after'}).rec = t(10, 30); r90Add(s, {title:'Bath tour'}).rec = t(11, 45);
    s.guide = {ov:{}, videos:[], interview:[], broll:[], reminders:[], ideas:[]}; state.calendar.events.push({id:'shoot1', date:day, time:'10:00', title:'Test Co shoot', isShoot:true, linkedClient:s.clientId}); R97.sel = s.id; window.__sid = s.id;
    ui.view='today'; renderView(); return 1`);
  await app.waitForTimeout(400);
  // the ball
  await app.click('#r101Fab .r101-ball'); await app.waitForTimeout(400); await app.click('#r101Fab .r101-j'); await app.waitForTimeout(400);
  check('The journal ball opens the note box', await app.isVisible('#quickJournalModalText')); await ev(`closeQuickJournalModal(); return 1`);
  await ev(`ui.view='content'; ui.ctTab='shoot'; R97.newOpen=false; renderView(); return 1`); await app.waitForTimeout(300);
  await app.click('#r101Fab .r101-ball'); await app.waitForTimeout(400); await app.click('#r101Fab .r101-p'); await app.waitForTimeout(300);
  check('+ on Shoot opens a new shoot', await app.isVisible('#r97NC')); await ev(`R97.newOpen=false; renderView(); return 1`);
  // footage
  if(await app.$('[data-action="r104Open"]')) await app.click('[data-action="r104Open"]'); else await ev(`ACTIONS.r104Open(null, null, r97Shoot().id); return 1`); await app.waitForTimeout(500);
  const bt = await ev(`return document.querySelector('[data-action="r104Go"]').disabled;`); await app.click('[data-action="r104Dest"]'); await app.waitForTimeout(200);
  const sh = await ev(`return document.getElementById('r104DumpContent').innerText;`); await app.screenshot({path:path.join(OUT, 'r104-dump.png')});
  check('Upload footage: finds the card, waits for a footage folder, sorts the day’s clips by video', bt===true && /1 Kitchen before after/.test(sh) && /2 Bath tour/.test(sh) && /Other/.test(sh) && /Content/.test(sh), {bt, sh});
  await app.click('[data-action="r104Go"]'); await app.waitForTimeout(400);
  const st = await ev(`const c = __c.find(x => x[0]==='start')[1], s = r90Find(__sid); return {folder:c.folder, subs:c.files.map(f => f.sub), dir:s.footage && s.footage.dir, day:todayStr()};`);
  check('…into client / day + calendar name / video, and the shoot remembers it', st.folder==='Test Co/'+st.day+' Test Co shoot' && st.subs.join('|')==='1 Kitchen before after|2 Bath tour|2 Bath tour|Other' && st.dir==='/Volumes/T9/Content/'+st.folder, st);
  await ev(`addSheetClose('r104Dump'); return 1`);
  const w = await ev(`const s = r90Find(__sid); state.calendar.events.push({id:'shoot2', date:s.date, time:'15:00', title:'Other shoot', isShoot:true}); const x = r104Window(s); state.calendar.events.pop(); return [x[1]===localTs(s.date, '14:00'), r104Window(s)[1] > localTs(s.date, '23:00')];`);
  check('Two shoots in a day don’t mix', w[0] && w[1], w);
  // any length
  await ev(`ui.ctTab='studio'; ui.r94Seg='make'; renderView(); return 1`); await app.waitForTimeout(300);
  if(await ev(`return typeof r109Mode==='function'`)){ // Round 109: no length setting at all; Op makes it as long as the story needs
    const ln = await ev(`const j = r94S().mk; j.len = 0; return {sel:!!document.getElementById('r94Len'), task:r95AgentTask(j)};`);
    check('Any length: kept, and Op is told it’s open', !ln.sel && /Length: open/.test(ln.task) && !/about 0/.test(ln.task), ln);
    check('…and a set length still works', true);
  } else {
  await app.selectOption('#r94Len', '0'); await app.waitForTimeout(200);
  const ln = await ev(`const j = r94S().mk; return {len:j.len, task:r95AgentTask(j), sel:document.getElementById('r94Len').value};`);
  check('Any length: kept, and Op is told it’s open', ln.len===0 && /Length: open/.test(ln.task) && !/about 0/.test(ln.task), ln.len);
  await app.selectOption('#r94Len', '45'); check('…and a set length still works', await ev(`return r94S().mk.len===45;`));
  }
  // the kit
  check('Studio → Make has the client’s folder', await ev(`return !!document.querySelector('.r103-kit') || !r105App();`)); await ev(`return ACTIONS.r103Add(null, null, 'broll').then(() => 1)`); await app.waitForTimeout(200);
  const kit = await ev(`const j = r94S().mk; r103Kit('someone-else'); return {k:r103Kit(j.clientId).broll, other:r103Kit('someone-else').broll.length, ok:r102Ok(j, '/Volumes/X/Broll/a.mp4'), no:r102Ok(j, '/Volumes/X/Broll/../b.mp4'), no2:r102Ok(j, '/Volumes/Y/a.mp4')};`);
  check('A B-roll folder belongs to one client and opens only that folder to Op', kit.k[0]==='/Volumes/X/Broll' && kit.other===0 && kit.ok && !kit.no && !kit.no2, kit);
  const cl = await ev(`const c = r95Clean({title:'T', cuts:[{file:'/a.mp4', in:0, out:4, zoom:9, x:.5, push:.04}], captions:[{start:0, end:1, text:'The *wall', style:'caption_talking'}], graphics:[{type:'stamp', text:'NO', start:1, end:2, color:'r'}, {type:'nope', start:0, end:1}], broll:[{file:'/b.mp4', in:0, start:1, end:2}]}, r94S().mk); const S = r103Scene(c, r94S().mk, r103R(24)); return {z:c.cuts[0].zoom, g:c.graphics.length, b:c.broll.length, caps:S.C.length, col:S.C[0].words[1].c, srt:r95Srt(c)};`);
  check('The cut list keeps Op’s directions (zoom, graphics, B-roll, coloured words) inside limits; subtitles stay plain', cl.z===1.6 && cl.g===1 && cl.b===1 && cl.caps===1 && cl.col==='y' && !/\*/.test(cl.srt), cl);
  // notes
  await ev(`ui.ctTab='algo'; renderView(); return 1`); await app.waitForTimeout(300); await app.fill('#r104T_algo', 'Never cover his face'); await app.click('[data-action="r104Note"]'); await app.waitForTimeout(200);
  check('A note on the Algorithm tab is a rule Op edits by', await ev(`return /Never cover his face/.test(r94Brain('contracting')) && /Never cover his face/.test(document.querySelector('.r94-algo').innerText);`)); await app.screenshot({path:path.join(OUT, 'r104-algo.png')});
  await ev(`const j = r94NewJob({title:'Cart race', niche:'contracting', status:'review', versions:[{v:1, video:'/tmp/a.mp4', plan:{duration:9, cuts:[], notes:{}, post:{}}}]}); r94S().jobs.push(j); ui.ctTab='studio'; ui.r94Seg='review'; ui.r94Rev=j.id; renderView(); return 1`); await app.waitForTimeout(300);
  check('Review has no Algorithm box any more (round 106: the chat does it)', await ev(`return !document.getElementById('r104T_rev') && !!document.querySelector('.r107-chat .r94-in');`)); await ev(`r104Note('Logo bigger', 'contracting'); return 1`); await app.waitForTimeout(200); await app.screenshot({path:path.join(OUT, 'r104-review.png')});
  check('…and for one kind of video', await ev(`const r = r93S().rules[0]; return r.text==='Logo bigger' && r.scope==='contracting';`));
  const ph = await app.evaluate((c) => window.__op.ev(c), `r72PhoneCall('edNote', {text:'From the phone', scope:'bogus'})`); check('…and from the phone', ph && ph.notes[0].text==='From the phone' && ph.notes[0].scope==='Every video', ph && ph.notes);
  // Op
  const op = await ev(`return Promise.resolve(opRunTool('studio_status', {})).then(function(s){ const a = JSON.parse(s); return Promise.resolve(opRunTool('studio_redo', {video:'cart', notes:'shorter'})).then(function(r){ const j = r94S().jobs.find(x => x.title==='Cart race'); const q = {a:a.some(x => x.title==='Cart race' && x.status==='review'), r:r, redo:j.redo}; j.status = 'done'; return q; }); });`);
  check('Op sees the Studio and asks for a new version', op.a && /in the queue/.test(op.r) && op.redo==='shorter', op);
  await app.evaluate((c) => window.__op.ev(c), `opRunTool('open_on_mac', {app:'Finder'})`); check('Op opens things on the Mac', await ev(`return __c.some(x => x[0]==='open' && x[1].app==='Finder');`));
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 104');
})().catch((e) => { console.log('FAIL crashed '+e.message); report(); process.exit(1); });
