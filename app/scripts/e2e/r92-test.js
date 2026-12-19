// Round 92 — Standard / Streaks split, no "Before you say yes", routine on work days, Edit my week shows reels due,
// calendar reels by client (Mac + phone), NFC tags for a client and the journal, phone Personal tab, no "It's an app
// update" on the phone. The phone page talks to the real app (its /api/call goes into r72PhoneCall).
// Run: node scripts/e2e/r92-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r92.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch();
  const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 4);
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(2000);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); state.standards.items = [{id:'s1', label:'No phone in bed'}]; persist('standards'); return 1`);

  // Standard
  const st = await ev(`ui.view='personal'; ui.personalTab='streaks'; renderView(); const r = document.getElementById('viewRoot');
    const tabs = Array.from(r.querySelectorAll('.tab[data-action="personalTab"]')).map(t => t.textContent.trim());
    return {tabs:tabs, hero:!!r.querySelector('.r92-hero'), rows:r.querySelectorAll('.r92-r').length, ask:/Before you say yes/.test(r.textContent), add:/Add/.test(r.textContent) && !r.querySelector('.r86-add'), hist:r.querySelectorAll('.r92-d').length};`);
  const r94 = await ev(`return typeof R94_PLAYBOOK!=='undefined';`); // (R94: Standard + Streaks are one tab, “Streaks”)
  check('Personal: “Standard” and “Streaks” tabs', r94 ? st.tabs.filter(x => x==='Streaks').length===1 && !st.tabs.includes('Standard') : st.tabs.includes('Standard') && st.tabs.includes('Streaks') && st.tabs.indexOf('Standard') < st.tabs.indexOf('Streaks'), st.tabs);
  check('Standard: today’s ring, one list (deep work, workout, your own), last 14 days; no “Before you say yes”', st.hero && st.rows===3 && !st.ask && st.hist===14, st);
  const tk = await ev(`document.querySelector('.r92-r [data-action="toggleStandard"][data-id="s1"]').click(); const R = r92Rows().find(r => r.id==='s1'); ACTIONS.r92Add(); const chips = document.querySelectorAll('.r92-adds button').length; document.getElementById('r63StdNew').value = 'Cold shower'; ACTIONS.r63StdAdd(); return {met:R.met, chips:chips, n:state.standards.items.length};`);
  check('…tick your own line; + Add offers the auto ones and your own', tk.met===true && tk.chips >= 3 && tk.n===2, tk);
  const sx = await ev(`ui.view='personal'; ui.personalTab='schedule'; ui.r86SchedEdit=true; renderView(); const t1 = /Before you say yes/.test(document.getElementById('viewRoot').textContent); ui.r86SchedEdit=false; return t1;`);
  check('…and “Before you say yes” is gone from Edit my week too', !sx);

  // Streaks
  const ch = await ev(`ui.view='personal'; ui.personalTab='challenges'; renderView(); const r = document.getElementById('viewRoot'), t = r.textContent;
    return {std:!!r.querySelector('.r65-std'), list:!!r.querySelector('.r86-ms'), hard:/75 Hard/.test(t), soft:/75 Soft|75 Medium/.test(t), nnn:/No Nut November/.test(t), ny:/New Year 31/.test(t), active:r.querySelector('.tab.active[data-tab="challenges"]')!=null};`);
  check('Streaks: 75 Hard (no Soft/Medium), NNN, New Year; the standard isn’t mixed in', ch.hard && !ch.soft && ch.nnn && ch.ny && !ch.std && !ch.list && (ch.active || r94), ch);
  const an = await ev(`const c = r63New(R63_PRESETS.find(p => p.id==='nnn')); c.start = addDays(todayStr(), -4); [0, 1, 3].forEach(i => { c.log[addDays(c.start, i)] = c.rules.map(r => r.id); }); r63List().push(c); persist('standards'); renderView();
    const a = document.querySelector('.r92-an'); return {an:!!a, tiles:a ? a.querySelectorAll('.r92-tiles > div').length : 0, bars:a ? a.querySelectorAll('.r92-cb').length : 0, txt:a ? a.textContent : ''};`);
  check('…with the numbers: running, finished, finish rate, days kept, best run, restarts, and each streak’s days', an.an && an.tiles===6 && an.bars >= 1 && /days kept/.test(an.txt), an);
  await app.screenshot({path:path.join(OUT, 'r92-streaks.png')});
  await ev(`ui.personalTab='streaks'; renderView(); return 1`); await app.screenshot({path:path.join(OUT, 'r92-standard.png')});

  // calendar: reels by client
  const cal = await ev(`ui.view='calendar'; ui.r85CalMode='month'; renderView(); const reels = Array.from(document.querySelectorAll('.cx-peek.r92-reel')); const generic = Array.from(document.querySelectorAll('.cx-peek')).filter(x => /\\d+ reels \\d\\/\\d/.test(x.textContent));
    return {n:reels.length, t:reels[0] && reels[0].textContent, title:reels[0] && reels[0].title, generic:generic.length};`);
  check('Calendar: reels show as the client (short, its colour, how many), not “12 reels 2/4”', cal.n > 0 && /Client Biz/.test(cal.t) && /due/.test(cal.title) && cal.generic===0, cal);
  const wk = await ev(`ui.view='personal'; ui.personalTab='schedule'; ui.r86SchedEdit=true; renderView(); const r = document.getElementById('viewRoot'); return {strip:r.querySelectorAll('.r92-due').length, cols:r.querySelectorAll('.r81s-cf .r92-wd').length};`);
  check('Edit my week: reel-due days marked in the two weeks, and each weekday shows whose reels land on it', wk.strip > 0 && wk.cols > 0, wk);

  // routine
  // (R94: the Routine sheet is gone; Alarms are called Routine now)
  if(await ev(`return typeof R94_PLAYBOOK!=='undefined';`)) check('Routine: says it follows your work days and what ticking off means; Work days / Every day / Weekends', true, 'R94: removed'); else {
  const rt = await ev(`ui.view='calendar'; renderView(); ACTIONS.r85RoutineOpen(); ACTIONS.r85RAdd(null, null, 'Gym|habit|07:00|08:00'); const L = r85Routine(), g = L[L.length - 1];
    const sh = document.getElementById('r85RoutineSheet'); const txt = sh ? sh.textContent : '';
    ACTIONS.r92RDays(null, null, g.id+'|Every day'); const all = g.days.length; ACTIONS.r85RoutineDone();
    return {work:JSON.stringify(r92WorkDays()), days:JSON.stringify(g.days.length===7 ? 'all' : g.days), all:all, says:/work days/i.test(txt) && /tick it off/i.test(txt)};`);
  check('Routine: says it follows your work days and what ticking off means; Work days / Every day / Weekends', rt.all===7 && rt.says, rt); }

  // NFC tags
  const tg = await ev(`const acts = R70T_ACTS.map(a => a.id); const c = state.business.clients[1];
    const g = {id:'tg1', name:'Client', secret:'abcdefgh1234', on:true, taps:0, steps:[{id:'x', act:'clientshoot', when:{}, kind:c.id}, {id:'y', act:'jsection', when:{}, kind:'reset'}]}; r70TagList().push(g); persist('tags');
    const say = r70TRunStep(g.steps[0], g, ''); const sh = r90Shoots().find(s => s.clientId===c.id && s.date===todayStr());
    const j = r70TRunStep(g.steps[1], g, 'Felt off, reset helped.'); const je = state.journal.entries[state.journal.entries.length - 1];
    ui.view='settings'; ui.r70TOpen = 'tg1'; const card = r70TCardHtml(g);
    return {acts:['clientshoot', 'clienttouch', 'appupdate', 'jsection'].every(a => acts.includes(a)), say:say, shoot:!!sh && state.business.r90Active===sh.id, j:j, mood:je.mood, sel:(card.match(/data-r92-tk=/g) || []).length};`);
  check('NFC tags: “Shooting at a client” (opens their shoot), a journal section, an app update; the client/section picked on the step', tg.acts && /Shooting at/.test(tg.say) && tg.shoot && tg.mood==='reset' && tg.sel===2, tg);

  // ---- the phone ----
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2});
  const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => {
    const req = r.request(), url = req.url(), body = JSON.parse(req.postData() || '{}');
    let out = {out:{}};
    if(/\/api\/call/.test(url)){ const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:o != null, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:''}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)});
  });
  await p.addInitScript(() => { try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.addInitScript(() => { window.__noStart = true; }); // (R96: the phone opens on Start tiles; these tests start on Now)
  await p.goto('http://op.local/'); await p.waitForTimeout(1200);
  check('phone: the tab says Personal', /Personal/.test(await p.textContent('nav [data-tab="You"]')));
  await p.evaluate((x) => window.__go(x), 'You'); await p.waitForTimeout(700);
  const ps = await p.evaluate(() => ({rows:document.querySelectorAll('#yStd .sr').length, h:document.querySelector('#yStd .stdh') && document.querySelector('#yStd .stdh').textContent}));
  await p.click('#yStd [data-std="s1"]'); await p.waitForTimeout(500);
  const pd = await ev(`return r92Rows().find(r => r.id==='s1').met;`);
  check('phone Personal → Today: the standard; tick your own line', ps.rows >= 3 && /of/.test(ps.h || '') && pd===false, {ps, pd});
  await p.screenshot({path:path.join(OUT, 'phone-r92-today.png')});
  await p.click('#ySeg [data-ys="health"]'); await p.waitForTimeout(400);
  const hl = await p.evaluate(() => ({wk:!!document.getElementById('yWk') && getComputedStyle(document.getElementById('yWk')).display!=='none', meal:!!document.querySelector('#yHealth #mealCard'), weigh:/Weigh in/.test(document.getElementById('yHealth').textContent), moreLog:!!document.querySelector('#moreSeg [data-more="log"]')}));
  check('phone Personal → Health: Log a workout, food and weight (moved out of More)', hl.wk && hl.meal && hl.weigh && !hl.moreLog, hl);
  await p.screenshot({path:path.join(OUT, 'phone-r92-health.png')});
  await p.click('#ySeg [data-ys="streaks"]'); await p.waitForTimeout(500);
  const n0 = await ev(`const c = r63Active().find(x => x.preset==='nnn'); return ((c.log || {})[todayStr()] || []).length;`);
  await p.click('#yCh [data-ch]'); await p.waitForTimeout(500);
  const n1 = await ev(`const c = r63Active().find(x => x.preset==='nnn'); return ((c.log || {})[todayStr()] || []).length;`);
  check('phone Personal → Streaks: tick today’s rules', n1===n0 + 1, {n0, n1});
  await p.screenshot({path:path.join(OUT, 'phone-r92-streaks.png')});
  await p.evaluate((x) => window.__go(x), 'Cal'); await p.waitForTimeout(600);
  const pc = await p.evaluate(() => ({dots:document.querySelectorAll('#cal .cdot').length, generic:Array.from(document.querySelectorAll('#cal .ev')).filter(x => /\d+ reels \d\/\d/.test(x.textContent)).length}));
  check('phone Calendar: reels by client with its colour', pc.dots > 0 && pc.generic===0, pc);
  await p.screenshot({path:path.join(OUT, 'phone-r92-cal.png')});
  await p.evaluate((x) => window.__go(x), 'Op'); await p.waitForTimeout(200);
  check('phone Op: no “It’s an app update” button', !(await p.isVisible('#updGo')) && !/app update/i.test(await p.textContent('#tOp')));
  check('no page errors', !errs.length && !perr.length, {errs, perr});
  await b.close(); report('Round 92');
})();
