// ============================================================
// ROUND 142: his notes of Dec 25, 5:32–5:36 PM
//  1) "a button for clips that are good but maybe just not a good position": Good, wrong spot.
//  2) "add dates for the post section. this has to be a little more organized": every row shows when it was made
//     and the day it is planned for; the list is grouped by client, the planned ones first, in date order.
//  3) "for algorithm, have client specific notes/rules": a Clients tab; add a rule or note per client by hand.
//     The Script writer and the Copywriter get the client's rules too (the editor already did).
//  4) "when it says link their videos we should just have instagram to look at their posts and the ones they like
//     the most": a "Their Instagram" tile on the client's page: their posts, and a star for the ones they like most.
//     The Analyst is told to weigh those.
// ============================================================
const R142 = {};

// ================= 1) good clip, wrong spot =================
R137_FIX.push(['spot', 'Good, wrong spot']);
R137_SAY.spot = 'a GOOD clip in the wrong position. Move it to where it fits better in this video (earlier or later: wherever the words, the beat and the shots around it suit it) and put something that belongs here in its place; if it fits nowhere in this video, take it out and keep it for another one. It is not a bad clip.';
function r142Good(X, i){ try{ if(r135Rated(X.j, X.v, i)) return; const s = X.L[i], b = Math.round((s.t + r135Need(s))*100)/100;
  r129S().r129M.push({id:uid(), clip:s.clip, a:Math.round(s.t*100)/100, b:b, tag:'good', note:'', job:X.j.id, v:X.v.v, shot:i + 1, at:s.at, ua:Math.round(s.t*100)/100, ub:b, uc:'', ts:Date.now(), sent:Date.now()}); }catch(e){} }
r137Fix = (function(base){ return function(id, X0){
  if(id==='spot'){ const X = X0 || (typeof r135Now==='function' ? r135Now() : null); if(X){ const sel = X0 ? arr(X0.sel) : r137Sel(X), on = sel.length && sel.every(function(i){ return r137V(X.j, X.v, true).some(function(m){ return m.shot===i + 1 && m.tag==='spot'; }); }); if(!on) sel.forEach(function(i){ r142Good(X, i); }); } }   // (the clip is remembered as good)
  return base.apply(this, arguments); }; })(r137Fix);
ACTIONS.r137Fix = function(el, e, id){ r137Fix(id); };

// ================= 2) Post: dates, grouped by client =================
function r142Made(j){ const v = r94Ver(j) || {}, t = j.doneAt || v.at || j.at || 0; return t ? fmtDateShort(todayStr(new Date(t))) : ''; }
function r142Plan(j){ const P = j.r130 || {}, w = P.when==='later' && P.date ? r130When(P) : 0; return w || 0; }
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r140-q') < 0) return h;
  const t = r124Tpl(h), rows = [].slice.call(t.content.querySelectorAll('.r140-q')); if(!rows.length) return h; const list = rows[0].parentNode, now = Date.now(), grouped = !ui.r125PC && r94Clients().length > 1;
  const L = rows.map(function(row){ const po = row.querySelector('[data-action="r94PostOpen"]'), j = po && r94Job(po.getAttribute('data-id')); return {row:row, j:j, po:po}; }).filter(function(x){ return x.j && x.row.parentNode===list; });
  L.forEach(function(x){ const j = x.j, w = r142Plan(j), late = w && w < now, sub = x.row.querySelector('.r94-qw > span'), made = r142Made(j);
    if(sub){ if(grouped){ const nm = r94CliName(j)+' · '; if(sub.firstChild && sub.firstChild.nodeType===3 && sub.firstChild.nodeValue.indexOf(nm)===0) sub.firstChild.nodeValue = sub.firstChild.nodeValue.slice(nm.length); }
      if(made){ const has = sub.querySelector('.r130-has'); if(has) sub.insertBefore(document.createTextNode('made '+made+' · '), has); else sub.appendChild(document.createTextNode(' · made '+made)); } }
    const pd = x.row.querySelector('.r140-pd') || x.po; pd.insertAdjacentHTML('beforebegin', '<button class="r142-dt'+(late ? ' is-late' : w ? ' is-set' : '')+'" data-action="r94PostOpen" data-id="'+j.id+'">'+(late ? escapeHtml(fmtDateShort(todayStr(new Date(w))))+' · late' : w ? escapeHtml(r130Day(w)) : 'No date')+'</button>'); });
  const key = function(x){ return grouped ? r94CliName(x.j).toLowerCase() : ''; };
  L.sort(function(a, b){ const ka = key(a), kb = key(b); if(ka!==kb) return ka < kb ? -1 : 1; const wa = r142Plan(a.j), wb = r142Plan(b.j); if(!!wa!==!!wb) return wa ? -1 : 1; if(wa && wb && wa!==wb) return wa - wb; return (b.j.doneAt || 0) - (a.j.doneAt || 0); });
  let last = null; L.forEach(function(x){ if(grouped){ const k = r94CliName(x.j); if(k!==last){ last = k; const n = L.filter(function(y){ return r94CliName(y.j)===k; }).length, hd = document.createElement('div'); hd.className = 'r142-gh'; hd.innerHTML = '<b>'+escapeHtml(k)+'</b><i>'+n+'</i>'; list.appendChild(hd); } } list.appendChild(x.row); });
  return t.innerHTML; }; })(r91ScheduleHtml);

// ================= 3) Algorithm: rules per client =================
function r142CliRules(cid){ return r93S().rules.filter(function(r){ return r.scope==='c:'+cid; }); }
r94AlgoHtml = (function(base){ return function(){ const tab = ui.r95Alg || 'always'; let h;
  if(tab==='clients'){ ui.r95Alg = 'lessons'; try{ h = base.apply(this, arguments); } finally { ui.r95Alg = 'clients'; } } else h = base.apply(this, arguments);
  if(typeof h!=='string') return h; const t = r124Tpl(h), seg = t.content.querySelector('.r95-algs'); if(!seg) return h; const ni = seg.querySelector('[data-id="niches"]'), n = r93S().rules.filter(function(r){ return /^c:/.test(String(r.scope)); }).length;
  if(ni && !seg.querySelector('[data-id="clients"]')) ni.insertAdjacentHTML('afterend', '<button class="'+(tab==='clients' ? 'is-on' : '')+'" data-action="r95Alg" data-id="clients">Clients'+(n ? ' <small>'+n+'</small>' : '')+'</button>');
  // (a client's rules used to hide at the bottom of Niches)
  if(tab==='niches'){ [].slice.call(t.content.querySelectorAll('.r94-book .r95-h3')).forEach(function(x){ if(x.textContent.trim()==='Clients') x.remove(); }); [].slice.call(t.content.querySelectorAll('.r94-book [data-r95-sec]')).forEach(function(s){ if(/^c:/.test(s.getAttribute('data-r95-sec'))){ const d = s.closest('details'); if(d) d.remove(); } }); }
  if(tab==='clients'){ const les = seg.querySelector('[data-id="lessons"]'); if(les) les.classList.remove('is-on'); let x = seg.nextSibling; while(x){ const nx = x.nextSibling; x.parentNode.removeChild(x); x = nx; }
    const L = r94Clients();
    seg.insertAdjacentHTML('afterend', L.length ? L.map(function(c){ const R = r142CliRules(c.id), k = 'c:'+c.id, nm = r126CliLabel(c);
      return '<details class="r94-sec r142-cs"'+(ui.r95Open===k || L.length===1 ? ' open' : '')+'><summary data-r95-sec="'+k+'">'+escapeHtml(nm)+(R.length ? ' <small>+'+R.length+'</small>' : '')+'</summary><div class="r94-md">'+R.map(r126RuleRow).join('')+
        '<div class="r142-add"><input class="input" data-r142r="'+c.id+'" maxlength="600" placeholder="A rule or note for '+escapeHtml(nm)+'"><button class="btn btn-sm btn-primary" data-action="r142Rule" data-id="'+c.id+'">Add</button></div></div></details>'; }).join('') : '<div class="r131-be">No clients yet.</div>'); }
  return t.innerHTML; }; })(r94AlgoHtml);
function r142AddRule(cid, text){ text = String(text || '').trim().slice(0, 600); if(!text || !r126Cli(cid)) return false; r93S().rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:text, scope:'c:'+cid, from:'Note'}); persist('business'); return true; }
ACTIONS.r142Rule = function(el, e, id){ const i = document.querySelector('[data-r142r="'+id+'"]'); if(!i) return; if(!r142AddRule(id, i.value)){ i.focus(); return; } ui.r95Open = 'c:'+id; playTick(); renderView(); setTimeout(function(){ const n = document.querySelector('[data-r142r="'+id+'"]'); if(n) n.focus(); }, 60); };
document.addEventListener('keydown', function(e){ const t = e.target; if(e.key==='Enter' && t && t.getAttribute && t.getAttribute('data-r142r')){ e.preventDefault(); ACTIONS.r142Rule(t, e, t.getAttribute('data-r142r')); } }, true);
// the Notes box (and the phone) can file a note under one client
r104Scopes = (function(base){ return function(sel){ return base.apply(this, arguments)+r94Clients().map(function(c){ return '<option value="c:'+c.id+'"'+(sel==='c:'+c.id ? ' selected' : '')+'>Only '+escapeHtml(r126CliLabel(c))+'</option>'; }).join(''); }; })(r104Scopes);
// the Script writer and the Copywriter follow a client's rules too
r132Prompt = (function(base){ return async function(q){ const p = await base.apply(this, arguments); if(!p || !q || typeof p.user!=='string') return p; let cid = '';
  if(q.kind==='scripts' || q.kind==='fscripts') cid = q.ref; else if(q.kind==='cap'){ const j = r94Job(q.ref); cid = j ? j.clientId : ''; } if(!cid) return p;
  const R = r142CliRules(cid).slice(0, 20); if(R.length) p.user += '\n\nHis rules and notes for this client (follow them):\n'+R.map(function(r){ return '- '+r.text; }).join('\n'); return p; }; })(r132Prompt);

// ================= 4) Their Instagram: their posts, and the ones they like most =================
function r142Fav(cid){ const K = r103Kit(cid); if(!K.igFav || typeof K.igFav!=='object') K.igFav = {}; return K.igFav; }
function r142Handle(cid){ const K = r103Kit(cid); return String((K.mt && K.mt.user) || apHandle(K.ig || '') || ''); }
function r142Busy(cid){ return !!((typeof R139==='object' && R139.prof && R139.prof[cid]) || (typeof R140==='object' && R140.read && R140.read[cid])); }
function r142IgTile(cid){ const P = r139S().prof[cid], h = r142Handle(cid), fav = Object.keys(r142Fav(cid)).length, busy = r142Busy(cid), n = P && P.at ? arr(P.posts).length : 0;
  return '<button class="r134-t is-vid r142-ig'+(busy ? ' is-busy' : '')+'" data-action="r142Ig" data-id="'+cid+'"><i>&#128248;</i><b>Their Instagram</b><span>'+escapeHtml(busy ? 'Reading their posts…' : h ? '@'+h+(n ? ' · '+n+' posts' : '') : 'Their own posts, and the ones they like most')+'</span><em>'+(fav ? fav+' they like most' : n ? 'Star the ones they like' : h ? 'Read it' : 'Add their @')+'</em></button>'; }
r134VidTile = (function(base){ return function(cid){ return base.apply(this, arguments)+r142IgTile(cid); }; })(r134VidTile);
function r142Posts(cid){ const P = r139S().prof[cid], F = r142Fav(cid), sort = ui.r142S || 'liked'; let L = P ? arr(P.posts).slice() : [];
  // (a favourite that fell out of the last read is still shown)
  Object.keys(F).forEach(function(id){ if(!L.some(function(p){ return p.id===id; })) L.push(Object.assign({id:id}, F[id])); });
  const num = function(p){ return Number(p.likes) || 0; };
  if(sort==='fav') L = L.filter(function(p){ return F[p.id]; }); if(sort==='new') L.sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); }); else L.sort(function(a, b){ return num(b) - num(a); });
  return L; }
function r142IgHtml(){
  const cid = ui.r142C, c = r126Cli(cid); if(!c) return asHead('&#128248;', 'Their Instagram'); const K = r103Kit(cid), P = r139S().prof[cid], F = r142Fav(cid), h = r142Handle(cid), busy = r142Busy(cid), meta = !!(K.mt && K.mt.ig), L = r142Posts(cid), sort = ui.r142S || 'liked', nf = Object.keys(F).length;
  const seg = '<div class="r139-af r142-sg">'+[['liked', 'Most liked'], ['new', 'Newest'], ['fav', 'They like'+(nf ? ' '+nf : '')]].map(function(s){ return '<button class="'+(sort===s[0] ? 'is-on' : '')+'" data-action="r142Sort" data-id="'+s[0]+'">'+s[1]+'</button>'; }).join('')+'</div>';
  const row = function(p){ const on = !!F[p.id], nums = [p.views!=null ? r136Num(p.views)+' views' : '', p.likes!=null ? r136Num(p.likes)+' likes' : '', p.comments ? p.comments+' comments' : ''].filter(Boolean).join(' · ');
    return '<div class="r142-p'+(on ? ' is-on' : '')+'">'+(p.thumb ? '<img alt="" loading="lazy" src="'+escapeHtml(p.thumb)+'" onerror="this.remove()">' : '<i></i>')+'<div><b>'+escapeHtml(String(p.cap || '').split('\n')[0].slice(0, 110) || 'No caption')+'</b><span>'+escapeHtml([p.date ? fmtDateShort(p.date) : '', nums, p.ours ? 'our video' : ''].filter(Boolean).join(' · '))+'</span></div>'+
      (p.link ? '<button class="r142-ln" data-action="r142Open" data-id="'+escapeHtml(p.id)+'" aria-label="Open on Instagram">&#8599;</button>' : '')+'<button class="r142-st" data-action="r142Star" data-id="'+escapeHtml(p.id)+'" aria-pressed="'+(on ? 'true' : 'false')+'" aria-label="They like this one">'+(on ? '&#9733;' : '&#9734;')+'</button></div>'; };
  return asHead('&#128248;', 'Their Instagram · '+escapeHtml(r126CliLabel(c)))+'<div class="r142-s">'+
    '<div class="r140-k">'+(meta ? '<div class="r142-h"><b>@'+escapeHtml(h)+'</b></div>' : '<input class="input" id="r142H" placeholder="@their_instagram" value="'+escapeHtml(h ? '@'+h : '')+'">')+'<button class="btn btn-primary" data-action="r142Read"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Reading…' : P && P.at ? 'Read again' : 'Read')+'</button></div>'+
    (P && P.err && !busy ? '<div class="r139-pe">'+escapeHtml(P.err)+'</div>' : '')+
    (L.length || sort==='fav' ? seg+(L.length ? '<div class="r142-l">'+L.slice(0, 80).map(row).join('')+'</div>' : '<div class="r131-be">Star the posts they like most.</div>') : '')+'</div>';
}
ACTIONS.r142Ig = function(el, e, id){ ui.r142C = id; ui.r142S = Object.keys(r142Fav(id)).length ? ui.r142S || 'liked' : 'liked'; addSheetOpen('r142Ig', r142IgHtml); };
ACTIONS.r142Sort = function(el, e, id){ ui.r142S = id; addSheetRefresh('r142Ig'); };
ACTIONS.r142Read = async function(){ const cid = ui.r142C, K = r103Kit(cid), i = document.getElementById('r142H'); if(i){ const h = apHandle(i.value); if(!h){ i.focus(); return; } if(h!==apHandle(K.ig || '')){ K.ig = h; persist('business'); } }
  const p = r139ProfRead(cid, true); addSheetRefresh('r142Ig'); try{ await p; }catch(e){} addSheetRefresh('r142Ig'); try{ renderView(); }catch(e){} };
ACTIONS.r142Star = function(el, e, id){ const cid = ui.r142C, F = r142Fav(cid), K = r103Kit(cid); if(F[id]) delete F[id]; else { const p = r142Posts(cid).find(function(x){ return x.id===id; }) || (arr((r139S().prof[cid] || {}).posts).find(function(x){ return x.id===id; })); if(!p) return; F[id] = {cap:String(p.cap || '').slice(0, 140), date:p.date || '', type:p.type || '', likes:p.likes, views:p.views, comments:p.comments, link:p.link || '', at:Date.now()}; }
  K.igFavAt = Date.now(); persist('business'); playTick(); addSheetRefresh('r142Ig'); try{ renderView(); }catch(x){} };
ACTIONS.r142Open = function(el, e, id){ const p = r142Posts(ui.r142C).find(function(x){ return x.id===id; }), A = r94App(); if(p && /^https:\/\/(www\.)?instagram\.com\//.test(p.link || '') && A && A.opOpen) A.opOpen({url:p.link}); };
// the Analyst weighs the ones they like most
function r142FavText(cid){ const F = r142Fav(cid), L = Object.keys(F).map(function(k){ return F[k]; }); if(!L.length) return '';
  return 'The posts on their Instagram that THEY like most (he starred them; some they made and posted themselves):\n'+L.slice(0, 20).map(function(p){ return '- '+[p.date, p.type].filter(Boolean).join(' ')+': '+[p.views!=null ? r136Num(p.views)+' views' : '', p.likes!=null ? r136Num(p.likes)+' likes' : ''].filter(Boolean).join(', ')+' · “'+String(p.cap || '').slice(0, 110).replace(/\s+/g, ' ')+'”'; }).join('\n')+
    '\nWeigh these heavily: this is their taste. Say what these have in common (the tone, the subject, how they open, how they look) and carry it into what we make next, even where the numbers are modest.'; }
r139ProfText = (function(base){ return function(cid){ const s = base.apply(this, arguments), f = r142FavText(cid); return f ? (s ? s+'\n\n' : '')+f : s; }; })(r139ProfText);
window.r139ProfText = r139ProfText;
r136Stale = (function(base){ return function(cid){ if(base.apply(this, arguments)) return true; try{ const at = r103Kit(cid).igFavAt || 0; if(!at || !r134VidJobs(cid).length) return false; const d = r134Docs(cid).find(function(x){ return x.kind==='videos'; }); return !!(d && at > (d.studyAt || 0)); }catch(e){ return false; } }; })(r136Stale);

// ---- the phone: notes can be filed under a client ----
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ if(o && Array.isArray(o.scopes)) o.scopes = o.scopes.filter(function(s){ return !/^c:/.test(s[0]); }).concat(r94Clients().map(function(c){ return ['c:'+c.id, 'Only '+r126CliLabel(c)]; })); }catch(e){} return o; }; })(r94PhoneEd);
window.r94PhoneEd = r94PhoneEd;
r72PhoneCall = (function(base){ return function(name, a){ if(name==='edNote' && a && /^c:/.test(String(a.scope || ''))){ r142AddRule(String(a.scope).slice(2), a.text); try{ renderView(); }catch(e){} return Promise.resolve(r94PhoneEd()); } return base.apply(this, arguments); }; })(r72PhoneCall);
window.r72PhoneCall = r72PhoneCall;
