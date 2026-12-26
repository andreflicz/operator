// Round 120: one Send for Op's questions, ▶ to the moment, Auto (per video + every video, answers itself, carries on),
// Review (one Files button, Delete with a confirm, reference ask), Queue as one list, Make as an Op prompt (contracting
// only), fresh sessions to save credits, one session per video, several videos in one go = separate videos, the phone.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r120.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r120-'+n+'.png')});
  await ev(`window.__stopJob = []; window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), setLoginItem: async (on) => on, ftLib: async () => [], ftFiles: async () => [], edReveal: async () => 1, opTaskStopJob: async (p) => { __stopJob.push(p); return 0; }, opTaskStop: async () => true, edPickFile: async () => ({path:'/Volumes/T9/refs/good-ref.mp4'})}); return 1`);
  await app.waitForTimeout(4600);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__sent = []; window.__chatReal = r94Chat; r94Chat = async function(id, t){ __sent.push([id, t]); const j = r94Job(id); if(j) r94Push(j, 'me', t); return {ok:true}; };
    const c = state.business.clients[0]; window.__c = c; const t0 = Date.now() - 3600000;
    const mk = function(o){ const j = r94NewJob(Object.assign({clientId:c.id, dir:'/x'}, o)); r94S().jobs.push(j); return j; };
    window.__r = mk({title:'Why I am on site', status:'rendering', queuedAt:t0 + 1}); __r.prog = 0.6; __r.stage = 'Cutting the talking parts';
    window.__w = mk({title:'Where your kitchen money actually goes', status:'waiting', queuedAt:t0 + 3}); __w.chat = []; r94Push(__w, 'op', '? Which line should open it?\\n- The tile line (recommended)\\n- The price');
    window.__s = mk({title:'Ad', status:'waiting', queuedAt:t0 + 2}); __s.chat = []; r94Push(__s, 'op', 'Version 1 isn’t ready yet: it’s rendering again. The Mac keeps going to sleep.');
    window.__k = mk({title:'Kitchen tour', status:'review', queuedAt:t0}); __k.clips = [{path:'/Volumes/T9/Vigan/C0012.MP4'}];
    __k.versions = [{v:1, at:Date.now() - 5000, video:'/x/v1.mp4', plan:{title:'Kitchen tour', duration:30, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}, {v:2, at:Date.now() - 4000, video:'/x/v2.mp4', plan:{title:'Kitchen tour', duration:31, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}];
    __k.chat = []; r94Push(__k, 'op', 'v2 is ready.\\n\\n- Worth a listen at 0:31: he runs into the next word. Also [C0012.MP4 0:12] has a cleaner take.');
    r94Push(__k, 'op', '? Keep the logo at the end?\\n- Yes (recommended)\\n- No');
    ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'queue'; renderView(); return 1`);
  await app.waitForTimeout(700);

  // Queue
  const q1 = await ev(`const m = document.querySelector('.r107-main'); const rows = [...m.querySelectorAll('.r94-q')]; return {h2:[...m.querySelectorAll('.r94-h2')].map(x => x.textContent), lists:m.querySelectorAll('section.r94-list').length, rows:rows.map(r => r.querySelector('.r94-qw b').textContent + '|' + ((r.querySelector('.r120-tag') || {}).textContent || '')), carry:!!m.querySelector('.r120-need.is-stop [data-action="r120Carry"]'), ans:!!m.querySelector('.r120-need:not(.is-stop) [data-action="r95Answer"]'), all:!!m.querySelector('.r120-qh [data-action="r120All"]')}`);
  await shot('queue');
  check('Queue: one list, no “Waiting for you” block; the one that needs you is marked in its row (Needs you · Answer), the stopped one too (Stopped · Carry on)', !q1.h2.some(t => /Waiting/.test(t)) && q1.lists===1 && q1.rows.join(',')==='Why I am on site|,Ad|Stopped,Where your kitchen money actually goes|Needs you' && q1.carry && q1.ans, q1);
  await app.click('.r120-qh [data-action="r120All"]'); await app.waitForTimeout(300);
  const q2 = await ev(`return {all:r94S().jobs.every(j => j.r109M==='auto'), def:r107S().r109M, on:!!document.querySelector('.r120-allb.is-on')}`);
  await app.click('.r120-qh [data-action="r120All"]'); await app.waitForTimeout(300);
  const q3 = await ev(`return {any:r94S().jobs.some(j => j.r109M==='auto'), def:r107S().r109M}`);
  check('“Auto for every video” turns every video (and new ones) to Auto, and back', q2.all && q2.def==='auto' && q2.on && !q3.any && q3.def==='ask', {q2, q3});

  // Review
  await ev(`ACTIONS.r107T(null, null, __k.id); ui.r94Seg = 'review'; ui.r94Rev = __k.id; renderView(); return 1`); await app.waitForTimeout(500);
  const r1 = await ev(`const ra = document.querySelector('.r94-rv .r94-ra'); return {btns:[...ra.querySelectorAll('button')].map(b => b.getAttribute('data-action')), first:ra.firstElementChild.getAttribute('data-action'), ref:!!document.querySelector('.r120-ra [data-action="r120Ref"]'), done:document.querySelectorAll('.r94-rv [data-action="r94Approve"]').length}`);
  await shot('review');
  check('Review: one Files button (first), no Finder / Open / Remove / Make it better; Done stays', r1.first==='r115Files' && !r1.btns.some(a => /r94Reveal|r94OpenVid|r94Cancel|r107Better/.test(a)) && r1.done===1, r1);   // (Round 147: Done is in the card's header)
  const r2 = await ev(`const h = r115Menu(__k); return {del:/r120Del/.test(h) && /ctx-danger/.test(h) && /Delete this video from Studio/.test(h), ref:/Add a reference video/.test(h)}`);
  await app.click('.r94-ra [data-action="r115Files"]'); await app.waitForTimeout(250); await shot('files');
  await ev(`ctxHide && ctxHide(); return 1`).catch(() => 0);
  await ev(`window.__conf = null; const u = uiConfirm; uiConfirm = function(o){ __conf = o; uiConfirm = u; return Promise.resolve(false); }; ctxExtra('r120Del', __k.id); return 1`); await app.waitForTimeout(200);
  const r3 = await ev(`return {c:__conf, still:r94S().jobs.indexOf(__k) >= 0}`);
  check('Delete is in Files (“Delete this video from Studio…”, red) and asks first, saying what happens; saying no keeps it', r2.del && r3.c && /Delete “Kitchen tour” from Studio\?/.test(r3.c.title) && r3.c.ok==='Delete video' && r3.c.danger && /2 versions/.test(r3.c.text) && r3.still, {r2, r3});
  await app.click('.r120-ra [data-action="r120Ref"]'); await app.waitForTimeout(300);
  const r4 = await ev(`return {ref:__k.ref, said:__k.chat[__k.chat.length - 1].text, ask:!!document.querySelector('.r120-ra')}`);
  check('Review asks for a reference video; adding one tells Op to match it on the next version', r1.ref && r4.ref==='/Volumes/T9/refs/good-ref.mp4' && /Reference video/.test(r4.said) && !r4.ask, r4);
  await ev(`__k.chat.pop(); __k.ref = null; __k.r120NoRef = 1; renderView(); return 1`);

  // the chat box
  const c1 = await ev(`const i = document.querySelector('.r110-chat .r94-in'); return {song:!!i.querySelector('[data-action="r112Song"]'), go:!!i.querySelector('.r120-go svg'), oldSend:[...i.querySelectorAll('button')].some(b => b.textContent.trim()==='Send'), au:!!i.querySelector('[data-action="r120Auto"]'), clip:!!i.querySelector('.r120-ic[data-action="r112File"]')}`);
  check('Chat box: no ♫, Send is a round arrow, Auto switch and the paperclip inside the box', !c1.song && c1.go && !c1.oldSend && c1.au && c1.clip, c1);
  await app.click('.r110-chat [data-action="r120Auto"]'); await app.waitForTimeout(200);
  const c2 = await ev(`return {m:__k.r109M, on:!!document.querySelector('.r110-chat .r120-au.is-on')}`);
  await app.click('.r110-chat [data-action="r120Auto"]'); await app.waitForTimeout(200);
  check('The Auto switch turns this video to Auto and back', c2.m==='auto' && c2.on && __n(await ev(`return __k.r109M`))==='ask', c2);
  function __n(x){ return x; }

  // questions: one Send
  const s1 = await ev(`return {card:!!document.querySelector('.r117-q.is-open'), cardSend:!!document.querySelector('.r117-q [data-action="r117Send"]'), n:__sent.length}`);
  await app.click('.r117-q.is-open .r117-o >> nth=0'); await app.waitForTimeout(250);
  const s2 = await ev(`return {n:__sent.length, on:!!document.querySelector('.r117-q.is-open .r117-o.is-on')}`);
  const tid = await ev(`return document.querySelector('textarea[id^="r94Say-"]').id`);
  await app.fill('#'+tid, 'and make the logo smaller'); await app.click('.r110-chat .r120-go'); await app.waitForTimeout(400);
  const s3 = await ev(`return __sent[__sent.length - 1]`);
  await shot('one-send');
  check('Questions: no Send in the card; a tap only picks; the one Send sends the answer + the message', s1.card && !s1.cardSend && s2.n===s1.n && s2.on && s3[0]===await ev(`return __k.id`) && s3[1]==='Yes\n\nand make the logo smaller', {s1, s2, s3});

  // ▶ to the moment
  const t1 = await ev(`const B = [...document.querySelectorAll('.r110-chat .r120-t')]; return B.map(b => b.getAttribute('data-id').replace(__k.id, 'K') + '=' + b.textContent.trim())`);
  check('Times Op mentions become ▶ buttons (a version moment, and a raw clip by its name)', t1.some(x => /^K\|2\|31\|=.*0:31/.test(x)) && t1.some(x => /^K\|0\|12\|\/Volumes\/T9\/Vigan\/C0012\.MP4=.*C0012 0:12/.test(x)), t1);
  await ev(`ui.r94Seg = 'queue'; renderView(); return 1`); await app.waitForTimeout(200);
  await ev(`ui.r94Seg = 'review'; ui.r107T = __k.id; renderView(); return 1`); await app.waitForTimeout(300);
  await app.click('.r110-chat .r120-t >> nth=0'); await app.waitForTimeout(300);
  const t2 = await ev(`return {seg:ui.r94Seg, rev:ui.r94Rev===__k.id, v:ui.r94RevV, vid:!!document.querySelector('.r94-rv .r94-vid')}`);
  await app.click('.r110-chat .r120-t >> nth=-1'); await app.waitForTimeout(300);
  const t3 = await ev(`const p = document.getElementById('r120Pk'); return {open:!!p, src:p && p.querySelector('video').getAttribute('src')}`);
  await shot('peek');
  await app.keyboard.press('Escape'); await app.waitForTimeout(150);
  const t4 = await ev(`return !document.getElementById('r120Pk')`);
  check('▶ on a version moment opens it in Review; ▶ on a raw clip opens the clip on top (Esc closes)', t2.seg==='review' && t2.rev && t2.vid && t3.open && /C0012\.MP4$/.test(t3.src || '') && t4, {t2, t3, t4});

  // stopped: Carry on / Auto from now on
  await ev(`ACTIONS.r107T(null, null, __s.id); ui.r94Seg = 'queue'; renderView(); return 1`); await app.waitForTimeout(400);
  const p1 = await ev(`const s = document.querySelector('.r110-chat .r120-stall'); return {s:!!s, t:s && s.textContent}`);
  await shot('stalled');
  await app.click('.r110-chat .r120-stall [data-action="r120Carry"]'); await app.waitForTimeout(300);
  const p2 = await ev(`return {st:__s.status, last:__s.chat[__s.chat.length - 1].text}`);
  check('A video that stopped shows Carry on / Auto from now on; Carry on puts it back to work', p1.s && /Carry on/.test(p1.t) && /Auto from now on/.test(p1.t) && p2.st==='queued' && p2.last==='Carry on.', {p1, p2});

  // Auto answers itself and gets back to work (twice at most per stop)
  const a1 = await ev(`__w.r109M = 'auto'; __w.chat[__w.chat.length - 1].at = Date.now() - 40000; const n = __sent.length; r120Tick(); return {sent:__sent.slice(n)}`);
  check('Auto: Op’s question gets the recommended answer by itself (after half a minute)', a1.sent.length===1 && a1.sent[0][1].indexOf('The tile line')===0 && /Auto/.test(a1.sent[0][1]), a1);
  const a2 = await ev(`const j = __s; j.r109M = 'auto'; let out = []; for(let k = 0; k < 3; k++){ j.status = 'waiting'; j.chat.push({who:'op', text:'Paused again.', at:Date.now() - 70000 - k}); r120Tick(); out.push(j.status); }
    j.status = 'waiting'; return {out, last:j.chat.filter(m => m.who==='me').map(m => m.text).slice(-3)}`);
  check('Auto: a video that stopped carries on by itself, at most twice per stop (saves credits)', ((a2.out.join(',')==='queued,queued,waiting' && a2.last.slice(-2).join('|')==='Carry on (Auto).|Carry on (Auto).') || (a2.out.join(',')==='queued,waiting,waiting' && /picked up by itself/.test(a2.last[a2.last.length - 1])))   /* Round 121: carries on for every video, 1 / 5 / 15 / 30 min, then hourly */, a2);

  // credits: a fresh session after 8 h quiet; one session per video
  const f1 = await ev(`const j = __r; j.cc = 'old-session'; j.r111 = 1; j.r120Use = Date.now() - 9*3600000; j.status = 'queued'; j.cancel = true; try{ await r109Edit(j); }catch(e){} j.cancel = false; return {cc:j.cc, msg:j.chat.some(m => m.r120New), stop:__stopJob.indexOf('ed-'+j.id+'-') >= 0}`);
  check('Credits: a video’s session starts fresh after 8 h quiet (says so), and any second session on it is stopped first', f1.cc==='' && f1.msg && f1.stop, f1);
  const f2 = await ev(`const m = r107Main(); m.chat = [{who:'me', text:'something from yesterday', at:Date.now() - 9*3600000}]; try{ Promise.resolve(__chatReal('main', 'hi')).catch(function(){}); }catch(e){} await new Promise(r => setTimeout(r, 50)); return {old:arr(m.old).some(x => x.text==='something from yesterday'), now:m.chat.some(x => x.text==='something from yesterday')}`);
  check('Credits: the main Op chat starts clean after 8 h quiet (the old one is kept aside)', f2.old && !f2.now, f2);

  // several videos in one go → separate videos
  const v1 = await ev(`const j = r94NewJob({title:'Rank it', status:'review', clientId:__c.id, dir:'/x'}); r94S().jobs.push(j);
    const V = function(n, t){ return {v:n, at:Date.now(), video:'/x/v'+n+'.mp4', plan:{title:t, duration:20, post:{caption:'', hashtags:[]}, notes:{}}}; };
    j.versions = [V(1, 'Rank it'), V(2, 'Rank it - Rooms'), V(3, 'Rank it - Buildings'), V(4, 'Rank it - The job')]; j.chat = []; r94Push(j, 'op', 'v2, v3 and v4 are ready.\\n\\n- Three videos');
    r107S().r120Split = 0; const n = r120SplitOld(); const L = r94S().jobs.filter(x => /^Rank it/.test(x.title));
    const k = r94NewJob({title:'Tour', status:'review', clientId:__c.id, dir:'/x'}); r94S().jobs.push(k); k.versions = [V(1, 'Tour')]; k.versions.push(V(2, 'Tour - Kitchen'), V(3, 'Tour - Bath')); r120SplitRun(k, 1);
    const L2 = r94S().jobs.filter(x => /^Tour/.test(x.title));
    return {n, t:L.map(x => x.title + ':' + x.versions.map(v => v.v).join('/')), t2:L2.map(x => x.title + ':' + x.versions.length)}`);
  check('Several videos made in one go become separate videos with their own chats (old ones split once too)', v1.n===1 && v1.t.join(',')==='Rank it - Rooms:1/2,Rank it - Buildings:1,Rank it - The job:1' && v1.t2.join(',')==='Tour - Kitchen:2,Tour - Bath:1', v1);

  // Make
  await ev(`ui.r94Seg = 'make'; ACTIONS.r107T(null, null, 'main'); ui.r94Seg = 'make'; r94S().mk.niche = 'personal'; renderView(); return 1`); await app.waitForTimeout(500);
  const m1 = await ev(`const ns = [...document.querySelectorAll('.r93-ns [data-action="r94Niche"]')]; return {ns:ns.map(b => b.getAttribute('data-id') + (b.disabled ? ':off' : ':ok') + (b.classList.contains('is-on') ? ':on' : '')), niche:r94S().mk.niche,
    pr:!!document.querySelector('.r120-pr .r120-box #r94Brief'), op:(document.querySelector('.r120-op p') || {}).textContent, best:[...document.querySelectorAll('.r120-best .r120-ch')].map(x => x.textContent.trim()), tools:[...document.querySelectorAll('.r120-mb .r120-tl')].map(x => x.textContent.trim()), fb:!!document.querySelector('.r108-foot .r120-fb svg'), oldChip:!!document.querySelector('.r95-make .r94-chip.r105-mu')}`);
  await shot('make');
  check('Make: every niche can be picked (Round 135 opened them again)', m1.ns.join(',')==='contracting:ok,retail:ok,personal:ok:on' && m1.niche==='personal', m1);
  check('Make: the brief is an Op prompt (Op asks, you type), music / sounds inside it, “Best edit: + Shoot doc + Reference video”, a real folder button', m1.pr && /What are we making/.test(m1.op || '') && m1.best.join('|')==='+Shoot doc|+Reference video' && m1.tools.length===2 && !m1.oldChip && m1.fb, m1);

  // the phone: tap picks, the one Send sends the answer + message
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
  await p.evaluate(() => { const o = document.querySelector('#eReview .eqc [data-qo]'), c = o && o.closest('[data-rj]'), b = c && document.querySelector('#eRevPick [data-rv="'+c.getAttribute('data-rj')+'"]'); if(b) b.click(); }); await p.waitForTimeout(300);
  const n0 = await ev(`return __sent.length`);
  const pq = await p.evaluate(() => ({opts:document.querySelectorAll('#eReview .eqc [data-qo]').length, go:document.querySelectorAll('#eReview .eqc .go').length}));
  if(pq.opts) await p.click('#eReview .eqc [data-qo] >> nth=-1'); await p.waitForTimeout(500);
  const n1 = await ev(`return __sent.length`);
  const kid = await p.evaluate(() => { const o = document.querySelector('#eReview .eqc [data-qo]'), c = o && o.closest('[data-rj]'); return c ? c.getAttribute('data-rj') : ''; });
  await p.fill('[data-rt="'+kid+'"]', 'brighter please'); await p.click('[data-rs="'+kid+'"]'); await p.waitForTimeout(900);
  const ps = await ev(`return __sent[__sent.length - 1][1]`);
  await p.screenshot({path:path.join(OUT, 'r120-phone.png')});
  check('Phone: no Send in the card, a tap only picks; Send sends the answer + the message', pq.opts >= 2 && pq.go===0 && n1===n0 && ps==='Vigan on site\n\nbrighter please', {pq, n0, n1, ps, kid, calls});
  check('No page errors (Mac + phone)', !errs.length && !perr.length, {errs:errs.slice(0, 3), perr:perr.slice(0, 3)});
  report(); await b.close();
})();
