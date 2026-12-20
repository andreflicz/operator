// ============ ROUND 96.1 ============
// One phone link that works anywhere (Tailscale Funnel) behind a username + password the iPhone can save; add time to
// a break from the phone; Content's tabs always show (Shoot · Studio · Post · Algorithm, Studio's tabs on the right).

// ---- Settings → Your iPhone: sign-in + one link ----
const R96B = {user:null, msg:'', busy:false, enable:''};
r68PhoneCardHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const A = window.operatorApp, I = ui.r68Phone || {};
    if(!A || !A.phoneLogin || !I.on) return h;
    if(R96B.user===null){ R96B.user = ''; A.phoneLoginInfo().then(function(x){ R96B.user = (x && x.user) || ''; renderView(); }).catch(function(){}); }
    const card = '<div class="r96b"><b>&#128273; One link, anywhere</b>'+
      '<p>Sign in on the iPhone with a username and password (it offers to save them), then the same link works at home, on Wi-Fi, on cellular, VPN or not.</p>'+
      '<div class="r96b-f"><input class="input" id="r96bUser" placeholder="Username" autocomplete="off" value="'+escapeHtml(R96B.user || '')+'"><input class="input" id="r96bPass" type="password" placeholder="'+(R96B.user ? 'New password (to change it)' : 'Password (8+ characters)')+'" autocomplete="new-password"><button class="btn btn-sm" data-action="r96bSave">'+(R96B.user ? 'Update' : 'Save')+'</button></div>'+
      (R96B.user ? '<div class="r96b-f"><button class="btn btn-primary btn-sm" data-action="r96bFunnel" data-id="on"'+(R96B.busy ? ' disabled' : '')+'>Turn on the one link</button><button class="btn btn-ghost btn-sm" data-action="r96bFunnel" data-id="off">Turn it off</button></div>' : '')+
      (R96B.enable ? '<p class="r96b-m">Tailscale needs your OK once: <a href="'+escapeHtml(R96B.enable)+'" target="_blank" rel="noopener">allow Funnel for this Mac</a>, then press Turn on again.</p>' : '')+
      (R96B.msg ? '<p class="r96b-m">'+escapeHtml(R96B.msg)+'</p>' : '')+'</div>';
    return h.replace(/(<div class="r68-ph-f">)/, function(m){ return card+m; });
  };
})(r68PhoneCardHtml);
ACTIONS.r96bSave = async function(){
  const u = document.getElementById('r96bUser'), p = document.getElementById('r96bPass');
  const r = await window.operatorApp.phoneLogin({user:u ? u.value : '', pass:p ? p.value : ''});
  if(r && r.ok){ R96B.user = r.user; R96B.msg = 'Saved. Sign in on the iPhone with it.'; } else R96B.msg = (r && r.error) || 'Couldn’t save it.';
  renderView();
};
ACTIONS.r96bFunnel = async function(el, e, id){
  R96B.busy = true; R96B.enable = ''; renderView();
  const r = await window.operatorApp.phoneFunnel(id==='on'); R96B.busy = false;
  if(r && r.enable) R96B.enable = r.enable;
  R96B.msg = r && r.ok ? (id==='on' ? 'On. Your Tailscale link (the one on the QR code) now works anywhere, after signing in.' : 'Off. The link is private again.') : ((r && r.error) || 'Couldn’t change it.');
  renderView();
};

// ---- the phone: add time to a break ----
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='breakAdd'){ const as = state.focus.activeSession, m = Math.max(1, Math.min(120, Math.round(Number(a && a.min) || 5)));
      if(as && as.onBreak){ ACTIONS.extendBreak({dataset:{minutes:String(m)}}); }
      else if(state.modes.active && state.modes.active.type==='break'){ const x = state.modes.active; x.endsAt = Math.max(x.endsAt || Date.now(), Date.now()) + m*60000; persist('modes'); try{ renderView(); }catch(e){} }
      return operatorPage.phoneState(); }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);

// ---- Content: every tab visible; Studio's Make · Queue · Review sit on the right of the same row ----
r95cHtml = (function(base){
  return function(){
    ui.r87TF = ui.r87TF || {}; ui.r87TF.content = false;
    let h = base.apply(this, arguments);
    const pills = h.match(/<div class="sub-pills r95c-sub">[\s\S]*?<\/div>/);
    if(pills){ h = h.replace(pills[0], ''); h = h.replace(/(<div class="tabs r95c-tabs">[\s\S]*?)(<\/div><div class="tab-panel)/, function(m, a, b){ return a+pills[0].replace('sub-pills r95c-sub', 'r95c-subr')+b; }); }
    return h;
  };
})(r95cHtml);
