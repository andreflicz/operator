// Round 132 (4.63.0): workers. Op does its jobs without being told, on this Mac and on any other computer he adds.
// He asked (Dec 25, in the chat): "Get the app ready to be run from different computers. I am getting 2 computers soon (one
// is like a gaming PC, the other an editing / AI machine). When the computers are not being used, I want them working for me
// in the background: editing full videos, creating scripts, looking over our campaigns, our posts, analytics. Like a separate
// agent just doing its job. My workers."
//  1) Content → Workers. Four workers, each with a switch: the Editor (Autopilot, Round 129), the Script writer (keeps 5
//     scripts waiting to be filmed per client), the Caption writer (every ready video has a caption) and the Analyst (one note a day on
//     what needs attention). Nothing runs until he switches it on.
//  2) They work only when nobody is using the computer (5 minutes without mouse or keyboard); that is a switch too.
//  3) Other computers: one line to paste on the new computer (Mac or Windows, it needs Claude Code). It joins through the
//     same door as the iPhone (address + code), takes writing jobs from this Mac and sends the answers back. Video editing
//     stays where the footage is: this Mac.

const R132 = {busy:null, idle:0, info:null, timer:null, last:0};
const R132_W = [['edit', 'Editor', '&#127916;'], ['scripts', 'Script writer', '&#128221;'], ['caps', 'Caption writer', '&#128172;'], ['review', 'Analyst', '&#128202;']];
function r132S(){
  const S = r94S(); if(!S.r132 || typeof S.r132!=='object') S.r132 = {}; const W = S.r132;
  W.on = W.on && typeof W.on==='object' ? W.on : {}; W.q = arr(W.q); W.pcs = W.pcs && typeof W.pcs==='object' ? W.pcs : {}; W.notes = arr(W.notes); W.log = arr(W.log); W.day = W.day && W.day.d===todayStr() ? W.day : {d:todayStr(), n:0};
  if(W.idle===undefined) W.idle = true; W.per = Math.max(1, Math.min(10, Number(W.per) || 5)); W.did = W.did && typeof W.did==='object' ? W.did : {}; return W;
}
function r132On(k){ return k==='edit' ? !!r129S().r129A.on : !!r132S().on[k]; }
function r132Any(){ const W = r132S(); return !!(W.on.scripts || W.on.caps || W.on.review); }
function r132Log(text, by){ const W = r132S(); W.log.unshift({t:String(text).slice(0, 160), by:by || '', at:Date.now()}); W.log = W.log.slice(0, 40); }
// (scripts waiting to be filmed: drafts and the ones already on a shoot day. A client with a full shoot doc needs no more.)
function r132Drafts(cid){ return r131Rows(cid).filter(function(r){ return r.st==='draft' || r.st==='shoot'; }).length; }

// ---- what needs doing ----
function r132Plan(){
  const W = r132S(), have = {}, add = function(o){ if(have[o.key] || W.q.length >= 12) return; have[o.key] = 1; W.q.push(Object.assign({id:uid(), st:'wait', at:Date.now(), tries:0}, o)); };
  W.q = W.q.filter(function(q){ return q.st==='wait' || q.st==='run'; }); W.q.forEach(function(q){ have[q.key] = 1; });
  // (a job a computer took and never answered goes back in line)
  W.q.forEach(function(q){ if(q.st==='run' && Date.now() - (q.runAt || 0) > 20*60000 && R132.busy!==q.id){ q.st = 'wait'; q.by = ''; } });
  if(W.on.caps) r94Ready().filter(function(j){ return !String(r130Cap(j)).trim() && r94Ver(j) && (W.did['cap:'+j.id] || 0) < 2; }).slice(0, 4).forEach(function(j){ add({kind:'cap', key:'cap:'+j.id, ref:j.id, label:'Caption for “'+(j.title || 'Video')+'”'}); });
  if(W.on.scripts) r94Clients().forEach(function(c){ const n = r132Drafts(c.id), k = 'scr:'+c.id; if(n < W.per && Date.now() - (W.did[k] || 0) > 20*3600000) add({kind:'scripts', key:k, ref:c.id, n:Math.min(5, W.per - n), label:'Scripts for '+r126CliLabel(c)}); });
  if(W.on.review && W.did.review!==todayStr() && new Date().getHours() >= 6) add({kind:'review', key:'rev:'+todayStr(), label:'Today’s note'});
}
function r132Digest(){
  const now = Date.now(), day = 86400000, J = r94S().jobs.filter(function(j){ return !j.drop; }), o = [];
  o.push('Today is '+new Date().toLocaleDateString(undefined, {weekday:'long', month:'long', day:'numeric', year:'numeric'})+'.');
  try{ o.push('Where each client stands this month:\n'+r128Clients()); }catch(e){}
  r94Clients().forEach(function(c){
    const mine = J.filter(function(j){ return j.clientId===c.id; }), ready = mine.filter(function(j){ return j.status==='done' && !j.postedAt && !j.skipPost && r94Ver(j); }), posted = mine.filter(function(j){ return j.postedAt && j.postedAt <= now; }),
      p7 = posted.filter(function(j){ return now - j.postedAt < 7*day; }).length, p30 = posted.filter(function(j){ return now - j.postedAt < 30*day; }).length, last = posted.map(function(j){ return j.postedAt; }).sort().pop(),
      oldest = ready.map(function(j){ return j.doneAt || j.at || now; }).sort()[0], rev = mine.filter(function(j){ return j.status==='review'; }).length, st = r131Stat(c.id),
      next = r90Shoots().filter(function(s){ return s.clientId===c.id && s.date >= todayStr(); }).map(function(s){ return s.date; }).sort()[0], nocap = ready.filter(function(j){ return !String(r130Cap(j)).trim(); }).length;
    o.push('- '+r126CliLabel(c)+': '+ready.length+' videos ready to post'+(oldest ? ' (oldest waiting '+Math.round((now - oldest)/day)+' days)' : '')+(nocap ? ', '+nocap+' without a caption' : '')+'; posted '+p7+' in the last 7 days, '+p30+' in 30'+(last ? ', last one '+Math.round((now - last)/day)+' days ago' : ', none marked posted yet')+
      '; '+rev+' to review; scripts: '+st.draft+' drafts, '+st.shoot+' on a shoot not filmed, '+st.filmed+' filmed not edited; next shoot: '+(next || 'none planned')+
      (c.nextAction ? '; next step with them: '+String(c.nextAction).slice(0, 120)+(c.nextActionAt ? ' ('+String(c.nextActionAt).slice(0, 10)+')' : '') : '')+(c.lastTouchDate ? '; last talked '+String(c.lastTouchDate).slice(0, 10) : '')+(r103Kit(c.id).post==='them' ? '; their team posts' : ''));
  });
  const A = r129S().r129A; o.push('Autopilot (free videos from footage): '+(A.on ? 'on' : 'off')+'. Waiting in Studio review: '+J.filter(function(j){ return j.status==='review'; }).length+'. Failed edits: '+J.filter(function(j){ return j.status==='failed'; }).length+'.');
  o.push('Ad campaigns and page analytics are not connected to the app: say nothing about numbers you were not given.');
  return o.join('\n');
}
async function r132Prompt(q){
  if(q.kind==='cap'){ const j = r94Job(q.ref); if(!j || !r94Ver(j)) return null; return r130Prompt(j); }
  if(q.kind==='scripts'){
    const cid = q.ref, c = r126Cli(cid); if(!c) return null; const brain = r131Brain(cid, 5000), known = r131Known(cid), ni = r93ClientNiche(c);
    return {max:3500, sys:'You are the script writer of a small agency that makes short vertical videos (Reels) for local businesses. Write scripts a real person can say to a camera: the hook in the first two seconds, short spoken lines, one idea per video, a clear ask at the end, 20 to 45 seconds. '+
        'Mix formats (owner to camera, customer story, myth or mistake, before / after, a question people ask, a walk-through, voice over on B-roll). Each one must be a new idea for this client: never a title, hook or angle from the list they already have. Only say things the notes support; never invent prices, awards or numbers.\n'+
        'Answer with JSON only: {"scripts":[{"title":"…","type":"ad | organic | interview | voice over | b-roll","len":"30 seconds","goal":"…","on":"who is on camera","script":["spoken line", "…"],"shots":["shot or B-roll to film", "…"],"notes":"edit notes"}]}',
      user:'Client: '+r126CliLabel(c)+(ni ? ' ('+r93NicheName(ni)+')' : '')+'\n'+(brain ? 'What we know about them:\n'+brain+'\n' : 'We know little about them: keep to what any business of this trade can honestly say.\n')+
        (known.length ? 'They already have these (do not repeat any):\n- '+known.slice(-120).join('\n- ')+'\n' : '')+'\nWrite '+(q.n || 3)+' new scripts.'};
  }
  if(q.kind==='review') return {max:1200, sys:'You are the operations analyst of a small content agency (one owner, a few clients, short videos). From the numbers, write today’s note for the owner: what needs attention, most urgent first, one short line each, naming the client. At most 8 lines. Then a line “Do today:” and up to 3 concrete actions he can do in the app (post, review, write scripts, plan a shoot, talk to a client). Plain words, no headings, no filler, nothing the numbers don’t show. If all is fine for a client, leave them out.', user:r132Digest()};
  return null;
}
function r132Apply(q, text, by){
  const W = r132S(); text = String(text || '').trim(); if(!text) throw new Error('empty answer');
  if(q.kind==='cap'){ const j = r94Job(q.ref); if(!j) return ''; if(String(r130Cap(j)).trim() && (j.r130 || {}).capBy==='me') return ''; r130Take(j, text); return 'Wrote the caption for “'+(j.title || 'Video')+'”'; }
  if(q.kind==='scripts'){ let J = null; try{ J = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }catch(e){} if(!J || !arr(J.scripts).length) throw new Error('no scripts in the answer');
    const r = r131AddScripts(q.ref, J.scripts); W.did[q.key] = Date.now(); return r.got.length ? 'Wrote '+r.got.length+' script'+(r.got.length===1 ? '' : 's')+' for '+r131Name(q.ref) : ''; }
  if(q.kind==='review'){ W.notes.unshift({at:Date.now(), text:text.slice(0, 3000), by:by || ''}); W.notes = W.notes.slice(0, 14); W.did.review = todayStr(); return 'Wrote today’s note'; }
  return '';
}
function r132Finish(q, ok, text, by, err){
  const W = r132S(); let line = '';
  if(ok){ try{ line = r132Apply(q, text, by); q.st = 'done'; }catch(e){ ok = false; err = e.message; } }
  if(!ok){ q.tries = (q.tries || 0) + 1; q.st = q.tries >= 2 ? 'fail' : 'wait'; q.by = ''; if(q.kind==='cap') W.did[q.key] = (W.did[q.key] || 0) + 1; if(q.st==='fail'){ if(q.kind==='scripts') W.did[q.key] = Date.now(); if(q.kind==='review') W.did.review = todayStr(); r132Log('Couldn’t do: '+q.label+' ('+r126Plain(err || 'no answer')+')', by); } }
  if(line){ r132Log(line, by); W.day.n++; }
  W.q = W.q.filter(function(x){ return x.st==='wait' || x.st==='run'; }); persist('business'); try{ if(ui.view==='content' && (ui.ctTab==='workers' || ui.ctTab==='scripts' || ui.ctTab==='post')) renderView(); }catch(e){}
}
function r132Drop(q){ const W = r132S(); W.q = W.q.filter(function(x){ return x!==q; }); persist('business'); }
function r132Take(by){ const W = r132S(); if(W.day.n >= 60) return null; r132Plan(); const q = W.q.find(function(x){ return x.st==='wait'; }); if(!q) return null; q.st = 'run'; q.by = by || ''; q.runAt = Date.now(); return q; }
// ---- this Mac does them when nobody is at it ----
function r132Free(){ return !r132S().idle || R132.idle >= 300; }
async function r132Tick(){
  const A = r94App(), W = r132S(); if(!A || R132.busy || !r132Any() || typeof aiCall!=='function') return;
  if(W.local===false) return; try{ R132.idle = A.sysIdle ? Number(await A.sysIdle()) || 0 : 9999; }catch(e){ R132.idle = 0; }
  if(!r132Free() || Object.keys(R94.chat).length) return;
  const q = r132Take('mac'); if(!q) return; R132.busy = q.id; persist('business');
  try{ const p = await r132Prompt(q); if(!p) r132Drop(q); else r132Finish(q, true, await r130Ask(p.sys, p.user, p.max), 'mac'); }
  catch(e){ r132Finish(q, false, '', 'mac', e && e.message); }
  R132.busy = null;
}
if(!R132.timer && typeof document!=='undefined'){ R132.timer = setInterval(function(){ r132Tick().catch(function(){}); }, 60000); setTimeout(function(){ r132Tick().catch(function(){}); }, 30000); }
window.r132Tick = r132Tick;
// ---- other computers come in through the iPhone's door ----
r72PhoneCall = (function(base){ return function(name, a){
  if(name!=='wkHello' && name!=='wkNext' && name!=='wkDone') return base.apply(this, arguments);
  a = a || {}; const W = r132S(), id = String(a.id || '').replace(/[^\w-]/g, '').slice(0, 24); if(!id) return {ok:false};
  const pc = W.pcs[id] = W.pcs[id] || {name:'Computer', n:0}; pc.name = String(a.name || pc.name).slice(0, 40); pc.os = String(a.os || pc.os || '').slice(0, 20); pc.at = Date.now();
  if(name==='wkHello'){ pc.idle = Number(a.idle) || 0; pc.free = !!a.free; if(!W.q.some(function(q){ return q.st==='run' && q.by===id; })) pc.doing = ''; if(Date.now() - R132.last > 20000){ R132.last = Date.now(); try{ if(ui.view==='content' && ui.ctTab==='workers') renderView(); }catch(e){} } return {ok:true, on:r132Any()}; }
  if(name==='wkNext'){
    if(!r132Any()) return {ok:true, job:null}; const q = r132Take(id); if(!q) return {ok:true, job:null};
    return r132Prompt(q).then(function(p){ if(!p){ r132Drop(q); return {ok:true, job:null}; } pc.doing = q.label; persist('business'); try{ renderView(); }catch(e){}
      return aiPickModel().then(function(m){ return {ok:true, job:{id:q.id, kind:q.kind, label:q.label, sys:p.sys, user:p.user, max:p.max, model:m || 'sonnet'}}; }); }, function(){ q.st = 'wait'; return {ok:true, job:null}; });
  }
  const q = W.q.find(function(x){ return x.id===a.job && x.by===id; }); pc.doing = ''; if(!q) return {ok:true, late:true};
  if(a.ok) pc.n = (pc.n || 0) + 1; r132Finish(q, !!a.ok, a.text, pc.name, a.error); return {ok:true};
}; })(r72PhoneCall);

// ================= Content → Workers =================
if(R95C_TABS.every(function(x){ return x[0]!=='workers'; })) R95C_TABS.push(['workers', 'Workers']);
function r132Ago(ms){ const m = Math.round((Date.now() - ms)/60000); return m < 1 ? 'now' : m < 60 ? m+' min ago' : m < 1440 ? Math.round(m/60)+' h ago' : Math.round(m/1440)+' d ago'; }
function r132Line(k){
  const W = r132S();
  if(k==='edit'){ const A = r129S().r129A; return A.on ? (r129Line() || 'Keeps '+A.per+' waiting per client') : 'Makes videos from footage'; }
  if(k==='scripts'){ const n = r94Clients().filter(function(c){ return r132Drafts(c.id) < W.per; }).length; return W.on.scripts ? (n ? n+' client'+(n===1 ? '' : 's')+' under '+W.per+' to film' : 'Every client has '+W.per+' to film') : 'Keeps '+W.per+' to film per client'; }
  if(k==='caps'){ const n = r94Ready().filter(function(j){ return !String(r130Cap(j)).trim(); }).length; return n ? n+' video'+(n===1 ? '' : 's')+' without a caption' : 'Every ready video has one'; }
  const last = W.notes[0]; return last ? 'Last note '+r132Ago(last.at) : 'One note a day';
}
function r132MacLine(){ const W = r132S(), q = W.q.find(function(x){ return x.id===R132.busy; }); if(q) return 'Working: '+q.label; if(!r132Any() && !r132On('edit')) return 'Nothing switched on'; if(W.local===false) return 'Not taking writing jobs'; return W.idle && R132.idle < 300 ? 'Waiting until you step away' : 'Ready'; }
function r132Html(){
  const A = r94App(); if(!A) return '<div class="r94-empty"><b>Open Operator on your Mac.</b></div>'; const W = r132S();
  const cards = '<div class="r132-ws">'+R132_W.map(function(w){ const on = r132On(w[0]); return '<section class="r132-w'+(on ? ' is-on' : '')+'"><div class="r132-wt"><i>'+w[2]+'</i><span class="r91-sp"></span><button class="r129-sw" role="switch" aria-checked="'+(on ? 'true' : 'false')+'" aria-label="'+w[1]+'" data-action="r132Sw" data-id="'+w[0]+'"><i></i></button></div><b>'+w[1]+'</b><span>'+escapeHtml(r132Line(w[0]))+'</span></section>'; }).join('')+'</div>';
  const pcs = Object.keys(W.pcs).map(function(id){ return Object.assign({id:id}, W.pcs[id]); }).sort(function(a, b){ return b.at - a.at; });
  const pcRow = function(icon, name, line, live, x){ return '<div class="r132-pc"><i class="r132-dot'+(live ? ' is-live' : '')+'"></i><div><b>'+escapeHtml(name)+'</b><span>'+escapeHtml(line)+'</span></div>'+(x || '')+'</div>'; };
  const comp = '<section class="r94-c r132-c"><div class="r94-sh"><h3>Computers</h3><span class="r91-sp"></span><button class="btn btn-sm" data-action="r132Add">Add a computer</button></div>'+
    pcRow('', 'This Mac', r132MacLine(), true)+
    pcs.map(function(p){ const live = Date.now() - p.at < 3*60000; return pcRow('', p.name+(p.os ? ' · '+(p.os==='Darwin' ? 'Mac' : p.os) : ''), live ? (p.doing ? 'Working: '+p.doing : p.free ? 'Ready' : 'In use, waiting') : 'Last seen '+r132Ago(p.at), live, '<span class="r132-n">'+(p.n || 0)+' done</span><button class="r132-x" data-action="r132Forget" data-id="'+p.id+'" aria-label="Remove">&times;</button>'); }).join('')+
    '<div class="r132-opt"><button class="r129-sw'+(W.idle ? ' is-on' : '')+'" role="switch" aria-checked="'+(W.idle ? 'true' : 'false')+'" aria-label="Only when nobody is using the computer" data-action="r132Idle"><i></i></button><b>Only when nobody is using the computer</b></div></section>';
  const n0 = W.notes[0], note = '<section class="r94-c r132-c"><div class="r94-sh"><h3>Today’s note</h3><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r132Now" data-id="review"'+(W.q.some(function(q){ return q.kind==='review'; }) ? ' disabled' : '')+'>'+(W.q.some(function(q){ return q.kind==='review'; }) ? 'Writing…' : 'Write one now')+'</button></div>'+
    (n0 ? '<div class="r132-note">'+escapeHtml(n0.text)+'</div><div class="r132-by">'+escapeHtml(new Date(n0.at).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}))+(n0.by && n0.by!=='mac' ? ' · '+escapeHtml(n0.by) : '')+'</div>' : '<div class="r131-be">No note yet.</div>')+'</section>';
  const log = '<section class="r94-c r132-c"><div class="r94-sh"><h3>Done lately</h3><span class="r91-sp"></span><span class="r132-n">'+W.day.n+' today</span></div>'+(W.log.length ? W.log.slice(0, 12).map(function(l){ return '<div class="r132-lg"><span>'+escapeHtml(l.t)+'</span><em>'+escapeHtml((l.by && l.by!=='mac' ? l.by+' · ' : '')+r132Ago(l.at))+'</em></div>'; }).join('') : '<div class="r131-be">Nothing yet.</div>')+'</section>';
  return cards+'<div class="r132"><div class="r132-l">'+comp+log+'</div>'+note+'</div>';
}
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || r95cTab()!=='workers') return h; return h.replace(/<div class="r95c-subr">[\s\S]*?<\/div>/, '').replace(/(<div class="tab-panel r95c-p" data-key="content-workers">)[\s\S]*$/, function(m, a){ return a+r132Html()+'</div></div>'; }); }; })(r95cHtml);
ACTIONS.r132Sw = function(el, e, id){
  if(id==='edit') return ACTIONS.r129Auto(el, e);
  const W = r132S(); W.on[id] = !W.on[id]; if(W.on[id]){ if(id==='scripts') Object.keys(W.did).forEach(function(k){ if(/^scr:/.test(k)) delete W.did[k]; }); } else W.q = W.q.filter(function(q){ return q.st==='run' || q.kind!==(id==='caps' ? 'cap' : id); });
  persist('business'); playTick(); renderView(); if(W.on[id]) setTimeout(function(){ r132Tick().catch(function(){}); }, 400);
};
ACTIONS.r132Idle = function(){ const W = r132S(); W.idle = !W.idle; persist('business'); playTick(); renderView(); };
ACTIONS.r132Forget = function(el, e, id){ delete r132S().pcs[id]; persist('business'); renderView(); };
ACTIONS.r132Now = async function(el, e, id){
  const W = r132S(); if(id!=='review' || W.q.some(function(q){ return q.kind==='review'; })) return; const q = {id:uid(), st:'run', by:'mac', runAt:Date.now(), at:Date.now(), tries:1, kind:'review', key:'rev:now', label:'Today’s note'}; W.q.push(q); renderView();
  try{ const p = await r132Prompt(q); r132Finish(q, true, await r130Ask(p.sys, p.user, p.max), 'mac'); }catch(x){ r132Finish(q, false, '', 'mac', x && x.message); showToast('Couldn’t write it: '+r126Plain(x)+'.', {icon:'&#9888;&#65039;'}); }
};
function r132AddHtml(){
  const I = R132.info || {}, url = I.url || '', code = I.code || '', mac = 'curl -o operator-worker.py '+url+'/worker.py && python3 operator-worker.py '+url+' '+code, win = 'curl.exe -o operator-worker.py '+url+'/worker.py; python operator-worker.py '+url+' '+code;
  const step = function(n, t, x){ return '<div class="r132-st"><i>'+n+'</i><div><b>'+t+'</b>'+(x || '')+'</div></div>'; };
  return asHead('&#128187;', 'Add a computer')+'<div class="r94-ps r132-add">'+(!I.on || !url ? '<div class="r131-be">Turn on “Your iPhone” in Settings → Connections first: other computers come in the same way.</div>' :
    step(1, 'On that computer, install Claude Code and sign in', '<button class="r94-lnk" data-action="r132Site">claude.com/claude-code</button>')+
    step(2, 'Windows only: install Python', '<code>winget install Python.Python.3.12</code>')+
    step(3, 'Paste this in its Terminal (Mac) or PowerShell (Windows)', '<label>Mac</label><code id="r132Mac">'+escapeHtml(mac)+'</code><button class="btn btn-sm" data-action="r132Copy" data-id="r132Mac">Copy</button><label>Windows</label><code id="r132Win">'+escapeHtml(win)+'</code><button class="btn btn-sm" data-action="r132Copy" data-id="r132Win">Copy</button>')+
    step(4, 'Leave that window open', '<span>It shows up here under Computers and works when nobody is using it. Both computers must be on the same Wi-Fi.</span>'))+'</div>';
}
ACTIONS.r132Add = async function(){ const A = r94App(); try{ R132.info = A && A.phoneInfo ? await A.phoneInfo() : null; }catch(e){ R132.info = null; } addSheetOpen('r132Add', r132AddHtml); };
ACTIONS.r132Copy = function(el, e, id){ const c = document.getElementById(id); if(c){ r115Copy(c.textContent); showToast('Copied.', {icon:'&#128203;'}); } };
ACTIONS.r132Site = function(){ const A = r94App(); if(A && A.opOpen) A.opOpen({url:'https://claude.com/claude-code'}); };
// the Scripts page says when the writer keeps the list full
r131Html = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || !r132S().on.scripts) return h; return h.replace('<h3>Scripts</h3>', function(m){ return m+'<span class="r129-tg">kept at '+r132S().per+' to film</span>'; }); }; })(r131Html);
// the phone sees the workers and can switch them
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ if(o && typeof o==='object'){ const W = r132S(); o.workers = R132_W.map(function(w){ return {id:w[0], name:w[1], on:r132On(w[0]), line:r132Line(w[0])}; }); o.note = W.notes[0] ? {at:W.notes[0].at, text:W.notes[0].text} : null; } }catch(e){} return o; }; })(r94PhoneEd);
r72PhoneCall = (function(base){ return function(name, a){ if(name==='wkSwitch'){ const id = String(a && a.id || ''); if(R132_W.some(function(w){ return w[0]===id; }) && r132On(id)!==!!a.on){ if(id==='edit') return base.call(this, 'edAuto', {on:!!a.on}); ACTIONS.r132Sw(null, null, id); } return r94PhoneEd(); } return base.apply(this, arguments); }; })(r72PhoneCall);
