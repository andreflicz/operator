// Round 89b — Op retries blips, waits longer, notifies with a Check button.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r89b.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const browser = await launch(); const page = await newPage(browser, FILE, {profile:{name:'A'}});
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => page.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await page.waitForTimeout(1500);
  // fake the raw call: busy twice, then fine
  const a = await ev(`let n = 0; const oldF = fetchWithin; window.fetch = async function(){ throw new Error('x'); };
    fetchWithin = async function(u){ if(/ai\\/chat/.test(u)){ n++; return n < 3 ? {ok:false, status:529, json:async()=>({error:{type:'overloaded_error', message:'Overloaded'}})} : {ok:true, status:200, json:async()=>({content:[{type:'text', text:'hi'}]})}; } return oldF.apply(this, arguments); };
    AI.helperV = 20; const res = await aiCall({model:'claude-haiku-5-5', max_tokens:10, messages:[{role:'user', content:'hi'}]}); fetchWithin = oldF; return {ok:res.ok, n:n};`.replace(/^/, 'return (async()=>{ ').concat(' })()'));
  check('a busy blip is retried quietly and Op answers', a.ok && a.n===3, a);
  const b = await ev(`const toasts = []; const st = showToast; showToast = function(t, o){ toasts.push({t:String(t), a:o && o.actionAction}); }; delete state.profile.r89bBadAt;
    const l = aiErrLine({ok:false, status:0, j:{error:{message:'that took too long'}}, timedOut:true}); showToast = st;
    return {l:l, t:toasts[0] || null, feed:!!(state.profile.r89bBadAt)};`);
  check('when it still fails: a plain line, a notification and a Check button', /too long/.test(b.l) && b.t && b.t.a==='r89bOpCheck' && b.feed, b);
  const c = await ev(`const l = aiErrLine({ok:false, status:401, j:{error:{message:'invalid x-api-key'}}}); return l;`);
  check('a bad key still says to paste a new key (R70 notification)', /key/i.test(c), c);
  const u = await ev(`const n = OP_TOOLS.map(t => t.name); return {dup:n.filter((x, i) => n.indexOf(x)!==i), reset:n.indexOf('rough_day_reset') >= 0};`);
  check('every Op tool name is unique (the “tool name” error)', !u.dup.length && u.reset, u);
  const d = await ev(`let sent = null; const oldF = fetchWithin; fetchWithin = async function(u){ if(/ai\\/chat/.test(u)){ sent = JSON.parse(decodeURIComponent(u.split('b=')[1].replace(/(..)/g, '%$1'))); return {ok:true, status:200, json:async()=>({content:[{type:'text', text:'ok'}]})}; } return oldF.apply(this, arguments); };
    await aiCall({model:'claude-haiku-5-5', max_tokens:5, tools:[{name:'a', input_schema:{type:'object'}}, {name:'a', input_schema:{type:'object'}}], messages:[{role:'user', content:'hi'}]}); fetchWithin = oldF; return sent ? sent.tools.length : -1;`.replace(/^/, 'return (async()=>{ ').concat(' })()'));
  check('a request never goes out with a repeated tool name', d===1, d);
  check('no page errors', !errs.length, errs);
  await browser.close(); report('Round 89b');
})();
