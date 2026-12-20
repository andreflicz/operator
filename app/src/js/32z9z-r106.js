// ============ ROUND 106 ============
// An ad is one video with stages (Hooks → Offer → Body → CTA). The shoot screen in sections, with a quick way to the next
// video. Review is the video and a chat with Op, who remembers what you say and can link things. A client's folder is
// B-roll, Assets, Logo, Finished. Storage and a posting test. Quiet after a locked-in session's time is up; the
// SYSTEM strip says every XP you earn. The quick note keeps your last tag.
const R106 = {sto:null, stoBusy:'', zt:null, made:{}, mine:[], q:[], sys:0, xp:null, undo:0};

// ================= 1) ads: one video, in stages =================
const R106_ST = [['Hooks', /\bhooks?\b/i], ['Offer', /\boffers?\b/i], ['Body', /\b(body|bodies)\b/i], ['CTA', /\bctas?\b|\bcalls?[- ]to[- ]action\b/i]];
function r106StageOf(t){ let b = null; R106_ST.forEach(function(s){ const m = s[1].exec(t); if(m && (!b || m.index < b.at)) b = {n:s[0], at:m.index, len:m[0].length}; }); return b; }
function r106Order(L){ return L.sort(function(a, b){ return R106_ST.findIndex(function(s){ return s[0]===a.n; }) - R106_ST.findIndex(function(s){ return s[0]===b.n; }); }); }
// script lines written as "[Hooks] line" become stages
function r106FromScript(v){
  if(arr(v.stages).length || !arr(v.script).length) return false; let cur = null; const st = [], plain = [];
  v.script.forEach(function(l){ const m = /^\s*(?:\d+[.)]\s*)?\[([^\]]{2,24})\]\s*(.*)$/.exec(l), k = m && r106StageOf(m[1]); if(k){ cur = st.find(function(s){ return s.n===k.n; }); if(!cur) st.push(cur = {n:k.n, items:[]}); if(m[2].trim()) cur.items.push({t:m[2].trim(), done:false}); } else if(cur) cur.items.push({t:String(l).trim(), done:false}); else plain.push(l); });
  if(st.length < 2) return false; v.stages = r106Order(st.filter(function(s){ return s.items.length; })); v.script = plain.concat(r106Lines(v)); return true;
}
function r106Lines(v){ return [].concat.apply([], v.stages.map(function(s){ return s.items.map(function(x){ return x.t; }); })); }
// a doc that was read as "Hooks", "Offers", "Body", "CTAs" (four videos) becomes the one ad it is; every tick is kept
function r106Ads(G, s){
  let ch = false; if(!G || !Array.isArray(G.videos)) return false;
  G.videos.forEach(function(v){ if(r106FromScript(v)) ch = true; });
  const groups = {};
  G.videos.forEach(function(v){
    if(arr(v.stages).length || !/\bads?\b/i.test((v.section || '')+' '+(v.type || ''))) return; const k = r106StageOf(v.title || ''); if(!k) return;
    const pre = v.title.slice(0, k.at).replace(/[\s:–—\-|·(,]+$/, '').trim(), key = (v.section || '')+'|'+pre.toLowerCase(); (groups[key] = groups[key] || {pre:pre, L:[]}).L.push({v:v, n:k.n, rest:v.title.slice(k.at + k.len).replace(/^[\s:–—\-|·)#\d.]+/, '').trim()});
  });
  Object.keys(groups).forEach(function(key){
    const g = groups[key], names = g.L.map(function(x){ return x.n; }); if(names.filter(function(n, i){ return names.indexOf(n)===i; }).length < 2) return;
    const f = g.L[0].v, st = [], notes = [], all = g.L.every(function(x){ return x.v.rec; });
    g.L.forEach(function(x){
      let t = st.find(function(q){ return q.n===x.n; }); if(!t) st.push(t = {n:x.n, items:[]}); const v = x.v;
      let lines = arr(v.script).map(function(l){ return {t:String(l).replace(/^\d+[.)]\s*/, '').trim(), done:!!v.rec}; }).concat(arr(v.prompts).map(function(p){ return {t:p.t+(p.x ? ' · '+p.x : ''), done:!!(p.done || v.rec)}; })).filter(function(i){ return i.t; });
      if(!lines.length) lines = [{t:x.rest || v.goal || v.title, done:!!v.rec}]; t.items = t.items.concat(lines); if(v.notes) notes.push(x.n+': '+v.notes);
    });
    const pick = function(k){ const x = g.L.find(function(q){ return q.v[k]; }); return x ? x.v[k] : ''; }, rest = g.L.slice(1).map(function(x){ return x.v; });
    f.title = !g.pre || /^ads?$/i.test(g.pre) ? 'Ad' : g.pre; f.type = 'ad'; f.stages = r106Order(st); f.script = r106Lines(f); f.prompts = []; f.notes = notes.join('\n'); ['goal', 'on', 'len', 'ref', 'tell', 'before'].forEach(function(k){ f[k] = pick(k); });
    f.shots = [].concat.apply([], g.L.map(function(x){ return arr(x.v.shots); })); f.links = [].concat.apply([], g.L.map(function(x){ return arr(x.v.links); }));
    if(s){ const ids = rest.map(function(v){ return v.r90Id; }).filter(Boolean), mine = arr(s.videos).find(function(v){ return v.id===f.r90Id; }); s.videos = arr(s.videos).filter(function(v){ return ids.indexOf(v.id) < 0; }); if(mine){ mine.title = f.title; if(!all) mine.rec = null; } }
    f.rec = all; G.videos = G.videos.filter(function(v){ return rest.indexOf(v) < 0; }); ch = true;
  });
  return ch;
}
r99Norm = (function(base){ return function(){ const G = base.apply(this, arguments); r106Ads(G); return G; }; })(r99Norm);
r97Parse = (function(base){ return function(){ const G = base.apply(this, arguments); r106Ads(G); return G; }; })(r97Parse);
r97Text = (function(base){ return function(G){ const C = Object.assign({}, G, {videos:G.videos.map(function(v){ return arr(v.stages).length ? Object.assign({}, v, {script:[].concat.apply([], v.stages.map(function(s){ return s.items.map(function(x){ return '['+s.n+'] '+x.t; }); }))}) : v; })}); return base.call(this, C); }; })(r97Text);
r97Merge = (function(base){ return function(old, G){ const r = base.apply(this, arguments); if(!old) return r; const done = {}; arr(old.videos).forEach(function(v){ arr(v.stages).forEach(function(s){ s.items.forEach(function(x){ if(x.done) done[v.title+'|'+s.n+'|'+x.t] = 1; }); }); }); r.videos.forEach(function(v){ arr(v.stages).forEach(function(s){ s.items.forEach(function(x){ if(done[v.title+'|'+s.n+'|'+x.t]) x.done = true; }); }); }); return r; }; })(r97Merge);
// the teleprompter reads an ad stage by stage
r99TeleVid = (function(base){ return function(v){ return arr(v.stages).length ? v.stages.map(function(s){ return (v.title+': '+s.n).toUpperCase()+'\n\n'+s.items.map(function(x){ return x.t; }).join('\n\n'); }).join('\n\n\n') : base.apply(this, arguments); }; })(r99TeleVid);
// ticking one variation: sid|a|vid|stage|line
r97DoTick = (function(base){ return function(key){ const p = String(key).split('|'); if(p[1]!=='a') return base.apply(this, arguments); const s = r90Find(p[0]), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===p[2]; }), g = v && arr(v.stages)[Number(p[3])], x = g && g.items[Number(p[4])]; if(!x) return false; x.done = !x.done; persist('business'); return true; }; })(r97DoTick);
r90PhoneShoot = (function(base){ return function(s){ const o = base.apply(this, arguments); if(o && o.guide && s && s.guide) o.guide.videos.forEach(function(pv){ const v = s.guide.videos.find(function(x){ return x.id===pv.id; }); if(v && arr(v.stages).length) pv.stages = v.stages; }); return o; }; })(r90PhoneShoot);
setTimeout(function(){ let ch = false; r90Shoots().forEach(function(s){ try{ if(s.guide && r106Ads(s.guide, s)) ch = true; }catch(e){} }); if(ch){ persist('business'); try{ renderView(); }catch(e){} } }, 0);

// ================= 2) the shoot screen, in sections =================
function r106Sec(v){ return v.section || 'Videos'; }
function r106Sel(s){ const V = s.guide.videos; return V.find(function(v){ return v.id===R98.v[s.id]; }) || V.find(function(v){ return !v.rec; }) || V[0] || null; }
// videos in the order the sections show them
function r106Secs(G){ const L = []; G.videos.forEach(function(v){ const k = r106Sec(v); let x = L.find(function(q){ return q.k===k; }); if(!x) L.push(x = {k:k, v:[]}); x.v.push(v); }); return L; }
r97Html = (function(base){
  return function(){
    const s = r97Shoot(), h = base.apply(this, arguments); if(!s || !s.guide) return h;
    const G = s.guide, tpl = document.createElement('template'); tpl.innerHTML = h; const R = tpl.content, g = R.querySelector('.r98-g'), list = R.querySelector('.r98-vl'), det = R.querySelector('.r98-vd'), ls = R.querySelector('.r98-ls'); if(!g || !list) return h;
    const secs = r106Secs(G), sel = r106Sel(s), tabs = ls ? Array.from(ls.querySelectorAll('.r98-lt button')) : [], inList = !!(ls && tabs.length && (R106.list===s.id || !sel));
    const bar = document.createElement('div'); bar.className = 'r106-tabs';
    bar.innerHTML = secs.map(function(x){ return '<button class="'+(!inList && sel && r106Sec(sel)===x.k ? 'is-on' : '')+'" data-action="r106Sec" data-id="'+escapeHtml(s.id+'|'+x.k)+'">'+escapeHtml(x.k)+' <small>'+x.v.filter(function(v){ return v.rec; }).length+'/'+x.v.length+'</small></button>'; }).join('')+(secs.length && tabs.length ? '<i></i>' : '');
    tabs.forEach(function(b){ if(!inList) b.classList.remove('is-on'); bar.appendChild(b); });
    g.parentNode.insertBefore(bar, g);
    if(inList){ const lt = ls.querySelector('.r98-lt'); if(lt) lt.remove(); g.innerHTML = ''; g.classList.add('r106-one'); g.appendChild(ls); return tpl.innerHTML; }
    if(ls) ls.remove();
    const cur = secs.find(function(x){ return sel && x.k===r106Sec(sel); });
    if(cur) list.innerHTML = cur.v.map(function(v, i){ return '<button class="r98-vr'+(v===sel ? ' is-on' : '')+(v.rec ? ' is-rec' : '')+'" data-action="r98V" data-id="'+s.id+'|'+v.id+'"><em>'+(v.rec ? '&#10003;' : i + 1)+'</em><div><b>'+escapeHtml(v.title)+'</b><span>'+escapeHtml([String(v.type || '').toLowerCase()===v.title.toLowerCase() ? '' : v.type, v.len].filter(Boolean).join(' · '))+'</span></div></button>'; }).join('');
    if(det && cur){
      const em = det.querySelector('.r98-vh > em'), rec = det.querySelector('.r98-vh .r97-rec'); if(em) em.textContent = cur.v.indexOf(sel) + 1;
      if(rec && G.videos.length > 1) rec.insertAdjacentHTML('beforebegin', '<div class="r106-nv"><button data-action="r106Go" data-id="-1" aria-label="Previous video" title="Previous (←)">&#8249;</button><button data-action="r106Go" data-id="1" aria-label="Next video" title="Next (→)">&#8250;</button></div>');
      if(arr(sel.stages).length){
        const st = sel.stages.map(function(x, i){ return '<div class="r98-h">'+escapeHtml(x.n)+' <small>'+x.items.filter(function(q){ return q.done; }).length+'/'+x.items.length+'</small></div><div class="r98-cl">'+x.items.map(function(q, k){ return '<div class="r97-li'+(q.done ? ' is-done' : '')+'">'+r97Tick(s.id+'|a|'+sel.id+'|'+i+'|'+k, q.done)+'<span>'+escapeHtml(q.t)+'</span></div>'; }).join('')+'</div>'; }).join('');
        const sc = det.querySelector('.r97-sc'); if(sc){ const hd = sc.previousElementSibling; sc.insertAdjacentHTML('afterend', st); if(hd && hd.classList.contains('r98-h')) hd.remove(); sc.remove(); } else det.insertAdjacentHTML('beforeend', st);
      }
    }
    return tpl.innerHTML;
  };
})(r97Html);
ACTIONS.r106Sec = function(el, e, id){ const i = String(id).indexOf('|'), s = r90Find(String(id).slice(0, i)), k = String(id).slice(i + 1); if(!s || !s.guide) return; const x = r106Secs(s.guide).find(function(q){ return q.k===k; }); if(!x) return; R106.list = null; R98.v[s.id] = (x.v.find(function(v){ return !v.rec; }) || x.v[0]).id; renderView(); };
ACTIONS.r98L = (function(base){ return function(){ const s = r97Shoot(); R106.list = s ? s.id : null; return base.apply(this, arguments); }; })(ACTIONS.r98L);
ACTIONS.r106Go = function(el, e, d){ const s = r97Shoot(); if(!s || !s.guide) return; const L = [].concat.apply([], r106Secs(s.guide).map(function(x){ return x.v; })), sel = r106Sel(s); if(L.length < 2) return; R98.v[s.id] = L[(L.indexOf(sel) + Number(d) + L.length) % L.length].id; R106.list = null; renderView(); };
document.addEventListener('keydown', function(e){ if((e.key!=='ArrowRight' && e.key!=='ArrowLeft') || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || ui.view!=='content' || r95cTab()!=='shoot' || /^(input|textarea|select|video)$/i.test(e.target && e.target.tagName || '') || document.querySelector('.overlay:not(.hidden), .as-ov:not(.hidden)') || !document.querySelector('.r106-nv')) return; e.preventDefault(); ACTIONS.r106Go(null, null, e.key==='ArrowRight' ? 1 : -1); });

// ================= 3) the phone: what did you just record? =================
R90_KINDS.splice(R90_KINDS.length - 1, 0, ['moment', 'Moment / story', '✨']);
const R106_KINDS = ['walk', 'qa', 'moment', 'other'];
r90PhoneHub = (function(base){ return function(){ const o = base.apply(this, arguments); if(o && Array.isArray(o.kinds)) o.kinds = R106_KINDS.map(function(id){ const k = r90Kind(id); return {id:k[0], label:k[1], icon:k[2]}; }); return o; }; })(r90PhoneHub);

// ================= 4) past the time you set: nothing happens =================
// (startFocusTicker checks completeFired, so it's already marked; the popup stays shut even if something opens it)
setInterval(function(){ const as = state && state.focus && state.focus.activeSession; if(as && as.plannedMinutes && !as.completeFired) as.completeFired = true; }, 500);
startFocus = (function(base){ return function(){ const r = base.apply(this, arguments), as = state.focus.activeSession; if(as) as.completeFired = true; return r; }; })(startFocus);
openTimesUpModal = function(){};
r56AwayAsk = (function(base){ return function(){ const as = state.focus && state.focus.activeSession; if(as && as.plannedMinutes && Date.now() - as.startedAt >= as.plannedMinutes*60000) return; return base.apply(this, arguments); }; })(r56AwayAsk);

// ================= 5) the SYSTEM strip =================
// one after another (they used to cut each other off), up long enough to read
function r106Sys(html){ if(R106.q.length > 5) R106.q.shift(); R106.q.push(html); if(!R106.sys) r106SysNext(); }
function r106SysNext(){
  const h = R106.q.shift(); if(!h){ R106.sys = 0; return; }
  let t = document.getElementById('sysToast'); if(!t){ t = document.createElement('div'); t.id = 'sysToast'; t.className = 'sys-toast'; document.body.appendChild(t); }
  t.innerHTML = h; t.classList.remove('is-in'); void t.offsetWidth; t.classList.add('is-in'); try{ sysSound('gain'); }catch(e){}
  R106.sys = setTimeout(function(){ t.classList.remove('is-in'); R106.sys = setTimeout(r106SysNext, 350); }, R106.q.length > 1 ? 2400 : 4600);
}
xpToast = function(gained, why){ if(!(gained > 0)) return; R106.told = Date.now(); r106Sys('<span>[ SYSTEM ]</span> '+escapeHtml(why)+' <b>+'+Number(gained).toLocaleString()+' XP</b>'); };
sysNote = function(msg){ r106Sys('<span>[ SYSTEM ]</span> '+escapeHtml(msg)); };
xpSystemShow = (function(base){ return function(){ R106.told = Date.now(); return base.apply(this, arguments); }; })(xpSystemShow);
// everything that pays XP says so, not only tasks and sessions: today's list is compared with a moment ago
function r106XpLook(){
  if(!state || !state.profile || document.hidden) return; const x = xpSummary(), day = todayStr(), now = {}; arr(x.today).forEach(function(i){ const k = i.a+'|'+i.k; now[k] = {xp:(now[k] ? now[k].xp : 0) + Number(i.xp || 0), why:i.why}; });
  const was = R106.xp; R106.xp = {day:day, at:now, s:arr(state.focus.sessions).length, d:state.tasks.items.filter(function(t){ return t.status==='done'; }).length}; if(!was || was.day!==day) return;
  if(Date.now() - (R106.told || 0) < 4000 || R106.xp.s!==was.s || R106.xp.d!==was.d || state.focus.activeSession && /deep|focus/.test(Object.keys(now).join())) return; // (the session window and "Task complete" cover those)
  Object.keys(now).forEach(function(k){ const g = Math.round(now[k].xp - (was.at[k] ? was.at[k].xp : 0)); if(g > 0) xpToast(g, String(now[k].why || 'Progress')+'.'); });
}
setInterval(function(){ try{ r106XpLook(); }catch(e){} }, 3000);

// ================= 6) the quick note keeps the last tag =================
function r106Tag(id){ return id && journalTypes().some(function(t){ return t.id===id; }) ? id : null; }
addJournalEntry = (function(base){ return function(){ const n = state.journal.entries.length, m = ui.selectedMood, r = base.apply(this, arguments); if(state.journal.entries.length > n){ state.profile.qjTag = m || null; persist('profile'); ui.selectedMood = r106Tag(m); renderView(); } return r; }; })(addJournalEntry);
openQuickJournalModal = (function(base){ return function(){ if(!ui.selectedMood) ui.selectedMood = r106Tag(state.profile.qjTag); return base.apply(this, arguments); }; })(openQuickJournalModal);

// ================= 7) a client's folder: B-roll, Assets, Logo, Finished =================
function r106Cid(d){ const K = r94S().r103Kits || {}; return Object.keys(K).find(function(k){ return K[k] && K[k].dir===d; }) || ''; }
r105Tiles = function(d){
  const i = R105.info[d], cid = r106Cid(d), K = r103Kit(cid==='me' ? '' : cid), t = function(s, n){ return '<button data-action="r105Open" data-id="'+encodeURIComponent(d+'/'+s)+'"><b>'+(i ? (i.ok ? n || 0 : '–') : '…')+'</b><span>'+s+'</span></button>'; };
  return t('B-roll', i && i.broll)+t('Assets', i && i.assets)+'<button data-action="r106Logo" data-id="'+escapeHtml(cid)+'"><b>'+(K.logo ? '&#10003;' : '+')+'</b><span>Logo</span></button>'+t('Finished', i && i.finished);
};
ACTIONS.r106Logo = async function(el, e, id){ const A = r94App(), cid = id==='me' ? '' : id, K = r103Kit(cid); if(!A) return; let f = await A.edPickImg(); f = f && (f.path || f); if(!f || typeof f!=='string') return; K.logo = f; persist('business'); if(K.dir) try{ await r105Make([cid]); }catch(x){} R105.info = {}; renderView(); };
r103KitHtml = function(j){
  if(!r105App()) return ''; const K = r103Kit(j.clientId), me = r94CliName(j)==='Me'; if(K.dir) r105Look([K.dir]); const i = K.dir && R105.info[K.dir];
  const top = K.dir ? '<div class="r105-t">'+r105Tiles(K.dir)+'</div>'+(i && !i.ok ? '<div class="r98-none">The drive isn’t plugged in.</div>' : '') : r105S().root ? '<button class="btn btn-sm" data-action="r105One" data-id="'+escapeHtml(j.clientId || '')+'">Make the folder</button>' : '<button class="btn btn-sm" data-action="r105Root">Pick where client folders live</button>';
  const more = K.broll.map(function(f){ return '<div class="r103-f"><span title="'+escapeHtml(f)+'">'+escapeHtml(f.split('/').filter(Boolean).pop())+'</span><button class="r90-x" data-action="r103Del" data-id="broll|'+encodeURIComponent(f)+'" aria-label="Remove">&times;</button></div>'; }).join('');
  return '<section class="r94-c r103-kit"><div class="r94-sh"><h3>'+(me ? 'Your' : escapeHtml(r94CliName(j))+'’s')+' folder</h3></div>'+top+more+'</section>';
};
// folders made before there was a Finished get one; nothing else in them is touched
afterRenderHooks.push(function(){ if(ui.view!=='content' || !r105App() || !r105S().root) return; Object.keys(R105.info).forEach(function(d){ const i = R105.info[d]; if(!i || !i.ok || !i.need || R106.made[d] || !r105In(d, r105S().root)) return; R106.made[d] = 1; const cut = d.lastIndexOf('/'); r105App().clMake({root:d.slice(0, cut), clients:[{id:r106Cid(d), name:d.slice(cut + 1)}]}).then(function(r){ if(r && r.ok && r.clients[0] && r.clients[0].dir===d){ R105.info[d] = r.clients[0]; renderView(); } }).catch(function(){}); }); });
// Done: the video goes into Finished
r94DoApprove = (function(base){ return function(j){ const r = base.apply(this, arguments), A = r105App(), K = r103Kit(j.clientId), v = r94Ver(j); if(A && A.clFinish && K.dir && v && v.video) A.clFinish({dir:K.dir, file:v.video, name:j.title || 'Edit'}).then(function(x){ if(x && x.ok){ j.finished = x.path; delete R105.info[K.dir]; persist('business'); } else showToast('Couldn’t copy it into Finished: '+((x && x.error) || 'unknown')+'.', {icon:'&#128193;', duration:7000}); }).catch(function(){}); return r; }; })(r94DoApprove);

// ================= 8) free video from the sites that don't allow apps: he downloads it in Chrome, Op uses it =================
const R106_DL = /^\/Users\/[^/]+\/Downloads\/(pexels-|mixkit-|\d{4,}-(uhd|hd|sd)_|\d{3,}-\d{6,}_(tiny|small|medium|large))[^/]*\.(mp4|mov)$/i;
const R106_SITES = {pexels:['Pexels', 'https://www.pexels.com/search/videos/'], pixabay:['Pixabay', 'https://pixabay.com/videos/search/'], mixkit:['Mixkit', 'https://mixkit.co/free-stock-video/']};
r102Ok = (function(base){ return function(j, f){ return base.apply(this, arguments) || R106_DL.test(String(f || '')); }; })(r102Ok);
r95Tool = (function(base){
  return async function(j, name, x, ctx){
    const r = await base.apply(this, arguments), A = r105App(); if(name!=='files' || !x || x.action!=='broll' || !A || !A.stMine) return r;
    try{ const L = arr(await A.stMine()); if(L.length) r.push({type:'text', text:'Free stock '+r95Name()+' downloaded themselves (use one only where it really fits; licences allow ads): '+JSON.stringify(L.slice(0, 25))}); }catch(e){}
    return r;
  };
})(r95Tool);
ACTIONS.r106Site = function(el, e, id){ const A = r105App(), i = document.getElementById('r106Q'), q = String(i && i.value || '').trim().toLowerCase(), S = R106_SITES[id]; if(!A || !S || !A.opOpen) return; if(!q){ i && i.focus(); return; } const w = id==='mixkit' ? q.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : encodeURIComponent(q); A.opOpen({url:S[1]+w+'/'}); };
r98AssetsHtml = (function(base){
  return function(){
    const A = r105App(), h = base.apply(this, arguments); if(!A) return h; if(A.stMine && !R106.mineAt){ R106.mineAt = 1; A.stMine().then(function(L){ R106.mine = arr(L); renderView(); }).catch(function(){}); }
    const st = '<section class="r94-c r98-ac r106-st"><div class="r98-ah"><i>&#127758;</i><h3>Free stock</h3></div><input class="input" id="r106Q" placeholder="Kitchen remodel, flowers, street…"><div class="r106-s3">'+Object.keys(R106_SITES).map(function(k){ return '<button class="btn btn-sm" data-action="r106Site" data-id="'+k+'">'+R106_SITES[k][0]+'</button>'; }).join('')+'</div><div class="r98-ar"><div><b>Downloaded by you</b><span>From your Downloads folder</span></div><em>'+R106.mine.length+'</em></div><div class="r98-ar"><div><b>Openverse & Wikimedia</b><span>Op searches these himself</span></div><em>On</em></div></section>';
    return h.replace(/<section class="r94-c r98-ac"><div class="r98-ah"><i>&#127758;<\/i><h3>Free stock<\/h3>[\s\S]*?<\/section>/, function(){ return st; });
  };
})(r98AssetsHtml);
afterRenderHooks.push(function(){ if(ui.view!=='content' || ui.ctTab!=='assets') R106.mineAt = 0; });

// ================= 9) Make: no "Shoot doc + Clips" card; one line, only while there's something to say =================
r102Bar = (function(base){ return function(j){ const n = r102On(j).length, quiet = !R102.err[j.id] && (!r102HasDoc(j) || !n || r102Done(j)===n); const h = base.apply(this, arguments); return quiet ? '<section class="r102-ses r106-nil" data-r102="'+j.id+'"></section>' : h.replace('r94-c r102-ses', 'r94-c r102-ses r106-ln').replace(/<div class="r102-ss">[\s\S]*?<\/div><\/div><\/div><\/div>/, ''); }; })(r102Bar);
r94MakeHtml = (function(base){ return function(){ const j = r94S().mk, h = base.apply(this, arguments), b = r102Bar(j); return h.indexOf(b)===0 ? h.slice(b.length).replace(/<button class="btn btn-primary r94-make"/, function(m){ return b+m; }) : h; }; })(r94MakeHtml);

// ================= 10) Review: the video and a chat =================
r104NoteHtml = (function(base){ return function(k){ return k==='rev' ? '' : base.apply(this, arguments); }; })(r104NoteHtml);
r94ReviewHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments), tpl = document.createElement('template'); tpl.innerHTML = h; const op = tpl.content.querySelector('.r94-op'); if(!op) return h;
    op.classList.add('r106-ch'); const t = op.querySelector('.r94-sh h3'), nt = op.querySelector('.r94-nt'), ms = op.querySelector('.r94-msgs'); if(t) t.textContent = 'Op'; tpl.content.querySelectorAll('.r94-ra .btn-ghost').forEach(function(b){ if(b.textContent==='Show in Finder') b.textContent = 'Finder'; if(b.textContent==='Open the video') b.textContent = 'Open'; });
    const hint = ms && ms.querySelector('.r94-hint'); if(hint) hint.remove();
    if(nt && ms){ if(nt.children.length){ const d = document.createElement('div'); d.className = 'r94-m is-op'; d.innerHTML = '<div class="r106-nt">'+nt.innerHTML+'</div>'; ms.insertBefore(d, ms.firstChild); } nt.remove(); }
    return tpl.innerHTML;
  };
})(r94ReviewHtml);
// what you say about an edit goes into the Algorithm by itself; Undo if he got it wrong
function r106Save(r, from){ const S = r93S(); r.text = String(r.text || '').trim().slice(0, 600); if(!r.text) return false; if(!S.rules.some(function(x){ return x.text===r.text && x.scope===r.scope; })) S.rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:r.text, scope:r.scope || 'general', from:String(from || '').slice(0, 600)}); return true; }
r94Push = (function(base){ return function(j, who, text, x){ const r = base.apply(this, arguments); if(x && x.rule && x.rule.state==='ask'){ const m = j.chat[j.chat.length - 1]; if(m && m.rule && r106Save(m.rule, m.rule.from)) m.rule.state = 'ok'; } return r; }; })(r94Push);
r94ChatHtml = (function(base){ return function(j){ const L = arr(j.chat), from = Math.max(0, L.length - 30), ids = []; L.forEach(function(m, i){ if(i >= from && m.rule && m.rule.state==='ok') ids.push(i); }); return base.apply(this, arguments).replace(/<em>&#10003; In the algorithm<\/em>/g, function(m){ const i = ids.shift(); return '<em>&#10003; In the Algorithm</em>'+(i===undefined ? '' : '<button class="r94-lnk" data-action="r106Undo" data-id="'+j.id+'|'+i+'">Undo</button>'); }); }; })(r94ChatHtml);
ACTIONS.r106Undo = function(el, e, id){ const p = String(id).split('|'), j = r94Job(p[0]), m = j && j.chat[Number(p[1])]; if(!m || !m.rule) return; const S = r93S(); S.rules = S.rules.filter(function(r){ return !(r.text===m.rule.text && r.scope===m.rule.scope); }); m.rule.state = 'no'; persist('business'); renderView(); };
// the Teach chat works the same way
r98TeachSend = (function(base){ return async function(){ const r = await base.apply(this, arguments), T = r98T(), m = T.chat[T.chat.length - 1]; let n = 0; if(m && m.who==='op') arr(m.rules).forEach(function(x){ if(x.state==='ask' && r106Save(x, 'Teach chat')){ x.state = 'ok'; n++; } }); if(n){ persist('business'); renderView(); } return r; }; })(r98TeachSend);

// ---- what Op remembers, and linking things ----
function r106Mem(){ const S = r94S(); S.r106Mem = arr(S.r106Mem); return S.r106Mem; }
function r106MemTxt(cid){ const L = r106Mem().filter(function(m){ return !m.cid || cid===undefined || m.cid===cid; }); return L.length ? L.slice(0, 80).map(function(m){ return '- '+(m.cid ? '['+r90CliName(m.cid)+'] ' : '')+m.text; }).join('\n') : ''; }
const R106_AS = {broll:'B-roll', assets:'assets', gfx:'graphics', logo:'logo', reference:'videos to match', music:'music', sfx:'sound effects', lut:'LUTs', font:'fonts', song:'the song'};
const R106_VID = /\.(mp4|mov|m4v|mxf)$/i, R106_PIC = /\.(png|jpe?g|webp)$/i, R106_AUD = /\.(wav|mp3|aiff?|m4a|flac)$/i;
async function r106Link(j, a){
  const A = r94App(), as = R106_AS[a.as] ? a.as : 'broll', q = String(a.path || a.query || '').trim(); if(!A || !A.clFind || !q) return 'I need the name or the path of what to link.';
  const c = a.client ? arr(state.business.clients).find(function(c){ const n = String(c.business || c.name || '').toLowerCase(), k = String(a.client).toLowerCase(); return n && (n===k || n.indexOf(k) >= 0 || k.indexOf(n) >= 0); }) : null; if(a.client && !c && !/^me$/i.test(a.client)) return 'I don’t see a client called “'+a.client+'”.';
  const cid = a.client ? (c ? c.id : '') : j.clientId || '', K = r103Kit(cid), fit = function(x){ return as==='logo' ? !x.dir && R106_PIC.test(x.path) : as==='reference' ? !x.dir && R106_VID.test(x.path) : as==='song' ? !x.dir && R106_AUD.test(x.path) : x.dir; };
  const L = arr(await A.clFind({query:q})).filter(fit), ex = L.filter(function(x){ return x.exact; }), x = L.length===1 ? L[0] : ex.length===1 ? ex[0] : null;
  if(!L.length) return 'I couldn’t find “'+q+'”'+(/^(logo|reference|song)$/.test(as) ? '' : ' as a folder')+'. Is the drive plugged in?';
  if(!x) return 'I found a few. Which one?\n'+L.slice(0, 6).map(function(f, i){ return (i + 1)+'. '+f.path.replace(/^\/Volumes\//, ''); }).join('\n');
  const f = x.path, add = function(O, k){ if(O[k].indexOf(f) < 0) O[k].push(f); };
  if(as==='logo') K.logo = f; else if(as==='broll') add(K, 'broll'); else if(as==='reference') add(K, 'refs'); else if(as==='song'){ j.song = {path:f, name:f.split('/').pop()}; } else { const S = r98A(), k = as==='assets' ? 'gfx' : as; add(S, k); if(k==='sfx' || k==='music') r98SyncAudio(); if(k==='font'){ R105.fonts = null; R105.fontN = 0; } if(k==='music') R105.songs = null; }
  return '🔗 Linked '+f.replace(/^\/Volumes\//, '')+' as '+(/^(broll|logo|reference)$/.test(as) ? (cid ? r90CliName(cid)+'’s ' : 'your ') : '')+R106_AS[as]+'.';
}
function r106Unlink(j, a){ const q = String(a.path || a.query || '').toLowerCase().trim(); if(!q) return ''; let n = 0; const out = function(O, k){ const b = O[k].length; O[k] = O[k].filter(function(f){ return f.toLowerCase().indexOf(q) < 0; }); n += b - O[k].length; }, K = r103Kit(j.clientId), S = r98A(); ['broll', 'refs'].forEach(function(k){ out(K, k); }); Object.keys(S).forEach(function(k){ if(Array.isArray(S[k])) out(S, k); }); if(n) r98SyncAudio(); return n ? 'Unlinked.' : 'Nothing linked by that name.'; }
// his actions that the chat didn't know before: link, unlink, remember, forget, and more than one rule at a time
async function r106Acts(j, J){
  const keep = [], say = []; let ruled = false;
  for(const a of arr(J.actions)){
    if(!a || !a.do) continue;
    if(a.do==='link'){ try{ say.push(await r106Link(j, a)); }catch(e){ say.push('Couldn’t link that: '+String(e && e.message || e).slice(0, 120)); } }
    else if(a.do==='unlink') say.push(r106Unlink(j, a));
    else if(a.do==='remember' && a.text){ const t = String(a.text).trim().slice(0, 400), me = !a.about || /^(all|general|everyone)$/i.test(a.about), c = me ? null : /^this$/i.test(a.about) ? r90Cli(j.clientId) : arr(state.business.clients).find(function(c){ return String(c.business || c.name || '').toLowerCase().indexOf(String(a.about).toLowerCase()) >= 0; }); if(!r106Mem().some(function(m){ return m.text===t; })) r106Mem().unshift({id:uid(), text:t, cid:c ? c.id : '', date:todayStr()}); say.push('🧠 I’ll remember that.'); }
    else if(a.do==='forget' && a.text){ const q = String(a.text).toLowerCase(), S = r94S(), b = r106Mem().length; S.r106Mem = r106Mem().filter(function(m){ return m.text.toLowerCase().indexOf(q) < 0; }); say.push(S.r106Mem.length < b ? 'Forgotten.' : 'I didn’t have that written down.'); }
    else if(a.do==='rule' && ruled && a.text){ const r = {text:a.text, scope:R93_NICHES.some(function(n){ return n[0]===a.scope; }) ? a.scope : 'general'}; if(r106Save(r, 'Review chat')) say.push('🧠 Also in the Algorithm: '+r.text); }
    else { if(a.do==='rule') ruled = true; keep.push(a); }
  }
  persist('business'); J.actions = keep; if(say.filter(Boolean).length) J.reply = [String(J.reply || '').trim(), say.filter(Boolean).join('\n')].filter(Boolean).join('\n\n'); return J;
}
aiCall = (function(base){
  return async function(req){
    const sys = req && typeof req.system==='string' ? req.system : '', chat = sys.indexOf('You are Op, the AI editor inside')===0; if(!chat && sys.indexOf('You are Op, the AI video editor inside')!==0) return base.apply(this, arguments);
    const mem = r106MemTxt(), q = Object.assign({}, req, {system:sys+(mem ? '\n\n# What you remember\n'+mem : '')}), res = await base.call(this, q); if(!chat || !res || !res.ok) return res;
    const m = /"id":"([^"]+)"/.exec(String(req.messages && req.messages[0] && req.messages[0].content || '')), j = m && r94Job(m[1]), b = arr(res.j && res.j.content).filter(function(x){ return x.type==='text'; }), t = b.map(function(x){ return x.text; }).join('\n'), k = t.match(/\{[\s\S]*\}/); let J = null; try{ J = k && JSON.parse(k[0]); }catch(e){}
    if(!j || !J || !arr(J.actions).some(function(a){ return a && /^(link|unlink|remember|forget|rule)$/.test(a.do); })) return res;
    return Object.assign({}, res, {j:Object.assign({}, res.j, {content:[{type:'text', text:JSON.stringify(await r106Acts(j, J))}]})});
  };
})(aiCall);
r94ChatSys = (function(base){
  return function(){
    return base.apply(this, arguments).replace(/Rules: propose a rule only when[\s\S]*?He confirms it with a button\.\n/, 'Rules: this chat is how the Algorithm learns. Whatever he says about how a video should look, sound, pace or be written is saved as a rule right away, with no button and no “should I save that?”. Write each one exactly, with numbers where he gave them, and say where it applies (every video or one niche). Only ask when you truly can’t tell what he means. More than one lesson: more than one rule action.\n')
      .replace(/A note about this video only \(“the hook is slow”\) is a redo, not a rule\. /, 'When he says what’s off in a finished edit, do both: "redo" with the fix, and "rule" with the general lesson behind it. Skip the rule only for a one-off (a wrong name, swap this clip). ')+
      '\nLinking and memory, like Claude Code:\n{"do":"link","query":"folder or file name","path":"or the full path","as":"broll|assets|gfx|logo|reference|music|sfx|lut|font|song","client":"only if it isn’t this video’s client"}  — finds it on his Mac and drives and links it for good. If he picks from your list, send that full path (put /Volumes/ back in front)\n{"do":"unlink","query":"name"}\n{"do":"remember","text":"the fact","about":"this|client name|general"}  — facts that aren’t editing rules: who people are, what a client likes, how he works. Use it whenever he says remember, or tells you something worth keeping\n{"do":"forget","text":"words from it"}';
  };
})(r94ChatSys);
r95AgentSys = (function(base){ return function(j){ const m = r106MemTxt(j.clientId || ''), K = r103Kit(j.clientId), i = K.dir && R105.info[K.dir], L = arr(i && i.last); return base.apply(this, arguments).replace('(B-roll, Assets, Graphics)', '(B-roll, Assets, Graphics, Finished)')+(L.length ? '\n- Finished videos of theirs, the newest first. Look at one (sheet) and keep the same look: '+L.join('; ') : '')+(m ? '\n\n# What you remember\n'+m : ''); }; })(r95AgentSys);
// Algorithm: what he remembers, with a way to take something out
r94AlgoHtml = (function(base){ return function(){ const h = base.apply(this, arguments), M = r106Mem(); if(!M.length) return h; return h.replace(/^(<div class="r94-algo[^"]*"><div class="r94-col">)/, function(m){ return m+'<section class="r94-c r106-mm"><div class="r94-sh"><h3>Op remembers</h3></div>'+M.map(function(x){ return '<div class="r103-f"><span>'+(x.cid ? '<b>'+escapeHtml(r90CliName(x.cid))+'</b> ' : '')+escapeHtml(x.text)+'</span><button class="r90-x" data-action="r106Forget" data-id="'+x.id+'" aria-label="Forget">&times;</button></div>'; }).join('')+'</section>'; }); }; })(r94AlgoHtml);
ACTIONS.r106Forget = function(el, e, id){ const S = r94S(); S.r106Mem = r106Mem().filter(function(m){ return m.id!==id; }); persist('business'); renderView(); };

// ================= 11) Settings → Your data: what the AI edits take up =================
function r106Gb(n){ n = Number(n) || 0; return n >= 1e9 ? (n/1e9).toFixed(n >= 1e10 ? 0 : 1)+' GB' : n >= 1e6 ? Math.round(n/1e6)+' MB' : n ? '1 MB' : '0 MB'; }
// the versions that stay: the latest of every video, and anything that's waiting to be posted
function r106Keep(){ const L = []; r94S().jobs.forEach(function(j){ const v = r94Ver(j); if(v) L.push(v.video, v.xml); if(['queued', 'planning', 'rendering', 'waiting'].indexOf(j.status) >= 0) arr(j.versions).forEach(function(x){ L.push(x.video, x.xml); }); }); arr(r91S().posts).forEach(function(p){ if(p.status!=='posted') L.push(p.file); }); return L.filter(Boolean); }
function r106StoLoad(){ const A = r94App(); if(!A || !A.edStorage || R106.stoAsk) return; R106.stoAsk = 1; A.edStorage({keep:r106Keep()}).then(function(r){ R106.sto = r; renderView(); }).catch(function(){ R106.sto = {ok:false}; renderView(); }); }
function r106StoHtml(){
  const A = r94App(); if(!A || !A.edStorage) return ''; r106StoLoad(); const S = R106.sto, row = function(t, n, k, b){ return '<div class="r98-ar"><div><b>'+t+'</b></div><em>'+n+'</em>'+(k ? '<button class="btn btn-sm" data-action="r106Clear" data-id="'+k+'"'+(b || R106.stoBusy ? ' disabled' : '')+'>'+(R106.stoBusy===k ? 'Clearing…' : 'Clear')+'</button>' : '')+'</div>'; };
  return '<div class="section r106-sto"><div class="section-title">AI edits</div>'+row('All AI edits', S ? r106Gb(S.edits) : '…')+row('Older versions', S ? r106Gb(S.old) : '…', 'old', !S || !S.oldN)+row('Cache', S ? r106Gb(S.cache) : '…', 'cache', !S || !S.cache)+'</div>';
}
renderSettings = (function(base){ return function(){ return base.apply(this, arguments).replace(/<div[^>]*id="setPart-data"[^>]*>/, function(m){ return /r52-off/.test(m) ? m : m+r106StoHtml(); }); }; })(renderSettings);
afterRenderHooks.push(function(){ if(R106.stoAsk && !document.querySelector('.r106-sto')) R106.stoAsk = 0; });
ACTIONS.r106Clear = async function(el, e, k){
  const A = r94App(); if(!A || R106.stoBusy) return; if(r94Count(['planning', 'rendering']) || Object.keys(R102.p).length){ showToast('Op is working on a video. Try again when he’s done.', {icon:'&#9203;'}); return; }
  const S = R106.sto || {}; if(!await uiConfirm(k==='old' ? {title:'Move '+S.oldN+' older version'+(S.oldN===1 ? '' : 's')+' to the Trash?', text:'The latest version of every video stays, and so does your footage.', ok:'Move to Trash', danger:true} : {title:'Clear the cache?', text:'Your videos stay. Op looks at clips again the next time he uses them.', ok:'Clear', danger:true})) return;
  R106.stoBusy = k; renderView(); let r = null; try{ r = await A.edStorageClear({what:k, keep:r106Keep()}); if(k==='cache'){ R102.logs = {}; R102.words = {}; } }catch(x){} R106.stoBusy = ''; R106.stoAsk = 0; renderView();
  showToast(!r || !r.ok ? 'Couldn’t clear it.' : r.left ? r.n+' cleared, '+r.left+' couldn’t be.' : k==='old' ? 'In the Trash. Empty it to get the space back.' : 'Cleared.', {icon:'&#129529;'});
};

// ================= 12) Post: test it without posting =================
r91ScheduleHtml = (function(base){
  return function(){
    const A = r94App(), Z = R93.zn, h = base.apply(this, arguments); if(!A || !A.znTest || !Z || !Z.ok) return h; const T = R106.zt;
    const c = '<section class="r94-c r106-zt"><div class="r94-sh"><h3>'+(T && !T.busy ? (T.ok ? '&#10003; Posting works' : 'Posting has a problem') : Z.accounts.length+' account'+(Z.accounts.length===1 ? '' : 's')+' connected')+'</h3><button class="btn btn-sm" data-action="r106Test"'+(T && T.busy || !Z.accounts.length ? ' disabled' : '')+'>'+(T && T.busy ? 'Testing…' : 'Test posting')+'</button></div>'+(T && T.steps ? '<div class="r106-zs">'+T.steps.map(function(s){ return '<div class="'+(s.ok ? 'is-ok' : 'is-bad')+'"><i>'+(s.ok ? '&#10003;' : '&times;')+'</i>'+escapeHtml(s.t)+(s.err ? '<span>'+escapeHtml(s.err)+'</span>' : '')+'</div>'; }).join('')+'</div>' : '')+'</section>';
    return h.replace('<div class="r94">', function(m){ return m+c; });
  };
})(r91ScheduleHtml);
ACTIONS.r106Test = async function(){
  const A = r94App(), Z = R93.zn; if(!A || !Z || !Z.ok || R106.zt && R106.zt.busy) return; if(!await uiConfirm({title:'Test posting?', text:'A 2 second clip goes to Zernio as a draft, then gets deleted. Nothing is posted.', ok:'Test it'})) return;
  R106.zt = {busy:true}; renderView(); let r = null; try{ r = await A.znTest({platforms:Z.accounts.map(r94Acc).slice(0, 1).map(function(x){ return {platform:x.platform, accountId:x.id}; })}); }catch(e){ r = {ok:false, steps:[{t:'Posting', ok:false, err:String(e && e.message || e).slice(0, 160)}]}; } R106.zt = r || {ok:false, steps:[]}; renderView();
};
