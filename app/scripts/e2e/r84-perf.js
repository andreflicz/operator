// Timings with a heavy, lived-in amount of data (scripts/e2e/heavy-seed.js): open each page, open the journal and
// Op, type in the journal, and startup. Run against two builds to compare:
//   node scripts/e2e/r84-perf.js dist/command-center-2.html [/tmp/op-base-XXXX.html]
const path = require('path');
const { instrument, launch, newPage, OUT } = require('./common');
async function measure(src, tag){
  const FILE = path.join(OUT, 'perf-'+tag+'.html'); instrument(src, FILE);
  const b = await launch(); const out = {};
  const p = await newPage(b, FILE, require('./heavy-seed')()); await p.setViewportSize({width:1440, height:860});
  await p.waitForFunction(() => document.querySelector('#viewRoot') && document.querySelector('#viewRoot').children.length > 0, {timeout:30000});
  out.startup = await p.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd));
  await p.waitForTimeout(2500);
  const ev = (c) => p.evaluate((c) => window.__op.ev(c), `(function(){ ${c} })()`);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);
  const t = async (code, n) => { const r = []; for(let i = 0; i < (n || 4); i++) r.push(await ev(`const a = performance.now(); ${code}; document.body.offsetHeight; return new Promise(res=>requestAnimationFrame(()=>setTimeout(()=>res(performance.now()-a), 0)));`)); r.sort((a, b) => a - b); return Math.round(r[Math.floor(r.length/2)]); };
  for(const v of ['today', 'focus', 'business', 'social', 'calendar', 'personal']) out[v] = await t(`ui.view='${v}'; renderView()`);
  out.journal = await t(`ui.view='personal'; ui.personalTab='journal'; renderView()`);
  out.op = await t(`opfOpen(); if(ACTIONS.opfClose) ACTIONS.opfClose();`);
  await ev(`ui.view='personal'; ui.personalTab='journal'; renderView(); return 1`); await p.focus('#journalPageText');
  const s = 'the shoot went really well today and I got everything I needed';
  const a = Date.now(); await p.keyboard.type(s, {delay:0}); out.typing = Math.round((Date.now() - a)/s.length*10)/10;
  await b.close(); return out;
}
(async () => {
  const A = process.argv[2] || 'dist/command-center-2.html', B = process.argv[3];
  const now = await measure(A, 'now'), base = B ? await measure(B, 'base') : null;
  const label = {startup:'Startup (ms)', today:'Today', focus:'Focus', business:'Business', social:'Social', calendar:'Calendar', personal:'Personal', journal:'Journal page', op:'Op opens', typing:'Typing, per key (ms)'};
  Object.keys(label).forEach((k) => console.log(label[k].padEnd(24)+(base ? String(base[k]).padStart(8)+'  →' : '')+String(now[k]).padStart(8)));
})();
