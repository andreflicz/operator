// Round 115: clients who post their own videos — Send to Drive (Review, Posting, phone), Copy link, client "Posts: They do",
// right-click a finished video for its files.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r115.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r115-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__s = []; window.__o = [];
    const D = '/Users/me/Library/CloudStorage/GoogleDrive-me/My Drive/Batusha Corp Files/Videos';
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}),
      clDriveFind: async (o) => ({ok:true, best:D, root:'/Users/me/Library/CloudStorage/GoogleDrive-me/My Drive', all:[D]}),
      clPickDrive: async (o) => ({path:o.start}),
      clDriveSend: async (o) => { __s.push(o); return {ok:true, path:o.dir+'/Dec-Jan/'+o.name+'.mp4', folder:o.dir+'/Dec-Jan'}; },
      clDriveLink: async (o) => ({ok:true, url:'https://drive.google.com/file/d/ABC123xyz_-/view'}),
      edOpen: (f) => { __o.push('open '+f); return true; }, edReveal: (f) => { __o.push('show '+f); return true; }});
    const c = state.business.clients[0], c2 = state.business.clients[1]; window.__c = c.id;
    const mk = (t, st, cid) => { const j = r94NewJob({title:t, status:st, clientId:cid, dir:'/Volumes/T9/Content/X/Dec 16'}); j.versions = [{v:2, at:Date.now(), video:'/Volumes/T9/Ai editing/X/'+t+'/v2/'+t+' v2.mp4', xml:'/Volumes/T9/Ai editing/X/'+t+'/v2/'+t+' v2.xml', dir:'/x', plan:{title:t, duration:31, post:{caption:'On site every day.', hashtags:['#queens']}, notes:{}}}]; r94S().jobs.push(j); return j; };
    window.__a = mk('Why I am on site', 'review', c.id); window.__b = mk('Signs your bathroom', 'done', c.id); window.__d = mk('Our own reel', 'done', c2 ? c2.id : ''); return 1`);

  // client setting via right-click
  const c1 = await ev(`const before = r85ClientMenu(state.business.clients[0]); ctxExtra('r115Who', __c, 'them'); await new Promise(r => setTimeout(r, 200)); const K = r103Kit(__c);
    return {chips:/Posts[\\s\\S]*We do[\\s\\S]*They do/.test(before), post:K.post, drive:K.drive, menu:/Drive: Batusha Corp Files\\/Videos/.test(r85ClientMenu(state.business.clients[0]))}`);
  check('Right-click a client → Posts: We do / They do; “They do” picks their Drive folder (suggests their Files/Videos)', c1.chips && c1.post==='them' && /Batusha Corp Files\/Videos$/.test(c1.drive) && c1.menu, c1);

  // Review: Send to Drive + Files
  const r1 = await ev(`ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = __a.id; renderView(); await new Promise(r => setTimeout(r, 300)); const h = r94ReviewHtml();
    return {send:/data-action="r115Send" data-id="[^"]+">[^<]*Send to Drive/.test(h), files:h.indexOf('data-action="r115Files"')>=0, done:/r94Approve/.test(h)}`);
  await shot('review');
  check('Review: “Send to Drive” and “Files” next to Done for a client who posts their own', r1.send && r1.files && r1.done, r1);
  const s1 = await ev(`await r115Send(__a); await new Promise(r => setTimeout(r, 1800)); const x = __s[0];
    return {dir:x && x.dir, cap:x && x.caption, name:x && x.name, st:__a.status, drive:__a.drive && __a.drive.folder, url:__a.drive && __a.drive.url, link:/Copy link/.test(r94ReviewHtml ? '' : '')}`);
  check('Send to Drive copies the video into their Drive (month folder) with the caption, and counts as done', /Videos$/.test(s1.dir) && s1.cap==='On site every day.\n\n#queens' && s1.name==='Why I am on site' && s1.st==='done' && /Dec-Jan$/.test(s1.drive), s1);
  check('The Drive link is picked up once Drive has uploaded it', s1.url==='https://drive.google.com/file/d/ABC123xyz_-/view', s1.url);

  // Posting
  const p1 = await ev(`const h = r91ScheduleHtml(); return {sendB:new RegExp('data-action="r115Send" data-id="'+__b.id+'"').test(h), postD:!__d.clientId || new RegExp('data-action="r94PostOpen" data-id="'+__d.id+'"').test(h), sent:/Sent to Drive[\\s\\S]*Why I am on site[\\s\\S]*Batusha Corp Files\\/Videos\\/Dec-Jan[\\s\\S]*In Drive/.test(h), order:h.indexOf('Sent to Drive') < h.indexOf('>Scheduled<')}`);
  // (Round 130: every row says Post and opens the composer, where Drive is a switch; sent videos are under Posted)
  const p1b = await ev(`const h = r91ScheduleHtml(); return {r130:typeof r130Open==='function', postB:new RegExp('data-action="r94PostOpen" data-id="'+__b.id+'"').test(h), posted:/>Posted [\\s\\S]*Why I am on site[\\s\\S]*in Drive/.test(h)}`);
  check('Posting: their ready videos get “Send to Drive” instead of Post; others keep Post; a “Sent to Drive” list', Object.values(p1).every(Boolean) || (p1b.r130 && p1b.postB && p1.postD && p1b.posted), [p1, p1b]);
  await ev(`ui.view = 'content'; ui.ctTab = 'post'; renderView(); return 1`); await app.waitForTimeout(400); await shot('posting');

  // right-click a finished video
  const m1 = await ev(`const el = document.querySelector('[data-r115j="'+__a.id+'"]'); if(!el) return {el:false}; const r = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent('contextmenu', {bubbles:true, cancelable:true, clientX:r.left+20, clientY:r.top+10})); await new Promise(r => setTimeout(r, 150));
    const m = document.getElementById('appCtxMenu'), t = m ? m.textContent : ''; const L = ['Open the video', 'Show the video in Finder', 'Open the XML in Premiere', 'Show the Premiere files', 'Show the raw clips', 'Send to Drive again', 'Copy the Drive link', 'Show it in Drive'];
    ctxExtra('r115Xml', __a.id); ctxExtra('r115Raw', __a.id); ctxClose(); return {el:true, missing:L.filter(x => t.indexOf(x) < 0), o:__o.slice()}`);
  await shot('menu');
  check('Right-click a finished video: open/show the video, the XML in Premiere, the Premiere files, the raw clips, Drive', m1.el && !m1.missing.length && m1.o.some(x => /^open .*v2\.xml$/.test(x)) && m1.o.indexOf('open /Volumes/T9/Content/X/Dec 16') >= 0, m1);

  // phone
  const ph = await ev(`const L = (await r72PhoneCall('postList')).ready; const b = L.find(x => x.id===__b.id); const r = await r72PhoneCall('postDrive', {job:__b.id}); return {drive:b && b.drive, r:r, sent:!!__b.drive}`);
  check('Phone Posting: “Send to Drive” for their videos, and it works from the phone', ph.drive===true && ph.r && ph.r.ok && ph.sent, ph);
  const lg = await ev(`return R108_LOG.mxxyiplkcqqhk && R108_LOG.mxxyiplkcqqhk[1]`);
  check('App updates Check: the Drive note is marked done in 4.46', lg==='4.46', lg);
  check('No page errors', !errs.length, errs.slice(0, 3));
  report(); await b.close();
})();
