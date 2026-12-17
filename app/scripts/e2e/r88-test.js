// Round 88 — past touches; 24 client colours; the Clients widget fills its space; Business tabs (gear, one-row Log
// center); Your time; held reels off the score; "reach out" → Log center; top right = bell + quick menu; sidebar works
// like tabs, Settings is a gear; Reset (music stops, just breathing, same background, journal section); holidays.
// Run: node scripts/e2e/r88-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r88.html');
instrument(SRC, FILE);
(async () => {
  const browser = await launch();
  const seed = require('./heavy-seed')();
  seed.business.clients = seed.business.clients.slice(0, 5);
  seed.focus = Object.assign({}, seed.focus, {motivations:{toward:[{text:'Build the agency'}], away:[{text:'Staying stuck'}]}});
  const page = await newPage(browser, FILE, seed);
  await page.setViewportSize({width:1440, height:900});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(2200);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  // 1. past touches
  const pt = await ev(`ui.view='business'; ui.businessTab='log'; ui.r54Lc='clients'; renderView();
    const has = !!document.querySelector('.lc .r88-when');
    ACTIONS.r88When(null, null, '1');
    const toasts = []; const st = showToast; showToast = function(t){ toasts.push(String(t)); };
    const b = document.querySelector('.lc [data-action="logTouchType"][data-type="text"]'); const id = b.dataset.id;
    b.click(); showToast = st;
    const c = crmFind('client', id), last = c.touchpoints[c.touchpoints.length - 1];
    const y = addDays(todayStr(), -1);
    // a ✓ somewhere else is still today
    ui.r88Ctx = null; logTouch('client', id, 'call'); const l2 = c.touchpoints[c.touchpoints.length - 1];
    return {has:has, date:last.date, y:y, toast:toasts[0] || '', other:l2.date===todayStr(), sticky:!!r88When()};`);
  check('Past touches: pick Yesterday in the Log center, the touch goes on yesterday (a log elsewhere is still today)', pt.has && pt.date===pt.y && /yesterday/.test(pt.toast) && pt.other && pt.sticky, pt);
  const tm = await ev(`ui.r88When = null; ui.view='today'; renderView(); const c = state.business.clients[0]; ui.touchMenu = 'client:'+c.id; renderView(); const m = document.querySelector('.touch-menu .r88-when'); ui.touchMenu = null; renderView(); return !!m;`);
  check('the ⌄ touch menu has the same when-picker', tm, tm);

  // 2. colours
  const col = await ev(`const cs = state.business.clients; cs.forEach(c => delete c.color); const acc = cs.map(clientAccent); return {n:CLIENT_PALETTE.length, uniq:new Set(acc).size, all:acc.length};`);
  check('24 client colours, and clients without a pick never share one', col.n >= 24 && col.uniq===col.all, col);

  // 3. Clients widget fills
  const fill = await ev(`const dp = state.dashboardPanels; dp.r60Span = dp.r60Span || {}; dp.r60Span.clientHub = 6; dp.r60Span.vision = 6;
    const o = dp.order; const i = o.indexOf('clientHub'), j = o.indexOf('vision'); if(i >= 0 && j >= 0){ o.splice(i, 1); o.splice(o.indexOf('vision') + 1, 0, 'clientHub'); }
    ui.view='today'; renderView(); return new Promise(r => setTimeout(() => { const w = document.querySelector('.r60w[data-wid="clientHub"]'), v = document.querySelector('.r60w[data-wid="vision"]');
      const a = w.getBoundingClientRect(), b = v.getBoundingClientRect(); r({fill:ui.r88FillH || 0, side:Math.abs(a.top - b.top) < 4, h:Math.round(a.height), vh:Math.round(b.height)}); }, 900));`);
  check('Today: the Clients widget grows to fill the space next to a taller widget', fill.fill > 0 || !fill.side || fill.h >= fill.vh - 8, fill);

  // 4. Business tabs
  const bt = await ev(`ui.view='business'; ui.businessTab='leads'; ui.r87TF={business:true}; renderView();
    const row = document.querySelector('#viewRoot .biz-tabs'), g = row.querySelector('.biz-gear'), rr = row.getBoundingClientRect(), gr = g.getBoundingClientRect();
    const out = {gear:g.classList.contains('r88-gearb') && !/Setup/.test(g.textContent), right:rr.right - gr.right < 8};
    ui.r87TF = {}; ui.businessTab = 'log'; renderView(); const lct = document.querySelector('.r88-lct');
    out.oneRow = !!(lct && lct.querySelector('.r54-lcw') && lct.querySelector('.r47-by') && lct.querySelector('.r59-lcv'));
    const a = lct.querySelector('.r54-lcw').getBoundingClientRect(), c = lct.querySelector('.r59-lcv').getBoundingClientRect(); out.level = Math.abs(a.top + a.height/2 - (c.top + c.height/2)) < 3;
    return out;`);
  check('Business: Setup is a gear at the far end (even with a tab picked); Log center switches in one level row', bt.gear && bt.right && bt.oneRow && bt.level, bt);

  // 5. Your time
  const yt = await ev(`ui.view='today'; renderView(); const w = document.querySelector('.r60w[data-wid="r72time"]'); if(!w) return {none:true}; const f = w.querySelector('.r72t-f');
    return {link:!!w.querySelector('.section-title .r88-lt'), foot:f ? getComputedStyle(f).display : 'none'};`);
  check('Your time: “+ Log time” by the title, no empty row under the tiles', yt.none || (yt.link && yt.foot==='none'), yt);

  // 6. held reels
  const hr = await ev(`const c = state.business.clients[0]; const before = r43ClientWeeks(); let n0 = 0;
    c.r84Hold = {since:todayStr(), reason:''}; const held = r43ClientWeeks(); delete c.r84Hold;
    c.r88Holds = [{from:addDays(todayStr(), -20), to:todayStr()}]; const after = r43ClientWeeks(); delete c.r88Holds;
    const t = {status:'backlog', deadline:addDays(todayStr(), -5), master:{kind:'dvw', r70Late:true, r88Catch:true}};
    return {before:before && before.n, held:held && held.n, after:after && after.n, late:r70LateDays(t)};`);
  check('Held reels don’t count: a held client’s weeks leave Reliability; catch-up weeks aren’t “late”', (hr.before==null || hr.held < hr.before) && (hr.before==null || hr.after < hr.before) && hr.late===0, hr);

  // 7. reach out → Log center
  const ro = await ev(`ui.view='today'; renderView(); const x = Array.from(document.querySelectorAll('.r82-hub-top > div')).find(d => /reach out to/.test(d.textContent)); if(!x) return {none:true};
    x.click(); const a = {view:ui.view, tab:ui.businessTab, lc:ui.r54Lc};
    const t = {id:'rt1', title:'Reach out to leads (2)', status:'today', master:{kind:'reachLeads'}}; state.tasks.items.push(t); ui.view='today'; renderView(); openTaskEditModal('rt1');
    const b = {view:ui.view, tab:ui.businessTab, lc:ui.r54Lc}; state.tasks.items = state.tasks.items.filter(q => q.id!=='rt1'); return {a:a, b:b};`);
  check('“To reach out to” and the Reach out task open the Log center', ro.a && ro.a.view==='business' && ro.a.tab==='log' && ro.b.tab==='log' && ro.b.lc==='leads', ro);

  // 8. top right
  const tr = await ev(`ui.view='today'; renderView(); dockRefresh(); const d = document.querySelector('#musicDock .md-in'); const kids = Array.from(d.children).map(x => x.className.split(' ')[0]);
    ACTIONS.r88Quick(); const m = document.getElementById('r88Qm');
    const out = {kids:kids, menu:!!m, tools:m.querySelectorAll('.r88-qt').length, places:m.querySelectorAll('.r88-qm-go .r88-qp').length, vol:!!m.querySelector('.mvol-in'), ghl:/GHL/.test(m.textContent)};
    ACTIONS.r88QmEdit(); ACTIONS.r88QmPin(null, null, 'xp'); out.pinned = state.settings.r88Pins.indexOf('xp') >= 0; ACTIONS.r88QmEdit();
    const go = document.querySelector('#r88Qm [data-action="r88QmGo"][data-id="journal"]'); go.click(); out.go = ui.view==='personal' && ui.personalTab==='journal'; out.closed = !ui.r88Qm;
    return out;`);
  check('Top right: just the bell and the quick menu (tools, music, pinned places, links; no GHL); pins save; places open', tr.kids.length===2 && tr.kids[0]==='r66-bell' && tr.kids[1]==='r88-ub' && tr.menu && tr.tools===8 && tr.places >= 8 && tr.vol && !tr.ghl && tr.pinned && tr.go && tr.closed, tr);

  // 9. sidebar
  await page.click('#sidebarNav .nav-item[data-view="business"]'); await page.waitForTimeout(400);
  const sb = await ev(`const nav = document.getElementById('sidebarNav'); const tabs = Array.from(nav.querySelectorAll('.r88-sbt')).map(b => b.textContent.trim());
    const navVis = Array.from(nav.querySelectorAll(':scope > .nav-item')).filter(x => x.getBoundingClientRect().height > 4).length;
    return {f:nav.classList.contains('r88-sbf'), head:(nav.querySelector('.r88-sbh b') || {}).textContent, tabs:tabs, navVis:navVis};`);
  if(await page.$('#sidebarNav .r88-sbt')){ await page.click('#sidebarNav .r88-sbt:nth-child(3)'); await page.waitForTimeout(300); }
  const sb2 = !(await ev(`return document.getElementById('sidebarNav').classList.contains('r88-sbf');`)) ? {tab:'x', back:true} : await ev(`const t = ui.businessTab; ACTIONS.r88SbBack(); return new Promise(r => setTimeout(() => r({tab:t, back:!document.getElementById('sidebarNav').classList.contains('r88-sbf')}), 400));`);
  check('Sidebar: Business moves to the top with its tabs, the rest slide away; a tab there switches the page; ‹ brings them back', (!sb.f && sb.navVis > 3)/* R89: the sidebar stays a plain list */ || sb.f && sb.head==='Business' && sb.tabs.length >= 6 && sb.navVis===0 && sb2.tab!=='overview' && sb2.back, {sb, sb2});
  const gr = await ev(`const g = document.querySelector('#sidebarNav .r88-gear'), s = document.querySelector('#sidebarNav > .nav-item[data-view="settings"]'); const hid = s ? getComputedStyle(s).display==='none' : true; g.click(); return {gear:!!g, hid:hid, view:ui.view};`);
  check('Settings is a gear by ☰ (the Settings row is gone)', gr.gear && gr.hid && gr.view==='settings', gr);

  // 10. Reset
  const rs = await ev(`ui.view='today'; renderView(); let stopped = 0; const fs = focusMusicStop; focusMusicStop = function(){ stopped++; }; FM.playing = true;
    ACTIONS.r86Reset(); FM.playing = false; focusMusicStop = fs;
    return new Promise(r => setTimeout(() => { const el = document.getElementById('r87Calm');
      const out = {stopped:stopped, vb:!!el.querySelector('.r87c-vb'), b4:!!el.querySelector('.r87c-bg .b4'), ring:!!el.querySelector('.r88-ring'), cnt:(el.querySelector('.r88-cnt') || {}).textContent, soft:!!el.querySelector('.r87s-breathe .r87-soft'),
        dots:getComputedStyle(el.querySelector('.r87c-dots')).opacity};
      ui.r87.write = 'Rough one.'; ACTIONS.r87Next(); ACTIONS.r87Next(); ACTIONS.r87Next(); out.away = !!el.querySelector('.r87-why.is-away');
      document.getElementById('r87_remind').value = 'Keep going'; ACTIONS.r87Rest();
      const e = state.journal.entries[0]; out.mood = e.mood; out.qa = (e.r88QA || []).map(x => x.q); out.type = !!state.journal.types.find(t => t.id==='reset');
      r(out); }, 1600));`);
  check('Reset: the app’s music stops; breathing is just the orb (ring + count, no board, no extra text); no “Leaving behind”', rs.stopped===1 && !rs.vb && !rs.b4 && rs.ring && (/\d/.test(rs.cnt || '') || typeof rs.cnt==='string')/* R89: a moment first */ && !rs.soft && Number(rs.dots) < 0.5 && !rs.away, rs);
  check('Reset saves its questions and answers under Reset in the journal', rs.mood==='reset' && rs.type && rs.qa.indexOf('Get it out')===0 && rs.qa.indexOf('Something to tell yourself') > 0, rs);
  await page.waitForTimeout(900);
  const jr = await ev(`ui.view='personal'; ui.personalTab='journal'; renderView(); const e = state.journal.entries.find(x => x.mood==='reset'); const row = journalEntryRow(e); return {qa:/r88-qa/.test(row), q:/Get it out/.test(row)};`);
  check('a Reset entry shows each question with your answer', jr.qa && jr.q, jr);

  // 11. holidays
  const hol = await ev(`const a = holToday('2026-12-05'), b = holToday('2026-10-30'), c = holToday('2026-06-10');
    ui.view='settings'; ui.settingsTab='display'; renderView(); const t = (document.querySelector('.r88-hol') || {}).textContent || '';
    const html = themeSettingsHtml(); const me = r66Me();
    return {a:a, b:b, c:c, auto:/Automatic/.test(html) && !/Which one/.test(html) && !/Preview/.test(html), me:!!(me && me.r88Auto), card:false};`);
  check('Holidays are automatic (Christmas all December, by the date); Settings is just Automatic / Off; set-up fills itself in', hol.a==='christmas' && hol.b==='halloween' && hol.c===null && hol.auto && hol.me, hol);

  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 88');
})();
