// Round 131 (4.62.0): every client has a brain, a chat and scripts; Scripts → Shoot → Studio → Post are one line.
// He asked (Dec 25, in the chat): "I want to be able to make scripts in the app, each client gets its own brain / chat / etc,
// not re-doing videos we have in the past, and understanding the client fully for all their needs… start refining the shoot
// page, and make all parts of the app connected."
//  1) Content → Scripts (first tab). Pick a client: what Op knows about them (he can edit it; "Learn from the app" writes it
//     from their plan, shoot docs, videos, rules and captions; things said in their chat are added), their scripts with where
//     each one stands (draft → on a shoot → filmed → in Studio → made → posted), and the client's own chat with Op.
//  2) Op writes scripts in that chat (or "Write 5 new"): they land in the list, never a repeat of a script or video the
//     client already has. A script goes onto a shoot day with one button and is then a normal Shoot video (teleprompter,
//     Recorded, Edit it).
//  3) The client's brain goes everywhere: the editor, captions, Autopilot and the main Op chat when he names the client.

const R131 = {ed:null, learn:{}};
function r131S(){ const S = r94S(); if(!S.r131 || typeof S.r131!=='object') S.r131 = {cli:{}, tab:''}; S.r131.cli = S.r131.cli && typeof S.r131.cli==='object' ? S.r131.cli : {}; return S.r131; }
function r131C(cid){ const S = r131S(), c = S.cli[cid] = S.cli[cid] || {}; if(typeof c.brain!=='string') c.brain = ''; c.facts = arr(c.facts); c.scripts = arr(c.scripts); return c; }
function r131Name(cid){ const c = r126Cli(cid); return c ? r126CliLabel(c) : 'Client'; }
// what Op knows about a client, for anything that writes or edits for them
function r131Brain(cid, max){
  if(!cid) return ''; const S = r131S().cli[cid]; if(!S) return ''; const f = arr(S.facts).slice(-25).map(function(x){ return '- '+x.t; }).join('\n');
  const t = String(S.brain || '').trim()+(f ? (S.brain ? '\n' : '')+'Said since:\n'+f : ''); return max && t.length > max ? t.slice(0, max)+'…' : t;
}
window.r131Brain = r131Brain;
// (a client's chat lives with the client, not among Studio's Op threads)
function r131Thread(cid){
  const S = r131S(), id = 'thc'+cid; S.th = S.th && typeof S.th==='object' ? S.th : {};
  if(!S.th[cid]){ const L = r108Ths(), k = L.findIndex(function(x){ return x.id===id; }); S.th[cid] = k >= 0 ? L.splice(k, 1)[0] : r94NewJob({id:id, status:'main', title:r131Name(cid)}); }
  const t = S.th[cid]; t.id = id; t.status = 'main'; t.r131Cli = cid; t.title = r131Name(cid); t.chat = arr(t.chat); return t;
}
r94Job = (function(base){ return function(id){ if(/^thc/.test(String(id))){ const cid = String(id).slice(3); if(r126Cli(cid)) return r131Thread(cid); } return base.apply(this, arguments); }; })(r94Job);
// every script of a client: drafts here, and the videos on their shoot days
function r131Rows(cid){
  const out = [], C = r131C(cid);
  C.scripts.forEach(function(x){ if(!x.sv) out.push({src:'draft', id:x.id, title:x.title, type:x.type || '', len:x.len || '', lines:arr(x.script).length, st:'draft', label:'Draft', at:x.at || 0}); });
  r90Shoots().filter(function(s){ return (s.clientId || '')===cid && s.guide; }).forEach(function(s){ arr(s.guide.videos).forEach(function(v){
    // (the video made from it: the one Shoot linked, or any Studio video started from this script)
    const rank = function(q){ return q.postedAt ? 3 : q.status==='done' ? 2 : 1; }, linked = r94S().jobs.filter(function(q){ return !q.drop && (q.id===v.job || (q.shootId===s.id && q.r98Vid===v.id)); }).sort(function(a, b){ return rank(b) - rank(a); });
    const j = linked[0] || null, live = !!j; let st = 'shoot', label = 'On the '+fmtDateShort(s.date)+' shoot';
    if(live && j.postedAt){ st = 'posted'; label = 'Posted'; } else if(live && j.status==='done'){ st = 'made'; label = 'Made'; } else if(live){ st = 'studio'; label = j.status==='review' ? 'To review' : 'In Studio'; } else if(v.rec){ st = 'filmed'; label = 'Filmed'; }
    out.push({src:'shoot', id:v.id, sid:s.id, title:v.title, type:v.type || '', len:v.len || '', lines:arr(v.script).length, st:st, label:label, at:new Date(s.date+'T12:00:00').getTime(), job:live ? j.id : ''}); }); });
  const ord = {draft:0, shoot:1, filmed:2, studio:3, made:4, posted:5};
  // (the same doc read into two shoot days shows once: the copy that got furthest)
  const best = {}; out.forEach(function(r){ const k = r.title.toLowerCase().trim(), b = best[k]; if(!b || ord[r.st] > ord[b.st] || (ord[r.st]===ord[b.st] && r.at > b.at)) best[k] = r; });
  return out.filter(function(r){ return best[r.title.toLowerCase().trim()]===r; }).sort(function(a, b){ return ord[a.st] - ord[b.st] || b.at - a.at; });
}
// every idea the client already has, so nothing is written or made twice
function r131Known(cid){
  const seen = {}, out = [], add = function(t){ t = String(t || '').trim(); const k = t.toLowerCase(); if(t && !seen[k]){ seen[k] = 1; out.push(t); } };
  r131Rows(cid).forEach(function(r){ add(r.title); }); r94S().jobs.forEach(function(j){ if(!j.drop && j.clientId===cid && !j.r129Name) add(j.title); }); return out;
}
function r131Stat(cid){ const R = r131Rows(cid), n = function(k){ return R.filter(function(r){ return k.indexOf(r.st) >= 0; }).length; }; return {all:R.length, draft:n(['draft']), shoot:n(['shoot']), filmed:n(['filmed']), studio:n(['studio']), made:n(['made', 'posted']), posted:n(['posted'])}; }

// ================= Op's tools =================
OP_TOOLS.push({name:'client_scripts', description:'Save video scripts you wrote for a client to that client’s script list (Content → Scripts). Use it every time you write a script: never paste whole scripts in the chat.', input_schema:{type:'object', properties:{client:{type:'string', description:'the client’s name (leave out inside that client’s own chat)'}, scripts:{type:'array', items:{type:'object', properties:{title:{type:'string'}, type:{type:'string', description:'ad, organic, interview, b-roll, voice over…'}, len:{type:'string', description:'like “30 seconds”'}, goal:{type:'string'}, on:{type:'string', description:'who is on camera'}, script:{type:'array', items:{type:'string'}, description:'the spoken lines, one per item, the hook first'}, shots:{type:'array', items:{type:'string'}, description:'shots / B-roll to film for it'}, notes:{type:'string', description:'edit notes'}}, required:['title', 'script']}}}, required:['scripts']}});
OP_TOOLS.push({name:'client_remember', description:'Keep a lasting fact about a client (who they are, their customers, offers, what they like or refuse, how they talk, what worked). It goes into that client’s brain and is used by scripts, captions and the editor.', input_schema:{type:'object', properties:{client:{type:'string'}, fact:{type:'string'}}, required:['fact']}});
if(typeof R108_NAMES==='object') Object.assign(R108_NAMES, {client_scripts:'Saving the scripts', client_remember:'Remembering it for this client'});
function r131CidOf(x){ if(x && x.client){ const c = r126CliOf(x.client); const id = c && (c.id || c); if(id && r126Cli(id)) return id; } return (R108.cur && R108.cur.r131Cli) || ''; }
function r131AddScripts(cid, L){
  const C = r131C(cid), known = r131Known(cid).map(function(t){ return t.toLowerCase(); }), got = [], dup = [];
  arr(L).slice(0, 12).forEach(function(x){
    const title = String(x && x.title || '').trim().slice(0, 90), lines = arr(x && x.script).map(function(l){ return String(l).trim(); }).filter(Boolean).slice(0, 60); if(!title || !lines.length) return;
    if(known.indexOf(title.toLowerCase()) >= 0){ dup.push(title); return; }
    C.scripts.push({id:uid(), title:title, type:String(x.type || '').slice(0, 30), len:String(x.len || '').slice(0, 30), goal:String(x.goal || '').slice(0, 300), on:String(x.on || '').slice(0, 120), script:lines, shots:arr(x.shots).map(function(s){ return String(s).trim(); }).filter(Boolean).slice(0, 30), notes:String(x.notes || '').slice(0, 600), at:Date.now(), by:'op'});
    known.push(title.toLowerCase()); got.push(title);
  });
  if(got.length) persist('business'); return {got:got, dup:dup};
}
opRunTool = (function(base){ return function(name, x){
  x = x || {};
  if(name==='client_scripts'){ const cid = r131CidOf(x); if(!cid) return 'Which client? Give the client’s name.'; const r = r131AddScripts(cid, x.scripts); try{ renderView(); }catch(e){}
    return (r.got.length ? 'Saved to '+r131Name(cid)+'’s scripts: '+r.got.join('; ')+'.' : 'Nothing saved.')+(r.dup.length ? ' Not saved, they already have these: '+r.dup.join('; ')+'. Write something different.' : '')+' Tell him the titles with one line each; the full scripts are in Content → Scripts.'; }
  if(name==='client_remember'){ const cid = r131CidOf(x), f = String(x.fact || '').trim().slice(0, 400); if(!cid) return 'Which client? Give the client’s name.'; if(!f) return 'Nothing to keep.'; const C = r131C(cid); if(!C.facts.some(function(q){ return q.t===f; })){ C.facts.push({t:f, at:Date.now()}); C.facts = C.facts.slice(-60); persist('business'); try{ renderView(); }catch(e){} } return 'Kept for '+r131Name(cid)+'.'; }
  return base.apply(this, arguments);
}; })(opRunTool);
function r131Room(cid){
  const c = r126Cli(cid), nm = r131Name(cid), R = r131Rows(cid), brain = r131Brain(cid, 5000), K = r103Kit(cid), made = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.title && !j.r129Name; });
  let plan = ''; try{ plan = arr(String(r128Clients()).split('\n')).find(function(l){ return l.indexOf('- '+nm+':')===0; }) || ''; }catch(e){}
  return '\n\n# This is '+nm+'’s room\nIn this thread you are '+nm+'’s content strategist and script writer. Everything here is about them and nobody else.\n'+
    (brain ? 'What you know about them:\n'+brain+'\n' : 'You know very little about them yet: ask him the few things that matter (what they sell, who buys, where, what makes them different, how they talk), and keep each answer with client_remember.\n')+
    (plan ? 'This month: '+plan.replace(/^- /, '')+'\n' : '')+(K.dir ? 'Their footage: '+K.dir+'\n' : '')+(K.capStyle ? 'How their captions should sound: '+K.capStyle+'\n' : '')+
    (R.length ? 'Their scripts so far (title · where it stands):\n'+R.slice(0, 80).map(function(r){ return '- '+r.title+' · '+r.label; }).join('\n')+'\n' : '')+
    (made.length ? 'Videos made for them: '+made.slice(-60).map(function(j){ return j.title; }).join('; ')+'\n' : '')+
    'How to work here:\n- A script goes through client_scripts (he reads them in the list next to this chat, puts them on a shoot day and films them). In the chat, give only each title and one line on why it will work.\n'+
    '- Never write an idea, a hook or a title they already have (the lists above). If he asks for more, go somewhere new: another offer, objection, story, customer, season or format.\n'+
    '- Write the way a person talks to a camera: the hook in the first two seconds, short spoken lines, one idea per video, a clear ask at the end. 20 to 45 seconds unless he says. List the shots or B-roll each one needs.\n'+
    '- When he tells you something lasting about them (customers, offers, tone, what they liked or hated), keep it with client_remember without being asked.\n'+
    '- A video to make now from footage they already have → video_chat with video "new", and say it is for '+nm+'.';
}
r108Sys = (function(base){ return function(j){
  const s = base.apply(this, arguments); if(typeof s!=='string' || !j) return s;
  if(j.r131Cli && r126Cli(j.r131Cli)) return s+r131Room(j.r131Cli);
  // the main chat: when he names a client, Op has that client's brain in front of it
  let x = ''; try{ const me = arr(j.chat).filter(function(m){ return m.who==='me'; }).slice(-1)[0], c = me && r126CliOf(me.text), id = c && (c.id || c), b = id && r131Brain(id, 1500); if(b) x = '\n\n# What you know about '+r131Name(id)+'\n'+b+'\n(Scripts for a client: client_scripts with their name. A lasting fact about them: client_remember.)'; }catch(e){}
  return s+x;
}; })(r108Sys);
r111Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); if(typeof s!=='string' || !j || !j.clientId) return s; let b = ''; try{ b = r131Brain(j.clientId, 2000); }catch(e){} return b ? s+'\n\n# About '+r94CliName(j)+' (what Op knows; let it steer what you show, the words on screen and the caption)\n'+b : s; }; })(r111Sys);

// ================= learn a client from what the app already has =================
function r131Source(cid){
  const c = r126Cli(cid) || {}, K = r103Kit(cid), o = [];
  o.push('Name: '+r131Name(cid)+(c.name && c.business && c.name!==c.business ? ' (contact: '+c.name+')' : '')); const ni = r93ClientNiche(c); if(ni) o.push('Trade: '+r93NicheName(ni));
  ['industry', 'location', 'city', 'website', 'instagram', 'notes', 'about', 'goal', 'goals'].forEach(function(k){ if(typeof c[k]==='string' && c[k].trim()) o.push(k[0].toUpperCase()+k.slice(1)+': '+c[k].trim().slice(0, 1200)); });
  const D = arr(c.deliverables).filter(function(d){ return d && d.title; }).map(function(d){ return d.title; }); if(D.length) o.push('What we deliver: '+D.slice(0, 12).join('; '));
  r90Shoots().filter(function(s){ return (s.clientId || '')===cid && s.guide; }).slice(0, 6).forEach(function(s){ const G = s.guide, ov = G.ov || {};
    o.push('Shoot '+s.date+': '+['client', 'audience', 'areas', 'goal', 'offer', 'tone'].filter(function(k){ return ov[k]; }).map(function(k){ return k+': '+String(ov[k]).slice(0, 500); }).join(' | '));
    arr(G.videos).slice(0, 30).forEach(function(v){ o.push('  Video “'+v.title+'”'+(v.type ? ' ['+v.type+']' : '')+(v.goal ? ' goal: '+String(v.goal).slice(0, 160) : '')+(arr(v.script).length ? ' — '+v.script.slice(0, 3).join(' / ').slice(0, 320) : '')); }); });
  const made = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.title; }); if(made.length) o.push('Videos made: '+made.slice(-50).map(function(j){ return j.title; }).join('; '));
  const caps = typeof r130Past==='function' ? r130Past(cid, '') : []; if(caps.length) o.push('Captions used:\n'+caps.join('\n'));
  try{ const rules = arr(r93S().rules).filter(function(r){ return r.scope==='c:'+cid; }).map(function(r){ return r.text; }); if(rules.length) o.push('Editing rules he set for them:\n- '+rules.slice(0, 20).join('\n- ')); }catch(e){}
  if(K.capStyle) o.push('Caption style (his words): '+K.capStyle);
  const C = r131C(cid); if(C.brain.trim()) o.push('What was written before (keep what is still true):\n'+C.brain.trim().slice(0, 4000)); if(C.facts.length) o.push('Said in their chat since:\n- '+C.facts.map(function(f){ return f.t; }).join('\n- '));
  return o.join('\n').slice(0, 30000);
}
async function r131Learn(cid){
  if(R131.learn[cid]) return; R131.learn[cid] = 1; try{ renderView(); }catch(e){}
  try{
    const t = await r130Ask('You keep the working notes an agency has on one client: a local business they make short videos for. From the material, write what a new writer or editor must know to make this client’s content without asking. Plain words, short lines under these headings, only what the material supports (leave a heading out if nothing is known, never invent): Who they are · What they sell · Who buys and where · What makes them different · How they talk · What has been made (themes, not a list) · What worked or was liked · Never do · Open questions. Under 350 words. No preamble.',
      'Everything the app has on this client:\n\n'+r131Source(cid), 1200);
    if(t){ const C = r131C(cid); C.brain = t.slice(0, 6000); C.facts = []; C.at = Date.now(); persist('business'); }
  }catch(e){ showToast('Couldn’t learn them just now: '+r126Plain(e)+'.', {icon:'&#9888;&#65039;'}); }
  delete R131.learn[cid]; try{ renderView(); }catch(e){}
}

// ================= the Scripts tab =================
if(R95C_TABS.every(function(x){ return x[0]!=='scripts'; })) R95C_TABS.unshift(['scripts', 'Scripts']);
function r131Tab(){ const S = r131S(), L = r94Clients(); if(!L.some(function(c){ return c.id===S.tab; })){ const B = L.slice().sort(function(x, y){ return r131Rows(y.id).length - r131Rows(x.id).length; }); S.tab = B[0] ? B[0].id : ''; } return S.tab; }
function r131Html(){
  const L = r94Clients(); if(!L.length) return '<div class="r94-empty"><b>No clients yet.</b><span>Add a client in Business and their scripts live here.</span></div>';
  const cid = r131Tab(), C = r131C(cid), nm = r131Name(cid), R = r131Rows(cid), st = r131Stat(cid), A = r94App(), busy = !!R131.learn[cid];
  const chips = '<div class="r125-pc r131-cl">'+L.map(function(c){ const n = r131Stat(c.id).draft; return '<button class="'+(c.id===cid ? 'is-on' : '')+'" data-action="r131Cli" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+(n ? ' <small>'+n+'</small>' : '')+'</button>'; }).join('')+'</div>';
  const flow = '<div class="r131-flow">'+[['Scripts', st.all], ['To film', st.draft + st.shoot], ['Filmed', st.filmed], ['In Studio', st.studio], ['Made', st.made], ['Posted', st.posted]].map(function(x){ return '<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>'; }).join('')+'</div>';
  const brain = ui.r131Edit===cid
    ? '<textarea class="input r131-bt" id="r131Brain" rows="12" placeholder="Who they are, what they sell, who buys, how they talk, what to never do…">'+escapeHtml(C.brain)+'</textarea><div class="r130-row"><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r131BrainEdit" data-id="">Cancel</button><button class="btn btn-sm btn-primary" data-action="r131BrainSave" data-id="'+cid+'">Save</button></div>'
    : (C.brain.trim() ? '<div class="r131-bx'+(ui.r131Open===cid ? ' is-open' : '')+'" data-action="r131BrainOpen" data-id="'+cid+'">'+escapeHtml(C.brain.trim())+'</div>' : '<div class="r131-be">'+(busy ? 'Reading everything the app has on them…' : 'Nothing written yet.')+'</div>')+
      (C.facts.length ? '<div class="r131-fs">'+C.facts.slice(-12).map(function(f, i){ return '<span>'+escapeHtml(f.t)+'<button data-action="r131FactDel" data-id="'+cid+'|'+(C.facts.length - Math.min(12, C.facts.length) + i)+'" aria-label="Forget">&times;</button></span>'; }).join('')+'</div>' : '');
  const know = '<section class="r94-c r131-k"><div class="r94-sh"><h3>What Op knows about '+escapeHtml(nm)+'</h3><span class="r91-sp"></span>'+(ui.r131Edit===cid ? '' : '<button class="btn btn-sm btn-ghost" data-action="r131BrainEdit" data-id="'+cid+'">Edit</button>'+(A ? '<button class="btn btn-sm" data-action="r131Learn" data-id="'+cid+'"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Learning…' : C.brain.trim() ? 'Update it' : 'Learn from the app')+'</button>' : ''))+'</div>'+brain+'</section>';
  const row = function(r){ return '<button class="r131-r is-'+r.st+'" data-action="r131Row" data-id="'+(r.src==='draft' ? 'd|'+cid+'|'+r.id : 's|'+r.sid+'|'+r.id)+'"><div><b>'+escapeHtml(r.title)+'</b><span>'+escapeHtml([r.type, r.len, r.lines ? r.lines+' line'+(r.lines===1 ? '' : 's') : ''].filter(Boolean).join(' · '))+'</span></div><em>'+escapeHtml(r.label)+'</em></button>'; };
  const list = '<section class="r94-c r131-sc"><div class="r94-sh"><h3>Scripts</h3><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r131New" data-id="'+cid+'">Blank</button>'+(A ? '<button class="btn btn-sm btn-primary" data-action="r131Write" data-id="'+cid+'">Write 5 new</button>' : '')+'</div>'+
    (R.length ? '<div class="r131-rs">'+R.map(row).join('')+'</div>' : '<div class="r131-be">No scripts yet. Ask for some in the chat, or press Write 5 new.</div>')+'</section>';
  const t = r131Thread(cid), chat = '<section class="r94-c r94-op r131-chat"><div class="r94-sh"><h3>'+escapeHtml(nm)+'’s chat</h3></div>'+(A ? r94ChatHtml(t) : '<div class="r131-be">Open Operator on your Mac to chat.</div>')+'</section>';
  return chips+flow+'<div class="r131"><div class="r131-l">'+know+list+'</div>'+chat+'</div>';
}
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || r95cTab()!=='scripts') return h; return h.replace(/<div class="r95c-subr">[\s\S]*?<\/div>/, '').replace(/(<div class="tab-panel r95c-p" data-key="content-scripts">)[\s\S]*$/, function(m, a){ return a+r131Html()+'</div></div>'; }); }; })(r95cHtml);
ACTIONS.r131Cli = function(el, e, id){ r131S().tab = id; ui.r131Edit = ''; persist('business'); playTick(); renderView(); };
ACTIONS.r131Go = function(el, e, id){ if(typeof closeClientModal==='function') try{ closeClientModal(); }catch(x){} r131S().tab = id; persist('business'); ui.view = 'content'; ui.ctTab = 'scripts'; renderView(); };
ACTIONS.r131BrainEdit = function(el, e, id){ ui.r131Edit = id || ''; renderView(); if(id) setTimeout(function(){ const t = document.getElementById('r131Brain'); if(t) t.focus(); }, 30); };
ACTIONS.r131BrainOpen = function(el, e, id){ ui.r131Open = ui.r131Open===id ? '' : id; renderView(); };
ACTIONS.r131BrainSave = function(el, e, id){ const t = document.getElementById('r131Brain'); if(t){ const C = r131C(id); C.brain = t.value.slice(0, 8000); C.at = Date.now(); persist('business'); } ui.r131Edit = ''; playTick(); renderView(); };
ACTIONS.r131FactDel = function(el, e, id){ const p = String(id).split('|'), C = r131C(p[0]); C.facts.splice(Number(p[1]), 1); persist('business'); renderView(); };
ACTIONS.r131Learn = function(el, e, id){ r131Learn(id); };
ACTIONS.r131Write = function(el, e, id){ const t = r131Thread(id); r94Chat(t.id, 'Write 5 new scripts for '+r131Name(id)+'. Nothing they already have. Mix the formats.'); };
ACTIONS.r131New = function(el, e, id){ const C = r131C(id), x = {id:uid(), title:'New script', type:'', len:'30 seconds', goal:'', on:'', script:[], shots:[], notes:'', at:Date.now(), by:'me'}; C.scripts.push(x); persist('business'); r131EdOpen(id, x.id); };
ACTIONS.r131Row = function(el, e, id){
  const p = String(id).split('|');
  if(p[0]==='d') return r131EdOpen(p[1], p[2]);
  // a script that is on a shoot day lives on the Shoot page (teleprompter, Recorded, Edit it)
  const s = r90Find(p[1]); if(!s) return; dismissToast(); R97.sel = s.id; R98.v[s.id] = p[2]; if(typeof R106==='object') R106.list = null; ui.view = 'content'; ui.ctTab = 'shoot'; playTick(); renderView();
};
// ---- one draft, opened ----
function r131EdHtml(){
  const E = R131.ed; if(!E) return ''; const C = r131C(E.cid), x = C.scripts.find(function(q){ return q.id===E.id; }); if(!x) return '';
  const days = r90Shoots().filter(function(s){ return (s.clientId || '')===E.cid && s.date >= todayStr(); }).sort(function(a, b){ return a.date < b.date ? -1 : 1; }).slice(0, 6);
  return asHead('&#128221;', 'Script')+'<div class="r94-ps r131-ed"><label>Title</label><input class="input" id="r131T" value="'+escapeHtml(x.title)+'" maxlength="90">'+
    '<div class="r131-two"><div><label>Type</label><input class="input" id="r131Ty" value="'+escapeHtml(x.type)+'" placeholder="ad, organic, interview…"></div><div><label>Length</label><input class="input" id="r131Ln" value="'+escapeHtml(x.len)+'" placeholder="30 seconds"></div></div>'+
    '<label>Lines</label><textarea class="input" id="r131L" rows="9" placeholder="One spoken line per row. The hook first.">'+escapeHtml(arr(x.script).join('\n'))+'</textarea>'+
    '<label>Shots</label><textarea class="input" id="r131Sh" rows="4" placeholder="One shot or B-roll per row">'+escapeHtml(arr(x.shots).join('\n'))+'</textarea>'+
    '<label>Edit notes</label><textarea class="input" id="r131No" rows="2">'+escapeHtml(x.notes || '')+'</textarea>'+
    '<label>Put it on a shoot day</label><div class="r131-days">'+days.map(function(s){ return '<button class="btn btn-sm" data-action="r131ToShoot" data-id="'+s.id+'">'+escapeHtml(fmtDateShort(s.date))+'</button>'; }).join('')+'<input class="input" type="date" id="r131D" min="'+todayStr()+'"><button class="btn btn-sm" data-action="r131ToShoot" data-id="new">New shoot day</button></div></div>'+
    '<div class="as-f r131-ef"><button class="btn btn-ghost" data-action="r131Del">Delete</button><span class="r91-sp"></span><button class="btn btn-primary" data-action="r131Save">Save</button></div>';
}
function r131EdRead(){ const E = R131.ed; if(!E) return null; const x = r131C(E.cid).scripts.find(function(q){ return q.id===E.id; }); if(!x) return null; const g = function(id){ const e = document.getElementById(id); return e ? e.value : null; }, rows = function(v){ return String(v || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean); };
  const t = g('r131T'); if(t!=null){ x.title = t.trim().slice(0, 90) || 'Script'; x.type = String(g('r131Ty') || '').trim().slice(0, 30); x.len = String(g('r131Ln') || '').trim().slice(0, 30); x.script = rows(g('r131L')).slice(0, 80); x.shots = rows(g('r131Sh')).slice(0, 40); x.notes = String(g('r131No') || '').trim().slice(0, 600); } return x; }
function r131EdOpen(cid, id){ R131.ed = {cid:cid, id:id}; addSheetOpen('r131Ed', r131EdHtml); }
ACTIONS.r131Save = function(){ r131EdRead(); persist('business'); addSheetClose('r131Ed'); R131.ed = null; playTick(); renderView(); };
ACTIONS.r131Del = function(){ const E = R131.ed; if(!E) return; const C = r131C(E.cid); C.scripts = C.scripts.filter(function(q){ return q.id!==E.id; }); persist('business'); addSheetClose('r131Ed'); R131.ed = null; renderView(); };
function r131ToShoot(cid, x, date){
  const s = r90Shoot(cid, date, true); if(!s) return null; if(!s.guide) s.guide = {ov:{}, videos:[], interview:[], broll:[], reminders:[], ideas:[]};
  const G = s.guide; G.videos = arr(G.videos); G.interview = arr(G.interview); G.broll = arr(G.broll); G.reminders = arr(G.reminders); G.ideas = arr(G.ideas); G.ov = G.ov || {};
  const v = {id:uid(), title:x.title, type:x.type || '', goal:x.goal || '', on:x.on || '', len:x.len || '', ref:'', script:arr(x.script).slice(), shots:arr(x.shots).map(function(t){ return {t:t, done:false}; }), notes:x.notes || '', prompts:[]};
  G.videos.push(v); G.at = Date.now(); try{ if(typeof r97Sync==='function') r97Sync(s); }catch(e){} return {s:s, v:v};
}
ACTIONS.r131ToShoot = function(el, e, id){
  const E = R131.ed, x = r131EdRead(); if(!E || !x) return; let date = '';
  if(id==='new'){ const d = document.getElementById('r131D'); date = d && d.value; if(!date){ showToast('Pick the day first.', {icon:'&#128197;'}); if(d) d.focus(); return; } } else { const s = r90Find(id); date = s && s.date; }
  if(!date || !x.script.length){ if(!x.script.length) showToast('Write the lines first.', {icon:'&#128221;'}); return; }
  const r = r131ToShoot(E.cid, x, date); if(!r) return; const C = r131C(E.cid); C.scripts = C.scripts.filter(function(q){ return q.id!==x.id; });
  persist('business'); addSheetClose('r131Ed'); R131.ed = null; playTick(); renderView(); showToast('“'+x.title+'” is on the '+fmtDateShort(date)+' shoot.', {icon:'&#127916;', actionLabel:'Open the shoot', actionAction:'r131Row', actionId:'s|'+r.s.id+'|'+r.v.id});
};
ACTIONS.r131AllToShoot = function(el, e, id){
  const p = String(id).split('|'), C = r131C(p[0]), s = r90Find(p[1]); if(!s) return; const L = C.scripts.filter(function(x){ return arr(x.script).length; }); if(!L.length) return;
  L.forEach(function(x){ r131ToShoot(p[0], x, s.date); }); C.scripts = C.scripts.filter(function(x){ return !arr(x.script).length; }); persist('business'); playTick(); renderView(); showToast(L.length+' script'+(L.length===1 ? '' : 's')+' added to this shoot.', {icon:'&#127916;'});
};

// ================= connected: the Shoot page and the client's page point here =================
// (the Shoot header keeps its one settings button: the links live in its menu)
ACTIONS.r119ShootMenu = (function(base){ return function(el, e, id){
  const r = base.apply(this, arguments), m = document.getElementById('appCtxMenu'), s = r90Find(id); if(!m || !s || !s.clientId || !r126Cli(s.clientId)) return r;
  const n = r131C(s.clientId).scripts.filter(function(x){ return arr(x.script).length; }).length, last = m.querySelector('[data-op="r119More"]'); if(!last) return r;
  last.insertAdjacentHTML('beforebegin', ci('r131Go', '&#128221; '+escapeHtml(r131Name(s.clientId))+'’s scripts', {a:s.clientId})+(n && s.date >= todayStr() ? ci('r131AllToShoot', '&#10133; Add '+n+' draft script'+(n===1 ? '' : 's')+' to this shoot', {a:s.clientId+'|'+s.id}) : '')+SEP);
  return r;
}; })(ACTIONS.r119ShootMenu);
ctxExtra = (function(base){ return function(op, a, b){ if(op==='r131Go') return ACTIONS.r131Go(null, null, a); if(op==='r131AllToShoot') return ACTIONS.r131AllToShoot(null, null, a); return base.apply(this, arguments); }; })(ctxExtra);
clientCardFrontHtml = (function(base){ return function(c){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !c || h.indexOf('r127-sec') < 0) return h;
  const t = r124Tpl(h), row = t.content.querySelector('.r127-sec .r127-row'), sp = row && row.querySelector('.r91-sp'); if(!sp) return h; const st = r131Stat(c.id);
  sp.insertAdjacentHTML('afterend', '<button class="btn btn-ghost btn-sm" data-action="r131Go" data-id="'+c.id+'">Scripts'+(st.draft + st.shoot ? ' '+(st.draft + st.shoot) : '')+'</button>');
  return t.innerHTML;
}; })(clientCardFrontHtml);
// Autopilot: a draft script nobody filmed is still an idea the client has, so a free video never repeats it
r129Brief = (function(base){ return function(c){ const s = base.apply(this, arguments); let L = []; try{ L = r131Rows(c.id).filter(function(r){ return r.st==='draft' || r.st==='shoot'; }).map(function(r){ return r.title; }); }catch(e){} return L.length ? s+'\nScripts waiting to be filmed (leave these ideas for the shoot): '+L.slice(0, 40).join('; ')+'.' : s; }; })(r129Brief);
