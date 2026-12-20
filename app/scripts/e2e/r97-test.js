// Round 97 — the shoot guide (template → app), ticks, recorded, live ideas, "Edit with Op", same on the phone; plus 96.1 bits.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r97.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Key Food';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  const doc = fs.readFileSync(path.join(__dirname, 'r97-sample.txt'), 'utf8');
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false})}); const s = r90Shoot(state.business.clients[0].id, todayStr(), true); R97.sel = s.id; ui.view='content'; ui.ctTab='shoot'; renderView(); return 1`);
  const tabs = await ev(`return Array.from(document.querySelectorAll('#viewRoot .tabs > .tab')).map(x => x.textContent.trim());`); // (+ Assets since R98)
  check('Content shows every tab (you can leave Studio)', ['Shoot', 'Studio', 'Post', 'Algorithm'].every(t => tabs.some(x => x.indexOf(t)===0)), tabs);
  for (const [t, id] of [['Post', 'post'], ['Algorithm', 'algo'], ['Studio', 'studio'], ['Shoot', 'shoot']]) { await app.locator('#viewRoot .tabs > .tab', {hasText:t}).first().click(); await app.waitForTimeout(250); const now = await ev(`return ui.ctTab;`); check('Content: clicking '+t+' opens '+t, now===id, now); }
  const eng = await ev(`R91.ready = null; window.operatorApp.edStatus = async () => ({ready:true}); ui.ctTab='studio'; ui.r94Seg='make'; renderView(); return !!document.querySelector('[data-action="r91GetEngine"]');`); await app.waitForTimeout(300);
  const eng2 = await ev(`renderView(); return {btn:!!document.querySelector('[data-action="r91GetEngine"]'), ready:R91.ready};`);
  check('Editor already installed: no "download" button (it checks the Mac first)', !eng && !eng2.btn && eng2.ready===true, {eng, eng2});
  await ev(`ui.ctTab='shoot'; renderView(); return 1`); await app.waitForTimeout(200);
  await app.fill('#r97Paste', doc); await app.click('[data-action="r97Read"]'); await app.waitForTimeout(400);
  const g = await ev(`const s = r90Find(R97.sel), G = s.guide; return {ov:G.ov.client, v:G.videos.map(v => v.title+'|'+v.type+'|'+v.len+'|'+v.script.length+'|'+v.shots.length+'|'+(v.notes||'').slice(0,10)), iv:G.interview.map(p => p.who+':'+p.qs.length), br:G.broll.map(x => x.t), rem:G.reminders.length, planned:s.videos.filter(v => v.planned).map(v => v.title+':'+v.kind)};`);
  check('Paste the shoot doc: overview, each video (type, length, script, shots, edit notes), interview, B-roll, reminders', g.ov==='Key Food · supermarket on Nepperhan Ave' && g.v.join()==='Holiday flowers hype|B-roll only|15s|3|3|small text,Meet Sam|interview|30s|1|1|captions' && g.iv.join()==='Sam / manager:2' && g.br.join()==='Carts,Checkout' && g.rem===1, g);
  check('…its videos become the shoot’s planned videos (same “recorded” everywhere)', g.planned.join()==='Holiday flowers hype:broll,Meet Sam:testi', g.planned);
  await app.screenshot({path:path.join(OUT, 'r97-guide.png')});
  const sid = await ev(`return R97.sel;`), vid = await ev(`return r90Find(R97.sel).guide.videos[0].id;`);
  await app.click(`[data-action="r97Tick"][data-id="${sid}|v|${vid}|1"]`); await app.click(`[data-action="r97Rec"][data-id="${sid}|${vid}"]`);
  await app.click('[data-action="r98L"][data-id="ideas"]'); await app.waitForTimeout(150);
  await app.fill('#r97Idea', 'Do a cart race reel'); await app.click('[data-action="r97Idea"]'); await app.waitForTimeout(200);
  const t = await ev(`const s = r90Find(R97.sel), v = s.guide.videos[0]; return {shot:v.shots[1].done, rec:v.rec, r90:!!s.videos.find(x => x.id===v.r90Id).rec, idea:s.guide.ideas[0] && s.guide.ideas[0].t};`);
  check('Tick shots, mark a video recorded (it’s in the edit queue too), add a live idea', t.shot && t.rec && t.r90 && t.idea==='Do a cart race reel', t);
  await ev(`r97DoEdit(${JSON.stringify(sid)}, ${JSON.stringify(vid)}); return 1`); await app.waitForTimeout(300);
  const j = await ev(`const J = r94S().jobs[r94S().jobs.length - 1]; return {title:J.title, len:J.len, find:J.find, script:/Welcome to Nepperhan Ave/.test(J.brief) && /Edit notes: small text/.test(J.brief), st:J.status, link:r90Find(R97.sel).guide.videos[0].job===J.id};`);
  check('“Edit with Op”: the video goes to the AI editor with its script + notes as the brief, length, and this shoot’s footage', j.title==='Holiday flowers hype' && j.len===15 && /Key Food/.test(j.find) && j.script && !!j.st && j.link, j);
  const txt = await ev(`return r97Text(r90Find(R97.sel).guide);`);
  await ev(`r97Import(r90Find(R97.sel), ${JSON.stringify(txt)}.replace('Meet Sam', 'Meet Sam the manager')); return 1`); await app.waitForTimeout(200);
  const m = await ev(`const v = r90Find(R97.sel).guide.videos; return {kept:v[0].shots[1].done && v[0].rec, renamed:v[1].title};`);
  check('Edit the doc as text: ticks and recorded stay', m.kept && m.renamed==='Meet Sam the manager', m);
  // phone
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'Shooting', modeSince:Date.now() - 3600000}};
    else if(/\/api\/login/.test(url)) out = {ok:true, token:'t'};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1900);
  const st = await p.evaluate(() => ({start:!document.getElementById('tStart').classList.contains('hide'), purple:document.body.classList.contains('shooting'), splash:document.getElementById('splash').classList.contains('gone'), login:!!document.querySelector('#loginF input[autocomplete="current-password"]')}));
  check('phone: splash first, then the tiles; purple while shooting; a username + password sign-in the iPhone can save', st.start && st.purple && st.splash && st.login, st);
  await p.screenshot({path:path.join(OUT, 'phone-r97-start.png')});
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(800);
  const pg = await p.evaluate(() => ({noEdit:!document.querySelector('[data-gedit]'), vids:document.querySelectorAll('#shBody .gv').length, ticks:document.querySelectorAll('#shBody [data-gk]').length, script:/Welcome to Nepperhan Ave/.test(document.getElementById('shBody').textContent)}));
  check('phone Content → Shoot: the guide (videos, script, shots, B-roll, interview)', pg.vids===2 && pg.ticks===4 && pg.script, pg);
  await p.screenshot({path:path.join(OUT, 'phone-r97-guide.png'), fullPage:true});
  await p.evaluate(() => document.querySelector('[data-gsec="B-roll"]').click()); await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(150); await p.click('#shBody [data-gk$="|b|0"]'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-gsec="Ideas"]').click()); await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(150); await p.fill('#gdIdea', 'Checkout line timelapse'); await p.click('#gdIdeaGo'); await p.waitForTimeout(500);
  const pt = await ev(`const G = r90Find(R97.sel).guide; return {b:G.broll[0].done, idea:G.ideas.map(x => x.t).join('|')};`);
  check('phone: tick B-roll, add a live idea (lands on the Mac)', pt.b && /Checkout line timelapse/.test(pt.idea), pt);
  const ba = await ev(`state.focus.activeSession = {startedAt:Date.now() - 3600000, onBreak:true, breakEndsAt:Date.now() + 5*60000}; return 1`);
  const cal = await ev(`const M = r87Meals(); M.lunch.on = true; M.lunch.days = [0,1,2,3,4,5,6]; const o = r96Workout(); o.on = true; o.days = [0,1,2,3,4,5,6]; ui.view='calendar'; renderView(); const B = r85DayBlocks(todayStr()); return {kinds:B.filter(b => b.src==='meal' || b.src==='workout').map(b => b.k).join(), row:!!document.querySelector('.r97-wk .cx-switch'), old:!!document.querySelector('.r96-cx'), colors:new Set([R85_KINDS.lunch.c, R85_KINDS.workout.c, R85_KINDS.dinner.c, R85_KINDS.breakfast.c]).size};`);
  check('Calendar: Workout is a routine row like the meals and on the day; meals + workout each their own colour', /lunch/.test(cal.kinds) && /workout/.test(cal.kinds) && cal.row && !cal.old && cal.colors===4, cal);
  check('no page errors (Mac + phone)', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 97');
})();
