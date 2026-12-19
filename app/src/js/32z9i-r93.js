// ============ ROUND 93 ============
// The AI Editor as one thing (beta): 1 what we're making (client → niche, the brief, a reference video), 2 the footage
// ("Key Food shoot Dec 18" finds it on the drive, or pick a folder), 3 the cut (render a draft and/or export a
// Premiere project + captions), notes on each cut, and a brain that learns: anything you teach it, Op asks about,
// says back plainly, then files as a dated rule (general or for one niche). The brain document itself comes from your
// AI Editing project. Schedule now really posts, through your Zernio account (Zernio holds it, so the Mac can be off).

const R93_NICHES = [['contracting', 'Contracting', '🔨'], ['retail', 'Supermarket / retail', '🛒'], ['personal', 'Personal brand', '👤']];
function r93NicheName(id){ const n = R93_NICHES.find(function(x){ return x[0]===id; }); return n ? n[1] : 'General'; }
function r93ClientNiche(c){
  if(!c) return 'personal';
  if(c.r93Niche) return c.r93Niche;
  return /food|market|grocer|deli|retail|store|shop|bodega|bakery/i.test((c.business || '')+' '+(c.name || '')+' '+(c.industry || '')) ? 'retail' : 'contracting';
}
function r93S(){ const S = r91S(); S.rules = arr(S.rules); const D = S.draft; if(D.clientId==null) D.clientId = ''; if(!D.niche) D.niche = 'personal'; D.notes = arr(D.notes); return S; }
const R93 = {finds:null, finding:false, refFrames:[], zn:null, znBusy:'', znProg:null};

// ---------------- the brain: document + rules ----------------
function r93RulesFor(niche){ return r93S().rules.filter(function(r){ return r.scope==='general' || r.scope===niche; }); }
function r93Brain(niche){
  const S = r93S(), rules = r93RulesFor(niche);
  return (S.brain ? S.brain.slice(0, 140000) : '(No brain document yet: edit like a strong short-form editor.)')+
    '\n\n## This video’s niche: '+r93NicheName(niche)+'\nUse the '+r93NicheName(niche)+' playbook from Part 2 on top of the general rules.'+
    (rules.length ? '\n\n## Rules added since (newest first; these win over the document)\n'+rules.map(function(r){ return '- ['+r.date+(r.scope!=='general' ? ', '+r93NicheName(r.scope) : '')+'] '+r.text; }).join('\n') : '');
}

// ---------------- the screen ----------------
function r93EditorHtml(){
  const S = r93S(), D = S.draft, A = r91App();
  if(!A) return '<div class="r91"><div class="card r91-c"><h3>AI Editor</h3><p class="r91-p">Open Operator on your Mac: the editor needs your drive.</p></div></div>';
  if(R91.ready==null) r91Check();
  const words = r91Words(S.brain), cl = arr(state.business.clients).filter(function(c){ return typeof clientStageActive!=='function' || clientStageActive(c.stage); });
  const top = '<div class="r93-top"><h2>AI Editor <span class="r93-beta">beta</span></h2>'+
    '<span class="r93-bs">&#129504; '+(words ? words.toLocaleString()+' words' : 'no brain doc yet')+' · '+S.rules.length+' rule'+(S.rules.length===1 ? '' : 's')+(S.brainAt ? ' · doc from '+escapeHtml(fmtDateShort(S.brainAt)) : '')+'</span>'+
    '<button class="btn btn-ghost btn-sm" data-action="r91BrainImport">Import brain doc</button><button class="btn btn-ghost btn-sm" data-action="r91BrainEdit">'+(ui.r91BrainOpen ? 'Done' : 'View / paste')+'</button>'+
    (R91.ready ? '' : '<button class="btn btn-primary btn-sm" data-action="r91GetEngine"'+(R91.getting ? ' disabled' : '')+'>'+(R91.getting ? 'Getting the engine…' : 'Get the editing engine')+'</button>')+'</div>'+
    (ui.r91BrainOpen ? '<textarea class="input r91-bt" id="r91Brain" rows="14" placeholder="Paste the document from your AI Editing project">'+escapeHtml(S.brain)+'</textarea>' : '');
  // 1 · what we're making
  const nOpts = R93_NICHES.map(function(n){ return '<button class="'+(D.niche===n[0] ? 'is-on' : '')+'" data-action="r93Niche" data-id="'+n[0]+'">'+n[2]+' '+n[1]+'</button>'; }).join('');
  const ref = D.ref ? '<div class="r93-ref">'+(R93.refFrames[0] ? '<img src="data:image/jpeg;base64,'+R93.refFrames[0]+'" alt="">' : '<i></i>')+'<span><b>'+escapeHtml(String(D.ref).split('/').pop())+'</b><small>Reference video · Op watches it</small></span><button class="r90-x" data-action="r93RefDel" aria-label="Remove">&times;</button></div>' : '';
  const s1 = '<div class="card r91-c r93-step"><div class="r93-sh"><em>1</em><h3>What we’re making</h3></div>'+
    '<div class="r91-fr"><select class="input" id="r93Cli"><option value="">Me (personal brand)</option>'+cl.map(function(c){ return '<option value="'+c.id+'"'+(D.clientId===c.id ? ' selected' : '')+'>'+escapeHtml(c.business || c.name || 'Client')+'</option>'; }).join('')+'</select>'+
      '<select class="input" id="r91Len">'+R91_LENS.map(function(n){ return '<option value="'+n+'"'+(Number(D.len)===n ? ' selected' : '')+'>'+n+' sec</option>'; }).join('')+'</select></div>'+
    '<div class="r93-ns">'+nOpts+'</div>'+
    '<textarea class="input r91-brief" id="r91Brief" rows="3" placeholder="The brief: what the video is, the script, the hook you want, who it’s for…">'+escapeHtml(D.brief || '')+'</textarea>'+
    (ref || '<button class="r92-plus" data-action="r93RefPick">+ Reference video (the one you showed on the shoot)</button>')+'</div>';
  // 2 · footage
  const finds = R93.finds && R93.finds.length > 1 ? '<div class="r93-finds">'+R93.finds.map(function(f, i){ return '<button data-action="r93UseFind" data-id="'+i+'"'+(f.dir===D.dir ? ' class="is-on"' : '')+'>&#128193; '+escapeHtml(f.dir.replace(/^\/Volumes\//, ''))+' <span>'+f.count+' clips</span></button>'; }).join('')+'</div>' : '';
  const on = D.clips.filter(function(c){ return c.on; }).length;
  const clips = D.clips.length ? '<div class="r91-clips">'+D.clips.map(function(c, i){ const th = R91.thumbs[c.path]; return '<button class="r91-clip'+(c.on ? ' is-on' : '')+'" data-action="r91Clip" data-id="'+i+'" title="'+escapeHtml(c.name)+'">'+(th ? '<img src="data:image/jpeg;base64,'+th+'" alt="">' : '<i></i>')+'<b>'+escapeHtml(c.name.split('/').pop())+'</b><span>'+(c.dur ? r91Sec(c.dur) : '…')+'</span><u>'+(c.on ? '&#10003;' : '')+'</u></button>'; }).join('')+'</div>' : '';
  const s2 = '<div class="card r91-c r93-step"><div class="r93-sh"><em>2</em><h3>The footage</h3></div>'+
    '<div class="r91-fr"><input class="input r93-find" id="r93Find" placeholder="e.g. Key Food shoot Dec 18" value="'+escapeHtml(D.find || '')+'"><button class="btn btn-sm" data-action="r93Find"'+(R93.finding ? ' disabled' : '')+'>'+(R93.finding ? 'Looking…' : 'Find it')+'</button><button class="btn btn-ghost btn-sm" data-action="r91Folder">Pick a folder</button></div>'+
    finds+(D.dir ? '<div class="r91-dir">&#128193; '+escapeHtml(D.dir)+' <span>'+on+' of '+D.clips.length+' clips</span>'+(D.clips.length ? '<button class="r91-l" data-action="r91AllClips">'+(on===D.clips.length ? 'None' : 'All')+'</button>' : '')+'</div>' : '')+clips+'</div>';
  const go = '<div class="r93-go"><button class="btn btn-primary r93-make" data-action="r93Make"'+(R91.ready && on && !R91.busy ? '' : ' disabled')+'>'+(R91.busy==='plan' ? 'Op is watching the clips… '+escapeHtml(R91.prog || '') : D.plan ? 'Make a new cut' : '✨ Make the edit')+'</button></div>';
  // 3 · the cut
  const s3 = D.plan ? r93CutHtml() : '';
  const left = '<div class="r93-l">'+s1+s2+go+s3+'</div>';
  const right = '<div class="r93-r">'+r93TeachHtml()+r93LogHtml()+r91EditsHtml()+'</div>';
  return '<div class="r93">'+top+'<div class="r93-grid">'+left+right+'</div></div>';
}
function r93CutHtml(){
  const D = r93S().draft;
  let h = r91PlanHtml();
  h = h.replace('<h3>&#9986;&#65039; The cut</h3>', '<div class="r93-sh"><em>3</em><h3>The cut</h3></div>');
  const cut = h.indexOf('<div class="r91-go"><input class="input r91-redo"');
  if(cut >= 0) h = h.slice(0, cut)+
    '<div class="r93-notes"><textarea class="input" id="r93Note" rows="2" placeholder="Notes on this cut: what’s off, what to change…"></textarea>'+
    (D.notes.length ? '<div class="r93-nl">'+D.notes.slice(-4).map(function(n){ return '<span>'+escapeHtml(n.text)+'</span>'; }).join('')+'</div>' : '')+'</div>'+
    '<div class="r91-go"><button class="btn btn-sm" data-action="r93Redo"'+(R91.busy ? ' disabled' : '')+'>Redo with these notes</button><span class="r91-sp"></span>'+
    '<button class="btn btn-sm" data-action="r93Premiere"'+(R91.busy ? ' disabled' : '')+'>Export for Premiere</button>'+
    '<button class="btn btn-primary btn-sm" data-action="r91Render"'+(R91.busy || !R91.ready ? ' disabled' : '')+'>'+(R91.busy==='render' ? 'Rendering… '+escapeHtml(R91.prog || '') : 'Render the draft')+'</button></div></div>';
  return h;
}

// ---------------- teaching it ----------------
function r93TeachHtml(){
  const T = ui.r93T, D = r93S().draft;
  let body = '';
  if(!T) body = '<textarea class="input" id="r93TeachIn" rows="2" placeholder="Teach it something: a rule, a fix, a way you like it done…"></textarea><div class="r91-go"><button class="btn btn-primary btn-sm" data-action="r93Teach">Add</button></div>';
  else if(T.step==='offer') body = '<p class="r93-tq">Make that a rule for next time?</p><p class="r93-tt">“'+escapeHtml(T.text)+'”</p><div class="r91-go"><button class="btn btn-ghost btn-sm" data-action="r93TeachX">Just this video</button><button class="btn btn-primary btn-sm" data-action="r93TeachAsk">Make it a rule</button></div>';
  else if(T.busy) body = '<p class="r93-tq">Op is thinking it through…</p><p class="r93-tt">“'+escapeHtml(T.text)+'”</p>';
  else if(T.step==='questions') body = '<p class="r93-tt">“'+escapeHtml(T.text)+'”</p><p class="r93-tq">A couple of questions so it’s exact:</p><ol class="r93-qs">'+T.qs.map(function(q){ return '<li>'+escapeHtml(q)+'</li>'; }).join('')+'</ol><textarea class="input" id="r93TeachA" rows="3" placeholder="Your answers"></textarea><div class="r91-go"><button class="btn btn-ghost btn-sm" data-action="r93TeachX">Cancel</button><button class="btn btn-primary btn-sm" data-action="r93TeachAnswer">Answer</button></div>';
  else if(T.step==='confirm') body = '<p class="r93-tq">This is what goes in the brain:</p><textarea class="input r93-rule" id="r93Rule" rows="3">'+escapeHtml(T.rule)+'</textarea>'+
    '<div class="r93-ns r93-sc">'+[['general', 'Every video', '🌐']].concat(R93_NICHES).map(function(n){ return '<button class="'+(T.scope===n[0] ? 'is-on' : '')+'" data-action="r93Scope" data-id="'+n[0]+'">'+n[2]+' '+n[1]+'</button>'; }).join('')+'</div>'+
    (T.conflicts ? '<p class="r93-cf">&#9888;&#65039; '+escapeHtml(T.conflicts)+'</p>' : '')+
    '<div class="r91-go"><button class="btn btn-ghost btn-sm" data-action="r93TeachX">Cancel</button><button class="btn btn-primary btn-sm" data-action="r93TeachSave">Add to the brain</button></div>';
  return '<div class="card r91-c r93-teach"><div class="r91-h"><h3>&#127891; Teach it</h3></div>'+body+'</div>';
}
function r93LogHtml(){
  const R = r93S().rules;
  return '<div class="card r91-c r93-log"><div class="r91-h"><h3>&#128221; What it’s learned</h3><span class="r91-n">'+R.length+'</span></div>'+
    (R.length ? R.slice(0, 40).map(function(r){ return '<div class="r93-lr"><span class="r93-ld">'+escapeHtml(fmtDateShort(r.date))+'</span><p>'+escapeHtml(r.text)+'</p><em>'+(r.scope==='general' ? 'all' : escapeHtml(r93NicheName(r.scope)))+'</em><button class="r90-x" data-action="r93RuleDel" data-id="'+r.id+'" aria-label="Remove">&times;</button></div>'; }).join('')
      : '<div class="r90-empty">Nothing yet. Every rule you teach it lands here, dated.</div>')+'</div>';
}
async function r93Ask(sys, user){
  const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
  const res = await aiCall({model:model, max_tokens:900, system:sys, messages:[{role:'user', content:user}]});
  if(!res || !res.ok) throw new Error(aiErrLine(res));
  const t = arr(res.j && res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
  const m = t.match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : '{}');
}
const R93_TEACH_SYS = 'You keep the rulebook (the Algorithm) for an AI video editor (short-form vertical: Reels/TikTok/Shorts). Niches: contracting, retail (supermarket/retail), personal (his personal brand). '+
  'He is adding something to the rulebook. Your job: make sure it becomes one exact, usable rule he understands. Ask questions only when the rule would be vague without them (numbers, when it applies, which niche). '+
  'Answer with JSON only: {"questions":[up to 3 short questions, or empty],"rule":"the rule, one or two plain sentences, imperative, with numbers when they matter","scope":"general|contracting|retail|personal","conflicts":"if it changes or contradicts an existing rule, say which, plainly; else empty"}';
function r93TeachCtx(){ const S = r93S(); return 'Current niche on screen: '+r93NicheName(S.draft.niche)+'.\nExisting rules:\n'+(S.rules.slice(0, 60).map(function(r){ return '- ('+r.scope+') '+r.text; }).join('\n') || '(none)'); }
async function r93TeachRun(answers){
  const T = ui.r93T; if(!T) return;
  T.busy = true; renderView();
  try{
    const j = await r93Ask(R93_TEACH_SYS, r93TeachCtx()+'\n\nWhat he wants to add: '+T.text+(answers ? '\n\nHis answers to your questions ('+T.qs.join(' / ')+'): '+answers+'\nNow give the final rule (no more questions).' : ''));
    const qs = arr(j.questions).filter(Boolean).slice(0, 3);
    T.rule = String(j.rule || T.text); T.scope = /^(general|contracting|retail|personal)$/.test(j.scope) ? j.scope : 'general'; T.conflicts = String(j.conflicts || '');
    if(qs.length && !answers){ T.qs = qs; T.step = 'questions'; } else T.step = 'confirm';
  }catch(e){ showToast(String(e.message || e), {icon:'&#9888;&#65039;', duration:9000}); T.rule = T.text; T.scope = 'general'; T.step = 'confirm'; }
  finally { T.busy = false; renderView(); }
}
ACTIONS.r93Teach = function(){ const i = document.getElementById('r93TeachIn'), t = i && i.value.trim(); if(!t){ if(i) i.focus(); return; } ui.r93T = {text:t, step:'ask'}; r93TeachRun(null); };
ACTIONS.r93TeachAsk = function(){ if(ui.r93T){ ui.r93T.step = 'ask'; r93TeachRun(null); } };
ACTIONS.r93TeachAnswer = function(){ const a = document.getElementById('r93TeachA'), v = a && a.value.trim(); if(!v){ if(a) a.focus(); return; } r93TeachRun(v); };
ACTIONS.r93Scope = function(el, e, id){ const T = ui.r93T; if(!T) return; const r = document.getElementById('r93Rule'); if(r) T.rule = r.value; T.scope = id; renderView(); };
ACTIONS.r93TeachX = function(){ ui.r93T = null; renderView(); };
ACTIONS.r93TeachSave = function(){
  const T = ui.r93T; if(!T) return; const r = document.getElementById('r93Rule'), text = String(r ? r.value : T.rule).trim(); if(!text) return;
  r93S().rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:text.slice(0, 600), scope:T.scope || 'general', from:T.text.slice(0, 600)});
  persist('business'); ui.r93T = null; playTick(); showToast('In the brain'+(T.scope && T.scope!=='general' ? ' for '+r93NicheName(T.scope) : '')+'.', {icon:'&#129504;'}); renderView();
};
ACTIONS.r93RuleDel = function(el, e, id){ uiConfirm('Take this rule out of the brain?', function(){ const S = r93S(); S.rules = S.rules.filter(function(r){ return r.id!==id; }); persist('business'); renderView(); }); };

// ---------------- inputs ----------------
document.addEventListener('change', function(e){
  const t = e.target; if(!t) return; const S = r93S(), D = S.draft;
  if(t.id==='r93Cli'){ D.clientId = t.value; const c = arr(state.business.clients).find(function(x){ return x.id===t.value; }); D.niche = r93ClientNiche(c); persist('business'); renderView(); }
  if(t.id==='r93Find'){ D.find = t.value; persist('business'); }
});
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.id==='r93Find'){ e.preventDefault(); ACTIONS.r93Find(); } });
ACTIONS.r93Niche = function(el, e, id){ const D = r93S().draft; D.niche = id; const c = arr(state.business.clients).find(function(x){ return x.id===D.clientId; }); if(c){ c.r93Niche = id; } persist('business'); playTick(); renderView(); };
ACTIONS.r93RefPick = async function(){ const A = r91App(); if(!A) return; const r = await A.edPickFile('video'); if(!r) return; const D = r93S().draft; D.ref = r.path; persist('business'); R93.refFrames = []; renderView(); r93RefFrames(); };
ACTIONS.r93RefDel = function(){ const D = r93S().draft; D.ref = null; R93.refFrames = []; persist('business'); renderView(); };
async function r93RefFrames(){
  const D = r93S().draft, A = r91App(); if(!D.ref || !A || !R91.ready) return [];
  if(R93.refFrames.length && R93.refFor===D.ref) return R93.refFrames;
  let p = null; try{ p = await A.edProbe(D.ref); }catch(e){}
  const d = (p && p.dur) || 15, n = Math.min(8, Math.max(4, Math.round(d/3))), t = []; for(let k = 0; k < n; k++) t.push(Math.round(d*(k + 0.5)/n*10)/10);
  let f = []; try{ f = await A.edFrames(D.ref, t, 320); }catch(e){}
  R93.refFrames = f.filter(Boolean); R93.refFor = D.ref; R93.refTimes = t; R93.refDur = d; renderView(); return R93.refFrames;
}
// "Key Food shoot Dec 18" → the client and the day
function r93ParseFind(q){
  q = String(q || ''); const low = q.toLowerCase();
  let best = null; arr(state.business.clients).forEach(function(c){ [c.business, c.name].filter(Boolean).forEach(function(n){ const k = String(n).toLowerCase(); if(k && low.indexOf(k) >= 0 && (!best || k.length > best.k.length)) best = {k:k, c:c, n:n}; }); });
  let client = best ? best.n : q.replace(/\b(shoot|from|on|the|footage|clips|of|for)\b/gi, ' ').replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{1,2}(st|nd|rd|th)?\b/gi, ' ').replace(/\d{1,4}[\/.-]\d{1,2}([\/.-]\d{2,4})?/g, ' ').replace(/\b(today|yesterday)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  const y = Number(todayStr().slice(0, 4)); let date = null, m;
  if(/\btoday\b/.test(low)) date = todayStr(); else if(/\byesterday\b/.test(low)) date = addDays(todayStr(), -1);
  else if((m = low.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) date = m[1]+'-'+String(m[2]).padStart(2, '0')+'-'+String(m[3]).padStart(2, '0');
  else if((m = low.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})\b/))){ const mo = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[1]) + 1; date = y+'-'+String(mo).padStart(2, '0')+'-'+String(m[2]).padStart(2, '0'); if(date > todayStr()) date = (y - 1)+date.slice(4); }
  else if((m = low.match(/\b(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/))){ const yy = m[3] ? (m[3].length===2 ? '20'+m[3] : m[3]) : String(y); date = yy+'-'+String(m[1]).padStart(2, '0')+'-'+String(m[2]).padStart(2, '0'); }
  return {client:client, clientId:best ? best.c.id : null, date:date};
}
ACTIONS.r93Find = async function(){
  const A = r91App(); if(!A || R93.finding) return;
  const i = document.getElementById('r93Find'), S = r93S(), D = S.draft; D.find = i ? i.value : D.find;
  const P = r93ParseFind(D.find);
  if(!P.client && !P.date){ showToast('Say the client and the day, like “Key Food Dec 18”.', {icon:'&#128193;'}); return; }
  if(P.clientId && P.clientId!==D.clientId){ D.clientId = P.clientId; D.niche = r93ClientNiche(arr(state.business.clients).find(function(c){ return c.id===P.clientId; })); }
  R93.finding = true; R93.finds = null; renderView();
  let L = []; try{ L = await A.edFind({client:P.client, date:P.date}); }catch(e){}
  R93.finding = false; R93.finds = L;
  if(!L.length){ showToast('Couldn’t find it. Is the drive plugged in? Folders should look like Drive / '+(P.client || 'Client')+' / '+(P.date || 'YYYY-MM-DD')+'.', {icon:'&#128193;', duration:10000}); renderView(); return; }
  if(!D.shootId && P.date && typeof r90Shoots==='function'){ const sh = r90Shoots().find(function(s){ return s.date===P.date && (!P.clientId || s.clientId===P.clientId); }); if(sh) D.shootId = sh.id; }
  persist('business');
  r91LoadClips(await A.edList(L[0].dir));
};
ACTIONS.r93UseFind = async function(el, e, id){ const f = R93.finds && R93.finds[Number(id)], A = r91App(); if(f && A) r91LoadClips(await A.edList(f.dir)); };

// ---------------- making the cut (with the niche, the rules, the reference) ----------------
function r93Prompt(D, S, redo){
  const sh = D.shootId && typeof r90Find==='function' ? r90Find(D.shootId) : null;
  const log = sh ? arr(sh.videos).map(function(v){ return '- '+r90Kind(v.kind)[1]+': '+v.title+(v.rec ? ' (recorded)' : ' (planned, not recorded)')+(v.note ? ' — note: '+v.note : '')+(v.review ? ' — needs review' : ''); }).join('\n') : '';
  const c = arr(state.business.clients).find(function(x){ return x.id===D.clientId; });
  return 'You are Op, Andre’s AI video editor. Follow your brain below.\n\n# Your brain\n'+r93Brain(D.niche)+'\n\n'+
    '# This job\nClient: '+(c ? (c.business || c.name) : 'Andre himself (personal brand)')+'\nTarget length: about '+D.len+' seconds.\nBrief: '+(D.brief || '(none: make the strongest video the clips support)')+'\n'+
    (sh ? '\nShoot log ('+sh.date+'):\n'+log+(sh.notes ? '\nShoot notes: '+sh.notes : '')+'\n' : '')+
    (D.ref ? '\nA reference video comes first (frames below): match its structure, pacing and style, not its content.\n' : '')+
    (D.notes.length ? '\nAndre’s notes on earlier cuts of this video:\n'+D.notes.map(function(n){ return '- '+n.text; }).join('\n')+'\n' : '')+
    (redo ? '\nChange from the last cut: '+redo+'\nLast cut: '+JSON.stringify(D.plan && D.plan.cuts)+'\n' : '')+
    '\nEach clip below has its number, length and frames at given times. Choose cuts (in/out in seconds inside the clip). Hook first.\n'+
    'Answer with JSON only:\n{"title":"","hook":"","cuts":[{"clip":1,"in":0.0,"out":2.0,"caption":"","why":""}],"post_caption":"","notes":""}';
}
r91Prompt = r93Prompt;
async function r93Plan(redo){
  const S = r93S(), D = S.draft, A = r91App(); if(!A || R91.busy) return;
  const t = document.getElementById('r91Brief'); if(t) D.brief = t.value;
  const use = D.clips.map(function(c, i){ return {c:c, i:i}; }).filter(function(x){ return x.c.on; }).slice(0, 24);
  if(!use.length){ showToast('Pick some clips first.', {icon:'&#127916;'}); return; }
  R91.busy = 'plan'; R91.prog = ''; renderView();
  try{
    const content = [{type:'text', text:r93Prompt(D, S, redo)}];
    if(D.ref){ const rf = await r93RefFrames(); if(rf.length){ content.push({type:'text', text:'Reference video: '+String(D.ref).split('/').pop()+' · '+Math.round(R93.refDur || 0)+'s · frames at '+arr(R93.refTimes).join('s, ')+'s'}); rf.forEach(function(b){ content.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); }); } }
    const per = use.length <= 6 ? 4 : use.length <= 12 ? 3 : 2;
    for(const x of use){
      const d = x.c.dur || 4, times = []; for(let k = 0; k < per; k++) times.push(Math.round(d*(k + 0.5)/per*10)/10);
      let fr = []; try{ fr = await A.edFrames(x.c.path, times, 320); }catch(e){}
      content.push({type:'text', text:'Clip '+(x.i + 1)+': '+x.c.name+' · '+(x.c.dur || '?')+'s · frames at '+times.join('s, ')+'s'});
      fr.forEach(function(b){ if(b) content.push({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b}}); });
      R91.prog = 'clip '+(x.i + 1)+' of '+D.clips.length; renderView();
    }
    R91.prog = 'writing the cut'; renderView();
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
r91Plan = r93Plan;
ACTIONS.r93Make = function(){ r93Plan(null); };
ACTIONS.r93Redo = async function(){
  const i = document.getElementById('r93Note'), v = i && i.value.trim(); if(!v){ if(i) i.focus(); return; }
  const D = r93S().draft; D.notes.push({date:todayStr(), text:v.slice(0, 1000)}); persist('business');
  await r93Plan(v);
  ui.r93T = {text:v, step:'offer'}; renderView();
};

// ---------------- Premiere: an XML project + captions ----------------
function r93X(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function r93Rate(fps){ fps = Number(fps) || 30; const tb = Math.round(fps), ntsc = Math.abs(fps - tb) > 0.01 || [24, 30, 60].indexOf(tb) >= 0 && Math.abs(fps - tb*1000/1001) < 0.01; return {tb:tb, ntsc:ntsc && Math.abs(fps - tb) > 0.01}; }
function r93Url(p){ return 'file://localhost'+String(p).split('/').map(function(x){ return encodeURIComponent(x); }).join('/'); }
function r93Xml(plan, clips, meta){
  const SEQ = 30, W = 1080, H = 1920; let t = 0; const v = [], a = [], files = {}, marks = [];
  plan.cuts.forEach(function(c, i){
    const cl = clips[c.clip]; if(!cl) return; const m = meta[cl.path] || {};
    const R = r93Rate(m.fps), sIn = Math.round(c.in*R.tb), sOut = Math.round(c.out*R.tb), len = Math.max(1, Math.round((c.out - c.in)*SEQ));
    const fid = files[cl.path] || (files[cl.path] = 'file-'+(Object.keys(files).length + 1)), first = !v.some(function(x){ return x.indexOf('id="'+fid+'"') >= 0; });
    const rate = '<rate><timebase>'+R.tb+'</timebase><ntsc>'+(R.ntsc ? 'TRUE' : 'FALSE')+'</ntsc></rate>';
    const dur = Math.round((m.dur || cl.dur || c.out)*R.tb);
    const file = first ? '<file id="'+fid+'"><name>'+r93X(cl.name.split('/').pop())+'</name><pathurl>'+r93X(r93Url(cl.path))+'</pathurl>'+rate+'<duration>'+dur+'</duration><media><video><samplecharacteristics>'+rate+'<width>'+(m.w || 1920)+'</width><height>'+(m.h || 1080)+'</height></samplecharacteristics></video>'+(m.audio!==false ? '<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>' : '')+'</media></file>' : '<file id="'+fid+'"/>';
    const sc = m.w && m.h ? Math.round(Math.max(W/m.w, H/m.h)*1000)/10 : 100;
    v.push('<clipitem id="v'+(i + 1)+'"><name>'+r93X(cl.name.split('/').pop())+'</name><enabled>TRUE</enabled><duration>'+dur+'</duration>'+rate+'<start>'+t+'</start><end>'+(t + len)+'</end><in>'+sIn+'</in><out>'+sOut+'</out>'+file+
      '<filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype><parameter authoringApp="PremierePro"><parameterid>scale</parameterid><name>Scale</name><valuemin>0</valuemin><valuemax>1000</valuemax><value>'+sc+'</value></parameter></effect></filter>'+
      '<link><linkclipref>v'+(i + 1)+'</linkclipref><mediatype>video</mediatype><trackindex>1</trackindex><clipindex>'+(i + 1)+'</clipindex></link>'+(m.audio!==false ? '<link><linkclipref>a'+(i + 1)+'</linkclipref><mediatype>audio</mediatype><trackindex>1</trackindex><clipindex>'+(i + 1)+'</clipindex></link>' : '')+'</clipitem>');
    if(m.audio!==false) a.push('<clipitem id="a'+(i + 1)+'"><name>'+r93X(cl.name.split('/').pop())+'</name><enabled>TRUE</enabled><duration>'+dur+'</duration>'+rate+'<start>'+t+'</start><end>'+(t + len)+'</end><in>'+sIn+'</in><out>'+sOut+'</out><file id="'+fid+'"/><sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>');
    if(c.caption) marks.push('<marker><name>'+r93X(c.caption)+'</name><comment>'+r93X(c.why || '')+'</comment><in>'+t+'</in><out>'+(t + len)+'</out></marker>');
    t += len;
  });
  const srate = '<rate><timebase>'+SEQ+'</timebase><ntsc>FALSE</ntsc></rate>';
  return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="sequence-1"><name>'+r93X(plan.title || 'Edit')+'</name><duration>'+t+'</duration>'+srate+
    '<timecode>'+srate+'<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode>'+
    '<media><video><format><samplecharacteristics>'+srate+'<width>'+W+'</width><height>'+H+'</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></format><track>'+v.join('')+'</track></video>'+
    '<audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format><track>'+a.join('')+'</track></audio></media>'+marks.join('')+'</sequence></xmeml>\n';
}
function r93Srt(plan){
  let t = 0, n = 0; const ts = function(s){ const ms = Math.round(s*1000), h = Math.floor(ms/3600000), m = Math.floor(ms/60000) % 60, sec = Math.floor(ms/1000) % 60; return String(h).padStart(2, '0')+':'+String(m).padStart(2, '0')+':'+String(sec).padStart(2, '0')+','+String(ms % 1000).padStart(3, '0'); };
  return plan.cuts.map(function(c){ const d = c.out - c.in, a = t; t += d; if(!c.caption) return ''; n++; return n+'\n'+ts(a)+' --> '+ts(t)+'\n'+c.caption+'\n'; }).filter(Boolean).join('\n');
}
ACTIONS.r93Premiere = async function(){
  const S = r93S(), D = S.draft, P = D.plan, A = r91App(); if(!A || !P) return;
  if(!R91.ready){ showToast('Get the editing engine first (top of the editor).', {icon:'&#9881;&#65039;'}); return; }
  const meta = {}; for(const c of P.cuts){ const cl = D.clips[c.clip]; if(cl && !meta[cl.path]){ try{ meta[cl.path] = await A.edProbe(cl.path) || {}; }catch(e){ meta[cl.path] = {}; } } }
  const base = String(P.title || 'Edit').replace(/[^\w .-]+/g, '').trim() || 'Edit';
  const x = await A.edWriteEdit({dir:D.dir, name:base+'.xml', text:r93Xml(P, D.clips, meta)});
  if(!x || !x.ok){ showToast('Couldn’t write it: '+((x && x.error) || ''), {icon:'&#9888;&#65039;'}); return; }
  const srt = r93Srt(P); if(srt) await A.edWriteEdit({dir:D.dir, name:base+'.srt', text:srt});
  showToast('Premiere project saved. In Premiere: File → Import → '+base+'.xml'+(srt ? ' (captions: '+base+'.srt)' : ''), {icon:'&#127916;', duration:12000});
  try{ A.edReveal(x.path); }catch(e){}
};

// ---------------- Social → AI Editor uses the new screen ----------------
r91EditorHtml = r93EditorHtml;

// ---------------- Schedule: really posting, through Zernio ----------------
const R93_ZP = {instagram:'📸', facebook:'📘', tiktok:'🎵', youtube:'▶️', linkedin:'💼', twitter:'𝕏', threads:'@', pinterest:'📌', bluesky:'🦋', googlebusiness:'📍'};
async function r93ZnLoad(force){
  const A = r91App(); if(!A || !A.znAccounts) return;
  if(R93.zn && !force && (R93.zn.ok || R93.zn.loading)) return;
  R93.zn = {loading:true};
  let r = null; try{ r = await A.znAccounts(); }catch(e){}
  R93.zn = r && r.ok ? {ok:true, accounts:arr(r.accounts).filter(function(a){ return a && (a._id || a.id); })} : {ok:false, error:(r && r.error) || 'no Zernio', noKey:r && r.status===401};
  renderView();
}
function r93Acc(a){ return {id:a._id || a.id, platform:String(a.platform || '').toLowerCase(), name:a.displayName || a.username || a.name || 'Account', user:a.username || ''}; }
r91ScheduleHtml = (function(base){
  return function(){
    const A = r91App(); if(A && A.znAccounts && !R93.zn) r93ZnLoad();
    const N = ui.r91New, Z = R93.zn;
    if(N && Z && Z.ok){
      if(!N.r93Acc){ const c = arr(state.business.clients).find(function(x){ return x.id===N.clientId; }); N.r93Acc = arr(c && c.r93Accts).slice(); }
      const acc = '<div class="r93-accs">'+Z.accounts.map(function(a){ const x = r93Acc(a), on = N.r93Acc.indexOf(x.id) >= 0; return '<button class="'+(on ? 'is-on' : '')+'" data-action="r93AccPick" data-id="'+escapeHtml(x.id)+'">'+(R93_ZP[x.platform] || '•')+' '+escapeHtml(x.name)+(x.user && x.user!==x.name ? ' <span>@'+escapeHtml(x.user)+'</span>' : '')+'</button>'; }).join('')+'</div>';
      let h = base.apply(this, arguments);
      h = h.replace(/<div class="r91-plats">[\s\S]*?<\/div>/, function(){ return acc; });
      h = h.replace('<button class="btn btn-primary btn-sm" data-action="r91NewSave">Schedule</button>', function(){ return '<button class="btn btn-sm" data-action="r93PostNow"'+(R93.znBusy ? ' disabled' : '')+'>Post now</button><button class="btn btn-primary btn-sm" data-action="r91NewSave"'+(R93.znBusy ? ' disabled' : '')+'>'+(R93.znBusy ? escapeHtml(R93.znBusy) : 'Schedule')+'</button>'; });
      return h;
    }
    let h = base.apply(this, arguments);
    if(Z && !Z.ok && !Z.loading) h = h.replace('<div class="r91">', function(){ return '<div class="r91"><div class="card r91-c r93-zn"><b>Posting goes through Zernio.</b> '+(Z.noKey ? 'Add your Zernio API key in Settings → Social, then come back here.' : 'Couldn’t reach Zernio: '+escapeHtml(Z.error || '')+'.')+' <button class="r91-l" data-action="r93ZnRetry">Try again</button></div>'; });
    // the rows: Zernio's status
    h = h.replace(/<div class="r91-post([^"]*)">([\s\S]*?)<button class="r90-x" data-action="r91PostDel" data-id="([^"]+)"/g, function(m, cls, inner, id){
      const p = r91Post(id); if(!p || !p.zId) return m;
      const st = p.zStatus || 'scheduled', bad = /fail|error/.test(st), done = /publish/.test(st);
      inner = inner.replace('<em>posted</em>', '').replace(/<button class="btn [^"]*" data-action="r91Posted"[^>]*>Posted<\/button>/, '').replace(/<button class="btn btn-ghost btn-sm" data-action="r91Copy"[^>]*>Copy caption<\/button>/, '');
      const badge = '<span class="r93-zs is-'+(bad ? 'bad' : done ? 'ok' : 'wait')+'" title="'+escapeHtml(p.zError || '')+'">'+(bad ? 'Failed' : done ? 'Posted' : st==='partial' ? 'Partly posted' : 'Scheduled on Zernio')+'</span>'+(p.zUrl ? '<a class="btn btn-ghost btn-sm" href="'+escapeHtml(p.zUrl)+'" target="_blank" rel="noopener">Open</a>' : '');
      return '<div class="r91-post'+cls.replace(' is-due', '')+(done ? ' is-done' : '')+'">'+inner+badge+'<button class="r90-x" data-action="r91PostDel" data-id="'+id+'"';
    });
    return h;
  };
})(r91ScheduleHtml);
ACTIONS.r93ZnRetry = function(){ r93ZnLoad(true); };
ACTIONS.r93AccPick = function(el, e, id){ r91ReadNew(); const N = ui.r91New; if(!N) return; N.r93Acc = arr(N.r93Acc); const i = N.r93Acc.indexOf(id); if(i >= 0) N.r93Acc.splice(i, 1); else N.r93Acc.push(id); renderView(); };
async function r93Send(now){
  r91ReadNew(); const N = ui.r91New, Z = R93.zn, A = r91App(); if(!N || !A) return;
  if(!Z || !Z.ok) return ACTIONS.r91NewSave.r93Base();
  const accs = Z.accounts.map(r93Acc).filter(function(x){ return arr(N.r93Acc).indexOf(x.id) >= 0; });
  if(!accs.length){ showToast('Pick where it goes (the accounts).', {icon:'&#128197;'}); return; }
  if(!N.file){ showToast('Pick the video first.', {icon:'&#127916;'}); return; }
  if(!now && (!N.date || !/^\d\d:\d\d$/.test(N.time || ''))){ showToast('Pick a day and time.', {icon:'&#128197;'}); return; }
  if(!now && new Date(N.date+'T'+N.time) < new Date()){ showToast('That time already passed. Pick a later one or hit Post now.', {icon:'&#128197;'}); return; }
  R93.znBusy = 'Uploading…'; renderView();
  let r = null;
  try{
    let tz = ''; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(e){}
    r = await A.znPost({file:N.file, content:N.caption || '', title:N.title || '', platforms:accs.map(function(x){ return {platform:x.platform, accountId:x.id}; }), publishNow:!!now, scheduledFor:now ? null : N.date+'T'+N.time+':00', timezone:tz});
  } finally { R93.znBusy = ''; R93.znProg = null; }
  if(!r || !r.ok){ showToast('Zernio didn’t take it: '+((r && r.error) || 'unknown'), {icon:'&#9888;&#65039;', duration:12000}); renderView(); return; }
  const c = arr(state.business.clients).find(function(x){ return x.id===N.clientId; }); if(c){ c.r93Accts = accs.map(function(x){ return x.id; }); }
  const plats = accs.map(function(x){ return ({instagram:'ig', tiktok:'tt', youtube:'yt', facebook:'fb', linkedin:'li'})[x.platform] || x.platform; });
  const url = arr(r.platforms).map(function(p){ return p.platformPostUrl; }).filter(Boolean)[0] || '';
  const d = now ? todayStr() : N.date, tm = now ? new Date().toTimeString().slice(0, 5) : N.time;
  r91S().posts.push({id:uid(), title:String(N.title || '').trim() || 'Post', caption:N.caption || '', file:N.file, plats:plats, accs:accs.map(function(x){ return x.id; }), date:d, time:tm, clientId:N.clientId || null, status:now ? 'posted' : 'scheduled', postedAt:now ? Date.now() : null, zId:r.id, zStatus:r.status || (now ? 'published' : 'scheduled'), zUrl:url});
  persist('business'); persist('business'); ui.r91New = null;
  showToast(now ? 'Posted.' : 'Scheduled on Zernio. It goes out on its own, Mac on or off.', {icon:'&#9989;', duration:8000}); renderView();
}
ACTIONS.r91NewSave = (function(base){ const f = function(){ const Z = R93.zn; if(Z && Z.ok) return r93Send(false); return base.apply(this, arguments); }; f.r93Base = base; return f; })(ACTIONS.r91NewSave);
ACTIONS.r93PostNow = function(){ uiConfirm('Post this now to the accounts you picked?', function(){ r93Send(true); }); };
if(r91App() && operatorApp.onZnProgress) operatorApp.onZnProgress(function(p){ if(R93.znBusy && p.size){ R93.znBusy = 'Uploading '+Math.round(p.sent/p.size*100)+'%'; renderView(); } });
ACTIONS.r91PostDel = (function(base){
  return function(el, e, id){
    const p = r91Post(id), A = r91App();
    if(p && p.zId && !/publish/.test(p.zStatus || '') && A && A.znDelete){
      uiConfirm('Cancel this post on Zernio too?', async function(){ const r = await A.znDelete(p.zId); if(!r || !r.ok) showToast('Zernio: '+((r && r.error) || 'couldn’t cancel it'), {icon:'&#9888;&#65039;'}); base.call(this, el, e, id); });
      return;
    }
    return base.apply(this, arguments);
  };
})(ACTIONS.r91PostDel);
// Zernio posts post themselves: no "time to post" alarm for them, just check how it went
r91Tick = (function(base){
  return function(){
    r91S().posts.forEach(function(p){ if(p.zId && p.status==='scheduled') p.r93Hold = true; });
    const hold = r91S().posts.filter(function(p){ return p.r93Hold; }); hold.forEach(function(p){ p.status = 'zernio'; });
    try{ base.apply(this, arguments); } finally { hold.forEach(function(p){ p.status = 'scheduled'; delete p.r93Hold; }); }
    r93ZnStatus(false);
  };
})(r91Tick);
let r93ZnAt = 0;
async function r93ZnStatus(force){
  const A = r91App(); if(!A || !A.znGet) return;
  if(!force && Date.now() - r93ZnAt < 5*60000) return; r93ZnAt = Date.now();
  const now = Date.now(); let ch = false;
  for(const p of r91S().posts){
    if(!p.zId || /publish|fail/.test(p.zStatus || '')) continue;
    if(!force && r91When(p).getTime() > now + 60000) continue;
    let r = null; try{ r = await A.znGet(p.zId); }catch(e){}
    if(!r || !r.ok) continue;
    const st = String(r.status || ''); if(st && st!==p.zStatus){ p.zStatus = st; ch = true; }
    const url = arr(r.platforms).map(function(x){ return x.platformPostUrl; }).filter(Boolean)[0]; if(url && url!==p.zUrl){ p.zUrl = url; ch = true; }
    const err = arr(r.platforms).map(function(x){ return x.errorMessage; }).filter(Boolean).join(' · '); if(err!==(p.zError || '')){ p.zError = err; ch = true; }
    if(/publish/.test(st) && p.status!=='posted'){ p.status = 'posted'; p.postedAt = Date.now(); ch = true; }
    if(/fail/.test(st)){ try{ new Notification('A post failed: '+(p.title || 'Post'), {body:err || 'Open Social → Schedule'}); }catch(e){} }
  }
  if(ch){ persist('business'); try{ renderView(); }catch(e){} }
}
const r93SocTab = ACTIONS.socTab;
if(typeof r93SocTab==='function') ACTIONS.socTab = function(el, e, id){ const r = r93SocTab.apply(this, arguments); if(id==='schedule'){ r93ZnLoad(true); r93ZnStatus(true); } return r; };
ACTIONS.r91BrainImport = (function(base){ return async function(){ const n = r91S().brain; await base.apply(this, arguments); const S = r91S(); if(S.brain!==n){ S.brainAt = todayStr(); persist('business'); renderView(); } }; })(ACTIONS.r91BrainImport);
document.addEventListener('change', function(e){ if(e.target && e.target.id==='r91Brain'){ r91S().brainAt = todayStr(); } }, true);
