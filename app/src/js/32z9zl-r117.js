// ============ ROUND 117 ============
// Andre: "Can you make the questions in the chats more obvious / more like claude with options and what not"
// Op writes a question as "? …" with its options as "- …" lines under it (one marked recommended). The app shows
// each one as a card: tap an option (one question = sent at once), or type your own answer. Yes/no questions get
// Yes / No by themselves. Mac (every Op chat) and the phone.

const R117 = {sel:{}, oth:{}};
const R117_HOW = '\n\n# Asking him something (he gets each question as a card with buttons)\n'+
  'Write each question on its own line starting with "? ", then its 2–4 options under it, one per line starting with "- ": a short label, and if it helps, " — " and a few words on what it means. Put "(recommended)" right after the label of the one you’d pick. End a question with "(pick any)" when he can pick several. He can always type his own answer, so never add an "Other" option. Questions go at the end of your message, after anything else you say. Example:\n'+
  '? Which line should open it?\n- The tile line (recommended) — strongest first two seconds\n- The price — “$15K for a bathroom”\n- The reveal';

// ---- reading the questions out of what Op wrote ----
const R117_YN = /^(do|does|did|should|shall|want|is|are|was|can|could|will|would|ok|okay|good to|happy|keep|use|add|try|go)\b/i;
function r117Parse(text){
  const L = String(text || '').split('\n'), items = [], keep = []; let cur = null;
  L.forEach(function(raw){
    const l = raw.trim(); let m;
    if((m = /^\?\s+(.+)$/.exec(l))){ const multi = /\((pick any|pick several|any)\)\s*$/i.test(m[1]); cur = {q:m[1].replace(/\s*\((pick any|pick several|any)\)\s*$/i, '').trim(), opts:[], multi:multi}; items.push(cur); return; }
    if(cur && (m = /^[-•*]\s+(.+)$/.exec(l))){ const rec = /\((recommended|my pick)\)/i.test(m[1]); const s = m[1].replace(/\s*\((recommended|my pick)\)\s*/i, ' ').trim(), k = s.search(/\s[—–]\s|\s-\s/); cur.opts.push({l:(k > 0 ? s.slice(0, k) : s).trim().slice(0, 120), d:(k > 0 ? s.slice(k).replace(/^\s*[—–-]\s*/, '') : '').trim().slice(0, 200), rec:rec}); return; }
    if(cur && !l) return;
    cur = null; keep.push(raw);
  });
  let rest = keep.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // older style: numbered questions at the end of the message
  if(!items.length){
    const K = rest.split('\n'); let n = K.length;
    while(n > 0 && (!K[n - 1].trim() || /^\s*(\d+[.)]|[-•*])\s+.+\?\s*$/.test(K[n - 1]))) n--;
    const Q = K.slice(n).filter(function(x){ return x.trim(); });
    if(Q.length){ Q.forEach(function(x){ items.push({q:x.replace(/^\s*(\d+[.)]|[-•*])\s+/, '').trim(), opts:[], multi:false}); }); rest = K.slice(0, n).join('\n').trim(); }
    else if(K.length && /\?\s*$/.test(K[K.length - 1]) && K[K.length - 1].length < 200 && R117_YN.test(K[K.length - 1].trim())){ items.push({q:K[K.length - 1].trim(), opts:[], multi:false}); rest = K.slice(0, -1).join('\n').trim(); }
  }
  items.forEach(function(it){ if(!it.opts.length && R117_YN.test(it.q)) it.opts = [{l:'Yes', d:'', rec:false}, {l:'No', d:'', rec:false}]; it.opts = it.opts.slice(0, 6); });
  return items.length ? {text:rest, ask:{items:items.slice(0, 4)}} : null;
}
r94Push = (function(base){ return function(j, who, text, x){
  if(who==='op' && text && !(x && x.ask)){ const P = r117Parse(text); if(P){ const only = !P.text; text = P.text || P.ask.items.map(function(it){ return it.q; }).join('\n'); x = Object.assign({}, x || {}, {ask:P.ask}, only ? {r117Only:1} : {}); } }
  return base.call(this, j, who, text, x);
}; })(r94Push);
// open = the newest message from Op, nothing from him after it
function r117Open(j, i){ const L = arr(j.chat), m = L[i]; if(!m || !m.ask || m.ask.ans) return false; for(let k = i + 1; k < L.length; k++) if(L[k].who==='me') return false; return true; }
function r117Answer(j, i, ans){
  const m = arr(j.chat)[i]; if(!m || !m.ask) return '';
  const I = m.ask.items, txt = I.length===1 ? ans[0].join(', ') : I.map(function(it, k){ return it.q.replace(/\?\s*$/, '')+'? '+ans[k].join(', '); }).join('\n');
  m.ask.ans = ans; persist('business'); return txt;
}
// ---- the teaching: every Op prompt gets the format ----
if(typeof r111Sys==='function') r111Sys = (function(base){ return function(){
  return base.apply(this, arguments).replace('then at most 2 short questions about what to change next.', 'then at most 2 questions about what to change next, written the question way below.').replace('When you stop to ask: only the questions, numbered and short.', 'When you stop to ask: only the questions, written the question way below.')+R117_HOW;
}; })(r111Sys);
if(typeof r109Sys==='function') r109Sys = (function(base){ return function(){ return base.apply(this, arguments)+R117_HOW; }; })(r109Sys);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+R117_HOW.replace('Questions go at the end of your message', 'Questions go at the end of "reply"'); }; })(r94ChatSys);

// ---- the Mac: a card under Op's message ----
function r117Key(jid, i){ return jid+'|'+i; }
function r117Card(j, i){
  const m = j.chat[i], A = m.ask, open = r117Open(j, i), k = r117Key(j.id, i), S = R117.sel[k] || {};
  return '<div class="r117-q'+(open ? ' is-open' : ' is-done')+'">'+A.items.map(function(it, qi){
    const picked = A.ans ? arr(A.ans[qi]) : arr(S[qi]).map(function(o){ return it.opts[o] ? it.opts[o].l : ''; });
    const typed = A.ans ? arr(A.ans[qi]).filter(function(x){ return !it.opts.some(function(o){ return o.l===x; }); }) : [];
    return '<div class="r117-it"><b class="r117-qq">'+escapeHtml(it.q)+(it.multi ? ' <small>pick any</small>' : '')+'</b>'+
      (it.opts.length ? '<div class="r117-os">'+it.opts.map(function(o, oi){ const on = picked.indexOf(o.l) >= 0;
        return '<button class="r117-o'+(on ? ' is-on' : '')+'" '+(open ? 'data-action="r117Pick" data-id="'+k+'|'+qi+'|'+oi+'"' : 'disabled')+'><span class="r117-n">'+(on ? '&#10003;' : (oi + 1))+'</span><span class="r117-t"><b>'+escapeHtml(o.l)+(o.rec ? ' <em>Recommended</em>' : '')+'</b>'+(o.d ? '<small>'+escapeHtml(o.d)+'</small>' : '')+'</span></button>'; }).join('')+'</div>' : '')+
      (open ? '<input class="input r117-in" data-r117o="'+k+'|'+qi+'" placeholder="'+(it.opts.length ? 'Something else…' : 'Your answer…')+'" value="'+escapeHtml((R117.oth[k] || {})[qi] || '')+'">' : typed.length ? '<div class="r117-yo">&#8617; '+escapeHtml(typed.join(', '))+'</div>' : '')+'</div>';
  }).join('')+(open && (A.items.length > 1 || A.items.some(function(it){ return it.multi || !it.opts.length; })) ? '<div class="r117-f"><button class="btn btn-primary btn-sm" data-action="r117Send" data-id="'+k+'">Send</button></div>' : '')+'</div>';
}
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j || !arr(j.chat).some(function(m){ return m.ask; })) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; const box = tpl.content.querySelector('.r94-msgs'); if(!box) return h;
  const M = box.querySelectorAll('.r94-m:not(.is-busy)'), L = arr(j.chat), from = L.length - Math.min(30, L.length);
  [].forEach.call(M, function(el, k){ const i = from + k, m = L[i]; if(m && m.ask && el.classList.contains('is-op')){ el.classList.add('r117-has'); if(m.r117Only){ const pp = el.querySelector(':scope > p'); if(pp) pp.remove(); } el.insertAdjacentHTML('beforeend', r117Card(j, i)); } });
  return tpl.innerHTML;
}; })(r94ChatHtml);
function r117Ans(k, j, i){ const m = j.chat[i], S = R117.sel[k] || {}, O = R117.oth[k] || {}; return m.ask.items.map(function(it, qi){ const a = arr(S[qi]).map(function(o){ return it.opts[o] ? it.opts[o].l : ''; }).filter(Boolean), t = String(O[qi] || '').trim(); if(t) a.push(t); return a; }); }
function r117Go(k){
  const p = k.split('|'), j = r94Job(p[0]), i = Number(p[1]); if(!j || !r117Open(j, i)) return;
  const ans = r117Ans(k, j, i); if(ans.some(function(a){ return !a.length; })){ showToast('Answer each question first (tap one, or type your own).', {icon:'&#10067;'}); return; }
  const t = r117Answer(j, i, ans); delete R117.sel[k]; delete R117.oth[k]; playTick(); r94Chat(j.id, t); try{ renderView(); }catch(e){}
}
ACTIONS.r117Pick = function(el, e, id){
  const p = String(id).split('|'), k = r117Key(p[0], p[1]), qi = Number(p[2]), oi = Number(p[3]), j = r94Job(p[0]), m = j && j.chat[Number(p[1])]; if(!m || !m.ask) return;
  const it = m.ask.items[qi], S = R117.sel[k] = R117.sel[k] || {}; let cur = arr(S[qi]);
  if(it.multi){ cur = cur.indexOf(oi) >= 0 ? cur.filter(function(x){ return x!==oi; }) : cur.concat([oi]); } else cur = [oi];
  S[qi] = cur; if(!it.multi && R117.oth[k]) delete R117.oth[k][qi];
  if(m.ask.items.length===1 && !it.multi) return r117Go(k);
  playTick(); renderView();
};
ACTIONS.r117Send = function(el, e, id){ r117Go(String(id)); };
document.addEventListener('input', function(e){ const a = e.target && e.target.getAttribute && e.target.getAttribute('data-r117o'); if(!a) return; const p = a.split('|'), k = r117Key(p[0], p[1]), qi = Number(p[2]); (R117.oth[k] = R117.oth[k] || {})[qi] = e.target.value; const m = r94Job(p[0]) && r94Job(p[0]).chat[Number(p[1])], it = m && m.ask && m.ask.items[qi]; if(it && !it.multi && e.target.value.trim() && R117.sel[k] && arr(R117.sel[k][qi]).length){ delete R117.sel[k][qi]; e.target.closest('.r117-it').querySelectorAll('.r117-o.is-on').forEach(function(b){ b.classList.remove('is-on'); }); } });
document.addEventListener('keydown', function(e){ const a = e.key==='Enter' && e.target && e.target.getAttribute && e.target.getAttribute('data-r117o'); if(!a) return; e.preventDefault(); const p = a.split('|'); r117Go(r117Key(p[0], p[1])); });

// ---- the phone ----
r94PhoneJob = (function(base){ return function(j){
  const o = base.apply(this, arguments); if(!o || !o.chat) return o;
  o.chat.forEach(function(m){ const s = j.chat[m.i]; if(s && s.ask){ m.ask = {items:s.ask.items, ans:s.ask.ans || null, open:r117Open(j, m.i)}; if(s.r117Only) m.text = ''; } });
  return o;
}; })(r94PhoneJob);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edAnswer'){ a = a || {}; const j = r94Job(a.job), i = Number(a.i); if(!j || !r117Open(j, i)) return base.call(this, 'edState', {}); const t = r117Answer(j, i, arr(a.ans).map(function(x){ return arr(x).map(String).filter(Boolean).slice(0, 6); })); return base.call(this, 'edChat', {job:j.id, text:t}); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);
