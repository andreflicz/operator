// ============ ROUND 95.1: Content (Mac), like the phone ============
// One place for the content work: Content → Shoot · Studio · Post · Algorithm. Studio's own tabs (Make · Queue ·
// Review) sit on the right of the tab row. Social keeps Overview · Posts · Messages · Ads; Business loses Shoots.

const R95C_TABS = [['shoot', 'Shoot'], ['studio', 'Studio'], ['post', 'Post'], ['algo', 'Algorithm']];
function r95cTab(){ const t = ui.ctTab || 'studio'; return R95C_TABS.some(function(x){ return x[0]===t; }) ? t : 'studio'; }
function r95cSeg(){ const s = ui.r94Seg; return s==='queue' || s==='review' ? s : 'make'; }
function r95cHtml(){
  const t = r95cTab(), A = r94App();
  ui.r87TF = ui.r87TF || {}; if(ui.r87TF.content===undefined) ui.r87TF.content = true;
  const nShoot = typeof r90Queue==='function' ? r90Queue().length : 0, nRev = r94Count(['review']), nWait = r94Count(['waiting']), nReady = r94Ready().length;
  const badge = function(n){ return n ? ' <span class="r58-tn">'+n+'</span>' : ''; };
  const tabs = '<div class="tabs r95c-tabs">'+R95C_TABS.map(function(x){ const n = x[0]==='shoot' ? nShoot : x[0]==='studio' ? nRev + nWait : x[0]==='post' ? nReady : 0; return '<div class="tab'+(t===x[0] ? ' active' : '')+'" data-action="contentTab" data-tab="'+x[0]+'">'+x[1]+badge(n)+'</div>'; }).join('')+'</div>';
  let body = '';
  if(t==='shoot') body = r90TabHtml();
  else if(t==='post') body = r91ScheduleHtml();
  else if(t==='algo') body = A ? r94AlgoHtml() : '<div class="r94-empty"><b>Open Operator on your Mac.</b></div>';
  else {
    const s = r95cSeg(), n = {queue:r94Count(['queued', 'planning', 'rendering', 'failed', 'waiting']), review:nRev};
    const pills = '<div class="sub-pills r95c-sub">'+[['make', 'Make'], ['queue', 'Queue'], ['review', 'Review']].map(function(x){ return '<button class="sub-pill'+(s===x[0] ? ' is-on' : '')+'" data-action="r94Seg" data-id="'+x[0]+'">'+x[1]+(n[x[0]] ? ' <em class="r95c-n">'+n[x[0]]+'</em>' : '')+'</button>'; }).join('')+'</div>';
    if(!A) body = pills+'<div class="r94-empty"><b>Open Operator on your Mac.</b><span>The studio works with your drives. On the phone: Content → Edit.</span></div>';
    else { ui.r94Seg = s; body = pills+'<div class="r94">'+(s==='queue' ? r94QueueHtml() : s==='review' ? r94ReviewHtml() : r94MakeHtml())+'</div>'; }
  }
  const head = '<div class="view-header"><div><div class="view-title">Content</div></div><div class="row r95c-tools">'+(A && t!=='shoot' ? '<span class="r94-beta">beta</span>'+r95ToolsHtml() : '')+'</div></div>';
  return '<div class="r95c">'+head+tabs+'<div class="tab-panel r95c-p" data-key="content-'+t+'">'+body+'</div></div>';
}
ACTIONS.contentTab = function(el, e, id){ id = id || el.getAttribute('data-tab') || 'shoot'; ui.ctTab = id; if(id==='algo') ui.r94Seg = ui.r94Seg==='algo' ? 'make' : ui.r94Seg; renderView(); };
// the view: renderViewInner falls to renderToday for a view it doesn't know
renderToday = (function(base){ return function(){ return ui.view==='content' ? r95cHtml() : base.apply(this, arguments); }; })(renderToday);
// the sidebar: Content after Social
function r95cNav(){
  const nav = document.getElementById('sidebarNav'); if(!nav || nav.querySelector('[data-view="content"]')) return;
  const soc = nav.querySelector('.nav-item[data-view="convos"]'); if(!soc) return;
  soc.insertAdjacentHTML('afterend', '<button class="nav-item" data-action="nav" data-view="content"><span class="nav-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="12.5" height="12" rx="2.6"/><path d="M16 10.4l4.5-2.6v8.4L16 13.6"/></svg></span><span class="nav-label">Content</span></button>');
}
setTimeout(r95cNav, 0);
afterRenderHooks.push(function(){ r95cNav(); const b = document.querySelector('#sidebarNav .nav-item[data-view="content"]'); if(b) b.classList.toggle('active', ui.view==='content'); });
// Social without the editor and posting; Business without Shoots — and anything that still opens them lands here
renderConversations = (function(base){
  return function(){
    if(ui.socTab==='editor' || ui.socTab==='schedule'){ ui.view = 'content'; ui.ctTab = ui.socTab==='editor' ? 'studio' : 'post'; ui.socTab = 'overview'; return r95cHtml(); }
    return base.apply(this, arguments).replace(/<div class="tab[^"]*" data-action="socTab" data-id="(editor|schedule)">[\s\S]*?<\/div>(?=<div class="tab|<div class="r87|<\/div>)/g, '');
  };
})(renderConversations);
renderBusiness = (function(base){
  return function(){
    if(ui.businessTab==='shoots'){ ui.view = 'content'; ui.ctTab = 'shoot'; ui.businessTab = 'overview'; return r95cHtml(); }
    return base.apply(this, arguments).replace(/<div class="tab[^"]*" data-action="businessTab" data-tab="shoots">[\s\S]*?<\/div>/, '');
  };
})(renderBusiness);
ACTIONS.r91FromShoot = (function(base){ return function(){ const r = base.apply(this, arguments); ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'make'; renderView(); return r; }; })(ACTIONS.r91FromShoot);
// jump-to places (quick menu)
if(typeof R88_PLACES!=='undefined'){
  for(let i = R88_PLACES.length - 1; i >= 0; i--) if(['editor', 'schedule', 'shoots'].indexOf(R88_PLACES[i].id) >= 0) R88_PLACES.splice(i, 1);
  const at = R88_PLACES.findIndex(function(p){ return p.id==='calendar'; });
  R88_PLACES.splice(at < 0 ? R88_PLACES.length : at, 0, {id:'c-shoot', l:'Shoots', i:'&#127916;', v:'content', s:{ctTab:'shoot'}}, {id:'c-studio', l:'Studio', i:'&#10024;', v:'content', s:{ctTab:'studio'}}, {id:'c-post', l:'Post', i:'&#128228;', v:'content', s:{ctTab:'post'}});
}
// live progress while you watch the studio
r94Set = (function(base){ return function(j){ const r = base.apply(this, arguments); try{ if(ui.view==='content') renderView(); }catch(e){} return r; }; })(r94Set);
// the bottom-right button here: Post (Studio, Post, Algorithm) or a new shoot
fabContext = (function(base){
  return function(){
    if(ui.view==='content'){
      if(r95cTab()==='shoot') return {label:'New shoot', text:'Shoot', run:function(){ if(!R97.newOpen) ACTIONS.r97New(); const c = document.getElementById('r97NC'); if(c){ c.scrollIntoView({block:'center', behavior:'smooth'}); c.focus(); } }};
      return {label:'Post', text:'Post', run:function(){ r94PostOpen(null); }};
    }
    return base.apply(this, arguments);
  };
})(fabContext);
// Op's "open a page" knows Content
if(typeof OP_TOOLS!=='undefined'){ const t = OP_TOOLS.find(function(x){ return x.name==='open_page'; }); if(t && t.input_schema && t.input_schema.properties && t.input_schema.properties.page && Array.isArray(t.input_schema.properties.page.enum) && t.input_schema.properties.page.enum.indexOf('content') < 0) t.input_schema.properties.page.enum.push('content'); }
opRunTool = (function(base){ return function(name, x){ if(name==='open_page' && x && x.page==='content'){ ui.view = 'content'; renderView(); return 'opened Content'; } return base.apply(this, arguments); }; })(opRunTool);
