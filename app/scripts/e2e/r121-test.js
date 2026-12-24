// Round 121: the keep list across fresh sessions, Auto that waits for him on lasting questions, stopped work that carries on
// by itself, answers that aren't versions, no double videos, marks in Review, Studio by client, ad sets, Make's shoot docs
// by client, the AI editing card lower, footage copies queued into Card A / B and checked, B-roll linked per client.
const path = require('path'), fs = require('fs');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r121.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r121-'+n+'.png')});
  await ev(`window.__calls = []; const SRT = '1\\n00:00:01,000 --> 00:00:02,500\\nThe least favorite,\\n\\n2\\n00:00:02,500 --> 00:00:04,000\\nprobably demolition.\\n\\n3\\n00:00:07,200 --> 00:00:09,000\\nAnd then the framing.\\n';
    const SH = JSON.stringify({shots:[{at:0, dur:2, clip:'/Volumes/T9/C/IMG_6366.MOV', t:2, broll:true}, {at:2, dur:3, clip:'/Volumes/T9/C/C2008.MP4', t:20, broll:false}, {at:5, dur:1, clip:'/Volumes/T9/C/C2008.MP4', t:23, broll:false}]});
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:false}), setLoginItem: async (on) => on, ftLib: async () => [], ftFiles: async () => [], dumpVols: async () => [], edReveal: async (f) => { __calls.push(['reveal', f]); return 1; }, opTaskStopJob: async () => 0, opTaskStop: async () => true, netUp: async () => true,
      edReadText: async (o) => /\\.srt$/.test(o.file) ? SRT : /\\.json$/.test(o.file) ? SH : null,
      ftDay: async (o) => 'Dec 16', ftDirs: async (o) => ({ok:true, dirs:(window.__dirs || [])}), dumpHas: async (o) => (window.__gone ? 0 : o.paths.length),
      dumpStart: async (o) => { __calls.push(['copy', o.folder, o.files.length]); await new Promise(r => setTimeout(r, 300)); (window.__dirs = window.__dirs || []).push(o.folder.split('/').pop()); return {ok:true, dir:o.dest+'/'+o.folder, copied:o.files.length}; },
      dumpVerify: async (o) => { const n = o.files.length, by = o.files.reduce((a, f) => a + f.size, 0), short = /Card B/.test(o.dir) && window.__short; return {ok:true, src:{n, bytes:by}, dst:{n:short ? n - 1 : n, bytes:short ? by - o.files[0].size : by}, missing:short ? [o.files[0].path.split('/').pop()] : [], complete:!short}; },
      ftBroll: async (o) => { __calls.push(['broll', o.dir]); return {ok:true, n:12, made:5, dir:o.dir+'/All B-roll'}; }}); return 1`);
  await app.waitForTimeout(4600);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__sent = []; r94Chat = async function(id, t){ __sent.push([id, t]); const j = r94Job(id); if(j) r94Push(j, 'me', t); return {ok:true}; };
    window.__carry = []; r120Carry = function(j, why){ __carry.push([j.id, why]); };
    const C = state.business.clients; window.__c0 = C[0]; window.__c1 = C[1];
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:C[0].id, dir:'/x'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title, at){ return {v:v, at:at || Date.now(), video:'/V/'+title+'/v'+v+'/'+title+' v'+v+'.mp4', srt:'/V/'+title+'/v'+v+'/'+title+' v'+v+'.srt', plan:{title:title, duration:20, post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    return 1`);

  // 0) the keep list
  const k1 = await ev(`const j = mk({title:'Why I am on site', status:'review'}); j.versions = [ver(1, 'Why I am on site')]; j.chat = []; r94Push(j, 'me', 'No zooms on his face'); r94Push(j, 'me', 'Captions lower');
    j.keep = ['No zooms on his face', 'Captions sit at chest height'];
    r109First = async function(){ return 'BASE PROMPT'; }; const t = await r111First(j, {out:'/o', work:'/w'});
    const md = r121KeepMd(j), sys = r111Sys(j); r94Push(j, 'op', 'x', {r120New:1}); const note = j.chat[j.chat.length - 1].text;
    j.keep = []; const t2 = await r111First(j, {out:'/o', work:'/w'});
    return {ks:/keep\\.md/.test(sys), nk:/notes\\.keep/.test(sys), au:/is the app answering/.test(sys), nm:/never save it to memory/i.test(sys), t:t.slice(0, 400), t2:t2.slice(0, 300), md, keepSys:/keep\\.md/.test(sys) && /notes\\.keep/.test(sys), autoSys:/\\(Auto: …\\)" is the app answering/.test(sys) && /never save it to memory/.test(sys), note}`);
  check('Fresh session: starts from the keep list and all his notes; keep.md is written; the “new session” note says what Op carries', /These 2 fixes must all still hold/.test(k1.t) && /No zooms on his face/.test(k1.t) && /his-notes\.md in full \(2 notes/.test(k1.t) && /BASE PROMPT/.test(k1.t) && /no keep list yet/i.test(k1.t2) && /- Captions sit at chest height/.test(k1.md) && /carrying the 2 fixes/.test(k1.note), k1);
  check('Op is told: keep the list with every delivery, general fixes go to the Algorithm, an Auto answer is never his lasting approval', k1.ks && k1.nk && k1.au && k1.nm, k1);

  // 2) an answer isn't a version
  const a1 = await ev(`const j = mk({title:'Kitchen money', status:'review'}); j.versions = [ver(1, 'Kitchen money', Date.now() - 60000)]; j.chat = []; j.r109At = Date.now() - 50000;
    j.chat.push({who:'op', at:Date.now() - 40000, text:'v2 is ready.', ask:{items:[{q:'Is this the kind of visual hook you mean?', opts:[{l:'Yes'}, {l:'No'}], multi:false}]}});
    j.chat.push({who:'me', at:Date.now() - 30000, text:'Yes'}); const t = r111Next(j, {out:'/o'}); const talk = j.r121Talk; r94Set(j, 'Op is on it', .3); const st = j.stage;
    j.chat.push({who:'me', at:Date.now() - 20000, text:'Also make the hook shorter'}); const t2 = r111Next(j, {out:'/o'});
    return {t:t.slice(0, 200), talk, st, t2:t2.slice(0, 120), talk2:j.r121Talk}`);
  check('Answering “Yes” to Op’s question: Op is told to reply in a line (no new version), and it shows “reading your answer”; a real change still makes one', /only answered your question/.test(a1.t) && a1.talk && a1.st==='Op is reading your answer' && !/only answered/.test(a1.t2) && !a1.talk2, a1);

  // 1) Auto: what it may answer; stopped work carries on for every video
  const u1 = await ev(`const old = Date.now() - 120000;
    const a = mk({title:'Auto lasting', status:'waiting', r109M:'auto'}); a.chat = [{who:'op', at:old, text:'?', ask:{items:[{q:'Should I make this kind of visual hook for every video from now on?', opts:[{l:'Yes', rec:true}, {l:'No'}], multi:false}]}}];
    const b = mk({title:'Auto no rec', status:'waiting', r109M:'auto'}); b.chat = [{who:'op', at:old, text:'?', ask:{items:[{q:'Is this the kind of hook you mean?', opts:[{l:'Yes'}, {l:'No'}], multi:false}]}}];
    const f = mk({title:'Auto final', status:'waiting', r109M:'auto'}); f.chat = [{who:'op', at:old, text:'?', ask:{items:[{q:'Is v2 good to go?', opts:[{l:'Yes', rec:true}, {l:'No'}], multi:false}]}}];
    const c = mk({title:'Auto ok', status:'waiting', r109M:'auto'}); c.chat = [{who:'op', at:old, text:'?', ask:{items:[{q:'Which line opens it?', opts:[{l:'The tile line', rec:true}, {l:'The price'}], multi:false}]}}];
    const s = mk({title:'Asleep, not Auto', status:'waiting', r109M:'ask'}); s.chat = [{who:'op', at:old, text:'Rendering paused: the Mac went to sleep.'}];
    __sent = []; __carry = []; r120Tick();
    const sent = __sent.map(x => r94Job(x[0]).title); const car = __carry.map(x => r94Job(x[0]).title+': '+x[1]);
    r120Tick(); const again = __carry.length;
    s.chat[0].at = Date.now() - 20*60000; s.r120Try = {n:1, at:Date.now() - 2*60000}; r120Tick(); const early = __carry.length; s.r120Try = {n:1, at:Date.now() - 6*60000}; r120Tick(); const later = __carry.length;
    return {sent, car, again, early, later, waits:[a, b, f].map(j => !!j.chat[0].r121Wait)}`);
  check('Auto answers only a question with a recommended pick; “from now on”, “is it good to go” and no-pick questions wait for him', u1.sent.length===1 && u1.sent[0]==='Auto ok' && u1.waits.every(Boolean), u1);
  check('A video that stopped (Mac asleep) carries on by itself even without Auto: after a minute, then 5, 15, 30 min, hourly', u1.car.length===1 && /Asleep, not Auto: Carry on \(picked up by itself\)/.test(u1.car[0]) && u1.again===1 && u1.early===1 && u1.later===2, u1);

  // background: Op's job on the Mac when the internet drops
  const m1 = await ev(`let n = 0; operatorApp.opTask = async (o) => { n++; return n===1 ? {ok:false, error:'getaddrinfo ENOTFOUND api.anthropic.com'} : {ok:true, text:'Moved 40 clips.'}; };
    const r = await r108Task('Move the Dec 16 clips', false); return {r, n, left:r94S().r121Task}`);
  check('Op’s job on the Mac: the internet drops → it waits and goes again by itself (nothing to type)', m1.r==='Moved 40 clips.' && m1.n===2 && !m1.left, m1);

  // 3) no doubles
  const d1 = await ev(`const p = mk({title:'Rank it - Rooms', status:'review'}); p.versions = [ver(1, 'Rank it - Rooms', 1000)];
    const s1 = mk({title:'Rank it - Buildings', status:'review'}); s1.r120From = p.id; s1.versions = [ver(1, 'Rank it - Buildings', 2000), ver(2, 'Rank it - Buildings', 4000)]; s1.chat = []; r94Push(s1, 'op', 'v2 is ready. [v2 0:03]'); s1.chat[0].at = 4100; r94Push(s1, 'me', 'smaller logo');
    const s2 = mk({title:'Rank it - Buildings', status:'review'}); s2.r120From = p.id; s2.versions = [ver(1, 'Rank it - Buildings', 3000)]; s2.chat = [];
    r107S().r121Dedup = 0; const n = r121Dedup();
    const vs = s1.versions.map(v => v.v+':'+v.at), txt = s1.chat[0].text;
    // a later batch from the Rooms chat adds to Buildings instead of making a third one
    const n0 = p.versions.length; p.versions.push(ver(2, 'Rank it - Rooms', 5000), ver(3, 'Rank it - Buildings', 5001)); r120SplitRun(p, n0);
    const builds = r94S().jobs.filter(j => !j.drop && j.title==='Rank it - Buildings').length;
    return {n, vs, txt, dropped:r94S().jobs.indexOf(s2) < 0, sv:s1.versions.length, builds, pv:p.versions.length, sys:r111Sys(p).indexOf('This chat is only for')}`);
  check('The double “Rank it - Buildings” is merged: versions together by time (v1, v2, v3), the chat’s v numbers follow, the copy goes to Deleted videos', d1.n===1 && d1.vs.join()==='1:2000,2:3000,3:4000' && /v3 is ready\. \[v3 0:03\]/.test(d1.txt) && d1.dropped, d1);
  check('A later batch from the first chat adds a version to the video already split off (no new double); that chat is told it’s only for its own video', d1.builds===1 && d1.sv===4 && d1.pv===2 && d1.sys > 0, d1);

  // 4) Review: marks, the reference row
  await ev(`ui.view = 'content'; ui.ctTab = 'studio'; window.__rv = mk({title:'Rank it - The job', status:'review', clientId:__c1.id}); __rv.versions = [ver(1, 'Rank it - The job')]; __rv.chat = []; r94Push(__rv, 'op', 'v1 is ready.');
    ui.r94Seg = 'review'; ui.r94Rev = __rv.id; ui.r107T = __rv.id; renderView(); return 1`); await app.waitForTimeout(500);
  const v1 = await ev(`const ra = document.querySelector('.r120-ra'); return {notNow:!!ra && /Not now/.test(ra.textContent), x:!!(ra && ra.querySelector('.r121-x')), mark:!!document.querySelector('.r121-mk .r121-pin'), say:!!document.getElementById('r94Say-'+__rv.id)}`);
  check('Review: the reference row has an × (no “Not now”); “Mark this moment”, Script and Shots under the video', !v1.notNow && v1.x && v1.mark && v1.say, v1);
  await app.click('.r121-mk [data-action="r121MkT"][data-id$="|lines"]'); await app.waitForTimeout(600);
  const v2 = await ev(`return [...document.querySelectorAll('.r121-ml .r121-mi')].map(b => b.textContent)`);
  await shot('marks');
  await app.click('.r121-ml .r121-mi >> nth=1'); await app.waitForTimeout(200);
  const v3 = await ev(`return document.getElementById('r94Say-'+__rv.id).value`);
  await app.click('.r121-mk [data-action="r121MkT"][data-id$="|shots"]'); await app.waitForTimeout(400);
  const v4 = await ev(`return [...document.querySelectorAll('.r121-ml .r121-mi')].map(b => b.textContent)`);
  await app.click('.r121-ml .r121-mi >> nth=0'); await app.waitForTimeout(200);
  await app.click('.r121-pin'); await app.waitForTimeout(200);
  const v5 = await ev(`return document.getElementById('r94Say-'+__rv.id).value`);
  check('Script: lines with their times (joined into sentences); a tap puts “[v1 0:07 “And then the framing.”]” in the message', v2.length===2 && /0:01The least favorite, probably demolition\./.test(v2[0]) && /\[v1 0:07 “And then the framing\.”\]/.test(v3), {v2, v3});
  check('Shots: the clips in order (B-roll by name, talking marked); a tap adds the clip; “Mark this moment” adds the time', v4.length===2 && /IMG_6366\.MOV/.test(v4[0]) && /Talking · C2008\.MP4/.test(v4[1]) && /\[v1 0:00 IMG_6366\.MOV\]/.test(v5) && /\[v1 0:00\] $/.test(v5), {v4, v5});

  // 5) Studio by client
  await ev(`ui.r94Seg = 'queue'; ui.r107T = 'main'; const q1 = mk({title:'Queued c0', status:'queued', queuedAt:Date.now()}); const q2 = mk({title:'Queued c1', status:'queued', clientId:__c1.id, queuedAt:Date.now() + 1}); renderView(); return 1`); await app.waitForTimeout(400);
  // (Round 124: the picker is a row of client buttons inside the switcher)
  const c1 = await ev(`const s = document.querySelector('.r121-tr .r121-cf'), w = [...document.querySelectorAll('[data-action="r124Cli"]')]; return {sel:!!s || w.length > 2, opts:s ? [...s.options].map(o => o.textContent) : w.map(o => o.textContent.replace(/^All$/, 'All clients')), rows:[...document.querySelectorAll('.r120-ql .r94-q .r94-qw > b')].map(b => b.textContent)}`);
  if(!await ev(`const w = document.querySelector('[data-action="r124Cli"][data-id="'+__c1.id+'"]'); if(w) w.click(); return !!w`)) await app.selectOption('.r121-cf', await ev(`return __c1.id`)); await app.waitForTimeout(400);
  const c2 = await ev(`return {rows:[...document.querySelectorAll('.r120-ql .r94-q .r94-qw > b')].map(b => b.textContent), tabs:[...document.querySelectorAll('.r107-th [data-action="r107T"]')].map(b => b.textContent.trim()), head:document.querySelector('.r120-qh > span').textContent}`);
  await shot('client');
  await ev(`ui.r121Cli = ''; renderView(); return 1`);
  check('Studio: a client picker in the tab row; picking one leaves only that client’s videos (tabs and Queue)', c1.sel && c1.opts[0]==='All clients' && c1.rows.indexOf('Queued c0') >= 0 && c2.rows.join()==='Queued c1' && !c2.tabs.some(t => /Why I am on site|Kitchen money/.test(t)) && /^1 video( · done around .+)?$/.test(c2.head), {c1, c2});

  // 6) ad sets + Make's shoot docs by client
  await ev(`const g = {ov:{}, videos:[{id:'vAd', title:'Ad', type:'ad', len:'30s', script:[], shots:[], notes:'Hooks: Hooks in order: 1. Homeowner call-out · 2. On site every day · 3. Last contractor · 4. No surprises · 5. The question\\nOffer: Free 3D design. On screen: "FREE 3D design"\\nPrice lock. On screen: "Your quote is your price."\\nFree upgrade. On screen: "FREE heated floor"\\nCTA: CTA 1 · CTA 2 · CTA 3'}], broll:[], interview:[], reminders:[], ideas:[]};
    r90Shoots().push({id:'shA', clientId:__c0.id, date:todayStr(), guide:g}, {id:'shB', clientId:__c1.id, date:todayStr(), guide:{ov:{}, videos:[{id:'vB', title:'Other client video', script:[], shots:[]}], broll:[], interview:[], reminders:[], ideas:[]}});
    let old; try{ old = mk({title:'Ad', status:'review', shootId:'shA', r98Vid:'vAd'}); old.versions = [ver(1, 'Ad')]; old.versions[0].plan.notes.asks = [{ask:'Hook 1, homeowner call-out', done:'yes'}, {ask:'Offer', done:'FREE 3D design card'}]; r107S().r121AdOld = 0; r121AdOld();
    const m = r94S().mk; m.clientId = __c0.id; m.dir = '/x'; m.clips = [{path:'/x/C1.MP4', name:'C1.MP4', on:true, dur:10}]; m.brief = 'The ad'; r101UseDoc('shA|vAd'); m.dir = '/x'; }catch(e){ return {err0:String(e.stack).slice(0, 900)}; }
    ui.r94Seg = 'make'; try{ renderView(); }catch(e){ return {err:String(e.stack).slice(0, 900)}; } return {old:old.r121Ad}`).then(x => console.log(JSON.stringify(x)));
  await app.waitForTimeout(500);
  const s1 = await ev(`const ad = document.querySelector('.r121-ad'); return {ad:!!ad, n:ad && ad.querySelector('.r121-an').textContent, on:ad ? [...ad.querySelectorAll('.r121-ac.is-on')].map(b => b.textContent) : [], made:ad ? [...ad.querySelectorAll('.r121-ac.is-made')].map(b => b.textContent) : [], btn:document.querySelector('.r94-make').textContent, docs:r98DocVideos().map(x => x.v.title), sheet:r101PickSheet()}`);
  await ev(`document.querySelector('.r121-ad').scrollIntoView({block:'center'}); return 1`); await app.waitForTimeout(200); await shot('adset');
  check('Make, from a doc’s ad: Ad set with its 5 hooks (all on), 3 offers (first on), 3 CTAs; 5 ads; the ad already made has its hook and offer ticked', s1.ad && s1.n==='5 ads' && s1.on.length===5 + 1 + 3 && /Make these 5 ads/.test(s1.btn) && s1.made.length===2 && /Homeowner call-out/.test(s1.made[0]) && /Free 3D design/.test(s1.made[1]), s1);
  check('Make: with a client picked, only that client’s shoot docs show (list and picker), plus “Another file…”', s1.docs.join()==='Ad' && /Ad/.test(s1.sheet) && !/Other client video/.test(s1.sheet) && /Another file/.test(s1.sheet), s1.docs);
  await app.click('.r121-ad [data-action="r121AdT"][data-id="h|4"]'); await app.click('.r121-ad [data-action="r121AdT"][data-id="o|2"]'); await app.waitForTimeout(300);
  const s2 = await ev(`return document.querySelector('.r121-an').textContent`);
  const s3 = await ev(`const n0 = r94S().jobs.length; r102Paired = function(){ return true; }; ACTIONS.r94Make(); await new Promise(r => setTimeout(r, 200)); const J = r94S().jobs.slice(n0); return {n:J.length, titles:J.map(j => j.title), sets:[...new Set(J.map(j => j.r121Ad && j.r121Ad.set))].length, brief:J[1] && J[1].brief.slice(-420), ctas:J.map(j => j.r121Ad.cn)}`);
  check('Ticking hooks/offers changes the count (4 hooks × 2 offers = 8); Make queues all 8 as one set, each told its hook, offer and CTA and not to ask what’s next', s2==='8 ads' && s3.n===8 && s3.sets===1 && /^Ad 1 · Homeowner call-out · Free 3D design$/.test(s3.titles[0]) && /^Ad 2 · Homeowner call-out · Free upgrade$/.test(s3.titles[1]) && /Hook: Homeowner call-out/.test(s3.brief) && /Offer: Free upgrade/.test(s3.brief) && /Don’t ask which hook/.test(s3.brief) && s3.ctas.slice(0, 4).join()==='CTA 1,CTA 2,CTA 3,CTA 1', {s2, s3});
  await ev(`ui.r94Seg = 'queue'; ui.r107T = 'main'; renderView(); return 1`); await app.waitForTimeout(400);
  const s4 = await ev(`const h = document.querySelector('.r121-sh'); return {h:h && h.textContent, inn:document.querySelectorAll('.r94-q.r121-in').length}`);
  await shot('adqueue');
  check('Queue: the set’s ads sit together under “Ad set · client · 0 of 8 made”', /Ad set/.test(s4.h || '') && /0 of 8 made/.test(s4.h) && s4.inn===8, s4);
  await ev(`r94S().jobs.forEach(j => { if(j.r121Ad && j.r121Ad.set) j.drop = 1; }); return 1`);

  // 7) the AI editing card lower down
  await ev(`ui.view = 'today'; renderView(); return 1`); await app.waitForTimeout(500);
  console.log(await ev(`const c = document.querySelector('.r108-ed'); let p = c, out = []; while(p && p!==document.body){ out.push(p.tagName+'.'+[...p.classList].join('.')+' kids:'+(p.parentElement ? p.parentElement.children.length : 0)+' idx:'+(p.parentElement ? [...p.parentElement.children].indexOf(p) : 0)); p = p.parentElement; } return out.join(' < ')`));
  const t1 = await ev(`const c = document.querySelector('.r108-ed'); if(!c) return {none:1}; const hero = document.querySelector('.today-hero'); const after = [...document.querySelectorAll('.main section.card, .main .card')].filter(x => x!==c && !x.contains(c) && !c.contains(x) && (c.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING)).length; return {after, below:hero ? !!(hero.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) : null}`);
  await ev(`window.scrollTo(0, 99999); document.querySelectorAll('.main, main, .content, #app').forEach(m => m.scrollTop = 99999); return 1`); await shot('today');
  await ev(`ui.view = 'business'; renderView(); return 1`); await app.waitForTimeout(500);
  const t2 = await ev(`const c = document.querySelector('.r108-ed'); const tabs = document.querySelector('.biz-tabs, .r58-tabs, [class*="tabs"]'); return {c:!!c, low:!!(c && c.classList.contains('r121-low')), afterTabs:tabs && c ? !!(tabs.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) : null}`);
  check('The AI editing card is at the bottom of Today and Business (nothing below it)', t1.after===0 && t1.below && t2.c && t2.low && t2.afterTabs!==false, {t1, t2});

  // 8) footage: two cards in a row, Card A / Card B, checked
  const f1 = await ev(`r105S().root = '/Volumes/T9/Content'; r103Kit = function(id){ return {dir:'/Volumes/T9/Content/'+(id || 'me')}; }; window.__dirs = []; __calls = []; window.__short = 1;
    const fl = (card, n, sz) => Array.from({length:n}, (x, i) => ({path:'/Volumes/'+card+'/DCIM/C0'+(100 + i)+'.MP4', name:'C0'+(100 + i)+'.MP4', size:sz, at:Date.now() - 1000*i}));
    const p1 = r107Bring([{cid:__c0.id, day:todayStr(), files:fl('Untitled', 3, 1e9)}]);
    const p2 = r107Bring([{cid:__c0.id, day:todayStr(), files:fl('Card 2', 2, 2e9).map(f => Object.assign(f, {path:f.path.replace('C01', 'D01'), name:f.name.replace('C01', 'D01')}))}]);
    const inLine = r121Q().length; await p1; await p2; await new Promise(r => setTimeout(r, 300));
    ui.view = 'content'; ui.ctTab = 'footage'; renderView(); await new Promise(r => setTimeout(r, 300));
    const box = document.querySelector('.r121-fq'); return {inLine, copies:__calls.filter(c => c[0]==='copy').map(c => c[1]+':'+c[2]), left:r121Q().map(x => x.letter+':'+x.wait), checks:box ? [...box.querySelectorAll('.r121-ck')].map(x => x.textContent) : []}`);
  await shot('footage');
  check('Two cards brought in back to back: they line up and copy one after the other, into Date → Card A and Card B', f1.inLine===2 && f1.copies.length===2 && /Dec 16\/Card A:3/.test(f1.copies[0]) && /Dec 16\/Card B:2/.test(f1.copies[1]), f1);
  check('After each copy: files and size on the card vs in the folder; Complete, or Not complete with what’s missing (and it stays in line to try again)', f1.checks.length===2 && /Not complete/.test(f1.checks[0]) && /On the card2 files · /.test(f1.checks[0]) && /In the folder1 file/.test(f1.checks[0]) && /1 missing: D0100\.MP4/.test(f1.checks[0]) && /Complete/.test(f1.checks[1]) && /3 files/.test(f1.checks[1]) && f1.left.join()==='Card B:retry', f1);
  const f2 = await ev(`const k = '/Volumes/Untitled'; const files = [{path:k+'/DCIM/C0200.MP4', name:'C0200.MP4', size:5e8, at:Date.now() - 4000}, {path:k+'/DCIM/C0201.MP4', name:'C0201.MP4', size:5e8, at:Date.now() - 3000}, {path:k+'/DCIM/C0202.MP4', name:'C0202.MP4', size:5e8, at:Date.now() - 2000}];
    R116.cards[k] = {dirs:[k], G:[{day:todayStr(), files:files, cid:__c0.id}], all:0, at:Date.now()}; R119.cid = R119.cid || {}; const G = r119Groups(k); G.forEach(g => { R119.cid[g.k] = __c0.id; });
    const h = r116CardHtml(k); const t = document.createElement('div'); t.innerHTML = h; return {pv:(t.querySelector('[data-action="r121Pv"]') || {}).getAttribute ? decodeURIComponent(t.querySelector('[data-action="r121Pv"]').getAttribute('data-id')) : '', fd:!!t.querySelector('[data-action="r121Open"]')}`);
  check('Each shoot on a card has ▶ (watch a clip from it) and a Finder button', /C0201\.MP4$/.test(f2.pv) && f2.fd, f2);
  await ev(`ACTIONS.r121Pv(null, null, encodeURIComponent('/Volumes/Untitled/DCIM/C0201.MP4')); return 1`); await app.waitForTimeout(300);
  const f3 = await ev(`const p = document.getElementById('r120Pk'); const s = p && p.querySelector('video') ? p.querySelector('video').getAttribute('src') : ''; if(typeof r120PeekOff==='function') r120PeekOff(); return s`);
  check('▶ opens the clip in the little player', /C0201\.MP4/.test(f3 || ''), f3);

  // 9) B-roll linked per client after a scan
  const g1 = await ev(`__calls = []; await r121Broll([__c0.id]); return {calls:__calls, dir:R121.broll}`);
  check('After a scan, the client’s B-roll is linked into “All B-roll” (and Show opens it)', g1.calls.length===1 && g1.calls[0][0]==='broll' && /All B-roll$/.test(g1.dir), g1);

  check('No page errors', errs.length===0, errs.slice(0, 5));
  report(); await b.close();
})();
