// Round 131: every client has a brain, a chat and scripts; Scripts → Shoot → Studio → Post.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r131.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r131-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden'));
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}), edFrames: async () => [], edLs: async () => [],
      opTaskStop: async () => 1, opTaskStopJob: async () => 1, opTask: async () => ({ok:true, text:'ok'}), edReadText: async () => null, edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]})});
    aiModels = async () => ['claude-sonnet-5-5']; window.__ai = []; window.__say = [];
    aiCall = async (q) => { __ai.push(q); await new Promise(r => setTimeout(r, 60)); const next = __say.shift(); if(next) return {ok:true, j:next}; return {ok:true, j:{content:[{type:'text', text:'Who they are\\nA family builder in Brooklyn.\\nHow they talk\\nPlain, direct.'}], stop_reason:'end_turn'}}; };
    window.uiConfirm = async () => true; uiConfirm = window.uiConfirm;
    const C = state.business.clients; window.__c1 = C[0]; window.__c2 = C[1]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; C[1][k] = 'Brothers Mechanical'; });
    window.wait = (ms) => new Promise(r => setTimeout(r, ms));
    window.clean = function(){ r94S().jobs.length = 0; r94S().r131 = {cli:{}, tab:''}; r94S().r108Th = []; r90Shoots().length = 0; __ai.length = 0; __say.length = 0; ui.r131Edit = ''; ui.r131Open = ''; dismissToast(); document.querySelectorAll('.as-ov').forEach(o => o.classList.add('hidden')); };
    window.go = async function(cid){ r131S().tab = cid || __c1.id; ui.view = 'content'; ui.ctTab = 'scripts'; renderView(); await wait(200); };
    window.tool = (name, input) => ({content:[{type:'tool_use', id:'t'+Math.random(), name, input}], stop_reason:'tool_use'}); window.text = (t) => ({content:[{type:'text', text:t}], stop_reason:'end_turn'});
    r94Work = function(){}; clean(); return 1`);

  // ---- 1) the tab
  const a1 = await ev(`clean(); await go(); const tabs = [].map.call(document.querySelectorAll('.r95c-tabs .tab'), x => x.textContent.trim().replace(/\\s*\\d+$/, ''));
    return {tabs:tabs.slice(0, 3), sub:!!document.querySelector('.r95c-subr'), cl:[].map.call(document.querySelectorAll('.r131-cl button'), x => x.textContent.trim()).slice(0, 2), on:document.querySelector('.r131-cl .is-on').textContent.trim(), flow:[].map.call(document.querySelectorAll('.r131-flow span'), x => x.textContent).join('|'),
      heads:[].map.call(document.querySelectorAll('.r131 h3'), x => x.textContent), input:!!document.querySelector('.r131-chat textarea, .r131-chat [contenteditable], .r131-chat input'), thread:!!r94Job('thc'+__c1.id)};`); await shot('tab');
  check('Content starts with Scripts: the client chips, where their scripts stand, what Op knows, their scripts, their own chat', a1.tabs[0]==='Scripts' && a1.tabs[1]==='Shoot' && !a1.sub && a1.cl.join()==='JJS Construction,Brothers Mechanical' && a1.on==='JJS Construction' && a1.flow==='Scripts|To film|Filmed|In Studio|Made|Posted' && a1.heads.join('|')==='What Op knows about JJS Construction|Scripts|JJS Construction’s chat' && a1.input && a1.thread, a1);

  // ---- 2) the brain
  const b1 = await ev(`document.querySelector('[data-action="r131Learn"]').click(); await wait(40); const busy = document.querySelector('[data-action="r131Learn"]').textContent; await wait(300);
    const q = __ai[0], C = r131C(__c1.id); document.querySelector('[data-action="r131BrainEdit"]').click(); await wait(100); const ta = document.getElementById('r131Brain'); const had = ta.value; ta.value = had+'\\nNever do: stock music.'; document.querySelector('[data-action="r131BrainSave"]').click(); await wait(150);
    return {busy, sys:/working notes an agency has on one client/.test(q.system), src:/Name: JJS Construction/.test(q.messages[0].content), brain:had, saved:r131C(__c1.id).brain, shown:document.querySelector('.r131-bx').textContent, btn:document.querySelector('[data-action="r131Learn"]').textContent};`);
  check('“Learn from the app” writes what Op knows from the client’s own data; he can edit it', b1.busy==='Learning…' && b1.sys && b1.src && /^Who they are\nA family builder in Brooklyn\./.test(b1.brain) && /Never do: stock music\.$/.test(b1.saved) && /stock music/.test(b1.shown) && b1.btn==='Update it', b1);

  // ---- 3) the client's chat writes scripts into the list, never a repeat
  const c1 = await ev(`const old = r94NewJob({clientId:__c1.id, status:'done', title:'We pay your mortgage'}); r94S().jobs.push(old);
    __say.push(tool('client_scripts', {scripts:[{title:'The cheap bid', type:'ad', len:'30 seconds', script:['The cheapest bid cost her forty grand.', 'Here is what it left out.', 'Call us before you sign.'], shots:['Walking the gutted kitchen', 'Close on the contract']}, {title:'We pay your mortgage', script:['We pay your mortgage while we build.']}, {title:'One team', type:'organic', script:['One team does it all.']}]}));
    __say.push(tool('client_remember', {fact:'Their customers are brownstone owners in Brooklyn.'})); __say.push(text('Two new ones: The cheap bid, and One team.'));
    document.querySelector('[data-action="r131Write"]').click(); await wait(700); const t = r94Job('thc'+__c1.id), q = __ai[1], sys = q.system, back = __ai[__ai.length - 1].messages;
    await go(); const rows = [].map.call(document.querySelectorAll('.r131-r'), x => x.textContent.replace(/\\s+/g, ' ').trim());
    return {me:t.chat[0].text, op:t.chat[t.chat.length - 1].text, room:/# This is JJS Construction’s room/.test(sys), brain:/What you know about them:\\nWho they are\\nA family builder/.test(sys), made:/Videos made for them: We pay your mortgage/.test(sys), tools:q.tools.some(x => x.name==='client_scripts') && q.tools.some(x => x.name==='client_remember'),
      back:JSON.stringify(back), rows, n:r131C(__c1.id).scripts.length, facts:r131C(__c1.id).facts.map(f => f.t), chips:[].map.call(document.querySelectorAll('.r131-fs span'), x => x.firstChild.textContent), inBrain:/brownstone/.test(r131Brain(__c1.id)), flow:document.querySelector('.r131-flow b').textContent, other:r131C(__c2.id).scripts.length};`); await shot('scripts');
  check('“Write 5 new” asks in the client’s own chat; Op knows the room, their brain and what was already made', /^Write 5 new scripts for JJS Construction/.test(c1.me) && c1.room && c1.brain && c1.made && c1.tools && /Two new ones/.test(c1.op), c1);
  check('Scripts land in that client’s list; one they already have is refused and Op is told to write something different', c1.n===2 && c1.other===0 && /Saved to JJS Construction’s scripts: The cheap bid; One team\./.test(c1.back) && /already have these: We pay your mortgage/.test(c1.back) && c1.rows.length===2 && /The cheap bid ?ad · 30 seconds · 3 lines ?Draft/.test(c1.rows[0]) && c1.flow==='2', c1);
  check('What he says about the client is kept in their brain', c1.facts.join()==='Their customers are brownstone owners in Brooklyn.' && c1.chips.length===1 && c1.inBrain, c1);

  // ---- 4) a script goes on a shoot day and through the app
  const d1 = await ev(`document.querySelector('.r131-r').click(); await wait(250); const sh = document.querySelector('.as-ov:not(.hidden)'), lines = document.getElementById('r131L').value; document.getElementById('r131L').value = lines+'\\nNo surprises.'; const day = addDays(todayStr(), 3); document.getElementById('r131D').value = day;
    document.querySelector('[data-action="r131ToShoot"][data-id="new"]').click(); await wait(250); const s = r90Shoots()[0], v = s && s.guide.videos[0]; await go(); const row = document.querySelector('.r131-r.is-shoot'), label = row && row.querySelector('em').textContent;
    const t = (document.querySelector('.toast') || {}).textContent || ''; row.click(); await wait(300);
    return {sheet:!!sh, lines, shoot:s && s.date===day && s.clientId===__c1.id, v:v && {t:v.title, n:v.script.length, shots:v.shots.map(x => x.t).join('|'), type:v.type}, drafts:r131C(__c1.id).scripts.map(x => x.title), label, t, tab:ui.ctTab, sel:R97.sel===s.id && R98.v[s.id]===v.id, page:(document.querySelector('.r98-vr.is-on b, .r106-vr.is-on b, .is-on b') || {}).textContent, link:(function(){ ACTIONS.r119ShootMenu(document.querySelector('.r119-gear'), null, s.id); const m = document.getElementById('appCtxMenu'), t = m ? m.textContent : ''; return t; })()};`); await shot('shoot');
  check('A draft opens to edit; “New shoot day” puts it on that day as a normal Shoot video', d1.sheet && /^The cheapest bid cost her forty grand\./.test(d1.lines) && d1.shoot && d1.v && d1.v.t==='The cheap bid' && d1.v.n===4 && d1.v.shots==='Walking the gutted kitchen|Close on the contract' && d1.drafts.join()==='One team' && /^On the .+ shoot$/.test(d1.label) && /is on the .+ shoot/.test(d1.t), d1);
  check('The row opens that video on the Shoot page, and Shoot links back to the client’s scripts', d1.tab==='shoot' && d1.sel && /JJS Construction’s scripts/.test(d1.link) && /Add 1 draft script to this shoot/.test(d1.link), d1);
  const d2 = await ev(`const s = r90Shoots()[0], add = document.querySelector('#appCtxMenu [data-op="r131AllToShoot"]'), lbl = add && add.textContent; add.click(); await wait(250); const V = s.guide.videos;
    V[0].rec = Date.now(); await go(); const f1 = document.querySelector('.r131-r.is-filmed em').textContent; const j = r94NewJob({clientId:__c1.id, status:'review', title:'The cheap bid'}); j.versions.push({v:1, at:Date.now(), video:'/V/a.mp4', plan:{title:'The cheap bid', duration:30, post:{}}}); r94S().jobs.push(j); V[0].job = j.id;
    const st = () => r131Rows(__c1.id).find(r => r.title==='The cheap bid').label; const a = st(); j.status = 'done'; const b2 = st(); j.postedAt = Date.now(); const c = st(); await go();
    return {lbl, n:V.length, drafts:r131C(__c1.id).scripts.length, f1, a, b2, c, flow:[].map.call(document.querySelectorAll('.r131-flow b'), x => x.textContent).join()};`);
  check('“Add 1 draft” on a shoot day; a script’s place follows it: Filmed → To review → Made → Posted', /Add 1 draft script to this shoot/.test(d2.lbl) && d2.n===2 && d2.drafts===0 && d2.f1==='Filmed' && d2.a==='To review' && d2.b2==='Made' && d2.c==='Posted' && d2.flow==='2,1,0,0,1,1', d2);

  // ---- 5) the brain goes everywhere
  const e1 = await ev(`const j = r94NewJob({clientId:__c1.id, status:'queued', title:'New one', brief:'x'}); r94S().jobs.push(j); const ed = r111Sys(j);
    const m = r107Main(); m.chat = [{who:'me', text:'What should JJS Construction post this week?', at:Date.now()}]; const main = r108Sys(m); m.chat = [{who:'me', text:'What is the weather', at:Date.now()}]; const none = r108Sys(m); m.chat = [];
    __ai.length = 0; __say.push(tool('client_scripts', {client:'Brothers Mechanical', scripts:[{title:'No heat call', script:['No heat at 2am?', 'We pick up.']}]})); __say.push(text('Saved.')); await r94Chat('main', 'Write a script for Brothers Mechanical about no heat'); await wait(300);
    let ap = ''; try{ ap = r129Brief(__c2); }catch(x){ ap = 'ERR '+x.message; }
    const cap = []; __ai.length = 0; __say.push(text('{"caption":"c","hashtags":[]}')); const k = r94NewJob({clientId:__c1.id, status:'done', title:'Cap'}); k.versions.push({v:1, at:Date.now(), video:'/V/c.mp4', plan:{title:'Cap', duration:20, post:{}}}); r94S().jobs.push(k); await r130Write(k);
    return {ed:/# About JJS Construction[\\s\\S]*A family builder in Brooklyn[\\s\\S]*brownstone owners/.test(ed), main:/# What you know about JJS Construction\\nWho they are/.test(main), none:!/# What you know about/.test(none), bm:r131C(__c2.id).scripts.map(x => x.title).join(), ap:/Scripts waiting to be filmed[^\\n]*No heat call/.test(ap), apRaw:ap.slice(-200), cap:/About them:\\nWho they are\\nA family builder/.test(__ai[0].messages[0].content)};`);
  check('The editor, the main Op chat (when he names the client) and captions all get the client’s brain', e1.ed && e1.main && e1.none && e1.cap, e1);
  check('From the main chat, scripts go to the client he names; Autopilot leaves scripted ideas for the shoot', e1.bm==='No heat call' && e1.ap, e1);
  const f1 = await ev(`ui.view = 'business'; renderView(); await wait(200); let h = ''; try{ h = clientCardFrontHtml(__c1); }catch(x){ h = 'ERR '+x.message; } return {btn:/data-action="r131Go" data-id="[^"]+">Scripts/.test(h), err:/^ERR/.test(h) ? h : ''};`);
  check('The client’s page has a Scripts button next to Studio', f1.btn, f1);
  const g1 = await ev(`clean(); const mk = (d) => { const s = r90Shoot(__c1.id, d, true); s.guide = {ov:{}, videos:[{id:uid(), title:'Same idea', script:['a'], shots:[]}, {id:uid(), title:'Only '+d, script:['b'], shots:[]}], interview:[], broll:[], reminders:[], ideas:[]}; return s; };
    const s1 = mk('2026-11-12'), s2 = mk('2026-12-12'); s1.guide.videos[0].rec = Date.now(); const j = r94NewJob({clientId:__c1.id, status:'review', title:'From the script', shootId:s2.id, r98Vid:s2.guide.videos[1].id}); r94S().jobs.push(j);
    const R = r131Rows(__c1.id).map(r => r.title+':'+r.label); await go(); ui.ctTab = 'studio'; renderView(); await wait(200); return {R, inStudio:r108Ths().some(t => /^thc/.test(t.id)), th:!!r94Job('thc'+__c1.id) && r94Job('thc'+__c1.id).r131Cli===__c1.id};`);
  check('A doc read into two shoot days shows each script once (the copy that got furthest); a Studio video started from a script counts', g1.R.length===3 && g1.R.indexOf('Same idea:Filmed') >= 0 && g1.R.indexOf('Only 2026-12-12:To review') >= 0, g1);
  check('Client chats stay with the client (not among Studio’s Op threads)', !g1.inStudio && g1.th, g1);
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
