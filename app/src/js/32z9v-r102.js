// ============ ROUND 102 ============
// A Studio session = a shoot doc (or a brief) + its clips. Once both are in, Op logs the clips by himself the way the
// Algorithm says (section 4, step 1), remembers it, and only ever touches those clips. The queue shows each step.
const R102 = {logs:{}, words:{}, p:{}, at:{}, err:{}, noFind:false, busy:null, chain:Promise.resolve(), t:0};
const R102_MAX = 20, R102_CHUNK = 36;
function r102On(j){ return arr(j.clips).filter(function(c){ return c.on!==false; }); }
function r102HasDoc(j){ return !!(j.r98Vid || j.doc || String(j.brief || '').trim()); }
function r102Paired(j){ return r102HasDoc(j) && r102On(j).length > 0; }
function r102Names(q){ return (String(q || '').match(/\b[a-z]{1,4}_?\d{3,6}\b/ig) || []).map(function(x){ return x.toLowerCase(); }); }
function r102Done(j){ return r102On(j).filter(function(c){ return R102.logs[c.path]; }).length; }

// ---- the clips you chose stay the clips ----
r94LoadClips = (function(base){ return function(j){ if(j && j.r102Lock && arr(j.clips).length) return Promise.resolve(); return base.apply(this, arguments); }; })(r94LoadClips);
async function r102Load(j, res, quiet){
  if(!res || !arr(res.files).length) return false;
  j.r102Lock = false; const p = r94LoadClips(j, res, quiet); j.r102Lock = true; persist('business'); await p; return true;
}
async function r102ByName(j, q, quiet){
  const A = r94App(), N = r102Names(q); if(!N.length || !A || !A.edFindClips) return null;
  let L = arr(await A.edFindClips(N)); if(!L.length) return {ok:false, why:'not found'};
  // cameras reuse names: with two different C2001s, the client's folder decides, then the shoot's day. Never a guess.
  const sh = j.shootId && r90Find(j.shootId), words = (r94Cli(j) ? r94CliName(j) : '').toLowerCase().split(/[^a-z0-9]+/).filter(function(w){ return w.length > 3; });
  const inCli = function(f){ return words.some(function(w){ return f.path.toLowerCase().indexOf(w) >= 0; }); };
  const onDay = function(f){ return !!sh && Math.abs(f.mtime - new Date(sh.date+'T12:00:00').getTime()) < 36*3600000; };
  N.forEach(function(n){ [inCli, onDay].forEach(function(t){ const same = L.filter(function(f){ return f.base===n; }), yes = same.filter(t); if(same.length > 1 && yes.length && yes.length < same.length) L = L.filter(function(f){ return f.base!==n || yes.indexOf(f) >= 0; }); }); });
  const count = {}; L.forEach(function(f){ count[f.base] = (count[f.base] || 0) + 1; });
  const twice = N.filter(function(n){ return count[n] > 1; });
  if(twice.length) return {ok:false, why:'twice', name:twice[0], L:L};
  const missing = N.filter(function(n){ return !count[n]; }); if(missing.length) return {ok:false, why:'missing', name:missing[0]};
  const dir = L[0].path.slice(0, L[0].path.lastIndexOf('/'));
  await r102Load(j, {dir:dir, files:L}, quiet);
  return {ok:true, L:[{dir:dir, count:L.length}], dir:dir, n:L.length};
}
r94FindFor = (function(base){
  return async function(j, q){
    if(R102.noFind) return {ok:false, why:'pick the clips'};
    const r = await r102ByName(j, q, j!==r94S().mk); if(r) return r;
    if(j.r102Lock && arr(j.clips).length) return {ok:true, L:[{dir:j.dir, count:j.clips.length}], dir:j.dir, n:j.clips.length};
    return base.apply(this, arguments);
  };
})(r94FindFor);
// picking a doc no longer guesses a folder behind your back
r101UseDoc = (function(base){ return function(){ R102.noFind = true; try{ return base.apply(this, arguments); } finally { R102.noFind = false; } }; })(r101UseDoc);
ACTIONS.r102Clips = async function(){ const A = r94App(); if(!A || !A.edPickClips) return; const r = await A.edPickClips(); if(!r) return; if(!await r102Load(r94S().mk, r)) showToast('No video files in there.', {icon:'&#128193;'}); renderView(); };
ACTIONS.r94Folder = async function(){ const A = r94App(); if(!A) return; const d = await A.edPickFolder(); if(!d) return; if(!await r102Load(r94S().mk, await A.edList(d))) showToast('No video files in that folder.', {icon:'&#128193;'}); renderView(); };
ACTIONS.r94UseFind = async function(el, e, id){ const f = R93.finds && R93.finds[Number(id)], A = r94App(); if(f && A){ await r102Load(r94S().mk, await A.edList(f.dir)); renderView(); } };
ACTIONS.r94Find = async function(){
  const j = r94S().mk, i = document.getElementById('r94Find'); if(i) j.find = i.value; if(R93.finding) return;
  j.r102Lock = false; R93.finding = true; R93.finds = null; renderView();
  let r; try{ r = await r94FindFor(j, j.find); } finally { R93.finding = false; }
  if(r && r.ok){ R93.finds = r.L; j.r102Lock = true; persist('business'); }
  else { if(arr(j.clips).length) j.r102Lock = true; const w = r && r.why; showToast(w==='twice' ? 'There are different clips called '+r.name.toUpperCase()+'. Use Pick clips to choose one.' : w==='missing' ? 'Couldn’t find '+r.name.toUpperCase()+'. Is the drive plugged in?' : 'Couldn’t find it. Use Pick clips, or type a clip name (C2001) or the client and day.', {icon:'&#128193;', duration:9000}); }
  renderView();
};

// ---- Op's tools stay inside the session ----
function r102Ok(j, f, sound){
  f = String(f || ''); if(/\/\.\.?(\/|$)/.test(f)) return false;
  if(r102On(j).some(function(c){ return c.path===f; }) || f===j.ref) return true;
  if((j.song && j.song.path===f) || arr(j.sfx).some(function(x){ return x.path===f; })) return true;
  if(!sound) return false;
  const dirs = arr(r95S().setup.audio).concat(typeof r98A==='function' ? arr(r98A().sfx).concat(arr(r98A().music)) : []);
  return dirs.some(function(d){ return f.indexOf(String(d)+'/')===0; });
}
r95Tool = (function(base){
  return async function(j, name, x, ctx){
    x = x || {}; const C = r102On(j);
    const no = function(f){ return [{type:'text', text:'Not part of this session: '+f+'. Use only these clips:\n'+C.map(function(c){ return c.path; }).join('\n')}]; };
    if(C.length){
      if(name==='files' && (x.action==='list' || x.action==='find_shoot')) return [{type:'text', text:'This session’s footage is already chosen. Use only: '+JSON.stringify(C.map(function(c){ return {file:c.path, dur:c.dur}; }))}];
      if(name==='look' && !r102Ok(j, x.file)) return no(x.file);
      if(name==='listen' && !r102Ok(j, x.file, true)) return no(x.file);
      if((name==='render' || name==='finish') && x.cutlist){ const bad = arr(x.cutlist.cuts).find(function(c){ return !r102Ok(j, c && c.file); }); if(bad) return no(bad && bad.file); }
    }
    const r = await base.apply(this, arguments); r102Paint(j); return r;
  };
})(r95Tool);

// ---- the script and notes help Op understand what he hears (people never say it word for word) ----
function r102Script(j){
  const s = j.shootId && r90Find(j.shootId), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===j.r98Vid; });
  const raw = v ? arr(v.script).concat(arr(v.prompts).map(function(p){ return p.t; }), arr(v.prompts).map(function(p){ return p.x || ''; })) : String((j.doc && j.doc.text) || j.brief || '').split('\n');
  const seen = {}; return [].concat.apply([], raw.map(function(x){ return String(x || '').split(/(?<=[.?!])\s+|\s+→\s+/); })).map(function(x){ return x.replace(/^[\s\-•*\d.)]+/, '').trim(); }).filter(function(x){ const k = r102Tok(x).join(' '); if(!k || seen[k] || /^https?:/.test(x)) return false; return (seen[k] = true); }).slice(0, 80);
}
function r102Tok(x){ return String(x || '').toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean); }
function r102Match(lines, words){
  const T = []; arr(words).forEach(function(w){ r102Tok(w.w).forEach(function(t){ T.push({t:t, s:w.s, e:w.e}); }); });
  const lcs = function(a, i, n){ let prev = new Array(a.length + 1).fill(0); for(let y = i; y < i + n; y++){ const row = [0]; for(let x = 1; x <= a.length; x++) row[x] = a[x - 1]===T[y].t ? prev[x - 1] + 1 : Math.max(prev[x], row[x - 1]); prev = row; } return prev[a.length]; };
  return lines.map(function(line){
    const a = r102Tok(line).slice(0, 60), n = a.length, hits = [], need = n < 3 ? 1 : 0.5; if(!n) return {line:line, takes:[]};
    for(let i = 0; i < T.length; i++){ if(a.indexOf(T[i].t) < 0) continue; const len = Math.min(T.length - i, Math.max(n, Math.round(n*1.25))), m = lcs(a, i, n < 3 ? Math.min(n, T.length - i) : len)/n; if(m >= need){ let z = i + (n < 3 ? n : len) - 1; while(z > i && a.indexOf(T[z].t) < 0) z--; if(n >= 3){ const full = lcs(a, i, z - i + 1); while(z > i && lcs(a, i, z - i)===full) z--; } hits.push({i:i, z:z, m:m}); } }
    hits.sort(function(x, y){ return y.m - x.m || (x.z - x.i) - (y.z - y.i); }); const keep = [];
    hits.forEach(function(h){ if(keep.length < 5 && !keep.some(function(k){ return h.i <= k.z && k.i <= h.z; })) keep.push(h); });
    return {line:line, takes:keep.sort(function(x, y){ return x.i - y.i; }).map(function(h){ return {in:T[h.i].s, out:T[h.z].e, match:Math.round(h.m*100)+'%', heard:T.slice(h.i, h.z + 1).map(function(w){ return w.t; }).join(' ')}; })};
  });
}
async function r102Hear(j, c){
  if(R102.words[c.path]) return R102.words[c.path]; const t = await r94App().edTranscribe({file:c.path, hints:r102Script(j)});
  if(t && t.ok) R102.words[c.path] = arr(t.words); return t && t.ok ? R102.words[c.path] : null;
}
const R102_HOW = 'The script and notes are a guide, not a transcript. People paraphrase and speech recognition mishears, so a line that matches about 75% IS that line; use the script to work out misheard words and names. Captions say what was actually said, with the script’s spelling. More than one match for a line usually means retakes, or someone off camera reading it out first: check the picture for who is talking.';

// ---- the analysis: every clip logged once, then remembered ----
async function r102Clip(j, c, say){
  const A = r94App(); if(R102.logs[c.path]) return R102.logs[c.path];
  const had = A.edClipLog ? await A.edClipLog({file:c.path}) : null; if(had && had.log){ let redo = false; if(had.log.unheard){ try{ const t = await A.edTools(); redo = !!(t && t.whisper && t.model); }catch(e){} } if(!redo) return (R102.logs[c.path] = had.log); }
  const nm = r95Short(c.path), info = await A.edInfo(c.path); if(!info || !info.ok || !info.dur) throw new Error('Couldn’t read '+nm+'. Is the drive plugged in?');
  // one frame a second, as the Algorithm asks; a very long clip gets its frames spread out instead
  const every = Math.max(1, Math.ceil(info.dur/(R102_CHUNK*8))), span = R102_CHUNK*every, parts = Math.max(1, Math.ceil(info.dur/span)), total = parts*2 + 2;
  const pics = [], scores = []; let k = 0;
  for(let i = 0; i < parts; i++){
    const st = i*span, du = Math.min(span, info.dur - st); if(du < 0.3) break;
    say(k++/total, 'Watching '+nm+' ('+(i + 1)+' of '+parts+')');
    const s = await A.edSheet({file:c.path, start:st, dur:du, n:Math.max(4, Math.min(R102_CHUNK, Math.round(du/every)))}); if(s && s.ok) pics.push(s);
    say(k++/total, 'Checking sharpness and shake: '+nm);
    const z = await A.edScores({file:c.path, start:st, dur:du}); if(z && z.ok) scores.push.apply(scores, z.rows);
  }
  if(!pics.length) throw new Error('Couldn’t read the picture in '+nm);
  say(k++/total, 'Listening to '+nm);
  let words = '', heard = 'no speech found';
  if(info.audio){ const t = await r102Hear(j, c); if(t) words = t.map(function(w){ return w.w+'@'+w.s; }).join(' ').slice(0, 24000); else heard = 'the speech couldn’t be transcribed, so it was NOT checked. Work out what you can from the script, the notes and the picture'; }
  say(k++/total, 'Writing the log for '+nm);
  const ids = await aiModels(), model = arr(ids).indexOf('claude-opus-5-5') >= 0 ? 'claude-opus-5-5' : arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
  const body = [{type:'text', text:'Clip: '+nm+', '+info.dur+'s, '+info.w+'x'+info.h+', '+info.fps+' fps.\nPer second [t, blur (higher = softer), motion (higher = shakier)]: '+JSON.stringify(scores.map(function(s){ return [s.t, s.blur, s.motion]; })).slice(0, 16000)+'\nTranscript (word@seconds): '+(words || '('+heard+')')+(words ? '\nWhere the script shows up: '+JSON.stringify(r102Match(r102Script(j), R102.words[c.path]).filter(function(x){ return x.takes.length; })).slice(0, 12000) : '')+'\n'+R102_HOW+'\n\nThe shoot doc for the video it’s for:\n'+String(j.brief || (j.doc && j.doc.text) || '').slice(0, 8000)}];
  pics.forEach(function(s){ body.push({type:'text', text:'Frames left to right, top to bottom at '+s.times.join(', ')+'s'}); body.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:s.img}}); });
  body.push({type:'text', text:'Log this clip (Step 1 of the process). Only say what you can see, hear in the transcript, or read in the numbers. Answer with JSON only: {"summary":"","who":[""],"brand":[""],"speech":"","usable":[{"in":0,"out":0,"what":"","line":"","quality":"best|ok"}],"retakes":[{"line":"","takes":[[0,0]],"best":0}],"avoid":[{"in":0,"out":0,"why":""}],"not_checked":[""]}'});
  const res = await aiCall({model:model, max_tokens:6000, system:'You log raw footage for '+r95Name()+'’s video editor. Follow this Algorithm.\n\n'+r94Brain(j.niche), messages:[{role:'user', content:body}]});
  if(!res || !res.ok) throw new Error(aiErrLine(res));
  const txt = arr(res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join(''); let log;
  try{ log = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); }catch(e){ throw new Error('Op’s log for '+nm+' came back unreadable. Try again.'); }
  if(!words && info.audio && heard!=='no speech found') log.unheard = true;
  if(log.unheard) log.not_checked = arr(log.not_checked).concat([heard]);
  if(A.edClipLog) await A.edClipLog({file:c.path, log:log});
  return (R102.logs[c.path] = log);
}
function r102Analyze(j){
  if(R102.p[j.id]) return R102.p[j.id];
  const work = async function(){
    R102.busy = j.id; delete R102.err[j.id];
    for(;;){
      r94Stop(j); if(j.status==='draft' && (r94S().mk!==j || !r102Paired(j))) return;
      const L = r102On(j), c = L.find(function(x){ return !R102.logs[x.path]; }); if(!c){ for(const x of L) if(!R102.words[x.path]) try{ await r102Hear(j, x); }catch(e){} break; }
      await r102Clip(j, c, function(f, t){ r94Stop(j); const n = r102On(j).length; R102.at[j.id] = {f:(r102Done(j) + f)/Math.max(1, n), t:t+(n > 1 ? ' · clip '+(r102Done(j) + 1)+' of '+n : '')}; if(j.status!=='draft') j.stage = t; r102Paint(j); });
    }
  };
  const p = R102.chain.then(work).catch(function(e){ R102.err[j.id] = String(e && e.message || e).slice(0, 200); throw e; }).finally(function(){ delete R102.p[j.id]; delete R102.at[j.id]; R102.busy = null; r102Paint(j); });
  R102.chain = p.catch(function(){}); return (R102.p[j.id] = p);
}
// both in → it starts by itself (a short pause first, so you can untick clips)
function r102Auto(){
  const j = r94S().mk; if(!r94App() || R91.ready!==true || !r102Paired(j) || R102.p[j.id] || R102.err[j.id] || r102Done(j)===r102On(j).length) return;
  if(r102On(j).length > R102_MAX && !j.r102Go) return;
  clearTimeout(R102.t); R102.t = setTimeout(function(){ const k = r94S().mk; if(k===j && r102Paired(j) && !R102.p[j.id]) r102Analyze(j).catch(function(){}); r102Paint(j); }, 3000);
}
afterRenderHooks.push(function(){ try{ if(ui.view==='content') r102Auto(); }catch(e){} });
ACTIONS.r102Go = function(){ const j = r94S().mk; j.r102Go = true; delete R102.err[j.id]; r102Analyze(j).catch(function(){}); r102Paint(j); };

// ---- the edit: logs first, then Op cuts from them ----
r94Run = (function(base){
  return async function(j){
    const A = r94App(); j.status = 'planning'; j.err = '';
    if(!j.r102Lock && r102Names(j.find).length){ const r = await r102ByName(j, j.find, true); if(!r || !r.ok) throw new Error(r && r.why==='twice' ? 'There are different clips called '+r.name.toUpperCase()+'. Start it again with Pick clips.' : 'Couldn’t find '+j.find+' on your drives.'); }
    if(!arr(j.clips).length && j.dir) await r94LoadClips(j, await A.edList(j.dir), true);
    if(r102On(j).length) await r102Analyze(j);
    r94Stop(j); return base.apply(this, arguments);
  };
})(r94Run);
r95AgentTask = (function(base){
  return function(j){
    const L = r102On(j).filter(function(c){ return R102.logs[c.path]; });
    return base.apply(this, arguments)+(L.length ? '\n# The clip log (already done: start from it)\nUse ONLY the clips listed here. Don’t log them again: look or listen only to check an exact in/out point.\n'+L.map(function(c){ return c.path+'\n'+JSON.stringify(R102.logs[c.path])+(R102.words[c.path] ? '\nScript lines heard in it: '+JSON.stringify(r102Match(r102Script(j), R102.words[c.path]).filter(function(x){ return x.takes.length; })).slice(0, 12000) : '\n(speech not transcribed)'); }).join('\n\n').slice(0, 120000)+
      '\n\n# Script and speech\n'+R102_HOW+'\nDon’t stop to ask because the words differ from the script, or because a line was never said: cut what’s there and say so in your notes. If a clip has no transcript, still make a first version from the script, the notes and the picture, and list what you couldn’t hear under not_checked.\n' : '');
  };
})(r95AgentTask);
r94Queue = (function(base){ return function(j){ if(j.status==='draft' && !r102Paired(j)) return false; return base.apply(this, arguments); }; })(r94Queue);
ACTIONS.r94Make = (function(base){
  return function(){
    const j = r94S().mk, b = document.getElementById('r94Brief'); if(b) j.brief = b.value;
    if(!r102Paired(j)){ showToast(r102HasDoc(j) ? 'Pick the clips for it first.' : 'Pair it with a shoot doc or a brief first.', {icon:'&#128279;'}); return; }
    return base.apply(this, arguments);
  };
})(ACTIONS.r94Make);

// a video that only stopped because Op couldn’t hear goes back in line once he can
setTimeout(async function(){
  try{
    const A = r94App(); if(!A || !A.edTools) return; const t = await A.edTools(); if(!t || !t.whisper || !t.model) return;
    let n = 0; r94S().jobs.forEach(function(j){ if(j.status!=='waiting' || j.drop) return; const q = arr(j.chat).filter(function(m){ return m.who==='op'; }).pop(); if(!q || !/transcripts? (aren|isn)[’']?t (set up|available)/i.test(q.text)) return; r94Push(j, 'op', 'I can hear the clips now, so I’m picking this one back up.'); j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; n++; });
    if(n){ persist('business'); r94Work(); renderView(); }
  }catch(e){}
}, 4000);

// ---- what you see ----
function r102Steps(j){
  const st = j.status, s = String(j.stage || ''), n = r102On(j).length, done = r102Done(j), an = !!R102.p[j.id], at = R102.at[j.id];
  const cur = st==='queued' ? (n && done===n ? 1 : 0) : an || (n && done < n) ? 0 : /Premiere/.test(s) ? 3 : st==='rendering' || /render/i.test(s) ? 2 : 1;
  const pct = Math.round(100*(cur===0 ? 0.4*(at ? at.f : n ? done/n : 0) : cur===1 ? 0.4 + 0.3*Math.min(1, j.prog || 0) : cur===2 ? 0.8 : 0.95));
  return '<div class="r102-st" data-r102="'+j.id+'"><div class="r102-bar"><i style="width:'+pct+'%"></i></div><div class="r102-l">'+['Analyze', 'Plan the cut', 'Render', 'Premiere files', 'Review'].map(function(x, i){ return '<span class="'+(i < cur ? 'is-done' : i===cur && st!=='queued' && st!=='failed' ? 'is-on' : '')+'">'+(i < cur ? '&#10003; ' : '')+x+'</span>'; }).join('')+'</div><p>'+escapeHtml(st==='failed' ? (j.err || 'Stopped') : at ? at.t : s)+'</p></div>';
}
function r102Bar(j){
  const doc = r102HasDoc(j), L = r102On(j), n = L.length, d = r102Done(j), at = R102.at[j.id], err = R102.err[j.id];
  const slot = function(ok, t, x){ return '<div class="r102-s'+(ok ? ' is-ok' : '')+'"><i>'+(ok ? '&#10003;' : '')+'</i><div><b>'+t+'</b><span>'+escapeHtml(x)+'</span></div></div>'; };
  let say;
  if(!doc || !n) say = '<p>Pair the shoot doc with its clips. Op starts analyzing by himself.</p>';
  else if(err) say = '<p class="is-err">'+escapeHtml(err)+'</p><button class="btn btn-sm" data-action="r102Go">Try again</button>';
  else if(d===n) say = '<p>&#10003; Op knows '+(n===1 ? 'this clip' : 'these '+n+' clips')+'. Ready to make the edit.</p>';
  else if(n > R102_MAX && !j.r102Go && !R102.p[j.id]) say = '<p>That’s '+n+' clips. Untick what you don’t need first.</p><button class="btn btn-sm" data-action="r102Go">Analyze all '+n+'</button>';
  else say = '<div class="r102-bar"><i style="width:'+Math.round(100*(at ? at.f : d/n))+'%"></i></div><p>'+escapeHtml(at ? at.t : R102.busy && R102.busy!==j.id ? 'Waiting for the video Op is on' : 'Op is about to start')+'</p>';
  return '<section class="r94-c r102-ses" data-r102="'+j.id+'"><div class="r102-ss">'+slot(doc, 'Shoot doc', doc ? (j.title || (j.doc && j.doc.name) || 'Your brief') : 'Pick a video from a doc, or write the brief')+'<em>+</em>'+slot(n > 0, 'Clips', n ? (n===1 ? r95Short(L[0].path) : n+' clips')+(j.dir ? ' · '+j.dir.split('/').pop() : '') : 'Only these get used')+'</div>'+say+'</section>';
}
// (only this piece is redrawn while he works, so what you’re typing stays put)
function r102Paint(j){ try{ document.querySelectorAll('[data-r102="'+j.id+'"]').forEach(function(el){ el.outerHTML = el.classList.contains('r102-ses') ? r102Bar(j) : r102Steps(j); }); }catch(e){} }
document.addEventListener('input', function(e){ if(!e.target || e.target.id!=='r94Brief') return; const j = r94S().mk, was = r102HasDoc(j); j.brief = e.target.value; clearTimeout(R102.ti); R102.ti = setTimeout(function(){ persist('business'); if(was!==r102HasDoc(j)){ r102Paint(j); const m = document.querySelector('[data-action="r94Make"]'); if(m) m.disabled = !r102Paired(j); } r102Auto(); }, 1500); });
r94MakeHtml = (function(base){
  return function(){
    const j = r94S().mk; let h = base.apply(this, arguments);
    h = h.replace(/<button class="btn btn-ghost btn-sm" data-action="r94Folder">/, function(m){ return '<button class="btn btn-primary btn-sm" data-action="r102Clips">Pick clips</button>'+m; });
    h = h.replace('placeholder="e.g. Key Food shoot Dec 18"', 'placeholder="A clip (C2001) or Key Food Dec 18"');
    if(!r102Paired(j)) h = h.replace(/(<button class="btn btn-primary r94-make" data-action="r94Make")(?! disabled)/, '$1 disabled');
    return r102Bar(j)+h;
  };
})(r94MakeHtml);
r94QueueHtml = (function(base){
  return function(){
    const parts = base.apply(this, arguments).split('<div class="r94-q is-');
    let h = parts.map(function(p, i){
      if(!i || /^wait/.test(p)) return p; const m = /data-action="r94Cancel" data-id="([^"]+)"/.exec(p), j = m && r94Job(m[1]); if(!j) return p;
      return p.replace(/<u><i style="width:[^"]*"><\/i><\/u><small>[\s\S]*?<\/small><\/div>/, function(){ return r102Steps(j)+'</div>'; });
    }).join('<div class="r94-q is-');
    const d = r94S().mk; if(R102.p[d.id]) h = '<div class="r94-h2">Getting ready</div>'+r102Bar(d)+(/r94-empty/.test(h) ? '' : h);
    return h;
  };
})(r94QueueHtml);
