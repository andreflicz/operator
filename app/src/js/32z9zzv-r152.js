// ================= ROUND 152 =================
// The same night as Round 151, the phone's turn ("then you can update the phone and its UI"):
// 1. Op is on the phone's Team list with the others (on / off), and his card sits right under "Waiting on you".
// 2. Op's Tasks page starts with three things he can do, one tap fills the box (only while he has nothing on).
const R152_START = ['Tidy my Downloads folder', 'Find 10 businesses like my best client', 'Draft a check-in message for each client'];
r151OpHtml = (function(base){ return function(s){
  const h = base.apply(this, arguments); if(s==='done' || typeof h!=='string' || r151S().op.q.some(r151OpLive)) return h; const i = h.lastIndexOf('</section>'); if(i < 0) return h;
  return h.slice(0, i)+'<div class="r151-chips r152-st">'+R152_START.map(function(x){ return '<button data-action="r152Fill" data-id="'+escapeHtml(x)+'">'+escapeHtml(x)+'</button>'; }).join('')+'</div>'+h.slice(i);
}; })(r151OpHtml);
ACTIONS.r152Fill = function(el, e, id){ const t = document.getElementById('r151OpT'); if(!t) return; t.value = String(id || ''); t.focus(); };
// the phone: Op switches on and off like the others
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='opSw'){ const O = r151S().op; O.on = !!(a && a.on); persist('business'); r151Paint(); if(O.on) r151OpTick(); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);
// 3. A task he hands to Op is one he walks away from: away from the app, the Mac says when Op finished, stopped, or needs an OK.
function r152Away(){ try{ return !!(document.hidden || !document.hasFocus()); }catch(e){ return false; } }
r151OpRun = (function(base){ return async function(T){
  const r = await base.apply(this, arguments);
  try{ if(T && r152Away() && typeof Notification==='function'){
    const t = String(T.text || '').slice(0, 60), b = function(x){ return {body:String(x || '').replace(/\s+/g, ' ').slice(0, 140)}; };
    if(T.st==='ask') new Notification('Op needs your OK', b(T.ask)); else if(T.st==='done') new Notification('Op finished: '+t, b(T.out)); else if(T.st==='fail') new Notification('Op stopped on: '+t, b(T.out));
  } }catch(e){}
  return r;
}; })(r151OpRun);
