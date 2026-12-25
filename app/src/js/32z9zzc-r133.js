// Round 133 (4.64.0): the computers share the work, and he picks what each one does.
// He said (Dec 25): "one Mac for editing, the other is Windows for gaming, but I want to use both machines' compute as much
// as possible. Share the workload when both aren't being used." and "let the user of the app pick which part of the app."
//  1) Each computer under Workers → Computers has its own picks: Scripts · Captions · Analyst. A computer only takes the
//     kinds of work that are lit for it. (Editing runs where Operator and the footage are; Autopilot is its switch.)
//  2) When another computer is free, this Mac leaves the writing to it and keeps itself for editing. If a job has waited
//     10 minutes anyway, this Mac does it.
//  3) A computer is added once: the pasted line installs the worker (starts with the computer, no window to leave open),
//     and it updates itself from this Mac when Operator is updated.
const R133_WV = 2;
const R133 = {left:''};
const R133_K = [['scripts', 'Scripts'], ['caps', 'Captions'], ['review', 'Analyst']];
function r133Can(by){ const W = r132S(); if(by==='mac' || !by){ W.macCan = W.macCan && typeof W.macCan==='object' ? W.macCan : {}; return W.macCan; } const pc = W.pcs[by]; if(!pc) return {}; pc.can = pc.can && typeof pc.can==='object' ? pc.can : {}; return pc.can; }
function r133Does(by, kind){ return r133Can(by)[kind==='cap' ? 'caps' : kind]!==false; }
function r133Others(){ const W = r132S(); return Object.keys(W.pcs).map(function(id){ return Object.assign({id:id}, W.pcs[id]); }).filter(function(p){ return p.free && Date.now() - (p.at || 0) < 150000; }); }
r132Take = function(by){ const W = r132S(); if(W.day.n >= 60) return null; r132Plan(); const q = W.q.find(function(x){ return x.st==='wait' && r133Does(by, x.kind); }); if(!q) return null; q.st = 'run'; q.by = by || ''; q.runAt = Date.now(); return q; };
r132Tick = (function(base){ return async function(){
  R133.left = '';
  if(r94App() && r132Any() && !R132.busy){ r132Plan(); const W = r132S(), wait = W.q.filter(function(q){ return q.st==='wait'; }), O = r133Others();
    // (leave a job to a free computer that does that kind of work, unless it has already waited 10 minutes)
    const theirs = wait.filter(function(q){ return Date.now() - q.at < 600000 && O.some(function(p){ return r133Does(p.id, q.kind); }); });
    if(wait.length && theirs.length===wait.filter(function(q){ return r133Does('mac', q.kind); }).length && theirs.length){ R133.left = (O.find(function(p){ return r133Does(p.id, theirs[0].kind); }) || O[0]).name; return; } }
  return base.apply(this, arguments);
}; })(r132Tick);
window.r132Tick = r132Tick;
r132MacLine = (function(base){ return function(){ const s = base.apply(this, arguments); return R133.left && !R132.busy && r133Others().length ? 'Leaving the writing to '+R133.left : s; }; })(r132MacLine);
r72PhoneCall = (function(base){ return function(name, a){ const r = base.apply(this, arguments); if(name==='wkHello' && r && typeof r==='object' && r.ok) r.wv = R133_WV; return r; }; })(r72PhoneCall);
r132Html = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r132-pc') < 0) return h; const t = r124Tpl(h);
  t.content.querySelectorAll('.r132-pc').forEach(function(row){ const x = row.querySelector('[data-action="r132Forget"]'), id = x ? x.getAttribute('data-id') : 'mac', n = row.querySelector('.r132-n');
    const chips = '<span class="r133-can">'+R133_K.map(function(k){ return '<button class="'+(r133Does(id, k[0]) ? 'is-on' : '')+'" data-action="r133Can" data-id="'+escapeHtml(id)+'|'+k[0]+'">'+k[1]+'</button>'; }).join('')+'</span>';
    if(n) n.insertAdjacentHTML('beforebegin', chips); else row.insertAdjacentHTML('beforeend', chips); });
  return t.innerHTML;
}; })(r132Html);
ACTIONS.r133Can = function(el, e, id){ const p = String(id).split('|'), C = r133Can(p[0]); C[p[1]] = C[p[1]]===false; persist('business'); playTick(); renderView(); };
r132AddHtml = (function(base){ return function(){
  return base.apply(this, arguments).replace(/(operator-worker\.py http[^<]*?\d{6})(?=<)/g, function(m, a){ return a+' --install'; })
    .replace(/<b>Leave that window open<\/b><span>[^<]*<\/span>/, function(){ return '<b>Done: you can close that window</b><span>It starts with the computer, shows up here under Computers and works when nobody is using it. It updates itself when Operator does. Both computers must be on the same network.</span>'; });
}; })(r132AddHtml);
