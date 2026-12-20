// Round 98 — Content gone through: removing things works (confirm boxes), shoot layout + options (move client,
// take the doc off, delete), no "Edit with Op" buttons (pick a shoot doc video in Make), Teach is a chat that asks
// back and saves rules, Assets tab (sounds/music/graphics/LUTs/fonts) the editor is limited to.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r98.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Key Food'; seed.business.clients[1].business = 'Vigaan';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  const yes = async () => { await app.waitForTimeout(250); await app.locator('button', {hasText:/^(Yes|Remove|Delete|Take it off|Stop|OK)$/}).last().click(); await app.waitForTimeout(350); };
  await app.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden'));
    window.__ai = []; window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), edTools: async () => ({}), edPickFolder: async () => '/Volumes/Kingston/SFX/Whooshes', edAssetScan: async (o) => ({ok:true, n:o.kind==='sfx' ? 214 : 12, sample:[]}), edFindAudio: async () => [{dir:'/Volumes/Kingston/Artlist Music', count:80, named:true}]});
    aiModels = async () => ['claude-sonnet-5-5']; aiCall = async (q) => { window.__ai.push(q); return {ok:true, j:{content:[{type:'text', text:JSON.stringify(window.__next || {reply:'ok', rules:[]})}]}}; };
    const S = r94S(), c = state.business.clients[0].id;
    const mk = (o) => { const j = r94NewJob(Object.assign({clientId:c, niche:'retail', len:30}, o)); S.jobs.push(j); return j; };
    window.__j = {q:mk({title:'Flowers', status:'queued'}).id, f:mk({title:'Sam', status:'failed', err:'x'}).id, w:mk({title:'Walk', status:'waiting', chat:[{who:'op', text:'Which song?'}]}).id,
      r:mk({title:'Cart race', status:'review', versions:[{v:1, video:'/tmp/x.mp4', plan:{duration:20, cuts:[], notes:{}}}]}).id, d:mk({title:'Done one', status:'done', versions:[{v:1, video:'/tmp/y.mp4', plan:{duration:20, cuts:[], notes:{}}}]}).id};
    ui.view='content'; ui.ctTab='studio'; ui.r94Seg='queue'; renderView(); return 1`);
  await app.waitForTimeout(300);
  // the confirm box has words and removes
  await app.click(`[data-action="r94Cancel"][data-id="${await ev('return __j.q')}"]`); await app.waitForTimeout(300);
  const box = await ev(`const t = document.getElementById('uiDialogTitle'); return !!t && t.textContent==='Remove “Flowers”?';`);
  await yes();
  check('Queue: × asks “Remove “Flowers”?” (the box had no words before) and takes it out', box && await ev(`return !r94Job(__j.q) || r94Job(__j.q)===r94S().mk ? !r94S().jobs.some(j => j.title==='Flowers') : false;`));
  await app.click(`[data-action="r94Cancel"][data-id="${await ev('return __j.w')}"]`); await yes();
  check('…a video waiting on your answer can be taken out too', await ev(`return !r94S().jobs.some(j => j.title==='Walk');`));
  await ev(`ui.r94Seg='review'; renderView(); return 1`); await app.waitForTimeout(200);
  await app.click(`.r94-ra [data-action="r94Cancel"]`); await yes();
  check('Review: Remove', await ev(`return !r94S().jobs.some(j => j.title==='Cart race');`));
  await ev(`ui.ctTab='post'; renderView(); return 1`); await app.waitForTimeout(200);
  const pr = await ev(`return !!document.querySelector('[data-action="r98Skip"][data-id="'+__j.d+'"]');`);
  if(pr) await app.click(`[data-action="r98Skip"][data-id="${await ev('return __j.d')}"]`); await app.waitForTimeout(200);
  check('Post: a finished video can come off “Ready to post”', pr && await ev(`return r94Ready().length===0;`), pr);
  const old = await ev(`let ok = false; const s = r90Shoot(state.business.clients[1].id, todayStr(), true); r90Save(); uiConfirm('Delete this?', function(){ ok = true; }); return 1`);
  await yes();
  check('Old-style confirms (delete a shoot, a rule, post now, cancel a post) show their question and work', await ev(`return document.body.innerText.indexOf('Delete this?') < 0;`));
  // shoot: doc on the wrong client → move it; layout; no edit buttons
  const doc = fs.readFileSync(path.join(__dirname, 'r97-sample.txt'), 'utf8');
  await ev(`const s = r90Shoot(state.business.clients[1].id, addDays(todayStr(), 1), true); R97.sel = s.id; ui.ctTab='shoot'; renderView(); return 1`); await app.waitForTimeout(200);
  await app.fill('#r97Paste', doc); await app.click('[data-action="r97Read"]'); await app.waitForTimeout(400);
  const lay = await ev(`return {list:document.querySelectorAll('.r98-vr').length, det:!!document.querySelector('.r98-vd h3'), edit:document.querySelectorAll('[data-action="r97Edit"]').length, stats:document.querySelectorAll('.r98-st').length, tabs:Array.from(document.querySelectorAll('.r98-lt button')).map(b => b.textContent.trim().split(' ')[0])};`);
  check('Shoot: video list on the left, the one you’re on on the right, counts up top, lists in one card; no “Edit with Op” buttons', lay.list===2 && lay.det && lay.edit===0 && lay.stats===3 && lay.tabs.join()==='B-roll,Interview,Ideas,Reminders', lay);
  await app.click('.r98-vr >> nth=1'); await app.waitForTimeout(200);
  check('…tap a video to see its script, shots and notes', await ev(`return document.querySelector('.r98-vd h3').textContent==='Meet Sam';`));
  await app.screenshot({path:path.join(OUT, 'r98-shoot.png')});
  await app.click('[data-action="r98ShootMenu"]'); await app.waitForTimeout(300);
  await app.selectOption('#r98ShC', await ev(`return state.business.clients[0].id`)); await app.click('[data-action="r98ShootSave"]'); await app.waitForTimeout(300);
  check('Shoot options: the doc went on the wrong client → move the shoot to the right one', await ev(`return r90Find(R97.sel).clientId===state.business.clients[0].id && !!r90Find(R97.sel).guide;`));
  await app.click('[data-action="r98ShootMenu"]'); await app.waitForTimeout(300); await app.click('[data-action="r98DocDel"]'); await yes();
  check('…or take the doc off (its planned videos go too)', await ev(`const s = r90Find(R97.sel); return !s.guide && !arr(s.videos).some(v => v.planned && !v.rec);`));
  await app.fill('#r97Paste', doc); await app.click('[data-action="r97Read"]'); await app.waitForTimeout(400);
  const sid = await ev('return R97.sel');
  // Make: pick the doc's video once
  await ev(`ui.ctTab='studio'; ui.r94Seg='make'; renderView(); return 1`); await app.waitForTimeout(300);
  const opt = await ev(`const o = Array.from(document.querySelectorAll('#r98From option')).find(o => /Holiday/.test(o.textContent)); return o && o.value;`);
  await app.selectOption('#r98From', opt); await app.waitForTimeout(300);
  const mkj = await ev(`const j = r94S().mk; return {t:j.title, len:j.len, brief:/Welcome to Nepperhan/.test(j.brief), find:j.find, sh:j.shootId};`);
  check('Make: “From a shoot doc…” fills the video in (client, title, length, script + notes as the brief, its footage)', mkj.t==='Holiday flowers hype' && mkj.len===15 && mkj.brief && /Key Food/.test(mkj.find) && mkj.sh===sid, mkj);
  const ob = await ev(`return !!JSON.parse(r94JobBrief(r94S().mk)).shoot_docs.length;`);
  check('…and Op knows the shoot docs (“edit video 2 from the Key Food shoot”)', ob);
  await ev(`const j = r94NewJob({title:'Q', status:'waiting', chat:[{who:'op', text:'Which song?'}]}); r94S().jobs.push(j); renderView(); return 1`); await app.waitForTimeout(200);
  check('Make: Op’s questions show up top', await ev(`return !!document.querySelector('.r98-ask');`));
  await app.screenshot({path:path.join(OUT, 'r98-make.png')});
  // Teach chat
  await ev(`ui.ctTab='algo'; renderView(); window.__next = {reply:'Got it. Is that **every video** or just supermarket ones? And how many frames for the flash?', rules:[]}; return 1`); await app.waitForTimeout(200);
  await app.fill('#r98TIn', 'stop putting white flashes between cuts'); await app.press('#r98TIn', 'Enter'); await app.waitForTimeout(500);
  await ev(`window.__next = {reply:'Saving this one:', rules:[{text:'No white flash transitions. Use straight cuts or a 2-frame dip to black.', scope:'general'}]}; return 1`);
  await app.fill('#r98TIn', 'every video, none at all'); await app.click('[data-action="r98TSend"]'); await app.waitForTimeout(500);
  const tc = await ev(`const q = __ai[__ai.length - 1]; return {msgs:q.messages.map(m => m.role).join(), sys:/Teaching|teaching you/.test(q.system), bubbles:document.querySelectorAll('.r98-m').length, card:!!document.querySelector('[data-action="r98RSave"]')};`);
  check('Teach is a chat: it asks back, keeps the whole conversation, and proposes a rule card', tc.msgs==='user,assistant,user' && tc.sys && tc.bubbles===4 && tc.card, tc);
  await app.click('[data-action="r98RSave"]'); await app.waitForTimeout(200);
  check('…Save rule puts it in the Algorithm', await ev(`return r93S().rules[0].text.indexOf('No white flash')===0 && r93S().rules[0].scope==='general' && !!document.querySelector('.r98-rule.is-ok');`));
  await app.screenshot({path:path.join(OUT, 'r98-teach.png')});
  // Assets
  await app.locator('#viewRoot .tabs > .tab', {hasText:'Assets'}).first().click(); await app.waitForTimeout(300);
  await app.click('[data-action="r98APick"][data-id="sfx"]'); await app.waitForTimeout(300);
  await app.click('[data-action="r98AFind"]'); await app.waitForTimeout(300);
  await app.click('.r98-ac:nth-child(2) .r98-sug'); await app.waitForTimeout(300);
  const as = await ev(`const A = r98A(), S = r95S(); return {sfx:A.sfx, music:A.music, audio:S.setup.audio, cards:document.querySelectorAll('.r98-ac').length, n:document.querySelector('.r98-ar em').textContent, sys:r95AgentSys(r94S().mk)};`);
  check('Assets tab: Sound effects, Music, Graphics & logos, LUTs, Fonts; link folders (with file counts), find sound folders on the Mac', as.cards===5 && as.sfx[0]==='/Volumes/Kingston/SFX/Whooshes' && as.music[0]==='/Volumes/Kingston/Artlist Music' && /214 files/.test(as.n) && as.audio.length===2, {sfx:as.sfx, music:as.music, n:as.n});
  check('…the editor may only use these (never makes sounds up) and asks first when something big is open', /Never synthesize/.test(as.sys) && /SFX\/Whooshes/.test(as.sys) && /Asking first/.test(as.sys));
  await app.screenshot({path:path.join(OUT, 'r98-assets.png')});
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 98');
})();
