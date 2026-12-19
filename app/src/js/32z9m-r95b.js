// ============ ROUND 95.1 ============
// Alarms to the iPhone (ntfy) go out from the Mac app itself (not the page), and when one doesn't, you're told why:
// no internet / ntfy.sh blocked, or ntfy's free daily limit used up (we also stop well before it).
// (The phone on home Wi-Fi: main.js now lets the iPhone in over IPv6 too — see ROUND-95-1 notes.)
const R95B = {day:'', n:0};
function r95bWhy(r){
  if(!r || r.ok) return '';
  if(r.error==='limit') return 'ntfy’s free daily limit is used up (too many alarms today). It resets within a day.';
  if(r.error==='dns') return 'The Mac can’t find ntfy.sh. Check its internet, or a blocker / VPN on the Mac.';
  if(r.error==='cap') return 'Operator already sent 120 alarms to your phone today, so it’s holding the rest until tomorrow.';
  if(r.error==='off') return 'Alarms on this iPhone are off. Turn them on in More → Routine on the phone.';
  return 'ntfy didn’t take it: '+(r.error || 'no answer')+'.';
}
r83Push = (function(base){
  return function(title, body, opts){
    const A = window.operatorApp;
    if(!A || !A.ntfySend) return base.apply(this, arguments);
    opts = opts || {};
    const N = r83Ntfy(); if(!N.on || !N.topic){ R83P.err = {ok:false, error:'off'}; return Promise.resolve(false); }
    const k = String(title)+'|'+String(body || ''); if(R83P.last[k] && Date.now() - R83P.last[k] < 20000) return Promise.resolve(false);
    R83P.last[k] = Date.now();
    const d = todayStr(); if(R95B.day!==d){ R95B.day = d; R95B.n = 0; }
    if(R95B.n >= 120 && !opts.force){ R83P.err = {ok:false, error:'cap'}; return Promise.resolve(false); }
    R95B.n++;
    return A.ntfySend({topic:N.topic, title:String(title).slice(0, 120) || 'Operator', body:String(body || title).slice(0, 1000), priority:opts.priority || 4, tags:opts.tags || 'alarm_clock'}).then(function(r){ R83P.err = r; return !!(r && r.ok); }).catch(function(e){ R83P.err = {ok:false, error:String(e && e.message || e)}; return false; });
  };
})(r83Push);
// the test buttons say what went wrong
ACTIONS.r83NtfyTest = function(){
  R83P.last = {};
  r83Push('Operator test', 'If you see this on your iPhone, alarms will reach you here.', {priority:4, tags:'white_check_mark', force:true}).then(function(ok){
    showToast(ok ? 'Sent. Check your iPhone.' : r95bWhy(R83P.err), {icon:ok ? '&#9989;' : '&#9888;&#65039;', duration:ok ? 5000 : 12000});
  });
};
r72PhoneCall = (function(base){
  return function(name, a){
    if(name==='ntfyTest'){ R83P.last = {}; return Promise.resolve(base.apply(this, arguments)).then(function(n){ if(n && !n.sent) n.why = r95bWhy(R83P.err); return n; }); }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
