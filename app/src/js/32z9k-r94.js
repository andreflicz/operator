// ============ ROUND 94 ============
// The AI Editor grows up: Make (the video · the footage · Op) → Queue (many videos, one render at a time) → Review
// (watch it, tell Op what's off, approve) → Posting. The Algorithm (switch at the top) is the playbook from Andre's
// AI Editing project, built in, plus what he teaches it during the beta. Every edit lands in "<drive>/Ai editing/…".
// Posting goes through Zernio from one Post button (bottom right on every Social tab), and only to accounts that are
// connected. The phone gets all of it: type to Op like before ("edit the Key Food shoot from Dec 18, 15s flowers hype"),
// watch the queue, watch the preview, approve, post.
// Also: Standard + Streaks are one tab, the Routine sheet is gone ("Alarms" is now called Routine), sub-tabs drag again
// (r74 fix), and the phone journal can pick a type and a client.

const R94 = {busy:false, job:null, chat:{}, view:{}, pdf:{}, zn:null, znBusy:''};
const R94_SEG = [['make', 'Make'], ['queue', 'Queue'], ['review', 'Review'], ['algo', 'Algorithm']];
const R94_STAGE = {queued:'In line', planning:'Op is watching the clips', rendering:'Rendering', review:'Ready to review', done:'Approved', failed:'Stopped'};
function r94App(){ return r91App(); }
function r94NewJob(o){ return Object.assign({id:uid(), at:Date.now(), status:'draft', clientId:'', niche:'personal', len:30, title:'', brief:'', doc:null, ref:null, find:'', dir:'', clips:[], versions:[], chat:[], prog:0, stage:'', shootId:''}, o || {}); }
function r94S(){
  const S = r93S(); S.jobs = arr(S.jobs);
  if(!S.mk || S.mk.status!=='draft') S.mk = r94NewJob();
  S.mk.chat = arr(S.mk.chat); S.mk.clips = arr(S.mk.clips); S.mk.versions = arr(S.mk.versions);
  return S;
}
function r94Job(id){ const S = r94S(); return !id || id===S.mk.id ? S.mk : S.jobs.find(function(j){ return j.id===id; }) || null; }
function r94Cli(j){ return arr(state.business.clients).find(function(c){ return c.id===j.clientId; }) || null; }
function r94CliName(j){ const c = r94Cli(j); return c ? (c.business || c.name || 'Client') : 'Me'; }
function r94Clients(){ return arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); }); }
function r94Ver(j){ return arr(j.versions)[j.versions.length - 1] || null; }
function r94Count(st){ return r94S().jobs.filter(function(j){ return st.indexOf(j.status) >= 0; }).length; }
function r94ShootDate(j){ const m = String(j.dir || '').match(/(\d{4}-\d\d-\d\d)/); if(m) return m[1]; if(j.shootId && typeof r90Find==='function'){ const s = r90Find(j.shootId); if(s) return s.date; } return todayStr(); }
function r94Brain(niche){
  const rules = r93RulesFor(niche);
  return r95Book()+'\n\n---\n# This video’s niche: '+r93NicheName(niche)+'\nUse the '+r93NicheName(niche)+' playbook from Part 2 on top of Part 1.'+
    (rules.length ? '\n\n# Added during the beta (newest first; these win over the playbook)\n'+rules.map(function(r){ return '- ['+r.date+(r.scope!=='general' ? ', '+r93NicheName(r.scope) : '')+'] '+r.text; }).join('\n') : '');
}
// the playbook is built in: an imported document from before is retired
setTimeout(function(){ try{ const S = r91S(); if(S.brain && !S.r94Old){ S.r94Old = S.brain.slice(0, 2000); S.brain = ''; persist('business'); } }catch(e){} }, 0);

// ================= the screen =================
r91EditorHtml = function(){
  const A = r94App(), S = r94S();
  if(!A) return '<div class="r94"><div class="card r94-c"><h3>AI Editor</h3><p class="r94-p">Open Operator on your Mac: the editor works with your drive. On the phone, use Content → Edit.</p></div></div>';
  if(R91.ready==null) r91Check();
  const seg = ui.r94Seg || 'make';
  const n = {queue:r94Count(['queued', 'planning', 'rendering', 'failed']), review:r94Count(['review'])};
  const top = '<div class="r94-top"><div class="r94-seg">'+R94_SEG.map(function(s){ return '<button class="'+(seg===s[0] ? 'is-on' : '')+'" data-action="r94Seg" data-id="'+s[0]+'">'+s[1]+(n[s[0]] ? '<em>'+n[s[0]]+'</em>' : '')+'</button>'; }).join('')+'</div>'+
    '<span class="r94-beta">beta</span><span class="r91-sp"></span>'+
    (R91.ready ? '<span class="r94-eng is-ok">Engine ready</span>' : '<button class="btn btn-primary btn-sm" data-action="r91GetEngine"'+(R91.getting ? ' disabled' : '')+'>'+(R91.getting ? 'Getting the engine…' : 'Get the editing engine')+'</button>')+'</div>';
  const body = seg==='queue' ? r94QueueHtml() : seg==='review' ? r94ReviewHtml() : seg==='algo' ? r94AlgoHtml() : r94MakeHtml();
  return '<div class="r94">'+top+body+'</div>';
};
ACTIONS.r94Seg = function(el, e, id){ ui.r94Seg = id; playTick(); renderView(); };

// ---- Make ----
function r94MakeHtml(){
  const S = r94S(), j = S.mk, cl = r94Clients();
  const nich = R93_NICHES.map(function(x){ return '<button class="'+(j.niche===x[0] ? 'is-on' : '')+'" data-action="r94Niche" data-id="'+x[0]+'">'+x[2]+' '+x[1]+'</button>'; }).join('');
  const att = '<div class="r94-att">'+
    (j.doc ? '<span class="r94-chip">&#128196; '+escapeHtml(j.doc.name)+'<button data-action="r94DocDel" aria-label="Remove">&times;</button></span>' : '<button class="r94-lnk" data-action="r94DocPick">&#128196; Attach a document</button>')+
    (j.ref ? '<span class="r94-chip">&#127902;&#65039; '+escapeHtml(String(j.ref).split('/').pop())+'<button data-action="r94RefDel" aria-label="Remove">&times;</button></span>' : '<button class="r94-lnk" data-action="r94RefPick">&#127902;&#65039; Reference video</button>')+'</div>';
  const c1 = '<section class="r94-c"><div class="r94-sh"><em>1</em><h3>The video</h3></div>'+
    '<div class="r94-row"><select class="input" id="r94Cli"><option value="">Me (personal brand)</option>'+cl.map(function(c){ return '<option value="'+c.id+'"'+(j.clientId===c.id ? ' selected' : '')+'>'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select>'+
      '<select class="input r94-len" id="r94Len">'+R91_LENS.map(function(x){ return '<option value="'+x+'"'+(Number(j.len)===x ? ' selected' : '')+'>'+x+' sec</option>'; }).join('')+'</select></div>'+
    '<div class="r93-ns">'+nich+'</div>'+
    '<textarea class="input r94-brief" id="r94Brief" rows="4" placeholder="The brief or script: what it is, the hook, who it’s for…">'+escapeHtml(j.brief || '')+'</textarea>'+att+'</section>';
  const finds = R93.finds && R93.finds.length > 1 ? '<div class="r93-finds">'+R93.finds.map(function(f, i){ return '<button data-action="r94UseFind" data-id="'+i+'"'+(f.dir===j.dir ? ' class="is-on"' : '')+'>&#128193; '+escapeHtml(f.dir.replace(/^\/Volumes\//, ''))+' <span>'+f.count+' clips</span></button>'; }).join('')+'</div>' : '';
  const on = j.clips.filter(function(c){ return c.on; }).length;
  const clips = j.clips.length ? '<div class="r91-clips r94-clips">'+j.clips.map(function(c, i){ const th = R91.thumbs[c.path]; return '<button class="r91-clip'+(c.on ? ' is-on' : '')+'" data-action="r94Clip" data-id="'+i+'" title="'+escapeHtml(c.name)+'">'+(th ? '<img src="data:image/jpeg;base64,'+th+'" alt="">' : '<i></i>')+'<b>'+escapeHtml(c.name.split('/').pop())+'</b><span>'+(c.dur ? r91Sec(c.dur) : '…')+'</span><u>'+(c.on ? '&#10003;' : '')+'</u></button>'; }).join('')+'</div>' : '';
  const c2 = '<section class="r94-c"><div class="r94-sh"><em>2</em><h3>The footage</h3></div>'+
    '<div class="r94-row"><input class="input r93-find" id="r94Find" placeholder="e.g. Key Food shoot Dec 18" value="'+escapeHtml(j.find || '')+'"><button class="btn btn-sm" data-action="r94Find"'+(R93.finding ? ' disabled' : '')+'>'+(R93.finding ? 'Looking…' : 'Find it')+'</button><button class="btn btn-ghost btn-sm" data-action="r94Folder">Pick a folder</button></div>'+
    finds+(j.dir ? '<div class="r91-dir">&#128193; '+escapeHtml(j.dir)+' <span>'+on+' of '+j.clips.length+' clips</span>'+(j.clips.length ? '<button class="r91-l" data-action="r94AllClips">'+(on===j.clips.length ? 'None' : 'All')+'</button>' : '')+'</div>' : '')+clips+'</section>';
  const go = '<button class="btn btn-primary r94-make" data-action="r94Make"'+(j.dir && (on || !j.clips.length) ? '' : ' disabled')+'>Make the edit</button>';
  const c3 = '<section class="r94-c r94-op"><div class="r94-sh"><em>3</em><h3>Op</h3><span class="r94-opt">optional</span></div>'+r94ChatHtml(j)+'</section>';
  return '<div class="r94-make-g"><div class="r94-col">'+c1+c2+go+'</div><div class="r94-col">'+c3+'</div></div>';
}
function r94ChatHtml(j){
  const busy = R94.chat[j.id];
  const msgs = arr(j.chat).slice(-30).map(function(m, i0){
    const i = j.chat.length - Math.min(30, j.chat.length) + i0;
    const rule = m.rule ? '<div class="r94-rule"><p>'+escapeHtml(m.rule.text)+'</p><small>'+(m.rule.scope==='general' ? 'Every video' : escapeHtml(r93NicheName(m.rule.scope)))+'</small>'+
      (m.rule.state==='ask' ? '<div class="r94-rb"><button class="btn btn-ghost btn-sm" data-action="r94RuleNo" data-id="'+j.id+'|'+i+'">Not that</button><button class="btn btn-primary btn-sm" data-action="r94RuleOk" data-id="'+j.id+'|'+i+'">Add to the algorithm</button></div>' : '<em>'+(m.rule.state==='ok' ? '&#10003; In the algorithm' : 'Left out')+'</em>')+'</div>' : '';
    return '<div class="r94-m is-'+(m.who==='me' ? 'me' : 'op')+'"><p>'+escapeHtml(m.text).replace(/\n/g, '<br>')+'</p>'+rule+'</div>';
  }).join('');
  return '<div class="r94-msgs" data-r94-msgs="'+j.id+'">'+(msgs || '<div class="r94-hint">Tell Op what you want, or let him run the whole thing: “Key Food shoot Dec 18, flowers hype, 15 seconds.”</div>')+(busy ? '<div class="r94-m is-op is-busy"><p><i></i><i></i><i></i></p></div>' : '')+'</div>'+
    '<div class="r94-in"><textarea class="input" id="r94Say-'+j.id+'" rows="2" placeholder="Message Op"></textarea><button class="btn btn-primary btn-sm" data-action="r94Send" data-id="'+j.id+'"'+(busy ? ' disabled' : '')+'>Send</button></div>';
}
afterRenderHooks.push(function(){ document.querySelectorAll('[data-r94-msgs]').forEach(function(b){ const k = b.getAttribute('data-r94-msgs'); if(R94.view[k]!==b.childElementCount){ R94.view[k] = b.childElementCount; b.scrollTop = b.scrollHeight; } }); });
document.addEventListener('keydown', function(e){
  const t = e.target; if(!t || !t.id) return;
  if(t.id.indexOf('r94Say-')===0 && e.key==='Enter' && !e.shiftKey){ e.preventDefault(); ACTIONS.r94Send(null, null, t.id.slice(7)); }
  if(t.id==='r94Find' && e.key==='Enter'){ e.preventDefault(); ACTIONS.r94Find(); }
});
document.addEventListener('change', function(e){
  const t = e.target; if(!t) return; const j = r94S().mk;
  if(t.id==='r94Cli'){ j.clientId = t.value; j.niche = r93ClientNiche(r94Cli(j)); persist('business'); renderView(); }
  if(t.id==='r94Len'){ j.len = Number(t.value) || 30; persist('business'); }
  if(t.id==='r94Brief'){ j.brief = t.value; persist('business'); }
  if(t.id==='r94Find'){ j.find = t.value; persist('business'); }
});
ACTIONS.r94Niche = function(el, e, id){ const j = r94S().mk; j.niche = id; const c = r94Cli(j); if(c) c.r93Niche = id; persist('business'); playTick(); renderView(); };
ACTIONS.r94DocPick = async function(){
  const A = r94App(); if(!A || !A.edPickDoc) return; const r = await A.edPickDoc(); if(!r) return;
  if(r.error){ showToast('Couldn’t read '+r.name+': '+r.error, {icon:'&#9888;&#65039;'}); return; }
  const j = r94S().mk; j.doc = {name:r.name, path:r.path || '', text:r.text ? String(r.text).slice(0, 120000) : '', pdf:!!r.pdf};
  if(r.pdf) R94.pdf[j.id] = r.pdf;
  persist('business'); renderView();
};
ACTIONS.r94DocDel = function(){ const j = r94S().mk; j.doc = null; delete R94.pdf[j.id]; persist('business'); renderView(); };
ACTIONS.r94RefPick = async function(){ const A = r94App(); if(!A) return; const r = await A.edPickFile('video'); if(!r) return; const j = r94S().mk; j.ref = r.path; persist('business'); renderView(); };
ACTIONS.r94RefDel = function(){ const j = r94S().mk; j.ref = null; persist('business'); renderView(); };
async function r94LoadClips(j, res, quiet){
  const A = r94App(); if(!res || !A) return;
  const was = {}; arr(j.clips).forEach(function(c){ was[c.path] = c; });
  j.dir = res.dir; j.clips = arr(res.files).slice(0, 80).map(function(f){ const o = was[f.path]; return {path:f.path, name:f.name, dur:o ? o.dur : 0, on:o ? o.on : true}; });
  persist('business'); if(!quiet) renderView();
  for(const c of j.clips){
    if(!c.dur){ try{ const p = await A.edProbe(c.path); if(p){ c.dur = Math.round(p.dur*10)/10; c.w = p.w; c.h = p.h; c.fps = p.fps; } }catch(e){} }
    if(!quiet && R91.ready && !R91.thumbs[c.path]){ try{ const f = await A.edFrames(c.path, [Math.min(1, (c.dur || 2)/2)], 240); if(f && f[0]) R91.thumbs[c.path] = f[0]; }catch(e){} }
    if(!quiet) renderView();
  }
  persist('business');
}
// "Key Food shoot Dec 18" → the folder (several matches: you pick, the best one is loaded)
async function r94FindFor(j, q){
  const A = r94App(); if(!A) return {ok:false};
  const P = r93ParseFind(q); if(!P.client && !P.date) return {ok:false, why:'say the client and the day'};
  if(P.clientId && !j.clientId){ j.clientId = P.clientId; j.niche = r93ClientNiche(r94Cli(j)); }
  let L = []; try{ L = await A.edFind({client:P.client, date:P.date}); }catch(e){}
  // the playbook: folders are sometimes named by upload day, so the day before and after count too
  if(!L.length && P.date){ for(const d of [addDays(P.date, -1), addDays(P.date, 1)]){ try{ L = await A.edFind({client:P.client, date:d}); }catch(e){} if(L.length) break; } }
  if(!L.length) return {ok:false, why:'not found', P:P};
  if(!j.shootId && P.date && typeof r90Shoots==='function'){ const sh = r90Shoots().find(function(s){ return s.date===P.date && (!P.clientId || s.clientId===P.clientId); }); if(sh) j.shootId = sh.id; }
  await r94LoadClips(j, await A.edList(L[0].dir), j!==r94S().mk);
  return {ok:true, L:L, dir:L[0].dir, n:j.clips.length};
}
ACTIONS.r94Find = async function(){
  const j = r94S().mk, i = document.getElementById('r94Find'); if(i) j.find = i.value; if(R93.finding) return;
  R93.finding = true; R93.finds = null; renderView();
  let r; try{ r = await r94FindFor(j, j.find); } finally { R93.finding = false; }
  if(r && r.ok) R93.finds = r.L;
  else showToast(r && r.why==='not found' ? 'Couldn’t find it. Is the drive plugged in? Folders look like Drive / Client / YYYY-MM-DD.' : 'Say the client and the day, like “Key Food Dec 18”.', {icon:'&#128193;', duration:9000});
  renderView();
};
ACTIONS.r94UseFind = async function(el, e, id){ const f = R93.finds && R93.finds[Number(id)], A = r94App(); if(f && A) r94LoadClips(r94S().mk, await A.edList(f.dir)); };
ACTIONS.r94Folder = async function(){ const A = r94App(); if(!A) return; const d = await A.edPickFolder(); if(d) r94LoadClips(r94S().mk, await A.edList(d)); };
ACTIONS.r94Clip = function(el, e, id){ const c = r94S().mk.clips[Number(id)]; if(c){ c.on = !c.on; persist('business'); renderView(); } };
ACTIONS.r94AllClips = function(){ const j = r94S().mk, all = j.clips.every(function(c){ return c.on; }); j.clips.forEach(function(c){ c.on = !all; }); persist('business'); renderView(); };
function r94Queue(j){
  const S = r94S(); if(!j.dir) return false;
  if(!j.title) j.title = (String(j.brief || '').split(/[.\n]/)[0].trim().slice(0, 50)) || (r94CliName(j)+' edit');
  j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; j.queuedAt = Date.now();
  if(j===S.mk){ S.jobs.push(j); S.mk = r94NewJob(); if(R94.pdf[j.id]){} }
  persist('business'); setTimeout(r94Work, 50); return true;
}
ACTIONS.r94Make = function(){
  const j = r94S().mk, b = document.getElementById('r94Brief'); if(b) j.brief = b.value;
  if(!r94Queue(j)){ showToast('Find the footage first.', {icon:'&#128193;'}); return; }
  const n = r94Count(['queued', 'planning', 'rendering']);
  playTick(); showToast(n > 1 ? 'In the queue: '+n+' videos ahead of it or working.' : 'Op’s on it. Watch it in Queue.', {icon:'&#127916;'}); ui.r94Seg = 'queue'; renderView();
};

// ---- Queue ----
function r94QueueHtml(){
  const L = r94S().jobs.filter(function(j){ return ['queued', 'planning', 'rendering', 'failed'].indexOf(j.status) >= 0; });
  if(!L.length) return '<div class="r94-empty"><b>Nothing in the queue.</b><span>Videos you make wait here and get edited one at a time.</span></div>';
  return '<section class="r94-c r94-list">'+L.map(function(j, i){
    const v = r94Ver(j), w = j.status==='planning' || j.status==='rendering';
    return '<div class="r94-q is-'+j.status+'"><span class="r94-qn">'+(w ? '<i class="r94-spin"></i>' : j.status==='failed' ? '!' : (i + 1))+'</span>'+
      '<div class="r94-qw"><b>'+escapeHtml(j.title || 'Edit')+(v || j.redo ? ' <small>v'+(arr(j.versions).length + 1)+'</small>' : '')+'</b><span>'+escapeHtml(r94CliName(j))+' · '+escapeHtml(r93NicheName(j.niche))+' · '+j.len+' sec</span>'+
      '<u><i style="width:'+Math.round((j.prog || 0)*100)+'%"></i></u><small>'+escapeHtml(j.status==='failed' ? (j.err || 'Stopped') : (j.stage || R94_STAGE[j.status]))+'</small></div>'+
      (j.status==='failed' ? '<button class="btn btn-sm" data-action="r94Retry" data-id="'+j.id+'">Try again</button>' : '')+
      '<button class="r90-x" data-action="r94Cancel" data-id="'+j.id+'" aria-label="Remove">&times;</button></div>';
  }).join('')+'</section>';
}
ACTIONS.r94Retry = function(el, e, id){ const j = r94Job(id); if(!j) return; j.status = 'queued'; j.err = ''; j.prog = 0; j.stage = R94_STAGE.queued; persist('business'); renderView(); setTimeout(r94Work, 50); };
ACTIONS.r94Cancel = function(el, e, id){
  const j = r94Job(id); if(!j) return;
  uiConfirm(j.status==='queued' || j.status==='failed' ? 'Take “'+(j.title || 'this edit')+'” out of the queue?' : 'Stop “'+(j.title || 'this edit')+'”? It stops after the step it’s on.', function(){
    if(R94.job===j.id){ j.cancel = true; j.stage = 'Stopping…'; }
    else { const S = r94S(); if(arr(j.versions).length){ j.status = 'review'; } else S.jobs = S.jobs.filter(function(x){ return x.id!==id; }); }
    persist('business'); renderView();
  });
};

// ---- Review ----
function r94ReviewHtml(){
  const L = r94S().jobs.filter(function(j){ return j.status==='review'; });
  if(!L.length) return '<div class="r94-empty"><b>Nothing to review.</b><span>Finished edits show up here to watch, fix and approve.</span></div>';
  let cur = L.find(function(j){ return j.id===ui.r94Rev; }) || L[0]; ui.r94Rev = cur.id;
  const v = r94Ver(cur), vi = ui.r94RevV && arr(cur.versions).find(function(x){ return x.v===ui.r94RevV; }) || v;
  const list = L.length > 1 ? '<div class="r94-rl">'+L.map(function(j){ return '<button class="'+(j===cur ? 'is-on' : '')+'" data-action="r94RevPick" data-id="'+j.id+'"><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j))+' · v'+arr(j.versions).length+'</span></button>'; }).join('')+'</div>' : '';
  const vs = arr(cur.versions).length > 1 ? '<div class="r94-vs">'+cur.versions.map(function(x){ return '<button class="'+(x===vi ? 'is-on' : '')+'" data-action="r94RevV" data-id="'+x.v+'">v'+x.v+'</button>'; }).join('')+'</div>' : '';
  const vid = vi && vi.video ? '<video class="r94-vid" controls playsinline preload="metadata" src="'+escapeHtml('file://'+encodeURI(vi.video))+'"></video>' : '<div class="r94-vid is-none">No preview</div>';
  const notes = vi && vi.plan ? '<div class="r94-nt">'+(arr(vi.plan.notes && vi.plan.notes.questions).length ? '<h4>Op’s questions</h4><ul>'+vi.plan.notes.questions.map(function(q){ return '<li>'+escapeHtml(q)+'</li>'; }).join('')+'</ul>' : '')+
    (arr(vi.plan.notes && vi.plan.notes.guesses).length ? '<h4>Guesses</h4><ul>'+vi.plan.notes.guesses.map(function(q){ return '<li>'+escapeHtml(q)+'</li>'; }).join('')+'</ul>' : '')+'</div>' : '';
  const acts = '<div class="r94-ra"><button class="btn btn-ghost btn-sm" data-action="r94Reveal" data-id="'+cur.id+'">Show in Finder</button><button class="btn btn-ghost btn-sm" data-action="r94OpenVid" data-id="'+cur.id+'">Open the video</button><span class="r91-sp"></span><button class="btn btn-primary btn-sm" data-action="r94Approve" data-id="'+cur.id+'">Approve</button></div>';
  return list+'<div class="r94-rev"><section class="r94-c r94-rv"><div class="r94-sh"><h3>'+escapeHtml(cur.title || 'Edit')+'</h3><span class="r94-opt">'+escapeHtml(r94CliName(cur))+' · '+escapeHtml(r93NicheName(cur.niche))+'</span></div>'+vs+vid+acts+'</section>'+
    '<section class="r94-c r94-op"><div class="r94-sh"><h3>What’s off?</h3></div>'+notes+r94ChatHtml(cur)+'</section></div>';
}
ACTIONS.r94RevPick = function(el, e, id){ ui.r94Rev = id; ui.r94RevV = null; renderView(); };
ACTIONS.r94RevV = function(el, e, id){ ui.r94RevV = Number(id); renderView(); };
ACTIONS.r94Reveal = function(el, e, id){ const v = r94Ver(r94Job(id) || {}), A = r94App(); if(v && A) A.edReveal(v.xml || v.video); };
ACTIONS.r94OpenVid = function(el, e, id){ const v = r94Ver(r94Job(id) || {}), A = r94App(); if(v && v.video && A) A.edOpen(v.video); };
function r94DoApprove(j){ j.status = 'done'; j.doneAt = Date.now(); persist('business'); }
ACTIONS.r94Approve = function(el, e, id){ const j = r94Job(id); if(!j) return; r94DoApprove(j); playTick(); showToast('Approved. It’s in Posting, ready when you are.', {icon:'&#9989;'}); renderView(); };

// ---- Algorithm ----
function r94Md(t){
  const out = []; let list = null, tab = null, code = false, buf = [];
  const inl = function(s){ return escapeHtml(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[(GUESS|G|CON|RET|PB)\]/g, '<span class="r94-tag">$1</span>'); };
  const flush = function(){ if(list){ out.push('<ul>'+list.join('')+'</ul>'); list = null; } if(tab){ out.push('<table>'+tab.map(function(r, i){ return '<tr>'+r.map(function(c){ return i ? '<td>'+inl(c)+'</td>' : '<th>'+inl(c)+'</th>'; }).join('')+'</tr>'; }).join('')+'</table>'); tab = null; } };
  String(t).split('\n').forEach(function(l){
    if(/^```/.test(l)){ if(code){ out.push('<pre>'+escapeHtml(buf.join('\n'))+'</pre>'); buf = []; code = false; } else { flush(); code = true; } return; }
    if(code){ buf.push(l); return; }
    if(/^\s*\|/.test(l)){ if(/^\s*\|[\s|:-]+\|\s*$/.test(l)) return; if(list) flush(); tab = tab || []; tab.push(l.trim().replace(/^\||\|$/g, '').split('|').map(function(c){ return c.trim(); })); return; }
    if(/^\s*[-*] /.test(l) || /^\s*\d+\. /.test(l)){ if(tab) flush(); list = list || []; list.push('<li'+(/^\s{2,}/.test(l) ? ' class="r94-li2"' : '')+'>'+inl(l.replace(/^\s*([-*]|\d+\.) /, ''))+'</li>'); return; }
    flush();
    if(/^### /.test(l)) out.push('<h5>'+inl(l.slice(4))+'</h5>');
    else if(/^---\s*$/.test(l)) {}
    else if(l.trim()) out.push('<p>'+inl(l)+'</p>');
  });
  flush(); return out.join('');
}
function r94Sections(){
  if(R94.secs) return R94.secs;
  const L = [], parts = r95Book().split(/\n(?=## |# Part )/);
  let part = '';
  parts.forEach(function(p){
    const h = p.split('\n')[0];
    if(/^# Part/.test(h)){ part = h.replace(/^# /, ''); const rest = p.split('\n').slice(1).join('\n'); if(rest.trim()) L.push({part:part, title:'', body:rest}); return; }
    if(/^## /.test(h)) L.push({part:part, title:h.slice(3), body:p.split('\n').slice(1).join('\n')});
  });
  R94.secs = L; return L;
}
function r94AlgoHtml(){
  const R = r93S().rules, secs = r94Sections();
  const added = '<section class="r94-c"><div class="r94-sh"><h3>Added in the beta</h3><span class="r94-opt">'+R.length+'</span></div>'+
    (R.length ? R.slice(0, 60).map(function(r){ return '<div class="r93-lr"><span class="r93-ld">'+escapeHtml(fmtDateShort(r.date))+'</span><p>'+escapeHtml(r.text)+'</p><em>'+(r.scope==='general' ? 'all' : escapeHtml(r93NicheName(r.scope)))+'</em><button class="r90-x" data-action="r93RuleDel" data-id="'+r.id+'" aria-label="Remove">&times;</button></div>'; }).join('')
      : '<div class="r94-hint">Nothing yet. What you teach it lands here, on top of the playbook.</div>')+'</section>';
  let last = '';
  const book = secs.map(function(s, i){
    const head = s.part!==last ? '<div class="r94-part">'+escapeHtml(s.part)+'</div>' : ''; last = s.part;
    if(!s.title) return head;
    return head+'<details class="r94-sec"'+(ui.r94Open===i ? ' open' : '')+'><summary data-r94-sec="'+i+'">'+escapeHtml(s.title)+'</summary><div class="r94-md">'+r94Md(s.body)+'</div></details>';
  }).join('');
  return '<div class="r94-algo"><div class="r94-col">'+r93TeachHtml()+added+'</div><div class="r94-col"><section class="r94-c r94-book"><div class="r94-sh"><h3>The playbook</h3><span class="r94-opt">v1.1 · from your AI Editing project</span></div>'+book+'</section></div></div>';
}
document.addEventListener('click', function(e){ const s = e.target.closest && e.target.closest('[data-r94-sec]'); if(s){ const i = Number(s.getAttribute('data-r94-sec')); ui.r94Open = ui.r94Open===i ? null : i; } }, true);

// ================= the worker: one video at a time =================
function r94Set(j, stage, prog){ j.stage = stage; if(prog!=null) j.prog = prog; try{ if(ui.view==='convos') renderView(); }catch(e){} }
async function r94Work(){
  if(R94.busy) return; const A = r94App(); if(!A) return;
  const S = r94S(), j = S.jobs.find(function(x){ return x.status==='queued'; }); if(!j) return;
  try{ const st = await A.edStatus(); R91.ready = !!(st && st.ready); }catch(e){}
  if(!R91.ready){ j.stage = 'Waiting for the editing engine (top of the editor)'; renderView(); return; }
  R94.busy = true; R94.job = j.id;
  try{ await r94Run(j); }
  catch(e){ if(j.cancel){ j.status = arr(j.versions).length ? 'review' : 'failed'; j.err = 'Stopped'; } else { j.status = 'failed'; j.err = String(e && e.message || e).slice(0, 200); r94Push(j, 'op', 'I had to stop: '+j.err); } }
  finally { j.cancel = false; R94.busy = false; R94.job = null; persist('business'); try{ renderView(); }catch(e){} setTimeout(r94Work, 400); }
}
setTimeout(function(){ try{ const S = r94S(); S.jobs.forEach(function(j){ if(j.status==='planning' || j.status==='rendering'){ j.status = 'queued'; j.stage = R94_STAGE.queued; } }); r94Work(); }catch(e){} }, 1500);
setInterval(function(){ try{ if(!R94.busy && r94S().jobs.some(function(j){ return j.status==='queued'; })) r94Work(); }catch(e){} }, 30000);
function r94Push(j, who, text, extra){ j.chat = arr(j.chat); j.chat.push(Object.assign({who:who, text:String(text || ''), at:Date.now()}, extra || {})); if(j.chat.length > 120) j.chat = j.chat.slice(-120); }
function r94Stop(j){ if(j.cancel) throw new Error('Stopped'); }
function r94Prompt(j){
  const c = r94Cli(j), sh = j.shootId && typeof r90Find==='function' ? r90Find(j.shootId) : null, last = r94Ver(j);
  const log = sh ? arr(sh.videos).map(function(v){ return '- '+r90Kind(v.kind)[1]+': '+v.title+(v.rec ? ' (recorded)' : ' (planned, not recorded)')+(v.note ? ' — note: '+v.note : ''); }).join('\n') : '';
  const said = arr(j.chat).filter(function(m){ return m.who==='me'; }).slice(-12).map(function(m){ return '- '+m.text; }).join('\n');
  return 'You are Op, '+r95Name()+'’s AI video editor, working inside the app. Follow your playbook below exactly; where '+r95Name()+'’s words for this video disagree with it, his words win.\n\n'+
    '# Your playbook\n'+r94Brain(j.niche)+'\n\n'+
    '# This job\nClient: '+(c ? (c.business || c.name) : r95Name()+' (their own personal brand)')+'\nNiche: '+r93NicheName(j.niche)+'\nTarget length: about '+j.len+' seconds (shorter if the footage can’t fill it without repeating).\n'+
    'Shoot folder: '+j.dir+'\nBrief: '+(j.brief || '(none in the box)')+'\n'+
    (j.doc && j.doc.text ? '\nBrief document “'+j.doc.name+'”:\n'+j.doc.text.slice(0, 60000)+'\n' : '')+
    (sh ? '\nShoot log ('+sh.date+'):\n'+log+(sh.notes ? '\nShoot notes: '+sh.notes : '')+'\n' : '')+
    (said ? '\nWhat '+r95Name()+' told you in the chat:\n'+said+'\n' : '')+
    (j.redo ? '\nThis is a new version. Change from the last one: '+j.redo+'\nLast version’s cuts: '+JSON.stringify(last && last.plan && last.plan.cuts)+'\n' : '')+
    (j.ref ? '\nA reference video comes first (frames below): match its structure, pacing and feel, not its content.\n' : '')+
    '\nLimits right now: you see still frames only (no audio, no transcripts, no song). Pick takes and order from what you can see; say in notes what you couldn’t check.\n'+
    'Each clip below has its number, length and frames at given times.\n'+
    'Answer with JSON only, the playbook’s cut list with clips named by number (the app fills files, timeline times and captions):\n'+
    '{"title":"","format":"hype|talking|game|story|vo|receipt|other","cuts":[{"clip":1,"in":0.000,"out":2.000,"speed":1.0,"on_screen_text":"","text_style":"hype_small|caption_talking|title|stamp|null","why":""}],"post":{"caption":"","hashtags":[]},"notes":{"guesses":[],"questions":[]}}';
}
async function r94Run(j){
  const A = r94App(); j.status = 'planning'; j.err = '';
  // 1 · the clips
  r94Set(j, 'Finding the clips', 0.04);
  if(!j.dir && j.find){ const r = await r94FindFor(j, j.find); if(!r.ok) throw new Error('Couldn’t find the footage for “'+j.find+'”'); }
  if(!j.dir) throw new Error('No footage folder');
  if(!arr(j.clips).length) await r94LoadClips(j, await A.edList(j.dir), true);
  for(const c of j.clips){ if(!c.dur){ try{ const p = await A.edProbe(c.path); if(p){ c.dur = Math.round(p.dur*10)/10; c.w = p.w; c.h = p.h; c.fps = p.fps; } }catch(e){} } }
  const use = j.clips.map(function(c, i){ return {c:c, i:i}; }).filter(function(x){ return x.c.on && x.c.dur; }).slice(0, 24);
  if(!use.length) throw new Error('No usable clips in '+j.dir);
  r94Stop(j);
  // 2 · watching
  const content = [{type:'text', text:r94Prompt(j)}];
  if(j.doc && j.doc.pdf && R94.pdf[j.id]) content.push({type:'document', source:{type:'base64', media_type:'application/pdf', data:R94.pdf[j.id]}, title:j.doc.name});
  if(j.ref){
    let p = null; try{ p = await A.edProbe(j.ref); }catch(e){}
    const d = (p && p.dur) || 15, n = Math.min(8, Math.max(4, Math.round(d/3))), t = []; for(let k = 0; k < n; k++) t.push(Math.round(d*(k + 0.5)/n*10)/10);
    let f = []; try{ f = await A.edFrames(j.ref, t, 320); }catch(e){}
    if(f.filter(Boolean).length){ content.push({type:'text', text:'Reference video: '+String(j.ref).split('/').pop()+' · '+Math.round(d)+'s · frames at '+t.join('s, ')+'s'}); f.filter(Boolean).forEach(function(b){ content.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); }); }
  }
  const per = use.length <= 6 ? 4 : use.length <= 12 ? 3 : 2;
  for(let k = 0; k < use.length; k++){
    const x = use[k], d = x.c.dur || 4, times = []; for(let q = 0; q < per; q++) times.push(Math.round(d*(q + 0.5)/per*10)/10);
    let fr = []; try{ fr = await A.edFrames(x.c.path, times, 320); }catch(e){}
    content.push({type:'text', text:'Clip '+(x.i + 1)+': '+x.c.name+' · '+d+'s'+(x.c.fps ? ' · '+x.c.fps+' fps' : '')+(x.c.w ? ' · '+x.c.w+'x'+x.c.h : '')+' · frames at '+times.join('s, ')+'s'});
    fr.forEach(function(b){ if(b) content.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); });
    r94Set(j, 'Op is watching the clips ('+(k + 1)+' of '+use.length+')', 0.06 + 0.4*(k + 1)/use.length); r94Stop(j);
  }
  // 3 · the cut
  r94Set(j, 'Writing the cut', 0.5);
  const ids = await aiModels(); const model = arr(ids).indexOf('claude-opus-5-5') >= 0 ? 'claude-opus-5-5' : arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
  const res = await aiCall({model:model, max_tokens:6000, messages:[{role:'user', content:content}]});
  if(!res || !res.ok) throw new Error(aiErrLine(res));
  const txt = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
  const m = txt.match(/\{[\s\S]*\}/); let P = null; try{ P = m && JSON.parse(m[0]); }catch(e){}
  if(!P || !Array.isArray(P.cuts) || !P.cuts.length) throw new Error('Op’s cut didn’t come back right');
  let t = 0;
  P.cuts = P.cuts.map(function(c){
    const i = Math.round(Number(c.clip) || 1) - 1, cl = j.clips[i]; if(!cl) return null; const dur = cl.dur || 9999;
    const sp = Math.max(0.25, Math.min(2, Number(c.speed) || 1));
    let a = Math.max(0, Math.min(dur, Number(c.in) || 0)), b = Math.max(0, Math.min(dur, Number(c.out) || 0)); if(b - a < 0.2) b = Math.min(dur, a + 1.5);
    if(b - a < 0.2) return null;
    const len = (b - a)/sp, o = {clip:i, in:Math.round(a*1000)/1000, out:Math.round(b*1000)/1000, speed:sp, start:Math.round(t*1000)/1000, end:Math.round((t + len)*1000)/1000, on_screen_text:String(c.on_screen_text || c.caption || '').slice(0, 120), text_style:c.text_style || null, why:String(c.why || '').slice(0, 240)};
    t += len; return o;
  }).filter(Boolean);
  if(!P.cuts.length) throw new Error('Op’s cut had no usable clips');
  const plan = {title:String(P.title || j.title || 'Edit').slice(0, 80), format:String(P.format || ''), cuts:P.cuts, duration:Math.round(t*1000)/1000,
    post:{caption:String(P.post && P.post.caption || ''), hashtags:arr(P.post && P.post.hashtags).map(String).slice(0, 12)},
    notes:{guesses:arr(P.notes && P.notes.guesses).map(String).slice(0, 8), questions:arr(P.notes && P.notes.questions).map(String).slice(0, 4)}};
  r94Stop(j);
  // 4 · the files: preview, Premiere XML, captions, cut list — all in "Ai editing"
  j.status = 'rendering'; r94Set(j, 'Rendering the preview', 0.55);
  const vN = arr(j.versions).length + 1;
  const od = await A.edOutDir({dir:j.dir, client:r94CliName(j), date:r94ShootDate(j), title:plan.title, v:vN});
  if(!od || !od.ok) throw new Error('Couldn’t make the Ai editing folder: '+((od && od.error) || ''));
  const base = (plan.title.replace(/[^\w .-]+/g, '').trim() || 'Edit')+' v'+vN;
  R94.render = j;
  const cuts = plan.cuts.map(function(c){ const cl = j.clips[c.clip]; return {file:cl.path, in:c.in, out:c.out, speed:c.speed, cap:r94CapPng(c.on_screen_text, c.text_style)}; });
  const r = await A.edRender({cuts:cuts, name:base, dir:j.dir, outDir:od.dir});
  R94.render = null;
  if(!r || !r.ok) throw new Error('Render: '+((r && r.error) || 'unknown'));
  r94Set(j, 'Writing the Premiere files', 0.96);
  const meta = {}; for(const c of plan.cuts){ const cl = j.clips[c.clip]; if(cl && !meta[cl.path]){ try{ meta[cl.path] = await A.edProbe(cl.path) || {}; }catch(e){ meta[cl.path] = {}; } } }
  const xml = await A.edWriteEdit({outDir:od.dir, name:base+'.xml', text:r94Xml(plan, j.clips, meta, base)});
  const srt = r94Srt(plan); if(srt) await A.edWriteEdit({outDir:od.dir, name:base+'.srt', text:srt});
  await A.edWriteEdit({outDir:od.dir, name:base+' cut list.json', text:JSON.stringify(r94CutList(j, plan, vN), null, 2)});
  j.versions.push({v:vN, at:Date.now(), plan:plan, dir:od.dir, video:r.path, xml:xml && xml.path, redo:j.redo || ''});
  j.redo = ''; j.status = 'review'; j.prog = 1; j.stage = R94_STAGE.review; j.title = plan.title;
  const qs = plan.notes.questions;
  r94Push(j, 'op', 'v'+vN+' is ready ('+Math.round(plan.duration)+' sec, '+plan.cuts.length+' cuts). The Premiere XML and captions are in '+od.dir.replace(/^\/Volumes\//, '')+'.'+(qs.length ? '\n\n'+qs.map(function(q){ return '• '+q; }).join('\n') : '')+(od.freeGB!=null && od.freeGB < 20 ? '\n\nHeads up: the drive has '+od.freeGB+' GB free.' : ''));
  try{ new Notification('Edit ready: '+plan.title, {body:r94CliName(j)+' · v'+vN+' · open Social → AI Editor → Review'}); }catch(e){}
}
if(r94App() && operatorApp.onEdProgress) operatorApp.onEdProgress(function(p){ const j = R94.render; if(j && p.of){ r94Set(j, 'Rendering the preview ('+p.done+' of '+p.of+' cuts)', 0.55 + 0.4*p.done/p.of); } });
// captions as pictures for the preview (Premiere gets real ones from the .srt)
function r94CapPng(text, style){
  text = String(text || '').trim(); if(!text) return null;
  const hype = style==='hype_small' || style==='title';
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  const size = hype ? 54 : 72; text = hype ? text : text.toUpperCase();
  x.font = (hype ? '600 ' : '900 ')+size+'px "Montserrat", -apple-system, "SF Pro Display", Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const words = text.split(/\s+/), lines = []; let cur = '';
  words.forEach(function(w){ const t = cur ? cur+' '+w : w; if(x.measureText(t).width > 860 && cur){ lines.push(cur); cur = w; } else cur = t; }); if(cur) lines.push(cur);
  const lh = size*1.22, y0 = (hype ? 1420 : 1018) - (lines.length - 1)*lh/2;
  lines.forEach(function(l, i){ const y = y0 + i*lh; x.lineJoin = 'round';
    if(hype){ x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 18; x.fillStyle = '#fff'; x.fillText(l, 540, y); x.shadowBlur = 0; }
    else { x.lineWidth = 16; x.strokeStyle = '#13235b'; x.strokeText(l, 540, y); x.fillStyle = '#fff'; x.fillText(l, 540, y); } });
  return c.toDataURL('image/png').split(',')[1];
}
function r94Xml(plan, clips, meta, name){
  const SEQ = r103Fps(), W = 1080, H = 1920, v = [], a = [], files = {}, marks = [];
  plan.cuts.forEach(function(c, i){
    const cl = clips[c.clip]; if(!cl) return; const m = meta[cl.path] || {};
    const R = r93Rate(m.fps), rr = R.ntsc ? R.tb*1000/1001 : R.tb, sIn = Math.round(c.in*rr), sOut = Math.round(c.out*rr), st = Math.round(c.start*SEQ), en = Math.max(st + 1, Math.round(c.end*SEQ));
    const seen = !!files[cl.path], fid = files[cl.path] || (files[cl.path] = 'file-'+(Object.keys(files).length + 1));
    const rate = '<rate><timebase>'+R.tb+'</timebase><ntsc>'+(R.ntsc ? 'TRUE' : 'FALSE')+'</ntsc></rate>';
    const dur = Math.round((m.dur || cl.dur || c.out)*R.tb), sound = m.audio!==false && c.speed===1;
    const file = !seen ? '<file id="'+fid+'"><name>'+r93X(cl.name.split('/').pop())+'</name><pathurl>'+r93X(r93Url(cl.path))+'</pathurl>'+rate+'<duration>'+dur+'</duration><media><video><samplecharacteristics>'+rate+'<width>'+(m.w || 1920)+'</width><height>'+(m.h || 1080)+'</height></samplecharacteristics></video>'+(m.audio!==false ? '<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>' : '')+'</media></file>' : '<file id="'+fid+'"/>';
    const sc = m.w && m.h ? Math.round(Math.max(W/m.w, H/m.h)*(c.zoom || 1)*1000)/10 : 100;
    const remap = c.speed!==1 ? '<filter><effect><name>Time Remap</name><effectid>timeremap</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype>'+
      '<parameter authoringApp="PremierePro"><parameterid>variablespeed</parameterid><name>variablespeed</name><valuemin>0</valuemin><valuemax>1</valuemax><value>0</value></parameter>'+
      '<parameter authoringApp="PremierePro"><parameterid>speed</parameterid><name>speed</name><valuemin>-100000</valuemin><valuemax>100000</valuemax><value>'+Math.round(c.speed*100)+'</value></parameter>'+
      '<parameter authoringApp="PremierePro"><parameterid>reverse</parameterid><name>reverse</name><value>FALSE</value></parameter>'+
      '<parameter authoringApp="PremierePro"><parameterid>frameblending</parameterid><name>frameblending</name><value>FALSE</value></parameter></effect></filter>' : '';
    v.push('<clipitem id="v'+(i + 1)+'"><name>'+r93X(cl.name.split('/').pop())+'</name><enabled>TRUE</enabled><duration>'+dur+'</duration>'+rate+'<start>'+st+'</start><end>'+en+'</end><in>'+sIn+'</in><out>'+sOut+'</out>'+file+
      '<filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype><parameter authoringApp="PremierePro"><parameterid>scale</parameterid><name>Scale</name><valuemin>0</valuemin><valuemax>1000</valuemax><value>'+sc+'</value></parameter></effect></filter>'+remap+
      '<link><linkclipref>v'+(i + 1)+'</linkclipref><mediatype>video</mediatype><trackindex>1</trackindex><clipindex>'+(i + 1)+'</clipindex></link>'+(sound ? '<link><linkclipref>a'+(i + 1)+'</linkclipref><mediatype>audio</mediatype><trackindex>1</trackindex><clipindex>'+(i + 1)+'</clipindex></link>' : '')+'</clipitem>');
    if(sound) a.push('<clipitem id="a'+(i + 1)+'"><name>'+r93X(cl.name.split('/').pop())+'</name><enabled>TRUE</enabled><duration>'+dur+'</duration>'+rate+'<start>'+st+'</start><end>'+en+'</end><in>'+sIn+'</in><out>'+sOut+'</out><file id="'+fid+'"/><sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>');
    if(c.on_screen_text) marks.push('<marker><name>'+r93X(c.on_screen_text)+'</name><comment>'+r93X(c.why || '')+'</comment><in>'+st+'</in><out>'+en+'</out></marker>');
  });
  const end = Math.round(plan.duration*SEQ), srate = '<rate><timebase>'+Math.round(SEQ)+'</timebase><ntsc>TRUE</ntsc></rate>';
  return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="sequence-1"><name>'+r93X(name || plan.title || 'Edit')+'</name><duration>'+end+'</duration>'+srate+
    '<timecode>'+srate+'<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode>'+
    '<media><video><format><samplecharacteristics>'+srate+'<width>'+W+'</width><height>'+H+'</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></format><track>'+v.join('')+'</track></video>'+
    '<audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format><track>'+a.join('')+'</track></audio></media>'+marks.join('')+'</sequence></xmeml>\n';
}
function r94Srt(plan){
  const ts = function(s){ const ms = Math.round(s*1000), h = Math.floor(ms/3600000), m = Math.floor(ms/60000) % 60, sec = Math.floor(ms/1000) % 60; return String(h).padStart(2, '0')+':'+String(m).padStart(2, '0')+':'+String(sec).padStart(2, '0')+','+String(ms % 1000).padStart(3, '0'); };
  let n = 0; return plan.cuts.filter(function(c){ return c.on_screen_text; }).map(function(c){ n++; return n+'\n'+ts(c.start)+' --> '+ts(c.end)+'\n'+c.on_screen_text+'\n'; }).join('\n');
}
function r94CutList(j, plan, vN){
  return {schema:'ai-editor-cutlist/1.0', project:{client:r94CliName(j), shoot_folder:j.dir, title:plan.title, version:'v'+vN, niche:j.niche, format:plan.format, canvas:{width:1080, height:1920, fps:30}, duration:plan.duration},
    cuts:plan.cuts.map(function(c, i){ return {id:i + 1, track:'V1', file:j.clips[c.clip].path, in:c.in, out:c.out, start:c.start, end:c.end, speed:c.speed, stabilize:'none', on_screen_text:c.on_screen_text, text_style:c.text_style, why:c.why}; }),
    captions:plan.cuts.filter(function(c){ return c.on_screen_text; }).map(function(c){ return {start:c.start, end:c.end, text:c.on_screen_text, speaker:'graphic'}; }),
    post:plan.post, notes:Object.assign({not_in_xml:['Captions are markers + the .srt; grade (Corktown) and stabilization go on in Premiere.']}, plan.notes)};
}

// ================= Op, for one video (Mac and phone) =================
function r94ChatSys(){ return 'You are Op, the AI editor inside '+r95Name()+'’s app Operator. You run their video edits. You talk like them: short, plain, no fluff.\n'+
  'You control one edit job (shown below). You can change its details, find its footage on his drive, put it in the queue, redo it with notes, approve it, and add rules to the algorithm (his playbook).\n'+
  'Rules: propose a rule only when he says something should apply to future videos (always / never / from now on / remember) or asks you to. If it’s vague, ask 1–3 short questions first and don’t propose yet. When you propose, state it exactly with numbers and say where it applies (every video or one niche) and if it changes something in the playbook. He confirms it with a button.\n'+
  'A note about this video only (“the hook is slow”) is a redo, not a rule. Never make up footage or facts.\n'+
  'Answer with JSON only: {"reply":"what you say to him","actions":[...]}. Actions (any number, in order):\n'+
  '{"do":"set","client":"name or Me","niche":"contracting|retail|personal","len":15,"title":"","brief":"text to use as the brief"}\n'+
  '{"do":"find","query":"Key Food Dec 18"}  — find the shoot folder\n'+
  '{"do":"make"}  — put this draft in the queue (needs footage)\n'+
  '{"do":"redo","notes":"what to change"}  — new version of a finished edit\n'+
  '{"do":"approve"}\n'+
  '{"do":"rule","text":"the exact rule","scope":"general|contracting|retail|personal"}\n'+
  '{"do":"cancel"}'; }
function r94JobBrief(j){
  const v = r94Ver(j);
  return JSON.stringify({status:j.status, title:j.title, client:r94CliName(j), niche:j.niche, len:j.len, brief:String(j.brief || '').slice(0, 1500), document:j.doc ? j.doc.name : null, reference:j.ref ? String(j.ref).split('/').pop() : null,
    footage:j.dir ? j.dir+' ('+arr(j.clips).length+' clips)' : null, versions:arr(j.versions).length,
    latest:v ? {v:v.v, duration:v.plan.duration, cuts:v.plan.cuts.map(function(c){ return {clip:(j.clips[c.clip] || {}).name, in:c.in, out:c.out, speed:c.speed, text:c.on_screen_text, why:c.why}; }), questions:v.plan.notes.questions} : null});
}
async function r94Chat(id, text){
  const j = r94Job(id); text = String(text || '').trim(); if(!j || !text) return null;
  if(R94.chat[j.id]) return {busy:true};
  const wasDraft = j===r94S().mk;
  r94Push(j, 'me', text); R94.chat[j.id] = true; persist('business'); try{ renderView(); }catch(e){}
  try{
    const S = r93S(), cl = r94Clients().map(function(c){ return c.business || c.name; }).filter(Boolean);
    const ctx = 'Today: '+todayStr()+'\nHis clients: '+cl.join(', ')+'\nRules added during the beta: '+(S.rules.slice(0, 40).map(function(r){ return '('+r.scope+') '+r.text; }).join(' | ') || 'none')+
      '\nQueue: '+r94S().jobs.filter(function(x){ return ['queued', 'planning', 'rendering'].indexOf(x.status) >= 0; }).length+' working\n\nThe job:\n'+r94JobBrief(j)+
      '\n\nThe chat so far:\n'+arr(j.chat).slice(-14).map(function(m){ return (m.who==='me' ? r95Name()+': ' : 'Op: ')+m.text+(m.rule ? ' [proposed rule: '+m.rule.text+' → '+m.rule.state+']' : ''); }).join('\n');
    const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
    const res = await aiCall({model:model, max_tokens:1500, system:r94ChatSys()+'\n\n# The Algorithm (what the editor follows)\n'+r95Book(), messages:[{role:'user', content:ctx}]});
    if(!res || !res.ok) throw new Error(aiErrLine(res));
    const t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
    const m = t.match(/\{[\s\S]*\}/); let J = null; try{ J = m && JSON.parse(m[0]); }catch(e){}
    if(!J){ r94Push(j, 'op', t.slice(0, 1500) || '…'); return {ok:true}; }
    let reply = String(J.reply || ''), rule = null;
    for(const a of arr(J.actions)){
      if(!a || !a.do) continue;
      if(a.do==='set'){
        if(a.client!=null){ const k = String(a.client).toLowerCase(); if(/^me$|myself|personal/.test(k)) j.clientId = ''; else { const c = arr(state.business.clients).find(function(c){ const n = String(c.business || c.name || '').toLowerCase(); return n && (n===k || n.indexOf(k) >= 0 || k.indexOf(n) >= 0); }); if(c){ j.clientId = c.id; j.niche = r93ClientNiche(c); } } }
        if(/^(contracting|retail|personal)$/.test(a.niche || '')) j.niche = a.niche;
        if(Number(a.len) > 4) j.len = Math.min(180, Math.round(Number(a.len)));
        if(a.title) j.title = String(a.title).slice(0, 80);
        if(a.brief) j.brief = String(a.brief).slice(0, 8000);
      }
      if(a.do==='find' && a.query){ j.find = String(a.query); const r = await r94FindFor(j, j.find); reply += r.ok ? '\n\nFound it: '+r.dir.replace(/^\/Volumes\//, '')+' ('+r.n+' clips).' : '\n\nI couldn’t find “'+j.find+'” on the drive. Is it plugged in? Folders look like Drive / Client / YYYY-MM-DD.'; }
      if(a.do==='make' && j.status==='draft'){ if(r94Queue(j)) reply += '\n\nIt’s in the queue.'; else reply += '\n\nI need the footage first.'; }
      if(a.do==='redo' && ['review', 'done', 'failed'].indexOf(j.status) >= 0){ j.redo = String(a.notes || text).slice(0, 2000); j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; setTimeout(r94Work, 50); }
      if(a.do==='approve' && j.status==='review') r94DoApprove(j);
      if(a.do==='cancel' && j.status==='queued'){ const S2 = r94S(); S2.jobs = S2.jobs.filter(function(x){ return x!==j; }); }
      if(a.do==='rule' && a.text) rule = {text:String(a.text).slice(0, 600), scope:/^(general|contracting|retail|personal)$/.test(a.scope) ? a.scope : 'general', state:'ask', from:text.slice(0, 600)};
    }
    r94Push(j, 'op', reply.trim() || 'Done.', rule ? {rule:rule} : null);
    // (a draft Op just queued: the conversation carries on in the next draft, so it doesn't vanish)
    const S3 = r94S(); if(wasDraft && j!==S3.mk && !S3.mk.chat.length) S3.mk.chat = j.chat.slice(-6).map(function(m){ return Object.assign({}, m, {rule:null}); });
    return {ok:true};
  } catch(e){ r94Push(j, 'op', 'I couldn’t answer: '+String(e && e.message || e).slice(0, 200)); return {ok:false}; }
  finally { R94.chat[j.id] = false; persist('business'); try{ renderView(); }catch(e){} }
}
ACTIONS.r94Send = function(el, e, id){ const i = document.getElementById('r94Say-'+id), v = i && i.value.trim(); if(!v) return; i.value = ''; r94Chat(id, v); };
function r94RuleSet(key, ok){
  const p = String(key).split('|'), j = r94Job(p[0]), m = j && j.chat[Number(p[1])]; if(!m || !m.rule || m.rule.state!=='ask') return false;
  m.rule.state = ok ? 'ok' : 'no';
  if(ok) r93S().rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:m.rule.text, scope:m.rule.scope, from:m.rule.from || ''});
  persist('business'); return true;
}
ACTIONS.r94RuleOk = function(el, e, id){ if(r94RuleSet(id, true)){ playTick(); showToast('In the algorithm.', {icon:'&#129504;'}); } renderView(); };
ACTIONS.r94RuleNo = function(el, e, id){ r94RuleSet(id, false); renderView(); };
// a shoot's "AI edit" button starts a draft with that shoot
ACTIONS.r91FromShoot = function(el, e, id){
  const sh = typeof r90Find==='function' ? r90Find(id) : null, j = r94S().mk;
  if(sh){ j.shootId = id; j.clientId = sh.clientId || ''; j.niche = r93ClientNiche(r94Cli(j)); j.find = (sh.clientId ? r90CliName(sh.clientId)+' ' : '')+sh.date; j.dir = ''; j.clips = []; }
  persist('business'); ui.view = 'convos'; ui.socTab = 'editor'; ui.r94Seg = 'make'; renderView();
  if(sh) ACTIONS.r94Find();
};

// ================= Posting =================
function r94Norm(x){ return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function r94Acc(a){ const prof = a.profileId && typeof a.profileId==='object' ? a.profileId.name : (a.profile && a.profile.name) || a.profileName || ''; return {id:a._id || a.id, platform:String(a.platform || '').toLowerCase(), name:a.displayName || a.username || a.name || 'Account', user:a.username || '', profile:prof || ''}; }
function r94AccsFor(clientId){
  const Z = R93.zn; if(!Z || !Z.ok) return {mine:[], rest:[]};
  const all = Z.accounts.map(r94Acc), c = arr(state.business.clients).find(function(x){ return x.id===clientId; });
  const saved = arr(c && c.r93Accts), key = r94Norm(c ? (c.business || c.name) : (state.profile && (state.profile.name || state.profile.brand)) || 'andre');
  const match = function(x){ if(saved.indexOf(x.id) >= 0) return true; if(!key || key.length < 3) return false; return [x.profile, x.name, x.user].some(function(n){ const k = r94Norm(n); return k && (k.indexOf(key) >= 0 || (k.length > 3 && key.indexOf(k) >= 0)); }); };
  const mine = all.filter(match); return {mine:mine, rest:all.filter(function(x){ return mine.indexOf(x)<0; }), c:c};
}
function r94Ready(){ return r94S().jobs.filter(function(j){ return j.status==='done' && !j.postedAt && r94Ver(j); }); }
r91ScheduleHtml = function(){
  const A = r94App(); if(A && A.znAccounts && !R93.zn) r93ZnLoad();
  const S = r91S(), now = Date.now(), ready = r94Ready(), Z = R93.zn;
  const warn = Z && !Z.ok && !Z.loading ? '<div class="r94-c r94-warn">'+(Z.noKey ? 'Posting goes through Zernio. Add your Zernio key in Settings → Social.' : 'Couldn’t reach Zernio: '+escapeHtml(Z.error || '')+'.')+' <button class="r91-l" data-action="r93ZnRetry">Try again</button></div>' : '';
  const rd = ready.length ? '<div class="r94-h2">Ready to post</div><section class="r94-c r94-list">'+ready.map(function(j){ const v = r94Ver(j); return '<div class="r94-q"><span class="r94-qn">&#127916;</span><div class="r94-qw"><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j))+' · '+Math.round(v.plan.duration)+' sec · v'+v.v+'</span></div><button class="btn btn-ghost btn-sm" data-action="r94OpenVid" data-id="'+j.id+'">Watch</button><button class="btn btn-primary btn-sm" data-action="r94PostOpen" data-id="'+j.id+'">Post</button></div>'; }).join('')+'</section>' : '';
  const up = S.posts.filter(function(p){ return p.status!=='posted'; }).sort(function(a, b){ return r91When(a) - r91When(b); });
  const done = S.posts.filter(function(p){ return p.status==='posted'; }).sort(function(a, b){ return (b.postedAt || 0) - (a.postedAt || 0); }).slice(0, 12);
  const row = function(p){
    const c = p.clientId ? r90CliName(p.clientId) : '', st = p.zId ? (/fail/.test(p.zStatus || '') ? ['bad', 'Failed'] : /publish/.test(p.zStatus || '') || p.status==='posted' ? ['ok', 'Posted'] : ['wait', 'Scheduled']) : [p.status==='posted' ? 'ok' : 'wait', p.status==='posted' ? 'Posted' : 'Reminder'];
    return '<div class="r94-q"><div class="r91-pt"><b>'+escapeHtml(p.time ? (typeof r85T==='function' ? r85T(p.time) : p.time) : '')+'</b><span>'+escapeHtml(p.date===todayStr() ? 'Today' : fmtDateShort(p.date))+'</span></div>'+
      '<div class="r94-qw"><b>'+escapeHtml(p.title || 'Post')+'</b><span>'+arr(p.plats).map(function(id){ const x = R91_PLAT.find(function(q){ return q[0]===id; }); return x ? x[2] : ''; }).join(' ')+(c ? ' · '+escapeHtml(c) : '')+(p.caption ? ' · '+escapeHtml(p.caption.slice(0, 60))+(p.caption.length > 60 ? '…' : '') : '')+'</span></div>'+
      '<span class="r93-zs is-'+st[0]+'" title="'+escapeHtml(p.zError || '')+'">'+st[1]+'</span>'+(p.zUrl ? '<a class="btn btn-ghost btn-sm" href="'+escapeHtml(p.zUrl)+'" target="_blank" rel="noopener">Open</a>' : '')+
      '<button class="r90-x" data-action="r91PostDel" data-id="'+p.id+'" aria-label="Remove">&times;</button></div>';
  };
  return '<div class="r94">'+warn+rd+'<div class="r94-h2">Scheduled</div>'+(up.length ? '<section class="r94-c r94-list">'+up.map(row).join('')+'</section>' : '<div class="r94-empty is-sm"><span>Nothing scheduled. Hit Post (bottom right).</span></div>')+
    (done.length ? '<div class="r94-h2">Posted</div><section class="r94-c r94-list">'+done.map(row).join('')+'</section>' : '')+'</div>';
};
// the Post sheet
function r94PostHtml(){
  const P = ui.r94P || {}, Z = R93.zn, cl = r94Clients(), ready = r94Ready();
  const head = asHead('&#128228;', 'Post');
  let acc;
  if(!Z || Z.loading) acc = '<div class="r94-hint">Loading your Zernio accounts…</div>';
  else if(!Z.ok) acc = '<div class="r94-warn">'+(Z.noKey ? 'Add your Zernio key in Settings → Social first.' : 'Couldn’t reach Zernio: '+escapeHtml(Z.error || ''))+'</div>';
  else {
    const F = r94AccsFor(P.clientId), name = F.c ? (F.c.business || F.c.name) : 'You';
    const chip = function(x){ const on = arr(P.accs).indexOf(x.id) >= 0; return '<button class="'+(on ? 'is-on' : '')+'" data-action="r94Acc" data-id="'+escapeHtml(x.id)+'">'+(R93_ZP[x.platform] || '•')+' '+escapeHtml(x.name)+(x.user && x.user!==x.name ? ' <span>@'+escapeHtml(x.user)+'</span>' : '')+'</button>'; };
    acc = (F.mine.length ? '<div class="r93-accs">'+F.mine.map(chip).join('')+'</div>' : '<div class="r94-nc"><b>'+escapeHtml(name)+' isn’t connected in Zernio</b><span>Connect their accounts in Zernio to post for them.</span></div>')+
      (F.rest.length ? (P.more ? '<div class="r94-more"><small>Your other Zernio accounts (picking one links it to '+escapeHtml(name)+')</small><div class="r93-accs is-dim">'+F.rest.map(chip).join('')+'</div></div>' : '<button class="r94-lnk" data-action="r94AccMore">Link another account</button>') : '');
  }
  const vid = P.jobId ? (function(){ const j = r94Job(P.jobId), v = j && r94Ver(j); return '<div class="r94-chip is-big">&#127916; '+escapeHtml(j ? j.title : 'Video')+(v ? ' · '+Math.round(v.plan.duration)+' sec' : '')+'<button data-action="r94PVid" aria-label="Change">&times;</button></div>'; })()
    : P.file ? '<div class="r94-chip is-big">&#127916; '+escapeHtml(String(P.file).split('/').pop())+'<button data-action="r94PVid" aria-label="Change">&times;</button></div>'
    : '<div class="r94-row">'+(ready.length ? '<select class="input" id="r94PFrom"><option value="">Pick an approved edit…</option>'+ready.map(function(j){ return '<option value="'+j.id+'">'+escapeHtml(j.title)+' · '+escapeHtml(r94CliName(j))+'</option>'; }).join('')+'</select>' : '')+'<button class="btn btn-sm" data-action="r94PFile">Pick a file</button></div>';
  const when = '<div class="r94-seg is-sm"><button class="'+(P.when!=='later' ? 'is-on' : '')+'" data-action="r94When" data-id="now">Now</button><button class="'+(P.when==='later' ? 'is-on' : '')+'" data-action="r94When" data-id="later">Later</button></div>'+
    (P.when==='later' ? '<div class="r94-row"><input class="input" type="date" id="r94PD" value="'+escapeHtml(P.date || addDays(todayStr(), 1))+'"><input class="input" type="time" id="r94PT" value="'+escapeHtml(P.time || '12:00')+'"></div>' : '');
  return head+'<div class="r94-ps">'+
    '<label>Client</label><select class="input" id="r94PC"><option value="">Me</option>'+cl.map(function(c){ return '<option value="'+c.id+'"'+(P.clientId===c.id ? ' selected' : '')+'>'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select>'+
    '<label>Video</label>'+vid+
    '<label>Caption</label><textarea class="input" id="r94PCap" rows="4" placeholder="Caption + hashtags">'+escapeHtml(P.caption || '')+'</textarea>'+
    '<label>Where</label>'+acc+'<label>When</label>'+when+'</div>'+
    '<div class="as-f"><button class="btn btn-primary hs-go" data-action="r94PostGo"'+(R94.znBusy ? ' disabled' : '')+'>'+(R94.znBusy ? escapeHtml(R94.znBusy) : P.when==='later' ? 'Schedule' : 'Post now')+'</button></div>';
}
function r94PRead(){ const P = ui.r94P; if(!P) return; const g = function(id){ const e = document.getElementById(id); return e ? e.value : null; }; const c = g('r94PCap'); if(c!=null) P.caption = c; const d = g('r94PD'); if(d!=null) P.date = d; const t = g('r94PT'); if(t!=null) P.time = t; }
function r94PFill(P, j){ const v = j && r94Ver(j); if(!v) return; P.jobId = j.id; P.file = v.video; P.title = j.title; P.clientId = j.clientId || ''; P.caption = (v.plan.post.caption || '')+(v.plan.post.hashtags.length ? '\n\n'+v.plan.post.hashtags.join(' ') : ''); P.accs = r94AccsFor(P.clientId).mine.map(function(x){ return x.id; }); }
function r94PostOpen(jobId){
  const P = ui.r94P = {when:'now', accs:[], date:addDays(todayStr(), 1), time:'12:00'};
  const j = jobId && r94Job(jobId); if(j) r94PFill(P, j);
  if(!R93.zn || !R93.zn.ok) r93ZnLoad(true).then(function(){ if(ui.r94P===P && !P.accs.length) P.accs = r94AccsFor(P.clientId).mine.map(function(x){ return x.id; }); addSheetRefresh('r94Post'); });
  addSheetOpen('r94Post', r94PostHtml);
}
ACTIONS.r94PostOpen = function(el, e, id){ r94PostOpen(id); };
document.addEventListener('change', function(e){
  const t = e.target, P = ui.r94P; if(!t || !P) return;
  if(t.id==='r94PC'){ r94PRead(); P.clientId = t.value; P.accs = r94AccsFor(P.clientId).mine.map(function(x){ return x.id; }); P.more = false; addSheetRefresh('r94Post'); }
  if(t.id==='r94PFrom' && t.value){ r94PRead(); r94PFill(P, r94Job(t.value)); addSheetRefresh('r94Post'); }
});
ACTIONS.r94PVid = function(){ r94PRead(); const P = ui.r94P; P.jobId = null; P.file = null; addSheetRefresh('r94Post'); };
ACTIONS.r94PFile = async function(){ const A = r94App(); if(!A) return; r94PRead(); const r = await A.edPickFile('video'); if(r){ ui.r94P.file = r.path; ui.r94P.jobId = null; addSheetRefresh('r94Post'); } };
ACTIONS.r94Acc = function(el, e, id){ r94PRead(); const P = ui.r94P, i = P.accs.indexOf(id); if(i >= 0) P.accs.splice(i, 1); else P.accs.push(id); addSheetRefresh('r94Post'); };
ACTIONS.r94AccMore = function(){ r94PRead(); ui.r94P.more = true; addSheetRefresh('r94Post'); };
ACTIONS.r94When = function(el, e, id){ r94PRead(); ui.r94P.when = id; addSheetRefresh('r94Post'); };
async function r94PostSend(P){
  const A = r94App(), Z = R93.zn;
  if(!A || !A.znPost) return {ok:false, error:'Posting needs the Mac app'};
  if(!Z || !Z.ok) return {ok:false, error:Z && Z.noKey ? 'Add your Zernio key in Settings → Social' : 'Zernio isn’t reachable'};
  const accs = Z.accounts.map(r94Acc).filter(function(x){ return arr(P.accs).indexOf(x.id) >= 0; });
  if(!accs.length) return {ok:false, error:'Pick where it goes'};
  if(!P.file) return {ok:false, error:'Pick the video'};
  const later = P.when==='later';
  if(later && (!P.date || !/^\d\d:\d\d$/.test(P.time || ''))) return {ok:false, error:'Pick a day and time'};
  if(later && new Date(P.date+'T'+P.time) < new Date()) return {ok:false, error:'That time already passed'};
  let tz = ''; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(e){}
  R94.znBusy = 'Uploading…';
  let r = null;
  try{ r = await A.znPost({file:P.file, content:P.caption || '', title:P.title || '', platforms:accs.map(function(x){ return {platform:x.platform, accountId:x.id}; }), publishNow:!later, scheduledFor:later ? P.date+'T'+P.time+':00' : null, timezone:tz}); }
  finally { R94.znBusy = ''; }
  if(!r || !r.ok) return {ok:false, error:'Zernio: '+((r && r.error) || 'unknown')};
  const c = arr(state.business.clients).find(function(x){ return x.id===P.clientId; }); if(c) c.r93Accts = Array.from(new Set(arr(c.r93Accts).concat(accs.map(function(x){ return x.id; }))));
  const url = arr(r.platforms).map(function(p){ return p.platformPostUrl; }).filter(Boolean)[0] || '';
  r91S().posts.push({id:uid(), title:String(P.title || '').trim() || String(P.file).split('/').pop().replace(/\.\w+$/, ''), caption:P.caption || '', file:P.file, plats:accs.map(function(x){ return ({instagram:'ig', tiktok:'tt', youtube:'yt', facebook:'fb', linkedin:'li'})[x.platform] || x.platform; }), accs:accs.map(function(x){ return x.id; }),
    date:later ? P.date : todayStr(), time:later ? P.time : new Date().toTimeString().slice(0, 5), clientId:P.clientId || null, status:later ? 'scheduled' : 'posted', postedAt:later ? null : Date.now(), zId:r.id, zStatus:r.status || (later ? 'scheduled' : 'published'), zUrl:url, jobId:P.jobId || null});
  if(P.jobId){ const j = r94Job(P.jobId); if(j) j.postedAt = Date.now(); }
  persist('business');
  return {ok:true, later:later};
}
ACTIONS.r94PostGo = async function(){
  r94PRead(); const P = ui.r94P; if(!P || R94.znBusy) return;
  const run = async function(){ addSheetRefresh('r94Post'); const r = await r94PostSend(P); addSheetRefresh('r94Post');
    if(!r.ok){ showToast(r.error, {icon:'&#9888;&#65039;', duration:9000}); return; }
    ui.r94P = null; addSheetClose('r94Post'); showToast(r.later ? 'Scheduled. Zernio posts it, Mac on or off.' : 'Posted.', {icon:'&#9989;', duration:7000}); renderView(); };
  if(P.when==='later') run(); else uiConfirm('Post this now to the accounts you picked?', run);
};
if(r94App() && operatorApp.onZnProgress) operatorApp.onZnProgress(function(p){ if(R94.znBusy && p.size){ R94.znBusy = 'Uploading '+Math.round(p.sent/p.size*100)+'%'; addSheetRefresh('r94Post'); } });
// Social: "Schedule" is now Posting, and the Post button sits bottom right on every Social tab
renderConversations = (function(base){ return function(){ return base.apply(this, arguments).replace(/(data-action="socTab" data-id="schedule">)Schedule/, '$1Posting'); }; })(renderConversations);
fabContext = (function(base){
  return function(){
    if(ui.view==='convos') return {label:'Post', text:'Post', run:function(){ r94PostOpen(null); }};
    if(ui.view==='personal' && (ui.personalTab==='streaks' || ui.personalTab==='challenges')) return {label:'Add', menu:[
      ['&#9989;', 'To today’s standard', function(){ ui.r92Add = true; renderView(); setTimeout(function(){ const i = document.getElementById('r63StdNew'); if(i){ i.focus(); i.scrollIntoView({block:'center', behavior:'smooth'}); } }, 60); }, 'Something you do every day'],
      ['&#128293;', 'Start a streak', function(){ const s = document.querySelector('.r94-st .r65-sec'); if(s) s.scrollIntoView({block:'start', behavior:'smooth'}); }, '75 Hard, NNN…'],
      ['&#10024;', 'Make your own streak', function(){ if(ACTIONS.r63Setup) ACTIONS.r63Setup(null, null, 'own'); }, 'Your days, your rules']]};
    return base.apply(this, arguments);
  };
})(fabContext);
afterRenderHooks.push(function(){
  const fab = document.getElementById('fabAdd'); if(!fab) return;
  const c = fabContext(), t = c && c.text ? c.text : '';
  if(fab.dataset.r94t!==t){ fab.dataset.r94t = t; fab.classList.toggle('r94-fabt', !!t); let s = fab.querySelector('.r94-ft'); if(t){ if(!s){ fab.insertAdjacentHTML('beforeend', '<span class="r94-ft"></span>'); s = fab.querySelector('.r94-ft'); } s.textContent = t; } else if(s) s.remove(); }
});

// ================= Standard + Streaks: one tab =================
renderPersonal = (function(base){
  return function(){
    if(ui.personalTab==='challenges') ui.personalTab = 'streaks';
    let h = base.apply(this, arguments);
    h = h.replace(/<div class="tab[^"]*" data-action="personalTab" data-tab="challenges">Streaks<\/div>/, '').replace(/(data-action="personalTab" data-tab="streaks">)Standard/, '$1Streaks');
    if(ui.personalTab==='streaks'){
      const cut = r60Cut(h, '<div class="tab-panel" data-key="personal-standard">');
      if(cut) h = h.replace(cut.html, function(){ return '<div class="tab-panel" data-key="personal-streaks">'+r94StreaksTab()+'</div>'; });
    }
    return h;
  };
})(renderPersonal);
ACTIONS.openStreaks = function(){ ui.view = 'personal'; ui.personalTab = 'streaks'; renderView(); };
if(typeof R88_PLACES!=='undefined'){ for(let i = R88_PLACES.length - 1; i >= 0; i--){ if(R88_PLACES[i].id==='challenges') R88_PLACES.splice(i, 1); else if(R88_PLACES[i].id==='streaks') R88_PLACES[i].l = 'Streaks'; } }
function r94StreaksTab(){
  let std = r92StandardHtml();
  // the add row only shows when you asked for it (the + menu); the quote moves to the very end
  if(!ui.r92Add) std = std.replace('<button class="r92-plus" data-action="r92Add">+ Add to the standard</button>', '');
  const q = std.match(/<div class="r92-q">[\s\S]*?<\/div>\s*<\/div>$/); let quote = '';
  if(q){ quote = q[0].replace(/<\/div>$/, ''); std = std.replace(q[0], '</div>'); }
  let st = r92StreaksHtml();
  ['<section class="r66-hero', '<div class="r65-std-c'].forEach(function(mk){ const cut = r60Cut(st, mk); if(cut) st = st.replace(cut.html, ''); });
  st = st.replace(/<div class="r65-foot">[\s\S]*$/, function(m){ return m; });
  return '<div class="r94-st">'+std+'<div class="r94-h2">Streaks</div>'+st+quote+'</div>';
}

// ================= Routine: the sheet is gone, "Alarms" is called Routine =================
r85Routine = (function(){ const none = []; return function(){ none.length = 0; return none; }; })();
if(typeof OP_TOOLS!=='undefined'){ for(let i = OP_TOOLS.length - 1; i >= 0; i--){ if(OP_TOOLS[i] && OP_TOOLS[i].name==='add_to_routine') OP_TOOLS.splice(i, 1); } }
afterRenderHooks.push(function(){
  document.querySelectorAll('#viewRoot [data-action="r85RoutineOpen"]').forEach(function(b){ b.remove(); });
  document.querySelectorAll('#viewRoot .cx-desk .cx-seg2 button').forEach(function(b){ if(b.textContent.trim()==='Alarms') b.textContent = 'Routine'; });
});

// ================= the phone =================
function r94PhoneJob(j){
  const v = r94Ver(j);
  return {id:j.id, status:j.status, stage:j.status==='failed' ? (j.err || 'Stopped') : (j.stage || R94_STAGE[j.status] || ''), prog:j.prog || 0, title:j.title || '', client:r94CliName(j), clientId:j.clientId || '', niche:r93NicheName(j.niche), len:j.len,
    footage:j.dir ? j.dir.replace(/^\/Volumes\//, '')+' · '+arr(j.clips).length+' clips' : '', busy:!!R94.chat[j.id],
    chat:arr(j.chat).slice(-30).map(function(m, i0){ return {who:m.who, text:m.text, i:j.chat.length - Math.min(30, j.chat.length) + i0, rule:m.rule ? {text:m.rule.text, scope:m.rule.scope==='general' ? 'Every video' : r93NicheName(m.rule.scope), state:m.rule.state} : null}; }),
    v:v ? {v:v.v, video:v.video, dur:Math.round(v.plan.duration), questions:v.plan.notes.questions, caption:v.plan.post.caption, tags:v.plan.post.hashtags} : null};
}
function r94PhoneEd(){
  const S = r94S();
  return {draft:r94PhoneJob(S.mk), jobs:S.jobs.filter(function(j){ return j.status!=='done' || (!j.postedAt && r94Ver(j)); }).slice(-30).map(r94PhoneJob), engine:!!R91.ready, mac:!!r94App()};
}
const R94_PHONE = ['edState', 'edChat', 'edRule', 'edApprove', 'edCancel', 'postAccts', 'postSend', 'postList', 'journalMeta', 'journalAdd'];
r72PhoneCall = (function(base){
  // (only the calls below are async; everything else stays exactly as it was)
  const mine = async function(name, a){
    a = a || {};
    switch(name){
      case 'edState': return r94PhoneEd();
      case 'edChat': { await r94Chat(a.job || null, String(a.text || '').slice(0, 4000)); return r94PhoneEd(); }
      case 'edRule': { r94RuleSet(String(a.job)+'|'+Number(a.i), !!a.ok); return r94PhoneEd(); }
      case 'edApprove': { const j = r94Job(a.job); if(j && j.status==='review') r94DoApprove(j); return r94PhoneEd(); }
      case 'edCancel': { const j = r94Job(a.job); if(j && j.status==='queued'){ const S = r94S(); S.jobs = S.jobs.filter(function(x){ return x!==j; }); persist('business'); } return r94PhoneEd(); }
      case 'postAccts': {
        if(!R93.zn || !R93.zn.ok) await r93ZnLoad(true);
        const Z = R93.zn; if(!Z || !Z.ok) return {ok:false, error:Z && Z.noKey ? 'Add your Zernio key on the Mac: Settings → Social' : 'Zernio isn’t reachable'};
        const F = r94AccsFor(a.clientId || ''), pick = function(x){ return {id:x.id, platform:x.platform, name:x.name, user:x.user}; };
        return {ok:true, client:F.c ? (F.c.business || F.c.name) : 'You', mine:F.mine.map(pick), rest:F.rest.map(pick), clients:r94Clients().map(function(c){ return {id:c.id, name:c.business || c.name || 'Client'}; })};
      }
      case 'postSend': {
        const P = {clientId:a.clientId || '', accs:arr(a.accs), caption:String(a.caption || ''), when:a.when==='later' ? 'later' : 'now', date:a.date, time:a.time};
        const j = a.job && r94Job(a.job); if(j){ const v = r94Ver(j); P.jobId = j.id; P.file = v && v.video; P.title = j.title; }
        if(!R93.zn || !R93.zn.ok) await r93ZnLoad(true);
        const r = await r94PostSend(P); try{ renderView(); }catch(e){} return r;
      }
      case 'postList': {
        const S = r91S();
        return {ready:r94Ready().map(r94PhoneJob), posts:S.posts.slice().sort(function(x, y){ return r91When(y) - r91When(x); }).slice(0, 20).map(function(p){ return {title:p.title, date:p.date, time:p.time, client:p.clientId ? r90CliName(p.clientId) : '', status:p.zId ? (/fail/.test(p.zStatus || '') ? 'Failed' : /publish/.test(p.zStatus || '') || p.status==='posted' ? 'Posted' : 'Scheduled') : (p.status==='posted' ? 'Posted' : 'Reminder'), url:p.zUrl || ''}; })};
      }
      case 'journalMeta': return {types:journalTypes().filter(function(t){ return !t.hidden; }).map(function(t){ return {id:t.id, label:t.id==='update' ? 'Update' : t.label, emoji:t.emoji, color:t.color}; }), clients:r94Clients().map(function(c){ return {id:c.id, name:c.business || c.name || 'Client'}; })};
      case 'journalAdd': {
        const t = String(a.text || '').trim(); if(!t) return {ok:false};
        const type = a.type && journalTypes().some(function(x){ return x.id===a.type; }) ? a.type : null;
        if(a.clientId){
          const c = arr(state.business.clients).find(function(x){ return x.id===a.clientId; });
          if(c){ c.journal = arr(c.journal); c.journal.push({id:uid(), text:t.slice(0, 20000), tag:type, date:todayStr(), createdAt:new Date().toISOString()}); persist('business'); try{ renderView(); }catch(e){} return r72PhoneJournal(); }
        }
        state.journal.entries.push({id:uid(), date:todayStr(), timestamp:Date.now(), createdAt:new Date().toISOString(), title:String(a.title || '').slice(0, 120), text:t.slice(0, 20000), type:'freeform', mood:type, pinned:false, photos:[]});
        persist('journal'); try{ renderView(); }catch(e){} return r72PhoneJournal();
      }
    }
  };
  return function(name){ return R94_PHONE.indexOf(name) >= 0 ? mine.apply(this, arguments) : base.apply(this, arguments); };
})(r72PhoneCall);
// the phone's journal list shows the type
r72PhoneJournal = (function(base){
  return function(){
    const L = base.apply(this, arguments);
    return arr(L).map(function(x){ const e = arr(state.journal.entries).find(function(q){ return q.id===x.id; }), t = e && moodById(e.mood || e.tag); if(t) x.type = t.emoji+' '+(t.id==='update' ? 'Update' : t.label); return x; });
  };
})(r72PhoneJournal);
// Op on the Mac can start an edit too
if(typeof OP_TOOLS!=='undefined' && !OP_TOOLS.some(function(t){ return t.name==='ai_edit'; })) OP_TOOLS.push({name:'ai_edit', description:'The AI video editor: pass his request about an edit (which shoot, what video, length, changes). It runs the editor’s own assistant, which finds the footage and queues the edit.', input_schema:{type:'object', properties:{request:{type:'string'}}, required:['request']}});
opRunTool = (function(base){
  return function(name, x){
    if(name==='ai_edit') return (async function(){ await r94Chat(null, String((x && x.request) || '')); const j = r94S().jobs[r94S().jobs.length - 1], last = arr(r94S().mk.chat).concat(j ? arr(j.chat) : []).filter(function(m){ return m.who==='op'; }).pop(); return (last ? last.text : 'Sent to the editor.')+' (Social → AI Editor)'; })();
    return base.apply(this, arguments);
  };
})(opRunTool);
