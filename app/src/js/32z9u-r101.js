// ============ ROUND 101 ============
// Op's light when he's working (reading a doc, thinking, editing) instead of dots and spinners. The orange "+" and
// the journal button become one rainbow ball: tap it and the Journal ball and the "+" ball come out. Operator updates
// itself (a newer Operator in Downloads → Update now → it closes, installs, reopens). Studio → Make: pick a video from
// a shoot doc on a proper picker; everything the editor needs fills a box (client, audience, areas, offer/approach,
// script that pops up, questions, shots, notes, before you roll, examples); Op's box looks like Op and shows the
// last edit's preview + the XML for Premiere.

const R101 = {open:false, up:null, upDismissed:'', upBusy:false};

// ================= Op's light while he works =================
function r101Load(text){ return '<span class="r101-ld" role="status"><i class="r101-ld-o"><i></i></i><b>'+escapeHtml(text || 'Op is on it')+'</b></span>'; }
r94ChatHtml = (function(base){ return function(){ return base.apply(this, arguments).replace('<div class="r94-m is-op is-busy"><p><i></i><i></i><i></i></p></div>', function(){ return '<div class="r94-m is-busy">'+r101Load('Op is on it')+'</div>'; }); }; })(r94ChatHtml);
r98TeachHtml = (function(base){ return function(){ return base.apply(this, arguments).replace('<div class="r98-m is-op"><div class="r98-b r98-typing"><i></i><i></i><i></i></div></div>', function(){ return '<div class="r98-m is-busy">'+r101Load('Op is thinking')+'</div>'; }); }; })(r98TeachHtml);
r94QueueHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/<i class="r94-spin"><\/i>/g, '<i class="r101-dot"></i>'); }; })(r94QueueHtml);
r97Html = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(!R97.busy) return h;
    return h.replace(/<button class="btn btn-primary btn-sm" data-action="r97Read"[^>]*>[^<]*<\/button>/, function(){ return r101Load(R97.busy || 'Reading the doc'); });
  };
})(r97Html);
r99AiCardHtml = (function(base){ return function(){ const h = base.apply(this, arguments); return R99.testing ? h.replace(/<button class="btn btn-ghost btn-sm" data-action="r99Test" disabled>Testing…<\/button>/, function(){ return r101Load('Testing'); }) : h; }; })(r99AiCardHtml);

// ================= the rainbow ball =================
function r101FabEnsure(){
  if(document.getElementById('r101Fab')) return;
  const d = document.createElement('div'); d.id = 'r101Fab'; d.className = 'r101-fab';
  d.innerHTML = '<button class="r101-mini r101-p" data-action="r101P" aria-label="Add"><span>+</span><em class="r101-lab"></em></button>'+
    '<button class="r101-mini r101-j" data-action="r101J" aria-label="Journal"><span>&#9998;</span><em class="r101-lab">Journal</em></button>'+
    '<button class="r101-ball" data-action="r101Ball" aria-label="Open"><span class="r101-glow"></span><span class="r101-core"></span><span class="r101-gloss"></span><span class="r101-x">&times;</span></button>';
  document.body.appendChild(d);
}
function r101FabSync(){
  r101FabEnsure();
  const box = document.getElementById('r101Fab'), fab = document.getElementById('fabAdd');
  let c = null; try{ c = fabContext(); }catch(e){}
  const has = !!(c && fab && !fab.classList.contains('fab-hidden'));
  box.classList.toggle('no-plus', !has); box.classList.toggle('is-open', R101.open);
  const lab = box.querySelector('.r101-p .r101-lab'); if(lab) lab.textContent = has ? (c.text || c.label || 'Add') : '';
}
afterRenderHooks.push(r101FabSync);
setTimeout(r101FabSync, 0);
ACTIONS.r101Ball = function(){ R101.open = !R101.open; r101FabSync(); };
function r101Close(){ if(!R101.open) return; R101.open = false; r101FabSync(); }
ACTIONS.r101J = function(el, e){ r101Close(); if(ACTIONS.openQuickJournalModal) ACTIONS.openQuickJournalModal(el, e); };
ACTIONS.r101P = function(el, e){ r101Close(); const f = document.getElementById('fabAdd'); if(f && ACTIONS.fabAdd) ACTIONS.fabAdd(f, e); };
document.addEventListener('mousedown', function(e){ if(R101.open && !(e.target.closest && e.target.closest('#r101Fab'))) r101Close(); }, true);
document.addEventListener('keydown', function(e){ if(e.key==='Escape') r101Close(); });

// ================= Operator updates itself =================
async function r101UpCheck(){
  const A = window.operatorApp; if(!A || !A.upCheck) return null;
  try{ R101.up = await A.upCheck(); }catch(e){ R101.up = null; }
  r101UpCard(); return R101.up;
}
function r101UpCard(){
  const u = R101.up && R101.up.update; let el = document.getElementById('r101Up');
  if(!u || R101.upDismissed===u.version){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'r101Up'; el.className = 'r101-up'; document.body.appendChild(el); }
  el.innerHTML = R101.upBusy ? r101Load('Updating to '+u.version+'. Operator will reopen.') :
    '<i class="r101-ld-o"><i></i></i><div><b>Operator '+escapeHtml(u.version)+' is ready</b><span>You’re on '+escapeHtml(R101.up.current)+'</span></div><button class="btn btn-ghost btn-sm" data-action="r101UpLater">Later</button><button class="btn btn-primary btn-sm" data-action="r101UpGo">Update now</button>';
}
ACTIONS.r101UpLater = function(){ const u = R101.up && R101.up.update; if(u) R101.upDismissed = u.version; r101UpCard(); };
ACTIONS.r101UpGo = async function(){
  const A = window.operatorApp; if(!A || !A.upInstall || R101.upBusy) return;
  R101.upBusy = true; r101UpCard(); try{ renderView(); }catch(e){}
  try{ persist('business'); persist('focus'); persist('settings'); }catch(e){}
  let r = null; try{ r = await A.upInstall(); }catch(e){ r = {ok:false, error:String(e)}; }
  if(!r || !r.ok){ R101.upBusy = false; r101UpCard(); showToast('Couldn’t update: '+(r && r.error || 'unknown'), {icon:'&#9888;&#65039;'}); }
};
ACTIONS.r101UpCheckNow = async function(){ const r = await r101UpCheck(); if(!r || !r.update){ showToast('You’re on the newest Operator'+(r ? ' ('+r.current+')' : '')+'.', {icon:'&#9989;'}); } else { R101.upDismissed = ''; r101UpCard(); } renderView(); };
setTimeout(function(){ r101UpCheck(); setInterval(r101UpCheck, 5*60000); }, 4000);
// Settings → Op: the version + update
aiKeyHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), u = R101.up;
    if(!window.operatorApp || !window.operatorApp.upCheck) return h;
    const row = '<div class="r99-ai r101-upr"><div class="r99-ai-h"><b>Operator '+escapeHtml(u ? u.current : '')+'</b>'+
      (u && u.update ? '<button class="btn btn-primary btn-sm" data-action="r101UpGo">Update to '+escapeHtml(u.update.version)+'</button>' : '<button class="btn btn-ghost btn-sm" data-action="r101UpCheckNow">Check for updates</button>')+'</div></div>';
    return h+row;
  };
})(aiKeyHtml);

// ================= Studio → Make: from a shoot doc, done properly =================
function r101Pick(){ const j = r94S().mk, s = j.shootId && r90Find(j.shootId), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===j.r98Vid; }); return s && v ? {s:s, v:v} : null; }
function r101Cli(s){ return arr(state.business.clients).find(function(x){ return x.id===s.clientId; }) || null; }
// the brief the editor gets: everything in the doc about this video, plus the client
r98Brief = (function(base){
  return function(s, v){
    const c = r101Cli(s), G = s.guide || {ov:{}};
    const more = [v.section ? 'Section: '+v.section : '', v.tell ? 'Tell the talent: '+v.tell : '',
      arr(v.prompts).length ? 'Questions / moments:\n'+v.prompts.map(function(p){ return '- '+p.t+(p.x ? ' → '+p.x : ''); }).join('\n') : '',
      v.before ? 'Before you roll: '+v.before : '', arr(v.links).length ? 'Examples / links: '+v.links.join(' ') : '',
      G.ov.on ? 'On camera (shoot): '+G.ov.on : '', c && c.industry ? 'Industry: '+c.industry : '', c && c.notes ? 'Client notes: '+String(c.notes).slice(0, 1500) : ''].filter(Boolean).join('\n');
    return base.apply(this, arguments)+(more ? '\n'+more : '');
  };
})(r98Brief);
function r101UseDoc(key){
  const p = String(key || '').split('|'), j = r94S().mk;
  const s = r90Find(p[0]), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===p[1]; }); if(!v) return false;
  const c = r101Cli(s);
  j.r98From = p[0]+'|'+p[1]; j.clientId = s.clientId || ''; j.niche = r93ClientNiche(c); j.len = Math.min(180, Math.max(5, Number(String(v.len || '').match(/\d+/)) || j.len || 30));
  j.title = v.title; j.brief = r98Brief(s, v); j.find = (c ? (c.business || c.name)+' ' : '')+s.date; j.shootId = s.id; j.r98Vid = v.id;
  persist('business');
  if(!j.dir && typeof r94FindFor==='function') r94FindFor(j, j.find).then(function(){ persist('business'); try{ renderView(); }catch(e){} }).catch(function(){});
  return true;
}
function r101PickSheet(){
  const L = r90Shoots().filter(function(s){ return s.guide && s.guide.videos.length; }).sort(function(a, b){ return a.date > b.date ? -1 : 1; }).slice(0, 12), cur = r94S().mk.r98From;
  if(!L.length) return asHead('&#128196;', 'From a shoot doc')+'<div class="r94-empty"><b>No shoot docs yet.</b><span>Add one in Content → Shoot.</span></div>';
  return asHead('&#128196;', 'From a shoot doc')+'<div class="r101-pk">'+L.map(function(s){
    return '<div class="r101-pkh">'+r98CliDot(s.clientId)+'<b>'+escapeHtml(r90CliName(s.clientId))+'</b><span>'+escapeHtml(s.date===todayStr() ? 'Today' : fmtDateShort(s.date))+'</span></div>'+
      s.guide.videos.map(function(v, i){ const key = s.id+'|'+v.id; return '<button class="r101-pkr'+(key===cur ? ' is-on' : '')+'" data-action="r101Use" data-id="'+key+'"><em>'+(v.rec ? '&#10003;' : (i + 1))+'</em><div><b>'+escapeHtml(v.title)+'</b><span>'+escapeHtml([v.section, v.type, v.len].filter(Boolean).join(' · '))+'</span></div></button>'; }).join('');
  }).join('')+'</div>';
}
ACTIONS.r101PickOpen = function(){ addSheetOpen('r101Pick', r101PickSheet); };
ACTIONS.r101Use = function(el, e, id){ if(r101UseDoc(id)){ addSheetClose('r101Pick'); playTick(); renderView(); } };
ACTIONS.r101Clear = function(){ const j = r94S().mk; j.r98From = ''; j.shootId = ''; j.r98Vid = ''; persist('business'); renderView(); };
function r101ScriptSheet(){
  const P = r101Pick(); if(!P) return asHead('&#128220;', 'Script');
  const v = P.v;
  return asHead('&#128220;', v.title)+'<div class="r101-scs">'+(v.tell ? '<p class="r99-tell">&#128172; '+escapeHtml(v.tell.replace(/^tell (him|her|them):\s*/i, ''))+'</p>' : '')+
    (arr(v.script).length ? v.script.map(function(l){ return '<p>'+escapeHtml(l)+'</p>'; }).join('') : '')+
    (arr(v.prompts).length ? '<div class="r98-h">Questions</div>'+v.prompts.map(function(p){ return '<div class="r101-q"><b>'+escapeHtml(p.t)+'</b>'+(p.x ? '<span>'+escapeHtml(p.x)+'</span>' : '')+'</div>'; }).join('') : '')+'</div>';
}
ACTIONS.r101Script = function(){ addSheetOpen('r101Script', r101ScriptSheet); };
ACTIONS.r101Brief = function(){ ui.r101Brief = !ui.r101Brief; renderView(); };
function r101Row(k, v){ return v ? '<div class="r101-r"><span>'+k+'</span><div>'+v+'</div></div>' : ''; }
function r101InfoHtml(P){
  const s = P.s, v = P.v, G = s.guide, c = r101Cli(s), lines = arr(v.script);
  const head = '<div class="r101-ih"><em>'+(G.videos.indexOf(v) + 1)+'</em><div><b>'+escapeHtml(v.title)+'</b><div class="r97-chips">'+[v.section, v.type, v.len, v.rec ? '✓ recorded' : ''].filter(Boolean).map(function(x){ return '<span>'+escapeHtml(x)+'</span>'; }).join('')+'</div></div>'+
    '<button class="r94-lnk" data-action="r101PickOpen">Change</button><button class="r90-x" data-action="r101Clear" aria-label="Not from the doc">&times;</button></div>';
  const script = lines.length || arr(v.prompts).length ? '<button class="r101-scb" data-action="r101Script"><div>'+(lines.length ? lines.slice(0, 2).map(function(l){ return '<p>'+escapeHtml(l)+'</p>'; }).join('') : '<p>'+escapeHtml(v.prompts[0].t)+'</p>')+'</div><span>'+(lines.length ? 'Show the script · '+lines.length+' line'+(lines.length===1 ? '' : 's') : 'Show the questions · '+v.prompts.length)+' &#8250;</span></button>' : '';
  const ex = arr(v.links).concat(v.ref ? [v.ref] : []);
  return '<div class="r101-info">'+head+script+
    r101Row('Client', escapeHtml(G.ov.client || (c ? (c.business || c.name) : '')))+
    r101Row('Audience', escapeHtml(G.ov.audience || ''))+
    r101Row('Service areas', escapeHtml(G.ov.areas || ''))+
    r101Row('Offer · approach', escapeHtml([v.goal, v.tell ? 'Tell them: '+v.tell.replace(/^tell (him|her|them):\s*/i, '') : ''].filter(Boolean).join(' — ')))+
    r101Row('On camera', escapeHtml(v.on || G.ov.on || ''))+
    r101Row('Shots', escapeHtml(arr(v.shots).map(function(x){ return x.t; }).join(' · ')))+
    r101Row('Edit notes', escapeHtml(v.notes || ''))+
    r101Row('Before you roll', escapeHtml(v.before || ''))+
    r101Row('Examples', ex.map(r99Links).join('<br>'))+
    r101Row('Client notes', escapeHtml(c && c.notes ? String(c.notes).slice(0, 400) : ''))+
    '<button class="r94-lnk r101-eb" data-action="r101Brief">'+(ui.r101Brief ? 'Hide the brief Op gets' : 'See / edit the brief Op gets')+'</button></div>';
}
function r101LastHtml(){
  const S = r94S(), j = S.r101Last && r94Job(S.r101Last); if(!j || j.drop) return '';
  const v = r94Ver(j), busy = ['queued', 'planning', 'rendering'].indexOf(j.status) >= 0;
  const top = '<div class="r101-lh"><b>'+escapeHtml(j.title || 'Your edit')+'</b><span>'+escapeHtml(r94CliName(j))+(v ? ' · v'+arr(j.versions).length : '')+'</span></div>';
  if(busy) return '<div class="r101-last">'+top+r101Load(j.stage || R94_STAGE[j.status] || 'Editing')+'</div>';
  if(j.status==='waiting') return '<div class="r101-last">'+top+'<button class="r98-ask" data-action="r95Answer" data-id="'+j.id+'"><i>?</i><div><b>Op has a question</b></div><em>Answer &#8250;</em></button></div>';
  if(!v || !v.video) return j.status==='failed' ? '<div class="r101-last">'+top+'<p class="r101-err">'+escapeHtml(j.err || 'It stopped.')+'</p></div>' : '';
  return '<div class="r101-last">'+top+'<video class="r101-vid" src="'+escapeHtml('file://'+encodeURI(v.video))+'" controls playsinline preload="metadata"></video>'+
    '<div class="r101-la">'+(v.xml ? '<button class="btn btn-sm" data-action="r94Reveal" data-id="'+j.id+'">XML for Premiere</button>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r101ToReview" data-id="'+j.id+'">Review</button></div></div>';
}
ACTIONS.r101ToReview = function(el, e, id){ ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = id; renderView(); };
r94Queue = (function(base){ return function(j){ const r = base.apply(this, arguments); try{ if(j && j.id){ r94S().r101Last = j.id; persist('business'); } }catch(e){} return r; }; })(r94Queue);
r94MakeHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const j = r94S().mk, P = r101Pick();
    // the picker: one good-looking button, not a dropdown
    h = h.replace(/<select class="input r98-from" id="r98From">[\s\S]*?<\/select>/, function(){
      if(P) return r101InfoHtml(P);
      const any = r90Shoots().some(function(s){ return s.guide && s.guide.videos.length; });
      return any ? '<button class="r101-from" data-action="r101PickOpen"><i>&#128196;</i><div><b>From a shoot doc</b><span>Pick a video. Its script and everything about it come in.</span></div><em>&#8250;</em></button>' : '';
    });
    // with a doc video, the brief box is the info box (open it to edit the brief itself)
    if(P && !ui.r101Brief) h = h.replace(/<textarea([^>]*placeholder="The brief)/, '<textarea style="display:none"$1');
    // Op's box looks like Op, and shows the last edit
    h = h.replace('<div class="r94-col r95-chatc"><section class="r94-c', '<div class="r94-col r95-chatc"><section class="r94-c r101-opc');
    h = h.replace('<span class="r94-opt">tell him what you want</span>', '');
    const last = r101LastHtml();
    if(last) h = h.replace(/(<section class="r94-c r101-opc[^"]*">[\s\S]*?<\/div>)/, function(m){ return m+last; });
    return h;
  };
})(r94MakeHtml);
