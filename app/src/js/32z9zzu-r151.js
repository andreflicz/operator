// ================= ROUND 151 =================
// His notes of Dec 25 (11:42 and 11:57 PM) and what he asked for in the chat that night.
// 1. The round ball is full size again and out of the corner (down there it set off the Mac's Quick Note). It steps
//    aside by itself when a small button would sit under it.
// 2. Workers is its own page on the left, outside Content: a tab per worker, each with sub-tabs that fit him.
// 3. "Their videos" and "Their Instagram" are one tile: link their Instagram.
// 4. "Our approach" next to Our offer: how we work with this client. Every worker reads it.
// 5. The edits pill by the bell is gone: Editing and Workers are sections of the notifications.
// 6. Op is a worker too: general tasks, one at a time. He asks before anything that can't be undone.
// 7. Google Deep Research on his Gemini plan (the Gemini app). The paid key never starts by itself.
const R151 = {run:'', bt:0, ggAsked:0};
function r151S(){ const S = r94S(); if(!S.r151 || typeof S.r151!=='object') S.r151 = {}; const X = S.r151; X.op = X.op && typeof X.op==='object' ? X.op : {}; if(X.op.on===undefined) X.op.on = true; X.op.q = arr(X.op.q); if(X.op.model!=='smart') X.op.model = 'fast'; return X; }
function r151Empty(t){ return '<section class="r94-c r132-c"><div class="r131-be">'+t+'</div></section>'; }

// ---------- 2) Workers: its own page on the left ----------
function r151OnW(){ return ui.view==='content' && ui.ctTab==='workers'; }
function r151NavAdd(){
  const nav = document.getElementById('sidebarNav'); if(!nav || nav.querySelector('[data-r151nav]')) return; const ct = nav.querySelector('.nav-item[data-view="content"]'); if(!ct) return;
  ct.insertAdjacentHTML('afterend', '<button class="nav-item" data-action="r151Nav" data-r151nav="1"><span class="nav-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.6" r="3.1"/><path d="M3.4 19c.6-3 2.8-4.6 5.6-4.6s5 1.6 5.6 4.6"/><circle cx="17.2" cy="9.6" r="2.3"/><path d="M16.6 14.5c2.2.2 3.6 1.5 4.1 3.8"/></svg></span><span class="nav-label">Workers</span><span class="nav-badge" id="r151Badge"></span></button>');
}
ACTIONS.r151Nav = function(){ if(ui.view==='content' && ui.ctTab && ui.ctTab!=='workers') ui.r151Ct = ui.ctTab; ui.view = 'content'; ui.ctTab = 'workers'; renderView(); try{ const m = document.querySelector('.main'); if(m) m.scrollTop = 0; }catch(e){} };
// (Content in the left menu never lands on Workers)
document.addEventListener('click', function(e){ const b = e.target && e.target.closest && e.target.closest('.nav-item[data-view="content"]'); if(b && ui.ctTab==='workers') ui.ctTab = ui.r151Ct || 'studio'; }, true);
// (the number on Workers = what the workers are waiting on him for: ideas to approve, Op's questions. Not everything on the green light.)
function r151Need(){ let n = 0; try{ n += r151Count('edit'); }catch(e){} try{ n += r151Count('op'); }catch(e){} return n; }
setTimeout(r151NavAdd, 0);
// the page: Content's own tabs make room, the title says Workers
r95cHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string') return h; const t = r124Tpl(h), C = t.content, tb = C.querySelector('[data-action="contentTab"][data-tab="workers"], [data-action="contentTab"][data-id="workers"]');
  if(r95cTab()!=='workers'){ if(!tb) return h; tb.remove(); return t.innerHTML; }
  const row = tb && tb.parentNode; if(row && row.nodeType===1 && !row.classList.contains('r95c')) row.remove();
  const ti = C.querySelector('.view-title'); if(ti) ti.textContent = 'Workers'; const tools = C.querySelector('.r95c-tools'); if(tools) tools.innerHTML = '';
  return t.innerHTML;
}; })(r95cHtml);

// ---------- a tab per worker, sub-tabs that fit him ----------
const R151_T = [['all', 'Overview'], ['review', 'Analyst'], ['scripts', 'Script writer'], ['edit', 'Editor'], ['caps', 'Copywriter'], ['build', 'Builder'], ['op', 'Op']];
const R151_SUB = {
  review:[['research', 'Research'], ['works', 'What’s working'], ['report', 'Daily report'], ['set', 'Settings']],
  scripts:[['scripts', 'Scripts'], ['ideas', 'Ideas for the Editor'], ['set', 'Settings']],
  edit:[['ideas', 'Ideas'], ['videos', 'His videos'], ['set', 'Settings']],
  caps:[['caps', 'Captions'], ['set', 'Settings']],
  build:[['report', 'Report'], ['set', 'Settings']],
  op:[['tasks', 'Tasks'], ['done', 'Done'], ['set', 'Settings']]
};
function r151W(){ const w = ui.r151W || 'all'; return w==='full' || R151_T.some(function(x){ return x[0]===w; }) ? w : 'all'; }
function r151Sub(w){ ui.r151Sub = ui.r151Sub && typeof ui.r151Sub==='object' ? ui.r151Sub : {}; const L = R151_SUB[w] || [], s = ui.r151Sub[w]; return L.some(function(x){ return x[0]===s; }) ? s : (L[0] ? L[0][0] : ''); }
function r151Name(w){ if(w==='all') return 'Overview'; if(w==='op') return 'Op'; let n = ''; try{ n = r139Name(w); }catch(e){} return n || (R151_T.find(function(x){ return x[0]===w; }) || [])[1] || ''; }
function r151Count(w){ try{ if(w==='edit') return r149S().ed.ask ? r149Waiting().length : 0; if(w==='op') return r151S().op.q.filter(function(t){ return t.st==='ask'; }).length; }catch(e){} return 0; }
function r151BarHtml(w){ return '<div class="tabs r151-tabs">'+R151_T.map(function(x){ const n = r151Count(x[0]); return '<div class="tab'+(w===x[0] ? ' active' : '')+'" data-action="r151Tab" data-id="'+x[0]+'">'+escapeHtml(r151Name(x[0]))+(n ? ' <em class="r95c-n">'+n+'</em>' : '')+'</div>'; }).join('')+'</div>'; }
function r151SubsHtml(w, s){ return '<div class="sub-pills r151-sub">'+(R151_SUB[w] || []).map(function(x){ return '<button class="sub-pill'+(s===x[0] ? ' is-on' : '')+'" data-action="r151Sub" data-id="'+w+'|'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>'; }
ACTIONS.r151Tab = function(el, e, id){ ui.r151W = id; renderView(); };
ACTIONS.r151Sub = function(el, e, id){ const p = String(id).split('|'); r151Sub(p[0]); ui.r151Sub[p[0]] = p[1]; ui.r151W = p[0]; renderView(); };
function r151HeadWrap(icon, nameHtml, lineHtml, ctl, on){ return '<section class="r151-h'+(on ? ' is-on' : '')+'"><i>'+icon+'</i><div class="r151-hn">'+nameHtml+lineHtml+'</div><span class="r91-sp"></span>'+ctl+'</section>'; }
function r151HeadHtml(C, w){
  if(w==='op'){ const O = r151S().op; return r151HeadWrap('&#10022;', '<b class="r151-nm">Op</b>', '<span class="r151-hl">'+escapeHtml(r151OpLine())+'</span>', '<button class="r129-sw'+(O.on ? ' is-on' : '')+'" role="switch" aria-checked="'+(O.on ? 'true' : 'false')+'" aria-label="Op" data-action="r151OpSw"><i></i></button>', O.on); }
  if(w==='build'){ const bd = C.querySelector('.r138-bd'), sh = bd && bd.querySelector('.r94-sh'); if(!sh) return ''; const h3 = sh.querySelector('h3'), ln = sh.querySelector('#r138BdL');
    return r151HeadWrap('&#128736;', h3 ? h3.innerHTML : '<b class="r151-nm">Builder</b>', '<span class="r151-hl" id="r138BdL">'+escapeHtml(ln ? ln.textContent : '')+'</span>', [].map.call(sh.querySelectorAll('button'), function(b){ return b.closest('h3') ? '' : b.outerHTML; }).join(''), bd.classList.contains('is-on')); }
  const sw = C.querySelector('.r132-w [data-action="r132Sw"][data-id="'+w+'"]'), sec = sw && sw.closest('.r132-w'); if(!sec) return ''; const ic = sec.querySelector('.r132-wt > i'), b = sec.querySelector(':scope > b'), ln = sec.querySelector(':scope > span');
  return r151HeadWrap(ic ? ic.innerHTML : '', b ? b.innerHTML : '', '<span class="r151-hl">'+escapeHtml(ln ? ln.textContent : '')+'</span>', sw.outerHTML, sec.classList.contains('is-on'));
}
function r151Rows(title, n, rows){ return '<section class="r94-c r132-c r151-ls"><div class="r94-sh"><h3>'+title+'</h3><span class="r91-sp"></span>'+(n ? '<span class="r132-n">'+n+'</span>' : '')+'</div>'+rows.join('')+'</section>'; }
function r151ScriptsHtml(){
  const L = r94Clients(); if(!L.length) return r151Empty('No clients yet.');
  return r151Rows('Scripts', 0, L.map(function(c){ const st = r131Stat(c.id), bits = [st.shoot ? st.shoot+' to film' : '', st.draft ? st.draft+' draft'+(st.draft===1 ? '' : 's') : '', st.filmed ? st.filmed+' filmed' : '', st.made ? st.made+' made' : ''].filter(Boolean).join(' · ');
    return '<button class="r151-row" data-action="r151Scripts" data-id="'+c.id+'"><b>'+escapeHtml(r131Name(c.id))+'</b><span>'+escapeHtml(bits || 'No scripts yet')+'</span><em>Open</em></button>'; }));
}
ACTIONS.r151Scripts = function(el, e, id){ r131S().tab = id; ui.view = 'content'; ui.ctTab = 'scripts'; renderView(); };
function r151EdVidsHtml(){
  const J = r94S().jobs.filter(function(j){ return !j.drop && j.r129A; }).sort(function(a, b){ return (b.r129A || 0) - (a.r129A || 0); }).slice(0, 30); if(!J.length) return r151Empty('He hasn’t made a video yet.');
  return r151Rows('His videos', J.length, J.map(function(j){ return '<button class="r151-row" data-action="r151Job" data-id="'+j.id+'"><b>'+escapeHtml(j.title || 'Video')+'</b><span>'+escapeHtml(r94CliName(j))+'</span><em class="is-'+(j.status==='done' ? 'ok' : r119Kind(j))+'">'+escapeHtml(j.status==='done' ? 'Approved' : r119Stage(j))+'</em></button>'; }));
}
ACTIONS.r151Job = function(el, e, id){ ACTIONS.r119Open(el, e, id); };
function r151CapsHtml(){
  const when = function(j){ return r130When(r130J(j)) || 0; }, noCap = function(j){ return String(r130Cap(j) || '').trim() ? 1 : 0; };
  const J = r94S().jobs.filter(function(j){ return !j.drop && j.status==='done' && !j.postedAt && !r130J(j).out; }).slice(-30).reverse().sort(function(a, b){ return noCap(a) - noCap(b) || (when(a) || 9e15) - (when(b) || 9e15); }); if(!J.length) return r151Empty('Nothing is waiting to be posted.');
  return r151Rows('Ready to post', J.length, J.map(function(j){ const P = r130J(j), cap = String(r130Cap(j) || '').split('\n')[0].slice(0, 90), w = r130When(P);
    return '<button class="r151-row" data-action="r151Post" data-id="'+j.id+'"><b>'+escapeHtml(j.title || 'Video')+'</b><span>'+escapeHtml(r94CliName(j)+' · '+(cap || 'No caption yet'))+'</span><em'+(cap ? ' class="is-ok"' : '')+'>'+escapeHtml(w ? r130Day(w) : cap ? 'Written' : 'Waiting')+'</em></button>'; }));
}
ACTIONS.r151Post = function(el, e, id){ ui.view = 'content'; ui.ctTab = 'post'; renderView(); try{ r130Open(id); }catch(x){} };
function r151SetHtml(w){
  if(w==='op'){ const O = r151S().op; return '<section class="r94-c r132-c r151-set"><div class="r149-set">'+r149Row('How hard he thinks', '<div class="r149-sg" role="group">'+[['fast', 'Fast'], ['smart', 'Deep']].map(function(o){ return '<button class="'+(O.model===o[0] ? 'is-on' : '')+'" aria-pressed="'+(O.model===o[0] ? 'true' : 'false')+'" data-action="r151OpSet" data-id="model|'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>')+'</div></section>'; }
  let s = ''; try{ s = r149SetHtml(w); }catch(e){}
  if(w==='review' && !R151.ggAsked){ R151.ggAsked = 1; try{ const A = r94App(); if(A && A.ggHas) A.ggHas().then(function(x){ const has = !!(x && x.has); if(has!==R149.gg){ R149.gg = has; if(r151OnW()) renderView(); } }); }catch(e){} }
  return '<section class="r94-c r132-c r151-set">'+(s ? '<div class="r149-set">'+s+'</div>' : '')+'<div class="r151-sr"><button class="btn btn-sm" data-action="r139Who" data-id="'+w+'">Name and how he works</button></div></section>';
}
function r151Pane(C, w, s){
  const out = function(el){ return el ? el.outerHTML : ''; }, byH = function(re){ const x = [].slice.call(C.querySelectorAll('.r94-sh h3')).find(function(y){ return re.test(y.textContent); }); return x ? x.closest('section') : null; };
  if(s==='set') return r151SetHtml(w);
  if(w==='review') return s==='works' ? (out(C.querySelector('.r141')) || r151Empty('Nothing read yet.')) : s==='report' ? (out(byH(/^(Daily report|Today’s note)/)) || r151Empty('No report yet.')) : (out(C.querySelector('.r149-rs')) || r151Empty('No research yet.'));
  if(w==='scripts') return s==='ideas' ? (out(C.querySelector('.r149-id')) || r151Empty('No ideas waiting.')) : r151ScriptsHtml();
  if(w==='edit') return s==='videos' ? r151EdVidsHtml() : (out(C.querySelector('.r149-id')) || r151Empty('No ideas waiting.'));
  if(w==='caps') return r151CapsHtml();
  if(w==='build'){ const bd = C.querySelector('.r138-bd'), n = bd && bd.querySelector('.r132-note'), by = bd && bd.querySelector('.r132-by'); return '<section class="r94-c r132-c">'+(n ? n.outerHTML+(by ? by.outerHTML : '') : '<div class="r131-be">No report yet.</div>')+'</section>'; }
  if(w==='op') return r151OpHtml(s);
  return '';
}
r132Html = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r132-ws') < 0) return h; const w = r151W(); if(w==='full') return h;   // (everything on one page, the way it was: the older checks read it)
  const t = r124Tpl(h), C = t.content, out = function(el){ return el ? el.outerHTML : ''; }, byH = function(re){ const x = [].slice.call(C.querySelectorAll('.r94-sh h3')).find(function(y){ return re.test(y.textContent); }); return x ? x.closest('section') : null; };
  if(w==='all'){ const gl = C.querySelector('.r138-gl'), ws = C.querySelector('.r132-ws'), meta = gl && gl.nextElementSibling && gl.nextElementSibling!==ws ? gl.nextElementSibling : null;
    return r151BarHtml(w)+out(gl)+out(meta)+out(ws)+r151OpStripHtml()+'<div class="r132 r151-two"><div class="r132-l">'+out(byH(/^Computers/))+'</div><div class="r132-l r141-r">'+out(byH(/^Done lately/))+'</div></div>'; }
  const s = r151Sub(w); return r151BarHtml(w)+r151HeadHtml(C, w)+r151SubsHtml(w, s)+'<div class="r151-p" data-key="r151-'+w+'-'+s+'">'+r151Pane(C, w, s)+'</div>';
}; })(r132Html);
// "ideas to approve" in the green light opens the Editor's ideas
ACTIONS.r138Go = (function(base){ return function(el, e, id){ if(id==='ideas' && r151W()!=='full'){ ui.r151W = 'edit'; r151Sub('edit'); ui.r151Sub.edit = 'ideas'; } return base.apply(this, arguments); }; })(ACTIONS.r138Go);

// ---------- 6) Op, the worker for everything else ----------
function r151OpFind(id){ return r151S().op.q.find(function(t){ return t.id===id; }); }
function r151OpLive(t){ return t.st==='wait' || t.st==='run' || t.st==='ask'; }
function r151OpLine(){ const O = r151S().op, run = O.q.find(function(t){ return t.st==='run'; }), ask = O.q.filter(function(t){ return t.st==='ask'; }).length, wait = O.q.filter(function(t){ return t.st==='wait'; }).length;
  return !O.on ? 'Off' : ask ? 'Needs your OK' : run ? 'Working: '+String(run.text).slice(0, 70) : wait ? wait+' waiting' : 'Ready for a task'; }
function r151OpRow(t){
  const st = t.st, lab = st==='run' ? (t.step || 'Working') : st==='wait' ? 'Waiting' : st==='ask' ? 'Needs your OK' : st==='done' ? 'Done' : 'Stopped';
  return '<div class="r151-t is-'+st+'"><div class="r151-tt"><b>'+escapeHtml(t.text)+'</b><em'+(st==='run' ? ' data-r151-live="'+t.id+'"' : '')+'>'+escapeHtml(lab+(t.t1 && st!=='run' && st!=='wait' ? ' · '+r132Ago(t.t1) : ''))+'</em></div>'+
    (st==='ask' ? '<div class="r151-ask">'+escapeHtml(t.ask || '')+'</div>' : '')+
    ((st==='done' || st==='fail' || st==='stop') && t.out ? '<div class="r132-note">'+r147Rich(t.out)+'</div>' : '')+
    '<div class="r151-ta">'+(st==='ask' ? '<button class="btn btn-sm btn-primary" data-action="r151OpYes" data-id="'+t.id+'">Yes, do it</button><button class="btn btn-sm" data-action="r151OpNo" data-id="'+t.id+'">No</button>' : '')+
      (st==='run' ? '<button class="btn btn-sm btn-ghost" data-action="r151OpStop" data-id="'+t.id+'">Stop</button>' : '')+
      (st==='done' || st==='fail' || st==='stop' ? '<button class="btn btn-sm btn-ghost" data-action="r151OpAgain" data-id="'+t.id+'">Run again</button>' : '')+
      (st!=='run' ? '<button class="btn btn-sm btn-ghost" data-action="r151OpDel" data-id="'+t.id+'">Remove</button>' : '')+'</div></div>';
}
function r151OpHtml(s){
  const O = r151S().op, live = O.q.filter(r151OpLive), done = O.q.filter(function(t){ return !r151OpLive(t); }).sort(function(a, b){ return (b.t1 || 0) - (a.t1 || 0); });
  if(s==='done') return '<section class="r94-c r132-c r151-op">'+(done.length ? done.slice(0, 30).map(r151OpRow).join('') : '<div class="r131-be">Nothing finished yet.</div>')+'</section>';
  return '<section class="r94-c r132-c r151-op"><div class="r151-new"><textarea class="input" id="r151OpT" rows="2" placeholder="Give Op a task"></textarea><button class="btn btn-primary" data-action="r151OpAdd">Give it to Op</button></div>'+live.map(r151OpRow).join('')+'</section>';
}
// (Overview: Op sits under the four as one line, when he has something)
function r151OpStripHtml(){ const O = r151S().op, n = O.q.filter(r151OpLive).length; return '<button class="r151-ops'+(O.on ? ' is-on' : '')+'" data-action="r151Tab" data-id="op"><i>&#10022;</i><b>Op</b><span>'+escapeHtml(r151OpLine())+'</span>'+(n ? '<em>'+n+'</em>' : '')+'</button>'; }
function r151OpAddTask(text, by){ const O = r151S().op, T = {id:uid(), text:String(text).trim().slice(0, 2000), at:Date.now(), st:'wait', by:by || ''}; O.q.push(T); const old = O.q.filter(function(t){ return !r151OpLive(t); }); if(old.length > 40){ const drop = old.slice(0, old.length - 40); O.q = O.q.filter(function(t){ return drop.indexOf(t) < 0; }); } persist('business'); return T; }
function r151Paint(){ try{ if(r151OnW()) renderView(); if(ui.notifOpen) notifRender(); }catch(e){} }
// (a task that names a client comes with what we know about them: their approach, the facts, the notes)
function r151OpTaskText(T){ let x = ''; try{ const low = String(T.text).toLowerCase(); r94Clients().forEach(function(c){ const n = String(r131Name(c.id) || '').trim(); if(n.length > 2 && low.indexOf(n.toLowerCase()) >= 0){ const b = r131Brain(c.id, 900); if(b) x += '\n\nWhat we know about '+n+':\n'+b; } }); }catch(e){} return T.text+x; }
async function r151OpRun(T){
  const A = r94App(), O = r151S().op, reply = T.reply || ''; T.reply = '';
  if(!A || !A.opTask){ T.st = 'fail'; T.out = 'This works in the Operator app on the Mac.'; T.t1 = Date.now(); persist('business'); r151Paint(); return; }
  T.st = 'run'; T.step = reply ? 'Carrying on' : 'Starting'; T.t0 = T.t0 || Date.now(); R151.run = T.id; persist('business'); r151Paint();
  let r = null; try{ r = await A.opTask({id:'opw-'+T.id, task:reply || r151OpTaskText(T), name:r95Name(), model:O.model==='smart' ? 'opus' : 'sonnet', resume:reply && T.session ? T.session : undefined}); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  if(R151.run===T.id) R151.run = '';
  if(!r151OpFind(T.id)) return;
  if(T.st!=='stop'){
    if(r && r.ask){ T.st = 'ask'; T.ask = String(r.ask).slice(0, 600); T.session = r.session || T.session || ''; try{ showToast('Op needs your OK: '+T.ask.slice(0, 90), {icon:'&#10067;'}); }catch(e){} }
    else if(r && r.ok){ T.st = 'done'; T.out = String(r.text || 'Done.').slice(0, 6000); T.session = r.session || T.session || ''; try{ r132Log('Op finished: '+T.text.slice(0, 100)); showToast('Op finished: '+T.text.slice(0, 60), {icon:'&#10003;'}); }catch(e){} }
    else { T.st = 'fail'; T.out = 'It stopped: '+String(r && r.error || 'no answer').slice(0, 300); }
  }
  T.t1 = Date.now(); T.step = ''; persist('business'); r151Paint(); setTimeout(r151OpTick, 300);
}
function r151OpTick(){ let O; try{ O = r151S().op; }catch(e){ return; } if(!O.on || R151.run || O.q.some(function(t){ return t.st==='run'; })) return; if(typeof navigator!=='undefined' && navigator.onLine===false) return; const T = O.q.find(function(t){ return t.st==='wait'; }); if(T) r151OpRun(T); }
window.r151OpTick = r151OpTick;
ACTIONS.r151OpAdd = function(){ const el = document.getElementById('r151OpT'), v = el ? el.value.trim() : ''; if(v.length < 3){ if(el) el.focus(); return; } r151OpAddTask(v); el.value = ''; renderView(); r151OpTick(); };
ACTIONS.r151OpYes = function(el, e, id){ const T = r151OpFind(id); if(!T || T.st!=='ask') return; T.ask = ''; T.reply = 'Yes, go ahead.'; T.st = 'wait'; persist('business'); renderView(); r151OpTick(); };
ACTIONS.r151OpNo = function(el, e, id){ const T = r151OpFind(id); if(!T || T.st!=='ask') return; T.ask = ''; T.reply = 'No, don’t do that. Stop there and say where things are.'; T.st = 'wait'; persist('business'); renderView(); r151OpTick(); };
ACTIONS.r151OpStop = function(el, e, id){ const T = r151OpFind(id), A = r94App(); if(!T || T.st!=='run') return; T.st = 'stop'; T.out = 'You stopped it.'; T.t1 = Date.now(); try{ if(A && A.opTaskStop) A.opTaskStop('opw-'+T.id); }catch(x){} persist('business'); renderView(); };
ACTIONS.r151OpAgain = function(el, e, id){ const T = r151OpFind(id); if(!T || T.st==='run') return; T.st = 'wait'; T.out = ''; T.ask = ''; T.session = ''; T.reply = ''; T.t1 = 0; persist('business'); r151Sub('op'); ui.r151Sub.op = 'tasks'; renderView(); r151OpTick(); };
ACTIONS.r151OpDel = function(el, e, id){ const O = r151S().op; O.q = O.q.filter(function(t){ return t.id!==id || t.st==='run'; }); persist('business'); renderView(); };
ACTIONS.r151OpSw = function(){ const O = r151S().op; O.on = !O.on; persist('business'); try{ playTick(); }catch(e){} renderView(); if(O.on) r151OpTick(); };
ACTIONS.r151OpSet = function(el, e, id){ const p = String(id).split('|'); if(p[0]==='model') r151S().op.model = p[1]==='smart' ? 'smart' : 'fast'; persist('business'); renderView(); };
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && (e.metaKey || e.ctrlKey) && e.target && e.target.id==='r151OpT'){ e.preventDefault(); ACTIONS.r151OpAdd(); } });
// his steps, live
(function(){ try{ const A = r94App(); if(A && A.onOpTask) A.onOpTask(function(x){ if(!x || !/^opw-/.test(String(x.id))) return; const T = r151OpFind(String(x.id).slice(4)); if(!T || T.st!=='run') return; const s = x.step || (x.say ? String(x.say).split('\n')[0] : ''); if(!s) return; T.step = String(s).slice(0, 120); const el = document.querySelector('[data-r151-live="'+T.id+'"]'); if(el) el.textContent = T.step; }); }catch(e){} })();
// (a task that was running when the app closed does not start again by itself: it may have done half of it)
setTimeout(function(){ try{ let n = 0; r151S().op.q.forEach(function(t){ if(t.st==='run'){ t.st = 'fail'; t.out = 'The app closed while Op was on this.'; t.t1 = Date.now(); n++; } }); if(n) persist('business'); }catch(e){} }, 0);
setInterval(r151OpTick, 20000);
// the phone
function r151OpPhone(){ const O = r151S().op; return {on:!!O.on, line:r151OpLine(), list:O.q.slice().sort(function(a, b){ return (r151OpLive(b) ? 1 : 0) - (r151OpLive(a) ? 1 : 0) || (b.t1 || b.at || 0) - (a.t1 || a.at || 0); }).slice(0, 20).map(function(t){ return {id:t.id, text:t.text, st:t.st, ask:t.ask || '', out:String(t.out || '').slice(0, 1500), step:t.step || ''}; })}; }
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ if(o && typeof o==='object') o.optasks = r151OpPhone(); }catch(e){} return o; }; })(r94PhoneEd);
r72PhoneCall = (function(base){ return function(name, a){
  a = a || {};
  if(name==='opTaskAdd'){ const v = String(a.text || '').trim(); if(v.length < 3) return {error:'Say what Op should do.'}; r151OpAddTask(v, 'phone'); r151Paint(); r151OpTick(); return r94PhoneEd(); }
  if(name==='opTaskYes' || name==='opTaskNo'){ const T = r151OpFind(String(a.id || '')); if(T && T.st==='ask'){ if(name==='opTaskYes') ACTIONS.r151OpYes(null, null, T.id); else ACTIONS.r151OpNo(null, null, T.id); } return r94PhoneEd(); }
  if(name==='opTaskDel'){ ACTIONS.r151OpDel(null, null, String(a.id || '')); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

// ---------- 5) the bell: Editing and Workers ----------
r119PillHtml = (function(base){ return function(){ return ui.r151Pill ? base.apply(this, arguments) : ''; }; })(r119PillHtml);
function r151NtRow(icon, title, sub, action, id){ return '<div class="nt-item is-info"><button class="nt-main" data-action="'+action+'" data-id="'+escapeHtml(String(id))+'"><span class="nt-i">'+icon+'</span><span class="nt-txt"><span class="nt-t">'+escapeHtml(title)+'</span><span class="nt-s">'+escapeHtml(sub || '')+'</span></span></button></div>'; }
function r151NtHtml(){
  let ed = '', wk = '';
  try{ const J = r119Jobs(), L = J.A.concat(J.R).slice(0, 6);
    if(L.length) ed = '<div class="nt-group r151-ng" id="r151NtEd"><div class="nt-k">Editing<button class="r94-lnk" data-action="r151NtAll">Open Studio</button></div>'+L.map(function(j){ const k = r119Kind(j); return r151NtRow(r119Ring(k==='on' ? r119Pct(j) : k==='new' ? 100 : 0, k, 18), j.title || 'Video', r94CliName(j)+' · '+r119Stage(j)+(k==='on' ? ' · '+r119Pct(j)+'%' : ''), 'r151NtJob', j.id); }).join('')+'</div>'; }catch(e){}
  try{ const rows = [];
    r138Lights().forEach(function(l){ if(l.n && (l.k==='ideas' || l.app)) rows.push(r151NtRow(l.app ? '&#8593;' : '<b class="r151-nn">'+l.n+'</b>', l.app ? l.label : l.n===1 ? l.one : l.label, 'Waiting for you', 'r151NtGo', l.k)); });
    [['review', '&#128202;'], ['scripts', '&#128221;'], ['edit', '&#127916;'], ['caps', '&#128172;']].forEach(function(w){ if(r132On(w[0])) rows.push(r151NtRow(w[1], r151Name(w[0]), r132Line(w[0]), 'r151NtW', w[0])); });
    try{ if(r138S().bd.on) rows.push(r151NtRow('&#128736;', r151Name('build'), r138BdLine(), 'r151NtW', 'build')); }catch(e){}
    const O = r151S().op; if(O.q.some(r151OpLive)) rows.push(r151NtRow('&#10022;', 'Op', r151OpLine(), 'r151NtW', 'op'));
    if(rows.length) wk = '<div class="nt-group r151-ng" id="r151NtWk"><div class="nt-k">Workers<button class="r94-lnk" data-action="r151NtW" data-id="all">Open Workers</button></div>'+rows.join('')+'</div>'; }catch(e){}
  return ed+wk;
}
notifPanelHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); let x = ''; try{ x = r151NtHtml(); }catch(e){} if(!x || typeof h!=='string') return h;
  const i = h.indexOf('</div>', h.indexOf('nt-head')), o = i < 0 ? x+h : h.slice(0, i + 6)+x+h.slice(i + 6);
  return o.replace(/<div class="nt-empty">[\s\S]*?<\/div>[^<]*<\/div>/, function(){ return ''; });
}; })(notifPanelHtml);
function r151NtClose(){ ui.notifOpen = false; const p = document.getElementById('notifPanel'); if(p) p.hidden = true; }
ACTIONS.r151NtJob = function(el, e, id){ r151NtClose(); ACTIONS.r119Open(el, e, id); };
ACTIONS.r151NtAll = function(el, e){ r151NtClose(); ACTIONS.r119All(el, e); };
ACTIONS.r151NtW = function(el, e, id){ r151NtClose(); ui.r151W = id || 'all'; ACTIONS.r151Nav(); };
ACTIONS.r151NtGo = function(el, e, id){ r151NtClose(); ACTIONS.r138Go(el, e, id); };
// the bell itself glows while an edit runs
function r151Bell(){ try{ const J = r119Jobs(), on = J.A.filter(function(j){ return r119Kind(j)==='on'; }), p = on.length ? Math.round(on.reduce(function(a, j){ return a + r119Pct(j); }, 0)/on.length) : 0;
  document.querySelectorAll('[data-action="toggleNotifs"]:not(.nt-x)').forEach(function(b){ b.classList.toggle('r151-on', on.length > 0); const t = on.length ? 'Editing · '+p+'%' : 'Notifications'; if(b.title!==t) b.title = t; }); if(ui.notifOpen && (J.A.length || J.R.length)) notifRender(); }catch(e){} }
setInterval(r151Bell, 5000);

// ---------- 1) the round ball: full size, out of the corner, never on a small button ----------
function r151Ball(){
  const f = document.getElementById('r101Fab'); if(!f || f.classList.contains('is-open')) return;
  const W = window.innerWidth, H = window.innerHeight;
  // a one-line button that is switched off for now still counts (Studio's "Make this video" before there is an idea), so the ball does not hop when it wakes up
  // (Round 154, his note: "in business tab, the rainbow thing in the bottom right is lifted for some reason": a row of video tiles had scrolled under it.)
  // Whatever still scrolls passes under the ball, as under any floating button. It only steps aside for what can't be moved out from under it: a fixed or sticky bar, a page that doesn't scroll, or the end of one.
  const stuck = function(el){ for(let n = el; n && n.nodeType===1 && n!==document.documentElement; n = n.parentElement){ let cs; try{ cs = getComputedStyle(n); }catch(e){ return true; } if(cs.position==='fixed' || cs.position==='sticky') return true; if(/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 8) return n.scrollTop + n.clientHeight >= n.scrollHeight - 8; } const se = document.scrollingElement || document.documentElement; return !(se.scrollHeight > se.clientHeight + 8 && se.scrollTop + se.clientHeight < se.scrollHeight - 8); };
  const off = [].filter.call(document.querySelectorAll('button'), function(b){ const r = b.getBoundingClientRect(); if(!r.width || !r.height || r.height > 64 || r.right < W - 150 || r.bottom < H*0.3 || r.top > H || f.contains(b) || !stuck(b)) return false; if(b.disabled) return true; try{ return getComputedStyle(b).pointerEvents==='none'; }catch(e){ return false; } }).map(function(b){ return b.getBoundingClientRect(); });
  const small = function(x, y){ for(let d = 0; d < off.length; d++){ const r = off[d]; if(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true; } const L = document.elementsFromPoint(x, y); for(let i = 0; i < L.length; i++){ const el = L[i]; if(f.contains(el)) continue; const c = el.closest && el.closest('button, a, input, textarea, select, [role="switch"]'); if(!c) return false; const r = c.getBoundingClientRect(); return ((r.width <= 280 && r.height <= 120) || r.height <= 64) && stuck(c); } return false; };
  const hit = function(b, R, S){ const x0 = W - R - S, y0 = H - b - S, g = (S - 16)/2; for(let i = 0; i < 3; i++) for(let k = 0; k < 3; k++){ if(small(x0 + 8 + i*g, y0 + 8 + k*g)) return true; } return false; };
  // full size where it always was; a small button under it: move up; a whole column of them (a list): a little smaller, in the page's margin, higher up so it stays out of the Mac's corner
  let b = 28, tuck = false; if(hit(28, 28, 64)){ let ok = 0; for(let n = 1; n <= 14; n++){ const t = 28 + n*26; if(t + 64 > H*0.62) break; if(!hit(t, 28, 64)){ ok = t; break; } } if(ok) b = ok; else if(!hit(72, 8, 51)) tuck = true; }
  const want = b===28 ? '' : b+'px'; if(f.style.bottom!==want) f.style.bottom = want; if(f.classList.contains('r151-tuck')!==tuck) f.classList.toggle('r151-tuck', tuck);
}
function r151BallSoon(){ clearTimeout(R151.bt); R151.bt = setTimeout(r151Ball, 140); }
window.addEventListener('scroll', r151BallSoon, true); window.addEventListener('resize', r151BallSoon);
window.r151Ball = r151Ball;

afterRenderHooks.push(function(){
  r151NavAdd(); const on = r151OnW(), w = document.querySelector('#sidebarNav [data-r151nav]'), c = document.querySelector('#sidebarNav .nav-item[data-view="content"]'); if(w) w.classList.toggle('active', on); if(c && on) c.classList.remove('active');
  const bd = document.getElementById('r151Badge'); if(bd){ const n = r151Need(), t = n ? String(n) : ''; if(bd.textContent!==t) bd.textContent = t; bd.classList.toggle('is-on', n > 0); }
  r151Bell(); r151BallSoon();
});

// ---------- 3) one tile: link their Instagram ----------
r134VidTile = (function(base){ return function(cid){
  if(ui.r151Old) return base.apply(this, arguments);   // (the two old tiles: only the older checks ask for them)
  const h = r142Handle(cid); if(h) return r142IgTile(cid).replace('<b>Their Instagram</b>', '<b>Instagram</b>');
  return '<div class="r134-t is-slot r151-ig"><small>Instagram</small><span>Their posts, and the ones they like most</span><div class="r134-sb"><input class="input" data-r151ig="'+cid+'" placeholder="@their_instagram" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn btn-sm btn-primary" data-action="r151IgLink" data-id="'+cid+'">Link</button></div></div>';
}; })(r134VidTile);
ACTIONS.r151IgLink = function(el, e, id){ const i = document.querySelector('[data-r151ig="'+id+'"]'), h = apHandle(i ? i.value : ''); if(!h){ if(i) i.focus(); return; } r103Kit(id).ig = h; persist('business'); try{ r139ProfRead(id, true); }catch(x){} showToast('Linked @'+h+'. Reading their posts.', {icon:'&#128248;'}); renderView(); };
document.addEventListener('keydown', function(e){ const t = e.target; if(e.key==='Enter' && t && t.getAttribute && t.getAttribute('data-r151ig')){ e.preventDefault(); ACTIONS.r151IgLink(t, e, t.getAttribute('data-r151ig')); } });
// (what the Analyst learned from our finished videos stays one tap away, inside their Instagram)
r142IgHtml = (function(base){ return function(){ const h = base.apply(this, arguments), cid = ui.r142C; if(typeof h!=='string' || !cid) return h; let d = null, J = 0; try{ d = r134Docs(cid).find(function(x){ return x.kind==='videos'; }); J = r134VidJobs(cid).length; }catch(e){} if(!d && !J) return h;
  return h+'<div class="r151-vs"><button class="btn btn-sm btn-ghost" data-action="'+(d ? 'r134Open' : 'r134Vid')+'" data-id="'+cid+(d ? '|'+d.id : '')+'">'+(d ? 'What our '+(d.n || J)+' videos taught us' : 'Look over our '+J+' finished video'+(J===1 ? '' : 's'))+'</button></div>'; }; })(r142IgHtml);

// ---------- 4) our approach: how we work with this client ----------
const R151_AP = ['Run and gun', 'Storytelling', 'Edits', 'Talking head', 'Educational', 'Behind the scenes'];
function r151Ap(cid){ const C = r131C(cid); if(!C.r151Ap || typeof C.r151Ap!=='object') C.r151Ap = {tags:[], note:''}; C.r151Ap.tags = arr(C.r151Ap.tags); return C.r151Ap; }
function r151ApText(cid){ const S = cid && r131S().cli[cid], P = S && S.r151Ap; if(!P) return ''; const t = arr(P.tags).join(', '), n = String(P.note || '').trim(); return t || n ? 'How we approach this client: '+[t, n].filter(Boolean).join('. ').replace(/\.+$/, '')+'.' : ''; }
function r151ApTile(cid){ const P = r151Ap(cid); return '<div class="r134-t is-slot r151-ap"><small>Our approach</small><div class="r151-chips">'+R151_AP.map(function(x){ const on = P.tags.indexOf(x) >= 0; return '<button class="'+(on ? 'is-on' : '')+'" aria-pressed="'+(on ? 'true' : 'false')+'" data-action="r151ApTag" data-id="'+cid+'|'+x+'">'+x+'</button>'; }).join('')+'</div><input class="input" data-r151ap="'+cid+'" placeholder="How we work with them" value="'+escapeHtml(P.note || '')+'"></div>'; }
r134SlotTile = (function(base){ return function(cid, sl){ const h = base.apply(this, arguments); return sl && sl[0]==='offer' && !ui.r151Old ? h+r151ApTile(cid) : h; }; })(r134SlotTile);
ACTIONS.r151ApTag = function(el, e, id){ const p = String(id).split('|'), P = r151Ap(p[0]), i = P.tags.indexOf(p[1]); if(i >= 0) P.tags.splice(i, 1); else P.tags.push(p[1]); const inp = document.querySelector('[data-r151ap="'+p[0]+'"]'); if(inp) P.note = inp.value.trim().slice(0, 300); persist('business'); renderView(); };
document.addEventListener('change', function(e){ const t = e.target, cid = t && t.getAttribute && t.getAttribute('data-r151ap'); if(!cid) return; r151Ap(cid).note = t.value.trim().slice(0, 300); persist('business'); });
// every worker, and Op, reads it first
r131Brain = (function(base){ return function(cid, max){ const t = base.apply(this, arguments), a = r151ApText(cid); if(!a) return t; const o = a+(t ? '\n'+t : ''); return max && o.length > max ? o.slice(0, max)+'…' : o; }; })(r131Brain);
window.r131Brain = r131Brain;

// ---------- 7) Deep Research on his Gemini plan ----------
function r151Copy(text){ try{ if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function(){ return r151CopyOld(text); }); }catch(e){} return Promise.resolve(r151CopyOld(text)); }
function r151CopyOld(text){ try{ const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }catch(e){} }
function r151GemPrompt(cid){ let g = ''; try{ const q = r149Ask(cid, null); g = (q && (q.g || q.user)) || ''; }catch(e){} return g || 'Deep research: what short videos are working right now on Instagram and TikTok for '+r131Name(cid)+'? Trends with sources, ideas for new videos, and what to avoid.'; }
function r151GemOpen(){ const A = r94App(), u = 'https://gemini.google.com/app'; try{ if(A && A.opOpen) A.opOpen({url:u}); else window.open(u, '_blank'); }catch(e){} }
function r151Gemini(cid){ ui.r149W = cid; ui.r151Gem = cid; R151.gem = r151GemPrompt(cid); r151Copy(R151.gem); r151GemOpen(); addSheetOpen('r149Paste', r149PasteHtml); showToast('The prompt is copied. In Gemini turn on Deep Research and paste it.', {icon:'&#128269;', duration:8000}); }
r149PasteHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || !ui.r151Gem || ui.r151Gem!==ui.r149W) return h; const t = r124Tpl(h), go = t.content.querySelector('[data-action="r149PasteGo"]'), ta = t.content.querySelector('#r149PT'); if(!go) return h;
  go.insertAdjacentHTML('beforebegin', '<button class="btn btn-sm btn-ghost" data-action="r151GemCopy">Copy the prompt</button><button class="btn btn-sm btn-ghost" data-action="r151GemGo">Open Gemini</button>'); if(ta) ta.setAttribute('placeholder', 'Paste Gemini’s report for '+r131Name(ui.r149W)+' here'); return t.innerHTML; }; })(r149PasteHtml);
ACTIONS.r151GemCopy = function(){ r151Copy(R151.gem || r151GemPrompt(ui.r149W)); showToast('Copied.', {icon:'&#128203;'}); };
ACTIONS.r151GemGo = function(){ r151GemOpen(); };
ctxExtra = (function(base){ return function(op, a, b){ if(op!=='r151Mn') return base.apply(this, arguments); ctxClose(); if(b==='gemini') r151Gemini(a); }; })(ctxExtra);
// (the plain "Paste a report" is not the Gemini flow)
ACTIONS.r149More = (function(base){ return function(){ ui.r151Gem = ''; return base.apply(this, arguments); }; })(ACTIONS.r149More);

// ---------- the workers waste less, and hand each other more ----------
// (he hasn't looked at the last ideas yet: more research would only pile them up)
function r151Worth(cid){ try{ return r149Ideas(cid).length < 4; }catch(e){ return true; } }
// the Copywriter reads the Analyst's research too: the hook and the hashtags can use what is working now
r132Prompt = (function(base){ return async function(q){ const p = await base.apply(this, arguments); if(!p || !q || q.kind!=='cap' || typeof p.user!=='string') return p;
  try{ const j = r94Job(q.ref), t = j && j.clientId ? r149Text(j.clientId) : ''; if(t) p.user += '\n\nWhat is working right now (use it for the hook and the hashtags when it fits this video, never force it):\n'+t.slice(0, 700); }catch(e){} return p; }; })(r132Prompt);
// each writer thinks as hard as he is told to: Auto follows Op's own setting, Fast saves usage, Deep is for the ones that matter
R151.think = new Map();
function r151Think(id){ const X = r149S(); X.think = X.think && typeof X.think==='object' ? X.think : {}; return X.think[id]==='fast' || X.think[id]==='deep' ? X.think[id] : 'auto'; }
r132Prompt = (function(base){ return async function(q){ const p = await base.apply(this, arguments); try{ const id = p && q && typeof p.sys==='string' ? r139Kind(q.kind) : '', want = id ? r151Think(id) : 'auto'; if(want!=='auto'){ if(R151.think.size > 40) R151.think.clear(); R151.think.set(p.sys+'\u0001'+String(p.user).length, want); } }catch(e){} return p; }; })(r132Prompt);
// (Fast = Sonnet, light on his plan; Deep = Fable, the most capable. With his own key: the same family, if the key can see it.)
async function r151ModelFor(want){ const fam = want==='fast' ? 'sonnet' : 'fable'; try{ const ids = await aiModels(); if(!ids) return ''; if(typeof r99Via==='function' && r99Via()==='claude' && window.operatorApp && window.operatorApp.ccCall) return R125_M[fam][1]; return arr(ids).find(function(x){ return R125_M[fam][2].test(x); }) || ''; }catch(e){ return ''; } }
r130Ask = (function(base){ return async function(sys, user, max){
  const k = String(sys)+'\u0001'+String(user).length, want = R151.think.get(k); if(!want) return base.apply(this, arguments); R151.think.delete(k);
  const id = await r151ModelFor(want); if(!id) return base.apply(this, arguments);
  const res = await aiCall({model:id, max_tokens:max || 900, system:sys, messages:[{role:'user', content:user}]});
  if(!res || !res.ok) throw new Error((res && res.j && res.j.error && res.j.error.message) || 'no answer');
  return arr(res.j && res.j.content).filter(function(c){ return c.type==='text'; }).map(function(c){ return c.text; }).join('\n').trim();
}; })(r130Ask);
window.r130Ask = r130Ask;
r149SetHtml = (function(base){ return function(id){ const h = base.apply(this, arguments); if(id!=='scripts' && id!=='caps' && id!=='review') return h; return (h || '')+r149Row('How hard he thinks', r149Seg('think.'+id, r151Think(id), [['auto', 'Auto'], ['fast', 'Fast'], ['deep', 'Deep']])); }; })(r149SetHtml);

Object.assign(R108_LOG, {
  'my3xoicvpkiop':['done', '4.82.0', 'The round ball is full size again and back out of the corner; it steps aside by itself when a small button would be under it. Workers is its own page on the left, with a tab per worker and sub-tabs that fit each one.', 'Workers'],
  'my3y6l1cp8fmo':['done', '4.82.0', '“Their videos” and “Their Instagram” are one tile: link their Instagram. Next to Our offer there is “Our approach”: pick how we work with that client (run and gun, storytelling, edits…) and every worker reads it.', 'Content → Scripts → a client']
});
