// ============ ROUND 118 ============
// Andre: "We post for our clients strictly thru business manager. Zernio cant do that for us. Implement something else,
// and if need be we'll just do the Meta API, and eventually just remove Zernio from the equation all together"
// Facebook + Instagram now post straight through Meta with one Business Manager system-user key (every client Page assigned
// to it, and the Instagram linked to each Page). Zernio is only used for TikTok / YouTube, and only if its key is saved.
// Facebook "Later" = scheduled on Meta (Mac on or off). Instagram "Later" = this Mac posts it at the time (Meta can't
// schedule Instagram); up to 2 h late it still goes out when the Mac wakes, later than that it shows as Missed.
// The main process does the work (mac/helpers/meta.js); the key never reaches this page.

const R118 = {key:'', busy:'', err:'', how:false, due:[], time:null};
function r118App(){ return typeof operatorApp!=='undefined' && operatorApp && operatorApp.mtKey ? operatorApp : null; }
const R118_STEPS = [
  ['Make the app', 'developers.facebook.com → My Apps → Create app → “Other” → Business. Pick your Business Manager as its business.'],
  ['Make a system user', 'business.facebook.com → Settings → Users → System users → Add. Name it “Operator”, role Admin.'],
  ['Give it the clients', 'On that system user: Assign assets → Pages → tick every client Page → Content (or Full control). Do the same under Instagram accounts. Also add the app (Apps → Assign).'],
  ['Make the key', 'Generate new token → your app → expiry Never → tick pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic, instagram_content_publish, business_management (and read_insights, instagram_manage_insights so it can read stats later) → Generate. Copy it.'],
  ['Paste it here', 'One key covers every client you assign later too: assign the Page, then hit Refresh.']
];

// ---- the accounts (Meta first, Zernio only for the other platforms) ----
r93ZnLoad = async function(force){
  const A = r91App(); if(!A || !A.znAccounts) return;
  if(R93.zn && !force && (R93.zn.ok || R93.zn.loading)) return;
  const prev = R93.zn; R93.zn = {loading:true, meta:prev && prev.meta};
  let r = null; try{ r = await A.znAccounts(); }catch(e){}
  R93.zn = r && r.ok ? {ok:true, accounts:arr(r.accounts).filter(function(a){ return a && (a._id || a.id); }), meta:r.meta || null, zernio:r.zernio || null}
    : {ok:false, error:(r && r.error) || 'Couldn’t reach Meta', noKey:!!(r && r.status===401), meta:r && r.meta || null};
  r118Due(); renderView();
};
async function r118Due(){ const A = r118App(); if(!A || !A.mtDue) return; try{ R118.due = arr(await A.mtDue()); }catch(e){ R118.due = []; } }
function r118IsMeta(id){ return /^meta:/.test(String(id || '')); }
function r118When(ms){ const d = new Date(ms), t = d.toTimeString().slice(0, 5), ds = d.getFullYear()+'-'+String(d.getMonth() + 1).padStart(2, '0')+'-'+String(d.getDate()).padStart(2, '0'); return (ds===todayStr() ? 'today' : ds===addDays(todayStr(), 1) ? 'tomorrow' : fmtDateShort(ds))+' '+(typeof r85T==='function' ? r85T(t) : t); }

// ---- Posting: the Meta card at the top ----
function r118CardHtml(){
  const Z = R93.zn || {}, M = Z.meta || {}, A = r118App(); if(!A) return '';
  if(Z.loading && !M.key) return '';
  if(!M.key){
    return '<section class="r94-c r118"><div class="r118-h"><span class="r118-i">&#128216;</span><div><b>Connect Meta Business Manager</b><span>Facebook and Instagram for every client, straight through Meta.</span></div></div>'+
      '<div class="r118-k"><input class="input" id="r118Key" type="password" autocomplete="off" spellcheck="false" placeholder="System user access token (EAA…)" value="'+escapeHtml(R118.key)+'"><button class="btn btn-primary" data-action="r118Save"'+(R118.busy ? ' disabled' : '')+'>'+(R118.busy ? 'Checking…' : 'Connect')+'</button></div>'+
      (R118.err ? '<div class="r118-err">'+escapeHtml(R118.err)+'</div>' : '')+
      '<button class="r94-lnk" data-action="r118How">'+(R118.how ? 'Hide the steps' : 'How to get the key (5 steps, once)')+'</button>'+
      (R118.how ? '<ol class="r118-steps">'+R118_STEPS.map(function(s){ return '<li><b>'+escapeHtml(s[0])+'</b><span>'+escapeHtml(s[1])+'</span></li>'; }).join('')+'</ol>' : '')+'</section>';
  }
  const accs = Z.ok ? arr(Z.accounts).filter(function(a){ return r118IsMeta(a._id); }) : [], fb = accs.filter(function(a){ return a.platform==='facebook'; }).length, ig = accs.length - fb;
  const bad = M.key && !M.ok && M.error, vo = arr(M.viewOnly), due = arr(R118.due), T = typeof R106!=='undefined' ? R106.zt : null;
  return '<section class="r94-c r118 is-on"><div class="r118-h"><span class="r118-i">'+(bad ? '&#9888;&#65039;' : '&#128216;')+'</span><div><b>'+(bad ? 'Meta needs a look' : 'Meta'+(M.who ? ' · '+escapeHtml(M.who) : ''))+'</b><span>'+(bad ? escapeHtml(M.error) : fb+' Page'+(fb===1 ? '' : 's')+' · '+ig+' Instagram')+'</span></div>'+
    '<div class="r118-b">'+(Z.ok && !bad ? '<button class="btn btn-sm" data-action="r106Test"'+(T && T.busy ? ' disabled' : '')+'>'+(T && T.busy ? 'Testing…' : 'Test posting')+'</button>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r118Refresh"'+(Z.loading ? ' disabled' : '')+'>'+(Z.loading ? 'Checking…' : 'Refresh')+'</button><button class="btn btn-ghost btn-sm" data-action="r118Forget">Change key</button></div></div>'+
    (vo.length ? '<div class="r118-err">View only (no posting): '+escapeHtml(vo.join(', '))+'. Give the system user Content access to them in Business Settings.</div>' : '')+
    (due.length ? '<div class="r118-due">&#128187; Your Mac posts '+due.length+' Instagram post'+(due.length===1 ? '' : 's')+' itself. Next: '+escapeHtml(r118When(due[0].at))+'. Keep it on and awake then.</div>' : '')+
    (T && T.steps ? '<div class="r106-zs"><b>'+(T.ok ? '&#10003; Posting works' : 'Posting has a problem')+'</b>'+T.steps.map(function(s){ return '<div class="'+(s.ok ? 'is-ok' : 'is-bad')+'"><i>'+(s.ok ? '&#10003;' : '&times;')+'</i>'+escapeHtml(s.t)+(s.err ? '<span>'+escapeHtml(s.err)+'</span>' : '')+'</div>'; }).join('')+'</div>' : '')+
    (Z.zernio && !Z.zernio.ok ? '<div class="r118-err">Zernio (TikTok / YouTube): '+escapeHtml(Z.zernio.error || 'not reachable')+'</div>' : '')+'</section>';
}
const R118_BADGE = {missed:['bad', 'Missed'], partial:['bad', 'Partly posted'], posting:['wait', 'Posting…'], canceled:['wait', 'Canceled']};
r91ScheduleHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    if(!r118App()) return h;
    // the old "Posting goes through Zernio" warning → the Meta card
    h = h.replace(/<div class="r94-c r94-warn">[\s\S]*?<\/button><\/div>/, '');
    // the old "N accounts connected / Test posting" card: its button and results live in the Meta card now
    if(R93.zn && R93.zn.meta && R93.zn.meta.key) h = h.replace(/<section class="r94-c r106-zt">[\s\S]*?<\/section>/, '');
    h = h.replace('<div class="r94">', function(m){ return m+r118CardHtml(); });
    // rows: Meta's own states, and Missed gets Post now / New time
    r91S().posts.forEach(function(p){
      if(!p.zId || !/^mt_/.test(p.zId)) return;
      const k = 'data-action="r91PostDel" data-id="'+p.id+'"', i = h.indexOf(k); if(i < 0) return;
      const s = h.lastIndexOf('<span class="r93-zs', i); if(s < 0) return; const e = h.indexOf('</span>', s) + 7;
      const B = R118_BADGE[p.zStatus];
      let badge = h.slice(s, e);
      if(B) badge = '<span class="r93-zs is-'+B[0]+'" title="'+escapeHtml(p.zError || '')+'">'+B[1]+'</span>';
      if(p.zStatus==='missed') badge += '<button class="btn btn-primary btn-sm" data-action="r118Now" data-id="'+p.id+'">Post now</button><button class="btn btn-ghost btn-sm" data-action="r118Time" data-id="'+p.id+'">New time</button>';
      h = h.slice(0, s)+badge+h.slice(e);
    });
    return h;
  };
})(r91ScheduleHtml);
ACTIONS.r118How = function(){ R118.how = !R118.how; renderView(); };
ACTIONS.r118Save = async function(){
  const A = r118App(), el = document.getElementById('r118Key'); if(!A || R118.busy) return;
  const t = el ? el.value.trim() : ''; R118.key = t;
  if(!t){ R118.err = 'Paste the system user token first.'; renderView(); return; }
  R118.busy = 'checking'; R118.err = ''; renderView();
  let r = null; try{ r = await A.mtKey(t); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  R118.busy = '';
  if(!r || !r.ok){ R118.err = (r && r.error) || 'Meta didn’t take that key.'; renderView(); return; }
  R118.key = ''; R118.how = false;
  const n = arr(r.accounts).length;
  showToast(r.unchecked ? 'Key saved. Couldn’t check it with Meta right now.' : 'Connected'+(r.who ? ' as '+r.who : '')+': '+n+' account'+(n===1 ? '' : 's')+'.', {icon:'&#9989;', duration:7000});
  await r93ZnLoad(true);
};
ACTIONS.r118Refresh = async function(){ const A = r118App(); if(A && A.mtAccounts){ try{ await A.mtAccounts(true); }catch(e){} } r93ZnLoad(true); };
ACTIONS.r118Forget = async function(){
  const A = r118App(); if(!A) return;
  if(!await uiConfirm({title:'Change the Meta key?', text:'Operator forgets this key. Scheduled Facebook posts stay on Meta; Instagram ones wait until a key is back.', ok:'Forget it'})) return;
  try{ await A.mtForget(); }catch(e){} r93ZnLoad(true);
};
// Missed → Post now / a new time
ACTIONS.r118Now = async function(el, e, id){
  const p = r91Post(id), A = r118App(); if(!p || !A) return;
  if(!await uiConfirm('Post “'+(p.title || 'this')+'” now?')) return;
  let r = null; try{ r = await A.mtRetry(p.zId, null); }catch(x){}
  if(!r || !r.ok){ showToast('Couldn’t: '+((r && r.error) || 'unknown'), {icon:'&#9888;&#65039;'}); return; }
  p.zStatus = 'posting'; p.zError = ''; p.date = todayStr(); p.time = new Date().toTimeString().slice(0, 5); persist('business'); renderView();
};
ACTIONS.r118Time = function(el, e, id){
  const p = r91Post(id); if(!p) return; R118.time = {id:id, date:addDays(todayStr(), 1), time:p.time || '12:00'};
  addSheetOpen('r118Time', function(){ const T = R118.time || {}; return asHead('&#128197;', 'New time')+'<div class="r94-ps"><label>When</label><div class="r94-row"><input class="input" type="date" id="r118D" value="'+escapeHtml(T.date)+'"><input class="input" type="time" id="r118T" value="'+escapeHtml(T.time)+'"></div></div><div class="as-f"><button class="btn btn-primary hs-go" data-action="r118TimeGo">Schedule</button></div>'; });
};
ACTIONS.r118TimeGo = async function(){
  const T = R118.time, A = r118App(); if(!T || !A) return; const p = r91Post(T.id); if(!p) return;
  const d = (document.getElementById('r118D') || {}).value, t = (document.getElementById('r118T') || {}).value, at = new Date(d+'T'+t).getTime();
  if(!d || !/^\d\d:\d\d$/.test(t || '') || !isFinite(at)){ showToast('Pick a day and time', {icon:'&#9888;&#65039;'}); return; }
  if(at < Date.now()){ showToast('That time already passed', {icon:'&#9888;&#65039;'}); return; }
  let r = null; try{ r = await A.mtRetry(p.zId, at); }catch(x){}
  if(!r || !r.ok){ showToast('Couldn’t: '+((r && r.error) || 'unknown'), {icon:'&#9888;&#65039;'}); return; }
  p.date = d; p.time = t; p.zStatus = 'scheduled'; p.zError = ''; p.status = 'scheduled'; persist('business');
  R118.time = null; addSheetClose('r118Time'); r118Due(); showToast('Scheduled for '+r118When(at)+'.', {icon:'&#9989;'}); renderView();
};

// ---- the status of Meta posts (the main process also says when something changes) ----
r93ZnStatus = (function(base){
  return async function(force){
    const A = r91App(); if(!A || !A.znGet) return base.apply(this, arguments);
    const L = r91S().posts.filter(function(p){ return p.zId && /^mt_/.test(p.zId) && !/^(published|failed|canceled)$/.test(p.zStatus || ''); });
    // Zernio's own posts: as before. Its loop reads the posts list once, right away, so it gets a list without Meta's
    const S = r91S(), all = S.posts; S.posts = all.filter(function(p){ return !(p.zId && /^mt_/.test(p.zId)); });
    let done; try{ done = base.apply(this, arguments); } finally { S.posts = all; }
    if(!force && Date.now() - (R118.stAt || 0) < 60000) return done; R118.stAt = Date.now();
    let ch = false;
    for(const p of L){
      if(!force && p.zStatus==='scheduled' && r91When(p).getTime() > Date.now() + 60000) continue;
      let r = null; try{ r = await A.znGet(p.zId); }catch(e){}
      if(!r || !r.ok) continue;
      const st = String(r.status || ''); if(st && st!==p.zStatus){ p.zStatus = st; ch = true; }
      const url = arr(r.platforms).map(function(x){ return x.platformPostUrl; }).filter(Boolean)[0]; if(url && url!==p.zUrl){ p.zUrl = url; ch = true; }
      const err = arr(r.platforms).map(function(x){ return x.errorMessage ? (x.platform==='instagram' ? 'Instagram: ' : x.platform==='facebook' ? 'Facebook: ' : '')+x.errorMessage : ''; }).filter(Boolean).join(' · ');
      if(err!==(p.zError || '')){ p.zError = err; ch = true; }
      if((st==='published' || (st==='partial' && arr(r.platforms).some(function(x){ return x.status==='published'; }))) && p.status!=='posted'){ p.status = 'posted'; p.postedAt = Date.now(); ch = true; }
      if(st==='posting' && p.status==='posted'){ p.status = 'scheduled'; ch = true; }
    }
    if(ch){ persist('business'); try{ renderView(); }catch(e){} }
    return done;
  };
})(r93ZnStatus);
if(r118App() && operatorApp.onZnChanged) operatorApp.onZnChanged(function(){ r118Due(); setTimeout(function(){ r93ZnStatus(true); }, 200); });

// ---- the Post sheet: Meta's words, and which ones the Mac sends ----
r94PostHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const Z = R93.zn, P = ui.r94P || {};
    h = h.replace('Loading your Zernio accounts…', 'Loading your accounts…');
    h = h.replace(/<div class="r94-warn">Add your Zernio key in Settings → Social first\.<\/div>/, function(){ return '<div class="r94-warn">Connect Meta Business Manager first: Social → Posting.</div>'; });
    h = h.replace(/Couldn’t reach Zernio: /, 'Couldn’t reach Meta: ');
    h = h.replace(/<b>([^<]*) isn’t connected in Zernio<\/b><span>Connect their accounts in Zernio to post for them\.<\/span>/, function(m, n){ return '<b>'+n+' isn’t in your Business Manager key</b><span>Assign their Page (and Instagram) to the system user in Business Settings, then Refresh in Posting.</span>'; });
    h = h.replace('Your other Zernio accounts (picking one links it to', 'Your other accounts (picking one links it to');
    if(P.when==='later' && Z && Z.ok){
      const ig = arr(Z.accounts).some(function(a){ return a.platform==='instagram' && r118IsMeta(a._id) && arr(P.accs).indexOf(a._id) >= 0; });
      if(ig) h = h.replace(/(<input class="input" type="time" id="r94PT"[^>]*><\/div>)/, function(m){ return m+'<div class="r118-due">&#128187; Instagram can’t be scheduled on Meta, so your Mac posts it at that time.</div>'; });
    }
    return h;
  };
})(r94PostHtml);
r94PostSend = (function(base){
  return async function(P){
    const n = r91S().posts.length, r = await base.apply(this, arguments);
    if(r && !r.ok && r.error) r.error = String(r.error).replace(/^Zernio: /, arr(P && P.accs).every(r118IsMeta) ? '' : 'Zernio: ');
    const p = r && r.ok && r91S().posts.length > n ? r91S().posts[r91S().posts.length - 1] : null;
    if(p && /^mt_/.test(p.zId || '')){
      if(p.zStatus==='posting'){ p.status = 'scheduled'; p.postedAt = null; persist('business'); }
      r.meta = true; r.macIg = r.later && arr(P.accs).some(function(id){ return /^meta:ig:/.test(id); });
      r.fbLater = r.later && arr(P.accs).some(function(id){ return /^meta:fb:/.test(id); });
      r118Due();
    }
    return r;
  };
})(r94PostSend);
ACTIONS.r94PostGo = async function(){
  r94PRead(); const P = ui.r94P; if(!P || R94.znBusy) return;
  const run = async function(){ addSheetRefresh('r94Post'); const r = await r94PostSend(P); addSheetRefresh('r94Post');
    if(!r.ok){ showToast(r.error, {icon:'&#9888;&#65039;', duration:9000}); return; }
    ui.r94P = null; addSheetClose('r94Post');
    const say = !r.meta ? (r.later ? 'Scheduled. Zernio posts it, Mac on or off.' : 'Posted.')
      : !r.later ? 'Uploaded. Meta is finishing it: it shows as Posted in a minute or two.'
      : r.macIg && r.fbLater ? 'Scheduled. Facebook is on Meta (Mac on or off); your Mac posts the Instagram one at that time.'
      : r.macIg ? 'Scheduled. Your Mac posts it at that time: keep it on and awake.' : 'Scheduled on Meta. It goes out Mac on or off.';
    showToast(say, {icon:'&#9989;', duration:9000}); renderView(); };
  if(P.when==='later') run(); else uiConfirm('Post this now to the accounts you picked?', run);
};
// cancel: Meta's own words
ACTIONS.r91PostDel = (function(base){
  return function(el, e, id){
    const p = r91Post(id), A = r91App();
    if(p && p.zId && /^mt_/.test(p.zId) && A && A.znDelete && !/^(published|canceled|failed)$/.test(p.zStatus || '') && p.status!=='posted'){
      uiConfirm('Cancel this post? Whatever hasn’t gone out yet won’t.', async function(){
        const r = await A.znDelete(p.zId); if(!r || !r.ok) showToast('Meta: '+((r && r.error) || 'couldn’t cancel it')+'. Check Business Suite.', {icon:'&#9888;&#65039;', duration:9000});
        r91S().posts = r91S().posts.filter(function(x){ return x.id!==id; }); persist('business'); r118Due(); renderView();
      });
      return;
    }
    return base.apply(this, arguments);
  };
})(ACTIONS.r91PostDel);
// Test posting: Meta's own test (one Page + one Instagram), nothing goes out
ACTIONS.r106Test = (function(base){
  return async function(){
    const A = r94App(), Z = R93.zn; if(!A || !Z || !Z.ok || R106.zt && R106.zt.busy) return;
    const M = arr(Z.accounts).filter(function(a){ return r118IsMeta(a._id); }); if(!M.length) return base.apply(this, arguments);
    const pick = [M.find(function(a){ return a.platform==='facebook'; }), M.find(function(a){ return a.platform==='instagram'; })].filter(Boolean);
    if(!await uiConfirm({title:'Test posting?', text:'A 4 second clip goes to '+pick.map(function(a){ return a.displayName; }).filter(function(x, i, L){ return L.indexOf(x)===i; }).join(' and ')+': Facebook keeps it as a draft and deletes it, Instagram uploads it and never publishes. Nothing is posted.', ok:'Test it'})) return;
    R106.zt = {busy:true}; renderView(); let r = null;
    try{ r = await A.znTest({platforms:pick.map(function(a){ return {platform:a.platform, accountId:a._id}; })}); }catch(e){ r = {ok:false, steps:[{t:'Posting', ok:false, err:String(e && e.message || e).slice(0, 160)}]}; }
    R106.zt = r || {ok:false, steps:[]}; renderView();
  };
})(ACTIONS.r106Test);

// ---- the phone: same words, and Missed → Post now ----
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='postRetry'){
      return (async function(){ const p = r91Post(a && a.id), A = r118App(); if(!p || !A || !/^mt_/.test(p.zId || '')) return {ok:false, error:'Not found'}; const r = await A.mtRetry(p.zId, null); if(r && r.ok){ p.zStatus = 'posting'; p.zError = ''; persist('business'); try{ renderView(); }catch(e){} } return r && r.ok ? {ok:true} : {ok:false, error:(r && r.error) || 'Couldn’t'}; })();
    }
    const r = base.apply(this, arguments);
    if(name==='postAccts' || name==='postList' || name==='postSend') return Promise.resolve(r).then(function(x){
      if(!x) return x;
      if(x.error) x.error = String(x.error).replace('Add your Zernio key on the Mac: Settings → Social', 'Connect Meta Business Manager on the Mac: Social → Posting').replace('Zernio isn’t reachable', 'Meta isn’t reachable').replace(/^Zernio: /, '');
      if(name==='postList' && x.posts){
        const S = r91S().posts.slice().sort(function(p, q){ return r91When(q) - r91When(p); }).slice(0, 20);
        x.posts.forEach(function(o, i){ const p = S[i]; if(!p || !/^mt_/.test(p.zId || '')) return; const B = R118_BADGE[p.zStatus]; if(B) o.status = B[1]; if(p.zStatus==='missed') o.retry = p.id; if(p.zError) o.err = p.zError; });
      }
      return x;
    });
    return r;
  };
})(r72PhoneCall);
