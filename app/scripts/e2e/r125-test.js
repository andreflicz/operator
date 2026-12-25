// Round 125: models (Op on Fable, a switch per video), two edits at once + Pause / Next, "keep" answers never make a version,
// Send answers + folded questions, what Op is doing in the chat, Back with Op in Review, reference mode, a video from a video,
// Edit on an Algorithm change, Post by client (+ the phone's players), colors per tab.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r125.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')();
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`), shot = (n) => app.screenshot({path:path.join(OUT, 'r125-'+n+'.png')});
  await app.waitForTimeout(1200);
  await ev(`document.querySelectorAll('.as-ov,.overlay').forEach(o=>o.classList.add('hidden')); window.__calls = []; window.__gate = {};
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true, found:true}), edTools: async () => ({engine:true, whisper:true, model:true}), ccStatus: async () => ({found:true, version:'2.1.0'}), ccCall: async () => ({ok:true, text:'{}'}), netUp: async () => true,
      ftFiles: async () => [], ftLib: async () => [], dumpVols: async () => [], ftDirs: async () => ({ok:true, dirs:[]}), edFind: async () => [], edTranscribe: async () => ({ok:true, words:[]}), edThumbs: async () => ({}), edProbe: async () => ({}), clDeep: async () => ({}),
      opTaskStop: async (id) => { __calls.push(['stop', id]); return 1; }, opTaskStopJob: async () => 1, opTask: async (o) => { __calls.push(['task', o.id, o.model]); return {ok:true, text:'ok'}; },
      edReveal: async () => true, edOpen: async () => true, ccUsage: async () => ({ok:true, L:[]})});
    aiModels = async () => ['claude-sonnet-5-5', 'claude-haiku-5-5']; aiCall = async () => ({ok:true, j:{content:[{type:'text', text:'{}'}]}}); window.uiConfirm = async () => true; uiConfirm = window.uiConfirm;
    const C = state.business.clients; window.__c1 = C[0]; window.__c2 = C[1]; ['name', 'business', 'businessName', 'company'].forEach(k => { C[0][k] = 'JJS Construction'; C[1][k] = 'Brothers Mechanical'; });
    window.mk = function(o){ const j = r94NewJob(Object.assign({clientId:C[0].id, status:'review', dir:'/Volumes/T9/Content/JJS/Dec 16'}, o)); r94S().jobs.push(j); return j; };
    window.ver = function(v, title){ return {v:v, at:Date.now() - 60000, video:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/v'+v+'/'+title+' v'+v+'.mp4', script:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/_work/v'+v+'.py', dir:'/Volumes/T9/Ai editing/JJS Construction/2026-12-16/'+title+'/v'+v, xml:'', fx:1, plan:{title:title, duration:20, cuts:[], post:{caption:'', hashtags:[]}, notes:{questions:[]}}}; };
    window.vid = function(title, n, st, o){ const j = mk(Object.assign({title:title, status:st || 'review'}, o || {})); for(let i = 1; i <= n; i++) j.versions.push(ver(i, title)); return j; };
    window.wait = (ms) => new Promise(r => setTimeout(r, ms)); window.calls = (k) => __calls.filter(c => c[0]===k);
    window.clean = function(){ r94S().jobs.length = 0; ui.r107T = null; ui.r94Rev = null; ui.r124L = false; ui.r121Cli = ''; __calls.length = 0; R119.draft = {}; R125.live = {}; R125.focus = ''; R125.open = null; dismissToast(); };
    window.go = async function(seg, j){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = seg; ui.r107T = j ? j.id : null; if(seg==='review' && j){ ui.r94Rev = j.id; ui.r94RevV = null; } renderView(); await wait(120); };
    window.ask = function(j, items, at){ r94Push(j, 'op', 'v'+j.versions.length+' is ready.', {ask:{items:items}}); const m = j.chat[j.chat.length - 1]; if(at) m.at = at; return j.chat.length - 1; };
    window.O = (l, rec) => ({l:l, d:'', rec:!!rec});
    r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'planning'; await new Promise(r => { __gate[j.id] = r; }); if(j.cancel) throw new Error('Stopped'); j.status = 'review'; };
    r90Shoots().length = 0; clean(); return 1`);

  // ---- 1) models ----
  const m1 = await ev(`const a = await aiPickModel(); state.settings.r125Op = 'sonnet'; AI.model = null; const c = await aiPickModel(); delete state.settings.r125Op; state.settings.aiVia = 'api'; AI.model = null; AI.models = null; const d = await aiPickModel(); delete state.settings.aiVia; AI.model = null;
    const j = vid('Models', 1, 'review'); const A = r109App(); await A.opTask({id:'ed-'+j.id+'-1'}); j.r125M = 'fable'; await A.opTask({id:'ed-'+j.id+'-2'}); state.settings.r110Ed = 'sonnet'; const k = vid('Other', 1, 'review'); await A.opTask({id:'ed-'+k.id+'-3'}); delete state.settings.r110Ed; await A.opTask({id:'task-9', model:'sonnet'});
    const s = opSettingsHtml(); return {a, c, d, T:calls('task').map(x => x[2]), set:/Op’s model/.test(s) && !/<label>Brain<\\/label>/.test(s), ed:(s.match(/data-action="r110Ed"/g) || []).length};`);
  check('Op’s chat runs on Fable unless he picks another (Claude Code), and the nearest model with a key', m1.a==='claude-fable-5-2' && m1.c==='claude-sonnet-5-6' && /sonnet/.test(m1.d), m1);
  check('The editor: Opus by default, the video’s own pick wins, then the setting; other Mac jobs keep theirs', m1.T.join()==='opus,fable,sonnet,sonnet', m1);
  check('Settings → Op: Op’s model (4) instead of Brain, the editor has 3', m1.set && m1.ed===3, m1);
  const m2 = await ev(`clean(); const j = vid('Pick me', 1, 'review'); await go('review', j); const b = document.querySelector('.r125-mb'), t = b && b.textContent.trim(); b.click(); await wait(80);
    const M = Array.from(document.querySelectorAll('#appCtxMenu .ctx-item')).map(x => x.textContent.trim()); Array.from(document.querySelectorAll('#appCtxMenu .ctx-item')).find(x => /Fable/.test(x.textContent)).click(); await wait(120);
    const t2 = document.querySelector('.r125-mb').textContent.trim(); ui.r107T = 'main'; renderView(); await wait(100); const t3 = document.querySelector('.r125-mb').textContent.trim(); document.querySelector('.r125-mb').click(); await wait(80); const M2 = Array.from(document.querySelectorAll('#appCtxMenu .ctx-item')).map(x => x.textContent.trim()); ctxClose();
    return {t, M, t2, m:j.r125M, t3, M2};`);
  check('A model button by the chat box: this video’s editor (Opus / Fable / Sonnet)', m2.t==='Opus 5.6' && m2.M.join()==='✓ Opus 5.6,Opus 5.5,Fable 5.2,Sonnet 5.6,Sonnet 5.5' && m2.t2==='Fable 5.2' && m2.m==='fable', m2);
  check('In the Op chat it’s Op’s own model (Fable by default, 4 to pick from)', m2.t3==='Fable 5.2' && m2.M2.length===6, m2);

  // ---- 2) two at once, Pause, Next ----
  const q1 = await ev(`clean(); const a = vid('A', 0, 'queued'), b2 = vid('B', 0, 'queued'), c = vid('C', 0, 'queued'), d = vid('D', 1, 'queued'); r94Work(); await wait(900);
    const live1 = Object.keys(R125.live).length, run1 = calls('run').map(x => r94Job(x[1]).title).join(); await go('queue');
    const rows = () => Array.from(document.querySelectorAll('.r120-ql .r94-q')).map(r => r.querySelector('.r94-qw b').firstChild.textContent.trim()+':'+Array.from(r.querySelectorAll('button')).map(x => x.textContent.trim()).filter(x => x.length > 1).join('/'));
    const r1 = rows(); ACTIONS.r125Top(null, null, d.id); await wait(80); const r2 = rows(); ACTIONS.r125Pause(null, null, c.id); await wait(80); const r3 = rows();
    __gate[a.id](); await wait(900); const run2 = calls('run').map(x => r94Job(x[1]).title).join(), st = a.status;
    __gate[b2.id](); await wait(900); const run3 = calls('run').map(x => r94Job(x[1]).title).join(); ACTIONS.r125Resume(null, null, c.id); await wait(900); const run4 = calls('run').map(x => r94Job(x[1]).title).join();
    __gate[d.id](); __gate[c.id](); await wait(700); return {live1, run1, r1, r2, r3, run2, st, run3, run4, end:[a, b2, c, d].map(x => x.status).join(), left:Object.keys(R125.live).length, busy:R94.busy};`);
  check('Two edits run at once, never three', q1.live1===2 && q1.run1==='A,B', q1);
  check('Queue rows: Pause on each, Next on the ones further back', q1.r1.join('|')==='A:Pause|B:Pause|C:Pause|D:Next/Pause', q1);
  check('Next moves a video to the front of the line; Pause parks one (Resume)', q1.r2[2].indexOf('D:')===0 && q1.r3[3]==='C:Resume', q1);
  check('A free seat takes the bumped one, a paused one waits until Resume', q1.run2==='A,B,D' && q1.st==='review' && q1.run3==='A,B,D' && q1.run4==='A,B,D,C', q1);
  check('Everything finishes and both seats are free', q1.end==='review,review,review,review' && q1.left===0 && q1.busy===false, q1);
  const q2 = await ev(`clean(); const a = vid('Run', 1, 'queued'); r94Work(); await wait(700); R109.run['ed-'+a.id+'-1'] = a.id; ACTIONS.r125Pause(null, null, a.id); await wait(60); const stop = calls('stop').length, halt = a.r112Halt;
    delete R109.run['ed-'+a.id+'-1']; a.r112Halt = false; r94Push(a, 'op', 'Stopped.'); a.status = 'review'; __gate[a.id](); await wait(700); const mid = {st:a.status, stage:a.stage, last:a.chat[a.chat.length - 1].text, live:Object.keys(R125.live).length};
    await go('review', a); const bk = (document.querySelector('.r125-bk') || {}).textContent, chat = (document.querySelector('.r125-st') || {}).textContent; ACTIONS.r125Resume(null, null, a.id); await wait(800); const again = calls('run').length; __gate[a.id](); await wait(500); return {stop, halt, mid, bk, chat, again, end:a.status};`);
  check('Pausing the one Op is on stops its session and parks it (not “Stopped”)', q2.stop===1 && q2.halt===true && q2.mid.st==='queued' && q2.mid.stage==='Paused' && /^Paused/.test(q2.mid.last) && q2.mid.live===0, q2);
  check('Paused shows in Review and in the chat, Resume picks it back up', /Back with Op.*Paused.*Resume/.test(q2.bk) && /Paused/.test(q2.chat) && q2.again===2 && q2.end==='review', q2);

  // ---- 3) "keep" answers never start a version ----
  const k1 = await ev(`clean(); r94Run = async function(j){ __calls.push(['run', j.id]); j.status = 'review'; }; const j = vid('Keep', 2, 'review'); const i = ask(j, [{q:'How does the new song feel?', opts:[O('Keep it', 1), O('More hype')], multi:false}, {q:'Should the owner stay in?', opts:[O('Keep him', 1), O('Coral people only')], multi:false}]);
    await go('review', j); const send = () => document.querySelector('[data-action="r125QSend"]'); const dis0 = send() && send().disabled, lab = send() && send().textContent.trim();
    document.querySelectorAll('.r117-q.is-open .r117-it')[0].querySelectorAll('.r117-o')[0].click(); await wait(60); document.querySelectorAll('.r117-q.is-open .r117-it')[1].querySelectorAll('.r117-o')[0].click(); await wait(60); const dis1 = send().disabled;
    send().click(); await wait(300); const a = {st:j.status, run:calls('run').length, me:j.chat[j.chat.length - 2].text, op:j.chat[j.chat.length - 1].text, fold:document.querySelectorAll('.r125-qd .r125-ql').length, btn:document.querySelectorAll('.r125-qd button').length, txt:(document.querySelector('.r125-qd') || {}).textContent};
    const i2 = ask(j, [{q:'How does the new song feel?', opts:[O('Keep it', 1), O('More hype')], multi:false}]); renderView(); await wait(80); document.querySelectorAll('.r117-q.is-open .r117-o')[1].click(); await wait(60); send().click(); await wait(400);
    return {dis0, lab, dis1, a, b:{run:calls('run').length, last:j.chat[j.chat.length - 1].text}};`);
  check('Questions have their own Send answers button (off until something is picked)', k1.dis0===true && k1.lab==='Send answers' && k1.dis1===false, k1);
  check('Only “keep” answers: settled at once, no new version, no run', k1.a.st==='review' && k1.a.run===0 && /Keep it/.test(k1.a.me) && /^Left as it is\. v2 stands\.$/.test(k1.a.op), k1);
  check('An answered question folds to one line each, nothing to click', k1.a.fold===2 && k1.a.btn===0 && /How does the new song feel\?.*Keep it/.test(k1.a.txt), k1);
  check('An answer that changes something still goes to Op', k1.b.run===1, k1);
  const k2 = await ev(`clean(); const j = vid('Auto', 1, 'review', {r109M:'auto'}); ask(j, [{q:'Want one more line from Mario?', opts:[O('Leave it as is', 1), O('“That’s my highest cost”')], multi:false}], Date.now() - 40000); r120Tick(); await wait(200);
    const a = {run:calls('run').length, st:j.status, me:j.chat[j.chat.length - 2].text, op:j.chat[j.chat.length - 1].text};
    const k = vid('Auto 2', 1, 'review', {r109M:'auto'}); ask(k, [{q:'Which greeting should it end on?', opts:[O('Happy Holidays', 1), O('Merry Christmas')], multi:false}], Date.now() - 40000); r120Tick(); await wait(400);
    const w = vid('Auto 3', 1, 'review', {r109M:'auto'}); ask(w, [{q:'Keep the hook, or change the ending?', opts:[O('Keep the hook but change the ending', 1), O('Both stay')], multi:false}], Date.now() - 40000); r120Tick(); await wait(400);
    const s = r111Sys(j), s2 = r111Sys(Object.assign({}, j, {r109M:'ask'}));
    return {a, b:{run:calls('run').length, me:k.chat[k.chat.length - 1].text}, keep:[r125IsKeep('Keep it'), r125IsKeep('Leave it as is'), r125IsKeep('Yes, keep it'), r125IsKeep('On-screen text, like now'), r125IsKeep('Keep the hook but change the ending'), r125IsKeep('Louder'), r125IsKeep('No, only the first')], sys:/Auto is on for this video/.test(s) && /Answers that change nothing/.test(s), sys2:!/Auto is on for this video/.test(s2) && /Answers that change nothing/.test(s2)};`);
  check('Auto + “Leave it as is”: answered by the app, no version', k2.a.run===0 && k2.a.st==='review' && /Auto: your recommended picks/.test(k2.a.me) && /^Left as it is/.test(k2.a.op), k2);
  check('Auto + a real choice: goes to Op (both of them)', k2.b.run===2, k2);
  check('What counts as “keep”', k2.keep.join()==='true,true,true,true,false,false,false', k2);
  check('The editor is told about keep answers, and to ask less under Auto', k2.sys && k2.sys2, k2);
  const k3 = await ev(`clean(); const j = vid('Phone', 1, 'review'); const i = ask(j, [{q:'Song?', opts:[O('Keep it', 1), O('Another')], multi:false}]); await r72PhoneCall('edAnswer', {job:j.id, i:i, ans:[['Keep it']]}); const a = {run:calls('run').length, op:j.chat[j.chat.length - 1].text};
    const i2 = ask(j, [{q:'Song?', opts:[O('Keep it', 1), O('Another')], multi:false}]); await r72PhoneCall('edAnswer', {job:j.id, i:i2, ans:[['Keep it']], note:'but louder'}); await wait(300); return {a, run:calls('run').length};`);
  check('The phone: a keep answer is settled too; with a note it goes to Op', k3.a.run===0 && /^Left as it is/.test(k3.a.op) && k3.run===1, k3);

  // ---- 4) the chat: what Op is doing, New, no sideways scroll; Review: back with Op ----
  const c1 = await ev(`clean(); r94Work = function(){}; await wait(700); const a = vid('Waiting one', 2, 'review'), b2 = vid('Sent back', 3, 'queued'), c = vid('Sent back too', 1, 'queued'); r94Push(b2, 'op', 'x'.repeat(400)+' https://www.instagram.com/p/'+'A'.repeat(300)); await go('review', b2);
    const box = document.querySelector('.r94-msgs'), o = {st:(document.querySelector('.r125-st') || {}).textContent, bk:(document.querySelector('.r125-bk') || {}).textContent, dis:document.querySelector('[data-action="r94Approve"]').disabled, wide:box.scrollWidth - box.clientWidth, L:r124RevL().map(x => x.title).join(), lab:r124Lab(b2), font:getComputedStyle(document.querySelector('.r94-m p')).fontFamily};
    ui.r124L = true; renderView(); await wait(80); o.rows = Array.from(document.querySelectorAll('.r124-list .r124-row')).filter(r => r.classList.contains('r125-wk')).map(r => r.textContent.trim()); ui.r124L = false;
    await go('review', a); o.none = !document.querySelector('.r125-st') && !document.querySelector('.r125-bk'); return o;`);
  check('What Op is doing shows at the bottom of the chat: “Working on v4 · In line · next”', c1.st==='Working on v4 · In line · next', c1);
  check('Review: a video sent back says “Back with Op · making v4”, Done is off', /^Back with Op\s*making v4 · In line · next/.test(c1.bk) && c1.dis===true, c1);
  check('…comes after the ones waiting for him, and is marked in the switcher', c1.L==='Waiting one,Sent back,Sent back too' && c1.lab==='Back with Op · v4 in line' && c1.rows.length===2, c1);
  check('A video waiting for him has none of that', c1.none, c1);
  check('Nothing in the chat scrolls sideways; Apple’s system font', c1.wide <= 0 && /^-apple-system/.test(c1.font), c1);
  const c2 = await ev(`clean(); const a = vid('First', 1, 'review'), b2 = vid('Second', 1, 'review'); for(let i = 0; i < 4; i++) r94Push(a, i % 2 ? 'me' : 'op', 'old '+i); await go('review', a); const n0 = document.querySelectorAll('.r125-new').length; await go('review', b2); await wait(30);
    r94Push(a, 'op', 'v2 is ready.'); r94Push(a, 'op', 'One more thing.'); await go('review', a); const n1 = document.querySelectorAll('.r125-new').length, nx = document.querySelector('.r125-new').nextElementSibling.textContent; renderView(); await wait(60); const n2 = document.querySelectorAll('.r125-new').length;
    await go('review', b2); await go('review', a); return {n0, n1, nx, n2, n3:document.querySelectorAll('.r125-new').length, dn:!!document.querySelector('.r94-msgs .r125-dn')};`);
  check('A “New” line where the new messages start; gone once he has seen them', c2.n0===0 && c2.n1===1 && /v2 is ready/.test(c2.nx) && c2.n2===1 && c2.n3===0 && c2.dn, c2);

  // ---- 5) reference: inspiration or match closely ----
  const r1 = await ev(`clean(); const mkj = r94S().mk; mkj.ref = ''; await go('make'); const none = !document.querySelector('.r125-rm'); mkj.ref = '/Users/x/Downloads/ref.mp4'; renderView(); await wait(80);
    const B = () => Array.from(document.querySelectorAll('.r125-rm button')).map(x => x.textContent+(x.classList.contains('is-on') ? '*' : '')).join(); const b0 = B(); document.querySelectorAll('.r125-rm button')[1].click(); await wait(80); const b1 = B(), m = mkj.r125Ref; mkj.ref = ''; delete mkj.r125Ref;
    const j = vid('Ref', 1, 'review', {ref:'/Users/x/Downloads/ref.mp4'}); const s0 = r111Sys(j); j.r125Ref = 'close'; const s1 = r111Sys(j); const menu = r115Menu(j); const J = {actions:[{do:'refmode', mode:'close'}, {do:'set', title:'T'}]}; const k = vid('Act', 0, 'draft'); await r106Acts(k, J);
    return {none, b0, b1, m, s0:/inspiration, not a template/.test(s0) && !/Match it closely/.test(s0), s1:/Match it closely: the same song/.test(s1) && !/inspiration, not a template/.test(s1), menu:/Inspiration/.test(menu) && /Match closely/.test(menu), act:k.r125Ref, left:J.actions.map(a => a.do).join(), line:r125RefLine(j).split('\\n')[0]};`);
  check('Make: with a reference, “Inspiration” (default) or “Match closely”', r1.none && r1.b0==='Inspiration*,Match closely' && r1.b1==='Inspiration,Match closely*' && r1.m==='close', r1);
  check('The editor is told which one; a video’s Files menu has it too; Op can set it from the chat', r1.s0 && r1.s1 && r1.menu && r1.act==='close' && r1.left==='set' && /^Reference video \(look at it once\): \/Users/.test(r1.line), r1);

  // ---- 6) a video from a video; Op sees every video ----
  const v1 = await ev(`clean(); const src = vid('Christmas - Our work', 2, 'done', {song:{path:'/s/a.wav', name:'a'}, clips:[{path:'/Volumes/T9/Content/JJS/Dec 16/C1.MP4', name:'C1.MP4', on:true, dur:5}], r125Ref:'close'}); for(let i = 0; i < 20; i++) vid('Filler '+i, 1, 'review');
    const sys = r108Sys(r107Main()); const out = await opRunTool('video_from', {from:src.id, title:'Christmas - longer', message:'Add two more clips and use [file: /s/b.wav]'}); const k = r94S().jobs[r94S().jobs.length - 1]; const bad = await opRunTool('video_from', {from:'nope', message:'x'});
    const P = {out:'/o', work:'/w', cache:'/c'}; let first = ''; try{ first = await r111First(k, P); }catch(e){ first = 'ERR '+e.message; }
    await go('queue', {id:'main'}); ui.r124L = true; renderView(); await wait(80); const tag = Array.from(document.querySelectorAll('.r124-list .r124-row')).filter(r => r.querySelector('.r125-nw')).map(r => r.querySelector('span').textContent); const toast = (document.querySelector('.toast, #toast, .op-toast') || document.body).textContent.indexOf('New video') >= 0;
    return {sys:sys.indexOf(src.id+': Christmas - Our work') >= 0 && /video_from/.test(sys), out, bad, k:{st:k.status, title:k.title, from:k.r125From, song:k.song && k.song.path, clips:k.clips.length, ref:k.r125Ref, chat:k.chat[0].text, cli:k.clientId===src.clientId}, src:src.status+src.versions.length, link:R108.link===k.id, first:first.slice(-600), tag, tools:OP_TOOLS.some(t => t.name==='video_from')};`);
  check('Op’s chat is given every video, also the done ones', v1.sys && v1.tools, v1);
  check('video_from: a new queued video with the same footage, song and reference, the original untouched', v1.k.st==='queued' && v1.k.title==='Christmas - longer' && v1.k.song==='/s/a.wav' && v1.k.clips===1 && v1.k.ref==='close' && v1.k.cli && v1.src==='done2' && /Add two more clips/.test(v1.k.chat) && /in the queue/.test(v1.out) && /no video/.test(v1.bad), v1);
  check('The editor starts from that version’s script and is told to change only what he asked', /starts from another one/.test(v1.first) && /Christmas - Our work” \(v2\)/.test(v1.first) && /_work\/v2\.py/.test(v1.first), v1);
  check('The new video is linked from the chat and tagged New in the switcher', v1.link && v1.tag.join()==='Christmas - longer', v1);

  // ---- 7) an Algorithm change: Edit ----
  const a1 = await ev(`clean(); const S = r93S(); S.rules.length = 0; S.r108P = []; r108PendAdd({text:'When Andre gives a reference video, follow it closely.', scope:'general'}, 'Op chat'); r108PendAdd({text:'Second one', scope:'general'}, 'Op');
    ui.view = 'content'; ui.ctTab = 'algo'; renderView(); await wait(120); const row = () => Array.from(document.querySelectorAll('.r108-ar')).map(r => Array.from(r.querySelectorAll('button')).map(x => x.textContent.trim()).join('/')); const r0 = row();
    document.querySelectorAll('[data-action="r125PendEd"]')[1].click(); await wait(100); const ta = document.getElementById('r125PT'), v0 = ta && ta.value; ta.value = 'With a reference video, follow it closely only when I say so.'; renderView(); await wait(60); const kept = document.getElementById('r125PT').value;
    document.querySelector('[data-action="r125PendSave"]').click(); await wait(120); return {r0, v0, kept, rules:S.rules.map(r => r.text), pend:r108Pend().map(p => p.text), r1:row()};`);
  check('To approve: No / Edit / Add', a1.r0.join('|')==='No/Edit/Add|No/Edit/Add', a1);
  check('Edit: his wording survives a redraw and is what gets added', /follow it closely\.$/.test(a1.v0) && /only when I say so/.test(a1.kept) && a1.rules.join()==='With a reference video, follow it closely only when I say so.' && a1.pend.join()==='Second one', a1);
  const a2 = await ev(`clean(); const S = r93S(); S.rules.length = 0; S.r108P = []; const j = vid('Rule', 1, 'review'); r94Push(j, 'op', 'Noted.', {rule:{text:'Holiday edits are high-class.', scope:'general', state:'ask', from:'x'}}); await go('review', j);
    const b0 = Array.from(document.querySelectorAll('.r94-rb button')).map(x => x.textContent.trim()).join('/'); document.querySelector('[data-action="r125RuleEd"]').click(); await wait(100); document.getElementById('r125RT').value = 'Holiday edits: clean, client footage only.'; document.querySelector('[data-action="r125RuleSave"]').click(); await wait(150);
    return {b0, rules:S.rules.map(r => r.text), state:j.chat[j.chat.length - 1].rule.state, pend:r108Pend().length};`);
  check('The rule card in the chat has Edit too', a2.b0==='Not that/Edit/Add to the algorithm' && a2.rules.join()==='Holiday edits: clean, client footage only.' && a2.state==='ok' && a2.pend===0, a2);

  // ---- 8) Post by client; the phone ----
  const p1 = await ev(`clean(); const a = vid('JJS one', 1, 'done'), b2 = vid('JJS two', 1, 'done'), c = vid('BM one', 2, 'done', {clientId:__c2.id}); c.fin = {path:'/Volumes/T9/Ai editing/Finished/Brothers Mechanical/2026-12-24/01 BM one.mp4'}; ui.view = 'content'; ui.ctTab = 'post'; ui.r125PC = ''; renderView(); await wait(150);
    const chips = () => Array.from(document.querySelectorAll('.r125-pc button')).map(x => x.textContent.trim().replace(/\\s+/g, ' ')+(x.classList.contains('is-on') ? '*' : '')), rows = () => Array.from(document.querySelectorAll('.r94-q .r94-qw b')).map(x => x.textContent);
    const c0 = chips(), r0 = rows(); Array.from(document.querySelectorAll('.r125-pc button')).find(x => /Brothers/.test(x.textContent)).click(); await wait(120); const c1 = chips(), r1 = rows(), all = r94Ready().length;
    const d = await r72PhoneCall('postList', {}); return {c0, r0, c1, r1, all, ph:d.ready.map(x => x.title+'|'+x.vid+'|'+x.ver+'|'+(x.chat ? 'chat' : ''))};`);
  check('Post: client buttons with counts, All first', p1.c0.join('|')==='All*|Brothers Mechanical 1|JJS Construction 2' && p1.r0.length===3, p1);
  check('Picking a client shows only theirs (nothing else is changed)', p1.c1.join('|')==='All|Brothers Mechanical 1*|JJS Construction 2' && p1.r1.join()==='BM one' && p1.all===3, p1);
  check('The phone gets what to play for each (the finished copy when there is one), without the chats', p1.ph.length===3 && p1.ph[2]==='BM one|/Volumes/T9/Ai editing/Finished/Brothers Mechanical/2026-12-24/01 BM one.mp4|2|' && /JJS one v1\.mp4\|1\|$/.test(p1.ph[0]), p1);

  const p2 = await ev(`clean(); r94Work = function(){}; await wait(600); const j = vid('Phone pause', 2, 'queued'); const d0 = await r72PhoneCall('edState', {}); const x0 = d0.jobs.find(x => x.id===j.id); const d1 = await r72PhoneCall('edPause', {job:j.id}); const x1 = d1.jobs.find(x => x.id===j.id); const d2 = await r72PhoneCall('edResume', {job:j.id}); const x2 = d2.jobs.find(x => x.id===j.id);
    return {a:[x0.doing, x0.paused, x0.canPause], b:[x1.doing, x1.paused, x1.stage], c:[x2.paused, !!j.r125P]};`);
  check('The phone: the same “Working on v3 · In line” line, Pause and Resume', p2.a.join()==='Working on v3 · In line · next,false,true' && p2.b.join()==='Working on v3 · Paused,true,Paused' && p2.c.join()==='false,false', p2);

  // ---- 9) a color per tab; a video flies; away ----
  const z1 = await ev(`clean(); ui.r125PC = ''; const j = vid('Fly', 0, 'draft'); await go('make'); const s0 = document.body.getAttribute('data-r125-seg'); let flew = 0; const ob = new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => { if(n.classList && n.classList.contains('r125-fly')) flew++; }))); ob.observe(document.body, {childList:true});
    j.status = 'queued'; renderView(); await wait(150); const f1 = flew; j.status = 'review'; j.versions.push(ver(1, 'Fly')); renderView(); await wait(150); const f2 = flew; renderView(); await wait(100); const f3 = flew; ob.disconnect();
    await go('queue'); const s1 = document.body.getAttribute('data-r125-seg'); await go('review', j); const s2 = document.body.getAttribute('data-r125-seg'); ui.ctTab = 'post'; renderView(); await wait(80); const s3 = document.body.getAttribute('data-r125-seg');
    r125Away(); return {s0, s1, s2, s3, f1, f2, f3, away:document.documentElement.classList.contains('r125-away')===(document.hidden || !document.hasFocus())};`);
  check('Make / Queue / Review each set their color; off outside Studio', z1.s0==='make' && z1.s1==='queue' && z1.s2==='review' && z1.s3===null, z1);
  check('A video flies to Queue, then to Review, once each', z1.f1===1 && z1.f2===2 && z1.f3===2, z1);
  check('Not in front = animations paused', z1.away, z1);
  await ev(`clean(); const j = vid('Shot', 3, 'queued'); r94Push(j, 'me', 'make the hook faster'); const k = vid('Other one', 2, 'review'); ask(k, [{q:'How does the new song feel?', opts:[O('Keep it', 1), O('More hype')], multi:false}]); await go('review', k); return 1`); await shot('review');
  await ev(`await go('queue'); return 1`); await shot('queue');
  check('No page errors', errs.length===0, errs);
  process.exitCode = report() ? 1 : 0; await b.close();
})();
