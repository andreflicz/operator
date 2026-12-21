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

// ================= 4) Ask first = every version stops in Review (no automatic "Make it better") =================
r94Queue = (function(base){ return function(j){ const r = base.apply(this, arguments); if(r && r109On() && r109Mode(j)!=='auto' && j.auto){ j.auto = null; persist('business'); } return r; }; })(r94Queue);
r94MakeHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(!r109On() || r109Mode(r94S().mk)==='auto') return h; const tpl = document.createElement('template'); tpl.innerHTML = h; const rm = tpl.content.querySelector('.r108-rm'); if(rm) rm.remove(); return tpl.innerHTML; }; })(r94MakeHtml);

// ================= 5) the session knows everything the renderer can do: B-roll over the voice, graphics, zooms, grade =================
function r110Directing(j){
  let how = ''; try{ const t = R95_TOOLS.find(function(x){ return x.name==='render'; }).description, i = t.indexOf(' The app draws everything itself'); if(i >= 0) how = t.slice(i + 1); }catch(e){}
  let more = ''; try{ const s = r95AgentSys(j), i = s.indexOf('# '+r95Name()+'’s assets'); if(i >= 0) more = s.slice(i); }catch(e){}
  return '\n\n# Everything the cut list can do (the app renders all of it)\n'+how+
    '\nB-roll goes in "broll" (laid over the talking while the voice keeps going), never as extra "cuts": cuts are the talking track and its sound.\n'+
    'Where this says files "broll", "assets" or "fonts", look in the folders yourself (ls) instead.\n\n'+more;
}
r109Sys = (function(base){ return function(j){ return base.apply(this, arguments)+r110Directing(j); }; })(r109Sys);

// ================= 6) Settings → Op: which model the video editor runs on =================
const R110_ED = [['opus', 'Opus 5.5', 'Claude Opus 5.5: the best editor. Uses the most of your Claude plan.'], ['sonnet', 'Sonnet 5.5', 'Claude Sonnet 5.5: faster and uses less of your Claude plan. A bit less careful.']];
function r110EdModel(){ const m = state.settings && state.settings.r110Ed; return R110_ED.some(function(x){ return x[0]===m; }) ? m : 'opus'; }
r109App = (function(base){ let A0 = null, W = null; return function(){ const A = base.apply(this, arguments); if(!A || !A.opTask) return A; if(A!==A0){ A0 = A; W = Object.create(A, {opTask:{value:function(o){ if(o && /^ed-/.test(String(o.id))) o = Object.assign({}, o, {model:r110EdModel()}); return A.opTask(o); }}}); } return W; }; })(r109App);
ACTIONS.r110Ed = function(el, e, id){ state.settings.r110Ed = id; persist('settings'); playTick(); renderView(); };
opSettingsHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), m = r110EdModel(), cur = R110_ED.find(function(x){ return x[0]===m; });
  const f = '<div class="field op-set r110-ed"><label>Video editor</label><div class="seg-tabs" style="margin:0;">'+R110_ED.map(function(x){ return '<button class="seg-tab'+(m===x[0] ? ' active' : '')+'" data-action="r110Ed" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>'+
    '<div class="op-set-help">'+cur[2]+' Runs through Claude Code on this Mac. Watching the footage (once per clip) uses Sonnet 5.5.</div></div>';
  const i = h.indexOf('<div class="field op-set"><label>Personality'); return i >= 0 ? h.slice(0, i)+f+h.slice(i) : h+f;
}; })(opSettingsHtml);
// (videos already made with Remakes on, in Ask first: they stop at the next version too)
setTimeout(function(){ try{ if(!state.business || !r109On()) return; let n = 0; r94S().jobs.forEach(function(j){ if(j.auto && r109Mode(j)!=='auto'){ j.auto = null; n++; } }); if(n) persist('business'); }catch(e){} }, 0);
