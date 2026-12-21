// Round 100 — phone on site: shoots with something in them (the Mac's doc), "+ Just recorded" on top, no doc pasting /
// notes, "+" new shoot; iPhone-style calendar; client journals on the phone; Op's look on every chat.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r100.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Batusha Corp'; seed.business.clients[1].business = 'Key Food';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  const J = fs.readFileSync(path.join(__dirname, 'r99-vigan.json'), 'utf8');
  // the Mac: a shoot dated yesterday with the doc on it; the phone's old tabs left empty "today" shoots behind
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden'));
    const s = r90Shoot(state.business.clients[0].id, addDays(todayStr(), -1), true); s.guide = r99Norm(${J}); r97Sync(s);
    r90Shoot(state.business.clients[1].id, todayStr(), true); r90Shoot(state.business.clients[2].id, todayStr(), true);
    state.business.r90Active = r90Shoots().find(x => x.clientId===state.business.clients[2].id).id;
    state.calendar.events.push({id:'e1', date:todayStr(), time:'09:00', endTime:'10:00', title:'Call with Key Food'}, {id:'e2', date:todayStr(), time:'14:00', title:'Shoot · Batusha', isShoot:true});
    const c = state.business.clients[1]; c.journal = [{id:'j0', text:'Old note', date:addDays(todayStr(), -3)}]; r90Save(); persist('calendar'); window.__sid = s.id; return 1`);
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1900);
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(800);
  const sh = await p.evaluate(() => ({chips:Array.from(document.querySelectorAll('#shC [data-shs]')).map(b => b.textContent.trim()), plus:!!document.querySelector('#shC [data-shnew]'), head:(document.querySelector('.shh b') || {}).textContent, doc:document.querySelectorAll('.gv').length,
    jrFirst:(function(){ const a = document.getElementById('shPlus'), g = document.querySelector('.gv'); return !!a && !!g && !!(a.compareDocumentPosition(g) & 4); })(), paste:!!document.getElementById('gdPaste'), notes:!!document.getElementById('shNotes'), plan:!!document.getElementById('shPlan')}));
  check('phone Shoot opens the shoot with the Mac’s doc (not an empty “today” one); tabs only for shoots with something in them, plus “+”', sh.head==='Batusha Corp' && sh.doc===3 && sh.chips.length===1 && /Batusha Corp/.test(sh.chips[0]) && sh.plus, sh);
  check('…“+ Just recorded” on top, then the doc’s videos; no doc pasting, notes or planning on the phone', sh.jrFirst && !sh.paste && !sh.notes && !sh.plan, sh);
  await p.screenshot({path:path.join(OUT, 'phone-r100-shoot.png')});
  await p.click('#shPlus'); await p.waitForTimeout(300); await p.screenshot({path:path.join(OUT, 'phone-r106-just.png')}); check('phone: just recorded = four kinds and one box (round 106)', await p.evaluate(() => Array.from(document.querySelectorAll('#shK button')).map(b => b.getAttribute('data-shk')).join()==='walk,qa,moment,other' && document.querySelectorAll('#shSheet input, #shSheet textarea').length===1 && document.documentElement.scrollWidth <= window.innerWidth)); await p.fill('#shText', 'Cart race (wasn’t planned)'); await p.click('#shGo'); await p.waitForTimeout(600);
  const jr = await p.evaluate(() => Array.from(document.querySelectorAll('.card h2')).some(h => h.textContent==='Also recorded') && /Cart race/.test(document.getElementById('shBody').textContent));
  check('…log a video that wasn’t planned: it shows under “Also recorded” (and is in the shoot for the editor)', jr && await ev(`return r90Find(__sid).videos.some(v => !v.planned && /Cart race/.test(v.title) && v.rec);`));
  await p.click('#shC [data-shnew]'); await p.waitForTimeout(300);
  await p.fill('#shND', await ev(`return addDays(todayStr(), 3)`)); await p.click('[data-shnc]:nth-child(2)'); await p.waitForTimeout(600);
  const nw = await ev(`const L = r90Shoots().filter(s => s.clientId===state.business.clients[1].id && s.date===addDays(todayStr(), 3)); return L.length;`);
  check('“+” starts a new shoot: pick the client and the day', nw===1 && await p.evaluate(() => /Key Food/.test(document.querySelector('.shh b').textContent)));
  // calendar
  await p.evaluate(() => window.__go('Cal')); await p.waitForTimeout(800);
  const cal = await p.evaluate(() => ({n:document.querySelectorAll('.cd[data-cd]').length, today:!!document.querySelector('.cd.today.sel'), dots:document.querySelectorAll('.cd.today i b').length, list:Array.from(document.querySelectorAll('.ce b')).map(x => x.textContent), month:document.querySelector('.cm-h b').textContent}));
  const days = await ev(`const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();`);
  check('phone Calendar like the iPhone’s: the month, dots on busy days, today picked, its list under it', cal.n===days && cal.today && cal.dots >= 2 && cal.list.slice(0, 2).join('|')==='Call with Key Food|Shoot · Batusha', cal);
  await p.screenshot({path:path.join(OUT, 'phone-r100-cal.png')});
  await p.click('[data-cm="1"]'); await p.waitForTimeout(500);
  const nx = await p.evaluate(() => document.querySelector('.cm-h b').textContent);
  check('…next month / Today', nx!==cal.month, {nx, was:cal.month});
  // client journals
  await p.evaluate(() => window.__go('More')); await p.waitForTimeout(300); await p.click('[data-more="clients"]'); await p.waitForTimeout(800);
  const has = await p.evaluate(() => document.querySelectorAll('[data-cj]').length);
  await p.click('[data-cj]:nth-of-type(1) >> nth=1').catch(async () => { await p.locator('[data-cj]').nth(1).click(); }); await p.waitForTimeout(600);
  const open = await p.evaluate(() => { const x = document.querySelector('.cjx:not(.hide)'); return x ? x.textContent : ''; });
  await p.fill('.cjx:not(.hide) textarea', 'Called, wants 2 more reels'); await p.click('.cjx:not(.hide) [data-cjgo]'); await p.waitForTimeout(700);
  const cj = await ev(`return arr(state.business.clients[1].journal).map(e => e.text);`);
  check('phone: client journals (Clients → Journal): see a client’s entries, add one', has >= 2 && /Old note/.test(open) && cj.indexOf('Called, wants 2 more reels') >= 0, {has, open:open.slice(0, 80), cj});
  await p.screenshot({path:path.join(OUT, 'phone-r100-clients.png')});
  // Op's look on the Mac chats
  await ev(`window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), edTools: async () => ({})}); ui.view='content'; ui.ctTab='studio'; ui.r94Seg='make'; r94Push(r94S().mk, 'op', 'Hey'); r94Push(r94S().mk, 'me', 'Hi'); if(typeof r110Vids==='function') ui.r107T = r94S().mk.id; renderView(); return 1`); await app.waitForTimeout(300);
  const look = await app.evaluate(() => { const o = document.querySelector('.r94-m.is-op'); return o ? getComputedStyle(o, '::before').width : 'none:'+document.querySelectorAll('.r94-m').length+':'+(document.querySelector('.r95c-p') || {}).className; });
  check('Mac: every chat with Op has his orb and the same bubbles (Make, Review, questions, Teach)', look==='26px', look);
  check('no page errors (Mac + phone)', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 100');
})();
