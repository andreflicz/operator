// ============ ROUND 97 ============
// The shoot guide: one doc per shoot (the template: overview, videos with script + shots + edit notes, interview
// questions, B-roll list, footage reminders) lives in the app instead of Google Drive. Paste it, attach the file, or
// start from the template. Tick shots and B-roll as you get them, mark videos recorded, jot live ideas, and send any
// video to the AI editor with its script and notes as the brief. Same guide on the phone (Content → Shoot).

const R97 = {sel:null, newOpen:false, busy:'', edit:null};
function r97Shoot(){ const L = r90Shoots(); let s = R97.sel && r90Find(R97.sel); if(!s) s = L.find(function(x){ return x.date===todayStr(); }) || L.find(function(x){ return x.date > todayStr(); }) || L[0] || null; if(s) R97.sel = s.id; return s; }
// ---- the template, as text ----
const R97_TEMPLATE = 'Shoot overview\n* Client: [Business name] · [what they do, one line]\n* Audience: [who actually buys from them]\n* Service areas: [areas to call out]\n* Date / location: [date, time] · [address]\n* On camera: [names + roles]\n* Run order: [order of the day]\n\nVideos\nVideo 1: [Title]\n* Type: [scripted / interview / walkthrough / B-roll only / ad / other]\n* Goal: [what it’s for and who it’s for, one line]\n* On camera: [who, or nobody]\n* Length: [target, e.g. 30s]\n* Reference: [link + pacing note, optional]\nScript / transcript:\n[Hook, first 1–2 seconds]\n[Line]\n[CTA + service area]\nShots:\n* [Shot]\n* [Shot]\nEdit notes: [text on screen, captions, music feel, B-roll to cut in, CTA]\n\nInterview questions (optional)\n[Person / role]\n1. [Question]\n2. [Question]\n\nB-roll list\n* ☐ [Shot]\n* ☐ [Shot]\n\nFootage reminders\n* Cinematic B-roll at 60fps.\n* iPhone footage of walkthroughs for ads.\n* Teleprompter scripts: [link]';
const R97_OV = [['client', 'Client'], ['audience', 'Audience'], ['areas', 'Service areas'], ['when', 'Date / location'], ['on', 'On camera'], ['run', 'Run order']];
function r97Strip(s){ return String(s).replace(/^\s*(?:[*•·\-–]|☐|☑|✓|✔|\[[ xX]?\])\s*/, '').replace(/^\s*(?:☐|☑|\[[ xX]?\])\s*/, '').trim(); }
function r97Parse(t){
  const G = {ov:{}, videos:[], interview:[], broll:[], reminders:[], ideas:[]};
  let sec = 'ov', v = null, sub = null, iv = null;
  String(t || '').replace(/\r/g, '').split('\n').forEach(function(raw){
    const l = raw.trim(); if(!l) return; let m;
    if((m = l.match(/^#*\s*video\s*(\d+)\s*[:\-–.]\s*(.*)$/i))){ v = {id:uid(), title:r97Strip(m[2]) || 'Video '+m[1], type:'', goal:'', on:'', len:'', ref:'', script:[], shots:[], notes:'', rec:false}; G.videos.push(v); sec = 'video'; sub = 'meta'; return; }
    if(/^#*\s*shoot overview/i.test(l)){ sec = 'ov'; return; }
    if(/^#*\s*videos?\s*$/i.test(l)) return;
    if(/^#*\s*interview questions/i.test(l)){ sec = 'iv'; v = null; return; }
    if(/^#*\s*b-?roll list/i.test(l)){ sec = 'broll'; v = null; return; }
    if(/^#*\s*footage reminders/i.test(l)){ sec = 'rem'; v = null; return; }
    if(/^#*\s*shoot guide template|^one doc per shoot/i.test(l)) return;
    if(sec==='ov'){ const kv = r97Strip(l).match(/^([^:]{2,30}):\s*(.*)$/); if(kv){ const k = kv[1].toLowerCase(), f = R97_OV.find(function(o){ return o[1].toLowerCase()===k || k.indexOf(o[1].toLowerCase().split(' ')[0]) === 0; }); G.ov[f ? f[0] : k] = kv[2]; } return; }
    if(sec==='video' && v){
      if(/^script\s*(\/\s*transcript)?\s*:?/i.test(l)){ sub = 'script'; const rest = l.replace(/^script\s*(\/\s*transcript)?\s*:?/i, '').trim(); if(rest) v.script.push(rest); return; }
      if(/^shots\s*:?\s*$/i.test(l)){ sub = 'shots'; return; }
      if((m = l.match(/^edit notes\s*:?\s*(.*)$/i))){ v.notes = m[1]; sub = 'notes'; return; }
      if(sub==='meta'){ const kv = r97Strip(l).match(/^(type|goal|on camera|length|reference)\s*:\s*(.*)$/i); if(kv){ v[{type:'type', goal:'goal', 'on camera':'on', length:'len', reference:'ref'}[kv[1].toLowerCase()]] = kv[2]; return; } }
      if(sub==='script'){ v.script.push(l); return; }
      if(sub==='shots'){ v.shots.push({t:r97Strip(l), done:/☑|✓|✔|\[x\]/i.test(l)}); return; }
      if(sub==='notes'){ v.notes += (v.notes ? '\n' : '')+l; return; }
      return;
    }
    if(sec==='iv'){ if(/^\d+[.)]/.test(l) && iv) iv.qs.push({t:r97Strip(l.replace(/^\d+[.)]\s*/, '')), done:false}); else { iv = {who:r97Strip(l).replace(/^\[|\]$/g, ''), qs:[]}; G.interview.push(iv); } return; }
    if(sec==='broll'){ G.broll.push({t:r97Strip(l), done:/☑|✓|✔|\[x\]/i.test(l)}); return; }
    if(sec==='rem'){ G.reminders.push(r97Strip(l)); return; }
  });
  return G;
}
function r97Text(G){
  const o = [];
  o.push('Shoot overview'); R97_OV.forEach(function(k){ if(G.ov[k[0]]) o.push('* '+k[1]+': '+G.ov[k[0]]); });
  o.push('', 'Videos');
  G.videos.forEach(function(v, i){ o.push('Video '+(i + 1)+': '+v.title); [['Type', 'type'], ['Goal', 'goal'], ['On camera', 'on'], ['Length', 'len'], ['Reference', 'ref']].forEach(function(k){ if(v[k[1]]) o.push('* '+k[0]+': '+v[k[1]]); });
    o.push('Script / transcript:'); v.script.forEach(function(l){ o.push(l); }); o.push('Shots:'); v.shots.forEach(function(s){ o.push('* '+s.t); }); o.push('Edit notes: '+(v.notes || ''), ''); });
  if(G.interview.length){ o.push('Interview questions'); G.interview.forEach(function(p){ o.push(p.who); p.qs.forEach(function(q, i){ o.push((i + 1)+'. '+q.t); }); }); o.push(''); }
  if(G.broll.length){ o.push('B-roll list'); G.broll.forEach(function(b){ o.push('* '+(b.done ? '☑ ' : '☐ ')+b.t); }); o.push(''); }
  if(G.reminders.length){ o.push('Footage reminders'); G.reminders.forEach(function(r){ o.push('* '+r); }); }
  return o.join('\n');
}
// re-reading keeps what you already ticked, recorded and noted
function r97Merge(old, G){
  if(!old) return G;
  const done = {}; old.videos.forEach(function(v){ v.shots.forEach(function(s){ if(s.done) done[v.title+'|'+s.t] = 1; }); });
  G.videos.forEach(function(v){ const o = old.videos.find(function(x){ return x.title===v.title; }); if(o){ v.id = o.id; v.rec = o.rec; v.r90Id = o.r90Id; v.job = o.job; } v.shots.forEach(function(s){ if(done[v.title+'|'+s.t]) s.done = true; }); });
  const bd = {}; old.broll.forEach(function(b){ if(b.done) bd[b.t] = 1; }); G.broll.forEach(function(b){ if(bd[b.t]) b.done = true; });
  G.ideas = arr(old.ideas);
  return G;
}
// the shoot's planned videos follow the guide (so "recorded" is the same tick on Mac, phone and the edit queue)
function r97Kind(type){ type = String(type || '').toLowerCase(); return /interview|testimon/.test(type) ? 'testi' : /walk/.test(type) ? 'walk' : /b-?roll/.test(type) ? 'broll' : /script|ad\b/.test(type) ? 'script' : 'other'; }
function r97Sync(s){
  const G = s.guide; if(!G) return;
  G.videos.forEach(function(gv){
    let v = gv.r90Id && arr(s.videos).find(function(x){ return x.id===gv.r90Id; });
    if(!v) v = arr(s.videos).find(function(x){ return x.title===gv.title; });
    if(!v) v = r90Add(s, {title:gv.title, kind:r97Kind(gv.type), planned:true, note:gv.goal});
    gv.r90Id = v.id; gv.rec = !!v.rec;
  });
}
async function r97Import(s, text, pdf){
  let G = r97Parse(text);
  if(!G.videos.length && (pdf || String(text || '').trim().length > 40)){
    // not in the template's shape: Op rewrites it into the template, then it's read the same way
    R97.busy = 'Reading the doc…'; renderView();
    try{
      const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
      const content = [{type:'text', text:'Rewrite this shoot document into exactly this template (same headings and labels, plain text, one "Video N: Title" block per video, keep every script line and shot). Answer with the filled template only.\n\nTEMPLATE:\n'+R97_TEMPLATE+(text ? '\n\nTHE DOCUMENT:\n'+String(text).slice(0, 60000) : '')}];
      if(pdf) content.push({type:'document', source:{type:'base64', media_type:'application/pdf', data:pdf}});
      const res = await aiCall({model:model, max_tokens:6000, messages:[{role:'user', content:content}]});
      if(res && res.ok){ const t = arr(res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n'); G = r97Parse(t); }
    }catch(e){}
    R97.busy = '';
  }
  if(!G.videos.length && !Object.keys(G.ov).length){ showToast('I couldn’t read a shoot guide out of that.', {icon:'&#9888;&#65039;'}); renderView(); return false; }
  s.guide = r97Merge(s.guide, G); s.guide.at = Date.now(); r97Sync(s); r90Save(); return true;
}
// ---- the screen: Content → Shoot ----
function r97Tick(c, done){ return '<button class="r97-ck'+(done ? ' on' : '')+'" data-action="r97Tick" data-id="'+c+'">'+(done ? '&#10003;' : '')+'</button>'; }
function r97GuideHtml(s){
  const G = s.guide, sid = s.id;
  const ov = R97_OV.filter(function(k){ return G.ov[k[0]]; }).map(function(k){ return '<div class="r97-ov"><span>'+k[1]+'</span><b>'+escapeHtml(G.ov[k[0]])+'</b></div>'; }).join('');
  const vids = G.videos.map(function(v, i){
    const nShots = v.shots.length, nDone = v.shots.filter(function(x){ return x.done; }).length, job = v.job && r94Job(v.job);
    const chips = [v.type, v.len, v.on].filter(Boolean).map(function(x){ return '<span>'+escapeHtml(x)+'</span>'; }).join('');
    return '<section class="r94-c r97-v'+(v.rec ? ' is-rec' : '')+'"><div class="r97-vh"><em>'+(i + 1)+'</em><div class="r97-vt"><h3>'+escapeHtml(v.title)+'</h3><div class="r97-chips">'+chips+'</div></div>'+
      '<button class="r97-rec'+(v.rec ? ' on' : '')+'" data-action="r97Rec" data-id="'+sid+'|'+v.id+'">'+(v.rec ? '&#10003; Recorded' : 'Recorded?')+'</button></div>'+
      (v.goal ? '<p class="r97-goal">'+escapeHtml(v.goal)+'</p>' : '')+
      (v.script.length ? '<div class="r97-sc">'+v.script.map(function(l){ return '<p>'+escapeHtml(l)+'</p>'; }).join('')+'</div>' : '')+
      (nShots ? '<div class="r97-h4">Shots <small>'+nDone+'/'+nShots+'</small></div>'+v.shots.map(function(x, k){ return '<div class="r97-li'+(x.done ? ' is-done' : '')+'">'+r97Tick(sid+'|v|'+v.id+'|'+k, x.done)+'<span>'+escapeHtml(x.t)+'</span></div>'; }).join('') : '')+
      (v.notes ? '<div class="r97-h4">Edit notes</div><p class="r97-n">'+escapeHtml(v.notes)+'</p>' : '')+
      (v.ref ? '<p class="r97-ref">&#127902;&#65039; '+escapeHtml(v.ref)+'</p>' : '')+
      '<div class="r97-vf">'+(job ? '<span class="r97-job">&#10024; '+escapeHtml(job.status==='review' ? 'Ready to review' : job.status==='done' ? 'Done' : (job.stage || R94_STAGE[job.status] || job.status))+'</span>' : '')+'<span class="r91-sp"></span>'+
      '<button class="btn btn-sm'+(job ? ' btn-ghost' : ' btn-primary')+'" data-action="r97Edit" data-id="'+sid+'|'+v.id+'">'+(job ? 'Edit again' : '&#10024; Edit with Op')+'</button></div></section>';
  }).join('');
  const side = [];
  if(G.broll.length) side.push('<section class="r94-c"><div class="r97-h4">B-roll <small>'+G.broll.filter(function(b){ return b.done; }).length+'/'+G.broll.length+'</small></div>'+G.broll.map(function(b, k){ return '<div class="r97-li'+(b.done ? ' is-done' : '')+'">'+r97Tick(sid+'|b|'+k, b.done)+'<span>'+escapeHtml(b.t)+'</span></div>'; }).join('')+'</section>');
  if(G.interview.length) side.push('<section class="r94-c"><div class="r97-h4">Interview</div>'+G.interview.map(function(p, pi){ return '<div class="r97-who">'+escapeHtml(p.who)+'</div>'+p.qs.map(function(q, k){ return '<div class="r97-li'+(q.done ? ' is-done' : '')+'">'+r97Tick(sid+'|q|'+pi+'|'+k, q.done)+'<span>'+escapeHtml(q.t)+'</span></div>'; }).join(''); }).join('')+'</section>');
  side.push('<section class="r94-c"><div class="r97-h4">Live ideas</div>'+arr(G.ideas).map(function(x, k){ return '<div class="r97-idea"><span>'+escapeHtml(x.t)+'</span><small>'+escapeHtml(r90Time(x.at))+'</small><button class="r90-x" data-action="r97IdeaDel" data-id="'+sid+'|'+k+'" aria-label="Remove">&times;</button></div>'; }).join('')+
    '<div class="r97-in"><input class="input" id="r97Idea" placeholder="A video idea, a note for the edit…"><button class="btn btn-sm" data-action="r97Idea" data-id="'+sid+'">Add</button></div></section>');
  if(G.reminders.length) side.push('<section class="r94-c r97-rem"><div class="r97-h4">Footage reminders</div>'+G.reminders.map(function(r){ return '<p>'+escapeHtml(r)+'</p>'; }).join('')+'</section>');
  return (ov ? '<section class="r94-c r97-ovs">'+ov+'</section>' : '')+'<div class="r97-g"><div class="r94-col">'+vids+'</div><div class="r94-col">'+side.join('')+'</div></div>';
}
function r97Html(){
  const L = r90Shoots(), s = r97Shoot(), cl = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); });
  const chips = L.filter(function(x){ return x.date >= addDays(todayStr(), -14); }).slice(0, 10).map(function(x){ return '<button class="'+(s && x.id===s.id ? 'is-on' : '')+'" data-action="r97Pick" data-id="'+x.id+'"><b>'+escapeHtml(r90CliName(x.clientId))+'</b><span>'+escapeHtml(x.date===todayStr() ? 'Today' : fmtDateShort(x.date))+'</span></button>'; }).join('');
  const nw = R97.newOpen ? '<div class="r97-new"><select class="input" id="r97NC">'+cl.map(function(c){ return '<option value="'+escapeHtml(c.id)+'">'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select><input class="input" type="date" id="r97ND" value="'+todayStr()+'"><button class="btn btn-primary btn-sm" data-action="r97Create">Create</button></div>' : '';
  let body;
  if(!s) body = '<div class="r94-empty"><b>No shoots yet.</b><span>Make one, then add its shoot doc.</span></div>';
  else if(!s.guide) body = '<section class="r94-c r97-imp"><div class="r94-sh"><h3>The shoot doc</h3><span class="r94-opt">'+escapeHtml(r90CliName(s.clientId))+' · '+escapeHtml(s.date===todayStr() ? 'Today' : fmtDateShort(s.date))+'</span></div>'+
    '<textarea class="input" id="r97Paste" rows="10" placeholder="Paste the shoot doc here (from Google Docs: select all, copy, paste)"></textarea>'+
    '<div class="r94-att"><button class="btn btn-primary btn-sm" data-action="r97Read" data-id="'+s.id+'"'+(R97.busy ? ' disabled' : '')+'>'+(R97.busy ? escapeHtml(R97.busy) : 'Use this')+'</button><button class="r94-lnk" data-action="r97File" data-id="'+s.id+'">&#128196; Attach the file (PDF, Word)</button><button class="r94-lnk" data-action="r97Blank" data-id="'+s.id+'">&#10024; Start from the template</button></div></section>';
  else body = '<div class="r97-hd"><h2>'+escapeHtml(r90CliName(s.clientId))+'</h2><span>'+escapeHtml(s.date===todayStr() ? 'Today' : fmtDateShort(s.date))+' · '+s.guide.videos.filter(function(v){ return v.rec; }).length+'/'+s.guide.videos.length+' recorded</span><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r97EditText" data-id="'+s.id+'">Edit the doc</button></div>'+r97GuideHtml(s);
  return '<div class="r97"><div class="r97-top"><div class="r97-shoots">'+chips+'</div><button class="btn btn-sm" data-action="r97New">'+(R97.newOpen ? 'Cancel' : '+ New shoot')+'</button></div>'+nw+body+
    '<details class="r97-all"><summary>All shoots and the edit queue</summary>'+r90TabHtml()+'</details></div>';
}
r95cHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(r95cTab()!=='shoot') return h;
    const cut = r60Cut(h, '<div class="tab-panel r95c-p" data-key="content-shoot">');
    return cut ? h.replace(cut.html, function(){ return '<div class="tab-panel r95c-p" data-key="content-shoot">'+r97Html()+'</div>'; }) : h;
  };
})(r95cHtml);
ACTIONS.r97Pick = function(el, e, id){ R97.sel = id; renderView(); };
ACTIONS.r97New = function(){ R97.newOpen = !R97.newOpen; renderView(); };
ACTIONS.r97Create = function(){ const c = document.getElementById('r97NC'), d = document.getElementById('r97ND'); const s = r90Shoot(c ? c.value : null, d && d.value ? d.value : todayStr(), true); R97.sel = s.id; R97.newOpen = false; r90Save(); };
ACTIONS.r97Read = async function(el, e, id){ const s = r90Find(id), t = document.getElementById('r97Paste'); if(!s || !t || !t.value.trim()) return; if(await r97Import(s, t.value)) showToast('The shoot guide is ready.', {icon:'&#127916;'}); renderView(); };
ACTIONS.r97File = async function(el, e, id){ const s = r90Find(id), A = window.operatorApp; if(!s || !A || !A.edPickDoc) return; const r = await A.edPickDoc(); if(!r) return; if(r.error){ showToast('Couldn’t read '+r.name+': '+r.error, {icon:'&#9888;&#65039;'}); return; } if(await r97Import(s, r.text || '', r.pdf || null)) showToast('The shoot guide is ready.', {icon:'&#127916;'}); renderView(); };
ACTIONS.r97Blank = function(el, e, id){ const s = r90Find(id); if(!s) return; ui.r97Txt = {id:id, text:R97_TEMPLATE.replace('[Business name]', r90CliName(s.clientId))}; addSheetOpen('r97Txt', r97TxtHtml); };
ACTIONS.r97EditText = function(el, e, id){ const s = r90Find(id); if(!s || !s.guide) return; ui.r97Txt = {id:id, text:r97Text(s.guide)}; addSheetOpen('r97Txt', r97TxtHtml); };
function r97TxtHtml(){ const T = ui.r97Txt || {}; return asHead('&#128221;', 'The shoot doc')+'<div class="r94-ps"><textarea class="input r97-ta" id="r97Ta" rows="22">'+escapeHtml(T.text || '')+'</textarea></div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r97TxtSave">Save</button></div>'; }
ACTIONS.r97TxtSave = async function(){ const T = ui.r97Txt, s = T && r90Find(T.id), t = document.getElementById('r97Ta'); if(!s || !t) return; if(await r97Import(s, t.value)){ addSheetClose('r97Txt'); renderView(); } };
function r97Find(sid, vid){ const s = r90Find(sid); const v = s && s.guide && s.guide.videos.find(function(x){ return x.id===vid; }); return {s:s, v:v}; }
function r97DoTick(key){
  const p = String(key).split('|'), s = r90Find(p[0]); if(!s || !s.guide) return false; const G = s.guide;
  if(p[1]==='v'){ const v = G.videos.find(function(x){ return x.id===p[2]; }), x = v && v.shots[Number(p[3])]; if(x) x.done = !x.done; }
  if(p[1]==='b'){ const x = G.broll[Number(p[2])]; if(x) x.done = !x.done; }
  if(p[1]==='q'){ const w = G.interview[Number(p[2])], x = w && w.qs[Number(p[3])]; if(x) x.done = !x.done; }
  persist('business'); return true;
}
ACTIONS.r97Tick = function(el, e, id){ if(r97DoTick(id)){ playTick(); renderView(); } };
function r97DoRec(sid, vid){ const F = r97Find(sid, vid); if(!F.v) return false; r97Sync(F.s); const v = arr(F.s.videos).find(function(x){ return x.id===F.v.r90Id; }); if(v){ v.rec = v.rec ? null : Date.now(); F.v.rec = !!v.rec; } persist('business'); return true; }
ACTIONS.r97Rec = function(el, e, id){ const p = String(id).split('|'); if(r97DoRec(p[0], p[1])){ playTick(); renderView(); } };
function r97DoIdea(sid, t){ const s = r90Find(sid); t = String(t || '').trim(); if(!s || !t) return false; if(!s.guide) s.guide = {ov:{}, videos:[], interview:[], broll:[], reminders:[], ideas:[]}; s.guide.ideas = arr(s.guide.ideas); s.guide.ideas.push({t:t.slice(0, 500), at:Date.now()}); persist('business'); return true; }
ACTIONS.r97Idea = function(el, e, id){ const i = document.getElementById('r97Idea'); if(r97DoIdea(id, i && i.value)){ i.value = ''; renderView(); } };
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.id==='r97Idea'){ const b = document.querySelector('[data-action="r97Idea"]'); if(b) ACTIONS.r97Idea(b, e, b.getAttribute('data-id')); } });
ACTIONS.r97IdeaDel = function(el, e, id){ const p = String(id).split('|'), s = r90Find(p[0]); if(s && s.guide){ s.guide.ideas.splice(Number(p[1]), 1); persist('business'); renderView(); } };
// send a video to the AI editor: its script + notes are the brief; it finds the footage for this client + day itself
function r97DoEdit(sid, vid){
  const F = r97Find(sid, vid); if(!F.v) return null; const s = F.s, v = F.v, S = r94S();
  const c = arr(state.business.clients).find(function(x){ return x.id===s.clientId; });
  const len = Number(String(v.len || '').match(/\d+/)) || 30, G = s.guide;
  const brief = [v.title, v.type ? 'Type: '+v.type : '', v.goal ? 'Goal: '+v.goal : '', v.on ? 'On camera: '+v.on : '', v.ref ? 'Reference: '+v.ref : '',
    v.script.length ? 'Script / transcript:\n'+v.script.join('\n') : '', v.shots.length ? 'Shots: '+v.shots.map(function(x){ return x.t; }).join('; ') : '', v.notes ? 'Edit notes: '+v.notes : '',
    G.ov.client ? 'Client: '+G.ov.client : '', G.ov.audience ? 'Audience: '+G.ov.audience : '', G.ov.areas ? 'Service areas: '+G.ov.areas : ''].filter(Boolean).join('\n');
  const j = r94NewJob({clientId:s.clientId || '', niche:r93ClientNiche(c), len:Math.min(180, Math.max(5, len)), title:v.title, brief:brief, find:(c ? (c.business || c.name)+' ' : '')+s.date, shootId:s.id});
  S.jobs.push(j); j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; j.queuedAt = Date.now(); v.job = j.id;
  persist('business'); setTimeout(r94Work, 50); return j;
}
ACTIONS.r97Edit = function(el, e, id){ const p = String(id).split('|'), j = r97DoEdit(p[0], p[1]); if(j){ playTick(); showToast('Op’s on it: “'+j.title+'”. Watch it in Studio.', {icon:'&#10024;'}); renderView(); } };

// ---- the phone: the same guide in Content → Shoot ----
r90PhoneShoot = (function(base){
  return function(s){
    const o = base.apply(this, arguments); if(!o || !s || !s.guide) return o;
    const G = s.guide;
    o.guide = {ov:R97_OV.filter(function(k){ return G.ov[k[0]]; }).map(function(k){ return {k:k[1], v:G.ov[k[0]]}; }),
      videos:G.videos.map(function(v){ const job = v.job && r94Job(v.job); return {id:v.id, title:v.title, type:v.type, len:v.len, on:v.on, goal:v.goal, script:v.script, notes:v.notes, rec:!!v.rec, shots:v.shots, job:job ? (job.status==='review' ? 'Ready to review' : job.status==='done' ? 'Done' : job.status==='waiting' ? 'Op has a question' : job.status==='failed' ? 'Try again' : 'Editing…') : ''}; }),
      broll:G.broll, interview:G.interview, reminders:G.reminders, ideas:arr(G.ideas).map(function(x){ return {t:x.t, at:r90Time(x.at)}; })};
    return o;
  };
})(r90PhoneShoot);
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    if(name==='guideTick'){ r97DoTick(a.key); return r90PhoneHub({shootId:String(a.key).split('|')[0]}); }
    if(name==='guideRec'){ r97DoRec(a.shootId, a.vid); return r90PhoneHub({shootId:a.shootId}); }
    if(name==='guideIdea'){ r97DoIdea(a.shootId, a.text); return r90PhoneHub({shootId:a.shootId}); }
    if(name==='guideEdit'){ const j = r97DoEdit(a.shootId, a.vid); const h = r90PhoneHub({shootId:a.shootId}); h.queued = j ? j.title : ''; return h; }
    if(name==='guideRead'){ const s = r90Find(a.shootId); if(!s) return {ok:false}; return r97Import(s, String(a.text || '')).then(function(){ return r90PhoneHub({shootId:a.shootId}); }); }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);

// ---- "Get the editing engine" says what it is ----
afterRenderHooks.push(function(){ document.querySelectorAll('[data-action="r91GetEngine"]').forEach(function(b){ if(!b.disabled && /Get the editing engine/.test(b.textContent)){ b.textContent = 'Set up the editor (one-time download)'; b.title = 'Downloads ffmpeg, the free tool that cuts and renders video on this Mac (about 80 MB, once).'; } }); });

// ---- fix: Content never asked the Mac whether the editor (ffmpeg) is installed, so "unknown" showed the download button ----
r95ToolsHtml = (function(base){
  return function(){
    if(R91.ready==null){ r91Check(); const was = R91.getting; R91.ready = true; const h = base.apply(this, arguments); R91.ready = null; R91.getting = was; return h; }
    return base.apply(this, arguments);
  };
})(r95ToolsHtml);

// ---- the routine on the calendar: every piece its own colour + icon, Workout on the day, Workout a real row ----
const R97_RK = {breakfast:{c:'#ffd166', i:'&#127859;'}, lunch:{c:'#7ee08a', i:'&#129367;'}, dinner:{c:'#ff8f6b', i:'&#127837;'}, workout:{c:'#6bc5ff', i:'&#127947;&#65039;'}};
Object.keys(R97_RK).forEach(function(k){ R85_KINDS[k] = R97_RK[k]; });
r85DayBlocks = (function(base){
  return function(date){
    const L = base.apply(this, arguments);
    L.forEach(function(b){ if(b.src==='meal' && R97_RK[b.id]) b.k = b.id; });
    const o = r96Workout(), dow = Number(r85Dow(date)), s = r85Min(o.time);
    if(o.on && s!=null && arr(o.days).map(Number).indexOf(dow) >= 0) L.push({k:'workout', title:'Workout', s:s, e:s + (Number(o.min) || 60), src:'workout', id:'workout'});
    return L.sort(function(a, b){ return a.s - b.s || b.e - a.e; });
  };
})(r85DayBlocks);
cxAlarmsBodyHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments).replace(/<button class="r96-cx"[\s\S]*?<\/button>/, '');
    const o = r96Workout();
    const row = '<div class="cx-al is-other r87-al r97-wk'+(o.on ? '' : ' is-off')+'"><span class="cx-al-i">&#127947;&#65039;</span><button class="cx-al-main" data-action="openAlarmSheet"><small>Workout</small><b>'+escapeHtml(fmt12Hour(o.time))+'</b><span>'+escapeHtml(r96DaysLabel(o.days))+'</span></button>'+
      cxSwitch(o.on, 'r97WorkOn', 'Workout')+'</div>';
    // each row wears its own colour
    h = h.replace(/<div class="cx-al is-other r87-al([^"]*)"><span class="cx-al-i">[\s\S]*?data-id="(breakfast|lunch|dinner)"/g, function(m, cls, id){ return m.replace('<div class="cx-al', '<div style="--rc:'+R97_RK[id].c+'" class="cx-al r97-rc'); });
    return h.replace(/<\/div>$/, function(){ return row.replace('<div class="cx-al', '<div style="--rc:'+R97_RK.workout.c+'" class="cx-al r97-rc')+'</div>'; });
  };
})(cxAlarmsBodyHtml);
ACTIONS.r97WorkOn = function(){ const o = r96Workout(); o.on = !o.on; persist('focus'); playTick(); renderView(); };
