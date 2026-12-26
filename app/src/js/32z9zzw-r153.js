// ================= ROUND 153 =================
// Still the same night ("keep working on the worker bots and studio section until 2 am"): Op, one step better at his job.
// 1. Op's questions were Yes / No only. Now he can be told what to do in words ("Put them in the Archive folder"), Mac and phone.
// 2. The ball also steps aside for a wide one-line button (Studio's "Make this video"): that rule lives in the Round 151 file.
// 3. The main buttons' hover glow follows the app's colour (styles).
const R153_T = {};   // what he is typing to Op, kept through a redraw
function r153Say(id, text){
  const T = r151OpFind(String(id || '')); text = String(text || '').replace(/\s+/g, ' ').trim();
  if(!T || T.st!=='ask' || text.length < 2) return false;
  delete R153_T[T.id]; T.ask = ''; T.reply = text.slice(0, 600); T.st = 'wait'; persist('business'); renderView(); r151OpTick(); return true;
}
r151OpRow = (function(base){ return function(t){
  const h = base.apply(this, arguments); if(!t || t.st!=='ask' || typeof h!=='string') return h;
  const k = 'data-action="r151OpNo" data-id="'+t.id+'">No</button>', i = h.indexOf(k); if(i < 0) return h;
  return h.slice(0, i + k.length)+'<input class="r153-say" data-r153say="'+t.id+'" placeholder="Or tell him what to do" autocomplete="off"'+(R153_T[t.id] ? ' value="'+escapeHtml(R153_T[t.id])+'"' : '')+'><button class="btn btn-sm" data-action="r153Send" data-id="'+t.id+'">Send</button>'+h.slice(i + k.length);
}; })(r151OpRow);
ACTIONS.r153Send = function(el, e, id){ const i = document.querySelector('[data-r153say="'+id+'"]'); if(!r153Say(id, i ? i.value : '') && i) i.focus(); };
document.addEventListener('input', function(e){ const el = e.target, id = el && el.getAttribute ? el.getAttribute('data-r153say') : ''; if(id) R153_T[id] = String(el.value || '').slice(0, 600); }, true);
document.addEventListener('keydown', function(e){ const el = e.target; if(e.key!=='Enter' || e.shiftKey || !el || !el.getAttribute) return; const id = el.getAttribute('data-r153say'); if(!id) return; e.preventDefault(); r153Say(id, el.value); }, true);
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='opTaskSay'){ r153Say(a && a.id, a && a.text); return r94PhoneEd(); }
  return base.apply(this, arguments);
}; })(r72PhoneCall);
