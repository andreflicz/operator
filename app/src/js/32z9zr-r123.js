// ============ ROUND 123 ============
// App updates 12/23:
//  12:39 AM "dont tell me where the folder is, just show on the right (you do already) and have a link that opens up to
//           the folder location"
//   2:21 PM "the ai edits folder, does that have anything to do with analyzation? how does analyzation work… does it take
//           up space? … i want to fix the organization of the files too"
//   2:31 PM "the videos that are transferred have slow play back… Just initiate a regular file transfer for all of that.
//           Pls dont over complicate it, and more importantly, please dont fuck it up"
// Chat: what's worth deleting / not ("i wouldnt want to clear all the scanning i did"), everything super organized; keep
// the videos in review, don't delete anything yet; "make it so i can manually pair a shoot day / doc with videos from
// corresponding client in footage". His answers: Finder does the copy; pick folders; Coral's AI edits wait.
const R123 = {map:null, ask:0, busy:'', pick:null, copied:{}};
function r123App(){ return typeof r94App==='function' ? r94App() : null; }
function r123Gb(n){ return typeof r106Gb==='function' ? r106Gb(n) : Math.round((n || 0)/1e6)+' MB'; }
const R123_DIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.2a1.8 1.8 0 0 1 1.8-1.8h4.1l2 2.1h7.3a1.8 1.8 0 0 1 1.8 1.8v8a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z"/></svg>';
function r123Base(p){ return String(p || '').replace(/\/+$/, '').split('/').pop(); }

// ================= 1) the folder is on the right, not in the chat =================
// Review: a Folder button next to Script / Shots opens the version's folder in Finder (with the video picked)
r121MkHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!h || !j) return h; const v = r121RevV(j); if(!v || !v.video) return h;
  return h.replace('<span class="r91-sp"></span>', function(m){ return m+'<button class="r121-mt r123-fd" data-action="r123Folder" data-id="'+j.id+'|'+v.v+'" title="Show this version in Finder">'+R123_DIR+'Folder</button>'; });
}; })(r121MkHtml);
ACTIONS.r123Folder = function(el, e, id){
  const p = String(id).split('|'), j = r94Job(p[0]), v = j && arr(j.versions).find(function(x){ return String(x.v)===p[1]; }), A = r123App();
  if(A && v && v.video){ A.edReveal(v.video); playTick(); }
};
// a path Op wrote in a message (older ones did) is a folder button, not a line of text
const R123_PATH = /`((?:\/Volumes\/|\/Users\/)[^`\n]+)`|((?:\/Volumes\/|\/Users\/)[^`\n]*[^`\n\s.,;:!?)])(?=[.,;:!?)]?\s*$)/;
function r123PathBtn(p){ const f = String(p).trim(), dir = /\/$/.test(f) || !/\.[A-Za-z0-9]{2,5}$/.test(f); return '<button class="r123-pl" data-action="r123Path" data-id="'+encodeURIComponent(f)+'" title="Show it in Finder">'+R123_DIR+escapeHtml(dir ? 'the '+r123Base(f)+' folder' : r123Base(f))+'</button>'; }
function r123Paths(box){
  box.querySelectorAll('.r94-m').forEach(function(m){
    if(m.classList.contains('is-me')) return;
    const W = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), T = []; let t; while((t = W.nextNode())) T.push(t);
    T.forEach(function(tn){
      if(!tn.parentNode || (tn.parentNode.closest && tn.parentNode.closest('button, textarea, input'))) return;
      let s = tn.nodeValue, out = '', hit = false, guard = 0, x;
      while(s && guard++ < 6 && (x = R123_PATH.exec(s))){ hit = true; out += escapeHtml(s.slice(0, x.index))+r123PathBtn(x[1] || x[2]); s = s.slice(x.index + x[0].length); }
      if(!hit) return; const sp = document.createElement('span'); sp.innerHTML = out+escapeHtml(s); tn.parentNode.replaceChild(sp, tn);
    });
  });
}
r94ChatHtml = (function(base){ return function(j){
  const h = base.apply(this, arguments); if(!j || typeof h!=='string' || !/\/(Volumes|Users)\//.test(h)) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; const box = tpl.content.querySelector('.r94-msgs'); if(!box) return h;
  r123Paths(box); return tpl.innerHTML;
}; })(r94ChatHtml);
ACTIONS.r123Path = function(el, e, id){
  if(e && e.stopPropagation) e.stopPropagation(); const A = r123App(), f = decodeURIComponent(id);
  if(!A) return; if(/\/$/.test(f) || !/\.[A-Za-z0-9]{2,5}$/.test(f)) A.edOpen(f.replace(/\/+$/, '')); else A.edReveal(f);
};
// and Op is told so
const R123_NOPATH = '\n\n# Folders\nNever write a file or folder path in your messages to him (no /Volumes/…, no …/v2/). The app shows every version on the right with a Folder button that opens it in Finder. If he asks where something is, say which version or folder by name ("it’s in the v2 folder, Folder on the right opens it").';
if(typeof r111Sys==='function') r111Sys = (function(base){ return function(){ const s = base.apply(this, arguments); return s.indexOf('# Folders\nNever write')>=0 ? s : s+R123_NOPATH; }; })(r111Sys);

// ================= 2) Your files: what Op keeps, where it is, what's safe to clear =================
// every version of a video still in Review stays, not only its newest (his answer)
r106Keep = (function(base){ return function(){
  const L = base.apply(this, arguments); r94S().jobs.forEach(function(j){ if(j.status==='review' && !j.drop) arr(j.versions).forEach(function(x){ L.push(x.video, x.xml); }); });
  return L.filter(Boolean);
}; })(r106Keep);
function r123Roots(){ const R = []; try{ const r = r105S().root; if(r) R.push(r); }catch(e){} r94Clients().concat([{id:''}]).forEach(function(c){ const d = r103Kit(c.id).dir; if(d && R.indexOf(d) < 0 && !R.some(function(x){ return d.indexOf(x+'/')===0; })) R.push(d); }); return R; }
function r123MapLoad(fresh){
  const A = r123App(); if(!A || !A.stMap || (R123.ask && !fresh)) return; R123.ask = 1;
  A.stMap({keep:r106Keep(), roots:r123Roots(), fresh:!!fresh}).then(function(r){ R123.map = r && r.ok ? r : {ok:false}; renderView(); }).catch(function(){ R123.map = {ok:false}; renderView(); });
}
function r123Vol(p){ const m = /^\/Volumes\/([^/]+)/.exec(String(p || '')); return m ? m[1] : 'This Mac'; }
function r123Row(o){
  const busy = R123.busy===o.k, dis = !!R123.busy || !o.bytes;
  return '<div class="r123-r"'+(o.tip ? ' title="'+escapeHtml(o.tip)+'"' : '')+'><b>'+escapeHtml(o.name)+'</b><em>'+(o.size!=null ? o.size : r123Gb(o.bytes))+'</em>'+
    '<span class="r123-tag is-'+(o.safe ? 'safe' : 'keep')+'">'+(o.safe ? 'Safe to clear' : (o.never ? 'Always kept' : 'Keep'))+'</span>'+
    '<span class="r123-act">'+(o.dir ? '<button class="r108-ic r123-ic" data-action="r123Open" data-id="'+encodeURIComponent(o.dir)+'" title="Show in Finder">'+R123_DIR+'</button>' : '<i class="r123-ic"></i>')+
    (o.clear ? '<button class="btn btn-sm" data-action="r123Clear" data-id="'+o.clear+'"'+(dis ? ' disabled' : '')+'>'+(busy ? 'Clearing…' : 'Clear')+'</button>' : '')+'</span></div>';
}
function r123StoHtml(){
  const A = r123App(); if(!A || !A.stMap) return ''; r123MapLoad(); const M = R123.map;
  if(!M) return '<div class="section r123-sto"><div class="section-title">Your files</div><div class="r123-ld">'+r101Load('Measuring your files')+'</div></div>';
  if(!M.ok) return '<div class="section r123-sto"><div class="section-title">Your files</div><div class="r123-ld">Couldn’t measure them. Is the drive plugged in?</div></div>';
  const drive = M.roots && M.roots.length ? M.roots.map(r123Vol).filter(function(v, i, L){ return L.indexOf(v)===i; }).join(' + ') : 'Drive';
  const mac = [
    {name:'Your scans', bytes:M.scans.bytes, size:(M.scans.n || 0).toLocaleString()+' clips', never:true, dir:M.mem, tip:'What Op learned about each clip when you scanned it (made with your Claude plan). Never cleared.'},
    {name:'Clip pictures + transcripts', bytes:M.pics.bytes, safe:true, clear:'cache', dir:M.mem, tip:'Made by the Mac for free. Op makes them again when he needs them.'},
    {name:'Edit chats + Op’s memory', bytes:M.chats.bytes, dir:M.chats.dirs[0], tip:'Every video’s chat picks up from here, and what Op remembers about your editing.'},
    {name:'Editor tools', bytes:M.tools.bytes, dir:M.tools.dirs[0], tip:'Python, ffmpeg and the speech models the editor runs on.'}
  ];
  const root = M.roots && M.roots[0], dr = [
    {name:'Newest versions', bytes:M.newest, dir:root, tip:'The newest version of every video, every version of a video in Review, and Op’s notes and scripts for each one.'},
    {name:'Older versions', bytes:M.old, safe:true, clear:'old', dir:root, tip:M.oldN+' older versions. The newest of every video and every version in Review stay.'},
    {name:'Temp files', bytes:M.temp, safe:true, clear:'temp', dir:root, tip:'Leftovers from making edits: temp renders, failed tries, tools an edit downloaded.'},
    {name:'Voice cache', bytes:M.cache, dir:M.caches && M.caches[0], tip:'Cleaned-up voice and transcripts per client. The Mac makes them again, edits are just slower the first time.'}
  ].concat(arr(M.others).map(function(o){ return {name:r123Base(o.dir.slice(0, o.dir.lastIndexOf('/')))+' · '+r123Base(o.dir), bytes:o.bytes, dir:o.dir, tip:'An AI edits folder from before the app. Not moved into Ai editing yet.'}; }))
   .concat(arr(M.oldTools).map(function(o){ return {name:'Old project’s tools', bytes:o.bytes, safe:true, dir:o.dir, tip:'ffmpeg and a speech tool from before the app. The app has its own.'}; }));
  const sum = function(L){ return L.reduce(function(a, x){ return a + (x.bytes || 0); }, 0); };
  return '<div class="section r123-sto"><div class="section-title">Your files</div>'+
    '<div class="r123-g"><div class="r123-gh"><b>On this Mac</b><em>'+r123Gb(sum(mac))+'</em></div>'+mac.map(r123Row).join('')+'</div>'+
    '<div class="r123-g"><div class="r123-gh"><b>'+escapeHtml(drive)+' · Ai editing</b><em>'+r123Gb(sum(dr))+'</em></div>'+dr.map(r123Row).join('')+'</div></div>';
}
r106StoHtml = function(){ return r123StoHtml(); };
afterRenderHooks.push(function(){ if(R123.ask && !document.querySelector('.r123-sto') && ui.view!=='settings') R123.ask = 0; });
ACTIONS.r123Open = function(el, e, id){ const A = r123App(), d = decodeURIComponent(id); if(!A) return; if(/\.[A-Za-z0-9]{2,5}$/.test(d)) A.edReveal(d); else A.edOpen(d); };
ACTIONS.r123Clear = async function(el, e, k){
  const A = r123App(), M = R123.map || {}; if(!A || R123.busy) return;
  if(r94Count(['planning', 'rendering']) || Object.keys(R102.p || {}).length || R107.scan){ showToast('Op is working right now. Try again when he’s done.', {icon:'&#9203;'}); return; }
  const Q = {cache:{title:'Clear the clip pictures and transcripts?', text:'Your scans stay. The Mac makes these again when Op needs them.', ok:'Clear'},
    old:{title:'Move '+(M.oldN || 0)+' older version'+(M.oldN===1 ? '' : 's')+' to the Trash?', text:'The newest of every video and every version of a video in Review stay. Empty the Trash to get the space back.', ok:'Move to Trash'},
    temp:{title:'Move the temp files to the Trash?', text:'Your videos, scripts and notes stay.', ok:'Move to Trash'}}[k];
  if(!Q || !await uiConfirm(Object.assign({danger:true}, Q))) return;
  R123.busy = k; renderView(); let r = null; try{ r = await A.edStorageClear({what:k, keep:r106Keep()}); if(k==='cache'){ R102.words = {}; } }catch(x){}
  R123.busy = ''; R123.ask = 0; R123.map = null; renderView(); r123MapLoad(true);
  showToast(!r || !r.ok ? 'Couldn’t clear it.' : r.left ? r.n+' cleared, '+r.left+' couldn’t be.' : k==='cache' ? 'Cleared. Your scans are all still there.' : 'In the Trash. Empty it to get the space back.', {icon:'&#129529;'});
};

// ================= 3) bringing footage in = a plain Finder copy, and nothing after it =================
// (main.js does the copy with Finder: every file + the camera's side files, same names and dates, checked after.)
// What used to start by itself after a copy (a scan with Claude, B-roll moved into folders, pairing) doesn't any more:
// that work read every clip right while he opened them in Premiere.
function r123LastCopy(){ try{ return Number(localStorage.getItem('opsdash:r123LastCopy')) || 0; }catch(e){ return 0; } }
r121CopyOne = (function(base){ return async function(A, x){
  const r = await base.apply(this, arguments);
  try{ localStorage.setItem('opsdash:r123LastCopy', String(Date.now())); }catch(e){}
  if(r && (r.dir || r.to)){ R123.copied[r.dir || r.to] = 1; if(r.to) R123.copied[r.to] = 1; }
  return r;
}; })(r121CopyOne);
r107ScanAdd = (function(base){ return function(L){
  const keep = arr(L).filter(function(x){ if(x && R123.copied[x.dir]){ delete R123.copied[x.dir]; return false; } return true; });
  if(keep.length) return base.call(this, keep); try{ renderView(); }catch(e){}
}; })(r107ScanAdd);
ACTIONS.r104Stop = (function(base){ return function(){
  const p = (R107.imp && R107.imp.finder) || (R104.prog && R104.prog.finder);
  if(p){ showToast('Finder is doing the copy. To stop it, press the ✕ in Finder’s copy window.', {icon:'&#128193;', duration:6000}); return; }
  return base.apply(this, arguments);
}; })(ACTIONS.r104Stop);
// pairing by itself: only a doc that was never paired, and never in the 2 hours after a copy (he presses Pair again
// when more clips come in)
r116Catch = async function(){
  const A = r116App(); if(!A || !A.edTranscribe) return; if(Date.now() - r123LastCopy() < 2*3600000) return;
  for(const s of r116Shoots()){
    if(s.pair && !s.pair.none && s.pair.asked) continue;
    if(s.pair && s.pair.none && Date.now() - (s.pair.at || 0) < 3600000) continue;
    r116Queue(s.id);
  }
};

// ================= 4) pairing a shoot doc with footage folders by hand =================
function r123Dirs(s){ return arr(s && s.r123Dirs).filter(Boolean); }
r116Dir = (function(base){ return async function(s){ const D = r123Dirs(s); if(D.length) return D[0]; return base.apply(this, arguments); }; })(r116Dir);
// the same as Round 116's pairing, over every folder he picked
async function r123Pair(sid){
  const s = r90Find(sid), A = r116App(); if(!s || !s.guide || !A || !A.edTranscribe) return false; const D = r123Dirs(s);
  const P = R116.pair[sid] = {n:0, total:0, step:'Finding the clips'}; r116Paint();
  try{
    let F = []; for(const d of D){ try{ F = F.concat(arr(await A.ftFiles({dir:d})).filter(function(f){ return ED_VID_RE.test(f.path); })); }catch(e){} }
    if(!F.length){ s.pair = {at:Date.now(), none:1, dirs:D, hand:1}; persist('business'); return false; }
    const talk = F.filter(function(f){ return !r116IsB(f); }); P.total = talk.length; P.step = 'Listening to the clips'; r116Paint();
    const T = [];
    for(const f of talk){ let w = []; try{ const t = await A.edTranscribe({file:f.path}); w = arr(t && t.words).map(function(x){ return x.w; }); }catch(e){} const raw = String(w.join(' ')).split(/\s+/).filter(Boolean); T.push({f:f, raw:raw, w:r116Words(raw.join(' '))}); P.n++; if(P.n % 3===0) r116Paint(); }
    const V = s.guide.videos.map(function(v){ return {v:v, t:r116Tri(r116Words(r116VText(v)))}; }), by = {}, left = [];
    T.forEach(function(c){
      if(c.w.length < 25) return; const ct = r116Tri(c.w);
      const sc = V.map(function(x){ let n = 0; x.t.forEach(function(k){ if(ct.has(k)) n++; }); return [n, x.v]; }).sort(function(a, b){ return b[0] - a[0]; });
      if(sc[0] && sc[0][0] >= 6 && sc[0][0] >= 3*(sc[1] ? sc[1][0] : 0)) r116Add(by, sc[0][1].id, {p:c.f.path, n:c.f.name, by:'words', sc:sc[0][0], at:c.f.at}); else left.push(c);
    });
    let asked = !left.length, err = '';
    if(left.length){ P.step = 'Op is reading the rest'; r116Paint(); if(await r116Up()){ try{ await r116Ask(s, left, by); asked = true; }catch(e){ err = String(e && e.message || e).slice(0, 160); } } else err = 'no internet'; }
    Object.keys(by).forEach(function(k){ by[k].sort(function(a, b){ return (a.at || 0) - (b.at || 0) || a.n.localeCompare(b.n, undefined, {numeric:true}); }); });
    s.pair = {dir:D[0], dirs:D, hand:1, at:Date.now(), n:F.length, talk:talk.length, by:by, asked:asked, err:err};
    r116Rec(s); persist('business'); return true;
  } finally { delete R116.pair[sid]; r116Paint(); }
}
r116Pair = (function(base){ return function(sid){ const s = r90Find(sid); return s && r123Dirs(s).length ? r123Pair(sid) : base.apply(this, arguments); }; })(r116Pair);
// new footage for a doc: what an earlier pairing ticked by itself is undone (his own ticks stay), then it pairs again
function r123Set(s, D){
  s.r123Dirs = D.slice(0, 12); s.pair = null;
  if(s.guide) arr(s.guide.videos).forEach(function(gv){ if(gv.r116){ gv.rec = false; delete gv.r116; } });
  arr(s.videos).forEach(function(v){ if(v.r116){ v.rec = 0; delete v.r116; } });
  persist('business'); if(s.guide && arr(s.guide.videos).length) r116Queue(s.id);
}
// an edit from the doc gets the other folders' clips too (B-roll switched on)
r116Edit = (function(base){ return function(sid, vid){
  const r = base.apply(this, arguments), s = r90Find(sid), D = r123Dirs(s), A = r116App();
  if(r && !r.old && D.length > 1 && A){ const j = r.j, have = {}; arr(j.clips).forEach(function(c){ have[c.path] = 1; });
    (async function(){ for(const d of D.slice(1)){ try{ arr(await A.ftFiles({dir:d})).forEach(function(f){ if(ED_VID_RE.test(f.path) && !have[f.path] && j.clips.length < 120){ have[f.path] = 1; j.clips.push({path:f.path, name:f.name, dur:0, on:r116IsB(f)}); } }); }catch(e){} } persist('business'); })(); }
  return r;
}; })(r116Edit);
// a scan he started of one of the picked folders: pair again after it
r107ScanRun = (function(base){ return async function(){
  const x = !R107.scan && R107.scanQ[0]; const r = await base.apply(this, arguments);
  if(x && x.dir) r90Shoots().forEach(function(s){ if(r123Dirs(s).indexOf(x.dir) >= 0 && s.guide) r116Queue(s.id); });
  return r;
}; })(r107ScanRun);

// ---- the picker: the client's footage folders (any name, any date), pick one or more ----
function r123Folders(cid){ const L = arr(R107.lib).find(function(c){ return (c.id || '')===(cid || ''); }); return L ? arr(L.shoots).filter(function(x){ return !x.loose || x.n; }) : null; }
function r123Span(x){ if(!x.first || !x.last) return ''; const a = todayStr(new Date(x.first)), b = todayStr(new Date(x.last)); return a===b ? fmtDateShort(a) : fmtDateShort(a)+' – '+fmtDateShort(b); }
function r123PickHtml(){
  const P = R123.pick; if(!P) return ''; const s = r90Find(P.sid); if(!s) return '';
  const L = P.list, sel = Object.keys(P.sel).filter(function(k){ return P.sel[k]; });
  const rows = !L ? '<div class="r123-pe">'+r101Load('Looking at '+escapeHtml(r90CliName(s.clientId))+'’s footage')+'</div>' : !L.length ? '<div class="r123-pe">No footage folders for '+escapeHtml(r90CliName(s.clientId))+' yet.</div>' :
    L.map(function(x){ const on = !!P.sel[x.dir]; return '<button class="r123-pr'+(on ? ' is-on' : '')+'" data-action="r123PickT" data-id="'+encodeURIComponent(x.dir)+'"><i class="r123-ck">'+(on ? '&#10003;' : '')+'</i><b>'+escapeHtml(x.loose ? 'Loose clips' : x.name || r123Base(x.dir))+'</b><em>'+(x.n!=null ? x.n+' clip'+(x.n===1 ? '' : 's')+' · '+r107Sz(x.size || 0) : 'Picked in Finder')+(r123Span(x) ? ' · '+r123Span(x) : '')+'</em></button>'; }).join('');
  return asHead('&#128193;', 'Footage for this shoot doc', escapeHtml(r90CliName(s.clientId))+' · '+escapeHtml(s.date===todayStr() ? 'Today' : fmtDateShort(s.date)))+
    '<div class="r123-pl-list">'+rows+'</div>'+
    '<div class="as-f r123-pf"><button class="btn btn-ghost btn-sm" data-action="r123PickOther">Another folder…</button><span class="r91-sp"></span>'+
    (r123Dirs(s).length && !sel.length ? '<button class="btn btn-primary hs-go" data-action="r123PickGo">Find it by the date again</button>' : '<button class="btn btn-primary hs-go" data-action="r123PickGo"'+(sel.length ? '' : ' disabled')+'>'+(s.guide && arr(s.guide.videos).length ? 'Pair the doc with '+(sel.length===1 ? 'this folder' : sel.length+' folders') : 'Use '+(sel.length===1 ? 'this folder' : sel.length+' folders'))+'</button>')+'</div>';
}
ACTIONS.r123Pick = async function(el, e, id){
  const s = r90Find(id), A = r123App(); if(!s || !A) return; const D = r123Dirs(s), sel = {};
  (D.length ? D : s.pair && s.pair.dir ? [s.pair.dir] : []).forEach(function(d){ sel[d] = true; });
  R123.pick = {sid:s.id, sel:sel, list:r123Folders(s.clientId), extra:[]}; addSheetOpen('r123Pick', r123PickHtml);
  const K = r103Kit(s.clientId || ''); let L = [];
  if(K.dir && A.ftLib) try{ const r = arr(await A.ftLib({clients:[{id:s.clientId || '', dir:K.dir}]})); L = arr(r[0] && r[0].shoots); }catch(x){}
  if(!R123.pick || R123.pick.sid!==s.id) return;
  Object.keys(sel).forEach(function(d){ if(!L.some(function(x){ return x.dir===d; })) L.push({dir:d, name:r123Base(d)}); });
  R123.pick.list = L.sort(function(a, b){ return (b.last || 0) - (a.last || 0); }); addSheetRefresh('r123Pick');
};
ACTIONS.r123PickT = function(el, e, id){ const P = R123.pick; if(!P) return; const d = decodeURIComponent(id); P.sel[d] = !P.sel[d]; playTick(); addSheetRefresh('r123Pick'); };
ACTIONS.r123PickOther = async function(){
  const P = R123.pick, A = r123App(); if(!P || !A || !A.ftPickDir) return; let D = []; try{ D = arr(await A.ftPickDir()); }catch(e){}
  D.forEach(function(d){ if(!arr(P.list).some(function(x){ return x.dir===d; })) (P.list = arr(P.list)).unshift({dir:d, name:r123Base(d)}); P.sel[d] = true; }); addSheetRefresh('r123Pick');
};
ACTIONS.r123PickGo = function(){
  const P = R123.pick; if(!P) return; const s = r90Find(P.sid); if(!s) return; const D = arr(P.list).map(function(x){ return x.dir; }).filter(function(d){ return P.sel[d]; });
  Object.keys(P.sel).forEach(function(d){ if(P.sel[d] && D.indexOf(d) < 0) D.push(d); });
  r123Set(s, D); R123.pick = null; addSheetClose('r123Pick'); playPositive();
  const has = s.guide && arr(s.guide.videos).length;
  showToast(!D.length ? 'It looks for the footage by the shoot date again.' : has ? 'Pairing the doc with '+(D.length===1 ? r123Base(D[0]) : D.length+' folders')+'.' : 'Saved. It pairs once the doc is in.', {icon:'&#128193;'});
  if(!D.length && has) r116Queue(s.id); renderView();
};

// ---- the Shoot header: a Footage block next to Filmed (click = pick), and the same in the settings menu ----
function r123FootName(s){ const D = r123Dirs(s); if(D.length) return r123Base(D[0])+(D.length > 1 ? ' +'+(D.length - 1) : ''); if(s.pair && s.pair.dir && !s.pair.none) return r123Base(s.pair.dir); return ''; }
r97Html = (function(base){ return function(){
  const h = base.apply(this, arguments), s = typeof r97Shoot==='function' ? r97Shoot() : null; if(!s || !r123App() || typeof h!=='string') return h;
  const t = document.createElement('template'); t.innerHTML = h; const st = t.content.querySelector('.r98-hd .r98-stats'); if(!st) return h;
  const n = r123FootName(s);
  st.insertAdjacentHTML('afterbegin', '<button class="r98-st r123-fs'+(n ? '' : ' is-none')+'" data-action="r123Pick" data-id="'+s.id+'" title="'+escapeHtml(r123Dirs(s).length ? r123Dirs(s).join('\n') : n ? 'Found by the date. Click to pick it yourself.' : 'Pick the footage for this doc')+'"><b>'+R123_DIR+escapeHtml(n || 'Pick')+'</b><span>Footage</span></button>');
  return t.innerHTML;
}; })(r97Html);
ACTIONS.r119ShootMenu = (function(base){ return function(el, e, id){
  const r = base.apply(this, arguments), m = document.getElementById('appCtxMenu'), tt = m && m.querySelector('.ctx-title');
  if(tt) tt.insertAdjacentHTML('afterend', ci('r123Pick', '&#128193; Pick the footage…', {a:id}));
  return r;
}; })(ACTIONS.r119ShootMenu);

// ---- Footage: right-click a folder → pair it with one of that client's shoot docs ----
function r123ShootsOf(cid){ return r90Shoots().filter(function(s){ return (s.clientId || '')===(cid || ''); }).sort(function(a, b){ return a.date > b.date ? -1 : 1; }).slice(0, 12); }
function r123DocsFor(dir){ return r90Shoots().filter(function(s){ return r123Dirs(s).indexOf(dir) >= 0 || (!r123Dirs(s).length && s.pair && !s.pair.none && s.pair.dir===dir); }); }
r107Row = (function(base){ return function(c, s){
  const h = base.apply(this, arguments), D = r123DocsFor(s.dir); if(!D.length) return h;
  return h.replace(/(class="r107-rn[^"]*"[^>]*><b>[\s\S]*?<\/b><span>)([\s\S]*?)(<\/span>)/, function(m, a, b, z){ return a+b+' · &#128196; '+escapeHtml(D.map(function(x){ return fmtDateShort(x.date); }).join(', '))+' doc'+z; });
}; })(r107Row);
document.addEventListener('contextmenu', function(e){
  if(e.defaultPrevented || e.altKey) return; const row = e.target && e.target.closest && e.target.closest('.r107-r'); if(!row) return;
  const mk = row.querySelector('[data-action="r107Make"]'); if(!mk) return; const x = r107Pick(mk.getAttribute('data-id')); if(!x.dir || x.loose) return;
  const S = r123ShootsOf(x.cid); e.preventDefault();
  ctxShow('<div class="ctx-title">'+escapeHtml(r123Base(x.dir))+'</div>'+
    (S.length ? S.map(function(s){ const on = r123Dirs(s).indexOf(x.dir) >= 0 || (s.pair && s.pair.dir===x.dir && !s.pair.none); return ci('r123PairDoc', '&#128196; '+(on ? 'Paired with ' : 'Pair with ')+(s.date===todayStr() ? 'today’s shoot' : 'the '+escapeHtml(fmtDateShort(s.date))+' shoot')+(s.guide && arr(s.guide.videos).length ? ' doc' : ''), {a:s.id, b:encodeURIComponent(x.dir), on:on}); }).join('') : '<div class="ctx-title">No shoots for this client yet</div>')+
    SEP+ci('r123ShowDir', '&#128193; Show in Finder', {a:encodeURIComponent(x.dir)}), e.clientX, e.clientY);
});
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r123Pick') return ACTIONS.r123Pick(null, null, a);
  if(op==='r123ShowDir'){ const A = r123App(); if(A) A.edOpen(decodeURIComponent(a)); return; }
  if(op==='r123PairDoc'){
    const s = r90Find(a), d = decodeURIComponent(b || ''); if(!s || !d) return; const D = r123Dirs(s);
    if(D.indexOf(d) >= 0) return ACTIONS.r123Pick(null, null, s.id);
    r123Set(s, D.concat([d])); playPositive(); showToast(s.guide && arr(s.guide.videos).length ? 'Pairing the '+fmtDateShort(s.date)+' doc with '+r123Base(d)+'.' : 'Saved. It pairs once the doc is in.', {icon:'&#128196;'}); renderView(); return;
  }
  return base.apply(this, arguments);
}; })(ctxExtra);

// ================= his notes → the Check tab =================
if(typeof R108_LOG==='object') Object.assign(R108_LOG, {
  mxzpdg8sop8f0:['done', '4.54', 'Op doesn’t write folder paths in the chat any more (a path in an older message is a small folder button). In Review, Folder sits next to Script and Shots and opens that version in Finder.', 'Content:studio'],
  my0iqcz7snobo:['done', '4.54', 'Settings → Your data → Your files: everything Op keeps, where it is, how big, and whether it’s Keep or Safe to clear, each with a Finder button. Your scans are never cleared (Clear only takes the clip pictures and transcripts the Mac makes again). The old AI EDITS FOLDER moved into Ai editing → client → date.', 'Settings'],
  my0j3rbqlwdsl:['done', '4.54', 'Bring footage in is a normal Finder copy now: every clip with the camera’s .XML files, same names and dates, never over a file that’s there, checked after. Nothing starts after it (no scan, no B-roll moving, no pairing).', 'Content:footage']
});
