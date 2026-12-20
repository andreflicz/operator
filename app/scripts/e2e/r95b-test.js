// Round 95.1 — ntfy from the Mac app with the reason when it fails; the phone tells you why.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r95b.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const app = await newPage(b, FILE, require('./heavy-seed')());
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(function(){ ${code} })()`);
  await app.waitForTimeout(1500);
  const r = await ev(`window.__sent = []; window.__res = {ok:false, status:429, error:'limit'};
    window.operatorApp = Object.assign(window.operatorApp || {}, {ntfySend: async (o) => { __sent.push(o); return __res; }});
    const N = r83Ntfy(); N.on = true; r83NtfyTopic();
    return Promise.resolve(r72PhoneCall('ntfyTest', {})).then(n => ({sent:n.sent, why:n.why, n:__sent.length, topic:__sent[0] && __sent[0].topic}));`);
  check('ntfy goes out from the Mac app (not the page), and the phone test says why it failed (daily limit)', r.sent===false && /free daily limit/.test(r.why) && r.n===1 && r.topic, r);
  const r2 = await ev(`__res = {ok:false, status:0, error:'dns'}; return Promise.resolve(r72PhoneCall('ntfyTest', {})).then(n => n.why);`);
  check('…no internet / blocked: says so', /can’t find ntfy\.sh/.test(r2), r2);
  const r3 = await ev(`__res = {ok:true, status:200}; return Promise.resolve(r72PhoneCall('ntfyTest', {})).then(n => ({sent:n.sent, why:n.why || ''}));`);
  check('…and when it works: sent', r3.sent===true && !r3.why, r3);
  // ---- Content (Mac): Shoot · Studio · Post · Algorithm; Studio's Make · Queue · Review on the right ----
  await app.setViewportSize({width:1440, height:900});
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); return 1`);
  await app.click('#sidebarNav [data-view="content"]'); await app.waitForTimeout(500);
  const ct = await ev(`const r = document.getElementById('viewRoot'), row = r.querySelector('.tabs'), subs = row.querySelector('.r95c-subr') || row.querySelector('.r87-subs'); /* R96.1: own right-side slot, all tabs visible */ const rr = row.getBoundingClientRect(), sr = subs.getBoundingClientRect();
    return {title:r.querySelector('.view-title').textContent, tabs:Array.from(row.querySelectorAll(':scope > .tab')).map(x => x.textContent.trim()), subs:Array.from(subs.querySelectorAll('button')).map(x => x.textContent.trim()), right:rr.right - sr.right < 4, fab:(document.getElementById('fabAdd') || {}).textContent};`);
  check('Mac: a Content section like the phone: Shoot · Studio · Post · Algorithm, with Make · Queue · Review on the right of the tab row', ct.title==='Content' && /^Shoot,Studio,Post,Algorithm(,Assets)?$/.test(ct.tabs.join()) && ct.subs.join()==='Make,Queue,Review' && ct.right && /Post/.test(ct.fab), ct);
  const mv = await ev(`ui.view='convos'; ui.socTab='overview'; renderView(); const soc = Array.from(document.querySelectorAll('#viewRoot .tabs > .tab')).map(x => x.textContent.trim()); ui.view='business'; ui.businessTab='overview'; renderView(); const biz = Array.from(document.querySelectorAll('#viewRoot .tabs > .tab')).map(x => x.textContent.trim());
    ui.view='business'; ui.businessTab='shoots'; renderView(); const went = ui.view+'/'+ui.ctTab; return {soc, biz, went};`);
  check('…Social is Overview · Posts · Messages · Ads, Business has no Shoots; old links land in Content', mv.soc.join()==='Overview,Posts,Messages,Ads' && !mv.biz.some(x => /Shoots/.test(x)) && mv.went==='content/shoot', mv);
  await app.screenshot({path:path.join(OUT, 'r95c-content.png')});
  const al = await ev(`const a = r72PhoneAlarms(); r72PhoneCall('alarm', {which:'meal:lunch', on:true}); return {names:a.meals.map(m => m.name).join(), on:r87Meals().lunch.on};`);
  check('phone Routine: every alarm (Breakfast, Lunch, Dinner too), and they toggle', /Breakfast,Lunch,Dinner$/.test(al.names) && al.on===true, al);
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 95.1');
})();
