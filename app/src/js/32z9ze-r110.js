// ============ ROUND 110 ============
// 1) The editor tools reach the page again: the app's code lives inside one closure, so the Mac couldn't see r109Tool
//    ("The editor isn't loaded"). Same for the phone teleprompter's r99TeleText.
// 2) Studio's left side: Op, then the videos that are still going. No "New video" tab: Make on the right makes the
//    video, and it shows up as a tab. Op doesn't open threads by himself any more.

// ================= 1) what the Mac calls =================
window.r109Tool = r109Tool;
window.r99TeleText = r99TeleText;

// ================= 2) the tabs: Op + the active videos =================
function r110Vids(){ return r94S().jobs.filter(function(j){ return !j.drop && j.status!=='done'; }).slice().reverse(); }
r107Thread = (function(base){ return function(){ const S = r94S(), t = base.apply(this, arguments); return t===S.mk && ui.r107T!==S.mk.id ? r107Main() : t; }; })(r107Thread);
r107ChatPanel = function(){
  const cur = r107Thread(), V = r110Vids(), op = r108Gen(cur);
  const chip = function(j, t){ const d = r107Dot(j); return '<button class="'+(j.id===cur.id ? 'is-on' : '')+'" data-action="r107T" data-id="'+j.id+'" title="'+escapeHtml(t)+'">'+(d ? '<i class="is-'+d+'"></i>' : '')+'<span>'+escapeHtml(t)+'</span></button>'; };
  const extra = !op && V.indexOf(cur) < 0 ? [cur] : []; // (a finished video opened from Review or the Library)
  const tabs = '<div class="r107-th r110-tabs">'+chip(op ? cur : r107Main(), 'Op').replace(' data-id="'+(op ? cur.id : 'main')+'"', ' data-id="main"')+V.concat(extra).map(function(j){ return chip(j, j.title || 'Edit'); }).join('')+'</div>';
  const T = r108Ths(), sub = op && T.length ? '<div class="r107-th r108-sub">'+[r107Main()].concat(T.slice().reverse()).map(function(t){ return chip(t, t.title || 'Op').replace(/<\/button>$/, t.id!=='main' && t.id===cur.id ? '<em class="r108-x" data-action="r108ThDel" data-id="'+t.id+'" title="Delete this thread">&times;</em></button>' : '</button>'); }).join('')+'</div>' : '';
  return '<section class="r94-c r101-opc r107-chat r108-chat r110-chat">'+tabs+sub+r94ChatHtml(cur)+'</section>';
};
// no more threads opened by Op
(function(){ const i = OP_TOOLS.findIndex(function(t){ return t.name==='new_thread'; }); if(i >= 0) OP_TOOLS.splice(i, 1); })();
r108Sys = (function(base){ return function(){ return base.apply(this, arguments).replace(/When he starts something that has nothing to do with this thread, call new_thread first \([^)]*\) and carry on\. /, '').replace('it gets its own thread under Videos', 'it gets its own tab next to Op'); }; })(r108Sys);

// ================= 3) Make, on the right: what the video is, then Make =================
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94S().mk; if(!r108App()) return h; const tpl = document.createElement('template'); tpl.innerHTML = h;
  const cli = tpl.content.querySelector('#r94Cli'), sec = cli && cli.closest('section');
  if(sec && !tpl.content.querySelector('#r94Brief')){
    const doc = j.doc ? '' : '<button class="r94-lnk" data-action="r95Att" data-id="doc|'+j.id+'">&#128206; Shoot doc</button>';
    sec.insertAdjacentHTML('beforeend', '<textarea class="input r94-brief r110-brief" id="r94Brief" rows="3" placeholder="What’s the video? The idea, the hook, or a line from the shoot doc. Leave it empty and Op picks from the footage.">'+escapeHtml(j.brief || '')+'</textarea>'+(doc ? '<div class="r94-att">'+doc+'</div>' : ''));
  }
  const go = tpl.content.querySelector('.r94-make'); if(go) go.textContent = 'Make this video';
  return tpl.innerHTML;
}; })(r94MakeHtml);
ACTIONS.r94Make = (function(base){ return function(){
  const S = r94S(), n = S.jobs.length, b = document.getElementById('r94Brief');
  if(b && !b.value.trim()){ const said = arr(S.mk.chat).filter(function(m){ return m.who==='me'; }).map(function(m){ return m.text; }).join('\n'); if(said) b.value = said.slice(0, 4000); } // (what he told Op about it counts as the brief)
  const r = base.apply(this, arguments);
  if(S.jobs.length > n){ const j = S.jobs[S.jobs.length - 1]; ui.r107T = j.id; ui.r94Seg = r107Seg(j); renderView(); }
  return r;
}; })(ACTIONS.r94Make);
r94ChatHtml = (function(base){ return function(j){ const h = base.apply(this, arguments); return j && j.id==='main' ? h.replace(/(<[^>]*class="r94-hint"[^>]*>)[^<]*/, '$1Ask Op anything. To make a video, set it up on the right.') : h; }; })(r94ChatHtml);
// the folders finished loading: Make shows them too (it stayed on "Looking through your folders")
r107Lib = (function(base){ return async function(){ const at = R107.libAt, r = await base.apply(this, arguments); if(R107.libAt!==at && ui.view==='content' && ui.ctTab==='studio' && ui.r94Seg==='make') renderView(); return r; }; })(r107Lib);
