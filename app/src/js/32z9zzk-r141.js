// ============================================================
// ROUND 141: his note of Dec 25, 5:27 PM
//   "i like how the analyst works, but i wanted him to be more of an analyst of the content to see whats working and
//    whats not and then to supply the script writer with some motion"
//  - The Analyst's look is a content analysis first: patterns that are working, patterns that are not (each with the
//    videos and numbers behind it), and the next videos to make.
//  - That brief goes straight to the Script writer: with him on, he writes the Analyst's picks right away (up to 3,
//    even when 5 are already waiting), and every script says what it builds on.
//  - Workers shows the brief per client ("What's working"); Op and the phone get it too.
// ============================================================
const R141 = {tag:''};
function r141B(cid){ const c = r131C(cid); return c.r141 && typeof c.r141==='object' ? c.r141 : null; }
function r141Parse(text){
  let J = null; try{ J = JSON.parse(String(text).slice(String(text).indexOf('{'), String(text).lastIndexOf('}') + 1)); }catch(e){} if(!J || typeof J!=='object') return null;
  const S = function(x, n){ return String(x || '').trim().replace(/\s+/g, ' ').slice(0, n); };
  const P = function(L){ return arr(L).map(function(x){ return typeof x==='string' ? {what:S(x, 160), proof:''} : {what:S(x && x.what, 160), proof:S(x && x.proof, 220)}; }).filter(function(x){ return x.what; }).slice(0, 4); };
  const N = arr(J.next).map(function(x){ return typeof x==='string' ? {title:S(x, 120), hook:'', why:''} : {title:S(x && (x.title || x.idea), 120), hook:S(x && x.hook, 180).replace(/^[“"]|[”"]$/g, ''), why:S(x && x.why, 220)}; }).filter(function(x){ return x.title; }).slice(0, 5);
  return {working:P(J.working), not:P(J.notWorking || J.not), next:N};
}
const R141_ASK = 'You are a content analyst first. Set the videos against each other and against the numbers: the hook, the topic, the format, the length, who is on screen, the ask. Find the patterns: what the ones that did well share and the others lack, and what the weak ones share. Then give the script writer direction: the next videos to make, best bet first, each built on something that is working.\n';
r136LookPrompt = (function(base){ return async function(cid){ const p = await base.apply(this, arguments); if(!p || typeof p.sys!=='string' || p.sys.indexOf('Answer with JSON only: {') < 0) return p;
  p.sys = p.sys.replace('Answer with JSON only: {', function(){ return R141_ASK+'Answer with JSON only: {"working":[{"what":"a pattern that is working, in a few plain words","proof":"the videos and the numbers that show it"}],"notWorking":[{"what":"a pattern that is not working","proof":"the videos and the numbers that show it"}],"next":[{"title":"a video to make next","hook":"its opening line, as spoken","why":"which working pattern it builds on"}],'; })+
    '\nUp to 4 working, 4 notWorking and 5 next. working and notWorking need numbers behind them: where no results are given, leave both empty and build next on what has not been made yet.';
  p.max = Math.max(p.max || 0, 2600); return p; }; })(r136LookPrompt);
r136LookTake = (function(base){ return async function(cid, text){ const d = await base.apply(this, arguments);
  try{ const B = r141Parse(text); if(B && (B.working.length || B.not.length || B.next.length)){ r131C(cid).r141 = Object.assign(B, {at:Date.now(), usedAt:0, tryAt:0, wrote:0}); persist('business');
    r132Log('Analyst → Script writer: '+r131Name(cid)+', '+[B.working.length ? B.working.length+' working' : '', B.not.length ? B.not.length+' not working' : '', B.next.length ? B.next.length+' to make next' : ''].filter(Boolean).join(', ')); try{ r132Plan(); Promise.resolve(r132Tick()).catch(function(){}); }catch(e){} } }catch(e){}
  return d; }; })(r136LookTake);
function r141Text(cid){ const B = r141B(cid); if(!B) return ''; const row = function(x){ return '- '+x.what+(x.proof ? ' ('+x.proof+')' : ''); };
  return (B.working.length ? 'Working:\n'+B.working.map(row).join('\n') : '')+(B.not.length ? (B.working.length ? '\n' : '')+'Not working:\n'+B.not.map(row).join('\n') : '')+
    (B.next.length ? (B.working.length || B.not.length ? '\n' : '')+'Make next, his picks, best first:\n'+B.next.map(function(x, i){ return (i + 1)+'. '+x.title+(x.hook ? ' · opens with “'+x.hook+'”' : '')+(x.why ? ' · '+x.why : ''); }).join('\n') : ''); }
window.r141Text = r141Text;
// the Script writer gets the brief, and a fresh brief is work for him right away
function r141Fresh(cid){ const B = r141B(cid); return !!(B && B.next.length && B.at > (B.usedAt || 0)); }
r132Plan = (function(base){ return function(){ const r = base.apply(this, arguments); try{ const W = r132S(); if(!W.on.scripts) return r;
  r94Clients().forEach(function(c){ if(!r141Fresh(c.id)) return; const B = r141B(c.id), k = 'scr:'+c.id, q = W.q.find(function(x){ return x.key===k; });
    if(q){ if(q.st==='wait' && !q.r141){ q.r141 = 1; q.label = 'Scripts from the Analyst’s brief for '+r126CliLabel(c); } return; }
    if(W.q.length >= 12 || Date.now() - (B.tryAt || 0) < 6*3600000) return; B.tryAt = Date.now();
    W.q.push({id:uid(), st:'wait', at:Date.now(), tries:0, kind:'scripts', key:k, ref:c.id, n:Math.min(3, B.next.length), r141:1, label:'Scripts from the Analyst’s brief for '+r126CliLabel(c)}); }); }catch(e){} return r; }; })(r132Plan);
r132Prompt = (function(base){ return async function(q){ const p = await base.apply(this, arguments); if(!p || !q || q.kind!=='scripts' || typeof p.user!=='string') return p; const t = r141Text(q.ref); if(!t) return p;
  const ins = '\nThe Analyst’s brief (from how their content is doing):\n'+t+'\nWrite his “Make next” picks first, in his order, then your own ideas. Every script builds on something that is working and says which in “goal”. Nothing that repeats what is not working.';
  p.user = p.user.replace(/\nFrom the analyst \(how their videos did\):[\s\S]*?say in “goal” what each builds on\.\n/, '\n');   // (the brief says it better)
  p.user = /\nWrite (\d+) new scripts\./.test(p.user) ? p.user.replace(/\nWrite (\d+) new scripts\./, function(m){ return ins+m; }) : p.user+ins; return p; }; })(r132Prompt);
r131AddScripts = (function(base){ return function(cid, L){ const r = base.apply(this, arguments); try{ if(R141.tag===cid && r && arr(r.got).length){ const C = r131C(cid); r.got.forEach(function(t){ const row = C.scripts.slice().reverse().find(function(x){ return x && x.title===t; }); if(row) row.r141 = 1; }); } }catch(e){} return r; }; })(r131AddScripts);
r132Apply = (function(base){ return function(q, text, by){ const fresh = q && q.kind==='scripts' && r141Fresh(q.ref); R141.tag = fresh ? q.ref : ''; let r;
  try{ r = base.apply(this, arguments); } finally { R141.tag = ''; }
  if(fresh && typeof r==='string' && r){ const B = r141B(q.ref), n = Number((/(\d+) script/.exec(r) || [])[1]) || 0; B.usedAt = Date.now(); B.wrote = n; persist('business'); return r+' from the Analyst’s brief'; }
  return r; }; })(r132Apply);

// ---- Workers: "What's working" ----
function r141Cid(){ const L = r94Clients(); if(ui.r141C && L.some(function(c){ return c.id===ui.r141C; })) return ui.r141C; const w = L.find(function(c){ return r141B(c.id); }) || L[0]; return w ? w.id : ''; }
function r141Html(){
  const L = r94Clients(); if(!L.length) return ''; const cid = r141Cid(), B = r141B(cid), busy = !!(R134.vid && R134.vid[cid]) || r132S().q.some(function(q){ return q.kind==='look' && q.ref===cid; });
  const grp = function(cls, title, rows){ return rows ? '<div class="r141-g'+(cls ? ' '+cls : '')+'"><h4>'+title+'</h4>'+rows+'</div>' : ''; }, li = function(x){ return '<li><b>'+escapeHtml(x.what)+'</b>'+(x.proof ? '<span>'+escapeHtml(x.proof)+'</span>' : '')+'</li>'; };
  const body = B ? grp('is-up', 'Working', B.working.length ? '<ul>'+B.working.map(li).join('')+'</ul>' : '')+grp('is-dn', 'Not working', B.not.length ? '<ul>'+B.not.map(li).join('')+'</ul>' : '')+
      grp('', 'To the Script writer', B.next.length ? '<ol>'+B.next.map(function(x){ return '<li><b>'+escapeHtml(x.title)+'</b>'+(x.hook ? '<span>“'+escapeHtml(x.hook)+'”</span>' : '')+'</li>'; }).join('')+'</ol>' : '')+
      '<div class="r132-by">'+escapeHtml(new Date(B.at).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}))+(B.usedAt ? ' · '+(B.wrote ? B.wrote+' script'+(B.wrote===1 ? '' : 's')+' written from it' : 'the Script writer has it') : r132S().on.scripts ? ' · the Script writer is next' : '')+'</div>'
    : '<div class="r131-be">No brief yet.</div>';
  return '<section class="r94-c r132-c r141"><div class="r94-sh"><h3>What’s working</h3><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r141Look" data-id="'+cid+'"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Looking…' : B ? 'Look again' : 'Look now')+'</button></div>'+
    (L.length > 1 ? '<div class="r139-af r141-cl">'+L.map(function(c){ return '<button class="'+(c.id===cid ? 'is-on' : '')+'" data-action="r141C" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+'</button>'; }).join('')+'</div>' : '')+body+'</section>';
}
ACTIONS.r141C = function(el, e, id){ ui.r141C = id; renderView(); };
ACTIONS.r141Look = function(el, e, id){ if(typeof r134Videos==='function') r134Videos(id); };
r132Html = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('class="r132"') < 0) return h; const card = r141Html(); if(!card) return h;
  const t = r124Tpl(h), box = t.content.querySelector('.r132'); if(!box) return h; const right = [].filter.call(box.children, function(x){ return !x.classList.contains('r132-l'); }); if(!right.length) return h;
  const col = document.createElement('div'); col.className = 'r132-l r141-r'; box.insertBefore(col, right[0]); right.forEach(function(x){ col.appendChild(x); }); col.insertAdjacentHTML('afterbegin', card); return t.innerHTML; }; })(r132Html);

// ---- Op and the phone ----
r139Team = (function(base){ return function(){ const s = base.apply(this, arguments); if(typeof s!=='string') return s; const L = r94Clients().filter(function(c){ return r141B(c.id); }).slice(0, 4); if(!L.length) return s;
  return s+'\n\nThe Analyst’s brief to the Script writer:\n'+L.map(function(c){ return '## '+r126CliLabel(c)+'\n'+r141Text(c.id); }).join('\n\n'); }; })(r139Team);
r94PhoneEd = (function(base){ return function(){ const d = base.apply(this, arguments); try{ if(d && typeof d==='object') d.briefs = r94Clients().filter(function(c){ return r141B(c.id); }).slice(0, 6).map(function(c){ const B = r141B(c.id); return {client:r126CliLabel(c), working:B.working.map(function(x){ return x.what; }), not:B.not.map(function(x){ return x.what; }), next:B.next.map(function(x){ return x.title; })}; }); }catch(e){} return d; }; })(r94PhoneEd);
window.r94PhoneEd = r94PhoneEd;
