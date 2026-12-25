// ============ ROUND 125 (4.56.0): Studio you can steer ============
// Andre's App updates notes, 12/24 12:17 PM – 9:58 PM (14), and his answers:
//  1) Approving an Algorithm change: Edit, not only yes / no (To approve, and the card in the chat).
//  2) Models: a switch by every chat box (Opus / Fable / Sonnet for a video; Op's own model in the Op chat). Op's chat
//     runs on Fable unless he changes it (Settings → Op); edits stay on Opus.
//  3) Two edits at once (renders take turns: the engine holds one lock), Pause / Resume, "Next" on a queued video.
//  4) Auto: an answer that only keeps things ("Keep it", "Leave it as is") never starts a new version: the app answers,
//     at once, without using the plan. The editor is told so, and under Auto to ask less and always recommend.
//  5) Questions: their own "Send answers" button; answered ones fold to one line.
//  6) The chat: Apple's system font, nothing scrolls sideways, a "New" line where the new messages start, a ↓ to the
//     newest, and what Op is doing ("Working on v4 · in line") at the bottom of the chat too.
//  7) Review: a video that went back to Op is marked ("Back with Op"), after the ones waiting for him.
//  8) A reference video: "Inspiration" or "Match closely", picked each time (Make and the Files menu).
//  9) Op's chat sees every video and can start a new one from one that exists (video_from); a video made from the Op chat
//     says where it went.
// 10) Post: by client (Mac and phone); the phone plays the finished videos.
// 11) Make / Queue / Review each have a color; a video moving to Queue or Review flies to its tab.
// 12) The window stops animating when it isn't in front (smoother video playback in Finder while Op edits).

const R125 = {live:{}, focus:'', extBusy:false, edNext:'', red:'', ped:'', open:null, was:null, lock:false};
const R125_MAX = 2;
function r125Real(j){ return !!j && arr(r94S().jobs).indexOf(j) >= 0; }
function r125Ord(n){ return n===1 ? 'next' : n===2 ? '2nd' : n===3 ? '3rd' : n+'th'; }

// ================= 2) models =================
const R125_M = {fable:['Fable', 'claude-fable-5-2', /fable/i], opus:['Opus', 'claude-opus-5-6', /opus/i], sonnet:['Sonnet', 'claude-sonnet-5-6', /sonnet/i], haiku:['Haiku', 'claude-haiku-5-5', /haiku/i]};
const R125_MH = {fable:'The most capable. Uses the most of your Claude plan.', opus:'Very strong, lighter on your plan than Fable.', sonnet:'Fast and light on your plan.', haiku:'The quickest and lightest. Good for short spoken answers.'};
function r125OpM(){ const m = state.settings && state.settings.r125Op; return R125_M[m] ? m : 'fable'; }
aiPickModel = (function(base){ return async function(){
  const ids = await aiModels(); if(!ids) return null; const M = R125_M[r125OpM()];
  if(typeof r99Via==='function' && r99Via()==='claude' && window.operatorApp && window.operatorApp.ccCall) return M[1];
  // (with his own key: the model asked for, else the next one down that the key can see)
  const K = ['fable', 'opus', 'sonnet', 'haiku'], from = K.indexOf(r125OpM()); let id = null;
  K.slice(from).some(function(k){ id = arr(ids).find(function(x){ return R125_M[k][2].test(x); }) || null; return !!id; });
  return id || base.apply(this, arguments);
}; })(aiPickModel);
// the video editor: Opus unless he picks another (Settings → Op for all, the chat box for one video)
R110_ED.length = 0;
R110_ED.push(['opus', 'Opus', 'Claude Opus: the editor you chose.'], ['fable', 'Fable', 'Claude Fable: the most capable. Uses the most of your Claude plan.'], ['sonnet', 'Sonnet', 'Claude Sonnet: faster and lighter on your Claude plan. A bit less careful.']);
r110EdModel = function(){ if(R125.edNext) return R125.edNext; const m = state.settings && state.settings.r110Ed; return R110_ED.some(function(x){ return x[0]===m; }) ? m : 'opus'; };
function r125EdM(j){ return j && R110_ED.some(function(x){ return x[0]===j.r125M; }) ? j.r125M : r110EdModel(); }
r109App = (function(base){ let A0 = null, W = null; return function(){
  const A = base.apply(this, arguments); if(!A || typeof A.opTask!=='function') return A;
  if(A!==A0){ A0 = A; W = Object.create(A); Object.defineProperty(W, 'opTask', {configurable:true, writable:true, value:function(o){
    const m = /^ed-(.+)-\d+$/.exec(String(o && o.id || '')), j = m && r94Job(m[1]); R125.edNext = j ? r125EdM(j) : '';
    try{ return A.opTask(o); } finally { R125.edNext = ''; }
  }}); }
  return W;
}; })(r109App);
function r125ModelMenu(j){
  const gen = r108Gen(j), cur = gen ? r125OpM() : r125EdM(j), K = gen ? ['fable', 'opus', 'sonnet', 'haiku'] : ['opus', 'fable', 'sonnet'];
  return '<div class="ctx-k r125-mk">'+(gen ? 'Op’s model' : 'This video’s editor')+'</div>'+K.map(function(k){ return ci('r125SetM', (cur===k ? '&#10003; ' : '')+R125_M[k][0], {a:j.id, b:k, on:cur===k, title:R125_MH[k]}); }).join('');
}
ACTIONS.r125Model = function(el, e, id){ const j = r94Job(id) || (r94S().mk.id===id ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===id; }); if(!j) return; const b = el.getBoundingClientRect(); ctxShow(r125ModelMenu(j), b.left, b.top - 8 - 34*(r108Gen(j) ? 5 : 4)); };
ACTIONS.r125OpM = function(el, e, id){ if(!R125_M[id]) return; state.settings.r125Op = id; AI.model = null; persist('settings'); playTick(); renderView(); };
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r125SetM'){
    ctxClose(); const j = r94Job(a) || (r94S().mk.id===a ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===a; }); if(!j || !R125_M[b]) return;
    if(r108Gen(j)){ state.settings.r125Op = b; AI.model = null; persist('settings'); showToast('Op’s chat runs on '+R125_M[b][0]+' now.', {icon:'&#129504;'}); }
    else { j.r125M = b; persist('business'); showToast((r107Busy(j) && r112Working(j) ? 'From its next version: ' : '')+R125_M[b][0]+' edits “'+(j.title || 'this video')+'”.', {icon:'&#129504;'}); }
    playTick(); renderView(); return;
  }
  if(op==='r125RefM'){ ctxClose(); const j = r94Job(a); if(j){ r125RefSet(j, b); renderView(); } return; }
  return base.apply(this, arguments);
}; })(ctxExtra);
// Settings → Op: his model (the old Fast / Smart pair is these four now)
opSettingsHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string') return h; const m = r125OpM();
  const f = '<div class="field op-set r125-om"><label>Op’s model</label><div class="seg-tabs" style="margin:0;">'+['fable', 'opus', 'sonnet', 'haiku'].map(function(k){ return '<button class="seg-tab'+(m===k ? ' active' : '')+'" data-action="r125OpM" data-id="'+k+'">'+R125_M[k][0]+'</button>'; }).join('')+'</div><div class="op-set-help">'+R125_MH[m]+' You can also switch it by the Op chat box in Studio.</div></div>';
  const a = h.indexOf('<div class="field op-set"><label>Brain</label>'), b = a >= 0 ? h.indexOf('<div class="field op-set', a + 10) : -1;
  return a >= 0 && b > a ? h.slice(0, a)+f+h.slice(b) : h+f;
}; })(opSettingsHtml);

// ================= 3) two edits at once, Pause, Next =================
Object.defineProperty(R94, 'job', {configurable:true, enumerable:true,
  get:function(){ const L = Object.keys(R125.live); return R125.focus && R125.live[R125.focus] ? R125.focus : (L[0] || null); },
  set:function(v){ if(v){ R125.live[v] = R125.live[v] || 'ext'; R125.focus = v; } else Object.keys(R125.live).forEach(function(k){ if(R125.live[k]==='ext') delete R125.live[k]; }); }});
Object.defineProperty(R94, 'busy', {configurable:true, enumerable:true, get:function(){ return R125.extBusy || Object.keys(R125.live).length >= R125_MAX; }, set:function(v){ R125.extBusy = !!v; }});
function r125Line(){ const S = r94S(); return S.jobs.filter(function(j){ return j.status==='queued' && !j.r125P && !j.drop && !R125.live[j.id]; }).sort(function(a, b){ return (b.r125Top || 0) - (a.r125Top || 0) || S.jobs.indexOf(a) - S.jobs.indexOf(b); }); }
function r125Pos(j){ return r125Line().indexOf(j) + 1; }
r94Work = async function(){
  const A = r94App(); if(!A || R94.busy || R125.lock) return;
  const j = r125Line()[0]; if(!j) return;
  R125.lock = true; try{ const st = await A.edStatus(); R91.ready = !!(st && st.ready); }catch(e){} finally { R125.lock = false; }
  if(!R91.ready){ j.stage = 'Waiting for the editing engine (top of the editor)'; renderView(); return; }
  if(R94.busy || R125.live[j.id] || j.status!=='queued' || j.r125P) return;
  R125.live[j.id] = 1; delete j.r125Top; setTimeout(r94Work, 300);   // (the second seat)
  try{ await r94Run(j); }
  catch(e){ if(j.cancel || j.drop){ j.status = arr(j.versions).length ? 'review' : 'failed'; j.err = 'Stopped'; } else { j.status = 'failed'; j.err = String(e && e.message || e).slice(0, 200); r94Push(j, 'op', 'I had to stop: '+j.err); } }
  finally {
    j.cancel = false; delete R125.live[j.id]; if(R125.focus===j.id) R125.focus = '';
    if(j.r125P && !j.drop && j.status!=='done'){ r125Paused(j); }
    persist('business'); try{ renderView(); }catch(e){} setTimeout(r94Work, 400);
  }
};
function r125Paused(j){
  j.status = 'queued'; j.stage = 'Paused'; j.err = ''; const L = arr(j.chat), m = L[L.length - 1];
  if(m && m.who==='op' && /^Stopped\.?$/.test(String(m.text || ''))) m.text = 'Paused. I’ll pick it up where I left off.';
}
// the live step of every edit that's running (the older ticker follows one)
setInterval(function(){
  Object.keys(R125.live).forEach(function(id){
    if(id===R94.job) return; const j = r94Job(id); if(!j || !r107Busy(j)) return;
    const t = String((R102.at[j.id] && R102.at[j.id].t) || j.stage || ''), L = R107.log[j.id] = arr(R107.log[j.id]);
    if(t && L[L.length - 1]!==t){ L.push(t); if(L.length > 60) L.shift(); const el = document.querySelector('[data-r107-live="'+j.id+'"]'); if(el){ const b = el.closest('.r94-msgs'), low = b && b.scrollHeight - b.scrollTop - b.clientHeight < 60; el.innerHTML = r107Live(j); if(low) b.scrollTop = b.scrollHeight; } }
  });
}, 1000);
// stopping or removing the one he means, whichever seat it's in
function r125FocusA(fn){ return function(el, e, id){ if(id && R125.live[id]) R125.focus = id; return fn.apply(this, arguments); }; }
function r125FocusJ(fn){ return function(j){ if(j && j.id && R125.live[j.id]) R125.focus = j.id; return fn.apply(this, arguments); }; }
ACTIONS.r94Cancel = r125FocusA(ACTIONS.r94Cancel); r98Drop = r125FocusJ(r98Drop); r120Del = r125FocusJ(r120Del);
r122Avg = (function(base){ return function(){ return base.apply(this, arguments)/R125_MAX; }; })(r122Avg);
ACTIONS.r125Pause = function(el, e, id){
  const j = r94Job(id); if(!j || !r107Busy(j)) return; j.r125P = 1; delete j.r125Top;
  if(R125.live[j.id]){ R125.focus = j.id; if(!r112Halt(j)) j.cancel = true; j.stage = 'Pausing…'; } else j.stage = 'Paused';
  persist('business'); playTick(); renderView();
};
ACTIONS.r125Resume = function(el, e, id){ const j = r94Job(id); if(!j) return; delete j.r125P; if(j.status==='queued') j.stage = R94_STAGE.queued; persist('business'); playTick(); renderView(); setTimeout(r94Work, 50); };
ACTIONS.r125Top = function(el, e, id){ const j = r94Job(id); if(!j || j.status!=='queued') return; delete j.r125P; j.r125Top = Date.now(); j.stage = R94_STAGE.queued; persist('business'); playTick(); renderView(); setTimeout(r94Work, 50); showToast('“'+(j.title || 'It')+'” goes next.', {icon:'&#9195;'}); };
// a message to a paused video takes the pause off (he's talking to it again)
r94Chat = (function(base){ return function(id){ const j = r94Job(id); if(j && j.r125P && !R125.live[j.id]){ delete j.r125P; } return base.apply(this, arguments); }; })(r94Chat);
function r125Doing(j){
  const n = arr(j.versions).length, pre = n ? 'Working on v'+(n + 1)+' · ' : '';
  if(j.r125P) return pre+(R125.live[j.id] ? 'Pausing…' : 'Paused');
  if(j.status==='queued' && !R125.live[j.id]){ const p = r125Pos(j); return pre+'In line'+(p ? ' · '+r125Ord(p) : ''); }
  return pre+String((R102.at[j.id] && R102.at[j.id].t) || j.stage || 'Op is on it');
}
r94QueueHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r120-ql') < 0) return h;
  const t = r124Tpl(h), list = t.content.querySelector('.r120-ql'); if(!list) return h;
  const rows = [].slice.call(list.querySelectorAll(':scope > .r94-q')), idOf = function(r){ const b = r.querySelector('[data-action="r94Cancel"], [data-id]'); return b ? b.getAttribute('data-id') : ''; }, line = r125Line();
  const rank = function(j){ return !j ? 9e6 : R125.live[j.id] ? 0 : j.r125P ? 8e6 : j.status==='queued' ? 1000 + line.indexOf(j) : 500; };
  rows.map(function(r, i){ return {r:r, j:r94Job(idOf(r)), i:i}; }).sort(function(a, b){ return rank(a.j) - rank(b.j) || a.i - b.i; }).forEach(function(x, n){
    const r = x.r, j = x.j; list.appendChild(r); if(!j) return;
    const qn = r.querySelector('.r94-qn'); if(qn && !qn.querySelector('.r120-dot')) qn.textContent = n + 1;
    const xb = r.querySelector('.r90-x'), on = !!R125.live[j.id]; let b = '';
    if(j.r125P){ r.classList.add('r125-paused'); const bb = r.querySelector('.r94-qw > b'); if(bb && !R125.live[j.id]) bb.insertAdjacentHTML('afterend', '<em class="r120-tag r125-ptag">Paused</em>'); const p = r.querySelector('.r102-st > p'); if(p) p.textContent = R125.live[j.id] ? 'Pausing…' : 'Paused'; if(!R125.live[j.id]) b = '<button class="btn btn-sm btn-primary" data-action="r125Resume" data-id="'+j.id+'">Resume</button>'; }
    else if(r107Busy(j)){
      if(on) r.classList.add('r125-on');
      else if(j.status==='queued'){ const p = r.querySelector('.r102-st > p'), k = line.indexOf(j) + 1; if(p && /^In line$/i.test(p.textContent.trim()) && k) p.textContent = 'In line · '+r125Ord(k); if(k > 1) b += '<button class="btn btn-sm btn-ghost" data-action="r125Top" data-id="'+j.id+'" title="Do this one next">Next</button>'; }
      b += '<button class="btn btn-sm btn-ghost" data-action="r125Pause" data-id="'+j.id+'">Pause</button>';
    }
    if(b){ if(xb) xb.insertAdjacentHTML('beforebegin', b); else r.insertAdjacentHTML('beforeend', b); }
  });
  return t.innerHTML;
}; })(r94QueueHtml);

// ================= 4) "keep it" never starts a version; Auto =================
const R125_KEEP = /^(yes[, ]+)?(keep|leave|no change|nothing|as is|as it is|it.?s (good|fine|great)|looks good|fine as is|don.?t change|same as now)\b|\b(as (it )?is|like now|as they are|the way it is|unchanged)\.?\s*$/i;
const R125_NOTKEEP = /\b(but|and|then|change|add|remove|cut|swap|replace|shorter|longer|faster|slower|more|less|louder|quieter|bigger|smaller|instead)\b/i;
function r125IsKeep(s){ s = String(s || '').trim(); return !!s && R125_KEEP.test(s) && !R125_NOTKEEP.test(s); }
function r125Keeps(j, i, ans){
  const m = arr(j.chat)[i], I = m && m.ask ? m.ask.items : []; ans = arr(ans); if(!I.length || ans.length!==I.length) return false;
  return I.every(function(it, k){ const a = arr(ans[k]); return a.length===1 && arr(it.opts).some(function(o){ return o.l===a[0]; }) && r125IsKeep(a[0]) && !r124IsFin(it.q, it.opts); });
}
function r125Stand(j, i, ans, auto){
  if(!r125Real(j) || !arr(j.versions).length || r107Busy(j) || !r117Open(j, i) || !r125Keeps(j, i, ans)) return false;
  const t = r117Answer(j, i, ans), v = r94Ver(j);
  r94Push(j, 'me', t+(auto ? '\n\n(Auto: your recommended picks.)' : '')); r94Push(j, 'op', 'Left as it is. v'+v.v+' stands.', {r125Stand:1});
  if(j.status==='waiting' || j.status==='failed'){ j.status = 'review'; j.stage = R94_STAGE.review; j.prog = 1; j.err = ''; }
  persist('business'); return true;
}
r117Go = (function(base){ return function(k){
  const p = String(k).split('|'), j = r94Job(p[0]), i = Number(p[1]);
  if(j && r117Open(j, i)){
    const ta = document.getElementById('r94Say-'+j.id), note = ta ? ta.value.trim() : '';
    if(!note && r120Picked(k, j, i) && r125Stand(j, i, r117Ans(k, j, i), false)){ delete R117.sel[k]; delete R117.oth[k]; playTick(); try{ renderView(); }catch(e){} return; }
  }
  return base.apply(this, arguments);
}; })(r117Go);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edAnswer' && a && !String(a.note || '').trim()){
    const j = r94Job(a.job), i = Number(a.i), ans = arr(a.ans).map(function(x){ return arr(x).map(String).filter(Boolean).slice(0, 6); });
    if(j && r125Stand(j, i, ans, false)){ try{ renderView(); }catch(e){} return base.call(this, 'edState', {}); }
  }
  return base.apply(this, arguments);
}; })(r72PhoneCall);
// Auto: the same rules as before (only recommended picks, never a lasting one), a "keep" answer is settled at once
r120Tick = function(){
  if(!state.business || typeof r94S!=='function' || !r94App()) return;
  const now = Date.now(); let n = 0;
  r120Live().forEach(function(j){
    if(r107Busy(j)) return;
    const i = r120Ask(j);
    if(i >= 0 && j.status!=='failed'){
      if(!r120Auto(j)) return;
      const m = j.chat[i]; if(now - (m.at || 0) < 30000 || m.r120Auto || m.r121Wait) return;
      if(r120Picked(r117Key(j.id, i), j, i)) return;
      if(!r121CanAuto(m)){ m.r121Wait = 1; n++; return; }   // his call: it waits for him
      const ans = m.ask.items.map(function(it){ return [it.opts.find(function(o){ return o.rec; }).l]; });
      m.r120Auto = 1; n++;
      if(r125Stand(j, i, ans, true)){ try{ renderView(); }catch(e){} return; }
      r94Chat(j.id, r117Answer(j, i, ans)+'\n\n(Auto: your recommended picks.)'); return;
    }
    if(r120Stalled(j) && r120Soft(j) && !r121Offline()){
      const last = arr(j.chat)[j.chat.length - 1], since = last && last.at || 0, t = j.r120Try || {n:0, at:0};
      if(t.n >= 8 || now - Math.max(since, t.at || 0) < R121_BACK[Math.min(t.n, R121_BACK.length - 1)]) return;
      j.r120Try = {n:t.n + 1, at:now}; n++;
      r120Carry(j, 'Carry on (picked up by itself).');
    }
  });
  if(n) persist('business');
};
const R125_ASK = '\n\n# Answers that change nothing\nThe option that leaves the video exactly as it is starts with "Keep" or "Leave" ("Keep it", "Leave it as is"). When he picks only those, the app settles it without you and no new version is made. If such an answer ever reaches you, reply in one line that the version stands: never render a new version for it.';
const R125_AUTO = '\n\n# Auto is on for this video\nHe isn’t watching this chat: the app answers your questions with the option you marked "(recommended)". So decide the small things yourself and say what you decided in a bullet. Don’t ask whether to keep something you’d keep. Ask only when the answer changes what you make next, and then always mark the option you’d pick "(recommended)" (a question without one waits for him and holds the video up).';

// ================= 8) a reference video: inspiration, or match it closely =================
function r125RefM(j){ return j && j.r125Ref==='close' ? 'close' : 'vibe'; }
function r125RefSet(j, m){ j.r125Ref = m==='close' ? 'close' : 'vibe'; if(r125Real(j) && arr(j.versions).length) r94Push(j, 'op', m==='close' ? 'Reference: I’ll match it closely from the next version.' : 'Reference: I’ll use it as inspiration from the next version.'); persist('business'); playTick(); }
const R125_REF = {
  close:'Match it closely: the same song from the same point in the track (when he gave it or you can find it), the same energy, pacing, cut timing on the beat, text style, structure and length, made with this client’s own footage.',
  vibe:'It is inspiration, not a template: take its feel, its energy and what makes it work, then make this video its own. Your own structure, shots, timing and text are welcome; don’t copy it beat for beat.'};
function r125RefLine(j){ return 'Reference video (look at it once): '+j.ref+'\n'+R125_REF[r125RefM(j)]+'\n'; }
ACTIONS.r125Ref = function(el, e, id){ const p = String(id).split('|'), j = p[0]==='mk' ? r94S().mk : r94Job(p[0]); if(!j) return; r125RefSet(j, p[1]); renderView(); };
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), mk = r94S().mk; if(typeof h!=='string' || !mk.ref || h.indexOf('r120-best') < 0) return h;
  const t = r124Tpl(h), b = t.content.querySelector('.r120-best'); if(!b) return h; const m = r125RefM(mk);
  b.insertAdjacentHTML('beforeend', '<span class="r125-rm" role="group" aria-label="How to use the reference"><button class="'+(m==='vibe' ? 'is-on' : '')+'" data-action="r125Ref" data-id="mk|vibe">Inspiration</button><button class="'+(m==='close' ? 'is-on' : '')+'" data-action="r125Ref" data-id="mk|close">Match closely</button></span>');
  return t.innerHTML;
}; })(r94MakeHtml);
r115Menu = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j || !j.ref) return h; const m = r125RefM(j);
  return h+SEP+'<div class="ctx-k r125-mk">Reference</div>'+ci('r125RefM', (m==='vibe' ? '&#10003; ' : '')+'Inspiration', {a:j.id, b:'vibe', on:m==='vibe'})+ci('r125RefM', (m==='close' ? '&#10003; ' : '')+'Match closely', {a:j.id, b:'close', on:m==='close'});
}; })(r115Menu);
// Op setting a video up from the chat: inspiration unless he said to copy it
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nReference videos: a reference is inspiration by default. Only when he says to copy it, match it closely or use the same song, add {"do":"refmode","mode":"close"} (otherwise leave it out, or "mode":"vibe").'; }; })(r94ChatSys);
r106Acts = (function(base){ return async function(j, J){
  if(j && J && Array.isArray(J.actions)) J.actions = J.actions.filter(function(a){ if(a && a.do==='refmode'){ j.r125Ref = /close|match|copy|same/i.test(String(a.mode || '')) ? 'close' : 'vibe'; return false; } return true; });
  return base.apply(this, arguments);
}; })(r106Acts);

// ================= 9) a new video from one that exists; Op sees every video =================
function r125From(j){ return j && j.r125From && j.r125From.video ? j.r125From : null; }
function r125Clone(src, title, msg){
  const S = r94S(), v = r94Ver(src), k = r94NewJob({title:String(title || ((src.title || 'Edit')+' (new cut)')).slice(0, 80), clientId:src.clientId, dir:src.dir, status:'draft'});
  ['niche', 'len', 'clips', 'doc', 'ref', 'song', 'sfx', 'shootId', 'find', 'r109M', 'r125Ref', 'r125M', 'r98Vid'].forEach(function(f){ if(src[f]!=null) k[f] = JSON.parse(JSON.stringify(src[f])); });
  k.r125From = {id:src.id, title:src.title || 'Edit', v:v ? v.v : 0, video:v ? v.video || '' : '', script:v ? v.script || '' : '', dir:v ? v.dir || '' : ''};
  k.brief = String(msg || '').slice(0, 8000); k.chat = []; r94Push(k, 'me', k.brief || 'A new cut of “'+(src.title || 'Edit')+'”.'); k.r125New = Date.now();
  S.jobs.push(k); k.status = 'queued'; k.stage = R94_STAGE.queued; k.prog = 0; k.queuedAt = Date.now(); persist('business'); setTimeout(r94Work, 50);
  return k;
}
OP_TOOLS.push({name:'video_from', description:'Start a NEW video from one that already exists: same footage, song and cut, with the changes he asks for ("like the Christmas one but add two clips and this song", "a longer version of X"). The original stays as it is. Use this, not video_chat "new", whenever the new video builds on one in the list. Pass every file path, link and song he gave, word for word.', input_schema:{type:'object', properties:{from:{type:'string', description:'id of the video it starts from'}, title:{type:'string'}, message:{type:'string', description:'exactly what to change or add'}}, required:['from', 'message']}});
function r125Toast(k){ if(!k) return; showToast('New video: “'+(k.title || 'Edit')+'” · in the queue', {icon:'&#127916;', duration:9000, actionLabel:'Open', actionAction:'r107T', actionId:k.id}); }
opRunTool = (function(base){ return function(name, x){
  if(name==='video_from'){
    x = x || {}; const src = r94Job(x.from); if(!src || r108Gen(src) || src.drop) return 'There’s no video '+x.from+'. Use an id from the list.';
    if(!src.dir && !arr(src.clips).length) return 'That video has no footage on record. Use video_chat "new" and name the footage.';
    const k = r125Clone(src, x.title, x.message); R108.link = k.id; r125Toast(k);
    return 'New video “'+k.title+'” ('+k.id+') is in the queue. It starts from “'+(src.title || 'Edit')+'”'+(k.r125From.v ? ' v'+k.r125From.v : '')+' and that one is untouched. Tell him it’s in Studio → Queue under '+r94CliName(k)+'.';
  }
  return base.apply(this, arguments);
}; })(opRunTool);
r108Video = (function(base){ return async function(video){
  const ids = {}; r94S().jobs.forEach(function(j){ ids[j.id] = 1; });
  const r = await base.apply(this, arguments);
  try{ const k = r94S().jobs.find(function(j){ return !ids[j.id] && !j.drop; }); if(k && (!video || video==='new')){ k.r125New = Date.now(); r125Toast(k); } }catch(e){}
  return r;
}; })(r108Video);
r108Sys = (function(base){ return function(){
  const s = base.apply(this, arguments); if(typeof s!=='string') return s;
  const L = r120Live().slice().reverse().slice(0, 80).map(function(x){ const n = arr(x.versions).length; return '- '+x.id+': '+(x.title || 'Edit')+' ('+r94CliName(x)+', '+x.status+(n ? ', v'+n : '')+')'; }).join('\n');
  return s+'\n\n# Every video in Studio, newest first (use these ids)\n'+(L || '(none)')+'\nA video that builds on one of these (add clips, another song, a longer or different cut): video_from with its id, never a blank new video. To change a video itself: video_chat with its id, also when it’s done.';
}; })(r108Sys);
// the editor: the reference, a video it starts from, keep answers, Auto
r111Sys = (function(base){ return function(j){
  let s = base.apply(this, arguments); if(typeof s!=='string') return s;
  if(j && j.ref) s += '\n\n# The reference video\n'+R125_REF[r125RefM(j)]+' If what he wrote in the chat about this video says otherwise, his words win.';
  s += R125_ASK; if(j && r109Mode(j)==='auto') s += R125_AUTO;
  return s;
}; })(r111Sys);
r111First = (function(base){ return async function(j){
  let t = await base.apply(this, arguments); if(typeof t!=='string') return t;
  if(j && j.ref) t = t.replace(/Reference to match in structure and pace \(look at it once\): [^\n]*\n/, function(){ return r125RefLine(j); });
  const F = r125From(j);
  if(F) t += '\n\n# This video starts from another one\nIt’s a new video built on “'+F.title+'” (v'+F.v+'): '+F.video+(F.script ? '\nThat version’s edit script: '+F.script+' (copy it into $OP_WORK as your starting point)' : F.dir ? '\nThat version’s folder: '+F.dir : '')+
    '\nKeep its cut, song, text and timing exactly, and change only what he asked for. Never write into the original’s folders: it stays as it is.';
  return t;
}; })(r111First);

// ================= 1) an Algorithm change: Edit before adding =================
function r125PendOf(text){ const t = String(text || '').trim().slice(0, 600); return r108Pend().find(function(q){ return q.text===t; }); }
ACTIONS.r125RuleEd = function(el, e, id){ R125.red = R125.red===id ? '' : id; playTick(); renderView(); const t = document.getElementById('r125RT'); if(t){ t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
ACTIONS.r125RuleSave = function(el, e, id){
  const p = String(id).split('|'), j = r94Job(p[0]) || (r94S().mk.id===p[0] ? r94S().mk : null) || r108Ths().find(function(t){ return t.id===p[0]; }), m = j && arr(j.chat)[Number(p[1])], ta = document.getElementById('r125RT'), v = ta ? ta.value.trim().slice(0, 600) : '';
  if(!m || !m.rule || m.rule.state!=='ask') return; if(!v){ showToast('Write the rule first.', {icon:'&#9999;&#65039;'}); return; }
  const pend = r125PendOf(m.rule.text); m.rule.text = v; if(pend) pend.text = v; R125.red = '';
  if(pend) ACTIONS.r108Ok(null, null, pend.id); else { if(r94RuleSet(id, true)){ playTick(); showToast('In the algorithm.', {icon:'&#129504;'}); } renderView(); }
};
ACTIONS.r125PendEd = function(el, e, id){ R125.ped = R125.ped===id ? '' : id; playTick(); renderView(); const t = document.getElementById('r125PT'); if(t){ t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
ACTIONS.r125PendSave = function(el, e, id){
  const p = r108Pend().find(function(x){ return x.id===id; }), ta = document.getElementById('r125PT'), sc = document.getElementById('r125PS'), v = ta ? ta.value.trim().slice(0, 600) : ''; if(!p) return;
  if(!v){ showToast('Write the rule first.', {icon:'&#9999;&#65039;'}); return; }
  const r = r108Src(p); if(r) r.text = v;
  p.text = v; if(sc && sc.value) p.scope = sc.value; R125.ped = ''; ACTIONS.r108Ok(null, null, id); showToast('In the algorithm, your wording.', {icon:'&#129504;'});
};
r94AlgoHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r108-ar') < 0) return h; const t = r124Tpl(h);
  t.content.querySelectorAll('.r108-ar').forEach(function(row){
    const no = row.querySelector('[data-action="r108No"]'), id = no && no.getAttribute('data-id'), p = id && r108Pend().find(function(x){ return x.id===id; }); if(!p) return;
    if(R125.ped===id){
      row.classList.add('r125-ed');
      row.innerHTML = '<div class="r125-eb" data-key="r125pt:'+id+'" data-morph-ignore="r125pt:'+id+'"><textarea class="input" id="r125PT" rows="4">'+escapeHtml(p.text)+'</textarea><select class="input" id="r125PS"><option value="general"'+(p.scope==='general' ? ' selected' : '')+'>Every video</option>'+R93_NICHES.map(function(n){ return '<option value="'+n[0]+'"'+(p.scope===n[0] ? ' selected' : '')+'>'+escapeHtml(n[1])+'</option>'; }).join('')+'</select></div>'+
        '<div class="r125-ef"><button class="btn btn-ghost btn-sm" data-action="r125PendEd" data-id="'+id+'">Cancel</button><button class="btn btn-primary btn-sm" data-action="r125PendSave" data-id="'+id+'">Save and add</button></div>';
    } else no.insertAdjacentHTML('afterend', '<button class="btn btn-ghost btn-sm" data-action="r125PendEd" data-id="'+id+'">Edit</button>');
  });
  return t.innerHTML;
}; })(r94AlgoHtml);

// ================= 5) questions: their own Send; answered ones fold up =================
r117Card = (function(base){ return function(j, i){
  const m = j.chat[i], A = m && m.ask; if(!A) return base.apply(this, arguments);
  if(!r117Open(j, i)){
    return '<div class="r117-q is-done r125-qd">'+A.items.map(function(it, qi){ const a = A.ans ? arr(A.ans[qi]).filter(Boolean) : [];
      return '<div class="r125-ql'+(a.length ? '' : ' is-skip')+'"><span class="r117-qq">'+escapeHtml(it.q)+'</span>'+(a.length ? '<b>'+escapeHtml(a.join(', '))+'</b>' : '<em>Not answered</em>')+'</div>'; }).join('')+'</div>';
  }
  const h = base.apply(this, arguments), k = r117Key(j.id, i), any = r120Picked(k, j, i), at = h.lastIndexOf('</div>'); if(typeof h!=='string' || at < 0) return h;
  return h.slice(0, at)+'<div class="r125-qs"><button class="btn btn-primary btn-sm" data-action="r125QSend" data-id="'+k+'"'+(any ? '' : ' disabled')+'>Send answer'+(A.items.length > 1 ? 's' : '')+'</button></div>'+h.slice(at);
}; })(r117Card);
ACTIONS.r125QSend = function(el, e, id){ r117Go(String(id)); };
document.addEventListener('input', function(e){ const a = e.target && e.target.getAttribute && e.target.getAttribute('data-r117o'); if(!a) return; const c = e.target.closest('.r117-q'), b = c && c.querySelector('[data-action="r125QSend"]'); if(b){ const p = a.split('|'), k = r117Key(p[0], p[1]), j = r94Job(p[0]); b.disabled = !(j && r120Picked(k, j, Number(p[1]))); } });

// ================= 6 + 7) the chat: what Op is doing, "New", ↓, Edit on a rule, the model; Review: back with Op =================
const R125_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>';
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j || typeof h!=='string') return h;
  const t = r124Tpl(h), R = t.content, box = R.querySelector('.r94-msgs'); if(!box) return h;
  const L = arr(j.chat), from = L.length - Math.min(30, L.length), M = box.querySelectorAll('.r94-m:not(.is-busy)'), real = r125Real(j);
  // a rule Op proposes: Edit
  [].forEach.call(M, function(el, n){
    const i = from + n, m = L[i], rb = el.querySelector('.r94-rb'); if(!m || !m.rule || m.rule.state!=='ask' || !rb) return; const key = j.id+'|'+i;
    if(R125.red===key){
      const p = el.querySelector('.r94-rule > p'); if(p) p.outerHTML = '<div class="r125-eb" data-key="r125rt:'+key+'" data-morph-ignore="r125rt:'+key+'"><textarea class="input" id="r125RT" rows="4">'+escapeHtml(m.rule.text)+'</textarea></div>';
      rb.innerHTML = '<button class="btn btn-ghost btn-sm" data-action="r125RuleEd" data-id="'+key+'">Cancel</button><button class="btn btn-primary btn-sm" data-action="r125RuleSave" data-id="'+key+'">Save and add</button>';
    } else { const no = rb.querySelector('[data-action="r94RuleNo"]'); if(no) no.insertAdjacentHTML('afterend', '<button class="btn btn-ghost btn-sm" data-action="r125RuleEd" data-id="'+key+'">Edit</button>'); }
  });
  // where the new messages start (since he last had this chat open)
  if(!R125.open || R125.open.id!==j.id) R125.open = {id:j.id, from:j.r125Seen || 0};
  j.r125Seen = Date.now();
  if(R125.open.from){ for(let n = 0; n < M.length; n++){ const m = L[from + n]; if(m && m.who==='op' && (m.at || 0) > R125.open.from){ if(n > 0) M[n].insertAdjacentHTML('beforebegin', '<div class="r125-new"><span>New</span></div>'); break; } } }
  box.insertAdjacentHTML('beforeend', '<button class="r125-dn" data-action="r125Down" aria-label="Go to the newest" title="Newest">'+R125_DOWN+'</button>');
  // the model, by the chat box
  const bar = R.querySelector('.r120-bar'), sp = bar && bar.querySelector('.r91-sp');
  if(sp && (real || r108Gen(j) || j===r94S().mk)){ const k = r108Gen(j) ? r125OpM() : r125EdM(j); sp.insertAdjacentHTML('beforebegin', '<button class="r120-au r125-mb" data-action="r125Model" data-id="'+j.id+'" title="'+(r108Gen(j) ? 'Op’s model' : 'The model that edits this video')+'">'+R125_M[k][0]+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button>'); }
  return t.innerHTML;
}; })(r94ChatHtml);
// what Op is doing on this video, at the bottom of its chat too (Review hides that a video is back in the works)
function r125StHtml(j){ return '<div class="r125-st'+(j.r125P ? ' is-p' : '')+'"><i></i><span>'+escapeHtml(r125Doing(j))+'</span>'+(j.r125P && !R125.live[j.id] ? '<button class="r94-lnk" data-action="r125Resume" data-id="'+j.id+'">Resume</button>' : '')+'</div>'; }
function r125St(h){
  if(typeof h!=='string' || h.indexOf('data-r94-msgs') < 0) return h; const t = r124Tpl(h); let ch = false;
  t.content.querySelectorAll('.r94-msgs[data-r94-msgs]').forEach(function(box){
    const j = r94Job(box.getAttribute('data-r94-msgs')); if(!j || !r125Real(j) || !r107Busy(j) || box.querySelector('[data-r107-live], .r125-st')) return;
    const dn = box.querySelector('.r125-dn'); if(dn) dn.insertAdjacentHTML('beforebegin', r125StHtml(j)); else box.insertAdjacentHTML('beforeend', r125StHtml(j)); ch = true;
  });
  return ch ? t.innerHTML : h;
}
r94ReviewHtml = (function(base){ return function(){ return r125St(base.apply(this, arguments)); }; })(r94ReviewHtml);
r94QueueHtml = (function(base){ return function(){ return r125St(base.apply(this, arguments)); }; })(r94QueueHtml);
ACTIONS.r125Down = function(el){ const b = el && el.closest('.r94-msgs'); if(b){ b.scrollTo({top:b.scrollHeight, behavior:'smooth'}); } };
function r125Up(b){ if(b && b.classList) b.classList.toggle('r125-up', b.scrollHeight - b.scrollTop - b.clientHeight > 220); }
document.addEventListener('scroll', function(e){ const b = e.target; if(b && b.classList && b.classList.contains('r94-msgs')) r125Up(b); }, true);
afterRenderHooks.push(function(){ document.querySelectorAll('.r94-msgs').forEach(r125Up); });

// Review: the ones waiting for him first; one that went back to Op says so
r124RevL = (function(base){ return function(){ const L = base.apply(this, arguments); return L.filter(function(j){ return j.status==='review'; }).concat(L.filter(function(j){ return j.status!=='review'; })); }; })(r124RevL);
r124Lab = (function(base){ return function(j){
  const n = arr(j.versions).length;
  if(j.r125P && r107Busy(j)) return (n ? 'v'+(n + 1)+' · ' : '')+'paused';
  if(n && r107Busy(j)) return 'Back with Op · v'+(n + 1)+(j.status==='queued' && !R125.live[j.id] ? ' in line' : '');
  return base.apply(this, arguments);
}; })(r124Lab);
r124Row = (function(base){ return function(j){
  let h = base.apply(this, arguments); if(typeof h!=='string' || !j || !r125Real(j)) return h;
  if(arr(j.versions).length && r107Busy(j)) h = h.replace('class="r124-row', 'class="r124-row r125-wk');
  if(j.r125New && Date.now() - j.r125New < 24*3600000 && !j.r125Seen) h = h.replace('<small>', '<em class="r125-nw">New</em><small>');
  return h;
}; })(r124Row);
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j || j.status==='review' || !r112InRev(j)) return h;
  const t = r124Tpl(h), rv = t.content.querySelector('.r94-rv'), sh = rv && rv.querySelector('.r94-sh'); if(!sh) return h;
  rv.classList.add('r125-back'); const wk = rv.querySelector('.r112-wk'); if(wk) wk.lastChild.textContent = r125Doing(j);
  sh.insertAdjacentHTML('afterend', '<div class="r125-bk'+(j.r125P ? ' is-p' : '')+'"><i></i><b>Back with Op</b><span>'+escapeHtml(r125Doing(j).replace(/^Working on /, 'making '))+'</span><span class="r91-sp"></span>'+(j.r125P && !R125.live[j.id] ? '<button class="btn btn-sm btn-primary" data-action="r125Resume" data-id="'+j.id+'">Resume</button>' : '<button class="btn btn-sm btn-ghost" data-action="r125Pause" data-id="'+j.id+'">Pause</button>')+'</div>');
  return t.innerHTML;
}; })(r94ReviewHtml);

// ================= 10) Post, by client =================
function r125PK(id){ return id || 'me'; }
r91ScheduleHtml = (function(base){ return function(){
  const S = r91S(), all = S.posts, ready0 = r94Ready, C = [];
  const add = function(id){ const k = r125PK(id); if(!C.some(function(c){ return c.k===k; })) C.push({k:k, name:id ? r90CliName(id) : 'Me', n:0}); return C.find(function(c){ return c.k===k; }); };
  ready0().forEach(function(j){ add(j.clientId).n++; }); arr(all).forEach(function(p){ add(p.clientId); });
  C.sort(function(a, b){ return a.name.localeCompare(b.name); });
  if(ui.r125PC && !C.some(function(c){ return c.k===ui.r125PC; })) ui.r125PC = '';
  const f = ui.r125PC; let h;
  if(f){ S.posts = arr(all).filter(function(p){ return r125PK(p.clientId)===f; }); r94Ready = function(){ return ready0().filter(function(j){ return r125PK(j.clientId)===f; }); }; }
  try{ h = base.apply(this, arguments); } finally { S.posts = all; r94Ready = ready0; }
  if(typeof h!=='string' || C.length < 2) return h;
  const bar = '<div class="r125-pc">'+[{k:'', name:'All', n:0}].concat(C).map(function(c){ return '<button class="'+((f || '')===c.k ? 'is-on' : '')+'" data-action="r125PC" data-id="'+escapeHtml(c.k)+'">'+escapeHtml(c.name)+(c.n ? ' <small>'+c.n+'</small>' : '')+'</button>'; }).join('')+'</div>';
  const at = h.indexOf('<div class="r94-h2">'); return at >= 0 ? h.slice(0, at)+bar+h.slice(at) : bar+h;
}; })(r91ScheduleHtml);
ACTIONS.r125PC = function(el, e, id){ ui.r125PC = ui.r125PC===id ? '' : id; playTick(); renderView(); };
// the phone: what to play for each finished video (the finished copy when there is one), without the chats
r72PhoneCall = (function(base){ return function(name){
  if(name!=='postList') return base.apply(this, arguments);
  return Promise.resolve(base.apply(this, arguments)).then(function(d){
    if(d && Array.isArray(d.ready)) d.ready.forEach(function(x){ const j = r94Job(x.id), v = j && r94Ver(j); x.vid = (j && j.fin && /\.mp4$/i.test(j.fin.path || '') && j.fin.path) || (v && v.video) || ''; x.ver = v ? v.v : 0; x.at = j && j.doneAt || 0; delete x.chat; });
    return d;
  });
}; })(r72PhoneCall);

// the phone's Edit tab: what Op is doing in the same words, Pause / Resume
r94PhoneJob = (function(base){ return function(j){
  const o = base.apply(this, arguments); if(!o || !j || !r125Real(j)) return o;
  if(r107Busy(j)){ o.doing = r125Doing(j); o.paused = !!j.r125P && !R125.live[j.id]; o.canPause = !j.r125P; if(j.r125P) o.stage = R125.live[j.id] ? 'Pausing…' : 'Paused'; }
  return o;
}; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edPause' || name==='edResume'){ const j = r94Job(a && a.job); if(j) ACTIONS[name==='edPause' ? 'r125Pause' : 'r125Resume'](null, null, j.id); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);

// ================= 11) Make / Queue / Review: a color each, and a video flies to where it went =================
function r125Bucket(j){ return j.status==='draft' ? 'make' : j.status==='review' ? 'review' : j.status==='done' ? 'done' : 'queue'; }
function r125Fly(title, to){
  try{
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tab = document.querySelector('.r95c-subr [data-action="r94Seg"][data-id="'+to+'"]'), src = document.querySelector('.r107-main'); if(!tab || !src || !tab.animate) return;
    const a = src.getBoundingClientRect(), b = tab.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'r125-fly is-'+to; el.textContent = title || 'Video'; document.body.appendChild(el);
    const w = el.offsetWidth, x0 = a.left + a.width/2 - w/2, y0 = a.top + Math.min(a.height/2, 160), x1 = b.left + b.width/2 - w/2, y1 = b.top + b.height/2 - el.offsetHeight/2;
    el.style.left = x0+'px'; el.style.top = y0+'px';
    const an = el.animate([{transform:'translate(0,0) scale(1)', opacity:0}, {transform:'translate(0,-6px) scale(1.04)', opacity:1, offset:.18}, {transform:'translate('+(x1 - x0)+'px,'+(y1 - y0)+'px) scale(.4)', opacity:.15}], {duration:720, easing:'cubic-bezier(.55,0,.2,1)'});
    const end = function(){ el.remove(); const t2 = document.querySelector('.r95c-subr [data-action="r94Seg"][data-id="'+to+'"]'); if(t2 && t2.animate) t2.animate([{transform:'scale(1)'}, {transform:'scale(1.16)'}, {transform:'scale(1)'}], {duration:420, easing:'ease-out'}); };
    an.onfinish = end; an.oncancel = end; setTimeout(function(){ if(el.isConnected) el.remove(); }, 1500);
  }catch(e){}
}
afterRenderHooks.push(function(){
  const on = ui.view==='content' && (ui.ctTab || 'shoot')==='studio';
  if(on) document.body.setAttribute('data-r125-seg', r95cSeg()); else document.body.removeAttribute('data-r125-seg');
  if(!state.business || typeof r94S!=='function') return;
  const now = {}; r94S().jobs.forEach(function(j){ if(!j.drop) now[j.id] = r125Bucket(j); });
  const was = R125.was; R125.was = now; if(!was || !on) return;
  let n = 0; r94S().jobs.forEach(function(j){ const a = was[j.id], b = now[j.id]; if(!b || a===b || n >= 2) return; if((b==='queue' && (a==='make' || a==='review' || a===undefined)) || (b==='review' && a==='queue')){ n++; r125Fly(j.title, b); } });
});

// ================= 12) not in front = not animating =================
function r125Away(){ document.documentElement.classList.toggle('r125-away', document.hidden || !document.hasFocus()); }
window.addEventListener('blur', r125Away); window.addEventListener('focus', r125Away); document.addEventListener('visibilitychange', r125Away); setTimeout(r125Away, 3000);

// ================= his notes =================
if(typeof R108_LOG==='object') Object.assign(R108_LOG, {
  'my1tri1j76zaf':['done', '4.56', 'Edit next to No / Add on a change waiting for approval (and on the card in the chat): reword it, pick where it applies, Save and add.', 'Content → Algorithm'],
  'my1tuvduqs0lt':['part', '4.56', 'The finished copies are the original renders, byte for byte (checked). What made them choppy is the Mac being busy: Operator’s window now stops animating when it isn’t in front and edits run at a lower priority. Tell me if it still stutters.', 'Content → Post'],
  'my1tx4af4j9yq':['done', '4.56', 'The phone’s Post plays every finished video (Watch), by client.', 'Phone → Content → Post'],
  'my1u16tzynkhu':['done', '4.56', 'Answered questions fold to one line (question → your answer), nothing in the chat scrolls sideways, and a “New” line shows where the new messages start, with a ↓ to the newest.', 'Content → Studio'],
  'my1u7edevkezv':['done', '4.56', 'Post has client buttons on top (All / each client), on the phone too.', 'Content → Post'],
  'my22lf8ni4azz':['done', '4.56', 'Pause / Resume and Next on every video in the Queue, and Op works on two videos at once (renders take turns).', 'Content → Studio → Queue'],
  'my2644lp0nbgj':['done', '4.56', 'In Review a video you sent back says “Back with Op · making v4” in amber, sits after the ones waiting for you, and is marked in the switcher.', 'Content → Studio → Review'],
  'my2687f6di8rt':['done', '4.56', '“Working on v3 · In line · 2nd” shows at the bottom of the chat too.', 'Content → Studio → Review'],
  'my27okh91yotj':['done', '4.56', 'A reference is “Inspiration” or “Match closely”: you pick each time next to it on Make (and in Files on a video). Inspiration is the default.', 'Content → Studio → Make'],
  'my2doirfx2ef5':['done', '4.56', 'A video Op starts from the Op chat pops up with Open, and is tagged New in the switcher until you open it.', 'Content → Studio'],
  'my2e0y3d64ucz':['done', '4.56', 'Auto: “Keep it / Leave it as is” answers are settled at once and never make a version; Op asks less under Auto and always recommends. Questions have their own Send answers button. The chat uses Apple’s system font.', 'Content → Studio'],
  'my2e8t68ztm1s':['done', '4.56', 'Op’s chat sees every video and can start a new one from a video you already made (same cut, with your changes); the original stays.', 'Content → Studio'],
  'my2eg8o3y24bc':['done', '4.56', 'Make is gold, Queue blue, Review green (tabs and panels), and a video flies to the tab it moved to.', 'Content → Studio'],
  'my2ehwf7rr1lb':['done', '4.56', 'A model button by every chat box: Opus / Fable / Sonnet per video, and Op’s own model in the Op chat. Op’s chat runs on Fable by default (Settings → Op).', 'Content → Studio']
});
