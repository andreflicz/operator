// ============ ROUND 98 ============
// Content, gone through end to end. Confirm boxes work again (they were blank, so nothing could be removed);
// anything can be taken out (queue, waiting, review, ready to post, a shoot's doc, a whole shoot) and a shoot can
// move to the right client. The Shoot tab is laid out properly (video list + the one you're on). No "Edit with Op"
// buttons: a shoot doc's video is picked once in Make (or just ask Op). Teach is a real chat with Op that asks
// questions back and turns what you say into rules. A new Assets tab: link your sound effects, music, graphics,
// LUTs and fonts; the editor only uses your own sounds and never makes any up.

const R98 = {v:{}, cnt:{}, teachBusy:false, found:null, finding:false};

// ---- 0) uiConfirm('text', fn): the old way of calling it showed a blank box and did nothing ----
uiConfirm = (function(base){
  return function(o, fn){
    if(typeof o==='string'){
      const t = o, risky = /delete|remove|take .* out|cancel|stop/i.test(t);
      return base({title:t, ok:risky ? 'Yes' : 'OK', danger:risky}).then(function(y){ if(y && typeof fn==='function'){ try{ fn(); }catch(e){} } return y; });
    }
    return base.apply(this, arguments);
  };
})(uiConfirm);

// ---- 1) taking edits out, wherever they are ----
function r98Drop(j){
  const S = r94S(); if(!j) return;
  if(R94.job===j.id){ j.cancel = true; j.drop = true; j.stage = 'Stopping…'; }
  else S.jobs = S.jobs.filter(function(x){ return x!==j; });
  if(S.mk===j) S.mk = r94NewJob({});
  arr(typeof r90Shoots==='function' ? r90Shoots() : []).forEach(function(s){ if(s.guide) s.guide.videos.forEach(function(v){ if(v.job===j.id) v.job = null; }); });
  persist('business');
}
r94Run = (function(base){ return async function(j){ try{ return await base.apply(this, arguments); } finally { if(j && j.drop){ const S = r94S(); S.jobs = S.jobs.filter(function(x){ return x!==j; }); persist('business'); } } }; })(r94Run);
function r98Hide(fn){ return function(){ const S = r94S(), all = S.jobs; if(!all.some(function(j){ return j.drop; })) return fn.apply(this, arguments); S.jobs = all.filter(function(j){ return !j.drop; }); try{ return fn.apply(this, arguments); } finally { S.jobs = all; } }; }
r94Count = r98Hide(r94Count);
ACTIONS.r94Cancel = function(el, e, id){
  const j = r94Job(id); if(!j) return;
  const busy = ['queued', 'planning', 'rendering'].indexOf(j.status) >= 0, redo = busy && arr(j.versions).length;
  const t = redo ? 'Stop the new version of “'+(j.title || 'this edit')+'”?' : 'Remove “'+(j.title || 'this edit')+'”?';
  uiConfirm({title:t, text:arr(j.versions).length && !redo ? 'Its files stay in its folder.' : '', ok:redo ? 'Stop' : 'Remove', danger:true}).then(function(y){
    if(!y) return;
    if(redo){ if(R94.job===j.id){ j.cancel = true; j.stage = 'Stopping…'; } else { j.status = 'review'; j.redo = ''; } persist('business'); }
    else r98Drop(j);
    playTick(); renderView();
  });
};
r94QueueHtml = (function(base){
  return function(){
    return base.apply(this, arguments).replace(/(<button[^>]*data-action="r95Answer" data-id="([^"]+)"[^>]*>[\s\S]*?<\/button>)/g, function(m, b, id){ return b+'<button class="r90-x" data-action="r94Cancel" data-id="'+id+'" aria-label="Remove">&times;</button>'; });
  };
})(r94QueueHtml);
r94QueueHtml = r98Hide(r94QueueHtml);
r94ReviewHtml = (function(base){
  return function(){
    return base.apply(this, arguments).replace(/<span class="r91-sp"><\/span>(<button class="btn btn-primary btn-sm" data-action="r94Approve" data-id="([^"]+)")/, function(m, b, id){ return '<button class="btn btn-ghost btn-sm" data-action="r94Cancel" data-id="'+id+'">Remove</button><span class="r91-sp"></span>'+b; });
  };
})(r94ReviewHtml);
r94ReviewHtml = r98Hide(r94ReviewHtml);
// ready to post: "not posting this one"
r94Ready = (function(base){ return function(){ return base.apply(this, arguments).filter(function(j){ return !j.skipPost && !j.drop; }); }; })(r94Ready);
r91ScheduleHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), cut = h.indexOf('<div class="r94-h2">Scheduled</div>');
    if(cut < 0) return h;
    const top = h.slice(0, cut).replace(/(<div class="r94-q"><span class="r94-qn">&#127916;<\/span>[\s\S]*?data-id="([^"]+)"[\s\S]*?)(<\/div>(?=<div class="r94-q">|<\/section>))/g, function(m, a, id, end){ return a+'<button class="r90-x" data-action="r98Skip" data-id="'+id+'" aria-label="Not posting this">&times;</button>'+end; });
    return top+h.slice(cut);
  };
})(r91ScheduleHtml);
ACTIONS.r98Skip = function(el, e, id){ const j = r94Job(id); if(!j) return; j.skipPost = true; persist('business'); playTick(); showToast('Taken off the list. It stays in its folder.', {icon:'&#128465;&#65039;'}); renderView(); };
// the phone can take out any edit too
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='edCancel'){ const j = r94Job(a && a.job); if(j) r98Drop(j); return r94PhoneEd(); }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);

// ---- 2) the Shoot tab, laid out ----
function r98Brief(s, v){
  const G = s.guide || {ov:{}};
  return [v.title, v.type ? 'Type: '+v.type : '', v.goal ? 'Goal: '+v.goal : '', v.on ? 'On camera: '+v.on : '', v.ref ? 'Reference: '+v.ref : '',
    arr(v.script).length ? 'Script / transcript:\n'+v.script.join('\n') : '', arr(v.shots).length ? 'Shots: '+v.shots.map(function(x){ return x.t; }).join('; ') : '', v.notes ? 'Edit notes: '+v.notes : '',
    G.ov.client ? 'Client: '+G.ov.client : '', G.ov.audience ? 'Audience: '+G.ov.audience : '', G.ov.areas ? 'Service areas: '+G.ov.areas : ''].filter(Boolean).join('\n');
}
function r98Stat(a, b, label){ return '<div class="r98-st"><b>'+a+'<small>/'+b+'</small></b><span>'+label+'</span></div>'; }
function r98CliDot(id){ const c = arr(state.business.clients).find(function(x){ return x.id===id; }); return c && c.color ? '<i class="r98-dot" style="background:'+escapeHtml(c.color)+'"></i>' : '<i class="r98-dot"></i>'; }
function r98JobLine(v){ const job = v.job && r94Job(v.job); if(!job || job.drop) return ''; const st = job.status==='review' ? 'Ready to review' : job.status==='done' ? 'Edited' : job.status==='waiting' ? 'Op has a question' : job.status==='failed' ? 'Edit stopped' : 'Editing…'; return '<span class="r98-job">&#10024; '+st+'</span>'; }
r97Html = function(){
  const L = r90Shoots(), s = r97Shoot(), cl = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); });
  const chips = L.filter(function(x){ return x.date >= addDays(todayStr(), -21); }).slice(0, 12).map(function(x){ return '<button class="'+(s && x.id===s.id ? 'is-on' : '')+'" data-action="r97Pick" data-id="'+x.id+'">'+r98CliDot(x.clientId)+'<b>'+escapeHtml(r90CliName(x.clientId))+'</b><span>'+escapeHtml(x.date===todayStr() ? 'Today' : fmtDateShort(x.date))+'</span></button>'; }).join('');
  const nw = R97.newOpen ? '<section class="r94-c r98-new"><select class="input" id="r97NC">'+cl.map(function(c){ return '<option value="'+escapeHtml(c.id)+'">'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select><input class="input" type="date" id="r97ND" value="'+todayStr()+'"><button class="btn btn-primary btn-sm" data-action="r97Create">Create</button></section>' : '';
  const top = '<div class="r98-top"><div class="r97-shoots">'+chips+'</div><button class="btn btn-sm" data-action="r97New">'+(R97.newOpen ? 'Cancel' : '+ New shoot')+'</button></div>'+nw;
  if(!s) return '<div class="r98s">'+top+'<div class="r94-empty"><b>No shoots yet.</b><span>Make one, then add its shoot doc.</span></div></div>';
  const G = s.guide;
  const vids = G ? G.videos : [], shots = [].concat.apply([], vids.map(function(v){ return v.shots; }));
  const stats = G ? r98Stat(vids.filter(function(v){ return v.rec; }).length, vids.length, 'Recorded')+r98Stat(shots.filter(function(x){ return x.done; }).length, shots.length, 'Shots')+(G.broll.length ? r98Stat(G.broll.filter(function(x){ return x.done; }).length, G.broll.length, 'B-roll') : '') : '';
  const hd = '<section class="r94-c r98-hd"><div class="r98-ht">'+r98CliDot(s.clientId)+'<div><h2>'+escapeHtml(r90CliName(s.clientId))+'</h2><span>'+escapeHtml(G && G.ov.when ? G.ov.when : (s.date===todayStr() ? 'Today' : fmtDateShort(s.date)))+'</span></div></div>'+
    '<div class="r98-stats">'+stats+'</div><div class="r98-ha">'+(G ? '<button class="btn btn-ghost btn-sm" data-action="r97EditText" data-id="'+s.id+'">Edit the doc</button>' : '')+'<button class="r98-more" data-action="r98ShootMenu" data-id="'+s.id+'" aria-label="Shoot options">&#8943;</button></div></section>';
  if(!G) return '<div class="r98s">'+top+hd+'<section class="r94-c r97-imp"><div class="r94-sh"><h3>The shoot doc</h3></div>'+
    '<textarea class="input" id="r97Paste" rows="10" placeholder="Paste the shoot doc here (from Google Docs: select all, copy, paste)"></textarea>'+
    '<div class="r94-att"><button class="btn btn-primary btn-sm" data-action="r97Read" data-id="'+s.id+'"'+(R97.busy ? ' disabled' : '')+'>'+(R97.busy ? escapeHtml(R97.busy) : 'Use this')+'</button><button class="r94-lnk" data-action="r97File" data-id="'+s.id+'">&#128196; Attach the file (PDF, Word)</button><button class="r94-lnk" data-action="r97Blank" data-id="'+s.id+'">&#10024; Start from the template</button></div></section></div>';
  const sel = vids.find(function(v){ return v.id===R98.v[s.id]; }) || vids.find(function(v){ return !v.rec; }) || vids[0];
  const list = '<section class="r94-c r98-vl"><div class="r98-h">Videos</div>'+(vids.length ? vids.map(function(v, i){
    return '<button class="r98-vr'+(v===sel ? ' is-on' : '')+(v.rec ? ' is-rec' : '')+'" data-action="r98V" data-id="'+s.id+'|'+v.id+'"><em>'+(v.rec ? '&#10003;' : (i + 1))+'</em><div><b>'+escapeHtml(v.title)+'</b><span>'+escapeHtml([v.type, v.len].filter(Boolean).join(' · '))+'</span></div></button>'; }).join('') : '<div class="r98-none">No videos in the doc.</div>')+'</section>';
  const ovk = R97_OV.filter(function(k){ return k[0]!=='client' && k[0]!=='when' && G.ov[k[0]]; });
  const ov = ovk.length ? '<section class="r94-c r98-ov"><div class="r98-h">The shoot</div>'+ovk.map(function(k){ return '<div class="r98-kv"><span>'+k[1]+'</span><b>'+escapeHtml(G.ov[k[0]])+'</b></div>'; }).join('')+'</section>' : '';
  let det = '';
  if(sel){
    const k = vids.indexOf(sel), nd = sel.shots.filter(function(x){ return x.done; }).length;
    det = '<section class="r94-c r98-vd'+(sel.rec ? ' is-rec' : '')+'"><div class="r98-vh"><em>'+(k + 1)+'</em><div class="r98-vt"><h3>'+escapeHtml(sel.title)+'</h3><div class="r97-chips">'+[sel.type, sel.len, sel.on].filter(Boolean).map(function(x){ return '<span>'+escapeHtml(x)+'</span>'; }).join('')+'</div></div>'+
      '<button class="r97-rec'+(sel.rec ? ' on' : '')+'" data-action="r97Rec" data-id="'+s.id+'|'+sel.id+'">'+(sel.rec ? '&#10003; Recorded' : 'Mark recorded')+'</button></div>'+
      (sel.goal ? '<p class="r97-goal">'+escapeHtml(sel.goal)+'</p>' : '')+r98JobLine(sel)+
      (sel.script.length ? '<div class="r98-h">Script</div><div class="r97-sc">'+sel.script.map(function(l){ return '<p>'+escapeHtml(l)+'</p>'; }).join('')+'</div>' : '')+
      (sel.shots.length ? '<div class="r98-h">Shots <small>'+nd+'/'+sel.shots.length+'</small></div><div class="r98-cl">'+sel.shots.map(function(x, i){ return '<div class="r97-li'+(x.done ? ' is-done' : '')+'">'+r97Tick(s.id+'|v|'+sel.id+'|'+i, x.done)+'<span>'+escapeHtml(x.t)+'</span></div>'; }).join('')+'</div>' : '')+
      (sel.notes ? '<div class="r98-h">Edit notes</div><p class="r97-n">'+escapeHtml(sel.notes)+'</p>' : '')+
      (sel.ref ? '<p class="r97-ref">&#127902;&#65039; '+escapeHtml(sel.ref)+'</p>' : '')+'</section>';
  }
  // the lists, one card with tabs
  const LT = [['broll', 'B-roll', G.broll.length ? G.broll.filter(function(b){ return b.done; }).length+'/'+G.broll.length : ''], ['iv', 'Interview', G.interview.length ? '' : null], ['ideas', 'Ideas', arr(G.ideas).length || ''], ['rem', 'Reminders', G.reminders.length ? '' : null]].filter(function(x){ return x[2]!==null && !(x[0]==='broll' && !G.broll.length); });
  const lt = LT.some(function(x){ return x[0]===ui.r98L; }) ? ui.r98L : (LT[0] && LT[0][0]);
  let lb = '';
  if(lt==='broll') lb = '<div class="r98-cl">'+G.broll.map(function(b, k){ return '<div class="r97-li'+(b.done ? ' is-done' : '')+'">'+r97Tick(s.id+'|b|'+k, b.done)+'<span>'+escapeHtml(b.t)+'</span></div>'; }).join('')+'</div>';
  if(lt==='iv') lb = G.interview.map(function(p, pi){ return '<div class="r97-who">'+escapeHtml(p.who)+'</div><div class="r98-cl">'+p.qs.map(function(q, k){ return '<div class="r97-li'+(q.done ? ' is-done' : '')+'">'+r97Tick(s.id+'|q|'+pi+'|'+k, q.done)+'<span>'+escapeHtml(q.t)+'</span></div>'; }).join('')+'</div>'; }).join('');
  if(lt==='ideas') lb = arr(G.ideas).map(function(x, k){ return '<div class="r97-idea"><span>'+escapeHtml(x.t)+'</span><small>'+escapeHtml(r90Time(x.at))+'</small><button class="r90-x" data-action="r97IdeaDel" data-id="'+s.id+'|'+k+'" aria-label="Remove">&times;</button></div>'; }).join('')+
    '<div class="r97-in"><input class="input" id="r97Idea" placeholder="A video idea, a note for the edit…"><button class="btn btn-sm" data-action="r97Idea" data-id="'+s.id+'">Add</button></div>';
  if(lt==='rem') lb = G.reminders.map(function(r){ return '<p class="r98-rem">'+escapeHtml(r)+'</p>'; }).join('');
  const lists = LT.length ? '<section class="r94-c r98-ls"><div class="r94-seg is-sm r98-lt">'+LT.map(function(x){ return '<button class="'+(x[0]===lt ? 'is-on' : '')+'" data-action="r98L" data-id="'+x[0]+'">'+x[1]+(x[2] ? ' <small>'+x[2]+'</small>' : '')+'</button>'; }).join('')+'</div>'+lb+'</section>' : '';
  return '<div class="r98s">'+top+hd+'<div class="r98-g"><div class="r94-col">'+list+ov+'</div><div class="r94-col">'+det+lists+'</div></div></div>';
};
ACTIONS.r98V = function(el, e, id){ const p = String(id).split('|'); R98.v[p[0]] = p[1]; renderView(); };
ACTIONS.r98L = function(el, e, id){ ui.r98L = id; renderView(); };
// shoot options: right client / date, take the doc off, delete the shoot
function r98ShootSheet(){
  const s = r90Find(ui.r98Sh); if(!s) return asHead('&#127916;', 'Shoot');
  const cl = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage) || c.id===s.clientId; });
  return asHead('&#127916;', 'This shoot')+'<div class="r98-sf"><label>Client</label><select class="input" id="r98ShC"><option value="">Me (personal brand)</option>'+cl.map(function(c){ return '<option value="'+escapeHtml(c.id)+'"'+(c.id===s.clientId ? ' selected' : '')+'>'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select>'+
    '<label>Day</label><input class="input" type="date" id="r98ShD" value="'+escapeHtml(s.date)+'"></div>'+
    '<div class="r98-sx">'+(s.guide ? '<button class="btn btn-ghost btn-sm" data-action="r98DocDel">Take the shoot doc off</button>' : '')+'<button class="btn btn-ghost btn-sm r98-danger" data-action="r98ShootDel">Delete this shoot</button></div>'+
    '<div class="as-f"><button class="btn btn-primary hs-go" data-action="r98ShootSave">Save</button></div>';
}
ACTIONS.r98ShootMenu = function(el, e, id){ ui.r98Sh = id; addSheetOpen('r98Shoot', r98ShootSheet); };
ACTIONS.r98ShootSave = function(){ const s = r90Find(ui.r98Sh), c = document.getElementById('r98ShC'), d = document.getElementById('r98ShD'); if(!s) return; s.clientId = c ? c.value : s.clientId; if(d && /^\d{4}-\d\d-\d\d$/.test(d.value)) s.date = d.value; if(s.guide) s.guide.ov.client = ''; r90Save(); addSheetClose('r98Shoot'); showToast('Moved to '+r90CliName(s.clientId)+'.', {icon:'&#9989;'}); renderView(); };
ACTIONS.r98DocDel = function(){ const s = r90Find(ui.r98Sh); if(!s || !s.guide) return; uiConfirm({title:'Take the shoot doc off this shoot?', text:'Its ticks and ideas go with it.', ok:'Take it off', danger:true}).then(function(y){ if(!y) return;
  const ids = s.guide.videos.map(function(v){ return v.r90Id; }); s.videos = arr(s.videos).filter(function(v){ return !(v.planned && !v.rec && ids.indexOf(v.id) >= 0); }); s.guide = null; r90Save(); addSheetClose('r98Shoot'); renderView(); }); };
ACTIONS.r98ShootDel = function(){ const s = r90Find(ui.r98Sh); if(!s) return; uiConfirm({title:'Delete the '+r90CliName(s.clientId)+' shoot ('+fmtDateShort(s.date)+')?', text:'Its doc, ticks and ideas go too. Footage on your drives isn’t touched.', ok:'Delete', danger:true}).then(function(y){ if(!y) return;
  state.business.r90Shoots = r90Shoots().filter(function(x){ return x!==s; }); R97.sel = null; r90Save(); addSheetClose('r98Shoot'); renderView(); }); };

// ---- 3) Make: a shoot doc's video is picked once here (no button on every video) ----
function r98DocVideos(){ const out = []; r90Shoots().filter(function(s){ return s.guide && s.date >= addDays(todayStr(), -60); }).slice(0, 12).forEach(function(s){ s.guide.videos.forEach(function(v){ out.push({s:s, v:v}); }); }); return out; }
r94MakeHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    h = h.replace(/<div class="r95-att">[\s\S]*?<\/div>/, '');
    const S = r94S(), j = S.mk, D = r98DocVideos();
    if(D.length){
      const groups = {}; D.forEach(function(x){ const k = r90CliName(x.s.clientId)+' · '+(x.s.date===todayStr() ? 'Today' : fmtDateShort(x.s.date)); (groups[k] = groups[k] || []).push(x); });
      const sel = '<select class="input r98-from" id="r98From"><option value="">From a shoot doc…</option>'+Object.keys(groups).map(function(k){ return '<optgroup label="'+escapeHtml(k)+'">'+groups[k].map(function(x){ const key = x.s.id+'|'+x.v.id; return '<option value="'+key+'"'+(j.r98From===key ? ' selected' : '')+'>'+escapeHtml(x.v.title)+(x.v.rec ? ' ✓' : '')+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select>';
      h = h.replace(/(<textarea[^>]*placeholder="The brief)/, function(m){ return sel+m; });
    }
    const W = S.jobs.filter(function(x){ return x.status==='waiting' && !x.drop; });
    if(W.length){ const w = W[0], last = arr(w.chat).filter(function(m){ return m.who==='op'; }).pop();
      h = '<button class="r98-ask" data-action="r95Answer" data-id="'+w.id+'"><i>?</i><div><b>Op has a question about “'+escapeHtml(w.title || 'an edit')+'”'+(W.length > 1 ? ' (+'+(W.length - 1)+' more)' : '')+'</b><span>'+escapeHtml(last ? last.text.slice(0, 140) : '')+'</span></div><em>Answer &#8250;</em></button>'+h; }
    return h;
  };
})(r94MakeHtml);
document.addEventListener('change', function(e){
  if(!e.target || e.target.id!=='r98From') return;
  const p = String(e.target.value || '').split('|'), j = r94S().mk; if(!p[1]){ j.r98From = ''; persist('business'); return; }
  const s = r90Find(p[0]), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===p[1]; }); if(!v) return;
  const c = arr(state.business.clients).find(function(x){ return x.id===s.clientId; });
  j.r98From = p[0]+'|'+p[1]; j.clientId = s.clientId || ''; j.niche = r93ClientNiche(c); j.len = Math.min(180, Math.max(5, Number(String(v.len || '').match(/\d+/)) || j.len || 30));
  j.title = v.title; j.brief = r98Brief(s, v); j.find = (c ? (c.business || c.name)+' ' : '')+s.date; j.shootId = s.id; j.r98Vid = v.id;
  persist('business'); renderView();
  if(!j.dir && typeof r94FindFor==='function') r94FindFor(j, j.find).then(function(){ persist('business'); renderView(); }).catch(function(){});
});
// the draft remembers which shoot doc video it is, so the shoot shows "Editing…"
r94Queue = (function(base){ return function(j){ const r = base.apply(this, arguments); try{ if(r && j && j.shootId && j.r98Vid){ const s = r90Find(j.shootId), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===j.r98Vid; }); if(v){ v.job = j.id; persist('business'); } } }catch(e){} return r; }; })(r94Queue);
// Op knows the shoot docs ("edit video 2 from the Key Food shoot")
r94JobBrief = (function(base){
  return function(j){
    const o = JSON.parse(base.apply(this, arguments));
    o.shoot_docs = r90Shoots().filter(function(s){ return s.guide && s.date >= addDays(todayStr(), -45); }).slice(0, 6).map(function(s){ return {shoot:r90CliName(s.clientId)+' '+s.date, footage_search:r90CliName(s.clientId)+' '+s.date,
      videos:s.guide.videos.map(function(v, i){ return {n:i + 1, title:v.title, type:v.type, len:v.len, recorded:!!v.rec, brief:r98Brief(s, v).slice(0, 1500)}; })}; });
    return JSON.stringify(o);
  };
})(r94JobBrief);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nShoot docs: when he means a video from a shoot doc (shoot_docs), set client, title, len and brief from it (the brief is the doc’s text for that video), find the footage with its footage_search, then make it.'; }; })(r94ChatSys);
// the shoot doesn't carry its own "edit" buttons any more (phone too)
r90PhoneShoot = (function(base){ return function(){ const o = base.apply(this, arguments); if(o && o.guide) o.guide.noEdit = true; return o; }; })(r90PhoneShoot);

// ---- 4) Teach = a chat with Op, like with Claude ----
function r98T(){ const S = r95S(); if(!S.teach || typeof S.teach!=='object') S.teach = {chat:[]}; S.teach.chat = arr(S.teach.chat); return S.teach; }
function r98Scopes(){ return [['general', 'Always']].concat(R93_NICHES.map(function(n){ return [n[0], n[1]]; })); }
function r98TeachHtml(){
  const T = r98T(), name = r95Name()==='you' ? '' : r95Name();
  const msgs = T.chat.length ? T.chat : [{who:'op', text:'What should I learn'+(name ? ', '+name : '')+'? Tell me what was off in an edit, how you like something done, or talk it through like you would with Claude. I’ll ask if I need more, then save it as a rule.'}];
  const body = msgs.map(function(m, i){
    const rules = arr(m.rules).map(function(r, k){ const key = i+'|'+k;
      if(r.state==='ok') return '<div class="r98-rule is-ok"><p>'+escapeHtml(r.text)+'</p><span>&#10003; Saved · '+escapeHtml(r.scope==='general' ? 'Always' : r93NicheName(r.scope))+'</span></div>';
      if(r.state==='no') return '';
      return '<div class="r98-rule"><p>'+escapeHtml(r.text)+'</p><div class="r98-ra"><select class="input" data-r98-scope="'+key+'">'+r98Scopes().map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===r.scope ? ' selected' : '')+'>'+escapeHtml(o[1])+'</option>'; }).join('')+'</select><button class="btn btn-primary btn-sm" data-action="r98RSave" data-id="'+key+'">Save rule</button><button class="btn btn-ghost btn-sm" data-action="r98RSkip" data-id="'+key+'">Skip</button></div></div>'; }).join('');
    return '<div class="r98-m is-'+(m.who==='me' ? 'me' : 'op')+'"><div class="r98-b">'+(m.who==='me' ? escapeHtml(m.text).replace(/\n/g, '<br>') : r94Md(m.text))+'</div>'+rules+'</div>';
  }).join('')+(R98.teachBusy ? '<div class="r98-m is-op"><div class="r98-b r98-typing"><i></i><i></i><i></i></div></div>' : '');
  return '<section class="r94-c r98-tc"><div class="r94-sh"><h3>Teach Op</h3>'+(T.chat.length ? '<button class="r94-lnk" data-action="r98TNew">New chat</button>' : '')+'</div>'+
    '<div class="r98-th" id="r98Th">'+body+'</div>'+
    '<div class="r98-in"><textarea class="input" id="r98TIn" rows="2" placeholder="Message Op"'+(R98.teachBusy ? ' disabled' : '')+'></textarea><button class="btn btn-primary btn-sm" data-action="r98TSend"'+(R98.teachBusy ? ' disabled' : '')+'>Send</button></div></section>';
}
r94AlgoHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), k = '</section></div><div class="r94-col">', i = h.indexOf(k);
    if(i < 0 || h.indexOf('<div class="r94-algo"><div class="r94-col">')!==0) return h;
    return '<div class="r94-algo r98-algo"><div class="r94-col">'+r98TeachHtml()+'</div><div class="r94-col">'+h.slice(i + k.length);
  };
})(r94AlgoHtml);
afterRenderHooks.push(function(){ const t = document.getElementById('r98Th'); if(t && t.dataset.n!==String(r98T().chat.length + (R98.teachBusy ? 1 : 0))){ t.dataset.n = String(r98T().chat.length + (R98.teachBusy ? 1 : 0)); t.scrollTop = t.scrollHeight; } });
function r98TeachSys(){
  const S = r95S(), name = r95Name();
  const recent = r94S().jobs.filter(function(j){ return !j.drop && arr(j.versions).length; }).slice(-6).map(function(j){ const v = r94Ver(j); return '- “'+(j.title || 'Edit')+'” for '+r94CliName(j)+' ('+r93NicheName(j.niche)+', v'+arr(j.versions).length+', '+j.status+')'+(v && v.plan && v.plan.notes ? ' notes: '+JSON.stringify(v.plan.notes).slice(0, 300) : '')+(arr(j.chat).length ? ' | last said: '+arr(j.chat).slice(-3).map(function(m){ return (m.who==='me' ? name : 'Op')+': '+String(m.text).slice(0, 160); }).join(' / ') : ''); }).join('\n');
  return 'You are Op, the AI video editor inside '+name+'’s app Operator. '+name+' is teaching you how they edit, the same way they used to by chatting with Claude while it edited for them. Talk like Claude would: natural, short, smart.\n'+
    'Your job in this chat: understand exactly how '+name+' wants videos edited and turn it into rules for the Algorithm.\n'+
    '- When something is vague, ask one or two short questions first (which niche or every video, exact numbers: frames, seconds, dB, sizes, positions, when it applies, an example). Don’t ask what you can reasonably infer.\n'+
    '- When a lesson is clear, propose it as a rule: concrete and testable, written as an instruction to the editor. Say if it changes an existing rule.\n'+
    '- Rules are "general" (every video, never broken) or one niche id: '+R93_NICHES.map(function(n){ return n[0]+' ('+n[1]+')'; }).join(', ')+'.\n'+
    '- You can also just discuss, explain how you edit now, or suggest improvements.\n'+
    'Answer ONLY with JSON: {"reply":"what you say (markdown ok)","rules":[{"text":"…","scope":"general|<niche id>"}]} (rules can be empty).\n\n'+
    '# Rules added so far\n'+(S.rules.slice(0, 60).map(function(r){ return '- ('+(r.scope==='general' ? 'always' : r.scope)+') '+r.text; }).join('\n') || '(none)')+'\n\n'+
    '# Recent edits\n'+(recent || '(none yet)')+'\n\n# The Algorithm (how you edit now)\n'+r95Book();
}
async function r98TeachSend(text){
  const T = r98T(); text = String(text || '').trim(); if(!text || R98.teachBusy) return;
  T.chat.push({who:'me', text:text.slice(0, 6000), at:Date.now()}); R98.teachBusy = true; persist('business'); try{ renderView(); }catch(e){}
  try{
    const msgs = []; T.chat.slice(-24).forEach(function(m){ const role = m.who==='me' ? 'user' : 'assistant', c = m.who==='me' ? m.text : m.text+(arr(m.rules).length ? '\n[proposed rules: '+m.rules.map(function(r){ return r.text+' → '+(r.state==='ok' ? 'saved' : r.state==='no' ? 'skipped' : 'not decided'); }).join(' | ')+']' : '');
      if(msgs.length && msgs[msgs.length - 1].role===role) msgs[msgs.length - 1].content += '\n\n'+c; else msgs.push({role:role, content:c}); });
    while(msgs.length && msgs[0].role!=='user') msgs.shift();
    const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
    const res = await aiCall({model:model, max_tokens:1500, system:r98TeachSys(), messages:msgs});
    if(!res || !res.ok) throw new Error(aiErrLine(res));
    const t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
    const m = t.match(/\{[\s\S]*\}/); let J = null; try{ J = m && JSON.parse(m[0]); }catch(e){}
    const okScope = function(s){ return s==='general' || R93_NICHES.some(function(n){ return n[0]===s; }) ? s : 'general'; };
    T.chat.push(J ? {who:'op', text:String(J.reply || '').slice(0, 4000) || 'Got it.', at:Date.now(), rules:arr(J.rules).filter(function(r){ return r && r.text; }).slice(0, 5).map(function(r){ return {text:String(r.text).slice(0, 600), scope:okScope(r.scope), state:'ask'}; })} : {who:'op', text:t.slice(0, 4000) || '…', at:Date.now()});
  }catch(e){ T.chat.push({who:'op', text:'I couldn’t answer: '+String(e && e.message || e).slice(0, 200), at:Date.now()}); }
  finally { R98.teachBusy = false; if(T.chat.length > 200) T.chat = T.chat.slice(-200); persist('business'); try{ renderView(); }catch(e){} }
}
ACTIONS.r98TSend = function(){ const i = document.getElementById('r98TIn'); if(!i || !i.value.trim()) return; const v = i.value; i.value = ''; r98TeachSend(v); };
document.addEventListener('keydown', function(e){ if(e.target && e.target.id==='r98TIn' && e.key==='Enter' && !e.shiftKey){ e.preventDefault(); ACTIONS.r98TSend(); } });
ACTIONS.r98TNew = function(){ const T = r98T(); if(!T.chat.length) return; T.chat = []; persist('business'); renderView(); };
function r98Rule(key){ const p = String(key).split('|'), m = r98T().chat[Number(p[0])], r = m && arr(m.rules)[Number(p[1])]; return r || null; }
ACTIONS.r98RSave = function(el, e, id){ const r = r98Rule(id); if(!r || r.state!=='ask') return; const sc = document.querySelector('[data-r98-scope="'+id+'"]'); if(sc) r.scope = sc.value; r.state = 'ok';
  r93S().rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:r.text, scope:r.scope, from:'Teach chat'}); persist('business'); playTick(); showToast('In the algorithm.', {icon:'&#129504;'}); renderView(); };
ACTIONS.r98RSkip = function(el, e, id){ const r = r98Rule(id); if(!r) return; r.state = 'no'; persist('business'); renderView(); };

// ---- 5) Assets: your own sounds, music, graphics, LUTs and fonts ----
const R98_AK = [['sfx', 'Sound effects', '&#128266;'], ['music', 'Music', '&#127925;'], ['gfx', 'Graphics & logos', '&#128444;&#65039;'], ['lut', 'LUTs & looks', '&#127912;'], ['font', 'Fonts', '&#128292;']];
function r98A(){
  const S = r95S();
  if(!S.assets || typeof S.assets!=='object'){
    S.assets = {sfx:[], music:[], gfx:[], lut:[], font:[]};
    arr(S.setup.audio).forEach(function(d){ (/music|song|artlist|epidemic|musicbed|track/i.test(d) ? S.assets.music : S.assets.sfx).push(d); });
  }
  R98_AK.forEach(function(k){ S.assets[k[0]] = arr(S.assets[k[0]]); });
  return S.assets;
}
function r98SyncAudio(){ const S = r95S(), A = r98A(); S.setup.audio = A.sfx.concat(A.music).filter(function(d, i, L){ return L.indexOf(d)===i; }); if(S.setup.audio.length) S.setup.done = true; }
function r98Count(kind, dir){
  const k = kind+'|'+dir; if(R98.cnt[k]!==undefined) return R98.cnt[k];
  R98.cnt[k] = null; const A = r94App();
  if(A && A.edAssetScan) A.edAssetScan({dir:dir, kind:kind}).then(function(r){ R98.cnt[k] = r || {n:0}; renderView(); }).catch(function(){ R98.cnt[k] = {n:0}; });
  return null;
}
function r98AssetsHtml(){
  const A = r98A(), app = r94App();
  if(!app) return '<div class="r94-empty"><b>Open Operator on your Mac.</b><span>Assets are folders on your drives.</span></div>';
  const card = function(k){
    const L = A[k[0]], audio = k[0]==='sfx' || k[0]==='music';
    const rows = L.map(function(d){ const c = r98Count(k[0], d), nm = String(d).split('/').filter(Boolean).pop();
      return '<div class="r98-ar"><div><b>'+escapeHtml(nm)+'</b><span>'+escapeHtml(String(d).replace(/^\/Volumes\//, '').replace(/^\/Users\/[^/]+\//, '~/'))+'</span></div><em>'+(c ? (c.ok===false ? 'Not plugged in' : c.n+' file'+(c.n===1 ? '' : 's')) : '…')+'</em><button class="r90-x" data-action="r98ADel" data-id="'+k[0]+'|'+encodeURIComponent(d)+'" aria-label="Unlink">&times;</button></div>'; }).join('');
    const sug = audio && R98.found ? R98.found.filter(function(f){ return A.sfx.indexOf(f.dir) < 0 && A.music.indexOf(f.dir) < 0; }).slice(0, 4).map(function(f){ return '<button class="r98-sug" data-action="r98AAdd" data-id="'+k[0]+'|'+encodeURIComponent(f.dir)+'">+ '+escapeHtml(String(f.dir).split('/').pop())+' <small>'+f.count+'</small></button>'; }).join('') : '';
    return '<section class="r94-c r98-ac"><div class="r98-ah"><i>'+k[2]+'</i><h3>'+k[1]+'</h3><span class="r91-sp"></span><button class="btn btn-sm" data-action="r98APick" data-id="'+k[0]+'">+ Link a folder</button></div>'+
      (rows || '<div class="r98-none">Nothing linked.</div>')+(sug ? '<div class="r98-sugs">'+sug+'</div>' : '')+'</section>';
  };
  const find = '<button class="btn btn-ghost btn-sm" data-action="r98AFind"'+(R98.finding ? ' disabled' : '')+'>'+(R98.finding ? 'Looking through your drives…' : 'Find sound folders on this Mac')+'</button>';
  return '<div class="r98-as"><div class="r98-at"><h2>Your editing assets</h2><span class="r91-sp"></span>'+find+'</div><div class="r98-ag">'+R98_AK.map(card).join('')+'</div></div>';
}
ACTIONS.r98APick = async function(el, e, kind){ const app = r94App(); if(!app || !app.edPickFolder) return; const d = await app.edPickFolder(); const dir = d && (d.path || d.dir || (typeof d==='string' ? d : '')); if(!dir) return; const A = r98A(); if(A[kind] && A[kind].indexOf(dir) < 0) A[kind].push(dir); r98SyncAudio(); persist('business'); renderView(); };
ACTIONS.r98AAdd = function(el, e, id){ const p = String(id).split('|'), dir = decodeURIComponent(p[1]), A = r98A(); if(A[p[0]] && A[p[0]].indexOf(dir) < 0) A[p[0]].push(dir); r98SyncAudio(); persist('business'); playTick(); renderView(); };
ACTIONS.r98ADel = function(el, e, id){ const p = String(id).split('|'), dir = decodeURIComponent(p[1]), A = r98A(); A[p[0]] = arr(A[p[0]]).filter(function(x){ return x!==dir; }); r98SyncAudio(); persist('business'); renderView(); };
ACTIONS.r98AFind = async function(){ const app = r94App(); if(!app || !app.edFindAudio) return; R98.finding = true; renderView(); try{ R98.found = arr(await app.edFindAudio()); }catch(e){ R98.found = []; } R98.finding = false; if(!R98.found.length) showToast('No sound folders found. Link one by hand.', {icon:'&#128266;'}); renderView(); };
ACTIONS.r98GoAssets = function(){ ui.view = 'content'; ui.ctTab = 'assets'; renderView(); };
setTimeout(function(){ try{ r98A(); r98SyncAudio(); }catch(e){} }, 0);
if(R95C_TABS.every(function(x){ return x[0]!=='assets'; })) R95C_TABS.push(['assets', 'Assets']);
r95cHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(r95cTab()!=='assets') return h;
    return h.replace(/<div class="r95c-subr">[\s\S]*?<\/div>/, "").replace(/(<div class="tab-panel r95c-p" data-key="content-assets">)[\s\S]*$/, function(m, a){ return a+r98AssetsHtml()+'</div></div>'; });
  };
})(r95cHtml);
r95ToolsHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/data-action="r95Setup">Find my sounds/, 'data-action="r98GoAssets">Link your sounds'); }; })(r95ToolsHtml);
// the editor uses only your assets, never makes sounds up; asks first when something big is open
r95AgentSys = (function(base){
  return function(j){
    const A = r98A(), list = function(L){ return L.length ? L.join('\n') : '(none linked)'; };
    return base.apply(this, arguments).replace(/# Sound folders[\s\S]*$/, '')+
      '\n# Asking first\nIf the brief leaves something important open (which song for a music-led video, the hook or on-screen text, which take or person), finish with "ask" before cutting, the way you’d check with '+r95Name()+' when editing in Claude. Don’t ask about things the Algorithm already answers.\n\n'+
      '# '+r95Name()+'’s assets (the only ones you may use)\nNever synthesize, generate or make up sound effects or music. Sound effects only from the given sounds or these folders (files.find_sounds searches them); music only the song you’re given.\n'+
      'Sound effects:\n'+list(A.sfx)+'\nMusic:\n'+list(A.music)+'\nGraphics & logos (name any to use in your notes for the Premiere project):\n'+list(A.gfx)+'\nLUTs & looks (name the one to use in your notes):\n'+list(A.lut)+'\nFonts:\n'+list(A.font);
  };
})(r95AgentSys);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nSounds and music only ever come from his linked assets (Content → Assets). Never offer to generate sounds.'; }; })(r94ChatSys);
