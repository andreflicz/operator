// Round 117: Op's questions as cards with options (like Claude): Mac + phone.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r117.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r117-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__sent = []; r94Chat = async function(id, t){ __sent.push([id, t]); r94Push(r94Job(id), 'me', t); };
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false})});
    const c = state.business.clients[0]; const j = r94NewJob({title:'Why I am on site', status:'review', clientId:c.id, dir:'/x'}); j.versions = [{v:2, at:Date.now(), video:'/x/v2.mp4', plan:{title:'Why I am on site', duration:31, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}]; r94S().jobs.push(j); window.__j = j;
    r94Push(j, 'me', 'make it punchier');
    r94Push(j, 'op', 'v2 is ready.\\n- Cut the pause after the intro\\n- Captions bigger\\n\\n? Which line should open it?\\n- The tile line (recommended) — strongest first two seconds\\n- The price — “$15K for a bathroom”\\n- The reveal\\n? Music? (pick any)\\n- Low and chill\\n- Upbeat\\n- No music');
    return 1`);
  const p1 = await ev(`const m = __j.chat[__j.chat.length - 1]; return {text:m.text, n:m.ask && m.ask.items.length, q0:m.ask.items[0].q, o0:m.ask.items[0].opts.map(o => o.l + (o.rec ? '*' : '') + (o.d ? ':' + o.d : '')), multi:m.ask.items[1].multi, o1:m.ask.items[1].opts.length}`);
  check('Op’s “? question” + “- option” lines become questions with options (recommended, descriptions, pick any)', p1.text==='v2 is ready.\n- Cut the pause after the intro\n- Captions bigger' && p1.n===2 && p1.q0==='Which line should open it?' && p1.o0.join('|')==='The tile line*:strongest first two seconds|The price:“$15K for a bathroom”|The reveal' && p1.multi && p1.o1===3, p1);
  const p2 = await ev(`const j = r94NewJob({title:'t'}); r94Push(j, 'op', 'Done, it’s in Review.\\n\\nWant the logo at the end?'); r94Push(j, 'op', 'My plan: open on the tile line.\\n\\n1. How long should it be?\\n2. Which song do you want?');
    const a = j.chat[0], b2 = j.chat[1]; return {a:[a.text, a.ask.items[0].opts.map(o => o.l).join('/')], b:[b2.text, b2.ask.items.map(x => x.q + ':' + x.opts.length)]}`);
  check('Older-style questions too: a yes/no one gets Yes / No, numbered ones get an answer box', p2.a[0]==='Done, it’s in Review.' && p2.a[1]==='Yes/No' && p2.b[0]==='My plan: open on the tile line.' && p2.b[1].join('|')==='How long should it be?:0|Which song do you want?:0', p2);

  // Mac card
  await ev(`ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = __j.id; ui.r107T = __j.id; renderView(); return 1`); await app.waitForTimeout(500);
  const c1 = await ev(`const q = document.querySelector('.r117-q.is-open'); return q ? {opts:q.querySelectorAll('.r117-o').length, rec:/Recommended/.test(q.textContent), ins:q.querySelectorAll('.r117-in').length, send:!!q.querySelector('[data-action="r117Send"]') || !!document.querySelector('.r110-chat .r120-go')} : null`);
  await shot('mac');
  check('Mac chat: each question is a card with numbered options, the recommended one marked, “Something else…”, Send', c1 && c1.opts >= 6 && c1.rec && (c1.ins===2 || c1.opts===8) && c1.send, c1);
  await app.click('.r117-q.is-open .r117-o >> nth=1'); await app.waitForTimeout(150); await app.click('.r117-q.is-open .r117-it:nth-of-type(2) .r117-o >> nth=0'); await app.waitForTimeout(150);
  if(await app.$('.r117-q.is-open [data-action="r119Else"]')){ await app.click('.r117-q.is-open [data-action="r119Else"] >> nth=1'); await app.waitForTimeout(200); }
  await app.fill('.r117-q.is-open [data-r117o$="|1"]', 'Building Tomorrow'); await app.waitForTimeout(100);
  const c2 = await ev(`return {on:document.querySelectorAll('.r117-q.is-open .r117-o.is-on').length}`);
  await app.click((await app.$('.r117-q.is-open [data-action="r117Send"]')) ? '.r117-q.is-open [data-action="r117Send"]' : '.r110-chat .r120-go'); await app.waitForTimeout(400);
  const c3 = await ev(`const m = __j.chat[__j.chat.length - 2]; return {sent:__sent.map(x => x[1]), ans:m.ask && m.ask.ans, open:!!document.querySelector('.r117-q.is-open'), done:!!document.querySelector('.r117-q.is-done .r117-o.is-on') || /The price/.test((document.querySelector('.r125-qd') || {}).textContent || '')}`);
  await shot('mac-answered');
  check('Picking options and typing your own, then Send: one message with every answer; the card shows what you picked', c2.on===2 && (c3.sent[0]==='Which line should open it? The price\nMusic? Low and chill, Building Tomorrow' || c3.sent[0]==='1. The price\n2. Low and chill, Building Tomorrow') && !c3.open && c3.done, {c2, c3});
  await ev(`r94Push(__j, 'op', 'Got it.\\n\\nKeep the logo at the end?'); renderView(); return 1`); await app.waitForTimeout(300);
  await app.click('.r117-q.is-open .r117-o >> nth=0'); await app.waitForTimeout(300);
  if(await app.$('.r110-chat .r120-go') && await ev(`return __sent[__sent.length - 1][1]!=='Yes'`)){ await app.click('.r110-chat .r120-go'); await app.waitForTimeout(300); }
  const c4 = await ev(`return __sent[__sent.length - 1][1]`);
  check('One question: tapping an option sends it right away', c4==='Yes', c4);
  const sy = await ev(`return {ed:/\\? Which line should open it\\?/.test(r111Sys(__j)) && !/numbered and short/.test(r111Sys(__j)), chat:/Questions go at the end of "reply"/.test(r94ChatSys())}`);
  check('Op is taught the question format (editor and chat)', sy.ed && sy.chat, sy);

  // phone
  await ev(`r94Push(__j, 'op', '? Which cover photo?\\n- The tile close-up (recommended)\\n- Vigan on site'); return 1`);
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ calls.push(body.name); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1600);
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500);
  await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(800);
  await p.click('#eSeg [data-es="review"]'); await p.waitForTimeout(700);
  const ph = await p.evaluate(() => ({open:document.querySelectorAll('#eReview [data-qo]').length, done:document.querySelectorAll('#eReview .eqo.on[disabled]').length, rec:/Recommended/.test(document.getElementById('eReview').textContent)}));
  await p.screenshot({path:path.join(OUT, 'r117-phone.png')});
  await p.click('#eReview [data-qo] >> nth=1'); await p.waitForTimeout(800);
  if(calls.indexOf('edAnswer') < 0){ const rs = await p.evaluate(() => { const c = document.querySelector('#eReview .eqc [data-qo]'); const r = c && c.closest('[data-rj]'); return r ? r.getAttribute('data-rj') : ''; }); if(rs){ await p.click('[data-rs="'+rs+'"]'); await p.waitForTimeout(800); } }
  const pa = await ev(`return {sent:__sent[__sent.length - 1][1], ans:__j.chat.filter(m => m.ask).pop().ask.ans}`);
  check('Phone: the same cards (answered ones show the pick); tapping an option answers', ph.open===2 && ph.done >= 1 && ph.rec && pa.sent==='Vigan on site' && calls.indexOf('edAnswer') >= 0, {ph, pa, calls:calls.slice(-4)});
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
