// Round 89 — no line under Reset on Today; a moment + 3-2-1 before breathing; New Year 26th–2nd; plain sidebar; Social tab row.
// Run: node scripts/e2e/r89-test.js dist/command-center-2.html
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const SRC = process.argv[2] || 'dist/command-center-2.html';
const FILE = path.join(OUT, 'r89.html');
instrument(SRC, FILE);
(async () => {
  const browser = await launch();
  const page = await newPage(browser, FILE, {profile:{name:'Andre'}});
  await page.setViewportSize({width:1440, height:900});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);

  const tr = await ev(`state.profile.r87Remind = {text:'Keep going', date:todayStr()}; ui.view='today'; renderView(); return {line:!!document.querySelector('#viewRoot .r87-tr'), pill:!!document.querySelector('.r87-tp')};`);
  check('Today: Reset with no line of text under it', !tr.line && tr.pill, tr);

  const a = await ev(`ACTIONS.r86Reset(); return new Promise(r => setTimeout(() => r({t:document.getElementById('r87BreathT').textContent, ph:document.querySelector('#r87Calm .r87-orb').dataset.ph || ''}), 600));`);
  const b = await ev(`return new Promise(r => setTimeout(() => r({t:document.getElementById('r87BreathT').textContent, n:document.querySelector('#r87Calm .r88-cnt').textContent, ph:document.querySelector('#r87Calm .r87-orb').dataset.ph || ''}), 2400));`);
  const c = await ev(`return new Promise(r => setTimeout(() => r({t:document.getElementById('r87BreathT').textContent, ph:document.querySelector('#r87Calm .r87-orb').dataset.ph || ''}), 3200));`);
  check('Reset: a moment first (“Get comfortable.”), then 3 · 2 · 1, then the breathing starts', a.t==='Get comfortable.' && !a.ph && /Starting in/.test(b.t) && /[123]/.test(b.n) && !b.ph && c.t==='Breathe in' && c.ph==='in', {a, b, c});
  await ev(`r87CalmClose(false); return 1`); await page.waitForTimeout(800);

  const ny = await ev(`return [holToday('2026-12-25'), holToday('2026-12-26'), holToday('2026-12-31'), holToday('2027-01-02'), holToday('2027-01-03')];`);
  check('New Year look from Dec 26 to Jan 2 (Christmas through the 25th)', ny[0]==='christmas' && ny[1]==='newyear' && ny[2]==='newyear' && ny[3]==='newyear' && ny[4]===null, ny);

  await page.click('#sidebarNav .nav-item[data-view="business"]'); await page.waitForTimeout(400);
  const sb = await ev(`const nav = document.getElementById('sidebarNav'); return {f:nav.classList.contains('r88-sbf'), list:!!nav.querySelector('.r88-sbt'), vis:Array.from(nav.querySelectorAll(':scope > .nav-item')).filter(x => x.getBoundingClientRect().height > 4).length, gear:!!nav.querySelector('.r88-gear'), view:ui.view};`);
  check('Sidebar stays a plain list when you open a section (gear still top left)', !sb.f && !sb.list && sb.vis >= 5 && sb.gear && sb.view==='business', sb);

  const so = await ev(`ui.view='convos'; renderView(); const row = document.querySelector('#viewRoot .tabs.sx-tabs'); const tabs = row ? Array.from(row.querySelectorAll(':scope > .tab')).map(t => t.textContent.trim()) : [];
    const all = !!(row && row.querySelector('.r87-all')); const p = row.querySelector('.tab[data-id="posts"]'); p.click(); return {tabs:tabs, all:all, tab:ui.socTab, focus:!!(ui.r87TF && ui.r87TF.convos)};`);
  check('Social has the same tab row as the other pages (☰ + picked tab slides)', /^Overview\|Posts\|Messages\|Ads(\|AI Editor\|(Schedule|Posting))?$/.test(so.tabs.join('|'))/* R91: + AI Editor, Schedule */ && so.all && so.tab==='posts' && so.focus, so);

  const ob = await ev(`ACTIONS.r82Orbit(); return new Promise(r => setTimeout(() => { const b = document.querySelector('.r82o-btns [data-action="r82OrbPage"]'); const vis = b ? getComputedStyle(b).display!=='none' : false; try{ r82OrbitClose(); }catch(e){} r({vis:vis}); }, 600));`);
  check('Focus orbit: no Focus page button (✕ does it)', !ob.vis, ob);
  check('no page errors', !errs.length, errs);
  await browser.close();
  report('Round 89');
})();
