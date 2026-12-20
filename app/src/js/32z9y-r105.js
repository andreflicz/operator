// ============ ROUND 105 ============
// A folder per client (B-roll, Assets, Graphics) that Op edits from, with every shoot of theirs; all the fonts on the
// Mac; free stock video and photos when the B-roll isn't good enough; graphics Op draws himself; and music: Op picks
// from the library, or you give him the song.
const R105 = {info:{}, sug:{}, songs:null, q:'', play:null, fonts:null, stock:null, faces:'', tried:{}, busy:false};
function r105App(){ const A = r94App(); return A && A.clMake ? A : null; }
function r105S(){ const S = r94S(); if(!S.r105 || typeof S.r105!=='object') S.r105 = {root:''}; return S.r105; }
function r105Name(id){ const c = r90Cli(id); return r104Nm(c ? (c.business || c.name) : r95Name()==='you' ? 'Me' : r95Name()); }
function r105In(f, d){ return !!d && String(f).indexOf(d+'/')===0; }

// ---- the folders ----
// (only made where you said client folders live; until then Op keeps what he downloads or draws in Movies)
async function r105Make(ids, temp){
  const A = r105App(), S = r105S(); if(!A || (!S.root && !temp)) return null;
  const r = await A.clMake({root:S.root, clients:ids.map(function(id){ return {id:id, name:r105Name(id), logo:r103Kit(id).logo}; })}); if(!r || !r.ok) return r;
  r.clients.forEach(function(c){ const K = r103Kit(c.id); if(temp && !S.root) K.tmp = c.dir; else { K.dir = c.dir; K.tmp = ''; } R105.info[c.dir] = c; if(c.logo && !K.logo) K.logo = c.logo; }); persist('business'); return r;
}
async function r105Dir(j){ const K = r103Kit(j.clientId), A = r105App(); if(K.dir){ const i = await A.clInfo([K.dir]); if(i && i[0] && i[0].ok){ if(i[0].logo && !K.logo) K.logo = i[0].logo; return K.dir; } throw new Error('The client folder isn’t there. Is the drive plugged in?'); } const r = await r105Make([j.clientId || ''], true); if(!r || !r.ok) throw new Error(r && r.why==='away' ? 'The drive with the client folders isn’t plugged in.' : 'Couldn’t make the client folder.'); return K.dir || K.tmp; }
function r105Look(dirs){ const A = r105App(), L = dirs.filter(function(d){ return d && R105.info[d]===undefined; }); if(!A || !L.length) return; L.forEach(function(d){ R105.info[d] = null; }); A.clInfo(L).then(function(r){ let ch = false; arr(r).forEach(function(x, i){ R105.info[L[i]] = x; Object.keys(r94S().r103Kits || {}).forEach(function(k){ const K = r103Kit(k); if(K.dir===L[i] && x.logo && !K.logo){ K.logo = x.logo; ch = true; } }); }); if(ch) persist('business'); renderView(); }).catch(function(){}); }
// counts are looked at again each time you come back to the screen
afterRenderHooks.push(function(){ const on = ui.view==='content'; if(on && !R105.on) R105.info = {}; R105.on = on;
  if(!on || !r105App() || !r105S().root || R105.busy) return; const L = r94Clients().map(function(c){ return c.id; }).filter(function(id){ return !r103Kit(id).dir && !R105.tried[id]; }); if(!L.length) return;
  L.forEach(function(id){ R105.tried[id] = 1; }); r105Make(L).then(function(){ renderView(); }).catch(function(){}); });
ACTIONS.r105Root = async function(){
  const A = r105App(); if(!A || R105.busy) return; const d = await A.dumpPickDest(); if(!d) return; const S = r105S(), was = S.root; S.root = d; R105.busy = true; let r;
  try{ Object.keys(r94S().r103Kits || {}).forEach(function(k){ if(r103Kit(k).dir && was!==d) r103Kit(k).dir = ''; }); r = await r105Make(r94Clients().map(function(c){ return c.id; })); } finally { R105.busy = false; }
  if(!r || !r.ok){ S.root = was; if(was) try{ await r105Make(r94Clients().map(function(c){ return c.id; })); }catch(e){} showToast(r && r.why==='cloud' ? 'Pick a folder on a drive or this Mac. Op can’t edit straight from a cloud folder.' : 'Couldn’t make the folders there.', {icon:'&#128193;', duration:7000}); }
  else showToast(r.clients.length+' client folder'+(r.clients.length===1 ? '' : 's')+' ready.', {icon:'&#128193;'});
  R105.info = {}; persist('business'); renderView();
};
ACTIONS.r105Open = async function(el, e, id){ const A = r105App(), d = decodeURIComponent(id); if(A) A.edOpen(d); };
// everything a client's B-roll can come from: their folder (all their shoots land in it), and older shoot folders you add
function r105Broll(id){ const K = r103Kit(id), F = arr(r90Shoots()).filter(function(s){ return (s.clientId || '')===(id || '') && s.footage && s.footage.dir; }).map(function(s){ return s.footage.dir; }); return [K.dir, K.tmp].concat(K.broll, F).filter(function(d, i, L){ return d && L.indexOf(d)===i && !/\/Library\/CloudStorage\//.test(d); }); }
r102Ok = (function(base){ return function(j, f, sound){ if(base.apply(this, arguments)) return true; f = String(f || ''); if(/\/\.\.?(\/|$)/.test(f)) return false; return r105Broll(j.clientId).some(function(d){ return r105In(f, d); }) || (/\.(png|jpe?g|webp)$/i.test(f) && (f===r103Kit(j.clientId).logo || r98A().gfx.some(function(d){ return r105In(f, d); }))); }; })(r102Ok);

// ---- fonts ----
function r105Fonts(){ if(!R105.fonts){ const A = r105App(), D = r98A().font.concat(Object.keys(r94S().r103Kits || {}).map(function(k){ return r103Kit(k).dir; }).filter(Boolean).map(function(d){ return d+'/Assets'; })); R105.fonts = A ? A.fnList(D).then(function(L){ if(!arr(L).length) R105.fonts = null; R105.fontN = arr(L).length; return arr(L); }) : Promise.resolve([]); R105.fonts.catch(function(){ R105.fonts = null; }); } return R105.fonts; }
const R105_SLOT = {title:'OpMed', caption:'OpCap', label:'OpCond', bubble:'OpRound', stamp:'OpImpact'};
const R105_BASE = {OpCond:'HelveticaNeue-CondensedBlack', OpCap:'HelveticaNeue-BoldItalic', OpMed:'HelveticaNeue-Medium', OpRound:'ArialRoundedMTBold', OpImpact:'Impact'};
function r105Font(L, name){ const n = function(x){ return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, q = n(name); if(!q) return null; return L.find(function(f){ return n(f.ps)===q; }) || L.find(function(f){ return n(f.name)===q; }) || L.filter(function(f){ return n(f.family)===q; }).sort(function(a, b){ return /bold|black|heavy/i.test(b.name) - /bold|black|heavy/i.test(a.name) || /italic|oblique/i.test(a.name) - /italic|oblique/i.test(b.name); })[0] || null; }
// the drawing code asks for five names (OpCap…); a chosen font takes that name's place for this video
async function r105UseFonts(F){
  F = F || {}; const key = JSON.stringify(F); R105.fontBad = []; if(R105.faces===key || (!R105.faces && key==='{}')) return; const L = key==='{}' ? [] : await r105Fonts();
  for(const s of Object.keys(R105_SLOT)){
    const al = R105_SLOT[s], f = F[s] ? r105Font(L, F[s]) : null; let x = null; if(F[s] && !f) R105.fontBad.push(F[s]);
    if(f) try{ const b = f.file ? await r105App().fnRead(f.file) : null; x = new FontFace(al, f.file ? b : "local('"+f.ps.replace(/['\\]/g, '')+"')"); await x.load(); }catch(e){ x = null; R105.fontBad.push(F[s]); }
    if(!x) try{ x = new FontFace(al, "local('"+R105_BASE[al]+"')"); await x.load(); }catch(e){ continue; }
    Array.from(document.fonts).forEach(function(o){ if(String(o.family).replace(/["']/g, '')===al) document.fonts.delete(o); }); document.fonts.add(x);
  }
  R105.faces = R105.fontBad.length ? '?' : key; R103.imgs.clear();
}

// ---- graphics Op draws himself (and pictures from the client's Assets) ----
R103_T.push('image');
async function r105Svg(j, svg){
  svg = String(svg || '').trim(); if(svg.length > 300000) throw new Error('too long'); const D = new DOMParser().parseFromString(svg, 'image/svg+xml'), S = D.documentElement; if(D.querySelector('parsererror') || S.nodeName!=='svg') throw new Error('that isn’t valid SVG');
  D.querySelectorAll('script, foreignObject').forEach(function(n){ n.remove(); });
  for(const n of Array.from(D.querySelectorAll('image'))){ const h = decodeURI(n.getAttribute('href') || n.getAttribute('xlink:href') || '').replace(/^file:\/\//, ''); n.removeAttribute('xlink:href'); if(/^data:image\//.test(h)) continue; if(!r102Ok(j, h)) throw new Error('that picture isn’t in the client’s folders: '+h); const d = await r94App().edReadImg(h); if(!d) throw new Error('couldn’t read '+h); n.setAttribute('href', d); }
  const vb = String(S.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), w = vb.length===4 ? vb[2] : parseFloat(S.getAttribute('width')), h = vb.length===4 ? vb[3] : parseFloat(S.getAttribute('height')); if(!(w > 0 && h > 0)) throw new Error('give the svg a viewBox'); if(vb.length!==4) S.setAttribute('viewBox', '0 0 '+w+' '+h);
  const k = Math.min(2160/w, 3840/h), W = Math.max(2, Math.round(w*k)), H = Math.max(2, Math.round(h*k)); S.setAttribute('width', W); S.setAttribute('height', H); S.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const out = new XMLSerializer().serializeToString(S), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(out); try{ await im.decode(); }catch(e){ throw new Error('the svg couldn’t be drawn'); }
  const c = r103Cv(W, H); c.getContext('2d').drawImage(im, 0, 0, W, H); const b = await new Promise(function(y){ c.toBlob(y, 'image/png'); }); if(!b) throw new Error('the svg couldn’t be drawn'); return {png:new Uint8Array(await b.arrayBuffer()), svg:out, cv:c};
}
function r105Seen(c){ const k = Math.min(1, 700/Math.max(c.width, c.height)), o = r103Cv(c.width*k, c.height*k), x = o.getContext('2d'); x.fillStyle = '#7d828c'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0, o.width, o.height); return {type:'image', source:{type:'base64', media_type:'image/jpeg', data:o.toDataURL('image/jpeg', .85).split(',')[1]}}; }
r103El = (function(base){ return function(g, f, img){ const e = base.apply(this, arguments); if(!e || g.type!=='image') return e; const p = R103.img[g.text]; if(!p) return null; const w = Number(g.n) || 700, h = Math.min(1500, w*p.naturalHeight/p.naturalWidth); e.pic = r103Memo('img|'+g.text+'|'+w, function(){ const c = r103Cv(h*p.naturalWidth/p.naturalHeight, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(p, 0, 0, c.width, c.height); return c; }); return e; }; })(r103El);
r103Fonts = (function(base){ return async function(){ await base.apply(this, arguments); const cl = R103.cl; if(!cl) return; await r105UseFonts(cl.fonts); for(const g of arr(cl.graphics)) if(g.type==='image') await r103Img(g.text); }; })(r103Fonts);
r95Clean = (function(base){
  return function(c, j){
    const cl = base.apply(this, arguments), G = arr(c.graphics).filter(function(g){ return g && R103_T.indexOf(g.type) >= 0 && Number(g.end) > Number(g.start); }).slice(0, 60);
    cl.graphics.forEach(function(g, i){ if(g.type!=='image') return; g.file = g.text = String(G[i].file || ''); g.w = g.n = Math.max(60, Math.min(1080, Number(G[i].w) || 700)); }); cl.graphics = cl.graphics.filter(function(g){ return g.type!=='image' || g.text; });
    const F = {}; Object.keys(R105_SLOT).forEach(function(s){ const v = c.fonts && typeof c.fonts==='object' && c.fonts[s]; if(v) F[s] = String(v).slice(0, 80); }); cl.fonts = F;
    const m = r105Music(j); if(m==='none') cl.music = null; else if(m==='song' && cl.music) cl.music.file = j.song.path; return cl;
  };
})(r95Clean);

// ---- music: Op picks from the library (the default), your own song, or none ----
function r105Music(j){ if(j && j.song && !j.song.path){ j.music = /^no /i.test(j.song.name) ? 'none' : 'op'; j.song = null; } return j && j.song ? 'song' : j && j.music==='none' ? 'none' : 'op'; }
function r105MDirs(){ const A = r98A(); return A.music.length ? A.music : A.sfx.filter(function(d){ return /music|song|artlist|epidemic|musicbed/i.test(d) && !/sfx|effect/i.test(d); }); }
async function r105Songs(){ const A = r94App(), D = r105MDirs(); if(!A || !A.edSounds || !D.length) return []; const r = await A.edSounds({dirs:D, query:'', limit:4000}), seen = {}; return arr(r && r.files).filter(function(f){ const k = f.name.toLowerCase().replace(/\s*\(\d+\)(?=\.\w+$)|\.\w+$/g, ''); if(/sfx|sound effects?/i.test(f.path) || seen[k]) return false; return (seen[k] = true); }).sort(function(a, b){ return a.name.localeCompare(b.name); }); }
function r105SongNm(n){ return String(n || '').replace(/\.\w{2,4}$/, ''); }
r95SongChip = function(j){ const m = r105Music(j); return '<button class="r94-chip r105-mu" data-action="r105Mu" data-id="'+j.id+'">&#127925; '+(m==='song' ? escapeHtml(r105SongNm(j.song.name || j.song.path.split('/').pop())) : m==='none' ? 'No music' : 'Op picks the music')+'</button>'; };
ACTIONS.r105Mu = function(el, e, id){ R105.mj = id; R105.q = ''; addSheetOpen('r105Mus', r105MuSheet); if(!R105.songs || !R105.songs.length) r105Songs().then(function(L){ R105.songs = L; addSheetRefresh('r105Mus'); }).catch(function(){ R105.songs = []; addSheetRefresh('r105Mus'); }); };
function r105MuList(){
  const j = r94Job(R105.mj), q = R105.q.toLowerCase().split(/\s+/).filter(Boolean); if(!R105.songs) return r101Load('Opening your library'); if(!R105.songs.length) return '<div class="r98-none">No music folder linked.</div>';
  const L = R105.songs.filter(function(f){ const n = f.name.toLowerCase(); return q.every(function(w){ return n.indexOf(w) >= 0; }); }); if(!L.length) return '<div class="r98-none">Nothing by that name.</div>';
  return L.slice(0, 80).map(function(f){ const on = j && j.song && j.song.path===f.path, p = R105.playing===f.path, k = encodeURIComponent(f.path); return '<div class="r105-so'+(on ? ' is-on' : '')+'"><button class="r105-pl" data-action="r105Play" data-id="'+k+'" aria-label="'+(p ? 'Stop' : 'Play')+'">'+(p ? '&#9632;' : '&#9654;')+'</button><span>'+escapeHtml(r105SongNm(f.name))+'</span><button class="btn btn-sm'+(on ? ' btn-primary' : '')+'" data-action="r105Use" data-id="'+k+'">'+(on ? '&#10003;' : 'Use')+'</button></div>'; }).join('');
}
function r105MuSheet(){
  const j = r94Job(R105.mj), m = j ? r105Music(j) : 'op', b = function(k, t){ return '<button class="'+(m===k ? 'is-on' : '')+'" data-action="r105MuSet" data-id="'+k+'">'+t+'</button>'; };
  return asHead('&#127925;', 'Music')+'<div class="r104-v r105-mm">'+b('op', 'Op picks')+b('file', 'My song')+b('none', 'No music')+'</div>'+(m==='song' ? '<div class="r105-now">&#127925; '+escapeHtml(r105SongNm(j.song.name))+'</div>' : '')+
    '<div class="r98-h">From your library</div><input class="input" id="r105Q" placeholder="Search songs" value="'+escapeHtml(R105.q)+'"><div class="r105-sl" id="r105L">'+r105MuList()+'</div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r105MuOk">Done</button></div>';
}
function r105Stop(){ if(R105.play){ R105.play.pause(); R105.play = null; } R105.playing = ''; }
function r105Paint(){ const l = document.getElementById('r105L'); if(l) l.innerHTML = r105MuList(); }
document.addEventListener('input', function(e){ if(e.target && e.target.id==='r105Q'){ R105.q = e.target.value; r105Paint(); } });
ACTIONS.r105Play = function(el, e, id){ const f = decodeURIComponent(id), was = R105.playing; r105Stop(); if(was!==f){ R105.playing = f; R105.play = new Audio('file://'+f.split('/').map(encodeURIComponent).join('/')); R105.play.onended = function(){ r105Stop(); r105Paint(); }; R105.play.play().catch(function(){ r105Stop(); r105Paint(); }); } r105Paint(); };
// closing the sheet any way stops the song
setInterval(function(){ if(!R105.playing) return; const o = document.getElementById('r105Mus'); if(!o || o.classList.contains('hidden')) r105Stop(); }, 600);
ACTIONS.r105Use = function(el, e, id){ const f = decodeURIComponent(id), j = r94Job(R105.mj); if(!j) return; j.song = {path:f, name:f.split('/').pop()}; persist('business'); playTick(); addSheetRefresh('r105Mus'); r105Paint(); renderView(); };
ACTIONS.r105MuSet = async function(el, e, k){ const j = r94Job(R105.mj); if(!j) return; if(k==='file'){ const r = await r94App().edPickFile('audio'); if(!r || !r.path) return; j.song = {path:r.path, name:r.path.split('/').pop()}; } else { j.song = null; j.music = k; } persist('business'); playTick(); addSheetRefresh('r105Mus'); r105Paint(); renderView(); };
ACTIONS.r105MuOk = function(){ r105Stop(); addSheetClose('r105Mus'); };
r95FindSound = (function(base){ return async function(q){ if(/^(op picks|no music)$/i.test(String(q).trim())) return {path:'', name:/^no/i.test(String(q).trim()) ? 'No music' : 'Op picks from your library'}; return base.apply(this, arguments); }; })(r95FindSound);

// ---- Op's tools ----
(function(){
  const F = R95_TOOLS.find(function(t){ return t.name==='files'; }), P = F.input_schema.properties; ['broll', 'photos', 'assets', 'songs', 'fonts', 'still', 'note'].forEach(function(a){ if(P.action.enum.indexOf(a) < 0) P.action.enum.push(a); });
  F.description = F.description.replace(/ "broll" lists[^.]*\./, '')+' "broll": this client’s video from every shoot of theirs, with a note where you saved one (query: folder, clip or words from the notes). "photos": their photos. "assets": pictures to put on screen (logos, the client’s Assets and Graphics folders, the linked graphics). "songs": the music library (query filters by name). "fonts": every font on this Mac (no query: the families; query: exact names). "still": turn a photo (path) into an 8 s clip to use as B-roll. "note": save one line about a B-roll clip you looked at (path, and the line in query) so you know it next time.';
  R95_TOOLS.push({name:'stock', description:'Free stock video and photos (licences that allow ads). action "search": words in query, kind video or photo; returns pictures with ids. action "get": download one by id; you get a clip path for "broll".', input_schema:{type:'object', properties:{action:{type:'string', enum:['search', 'get']}, query:{type:'string'}, kind:{type:'string', enum:['video', 'photo']}, id:{type:'string'}}, required:['action']}},
    {name:'graphic', description:'Draw your own graphic as SVG: icons, diagrams, price cards, maps, arrows, comparisons, lower thirds. Give it a viewBox, a transparent background and big shapes readable on a phone. Use fonts by family name. <image href="/full/path.png"> can place a logo or picture from the client’s folders. It’s saved to the client’s Graphics folder (PNG and editable SVG) and you see the result. Put it on screen with graphics type "image".', input_schema:{type:'object', properties:{name:{type:'string'}, svg:{type:'string'}}, required:['name', 'svg']}});
  R95_TOOLS.forEach(function(t){ if(t.name==='render') t.description += ' graphics type "image": {"type":"image","file","w","x","y","start","end"} shows a PNG or JPG (one you drew, a logo, an asset); w is its width on the 1080 canvas, x,y its centre. "fonts":{"title","caption","label","bubble","stamp"} sets the font of each kind of text by exact name from files "fonts" (label also covers tags, badges and checklists).'; });
})();
function r105Txt(t){ return [{type:'text', text:String(t)}]; }
r95Tool = (function(base){
  return async function(j, name, x, ctx){
    x = x || {}; const A = r105App(), K = r103Kit(j.clientId), say = function(t){ j.stage = t; r102Paint(j); };
    if(!A) return base.apply(this, arguments);
    try{
      if(name==='files' && (x.action==='broll' || x.action==='photos')){
        say('Going through the B-roll'); const D = r105Broll(j.clientId); if(!D.length) return r105Txt('No B-roll folders for this client yet. Use the session’s clips, or stock if it really helps.');
        const r = await A.clFiles({dirs:D, kind:x.action==='photos' ? 'photos' : 'video', query:x.query || ''}); return r105Txt(r.total ? JSON.stringify({total:r.total, folders:r.folders, showing:r.files.length, files:r.files}).slice(0, 30000) : 'Nothing in this client’s folders yet.');
      }
      if(name==='files' && x.action==='assets'){ say('Looking through the assets'); const D = [K.dir || K.tmp].filter(Boolean), r = await A.clFiles({dirs:D.map(function(d){ return d+'/Assets'; }).concat(D.map(function(d){ return d+'/Graphics'; }), r98A().gfx), kind:'pics', query:x.query || ''}); return r105Txt((K.logo ? 'Logo: '+K.logo+'\n' : '')+(r.total ? JSON.stringify({total:r.total, files:r.files.map(function(f){ return f.file; })}).slice(0, 24000) : 'No pictures in the assets.')); }
      if(name==='files' && x.action==='songs'){ if(r105Music(j)!=='op') return r105Txt(r105Music(j)==='none' ? 'No music on this video.' : 'The song is already chosen: '+j.song.path); say('Looking for a song'); R105.songs = await r105Songs(); const q = String(x.query || '').toLowerCase().split(/\s+/).filter(Boolean), L = R105.songs.filter(function(f){ const n = f.path.toLowerCase(); return !q.length || q.some(function(w){ return n.indexOf(w) >= 0; }); }); return r105Txt(L.length ? JSON.stringify(L.slice(0, 250).map(function(f){ return f.path; })) : R105.songs.length ? 'Nothing by that name. Call it with no query to see every song.' : 'No music folder is linked. Deliver without music and say so.'); }
      if(name==='files' && x.action==='fonts'){ say('Choosing fonts'); const L = await r105Fonts(), q = String(x.query || '').toLowerCase().trim(); if(!q){ const S = {}; L.forEach(function(f){ if(!f.demo) S[f.family] = 1; }); return r105Txt(Object.keys(S).sort().join(', ').slice(0, 16000)); } const M = L.filter(function(f){ return (f.name+' '+f.family+' '+f.ps).toLowerCase().indexOf(q) >= 0; }); return r105Txt(M.length ? M.slice(0, 80).map(function(f){ return f.name+(f.demo ? ' (demo / personal use only: not for client videos)' : ''); }).join('\n') : 'No font like that on this Mac.'); }
      if(name==='files' && x.action==='still'){ if(!r102Ok(j, x.path)) return r105Txt('Not in this client’s folders: '+x.path); say('Turning a photo into a shot'); const r = await A.clStill({file:x.path, dir:(await r105Dir(j))+'/B-roll/Stills'}); return r105Txt(r && r.ok ? 'Ready as B-roll (8 s): '+r.path : 'Couldn’t: '+((r && r.error) || '')); }
      if(name==='files' && x.action==='note'){ if(!r102Ok(j, x.path)) return r105Txt('Not in this client’s folders.'); await A.clNote({file:x.path, text:x.query}); return r105Txt('Noted.'); }
      if(name==='stock'){
        if(x.action==='search'){ say('Searching free footage: '+String(x.query || '').slice(0, 40)); const r = await A.stSearch({query:x.query, kind:x.kind}); if(!r || !r.ok) return r105Txt('Search failed: '+((r && r.error) || '')); const o = r105Txt(r.results.length ? 'Results:' : 'Nothing usable. Try simpler words'+(x.kind==='photo' ? '' : ', or kind photo')+'.'+(r.error ? ' ('+r.error+')' : '')); r.results.forEach(function(h){ o.push({type:'text', text:h.id+': '+h.title+' · '+h.w+'x'+h.h+(h.dur ? ' · '+Math.round(h.dur)+'s' : '')+' · '+h.licence}); if(h.img) o.push({type:'image', source:{type:'base64', media_type:h.img.type, data:h.img.data}}); }); return o; }
        say('Downloading footage'); const r = await A.stGet({id:x.id, dir:(await r105Dir(j))+'/B-roll'}); if(!r || !r.ok) return r105Txt('Couldn’t download it: '+((r && r.error) || ''));
        K.stock = K.stock || {}; K.stock[r.file] = {credit:r.credit, licence:r.licence}; if(r.picture) K.stock[r.picture] = K.stock[r.file]; persist('business'); return r105Txt('Downloaded, ready for "broll": '+r.file+' ('+Math.round(r.dur*10)/10+'s, '+r.w+'x'+r.h+')'+(r.picture ? '\nThe picture itself, for graphics: '+r.picture : '')+(r.credit ? '\nCredit required: '+r.credit : ''));
      }
      if(name==='graphic'){ say('Drawing a graphic: '+String(x.name || '').slice(0, 40)); const g = await r105Svg(j, x.svg), r = await A.clGfxSave({dir:(await r105Dir(j))+'/Graphics', name:x.name, png:g.png, svg:g.svg}); if(!r || !r.ok) return r105Txt('Couldn’t save it: '+((r && r.error) || '')); delete R103.img[r.path]; return [{type:'text', text:'Saved: '+r.path+'. This is how it looks (grey is transparent):'}, r105Seen(g.cv)]; }
    }catch(e){ return r105Txt('That didn’t work: '+String(e && e.message || e).slice(0, 300)); }
    const cut = (name==='render' || name==='finish') && x.cutlist;
    if(cut){
      const bi = arr(cut.graphics).find(function(g){ return g && g.type==='image' && !(/\.(png|jpe?g|webp)$/i.test(g.file || '') && r102Ok(j, g.file)); }); if(bi) return r105Txt('Not a picture from this client’s folders: '+bi.file);
      const m = r105Music(j), mf = cut.music && cut.music.file; if(m==='op' && mf && !r105MDirs().some(function(d){ return r105In(mf, d); })) return r105Txt('Not in the music library: '+mf);
      const bs = arr(cut.sfx).find(function(s){ return s && s.file && !r102Ok(j, s.file, true); }); if(bs) return r105Txt('Not in the sound folders: '+bs.file);
    }
    const n = arr(j.versions).length, r = await base.apply(this, arguments);
    if(cut && R105.fontBad && R105.fontBad.length) r.push({type:'text', text:'These fonts couldn’t be used, so the usual one was: '+R105.fontBad.join(', ')+'. Get exact names from files "fonts".'});
    if(name==='finish' && arr(j.versions).length > n){
      const v = r94Ver(j), cl = v.cutlist || {}, used = arr(cl.broll).concat(arr(cl.cuts), arr(cl.graphics).map(function(g){ return {file:g.type==='image' ? g.text : ''}; })).map(function(b){ return b.file; }).filter(function(f, i, L){ return f && K.stock && K.stock[f] && L.indexOf(f)===i; });
      v.stock = used.map(function(f){ return {name:r95Short(f), credit:K.stock[f].credit || ''}; }); if(cl.fonts && Object.keys(cl.fonts).length && !arr(R105.fontBad).length) K.fonts = cl.fonts;
      if(v.stock.length && v.plan && v.plan.notes){ const c = v.stock.map(function(s){ return s.credit; }).filter(Boolean); v.plan.notes.guesses = ['Free stock used: '+v.stock.map(function(s){ return s.name; }).join(', ')].concat(c.length ? ['Credit these in the post: '+c.join('; ')] : [], arr(v.plan.notes.guesses)); } persist('business');
    }
    return r;
  };
})(r95Tool);
// each version keeps its graphics in their own folder: the transparent clip for Premiere, and the pieces
r94App = (function(base){ return function(){ const A = base.apply(this, arguments); if(A && A===R103.app && A.clGfxFor && !Object.prototype.hasOwnProperty.call(A, 'edGfxMov')){ const mov = A.edGfxMov; Object.defineProperty(A, 'edGfxMov', {value:async function(o){ const g = await A.clGfxFor({dir:o.outDir, files:arr(R103.cl && R103.cl.graphics).filter(function(x){ return x.type==='image'; }).map(function(x){ return x.text; })}); return mov(Object.assign({}, o, {outDir:g || o.outDir})); }}); } return A; }; })(r94App);

// ---- what Op is told ----
r95AgentSys = (function(base){
  return function(j){
    const m = r105Music(j), K = r103Kit(j.clientId), A = r98A(); let t = base.apply(this, arguments);
    const mu = m==='op' ? 'You choose the music for this video from '+r95Name()+'’s library' : m==='none' ? 'This video has no music' : 'Use the song you were given';
    t = t.replace('You never choose a song yourself: use the one given; if there is none and the format needs one, finish with "ask".', mu+'.').replace('(which song for a music-led video, the hook', '(the hook').replace('music only the song you’re given.', m==='op' ? 'music only from the library folders.' : mu.toLowerCase()+'.')
      .replace('Graphics & logos (name any to use in your notes for the Premiere project):', 'Graphics & logos (files "assets" lists them; place them with type "image"):').replace('LUTs & looks (name the one to use in your notes):', 'LUTs & looks (set one with "grade"):').replace(/\nFonts:\n[\s\S]*?(?=\n\n# |$)/, '\nFonts: every font on this Mac (files "fonts")'+(A.font.length ? ', and the linked font folders' : '')+'.').replace(/B-roll is linked: call files "broll"[^\n]*\n|No B-roll folder is linked for this client\.\n/, '');
    return t+'\n\n# The client’s folder\n'+(K.dir || K.tmp ? (K.dir || K.tmp)+' (B-roll, Assets, Graphics)\n' : '')+
      '- B-roll: files "broll" covers every shoot of theirs. Look before you use a clip, then save a "note" on it. Cover lines it really matches.\n- Grade, sounds, fonts: use his LUT on every video, light sound effects where something lands, and fonts that fit the client.'+(K.fonts ? ' This client’s fonts so far (keep them unless asked): '+JSON.stringify(K.fonts)+'.' : '')+' Never a demo or personal-use font for a client.\n'+
      '- Stock: the client’s own footage always comes first. If it’s missing, soft, shaky or doesn’t show the idea, replace it with "stock" (search, look at the pictures, get, then check the clip). At most about a quarter of the video. Never use stock as if it were the client’s own job, team, customer or a before/after.\n'+
      '- Your own graphics: use "graphic" when a drawn picture explains it better than the built-in ones, 1 to 3 in a video, in one style with the client’s colours. Check how it came out and redo it if it isn’t clean.\n'+
      (m==='op' ? '\n# Music\nCall files "songs", choose by feel for this video, then listen (beats) to 2 or 3 before deciding. Under speech take an instrumental, gain_db about -20; when music leads, cut to its beats, gain_db about -2. Vary it: recent videos used '+(r105Recent().join('; ') || 'nothing yet')+'. If the video is better without music, leave it out. Say which song and why in your notes.\n' : '');
  };
})(r95AgentSys);
function r105Recent(){ return r94S().jobs.slice(-15).map(function(j){ const v = r94Ver(j); return v && v.cutlist && v.cutlist.music ? r105SongNm(r95Short(v.cutlist.music.file)) : ''; }).filter(function(x, i, L){ return x && L.indexOf(x)===i; }).slice(-8); }
r95AgentTask = (function(base){ return function(j){ const m = r105Music(j); return base.apply(this, arguments).replace('Song: none given.', m==='none' ? 'Music: none on this video.' : 'Music: you pick from the library.'); }; })(r95AgentTask);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments).replace(' (he picks songs, you never choose one yourself; for a music-led video with no song, ask him for one)', '. query "op picks" lets the editor choose from his library (the default), query "no music" leaves it out; don’t ask him for a song')+'\nThe editor also has each client’s folder (B-roll, Assets, Graphics), every font on the Mac, free stock footage, and draws its own graphics: put what he wants of those in the brief.'; }; })(r94ChatSys);
r94JobBrief = (function(base){ return function(j){ const o = JSON.parse(base.apply(this, arguments)); if(!o.song) o.song = r105Music(j)==='none' ? 'no music' : 'op picks'; return JSON.stringify(o); }; })(r94JobBrief);

// ---- what you see: the client's kit ----
function r105Tiles(d){ const i = R105.info[d]; return ['B-roll', 'Assets', 'Graphics'].map(function(s, k){ return '<button data-action="r105Open" data-id="'+encodeURIComponent(d+'/'+s)+'"><b>'+(i ? (i.ok ? [i.broll, i.assets, i.graphics][k] : '–') : '…')+'</b><span>'+s+'</span></button>'; }).join(''); }
r103KitHtml = (function(base){
  return function(j){
    const K = r103Kit(j.clientId); let h = base.apply(this, arguments); if(!r105App()) return h; if(K.dir) r105Look([K.dir]);
    const away = K.dir && R105.info[K.dir] && !R105.info[K.dir].ok, top = K.dir ? '<div class="r105-t">'+r105Tiles(K.dir)+'</div>'+(away ? '<div class="r98-none">The drive isn’t plugged in.</div>' : '') : r105S().root ? '<button class="btn btn-sm" data-action="r105One" data-id="'+escapeHtml(j.clientId || '')+'">Make the folder</button>' : '<button class="btn btn-sm" data-action="r105Root">Pick where client folders live</button>';
    const key = j.clientId+'|'+r105S().root; if(r105S().root && R105.sug[key]===undefined){ R105.sug[key] = []; r105App().clShoots({root:r105S().root, words:r105Name(j.clientId).toLowerCase().split(/[^a-z0-9]+/)}).then(function(L){ R105.sug[key] = arr(L); if(arr(L).length) renderView(); }).catch(function(){}); }
    const sug = arr(R105.sug[key]).filter(function(d){ return d!==K.dir && K.broll.indexOf(d) < 0; }).map(function(d){ return '<button class="r98-sug" data-action="r105Sug" data-id="'+encodeURIComponent(d)+'">+ '+escapeHtml(d.split('/').pop().trim())+'</button>'; }).join('');
    h = h.replace('<b>B-roll folder</b><span>Op covers lines with it</span>', '<b>More shoots</b><span>Older folders to pull from</span>').replace(/(<\/div>)(<div class="r103-k">)/, function(m, a, b){ return a+top+b; });
    return sug ? h.replace(/(<div class="r103-k">)(?=<div class="r103-h"><b>Videos to match)/, function(m){ return '<div class="r98-sugs">'+sug+'</div>'+m; }) : h;
  };
})(r103KitHtml);
ACTIONS.r105Sug = function(el, e, id){ const K = r103Kit(r94S().mk.clientId), d = decodeURIComponent(id); if(K.broll.indexOf(d) < 0) K.broll.push(d); persist('business'); playTick(); renderView(); };
ACTIONS.r105One = async function(el, e, id){ const r = await r105Make([id || '']); if(!r || !r.ok) showToast(r && r.why==='away' ? 'The drive isn’t plugged in.' : 'Couldn’t make the folder.', {icon:'&#128193;'}); renderView(); };

// ---- Assets: client folders, the Mac's fonts, free stock ----
r98AssetsHtml = (function(base){
  return function(){
    const A = r105App(); let h = base.apply(this, arguments); if(!A) return h; const S = r105S(), C = r94Clients(); r105Look(C.map(function(c){ return r103Kit(c.id).dir; }));
    if(!R105.fontN && !R105.fontAsk){ R105.fontAsk = 1; r105Fonts().then(function(){ renderView(); }).catch(function(){}); } if(R105.stock===null){ R105.stock = {}; A.stKey().then(function(r){ R105.stock = r || {}; renderView(); }).catch(function(){}); }
    const rows = S.root ? C.map(function(c){ const d = r103Kit(c.id).dir; return '<div class="r105-c"><b>'+escapeHtml(r90CliName(c.id))+'</b>'+(d ? '<div class="r105-t">'+r105Tiles(d)+'</div>' : '<button class="btn btn-sm" data-action="r105One" data-id="'+escapeHtml(c.id)+'">Make the folder</button>')+'</div>'; }).join('') : '';
    const cl = '<section class="r94-c r98-ac r105-cl"><div class="r98-ah"><i>&#128193;</i><h3>Client folders</h3><span class="r91-sp"></span><button class="btn btn-sm'+(S.root ? '' : ' btn-primary')+'" data-action="r105Root">'+(S.root ? escapeHtml(S.root.split('/').filter(Boolean).pop())+' · Change' : 'Pick where they live')+'</button></div>'+(rows ? '<div class="r105-cg">'+rows+'</div>' : '')+'</section>';
    const st = '<section class="r94-c r98-ac"><div class="r98-ah"><i>&#127758;</i><h3>Free stock</h3></div><div class="r98-ar"><div><b>Openverse & Wikimedia</b><span>Photos and some video</span></div><em>On</em></div><div class="r98-ar"><div><b>Pexels</b><span>The best free video</span></div>'+(R105.stock.pexels ? '<em>On</em><button class="r90-x" data-action="r105KeyDel" aria-label="Remove the key">&times;</button>' : '<button class="btn btn-ghost btn-sm" data-action="r105KeyGet">Get a free key</button>')+'</div>'+(R105.stock.pexels ? '' : '<div class="r104-nr"><input class="input input-sm" id="r105Key" type="password" placeholder="Paste the Pexels key"><button class="btn btn-sm btn-primary" data-action="r105Key">Save</button></div>')+'</section>';
    const fn = '<div class="r98-ar"><div><b>Every font on this Mac</b></div><em>'+(R105.fontN || '…')+'</em></div>';
    h = h.replace('<div class="r98-ag">', function(m){ return cl+m; }).replace(/<\/section><\/div><\/div>$/, function(m){ return '</section>'+st+'</div></div>'; });
    return h.replace(/(<h3>Fonts<\/h3>[\s\S]*?<\/button><\/div>)(<div class="r98-none">Nothing linked\.<\/div>)?/, function(m, a){ return a+fn; });
  };
})(r98AssetsHtml);
ACTIONS.r105KeyGet = function(){ const A = r105App(); if(A && A.opOpen) A.opOpen({url:'https://www.pexels.com/api/key/'}); };
ACTIONS.r105Key = async function(){ const i = document.getElementById('r105Key'); if(!i || !i.value.trim()) return; const r = await r105App().stKey(i.value); if(r && r.ok){ R105.stock = r; showToast('Pexels is on.', {icon:'&#127758;'}); } else showToast((r && r.error) || 'Couldn’t save it.', {icon:'&#127758;'}); renderView(); };
ACTIONS.r105KeyDel = async function(){ R105.stock = await r105App().stKey('') || {}; renderView(); };
// linking a font folder or coming back to Assets looks again
ACTIONS.r98APick = (function(base){ return async function(el, e, kind){ const r = await base.apply(this, arguments); if(kind==='font'){ R105.fonts = null; R105.fontN = 0; R105.fontAsk = 0; renderView(); } if(kind==='music') R105.songs = null; return r; }; })(ACTIONS.r98APick);
