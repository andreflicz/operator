// ============================================================
// ROUND 146: found with his real videos on screen (33 ready to post): the phone's Post list was about 6,900 px tall.
//  Phone (phone.html): a Post row is one short line (tap it for the caption and the buttons), a client's or a day's
//         videos fold; Op's **bold** and - lists show as that; "waiting on you" is on the first screen; Workers → For
//         you shows only "Do today" (the whole report is in Reports).
//  Mac:   a client's or a day's videos in Post fold with a click on the heading.
// ============================================================
r94PhoneJob = (function(base){ return function(j){ const o = base.apply(this, arguments); try{ if(o && o.planAt) o.planShort = new Date(o.planAt).toLocaleDateString(undefined, {month:'short', day:'numeric'}); }catch(e){} return o; }; })(r94PhoneJob);
ACTIONS.r146Fold = function(el, e, id){ ui.r146F = ui.r146F || {}; ui.r146F[id] = !ui.r146F[id]; playTick(); renderView(); };
r91ScheduleHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r142-gh') < 0) return h; const t = r124Tpl(h), F = ui.r146F || {}, mode = r145Sort();
  t.content.querySelectorAll('.r142-gh').forEach(function(hd){ const b = hd.querySelector('b'); if(!b) return; const k = mode+'|'+b.textContent, shut = !!F[k];
    b.outerHTML = '<button class="r146-f" data-action="r146Fold" data-id="'+escapeHtml(k)+'" aria-expanded="'+(shut ? 'false' : 'true')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+escapeHtml(b.textContent)+'</b></button>';
    if(shut){ hd.classList.add('is-shut'); let x = hd.nextElementSibling; while(x && !x.classList.contains('r142-gh')){ const nx = x.nextElementSibling; x.remove(); x = nx; } } });
  return t.innerHTML; }; })(r91ScheduleHtml);
