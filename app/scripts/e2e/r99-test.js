// Round 99 — AI through Claude Code (your plan), shoot docs in any layout (the Vigan doc), teleprompter, phone tabs.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r99.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Batusha Corp'; seed.business.clients[1].business = 'Key Food';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  const J = fs.readFileSync(path.join(__dirname, 'r99-vigan.json'), 'utf8');
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.__cc = []; window.__tp = [];
    window.operatorApp = Object.assign(window.operatorApp || {}, {ccStatus: async () => ({found:true, version:'2.1.353 (Claude Code)'}), ccTest: async () => ({ok:true, text:'OK'}),
      ccCall: async (req) => { window.__cc.push(req); return {ok:true, status:200, cc:true, j:{content:[{type:'text', text:window.__ccNext || 'Hi'}], stop_reason:'end_turn'}}; },
      tpShare: async (o) => { window.__tp.push(o); return {ok:true}; }, edStatus: async () => ({ready:false})});
    R99.cc = null; return 1`);
  // 1) AI through Claude Code
  const ai = await ev(`return aiCall({model:'claude-sonnet-5-5', max_tokens:100, messages:[{role:'user', content:'hi'}]}).then(r => ({ok:r.ok, text:aiText(r.j), n:__cc.length, key:AI.hasKey}));`);
  check('Op’s AI goes through Claude Code on your Mac (your Claude plan), not the API', ai.ok && ai.text==='Hi' && ai.n===1 && ai.key===true, ai);
  const miss = await ev(`window.operatorApp.ccStatus = async () => ({found:false}); R99.cc = null; return aiCall({model:'x', messages:[{role:'user', content:'hi'}]}).then(r => ({ok:r.ok, line:aiErrLine(r)}));`);
  check('…if Claude Code isn’t on the Mac, Op says so plainly (no silent API spend)', !miss.ok && /Claude Code isn’t on this Mac/.test(miss.line), miss);
  await ev(`window.operatorApp.ccStatus = async () => ({found:true, version:'2.1.353 (Claude Code)'}); R99.cc = null; ui.view='settings'; renderView(); return 1`);
  const lim = await ev(`return aiErrLine({cc:true, j:{error:{message:'Claude AI usage limit reached|1766300000'}}});`);
  check('…plan limit and sign-in problems read plainly', /plan’s limit/.test(lim), lim);
  const card = await ev(`return r99AiCardHtml();`); await ev(`return r99CC(true).then(() => 1)`);
  const card2 = await ev(`return r99AiCardHtml();`);
  check('Settings → Op: “Your Claude plan / API key”, with Claude Code found + Test it', /Your Claude plan/.test(card2) && /&#10003; Claude Code 2\.1\.353/.test(card2) && /Test it/.test(card2), card2.slice(0, 300));
  // 2) the Vigan doc
  await ev(`window.__ccNext = ${JSON.stringify(J)}; const s = r90Shoot(state.business.clients[0].id, addDays(todayStr(), 2), true); R97.sel = s.id; ui.view='content'; ui.ctTab='shoot'; renderView(); return 1`);
  await app.waitForTimeout(300);
  await ev(`return r97Import(r90Find(R97.sel), '', 'JVBERi0xLjQK').then(() => { renderView(); return 1; })`); await app.waitForTimeout(400);
  const req = await ev(`const q = __cc[__cc.length - 1]; return {pdf:q.messages[0].content.some(c => c.type==='document'), ask:/Tables become prompts/.test(q.messages[0].content[0].text)};`);
  const g = await ev(`const G = r90Find(R97.sel).guide; return {n:G.videos.length, secs:[...new Set(G.videos.map(v => v.section))], p:G.videos[0].prompts.length, tell:G.videos[0].tell, script:G.videos[3].script.length, before:!!G.videos[3].before, iv:G.interview[0].qs.length, br:G.broll.length, rem:G.reminders.length, kinds:r90Find(R97.sel).videos.map(v => v.kind).join()};`);
  check('Your Vigan doc (a PDF, any layout) is read: games with their questions, scripts with their lines, ads as one video, interview, B-roll, reminders', req.pdf && req.ask && g.n===5 && g.secs.join('|')==='Fun content|Customer question scripts|Ads' && g.p===2 && /Quick/.test(g.tell) && g.script===2 && g.before && g.iv===2 && g.br===2 && g.rem===2, {req, g});
  const ui1 = await ev(`return {secs:Array.from(document.querySelectorAll('.r106-tabs [data-action="r106Sec"]')).map(x => x.firstChild.textContent.trim()), q:document.querySelectorAll('.r99-p').length, tell:!!document.querySelector('.r99-tell'), tp:!!document.querySelector('[data-action="r99Tp"]')};`);
  check('Shoot: videos grouped by section; the line to tell him, each question with what to expect, ticked off', ui1.secs.join('|')==='Fun content|Customer question scripts|Ads' && ui1.q===2 && ui1.tell && ui1.tp, ui1);
  await app.click('.r99-p .r97-ck'); await app.waitForTimeout(200);
  check('…tick a question', await ev(`return r90Find(R97.sel).guide.videos[0].prompts[0].done===true && !!document.querySelector('.r99-p.is-done');`));
  await app.screenshot({path:path.join(OUT, 'r99-shoot.png')});
  const txt = await ev(`return r97Text(r90Find(R97.sel).guide);`);
  await ev(`window.__ccNext = 'x'; return r97Import(r90Find(R97.sel), ${JSON.stringify(txt)}).then(() => 1)`); await app.waitForTimeout(200);
  const rt = await ev(`const G = r90Find(R97.sel).guide; return {p:G.videos[0].prompts.length, done:G.videos[0].prompts[0].done, x:G.videos[0].prompts[0].x, sec:G.videos[4].section, tell:G.videos[0].tell, before:!!G.videos[3].before, links:G.videos[2].links.length, cc:__cc.length};`);
  check('“Edit the doc” as text keeps the questions (and ticks), sections, tell lines, before-you-roll, links', rt.p===2 && rt.done && /survives kids/.test(rt.x) && rt.sec==='Ads' && /Quick/.test(rt.tell) && rt.before && rt.links===1, rt);
  // 3) teleprompter
  const tt = await ev(`const s = r90Find(R97.sel); return r99TeleText(s.id, '');`);
  check('Teleprompter text: every script in order, title then its lines (no numbers)', /^WHAT \$15K GETS YOU IN A BATHROOM\n\nFifteen thousand/.test(tt) && /AD: HOOKS/.test(tt) && /AD: CTA/.test(tt) && !/This or that/i.test(tt), tt.slice(0, 120));
  await app.click('[data-action="r99Tp"]'); await app.waitForTimeout(300);
  await app.click('.r99-tr >> nth=0 >> [data-action="r99TpDrop"]'); await app.waitForTimeout(200);
  check('Mac: Teleprompter sheet: all scripts or one, Copy / Save / AirDrop', await ev(`return __tp.length===1 && __tp[0].share===true && /Batusha Corp teleprompter/.test(__tp[0].name) && /AD: HOOKS/.test(__tp[0].text) && document.querySelectorAll('.r99-tr').length===3;`));
  await app.screenshot({path:path.join(OUT, 'r99-tp.png')});
  // 4) phone
  await ev(`addSheetClose('r99Tp'); r90Shoot(state.business.clients[1].id, addDays(todayStr(), 5), true); r90Save(); return 1`);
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
  const chips = await p.evaluate(() => Array.from(document.querySelectorAll('#shC [data-shs]')).map(b => b.textContent.trim()));
  const kf = await ev(`const L = r90Shoots().filter(s => s.clientId===state.business.clients[1].id); return {n:L.length, d:L[0].date===addDays(todayStr(), 5)};`);
  await p.click('#shC [data-shs]:nth-child(1)'); await p.waitForTimeout(700);
  const head = await p.evaluate(() => document.querySelector('.shh em') && document.querySelector('.shh em').textContent);
  // (since R100 a shoot only gets a tab once it has something in it: Key Food's empty one doesn't)
  check('phone: shoot tabs show the real date and open that shoot (no new “Today” shoot)', /Batusha Corp/.test(chips[0]) && !/Today/.test(chips.join()) && !/Key Food/.test(chips.join()) && kf.n===1 && kf.d && !/Today/.test(head || ''), {chips, kf, head});
  const G0 = await p.evaluate(() => { const o = {before:false, ref:false, q:0}, L = Array.from(document.querySelectorAll('[data-gsec]')).map(b => b.getAttribute('data-gsec')).filter(k => !/^(B-roll|Interview|Ideas)$/.test(k)); L.forEach(k => { document.querySelector('[data-gsec="'+k+'"]').click(); o.before = o.before || !!document.querySelector('.gbefore'); o.ref = o.ref || !!document.querySelector('.gref a'); o.q += document.querySelectorAll('.gq').length; }); document.querySelector('[data-gsec="'+L[0]+'"]').click(); o.sec = L.length; return o; });
  const pg = await p.evaluate((G0) => ({sec:G0.sec, q:G0.q, tell:!!document.querySelector('.gtell'), tp:!!document.querySelector('.gtp [data-tp]'), edit:document.querySelectorAll('[data-gedit]').length, before:G0.before, ref:G0.ref}), G0);
  check('phone Shoot: sections, reference link, the line to tell him, questions to tick, before-you-roll, teleprompter; no edit buttons', pg.sec===3 && pg.q===4 && pg.tell && pg.tp && pg.edit===0 && pg.before && pg.ref, pg);
  await p.click('.gq:nth-of-type(1) [data-gk], .gq [data-gk] >> nth=1'); await p.waitForTimeout(500);
  check('phone: tick a question (lands on the Mac)', await ev(`return r90Find(R97.sel).guide.videos[0].prompts[1].done===true;`));
  const tpr = await p.evaluate(() => window.__op_tp = true);
  await p.screenshot({path:path.join(OUT, 'phone-r99-shoot.png'), fullPage:true});
  const tpt = await ev(`return r72PhoneCall('tpText', {shootId:R97.sel, vid:''});`);
  check('phone teleprompter: share all scripts (file for AirDrop / your teleprompter app) or a link', /AD: HOOKS/.test(tpt.text) && /teleprompter/.test(tpt.name), tpt.name);
  check('no page errors (Mac + phone)', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 99');
})();
