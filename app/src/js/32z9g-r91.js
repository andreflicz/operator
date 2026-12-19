// ============ ROUND 91 ============
// Social → AI Editor and Social → Schedule.
// AI Editor: Op with your editing rules (the "Editor brain", imported from your AI Editing project). Pick a shoot and the
// clips folder (external drive / SD card), say what the video is, and Op watches frames from every clip, writes the cut
// (clips, in/out, captions, hook, post caption) and the Mac renders a 1080×1920 draft into "Operator edits" next to the
// clips. You can change the cut and render again. The engine (ffmpeg) downloads once.
// Schedule: line posts up by day and time with the video, caption and platforms. At post time you get an alarm on the
// Mac and the iPhone; the caption is one tap to copy and the video one tap to find. Posting straight to the platforms
// needs a posting service connected (next step).

const R91_PLAT = [['ig', 'Instagram', '📸'], ['tt', 'TikTok', '🎵'], ['yt', 'YouTube Shorts', '▶️'], ['fb', 'Facebook', '📘'], ['li', 'LinkedIn', '💼']];
const R91_LENS = [15, 30, 45, 60, 90];
function r91S(){ const b = state.business; if(!b.r91 || typeof b.r91!=='object') b.r91 = {}; const S = b.r91; S.edits = arr(S.edits); S.posts = arr(S.posts); if(!S.draft) S.draft = {dir:'', shootId:'', len:30, brief:'', clips:[], plan:null}; if(typeof S.brain!=='string') S.brain = ''; return S; }
function r91App(){ return window.operatorApp && operatorApp.edStatus ? operatorApp : null; }
const R91 = {ready:null, getting:false, thumbs:{}, busy:'', prog:null};
function r91Sec(n){ n = Number(n) || 0; const m = Math.floor(n/60), s = Math.round(n % 60); return m ? m+':'+String(s).padStart(2, '0') : s+'s'; }
function r91Words(t){ return String(t || '').trim() ? String(t).trim().split(/\s+/).length : 0; }
async function r91Check(){ const A = r91App(); if(!A) return; try{ const r = await A.edStatus(); const was = R91.ready; R91.ready = !!(r && r.ready); if(was!==R91.ready) renderView(); }catch(e){} }

// ---------------- the AI Editor tab ----------------
function r91EditorHtml(){
  const S = r91S(), D = S.draft, A = r91App();
  if(!A) return '<div class="r91"><div class="card r91-c"><h3>AI Editor</h3><p class="r91-p">Open Operator on your Mac to edit: it needs the clips on your drive.</p></div></div>';
  if(R91.ready==null) r91Check();
  const words = r91Words(S.brain);
  const brain = '<div class="card r91-c r91-brain"><div class="r91-h"><h3>&#129504; Editor brain</h3><span class="r91-n">'+(words ? words.toLocaleString()+' words'+(S.brainFrom ? ' · '+escapeHtml(S.brainFrom) : '') : 'empty')+'</span>'+
    '<button class="btn btn-ghost btn-sm" data-action="r91BrainImport">Import file</button><button class="btn btn-ghost btn-sm" data-action="r91BrainEdit">'+(ui.r91BrainOpen ? 'Done' : (words ? 'Edit' : 'Paste rules'))+'</button></div>'+
    (ui.r91BrainOpen ? '<textarea class="input r91-bt" id="r91Brain" rows="12" placeholder="Paste the editing procedures from your AI Editing project: hooks, pacing, cuts, captions, music, what to avoid…">'+escapeHtml(S.brain)+'</textarea>' : '')+'</div>';
  const engine = R91.ready ? '' : '<div class="card r91-c r91-eng"><div class="r91-h"><h3>&#9881;&#65039; Editing engine</h3><span class="r91-n">one-time download, about 25 MB</span><button class="btn btn-primary btn-sm" data-action="r91GetEngine"'+(R91.getting ? ' disabled' : '')+'>'+(R91.getting ? 'Getting it…' : 'Get it')+'</button></div></div>';
  const shoots = r90Shoots ? r90Shoots().slice(0, 30) : [];
  const shootSel = '<select class="input" id="r91Shoot"><option value="">No shoot</option>'+shoots.map(function(s){ return '<option value="'+s.id+'"'+(D.shootId===s.id ? ' selected' : '')+'>'+escapeHtml(r90CliName(s.clientId)+' · '+fmtDateShort(s.date))+'</option>'; }).join('')+'</select>';
  const lenSel = '<select class="input" id="r91Len">'+R91_LENS.map(function(n){ return '<option value="'+n+'"'+(Number(D.len)===n ? ' selected' : '')+'>'+n+' sec</option>'; }).join('')+'</select>';
  const on = D.clips.filter(function(c){ return c.on; }).length;
  const clips = D.clips.length ? '<div class="r91-clips">'+D.clips.map(function(c, i){ const th = R91.thumbs[c.path]; return '<button class="r91-clip'+(c.on ? ' is-on' : '')+'" data-action="r91Clip" data-id="'+i+'" title="'+escapeHtml(c.name)+'">'+
      (th ? '<img src="data:image/jpeg;base64,'+th+'" alt="">' : '<i></i>')+'<b>'+escapeHtml(c.name.split('/').pop())+'</b><span>'+(c.dur ? r91Sec(c.dur) : '…')+'</span><u>'+(c.on ? '&#10003;' : '')+'</u></button>'; }).join('')+'</div>' : '';
  const sh = D.shootId && r90Find ? r90Find(D.shootId) : null;
  const shootInfo = sh ? '<div class="r91-sinfo">'+arr(sh.videos).filter(function(v){ return v.rec; }).map(function(v){ return '<span>'+r90Kind(v.kind)[2]+' '+escapeHtml(v.title)+(v.review ? ' · review' : '')+'</span>'; }).join('')+(sh.notes ? '<span>&#128221; '+escapeHtml(sh.notes.slice(0, 90))+(sh.notes.length > 90 ? '…' : '')+'</span>' : '')+'</div>' : '';
  const ready = R91.ready && on && !R91.busy;
  const make = '<div class="card r91-c"><div class="r91-h"><h3>&#127916; New edit</h3>'+shootSel+lenSel+'<button class="btn btn-sm" data-action="r91Folder">'+(D.dir ? 'Change clips' : 'Pick the clips folder')+'</button></div>'+
    (D.dir ? '<div class="r91-dir">&#128193; '+escapeHtml(D.dir)+' <span>'+on+' of '+D.clips.length+' clips</span>'+(D.clips.length ? '<button class="r91-l" data-action="r91AllClips">'+(on===D.clips.length ? 'None' : 'All')+'</button>' : '')+'</div>' : '')+
    shootInfo+clips+
    '<textarea class="input r91-brief" id="r91Brief" rows="2" placeholder="What’s this video? The story, who it’s for, anything Op should know…">'+escapeHtml(D.brief || '')+'</textarea>'+
    '<div class="r91-go"><button class="btn btn-primary" data-action="r91Make"'+(ready ? '' : ' disabled')+'>'+(R91.busy==='plan' ? 'Op is watching the clips…' : D.plan ? 'Make a new cut' : 'Make the edit')+'</button>'+(R91.busy ? '<span class="r91-busy">'+escapeHtml(R91.prog || '')+'</span>' : '')+'</div></div>';
  return '<div class="r91">'+brain+engine+make+r91PlanHtml()+r91EditsHtml()+'</div>';
}
function r91PlanHtml(){
  const D = r91S().draft, P = D.plan; if(!P) return '';
  const tot = P.cuts.reduce(function(a, c){ return a + Math.max(0, c.out - c.in); }, 0);
  const rows = P.cuts.map(function(c, i){
    const cl = D.clips[c.clip], th = cl && R91.thumbs[cl.path];
    return '<div class="r91-cut"><span class="r91-ci">'+(i + 1)+'</span>'+(th ? '<img src="data:image/jpeg;base64,'+th+'" alt="">' : '<i></i>')+
      '<div class="r91-cw"><b>'+escapeHtml(cl ? cl.name.split('/').pop() : 'clip')+'</b>'+(c.why ? '<small>'+escapeHtml(c.why)+'</small>' : '')+'</div>'+
      '<label>in<input class="input" type="number" step="0.1" min="0" data-r91-cut="'+i+':in" value="'+(+c.in).toFixed(1)+'"></label><label>out<input class="input" type="number" step="0.1" min="0" data-r91-cut="'+i+':out" value="'+(+c.out).toFixed(1)+'"></label>'+
      '<input class="input r91-cap" data-r91-cut="'+i+':caption" value="'+escapeHtml(c.caption || '')+'" placeholder="On-screen text (optional)">'+
      '<span class="r91-mv"><button data-action="r91CutMove" data-id="'+i+':-1" aria-label="Up">&#8593;</button><button data-action="r91CutMove" data-id="'+i+':1" aria-label="Down">&#8595;</button><button data-action="r91CutDel" data-id="'+i+'" aria-label="Remove">&times;</button></span></div>';
  }).join('');
  return '<div class="card r91-c r91-plan"><div class="r91-h"><h3>&#9986;&#65039; The cut</h3><input class="input r91-title" data-r91-plan="title" value="'+escapeHtml(P.title || '')+'"><span class="r91-n">'+P.cuts.length+' cuts · '+r91Sec(tot)+'</span></div>'+
    (P.hook ? '<div class="r91-hook"><b>Hook</b> '+escapeHtml(P.hook)+'</div>' : '')+rows+
    (P.notes ? '<div class="r91-notes">'+escapeHtml(P.notes)+'</div>' : '')+
    '<textarea class="input" data-r91-plan="post_caption" rows="2" placeholder="Post caption">'+escapeHtml(P.post_caption || '')+'</textarea>'+
    '<div class="r91-go"><input class="input r91-redo" id="r91Redo" placeholder="Tell Op what to change (e.g. faster start, drop the B-roll)"><button class="btn btn-sm" data-action="r91Redo"'+(R91.busy ? ' disabled' : '')+'>Redo</button>'+
    '<button class="btn btn-primary" data-action="r91Render"'+(R91.busy || !R91.ready ? ' disabled' : '')+'>'+(R91.busy==='render' ? 'Rendering… '+escapeHtml(R91.prog || '') : 'Render the draft')+'</button></div></div>';
}
function r91EditsHtml(){
  const E = r91S().edits; if(!E.length) return '';
  return '<div class="r91-top"><h3>Drafts</h3></div><div class="card r91-c r91-list">'+E.slice(0, 20).map(function(e){
    return '<div class="r91-e"><b>'+escapeHtml(e.title || 'Edit')+'</b><span>'+escapeHtml((e.client ? e.client+' · ' : '')+fmtDateShort(e.date || todayStr()))+(e.len ? ' · '+r91Sec(e.len) : '')+'</span>'+
      '<button class="btn btn-ghost btn-sm" data-action="r91Open" data-id="'+e.id+'">Play</button><button class="btn btn-ghost btn-sm" data-action="r91Reveal" data-id="'+e.id+'">Show in Finder</button><button class="btn btn-sm" data-action="r91SchedEdit" data-id="'+e.id+'">Schedule</button></div>';
  }).join('')+'</div>';
}

// clips
async function r91LoadClips(res){
  const S = r91S(), D = S.draft, A = r91App(); if(!res || !A) return;
  const was = {}; D.clips.forEach(function(c){ was[c.path] = c; });
  D.dir = res.dir; D.clips = arr(res.files).map(function(f){ const o = was[f.path]; return {path:f.path, name:f.name, dur:o ? o.dur : 0, on:o ? o.on : true}; });
  D.plan = null; persist('business'); renderView();
  if(!R91.ready) return;
  for(const c of D.clips){
    if(!c.dur){ try{ const p = await A.edProbe(c.path); if(p){ c.dur = Math.round(p.dur*10)/10; c.w = p.w; c.h = p.h; } }catch(e){} }
    if(!R91.thumbs[c.path]){ try{ const f = await A.edFrames(c.path, [Math.min(1, (c.dur || 2)/2)], 240); if(f && f[0]) R91.thumbs[c.path] = f[0]; }catch(e){} }
    renderView();
  }
  persist('business');
}
ACTIONS.r91Folder = async function(){ const A = r91App(); if(!A) return; const r = await A.edPickFolder(); if(r){ if(!r.files.length) showToast('No videos in that folder.', {icon:'&#128193;'}); r91LoadClips(r); } };
ACTIONS.r91Clip = function(el, e, id){ const c = r91S().draft.clips[Number(id)]; if(c){ c.on = !c.on; persist('business'); renderView(); } };
ACTIONS.r91AllClips = function(){ const D = r91S().draft, all = D.clips.every(function(c){ return c.on; }); D.clips.forEach(function(c){ c.on = !all; }); persist('business'); renderView(); };
ACTIONS.r91GetEngine = async function(){
  const A = r91App(); if(!A || R91.getting) return;
  R91.getting = true; renderView();
  const r = await A.edGet(); R91.getting = false; R91.ready = !!(r && r.ok);
  showToast(R91.ready ? 'Editing engine ready.' : 'Couldn’t get the engine: '+((r && r.error) || 'no internet?'), {icon:R91.ready ? '&#9989;' : '&#9888;&#65039;'});
  renderView(); const D = r91S().draft; if(R91.ready && D.dir){ try{ r91LoadClips(await A.edList(D.dir)); }catch(e){} }
};
// brain
ACTIONS.r91BrainEdit = function(){ if(ui.r91BrainOpen){ const t = document.getElementById('r91Brain'); if(t){ r91S().brain = t.value; persist('business'); } } ui.r91BrainOpen = !ui.r91BrainOpen; renderView(); };
ACTIONS.r91BrainImport = async function(){ const A = r91App(); if(!A) return; const r = await A.edPickFile('text'); if(!r) return; const S = r91S(); S.brain = r.text; S.brainFrom = String(r.path).split('/').pop(); persist('business'); showToast('Editor brain: '+r91Words(r.text).toLocaleString()+' words from '+S.brainFrom, {icon:'&#129504;'}); renderView(); };
document.addEventListener('change', function(e){
  const t = e.target; if(!t) return; const S = r91S(), D = S.draft;
  if(t.id==='r91Brain'){ S.brain = t.value; persist('business'); }
  else if(t.id==='r91Shoot'){ D.shootId = t.value; persist('business'); renderView(); }
  else if(t.id==='r91Len'){ D.len = Number(t.value) || 30; persist('business'); }
  else if(t.id==='r91Brief'){ D.brief = t.value; persist('business'); }
  else if(t.dataset && t.dataset.r91Cut && D.plan){ const p = t.dataset.r91Cut.split(':'), c = D.plan.cuts[Number(p[0])]; if(!c) return; if(p[1]==='caption') c.caption = t.value; else c[p[1]] = Math.max(0, Number(t.value) || 0); persist('business'); renderView(); }
  else if(t.dataset && t.dataset.r91Plan && D.plan){ D.plan[t.dataset.r91Plan] = t.value; persist('business'); }
});
ACTIONS.r91CutMove = function(el, e, id){ const P = r91S().draft.plan; if(!P) return; const p = String(id).split(':'), i = Number(p[0]), j = i + Number(p[1]); if(j < 0 || j >= P.cuts.length) return; const x = P.cuts[i]; P.cuts[i] = P.cuts[j]; P.cuts[j] = x; persist('business'); renderView(); };
ACTIONS.r91CutDel = function(el, e, id){ const P = r91S().draft.plan; if(!P) return; P.cuts.splice(Number(id), 1); persist('business'); renderView(); };

// Op writes the cut
function r91Prompt(D, S, redo){
  const sh = D.shootId && r90Find ? r90Find(D.shootId) : null;
  const log = sh ? arr(sh.videos).map(function(v){ return '- '+r90Kind(v.kind)[1]+': '+v.title+(v.rec ? ' (recorded '+r90Time(v.rec)+')' : ' (planned, not recorded)')+(v.note ? ' — note: '+v.note : '')+(v.review ? ' — needs review' : ''); }).join('\n') : '';
  return 'You are Op, Andre’s AI video editor. You cut vertical short-form videos (Reels/TikTok/Shorts) for his clients from raw clips.\n\n'+
    (S.brain ? '## Editing rules and procedures (follow these)\n'+S.brain.slice(0, 120000)+'\n\n' : '')+
    (sh ? '## The shoot: '+r90CliName(sh.clientId)+', '+sh.date+'\n'+log+(sh.notes ? '\nShoot notes: '+sh.notes : '')+'\n\n' : '')+
    '## This video\n'+(D.brief || '(no brief: pick the strongest video the clips support)')+'\nTarget length: about '+D.len+' seconds.\n'+
    (redo ? '\n## Change from the last cut\n'+redo+'\nLast cut: '+JSON.stringify(D.plan && D.plan.cuts)+'\n' : '')+
    '\nEach clip below has its number, length and frames at given times. Choose the cuts (a clip can be used more than once; in/out are seconds inside that clip; keep each cut inside its clip’s length). Put the hook first. Captions are short on-screen text (or empty).\n'+
    'Answer with JSON only:\n{"title":"","hook":"","cuts":[{"clip":1,"in":0.0,"out":2.0,"caption":"","why":""}],"post_caption":"","notes":""}';
}
async function r91Plan(redo){
  const S = r91S(), D = S.draft, A = r91App(); if(!A || R91.busy) return;
  const t = document.getElementById('r91Brief'); if(t) D.brief = t.value;
  const use = D.clips.map(function(c, i){ return {c:c, i:i}; }).filter(function(x){ return x.c.on; }).slice(0, 24);
  if(!use.length){ showToast('Pick some clips first.', {icon:'&#127916;'}); return; }
  R91.busy = 'plan'; R91.prog = 'looking at the clips'; renderView();
  try{
    const per = use.length <= 6 ? 4 : use.length <= 12 ? 3 : 2, content = [{type:'text', text:r91Prompt(D, S, redo)}];
    for(const x of use){
      const d = x.c.dur || 4, times = []; for(let k = 0; k < per; k++) times.push(Math.round(d*(k + 0.5)/per*10)/10);
      let fr = []; try{ fr = await A.edFrames(x.c.path, times, 320); }catch(e){}
      content.push({type:'text', text:'Clip '+(x.i + 1)+': '+x.c.name+' · '+(x.c.dur || '?')+'s · frames at '+times.join('s, ')+'s'});
      fr.forEach(function(b){ if(b) content.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); });
      R91.prog = 'looking at clip '+(x.i + 1); renderView();
    }
    R91.prog = 'writing the cut';  renderView();
    const ids = await aiModels(); const model = arr(ids).indexOf('claude-opus-5-5') >= 0 ? 'claude-opus-5-5' : arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
    const res = await aiCall({model:model, max_tokens:4000, messages:[{role:'user', content:content}]});
    if(!res || !res.ok){ showToast(aiErrLine(res), {icon:'&#9888;&#65039;', duration:10000}); return; }
    const txt = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
    const m = txt.match(/\{[\s\S]*\}/); let P = null; try{ P = m && JSON.parse(m[0]); }catch(e){}
    if(!P || !Array.isArray(P.cuts) || !P.cuts.length){ showToast('Op’s cut didn’t come back right. Try again.', {icon:'&#9888;&#65039;'}); return; }
    P.cuts = P.cuts.map(function(c){ const i = Math.round(Number(c.clip) || 1) - 1, cl = D.clips[i]; if(!cl) return null; const dur = cl.dur || 9999; let a = Math.max(0, Math.min(dur, Number(c.in) || 0)), b = Math.max(0, Math.min(dur, Number(c.out) || 0)); if(b - a < 0.3) b = Math.min(dur, a + 1.5); return b - a >= 0.3 ? {clip:i, in:a, out:b, caption:String(c.caption || '').slice(0, 120), why:String(c.why || '').slice(0, 160)} : null; }).filter(Boolean);
    D.plan = {title:String(P.title || 'Edit').slice(0, 80), hook:String(P.hook || ''), cuts:P.cuts, post_caption:String(P.post_caption || ''), notes:String(P.notes || '')};
    persist('business');
  } finally { R91.busy = ''; R91.prog = null; renderView(); }
}
ACTIONS.r91Make = function(){ r91Plan(null); };
ACTIONS.r91Redo = function(){ const t = document.getElementById('r91Redo'); r91Plan((t && t.value.trim()) || 'Make it better.'); };

// render
function r91CapPng(text){
  text = String(text || '').trim(); if(!text) return null;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  x.font = '800 66px -apple-system, "SF Pro Display", Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const words = text.split(/\s+/), lines = []; let cur = '';
  words.forEach(function(w){ const t = cur ? cur+' '+w : w; if(x.measureText(t).width > 900 && cur){ lines.push(cur); cur = w; } else cur = t; }); if(cur) lines.push(cur);
  const lh = 82, y0 = 1300 - (lines.length - 1)*lh/2;
  lines.forEach(function(l, i){ const y = y0 + i*lh; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(l, 540, y); x.fillStyle = '#fff'; x.fillText(l, 540, y); });
  return c.toDataURL('image/png').split(',')[1];
}
ACTIONS.r91Render = async function(){
  const S = r91S(), D = S.draft, P = D.plan, A = r91App(); if(!A || !P || R91.busy) return;
  R91.busy = 'render'; R91.prog = '0 of '+P.cuts.length; renderView();
  try{
    const cuts = P.cuts.map(function(c){ const cl = D.clips[c.clip]; return cl ? {file:cl.path, in:c.in, out:c.out, cap:r91CapPng(c.caption)} : null; }).filter(Boolean);
    const r = await A.edRender({cuts:cuts, name:P.title || 'Edit', dir:D.dir});
    if(!r || !r.ok){ showToast('Render stopped: '+((r && r.error) || 'unknown'), {icon:'&#9888;&#65039;', duration:12000}); return; }
    const sh = D.shootId && r90Find ? r90Find(D.shootId) : null;
    S.edits.unshift({id:uid(), title:P.title, path:r.path, date:todayStr(), at:Date.now(), shootId:D.shootId || null, client:sh ? r90CliName(sh.clientId) : '', clientId:sh ? sh.clientId : null, caption:P.post_caption || '', len:Math.round(P.cuts.reduce(function(a, c){ return a + c.out - c.in; }, 0))});
    S.edits = S.edits.slice(0, 100); persist('business');
    showToast('Draft ready: '+String(r.path).split('/').pop(), {icon:'&#127916;', duration:9000});
    try{ A.edOpen(r.path); }catch(e){}
  } finally { R91.busy = ''; R91.prog = null; renderView(); }
};
if(r91App() && operatorApp.onEdProgress) operatorApp.onEdProgress(function(p){ if(R91.busy==='render'){ R91.prog = p.done+' of '+p.of; renderView(); } });
function r91Edit(id){ return r91S().edits.find(function(e){ return e.id===id; }); }
ACTIONS.r91Open = function(el, e, id){ const x = r91Edit(id), A = r91App(); if(x && A) A.edOpen(x.path); };
ACTIONS.r91Reveal = function(el, e, id){ const x = r91Edit(id), A = r91App(); if(x && A) A.edReveal(x.path); };
ACTIONS.r91SchedEdit = function(el, e, id){ const x = r91Edit(id); if(!x) return; ui.r91New = {file:x.path, title:x.title, caption:x.caption, clientId:x.clientId || '', plats:['ig', 'tt'], date:addDays(todayStr(), 1), time:'12:00'}; ui.socTab = 'schedule'; renderView(); };

// ---------------- the Schedule tab ----------------
function r91When(p){ return new Date(p.date+'T'+(p.time || '12:00')); }
function r91ScheduleHtml(){
  const S = r91S(), N = ui.r91New, now = Date.now();
  const cl = arr(state.business.clients);
  const form = N ? '<div class="card r91-c r91-form"><div class="r91-h"><h3>&#128197; Schedule a post</h3></div>'+
    '<div class="r91-fr"><button class="btn btn-sm" data-action="r91PickVideo">'+(N.file ? '&#127916; '+escapeHtml(String(N.file).split('/').pop()) : 'Pick the video')+'</button>'+
      (S.edits.length ? '<select class="input" id="r91FromEdit"><option value="">…or a draft</option>'+S.edits.slice(0, 20).map(function(e){ return '<option value="'+e.id+'">'+escapeHtml(e.title)+'</option>'; }).join('')+'</select>' : '')+
      '<select class="input" id="r91NC"><option value="">No client</option>'+cl.map(function(c){ return '<option value="'+c.id+'"'+(N.clientId===c.id ? ' selected' : '')+'>'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select></div>'+
    '<input class="input" id="r91NT" placeholder="Title" value="'+escapeHtml(N.title || '')+'">'+
    '<textarea class="input" id="r91NCap" rows="3" placeholder="Caption">'+escapeHtml(N.caption || '')+'</textarea>'+
    '<div class="r91-plats">'+R91_PLAT.map(function(p){ const on = arr(N.plats).indexOf(p[0]) >= 0; return '<button class="'+(on ? 'is-on' : '')+'" data-action="r91Plat" data-id="'+p[0]+'">'+p[2]+' '+p[1]+'</button>'; }).join('')+'</div>'+
    '<div class="r91-fr"><input class="input" type="date" id="r91ND" value="'+escapeHtml(N.date || todayStr())+'"><input class="input" type="time" id="r91NTm" value="'+escapeHtml(N.time || '12:00')+'"><span class="r91-sp"></span><button class="btn btn-ghost btn-sm" data-action="r91NewCancel">Cancel</button><button class="btn btn-primary btn-sm" data-action="r91NewSave">Schedule</button></div></div>'
    : '<div class="r91-top"><h3>Scheduled</h3><button class="btn btn-primary btn-sm" data-action="r91NewOpen">+ Schedule a post</button></div>';
  const up = S.posts.filter(function(p){ return p.status!=='posted'; }).sort(function(a, b){ return r91When(a) - r91When(b); });
  const done = S.posts.filter(function(p){ return p.status==='posted'; }).sort(function(a, b){ return (b.postedAt || 0) - (a.postedAt || 0); }).slice(0, 12);
  const row = function(p){
    const due = r91When(p).getTime() <= now && p.status!=='posted', c = p.clientId ? r90CliName(p.clientId) : '';
    return '<div class="r91-post'+(due ? ' is-due' : '')+(p.status==='posted' ? ' is-done' : '')+'"><div class="r91-pt"><b>'+escapeHtml(p.time ? (typeof r85T==='function' ? r85T(p.time) : p.time) : '')+'</b><span>'+escapeHtml(p.date===todayStr() ? 'Today' : fmtDateShort(p.date))+'</span></div>'+
      '<div class="r91-pw"><b>'+escapeHtml(p.title || 'Post')+'</b><small>'+arr(p.plats).map(function(id){ const x = R91_PLAT.find(function(q){ return q[0]===id; }); return x ? x[2] : ''; }).join(' ')+(c ? ' · '+escapeHtml(c) : '')+(p.caption ? ' · '+escapeHtml(p.caption.slice(0, 70))+(p.caption.length > 70 ? '…' : '') : '')+'</small></div>'+
      (p.status==='posted' ? '<em>posted</em>' : (p.caption ? '<button class="btn btn-ghost btn-sm" data-action="r91Copy" data-id="'+p.id+'">Copy caption</button>' : '')+(p.file ? '<button class="btn btn-ghost btn-sm" data-action="r91PostShow" data-id="'+p.id+'">Show video</button>' : '')+'<button class="btn '+(due ? 'btn-primary' : 'btn-ghost')+' btn-sm" data-action="r91Posted" data-id="'+p.id+'">Posted</button>')+
      '<button class="r90-x" data-action="r91PostDel" data-id="'+p.id+'" aria-label="Remove">&times;</button></div>';
  };
  return '<div class="r91">'+form+(N ? '<div class="r91-top"><h3>Scheduled</h3></div>' : '')+
    (up.length ? '<div class="card r91-c r91-list">'+up.map(row).join('')+'</div>' : '<div class="r90-empty">Nothing scheduled.</div>')+
    (done.length ? '<div class="r91-top"><h3>Posted</h3></div><div class="card r91-c r91-list">'+done.map(row).join('')+'</div>' : '')+'</div>';
}
function r91ReadNew(){ const N = ui.r91New; if(!N) return; const g = function(id){ const e = document.getElementById(id); return e ? e.value : null; };
  ['r91NT:title', 'r91NCap:caption', 'r91ND:date', 'r91NTm:time', 'r91NC:clientId'].forEach(function(k){ const p = k.split(':'), v = g(p[0]); if(v!=null) N[p[1]] = v; }); }
ACTIONS.r91NewOpen = function(){ ui.r91New = {plats:['ig', 'tt'], date:addDays(todayStr(), 1), time:'12:00', clientId:''}; renderView(); };
ACTIONS.r91NewCancel = function(){ ui.r91New = null; renderView(); };
ACTIONS.r91Plat = function(el, e, id){ r91ReadNew(); const N = ui.r91New; if(!N) return; const p = arr(N.plats), i = p.indexOf(id); if(i >= 0) p.splice(i, 1); else p.push(id); N.plats = p; renderView(); };
ACTIONS.r91PickVideo = async function(){ r91ReadNew(); const A = r91App(); if(!A) return; const r = await A.edPickFile('video'); if(r && ui.r91New){ ui.r91New.file = r.path; if(!ui.r91New.title) ui.r91New.title = String(r.path).split('/').pop().replace(/\.\w+$/, ''); renderView(); } };
document.addEventListener('change', function(e){ const t = e.target; if(!t || t.id!=='r91FromEdit' || !ui.r91New) return; r91ReadNew(); const x = r91Edit(t.value); if(x){ Object.assign(ui.r91New, {file:x.path, title:x.title, caption:ui.r91New.caption || x.caption, clientId:ui.r91New.clientId || x.clientId || ''}); renderView(); } });
ACTIONS.r91NewSave = function(){
  r91ReadNew(); const N = ui.r91New; if(!N) return;
  if(!N.date || !/^\d\d:\d\d$/.test(N.time || '')){ showToast('Pick a day and time.', {icon:'&#128197;'}); return; }
  r91S().posts.push({id:uid(), title:String(N.title || '').trim() || 'Post', caption:N.caption || '', file:N.file || '', plats:arr(N.plats), date:N.date, time:N.time, clientId:N.clientId || null, status:'scheduled'});
  persist('business'); ui.r91New = null; showToast('Scheduled.', {icon:'&#128197;'}); renderView();
};
function r91Post(id){ return r91S().posts.find(function(p){ return p.id===id; }); }
function r91CopyText(t){ try{ if(navigator.clipboard) return navigator.clipboard.writeText(t); }catch(e){} const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); }catch(e){} a.remove(); }
ACTIONS.r91Copy = function(el, e, id){ const p = r91Post(id); if(!p) return; r91CopyText(p.caption); showToast('Caption copied.', {icon:'&#128203;'}); };
ACTIONS.r91PostShow = function(el, e, id){ const p = r91Post(id), A = r91App(); if(p && p.file && A) A.edReveal(p.file); };
ACTIONS.r91Posted = function(el, e, id){ const p = r91Post(id); if(!p) return; p.status = 'posted'; p.postedAt = Date.now(); persist('business'); playTick(); renderView(); };
ACTIONS.r91PostDel = function(el, e, id){ const S = r91S(); S.posts = S.posts.filter(function(p){ return p.id!==id; }); persist('business'); renderView(); };
// post time: an alarm on the Mac and the iPhone, the caption ready
function r91Tick(){
  let ch = false; const now = Date.now();
  r91S().posts.forEach(function(p){
    if(p.status!=='scheduled' || r91When(p).getTime() > now) return;
    p.status = 'due'; ch = true;
    const plats = arr(p.plats).map(function(id){ const x = R91_PLAT.find(function(q){ return q[0]===id; }); return x ? x[1] : ''; }).filter(Boolean).join(', ');
    try{ new Notification('Time to post: '+(p.title || 'Post'), {body:(plats ? plats+'. ' : '')+(p.caption || '').slice(0, 120)}); }catch(e){}
    showToast('Time to post: '+(p.title || 'Post'), {icon:'&#128197;', duration:20000, actionLabel:'Copy caption', actionAction:'r91Copy', actionId:p.id});
  });
  if(ch){ persist('business'); try{ renderView(); }catch(e){} }
}
setInterval(r91Tick, 30000); setTimeout(r91Tick, 4000);

// ---------------- Social: the two new tabs ----------------
renderConversations = (function(base){
  return function(){
    const t = ui.socTab, mine = t==='editor' || t==='schedule';
    if(mine) ui.socTab = 'overview';
    let h; try{ h = base.apply(this, arguments); } finally { if(mine) ui.socTab = t; }
    const due = r91S().posts.filter(function(p){ return p.status==='due'; }).length;
    const tabs = '<div class="tab'+(t==='editor' ? ' active' : '')+'" data-action="socTab" data-id="editor">AI Editor</div><div class="tab'+(t==='schedule' ? ' active' : '')+'" data-action="socTab" data-id="schedule">Schedule'+(due ? ' <span class="r58-tn">'+due+'</span>' : '')+'</div>';
    const i = h.indexOf('sx-tabs');
    if(i >= 0){
      const start = h.lastIndexOf('<div', i), end = (function(){ let d = 0, k = start; const re = /<div\b|<\/div>/g; re.lastIndex = start; let mm; while((mm = re.exec(h))){ d += mm[0]==='</div>' ? -1 : 1; if(d===0) return mm.index; } return -1; })();
      if(end > 0){ let row = h.slice(start, end); if(mine) row = row.replace(/class="tab active"/g, 'class="tab"').replace(/class="seg-tab active"/g, 'class="seg-tab"'); h = h.slice(0, start)+row+tabs+h.slice(end); }
    }
    if(mine){
      const tpl = document.createElement('template'); tpl.innerHTML = h;
      const panel = tpl.content.querySelector('.tab-panel.sx'); if(panel){ panel.setAttribute('data-key', 'sx-'+t); panel.innerHTML = t==='editor' ? r91EditorHtml() : r91ScheduleHtml(); }
      h = tpl.innerHTML;
    }
    return h;
  };
})(renderConversations);

// Business → Shoots: "AI edit" on a shoot in the to-edit list
r90TabHtml = (function(base){
  return function(){ return base.apply(this, arguments).replace(/(<button class="btn btn-ghost btn-sm" data-action="r90Tasks" data-id="([^"]+)">\+ Tasks for all<\/button>)/g, function(m, b, id){ return '<button class="btn btn-sm" data-action="r91FromShoot" data-id="'+id+'">&#10024; AI edit</button>'+b; }); };
})(r90TabHtml);
ACTIONS.r91FromShoot = function(el, e, id){ const D = r91S().draft; D.shootId = id; D.plan = null; persist('business'); ui.view = 'convos'; ui.socTab = 'editor'; renderView(); };

// Op
OP_TOOLS.push({name:'schedule_post', description:'Schedule a social post (reel) for a day and time. He gets an alarm with the caption ready at post time.',
  input_schema:{type:'object', properties:{title:{type:'string'}, caption:{type:'string'}, date:{type:'string', description:'YYYY-MM-DD'}, time:{type:'string', description:'HH:MM 24h'}, platforms:{type:'array', items:{type:'string', enum:R91_PLAT.map(function(p){ return p[0]; })}}, client:{type:'string'}}, required:['title', 'date', 'time']}});
opRunTool = (function(base){
  return function(name, x){
    if(name!=='schedule_post') return base.apply(this, arguments);
    x = x || {};
    if(!/^\d{4}-\d\d-\d\d$/.test(x.date || '') || !/^\d\d:\d\d$/.test(x.time || '')) return 'need a date (YYYY-MM-DD) and time (HH:MM)';
    let cid = null; if(x.client){ const q = String(x.client).toLowerCase(); const c = arr(state.business.clients).find(function(c){ return String(c.business || c.name || '').toLowerCase().indexOf(q) >= 0; }); if(c) cid = c.id; }
    r91S().posts.push({id:uid(), title:String(x.title || 'Post'), caption:String(x.caption || ''), file:'', plats:arr(x.platforms).length ? arr(x.platforms) : ['ig', 'tt'], date:x.date, time:x.time, clientId:cid, status:'scheduled'});
    persist('business'); try{ renderView(); }catch(e){}
    return 'scheduled "'+x.title+'" for '+x.date+' '+x.time;
  };
})(opRunTool);
if(typeof R88_PLACES!=='undefined'){ R88_PLACES.splice(R88_PLACES.findIndex(function(p){ return p.id==='calendar'; }), 0, {id:'editor', l:'AI Editor', i:'&#10024;', v:'convos', s:{socTab:'editor'}}, {id:'schedule', l:'Schedule posts', i:'&#128197;', v:'convos', s:{socTab:'schedule'}}); }
