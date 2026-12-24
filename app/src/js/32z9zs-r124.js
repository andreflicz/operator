// Round 124 (4.55.0): Studio connected and easier to review.
//  1) Shoots never fall off the list (it only showed the last 3 weeks); a note like "The shoot guide is ready" opens it.
//  2) A doc's footage is found through the folders it's paired with, everywhere (Make, Queue, the edit itself), not only by
//     date. The queue's steps move again (they were stuck on "Analyze" since the scan took that over in Round 109). Every
//     edit of a doc video shows in the doc, also the ones made in Make or split off from another one.
//  3) Op never asks "is it final". Done is a button; "it's final" in the chat presses it instead of making a version.
//  4) The message box shows moments and files as chips, the same ones as in the chat. Backspace takes one out. Drop files on it.
//  5) One switcher instead of a row of open chats: grouped by client, with what each one needs; ‹ 2 of 6 › in Review.
//  6) Tokens instead of dollars, and the Claude plan's usage in Studio and Settings.
//  7) Done videos in one place: Ai editing / Finished / client / date / 01 Name.mp4, with the naming up to him.
//  8) Post: a Finder button. Client backlog: going back a month never skips a client's cycle.
const R124 = {use:null, useAt:0, useOn:false, guide:'', q:Promise.resolve(), W:null, rng:null, step:{}, ren:false};
function r124App(){ return window.operatorApp || null; }
function r124S(){ const S = r94S(); S.r124 = S.r124 && typeof S.r124==='object' ? S.r124 : {}; return S.r124; }
function r124Tpl(h){ const t = document.createElement('template'); t.innerHTML = h; return t; }

// ================= 1) shoots stay on the list; notes open what they're about =================
function r124When(s){ return s.date===todayStr() ? 'Today' : fmtDateShort(s.date); }
function r124Newest(a, b){ return a.date > b.date ? -1 : a.date < b.date ? 1 : 0; }
r97Html = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r97-shoots') < 0) return h;
  const t = r124Tpl(h), bar = t.content.querySelector('.r97-shoots'), cur = r97Shoot(), L = r90Shoots().slice().sort(r124Newest); if(!bar) return h;
  let A = L.slice(0, 6); if(cur && A.indexOf(cur) < 0) A = A.slice(0, 5).concat([cur]); const rest = L.length - A.length;
  bar.innerHTML = A.map(function(s){ return '<button class="'+(cur && s.id===cur.id ? 'is-on' : '')+'" data-action="r97Pick" data-id="'+s.id+'">'+r98CliDot(s.clientId)+'<b>'+escapeHtml(r90CliName(s.clientId))+'</b><span>'+escapeHtml(r124When(s))+'</span></button>'; }).join('')+
    (rest > 0 ? '<button data-action="r124Older"><b>Older</b><span>'+rest+'</span></button>' : '');
  return t.innerHTML;
}; })(r97Html);
ACTIONS.r124Older = function(el){
  const on = Array.prototype.map.call(document.querySelectorAll('.r97-shoots [data-action="r97Pick"]'), function(b){ return b.getAttribute('data-id'); }), r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : {left:300, bottom:200};
  const L = r90Shoots().filter(function(s){ return on.indexOf(s.id) < 0; }).sort(r124Newest).slice(0, 25);
  ctxShow('<div class="ctx-title">Older shoots</div>'+L.map(function(s){ return ci('r124Shoot', escapeHtml(r90CliName(s.clientId)+' · '+r124When(s)), {a:s.id}); }).join(''), Math.round(r.left), Math.round(r.bottom + 6));
};
ctxExtra = (function(base){ return function(op, a){ if(op==='r124Shoot'){ ctxClose(); ACTIONS.r97Pick(null, null, a); return; } return base.apply(this, arguments); }; })(ctxExtra);
// the phone's list too
r90PhoneHub = (function(base){ return function(){
  const o = base.apply(this, arguments); if(!o || !Array.isArray(o.shoots)) return o; const cur = o.shoot && o.shoot.id;
  o.shoots = r90Shoots().filter(function(s){ return s.id===cur || r100Has(s); }).sort(r124Newest).slice(0, 14).map(function(s){ return {id:s.id, client:r90CliName(s.clientId), when:r124When(s), on:s.id===cur, doc:!!s.guide}; });
  return o;
}; })(r90PhoneHub);
r97Import = (function(base){ return async function(s){ const r = await base.apply(this, arguments); if(r && s) R124.guide = s.id; return r; }; })(r97Import);
function r124GoFor(msg){
  msg = String(msg || '');
  if(/^The shoot guide is ready|^Pairing the doc/i.test(msg)) return 'shoot|'+(/^Pairing/.test(msg) ? R97.sel || '' : R124.guide || R97.sel || '');
  if(/Watch it in (Studio|Queue)|^Op’s on it|^In the queue:|ads in the queue/i.test(msg)) return 'queue|';
  if(/separate videos:/i.test(msg)) return 'review|';
  if(/It’s in Posting/i.test(msg)) return 'post|';
  return '';
}
function r124Go(k){
  const p = String(k || '').split('|'); if(!p[0]) return; ui.view = 'content';
  if(p[0]==='shoot'){ ui.ctTab = 'shoot'; if(p[1] && r90Find(p[1])) R97.sel = p[1]; } else if(p[0]==='post') ui.ctTab = 'post'; else { ui.ctTab = 'studio'; ui.r94Seg = p[0]; ui.r107T = null; }
  renderView();
}
showToast = (function(base){ return function(msg, opts){
  const g = r124GoFor(msg), r = base.call(this, msg, g ? Object.assign({duration:8000}, opts || {}) : opts); if(!g) return r;
  const el = document.getElementById('activeToast'); if(el){ el.classList.add('r124-go'); el.setAttribute('data-r124go', g); } return r;
}; })(showToast);
document.addEventListener('click', function(e){ const n = e.target && e.target.closest && e.target.closest('.toast.r124-go'); if(!n || e.target.closest('button')) return; dismissToast(); r124Go(n.getAttribute('data-r124go')); });

// ================= 2) the footage of a doc: the folders it's paired with =================
const R124_NOF = /find the footage|^No footage folder|find .* on your drives/i;
function r124Dirs(s){ if(!s) return []; const D = r123Dirs(s); if(D.length) return D.slice(); if(s.pair && !s.pair.none && s.pair.dir) return [s.pair.dir]; return s.footage && s.footage.dir ? [s.footage.dir] : []; }
function r124DocV(j){ const s = j && j.shootId && r90Find(j.shootId); return s && s.guide && j.r98Vid ? arr(s.guide.videos).find(function(v){ return v.id===j.r98Vid; }) || null : null; }
// puts them on an edit: this video's own takes switched on (+ B-roll); everything when nothing's matched to it yet
async function r124Load(j, D, s){
  const A = r116App(); if(!j || !A || !A.ftFiles || !D.length) return 0; let F = []; for(const d of D){ try{ F = F.concat(arr(await A.ftFiles({dir:d})).filter(function(f){ return ED_VID_RE.test(f.path); })); }catch(e){} } if(!F.length) return 0;
  const v = r124DocV(j), own = {}; let n = 0; if(v && s) r116Clips(s, v).forEach(function(c){ if(F.some(function(f){ return f.path===c.p; })){ own[c.p] = 1; n++; } });
  const rank = function(f){ return own[f.path] ? 2 : r116IsB(f) ? 1 : 0; }; F.sort(function(a, b){ return rank(b) - rank(a); }); F = F.slice(0, 200);
  const was = {}; arr(j.clips).forEach(function(c){ was[c.path] = c; });
  j.dir = D[0]; j.r102Lock = false; j.r124From = {sid:s ? s.id : '', dir:D[0]};
  j.clips = F.map(function(f){ const o = was[f.path] || {}; return Object.assign({}, o, {path:f.path, name:f.name, dur:o.dur || 0, on:n ? rank(f) > 0 : true}); }); persist('business');
  if(j===r94S().mk) r94LoadClips(j, {dir:D[0], files:F}).catch(function(){});   // (Make shows their pictures and lengths as usual)
  return j.clips.length;
}
r94FindFor = (function(base){ return async function(j, q){
  if(j && !(typeof R102!=='undefined' && R102.noFind) && !r102Names(q).length && !(j.r102Lock && arr(j.clips).length)){
    const P = r93ParseFind(q) || {}; let s = j.shootId ? r90Find(j.shootId) : null; if(s && P.date!==s.date) s = null;
    if(!s && P.clientId && P.date) s = r90Shoots().find(function(x){ return x.clientId===P.clientId && x.date===P.date; }) || null;
    const D = r124Dirs(s), n = D.length ? await r124Load(j, D, s) : 0;
    if(n){ if(!j.shootId) j.shootId = s.id; if(P.clientId && !j.clientId){ j.clientId = P.clientId; j.niche = r93ClientNiche(r94Cli(j)); } return {ok:true, L:[{dir:D[0], count:n}], dir:D[0], n:n}; }
  }
  return base.apply(this, arguments);
}; })(r94FindFor);
// Make → From a shoot doc: its footage comes along. Clips he picked himself stay.
r102Load = (function(base){ return function(j){ if(j) delete j.r124From; return base.apply(this, arguments); }; })(r102Load);
r101UseDoc = (function(base){ return function(){
  const j = r94S().mk, F = j.r124From, mine = arr(j.clips).length > 0 && !(F && F.dir===j.dir), r = base.apply(this, arguments); if(!r || mine) return r;
  const s = r90Find(j.shootId), D = r124Dirs(s);
  if(D.length) r124Load(j, D, s).then(function(n){ if(n) renderView(); }).catch(function(){});
  else if(F){ j.clips = []; j.dir = ''; delete j.r124From; persist('business'); }
  return r;
}; })(r101UseDoc);
// Op hears which takes are this video's
r94Queue = (function(base){ return function(j){
  const v = j && j.status==='draft' && r124DocV(j), r = base.apply(this, arguments); if(!r || !v || String(j.brief || '').indexOf('Its clips (matched') >= 0) return r;
  const on = {}; arr(j.clips).forEach(function(c){ if(c.on!==false) on[c.path] = 1; }); const C = r116Clips(r90Find(j.shootId), v).filter(function(c){ return on[c.p]; });
  if(C.length){ j.brief = String(j.brief || '')+'\n\nIts clips (matched by what he says in them): '+C.map(function(c){ return c.n; }).join(', ')+'. The rest of the day’s clips are there for B-roll.'; persist('business'); } return r;
}; })(r94Queue);
r94Run = (function(base){ return async function(j){
  const s = j && j.shootId ? r90Find(j.shootId) : null, D = r124Dirs(s);
  if(D.length && !arr(j.clips).some(function(c){ return c.on!==false; }) && (!j.dir || D.indexOf(j.dir) >= 0)){ r94Set(j, 'Getting its footage', 0.02); await r124Load(j, D, s); }
  return base.apply(this, arguments);
}; })(r94Run);
// couldn't find it: pick it right there; it carries on by itself
function r124NoFoot(j){ return !!j && j.status==='failed' && R124_NOF.test(String(j.err || '')); }
r123Set = (function(base){ return function(s, D){
  const r = base.apply(this, arguments); if(!D.length) return r;
  r94S().jobs.filter(function(j){ return !j.drop && j.shootId===s.id && r124NoFoot(j); }).forEach(function(j){ r124Load(j, D, s).then(function(n){ if(n) ACTIONS.r94Retry(null, null, j.id); }).catch(function(){}); }); return r;
}; })(r123Set);
ACTIONS.r124Foot = async function(el, e, id){
  const j = r94Job(id), A = r124App(); if(!j) return; if(j.shootId && r90Find(j.shootId)) return ACTIONS.r123Pick(null, null, j.shootId);
  const D = A && A.ftPickDir ? arr(await A.ftPickDir()) : []; if(!D.length) return; if(await r124Load(j, D, null)) ACTIONS.r94Retry(null, null, id); else showToast('No clips in there.', {icon:'&#127902;&#65039;'});
};
function r124FootBtn(root){ root.querySelectorAll('[data-action="r120Carry"]').forEach(function(b){ if(!r124NoFoot(r94Job(b.getAttribute('data-id')))) return; b.setAttribute('data-action', 'r124Foot'); b.textContent = 'Pick its footage'; const c = b.closest('.r120-stall'), t = c && c.querySelector('b'); if(t) t.textContent = 'Couldn’t find its footage'; }); }
// the steps: the old per-edit analysis is gone (the scan does it), so they follow what Op is really doing
r102Done = (function(base){ return function(j){ return r109On() ? r102On(j).length : base.apply(this, arguments); }; })(r102Done);
r102Steps = (function(base){ return function(j){
  if(!r109On()) return base.apply(this, arguments);
  const st = j.status, s = String(j.stage || ''), at = j.r107At || 0, K = R124.step[j.id] && R124.step[j.id].at===at ? R124.step[j.id] : (R124.step[j.id] = {at:at, k:0});
  if(st!=='queued' && st!=='failed') K.k = Math.max(K.k, /premiere|\bxml\b|deliver/i.test(s) ? 3 : st==='rendering' || /render/i.test(s) ? 2 : (j.r109At || 0) >= at && (j.prog || 0) >= 0.3 ? 1 : 0);
  if(st==='failed') return '<div class="r102-st" data-r102="'+j.id+'"><p>'+escapeHtml(j.err || 'Stopped')+'</p></div>';
  const cur = st==='queued' ? -1 : K.k, pct = st==='queued' ? 0 : Math.round(100*Math.max(0, Math.min(1, j.prog || 0)));
  return '<div class="r102-st" data-r102="'+j.id+'"><div class="r102-bar"><i style="width:'+pct+'%"></i></div><div class="r102-l">'+['Watch the footage', 'Plan the cut', 'Render', 'Premiere files', 'Review'].map(function(x, i){ return '<span class="'+(i < cur ? 'is-done' : i===cur ? 'is-on' : '')+'">'+(i < cur ? '&#10003; ' : '')+x+'</span>'; }).join('')+'</div><p>'+escapeHtml(s)+'</p></div>';
}; })(r102Steps);
// every edit of a doc video, wherever it was started: the doc, Make, an ad set, or split off from another one
function r124Rank(j){ return j.status==='waiting' || j.status==='failed' ? 0 : j.status==='review' ? (r120Ask(j) >= 0 ? 1 : 2) : j.status==='done' ? 5 : j.status==='queued' ? 4 : 3; }
function r124Jobs(s, v){ return r120Live().filter(function(j){ return j.id===v.job || (j.shootId===s.id && (j.r98Vid===v.id || !!(j.r121Ad && j.r121Ad.vid===v.id))); }).sort(function(a, b){ return r124Rank(a) - r124Rank(b); }); }
function r124AsJob(base){ return function(s, v){ const L = r124Jobs(s, v), was = v.job; if(!L.length) return base.apply(this, arguments); v.job = L[0].id; try{ return base.apply(this, arguments); } finally { if(was) v.job = was; else delete v.job; } }; }
r116St = (function(base){ const as = r124AsJob(base); return function(s, v){ const r = as.apply(this, arguments), n = r124Jobs(s, v).length; return n > 1 ? [r[0]+' · '+n, r[1]] : r; }; })(r116St);
r116Line = (function(base){ const as = r124AsJob(base); return function(s, v){ const h = as.apply(this, arguments), n = r124Jobs(s, v).length; return n > 1 ? h.replace('>Open the edit<', '>Open the '+n+' edits<') : h; }; })(r116Line);
function r124Link(k, j){ ['shootId', 'r98Vid', 'r98From'].forEach(function(f){ if(!k[f] && j[f]) k[f] = j[f]; }); }
r120SplitOff = (function(base){ return function(j, V){
  const K = arr(j.versions).filter(function(v){ return V.indexOf(v) < 0; }), t = K.length && K[K.length - 1].plan && K[K.length - 1].plan.title; if(t) j.title = t;   // ("made together with …" names the right one)
  const r = base.apply(this, arguments); arr(r).forEach(function(k){ if(k!==j) r124Link(k, j); }); return r;
}; })(r120SplitOff);
ACTIONS.r124Doc = function(el, e, id){ const j = r94Job(id), s = j && r90Find(j.shootId); if(!s) return; R97.sel = s.id; if(j.r98Vid) R98.v[s.id] = j.r98Vid; ui.view = 'content'; ui.ctTab = 'shoot'; playTick(); renderView(); };

// ================= 3) never "is it final?" =================
const R124_SUBJ = '(?:it|this|that|these|they|we|everything|all (?:of them|two|three|four)|v\\d+|version \\d+|(?:this|the) (?:one|version|video|cut|edit|reel|ad)|[“"][^”"]{1,60}[”"])';
const R124_FIN = [
  new RegExp('^(?:(?:so|ok|okay|and|last one|last thing)[,:]? )?(?:is|are) '+R124_SUBJ+' (?:now )?(?:(?:the |a )?final|(?:all )?done|finished|approved|good to (?:go|post|publish)|ready to (?:go|go out|post|publish))(?: one| version| cut| edit| video)?(?= ?(?:[?,.;]|$|\\[)| (?:or|for|now|to you|as is)\\b)', 'i'),
  /^(?:is there )?any(?:thing| more)?\b[^?]*\b(?:before|or)\b[^?]*\b(?:final|done|finished|good to go|ready to post)\b/i,
  /^final(?: version| one| cut)?(?: ?\?|,? or\b)/i,
  /^(?:should|can|shall|could) (?:i|we) (?:mark|call|consider|lock|treat)\b[^?]*\b(?:final|done|finished|approved)\b/i,
  /^(?:do you )?want me to (?:mark|call|lock|finali[sz]e|approve)\b/i,
  new RegExp('^(?:are you )?happy with '+R124_SUBJ+'(?= ?(?:[?,]|$)| (?:or|as)\\b)', 'i'),
  /^(?:do|can|would) you (?:approve|sign off)\b/i];
function r124IsFin(q, opts){
  q = String(q || '').replace(/^\s*(?:\d+[.)]|[-•*?])\s+/, '').trim(); if(R124_FIN.some(function(r){ return r.test(q); })) return true;
  const O = arr(opts).map(function(o){ return String(o && o.l || o || '').trim(); });
  return O.length===2 && /^yes,?\s+(?:it|this|that)(?:[’']?s| is) (?:the )?(?:final|done|good to go|ready)/i.test(O[0]) && /^(?:not yet|no\b|one more|a few more|more (?:changes|tweaks|swaps))/i.test(O[1]);
}
function r124Strip(text){
  const out = []; let cur = null;
  String(text || '').split('\n').forEach(function(raw){ const l = raw.trim(), m = /^\?\s+(.+)$/.exec(l), o = cur && /^[-•*]\s+(.+)$/.exec(l); if(m){ cur = {q:m[1], o:[], L:[raw]}; out.push(cur); } else if(o){ cur.o.push(o[1].replace(/\s*\((?:recommended|my pick)\)\s*/i, ' ').split(/\s[—–]\s/)[0].trim()); cur.L.push(raw); } else if(cur && !l) cur.L.push(raw); else { cur = null; out.push(raw); } });
  const r = out.filter(function(x){ return typeof x==='string' ? !(/\?\s*$/.test(x) && x.length < 200 && r124IsFin(x)) : !r124IsFin(x.q, x.o); }).map(function(x){ return typeof x==='string' ? x : x.L.join('\n'); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return r || (String(text || '').trim() ? 'It’s ready to look at.' : '');
}
r94Push = (function(base){ return function(j, who, text, x){ if(who==='op' && text && String(text).indexOf('?') >= 0) text = r124Strip(text); return base.call(this, j, who, text, x); }; })(r94Push);
const R124_SYS = '\n\n# Never ask if it’s final\nNever ask whether a version is final, done, approved or ready to post, in any wording, and never offer “it’s final” as an option: he presses Done in Review himself. What he writes here is a change to make or an answer. Ask only what helps you make the video better; no question is fine.';
[function(f){ if(typeof r111Sys==='function') r111Sys = f(r111Sys); }, function(f){ if(typeof r109Sys==='function') r109Sys = f(r109Sys); }].forEach(function(set){ set(function(base){ return function(){ return String(base.apply(this, arguments)).replace('A question about whether a version is final, or about anything', 'A question about anything')+R124_SYS; }; }); });
r109Tool = (function(base){ return async function(q){
  try{ const n = q && q.args && q.args.notes; if(n && Array.isArray(n.questions)) n.questions = n.questions.filter(function(x){ return !r124IsFin(x && x.q || x); }); }catch(e){}
  const r = await base.apply(this, arguments);
  // (what's finished for this client is in the one Finished folder now)
  try{ if(q && q.tool==='assets' && r && String(r.text || '').charAt(0)==='{'){ const j = r94Job(q.job), L = j ? r124FinOf(j.clientId) : []; if(L.length){ const o = JSON.parse(r.text); o.finished = L.map(function(x){ return x.fin.path; }).slice(-40); r.text = JSON.stringify(o, null, 1).slice(0, 20000); } } }catch(e){}
  return r;
}; })(r109Tool);
window.r109Tool = r109Tool;   // main.js calls it from outside the page's closure
// he says it's final, or that it looks good: that's the Done button, not another version
const R124_OK = /^(?:(?:yes|yep|yeah|ok|okay|perfect|great|nice|cool)[,!. ]+)*(?:(?:it|this|that|this one|this version|v\d+)(?:[’']?s| is)? ?)?(?:the )?(?:final(?: one| version)?|approved?(?: it)?|(?:all |we[’']?re )?done|finished|good to (?:go|post)|ready to (?:go|post)|post it|mark (?:it )?(?:as )?(?:done|final))[.! ]*$/i;
const R124_LIKE = /^(?:(?:yes|yep|yeah|ok|okay)[,!. ]+)?(?:(?:it|this|that|this one) )?(?:(?:all |really )?looks? (?:really |so )?(?:good|great|perfect|amazing|fire)|perfect|(?:i )?love it|all good)[.! ]*$/i;
function r124Ok(j, t){
  if(!j || j.status!=='review' || !arr(j.versions).length) return false; const s = R124_OK.test(t); if(!s && !R124_LIKE.test(t)) return false;
  // (one of the answers he was offered on another question is just that: an answer)
  const L = arr(j.chat); let A = null; for(let i = L.length - 1; i >= 0 && !A; i--){ if(L[i].who==='me') break; if(L[i].ask) A = L[i].ask; }
  const n = function(x){ return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  return !(A && arr(A.items).some(function(it){ return !r124IsFin(it.q, it.opts) && arr(it.opts).some(function(o){ return n(o.l)===n(t); }); }));
}
r94Chat = (function(base){ return function(id, text){
  const j = r94Job(id), t = String(text || '').trim();
  if(r124Ok(j, t)){
    delete R119.draft['r94Say-'+id]; r94Push(j, 'me', t); ACTIONS.r94Approve(null, null, id); const n = r122RevList().length;
    showToast('“'+(j.title || 'It')+'” is done.'+(n ? ' '+n+' left to review.' : ''), {icon:'&#9989;', duration:7000, actionLabel:'Undo', actionAction:'r124Undo', actionId:id}); return Promise.resolve({ok:true, done:true});
  }
  // footage he put in the message is footage of this video
  if(j && t && !r108Gen(j)){ const have = {}, re = /\[file: ([^\]]+)\]/g; let m; arr(j.clips).forEach(function(c){ have[c.path] = c; }); while((m = re.exec(t))){ const p = m[1]; if(!ED_VID_RE.test(p)) continue; if(have[p]) have[p].on = true; else { have[p] = {path:p, name:p.split('/').pop(), dur:0, on:true}; j.clips = arr(j.clips).concat([have[p]]); } } }
  return base.apply(this, arguments);
}; })(r94Chat);
ACTIONS.r124Undo = function(el, e, id){ const j = r94Job(id); if(!j || j.status!=='done') return; j.status = 'review'; persist('business'); dismissToast(); ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r94Rev = id; ui.r107T = id; ui.r94RevV = null; renderView(); };

// ================= 4) the message box: moments and files as chips =================
const R124_TOK = /\[v(\d+) (\d+):(\d\d)(?: ([^\]]*))?\]|\[file: ([^\]]+)\]/g;
const R124_I = {play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="is-f" d="M7 4.8v14.4L19 12z"/></svg>', film:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.2"/><path d="M8 5v14M16 5v14M3.5 9.7H8M3.5 14.3H8M16 9.7h4.5M16 14.3h4.5"/></svg>', song:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 17.5V6l9-1.8v11.3"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/></svg>', doc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/></svg>', down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>', prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>', next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>'};
const R124_AUD = /\.(mp3|wav|m4a|aif|aiff|aac|flac)$/i;
function r124Has(s){ R124_TOK.lastIndex = 0; const y = R124_TOK.test(s); R124_TOK.lastIndex = 0; return y; }
function r124Chip(m, jid, edit){
  const own = edit ? 'span contenteditable="false" data-tk="'+escapeHtml(m[0])+'"' : 'button', end = edit ? 'span' : 'button';
  if(m[1]){ const x = String(m[4] || '').trim(), s = Number(m[2])*60 + Number(m[3]); return '<'+own+' class="r124-tk is-t" data-action="r120Seek" data-id="'+escapeHtml(jid)+'|'+m[1]+'|'+s+'|" title="'+escapeHtml(x || 'Go to this moment')+'">'+R124_I.play+'v'+m[1]+' '+m[2]+':'+m[3]+(x ? '<i>'+escapeHtml(x.length > 30 ? x.slice(0, 29)+'…' : x)+'</i>' : '')+'</'+end+'>'; }
  const p = m[5], n = p.replace(/\/+$/, '').split('/').pop(), k = ED_VID_RE.test(p) ? 'film' : R124_AUD.test(p) ? 'song' : /\.[a-z0-9]{2,5}$/i.test(p) ? 'doc' : 'dir';
  return '<'+own+' class="r124-tk is-f" data-action="r124Rev" data-id="'+encodeURIComponent(p)+'" title="Show in Finder">'+(k==='dir' ? R123_DIR : R124_I[k])+escapeHtml(n.length > 34 ? n.slice(0, 20)+'…'+n.slice(-12) : n)+'</'+end+'>';
}
function r124Rich(s, jid, edit){ let out = '', at = 0, m; R124_TOK.lastIndex = 0; while((m = R124_TOK.exec(s))){ out += escapeHtml(s.slice(at, m.index))+r124Chip(m, jid, edit); at = m.index + m[0].length; } return out+escapeHtml(s.slice(at)); }
// (his bold and list marks showed as ** and -; each pair sits inside one line)
function r124Md(h){ return h.replace(/\*\*((?:(?!\*\*|<br>).)+)\*\*/g, function(m, x){ return '<b>'+x+'</b>'; }).replace(/(^|<br>)((?:<span>)?)[-*] +/g, function(m, a, b){ return a+b+'• '; }).replace(/`([^`<]+)`/g, function(m, x){ return x; }); }
ACTIONS.r124Rev = function(el, e, id){ const A = r124App(), p = decodeURIComponent(id); if(A && A.edReveal) A.edReveal(p); };
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j || typeof h!=='string') return h; const t = r124Tpl(h), R = t.content;
  R.querySelectorAll('.r94-m.is-me').forEach(function(m){
    if(!r124Has(m.textContent)) return; const W = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), T = []; let n; while((n = W.nextNode())) T.push(n);
    T.forEach(function(x){ if(r124Has(x.nodeValue)) x.parentNode.replaceChild(r124Tpl(r124Rich(x.nodeValue, j.id, false)).content, x); });
  });
  R.querySelectorAll('.r94-m.is-op > p, .r117-qq, .r117-t b, .r117-t small').forEach(function(p){ const a = p.innerHTML, b = r124Md(a); if(a!==b) p.innerHTML = b; });
  r124FootBtn(R);
  const inn = R.querySelector('.r94-in'), ta = inn && inn.querySelector('textarea[id^="r94Say-"]');
  if(ta){ const w = document.createElement('div'); w.className = 'r124-box'; w.setAttribute('data-key', 'say:'+j.id); w.setAttribute('data-morph-ignore', 'say:'+j.id); inn.setAttribute('data-ph', ta.getAttribute('placeholder') || 'Message Op'); ta.replaceWith(w); ta.tabIndex = -1; w.appendChild(ta); w.insertAdjacentHTML('beforeend', '<div class="r124-ed" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Message Op" spellcheck="true"></div>'); }
  return t.innerHTML;
}; })(r94ChatHtml);
// the textarea stays underneath with the plain text (drafts, sending and everything else read it as before)
const R124_VAL = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
function r124Read(ed){ let s = ''; (function walk(n){ n.childNodes.forEach(function(c){ if(c.nodeType===3) s += c.nodeValue.replace(/\u00a0/g, ' '); else if(c.nodeType===1){ const k = c.getAttribute('data-tk'); if(k) s += k; else if(c.nodeName==='BR') s += '\n'; else { if(c.nodeName==='DIV' && s && !/\n$/.test(s)) s += '\n'; walk(c); } } }); })(ed); return s; }
function r124Fill(ed, v, jid){ if(r124Read(ed)===v) return; ed.innerHTML = r124Rich(v, jid, true); ed.classList.toggle('is-empty', !v.trim()); if(document.activeElement===ed) r124Caret(ed); }
function r124Caret(ed, after){ const r = document.createRange(), s = window.getSelection(); if(after && after.parentNode){ if(after.nodeType===3) r.setStart(after, after.nodeValue.length); else r.setStartAfter(after); } else if(after===null) r.setStart(ed, 0); else { r.selectNodeContents(ed); r.collapse(false); } r.collapse(true); s.removeAllRanges(); s.addRange(r); R124.rng = {ed:ed, r:r.cloneRange()}; }
function r124FileTok(p){ return (R124_AUD.test(p) ? 'Use this song: ' : '')+'[file: '+p+']'; }
function r124Paths(L){ const A = r124App(); return Array.from(L || []).map(function(f){ return A && A.pathOf ? A.pathOf(f) : ''; }).filter(Boolean); }
function r124Wire(){ document.querySelectorAll('.r124-box').forEach(function(w){
  const ta = w.querySelector('textarea'), ed = w.querySelector('.r124-ed'), ph = w.parentNode.getAttribute('data-ph') || ''; if(!ta || !ed) return; if(ed.getAttribute('data-ph')!==ph) ed.setAttribute('data-ph', ph); if(ta._r124===ed) return;
  const jid = ta.id.slice(7), say = function(){ ed.dispatchEvent(new Event('input', {bubbles:true})); }; let sync = false; ta._r124 = ed; ed.classList.add('is-empty');
  Object.defineProperty(ta, 'value', {configurable:true, get:function(){ return R124_VAL.get.call(ta); }, set:function(v){ R124_VAL.set.call(ta, v); r124Fill(ed, R124_VAL.get.call(ta), jid); }});
  ta.focus = function(){ ed.focus(); if(!(R124.rng && R124.rng.ed===ed && ed.contains(R124.rng.r.startContainer))) r124Caret(ed); }; ta.blur = function(){ ed.blur(); };
  ta.addEventListener('input', function(){ if(!sync) r124Fill(ed, R124_VAL.get.call(ta), jid); });
  ed.addEventListener('input', function(){ const v = r124Read(ed); ed.classList.toggle('is-empty', !v.trim()); sync = true; R124_VAL.set.call(ta, v); ta.dispatchEvent(new Event('input', {bubbles:true})); sync = false; });
  ed.addEventListener('keydown', function(e){
    if(e.key==='Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); e.stopPropagation(); const b = w.parentNode.querySelector('[data-action="r94Send"]'); if(!b || !b.disabled) ACTIONS.r94Send(null, null, jid); return; }
    if(e.key==='Backspace' && !e.metaKey && !e.altKey && !e.ctrlKey && r124Back(ed)){ e.preventDefault(); say(); }
  });
  ed.addEventListener('paste', function(e){
    e.stopPropagation(); const c = e.clipboardData, P = c ? r124Paths(c.files) : [], t = P.length ? P.map(r124FileTok).join(' ') : c ? String(c.getData('text/plain') || '') : ''; if(!t || !(P.length || r124Has(t))) return;
    e.preventDefault(); r124Put(jid, t);
  });
  ['copy', 'cut'].forEach(function(n){ ed.addEventListener(n, function(e){
    const s = window.getSelection(); if(!s.rangeCount || s.isCollapsed) return; const d = document.createElement('div'); d.appendChild(s.getRangeAt(0).cloneContents()); if(!d.querySelector('[data-tk]')) return;
    e.preventDefault(); e.clipboardData.setData('text/plain', r124Read(d)); if(n==='cut'){ s.getRangeAt(0).deleteContents(); say(); }
  }); });
  r124Fill(ed, R124_VAL.get.call(ta), jid);
}); }
afterRenderHooks.push(r124Wire);
document.addEventListener('selectionchange', function(){ const s = window.getSelection(); if(!s || !s.rangeCount) return; const r = s.getRangeAt(0), n = r.startContainer.nodeType===1 ? r.startContainer : r.startContainer.parentNode, ed = n && n.closest && n.closest('.r124-ed'); if(ed) R124.rng = {ed:ed, r:r.cloneRange()}; });
// backspace right after a chip (or after the space it came with) takes the whole chip out
function r124Back(ed){
  const s = window.getSelection(); if(!s.rangeCount || !s.isCollapsed) return false; const r = s.getRangeAt(0); let n = r.startContainer, o = r.startOffset, sp = null; if(!ed.contains(n)) return false;
  if(n.nodeType===3){ const b = n.nodeValue.slice(0, o); if(b!=='' && !/^[ \u00a0]$/.test(b)) return false; if(b) sp = n; n = n.previousSibling; } else n = n.childNodes[o - 1] || null;
  while(n && n.nodeType===3 && !n.nodeValue) n = n.previousSibling;
  if(!sp && n && n.nodeType===3 && /^[ \u00a0]$/.test(n.nodeValue)){ sp = n; o = 1; n = n.previousSibling; }
  if(!n || n.nodeType!==1 || !n.hasAttribute('data-tk')) return false; const prev = n.previousSibling; n.remove(); if(sp) sp.nodeValue = sp.nodeValue.slice(o); r124Caret(ed, prev); return true;
}
function r124Put(id, text, line){
  const ta = document.getElementById('r94Say-'+id); if(!ta) return false; if(!ta._r124) r124Wire(); const ed = ta._r124; if(!ed){ ta.value += text+' '; return true; }
  const s = window.getSelection(), k = R124.rng && R124.rng.ed===ed && ed.contains(R124.rng.r.startContainer) ? R124.rng.r : null; ed.focus(); if(k){ s.removeAllRanges(); s.addRange(k); } else r124Caret(ed);
  const r = s.getRangeAt(0); r.deleteContents(); const pre = document.createRange(); pre.selectNodeContents(ed); pre.setEnd(r.startContainer, r.startOffset); const box = document.createElement('div'); box.appendChild(pre.cloneContents()); const b = r124Read(box), sep = !b.trim() || /\n$/.test(b) ? '' : line ? '\n' : /\s$/.test(b) ? '' : ' ';
  const f = r124Tpl(escapeHtml(sep)+r124Rich(text, id, true)).content, tail = document.createTextNode(' '); f.appendChild(tail); r.insertNode(f); r124Caret(ed, tail); ed.dispatchEvent(new Event('input', {bubbles:true})); ed.scrollTop = ed.scrollHeight; return true;
}
r121Put = function(j, ref){ if(!r124Put(j.id, ref, true)) showToast('Open its chat to add the note.', {icon:'&#128205;'}); else playTick(); };
r112Put = function(id, text){ r124Put(id, text); };
// drop clips, folders or a song anywhere on the chat
function r124Drag(on, inn){ clearTimeout(R124.dt); document.querySelectorAll('.r124-over').forEach(function(x){ if(!on || x!==inn) x.classList.remove('r124-over'); }); if(on && inn){ inn.classList.add('r124-over'); R124.dt = setTimeout(function(){ r124Drag(false); }, 400); } }
['dragenter', 'dragover', 'drop'].forEach(function(n){ window.addEventListener(n, function(e){
  const box = e.target && e.target.closest && e.target.closest('.r107-chat, .r110-chat, .r94-op'), ta = box && box.querySelector('textarea[id^="r94Say-"]'); if(!ta || !e.dataTransfer || Array.from(e.dataTransfer.types || []).indexOf('Files') < 0) return;
  e.preventDefault(); e.stopImmediatePropagation(); if(n!=='drop'){ try{ e.dataTransfer.dropEffect = 'copy'; }catch(x){} r124Drag(true, box.querySelector('.r94-in')); return; }
  r124Drag(false); const P = r124Paths(e.dataTransfer.files); if(P.length){ r124Put(ta.id.slice(7), P.map(r124FileTok).join(' ')); playTick(); }
}, true); });

// ================= 5) one switcher: what needs him, by client =================
function r124Lab(j){ const v = arr(j.versions).length, q = r120Ask(j) >= 0; return j.status==='waiting' ? 'Has a question' : j.status==='failed' ? 'Stopped' : j.status==='review' ? 'v'+v+(q ? ' · has a question' : ' · to review') : j.status==='queued' ? 'In line' : j.status==='done' ? 'Done' : 'Working'+(j.prog > 0.01 ? ' · '+Math.round(j.prog*100)+'%' : ''); }
function r124Groups(){
  const G = []; r120Live().filter(function(j){ return j.status!=='done'; }).forEach(function(j){ const k = r121Cid(j); let g = G.find(function(x){ return x.k===k; }); if(!g){ g = {k:k, name:r94CliName(j), L:[]}; G.push(g); } g.L.push(j); });
  const ord = function(j){ const k = r124Rank(j); return k < 3 ? 0 : k; };   // (answering a question doesn't move a video)
  G.forEach(function(g){ g.L.sort(function(a, b){ return ord(a) - ord(b) || String(a.title || '').localeCompare(String(b.title || ''), undefined, {numeric:true}); }); }); return G.sort(function(a, b){ return a.name.localeCompare(b.name); });
}
// one client only (Round 121's client picker lives in the switcher now; the queue and the arrows follow it)
function r124Only(G){ return ui.r121Cli ? G.filter(function(g){ return g.k===ui.r121Cli; }) : G; }
function r124CliFix(){ if(ui.r121Cli && !r120Live().some(function(j){ return j.status!=='done' && r121Cid(j)===ui.r121Cli; })) ui.r121Cli = ''; }
ACTIONS.r124Cli = function(el, e, id){ ui.r121Cli = ui.r121Cli===id ? '' : id; const t = r107Thread(); if(ui.r121Cli && t && !r108Gen(t) && !r121CliOk(t)) ui.r107T = ui.r94Seg==='review' ? null : 'main';
  const L = ui.r94Seg==='review' ? r124RevL() : []; if(L.length && L.indexOf(r94Job(ui.r94Rev)) < 0){ ui.r94Rev = L[0].id; ui.r94RevV = null; } playTick(); renderView(); };
function r124RevL(){ return [].concat.apply([], r124Only(r124Groups()).map(function(g){ return g.L.filter(r112InRev); })); }
r122RevList = function(){ return r124RevL().filter(function(j){ return j.status==='review'; }); };
function r124Row(j, cur, t, sub, x){ return '<button class="r124-row'+(j.id===cur.id ? ' is-on' : '')+'" data-action="r107T" data-id="'+j.id+'" title="'+escapeHtml(t)+'"><i class="is-'+(r107Dot(j) || 'none')+'"></i><span>'+escapeHtml(t)+'</span>'+(sub ? '<small>'+escapeHtml(sub)+'</small>' : '')+(x || '')+'</button>'; }
function r124Studio(h){
  if(typeof h!=='string' || h.indexOf('r107-th') < 0) return h; const t = r124Tpl(h), R = t.content, first = R.querySelector('.r121-tr') || R.querySelector('.r107-th'); if(!first) return h;
  const cur = r107Thread(), gen = r108Gen(cur), all = r124Groups(), G = r124Only(all), done = r120Live().filter(function(j){ return j.status==='done' && r121CliOk(j); }).sort(function(a, b){ return (b.doneAt || 0) - (a.doneAt || 0); }).slice(0, 6); if(cur.status==='done' && done.indexOf(cur) < 0) done.push(cur);
  const RL = r95cSeg()==='review' ? r124RevL() : [], at = RL.indexOf(cur), need = G.reduce(function(n, g){ return n + g.L.filter(function(j){ return j!==cur && r124Rank(j) < 3; }).length; }, 0), step = function(d, i, l){ return '<button data-action="r124Step" data-id="'+d+'" aria-label="'+l+'" title="'+l+'">'+i+'</button>'; };
  const op = r124Row(r107Main(), cur, 'Op', 'Ask anything')+r108Ths().slice().reverse().map(function(x){ return r124Row(x, cur, x.title || 'Op', '', '<em class="r108-x" data-action="r108ThDel" data-id="'+x.id+'" title="Delete this thread">&times;</em>'); }).join('');
  const hd = '<div class="r124-hd"><button class="r124-cur'+(ui.r124L ? ' is-open' : '')+'" data-action="r124List" aria-expanded="'+!!ui.r124L+'" title="Switch video">'+(gen ? '' : '<i class="is-'+(r107Dot(cur) || 'none')+'"></i>')+'<b>'+escapeHtml(gen ? (cur.id==='main' ? 'Op' : cur.title || 'Op') : cur.title || 'New video')+'</b>'+(gen || cur.status==='draft' || (at >= 0 && RL.length > 1 && !ui.r121Cli) ? '' : '<small>'+escapeHtml(r94CliName(cur))+'</small>')+(need && at < 0 ? '<em title="Waiting for you">'+need+'</em>' : '')+R124_I.down+'</button>'+
    (at >= 0 && RL.length > 1 ? '<span class="r124-nav">'+step(-1, R124_I.prev, 'The one before')+'<b>'+(at + 1)+' of '+RL.length+'</b>'+step(1, R124_I.next, 'The next one')+'</span>' : '')+'</div>';
  const list = '<div class="r107-th r124-list'+(ui.r124L ? ' is-open' : '')+'">'+(all.length > 1 || ui.r121Cli ? '<div class="r124-cls">'+[{k:'', name:'All'}].concat(all).map(function(g){ return '<button class="'+((ui.r121Cli || '')===g.k ? 'is-on' : '')+'" data-action="r124Cli" data-id="'+escapeHtml(g.k)+'">'+escapeHtml(g.name)+(g.k ? ' <small>'+g.L.length+'</small>' : '')+'</button>'; }).join('')+'</div>' : '')+op+G.map(function(g){ return '<h5>'+escapeHtml(g.name)+'</h5>'+g.L.map(function(j){ return r124Row(j, cur, j.title || 'Edit', r124Lab(j)); }).join(''); }).join('')+(done.length ? '<h5>Done</h5>'+done.map(function(j){ return r124Row(j, cur, j.title || 'Edit', r94CliName(j)); }).join('') : '')+'</div>';
  R.querySelectorAll('.r107-chat .r108-sub').forEach(function(x){ x.remove(); }); const w = document.createElement('div'); w.className = 'r124-top'; w.innerHTML = hd+list; first.replaceWith(w);
  r124FootBtn(R); return t.innerHTML;
}
r94QueueHtml = (function(base){ return function(){ r124CliFix(); return r124Studio(base.apply(this, arguments)); }; })(r94QueueHtml);
r94MakeHtml = (function(base){ return function(){ r124CliFix(); return r124Studio(base.apply(this, arguments)); }; })(r94MakeHtml);
r94ReviewHtml = (function(base){ return function(){
  r124CliFix(); const h = r124Studio(base.apply(this, arguments)), j = r94Job(ui.r94Rev); if(!j || typeof h!=='string') return h; const t = r124Tpl(h), R = t.content;
  const tk = R.querySelector('.r122-took'), k = j.r122 && j.r122.tok; if(tk && r124Sum(k)) tk.title = r124Tok((k.fresh || 0) + (k.out || 0))+' new, '+r124Tok(k.again)+' re-read';
  const mk = R.querySelector('.r121-mk .r91-sp'), s = j.shootId && r90Find(j.shootId); if(mk && s && s.guide) mk.insertAdjacentHTML('afterend', '<button class="r121-mt r123-fd" data-action="r124Doc" data-id="'+j.id+'" title="Open it in the shoot doc">'+R124_I.doc+'Doc</button>');
  R.querySelectorAll('.r94-nt li').forEach(function(l){ if(!r124IsFin(l.textContent)) return; const u = l.parentNode; l.remove(); if(!u.children.length){ const p = u.previousElementSibling; if(p && /questions/i.test(p.textContent)) p.remove(); u.remove(); } });
  return t.innerHTML;
}; })(r94ReviewHtml);
function r124ListOff(){ if(ui.r124L){ ui.r124L = false; renderView(); } }
ACTIONS.r124List = function(){ ui.r124L = !ui.r124L; renderView(); const b = ui.r124L && document.querySelector('.r124-list .is-on'); if(b) b.scrollIntoView({block:'nearest'}); };
ACTIONS.r107T = (function(base){ return function(){ ui.r124L = false; return base.apply(this, arguments); }; })(ACTIONS.r107T);
ACTIONS.r124Step = function(el, e, d){ const L = r124RevL(), i = L.indexOf(r107Thread()); if(i < 0 || L.length < 2) return; ACTIONS.r107T(null, null, L[(i + Number(d) + L.length) % L.length].id); };
document.addEventListener('click', function(e){ if(ui.r124L && e.target && e.target.isConnected && !e.target.closest('.r124-top')) r124ListOff(); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape') r124ListOff(); });

// ================= 6) tokens, and the Claude plan =================
function r124Tok(n){ n = Number(n) || 0; return n >= 1e6 ? (n/1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '')+'M' : n >= 1000 ? Math.round(n/1000)+'K' : String(Math.round(n)); }
function r124Sum(k){ return k ? (k.fresh || 0) + (k.again || 0) + (k.out || 0) : 0; }
r109App = (function(base){ return function(){
  const W = base.apply(this, arguments); if(!W || W===R124.W || typeof W.opTask!=='function' || W===window.operatorApp) return W; const run = W.opTask; R124.W = W;
  W.opTask = async function(o){
    const r = await run.call(W, o), k = r && r.tok;
    try{ if(r124Sum(k)){
      const m = /^ed-(.+)-\d+$/.exec(String(o && o.id || '')), j = m && r94Job(m[1]); if(j){ const c = j.r122 = j.r122 || {cost:0, ms:0, n:0}, t = c.tok = c.tok || {fresh:0, again:0, out:0}; ['fresh', 'again', 'out'].forEach(function(x){ t[x] += Number(k[x]) || 0; }); }
      const S = r124S(), D = S.tok = S.tok || {}, d = todayStr(); D[d] = (D[d] || 0) + r124Sum(k); Object.keys(D).sort().slice(0, -14).forEach(function(x){ delete D[x]; }); persist('business');
    } }catch(e){}
    r124UseLoad(true); return r;
  }; return W;
}; })(r109App);
r122Took = function(j){ const c = j && j.r122; if(!c || !c.n) return ''; const m = Math.max(1, Math.round(c.ms/60000)), k = r124Sum(c.tok); return (m >= 60 ? Math.floor(m/60)+' h '+(m % 60 ? (m % 60)+' min' : '') : m+' min').trim()+(k ? ' · '+r124Tok(k)+' tokens' : ''); };
function r124UseSeen(){ return (ui.view==='content' && ui.ctTab==='studio') || ui.view==='settings'; }
function r124UseLoad(fresh){
  const A = r124App(); if(!A || !A.ccUsage || R124.useOn || (!fresh && Date.now() - R124.useAt < 10*60000)) return; R124.useOn = true; R124.useAt = Date.now();
  A.ccUsage({fresh:!!fresh}).then(function(r){ if(r && r.ok) R124.use = r; else if(!R124.use) R124.use = {ok:false, error:r && r.error || ''}; }).catch(function(){}).finally(function(){ R124.useOn = false; try{ addSheetRefresh('r124Use'); if(r124UseSeen()) renderView(); }catch(e){} });
}
afterRenderHooks.push(function(){ if(r124UseSeen()) r124UseLoad(); });
function r124Reset(s){ s = String(s || ''); const d = fmtDateShort(todayStr())+' at '; return s.indexOf(d)===0 ? 'at '+s.slice(d.length) : s; }
function r124UseL(){ return R124.use && R124.use.ok ? arr(R124.use.L).filter(function(x){ return x.k==='session' || !x.name || /all models/i.test(x.name) || x.pct > 0; }) : []; }
function r124UseName(x){ return x.k==='session' ? 'Right now' : !x.name || /all models/i.test(x.name) ? 'This week' : 'This week · '+x.name; }
r95ToolsHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), A = r124App(); if(!A) return h; const t = r124Tpl(h), w = t.content.querySelector('.r95-tls'); if(!w) return h; const s = ui.ctTab==='studio' && r124UseL().find(function(x){ return x.k==='session'; });
  if(A.edFinish && (ui.ctTab==='studio' || ui.ctTab==='post')) w.insertAdjacentHTML('beforeend', '<button class="r124-use" data-action="r124Set" title="Where finished videos go and how they’re named">'+R123_DIR+'Finished</button>');
  if(s) w.insertAdjacentHTML('beforeend', '<button class="r124-use'+(s.pct >= 80 ? ' is-hot' : '')+'" data-action="r124Use" title="Your Claude plan: how much is used right now" style="--p:'+Math.min(100, s.pct)+'"><i></i>Claude '+Math.round(s.pct)+'%</button>'); return t.innerHTML;
}; })(r95ToolsHtml);
function r124UseBars(L){ return '<div class="r124-ul">'+L.map(function(x){ return '<div class="r124-u'+(x.pct >= 80 ? ' is-hot' : '')+'"><div><b>'+escapeHtml(r124UseName(x))+'</b><span>'+(x.reset ? 'Resets '+escapeHtml(r124Reset(x.reset)) : '')+'</span><em>'+Math.round(x.pct)+'%</em></div><u><i style="width:'+Math.min(100, x.pct)+'%"></i></u></div>'; }).join('')+'</div>'; }
function r124UseHtml(){
  const L = r124UseL(), D = r124S().tok || {}, td = todayStr(), wk = Object.keys(D).filter(function(d){ return d > addDays(td, -7); }).reduce(function(a, d){ return a + D[d]; }, 0);
  const V = r120Live().map(function(j){ return [j, r124Sum(j.r122 && j.r122.tok)]; }).filter(function(x){ return x[1] > 0; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 5), row = function(a, b){ return '<div><b>'+escapeHtml(a)+'</b><em>'+b+'</em></div>'; };
  return asHead('&#9889;', 'Your Claude plan')+(L.length ? r124UseBars(L) : '<div class="r123-pe">'+(R124.useOn || !R124.use ? r101Load('Asking Claude') : escapeHtml(R124.use.error || 'Couldn’t read it.'))+'</div>')+
    (wk ? '<div class="r124-tl"><h5>Op’s work, in tokens</h5>'+row('Today', r124Tok(D[td]))+row('Last 7 days', r124Tok(wk))+'</div>' : '')+(V.length ? '<div class="r124-tl"><h5>By video</h5>'+V.map(function(x){ return row(x[0].title || 'Edit', r124Tok(x[1])); }).join('')+'</div>' : '');
}
ACTIONS.r124Use = function(){ addSheetOpen('r124Use', r124UseHtml); r124UseLoad(true); };
// Settings → Op, under "Your Claude plan"
r99AiCardHtml = (function(base){ return function(){ const h = base.apply(this, arguments), L = r99Via()==='claude' ? r124UseL() : []; return L.length ? h.replace(/<\/div>$/, function(){ return r124UseBars(L)+'</div>'; }) : h; }; })(r99AiCardHtml);

// ================= 7) finished videos: Ai editing / Finished / client / date / 01 Name =================
const R124_FMT = '{number} {name}', R124_TK = [['{number}', 'Number'], ['{name}', 'Name'], ['{client}', 'Client'], ['{date}', 'Date'], ['{version}', 'Version']];
function r124Fmt(){ return String(r124S().fmt || '').trim() || R124_FMT; }
function r124FinOf(cid){ return r94S().jobs.filter(function(j){ return j.fin && (j.clientId || '')===(cid || ''); }); }
// the day it was filmed (its folder's date), or the day it was made
function r124VDay(j){ const v = r94Ver(j), re = /\/(\d{4}-\d\d-\d\d)(?:\/|$)/, m = re.exec(String(v && v.video || '')) || re.exec(String(j.dir || '')), s = !m && j.shootId && r90Find(j.shootId); return m ? m[1] : s && s.date ? s.date : j.fin && j.fin.day || todayStr(new Date((v && v.at) || Date.now())); }
function r124Day(d){ return r124S().day==='short' ? fmtDateShort(d) : d; }
function r124Name(j, n){ const v = r94Ver(j), M = {number:String(n).padStart(2, '0'), name:j.title || 'Edit', client:r94CliName(j), date:r124Day(r124VDay(j)), version:'v'+(v ? v.v : 1)}; return r124Fmt().replace(/\{(number|name|client|date|version)\}/g, function(m, k){ return M[k]; }).replace(/[\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || j.title || 'Edit'; }
function r124Num(j){ const day = r124VDay(j), F = j.fin; if(F && F.n && F.day===day && F.cid===(j.clientId || '')) return F.n; return r124FinOf(j.clientId).reduce(function(n, x){ return x!==j && x.fin.day===day ? Math.max(n, x.fin.n || 0) : n; }, 0) + 1; }
// one at a time. prev = when it was marked done before (an older finished copy never stands in for a newer version)
function r124Finish(j, move, prev){
  const p = R124.q.then(async function(){
    const A = r124App(), v = r94Ver(j), F = j.fin; if(!A || !A.edFinish || !v || !v.video || (move && !F)) return false;
    const n = r124Num(j), o = {home:v.video, client:r94CliName(j), day:r124Day(r124VDay(j)), name:r124Name(j, n), was:F ? F.path : ''}, old = j.finished && prev && prev >= (v.at || 0) ? j.finished : ''; let r = null;
    if(F && (move || F.v===v.v)) r = await A.edFinish(Object.assign({from:[F.path], move:true}, o));
    if((!r || !r.ok) && !move) r = await A.edFinish(Object.assign({from:[v.video, old], wasV:F ? F.v : 0}, o));
    if(!r || !r.ok) return false; const at0 = F && F.path; if(at0 && r.older) arr(j.versions).forEach(function(x){ if(x!==v && x.video===at0) x.video = r.older; });
    if(!move && r.from && r.from===old && old!==v.video || F && v.video===F.path) v.video = r.path;   // (the version's own file was moved out by hand: the finished one is the one to watch and post)
    j.fin = {path:r.path, v:move ? F.v : v.v, n:n, cid:j.clientId || '', day:r124VDay(j)}; j.finished = r.path; persist('business'); return true;
  }).catch(function(){ return false; }); R124.q = p; return p;
}
// Done: into the one Finished folder (not a second copy in the client's footage folder)
r94DoApprove = (function(base){ return function(j){
  const A = r124App(); if(!A || !A.edFinish) return base.apply(this, arguments); const K = r103Kit(j.clientId), d = K.dir, prev = j.doneAt; let r; K.dir = ''; try{ r = base.apply(this, arguments); } finally { K.dir = d; }
  r124Finish(j, false, prev).then(function(ok){ if(!ok) showToast('Couldn’t copy “'+(j.title || 'it')+'” into Finished yet. It tries again by itself.', {icon:'&#128193;', duration:6000}); }); return r;
}; })(r94DoApprove);
// done ones that aren't there yet (from before this round, or the drive was out), oldest first
async function r124Catch(){ const A = r124App(); if(!A || !A.edFinish || R107.imp) return 0; let n = 0; const L = r120Live().filter(function(j){ const v = r94Ver(j); return j.status==='done' && v && v.video && (!j.fin || j.fin.v!==v.v); }).sort(function(a, b){ return (a.doneAt || 0) - (b.doneAt || 0); }); for(const j of L) if(await r124Finish(j, false, j.doneAt)) n++; return n; }
setTimeout(function(){ r124Catch().catch(function(){}); }, 45000); setInterval(function(){ r124Catch().catch(function(){}); }, 30*60000);
function r124Sample(){ const F = r94S().jobs.filter(function(j){ return j.fin; }); return F[F.length - 1] || r120Live().find(function(j){ return arr(j.versions).length; }) || null; }
function r124SetHtml(){
  const j = r124Sample(), d = j ? r124VDay(j) : todayStr(), n = r94S().jobs.filter(function(x){ return x.fin; }).length, sh = r124S().day==='short', day = function(k, on, t){ return '<button class="seg-tab'+(on ? ' active' : '')+'" data-action="r124DayF" data-id="'+k+'">'+escapeHtml(t)+'</button>'; };
  return asHead(R123_DIR, 'Finished videos')+'<div class="r124-set"><label for="r124Fmt">File name</label><input class="input" id="r124Fmt" value="'+escapeHtml(r124Fmt())+'" autocomplete="off" spellcheck="false"><div class="r124-tks">'+R124_TK.map(function(x){ return '<button data-action="r124TkAdd" data-id="'+x[0]+'">+ '+x[1]+'</button>'; }).join('')+'</div>'+
    '<label>Day folder</label><div class="seg-tabs seg-sm">'+day('iso', !sh, d)+day('short', sh, fmtDateShort(d))+'</div>'+
    '<div class="r124-pv"><span>'+['Ai editing', 'Finished', j ? r94CliName(j) : 'Client', r124Day(d)].map(escapeHtml).join('<i>/</i>')+'</span><b id="r124Pv">'+escapeHtml(j ? r124Name(j, r124Num(j)) : '01 Name')+'.mp4</b></div>'+
    (n ? '<div class="as-f"><button class="btn btn-ghost" data-action="r124Ren"'+(R124.ren ? ' disabled' : '')+'>'+(R124.ren ? 'Renaming…' : 'Rename the '+n+' already there')+'</button><span class="r91-sp"></span><button class="btn" data-action="r124FinDir">Open in Finder</button></div>' : '')+'</div>';
}
ACTIONS.r124Set = function(){ addSheetOpen('r124Set', r124SetHtml); };
ACTIONS.r124DayF = function(el, e, k){ r124S().day = k==='short' ? 'short' : ''; persist('business'); playTick(); addSheetRefresh('r124Set'); };
ACTIONS.r124TkAdd = function(el, e, k){ const i = document.getElementById('r124Fmt'); if(!i) return; const a = i.selectionStart==null ? i.value.length : i.selectionStart, b = i.selectionEnd==null ? a : i.selectionEnd, pre = i.value.slice(0, a), v = pre+(pre && !/\s$/.test(pre) ? ' ' : '')+k+i.value.slice(b); i.value = v; i.dispatchEvent(new Event('input', {bubbles:true})); i.focus(); };
document.addEventListener('input', function(e){ if(!e.target || e.target.id!=='r124Fmt') return; r124S().fmt = e.target.value.slice(0, 120); persist('business'); const j = r124Sample(), p = document.getElementById('r124Pv'); if(p) p.textContent = (j ? r124Name(j, r124Num(j)) : '01 Name')+'.mp4'; });
ACTIONS.r124Ren = async function(){ if(R124.ren) return; R124.ren = true; addSheetRefresh('r124Set'); let n = 0, bad = 0; for(const j of r94S().jobs.filter(function(x){ return x.fin; })) if(await r124Finish(j, true)) n++; else bad++; R124.ren = false; addSheetRefresh('r124Set'); showToast('Renamed '+n+'.'+(bad ? ' '+bad+' couldn’t be found.' : ''), {icon:'&#128193;'}); };
ACTIONS.r124FinDir = function(){ const j = r124Sample(), m = j && j.fin && /^(.*\/Ai editing\/Finished)\//.exec(j.fin.path), A = r124App(); if(m && A) A.edOpen(m[1]); };
r123Row = (function(base){ return function(o){ const h = base.apply(this, arguments), M = R123.map; return o && o.name==='Newest versions' && M && M.fin ? base.call(this, {name:'Finished videos', bytes:M.fin, dir:arr(M.fins)[0], tip:'A copy of every video you marked Done, by client and day.'})+h : h; }; })(r123Row);
// a client's folder: Finished counts and opens the new place
r105Tiles = (function(base){ return function(d){
  const h = base.apply(this, arguments), cid = r106Cid(d), L = cid ? r124FinOf(cid==='me' ? '' : cid) : []; if(!L.length) return h; const t = r124Tpl(h), b = t.content.querySelector('button:last-child'); if(!b || !/Finished/.test(b.textContent)) return h;
  b.setAttribute('data-id', encodeURIComponent(L[L.length - 1].fin.path.split('/').slice(0, -2).join('/'))); b.querySelector('b').textContent = L.length; return t.innerHTML;
}; })(r105Tiles);

// ================= 8) Post: Finder. Client backlog: no skipped cycle =================
ACTIONS.r124Finder = async function(el, e, id){ const j = r94Job(id), v = j && r94Ver(j), A = r124App(); if(!j || !A) return; const L = [j.fin && j.fin.path, v && v.video, j.finished].filter(Boolean); if(!A.edRevealFirst){ if(L[0]) A.edReveal(L[0]); return; } if(!(await A.edRevealFirst(L))) showToast('It isn’t there. Is the drive plugged in?', {icon:'&#128193;'}); };
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || !r124App()) return h; const t = r124Tpl(h); t.content.querySelectorAll('.r94-q [data-action="r94OpenVid"]').forEach(function(b){ b.insertAdjacentHTML('beforebegin', '<button class="btn btn-ghost btn-sm" data-action="r124Finder" data-id="'+escapeHtml(b.getAttribute('data-id'))+'">Finder</button>'); }); return t.innerHTML; }; })(r91ScheduleHtml);
// one step back = that client's cycle before this one (it used the 15th of the month before, so a cycle that starts on the 23rd got skipped)
clientBacklogHtml = (function(base){ return function(){
  const off = Number(ui.r68CblOff) || 0; if(!off) return base.apply(this, arguments); const was = dvwCycle, at = (function(){ const d = new Date(todayStr()+'T12:00:00'); d.setDate(15); d.setMonth(d.getMonth() + off); return todayStr(d); })();
  dvwCycle = function(c, date){ if(date!==at) return was(c, date); const d = new Date(was(c).start+'T12:00:00'); d.setMonth(d.getMonth() + off); return was(c, todayStr(d)); };
  try{ return base.apply(this, arguments); } finally { dvwCycle = was; }
}; })(clientBacklogHtml);

// ---- once: open "is it final?" cards go, and split-off videos get their doc back ----
function r124Mig(){
  if(!state.business || typeof r94S!=='function') return; const J = r94S().jobs; let ch = 0;
  J.forEach(function(j){
    arr(j.chat).forEach(function(m){ if(!m || m.who!=='op' || !m.ask || m.ask.ans) return; const I = arr(m.ask.items), K = I.filter(function(it){ return !r124IsFin(it.q, it.opts); }); if(K.length===I.length) return; if(K.length) m.ask.items = K; else delete m.ask; ch++; if(j.status==='waiting' && arr(j.versions).length && r120Ask(j) < 0) j.status = 'review'; });   // (it was only waiting for that: it's one to review, not one to carry on)
    const p = j.r120From && J.find(function(x){ return x.id===j.r120From; }), m = arr(j.chat)[0]; if(!p) return;
    if(!j.r98Vid && p.r98Vid && (!j.shootId || j.shootId===p.shootId)){ r124Link(j, p); ch++; }
    if(m && m.who==='op' && p.title){ const t = String(m.text || '').replace(/^(Its own video now \(made together with “)[^”]*(”\))/, function(x, a, b){ return a+p.title+b; }); if(t!==m.text){ m.text = t; ch++; } }
  });
  if(ch){ persist('business'); if(ui.view==='content') renderView(); }
}
setTimeout(function(){ try{ r124Mig(); }catch(e){} }, 0);

Object.assign(R108_LOG, {
  my0vp3iay9di2:['part', '4.55', 'The JJS shoot was never gone: the list only showed the last 3 weeks, and it’s dated Nov 12. Every shoot stays on the list now, older ones under Older. Studio: one switcher by client, chips in the message box, steps that move, no “is it final”. The full redesign waits for your write-up.', 'Content:shoot'],
  my0vv9fbqv7um:['done', '4.55', 'Clicking “The shoot guide is ready” opens that shoot. Post has a Finder button on every video.', 'Content:post'],
  my1apv5qdr9uo:['done', '4.55', 'Studio looked for footage by client + date only. It uses the folders you paired with the doc now, everywhere. If it still can’t find it, the video has a “Pick its footage” button. The steps were stuck on Analyze for every video; they move now. The doc shows every edit of a video, and Review has a Doc button.', 'Content:studio'],
  my1b0z5u05nvt:['done', '4.55', 'Op doesn’t ask if it’s final anymore. Writing “it’s final” or “looks good” presses Done instead of making a version (with an Undo).', 'Content:studio'],
  my1b2coki4oqd:['done', '4.55', 'A marked moment is a chip in the text box and the same chip in the chat. Backspace takes it out, a click plays it.', 'Content:studio'],
  my1b95v76gx8b:['done', '4.55', 'Footage you add is a chip too, in the box and in the chat. Drop clips or a folder anywhere on the chat.', 'Content:studio'],
  my1bt4ti78wqf:['done', '4.55', 'The row of open chats is one switcher: by client, with what each one needs. In Review, arrows go through them (2 of 6).', 'Content:studio'],
  my1drv5yhoka7:['done', '4.55', 'Tokens instead of dollars on each video (from the next edit on). “Claude 13%” at the top of Studio opens your plan’s usage: now, this week, and by video. Also in Settings → Op.', 'Content:studio'],
  my1dvhgdq9x0e:['done', '4.55', 'Going back a month skipped Brothers Mechanical’s Nov 23 – Dec 22. Nothing was lost; it shows now.', 'Focus'],
  my1e7i506df8p:['done', '4.55', 'Done videos go to Ai editing / Finished / client / date / 01 Name. The Finished button in Studio and Post sets how they’re named.', 'Content:studio']
});
