// ============ ROUND 139 (Dec 25, 2026) ============ his second batch of notes on 4.68
// "I would like to not have to mark clips good twice" · "for this good clip I wouldn't use it here… a way to tell the
// editor for a specific clip, let's use a 'working' clip here" · "mark videos that have bad exposure/colors" · "the clips
// should go with the audio and what's being said" · "what is 'ask Op about this shot'… swap for me: scrubbing through a
// specific clip, or clicking a button and AI will just find another clip" · "a counter for how many times we've used a
// specific clip" · "caption styles in the editor, and change the position of text… nothing in the algorithm that forces
// us to make the same type of video every time" · "don't the analyst need to be set up? he needs to see the ad
// accounts/profiles… go through old content, working with the stats from Social" · "the auto-pilot should just be the
// editor worker… a name for the workers… make sure the app can see the workers" · "Brothers Mechanical has 136 assets…
// it should just be their logo. Remove that section" · "mark a video as an ad" · "you can pick the models but not the
// versions in Studio".
const R139 = {edV:'', L:{}, prof:{}};
function r139S(){ const S = r94S(); if(!S.r139 || typeof S.r139!=='object') S.r139 = {}; const X = S.r139; if(!X.prof || typeof X.prof!=='object') X.prof = {}; return X; }

// ---------- 1) a rating he gave once is known everywhere ----------
r138PhLoad = (function(base){ return async function(j){ const L = await base.apply(this, arguments); try{ const v = j && r121RevV(j); if(v && L) R139.L[r135Key(j, v)] = L; }catch(e){} return L; }; })(r138PhLoad);
r135Rated = (function(base){ return function(j, v, i){
  const r = base.apply(this, arguments); if(r) return r; const L = r135Shots(j, v) || R139.L[r135Key(j, v)], s = L && L[i]; if(!s) return r;
  const a = s.t, b = s.t + r135Need(s), nm = r129Base(s.clip); let hit = '';
  r129S().r129M.forEach(function(m){ if((m.tag!=='good' && m.tag!=='ok') || (m.job===j.id && m.v===v.v) || r129Base(m.clip)!==nm) return; if(Math.min(b, m.b) - Math.max(a, m.a) >= 0.6*(b - a) && hit!=='good') hit = m.tag; });
  return hit;
}; })(r135Rated);

// ---------- 2) more to say about a shot: too similar, bad colors, "use this kind of clip here" ----------
R137_FIX.push(['similar', 'Too similar'], ['color', 'Bad colors']); R137_CLIP.color = 1; R137_WV.push(['color', 'Colors off']);
R137_SAY.similar = 'a good clip, but too similar to the shots around it. Put a different-looking clip here (another subject, angle or distance); this clip stays available for other videos.';
R137_SAY.color = 'bad exposure or colors. Fix the exposure and white balance of this shot so it matches the others; if it can’t be saved, replace it.';
R137_WVSAY.color = 'The colors are off across the video: even out exposure and white balance shot to shot and fix the grade (skin and whites must look natural).';
const R139_KIND = [['work', 'Working', 'someone doing the job (hands on the work, tools moving)'], ['owner', 'The owner', 'the owner'], ['team', 'The team', 'the workers or the crew'], ['logo', 'The logo', 'the logo or the sign'], ['done', 'Finished work', 'the finished work or the product'], ['place', 'The place', 'the place itself (the shop, the site, the truck)']];
R137_VSAY.want = function(m){ const k = R139_KIND.find(function(x){ return x[0]===m.what; }); return 'a good clip, but not for this spot (he wants variety). Put a clip that shows '+(k ? k[2] : 'something else')+' here instead, steady and on point; this clip stays good for other videos.'; };
R137_VLBL.want = function(m){ const k = R139_KIND.find(function(x){ return x[0]===m.what; }); return 'Use: '+(k ? k[1] : 'another clip'); };
r129TagWord = (function(base){ return function(m){ return m && m.tag==='color' ? 'bad exposure or colors (grade it or avoid it)' : base.apply(this, arguments); }; })(r129TagWord);
function r139Want(what, X0){ const X = X0 || r135Now(); if(!X || !R139_KIND.some(function(k){ return k[0]===what; })) return; const sel = X0 ? arr(X0.sel) : r137Sel(X), on = sel.every(function(i){ return r137V(X.j, X.v, true).some(function(m){ return m.shot===i + 1 && m.tag==='want' && m.what===what; }); }); if(!X0) r137Pause(); r137Tog(1, 'want', on ? null : {what:what}, X0); }
ACTIONS.r139Want = function(el, e, id){ r139Want(id); };
function r139WantOf(X, sel){ let w = null; return sel.length && sel.every(function(i){ const m = r137V(X.j, X.v, true).find(function(x){ return x.shot===i + 1 && x.tag==='want'; }); if(!m || (w!==null && w!==m.what)) return false; w = m.what; return true; }) ? w : ''; }
ACTIONS.r139WantMenu = function(el){ const X = r135Now(); if(!X || !X.L.length) return; const w = r139WantOf(X, r137Sel(X)), b = el.getBoundingClientRect();
  ctxShow('<div class="ctx-k">Put here a clip of</div>'+R139_KIND.map(function(k){ return ci('r139Want', (w===k[0] ? '&#10003; ' : '')+k[1], {a:k[0], on:w===k[0]}); }).join(''), b.left, Math.max(12, b.top - 8 - 34*7)); };

// ---------- 3) how often a clip has been used ----------
function r139Uses(cid){ const n = {}; r94S().jobs.forEach(function(j){ if(j.drop || j.clientId!==cid) return; const seen = {}; arr(j.versions).slice(-1).forEach(function(v){ arr(v.clips).forEach(function(p){ seen[r129Base(p)] = 1; }); }); Object.keys(seen).forEach(function(k){ n[k] = (n[k] || 0) + 1; }); }); return n; }
r135InHtml = (function(base){ return function(j, v){
  const h = base.apply(this, arguments); if(typeof h!=='string' || !h) return h; const t = r124Tpl(h), L = r135Shots(j, v) || [], X = {j:j, v:v, L:L, k:r135Key(j, v)}, sel = r137Sel(X), fix = t.content.querySelector('.r137-fix');
  if(fix){ const w = r139WantOf(X, sel), k = w && R139_KIND.find(function(x){ return x[0]===w; }); fix.insertAdjacentHTML('beforeend', '<button class="r139-wb'+(k ? ' is-on' : '')+'" data-action="r139WantMenu">'+(k ? 'Use: '+k[1] : 'Use here')+'</button>'); }
  if(sel.length===1 && L[sel[0]]){ const n = r139Uses(j.clientId)[r129Base(L[sel[0]].clip)] || 0, nm = t.content.querySelector('.r135-nm'); if(nm && n >= 2) nm.insertAdjacentHTML('beforeend', ' · <b class="r139-use">in '+n+' videos</b>'); }
  t.content.querySelectorAll('button').forEach(function(b){ const a = b.getAttribute('data-action'); if(a==='r135Swap') b.textContent = 'Find another clip'; else if(a==='r135Clip') b.textContent = 'Pick another part'; else if(a==='r135Op'){ b.textContent = 'Talk to Op about this shot'; b.title = 'Puts this shot into the chat so you can ask or tell Op about it'; } });
  return t.innerHTML;
}; })(r135InHtml);

// ---------- 4) the caption look, per video and per client ----------
const R139_CS = [['usual', 'His usual', 'his usual look (bold italic, white, the spoken word yellow, 2 to 4 words a page)'], ['word', 'Word by word', 'one or two words at a time, big and centred, the key word in the client’s colour'], ['caps', 'Bold caps', 'all capitals in a heavy font, tight, punchy'], ['small', 'Small and clean', 'small, plain white, cinematic: out of the way of the picture'], ['none', 'No captions', 'no captions at all on this video']];
const R139_CP = [['top', 'Top', 'near the top (capy around 420)'], ['mid', 'Middle', 'in the middle of the frame (capy around 960)'], ['chest', 'Chest', 'at chest height (capy around 1110)'], ['low', 'Low', 'in the lower third (capy around 1500), clear of the platform’s buttons']];
function r139CapText(c){ const s = R139_CS.find(function(x){ return x[0]===c.style; }), p = R139_CP.find(function(x){ return x[0]===c.pos; }); return (s ? s[2] : 'his usual look')+(p && (!s || s[0]!=='none') ? ', placed '+p[2] : ''); }
function r139CapLabel(c){ const s = R139_CS.find(function(x){ return x[0]===c.style; }), p = R139_CP.find(function(x){ return x[0]===c.pos; }); return [s && s[1], p && p[1]].filter(Boolean).join(' · '); }
R137_VSAY.caps = function(m){ return 'Captions: restyle them: '+r139CapText(m)+'. Any other text on screen moves so nothing overlaps. The words still match what is said exactly.'; };
R137_VLBL.caps = function(m){ return 'Captions: '+(r139CapLabel(m) || 'his usual'); };
function r139CapOf(X){ return r137V(X.j, X.v, true).find(function(m){ return !m.shot && m.tag==='caps'; }) || null; }
function r139CapMenu(X){
  const c = r139CapOf(X) || {}, K = r103Kit(X.j.clientId).r139Cap, nm = r94CliName(X.j);
  return '<div class="ctx-k">Caption look</div>'+R139_CS.map(function(s){ return ci('r139Cap', (c.style===s[0] ? '&#10003; ' : '')+s[1], {a:'style', b:s[0], on:c.style===s[0]}); }).join('')+
    '<div class="ctx-k">Where</div>'+R139_CP.map(function(p){ return ci('r139Cap', (c.pos===p[0] ? '&#10003; ' : '')+p[1], {a:'pos', b:p[0], on:c.pos===p[0]}); }).join('')+
    '<div class="ctx-k">'+escapeHtml(nm || 'This client')+'</div>'+ci('r139Cap', (K ? '&#10003; ' : '')+'Every video of theirs'+(K ? ': '+escapeHtml(r139CapLabel(K)) : ''), {a:'client', b:K ? 'off' : 'on', on:!!K})+(c.style || c.pos ? ci('r139Cap', 'Leave the captions as they are', {a:'clear', b:''}) : '');
}
ACTIONS.r139Cap = function(el){ const X = r135Now(); if(!X) return; const b = el.getBoundingClientRect(); ctxShow(r139CapMenu(X), b.left, Math.max(12, b.top - 8 - 34*14)); };
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r139Cap'){ ctxClose(); const X = r135Now(); if(!X) return; const c = r139CapOf(X), K = r103Kit(X.j.clientId);
    if(a==='clear'){ if(c) r137Tog(0, 'caps'); return; }
    if(a==='client'){ if(b==='off'){ delete K.r139Cap; showToast('Back to deciding per video for '+r94CliName(X.j)+'.', {icon:'&#128172;'}); } else { if(!c || !(c.style || c.pos)){ showToast('Pick a look first.', {icon:'&#128172;'}); return; } K.r139Cap = {style:c.style || '', pos:c.pos || ''}; showToast('Every '+r94CliName(X.j)+' video: '+r139CapLabel(K.r139Cap)+'.', {icon:'&#128172;'}); } persist('business'); r135Draw(); return; }
    const o = {style:c ? c.style || '' : '', pos:c ? c.pos || '' : ''}; o[a==='pos' ? 'pos' : 'style'] = b; r137Tog(0, 'caps', o); return; }
  if(op==='r139Want'){ ctxClose(); r139Want(String(a)); return; }
  if(op==='r139SetM'){ const k = String(b).split('@')[0], ver = String(b).split('@')[1] || '', j = r94Job(a) || (r94S().mk.id===a ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===a; }); if(!j || !R139_V[k]) return ctxClose();
    const gen = r108Gen(j), r = base.call(this, 'r125SetM', a, k); if(gen){ state.settings.r139OpV = ver; AI.model = null; persist('settings'); } else { j.r139V = ver; persist('business'); } try{ renderView(); }catch(e){} return r; }
  return base.apply(this, arguments);
}; })(ctxExtra);
r135TlHtml = (function(base){ return function(j, v){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r137-wv') < 0) return h; const c = r139CapOf({j:j, v:v});
  return h.replace(/(<div class="r137-wv">[\s\S]*?)(<\/div>)/, function(m, a, z){ return a+'<button class="'+(c ? 'is-on' : '')+'" data-action="r139Cap">Captions</button>'+z; }); }; })(r135TlHtml);

// ---------- 5) the rules of this batch, in every edit and in the Algorithm ----------
r111Sys = (function(base){ return function(j){ const s = base.apply(this, arguments); if(typeof s!=='string' || !j) return s; const U = r139Uses(j.clientId), top = Object.keys(U).filter(function(k){ return U[k] >= 2; }).sort(function(a, b){ return U[b] - U[a]; }).slice(0, 40), K = j.clientId ? r103Kit(j.clientId).r139Cap : null, how = r139How('edit');
  return s+'\n\n# More of his rules (Dec 25)\n- Pictures follow the words: when someone talks about working, grinding, a tool, a place or a person, show exactly that while it is said. B-roll that has nothing to do with the line is the wrong B-roll.\n- Stay creative: never the same type of video twice in a row for a client. Vary the opening, the pace, the format, the song and the caption look. No rule here fixes one caption style; his usual look is a default, not a law.\n- He has a lot of footage: find the good clips once before any clip is used again. A clip already used in another video is the last choice.'+
    (top.length ? '\nUsed in 2 or more of this client’s videos (rest these): '+top.map(function(k){ return k.replace(/\.\w+$/, '')+' ×'+U[k]; }).join(', ')+'.' : '')+
    (K ? '\n\n# Caption look for this client (his choice)\n'+r139CapText(K)+'.' : '')+(j.r139Ad ? '\n\n# This video is an AD (paid)\nIt runs as a paid ad: the hook and the offer come first, one clear ask, and it must make sense with the sound off. If a document called “Ad playbook” is in what you know about the client or the agency, follow it.' : '')+
    (how ? '\n\n# From the owner, how you work\n'+how : ''); }; })(r111Sys);
setTimeout(function(){ try{ const S = r91S(); if(S.r139R) return; S.r139R = 1; S.rules = arr(S.rules); const add = function(t){ if(!S.rules.some(function(r){ return r.text===t; })) S.rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:t, scope:'general', from:'Your App updates notes, Dec 25'}); };
  add('Stay creative: never the same type of video twice in a row for a client. Vary the opening, the pace, the format, the song and the caption look. No rule fixes one caption style.');
  add('Find the good clips once before any clip is used again: a clip already used in another video is the last choice.');
  add('Pictures follow the words: when they talk about working or grinding, show exactly that while it is said.');
  persist('business'); }catch(e){} }, 0);

// ---------- 6) model versions ----------
const R139_V = {fable:[['5.2', 'claude-fable-5-2']], opus:[['5.6', 'claude-opus-5-6'], ['5.5', 'claude-opus-5-5']], sonnet:[['5.6', 'claude-sonnet-5-6'], ['5.5', 'claude-sonnet-5-5']], haiku:[['5.5', 'claude-haiku-5-5']]};
function r139Ver(k, v){ const L = R139_V[k] || []; return L.find(function(x){ return x[0]===v; }) || L[0] || ['', '']; }
function r139Cur(j){ const gen = r108Gen(j), k = gen ? r125OpM() : r125EdM(j); return {k:k, v:r139Ver(k, gen ? state.settings.r139OpV : j.r139V)[0]}; }
r125ModelMenu = function(j){ const gen = r108Gen(j), cur = r139Cur(j), K = gen ? ['fable', 'opus', 'sonnet', 'haiku'] : ['opus', 'fable', 'sonnet'];
  return '<div class="ctx-k r125-mk">'+(gen ? 'Op’s model' : 'This video’s editor')+'</div>'+K.map(function(k){ return R139_V[k].map(function(x){ const on = cur.k===k && cur.v===x[0]; return ci('r139SetM', (on ? '&#10003; ' : '')+R125_M[k][0]+' '+x[0], {a:j.id, b:k+'@'+x[0], on:on, title:R125_MH[k]}); }).join(''); }).join(''); };
ACTIONS.r125Model = function(el, e, id){ const j = r94Job(id) || (r94S().mk.id===id ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===id; }); if(!j) return; const b = el.getBoundingClientRect(), n = (r108Gen(j) ? ['fable', 'opus', 'sonnet', 'haiku'] : ['opus', 'fable', 'sonnet']).reduce(function(a, k){ return a + R139_V[k].length; }, 1); ctxShow(r125ModelMenu(j), b.left, Math.max(12, b.top - 8 - 34*n)); };
aiPickModel = (function(base){ return async function(){ const id = await base.apply(this, arguments); try{ const v = state.settings.r139OpV, k = r125OpM(); if(id && v && typeof r99Via==='function' && r99Via()==='claude' && R139_V[k] && R139_V[k].some(function(x){ return x[0]===v; })) return r139Ver(k, v)[1]; }catch(e){} return id; }; })(aiPickModel);
r110EdModel = (function(base){ return function(){ const k = base.apply(this, arguments); return R139.edV || k; }; })(r110EdModel);
r109App = (function(base){ let A0 = null, W = null; return function(){
  const A = base.apply(this, arguments); if(!A || typeof A.opTask!=='function') return A;
  if(A!==A0){ A0 = A; W = Object.create(A); Object.defineProperty(W, 'opTask', {configurable:true, writable:true, value:function(o){
    const m = /^ed-(.+)-\d+$/.exec(String(o && o.id || '')), j = m && r94Job(m[1]), k = j ? r125EdM(j) : '', L = R139_V[k] || [];
    R139.edV = j && j.r139V && L.length && j.r139V!==L[0][0] && L.some(function(x){ return x[0]===j.r139V; }) ? r139Ver(k, j.r139V)[1] : '';     // (the newest version goes by its family name, as before)
    try{ return A.opTask(o); } finally { R139.edV = ''; }
  }}); }
  return W;
}; })(r109App);
afterRenderHooks.push(function(){ try{ document.querySelectorAll('.r125-mb[data-id]').forEach(function(b){ const id = b.getAttribute('data-id'), j = r94Job(id) || (r94S().mk.id===id ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===id; }); if(!j) return; const c = r139Cur(j), want = R125_M[c.k][0]+' '+c.v, n = b.firstChild; if(n && n.nodeType===3 && n.nodeValue!==want) n.nodeValue = want; }); }catch(e){} });

// ---------- 7) the workers are people: a name, how they work; Autopilot is the Editor ----------
const R139_ROLE = {review:'Analyst', scripts:'Script writer', edit:'Editor', caps:'Copywriter', build:'Builder'};
function r139Who(id){ const W = r132S(); if(!W.who || typeof W.who!=='object') W.who = {}; if(!W.who[id] || typeof W.who[id]!=='object') W.who[id] = {name:'', how:''}; return W.who[id]; }
function r139Name(id){ return String(r139Who(id).name || '').trim() || R139_ROLE[id] || ''; }
function r139How(id){ return String(r139Who(id).how || '').trim(); }
function r139Kind(kind){ return /^(review|look|tag)$/.test(kind) ? 'review' : /^(scripts|check|fscripts)$/.test(kind) ? 'scripts' : kind==='cap' ? 'caps' : ''; }
function r139Say(text){ let t = String(text); Object.keys(R139_ROLE).forEach(function(id){ const n = String(r139Who(id).name || '').trim(); if(n) t = t.replace(new RegExp('\\b'+R139_ROLE[id]+'\\b', 'g'), n); }); return t; }
r132Prompt = (function(base){ return async function(q){ const p = await base.apply(this, arguments); if(!p || !q) return p; const id = r139Kind(q.kind), w = id ? r139Who(id) : null;
  if(w && (String(w.name || '').trim() || String(w.how || '').trim())) p.sys += '\n\n'+(String(w.name || '').trim() ? 'The owner calls you '+String(w.name).trim()+'. ' : '')+(String(w.how || '').trim() ? 'How the owner wants you to work: '+String(w.how).trim().slice(0, 1200) : '');
  if(q.kind==='look'){ const t = r139ProfText(q.ref); if(t) p.user += '\n\n'+t; const A = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===q.ref && j.r139Ad && j.title; }).map(function(j){ return j.title; }); if(A.length) p.user += '\n\nThese of their videos are ADS (paid); judge them apart from the organic ones: '+A.join('; ')+'.'; }
  if(q.kind==='cap'){ const j = r94Job(q.ref); if(j && j.r139Ad) p.user += '\n\nThis video runs as a paid AD: lead with the offer, one clear ask, no hashtag pile.'; }
  return p; }; })(r132Prompt);
r138BdSys = (function(base){ return function(){ const s = base.apply(this, arguments), how = r139How('build'); return how ? s+'\n\nFrom the owner, how you work: '+how.slice(0, 1200) : s; }; })(r138BdSys);
function r139WhoHtml(){
  const id = ui.r139W, w = r139Who(id), role = R139_ROLE[id] || '', ic = (R132_W.find(function(x){ return x[0]===id; }) || [])[2] || '&#128736;&#65039;';
  const prof = id!=='review' ? '' : '<div class="r139-pf"><b>Whose numbers he reads</b>'+r94Clients().map(function(c){ const K = r103Kit(c.id), P = r139S().prof[c.id], busy = R139.prof[c.id];
      return '<div class="r139-pr"><span>'+escapeHtml(r126CliLabel(c))+'</span><input class="input" data-r139ig="'+c.id+'" value="'+escapeHtml(K.ig || '')+'" placeholder="@instagram"><input class="input" data-r139ad="'+c.id+'" value="'+escapeHtml(K.adAcc || '')+'" placeholder="Ad account name"><button class="btn btn-sm btn-ghost" data-action="r139Prof" data-id="'+c.id+'"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Reading…' : P && P.err ? 'Try again' : P && P.at ? r132Ago(P.at) : 'Read')+'</button></div>'+(P && P.err ? '<div class="r139-pe">'+escapeHtml(P.err)+'</div>' : P && P.at ? '<div class="r139-pe is-ok">'+escapeHtml('@'+P.user+' · '+arr(P.posts).length+' posts · '+(P.hit || 0)+' matched to our videos')+'</div>' : ''); }).join('')+'</div>';
  return asHead(ic, role)+'<div class="r139-who"><input class="input" id="r139Nm" maxlength="24" placeholder="Name" value="'+escapeHtml(w.name || '')+'"><textarea class="input" id="r139How" rows="4" maxlength="1200" placeholder="How '+(String(w.name || '').trim() || 'the '+role)+' should work">'+escapeHtml(w.how || '')+'</textarea>'+prof+
    '<div class="r138-ar"><span class="r91-sp"></span><button class="btn btn-primary btn-sm" data-action="r139WhoSave">Save</button></div></div>';
}
function r139WhoKeep(){ const id = ui.r139W, w = r139Who(id), n = document.getElementById('r139Nm'), h = document.getElementById('r139How'); if(n) w.name = n.value.trim().slice(0, 24); if(h) w.how = h.value.trim().slice(0, 1200);
  document.querySelectorAll('[data-r139ig]').forEach(function(i){ const K = r103Kit(i.getAttribute('data-r139ig')), v = apHandle(i.value); if(v!==(K.ig || '')){ K.ig = v; delete r139S().prof[i.getAttribute('data-r139ig')]; } });
  document.querySelectorAll('[data-r139ad]').forEach(function(i){ r103Kit(i.getAttribute('data-r139ad')).adAcc = i.value.trim().slice(0, 80); }); persist('business'); }
ACTIONS.r139Who = function(el, e, id){ if(!R139_ROLE[id]) return; ui.r139W = id; addSheetOpen('r139Who', r139WhoHtml); };
ACTIONS.r139WhoSave = function(){ r139WhoKeep(); addSheetClose('r139Who'); renderView(); };
ACTIONS.r139Prof = function(el, e, id){ r139WhoKeep(); r139ProfRead(id, true); };

// ---------- 8) the Analyst reads the client's profile (old content too) ----------
function r139Norm(s){ return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function r139Match(cid, posts){
  let hit = 0; const J = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && r94Ver(j) && (j.postedAt || j.status==='done'); }), used = {};
  J.forEach(function(j){ const cap = r139Norm(r130Cap(j)).slice(0, 40), day = j.postedAt ? todayStr(new Date(j.postedAt)) : '';
    let p = cap.length >= 14 ? posts.find(function(x){ return !used[x.id] && r139Norm(x.cap).indexOf(cap.slice(0, Math.min(cap.length, 30))) >= 0; }) : null;
    if(!p && day){ const same = posts.filter(function(x){ return !used[x.id] && x.date && Math.abs(new Date(x.date+'T12:00:00') - new Date(day+'T12:00:00')) <= 86400000; }); if(same.length===1) p = same[0]; }
    if(!p) return; used[p.id] = 1; hit++; p.ours = j.title || 'Video'; if(!j.postedAt && p.at){ const t = Date.parse(p.at); if(isFinite(t)) j.postedAt = t; }
    const P0 = r136R(j); if(P0 && P0.at && P0.from!=='social' && (P0.views || P0.likes)) return;      // (numbers he typed himself stay)
    const P = j.r136 = P0 || {}, was = JSON.stringify([P.views, P.likes, P.comments]);
    if(p.views!=null) P.views = Number(p.views) || 0; if(p.likes!=null) P.likes = Number(p.likes) || 0; if(p.comments!=null) P.comments = Number(p.comments) || 0; if(p.saves!=null) P.saves = Number(p.saves) || 0; if(p.shares!=null) P.shares = Number(p.shares) || 0;
    if(JSON.stringify([P.views, P.likes, P.comments])!==was){ P.at = Date.now(); P.from = 'social'; } });
  return hit;
}
async function r139ProfRead(cid, force){
  const K = r103Kit(cid), h = apHandle(K.ig || ''), X = r139S(); if(!h || R139.prof[cid]) return null; R139.prof[cid] = 1; try{ addSheetRefresh('r139Who'); }catch(e){}
  let d = null, err = '';
  try{ const C = igCfg(), own = C.cache && C.cache.data ? Object.keys(C.cache.data).map(function(k){ return C.cache.data[k]; }).find(function(a){ return a && String(a.username || '').toLowerCase()===h.toLowerCase(); }) : null;
    if(own) d = own; else { if(force) ui.apForce = true; try{ d = await apLoadAccount({id:'cli-'+cid, username:h}); } finally { ui.apForce = false; } } }catch(e){ err = r126Plain(e); }
  if(d && arr(d.posts).length){ const posts = arr(d.posts).slice(0, 80).map(function(p){ return {id:String(p.id), date:p.date || '', at:p.at || '', cap:String(p.cap || '').slice(0, 140), type:String(p.type || ''), likes:p.likes, comments:p.comments, views:p.views, saves:p.saves, shares:p.shares, link:String(p.link || ''), thumb:String(p.thumb || '')}; }), hit = r139Match(cid, posts); posts.forEach(function(p, i){ if(i >= 60) p.thumb = ''; });
    X.prof[cid] = {at:Date.now(), user:d.username || h, followers:Number(d.followers) || 0, posts:posts, hit:hit}; r132Log('Analyst: read @'+(d.username || h)+', '+posts.length+' posts, '+hit+' matched to our videos'); }
  else X.prof[cid] = Object.assign(X.prof[cid] || {}, {err:err || 'No posts came back for @'+h+'.', tryAt:Date.now(), user:h});
  delete R139.prof[cid]; persist('business'); try{ addSheetRefresh('r139Who'); renderView(); }catch(e){} return X.prof[cid];
}
function r139ProfText(cid){ const P = r139S().prof[cid]; if(!P || !arr(P.posts).length) return ''; const L = P.posts.slice().sort(function(a, b){ return (Number(b.views) || Number(b.likes) || 0) - (Number(a.views) || Number(a.likes) || 0); }), row = function(p){ return '- '+p.date+' '+(p.type || 'post')+': '+[p.views!=null ? r136Num(p.views)+' views' : '', p.likes!=null ? r136Num(p.likes)+' likes' : '', p.comments!=null ? p.comments+' comments' : ''].filter(Boolean).join(', ')+(p.ours ? ' · our video “'+p.ours+'”' : ' · not made here')+' · “'+String(p.cap).slice(0, 90).replace(/\s+/g, ' ')+'”'; };
  return 'Their Instagram profile @'+P.user+(P.followers ? ' ('+r136Num(P.followers)+' followers)' : '')+', '+P.posts.length+' posts read, old content included. Best first:\n'+L.slice(0, 12).map(row).join('\n')+(L.length > 16 ? '\nWeakest:\n'+L.slice(-4).map(row).join('\n') : ''); }
r136Stale = (function(base){ return function(cid){ if(base.apply(this, arguments)) return true; const P = r139S().prof[cid], d = r134Docs(cid).find(function(x){ return x.kind==='videos'; }); return !!(P && P.at && arr(P.posts).length && r134VidJobs(cid).length && (!d || (d.studyAt || 0) < P.at)); }; })(r136Stale);
async function r139ProfTick(){ const W = r132S(); if(!W.on.review || (typeof navigator!=='undefined' && navigator.onLine===false)) return; const X = r139S(), now = Date.now();
  const c = r94Clients().find(function(c){ const P = X.prof[c.id] || {}; return apHandle(r103Kit(c.id).ig || '') && !R139.prof[c.id] && now - (P.at || 0) > 12*3600000 && now - (P.tryAt || 0) > 6*3600000; }); if(c) await r139ProfRead(c.id, false); }
if(!R139.timer && typeof document!=='undefined'){ R139.timer = setInterval(function(){ r139ProfTick().catch(function(){}); }, 10*60000); }
window.r139ProfTick = r139ProfTick; window.r139ProfRead = r139ProfRead;
r138AdsPrompt = (function(base){ return function(cid){ const p = base.apply(this, arguments), a = String(r103Kit(cid).adAcc || '').trim(); if(p && a) p.user = p.user.replace('\n\nThe export:\n', '\n\nTheir ad account is called “'+a+'”: rows of other accounts are not theirs.\n\nThe export:\n'); return p; }; })(r138AdsPrompt);

// ---------- 9) Workers: names on the cards, the Editor is Autopilot, the Assets tile is gone ----------
r132Html = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r132-ws') < 0) return h; const t = r124Tpl(h);
  t.content.querySelectorAll('.r132-w').forEach(function(sec){ const sw = sec.querySelector('[data-action="r132Sw"]'), id = sw && sw.getAttribute('data-id'), b = sec.querySelector(':scope > b'); if(!id || !b) return; const n = String(r139Who(id).name || '').trim();
    b.innerHTML = '<button class="r139-nm" data-action="r139Who" data-id="'+id+'">'+escapeHtml(n || R139_ROLE[id])+(n ? '<i>'+R139_ROLE[id]+'</i>' : '')+'</button>'; });
  const bh = t.content.querySelector('.r138-bd h3'); if(bh){ const n = String(r139Who('build').name || '').trim(); bh.innerHTML = '<button class="r139-nm" data-action="r139Who" data-id="build">'+escapeHtml(n || 'Builder')+(n ? '<i>Builder</i>' : '')+'</button>'; }
  t.content.querySelectorAll('.r132-lg > span').forEach(function(s){ s.textContent = r139Say(s.textContent); });
  return t.innerHTML;
}; })(r132Html);
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments); return typeof h==='string' ? h.replace(/(<span class="r129-tg">)Autopilot(<\/span>)/g, function(m, a, z){ return a+escapeHtml(r139Name('edit'))+z; }).replace(/(<div class="r129-apt"><b>)Autopilot(<\/b>)/g, function(m, a, z){ return a+escapeHtml(r139Name('edit'))+z; }).replace(/aria-label="Autopilot"/g, 'aria-label="Editor"') : h; }; })(r95cHtml);
r129Make = (function(base){ return function(){ const j = base.apply(this, arguments); try{ if(j && /^Autopilot · /.test(j.title || '')) j.title = j.title.replace(/^Autopilot · /, 'Editor · '); }catch(e){} return j; }; })(r129Make);
r105Tiles = (function(base){ return function(){ const h = base.apply(this, arguments); return typeof h==='string' ? h.replace(/<button data-action="r105Open"[^>]*><b>[^<]*<\/b><span>Assets<\/span><\/button>/, '') : h; }; })(r105Tiles);
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ if(o && arr(o.workers).length) o.workers.forEach(function(w){ const n = String(r139Who(w.id).name || '').trim(); if(n) w.name = n+' · '+(R139_ROLE[w.id] || w.name); }); if(o && o.builder) o.builder.name = r139Name('build'); if(o && o.auto && typeof o.auto==='object') o.auto.name = r139Name('edit'); }catch(e){} return o; }; })(r94PhoneEd);

// ---------- 10) Op can see the team ----------
function r139Team(){
  const W = r132S(), o = []; R132_W.forEach(function(w){ const n = String(r139Who(w[0]).name || '').trim(); o.push('- '+(n ? n+' (the '+R139_ROLE[w[0]]+')' : 'The '+R139_ROLE[w[0]])+': '+(r132On(w[0]) ? 'on' : 'off')+'. '+r132Line(w[0])); });
  const B = r138S().bd; o.push('- '+(String(r139Who('build').name || '').trim() ? r139Who('build').name+' (the Builder)' : 'The Builder')+': '+(B.on ? 'on' : 'off')+'. '+r138BdLine());
  const q = W.q.filter(function(x){ return x.st==='wait' || x.st==='run'; }).slice(0, 6).map(function(x){ return (x.st==='run' ? 'now: ' : 'next: ')+x.label; }), L = r138Lights().filter(function(l){ return l.n; }).map(function(l){ return l.n+' '+(l.n===1 ? l.one : l.label); });
  return 'The team:\n'+o.join('\n')+(q.length ? '\n\nIn line:\n- '+q.join('\n- ') : '')+(W.log.length ? '\n\nDone lately:\n'+W.log.slice(0, 8).map(function(l){ return '- '+r139Say(l.t)+' ('+r132Ago(l.at)+')'; }).join('\n') : '')+'\n\nWaiting for his green light: '+(L.length ? L.join(', ') : 'nothing')+'.';
}
OP_TOOLS.push({name:'team_status', description:'What the workers (the Analyst, the Script writer, the Editor / Autopilot, the Copywriter and the Builder) are doing right now, what they did lately, and what is waiting for his green light. Use it whenever he asks about the team, the workers, a worker by name, or what is waiting for him.', input_schema:{type:'object', properties:{}}});
if(typeof R108_NAMES==='object') Object.assign(R108_NAMES, {team_status:'Checking on the team'});
opRunTool = (function(base){ return async function(name, input){ if(name==='team_status') return r139Team(); return base.apply(this, arguments); }; })(opRunTool);
window.r139Team = r139Team;

// ---------- 11) a video can be marked as an ad ----------
ACTIONS.r139Ad = function(el, e, id){ const j = r94Job(id); if(!j) return; j.r139Ad = !j.r139Ad; persist('business'); showToast(j.r139Ad ? '“'+(j.title || 'Video')+'” is an ad.' : 'Not an ad any more.', {icon:'&#128227;'}); renderView(); try{ addSheetRefresh('r136Res'); }catch(x){} };
r94ReviewHtml = (function(base){ return function(){ const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j) return h; const t = r124Tpl(h), hd = t.content.querySelector('.r94-rv .r94-sh'); if(!hd) return h;
  hd.insertAdjacentHTML('beforeend', '<button class="r139-ad'+(j.r139Ad ? ' is-on' : '')+'" data-action="r139Ad" data-id="'+j.id+'" aria-pressed="'+(j.r139Ad ? 'true' : 'false')+'">Ad</button>'); return t.innerHTML; }; })(r94ReviewHtml);
r136ResHtml = (function(base){ return function(){ const h = base.apply(this, arguments), j = r94Job(ui.r136R); return typeof h==='string' && j ? h+'<div class="r139-adr"><button class="r139-ad'+(j.r139Ad ? ' is-on' : '')+'" data-action="r139Ad" data-id="'+j.id+'">Ad</button></div>' : h; }; })(r136ResHtml);
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string') return h; const A = r94S().jobs.filter(function(j){ return !j.drop && j.r139Ad; }); if(!A.length && !ui.r139AdF) return h; const t = r124Tpl(h), ids = {}; A.forEach(function(j){ ids[j.id] = 1; });
  const rows = [].slice.call(t.content.querySelectorAll('.r94-q [data-action="r94PostOpen"][data-id], .r94-q [data-action="r136Res"][data-id]')).map(function(b){ return {id:b.getAttribute('data-id'), row:b.closest('.r94-q')}; }); if(!rows.length) return h;
  rows.forEach(function(r){ if(ids[r.id] && r.row && !r.row.querySelector('.r139-tag')){ const b = r.row.querySelector('.r94-qw b') || r.row.querySelector('b'); if(b) b.insertAdjacentHTML('beforeend', ' <span class="r129-tg r139-tag">Ad</span>'); } if(ui.r139AdF && r.row && r.row.parentNode && ((ui.r139AdF==='ads') !== !!ids[r.id])) r.row.remove(); });
  const first = t.content.firstElementChild; if(first) first.insertAdjacentHTML('beforebegin', '<div class="r139-af">'+[['', 'All'], ['org', 'Organic'], ['ads', 'Ads']].map(function(f){ return '<button class="'+((ui.r139AdF || '')===f[0] ? 'is-on' : '')+'" data-action="r139AdF" data-id="'+f[0]+'">'+f[1]+'</button>'; }).join('')+'</div>');
  return t.innerHTML; }; })(r91ScheduleHtml);
ACTIONS.r139AdF = function(el, e, id){ ui.r139AdF = id || ''; renderView(); };
r72PhoneCall = (function(base){ return function(name, a){ if(name==='edShotWant'){ const j = r94Job(a && a.job), v = j && r121RevV(j); if(!j || !v) return {ok:false, error:'That video isn’t in Review any more.'}; return r138PhLoad(j).then(function(L){ const sel = arr(a.shots).map(function(n){ return Number(n) - 1; }).filter(function(n){ return n >= 0 && n < L.length; }); if(sel.length) r139Want(String(a.tag), {j:j, v:v, L:L, k:r135Key(j, v), sel:sel}); return r138PhShots(j, L); }); }
  if(name==='edAd'){ const j = r94Job(a && a.job); if(!j) return {ok:false}; j.r139Ad = !!a.on; persist('business'); try{ renderView(); }catch(e){} return {ok:true, ad:!!j.r139Ad}; }
  return base.apply(this, arguments); }; })(r72PhoneCall);
r138PhShots = (function(base){ return function(j, L){ const o = base.apply(this, arguments); try{ const v = r121RevV(j); o.kinds = R139_KIND.map(function(k){ return [k[0], k[1]]; }); o.shots.forEach(function(s){ const m = r137V(j, v, true).find(function(x){ return x.shot===s.n && x.tag==='want'; }); s.want = m ? m.what : ''; }); o.ad = !!j.r139Ad; }catch(e){} return o; }; })(r138PhShots);
