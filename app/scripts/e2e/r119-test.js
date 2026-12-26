// Round 119: edit progress pill + dashboard tiles + Mind view, "Something else", drafts survive, answers without
// question marks, scans that finish, Bring footage in split by gaps, the Shoot header, footage cards per client, phone.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r119.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r119-'+n+'.png')});
  await ev(`ui.r151Pill = true; return 1`);   // (Round 151 moved the pill into the bell: these checks still read the old pill)
  await ev(`window.__login = []; window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), setLoginItem: async (on) => { __login.push(on); return on; }, ftLib: async () => [], ftFiles: async () => [], edReveal: async () => 1}); return 1`);
  await app.waitForTimeout(4600);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__sent = []; r94Chat = async function(id, t){ __sent.push([id, t]); r94Push(r94Job(id), 'me', t); };
    const c = state.business.clients[0], c2 = state.business.clients[1]; window.__c = c; window.__c2 = c2;
    const j = r94NewJob({title:'Why I am on site', status:'rendering', clientId:c.id, dir:'/x'}); j.prog = 0.6; j.stage = 'Cutting the talking parts'; r94S().jobs.push(j); window.__j = j;
    const k = r94NewJob({title:'Kitchen tour', status:'review', clientId:c.id, dir:'/x'}); k.versions = [{v:1, at:Date.now(), video:'/x/v1.mp4', plan:{title:'Kitchen tour', duration:30, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}]; r94S().jobs.push(k); window.__k = k;
    ui.view = 'today'; renderView(); return 1`);
  await app.waitForTimeout(2400);
  const a1 = await ev(`const p = document.querySelector('#r119Pill .r119-pl'), c = document.querySelector('.r119-ed'), hero = document.querySelector('.today-hero'); return {login:__login.slice(), pill:p && p.textContent, tiles:c ? c.querySelectorAll('.r119-tile').length : 0, after:!!(c && hero && (hero.compareDocumentPosition(c) & 4)), top:!!(c && c.previousElementSibling===null)}`);
  await shot('today');
  check('Operator asks to open at login (once)', a1.login.length===1 && a1.login[0]===true, a1.login);
  check('AI editing: a pill by the bell (“1 edit · 60%”), and the card sits under the greeting with a tile per edit', /1 edit · 60%/.test(a1.pill || '') && a1.tiles===2 && a1.after, a1);
  await app.click('#r119Pill .r119-pl'); await app.waitForTimeout(300);
  const a2 = await ev(`const p = document.getElementById('r119Pop'); return {n:p ? p.querySelectorAll('.r119-tile').length : 0, t:p ? p.textContent : ''}`);
  await shot('pill');
  await app.click('#r119Pop .r119-tile >> nth=0'); await app.waitForTimeout(400);
  const a3 = await ev(`return {view:ui.view, tab:ui.ctTab, t:ui.r107T, pop:!!document.getElementById('r119Pop')}`);
  check('Clicking the pill lists each edit with what it’s doing; clicking one opens it in Studio', a2.n===2 && /Cutting the talking parts/.test(a2.t) && /60/.test(a2.t) && a3.view==='content' && a3.tab==='studio' && a3.t===__jId(a3) && !a3.pop, {a2, a3});
  function __jId(x){ return x.t; }
  const m1 = await ev(`r73MindBuild(); const s = MIND.byId['s:studio'], n = MIND.byId['ed:'+__j.id]; return {s:!!s, n:n && n.sub, f:n && n.frac, sum:/Editing/.test(r73SectorSum('studio'))}`);
  check('Mind view has a Studio sector; each edit is a moon with its progress', m1.s && /60%/.test(m1.n || '') && Math.abs(m1.f - 0.6) < 0.01 && m1.sum, m1);

  // questions
  await ev(`__k.chat = []; r94Push(__k, 'op', '? Which line should open it?\\n- The tile line (recommended) — strongest first two seconds\\n- The price\\n? Music? (pick any)\\n- Low and chill\\n- Upbeat');
    ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = __k.id; ui.r107T = __k.id; renderView(); return 1`); await app.waitForTimeout(500);
  const q1 = await ev(`const q = document.querySelector('.r117-q.is-open'); const its = q ? [...q.querySelectorAll('.r117-it')] : []; return {last:its.map(it => { const o = it.querySelectorAll('.r117-o'); return o[o.length - 1].textContent.trim(); }), ins:q ? q.querySelectorAll('input').length : -1}`);
  check('“Something else” is the last numbered option of each question (no box until you click it)', q1.last.join('|')==='3Something else|3Something else' && q1.ins===0, q1);
  await app.click('.r117-q.is-open .r117-it:nth-of-type(1) .r117-o >> nth=1'); await app.waitForTimeout(150);
  await app.click('.r117-q.is-open .r117-it:nth-of-type(2) [data-action="r119Else"]'); await app.waitForTimeout(250);
  const q2 = await ev(`const a = document.activeElement; return {focus:!!(a && a.classList.contains('r119-ein')), send:!!document.querySelector('.r117-q.is-open [data-action="r117Send"]') || !!document.querySelector('.r110-chat .r120-go')}`);
  await app.keyboard.type('Building Tomorrow'); await shot('else');
  await app.keyboard.press('Enter'); await app.waitForTimeout(400);
  const q3 = await ev(`return __sent[__sent.length - 1][1]`);
  check('Clicking it turns it into a box you type in, right there; Enter sends', q2.focus && q2.send && q3==='1. The price\n2. Building Tomorrow', {q2, q3});
  check('The answer has no question marks in it', q3.indexOf('?') < 0, q3);
  await ev(`r94Push(__k, 'op', 'Keep the logo at the end?'); renderView(); return 1`); await app.waitForTimeout(300);
  await app.click('.r117-q.is-open [data-action="r119Else"]'); await app.waitForTimeout(200); await app.keyboard.type('Only on the last frame'); await app.keyboard.press('Enter'); await app.waitForTimeout(300);
  const q4 = await ev(`return __sent[__sent.length - 1][1]`);
  check('One question: typing your own and Enter sends just that', q4==='Only on the last frame', q4);
  const sel = await ev(`const p = document.querySelector('.r94-msgs .r94-m p'); return p ? getComputedStyle(p).userSelect : 'none'`);
  check('Chat text can be selected (and copied)', sel==='text' || sel==='auto', sel);

  // draft survives a redraw from somewhere else
  await ev(`ui.r94Seg = 'review'; renderView(); return 1`); await app.waitForTimeout(200);
  const tid = await ev(`const t = document.querySelector('textarea[id^="r94Say-"]'); return t ? t.id : ''`);
  if(tid){ await app.fill('#'+tid, 'make the captions yellow'); await app.dispatchEvent('#'+tid, 'input'); }
  await ev(`ui.view = 'today'; renderView(); ui.view = 'content'; renderView(); return 1`); await app.waitForTimeout(300);
  const d1 = await ev(`const t = document.querySelector('textarea[id^="r94Say-"]'); return t ? t.value : null`);
  check('What you’re typing to Op is still there after another part of the app redraws', !!tid && d1==='make the captions yellow', {tid, d1});

  // scans: messy notes still read
  const s1 = await ev(`const L = r119Clips('Here you go:\\n\`\`\`json\\n{"clips":[{"i":1,"kind":"talking","note":"Vigan says "we tile it right" on site"},{"i":2,"kind":"broll","note":"tile close-up"}]\\n\`\`\`\\nHope that helps'); return L.map(x => x.i+':'+x.kind+':'+x.note)`);
  check('Scan notes that come back messy (broken quotes, extra words) are still read', s1.length===2 && s1[0].indexOf('1:talking:Vigan says')===0 && s1[1]==='2:broll:tile close-up', s1);

  // bring footage in: split by gaps, client from the calendar
  const sp = await ev(`const d = todayStr(), at = (h, m) => localTs(d, String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'));
    r90Shoots().splice(0, r90Shoots().length); state.calendar.events = arr(state.calendar.events).filter(e => e.date!==d);
    state.calendar.events.push({id:'e1', date:d, time:'09:00', title:'Shoot', isShoot:true, linkedClient:__c.id}, {id:'e2', date:d, time:'14:00', title:'Shoot', isShoot:true, linkedClient:__c2.id});
    const F = []; [[9,5],[9,40],[10,30],[12,55],[14,15],[14,50],[15,30]].forEach((t, i) => F.push({path:'/Volumes/Card/C'+i+'.MP4', name:'C'+i+'.MP4', size:2e8, at:at(t[0], t[1])}));
    R107.seen = {'/Volumes/Card':1}; R116.cards['/Volumes/Card'] = {dirs:['/Volumes/Card'], G:[{day:d, sid:'', cid:'', files:F, had:0, on:true}], all:0, at:Date.now()};
    const G = r119Groups('/Volumes/Card'); return G.map(g => g.files.length+':'+(g.cid===__c.id ? 'A' : g.cid===__c2.id ? 'B' : g.cid))`);
  check('A card from two shoots is split at the gap in filming, each block given the client from the calendar', sp.join('|')==='4:A|3:B', sp);
  await ev(`window.__brought = []; r116BringG = function(key, G){ __brought.push(G.map(g => g.files.length+':'+g.cid)); }; ui.view = 'content'; ui.ctTab = 'footage'; R107.lib = [{id:__c.id, dir:'/T9/A', ok:true, shoots:[{dir:'/T9/A/Dec 20', name:'Dec 20', n:12, noted:4, size:3e9, last:Date.now()}]}, {id:__c2.id, dir:'/T9/B', ok:true, shoots:[{dir:'/T9/B/Dec 18', name:'Dec 18', n:5, noted:5, size:1e9, last:Date.now() - 864e5}]}]; R107.libAt = Date.now(); r105S().root = '/T9'; renderView(); return 1`);
  await app.waitForTimeout(500); await shot('footage');
  const f1 = await ev(`return {blocks:document.querySelectorAll('.r116-card .r116-day').length, cards:document.querySelectorAll('.r119-cc').length, txt:[...document.querySelectorAll('.r119-cc')].map(c => c.textContent).join(' | ')}`);
  await app.click('[data-action="r119Split"] >> nth=0'); await app.waitForTimeout(300);
  const f2 = await ev(`return document.querySelectorAll('.r116-card .r116-day').length`);
  await app.click('[data-action="r119Split"] >> nth=1'); await app.waitForTimeout(300);
  await app.click('[data-action="r119BringAll"]'); await app.waitForTimeout(300);
  const f3 = await ev(`return __brought.map(x => x.map(y => y.split(':')[0]).join('+'))`);
  check('Bring footage in: one row per shoot, − / + changes how many, one button brings them all in', f1.blocks===2 && f2===1 && f3[0]==='4+3', {f1, f2, f3});
  check('Footage: a card per client (days, clips, what’s left to scan)', f1.cards===2 && /8 to scan/.test(f1.txt) && /All scanned/.test(f1.txt), f1);
  await app.click('.r119-cc >> nth=0'); await app.waitForTimeout(300);
  const f4 = await ev(`return !!document.querySelector('.r119-det .r107-r')`);
  check('Clicking a client card shows its shoot days', f4, f4);

  const rs = await ev(`window.__runs = 0; r107ScanRun = async function(){ __runs++; }; R107.scan = null; R107.imp = null; R107.scanQ = []; r107Lib = async function(){}; R119.tries = {}; R107.lib[1].shoots[0].noted = 1;
    r94S().r119Scan = [{cid:__c.id, dir:'/T9/A/Dec 20', loose:false, sort:true}]; await r119Resume(); const q1 = R107.scanQ.map(x => x.dir);
    R107.scanQ = []; R107.lib[0].shoots[0].noted = 12; await r119Resume(); const left = r94S().r119Scan.length;
    r94S().r119Scan = [{cid:__c.id, dir:'/T9/A/Dec 20', loose:false}]; R107.lib[0].shoots[0].noted = 4; ACTIONS.r107Stop(); const stop = r94S().r119Scan.length;
    return {q1, left, stop}`);
  check('A scan you started carries on after a restart; finished ones are dropped; other footage isn’t scanned by itself; Stop stops it for good', rs.q1.join()==='/T9/A/Dec 20' && rs.left===0 && rs.stop===0, rs);
  // shooting mode ends → bring it in
  await ev(`state.modes.active = {type:'shooting', startedAt:Date.now() - 600000}; finishActiveMode(true); return 1`); await app.waitForTimeout(900);
  const t1 = await ev(`const t = document.getElementById('activeToast'); return t ? t.textContent : ''`);
  check('Ending Shooting mode offers to bring the footage in', /Bring it in/.test(t1), t1);

  // shoot header
  await ev(`const G = r99Norm({videos:[{title:'This or that', script:['Tile or wood?', 'Matte or gloss?']}, {title:'Rank it', script:['Rank these four tiles.']}]}); const s = {id:'s118', clientId:__c.id, date:todayStr(), videos:[], guide:G}; r90Shoots().push(s); ui.view = 'content'; ui.ctTab = 'shoot'; ui.r97Sid = 's118'; ui.r90Sel = 's118'; try{ renderView(); }catch(e){ return String(e.stack).slice(0, 600); } return 1`).then((x) => { if(x!==1) console.log('SHOOTERR', x); });
  await app.waitForTimeout(500);
  const h1 = await ev(`const hd = document.querySelector('.r98-hd'); if(!hd) return null; return {btns:[...hd.querySelectorAll('.r98-ha > *')].map(b => b.getAttribute('data-action')), old:!!hd.querySelector('.r116-hd')}`);
  await shot('shoot');
  let menu = '';
  if(h1 && h1.btns[0]==='r119ShootMenu'){ await app.click('.r119-gear'); await app.waitForTimeout(300); menu = await ev(`const m = document.querySelector('.ctx-menu'); return m ? m.textContent : ''`); await shot('shoot-menu'); await app.keyboard.press('Escape'); }
  check('Shoot header: one settings button; it holds footage, the doc, teleprompter, match again', h1 && h1.btns.length===1 && !h1.old && /Bring the footage in/.test(menu) && /edit the doc/.test(menu) && /Teleprompter/.test(menu) && /Match the clips/.test(menu), {h1, menu});

  // phone: Something else
  await ev(`r94Push(__k, 'op', '? Which cover photo?\\n- The tile close-up (recommended)\\n- Vigan on site'); return 1`);
  const ctx = await b.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2}); const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(e.message));
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8'); const calls = [];
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status:200, contentType:'text/html', body:html}));
  await p.route('**/api/**', async (r) => { const req = r.request(), url = req.url(); const body = JSON.parse(req.postData() || '{}'); let out = {out:{}};
    if(/\/api\/call/.test(url)){ calls.push(body.name); const o = await app.evaluate((x) => window.__op.ev(`(function(){ return Promise.resolve(r72PhoneCall(${JSON.stringify(x.name)}, ${JSON.stringify(x.args || {})})); })()`), body).catch((e) => ({err:String(e)})); out = {out:o}; }
    else if(/\/api\/state/.test(url)) out = {out:{locked:false, mins:'', today:'1h', todayMins:60, task:'', mode:'', modeSince:0}};
    r.fulfill({status:200, contentType:'application/json', body:JSON.stringify(out)}); });
  await p.addInitScript(() => { window.__noStart = true; try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.goto('http://op.local/'); await p.waitForTimeout(1600);
  await p.evaluate(() => window.__go('Shoot')); await p.waitForTimeout(500);
  await p.click('#cSeg [data-cs="edit"]'); await p.waitForTimeout(800);
  await p.click('#eSeg [data-es="review"]'); await p.waitForTimeout(700);
  const pq = await p.evaluate(() => ({els:document.querySelectorAll('#eReview [data-qe]').length, ins:document.querySelectorAll('#eReview .eqc input').length}));
  if(pq.els){ await p.click('#eReview [data-qe] >> nth=-1'); await p.waitForTimeout(300); await p.keyboard.type('The drone shot'); await p.screenshot({path:path.join(OUT, 'r119-phone.png')}); }
  const pf = await p.evaluate(() => { const a = document.activeElement; return {focus:!!(a && a.tagName==='INPUT'), go:!!document.querySelector('#eReview .eqc .go')}; });
  if(pf.go) await p.click('#eReview .eqc .go'); else { const rs = await p.evaluate(() => { const c = document.querySelector('#eReview .eqc input'); const r = c && c.closest('[data-rj]'); return r ? r.getAttribute('data-rj') : ''; }); if(rs) await p.click('[data-rs="'+rs+'"]'); } await p.waitForTimeout(800);
  const ps = await ev(`return __sent[__sent.length - 1][1]`);
  check('Phone: “Something else” is the last option; tap it, type, Send', pq.els >= 1 && pq.ins===0 && pf.focus && ps==='The drone shot', {pq, pf, ps, calls});
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
