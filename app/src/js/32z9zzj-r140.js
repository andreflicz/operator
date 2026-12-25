// ============================================================
// ROUND 140: his notes of Dec 25, 4:44–5:02 PM
//  1) Marks never go into Op's chat. Ratings are saved to what Op knows about the clips (for every later video);
//     "Make vN" shows as one short line in the chat and the editor gets the full list behind it.
//     A re-cut that was stopped (or failed) gives his changes back, so he can press Make vN again.
//  2) The changes tray is a tidy list: one row per shot, nothing clipped.
//  3) Post rows: play · title ……… Posted · Post · ⋯   (Finder and "Not posting" live in the menu)
//  4) One Meta key for the team: the Analyst reads each client's posts and ads through it (and compares them),
//     and a post can go out through Meta after he approves it (his press, one confirm, nothing by itself).
//  5) Leaner editor instructions: only this video's niche playbook is sent.
// ============================================================
const R140 = {brief:{}, mt:null, mtBusy:false, read:{}, keyBusy:false, keyErr:'', posting:{}};
function r140S(){ const S = r94S(); if(!S.r140 || typeof S.r140!=='object') S.r140 = {}; const X = S.r140; if(!X.mt || typeof X.mt!=='object') X.mt = {}; return X; }
function r140Top(j){ return Math.max.apply(null, [0].concat(arr(j.versions).map(function(x){ return x.v; }))); }

// ================= 1) marks stay out of the chat =================
const R140_RE = /^Make v(\d+) from v(\d+)\. He went through it shot by shot/;
function r140Short(full){
  const m = R140_RE.exec(full), sec = function(h){ const i = full.indexOf('\n'+h+'\n'); if(i < 0) return 0; const rest = full.slice(i + h.length + 2).split('\n\n')[0]; return rest.split('\n').filter(function(l){ return /^- /.test(l); }).length; };
  const s = sec('Shot by shot:'), w = sec('The whole video:'), note = /\n\nIn his words: “/.test(full), parts = [];
  if(s) parts.push(s+' shot'+(s===1 ? '' : 's')); if(w) parts.push('the whole video'); if(note) parts.push('a note');
  return 'Make v'+m[1]+(parts.length ? ' · '+parts.join(' · ') : '');
}
r94Chat = (function(base){ return function(id, text){
  const j = r94Job(id), full = String(text || '');
  if(j && R140_RE.test(full) && typeof r109On==='function' && r109On() && j!==r94S().mk && arr(j.versions).length){
    const short = r140Short(full), more = (/\n\nIn his words: “([\s\S]*?)”(?=\n\n|$)/.exec(full) || [])[1] || '';
    R140.brief[j.id] = {short:short, full:full, more:more}; setTimeout(function(){ delete R140.brief[j.id]; }, 4000);
    return base.call(this, id, short);
  }
  return base.apply(this, arguments);
}; })(r94Chat);
r94Push = (function(base){ return function(j, who, text, x){
  const B = j && who==='me' && R140.brief[j.id];
  if(B && B.short===String(text)){ delete R140.brief[j.id]; return base.call(this, j, who, text, Object.assign({}, x || {}, {r140:B.full, r140More:B.more})); }
  return base.apply(this, arguments);
}; })(r94Push);
// the editor reads the full list where the chat shows the short line (only for what he asked since the last edit)
function r140Swap(j, s, since){
  s = String(s || ''); arr(j.chat).forEach(function(m){ if(m.who!=='me' || m.r140==null || !(m.at > since)) return; const i = s.indexOf(m.text); if(i < 0) return; s = s.slice(0, i)+(m.r140X ? '' : m.r140)+s.slice(i + m.text.length); });
  return s;
}
r109Next = (function(base){ return function(j){ const s = r140Swap(j, base.apply(this, arguments), j.r109At || 0).replace(/\n{3,}/g, '\n\n').trim(); return s || 'Carry on.'; }; })(r109Next);
r109First = (function(base){ return async function(j){ const s = await base.apply(this, arguments); return typeof s==='string' ? r140Swap(j, s, j.r109At || 0) : s; }; })(r109First);
// older chats: the long lists that were written into the chat become one short line (the editor still has them)
function r140Tidy(j){ arr(j.chat).forEach(function(m){ if(m.who==='me' && m.r140==null && R140_RE.test(m.text)){ m.r140 = m.text; m.r140More = (/\n\nIn his words: “([\s\S]*?)”(?=\n\n|$)/.exec(m.text) || [])[1] || ''; m.text = r140Short(m.r140); } }); }
setTimeout(function(){ try{ arr(r94S().jobs).forEach(r140Tidy); }catch(e){} }, 0);
// a re-cut that never came (stopped or failed): his changes go back into the tray
function r140Back(j){
  if(!j || ['review', 'failed'].indexOf(j.status) < 0 || (R94.chat && R94.chat[j.id]) || R94.job===j.id) return 0;
  r140Tidy(j); let m = null; const L = arr(j.chat); for(let i = L.length - 1; i >= 0; i--){ if(L[i].who==='me' && L[i].r140!=null){ m = L[i]; break; } }
  if(!m || m.r140X) return 0; const want = Number((/^Make v(\d+)/.exec(m.text) || [])[1]) || 0; if(!want || r140Top(j) >= want) return 0;
  let n = 0; const near = function(x){ return x.job===j.id && x.sent && Math.abs(x.sent - m.at) < 8000; };
  r129S().r129M.forEach(function(x){ if(near(x) && !R137_KEEP[x.tag]){ x.sent = 0; n++; } }); r137S().r137V.forEach(function(x){ if(near(x)){ x.sent = 0; n++; } });
  if(m.r140More && !String(r137S().r137T[j.id] || '').trim()){ r137S().r137T[j.id] = m.r140More; n++; }
  m.r140X = 1; m.text = m.text.split(' · ')[0]+' · not made'; setTimeout(function(){ persist('business'); }, 0);
  return n;
}
window.r140Back = r140Back;
r94ChatHtml = (function(base){ return function(j){ try{ if(j && j.chat) r140Tidy(j); }catch(e){} return base.apply(this, arguments); }; })(r94ChatHtml);

// ---- what Op knows about the clips (the backlog his ratings go to) ----
function r140MemList(cid){ const J = {}; r94S().jobs.forEach(function(j){ J[j.id] = j; }); return r129S().r129M.filter(function(m){ const j = J[m.job]; return m.tag!=='note' ? (!cid || (j && j.clientId===cid)) : false; }).slice().sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); }); }
function r140TagName(m){ const r = R135_RATE.concat(R137_FIX).find(function(x){ return x[0]===m.tag; }); return m.tag==='use' ? 'Good' : r ? r[1] : r129TagWord(m); }
function r140MemHtml(){
  const cid = ui.r140Mc || '', L = r140MemList(cid), n = {}; L.forEach(function(m){ const k = r140TagName(m); n[k] = (n[k] || 0) + 1; });
  const cl = r94Clients().filter(function(c){ return r140MemList(c.id).length; });
  return asHead('&#127916;', 'What Op knows about your clips')+'<div class="r140-mem">'+
    (cl.length > 1 ? '<div class="r139-af r140-mf"><button class="'+(cid ? '' : 'is-on')+'" data-action="r140MemC" data-id="">All</button>'+cl.map(function(c){ return '<button class="'+(cid===c.id ? 'is-on' : '')+'" data-action="r140MemC" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+'</button>'; }).join('')+'</div>' : '')+
    (L.length ? '<div class="r140-ms">'+Object.keys(n).sort(function(a, b){ return n[b] - n[a]; }).map(function(k){ return '<span><b>'+n[k]+'</b>'+escapeHtml(k)+'</span>'; }).join('')+'</div>'+
      '<div class="r140-ml">'+L.slice(0, 80).map(function(m){ const j = r94Job(m.job); return '<div class="r140-mr"><i class="is-'+escapeHtml(m.tag==='use' ? 'good' : m.tag)+'"></i><b>'+escapeHtml(r129Base(m.clip).replace(/\.\w+$/, ''))+'</b><span>'+r129F(m.a)+'–'+r129F(m.b)+' s</span><em>'+escapeHtml(r140TagName(m))+'</em><span class="r140-mv">'+escapeHtml(j ? j.title || 'Video' : '')+'</span><button data-action="r140MemX" data-id="'+m.id+'" aria-label="Forget this">&#215;</button></div>'; }).join('')+'</div>'
      : '<div class="r140-me">Rate a shot in Review and it lands here.</div>')+'</div>';
}
ACTIONS.r140Mem = function(){ const X = typeof r135Now==='function' ? r135Now() : null; ui.r140Mc = X && X.j.clientId && r140MemList(X.j.clientId).length ? X.j.clientId : ''; addSheetOpen('r140Mem', r140MemHtml); };
ACTIONS.r140MemC = function(el, e, id){ ui.r140Mc = id || ''; addSheetRefresh('r140Mem'); };
ACTIONS.r140MemX = function(el, e, id){ const S = r129S(); S.r129M = S.r129M.filter(function(m){ return m.id!==id; }); persist('business'); addSheetRefresh('r140Mem'); try{ renderView(); }catch(x){} };
r121MkHtml = (function(base){ return function(j){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r121-mk') < 0) return h;
  return h.replace(/(<div class="r121-mk">[\s\S]*?<span class="r91-sp"><\/span>)/, function(m){ return m+'<button class="r121-mt r140-kb" data-action="r140Mem" title="What Op knows about your clips">Clip notes</button>'; }); }; })(r121MkHtml);

// ================= 2) the changes tray: one row per shot =================
r135TlHtml = (function(base){ return function(j, v){
  try{ r140Back(j); }catch(e){}
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('class="r137-ch"') < 0) return h;
  const C = r137Changes(j, v), by = {}, ord = []; C.forEach(function(c){ const k = c.shot || 0; if(!by[k]){ by[k] = []; ord.push(k); } by[k].push(c); });
  const rows = ord.map(function(k){ return '<div class="r140-row">'+(k ? '<button class="r140-n" data-action="r135Pick" data-id="'+(k - 1)+'" title="Go to shot '+k+'">'+k+'</button>' : '<i class="r140-n">&#9835;</i>')+'<div class="r140-its">'+
    by[k].map(function(c){ return '<span'+(/^“/.test(c.text) ? ' class="is-note"' : '')+'><u>'+escapeHtml(c.text)+'</u><button data-action="r137ChX" data-id="'+c.k+c.id+'" aria-label="Remove">&#215;</button></span>'; }).join('')+'</div></div>'; }).join('');
  return h.replace(/<div class="r137-ch">[\s\S]*?<\/div>(?=<textarea class="input" id="r137More")/, function(){ return '<div class="r137-ch r140-ch">'+rows+'</div>'; });
}; })(r135TlHtml);

// ================= 3) Post rows =================
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r94PostOpen') < 0) return h;
  const t = r124Tpl(h); let n = 0;
  t.content.querySelectorAll('.r94-q').forEach(function(row){ const po = row.querySelector('[data-action="r94PostOpen"][data-id]'); if(!po) return; const id = po.getAttribute('data-id'); n++;
    row.classList.add('r140-q');
    row.querySelectorAll('[data-action="r124Finder"], [data-action="r94OpenVid"], [data-action="r98Skip"]').forEach(function(b){ b.remove(); });
    const ic = row.querySelector('.r94-qn'); if(ic){ ic.classList.add('r140-pl'); ic.setAttribute('data-action', 'r94OpenVid'); ic.setAttribute('data-id', id); ic.setAttribute('role', 'button'); ic.setAttribute('aria-label', 'Watch'); if(!ic.querySelector('img')) ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>'; }   // (Round 128's frame of the video stays; it is the play button now)
    const w = row.querySelector('.r94-qw'); if(w){ w.setAttribute('data-action', 'r94OpenVid'); w.setAttribute('data-id', id); }
    const pd = row.querySelector('[data-action="r130Posted"]'); if(pd){ pd.className = 'r140-pd'; pd.textContent = 'Posted'; }
    po.className = 'r140-po';
    po.insertAdjacentHTML('afterend', '<button class="r140-mo" data-action="r140More" data-id="'+id+'" aria-label="More"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button>'); });
  return n ? t.innerHTML : h; }; })(r91ScheduleHtml);
ACTIONS.r140More = function(el, e, id){ const b = el.getBoundingClientRect(); ctxShow(ci('r140Mn', 'Watch', {a:id, b:'watch'})+ci('r140Mn', 'Show in Finder', {a:id, b:'finder'})+ci('r140Mn', 'Not posting this', {a:id, b:'skip'}), Math.max(12, b.right - 190), b.bottom + 6); };

// ================= 5) leaner instructions: only this video's niche playbook =================
const R140_NICHE = {contracting:/^## \d+\. Contracting/, retail:/^## \d+\. Supermarket/, personal:/^## \d+\. Personal brand/};
r94Brain = (function(base){ return function(niche){ const s = base.apply(this, arguments), re = R140_NICHE[niche]; if(typeof s!=='string' || !re) return s;
  const a = s.indexOf('\n# Part 2'), b = s.indexOf('\n# Part 3'); if(a < 0 || b < a) return s;
  const P = s.slice(a + 1, b).split(/\n(?=## \d+\. )/), mine = P.slice(1).filter(function(x){ return re.test(x); }); if(mine.length!==1 || P.length < 3) return s;
  return s.slice(0, a + 1)+P[0].replace(/\s+$/, '')+'\n\n'+mine[0].replace(/\s+$/, '')+'\n\n(The other niches’ playbooks are left out: they do not apply to this video.)\n'+s.slice(b); }; })(r94Brain);

// ================= 4) one Meta key for the team =================
function r140App(){ const A = r94App(); return A && A.mtGet && A.mtAccounts ? A : null; }
function r140Re(){ try{ addSheetRefresh('r140Meta'); }catch(e){} try{ addSheetRefresh('r139Who'); }catch(e){} try{ if(ui.view==='content' && ui.ctTab==='workers') renderView(); }catch(e){} }
function r140L(cid){ const K = r103Kit(cid); if(!K.mt || typeof K.mt!=='object') K.mt = {}; return K.mt; }
function r140Linked(cid){ const L = r103Kit(cid).mt; return !!(L && (L.ig || L.ad)); }
async function r140Load(force){
  const A = r140App(); if(!A) return null; if(R140.mtBusy) return R140.mt; if(R140.mt && !force && Date.now() - R140.mt.at < 10*60000) return R140.mt;
  R140.mtBusy = true; r140Re(); let r = null, ads = [], adErr = '';
  try{ r = await A.mtAccounts(!!force); }catch(e){}
  if(r && r.ok){ try{ const a = await A.mtGet('/me/adaccounts', {fields:'name,account_id,currency,account_status', limit:'100'}); if(a && a.ok) ads = arr(a.data && a.data.data).map(function(x){ return {id:'act_'+x.account_id, name:x.name || 'Ad account '+x.account_id, currency:x.currency || 'USD'}; }); else adErr = (a && a.error) || ''; }catch(e){} }
  R140.mt = r && r.ok ? {ok:true, at:Date.now(), who:r.who || '', accounts:arr(r.accounts), ads:ads, adErr:adErr} : {ok:false, at:Date.now(), noKey:!!(r && r.noKey), error:r && r.noKey ? '' : (r && r.error) || 'Couldn’t reach Meta'};
  R140.mtBusy = false; if(R140.mt.ok){ r140Auto(); r140S().ok = {at:Date.now(), who:R140.mt.who}; } else if(R140.mt.noKey) delete r140S().ok;
  r140Re(); return R140.mt;
}
function r140Igs(){ return R140.mt && R140.mt.ok ? R140.mt.accounts.filter(function(a){ return a.platform==='instagram' && a.igId; }) : []; }
// link what is obvious by name (only when exactly one account fits); he can change any of it
function r140Auto(){
  if(!R140.mt || !R140.mt.ok) return; let n = 0; const igs = r140Igs(), ads = R140.mt.ads, norm = r139Norm;
  r94Clients().forEach(function(c){ const L = r140L(c.id), K = r103Kit(c.id), nm = norm(c.business || c.name || ''), h = String(apHandle(K.ig || '') || '').toLowerCase(); if(!nm) return;
    const pad = function(x){ return ' '+x+' '; }, fits = function(s){ s = norm(s); return !!s && (s===nm || s.replace(/ /g, '')===nm.replace(/ /g, '') || (nm.length >= 5 && pad(s).indexOf(pad(nm)) >= 0) || (s.length >= 5 && pad(nm).indexOf(pad(s)) >= 0)); };   // (whole words only)
    if(!L.ig){ const m = igs.filter(function(a){ return (h && String(a.username || '').toLowerCase()===h) || fits(a.displayName) || fits(a.profileName) || fits(String(a.username || '').replace(/[._]/g, ' ')); }); if(m.length===1){ r140SetIg(c.id, m[0].igId); n++; } }
    if(!L.ad){ const m = ads.filter(function(a){ return fits(a.name) || (K.adAcc && norm(a.name)===norm(K.adAcc)); }); if(m.length===1){ L.ad = m[0].id; L.adName = m[0].name; n++; } } });
  if(n) persist('business');
}
function r140SetIg(cid, igId){ const L = r140L(cid), a = r140Igs().find(function(x){ return x.igId===igId; }); if(!a){ delete L.ig; delete L.user; delete L.page; return; } L.ig = a.igId; L.user = a.username || a.displayName || ''; L.page = a.pageId || ''; if(a.username) r103Kit(cid).ig = a.username; }
const R140_HOW = [['Make a system user', 'business.facebook.com → Settings → Users → System users → Add. Name it “Operator”, role Admin.'],
  ['Give it the clients', 'Assign assets: every client’s Page, Instagram account and ad account. Pages and Instagram with Content, ad accounts with View performance.'],
  ['Make the key', 'Generate new token → your app → expiry Never → tick pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic, instagram_content_publish, instagram_manage_insights, read_insights, ads_read, business_management.'],
  ['Paste it here', 'One key covers every client. Add a client later: assign their assets to the system user, then press Refresh.']];
function r140MetaHtml(){
  const A = r140App(), M = R140.mt, busy = R140.mtBusy;
  if(!A) return asHead('&#128279;', 'Meta')+'<div class="r140-mt"><div class="r140-me">This needs the Mac app.</div></div>';
  const head = asHead('&#128279;', 'Meta');
  if(!M || !M.ok){
    return head+'<div class="r140-mt">'+(busy && !M ? '<div class="r140-me">Checking…</div>' : '<div class="r140-k"><input class="input" id="r140Key" type="password" autocomplete="off" spellcheck="false" placeholder="Meta key (starts with EAA)"><button class="btn btn-primary" data-action="r140Key"'+(R140.keyBusy ? ' disabled' : '')+'>'+(R140.keyBusy ? 'Checking…' : 'Connect')+'</button></div>'+
      (R140.keyErr || (M && M.error) ? '<div class="r139-pe">'+escapeHtml(R140.keyErr || M.error)+'</div>' : '')+
      '<ol class="r140-how">'+R140_HOW.map(function(s){ return '<li><b>'+s[0]+'</b><span>'+s[1]+'</span></li>'; }).join('')+'</ol>')+'</div>';
  }
  const igs = r140Igs(), ads = M.ads, X = r139S(), sel = function(kind, cid, cur, opts, none){ return '<select class="input" data-r140'+kind+'="'+cid+'"><option value="">'+none+'</option>'+opts.map(function(o){ return '<option value="'+escapeHtml(o[0])+'"'+(o[0]===cur ? ' selected' : '')+'>'+escapeHtml(o[1])+'</option>'; }).join('')+'</select>'; };
  const rows = r94Clients().map(function(c){ const L = r140L(c.id), P = X.prof[c.id], D = r140S().mt[c.id], rd = R140.read[c.id], on = L.ig || L.ad;
    const line = D && D.err ? '<div class="r139-pe">'+escapeHtml(D.err)+'</div>' : on && P && P.via==='meta' && P.at ? '<div class="r139-pe is-ok">'+escapeHtml([arr(P.posts).length+' posts', (P.hit || 0)+' matched to our videos', D && arr(D.ads).length ? D.ads.length+' ads' : ''].filter(Boolean).join(' · '))+'</div>' : '';
    return '<div class="r140-cn">'+escapeHtml(r126CliLabel(c))+'</div><div class="r140-cr">'+sel('ig', c.id, L.ig || '', igs.map(function(a){ return [a.igId, '@'+(a.username || a.displayName)]; }), 'No Instagram')+sel('ad', c.id, L.ad || '', ads.map(function(a){ return [a.id, a.name]; }), 'No ad account')+
      '<button class="btn btn-sm btn-ghost" data-action="r140Read" data-id="'+c.id+'"'+(rd || !on ? ' disabled' : '')+'>'+(rd ? 'Reading…' : P && P.via==='meta' && P.at ? r132Ago(P.at) : 'Read')+'</button></div>'+line; }).join('');
  return head+'<div class="r140-mt"><div class="r140-ok"><i></i><b>Connected'+(M.who ? ' as '+escapeHtml(M.who) : '')+'</b><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r140Refresh"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Refreshing…' : 'Refresh')+'</button><button class="btn btn-sm btn-ghost" data-action="r140Forget">Remove key</button></div>'+
    (M.adErr ? '<div class="r139-pe">Ad accounts: '+escapeHtml(M.adErr)+'</div>' : '')+
    '<div class="r140-cl">'+rows+'</div></div>';
}
ACTIONS.r140Meta = function(){ addSheetOpen('r140Meta', r140MetaHtml); r140Load(false); };
ACTIONS.r140Key = async function(){ const A = r140App(), i = document.getElementById('r140Key'), v = i ? i.value.trim() : ''; if(!A || R140.keyBusy) return; if(!v){ if(i) i.focus(); return; }
  R140.keyBusy = true; R140.keyErr = ''; r140Re(); let r = null; try{ r = await A.mtKey(v); }catch(e){ r = {ok:false, error:r126Plain(e)}; }
  R140.keyBusy = false; if(!r || !r.ok){ R140.keyErr = (r && r.error) || 'Meta didn’t accept that key.'; r140Re(); return; }
  await r140Load(true); try{ if(typeof r93ZnLoad==='function') r93ZnLoad(true); }catch(e){} playTick(); };
ACTIONS.r140Refresh = function(){ r140Load(true); try{ if(typeof r93ZnLoad==='function') r93ZnLoad(true); }catch(e){} };
ACTIONS.r140Forget = async function(){ const A = r140App(); if(!A || !A.mtForget) return; if(!(await uiConfirm({title:'Remove the Meta key?', text:'The team stops reading posts and ads, and posting through Meta stops. Your clients’ links stay for when you add a key again.', ok:'Remove key'}))) return; try{ await A.mtForget(); }catch(e){} R140.mt = {ok:false, at:Date.now(), noKey:true, error:''}; delete r140S().ok; persist('business'); r140Re(); try{ if(typeof r93ZnLoad==='function') r93ZnLoad(true); }catch(e){} };
ACTIONS.r140Read = function(el, e, id){ r140Read(id, true); };
document.addEventListener('change', function(e){ const t = e.target; if(!t || !t.getAttribute) return; const ci1 = t.getAttribute('data-r140ig'), ca = t.getAttribute('data-r140ad');
  if(ci1!=null){ r140SetIg(ci1, t.value); persist('business'); r140Re(); }
  else if(ca!=null){ const L = r140L(ca), a = R140.mt && R140.mt.ok ? R140.mt.ads.find(function(x){ return x.id===t.value; }) : null; if(a){ L.ad = a.id; L.adName = a.name; } else { delete L.ad; delete L.adName; } persist('business'); r140Re(); } }, true);

// ---- the Analyst reads a client's posts and ads through the key ----
async function r140Get(p, q){ const A = r140App(); if(!A) throw new Error('This needs the Mac app.'); const r = await A.mtGet(p, q || {}); if(!r || !r.ok) throw new Error((r && r.error) || 'Couldn’t reach Meta'); return r.data || {}; }
function r140Res(actions){ return typeof adsResult==='function' ? adsResult(actions) : null; }
async function r140Read(cid, force){
  const L = r103Kit(cid).mt || {}; if(!r140App() || (!L.ig && !L.ad) || R140.read[cid]) return null; R140.read[cid] = 1; r140Re();
  const X = r139S(), D = {at:Date.now(), ads:[]}; let posts = null, info = {}, err = '';
  try{
    if(L.ig){
      info = await r140Get('/'+L.ig, {fields:'username,followers_count,media_count'}); posts = []; let after = '', n = 0;
      do{ const r = await r140Get('/'+L.ig+'/media', Object.assign({fields:'id,caption,media_type,media_product_type,timestamp,like_count,comments_count,permalink,thumbnail_url,media_url', limit:'50'}, after ? {after:after} : {}));
        arr(r.data).forEach(function(m){ posts.push({id:String(m.id), at:m.timestamp || '', date:m.timestamp ? todayStr(new Date(m.timestamp)) : '', cap:String(m.caption || '').slice(0, 140), type:m.media_product_type || m.media_type || '', likes:Number(m.like_count) || 0, comments:Number(m.comments_count) || 0, link:m.permalink || '', thumb:posts.length < 60 ? String(m.thumbnail_url || (m.media_type==='IMAGE' ? m.media_url : '') || '') : ''}); });
        after = r.paging && r.paging.next && r.paging.cursors ? r.paging.cursors.after : ''; }while(after && ++n < 4);              // (up to 200 posts: the old content too)
      const one = async function(p){ const vid = /REEL|VIDEO/i.test(p.type); let r = null;
        try{ r = await r140Get('/'+p.id+'/insights', {metric:vid ? 'views,reach,saved,shares' : 'reach,saved'}); }catch(e){ try{ r = await r140Get('/'+p.id+'/insights', {metric:'reach'}); }catch(e2){ r = null; } }
        arr(r && r.data).forEach(function(x){ const v = x.values && x.values[0] ? Number(x.values[0].value) : x.total_value ? Number(x.total_value.value) : null; if(v==null || !isFinite(v)) return; if(x.name==='views') p.views = v; else if(x.name==='reach') p.reach = v; else if(x.name==='saved') p.saves = v; else if(x.name==='shares') p.shares = v; }); };
      const top = posts.slice(0, 40); for(let i = 0; i < top.length; i += 5) await Promise.all(top.slice(i, i + 5).map(one));
    }
    if(L.ad){
      const r = await r140Get('/'+L.ad+'/ads', {fields:'name,effective_status,creative{effective_instagram_media_id,instagram_permalink_url,body,title},insights.date_preset(maximum){spend,impressions,reach,clicks,ctr,cpm,actions}', limit:'50'});
      D.ads = arr(r.data).map(function(a){ const i = (a.insights && arr(a.insights.data)[0]) || {}, c = a.creative || {}, res = r140Res(i.actions);
        return {id:String(a.id), name:String(a.name || 'Ad').slice(0, 80), on:a.effective_status==='ACTIVE', media:String(c.effective_instagram_media_id || ''), body:String(c.body || c.title || '').slice(0, 140), spend:Number(i.spend) || 0, impr:Number(i.impressions) || 0, reach:Number(i.reach) || 0, clicks:Number(i.clicks) || 0, ctr:Number(i.ctr) || 0, res:res ? res.n : 0, resL:res ? res.label : ''}; })
        .filter(function(a){ return a.spend > 0 || a.impr > 0; }).sort(function(a, b){ return b.spend - a.spend; }).slice(0, 40);
    }
  }catch(e){ err = r126Plain(e); }
  if(err && !posts && !D.ads.length){ D.err = err; r140S().mt[cid] = Object.assign({}, r140S().mt[cid] || {}, {err:err, tryAt:Date.now()}); }
  else {
    if(posts){ if(D.ads.length) posts.forEach(function(p){ const a = D.ads.find(function(x){ return x.media && x.media===p.id; }); if(a){ p.paid = a.spend; a.post = p.id; } });
      const hit = r139Match(cid, posts); X.prof[cid] = {at:Date.now(), via:'meta', user:info.username || L.user || '', followers:Number(info.followers_count) || 0, posts:posts.slice(0, 200), hit:hit};
      // a video of ours that ran as an ad: the spend lands on its results
      D.ads.forEach(function(a){ const p = a.post && posts.find(function(x){ return x.id===a.post; }); if(!p || !p.ours) return; a.ours = p.ours; const j = r94S().jobs.find(function(x){ return !x.drop && x.clientId===cid && (x.title || 'Video')===p.ours; }); if(j){ const R = j.r136 = r136R(j) || {}; if(!R.spend){ R.spend = a.spend; if(a.res && !R.leads) R.leads = a.res; if(!R.at) R.at = Date.now(); } } }); }
    if(err) D.err = err; r140S().mt[cid] = D;
    r132Log('Analyst: read '+[posts ? '@'+(info.username || L.user || 'profile')+', '+posts.length+' posts' : '', L.ad ? D.ads.length+' ads' : ''].filter(Boolean).join(' and ')+' through Meta'+(posts ? ', '+(X.prof[cid].hit || 0)+' matched to our videos' : ''));
  }
  delete R140.read[cid]; persist('business'); r140Re(); try{ renderView(); }catch(e){} return r140S().mt[cid];
}
window.r140Read = r140Read; window.r140Load = r140Load;
// a client linked through the key is read through the key (the handle + Apify way stays for the others)
r139ProfRead = (function(base){ return async function(cid, force){ if(r140App() && r140Linked(cid) && r140S().ok){ await r140Read(cid, force); return r139S().prof[cid] || null; } return base.apply(this, arguments); }; })(r139ProfRead);
window.r139ProfRead = r139ProfRead;
function r140Money(n){ n = Number(n) || 0; return '$'+(n >= 100 ? Math.round(n).toLocaleString() : n.toFixed(2)); }
function r140AdsText(cid){ const D = r140S().mt[cid]; if(!D || !arr(D.ads).length) return ''; const P = r139S().prof[cid], org = P ? arr(P.posts).filter(function(p){ return !p.paid && p.views!=null; }) : [], paid = P ? arr(P.posts).filter(function(p){ return p.paid && p.views!=null; }) : [], avg = function(L){ return L.length ? Math.round(L.reduce(function(a, p){ return a + (Number(p.views) || 0); }, 0)/L.length) : 0; };
  const tot = D.ads.reduce(function(a, x){ return a + x.spend; }, 0), res = D.ads.reduce(function(a, x){ return a + x.res; }, 0);
  return 'Their ads (through Meta, all time), most spend first. '+r140Money(tot)+' spent in all'+(res ? ', '+res+' results ('+r140Money(tot/res)+' each)' : '')+'.\n'+
    D.ads.slice(0, 20).map(function(a){ return '- '+a.name+(a.on ? ' (running)' : '')+': '+r140Money(a.spend)+' spent, '+r136Num(a.impr)+' shown, '+a.ctr.toFixed(2)+'% clicked'+(a.res ? ', '+a.res+' '+a.resL+' ('+r140Money(a.spend/a.res)+' each)' : ', no results')+(a.ours ? ' · our video “'+a.ours+'”' : a.post ? ' · a boosted post' : '')+(a.body ? ' · “'+a.body.slice(0, 90).replace(/\s+/g, ' ')+'”' : ''); }).join('\n')+
    (org.length && paid.length ? '\nOrganic posts average '+r136Num(avg(org))+' views; the ones that were also paid average '+r136Num(avg(paid))+'.' : '')+
    '\nCompare paid and organic: say what the ads that get results have that the organic posts lack, what the best organic posts have that the ads lack, and which organic post deserves money behind it.';
}
r139ProfText = (function(base){ return function(cid){ const s = base.apply(this, arguments), a = r140AdsText(cid); return a ? (s ? s+'\n\n' : '')+a : s; }; })(r139ProfText);
window.r139ProfText = r139ProfText;
async function r140Tick(){ if(!r140App() || !r132S().on.review || (typeof navigator!=='undefined' && navigator.onLine===false)) return; if(!r140S().ok) return; const now = Date.now(), X = r139S();
  const c = r94Clients().find(function(c){ if(!r140Linked(c.id) || R140.read[c.id]) return false; const P = X.prof[c.id] || {}, D = r140S().mt[c.id] || {}; return now - Math.max(P.via==='meta' ? P.at || 0 : 0, D.at || 0) > 12*3600000 && now - (D.tryAt || 0) > 3*3600000; }); if(c) await r140Read(c.id, false); }
setInterval(function(){ r140Tick().catch(function(){}); }, 10*60000); setTimeout(function(){ if(r140App() && r140S().ok) r140Load(false).catch(function(){}); }, 9000);
window.r140Tick = r140Tick;

// ---- Workers: one Meta row; the Analyst's sheet points at it ----
function r140RowHtml(){ if(!r140App()) return ''; const M = R140.mt, ok = M ? M.ok : !!r140S().ok, n = r94Clients().filter(function(c){ return r140Linked(c.id); }).length, who = (M && M.who) || (r140S().ok || {}).who || '';
  return '<div class="r140-mrow'+(ok ? ' is-ok' : '')+'"><i></i><b>Meta</b><span>'+(ok ? 'Connected'+(who ? ' as '+escapeHtml(who) : '')+' · '+n+' client'+(n===1 ? '' : 's')+' linked' : 'One key lets the team read posts and ads, and post what you approve')+'</span><span class="r91-sp"></span><button class="btn btn-sm '+(ok ? 'btn-ghost' : 'btn-primary')+'" data-action="r140Meta">'+(ok ? 'Clients' : 'Connect')+'</button></div>'; }
r132Html = (function(base){ return function(){ const h = base.apply(this, arguments), row = r140RowHtml(); if(typeof h!=='string' || !row) return h; const i = h.indexOf('<div class="r138-gl">'); if(i < 0) return h; const e = h.indexOf('</div>', i); return h.slice(0, e + 6)+row+h.slice(e + 6); }; })(r132Html);
r139WhoHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || ui.r139W!=='review' || !r140App() || !r140S().ok) return h; const t = r124Tpl(h), pf = t.content.querySelector('.r139-pf'); if(!pf) return h; const n = r94Clients().filter(function(c){ return r140Linked(c.id); }).length;
  pf.innerHTML = '<b>Whose numbers he reads</b><div class="r140-mrow is-ok"><i></i><b>Meta</b><span>'+n+' client'+(n===1 ? '' : 's')+' linked: posts and ads</span><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r140Meta">Clients</button></div>'; return t.innerHTML; }; })(r139WhoHtml);
r139Team = (function(base){ return function(){ const s = base.apply(this, arguments), ok = r140S().ok; if(typeof s!=='string' || !r140App()) return s; const L = r94Clients().filter(function(c){ return r140Linked(c.id); }).map(function(c){ return r126CliLabel(c); });
  return s+'\n\nMeta key: '+(ok ? 'connected'+(ok.who ? ' as '+ok.who : '')+'. Clients linked (posts and ads are read, approved posts can go out): '+(L.join(', ') || 'none yet') : 'not connected (Workers → Meta → Connect).'); }; })(r139Team);

// ---- a post goes out through Meta after he approves it ----
function r140Targets(j){ const L = r103Kit(j.clientId).mt || {}, K = r130K(j.clientId), plats = arr(K.plats).length ? K.plats : ['ig', 'fb'], Z = (typeof R93==='object' && R93.zn && R93.zn.ok ? R93.zn.accounts : null) || (R140.mt && R140.mt.ok ? R140.mt.accounts : []), T = [];
  if(!r140S().ok) return T; const ig = L.ig && Z.find(function(a){ return a._id==='meta:ig:'+L.ig && a.canPost!==false; }), fb = L.page && Z.find(function(a){ return a._id==='meta:fb:'+L.page && a.canPost!==false; });
  if(ig && plats.indexOf('ig') >= 0) T.push({id:ig._id, label:'Instagram @'+(ig.username || ig.displayName)}); if(fb && plats.indexOf('fb') >= 0) T.push({id:fb._id, label:'the Facebook Page '+fb.displayName}); return T; }
async function r140PostDo(j){
  const P = r130J(j), v = r94Ver(j), T = r140Targets(j), later = P.when==='later', when = r130When(P); if(!v || !T.length) return {ok:false, error:'This client isn’t linked in Meta yet.'};
  if(later && when && when < Date.now() - 60000) return {ok:false, error:'That time has passed. Pick a later one.'};
  if(R140.posting[j.id]) return {ok:false, error:'Already going out.'}; R140.posting[j.id] = 1;
  try{ if(!(R93.zn && R93.zn.ok)) await r93ZnLoad(true);
    const r = await r94PostSend({file:(j.fin && j.fin.path) || v.video, caption:r130Cap(j), title:j.title || 'Video', accs:T.map(function(t){ return t.id; }), when:later ? 'later' : 'now', date:P.date, time:P.time || '12:00', clientId:j.clientId, jobId:j.id});
    if(!r || !r.ok) return {ok:false, error:(r && r.error) || 'Meta didn’t take it.'};
    r130Done(j, later ? when : 0); P.sent = Date.now(); P.r140 = {at:Date.now(), later:later, to:T.map(function(t){ return t.label; })}; P.sentNote = (later ? 'Scheduled through Meta' : 'Posted through Meta')+'.'; persist('business');
    r132Log((later ? 'Scheduled' : 'Posted')+' through Meta after your OK: “'+(j.title || 'Video')+'”'+(later ? ' for '+r130Day(when) : ''));
    return {ok:true, later:later, to:P.r140.to};
  } finally { delete R140.posting[j.id]; }
}
async function r140Post(j){
  const P = r130Read() || r130J(j), T = r140Targets(j), later = P.when==='later', when = r130When(P); if(!T.length) return;
  if(!String(r130Cap(j)).trim() && !(await uiConfirm({title:'Post without a caption?', text:'This post has no caption yet.', ok:'Post anyway'}))) return;
  if(!(await uiConfirm({title:later ? 'Schedule this post?' : 'Post this now?', text:'“'+(j.title || 'Video')+'” goes to '+T.map(function(t){ return t.label; }).join(' and ')+(later && when ? ' on '+r130Day(when) : ' right now')+'. It is public once it is out.', ok:later ? 'Schedule' : 'Post now'}))) return;
  R130.going = true; r130Paint(); let r = null; try{ r = await r140PostDo(j); }catch(e){ r = {ok:false, error:r126Plain(e)}; } R130.going = false;
  if(!r.ok){ showToast(r.error, {icon:'&#9888;&#65039;', duration:9000}); r130Paint(); return; }
  if(r130DrvOn(j.clientId)){ try{ await r130Drive(j); }catch(e){} }
  const t = j.title || 'Video'; r130Close(); playTick(); showToast('“'+t+'” '+(r.later ? 'is scheduled for '+r130Day(when) : 'is going out now')+'.', {icon:'&#9989;', duration:7000});
}
r130Html = (function(base){ return function(j){ const h = base.apply(this, arguments); if(typeof h!=='string' || r130Who(j.clientId)!=='us' || r130J(j).sent) return h; const T = r140Targets(j); if(!T.length) return h; const later = r130J(j).when==='later';
  return h.replace(/<button class="btn btn-primary" data-r130="go"([^>]*)>[^<]*<\/button>/, function(m, at){ return '<button class="btn btn-ghost" data-r130="go"'+at+'>In Business Manager</button><button class="btn btn-primary" data-r140="post"'+(R130.going ? ' disabled' : '')+'>'+(R130.going ? 'Working…' : later ? 'Schedule through Meta' : 'Post now through Meta')+'</button>'; }); }; })(r130Html);
document.addEventListener('click', function(e){ const b = e.target && e.target.closest && e.target.closest('[data-r140="post"]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const j = R130.open && r94Job(R130.open); if(j && !R130.going) r140Post(j); }, true);
window.r140Targets = r140Targets; window.r140PostDo = r140PostDo;

// ---- menus ----
ctxExtra = (function(base){ return function(op, a, b){
  if(op==='r140Mn'){ ctxClose(); if(b==='watch') ACTIONS.r94OpenVid(null, null, a); else if(b==='finder') ACTIONS.r124Finder(null, null, a); else if(b==='skip') ACTIONS.r98Skip(null, null, a); return; }
  return base.apply(this, arguments); }; })(ctxExtra);

// ---- the phone: Meta, and posts he can approve there ----
r94PhoneEd = (function(base){ return function(){ const d = base.apply(this, arguments); if(!d || typeof d!=='object') return d;
  try{ const ok = r140App() && r140S().ok; d.meta = r140App() ? {ok:!!ok, who:ok ? ok.who || '' : '', linked:r94Clients().filter(function(c){ return r140Linked(c.id); }).length} : null;
    d.posts = ok ? r94Ready().filter(function(j){ return String(r130Cap(j)).trim() && r130Who(j.clientId)==='us' && r140Targets(j).length; }).slice(0, 12).map(function(j){ const P = r130J(j), w = r130When(P); return {id:j.id, title:j.title || 'Video', client:r94CliName(j), when:P.when==='later' && w ? r130Day(w) : 'now', late:!!(P.when==='later' && w && w < Date.now()), to:r140Targets(j).map(function(t){ return t.label; }).join(' and '), cap:String(r130Cap(j)).split('\n')[0].slice(0, 120)}; }) : [];
  }catch(e){} return d; }; })(r94PhoneEd);
window.r94PhoneEd = r94PhoneEd;
r72PhoneCall = (function(base){ return function(name, args){
  if(name==='edPostGo') return (async function(){ const j = r94Job(args && args.job); if(!j) return {ok:false, error:'That video is gone.'}; let r = null; try{ r = await r140PostDo(j); }catch(e){ r = {ok:false, error:r126Plain(e)}; } try{ renderView(); }catch(e){} return Object.assign({}, r, {ed:r94PhoneEd()}); })();
  return base.apply(this, arguments); }; })(r72PhoneCall);
window.r72PhoneCall = r72PhoneCall;
