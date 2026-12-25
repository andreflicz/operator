// Shared helpers for the end-to-end checks (Playwright + the sandbox's Chromium).
// Tests run against an instrumented copy of the build that exposes internals as window.__op.
const path = require('path');
const { chromium } = require('playwright');
const fs = require('fs');
function instrument(src, out){
  let s = fs.readFileSync(src,'utf8'); const i = s.lastIndexOf('})();');
  // saves are batched (250 ms) in the app; a test reading localStorage gets them flushed first
  s = s.slice(0,i)+"(function(){ var g = Storage.prototype.getItem, busy = false; Storage.prototype.getItem = function(k){ if(!busy && persistTimer){ busy = true; try{ persistFlush(); }finally{ busy = false; } } return g.call(this, k); }; })();\n"+"window.__op={get state(){return state;}, get ui(){return ui;}, checkAutoLockIn:checkAutoLockIn, pollAppActivity:pollAppActivity, parseActivityLogText:parseActivityLogText, todayStr:todayStr, renderView:renderView, ev:function(code){ return eval(code); }};\n"+s.slice(i);
  fs.writeFileSync(out, s);
}
function ds(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
// the sandbox's Chromium moves between versions: use whichever /opt/pw-browsers/chromium-* is there
function chromePath(){ if(process.env.OP_CHROME) return process.env.OP_CHROME; try{ const d = fs.readdirSync('/opt/pw-browsers').filter(n => /^chromium-\d+$/.test(n)).sort().pop(); for(const sub of ['chrome-linux/chrome', 'chrome-linux64/chrome']){ const f = '/opt/pw-browsers/'+d+'/'+sub; if(fs.existsSync(f)) return f; } }catch(e){} return undefined; }
async function launch(){ return chromium.launch({ executablePath: chromePath(), args: ['--no-sandbox'] }); }
async function newPage(browser, file, seed, clockAt){
  // older suites were written for the card lineup; List became the default in round 11 (r11 checks that)
  seed = Object.assign({}, seed||{}); seed.profile = Object.assign({}, seed.profile||{});
  if(seed.profile.lineupView===undefined) seed.profile.lineupView = 'cards';
  // (round 36: the test buttons only show in test mode; the older suites press them, so it's on here)
  seed.settings = Object.assign({testMode:true}, seed.settings||{});
  const ctx = await browser.newContext({ viewport:{width:1400,height:900} });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if(clockAt) await page.clock.install({ time: clockAt });
  await page.addInitScript((seed) => {
    try{ if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded','1'); }catch(e){ return; }
    Object.keys(seed).forEach(k => localStorage.setItem('opsdash:'+k, JSON.stringify(seed[k])));
  }, seed||{});
  await page.goto('file://'+path.resolve(file)); await page.waitForTimeout(400);
  return page;
}
const results = [];
function check(name, ok, info){ results.push((ok?'PASS ':'FAIL ')+name+(info!==undefined && !ok?'  '+JSON.stringify(info).slice(0, Number(process.env.INFO) || 400):'')); }
function report(){ console.log(results.join('\n')); return results.some(r=>r.startsWith('FAIL')); }
const OUT = require('path').join(__dirname, '.out');
fs.mkdirSync(OUT, {recursive:true});
module.exports = { instrument, ds, launch, newPage, check, report, OUT };
