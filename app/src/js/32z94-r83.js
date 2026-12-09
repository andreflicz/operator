// ================= Round 83 =================
// Speed: frames you cancel really cancel (in the background they didn't, so loops doubled up and the app got
// slower the longer it ran), and the app stops drawing under the Command Center. Command Center: Break and Back to
// work, and a break that runs over counts up instead of sitting at 0:00. Alarms go to your iPhone (ntfy). The
// phone: Going to sleep / I'm up / snooze / the alarm time, and an App update button. App updates: pin one; what
// you say to Op from the phone is in his log (so a missed one shows up to file); journal entries that are really
// updates can be moved there. Money: "Something off?" is always at the top; a bill can be Cancelled or go yearly;
// a client's payment follows their cycle.

// ---------------- frames: one scheduler that cancels for real ----------------
// (In the background a frame waited on a 1-second timer, and cancelling it cancelled nothing; a loop that
// restarts itself (the Command Center's sky, Mind) started another copy each time, and they piled up.)
const R83F = (function(){
  // (the earlier wrappers pass straight through to the browser while nothing is idle or asleep; call them that way)
  const prevRaf = window.requestAnimationFrame, prevCaf = window.cancelAnimationFrame;
  const nraf = function(f){
    const i = typeof R76_IDLE!=='undefined' ? R76_IDLE.on : false, s = typeof R79S!=='undefined' ? R79S.asleep : false;
    if(i) R76_IDLE.on = false; if(s) R79S.asleep = false;
    try{ return prevRaf.call(window, f); } finally { if(i) R76_IDLE.on = true; if(s) R79S.asleep = true; }
  };
  return {n:0, map:new Map(), nraf:nraf, ncaf:function(i){ return prevCaf.call(window, i); }};
})();
window.requestAnimationFrame = function(cb){
  const id = ++R83F.n, rec = {cb:cb, t:0, r:0, sleep:false};
  R83F.map.set(id, rec);
  const run = function(ts){ if(!R83F.map.has(id)) return; R83F.map.delete(id); cb(ts); };
  rec.run = run;
  const ext = typeof R74CV!=='undefined' && R74CV.ext;
  const asleep = typeof R79S!=='undefined' && R79S.asleep && !ext, idle = typeof R76_IDLE!=='undefined' && R76_IDLE.on && !ext;
  if(asleep || idle){ for(const [k, v] of R83F.map){ if(k!==id && v.cb===cb && (v.sleep || v.t)){ R83F.map.delete(id); return k; } } }   // (the same one asked again while waiting: it's the same wait)
  if(asleep){ rec.sleep = true; return id; }
  if(typeof R76_IDLE!=='undefined' && R76_IDLE.on && !ext){ rec.t = setTimeout(function(){ rec.t = 0; if(R83F.map.has(id)) rec.r = R83F.nraf(run); }, 1000); return id; }
  rec.r = R83F.nraf(run); return id;
};
window.cancelAnimationFrame = function(id){
  const rec = R83F.map.get(id);
  if(rec){ R83F.map.delete(id); if(rec.t) clearTimeout(rec.t); if(rec.r) R83F.ncaf(rec.r); return; }
  try{ R83F.ncaf(id); }catch(e){}
};
// waking up: every waiting frame runs once
r79Sleep = (function(base){
  return function(on){
    const waking = !on && typeof R79S!=='undefined' && R79S.asleep;
    const r = base.apply(this, arguments);
    if(waking){ R83F.map.forEach(function(rec){ if(rec.sleep){ rec.sleep = false; rec.r = R83F.nraf(rec.run); } }); }
    return r;
  };
})(r79Sleep);
// the Command Center covers the app: nothing under it draws
(function(){
  const sync = function(){ document.body.classList.toggle('r83-cc', !!document.getElementById('r71Full')); };
  r71Open = (function(base){ return function(){ const r = base.apply(this, arguments); sync(); return r; }; })(r71Open);
  ACTIONS.r71Close = (function(base){ return function(){ const r = base.apply(this, arguments); setTimeout(sync, 0); setTimeout(sync, 400); return r; }; })(ACTIONS.r71Close);
})();

// ---------------- Command Center: Break, Back to work; an over-long break counts up ----------------
function r83BreakOver(){ const as = state.focus.activeSession; return !!(as && as.onBreak && as.breakEndsAt && Date.now() >= as.breakEndsAt); }
r74Elapsed = (function(base){
  return function(){
    const as = state.focus.activeSession;
    if(as && as.onBreak && as.breakEndsAt && Date.now() >= as.breakEndsAt) return '+'+formatElapsed(Date.now() - as.breakEndsAt);
    return base.apply(this, arguments);
  };
})(r74Elapsed);
r75LockBtn = function(){
  const as = state.focus.activeSession;
  if(!as) return '<button class="r75-btn is-in" data-action="r75Lock">&#128274; Lock in</button>';
  if(as.onBreak) return '<button class="r75-btn is-in" data-action="r75Back">&#9654; Back to work</button><button class="r75-btn is-out" data-action="r75Lock">&#9632; Lock out</button>';
  if(ui.r83Brk) return '<span class="r83-bk"><span>Break for</span>'+[5, 10, 15, 30].map(function(m){ return '<button class="r75-btn" data-action="r75Break" data-id="'+m+'">'+m+'m</button>'; }).join('')+'<button class="r75-btn" data-action="r75Break" data-id="x" title="Never mind">&#10005;</button></span>';
  return '<button class="r75-btn" data-action="r75Break">&#9749; Break</button><button class="r75-btn is-out" data-action="r75Lock">&#9632; Lock out</button>';
};
r75FocusHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(!r83BreakOver()) return h;
    return h.replace('<section class="r75-c r75-focus is-on is-break">', '<section class="r75-c r75-focus is-on is-break is-over">')
      .replace(/<div class="r75-k">[\s\S]*?<\/div>/, '<div class="r75-k">&#9200; Break’s over</div>')
      .replace(/<div class="r75-sub">[\s\S]*?<\/div>/, '<div class="r75-sub">Over by the time above. <button class="r75-btn is-in r83-backin" data-action="r75Back">&#9654; Back to work</button></div>');
  };
})(r75FocusHtml);
function r83CcRedraw(){ try{ if(document.getElementById('r71Full')) r71Open(); }catch(e){} try{ r74CvPush(); }catch(e){} }
ACTIONS.r75Break = function(el, e, id){
  if(!id){ ui.r83Brk = true; r83CcRedraw(); return; }
  ui.r83Brk = false;
  if(id!=='x' && state.focus.activeSession && !state.focus.activeSession.onBreak){ try{ actuallyStartBreak(Number(id)); }catch(x){} }
  r83CcRedraw();
};
ACTIONS.r75Back = function(){
  ui.r83Brk = false;
  const as = state.focus.activeSession;
  if(as && as.onBreak){ try{ endBreakNow(); }catch(x){} as.breakEndsAt = null; as.breakOverAt = null; as.breakNudgeAt = null; persist('focus'); }
  try{ playPositive(); }catch(x){}
  renderView(); r83CcRedraw();
};
// the second the break runs out, the board says so (and it keeps up while you're on it)
let r83WasOver = false;
setInterval(function(){
  const o = r83BreakOver();
  if(o!==r83WasOver){ r83WasOver = o; r83CcRedraw(); }
}, 1000);

// ---------------- Alarms on your iPhone (ntfy) ----------------
// The Mac sends each alarm to a private ntfy topic; the free ntfy app on the iPhone shows it like any
// notification (lock screen, sound), even when the iPhone app isn't open.
function r83Ntfy(){ const s = state.settings; if(!s.r83Ntfy || typeof s.r83Ntfy!=='object') s.r83Ntfy = {on:false, topic:''}; return s.r83Ntfy; }
function r83NtfyTopic(){ const N = r83Ntfy(); if(!N.topic){ const a = new Uint8Array(12); (window.crypto || {getRandomValues:function(x){ for(let i = 0; i < x.length; i++) x[i] = Math.random()*256; return x; }}).getRandomValues(a); N.topic = 'operator-'+Array.prototype.map.call(a, function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); persist('settings'); } return N.topic; }
const R83P = {last:{}};
function r83Push(title, body, opts){
  opts = opts || {};
  const N = r83Ntfy(); if(!N.on || !N.topic) return Promise.resolve(false);
  const k = String(title)+'|'+String(body || ''); if(R83P.last[k] && Date.now() - R83P.last[k] < 20000) return Promise.resolve(false);
  R83P.last[k] = Date.now();
  const h = {'Title':String(title).replace(/[^\x20-\x7E]/g, '').slice(0, 120) || 'Operator', 'Priority':String(opts.priority || 4), 'Tags':opts.tags || 'alarm_clock'};
  return fetch('https://ntfy.sh/'+encodeURIComponent(N.topic), {method:'POST', headers:h, body:String(body || title).slice(0, 1000)}).then(function(r){ return r.ok; }).catch(function(){ return false; });
}
// every alarm the Mac shows goes to the phone too
(function(){
  const N0 = window.Notification; if(!N0) return;
  const W = function(title, o){
    try{ const t = String(title || ''); if(t && t!=='Op' && t!=='Operator') r83Push(t.replace(/^Operator:\s*/, ''), o && o.body ? o.body : '', {priority:/get up|Time to work|Break’s over/i.test(t) ? 5 : 4}); }catch(e){}
    return new N0(title, o);
  };
  W.prototype = N0.prototype;
  Object.defineProperty(W, 'permission', {get:function(){ return N0.permission; }});
  W.requestPermission = function(){ return N0.requestPermission.apply(N0, arguments); };
  window.Notification = W;
})();
// (and the ones that don't make a Mac notification: the alarm rings, the work alarm, a reminder, break's over)
fireWake = (function(base){ return function(){ r83Push('Time to get up', 'Your wake-up alarm is going.', {priority:5}); return base.apply(this, arguments); }; })(fireWake);
fireWorkAlarm = (function(base){ return function(o){ if(!(o && o.test)) r83Push('Time to work', 'Your work alarm is going.', {priority:5}); return base.apply(this, arguments); }; })(fireWorkAlarm);
fireReminder = (function(base){ return function(r){ r83Push('Reminder', (r && r.label) || 'Reminder', {priority:4}); return base.apply(this, arguments); }; })(fireReminder);
checkBreakTimer = (function(base){ return function(){ const as = state.focus.activeSession, was = !!(as && as.breakOverAt); const r = base.apply(this, arguments); const now = state.focus.activeSession; if(!was && now && now.breakOverAt) r83Push('Break’s over', 'Lock back in when you’re back.', {priority:5, tags:'coffee'}); return r; }; })(checkBreakTimer);
function r83NtfyCardHtml(){
  const N = r83Ntfy(), topic = N.on ? r83NtfyTopic() : N.topic;
  return '<div class="card section op-settings r83-nt" id="r83Ntfy"><div class="section-title">&#128276; Alarms on your iPhone</div>'+
    '<div class="r45-row r46-line"><span>Send every alarm to my iPhone (wake-up, work, break’s over, reminders)</span><button class="r45-sw'+(N.on ? ' on' : '')+'" data-action="r83NtfyToggle"><span></span></button></div>'+
    (N.on ? '<ol class="r83-nt-s"><li>On your iPhone, get <b>ntfy</b> from the App Store (free).</li><li>In ntfy, tap <b>+</b> and subscribe to this topic:<div class="r83-nt-t"><code>'+escapeHtml(topic)+'</code><button class="btn btn-ghost btn-sm" data-action="r83NtfyCopy">Copy</button></div></li><li>Allow notifications for ntfy. Then send a test.</li></ol>'+
      '<div class="r83-nt-f"><button class="btn btn-primary btn-sm" data-action="r83NtfyTest">Send a test</button><button class="btn btn-ghost btn-sm" data-action="r83NtfyNew">New topic</button><small>Anyone with the topic name can read it, so keep it to yourself.</small></div>' : '')+
  '</div>';
}
operatorAppCardHtml = (function(base){ return function(){ return base.apply(this, arguments)+r83NtfyCardHtml(); }; })(operatorAppCardHtml);
ACTIONS.r83NtfyToggle = function(){ const N = r83Ntfy(); N.on = !N.on; if(N.on) r83NtfyTopic(); persist('settings'); playTick(); renderView(); };
ACTIONS.r83NtfyCopy = function(){ copyToClipboard(r83NtfyTopic(), 'Topic copied'); };
ACTIONS.r83NtfyNew = function(){ const N = r83Ntfy(); N.topic = ''; r83NtfyTopic(); renderView(); showToast('New topic: subscribe to it in ntfy.', {icon:'&#128276;'}); };
ACTIONS.r83NtfyTest = function(){ R83P.last = {}; r83Push('Operator test', 'If you see this on your iPhone, alarms will reach you here.', {priority:4, tags:'white_check_mark'}).then(function(ok){ showToast(ok ? 'Sent. Check your iPhone.' : 'Couldn’t reach ntfy. Check the Wi-Fi.', {icon:ok ? '&#9989;' : '&#9888;'}); }); };

// ---------------- the iPhone: sleep, I'm up, snooze, the alarm; an App update button ----------------
function r83Night(){
  let now = {}; try{ now = r70TNow(); }catch(e){}
  let nw = null; try{ nw = nextWake(); }catch(e){}
  const w = (function(){ try{ return state.settings.wake || {}; }catch(e){ return {}; } })();
  return {sleeping:!!now.sleeping, ringing:!!now.ringing, alarm:nw ? fmt12Hour(nw.time)+' '+morningLabel(nw.date) : '', time:nw ? nw.time : (w.time || ''), on:!!nw};
}
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {}; name = String(name);
    if(name==='night') return r83Night();
    if(name==='sleep' || name==='awake'){ let say = ''; try{ say = r70TRunStep({act:name}, null, ''); }catch(e){ say = 'Couldn’t: '+(e.message || e); } try{ renderView(); }catch(e){} return Object.assign({say:say}, r83Night()); }
    if(name==='setAlarm'){
      const t = String(a.time || ''); if(!/^\d{1,2}:\d{2}$/.test(t)) return {ok:false};
      let say = ''; try{ say = opRunTool('set_wake_alarm', {time:t.length===4 ? '0'+t : t, on:true}); }catch(e){ say = 'Couldn’t set it: '+(e.message || e); }
      try{ renderView(); }catch(e){} return Object.assign({say:typeof say==='string' ? say : 'Alarm set.'}, r83Night());
    }
    if(name==='appUpdate'){
      const words = String(a.text || '').trim().slice(0, 4000); if(!words) return {ok:false};
      return r59Summarize(words).then(function(s){ const r = r59File(s || words, s ? words : '', Date.now()); const e = r && r.e; if(e){ e.src = 'phone'; persist('journal'); } try{ renderView(); }catch(x){} return {ok:true, say:'Filed in App updates.'}; });
    }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
// what you say to Op on the phone goes in his log like anything said on the Mac (so if he didn't file an app update,
// App updates lists it under "Not in App updates yet")
(function(){
  const P = window.operatorPage; if(!P || !P.ask) return;
  const ask = P.ask;
  const wrapped = async function(text){
    const t = String(text || '').trim();
    try{ if(t) opChatLog('me', t); }catch(e){}
    const out = await ask.apply(this, arguments);
    try{ if(out) opChatLog('op', String(out).replace(/\n/g, ' ')); }catch(e){}
    return out;
  };
  try{ window.operatorPage = Object.freeze(Object.assign({}, P, {ask:wrapped})); }catch(e){}
})();

// ---------------- App updates: pin one; move journal entries that are really updates ----------------
updateEntries = (function(base){
  return function(){
    const L = base.apply(this, arguments), ids = {}; L.forEach(function(e){ ids[e.id] = 1; });
    const pins = state.journal.entries.filter(function(e){ return e.pinned && isUpdateEntry(e); }).sort(function(a, b){ return (b.timestamp || 0) - (a.timestamp || 0); });
    return pins.concat(L.filter(function(e){ return !e.pinned; }));
  };
})(updateEntries);
updateCardHtml = (function(base){
  return function(e){
    let h = base.apply(this, arguments);
    const pin = '<button class="r83-upin'+(e.pinned ? ' is-on' : '')+'" data-action="r83UPin" data-id="'+e.id+'" title="'+(e.pinned ? 'Unpin' : 'Pin it to the top')+'">&#128204;'+(e.pinned ? ' Pinned' : '')+'</button>';
    h = h.replace('<button class="upd-copy"', pin+'<button class="upd-copy"');
    if(e.pinned) h = h.replace('<article class="upd-card', '<article class="upd-card r83-pinned');
    if(e.src==='phone') h = h.replace('<span class="upd-time">', '<span class="r83-src" title="From your iPhone">&#128241;</span><span class="upd-time">');
    return h;
  };
})(updateCardHtml);
ACTIONS.r83UPin = function(el, e, id){ const x = state.journal.entries.find(function(j){ return j.id===id; }); if(!x) return; x.pinned = !x.pinned; persist('journal'); playTick(); renderView(); };
// journal entries that read like app updates (the app, Op, a page, a button…, and asking for a change)
function r83LooksUpdate(e){
  if(!e || isUpdateEntry(e) || e.capsuleFrom) return false;
  const t = String(e.text || '')+' '+String(e.title || '');
  return t.length >= 20 && R64_APP.test(t) && R64_ASK.test(t) && !(state.settings.r83NotUpd || {})[e.id];
}
function r83JournalUpdates(){ return state.journal.entries.filter(r83LooksUpdate).sort(function(a, b){ return (b.timestamp || 0) - (a.timestamp || 0); }).slice(0, 60); }
function r83ToUpdate(e){
  const id = updatesTypeId(); if(!id) return false;
  e.r83From = e.mood || ''; e.mood = id; e.src = e.src || 'journal'; return true;
}
renderUpdatesTab = (function(base){
  return function(){
    const h = base.apply(this, arguments), n = r83JournalUpdates().length;
    if(!n || !updatesTypeId()) return h;
    return '<div class="r83-jfind"><span>&#128221; <b>'+n+' journal entr'+(n===1 ? 'y looks' : 'ies look')+' like app updates.</b></span><button class="btn btn-sm btn-primary" data-action="r83JFind">Review</button></div>'+h;
  };
})(renderUpdatesTab);
function r83JFindHtml(){
  const L = r83JournalUpdates(), sel = ui.r83JSel || (ui.r83JSel = {});
  return asHead('&#128221;', 'From your journal', 'These read like changes for the app. Tick the ones that are, and they move to App updates.')+
    '<div class="r83-jl">'+(L.length ? L.map(function(e){ return '<label class="r83-jr"><input type="checkbox" data-r83j="'+e.id+'"'+(sel[e.id]!==false ? ' checked' : '')+'><span><small>'+escapeHtml(fmtDateShort(e.date))+'</small><p>'+escapeHtml(String(e.text || '').slice(0, 400))+'</p></span></label>'; }).join('') : '<div class="r44-empty">Nothing left that looks like one.</div>')+'</div>'+
    '<div class="as-f"><button class="btn btn-ghost" data-action="r83JNone">None of these</button><button class="btn btn-primary hs-go" data-action="r83JMove">Move the ticked ones</button></div>';
}
ACTIONS.r83JFind = function(){ ui.r83JSel = {}; addSheetOpen('r83JFindSheet', r83JFindHtml); };
document.addEventListener('change', function(e){ const t = e.target; if(t && t.dataset && t.dataset.r83j){ (ui.r83JSel = ui.r83JSel || {})[t.dataset.r83j] = t.checked; } });
ACTIONS.r83JMove = function(){
  const sel = ui.r83JSel || {}; let n = 0; const skip = state.settings.r83NotUpd = state.settings.r83NotUpd || {};
  r83JournalUpdates().forEach(function(e){ if(sel[e.id]===false){ skip[e.id] = 1; return; } if(r83ToUpdate(e)) n++; });
  persist('journal'); persist('settings'); addSheetClose('r83JFindSheet'); renderView();
  showToast(n+' moved to App updates.', {icon:'&#128227;'});
};
ACTIONS.r83JNone = function(){ const skip = state.settings.r83NotUpd = state.settings.r83NotUpd || {}; r83JournalUpdates().forEach(function(e){ skip[e.id] = 1; }); persist('settings'); addSheetClose('r83JFindSheet'); renderView(); };
// one entry, from its ⋯ menu
journalMenuHtml = (function(base){ return function(e){ const h = base.apply(this, arguments); if(isUpdateEntry(e) || !updatesTypeId()) return h; return h.replace('<div class="ctx-sep"></div>', ci('jToUpd', '&#128227; Move to App updates', {a:e.id})+'<div class="ctx-sep"></div>'); }; })(journalMenuHtml);
setTimeout(function(){ ACTIONS.ctx = (function(base){ return function(el){ if(el && el.dataset && el.dataset.op==='jToUpd'){ try{ ctxClose(); }catch(x){} const e = state.journal.entries.find(function(j){ return j.id===el.dataset.a; }); if(e && r83ToUpdate(e)){ persist('journal'); renderView(); showToast('Moved to App updates.', {icon:'&#128227;'}); } return; } return base.apply(this, arguments); }; })(ACTIONS.ctx); }, 0);
// Op can do it too ("tag the ones in my journal that were meant to be updates")
OP_TOOLS.push({name:'journal_to_updates', description:'Move journal entries that are really app updates (his notes about changes or fixes for this app) into App updates. With no "contains", it moves every entry that reads like an app update; with "contains", only entries containing those words.', input_schema:{type:'object', properties:{contains:{type:'array', items:{type:'string'}}}, additionalProperties:false}});
OP_TOOLS.push({name:'cancel_bill', description:'He cancelled a subscription or bill (e.g. "I cancelled Milanote"): take it off the finance calendar and stop expecting it.', input_schema:{type:'object', properties:{name:{type:'string'}}, required:['name'], additionalProperties:false}});
OP_TOOLS.push({name:'bill_cycle', description:'A bill or subscription changed how often it charges (monthly or yearly) and/or its amount.', input_schema:{type:'object', properties:{name:{type:'string'}, cycle:{type:'string', enum:['monthly', 'yearly']}, amount:{type:'number'}}, required:['name'], additionalProperties:false}});
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='journal_to_updates'){
      const words = arr(x.contains).map(function(w){ return String(w).toLowerCase(); }).filter(Boolean);
      const L = words.length ? state.journal.entries.filter(function(e){ const t = String(e.text || '').toLowerCase(); return !isUpdateEntry(e) && words.some(function(w){ return t.indexOf(w) >= 0; }); }) : r83JournalUpdates();
      if(!updatesTypeId()) throw new Error('there is no Updates journal type yet');
      let n = 0; L.forEach(function(e){ if(r83ToUpdate(e)) n++; }); persist('journal'); try{ renderView(); }catch(e){}
      return n ? 'moved '+n+' journal entr'+(n===1 ? 'y' : 'ies')+' into App updates' : 'none of his journal entries matched';
    }
    if(name==='cancel_bill'){ const b = r83BillFind(x.name); if(!b) throw new Error('no bill or subscription called '+x.name); r83Cancel(b); return 'cancelled '+b.name+': off the finance calendar from now on'; }
    if(name==='bill_cycle'){ const b = r83BillFind(x.name); if(!b) throw new Error('no bill or subscription called '+x.name); r83Cycle(b, x.cycle || b.cycle || 'monthly', x.amount); return b.name+' is now '+(b.cycle || 'monthly')+', $'+b.amount; }
    return base.apply(this, arguments);
  };
})(opRunTool);

// ---------------- Money ----------------
// "Something off?" (mark what came in or went out, I got paid) sits at the top of the check-in, not inside a step
r55McHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    const tpl = document.createElement('template'); tpl.innerHTML = h;
    const fx = tpl.content.querySelector('.r79-fix'), first = tpl.content.querySelector('.r55-mc-s');
    if(fx && first && fx.closest('.r55-mc-s')){ first.parentNode.insertBefore(fx, first); return tpl.innerHTML; }
    return h;
  };
})(r55McHtml);
r79MonthHtml = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(h.indexOf('r79-fix') >= 0) return h;
    const i = h.indexOf('<div class="r55-mc-s'); if(i < 0) return h;
    return h.slice(0, i)+r79FixHtml()+h.slice(i);
  };
})(r79MonthHtml);
// bills: Cancelled, and a cycle (monthly or yearly)
function r83BillFind(name){
  const q = String(name || '').toLowerCase().trim(); if(!q) return null;
  const f = r44F();
  return f.bills.find(function(b){ return String(b.name || '').toLowerCase()===q; }) || f.bills.find(function(b){ const n = String(b.name || '').toLowerCase(); return n.indexOf(q) >= 0 || q.indexOf(n) >= 0; }) || null;
}
function r83Cancel(b){
  const f = r79F();
  b.cancelled = todayStr();
  if(b.rkey) f.recurOff[b.rkey] = 1;
  f.r83Cancelled = arr(f.r83Cancelled).concat([{name:b.name, amount:b.amount, cycle:b.cycle || 'monthly', at:todayStr(), rkey:b.rkey || null}]);
  f.bills = f.bills.filter(function(x){ return x!==b; });
  persist('finances'); try{ renderView(); }catch(e){}
}
function r83Cycle(b, cycle, amount){
  const was = b.cycle || 'monthly';
  if(cycle!==was){
    // (you said: if the cycle changes, assume the payment does too: monthly × 12 for a year, a year ÷ 12 for a month)
    if(amount==null) b.amount = cycle==='yearly' ? Math.round(Number(b.amount || 0)*12*100)/100 : Math.round(Number(b.amount || 0)/12*100)/100;
    b.cycle = cycle; if(cycle==='yearly' && !b.month) b.month = new Date().getMonth() + 1;
    b.auto = false;   // (the bank-found amount no longer overwrites it)
  }
  if(amount!=null && isFinite(Number(amount))) b.amount = Math.round(Number(amount)*100)/100;
  persist('finances'); try{ renderView(); }catch(e){}
}
// a yearly bill is on the calendar once a year; a cancelled one isn't on it at all
r44Events = (function(base){
  return function(from, to){
    const f = r44F(), bills = f.bills, keep = bills.filter(function(b){ return !b.cancelled; });
    f.bills = keep;
    let out; try{ out = base.apply(this, arguments); } finally { f.bills = bills; }
    return out.filter(function(e){
      if(!e.billId) return true;
      const b = bills.find(function(x){ return x.id===e.billId; }); if(!b) return true;
      if(b.cycle==='yearly'){ if(Number(e.date.slice(5, 7))!==Number(b.month || 1)) return false; e.sub = 'Once a year'; }
      return true;
    });
  };
})(r44Events);
// the bank won't put a cancelled one back
r79SyncBills = (function(base){
  return function(){
    const f = r79F(); arr(f.r83Cancelled).forEach(function(c){ if(c.rkey) f.recurOff[c.rkey] = 1; });
    const r = base.apply(this, arguments);
    let ch = false;
    f.bills = f.bills.filter(function(b){ const c = arr(f.r83Cancelled).some(function(x){ return (x.rkey && x.rkey===b.rkey) || String(x.name).toLowerCase()===String(b.name).toLowerCase(); }); if(c) ch = true; return !c; });
    if(ch) persist('finances');
    return r;
  };
})(r79SyncBills);
// on the Spending page's list of repeating charges: Cancelled, and Monthly / Yearly
r79SpendHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const f = r79F();
    h = h.replace(/<button class="r43-link" data-action="r79RecOff" data-id="([^"]*)">Not a bill<\/button>/g, function(m, key){
      const b = f.bills.find(function(x){ return x.rkey===key; });
      const cyc = b ? '<select class="input input-sm r83-cyc" data-r83-cyc="'+b.id+'"><option value="monthly"'+(b.cycle!=='yearly' ? ' selected' : '')+'>Monthly</option><option value="yearly"'+(b.cycle==='yearly' ? ' selected' : '')+'>Yearly</option></select>' : '';
      return cyc+(b ? '<button class="r43-link r83-cx" data-action="r83BillCancel" data-id="'+b.id+'">Cancelled</button>' : '')+m;
    });
    const C = arr(f.r83Cancelled);
    if(C.length) h = h.replace(/<\/div>$/, function(){ return '<div class="r83-cxl"><div class="r79-rec-h"><b>Cancelled</b><span>Off the calendar. If one charges you again, it shows up here.</span></div>'+C.slice(-12).reverse().map(function(c, i){
      const again = finExpenses().filter(function(x){ return x.date > c.at && (c.rkey ? r79MKey(x.name)===c.rkey : String(x.name).toLowerCase().indexOf(String(c.name).toLowerCase()) >= 0); });
      return '<div class="r79-rr is-off"><span><b>'+escapeHtml(c.name)+'</b><small>cancelled '+escapeHtml(fmtDateShort(c.at))+(again.length ? ' · <em class="r83-again">charged again '+escapeHtml(fmtDateShort(again[again.length - 1].date))+'</em>' : '')+'</small></span><b>'+r79Cents(Number(c.amount) || 0)+'</b><button class="r43-link" data-action="r83BillUncancel" data-id="'+(C.length - 1 - i)+'">Still have it</button></div>';
    }).join('')+'</div></div>'; });
    return h;
  };
})(r79SpendHtml);
ACTIONS.r83BillCancel = function(el, e, id){ const f = r44F(), b = f.bills.find(function(x){ return x.id===id; }); if(!b) return; r83Cancel(b); showToast(b.name+' cancelled. It’s off the finance calendar.', {icon:'&#9989;'}); };
ACTIONS.r83BillUncancel = function(el, e, i){ const f = r79F(), c = arr(f.r83Cancelled)[Number(i)]; if(!c) return; f.r83Cancelled.splice(Number(i), 1); if(c.rkey) delete f.recurOff[c.rkey]; f.bills.push({id:uid(), name:c.name, amount:c.amount, dueDay:1, rkey:c.rkey, cycle:c.cycle, auto:!!c.rkey}); persist('finances'); r79SyncBills(); renderView(); };
document.addEventListener('change', function(e){ const t = e.target; if(!t || !t.dataset || !t.dataset.r83Cyc) return; const b = r44F().bills.find(function(x){ return x.id===t.dataset.r83Cyc; }); if(!b) return; r83Cycle(b, t.value); showToast(b.name+': '+(b.cycle==='yearly' ? 'once a year, $'+b.amount : '$'+b.amount+' a month')+'.', {icon:'&#128257;'}); });
// a client's payment follows their cycle: move when they started (their cycle) and the day they pay moves with it
(function(){
  const sync = function(c, oldStart){
    if(!c || !c.startDate) return;
    const oldDay = oldStart ? Number(String(oldStart).slice(8, 10)) : null, newDay = Math.min(28, Number(String(c.startDate).slice(8, 10)) || 1);
    if(!c.billingDay || c.billingDay===oldDay || c.billingDay===Math.min(28, oldDay || 0)) c.billingDay = newDay;
  };
  document.addEventListener('change', function(e){
    const t = e.target; if(!t || !t.dataset || t.dataset.r82Cf!=='startDate') return;
    const c = arr(state.business.clients).find(function(x){ return x.id===t.dataset.id; }); if(!c) return;
    const before = c.r83Start || null; setTimeout(function(){ sync(c, before); c.r83Start = c.startDate; persist('business'); try{ renderClientModalInto(); renderView(); }catch(x){} }, 0);
  }, true);
  setTimeout(function(){ try{ arr(state.business.clients).forEach(function(c){ if(c.startDate && !c.r83Start) c.r83Start = c.startDate; }); }catch(e){} }, 0);
})();
// (Mind doesn't draw under the Command Center or Orbit)
r73Loop = (function(base){
  return function(now){
    if(document.body.classList.contains('r83-cc') || (typeof ORB!=='undefined' && ORB.on)){ MIND.raf = requestAnimationFrame(r73Loop); return; }
    return base.apply(this, arguments);
  };
})(r73Loop);
