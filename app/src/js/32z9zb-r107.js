// ============ ROUND 107 ============
// Studio, rebuilt around one Op chat that stays put (a main chat + a chat per video) through Make, Queue and Review; a Footage
// tab (cards, adding, scanning, every client's shoots); client folders matched to the ones that exist; deleted videos come back;
// versions that make sense; videos that improve themselves, once or all night.
const R107 = {lib:null, libAt:0, ask:[], dirs:[], card:null, seen:{}, imp:null, scan:null, scanQ:[], log:{}, lost:null, load:null, fixing:false, pick:{}};
function r107App(){ const A = r94App(); return A && A.ftLib ? A : null; }
function r107S(){ const S = r94S(); if(!S.r107 || typeof S.r107!=='object') S.r107 = {}; const x = S.r107; x.bin = arr(x.bin); x.no = x.no && typeof x.no==='object' ? x.no : {}; x.mode = x.mode || 'better'; return x; }

// ================= 1) one chat: the main one, and one per video =================
function r107Main(){ const S = r94S(); if(!S.r107Main || S.r107Main.id!=='main') S.r107Main = r94NewJob({id:'main', status:'main', title:'Op'}); S.r107Main.chat = arr(S.r107Main.chat); return S.r107Main; }
r94Job = (function(base){ return function(id){ return id==='main' ? r107Main() : base.apply(this, arguments); }; })(r94Job);
function r107Busy(j){ return ['queued', 'planning', 'rendering'].indexOf(j.status) >= 0; }
function r107Seg(j){ return j.status==='draft' ? 'make' : j.status==='review' || j.status==='done' ? 'review' : 'queue'; }
// which chat is open: the one you picked, or the one that goes with the screen you're on
function r107Thread(){
  const S = r94S(), seg = r95cSeg(), L = S.jobs.filter(function(j){ return !j.drop; });
  if(seg==='review' && ui.r94Rev && ui.r94Rev!==R107.revWas){ R107.revWas = ui.r94Rev; if(L.some(function(j){ return j.id===ui.r94Rev && j.status==='review'; })) ui.r107T = ui.r94Rev; } // (opened from somewhere else: the chat follows)
  if(ui.r107T==='main') return r107Main();
  const p = ui.r107T && (ui.r107T===S.mk.id ? S.mk : L.find(function(j){ return j.id===ui.r107T; })); if(p && (r107Seg(p)===seg || p.status==='done')) return p;
  if(seg==='make') return S.mk; if(seg==='review'){ const R = L.filter(function(j){ return j.status==='review'; }); return R.find(function(j){ return j.id===ui.r94Rev; }) || R[0] || r107Main(); }
  return L.find(function(j){ return j.id===R94.job; }) || L.find(function(j){ return j.status==='waiting'; }) || L.find(r107Busy) || r107Main();
}
ACTIONS.r107T = function(el, e, id){ ui.r107T = id; ui.r94RevV = null; if(id!=='main'){ const j = r94Job(id); if(j && j.status!=='done') ui.r94Seg = r107Seg(j); if(j && j.status==='review') ui.r94Rev = id; } playTick(); renderView(); };
ACTIONS.r94Seg = (function(base){ return function(){ ui.r107T = null; ui.r94RevV = null; return base.apply(this, arguments); }; })(ACTIONS.r94Seg);
ACTIONS.r107Open = function(el, e, id){ ui.view = 'content'; ui.ctTab = 'studio'; ACTIONS.r107T(el, e, id); };
ACTIONS.r95Answer = (function(base){ return function(el, e, id){ if(ui.view!=='content' || !r94App()) return base.apply(this, arguments); ACTIONS.r107Open(el, e, id); setTimeout(function(){ const t = document.getElementById('r94Say-'+id); if(t) t.focus(); }, 60); }; })(ACTIONS.r95Answer);
r94ChatHtml = (function(base){
  return function(j){
    const tpl = document.createElement('template'); tpl.innerHTML = base.apply(this, arguments); const box = tpl.content.querySelector('.r94-msgs'); if(!box) return tpl.innerHTML;
    const L = arr(j.chat).slice(-30), M = box.querySelectorAll('.r94-m:not(.is-busy)'); L.forEach(function(m, i){ if(m.to && M[i] && r94S().jobs.concat(r94S().mk).some(function(x){ return x.id===m.to && !x.drop; })) M[i].insertAdjacentHTML('beforeend', '<button class="r107-to" data-action="r107Open" data-id="'+escapeHtml(m.to)+'">'+escapeHtml(r94Job(m.to).title || 'Open the video')+' &#8250;</button>'); });
    const hint = box.querySelector('.r94-hint'); if(hint) hint.textContent = j.id==='main' ? 'Ask about any video, or tell Op what to make.' : j.status==='draft' ? 'Tell Op what you want, like “Key Food Dec 18, flowers hype, 15 seconds.”' : 'Tell Op what to change.';
    if(r107Busy(j)) box.insertAdjacentHTML('beforeend', '<div class="r107-live" data-r107-live="'+j.id+'">'+r107Live(j)+'</div>');
    return tpl.innerHTML;
  };
})(r94ChatHtml);
// what Op is doing right now, as it happens
function r107Live(j){ const L = arr(R107.log[j.id]).slice(-5), now = j.status==='queued' ? 'In line' : (R102.at[j.id] && R102.at[j.id].t) || j.stage || R94_STAGE[j.status]; return L.filter(function(x){ return x!==now; }).slice(-4).map(function(x){ return '<p>&#10003; '+escapeHtml(x)+'</p>'; }).join('')+r101Load(now); }
setInterval(function(){
  const j = R94.job && r94Job(R94.job); if(!j || !r107Busy(j)) return; const t = String((R102.at[j.id] && R102.at[j.id].t) || j.stage || ''), L = R107.log[j.id] = arr(R107.log[j.id]);
  if(t && L[L.length - 1]!==t){ L.push(t); if(L.length > 60) L.shift(); const el = document.querySelector('[data-r107-live="'+j.id+'"]'); if(el){ const b = el.closest('.r94-msgs'), low = b && b.scrollHeight - b.scrollTop - b.clientHeight < 60; el.innerHTML = r107Live(j); if(low) b.scrollTop = b.scrollHeight; } }
}, 1000);
function r107Dot(j){ return j.status==='waiting' ? 'ask' : j.status==='failed' ? 'bad' : r107Busy(j) ? 'on' : j.status==='review' ? 'new' : ''; }
function r107ChatPanel(){
  const S = r94S(), cur = r107Thread(), L = S.jobs.filter(function(j){ return !j.drop; }), act = L.filter(function(j){ return j.status!=='done'; }).reverse(), done = L.filter(function(j){ return j.status==='done'; }).slice(-3).reverse();
  const chip = function(j, t){ const d = r107Dot(j); return '<button class="'+(j.id===cur.id ? 'is-on' : '')+'" data-action="r107T" data-id="'+j.id+'" title="'+escapeHtml(t)+'">'+(d ? '<i class="is-'+d+'"></i>' : '')+'<span>'+escapeHtml(t)+'</span></button>'; };
  return '<section class="r94-c r101-opc r107-chat"><div class="r107-th">'+chip(r107Main(), 'Op')+chip(S.mk, S.mk.title || 'New video')+act.concat(cur.status==='done' && done.indexOf(cur) < 0 ? [cur] : [], done).map(function(j){ return chip(j, j.title || 'Edit'); }).join('')+'</div>'+r94ChatHtml(cur)+'</section>';
}
afterRenderHooks.push(function(){ const b = document.querySelector('.r107-th .is-on'), k = b && b.getAttribute('data-id'); if(b && R107.thAt!==k){ R107.thAt = k; b.scrollIntoView({block:'nearest', inline:'center'}); const m = document.querySelector('.r107-chat .r94-msgs'); if(m) m.scrollTop = m.scrollHeight; } });
function r107Wrap(body){ return '<div class="r107">'+r107ChatPanel()+'<div class="r107-main">'+body+'</div></div>'; }
r101LastHtml = function(){ return ''; }; // (the last edit is in Review now, not inside the chat)
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94S().mk; if(!r94App()) return h; const tpl = document.createElement('template'); tpl.innerHTML = h; const c = tpl.content.querySelector('.r95-chatc'); if(!c) return h; c.remove();
  const dir = tpl.content.querySelector('.r91-dir'); if(dir && j.clips.length) dir.insertAdjacentHTML('beforeend', '<button class="r91-l" data-action="r107Clear">Clear</button>');
  tpl.content.querySelectorAll('.r94-clips .r91-clip').forEach(function(b){ b.insertAdjacentHTML('beforeend', '<em class="r107-x" data-action="r107Off" data-id="'+b.getAttribute('data-id')+'" title="Take it out">&times;</em>'); });
  const mk = tpl.content.querySelector('.r94-make'); if(mk){ mk.insertAdjacentHTML('beforebegin', r107ModeHtml()); const kit = tpl.content.querySelector('.r103-kit'); if(kit && kit.parentNode===mk.parentNode) mk.parentNode.appendChild(kit); }
  return r107Wrap(tpl.innerHTML);
}; })(r94MakeHtml);
r94QueueHtml = (function(base){ return function(){ return r107Wrap(base.apply(this, arguments)+r107BinBtn()); }; })(r94QueueHtml);
r94ReviewHtml = (function(base){ return function(){
  const t = r107Thread(); if(t.status==='review') ui.r94Rev = R107.revWas = t.id; const h = base.apply(this, arguments); if(!r94App()) return h; const tpl = document.createElement('template'); tpl.innerHTML = h; const op = tpl.content.querySelector('.r94-op'), rl = tpl.content.querySelector('.r94-rl'); if(op) op.remove(); if(rl) rl.remove();
  const j = t.status==='review' ? t : null, vs = tpl.content.querySelector('.r94-vs'), last = j && j.versions[j.versions.length - 1]; if(vs && last){ const b = vs.querySelector('[data-id="'+last.v+'"]'); if(b) b.textContent = 'v'+last.v+' · newest'; }
  const ra = tpl.content.querySelector('.r94-ra'), sp = ra && ra.querySelector('.r91-sp'); if(sp && j) sp.insertAdjacentHTML('afterend', '<button class="btn btn-sm" data-action="r107Better" data-id="'+j.id+'">Make it better</button>');
  return r107Wrap(tpl.innerHTML+r107BinBtn());
}; })(r94ReviewHtml);
ACTIONS.r94RevPick = (function(base){ return function(el, e, id){ ui.r107T = id; return base.apply(this, arguments); }; })(ACTIONS.r94RevPick);
// the main chat hands work to the right video's chat, and keeps a line of its own with a link to it
r94Chat = (function(base){
  return async function(id, text){
    const S = r94S(), main = id==='main', was = S.mk, draft = !main && (!id || id===was.id), r = await base.apply(this, arguments);
    if(main && r && r.job && r.job!=='main'){ const M = r107Main(), k = r94Job(r.job), op = k && arr(k.chat).filter(function(m){ return m.who==='op'; }).pop(); r94Push(M, 'me', text); r94Push(M, 'op', op ? op.text : 'On it.', {to:r.job}); }
    if(S.mk!==was){ S.mk.chat = []; if(draft || main){ const seg = r107Seg(was); if(draft && ui.r94Seg==='make') ui.r107T = was.id; if(draft && ui.r94Seg==='make') ui.r94Seg = seg; } }
    persist('business'); try{ renderView(); }catch(e){} return r;
  };
})(r94Chat);
ACTIONS.r94Make = (function(base){ return function(){ const was = r94S().mk, r = base.apply(this, arguments); if(r94S().mk!==was){ ui.r107T = was.id; renderView(); } return r; }; })(ACTIONS.r94Make);
aiCall = (function(base){
  return async function(req){
    const res = await base.apply(this, arguments), sys = req && typeof req.system==='string' ? req.system : ''; if(sys.indexOf('You are Op, the AI editor inside')!==0 || !/"id":"main"/.test(String(req.messages && req.messages[0] && req.messages[0].content || '')) || !res || !res.ok) return res;
    const t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n'), k = t.match(/\{[\s\S]*\}/); let J = null; try{ J = k && JSON.parse(k[0]); }catch(e){} if(!J || !arr(J.actions).length) return res;
    const A = arr(J.actions).filter(function(a){ return a && a.do; }), i = A.findIndex(function(a){ return /^(set|find|song|sounds|make)$/.test(a.do); }), p = A.findIndex(function(a){ return /^(use|new)$/.test(a.do); }); if(i < 0 || (p >= 0 && p < i)) return res;
    A.splice(i, 0, {do:'new'}); J.actions = A; return Object.assign({}, res, {j:Object.assign({}, res.j, {content:[{type:'text', text:JSON.stringify(J)}]})});
  };
})(aiCall);
r94JobBrief = (function(base){ return function(j){
  const o = JSON.parse(base.apply(this, arguments)), say = function(m){ return (m.who==='me' ? 'him: ' : 'Op: ')+String(m.text).slice(0, 300); };
  if(j.id==='main'){ o.this_is = 'the main chat, about everything. For one video: {"do":"use","job":id} first. For a new one: {"do":"new"} first.'; o.video_chats = r94S().jobs.filter(function(x){ return !x.drop && arr(x.chat).length; }).slice(-8).map(function(x){ return {id:x.id, title:x.title, doing:x.stage, lately:x.chat.slice(-3).map(say)}; }); }
  else if(r107Main().chat.length) o.main_chat_lately = r107Main().chat.slice(-6).map(say);
  if(r107Busy(j)) o.working_now = 'He is editing it right now ('+(j.stage || '')+'). What’s said here reaches the editor at his next step, so confirm it; no redo needed.';
  return JSON.stringify(o);
}; })(r94JobBrief);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nEvery video has its own chat, and there’s one main chat; they share your memory and the Algorithm. {"do":"better","times":1} makes a new version where you fix the weakest things yourself; {"do":"better","until":"morning"} keeps going overnight. Use them when he says make it better or work on it while he sleeps. Never put a version number in a title.'; }; })(r94ChatSys);
// said while he's working: it reaches him at the next step
r95Tool = (function(base){
  return async function(j, name, x, ctx){
    if(x && x.cutlist && x.cutlist.title) x.cutlist.title = arr(j.versions).length && j.title ? j.title : r107Title(x.cutlist.title);
    if(ctx && ctx.r107==null) ctx.r107 = j.r107At || Date.now(); const out = await base.apply(this, arguments), N = arr(j.chat).filter(function(m){ return m.who==='me' && m.at > (ctx ? ctx.r107 : Infinity); });
    if(N.length && !(ctx && (ctx.done || ctx.ask)) && Array.isArray(out)){ ctx.r107 = j.r107At = N[N.length - 1].at; out.push({type:'text', text:r95Name()+' just said in the chat (do this now, in this version): '+N.map(function(m){ return m.text; }).join('\n')}); }
    return out;
  };
})(r95Tool);

// ================= 2) versions: one title, one line of versions, and any of them can be the one you use =================
function r107Title(t){ const s = String(t || '').replace(/[\s\-–—(_.]*\bv(?:ersion)?\s?\d+\)?\s*$/i, '').trim(); return s || String(t || ''); }
r94Ver = (function(base){ return function(j){ const p = j && j.pick && arr(j.versions).find(function(v){ return v.v===j.pick; }); return p || base.apply(this, arguments); }; })(r94Ver);
ACTIONS.r94RevV = (function(base){ return function(el, e, id){ const j = r94Job(ui.r94Rev), L = j && arr(j.versions); if(L && L.length){ j.pick = Number(id)===L[L.length - 1].v ? null : Number(id); persist('business'); } return base.apply(this, arguments); }; })(ACTIONS.r94RevV);
r95AgentTask = (function(base){ return function(j){ const t = base.apply(this, arguments), n = arr(j.versions).length, p = j.pick; j.pick = null;
  return t+(p ? '\n(He wants you to start from v'+p+', the cut list above, not the newest one.)\n' : '')+(n ? '\nKeep the title “'+r107Title(j.title)+'”. ' : '\n')+'Never put a version number in the title: the app numbers versions.\n'+(j.auto ? 'Nobody is there to answer, so don’t stop to ask: decide, and put the question in your notes.\n' : ''); }; })(r95AgentTask);
afterRenderHooks.push(function(){ const j = ui.r94Seg==='review' && r94Job(ui.r94Rev); if(j && j.pick && ui.r94RevV==null) ui.r94RevV = j.pick; });

// ================= 3) videos that make themselves better =================
const R107_MODES = [['once', 'One version'], ['better', 'Improves it once'], ['night', 'Works overnight']], R107_CAP = 12;
const R107_FIX = 'Make it better. Nobody pointed at one thing: watch your last version like a picky editor who didn’t make it. The first two seconds, dead air, weak or repeated shots, pacing, captions (timing, spelling), B-roll, graphics, sound, the ending, and every rule in the Algorithm. Write down the 3 to 5 weakest things, fix all of them, and keep what already works. It has to be clearly better, not just different. Put what you changed in notes.guesses.';
function r107Morning(){ const d = new Date(); if(d.getHours() >= 5) d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); return d.getTime(); }
function r107Auto(m){ return m==='night' ? {until:r107Morning()} : m==='better' ? {left:1} : null; }
function r107ModeHtml(){ const m = r107S().mode; return '<div class="r107-mode">'+R107_MODES.map(function(x){ return '<button class="'+(m===x[0] ? 'is-on' : '')+'" data-action="r107Mode" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>'; }
ACTIONS.r107Mode = function(el, e, id){ r107S().mode = id; persist('business'); playTick(); renderView(); };
r94Queue = (function(base){ return function(j){ const d = j.status==='draft', r = base.apply(this, arguments); if(r && d){ j.auto = r107Auto(r107S().mode); persist('business'); } return r; }; })(r94Queue);
function r107Again(j, auto, why){ if(auto!==undefined) j.auto = auto; j.redo = why || R107_FIX; j.status = 'queued'; j.prog = 0; j.err = ''; j.stage = R94_STAGE.queued; const S = r94S(); S.jobs = S.jobs.filter(function(x){ return x!==j; }).concat([j]); persist('business'); setTimeout(r94Work, 50); }
ACTIONS.r107Better = function(el, e, id){ ui.r107B = {id:id, on:{}}; ui.r107B.on[id] = 1; addSheetOpen('r107Better', r107BetterHtml); };
function r107BetterHtml(){
  const B = ui.r107B || {on:{}}, L = r94S().jobs.filter(function(j){ return !j.drop && (j.status==='review' || j.status==='failed' && arr(j.versions).length); });
  return asHead('&#10024;', 'Make it better')+'<div class="r107-bl">'+L.map(function(j){ return '<button class="'+(B.on[j.id] ? 'is-on' : '')+'" data-action="r107BetterT" data-id="'+j.id+'"><i>'+(B.on[j.id] ? '&#10003;' : '')+'</i><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j))+' · v'+arr(j.versions).length+'</span></button>'; }).join('')+'</div>'+
    '<div class="as-f"><button class="btn" data-action="r107BetterGo" data-id="night">Work until morning</button><button class="btn btn-primary hs-go" data-action="r107BetterGo" data-id="better">One better version</button></div>';
}
ACTIONS.r107BetterT = function(el, e, id){ const B = ui.r107B; if(B.on[id]) delete B.on[id]; else B.on[id] = 1; addSheetRefresh('r107Better'); };
ACTIONS.r107BetterGo = function(el, e, k){ const L = r94S().jobs.filter(function(j){ return ui.r107B.on[j.id] && !r107Busy(j); }); if(!L.length) return; L.forEach(function(j){ r107Again(j, k==='night' ? r107Auto('night') : null); r94Push(j, 'me', k==='night' ? 'Keep making it better until morning.' : 'Make it better.'); j.r107At = Date.now(); }); persist('business'); addSheetClose('r107Better'); ui.r107T = L[0].id; ui.r94Seg = 'queue'; showToast(k==='night' ? 'Op works on '+(L.length===1 ? 'it' : 'all '+L.length)+' until 7 AM, or until your Claude usage runs out. Keep the Mac open and plugged in.' : 'Op’s on it.', {icon:'&#10024;', duration:k==='night' ? 8000 : 3000}); renderView(); };
r106Acts = (function(base){ return async function(j, J){ const B = arr(J.actions).find(function(a){ return a && a.do==='better'; }); if(B){ J.actions = J.actions.filter(function(a){ return a!==B; }); const u = J.actions.find(function(a){ return a && a.do==='use'; }), k = u ? r94Job(u.job) : j; if(k && k.id!=='main' && !r107Busy(k) && arr(k.versions).length) r107Again(k, B.until ? r107Auto('night') : null); else if(k && r107Busy(k)) k.auto = B.until ? r107Auto('night') : {left:1}; } return base.apply(this, arguments); }; })(r106Acts);
aiCall = (function(base){ return async function(req){ const res = await base.apply(this, arguments), sys = req && typeof req.system==='string' ? req.system : ''; if(sys.indexOf('You are Op, the AI editor inside')!==0 || !res || !res.ok) return res; const m = /"id":"([^"]+)"/.exec(String(req.messages[0].content || '')), j = m && r94Job(m[1]), t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n'), k = t.match(/\{[\s\S]*\}/); let J = null; try{ J = k && JSON.parse(k[0]); }catch(e){} if(!j || !J || !arr(J.actions).some(function(a){ return a && a.do==='better'; })) return res; return Object.assign({}, res, {j:Object.assign({}, res.j, {content:[{type:'text', text:JSON.stringify(await r106Acts(j, J))}]})}); }; })(aiCall);
r94Run = (function(base){
  return async function(j){
    const n = arr(j.versions).length; j.r107At = Date.now(); R107.log[j.id] = []; try{ const A = r107App(); if(A) A.edAwake(true); }catch(e){}
    try{ await r107Choose(j); const r = await base.apply(this, arguments); if(j.status==='review' && j.versions.length > n){ r107Said(j); r107Next(j); } return r; }
    catch(e){ const a = j.auto; j.auto = null; if(a && j.versions.length && !j.cancel){ j.status = 'review'; j.redo = ''; j.stage = R94_STAGE.review; r94Push(j, 'op', 'I stopped at v'+j.versions.length+': '+String(e && e.message || e).slice(0, 200)); return; } throw e; }
    finally { try{ const A = r107App(); if(A && !r94S().jobs.some(function(x){ return x!==j && r107Busy(x); }) && !r107Busy(j)) A.edAwake(false); }catch(e){} }
  };
})(r94Run);
// the choices he made (on a "make it better" pass: what he changed) go in the chat with the version
function r107Said(j){ const v = j.versions[j.versions.length - 1], G = arr(v && v.plan && v.plan.notes && v.plan.notes.guesses), m = arr(j.chat).filter(function(x){ return x.who==='op'; }).pop(); if(G.length && m && m.at > j.r107At) m.text += '\n\n'+(j.versions.length > 1 ? 'What changed:' : 'What I went with:')+'\n'+G.map(function(g){ return '• '+g; }).join('\n'); }
// after a version: what you said while he was finishing, then his own next pass, then it's yours to review
function r107Next(j){
  const late = arr(j.chat).filter(function(m){ return m.who==='me' && m.at > j.r107At; }); ui.r94RevV = null; if(late.length){ r107Again(j, undefined, late.map(function(m){ return m.text; }).join('\n')); return; }
  const a = j.auto; if(a && (a.left > 0 || a.until > Date.now() + 10*60000) && j.versions.length < R107_CAP){ if(a.left) a.left--; r107Again(j, a.until || a.left ? a : null); return; }
  j.auto = null; persist('business'); if(ui.view==='content' && ui.r94Seg==='queue' && r107Thread()===j){ ui.r94Seg = 'review'; ui.r94Rev = ui.r107T = j.id; }
}
// a whole shoot (more than he can study closely): he picks the clips for this video from the scan first
async function r107Choose(j){
  const A = r107App(), L = r102On(j); if(!A || L.length <= R102_MAX || arr(j.versions).length) return; j.status = 'planning'; r94Set(j, 'Choosing the clips', 0.02);
  try{
    const F = await A.ftFiles({dir:j.dir}), N = {}; arr(F).forEach(function(f){ if(f.note) N[f.path] = f.note; }); const K = L.filter(function(c){ return N[c.path]; }); if(K.length < L.length*0.6) return;
    const ids = await aiModels(), res = await aiCall({model:arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel(), max_tokens:1500, messages:[{role:'user', content:'Pick the clips for this video: the ones with its lines, plus B-roll that fits. At most 16.\n\nThe video: '+(j.title || '')+'\n'+String(j.brief || (j.doc && j.doc.text) || '').slice(0, 8000)+'\n'+arr(j.chat).filter(function(m){ return m.who==='me'; }).slice(-8).map(function(m){ return m.text; }).join('\n')+'\n\nClips:\n'+K.map(function(c, i){ return (i + 1)+'. '+c.name+(c.dur ? ' ('+c.dur+'s)' : '')+' '+N[c.path]; }).join('\n').slice(0, 60000)+'\n\nAnswer with JSON only: {"clips":[1,2]}'}]});
    const t = res && res.ok ? arr(res.j.content).map(function(b){ return b.text || ''; }).join('') : '', P = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).clips.map(function(i){ return K[i - 1]; }).filter(Boolean).slice(0, R102_MAX); if(!P.length) return;
    L.forEach(function(c){ c.on = P.indexOf(c) >= 0; }); r94Push(j, 'op', 'I picked '+P.length+' of the '+L.length+' clips for this one.'); j.r107At = Date.now(); persist('business');
  }catch(e){}
}

// ================= 4) deleted videos come back =================
r98Drop = (function(base){ return function(j){ if(j && (arr(j.versions).length || arr(j.chat).length)){ const c = JSON.parse(JSON.stringify(j)); c.drop = false; c.cancel = false; c.status = arr(c.versions).length ? 'review' : 'failed'; c.err = 'Stopped'; c.auto = null; const S = r107S(); S.bin = [{id:uid(), at:Date.now(), job:c}].concat(S.bin.filter(function(b){ return b.job.id!==c.id; })).slice(0, 30); } const r = base.apply(this, arguments); if(ui.r107T===(j && j.id)) ui.r107T = null; return r; }; })(r98Drop);
function r107BinBtn(){ return r107App() ? '<button class="r94-lnk r107-bin" data-action="r107Bin">&#128465; Deleted videos</button>' : ''; }
ACTIONS.r107Bin = function(){ R107.lost = null; addSheetOpen('r107Bin', r107BinHtml); r107Lost(); };
async function r107Lost(){
  const A = r107App(); if(!A) return; const S = r94S(), have = [], G = {}; S.jobs.concat(r107S().bin.map(function(b){ return b.job; })).forEach(function(j){ arr(j.versions).forEach(function(v){ if(v.dir) have.push(v.dir); }); });
  let L = []; try{ L = arr(await A.ftLost({have:have})); }catch(e){} L.forEach(function(x){ const k = x.client+'|'+x.date+'|'+r107Title(x.title).toLowerCase(); (G[k] = G[k] || []).push(x); }); R107.lost = Object.keys(G).map(function(k){ return G[k]; }).reverse(); addSheetRefresh('r107Bin');
}
function r107BinHtml(){
  const row = function(t, s, id){ return '<div class="r98-ar"><div><b>'+escapeHtml(t)+'</b><span>'+escapeHtml(s)+'</span></div><button class="btn btn-sm" data-action="r107Back" data-id="'+id+'">Bring back</button></div>'; }, B = r107S().bin, n = function(k){ return k+' version'+(k===1 ? '' : 's'); };
  const a = B.map(function(b){ return row(b.job.title || 'Edit', r94CliName(b.job)+' · '+n(arr(b.job.versions).length), 'b|'+b.id); }).join(''), l = arr(R107.lost).map(function(g, i){ return row(r107Title(g[0].title), g[0].client+' · '+n(g.length), 'l|'+i); }).join('');
  return asHead('&#128465;', 'Deleted videos')+'<div class="r107-bl is-l">'+a+l+(R107.lost===null ? r101Load('Looking on your drives') : !a && !l ? '<div class="r98-none">Nothing here.</div>' : '')+'</div>';
}
ACTIONS.r107Back = function(el, e, id){
  const p = String(id).split('|'), S = r94S(), X = r107S(); let j;
  if(p[0]==='b'){ const b = X.bin.find(function(x){ return x.id===p[1]; }); if(!b) return; j = b.job; X.bin = X.bin.filter(function(x){ return x!==b; }); }
  else { const g = R107.lost && R107.lost[Number(p[1])]; if(!g) return; const q = g[0].cut && g[0].cut.project || {}, nm = String(q.client || g[0].client).toLowerCase(), c = arr(state.business.clients).find(function(c){ return String(c.business || c.name || '').toLowerCase()===nm; });
    j = r94NewJob({status:'review', clientId:c ? c.id : '', niche:q.niche || (c ? r93ClientNiche(c) : 'personal'), title:r107Title(q.title || g[0].title), dir:q.shoot_folder || '', prog:1, stage:R94_STAGE.review});
    j.versions = g.map(function(x, i){ const t = x.cut, cl = {title:j.title, cuts:arr(t.cuts), captions:arr(t.captions), graphics:arr(t.graphics), broll:arr(t.broll), grade:t.grade, music:t.music, sfx:arr(t.sfx), duration:Number(t.duration) || 0}, nt = t.notes || {}; return {v:i + 1, at:x.at, dir:x.dir, video:x.video, xml:x.xml, redo:'', cutlist:cl, plan:{title:j.title, format:'', cuts:cl.cuts, duration:cl.duration, post:t.post || {caption:'', hashtags:[]}, notes:{guesses:arr(nt.guesses), questions:arr(nt.questions), not_checked:arr(nt.not_checked)}}}; });
    const seen = {}; j.clips = []; j.versions.forEach(function(v){ v.cutlist.cuts.forEach(function(c){ if(c && c.file && !seen[c.file]){ seen[c.file] = 1; j.clips.push({path:c.file, name:c.file.split('/').pop(), dur:0, on:true}); } }); }); j.r102Lock = !!j.clips.length; { const Q = j.versions[j.versions.length - 1].plan.notes.questions; r94Push(j, 'op', 'Brought back from '+g[0].client+', '+g[0].date+'.'+(Q.length ? '\n\n'+Q.map(function(q){ return '• '+q; }).join('\n') : '')); } R107.lost.splice(Number(p[1]), 1); }
  S.jobs.push(j); persist('business'); addSheetClose('r107Bin'); ui.r107T = j.id; ui.r94Seg = r107Seg(j); if(j.status==='review') ui.r94Rev = j.id; playTick(); showToast('“'+(j.title || 'It')+'” is back.', {icon:'&#8634;'}); renderView();
};

// ================= 5) the clips in Make: easy to take out, and nothing jumps while they load =================
r94LoadClips = (function(base){
  return async function(j, res, quiet){
    const A = r94App(); if(quiet || !A || !res || j!==r94S().mk || (j.r102Lock && arr(j.clips).length)) return base.apply(this, arguments);
    const tok = R107.load = {}, was = {}; arr(j.clips).forEach(function(c){ was[c.path] = c; }); j.dir = res.dir; j.clips = arr(res.files).slice(0, 400).map(function(f){ const o = was[f.path]; return {path:f.path, name:f.name, dur:o ? o.dur : 0, on:o ? o.on : true}; }); persist('business'); renderView();
    for(const c of j.clips.slice()){
      if(R107.load!==tok) return; if(!c.dur) try{ const p = await A.edProbe(c.path); if(p){ c.dur = Math.round(p.dur*10)/10; c.w = p.w; c.h = p.h; c.fps = p.fps; } }catch(e){}
      if(R91.ready && !R91.thumbs[c.path]) try{ const f = await A.edFrames(c.path, [Math.min(1, (c.dur || 2)/2)], 240); if(f && f[0]) R91.thumbs[c.path] = f[0]; }catch(e){}
      const t = j===r94S().mk && document.querySelector('.r94-clips .r91-clip[data-id="'+j.clips.indexOf(c)+'"]'), th = R91.thumbs[c.path], i = t && t.querySelector('i'); if(t && i && th) i.outerHTML = '<img src="data:image/jpeg;base64,'+th+'" alt="">'; if(t && c.dur) t.querySelector('span').textContent = r91Sec(c.dur);
    }
    persist('business');
  };
})(r94LoadClips);
ACTIONS.r107Clear = function(){ const j = r94S().mk; R107.load = null; j.clips = []; j.dir = ''; j.find = ''; j.r102Lock = false; j.r102Go = false; delete R102.err[j.id]; R93.finds = null; persist('business'); playTick(); renderView(); };
ACTIONS.r107Off = function(el, e, id){ if(e && e.stopPropagation) e.stopPropagation(); const j = r94S().mk; j.clips.splice(Number(id), 1); if(!j.clips.length) return ACTIONS.r107Clear(); persist('business'); renderView(); };

// ================= 6) client folders: the ones that exist =================
function r107Cx(s){ return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function r107Names(id){ const c = r90Cli(id); return (c ? [c.business || c.name] : [r95Name(), 'me', 'personal']).map(r107Cx).filter(Boolean); }
function r107Guess(id, dirs){
  const W = r107Names(id), ex = dirs.filter(function(d){ return W.indexOf(r107Cx(d)) >= 0; }); if(ex.length===1) return ex[0]; if(!id || ex.length) return '';
  const P = dirs.filter(function(d){ const n = r107Cx(d); return n.length > 3 && W.some(function(w){ return w.length > 3 && (n.indexOf(w) >= 0 || w.indexOf(n)===0); }); }); return P.length===1 ? P[0] : '';
}
function r107Par(p){ return p.slice(0, p.lastIndexOf('/')); }
async function r107Use(id, dir){ const A = r107App(), K = r103Kit(id), i = await A.ftSub({dir:dir, id:id}); if(!i || !i.ok) return false; K.dir = dir; K.tmp = ''; if(i.logo && !K.logo) K.logo = i.logo; R105.info[dir] = i; return true; }
// sure ones are used as they are; the rest are asked about, never made up
async function r107Match(ids){
  const A = r107App(), S = r105S(); if(!A || !S.root) return false; const r = await A.ftDirs({root:S.root}); if(!r || !r.ok) return false; R107.dirs = r.dirs; const ask = [];
  for(const id of ids || r94Clients().map(function(c){ return c.id; })){ const K = r103Kit(id); if(K.dir){ if(r107Par(K.dir)!==S.root || r.dirs.indexOf(K.dir.slice(S.root.length + 1)) >= 0) continue; K.dir = ''; } const g = r107Guess(id, r.dirs); if(!g || !await r107Use(id, S.root+'/'+g)) ask.push(id); }
  if(!ids) R107.ask = ask.filter(function(id){ return !r107S().no['f|'+id]; }); persist('business'); return true;
}
// once: a main folder that turns out to be one client's own folder moves up to the folder that holds them all
async function r107Fix(){
  const A = r107App(), S = r105S(); if(!A || !S.root || R107.fixing) return; R107.fixing = true;
  try{
    const r = await A.ftDirs({root:S.root}); if(!r || !r.ok) return; const up = r107Par(S.root), me = S.root.split('/').pop();
    if(!r107S().ok && r107Par(up) && up!=='/Volumes' && r94Clients().some(function(c){ return r107Guess(c.id, [me]); })){ const old = S.root; S.root = up; Object.keys(r94S().r103Kits || {}).forEach(function(k){ const K = r103Kit(k); if(K.dir && K.dir.indexOf(old+'/')===0) K.dir = ''; }); if(r104S().dest===old) r104S().dest = up; }
    r107S().ok = 1; await r107Match(); R105.info = {}; R107.lib = null; if(ui.view==='content') renderView();
  } finally { R107.fixing = false; }
}
setTimeout(function(){ if(!r107App()) return; r107Fix().catch(function(){}); }, 2500);
R105.tried = new Proxy(R105.tried || {}, {get:function(o, k){ return r107App() ? 1 : o[k]; }}); // (the old "make a folder for everyone" never runs again)
r105Make = (function(base){ return async function(ids, temp){ const S = r105S(); if(r107App() && S.root){ try{ await r107Match(ids); }catch(e){} const left = ids.filter(function(id){ return !r103Kit(id).dir; }); if(!left.length) return {ok:true, clients:ids.map(function(id){ return Object.assign({id:id}, R105.info[r103Kit(id).dir] || {ok:true, dir:r103Kit(id).dir}); })}; return base.call(this, left, temp); } return base.apply(this, arguments); }; })(r105Make);
ACTIONS.r105Root = (function(base){ return async function(){
  const A = r107App(); if(!A) return base.apply(this, arguments); let d = await A.dumpPickDest(); if(!d) return; if(/\/Library\/CloudStorage\//.test(d)){ showToast('Pick a folder on a drive or this Mac. Op can’t edit straight from a cloud folder.', {icon:'&#128193;', duration:7000}); return; }
  const me = d.split('/').pop(), c = r94Clients().find(function(c){ return r107Guess(c.id, [me]); }), up = r107Par(d); if(c && r107Par(up) && up!=='/Volumes' && await uiConfirm({title:'That’s '+r90CliName(c.id)+'’s own folder', text:'Pick the folder that holds all your clients. Use “'+up.split('/').pop()+'”?', ok:'Use '+up.split('/').pop()})) d = up; else if(c) return;
  r105S().root = d; r107S().ok = 1; Object.keys(r94S().r103Kits || {}).forEach(function(k){ r103Kit(k).dir = ''; }); Object.keys(r107S().no).forEach(function(k){ if(k.indexOf('f|')===0) delete r107S().no[k]; }); await r107Match(); R105.info = {}; R107.lib = null; persist('business'); ui.ctTab = 'footage'; renderView();
}; })(ACTIONS.r105Root);
ACTIONS.r107Dir = async function(el, e, id){ const s = document.getElementById('r107D_'+id), v = s && s.value; if(!v) return; let ok = true; if(v==='no') r107S().no['f|'+id] = 1; else if(v==='new'){ const A = r107App(), r = await A.clMake({root:r105S().root, clients:[{id:id, name:r105Name(id), logo:r103Kit(id).logo}]}); ok = !!(r && r.ok && r.clients[0]); if(ok){ r103Kit(id).dir = r.clients[0].dir; R105.info[r.clients[0].dir] = r.clients[0]; } } else ok = await r107Use(id, r105S().root+'/'+decodeURIComponent(v.slice(2))); if(!ok){ showToast('Couldn’t use that folder. Is the drive plugged in?', {icon:'&#128193;'}); return; } R107.ask = R107.ask.filter(function(x){ return x!==id; }); R107.lib = null; persist('business'); renderView(); };
document.addEventListener('change', function(e){ const t = e.target; if(t && t.id && t.id.indexOf('r107D_')===0) ACTIONS.r107Dir(null, null, t.id.slice(6)); });

// ================= 7) Footage: cards, adding, every client's shoots, scanning =================
if(R95C_TABS.every(function(x){ return x[0]!=='footage'; })) R95C_TABS.splice(1, 0, ['footage', 'Footage']);
function r107Sz(b){ return b >= 1e12 ? (b/1e12).toFixed(1)+' TB' : r104Sz(b); }
async function r107Lib(force){
  const A = r107App(); if(!A || R107.libBusy || (!force && R107.lib && Date.now() - R107.libAt < 60000)) return; const C = r94Clients().map(function(c){ return c.id; }).concat(['']).filter(function(id){ return r103Kit(id).dir; }); R107.libBusy = true;
  try{ R107.lib = arr(await A.ftLib({clients:C.map(function(id){ return {id:id, dir:r103Kit(id).dir}; })})); }catch(e){ R107.lib = R107.lib || []; } R107.libAt = Date.now(); R107.libBusy = false; if(ui.ctTab==='footage' && ui.view==='content') renderView();
}
function r107When(s){ return s.name ? (/^\d{4}-\d\d-\d\d/.test(s.name) ? fmtDateShort(s.name.slice(0, 10))+s.name.slice(10) : s.name) : 'Not in a folder'; }
function r107Key(s){ return encodeURIComponent((s.loose ? '1' : '0')+s.dir); }
function r107Row(c, s){
  const b = R107.scan && R107.scan.dir===s.dir && !!R107.scan.loose===!!s.loose, q = R107.scanQ.some(function(x){ return x.dir===s.dir && !!x.loose===!!s.loose; }), all = s.noted >= s.n, sort = all && !s.loose && !s.all && s.broll > s.sorted, k = c.id+'|'+r107Key(s);
  return '<div class="r107-r"><div class="r107-rn"><b>'+escapeHtml(r107When(s))+'</b><span>'+s.n+' clip'+(s.n===1 ? '' : 's')+' · '+r107Sz(s.size)+'</span></div>'+
    (b ? '<div class="r107-pg"><u><i style="width:'+Math.round(100*R107.scan.n/Math.max(1, R107.scan.total))+'%"></i></u><small>'+R107.scan.n+' of '+R107.scan.total+'</small></div><button class="btn btn-ghost btn-sm" data-action="r107Stop">Stop</button>' : q ? '<em>In line</em>' : all ? '<em class="is-ok">&#10003; Scanned</em>'+(sort ? '<button class="btn btn-ghost btn-sm" data-action="r107Sort" data-id="'+k+'">Sort B-roll ('+(s.broll - s.sorted)+')</button>' : '') : '<button class="btn btn-ghost btn-sm" data-action="r107Scan" data-id="'+k+'">'+(s.noted ? 'Scan '+(s.n - s.noted)+' more' : 'Scan')+'</button>')+
    '<button class="btn btn-sm" data-action="r107Make" data-id="'+k+'">Make a video</button></div>';
}
function r107Html(){
  const A = r107App(); if(!A) return '<div class="r94-empty"><b>Open Operator on your Mac.</b></div>'; r107Lib(); const root = r105S().root, P = R107.imp;
  const add = P ? '<section class="r94-c r107-add is-busy"><h3>'+escapeHtml(P.label)+'</h3><div class="r107-pg"><u><i style="width:'+(P.total ? Math.round(100*P.bytes/P.total) : 0)+'%"></i></u><small>'+(P.n ? P.i+' of '+P.n : 'Starting')+'</small></div><button class="btn btn-ghost btn-sm" data-action="r104Stop">Stop</button></section>'
    : '<section class="r94-c r107-add" data-r107-drop="1"><h3>'+(R107.looking ? r101Load('Looking at the clips') : 'Drop a card or a folder here')+'</h3><div class="row">'+Object.keys(R107.seen).map(function(p){ return '<button class="btn btn-sm" data-action="r107From" data-id="'+encodeURIComponent(p)+'">&#128190; '+escapeHtml(p.split('/').pop())+'</button>'; }).join('')+'<button class="btn btn-primary btn-sm" data-action="r107Add">Pick a folder</button></div></section>';
  if(!root) return '<div class="r107-ft"><section class="r94-c r107-add"><h3>Which folder holds all your clients?</h3><button class="btn btn-primary btn-sm" data-action="r105Root">Pick it</button></section></div>';
  const opt = '<option value="">Pick…</option>'+R107.dirs.map(function(d){ return '<option value="d|'+encodeURIComponent(d)+'">'+escapeHtml(d)+'</option>'; }).join('')+'<option value="new">Make a new folder</option><option value="no">Not now</option>';
  const ask = R107.ask.filter(function(id){ return !r103Kit(id).dir; }), q = ask.length ? '<section class="r94-c"><div class="r94-sh"><h3>Which folder is theirs?</h3></div>'+ask.map(function(id){ return '<div class="r107-r"><div class="r107-rn"><b>'+escapeHtml(r90CliName(id))+'</b></div><select class="input input-sm" id="r107D_'+id+'">'+opt+'</select></div>'; }).join('')+'</section>' : '';
  const L = arr(R107.lib), todo = L.reduce(function(a, c){ return a + c.shoots.reduce(function(b, s){ return b + s.n - s.noted; }, 0); }, 0);
  const lib = R107.lib===null ? '<section class="r94-c">'+r101Load('Looking through your folders')+'</section>' : L.map(function(c){ const open = ui.r107O && ui.r107O[c.id], S = open ? c.shoots : c.shoots.slice(0, 5); return '<section class="r94-c r107-cl"><div class="r94-sh"><h3>'+escapeHtml(c.id ? r90CliName(c.id) : 'Me')+'</h3><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r105Open" data-id="'+encodeURIComponent(c.dir)+'">Open folder</button></div>'+(!c.ok ? '<div class="r98-none">The drive isn’t plugged in.</div>' : S.map(function(s){ return r107Row(c, s); }).join('') || '<div class="r98-none">No footage yet.</div>')+(c.shoots.length > 5 ? '<button class="r94-lnk" data-action="r107More" data-id="'+c.id+'">'+(open ? 'Show less' : 'Show all '+c.shoots.length)+'</button>' : '')+'</section>'; }).join('');
  return '<div class="r107-ft">'+add+q+(L.length ? '<div class="r107-lh"><h3>Your footage</h3><span class="r91-sp"></span>'+(todo && !R107.scan ? '<button class="btn btn-sm" data-action="r107All">Scan everything ('+todo+')</button>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r105Root">'+escapeHtml(root.split('/').pop())+' · Change</button></div>' : '')+lib+'</div>';
}
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(r95cTab()!=='footage') return h; return h.replace(/<div class="r95c-subr">[\s\S]*?<\/div>/, '').replace(/(<div class="tab-panel r95c-p" data-key="content-footage">)[\s\S]*$/, function(m, a){ return a+r107Html()+'</div></div>'; }); }; })(r95cHtml);
ACTIONS.r107More = function(el, e, id){ ui.r107O = ui.r107O || {}; ui.r107O[id] = !ui.r107O[id]; renderView(); };
function r107Pick(id){ const p = String(id).split('|'), k = decodeURIComponent(p.slice(1).join('|')); return {cid:p[0], loose:k[0]==='1', dir:k.slice(1)}; }
ACTIONS.r107Make = async function(el, e, id){
  const A = r107App(), x = r107Pick(id), S = r94S(), j = S.mk; if(j.clips.length && j.dir!==x.dir && (j.brief || j.doc || j.r98Vid) && !await uiConfirm({title:'Use this footage for “'+(j.title || 'your new video')+'”?', text:'It replaces the clips that are in it now.', ok:'Use it'})) return;
  const F = arr(await A.ftFiles({dir:x.dir, loose:x.loose})); if(!F.length){ showToast('No clips in there.', {icon:'&#128193;'}); return; } if(j.clientId!==x.cid){ j.clientId = x.cid; j.niche = r93ClientNiche(r94Cli(j)); }
  ui.ctTab = 'studio'; ui.r94Seg = 'make'; ui.r107T = null; j.clips = []; r102Load(j, {dir:x.dir, files:F.map(function(f){ return {path:f.path, name:f.name}; })}); renderView();
};

// ---- scanning: one quick look (and listen) per clip, remembered for good ----
ACTIONS.r107Scan = function(el, e, id){ r107ScanAdd([r107Pick(id)]); };
ACTIONS.r107All = async function(){ const L = []; arr(R107.lib).forEach(function(c){ c.shoots.forEach(function(s){ if(s.noted < s.n) L.push({cid:c.id, dir:s.dir, loose:!!s.loose, k:s.n - s.noted}); }); }); const n = L.reduce(function(a, x){ return a + x.k; }, 0); if(!n || !await uiConfirm({title:'Scan '+n+' clips?', text:'It runs in the background and uses some of your Claude usage. You can stop any time and pick it up later.', ok:'Scan them'})) return; r107ScanAdd(L); };
ACTIONS.r107Stop = function(){ R107.scanQ = []; if(R107.scan) R107.scan.stop = true; renderView(); };
function r107ScanAdd(L){ L.forEach(function(x){ if(!R107.scanQ.some(function(y){ return y.dir===x.dir && !!y.loose===!!x.loose; })) R107.scanQ.push(x); }); r107ScanRun(); renderView(); }
async function r107ScanRun(){
  if(R107.scan) return; const A = r107App(), x = R107.scanQ.shift(); if(!A || !x) return; const T = R107.scan = {dir:x.dir, loose:x.loose, n:0, total:0, stop:false}; let err = '', fails = 0;
  try{
    const F = arr(await A.ftFiles({dir:x.dir, loose:x.loose})), todo = F.filter(function(f){ return !f.note; }); T.total = F.length; T.n = F.length - todo.length; renderView(); let ear = false; try{ const t = await A.edTools(); ear = !!(t && t.whisper && t.model); }catch(e){}
    for(let i = 0; i < todo.length && !T.stop; i += 6){
      const B = [], body = [{type:'text', text:'Raw clips from a shoot'+(x.cid ? ' for '+r90CliName(x.cid) : '')+'. For each clip: a few frames, and what was heard.'}];
      for(const f of todo.slice(i, i + 6)){ if(T.stop) break; let s = null; try{ s = await A.edSheet({file:f.path, n:6}); }catch(e){} if(!s || !s.ok) continue; let w = ''; if(ear) try{ const t = await A.edTranscribe({file:f.path}); w = arr(t && t.words).map(function(q){ return q.w; }).join(' ').slice(0, 600); }catch(e){} B.push(f); body.push({type:'text', text:'Clip '+B.length+' ('+f.name+'). Heard: '+(w || (ear ? 'nothing' : 'not checked'))}, {type:'image', source:{type:'base64', media_type:'image/jpeg', data:s.img}}); }
      if(T.stop) break; if(!B.length){ if(++fails > 1) throw new Error('Couldn’t read those clips. Is the drive plugged in?'); T.n += Math.min(6, todo.length - i); continue; }
      body.push({type:'text', text:'Answer with JSON only: {"clips":[{"i":1,"kind":"talking|broll|other","note":"who or what, where, what happens or is said, good or bad, in under 25 words"}]}. talking = someone speaks to the camera or is interviewed; broll = shots to cover lines with.'});
      const ids = arr(await aiModels()), res = await aiCall({model:ids.indexOf('claude-haiku-5-5') >= 0 ? 'claude-haiku-5-5' : ids.indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel(), max_tokens:1500, messages:[{role:'user', content:body}]}); if(!res || !res.ok) throw new Error(aiErrLine(res));
      const t = arr(res.j.content).map(function(b){ return b.text || ''; }).join(''); let J; try{ J = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }catch(e){ if(++fails > 2) throw new Error('Op’s notes came back unreadable.'); continue; }
      for(const c of arr(J.clips)){ const f = B[Number(c.i) - 1]; if(f) await A.clNote({file:f.path, text:({talking:'Talking', broll:'B-roll'}[c.kind] || 'Other')+': '+String(c.note || '').slice(0, 260)}); } T.n += B.length; if(ui.ctTab==='footage' && ui.view==='content') renderView();
    }
    if(x.sort && !T.stop) await r107SortDir(x.dir);
  }catch(e){ err = String(e && e.message || e).slice(0, 200); }
  R107.scan = null; if(err){ R107.scanQ = []; showToast('The scan stopped: '+err, {icon:'&#9888;&#65039;', duration:8000}); } await r107Lib(true); if(R107.scanQ.length) r107ScanRun(); else if(!err && !T.stop) showToast('Scanned.', {icon:'&#128269;'}); renderView();
}
// B-roll goes in the shoot's B-roll folder. Clips an edit already uses stay where they are (Premiere looks for them there).
async function r107SortDir(dir){
  const A = r107App(), S = r94S(), used = JSON.stringify(S.jobs.concat(r107S().bin.map(function(b){ return b.job; })).map(function(j){ return [arr(j.versions).map(function(v){ return v.cutlist; }), r107Busy(j) ? j.clips : 0]; })), F = arr(await A.ftFiles({dir:dir})).filter(function(f){ return /^B-roll:/.test(f.note) && !/(^|\/)B-roll\//.test(f.name) && used.indexOf(JSON.stringify(f.path).slice(1, -1)) < 0; }); if(!F.length) return 0;
  const r = await A.ftSort({dir:dir, root:r105S().root, files:F.map(function(f){ return f.path; })}); arr(r && r.moved).forEach(function(m){ S.jobs.concat(S.mk).forEach(function(j){ arr(j.clips).forEach(function(c){ if(c.path===m[0]) c.path = m[1]; }); }); if(R91.thumbs[m[0]]) R91.thumbs[m[1]] = R91.thumbs[m[0]]; if(R102.logs[m[0]]) R102.logs[m[1]] = R102.logs[m[0]]; if(R102.words[m[0]]) R102.words[m[1]] = R102.words[m[0]]; }); persist('business'); return arr(r && r.moved).length;
}
ACTIONS.r107Sort = async function(el, e, id){ const x = r107Pick(id), n = await r107SortDir(x.dir); showToast(n ? n+' clip'+(n===1 ? '' : 's')+' moved into B-roll.' : 'Those clips are already used in an edit, so they stay put.', {icon:'&#128193;'}); r107Lib(true); };

// ---- bringing footage in: it asks once, then copies, sorts and scans ----
function r107Day(ms){ return todayStr(new Date(ms - 4*3600000)); }
function r107Groups(files){
  const G = {}, home = function(f){ const k = Object.keys(r94S().r103Kits || {}).find(function(k){ const d = r103Kit(k).dir; return d && f.have && f.have.indexOf(d+'/')===0; }); return k==='me' ? '' : k; };
  files.forEach(function(f){ const day = r107Day(f.at), S = r90Shoots().filter(function(s){ return s.date===day; }), s = S.length < 2 ? S[0] : S.find(function(s){ const w = r104Window(s); return f.at >= w[0] && f.at < w[1]; }), k = day+'|'+(s ? s.id : ''), g = G[k] = G[k] || {k:k, day:day, sid:s ? s.id : '', cid:s ? s.clientId || 'me' : '', files:[], had:0, on:true}; if(f.have){ g.had++; const h = home(f); if(!g.cid && h!==undefined) g.cid = h || 'me'; } else g.files.push(f); });
  return Object.keys(G).sort().map(function(k){ const g = G[k]; if(!g.cid){ const ev = arr(state.calendar.events).find(function(e){ return e.date===g.day && e.linkedClient && (e.isShoot || /shoot|film/i.test(String(e.title || ''))); }); if(ev) g.cid = ev.linkedClient; } return g; }).filter(function(g){ return g.files.some(function(f){ return f.video; }); });
}
async function r107Look(dirs, quiet){
  const A = r107App(); if(!A || !r105S().root){ if(!quiet){ ui.ctTab = 'footage'; showToast('First pick the folder that holds all your clients.', {icon:'&#128193;'}); renderView(); } return null; } if(R107.imp || R107.looking) return null; R107.looking = true; if(!quiet) renderView(); let r = null; try{ r = await A.ftNew({dirs:dirs, root:r105S().root}); }catch(e){} R107.looking = false;
  const G = r107Groups(arr(r && r.files)), n = G.reduce(function(a, g){ return a + g.files.length; }, 0), sig = dirs.join()+'|'+n+'|'+G.reduce(function(a, g){ return Math.max(a, g.files[g.files.length - 1].at); }, 0); if(!quiet) renderView();
  if(!n){ if(!quiet) showToast(arr(r && r.files).length ? 'All of it is already in your folders.' : 'No clips in there.', {icon:'&#128193;'}); return G; } if(quiet && r107S().no[sig]) return G;
  R107.card = {dirs:dirs, G:G, sig:sig}; addSheetOpen('r107Card', r107CardHtml); if(quiet) try{ new Notification('New footage on '+dirs[0].split('/').pop(), {body:n+' clips. Open Operator to bring them in.'}); }catch(e){} return G;
}
function r107CardHtml(){
  const C = R107.card; if(!C) return asHead('&#128190;', 'New footage'); const opt = function(sel){ return '<option value="">Whose is it?</option>'+r94Clients().map(function(c){ return '<option value="'+c.id+'"'+(sel===c.id ? ' selected' : '')+'>'+escapeHtml(r90CliName(c.id))+'</option>'; }).join('')+'<option value="me"'+(sel==='me' ? ' selected' : '')+'>Me</option>'; }, on = C.G.filter(function(g){ return g.on; });
  return asHead('&#128190;', 'New footage on '+escapeHtml(C.dirs[0].split('/').pop()))+'<div class="r107-bl is-c">'+C.G.map(function(g, i){ const b = g.files.reduce(function(a, f){ return a + f.size; }, 0); return '<div class="'+(g.on ? 'is-on' : '')+'"><button class="r107-ck" data-action="r107CardT" data-id="'+i+'" aria-label="Bring this day in">'+(g.on ? '&#10003;' : '')+'</button><div class="r107-rn"><b>'+escapeHtml(fmtDateShort(g.day))+'</b><span>'+g.files.length+' file'+(g.files.length===1 ? '' : 's')+' · '+r107Sz(b)+'</span></div><select class="input input-sm" data-r107-g="'+i+'">'+opt(g.cid)+'</select></div>'; }).join('')+'</div>'+
    '<div class="as-f"><button class="btn btn-ghost" data-action="r107CardNo">Not now</button><button class="btn btn-primary hs-go" data-action="r107CardGo"'+(on.length && on.every(function(g){ return g.cid; }) ? '' : ' disabled')+'>Bring it in</button></div>';
}
document.addEventListener('change', function(e){ const i = e.target && e.target.getAttribute && e.target.getAttribute('data-r107-g'); if(i==null || !R107.card) return; R107.card.G[Number(i)].cid = e.target.value; addSheetRefresh('r107Card'); });
ACTIONS.r107CardT = function(el, e, id){ const g = R107.card && R107.card.G[Number(id)]; if(g){ g.on = !g.on; addSheetRefresh('r107Card'); } };
ACTIONS.r107CardNo = function(){ if(R107.card){ const N = r107S().no; N[R107.card.sig] = 1; persist('business'); } addSheetClose('r107Card'); };
ACTIONS.r107CardGo = function(){ const C = R107.card; if(!C) return; addSheetClose('r107Card'); ui.view = 'content'; ui.ctTab = 'footage'; r107Bring(C.G.filter(function(g){ return g.on && g.cid; })); };
async function r107Bring(G){
  const A = r107App(); if(!A || R107.imp) return false; let ok = true; const scan = [];
  for(const g of G){
    const cid = g.cid==='me' ? '' : g.cid; R107.imp = {label:r90CliName(cid)+' · '+fmtDateShort(g.day), i:0, n:0, bytes:0, total:0}; renderView(); let r;
    try{ if(!r103Kit(cid).dir) await r105Make([cid]); const dir = r103Kit(cid).dir; if(!dir) throw new Error('Couldn’t find or make the client’s folder.'); const day = await A.ftDay({dir:dir, day:g.day}); r = await A.dumpStart({dest:dir, folder:day || g.day, files:g.files.map(function(f){ return {path:f.path, sub:''}; })}); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
    if(!r || !r.ok){ ok = false; showToast(r90CliName(cid)+': '+((r && r.error) || 'It stopped.'), {icon:'&#9888;&#65039;', duration:9000}); break; } const s = g.sid && r90Find(g.sid); if(s) s.footage = {dir:r.dir, n:g.files.length, at:Date.now()}; scan.push({cid:cid, dir:r.dir, loose:false, sort:true}); persist('business');
  }
  R107.imp = null; if(ok){ playPositive(); showToast('All copied and checked. Nothing on the card was touched.', {icon:'&#128190;', duration:6000}); } await r107Lib(true); if(scan.length) r107ScanAdd(scan); renderView(); return ok;
}
setTimeout(function(){ const A = r107App(); if(A && A.onDump) A.onDump(function(p){ if(!R107.imp || R104.busy) return; Object.assign(R107.imp, p); const s = document.querySelector('.r107-add .r107-pg'); if(s){ s.querySelector('i').style.width = (p.total ? Math.round(100*p.bytes/p.total) : 0)+'%'; s.querySelector('small').textContent = p.i+' of '+p.n; } }); }, 0);
ACTIONS.r107Add = async function(){ const A = r107App(), r = A && await A.edPickFolder(), d = r && (r.dir || r); if(typeof d==='string') r107Look([d]); };
ACTIONS.r107From = function(el, e, id){ r107Look([decodeURIComponent(id)]); };
async function r107Cards(){ const A = r107App(); if(!A || !r105S().root || R107.imp || R107.looking) return; let V = []; try{ V = arr(await A.dumpVols()).filter(function(v){ return v.card; }); }catch(e){ return; } const now = {}; V.forEach(function(v){ now[v.path] = 1; }); const gone = Object.keys(R107.seen).some(function(p){ return !now[p]; }), fresh = V.filter(function(v){ return !R107.seen[v.path]; }); R107.seen = now; if((gone || fresh.length) && ui.ctTab==='footage' && ui.view==='content') renderView(); for(const v of fresh) if(!R107.card || !document.querySelector('[data-action="r107CardGo"]')) await r107Look([v.path], true); }
setInterval(function(){ r107Cards().catch(function(){}); }, 8000);
['dragover', 'dragleave', 'drop'].forEach(function(n){ document.addEventListener(n, function(e){ const z = e.target && e.target.closest && e.target.closest('[data-r107-drop]'); if(!z) return; e.preventDefault(); z.classList.toggle('is-over', n==='dragover'); if(n!=='drop') return; e.stopPropagation(); const A = r107App(), L = Array.from(e.dataTransfer && e.dataTransfer.files || []).map(function(f){ return A && A.pathOf ? A.pathOf(f) : ''; }).filter(Boolean); if(!L.length) return; const d = L.map(function(p){ return /\.\w{2,4}$/.test(p) ? r107Par(p) : p; }).filter(function(p, i, X){ return X.indexOf(p)===i; }); r107Look(d); }, true); });
// "Upload footage" on a shoot, and Op's own tool, use the same thing
r104Open = (function(base){ return async function(){ if(!r107App() || !r105S().root) return base.apply(this, arguments); const A = r107App(), V = arr(await A.dumpVols()).filter(function(v){ return v.card; }).map(function(v){ return v.path; }); if(V.length) return r107Look(V); ui.view = 'content'; ui.ctTab = 'footage'; renderView(); }; })(r104Open);
opRunTool = (function(base){ return function(name){ if(name!=='upload_footage' || !r107App() || !r105S().root) return base.apply(this, arguments); return (async function(){ if(R107.imp) return 'already copying footage: '+R107.imp.label; const G = await r104Open(); if(!G) return 'no card is plugged in; the Footage tab is open so he can add a folder'; const n = G.reduce(function(a, g){ return a + g.files.length; }, 0); return n ? 'a window is open with '+n+' new files; he confirms whose they are and it does the rest' : 'everything on the card is already in his folders'; })(); }; })(opRunTool);
