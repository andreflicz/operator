// ============ ROUND 90 ============
// The shoot log: on site, from the phone, tick off the videos you planned and hit + for anything else you just shot
// (a question you asked, an edit of the day…), with a note and "needs review". At home it's one list of what to edit.
// The AI editing comes later; this is the record it will read. Also: iPhone alarms (ntfy) set up from the phone.

// ---------------- the shoot log ----------------
const R90_KINDS = [['eod', 'Edit of the day', '🎬'], ['broll', 'B-roll', '🎞️'], ['walk', 'Walkthrough', '🚶'], ['testi', 'Testimonial', '💬'],
  ['qa', 'Question', '🎤'], ['intro', 'Intro', '👋'], ['script', 'Script', '📝'], ['other', 'Other', '➕']];
function r90Kind(id){ return R90_KINDS.find(function(k){ return k[0]===id; }) || R90_KINDS[R90_KINDS.length - 1]; }
function r90Shoots(){ const b = state.business; if(!Array.isArray(b.r90Shoots)) b.r90Shoots = []; return b.r90Shoots; }
function r90Find(id){ return r90Shoots().find(function(s){ return s.id===id; }) || null; }
function r90Cli(id){ return arr(state.business.clients).find(function(c){ return c.id===id; }) || null; }
function r90CliName(id){ const c = r90Cli(id); return c ? (c.business || c.name || 'Client') : 'No client'; }
function r90Shoot(clientId, date, make){
  date = date || todayStr();
  let s = r90Shoots().find(function(x){ return x.clientId===clientId && x.date===date; });
  if(!s && make){ s = {id:uid(), clientId:clientId || null, date:date, videos:[], notes:'', at:Date.now()}; r90Shoots().unshift(s); }
  return s || null;
}
function r90Save(){ persist('business'); try{ renderView(); }catch(e){} }
function r90Add(s, o){
  const k = r90Kind(o.kind || 'other');
  const v = {id:uid(), title:String(o.title || '').trim().slice(0, 160) || k[1], kind:k[0], planned:!!o.planned, rec:o.planned ? null : Date.now(),
    note:String(o.note || '').trim().slice(0, 2000), review:!!o.review, ref:String(o.ref || '').trim().slice(0, 500), edited:false};
  s.videos.push(v); return v;
}
function r90Time(ms){ try{ return new Date(ms).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }catch(e){ return ''; } }
function r90Queue(){
  const out = [];
  r90Shoots().forEach(function(s){ arr(s.videos).forEach(function(v){ if(v.rec && !v.edited) out.push({s:s, v:v}); }); });
  return out;
}

// ---------------- the phone ----------------
function r90PhoneShoot(s){
  if(!s) return null;
  return {id:s.id, clientId:s.clientId, client:r90CliName(s.clientId), date:s.date, today:s.date===todayStr(), notes:s.notes || '',
    videos:arr(s.videos).map(function(v){ const k = r90Kind(v.kind); return {id:v.id, title:v.title, kind:k[0], kindLabel:k[1], icon:k[2], planned:!!v.planned, rec:v.rec ? r90Time(v.rec) : null, note:v.note || '', review:!!v.review, ref:v.ref || ''}; })};
}
function r90PhoneHub(a){
  a = a || {};
  let s = a.shootId ? r90Find(a.shootId) : null;
  if(!s && state.business.r90Active){ s = r90Find(state.business.r90Active); if(s && !a.shootId && s.date < todayStr() && r90Shoots().some(function(x){ return x.date===todayStr(); })) s = null; }
  if(!s) s = r90Shoots().find(function(x){ return x.date===todayStr(); }) || null;
  const clients = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); }).map(function(c){ return {id:c.id, name:c.business || c.name || 'Client'}; });
  const upcoming = r90Shoots().filter(function(x){ return x.date >= addDays(todayStr(), -3); }).slice(0, 8).map(function(x){ return {id:x.id, client:r90CliName(x.clientId), date:x.date, n:arr(x.videos).filter(function(v){ return v.rec; }).length, all:arr(x.videos).length}; });
  return {clients:clients, kinds:R90_KINDS.map(function(k){ return {id:k[0], label:k[1], icon:k[2]}; }), shoot:r90PhoneShoot(s), shoots:upcoming};
}
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    const n = String(name);
    try{
      if(n==='shootHub') return r90PhoneHub(a);
      if(n==='shootStart'){ const s = r90Shoot(a.clientId ? String(a.clientId) : null, a.date && /^\d{4}-\d\d-\d\d$/.test(a.date) ? a.date : todayStr(), true); state.business.r90Active = s.id; r90Save(); return r90PhoneHub({shootId:s.id}); }
      if(n==='shootOpen'){ const s = r90Find(String(a.shootId || '')); if(s){ state.business.r90Active = s.id; persist('business'); } return r90PhoneHub({shootId:s && s.id}); }
      if(/^shoot(Rec|Add|Edit|Del|Notes)$/.test(n)){
        const s = r90Find(String(a.shootId || '')); if(!s) return {ok:false, error:'no shoot'};
        const v = arr(s.videos).find(function(x){ return x.id===a.id; });
        if(n==='shootRec' && v){ v.rec = v.rec ? null : Date.now(); }
        if(n==='shootAdd'){ r90Add(s, {kind:a.kind, title:a.title, note:a.note, review:a.review, planned:!!a.plan, ref:a.ref}); }
        if(n==='shootEdit' && v){ if(a.note!=null) v.note = String(a.note).slice(0, 2000); if(a.title!=null && String(a.title).trim()) v.title = String(a.title).trim().slice(0, 160); if(typeof a.review==='boolean') v.review = a.review; }
        if(n==='shootDel' && v){ s.videos = s.videos.filter(function(x){ return x!==v; }); }
        if(n==='shootNotes'){ s.notes = String(a.text || '').slice(0, 20000); }
        r90Save(); return r90PhoneHub({shootId:s.id});
      }
      // iPhone alarms (ntfy), set up from the phone itself
      if(n==='ntfyInfo') return r90NtfyInfo();
      if(n==='ntfyOn'){ const N = r83Ntfy(); N.on = true; r83NtfyTopic(); persist('settings'); try{ renderView(); }catch(e){} return r90NtfyInfo(); }
      if(n==='ntfyTest'){ const N = r83Ntfy(); N.on = true; r83NtfyTopic(); persist('settings'); R83P.last = {}; return r83Push('Operator', 'It works. Alarms will show up here.', {priority:4, tags:'white_check_mark'}).then(function(ok){ return Object.assign(r90NtfyInfo(), {sent:ok}); }); }
      if(n==='ntfyOk'){ const N = r83Ntfy(); N.ok = !!a.ok; persist('settings'); return r90NtfyInfo(); }
    }catch(e){ return {ok:false, error:String(e && e.message || e)}; }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);

// ---------------- Op ----------------
OP_TOOLS.push({name:'shoot_video', description:'On a shoot: log a video he just recorded (or plan one for the shoot). Use when he says things like "we just shot a testimonial", "got the edit of the day", "I asked him a question, that\'s a video". Goes in today\'s shoot log for that client.',
  input_schema:{type:'object', properties:{client:{type:'string', description:'client name (optional if a shoot is already open today)'}, title:{type:'string'}, kind:{type:'string', enum:R90_KINDS.map(function(k){ return k[0]; })}, note:{type:'string'}, review:{type:'boolean', description:'footage needs a look before editing'}, planned:{type:'boolean', description:'true = plan it for the shoot, not recorded yet'}}}});
opRunTool = (function(base){
  return function(name, x){
    if(name!=='shoot_video') return base.apply(this, arguments);
    x = x || {};
    let cid = null;
    if(x.client){ const q = String(x.client).toLowerCase(); const c = arr(state.business.clients).find(function(c){ return String(c.business || '').toLowerCase().indexOf(q) >= 0 || String(c.name || '').toLowerCase().indexOf(q) >= 0; }); if(c) cid = c.id; }
    let s = cid ? r90Shoot(cid, todayStr(), true) : (state.business.r90Active && r90Find(state.business.r90Active)) || r90Shoots().find(function(z){ return z.date===todayStr(); });
    if(!s) return 'which client is this shoot for?';
    state.business.r90Active = s.id;
    const v = r90Add(s, {kind:x.kind, title:x.title, note:x.note, review:x.review, planned:x.planned});
    r90Save();
    return (x.planned ? 'planned "' : 'logged "')+v.title+'" for '+r90CliName(s.clientId)+'\'s shoot';
  };
})(opRunTool);

// ---------------- the Mac: Business → Shoots ----------------
function r90TabHtml(){
  const sh = r90Shoots(), q = r90Queue(), cl = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); });
  const opts = cl.map(function(c){ return '<option value="'+escapeHtml(c.id)+'">'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('');
  const kindSel = function(id){ return '<select class="input r90-ks" id="'+id+'">'+R90_KINDS.map(function(k){ return '<option value="'+k[0]+'">'+k[2]+' '+escapeHtml(k[1])+'</option>'; }).join('')+'</select>'; };
  const vRow = function(s, v, inQueue){
    const k = r90Kind(v.kind);
    return '<div class="r90-v'+(v.rec ? ' is-rec' : '')+(v.edited ? ' is-ed' : '')+'">'+
      (inQueue ? '' : '<button class="r90-ck" data-action="r90Rec" data-id="'+s.id+':'+v.id+'" title="Recorded">'+(v.rec ? '&#10003;' : '')+'</button>')+
      '<span class="r90-k" title="'+escapeHtml(k[1])+'">'+k[2]+'</span>'+
      '<div class="r90-vt"><b>'+escapeHtml(v.title)+'</b>'+(v.note ? '<p>'+escapeHtml(v.note)+'</p>' : '')+(v.ref ? '<p class="r90-ref">'+(/^https?:/.test(v.ref) ? '<a href="'+escapeHtml(v.ref)+'" target="_blank" rel="noopener">Reference</a>' : escapeHtml(v.ref))+'</p>' : '')+'</div>'+
      (v.review ? '<span class="r90-rv">Review</span>' : '')+
      (inQueue ? '<button class="btn btn-ghost btn-sm" data-action="r90Task" data-id="'+s.id+':'+v.id+'">+ Task</button><button class="btn btn-primary btn-sm" data-action="r90Edited" data-id="'+s.id+':'+v.id+'">Edited</button>'
               : (v.rec ? '<em>'+escapeHtml(r90Time(v.rec))+'</em>' : '<em>planned</em>')+'<button class="r90-x" data-action="r90Del" data-id="'+s.id+':'+v.id+'" aria-label="Remove">&times;</button>')+
    '</div>';
  };
  // to edit
  let qh = '';
  if(q.length){
    const groups = {}; q.forEach(function(x){ (groups[x.s.id] = groups[x.s.id] || {s:x.s, v:[]}).v.push(x.v); });
    qh = Object.keys(groups).map(function(id){ const g = groups[id]; return '<div class="r90-qg"><div class="r90-qh"><b>'+escapeHtml(r90CliName(g.s.clientId))+'</b><span>'+escapeHtml(fmtDateShort(g.s.date))+'</span>'+(g.s.notes ? '<span class="r90-hasn">&#128221; notes</span>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r90Tasks" data-id="'+g.s.id+'">+ Tasks for all</button></div>'+g.v.map(function(v){ return vRow(g.s, v, true); }).join('')+'</div>'; }).join('');
  } else qh = '<div class="r90-empty">Nothing waiting. Videos you record on a shoot show up here.</div>';
  // shoots
  const shootCard = function(s){
    const rec = arr(s.videos).filter(function(v){ return v.rec; }).length, all = arr(s.videos).length;
    return '<div class="card r90-s'+(s.date===todayStr() ? ' is-today' : '')+'"><div class="r90-sh"><b>'+escapeHtml(r90CliName(s.clientId))+'</b><span>'+escapeHtml(s.date===todayStr() ? 'Today' : fmtDateShort(s.date))+'</span><em>'+rec+' of '+all+' recorded</em><button class="r90-x" data-action="r90DelShoot" data-id="'+s.id+'" aria-label="Delete shoot">&times;</button></div>'+
      '<div class="r90-vl">'+(arr(s.videos).map(function(v){ return vRow(s, v, false); }).join('') || '<div class="r90-empty">No videos yet.</div>')+'</div>'+
      '<div class="r90-add">'+kindSel('r90K_'+s.id)+'<input class="input" id="r90T_'+s.id+'" placeholder="Plan a video (what we’re shooting)"><input class="input" id="r90R_'+s.id+'" placeholder="Reference link or idea"><button class="btn btn-sm" data-action="r90Plan" data-id="'+s.id+'">+ Plan</button></div>'+
      '<textarea class="input r90-notes" data-r90-notes="'+s.id+'" rows="2" placeholder="Notes for the edit (what to look at, what to cut, the story)…">'+escapeHtml(s.notes || '')+'</textarea></div>';
  };
  return '<div class="r90">'+
    '<div class="r90-top"><h3>To edit <span>'+q.length+'</span></h3></div>'+qh+
    '<div class="r90-top r90-top2"><h3>Shoots</h3><div class="r90-new"><select class="input" id="r90NewC">'+opts+'</select><input class="input" type="date" id="r90NewD" value="'+todayStr()+'"><button class="btn btn-primary btn-sm" data-action="r90New">+ Plan a shoot</button></div></div>'+
    (sh.length ? sh.slice(0, 16).map(shootCard).join('') : '<div class="r90-empty">Plan a shoot here, or start one from your phone (Shoot tab).</div>')+
  '</div>';
}
renderBusiness = (function(base){
  return function(){
    const on = ui.businessTab==='shoots';
    if(on) ui.businessTab = 'overview';
    let h; try{ h = base.apply(this, arguments); } finally { if(on) ui.businessTab = 'shoots'; }
    const n = r90Queue().length;
    const tab = '<div class="tab'+(on ? ' active' : '')+'" data-action="businessTab" data-tab="shoots">Shoots'+(n ? ' <span class="r58-tn">'+n+'</span>' : '')+'</div>';
    h = h.replace(/(<div class="tab[^"]*" data-action="businessTab" data-tab="lifecycle">[\s\S]*?<\/div>)/, function(m){ return m+tab; });
    if(on){
      h = h.replace(/<div class="tab active" data-action="businessTab" data-tab="overview">/, '<div class="tab " data-action="businessTab" data-tab="overview">');
      const cut = r60Cut(h, '<div class="tab-panel"');
      if(cut) h = h.replace(cut.html, function(){ return '<div class="tab-panel">'+r90TabHtml()+'</div>'; });
    }
    return h;
  };
})(renderBusiness);
function r90Ids(id){ const p = String(id || '').split(':'); const s = r90Find(p[0]); return {s:s, v:s && arr(s.videos).find(function(x){ return x.id===p[1]; })}; }
ACTIONS.r90New = function(){ const c = (document.getElementById('r90NewC') || {}).value || null, d = (document.getElementById('r90NewD') || {}).value || todayStr(); const s = r90Shoot(c, d, true); state.business.r90Active = s.id; playTick(); r90Save(); };
ACTIONS.r90Plan = function(el, e, id){ const s = r90Find(id); if(!s) return; const t = document.getElementById('r90T_'+id), r = document.getElementById('r90R_'+id), k = document.getElementById('r90K_'+id); if(!t || !t.value.trim()){ if(t) t.focus(); return; } r90Add(s, {kind:k && k.value, title:t.value, ref:r && r.value, planned:true}); playTick(); r90Save(); setTimeout(function(){ const x = document.getElementById('r90T_'+id); if(x) x.focus(); }, 30); };
ACTIONS.r90Rec = function(el, e, id){ const x = r90Ids(id); if(!x.v) return; x.v.rec = x.v.rec ? null : Date.now(); playTick(); r90Save(); };
ACTIONS.r90Del = function(el, e, id){ const x = r90Ids(id); if(!x.v) return; x.s.videos = x.s.videos.filter(function(v){ return v!==x.v; }); r90Save(); };
ACTIONS.r90DelShoot = function(el, e, id){ const s = r90Find(id); if(!s) return; uiConfirm('Delete this shoot and its list?', function(){ state.business.r90Shoots = r90Shoots().filter(function(x){ return x!==s; }); r90Save(); }); };
ACTIONS.r90Edited = function(el, e, id){ const x = r90Ids(id); if(!x.v) return; x.v.edited = true; playTick(); r90Save(); showToast('Edited: '+x.v.title, {icon:'&#127916;'}); };
function r90MakeTask(s, v){
  const title = 'Edit: '+r90CliName(s.clientId)+' · '+v.title;
  if(arr(state.tasks.items).some(function(t){ return t.title===title && t.status!=='done'; })) return false;
  const t = {id:uid(), title:title, client:s.clientId || 'personal', clients:[s.clientId || 'personal'], priority:'med', deadline:null, notes:[v.note, v.review ? 'Review the footage first.' : '', s.notes ? 'Shoot notes: '+s.notes : ''].filter(Boolean).join('\n'), status:'backlog', createdAt:Date.now()};
  state.tasks.items.push(t); v.task = t.id; return true;
}
ACTIONS.r90Task = function(el, e, id){ const x = r90Ids(id); if(!x.v) return; const ok = r90MakeTask(x.s, x.v); persist('tasks'); r90Save(); showToast(ok ? 'Added to the backlog.' : 'Already a task.', {icon:'&#9989;'}); };
ACTIONS.r90Tasks = function(el, e, id){ const s = r90Find(id); if(!s) return; let n = 0; arr(s.videos).forEach(function(v){ if(v.rec && !v.edited && r90MakeTask(s, v)) n++; }); persist('tasks'); r90Save(); showToast(n ? n+' edit task'+(n===1 ? '' : 's')+' in the backlog.' : 'They’re already tasks.', {icon:'&#9989;'}); };
document.addEventListener('change', function(e){ const t = e.target; if(!t || !t.dataset || !t.dataset.r90Notes) return; const s = r90Find(t.dataset.r90Notes); if(!s) return; s.notes = t.value.slice(0, 20000); persist('business'); });
document.addEventListener('keydown', function(e){ const t = e.target; if(e.key==='Enter' && t && t.id && /^r90[TR]_/.test(t.id)){ e.preventDefault(); ACTIONS.r90Plan(null, null, t.id.slice(5)); } });
if(typeof R88_PLACES!=='undefined') R88_PLACES.splice(R88_PLACES.findIndex(function(p){ return p.id==='packages'; }), 0, {id:'shoots', l:'Shoots', i:'&#127916;', v:'business', s:{businessTab:'shoots'}});

// ---------------- iPhone alarms (ntfy) that actually arrive ----------------
// The send used custom headers, which makes the browser ask ntfy first and can fail quietly. Title and priority now
// ride in the address (a plain send), with a blind send as a fallback.
function r90NtfyInfo(){ const N = r83Ntfy(); return {on:!!N.on, topic:N.on ? r83NtfyTopic() : (N.topic || ''), ok:!!N.ok}; }
r83Push = function(title, body, opts){
  opts = opts || {};
  const N = r83Ntfy(); if(!N.on || !N.topic) return Promise.resolve(false);
  const k = String(title)+'|'+String(body || ''); if(R83P.last[k] && Date.now() - R83P.last[k] < 20000) return Promise.resolve(false);
  R83P.last[k] = Date.now();
  const q = 'title='+encodeURIComponent(String(title).slice(0, 120) || 'Operator')+'&priority='+encodeURIComponent(String(opts.priority || 4))+'&tags='+encodeURIComponent(opts.tags || 'alarm_clock');
  const url = 'https://ntfy.sh/'+encodeURIComponent(N.topic)+'?'+q, b = String(body || title).slice(0, 1000);
  return fetch(url, {method:'POST', body:b}).then(function(r){ return r.ok; }).catch(function(){
    return fetch(url, {method:'POST', body:b, mode:'no-cors'}).then(function(){ return true; }).catch(function(){ return false; });
  });
};
