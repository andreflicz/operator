// ============ ROUND 104 ============
// The journal ball opens the journal again and + makes a shoot; videos can be any length; notes for the Algorithm from
// Algorithm, Review and the phone; after a shoot, one button copies the footage off the cards into the right folder;
// Op sees the Studio and opens things on the Mac.
const R104 = {vols:null, from:[], sid:'', scan:null, busy:false, prog:null, n:0};
function r104App(){ return window.operatorApp && operatorApp.dumpScan ? operatorApp : null; }
function r104S(){ const b = state.business; if(!b.r104 || typeof b.r104!=='object') b.r104 = {dest:''}; return b.r104; }

// ---- any length ----
r94MakeHtml = (function(base){ return function(){ const j = r94S().mk; return base.apply(this, arguments).replace(/(<select class="input r94-len" id="r94Len">)/, function(m){ return m+'<option value="0"'+(Number(j.len)===0 ? ' selected' : '')+'>Any length</option>'; }); }; })(r94MakeHtml);
document.addEventListener('change', function(e){ if(e.target && e.target.id==='r94Len' && e.target.value==='0'){ r94S().mk.len = 0; persist('business'); } });
r94QueueHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/ · 0 sec/g, ' · any length'); }; })(r94QueueHtml);
r95AgentTask = (function(base){ return function(j){ return base.apply(this, arguments).replace('Target length: about 0 seconds (shorter if the footage can’t fill it).', 'Length: open. Use whatever length the script and footage earn: every good line, no padding.'); }; })(r95AgentTask);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nLength: "len" is seconds; "len":0 means any length (he leaves it open).'; }; })(r94ChatSys);

// ---- notes for the Algorithm ----
function r104Scopes(sel){ return [['general', 'Every video']].concat(arr(R93_NICHES).map(function(n){ return [n[0], n[1]]; })).map(function(x){ return '<option value="'+escapeHtml(x[0])+'"'+(x[0]===sel ? ' selected' : '')+'>'+escapeHtml(x[1])+'</option>'; }).join(''); }
function r104Note(text, scope){ text = String(text || '').trim().slice(0, 600); if(!text) return false; r93S().rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:text, scope:scope || 'general', from:'Note'}); persist('business'); return true; }
function r104NoteHtml(k, scope){ return '<div class="r104-n"><textarea class="input" id="r104T_'+k+'" rows="2" placeholder="A note for the Algorithm: what to do, or never do, next time"></textarea><div class="r104-nr"><select class="input input-sm" id="r104S_'+k+'">'+r104Scopes(scope)+'</select><button class="btn btn-sm btn-primary" data-action="r104Note" data-id="'+k+'">Save note</button></div></div>'; }
ACTIONS.r104Note = function(el, e, k){ const t = document.getElementById('r104T_'+k), s = document.getElementById('r104S_'+k); if(!t || !r104Note(t.value, s && s.value)) return; t.value = ''; playTick(); showToast('In the Algorithm.', {icon:'&#129504;'}); renderView(); };
r94AlgoHtml = (function(base){ return function(){ return base.apply(this, arguments).replace(/^(<div class="r94-algo[^"]*"><div class="r94-col">)/, function(m){ return m+'<section class="r94-c"><div class="r94-sh"><h3>Notes</h3></div>'+r104NoteHtml('algo', 'general')+'</section>'; }); }; })(r94AlgoHtml);
r94ReviewHtml = (function(base){ return function(){ const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); return j ? h.replace('</div></section><section class="r94-c r94-op">', function(m){ return '</div>'+r104NoteHtml('rev', j.niche)+m.slice(6); }) : h; }; })(r94ReviewHtml);
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); o.notes = r93S().rules.slice(0, 6).map(function(r){ return {text:r.text, scope:r.scope==='general' ? 'Every video' : r93NicheName(r.scope), date:r.date}; }); o.scopes = [['general', 'Every video']].concat(arr(R93_NICHES).map(function(n){ return [n[0], n[1]]; })); return o; }; })(r94PhoneEd);
r72PhoneCall = (function(base){ return function(name, a){ if(name==='edNote'){ a = a || {}; const ok = [['general']].concat(arr(R93_NICHES)).some(function(x){ return x[0]===a.scope; }); r104Note(a.text, ok ? a.scope : 'general'); try{ renderView(); }catch(e){} return Promise.resolve(r94PhoneEd()); } return base.apply(this, arguments); }; })(r72PhoneCall);

// ---- the footage, after a shoot ----
// which calendar entry a shoot is, and when its day's files belong to it (two shoots in a day split at the second one's start)
function r104Ev(s){ const L = arr(state.calendar.events).filter(function(e){ return e.date===s.date && (e.isShoot || /shoot/i.test(String(e.title || ''))); }); return L.find(function(e){ return e.linkedClient && e.linkedClient===s.clientId; }) || (L.length===1 && !L[0].linkedClient ? L[0] : null); }
function r104Window(s){
  const lo = localTs(s.date, '04:00'), hi = localTs(addDays(s.date, 1), '04:00'), ev = r104Ev(s); if(!ev || !ev.time) return [lo, hi];
  const T = arr(state.calendar.events).filter(function(e){ return e.date===s.date && e.time && (e.isShoot || /shoot/i.test(String(e.title || ''))); }).map(function(e){ return localTs(e.date, e.time) - 3600000; }).sort(function(a, b){ return a - b; }), me = localTs(ev.date, ev.time) - 3600000, nx = T.find(function(t){ return t > me; });
  return [T[0]===me ? lo : me, nx || hi];
}
// "Mark recorded" times say which clips are which video (only if they were ticked as he shot, not all at once later)
function r104Sub(f, s){
  const R = arr(s.videos).filter(function(v){ return v.rec && todayStr(new Date(v.rec))===s.date; }).sort(function(a, b){ return a.rec - b.rec; });
  if(R.length < 2 || R[R.length - 1].rec - R[0].rec < 5*60000*(R.length - 1)) return '';
  const i = R.findIndex(function(v){ return f.at <= v.rec + 60000; }); return i < 0 ? 'Other' : (i + 1)+' '+r104Nm(R[i].title);
}
function r104Nm(t){ return String(t || '').replace(/[\/:\\*?"<>|\u0000-\u001f]+/g, ' ').replace(/^\.+/, '').replace(/\s+/g, ' ').trim().slice(0, 70) || 'Untitled'; }
function r104Folder(s){ const ev = r104Ev(s), c = r90Cli(s.clientId); return r104Nm(c ? (c.business || c.name) : r95Name()==='you' ? 'Me' : r95Name())+'/'+s.date+(ev && ev.title ? ' '+r104Nm(ev.title) : ' Shoot'); }
async function r104Scan(){
  const A = r104App(), s = r90Find(R104.sid), n = ++R104.n; R104.scan = null; if(!A || !s || !R104.from.length){ addSheetRefresh('r104Dump'); return; }
  R104.scan = 'busy'; addSheetRefresh('r104Dump'); const w = r104Window(s); let r; try{ r = await A.dumpScan({dirs:R104.from, from:w[0], to:w[1]}); }catch(e){ r = null; }
  if(n!==R104.n) return; R104.scan = {files:arr(r && r.files).map(function(f){ return Object.assign(f, {sub:r104Sub(f, s)}); })}; addSheetRefresh('r104Dump');
}
async function r104Open(sid){
  const A = r104App(); if(!A){ showToast('Open Operator on the Mac.'); return; }
  const s = r90Find(sid) || r97Shoot(); if(!s){ showToast('Make the shoot first.'); return; }
  if(!R104.busy){ R104.sid = s.id; R104.prog = null; R104.scan = null; R104.vols = null; }
  addSheetOpen('r104Dump', r104Sheet); if(R104.busy) return;
  try{ R104.vols = arr(await A.dumpVols()); }catch(e){ R104.vols = []; }
  R104.from = R104.vols.filter(function(v){ return v.card; }).map(function(v){ return v.path; }); await r104Scan();
}
function r104Sz(b){ return b >= 1e9 ? (b/1e9).toFixed(b >= 1e11 ? 0 : 1)+' GB' : Math.max(1, Math.round(b/1e6))+' MB'; }
function r104Sheet(){
  const s = r90Find(R104.sid); if(!s) return asHead('&#128190;', 'Upload footage'); const D = r104S(), P = R104.prog, F = R104.scan && R104.scan!=='busy' ? R104.scan.files : null;
  const head = asHead('&#128190;', 'Upload footage')+'<div class="r104-w"><b>'+escapeHtml(r90CliName(s.clientId))+'</b><span>'+escapeHtml(fmtDateShort(s.date))+'</span></div>';
  if(R104.busy || (P && P.end)){
    const done = P && P.end, pc = P && P.total ? Math.round(100*P.bytes/P.total) : 0;
    return head+'<div class="r104-p"><div class="r104-b"><i style="width:'+(done && P.ok ? 100 : pc)+'%"></i></div><span>'+escapeHtml(done ? (P.ok ? P.copied+' copied'+(P.skipped ? ', '+P.skipped+' already there' : '')+'. Checked, and nothing on the card was touched.' : P.error || 'Stopped') : (P ? P.i+' of '+P.n+' · '+P.name : 'Starting'))+'</span></div>'+
      '<div class="as-f">'+(done ? (P.dir ? '<button class="btn btn-ghost" data-action="r104Show">Show in Finder</button>' : '')+'<button class="btn btn-primary hs-go" data-action="addSheetClose">Done</button>' : '<button class="btn btn-ghost" data-action="r104Stop">Stop</button>')+'</div>';
  }
  const vols = (R104.vols || []).concat(R104.from.filter(function(d){ return !(R104.vols || []).some(function(v){ return v.path===d; }); }).map(function(d){ return {path:d, name:d.split('/').pop()}; }));
  const from = '<div class="r104-v">'+vols.map(function(v){ return '<button class="'+(R104.from.indexOf(v.path) >= 0 ? 'is-on' : '')+'" data-action="r104From" data-id="'+encodeURIComponent(v.path)+'">'+escapeHtml(v.name)+'</button>'; }).join('')+'<button data-action="r104Pick">+ Folder</button></div>';
  let found = !R104.from.length ? '<div class="r98-none">'+(R104.vols ? 'Plug in the card, or pick where the clips are.' : 'Looking for cards…')+'</div>' : R104.scan==='busy' || !F ? r101Load('Finding the clips from that day') : '';
  if(F && R104.from.length){ const G = {}; F.forEach(function(f){ const g = G[f.sub] = G[f.sub] || {n:0, b:0}; g.n++; g.b += f.size; }); found = F.length ? '<div class="r104-f">'+Object.keys(G).sort(function(a, b){ return a.localeCompare(b, undefined, {numeric:true}); }).map(function(k){ return '<div><b>'+escapeHtml(k || 'All clips')+'</b><span>'+G[k].n+' file'+(G[k].n===1 ? '' : 's')+' · '+r104Sz(G[k].b)+'</span></div>'; }).join('')+'</div>' : '<div class="r98-none">Nothing filmed that day in there.</div>'; }
  return head+'<div class="r98-h">From</div>'+from+'<div class="r98-h">To</div><div class="r104-d"><span title="'+escapeHtml(D.dest)+'">'+(D.dest ? escapeHtml(D.dest.split('/').pop()+' / '+r104Folder(s).replace('/', ' / ')) : 'Pick your footage folder (a drive or a synced cloud folder)')+'</span><button class="btn btn-sm" data-action="r104Dest">'+(D.dest ? 'Change' : 'Pick')+'</button></div>'+found+
    '<div class="as-f"><button class="btn btn-primary hs-go" data-action="r104Go"'+(F && F.length && D.dest ? '' : ' disabled')+'>Upload the footage</button></div>';
}
ACTIONS.r104Open = function(el, e, id){ r104Open(id); };
ACTIONS.r104From = function(el, e, id){ const d = decodeURIComponent(id), i = R104.from.indexOf(d); if(i < 0) R104.from.push(d); else R104.from.splice(i, 1); r104Scan(); };
ACTIONS.r104Pick = async function(){ const r = await r104App().edPickFolder(), d = r && (r.dir || r); if(typeof d==='string' && R104.from.indexOf(d) < 0){ R104.from.push(d); r104Scan(); } };
ACTIONS.r104Dest = async function(){ const d = await r104App().dumpPickDest(); if(d){ r104S().dest = d; persist('business'); addSheetRefresh('r104Dump'); } };
ACTIONS.r104Stop = function(){ r104App().dumpStop(); };
ACTIONS.r104Show = function(){ if(R104.prog && R104.prog.dir) operatorApp.edReveal(R104.prog.dir); };
ACTIONS.r104Go = function(){ r104Go(); };
async function r104Go(){
  const s = r90Find(R104.sid), D = r104S(), F = R104.scan && R104.scan.files; if(R104.busy || !s || !D.dest || !F || !F.length) return false;
  R104.busy = true; R104.prog = null; addSheetRefresh('r104Dump'); renderView(); let r;
  try{ r = await r104App().dumpStart({dest:D.dest, folder:r104Folder(s), files:F.map(function(f){ return {path:f.path, sub:f.sub}; })}); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  R104.busy = false; R104.prog = Object.assign({end:true}, r || {ok:false}); if(r && r.ok){ s.footage = {dir:r.dir, n:F.length, at:Date.now()}; persist('business'); playPositive(); showToast(r90CliName(s.clientId)+': footage uploaded.', {icon:'&#128190;'}); }
  addSheetRefresh('r104Dump'); renderView(); return !!(r && r.ok);
}
setTimeout(function(){ if(window.operatorApp && operatorApp.onDump) operatorApp.onDump(function(p){ if(R104.busy){ R104.prog = p; addSheetRefresh('r104Dump'); } }); }, 0);
r97Html = (function(base){ return function(){ const s = r97Shoot(); return base.apply(this, arguments).replace('<div class="r98-ha">', function(m){ return !s || s.date > todayStr() || !r104App() ? m : m+'<button class="btn btn-sm'+(s.footage ? ' btn-ghost' : ' btn-primary')+'" data-action="r104Open" data-id="'+s.id+'">'+(R104.busy && R104.sid===s.id ? 'Uploading…' : s.footage ? '&#10003; Footage uploaded' : '&#128190; Upload footage')+'</button>'; }); }; })(r97Html);

// ---- Op: the Studio, the footage, and opening things on the Mac ----
OP_TOOLS.push({name:'studio_status', description:'See every video in the Studio: client, title, status (queued, planning, rendering, waiting, review, done, failed), what it’s doing, versions, Op’s open questions.', input_schema:{type:'object', properties:{}}},
  {name:'studio_redo', description:'Ask the editor for a new version of a video that is in review, done, waiting or failed, with his notes.', input_schema:{type:'object', properties:{video:{type:'string', description:'Title or client, a few words'}, notes:{type:'string'}}, required:['video', 'notes']}},
  {name:'upload_footage', description:'After a shoot: copy the footage off the plugged-in cards into that shoot’s folder, sorted by the shoot’s calendar entry and clip times. Opens the upload window, and starts if the card and his footage folder are known.', input_schema:{type:'object', properties:{client:{type:'string'}, date:{type:'string', description:'YYYY-MM-DD, default the latest shoot'}}}},
  {name:'open_on_mac', description:'Open an app, a file or folder (full path), or a website on his Mac. Only what he asked for.', input_schema:{type:'object', properties:{app:{type:'string'}, path:{type:'string'}, url:{type:'string'}}}});
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='studio_status') return JSON.stringify(r94S().jobs.filter(function(j){ return !j.drop; }).slice(-15).map(function(j){ return {title:j.title, client:r94CliName(j), status:j.status, doing:j.stage, versions:arr(j.versions).length, error:j.err || undefined}; }));
    if(name==='studio_redo'){
      const q = String(x.video || '').toLowerCase(), L = r94S().jobs.filter(function(j){ return !j.drop && ['review', 'done', 'failed', 'waiting'].indexOf(j.status) >= 0 && (String(j.title || '')+' '+r94CliName(j)).toLowerCase().indexOf(q) >= 0; }); if(!q || !L.length) return 'no video like that to redo';
      if(L.length > 1) return 'which one: '+L.slice(-5).map(function(j){ return j.title; }).join('; '); const j = L[0]; j.redo = String(x.notes || '').slice(0, 2000); r94Push(j, 'me', j.redo); j.status = 'queued'; j.prog = 0; j.stage = R94_STAGE.queued; persist('business'); setTimeout(r94Work, 50); renderView(); return 'new version of “'+j.title+'” is in the queue';
    }
    if(name==='upload_footage') return (async function(){
      const q = String(x.client || '').toLowerCase(), s = r90Shoots().filter(function(s){ return s.date <= todayStr() && (!x.date || s.date===x.date) && (!q || r90CliName(s.clientId).toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return a.date < b.date ? 1 : -1; })[0]; if(!s) return 'no shoot like that';
      if(R104.busy) return 'already uploading one'; await r104Open(s.id); const F = R104.scan && R104.scan.files; if(!R104.from.length) return 'no card is plugged in; the upload window is open so he can pick where the clips are'; if(!F || !F.length) return 'no clips from '+s.date+' on the card'; if(!r104S().dest) return 'the upload window is open; he needs to pick his footage folder once'; r104Go(); return 'uploading '+F.length+' files for '+r90CliName(s.clientId)+' '+s.date;
    })();
    if(name==='open_on_mac') return (async function(){ const A = window.operatorApp; if(!A || !A.opOpen) return 'only on the Mac'; const r = await A.opOpen({app:x.app, path:x.path, url:x.url}); return r && r.ok ? 'opened' : (r && r.error) || 'couldn’t open it'; })();
    return base.apply(this, arguments);
  };
})(opRunTool);
