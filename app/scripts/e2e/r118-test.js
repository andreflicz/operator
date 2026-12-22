// Round 118: Facebook + Instagram post through Meta Business Manager (Zernio only for TikTok / YouTube). Mac page + phone.
// (the main-process module has its own test: r118-meta-test.js)
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r118.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Vigan Remodeling'; seed.business.clients[1].business = 'Kosta Roofing';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r118-'+n+'.png')});
  await app.waitForTimeout(1500);
  // a stand-in for the Mac app: no Meta key until one is saved
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__c = []; window.__key = '';
    const rec = (n, r) => async function(){ __c.push([n].concat([].slice.call(arguments))); return typeof r==='function' ? r.apply(null, arguments) : r; };
    const ACC = [{_id:'meta:fb:p1', platform:'facebook', displayName:'Vigan Remodeling', username:'', profileName:'Vigan Remodeling', provider:'meta', canPost:true}, {_id:'meta:ig:ig1', platform:'instagram', displayName:'Vigan Remodeling', username:'viganremodeling', profileName:'Vigan Remodeling', provider:'meta', canPost:true},
      {_id:'meta:fb:p2', platform:'facebook', displayName:'Kosta Roofing', username:'', profileName:'Kosta Roofing', provider:'meta', canPost:true}, {_id:'z1', platform:'tiktok', displayName:'Vigan Remodeling', username:'viganremodelingtt', provider:'zernio'}];
    window.__get = {};
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}),
      znAccounts: async () => __key ? {ok:true, accounts:ACC, meta:{key:true, ok:true, who:'Batusha Poster', error:'', viewOnly:['Old Client']}, zernio:{ok:true}} : {ok:false, status:401, error:'no posting key', meta:{key:false}},
      mtKey: rec('key', (t) => t==='EAAgoodkey0000000000000000000000000' ? (__key = t, {ok:true, who:'Batusha Poster', accounts:ACC.slice(0, 3)}) : {ok:false, error:'The Meta key stopped working (expired or removed).'}),
      mtForget: rec('forget', () => { __key = ''; return {ok:true}; }), mtAccounts: rec('acc', {ok:true}), mtDue: async () => window.__due || [],
      mtRetry: rec('retry', (id, at) => ({ok:true, id:id, status:'scheduled'})),
      znPost: rec('post', (o) => ({ok:true, id:'mt_abc', status:o.publishNow ? 'posting' : 'scheduled', platforms:[], mac:[]})),
      znGet: rec('get', (id) => window.__get[id] || {ok:true, status:'scheduled', platforms:[]}), znDelete: rec('del', {ok:true}),
      znTest: rec('test', {ok:true, steps:[{t:'Meta key works (Batusha Poster)', ok:true}]}), edPickFile: async () => ({path:'/Volumes/T9/x.mp4'}), onZnChanged: function(){}, onZnProgress: function(){}});
    R93.zn = null; ui.view = 'convos'; ui.socTab = 'schedule'; renderView(); return 1`);
  await app.waitForTimeout(700);
  const s1 = await ev(`const c = document.querySelector('.r118'); return c ? {t:c.innerText, input:!!document.getElementById('r118Key'), zernio:/Zernio/.test(document.querySelector('#viewRoot').innerText)} : null`);
  check('No key: Posting shows “Connect Meta Business Manager” with a key box (no Zernio warning)', s1 && /Connect Meta Business Manager/.test(s1.t) && s1.input && !s1.zernio, s1);
  await app.click('[data-action="r118How"]'); await app.waitForTimeout(200);
  const s2 = await ev(`return Array.from(document.querySelectorAll('.r118-steps li b')).map(x => x.textContent)`); await shot('connect');
  check('The 5 steps to get a system user key', s2.join('|')==='Make the app|Make a system user|Give it the clients|Make the key|Paste it here', s2);
  await app.fill('#r118Key', 'EAAbad0000000000000000000000000000'); await app.click('[data-action="r118Save"]'); await app.waitForTimeout(400);
  const s3 = await ev(`return {err:(document.querySelector('.r118-err') || {}).textContent, val:document.getElementById('r118Key').value}`);
  check('A bad key: Meta’s reason shows, the key stays in the box', /stopped working/.test(s3.err || '') && s3.val==='EAAbad0000000000000000000000000000', s3);
  await app.fill('#r118Key', 'EAAgoodkey0000000000000000000000000'); await app.click('[data-action="r118Save"]'); await app.waitForTimeout(600);
  await ev(`window.__due = [{id:'mt_x', at:Date.now() + 3*3600000, title:'Tile'}]; await r118Due(); renderView(); return 1`); await app.waitForTimeout(300);
  const s4 = await ev(`const c = document.querySelector('.r118'); return {t:c.innerText, key:!!document.getElementById('r118Key'), accs:R93.zn.accounts.length}`); await shot('connected');
  check('Connected: “Meta · Batusha Poster · 2 Pages · 1 Instagram”, view-only Pages named, the Mac’s own Instagram posts noted', /Meta · Batusha Poster/.test(s4.t) && /2 Pages · 1 Instagram/.test(s4.t) && /View only.*Old Client/.test(s4.t) && /Your Mac posts 1 Instagram post itself/.test(s4.t) && !s4.key && s4.accs===4, s4);

  // the Post sheet: the client's Meta Page + Instagram picked by name; Later + Instagram → the Mac note
  const cid = await ev(`return state.business.clients[0].id`);
  await ev(`r94PostOpen(null); ui.r94P.clientId = ${JSON.stringify(cid)}; ui.r94P.file = '/Volumes/T9/x.mp4'; ui.r94P.title = 'Tile'; ui.r94P.accs = r94AccsFor(${JSON.stringify(cid)}).mine.map(x => x.id); addSheetRefresh('r94Post'); return 1`); await app.waitForTimeout(400);
  const p1 = await ev(`return {accs:ui.r94P.accs.slice().sort(), chips:Array.from(document.querySelectorAll('.r93-accs button')).map(x => x.textContent.trim()), z:/Zernio/.test(document.querySelector('.as-sheet, .r94-ps') ? document.body.innerText : '')}`);
  check('Post sheet: the client’s own Page, Instagram and TikTok are picked by name; no “Zernio” words', p1.accs.join()==='meta:fb:p1,meta:ig:ig1,z1' && p1.chips.length===3 && !p1.z, p1);
  await app.click('[data-action="r94When"][data-id="later"]'); await app.waitForTimeout(300);
  const p2 = await ev(`return (document.querySelector('.r94-ps .r118-due') || {}).textContent || ''`); await shot('sheet-later');
  check('Later with Instagram picked: “your Mac posts it at that time”', /your Mac posts it at that time/.test(p2), p2);
  await ev(`const d = document.getElementById('r94PD'); d.value = addDays(todayStr(), 2); document.getElementById('r94PT').value = '18:00'; return 1`);
  await app.click('[data-action="r94PostGo"]'); await app.waitForTimeout(600);
  const p3 = await ev(`const c = __c.find(x => x[0]==='post'), p = r91S().posts[r91S().posts.length - 1]; return {o:c && c[1], p:p && {zId:p.zId, st:p.status, z:p.zStatus}, toast:(document.querySelector('.toast:last-child') || document.querySelector('.toast') || {}).textContent}`);
  check('Schedule sends every picked account with the time; the post is kept with its Meta id', p3.o && p3.o.platforms.length===3 && !p3.o.publishNow && p3.o.scheduledFor===(await ev(`return addDays(todayStr(), 2)`))+'T18:00:00' && p3.p.zId==='mt_abc' && p3.p.st==='scheduled', p3);
  check('The toast says Facebook is on Meta and the Mac posts the Instagram one', /Facebook is on Meta/.test(p3.toast || '') && /Mac posts the Instagram/.test(p3.toast || ''), p3.toast);

  // status: missed → badge + Post now / New time; posting stays out of “Posted”
  await ev(`const p = r91S().posts[r91S().posts.length - 1]; p.date = todayStr(); p.time = '00:01'; __get['mt_abc'] = {ok:true, status:'missed', platforms:[{platform:'instagram', status:'missed', errorMessage:'The Mac was off or asleep at Tue 6:00 PM.'}, {platform:'facebook', status:'published', platformPostUrl:'https://www.facebook.com/reel/1'}]}; await r93ZnStatus(true); renderView(); return 1`); await app.waitForTimeout(300);
  const m1 = await ev(`const p = r91S().posts[r91S().posts.length - 1]; const row = document.querySelector('[data-action="r118Now"]'); return {st:p.zStatus, err:p.zError, url:p.zUrl, badge:row && row.parentElement.querySelector('.r93-zs').textContent, time:!!document.querySelector('[data-action="r118Time"]')}`); await shot('missed');
  check('Missed: “Missed” badge, why, Post now + New time; the Facebook link kept', m1.st==='missed' && m1.badge==='Missed' && /Instagram: The Mac was off/.test(m1.err) && m1.url==='https://www.facebook.com/reel/1' && m1.time, m1);
  await ev(`uiConfirm = async function(a, fn){ if(typeof fn==='function') await fn(); return true; }; return 1`);
  await app.click('[data-action="r118Now"]'); await app.waitForTimeout(300);
  const m2 = await ev(`const r = __c.filter(x => x[0]==='retry').pop(), p = r91S().posts[r91S().posts.length - 1]; return {r:r && r.slice(1), st:p.zStatus, badge:(document.querySelector('[data-action="r91PostDel"][data-id="'+p.id+'"]') || {parentElement:null}).parentElement.querySelector('.r93-zs').textContent}`);
  check('Post now: asks the Mac to post it now; the row says “Posting…”', m2.r && m2.r[0]==='mt_abc' && m2.r[1]===null && m2.st==='posting' && m2.badge==='Posting…', m2);
  await ev(`__get['mt_abc'] = {ok:true, status:'published', platforms:[{platform:'instagram', status:'published', platformPostUrl:'https://www.instagram.com/reel/9/'}]}; await r93ZnStatus(true); return 1`);
  const m3 = await ev(`const p = r91S().posts[r91S().posts.length - 1]; return {st:p.status, z:p.zStatus}`);
  check('When Meta says published, it moves to Posted', m3.st==='posted' && m3.z==='published', m3);
  // New time
  await ev(`r91S().posts.push({id:'pp2', title:'Roof', caption:'', file:'/x.mp4', plats:['ig'], accs:['meta:ig:ig1'], date:todayStr(), time:'00:02', clientId:null, status:'scheduled', zId:'mt_def', zStatus:'missed', zUrl:''}); renderView(); return 1`); await app.waitForTimeout(200);
  await app.click('[data-action="r118Time"][data-id="pp2"]'); await app.waitForTimeout(300);
  await ev(`document.getElementById('r118D').value = addDays(todayStr(), 1); document.getElementById('r118T').value = '09:30'; return 1`);
  await app.click('[data-action="r118TimeGo"]'); await app.waitForTimeout(300);
  const t1 = await ev(`const r = __c.filter(x => x[0]==='retry').pop(), p = r91Post('pp2'); return {id:r[1], at:r[2], want:new Date(addDays(todayStr(), 1)+'T09:30').getTime(), p:[p.date, p.time, p.zStatus]}`);
  check('New time: rescheduled on the Mac at that time', t1.id==='mt_def' && t1.at===t1.want && t1.p[1]==='09:30' && t1.p[2]==='scheduled', t1);
  // cancel a scheduled Meta post
  await ev(`r91S().posts.push({id:'pp3', title:'Cancel', caption:'', file:'/x.mp4', plats:['fb'], accs:['meta:fb:p1'], date:addDays(todayStr(), 3), time:'10:00', status:'scheduled', zId:'mt_ghi', zStatus:'scheduled'}); renderView(); return 1`);
  await ev(`ACTIONS.r91PostDel(null, null, 'pp3'); return 1`); await app.waitForTimeout(300);
  const c1 = await ev(`return {del:__c.filter(x => x[0]==='del').map(x => x[1]), gone:!r91Post('pp3')}`);
  check('Removing a scheduled post cancels it on Meta', c1.del.indexOf('mt_ghi') >= 0 && c1.gone, c1);
  // test posting uses one Page + one Instagram
  await ev(`R106.zt = null; await ACTIONS.r106Test(); return 1`); await app.waitForTimeout(200);
  const z1 = await ev(`const t = __c.filter(x => x[0]==='test').pop(); return t && t[1].platforms.map(x => x.accountId)`);
  check('Test posting: one Facebook Page + one Instagram through Meta', z1 && z1.join()==='meta:fb:p1,meta:ig:ig1', z1);
  // forget
  await ev(`ACTIONS.r118Forget(); return 1`); await app.waitForTimeout(500);
  check('Change key: forgets it and shows the connect card again', await ev(`return __c.some(x => x[0]==='forget') && !!document.getElementById('r118Key')`));
  await ev(`__key = 'EAAgoodkey0000000000000000000000000'; await r93ZnLoad(true); return 1`);

  // phone: Missed shows with Post now; no Zernio words
  await ev(`r91S().posts.push({id:'pp4', title:'Missed one', caption:'', file:'/x.mp4', plats:['ig'], accs:['meta:ig:ig1'], date:todayStr(), time:'23:58', status:'scheduled', zId:'mt_jkl', zStatus:'missed', zError:'Instagram: The Mac was asleep.'}); __get['mt_jkl'] = {ok:true, status:'missed', platforms:[{platform:'instagram', errorMessage:'The Mac was asleep.'}]}; return 1`);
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
  await p.click('#cSeg [data-cs="post"]'); await p.waitForTimeout(900);
  const f1 = await p.evaluate(() => ({t:document.getElementById('cPost').innerText, btn:document.querySelectorAll('#cPost [data-prt]').length}));
  await p.screenshot({path:path.join(OUT, 'r118-phone.png')});
  check('Phone Post list: “Missed” with the reason and a Post now button', /Missed one/.test(f1.t) && /Missed/.test(f1.t) && /The Mac was asleep/.test(f1.t) && f1.btn===1, f1);
  p.on('dialog', (d) => d.accept());
  await p.click('#cPost [data-prt]'); await p.waitForTimeout(800);
  const f2 = await ev(`return __c.filter(x => x[0]==='retry').map(x => x[1])`);
  check('Phone Post now → the Mac posts it', calls.indexOf('postRetry') >= 0 && f2.indexOf('mt_jkl') >= 0, {calls:calls.slice(-3), f2});
  check('No Zernio words left on the phone page', !/Zernio/.test(html));
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
