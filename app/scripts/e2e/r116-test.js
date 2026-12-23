// Round 116: shoot doc ↔ clips pairing (what's filmed), Edit it (Mac + phone Videos tab), messages mid-edit go in at once,
// waiting for the internet, Footage: a card's days with one button each.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r116.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r116-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__net = true; window.__dump = []; window.__rev = [];
    const ROOT = '/Volumes/T9/Content/Batusha', DAY = ROOT+'/Dec 16', t0 = new Date('2026-12-16T10:00:00').getTime();
    const W = {
      'C1.MP4':'okay rolling if a contractor tells you your bathroom will take one week you need to ask him one question what happens when we open the wall and find rot because that is where the week turns into three and nobody tells you that up front so ask',
      'C2.MP4':'all right this or that for the first one would you rather do a full gut renovation or a cosmetic refresh i would say the full gut every time because you know what you get behind the walls and then tile or wood floors in a bathroom tile all day',
      'C3.MP4':'people ask me why I am on the job every single day even though I own the company and honestly it is because the details get missed when the owner is not there and my name is on every single one of these houses so I show up',
      'C4.MP4':'yeah hold on let me grab the other battery it is in the truck I think we are good',
      'C5.MP4':'' };
    const F = Object.keys(W).map((n, i) => ({path:DAY+'/'+n, name:n, size:1e8, at:t0 + i*600000, note:''})).concat([{path:DAY+'/B-roll/C9.MP4', name:'B-roll/C9.MP4', size:1e8, at:t0, note:'B-roll: tile'}]);
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), netUp: async () => __net,
      ftDay: async (o) => 'Dec 16', ftFiles: async (o) => o.dir===DAY ? F : [], ftLib: async () => [], ftDirs: async () => ({ok:true, dirs:['Batusha']}), ftSub: async () => ({ok:true}),
      edTranscribe: async (o) => ({ok:true, words:String(W[o.file.split('/').pop()] || '').split(' ').filter(Boolean).map((w) => ({w:w}))}),
      edReveal: (f) => { __rev.push(f); return true; }, edProbe: async () => null, edFrames: async () => [],
      dumpVols: async () => [], dumpStart: async (o) => { __dump.push(o); return {ok:true, dir:o.dest+'/'+o.folder}; },
      ftNew: async (o) => ({files:[{path:'/Volumes/CARD/DCIM/A1.MP4', name:'A1.MP4', size:2e9, at:t0 + 3600000, video:true}, {path:'/Volumes/CARD/DCIM/A2.MP4', name:'A2.MP4', size:2e9, at:t0 + 7200000, video:true}, {path:'/Volumes/CARD/DCIM/B1.MP4', name:'B1.MP4', size:1e9, at:new Date('2026-12-18T15:00:00').getTime(), video:true}]})});
    aiModels = async () => ['claude-sonnet-5-5'];
    window.__asked = 0; aiCall = async (req) => { __asked++; const m = /- (\\w+): Why I.m on site/.exec(req.messages[0].content); return {ok:true, j:{content:[{type:'text', text:JSON.stringify({pairs:[{clip:'C3.MP4', video:m ? m[1] : 'x'}, {clip:'C4.MP4', video:'none'}]})}]}}; };
    const c = state.business.clients[0]; window.__cid = c.id; r103Kit(c.id).dir = ROOT; r105S().root = '/Volumes/T9/Content';
    const G = r99Norm({videos:[{title:'How long does a bathroom really take?', script:['If a contractor tells you your bathroom will take one week, you need to ask him one question.', 'What happens when we open the wall and find rot?']},
      {title:'This or that', type:'game', prompts:['Full gut renovation or a cosmetic refresh?', 'Tile or wood floors in a bathroom?']},
      {title:'Why I’m on site every day', type:'talking'}, {title:'Guess the price', script:['What do you think this cost? Comment your guess.']}]});
    G.ov = {}; G.interview = []; G.broll = []; G.reminders = []; G.ideas = [];
    const s = {id:'s116', clientId:c.id, date:'2026-12-16', videos:[], guide:G}; r90Shoots().push(s); window.__s = s; window.__V = G.videos; persist('business'); return 1`);

  // 1) pairing
  const p1 = await ev(`await r116Pair('s116'); const P = __s.pair, by = P && P.by || {}, V = __V;
    return {dir:P && P.dir, a:(by[V[0].id] || []).map(c => c.n), b:(by[V[1].id] || []).map(c => c.n), c:(by[V[2].id] || []).map(c => c.n + ':' + c.by), d:(by[V[3].id] || []).length, asked:__asked, rec:V.map(v => !!v.rec), st:V.map(v => r116St(__s, v)[0])}`);
  check('Pairs the doc with the day’s clips by what’s said: script lines, game prompts; Op settles the rest', p1.dir==='/Volumes/T9/Content/Batusha/Dec 16' && p1.a.join()==='C1.MP4' && p1.b.join()==='C2.MP4' && p1.c.join()==='C3.MP4:op' && p1.d===0 && p1.asked===1, p1);
  check('It tells what was filmed and what wasn’t (and ticks the filmed ones)', p1.rec.join()==='true,true,true,false' && p1.st[0]==='Filmed · 1 take' && p1.st[3]==='Not filmed', p1);

  // 2) Mac Shoot tab
  const m1 = await ev(`R97.sel = 's116'; R98.v['s116'] = __V[0].id; ui.view = 'content'; ui.ctTab = 'shoot'; renderView(); await new Promise(r => setTimeout(r, 300));
    const h = document.querySelector('.r98s') ? document.querySelector('.r98s').innerHTML : '';
    return {head:/3 of 4 filmed · Dec 16 · 6 clips/.test(h) || /r119-fl"><b>3<small>[/]4/.test(h), chips:(h.match(/class="r116-st is-ok"/g) || []).length, not:/r116-st is-no">Not filmed/.test(h), edit:/data-action="r116Ed" data-id="s116\\|/.test(h), clip:/data-action="r116Clip"[^>]*>[^<]*C1\\.MP4/.test(h.replace(/&#127902;&#65039; /g, ''))}`);
  await shot('shoot');
  check('Shoot tab: “3 of 4 filmed”, each video’s status, its clips and Edit it', m1.head && m1.chips >= 3 && m1.not && m1.edit && m1.clip, m1);
  const rc = await ev(`const el = document.querySelector('.r98-vr[data-r116v]'); if(!el) return {el:false}; const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('contextmenu', {bubbles:true, cancelable:true, clientX:r.left+20, clientY:r.top+10})); await new Promise(r => setTimeout(r, 150)); const m = document.getElementById('appCtxMenu'), t = m ? m.textContent : ''; ctxClose(); return {el:true, t:t}`);
  check('Right-click a doc video: Edit it, Show its clips, Mark filmed, Pair again', rc.el && /Edit it/.test(rc.t) && /Show its clips/.test(rc.t) && /Mark not filmed/.test(rc.t) && /Pair the day/.test(rc.t), rc);

  // 3) Edit it: its own clips
  const e1 = await ev(`const r = r116Edit('s116', __V[0].id, 'Keep it under 30 seconds'); await new Promise(r => setTimeout(r, 200)); const j = r.j;
    const again = r116Edit('s116', __V[0].id);
    return {dir:j.dir, on:j.clips.filter(c => c.on).map(c => c.name).sort().join(), n:j.clips.length, brief:/Its clips \\(matched by what he says in them\\): C1\\.MP4/.test(j.brief) && /Keep it under 30 seconds/.test(j.brief), link:__V[0].job===j.id, st:j.status, again:again.old && again.j===j}`);
  check('Edit it: queued with its own clips on (+ the day’s B-roll), the note, linked to the doc', e1.dir==='/Volumes/T9/Content/Batusha/Dec 16' && e1.on==='B-roll/C9.MP4,C1.MP4' && e1.n===6 && e1.brief && e1.link && e1.st==='queued' && e1.again, e1);

  // 4) phone
  const ph = await ev(`const d = await r72PhoneCall('docVids'), s = d.shoots.find(x => x.id==='s116'); const r = await r72PhoneCall('docEdit', {sid:'s116', vid:__V[1].id, note:'Fast cuts'}); const v1 = __V[1];
    return {s:s && {paired:s.paired, filmed:s.filmed, st:s.vids.map(v => v.st), clips:s.vids[0].clips, lines:s.vids[1].lines.length, job:s.vids[0].job ? 1 : 0}, r:r, job:!!v1.job}`);
  check('Phone Videos: every doc video with what’s filmed, its clips and lines; Edit it from the phone', ph.s && ph.s.paired && ph.s.filmed===3 && ph.s.st[3]==='Not filmed' && ph.s.clips.join()==='C1.MP4' && ph.s.lines===2 && ph.s.job===1 && ph.r.ok && ph.job, ph);

  // 5) messages while Op is making a version
  const t1 = await ev(`const j = r94Job(__V[0].job); j.r109At = Date.now() - 1; R109.run['t116'] = j.id;
    r94Push(j, 'me', 'Use the second take'); r94Push(j, 'me', 'And no music');
    const a = await r109Tool({tool:'nope', job:j.id, args:{}}), b2 = await r109Tool({tool:'nope', job:j.id, args:{}});
    r94Push(j, 'me', 'Bigger captions'); const d = await r109Tool({tool:'deliver', job:j.id, args:{}}); delete R109.run['t116'];
    return {a:/NEW FROM HIM[\\s\\S]*1\\. Use the second take[\\s\\S]*2\\. And no music/.test(a.text), once:!/NEW FROM HIM/.test(b2.text), d:/^Not delivered yet[\\s\\S]*Bigger captions/.test(d.text), late:arr(j.chat).some(m => m.who==='me' && m.at > j.r109At), stage:j.stage}`);
  check('Messages sent while Op works go into that version, all together, before it delivers (not again after)', t1.a && t1.once && t1.d && !t1.late && /Op got your message/.test(t1.stage), t1);

  // 6) no internet
  const n1 = await ev(`__net = false; const j = r94NewJob({title:'Offline one', status:'queued', clientId:__cid, dir:'/x'}); r94S().jobs.push(j); const p = r94Run(j).catch(e => 'threw ' + e.message);
    await new Promise(r => setTimeout(r, 400)); const st = j.stage; j.cancel = true; window.dispatchEvent(new Event('online')); const out = await p; j.cancel = false; j.drop = true;
    __net = true; const f = r94NewJob({title:'Cut off', status:'failed', err:'getaddrinfo ENOTFOUND api.anthropic.com', clientId:__cid, dir:'/x'}); r94S().jobs.push(f); const n = await r116Revive();
    return {st:st, out:out, n:n, f:f.status, said:/internet’s back/.test(arr(f.chat).slice(-1)[0].text)}`);
  check('No internet: the edit waits (“Waiting for internet”), and ones the internet cut off go again when it’s back', /Waiting for internet/.test(n1.st) && /Stopped/.test(n1.out) && n1.n===1 && n1.f==='queued' && n1.said, n1);

  // 7) Footage: a card's days, one button each
  const f1 = await ev(`R107.seen = {'/Volumes/CARD':1}; await r107Look(['/Volumes/CARD'], true); ui.view = 'content'; ui.ctTab = 'footage'; renderView(); await new Promise(r => setTimeout(r, 300));
    const h = document.querySelector('.r116-in') ? document.querySelector('.r116-in').outerHTML : ''; const C = R116.cards['/Volumes/CARD'];
    return {days:C && C.G.length, all:/Bring in (all|[0-9]+ of [0-9]+)/.test(h), rows:(h.match(/data-action="r11[69]Bring"/g) || []).length, cid:C && C.G[0].cid, doc:/has a shoot doc/.test(h)}`);
  await shot('footage');
  check('Footage: a plugged-in card shows its days, whose they are (from the shoot), Bring in / Bring in all', f1.days===2 && f1.all && f1.rows===2 && f1.cid===await ev('return __cid') && f1.doc, f1);
  const f2 = await ev(`await ACTIONS.r116Bring(null, null, encodeURIComponent('/Volumes/CARD')+'|0'); await new Promise(r => setTimeout(r, 600)); const d = __dump[0]; return d ? {dest:d.dest, folder:d.folder, n:d.files.length} : null`);
  check('One click copies that day into the client’s folder (their Dec 16)', f2 && f2.dest==='/Volumes/T9/Content/Batusha' && /^Dec 16(\/Card A)?$/.test(f2.folder)   /* Round 121: Client → Date → Card */ && f2.n===2, f2);

  // phone page: Edit → Videos
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ calls.push(body.name+' '+JSON.stringify(body.args || {})); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})).then(function(v){ return JSON.parse(JSON.stringify(v == null ? null : v)); }); })()`), body); out = {ok:true, out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1600);
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500);
  await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(700);
  await p.click('#eSeg [data-es="vids"]'); await p.waitForTimeout(700);
  const pv = await p.evaluate(() => ({rows:document.querySelectorAll('#eVids .dvr').length, head:(document.querySelector('#eVids .dvs') || {}).textContent, chips:Array.from(document.querySelectorAll('#eVids .dst')).map(x => x.textContent), chat:document.getElementById('eChat').classList.contains('hide')}));
  await p.click('#eVids .dvr >> nth=3'); await p.waitForTimeout(200);
  await p.fill('#eVids textarea[data-dvn]', 'Price reveal at the end'); await p.screenshot({path:path.join(OUT, 'r116-phone.png')});
  await p.click('#eVids [data-dve]'); await p.waitForTimeout(900);
  const pe = await ev(`const v = __V[3], j = v.job && r94Job(v.job); return j ? {t:j.title, note:/Price reveal at the end/.test(j.brief)} : null`);
  check('Phone: Edit → Videos lists the doc’s videos with what’s filmed; open one, add a note, Edit it', pv.rows===4 && /3 of 4 filmed/.test(pv.head) && pv.chips.indexOf('Not filmed') >= 0 && pv.chat && pe && pe.t==='Guess the price' && pe.note, {pv, pe, calls:calls.slice(-3)});
  check('No phone page errors', !perr.length, perr.slice(0, 3));

  const lg = await ev(`return [R108_LOG.mxy0z16q0oz3z && R108_LOG.mxy0z16q0oz3z[1], R108_LOG.mxy114282yqst && R108_LOG.mxy114282yqst[1]].join()`);
  check('App updates Check: the two notes are marked done in 4.47', lg==='4.47,4.47', lg);
  check('No page errors', !errs.length, errs.slice(0, 3));
  report(); await b.close();
})();
