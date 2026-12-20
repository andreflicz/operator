// Round 101 — Op's light while he works, the rainbow ball, self-update, Studio → Make from a shoot doc (picker, info
// box, script pop-up, the brief), Op's box with the last edit's preview + XML.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r101.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Batusha Corp'; seed.business.clients[0].notes = 'Vigan does kitchens + baths. Offer: free in-home estimate.';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  const J = fs.readFileSync(path.join(__dirname, 'r99-vigan.json'), 'utf8');
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.__up = 0;
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}), edTools: async () => ({engine:true}), ccStatus: async () => ({found:true}),
      upCheck: async () => ({current:'4.32.0', update:{version:'4.33.0', zip:'/Users/x/Downloads/Operator-4.33.0-arm64.zip'}}), upInstall: async () => { window.__up++; return {ok:true, version:'4.33.0'}; }});
    const s = r90Shoot(state.business.clients[0].id, addDays(todayStr(), 1), true); s.guide = r99Norm(${J}); r97Sync(s); r90Save(); window.__sid = s.id;
    ui.view='today'; renderView(); return 1`);
  await app.waitForTimeout(400);
  // rainbow ball
  const fab = await ev(`return {ball:!!document.querySelector('#r101Fab .r101-ball'), oldPlus:getComputedStyle(document.getElementById('fabAdd')).display, oldJ:getComputedStyle(document.querySelector('.quick-journal-fab')).display};`);
  await app.click('#r101Fab .r101-ball'); await app.waitForTimeout(500);
  const open = await ev(`const f = document.getElementById('r101Fab'); return {open:f.classList.contains('is-open'), j:getComputedStyle(f.querySelector('.r101-j')).opacity, lab:f.querySelector('.r101-p .r101-lab').textContent};`);
  await app.screenshot({path:path.join(OUT, 'r101-fab.png'), clip:{x:1140, y:560, width:300, height:340}});
  check('The orange + and the journal button are one rainbow ball; tap it and the Journal and + balls come out', fab.ball && fab.oldPlus==='none' && fab.oldJ==='none' && open.open && Number(open.j) > 0.9, {fab, open});
  await app.click('#r101Fab .r101-j'); await app.waitForTimeout(400);
  const jm = await ev(`const o = document.getElementById('quickJournalOverlay'); return !o.classList.contains('hidden') && !!document.getElementById('quickJournalModalText');`);
  check('…Journal ball opens the journal', jm && await ev(`return !document.getElementById('r101Fab').classList.contains('is-open');`));
  await ev(`closeQuickJournalModal(); document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden')); if(typeof closeModal==='function') try{ closeModal(); }catch(e){} return 1`);
  // update
  await ev(`return r101UpCheck().then(() => 1)`); await app.waitForTimeout(200);
  const up = await ev(`const c = document.getElementById('r101Up'); return c ? c.textContent : '';`);
  await app.click('[data-action="r101UpGo"]'); await app.waitForTimeout(300);
  check('Operator updates itself: a newer Operator in Downloads → “Update now” (closes, installs, reopens)', /Operator 4\.33\.0 is ready/.test(up) && await ev(`return __up===1 && /Updating to 4\.33\.0/.test(document.getElementById('r101Up').textContent);`), up);
  await ev(`R101.upBusy = false; R101.upDismissed = '4.33.0'; r101UpCard(); return 1`);
  // Studio → Make from a shoot doc
  await ev(`ui.view='content'; ui.ctTab='studio'; ui.r94Seg='make'; renderView(); return 1`); await app.waitForTimeout(300);
  const pick = await ev(`return {btn:!!document.querySelector('.r101-from'), sel:!!document.getElementById('r98From')};`);
  await app.click('.r101-from'); await app.waitForTimeout(300);
  const rows = await ev(`return document.querySelectorAll('.r101-pkr').length;`);
  await app.click('.r101-pkr >> nth=3'); await app.waitForTimeout(400);
  const info = await ev(`const j = r94S().mk, t = document.querySelector('.r101-info'); return {title:j.title, brief:j.brief, rows:Array.from(document.querySelectorAll('.r101-r > span')).map(x => x.textContent), script:!!document.querySelector('[data-action="r101Script"]'), ta:document.querySelector('textarea[placeholder^="The brief"]') ? getComputedStyle(document.querySelector('textarea[placeholder^="The brief"]')).display : 'x'};`);
  check('Make: “From a shoot doc” is a proper picker (every shoot doc’s videos), not a dropdown', pick.btn && !pick.sel && rows===5, {pick, rows});
  check('…picking one fills a box with what the editor needs: client, areas, offer/approach, before you roll, examples, client notes; the script one tap away', info.title==='What $15K gets you in a bathroom' && ['Client', 'Service areas', 'Offer · approach', 'Before you roll', 'Examples', 'Client notes'].every(k => info.rows.indexOf(k) >= 0) && info.script && info.ta==='none', info.rows);
  check('…and the brief Op gets has all of it (script, client notes, before you roll, examples)', /Fifteen thousand dollars/.test(info.brief) && /free in-home estimate/.test(info.brief) && /Before you roll/.test(info.brief) && /Reference: https/.test(info.brief), info.brief.slice(0, 200));
  await app.click('[data-action="r101Script"]'); await app.waitForTimeout(300);
  check('…the script pops up', await ev(`return /Fifteen thousand dollars for a bathroom/.test(document.body.innerText);`));
  await app.screenshot({path:path.join(OUT, 'r101-script.png')});
  await ev(`addSheetClose('r101Script'); return 1`); await app.waitForTimeout(200);
  await app.screenshot({path:path.join(OUT, 'r101-make.png')});
  // Op's box: his look, the last edit's preview + XML
  await ev(`const j = r94NewJob({title:'Cart race', clientId:state.business.clients[0].id, status:'review', versions:[{v:1, video:'/tmp/a b.mp4', xml:'/tmp/a.xml', plan:{duration:20, cuts:[], notes:{}}}]}); r94S().jobs.push(j); r94S().r101Last = j.id; renderView(); return 1`); await app.waitForTimeout(300);
  const opb = await ev(`const c = document.querySelector('.r101-opc'); return {op:!!c, vid:!!(c && c.querySelector('video.r101-vid')), xml:!!(c && c.querySelector('[data-action="r94Reveal"]')), src:(c && c.querySelector('video') || {}).getAttribute && c.querySelector('video').getAttribute('src')};`);
  check('Op’s box looks like Op and shows the last edit: preview + “XML for Premiere”', opb.op && opb.vid && opb.xml && /file:\/\/\/tmp\/a%20b\.mp4/.test(opb.src), opb);
  await ev(`r94S().jobs[r94S().jobs.length - 1].status = 'planning'; r94S().jobs[r94S().jobs.length - 1].stage = 'Watching the footage'; renderView(); return 1`); await app.waitForTimeout(200);
  check('Op’s light while he works (editing, reading a doc, thinking) instead of dots', await ev(`return !!document.querySelector('.r101-opc .r101-ld .r101-ld-o') && /Watching the footage/.test(document.querySelector('.r101-opc .r101-ld').textContent);`));
  await ev(`R97.busy = 'Reading the doc…'; ui.ctTab='shoot'; R97.sel = r90Shoot(state.business.clients[1].id, addDays(todayStr(), 4), true).id; renderView(); return 1`); await app.waitForTimeout(200);
  check('…“Reading the doc” shows Op’s light', await ev(`return !!document.querySelector('.r97-imp .r101-ld');`));
  await app.screenshot({path:path.join(OUT, 'r101-reading.png'), clip:{x:250, y:150, width:900, height:500}});
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 101');
})();
