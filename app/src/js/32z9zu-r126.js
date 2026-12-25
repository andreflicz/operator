// Round 126 (4.57.0): Studio, the gaps.
// No notes this time: he asked for a check-over. Found in his own chats and data:
//  - "API Error: …" came back as Op's reply (the session "succeeded" with an error text), so nothing retried.
//  - Op's replies in the Op chat lost every line break (bullets and tables as one blob), or were just "Done.".
//  - A new video started from the Op chat reused the Make draft: old messages for another video rode along into the next one.
//  - 42 rules waiting to approve, most of them the same rule again; no rule could belong to one client.
//  - Videos used another client's footage and nothing in the app noticed.

const R126 = {txt:0, chain:Promise.resolve(), cur:null, did:[], undo:null};
function r126Real(j){ return !!j && typeof r108Gen==='function' && !r108Gen(j); }

// ================= 1) an error is never Op's answer =================
const R126_API = /^\s*(API Error|Error: API|Request timed out|Credit balance is too low|Invalid API key|Claude AI usage limit|You.ve hit your|You have hit your)/i;
const R126_SOFT = /API Error|content filter|filter blocked|overloaded|problem on its side|\b(500|502|503|504|529)\b|internal server|timed out/i;
const R126_LIMIT = /usage limit|hit your|limit reached|plan hit its limit/i;
function r126Plain(e){
  e = String(e || '').trim();
  if(/content filter/i.test(e)) return 'Claude’s filter blocked that reply';
  if(R126_LIMIT.test(e)){ const m = /resets?\s+(?:at\s+)?([0-9: ]+(?:am|pm)?)/i.exec(e); return 'Your Claude plan hit its limit'+(m && m[1].trim() ? ' (it resets at '+m[1].trim()+')' : ''); }
  if(/overloaded|\b529\b/i.test(e)) return 'Claude is overloaded right now';
  if(typeof R116_NET!=='undefined' && R116_NET.test(e)) return 'The internet dropped';
  if(/\b50\d\b|internal server/i.test(e)) return 'Claude had a problem on its side';
  return e.replace(/^(API Error|Error):\s*/i, '');
}
r109App = (function(base){ let A0 = null, W = null; return function(){
  const A = base.apply(this, arguments); if(!A || typeof A.opTask!=='function') return A;
  if(A!==A0){ A0 = A; W = Object.create(A); Object.defineProperty(W, 'opTask', {configurable:true, writable:true, value:function(o){
    return Promise.resolve(A.opTask(o)).then(function(r){
      const t = String(r && r.text || '').trim();
      if(r && r.ok && !r.ask && t.length < 400 && R126_API.test(t)) return Object.assign({}, r, {ok:false, error:t, text:''});
      return r;
    });
  }}); }
  return W;
}; })(r109App);
// a hiccup on Claude's side: the same session picks up again by itself, twice, before it counts as stopped
r109Edit = (function(base){ return async function(j){
  for(let k = 0; ; k++){
    const at0 = j && j.r109At;
    try{ return await base.apply(this, arguments); }
    catch(e){
      const msg = String(e && e.message || e);
      if(!j || j.cancel || j.drop || j.r112Halt || /^Stopped/.test(msg) || k >= 2 || !R126_SOFT.test(msg) || R126_LIMIT.test(msg)) throw e;
      r94Set(j, r126Plain(msg)+' · trying again', j.prog || 0); try{ renderView(); }catch(x){}
      await r116Sleep(k ? 60000 : 15000); if(j.cancel || j.drop) throw new Error('Stopped');
      if(at0 != null) j.r109At = at0;
    }
  }
}; })(r109Edit);
r120Soft = (function(base){ return function(j){ const e = String(j && j.err || ''); return base.apply(this, arguments) || R126_SOFT.test(e) || R126_LIMIT.test(e); }; })(r120Soft);
// what he reads when it did stop: plain words
r94Push = (function(base){ return function(j, who, text){
  const a = Array.prototype.slice.call(arguments);
  if(who==='op' && /^I had to stop: /.test(String(text || ''))){ const raw = String(text).slice(15); if(R126_API.test(raw) || R126_SOFT.test(raw) || R126_LIMIT.test(raw)){ a[2] = 'I had to stop: '+r126Plain(raw)+'.'; if(j) j.err = r126Plain(raw); } }
  return base.apply(this, a);
}; })(r94Push);

// ================= 2) the Op chat: line breaks stay, and it says what it did =================
r108Turn = (function(base){ return async function(){ R126.txt++; R126.did = []; try{ return await base.apply(this, arguments); } finally { R126.txt = Math.max(0, R126.txt - 1); } }; })(r108Turn);
aiText = (function(base){ return function(j){
  if(!R126.txt) return base.apply(this, arguments);
  const t = arr(j && j.content).filter(function(c){ return c.type==='text'; }).map(function(c){ return c.text; }).join('\n').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  const ms = typeof opMoodSplit==='function' ? opMoodSplit(t) : {mood:null, text:t}; AI.lastMood = ms.mood;
  return opNoDash(ms.text.trim());
}; })(aiText);
function r126Did(){ return R126.did.length ? 'Sent to the editor:\n'+R126.did.map(function(d){ return '- **'+d.t+':** '+d.s; }).join('\n') : ''; }
r94Push = (function(base){ return function(j, who, text){
  const a = Array.prototype.slice.call(arguments);
  if(who==='op' && R126.txt && j && !r126Real(j) && String(text || '').trim()==='Done.'){ const d = r126Did(); if(d) a[2] = d; }
  return base.apply(this, a);
}; })(r94Push);
r108Sys = (function(base){ return function(){
  const s = base.apply(this, arguments); if(typeof s!=='string') return s;
  return s+'\n\n# How to write here\nOne short line per point, each on its own line. Lists are "- " lines. Never a table. Always end by saying what you did and what happens next, in a line or two: never only "Done.".\n'+
    'A rule that is for one client only (“Key Foods videos: …”): suggest_rule with scope "client:" and the client’s name.\n'+
    'video_chat "new" always starts a clean new video. If the editor answers that it is still a draft (not queued) and asks something, call video_chat "new" again with his answer to carry that same draft on.';
}; })(r108Sys);
// replies from before this version came in as one line: give the lists their lines back
setTimeout(function(){ try{
  const S = r94S(); if(S.r126Fix) return; S.r126Fix = 1;
  [r107Main()].concat(typeof r108Ths==='function' ? r108Ths() : []).forEach(function(j){ arr(j && j.chat).forEach(function(m){ if(m.who==='op' && typeof m.text==='string' && m.text.indexOf('\n') < 0 && / - \*\*/.test(m.text)) m.text = m.text.replace(/ - \*\*/g, '\n- **'); }); });
  persist('business');
}catch(e){} }, 0);

// ================= 3) a new video from the Op chat never rides on an old draft =================
function r126Dirty(j){ return !!(j && (j.brief || j.title || arr(j.clips).length || j.ref || j.doc || j.dir || arr(j.chat).length)); }
function r126Unstash(){ try{ const S = r94S(); if(!S.r126Stash) return; if(!r126Dirty(S.mk)){ S.mk = S.r126Stash; delete S.r126Stash; } }catch(e){} }
r108Video = (function(base){ return function(video, message){
  const self = this, run = async function(){
    if(video && video!=='new'){ const r = await base.call(self, video, message); const j = r94Job(video); if(j && r126Real(j)) R126.did.push({t:j.title || 'Edit', s:r126State(j)}); return r; }
    const S = r94S(), old = S.mk, th = R108.cur ? R108.cur.id : '', ids = {}; S.jobs.forEach(function(j){ ids[j.id] = 1; });
    const mine = old && old.r126Op && old.r126Op.th===th && Date.now() - old.r126Op.at < 45*60000 && arr(old.chat).length;
    if(mine) old.r126Op.at = Date.now();
    else {
      if(r126Dirty(old)){
        if(old.r126Op || !(old.brief || old.title || arr(old.clips).length || old.ref || old.doc || old.dir)){ S.r126Old = arr(S.r126Old).concat([{at:Date.now(), chat:arr(old.chat)}]).slice(-10); }   // an abandoned Op draft: its chat is kept aside, not shown
        else S.r126Stash = old;                                                                                                                                    // his own Make draft: put aside, comes back
      }
      if(r126Dirty(old) || !old) S.mk = r94NewJob();
      S.mk.r126Op = {th:th, at:Date.now()};
    }
    let r; try{ r = await base.call(self, 'new', message); } finally { r126Unstash(); }
    const k = S.jobs.find(function(j){ return !ids[j.id] && !j.drop; });
    if(k){ delete k.r126Op; R126.did.push({t:k.title || 'New video', s:r126State(k)}); return r; }
    return String(r || '')+'\n(It is still a draft, not in the queue. To answer the editor, call video_chat "new" again.)';
  };
  const p = R126.chain.then(run, run); R126.chain = p.catch(function(){}); return p;
}; })(r108Video);
function r126State(j){ return j.status==='queued' ? 'in line' : j.status==='review' ? 'ready to review' : j.status==='done' ? 'done' : j.status==='waiting' ? 'has a question for you' : j.status==='failed' ? 'stopped' : j.status==='draft' ? 'not queued yet' : 'being edited'; }
opRunTool = (function(base){ return function(name, x){
  const r = base.apply(this, arguments);
  if(name==='video_from') try{ const k = R108.link && r94Job(R108.link); if(k) R126.did.push({t:k.title || 'New video', s:r126State(k)}); }catch(e){}
  return r;
}; })(opRunTool);
afterRenderHooks.push(r126Unstash);

// ================= 4) rules: one client's rules, and the same rule only once =================
function r126Cli(id){ return arr(state.business && state.business.clients).find(function(c){ return c.id===id; }) || null; }
function r126CliLabel(c){ return c ? (c.business || c.name || 'Client') : 'Client'; }
r93NicheName = (function(base){ return function(id){ if(/^c:/.test(String(id || ''))){ const c = r126Cli(String(id).slice(2)); return c ? r126CliLabel(c) : 'A past client'; } return base.apply(this, arguments); }; })(r93NicheName);
r93RulesFor = (function(base){ return function(){
  const L = base.apply(this, arguments), j = R126.cur; if(!j || !j.clientId) return L;
  return r93S().rules.filter(function(r){ return r.scope==='c:'+j.clientId; }).concat(L);
}; })(r93RulesFor);
// which client a rule is about, from its words ("Key Foods videos: …") or from what Op was told
function r126CliOf(text){
  const t = ' '+String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')+' '; let hit = null, n = 0;
  arr(state.business && state.business.clients).forEach(function(c){
    const nm = String(c.business || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if(nm.length < 3) return;
    const w = nm.split(' '), short = w.slice(0, 2).join(' ');
    if(t.indexOf(' '+nm+' ') >= 0 || (w.length > 1 && short.length >= 5 && t.indexOf(' '+short+' ') >= 0) || (w[0].length >= 3 && t.indexOf(' '+w[0]+' ')===0)){ hit = c; n++; }
  });
  return n===1 ? hit : null;
}
function r126Scope(s, text){
  s = String(s || 'general');
  if(/^c:/.test(s)) return r126Cli(s.slice(2)) ? s : 'general';
  const m = /^client:\s*(.+)$/i.exec(s); if(m){ const c = r126Cli(m[1].trim()) || r126CliOf(m[1]); if(c) return 'c:'+c.id; s = 'general'; }
  const c = r126CliOf(String(text || '').split(/[:.]/)[0]); if(c) return 'c:'+c.id;
  return R93_NICHES.some(function(n){ return n[0]===s; }) ? s : 'general';
}
const R126_STOP = {the:1, and:1, for:1, with:1, that:1, this:1, not:1, any:1, all:1, are:1, his:1, him:1, its:1, use:1, when:1, then:1, than:1, from:1, into:1, every:1, must:1, should:1, video:1, videos:1, edit:1, edits:1, too:1, but:1, out:1, one:1, has:1, have:1, isn:1, don:1, can:1, you:1, your:1};
function r126Words(t){ const o = {}; String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').forEach(function(w){ if(w.length < 3 || R126_STOP[w]) return; o[w.replace(/(ing|ed|es|s)$/, '')] = 1; }); return Object.keys(o); }
function r126Sim(a, b){ const A = r126Words(a), B = r126Words(b); if(A.length < 3 || B.length < 3) return a===b ? 1 : 0; const S = {}; A.forEach(function(w){ S[w] = 1; }); let n = 0; B.forEach(function(w){ if(S[w]) n++; }); return n / Math.min(A.length, B.length); }
function r126Same(a, b){ return (a.scope || 'general')===(b.scope || 'general') && r126Sim(a.text, b.text) >= 0.72; }
r108PendAdd = (function(base){ return function(r, from, src){
  r = Object.assign({}, r || {}); const j = src && src.job && r94Job(src.job);
  r.scope = r126Scope(r.scope, r.text);
  if(r.scope==='general' && j && j.clientId && r126CliOf(r.text)===r126Cli(j.clientId)) r.scope = 'c:'+j.clientId;
  const t = String(r.text || '').trim();
  if(t && r93S().rules.some(function(x){ return r126Sim(x.text, t) >= 0.85 && (x.scope==='general' || x.scope===r.scope); })) return false;   // he already has this rule
  return base.call(this, r, from, src);
}; })(r108PendAdd);
(function(){
  const i = OP_TOOLS.findIndex(function(t){ return t.name==='suggest_rule'; });
  if(i >= 0) try{ OP_TOOLS[i].input_schema.properties.scope.description = 'general, a niche id, or "client:" plus the client’s name for a rule that is only for that client'; }catch(e){}
})();
// groups of the same rule waiting: one row, one decision
function r126Groups(){
  const L = r108Live(), G = [];
  L.forEach(function(p){ const g = G.find(function(g){ return g.some(function(q){ return r126Same(p, q); }); }); if(g) g.push(p); else G.push([p]); });
  G.forEach(function(g){ g.sort(function(a, b){ return b.text.length - a.text.length; }); });
  return G;
}
function r126GroupOf(id){ return r126Groups().find(function(g){ return g.some(function(p){ return p.id===id; }); }) || []; }
ACTIONS.r108Ok = (function(base){ return function(el, e, id){
  const g = r126GroupOf(id).filter(function(p){ return p.id!==id; });
  g.forEach(function(p){ const m = r108Src(p); if(m) m.state = 'ok'; }); const S = r93S(); S.r108P = r108Pend().filter(function(p){ return g.indexOf(p) < 0; });
  return base.apply(this, arguments);
}; })(ACTIONS.r108Ok);
ACTIONS.r108No = (function(base){ return function(el, e, id){
  const g = r126GroupOf(id).filter(function(p){ return p.id!==id; });
  g.forEach(function(p){ const m = r108Src(p); if(m) m.state = 'no'; }); const S = r93S(); S.r108P = r108Pend().filter(function(p){ return g.indexOf(p) < 0; });
  return base.apply(this, arguments);
}; })(ACTIONS.r108No);
// approved rules that say the same thing: keep the fullest one
function r126Repeats(){
  const R = r93S().rules, G = [];
  R.forEach(function(r){ if(!r.id) return; const g = G.find(function(g){ return g.some(function(q){ return r126Same(r, q); }); }); if(g) g.push(r); else G.push([r]); });
  const out = []; G.forEach(function(g){ if(g.length < 2) return; g.sort(function(a, b){ return b.text.length - a.text.length; }); g.slice(1).forEach(function(r){ out.push(r); }); });
  return out;
}
ACTIONS.r126Merge = function(){
  const out = r126Repeats(); if(!out.length) return; const S = r93S(); R126.undo = S.rules.slice();
  S.rules = S.rules.filter(function(r){ return out.indexOf(r) < 0; }); persist('business'); renderView();
  showToast(out.length+' repeated rule'+(out.length===1 ? '' : 's')+' merged. The fullest wording of each stays.', {icon:'&#129504;', duration:9000, actionLabel:'Undo', actionAction:'r126MergeUndo'});
};
ACTIONS.r126MergeUndo = function(){ if(!R126.undo) return; r93S().rules = R126.undo; R126.undo = null; persist('business'); renderView(); };
function r126RuleRow(r){ return '<div class="r93-lr"><span class="r93-ld">'+escapeHtml(r.date ? fmtDateShort(r.date) : '')+'</span><p>'+r94Md(r.text).replace(/^<p>|<\/p>$/g, '')+'</p><em>'+escapeHtml(r93NicheName(r.scope))+'</em><button class="r90-x" data-action="r93RuleDel" data-id="'+r.id+'" aria-label="Remove">&times;</button></div>'; }
r94AlgoHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string') return h; const t = r124Tpl(h), root = t.content;
  // To approve: the same rule once
  const G = r126Groups(), lead = {}, drop = {}; G.forEach(function(g){ lead[g[0].id] = g.length; g.slice(1).forEach(function(p){ drop[p.id] = 1; }); });
  root.querySelectorAll('.r108-ar').forEach(function(row){
    const b = row.querySelector('[data-action="r108No"], [data-action="r125PendEd"]'), id = b && b.getAttribute('data-id'); if(!id) return;
    if(drop[id]){ row.remove(); return; }
    if(lead[id] > 1){ const sm = row.querySelector('small'); if(sm) sm.insertAdjacentHTML('afterbegin', '<em class="r126-x">Said '+lead[id]+' times</em> '); }
  });
  const cnt = root.querySelector('.r108-ap .r94-opt'); if(cnt) cnt.textContent = String(G.length);
  // the scope picker knows his clients
  const sel = root.querySelector('#r125PS'); if(sel){ const p = r108Pend().find(function(x){ return x.id===R125.ped; }); sel.insertAdjacentHTML('beforeend', r94Clients().map(function(c){ return '<option value="c:'+c.id+'"'+(p && p.scope==='c:'+c.id ? ' selected' : '')+'>Only '+escapeHtml(r126CliLabel(c))+'</option>'; }).join('')); }
  // approved: repeats can be merged; a client's rules sit under Niches
  const tab = ui.r95Alg || 'always', rep = r126Repeats();
  if(tab==='always' && rep.length){ const h3 = Array.prototype.find.call(root.querySelectorAll('.r95-h3'), function(x){ return /Added during the beta/.test(x.textContent); }); if(h3){ h3.classList.add('r126-h3'); h3.insertAdjacentHTML('beforeend', '<button class="btn btn-ghost btn-sm" data-action="r126Merge">Merge '+rep.length+' repeat'+(rep.length===1 ? '' : 's')+'</button>'); } }
  if(tab==='niches'){
    const by = {}; r93S().rules.forEach(function(r){ if(/^c:/.test(String(r.scope))) (by[r.scope] = by[r.scope] || []).push(r); });
    const html = Object.keys(by).map(function(k){ return '<details class="r94-sec"'+(ui.r95Open===k ? ' open' : '')+'><summary data-r95-sec="'+escapeHtml(k)+'">'+escapeHtml(r93NicheName(k))+' <small>+'+by[k].length+'</small></summary><div class="r94-md">'+by[k].map(r126RuleRow).join('')+'</div></details>'; }).join('');
    if(html){ const secs = root.querySelectorAll('.r94-sec'), last = secs[secs.length - 1]; if(last) last.insertAdjacentHTML('afterend', '<div class="r95-h3">Clients</div>'+html); }
  }
  return t.innerHTML;
}; })(r94AlgoHtml);
// rules already waiting that name one client get that client (once)
setTimeout(function(){ try{
  const S = r93S(); if(S.r126Sc) return; S.r126Sc = 1;
  r108Pend().forEach(function(p){ if(/^c:/.test(String(p.scope))) return; const c = r126CliOf(String(p.text).split(/[:.]/)[0]); if(c) p.scope = 'c:'+c.id; });
  persist('business');
}catch(e){} }, 0);

// ================= 5) whose footage: the editor is told, and the app checks =================
function r126KitDirs(cid){ const K = (r94S().r103Kits || {})[cid || 'me'] || {}; return [K.dir].concat(arr(K.broll).map(function(b){ return b && (b.dir || b); })).filter(function(d){ return typeof d==='string' && d; }); }
function r126Under(p, d){ return p===d || String(p).indexOf(String(d).replace(/\/+$/, '')+'/')===0; }
function r126Mix(j, v){
  v = v || (j && r94Ver(j)); if(!j || !j.clientId || !v) return [];
  const own = r111Dirs(j), fine = arr(j.r126Fine), by = {};
  arr(v.clips).forEach(function(p){
    if(typeof p!=='string' || fine.indexOf(p) >= 0 || own.some(function(d){ return r126Under(p, d); })) return;
    arr(state.business.clients).forEach(function(c){ if(c.id===j.clientId) return; if(r126KitDirs(c.id).some(function(d){ return r126Under(p, d); })) (by[c.id] = by[c.id] || []).push(p); });
  });
  return Object.keys(by).map(function(id){ return {c:r126Cli(id), files:by[id]}; });
}
function r126MixLine(M){ const n = M.reduce(function(a, x){ return a + x.files.length; }, 0); return n+' clip'+(n===1 ? ' is' : 's are')+' from '+M.map(function(x){ return r126CliLabel(x.c); }).join(' and ')+'’s footage'; }
ACTIONS.r126MixOk = function(el, e, id){ const j = r94Job(id); if(!j) return; const M = r126Mix(j); j.r126Fine = arr(j.r126Fine).concat.apply(arr(j.r126Fine), M.map(function(x){ return x.files; })); persist('business'); playTick(); renderView(); };
ACTIONS.r126MixFix = function(el, e, id){
  const j = r94Job(id); if(!j) return; const M = r126Mix(j); if(!M.length) return;
  r94Chat(j.id, M.map(function(x){ return 'These clips are from '+r126CliLabel(x.c)+'’s footage, not '+r94CliName(j)+'’s: '+x.files.map(function(p){ return p.split('/').pop(); }).join(', ')+'.'; }).join('\n')+'\nSwap them for '+r94CliName(j)+' footage only, and change nothing else.');
};
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(typeof h!=='string' || !j || !r126Real(j) || r107Busy(j)) return h;
  const M = r126Mix(j); if(!M.length) return h;
  const t = r124Tpl(h), rv = t.content.querySelector('.r94-rv'), sh = rv && rv.querySelector('.r94-sh'); if(!sh) return h;
  sh.insertAdjacentHTML('afterend', '<div class="r126-mx"><i></i><b>'+escapeHtml(r126MixLine(M))+'</b><span class="r91-sp"></span><button class="btn btn-sm btn-ghost" data-action="r126MixOk" data-id="'+j.id+'">They’re fine</button><button class="btn btn-sm btn-primary" data-action="r126MixFix" data-id="'+j.id+'">Swap them</button></div>');
  return t.innerHTML;
}; })(r94ReviewHtml);
r111Sys = (function(base){ return function(j){
  R126.cur = j; let s; try{ s = base.apply(this, arguments); } finally { R126.cur = null; }
  if(typeof s!=='string' || !j) return s;
  let x = '';
  if(j.clientId){
    const others = arr(state.business.clients).filter(function(c){ return c.id!==j.clientId; }).map(function(c){ const d = r126KitDirs(c.id); return d.length ? '- '+r126CliLabel(c)+': '+d.join(', ') : ''; }).filter(Boolean);
    x += '\n\n# Whose footage\nThis video is for '+r94CliName(j)+'. Use only their footage'+(r111Dirs(j).length ? ' ('+r111Dirs(j).join(', ')+')' : '')+'. A shoot day or a card can hold two clients: check who is in a clip before you use it.'+
      (others.length ? '\nOther clients’ folders (footage gets misfiled, so a clip from one of these is allowed only when you can see it is really '+r94CliName(j)+'’s place and people, or he says so; name any such clip in your reply):\n'+others.join('\n') : '')+
      (arr(j.r126Fine).length ? '\nHe said these are fine to use here: '+arr(j.r126Fine).map(function(p){ return p.split('/').pop(); }).join(', ') : '');
  }
  x += '\n\n# A rule for one client\nWhen a lasting rule is only for this client, start its text with the client’s name (“'+r94CliName(j)+' videos: …”) so the app files it under that client.';
  x += '\n\n# A song he names\nWhen he names a song, or says it’s in his downloads or his music, look for it yourself first: the newest audio files in ~/Downloads, then ~/Music, then $OP_SOUNDS. Ask only if it isn’t there, once, with the exact title you looked for.';
  return s+x;
}; })(r111Sys);

// ================= 6) words that went stale =================
r94QueueHtml = (function(base){ return function(){ const h = base.apply(this, arguments); return typeof h==='string' ? h.replace('<span>Videos you make wait here and get edited one at a time.</span>', '') : h; }; })(r94QueueHtml);

// ================= 7) Make starts on the client he last made a video for =================
r94MakeHtml = (function(base){ return function(){
  try{ const S = r94S(), j = S.mk; if(j && !j.r126Def){ j.r126Def = 1; if(!r126Dirty(j) && !j.clientId && !j.r126Op){
    const last = S.jobs.slice().reverse().find(function(x){ return !x.drop && x.clientId && r94Clients().some(function(c){ return c.id===x.clientId; }); });
    if(last){ j.clientId = last.clientId; j.niche = last.niche || r93ClientNiche(r94Cli(j)); }
  } } }catch(e){}
  return base.apply(this, arguments);
}; })(r94MakeHtml);
