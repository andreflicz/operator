// ============================================================
// ROUND 147: Studio → Review, found with his real videos on screen.
//  - Done sat at the bottom right of the card: under the floating Op button, or below the fold on a short window.
//    It is in the card's header now (always on screen); the bottom row keeps Files.
//  - The buttons under the video wrapped to two lines unevenly; they stay on one level line.
//  - The Content tabs squeezed "Algorithm 28" until its count was cut off when Studio's Make · Queue · Review sits
//    in the same row; the tabs sit a little closer there (styles).
// ============================================================
r94ReviewHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r94-ra') < 0) return h; const t = r124Tpl(h);
  t.content.querySelectorAll('.r94-rv').forEach(function(rv){ const sh = rv.querySelector(':scope > .r94-sh'), ra = rv.querySelector(':scope > .r94-ra'), d = ra && ra.querySelector('[data-action="r94Approve"]'); if(!sh || !d || sh.querySelector('[data-action="r94Approve"]')) return;
    d.classList.remove('btn-sm'); d.classList.add('r147-done'); sh.appendChild(d); sh.classList.add('r147-sh');
    const sp = ra.querySelector('.r91-sp'); if(sp) sp.remove(); if(!ra.children.length) ra.remove(); });
  return t.innerHTML; }; })(r94ReviewHtml);
// the Daily report: Op's "- " lists and **bold** show as bullets and bold (they showed as symbols)
function r147Rich(s){ return escapeHtml(String(s || '')).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|\n)[ \t]*[-*] +/g, '$1• ').replace(/(^|\n)#{1,4} +([^\n]+)/g, '$1<b>$2</b>'); }
r132Html = (function(base){ return function(){ const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r132-note') < 0) return h; const t = r124Tpl(h);
  t.content.querySelectorAll('.r132-note').forEach(function(n){ if(n.children.length) return; n.innerHTML = r147Rich(n.textContent); }); return t.innerHTML; }; })(r132Html);
