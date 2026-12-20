// ============ ROUND 99 ============
// Op's AI runs through Claude Code on the Mac, on the user's Claude plan, not API credits (Settings → Op can
// switch back to an API key). Shoot docs in any layout are read properly: game formats with question tables,
// scripted videos with their lines, ads in parts, interview questions, B-roll, "before you roll" notes. Each
// question is something to tick. Teleprompter: every script (or one) as a file to AirDrop / open in the
// teleprompter app, or a link. Phone: a client's tab opens that client's real shoot, with its date.

const R99 = {cc:null, ccAt:0, testing:false};

// ================= 1) the AI goes through Claude Code =================
function r99Via(){ const s = state.settings || {}; return s.aiVia==='api' ? 'api' : 'claude'; }
async function r99CC(force){
  const A = window.operatorApp; if(!A || !A.ccStatus) return {found:false, noApp:true};
  if(R99.cc && !force && Date.now() - R99.ccAt < 600000) return R99.cc;
  try{ R99.cc = await A.ccStatus(); }catch(e){ R99.cc = {found:false}; }
  R99.ccAt = Date.now(); return R99.cc;
}
aiCall = (function(base){
  return async function(req){
    if(r99Via()==='claude' && window.operatorApp && window.operatorApp.ccCall){
      const c = await r99CC();
      if(!c.found) return {ok:false, status:503, cc:true, j:{error:{type:'cc_missing', message:'Claude Code isn’t installed on this Mac.'}}};
      let r = null; try{ r = await window.operatorApp.ccCall(aiTune(req)); }catch(e){ r = {ok:false, status:500, cc:true, j:{error:{message:String(e && e.message || e)}}}; }
      if(r && r.ok) AI.hasKey = true;
      return r || {ok:false, status:500, cc:true, j:{error:{message:'Claude Code didn’t answer.'}}};
    }
    return base.apply(this, arguments);
  };
})(aiCall);
aiModels = (function(base){
  return async function(){
    if(r99Via()==='claude' && window.operatorApp && window.operatorApp.ccCall){ const c = await r99CC(); if(c.found){ AI.hasKey = true; AI.models = ['claude-sonnet-5-5', 'claude-opus-5-5', 'claude-haiku-5-5']; return AI.models; } return null; }
    return base.apply(this, arguments);
  };
})(aiModels);
aiKeyCheck = (function(base){
  return function(){
    if(r99Via()==='claude' && window.operatorApp && window.operatorApp.ccStatus){ if(R99.cc){ AI.hasKey = !!R99.cc.found; return; } r99CC().then(function(c){ AI.hasKey = !!c.found; try{ renderView(); }catch(e){} }); return; }
    return base.apply(this, arguments);
  };
})(aiKeyCheck);
aiErrLine = (function(base){
  return function(res){
    if(res && res.cc){
      const m = String(res.j && res.j.error && res.j.error.message || '');
      if(res.j && res.j.error && res.j.error.type==='cc_missing') return 'Claude Code isn’t on this Mac. Install it and sign in once (type claude in Terminal), or switch to an API key in Settings → Op.';
      if(/limit|quota|usage/i.test(m)) return 'You’ve hit your Claude plan’s limit for now. '+m.replace(/\|\d+$/, '').slice(0, 160);
      if(/log ?in|auth|credential|sign in|not logged/i.test(m)) return 'Claude Code isn’t signed in. Open Terminal, type claude, and sign in with your Claude account.';
      return 'Claude Code couldn’t answer: '+m.slice(0, 200);
    }
    return base.apply(this, arguments);
  };
})(aiErrLine);
setTimeout(function(){ if(r99Via()==='claude') r99CC().then(function(c){ if(c.found) AI.hasKey = true; }); }, 0);
// Settings → Op: where the AI runs
function r99AiCardHtml(){
  const v = r99Via(), c = R99.cc;
  if(!c && window.operatorApp && window.operatorApp.ccStatus) r99CC().then(function(){ try{ renderView(); }catch(e){} });
  const st = v!=='claude' ? '' : !c ? '…' : c.found ? '&#10003; Claude Code '+escapeHtml(String(c.version || '').split(' ')[0]) : 'Claude Code not found on this Mac';
  return '<div class="r99-ai"><div class="r99-ai-h"><b>Op’s AI runs on</b><div class="r94-seg is-sm"><button class="'+(v==='claude' ? 'is-on' : '')+'" data-action="r99Via" data-id="claude">Your Claude plan</button><button class="'+(v==='api' ? 'is-on' : '')+'" data-action="r99Via" data-id="api">API key</button></div></div>'+
    (v==='claude' ? '<div class="r99-ai-s"><span class="'+(c && c.found ? 'is-ok' : c ? 'is-bad' : '')+'">'+st+'</span><button class="btn btn-ghost btn-sm" data-action="r99Test"'+(R99.testing ? ' disabled' : '')+'>'+(R99.testing ? 'Testing…' : 'Test it')+'</button></div>' : '')+'</div>';
}
aiKeyHtml = (function(base){ return function(){ return r99AiCardHtml()+(r99Via()==='api' ? base.apply(this, arguments) : ''); }; })(aiKeyHtml);
ACTIONS.r99Via = function(el, e, id){ state.settings = state.settings || {}; state.settings.aiVia = id==='api' ? 'api' : 'claude'; AI.hasKey = null; AI.models = null; persist('settings'); if(id==='claude') r99CC(true).then(function(c){ AI.hasKey = !!c.found; renderView(); }); renderView(); };
ACTIONS.r99Test = async function(){
  const A = window.operatorApp; if(!A || !A.ccTest) return;
  R99.testing = true; renderView();
  const c = await r99CC(true); let r = null;
  if(c.found){ try{ r = await A.ccTest(); }catch(e){ r = {ok:false, error:String(e)}; } }
  R99.testing = false; renderView();
  if(!c.found) showToast('Claude Code isn’t on this Mac yet.', {icon:'&#9888;&#65039;'});
  else if(r && r.ok) showToast('Working. Op runs on your Claude plan.', {icon:'&#9989;'});
  else showToast(aiErrLine({cc:true, j:{error:{message:r && r.error || 'no answer'}}}), {icon:'&#9888;&#65039;', duration:9000});
};

// ================= 2) shoot docs in any layout =================
// a video can also have: section, tell ("Tell him: …"), prompts (questions to ask / lines to say, each with what to
// expect, each one ticked), before ("before you roll" notes), links
function r99Norm(J){
  const t = function(x){ return String(x == null ? '' : x).trim(); }, L = function(x){ return arr(x).map(t).filter(Boolean); };
  const ov = {}; ['client', 'audience', 'areas', 'when', 'on', 'run'].forEach(function(k){ const v = t(J && J.ov && J.ov[k]); if(v) ov[k] = v; });
  return {ov:ov,
    videos:arr(J && J.videos).filter(function(v){ return v && t(v.title); }).map(function(v){ return {id:uid(), section:t(v.section), title:t(v.title).slice(0, 140), type:t(v.type), goal:t(v.goal), on:t(v.on), len:t(v.len), ref:t(v.ref), tell:t(v.tell),
      prompts:arr(v.prompts).map(function(p){ return typeof p==='string' ? {t:t(p), x:'', done:false} : {t:t(p && (p.q || p.t)), x:t(p && (p.x || p.expect)), done:false}; }).filter(function(p){ return p.t; }),
      script:L(v.script), shots:L(v.shots).map(function(s){ return {t:s, done:false}; }), notes:t(v.notes), before:t(v.before), links:L(v.links), rec:false}; }),
    interview:arr(J && J.interview).map(function(p){ return {who:t(p && p.who) || 'Questions', qs:L(p && p.qs).map(function(q){ return {t:q, done:false}; })}; }).filter(function(p){ return p.qs.length; }),
    broll:L(J && J.broll).map(function(b){ return {t:b, done:false}; }), reminders:L(J && J.reminders), ideas:[]};
}
const R99_READ = 'Turn this shoot document into JSON for a shoot-day app. Keep every question, line and shot exactly as written (no rewording, no summarising). Answer with the JSON only:\n'+
  '{"ov":{"client":"business · what they do","audience":"","areas":"service areas","when":"date / location","on":"who’s on camera","run":"run order"},\n'+
  ' "reminders":["general reminders: camera settings, batteries, things to bring"],\n'+
  ' "videos":[{"section":"the doc’s section it’s under (e.g. Fun content, Customer question scripts, Ads, Video ideas)","title":"","type":"game | scripted | ad | interview | walkthrough | broll | other","goal":"why this one / what it’s for (short)","on":"who’s on camera","len":"target length","tell":"the line to tell the talent before it (e.g. Tell him: …)",\n'+
  '   "prompts":[{"q":"what to say / ask / the moment","x":"what to expect, the follow-up, or the other side"}],"script":["each line to read, in order (teleprompter)"],"shots":["shots to get"],"notes":"edit notes (on-screen text, how to cut it)","before":"before you roll notes","links":["urls"]}],\n'+
  ' "interview":[{"who":"who it’s for (e.g. Homeowner, completed house)","qs":["question"]}],\n'+
  ' "broll":["b-roll shot"]}\n'+
  'Rules: one video per format, script, ad or idea. Tables become prompts (left column → q, right column(s) → x). Numbered "Lines" are the script. An ad is ONE item even when it has many variations: type "ad", and every script line starts with its stage in brackets, in this order: [Hooks], [Offer], [Body], [CTA] (one line per variation), with on-screen text in notes. Only separate ads (different offer or product) are separate items. Ride-along or homeowner questions go in interview. Leave out what the doc doesn’t say.';
async function r99ReadDoc(text, pdf){
  try{
    const ids = await aiModels(); const model = arr(ids).indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel();
    const content = [{type:'text', text:R99_READ+(text ? '\n\nTHE DOCUMENT:\n'+String(text).slice(0, 120000) : '\n\nThe document is attached.')}];
    if(pdf) content.push({type:'document', source:{type:'base64', media_type:'application/pdf', data:pdf}});
    const res = await aiCall({model:model, max_tokens:16000, messages:[{role:'user', content:content}]});
    if(!res || !res.ok){ R99.readErr = aiErrLine(res || {}); return null; }
    const t = arr(res.j.content).filter(function(b){ return b.type==='text'; }).map(function(b){ return b.text; }).join('\n');
    const m = t.match(/\{[\s\S]*\}/); if(!m) return null;
    return r99Norm(JSON.parse(m[0]));
  }catch(e){ R99.readErr = String(e && e.message || e); return null; }
}
r97Import = async function(s, text, pdf){
  let G = r97Parse(text); R99.readErr = '';
  if(!G.videos.length && (pdf || String(text || '').trim().length > 40)){
    R97.busy = 'Reading the doc…'; try{ renderView(); }catch(e){}
    const J = await r99ReadDoc(text, pdf); if(J) G = J;
    R97.busy = '';
  }
  if(!G.videos.length && !Object.keys(G.ov).length){ showToast(R99.readErr ? 'I couldn’t read it: '+R99.readErr : 'I couldn’t find any videos in that doc.', {icon:'&#9888;&#65039;', duration:9000}); try{ renderView(); }catch(e){} return false; }
  s.guide = r97Merge(s.guide, G); s.guide.at = Date.now(); r97Sync(s); r90Save(); return true;
};
// re-reading keeps ticked questions too
r97Merge = (function(base){
  return function(old, G){
    const r = base.apply(this, arguments); if(!old) return r;
    const done = {}; old.videos.forEach(function(v){ arr(v.prompts).forEach(function(p){ if(p.done) done[v.title+'|'+p.t] = 1; }); });
    r.videos.forEach(function(v){ arr(v.prompts).forEach(function(p){ if(done[v.title+'|'+p.t]) p.done = true; }); });
    return r;
  };
})(r97Merge);
r97Kind = function(type){ type = String(type || '').toLowerCase(); return /interview|testimon/.test(type) ? 'testi' : /walk/.test(type) ? 'walk' : /b-?roll/.test(type) ? 'broll' : /game|this or that|q ?& ?a|react/.test(type) ? 'qa' : /script|\bad\b/.test(type) ? 'script' : 'other'; };
// ticking a question: key sid|p|vid|i
r97DoTick = (function(base){
  return function(key){
    const p = String(key).split('|');
    if(p[1]==='p'){ const s = r90Find(p[0]), v = s && s.guide && s.guide.videos.find(function(x){ return x.id===p[2]; }), x = v && arr(v.prompts)[Number(p[3])]; if(!x) return false; x.done = !x.done; persist('business'); return true; }
    return base.apply(this, arguments);
  };
})(r97DoTick);
// "Edit the doc" text keeps the new parts
r97Text = (function(base){
  return function(G){
    let t = base.apply(this, arguments);
    G.videos.forEach(function(v, i){
      const extra = [v.section ? '* Section: '+v.section : '', v.tell ? 'Tell him: '+v.tell.replace(/^tell (him|her|them):\s*/i, '') : '',
        arr(v.prompts).length ? 'Prompts:\n'+v.prompts.map(function(p){ return '* '+p.t+(p.x ? ' || '+p.x : ''); }).join('\n') : '',
        v.before ? 'Before you roll: '+v.before : '', arr(v.links).length ? 'Links:\n'+v.links.map(function(l){ return '* '+l; }).join('\n') : ''].filter(Boolean).join('\n');
      if(!extra) return;
      const h = t.indexOf('Video '+(i + 1)+': '+v.title+'\n'); if(h < 0) return;
      const en = t.indexOf('\nEdit notes:', h); if(en < 0) return;
      const eol = t.indexOf('\n\n', en + 1), at = eol < 0 ? t.length : eol;
      t = t.slice(0, at)+'\n'+extra+t.slice(at);
    });
    return t;
  };
})(r97Text);
r97Parse = (function(base){
  return function(text){
    // pull the extra parts out per video, read the rest as before, then put them back
    const extra = {}; let cur = null, sub = null;
    const lines = String(text || '').replace(/\r/g, '').split('\n'), keep = [];
    lines.forEach(function(raw){
      const l = raw.trim(); let m;
      if((m = l.match(/^#*\s*video\s*(\d+)\s*[:\-–.]\s*(.*)$/i))){ cur = r97Strip(m[2]) || 'Video '+m[1]; extra[cur] = extra[cur] || {prompts:[], links:[]}; sub = null; keep.push(raw); return; }
      if(/^#*\s*(interview questions|b-?roll list|footage reminders)/i.test(l)){ cur = null; sub = null; keep.push(raw); return; }
      if(cur){
        if((m = r97Strip(l).match(/^section\s*:\s*(.*)$/i))){ extra[cur].section = m[1]; return; }
        if((m = l.match(/^tell (him|her|them)\s*:\s*(.*)$/i))){ extra[cur].tell = m[2]; return; }
        if((m = l.match(/^before you roll\s*:\s*(.*)$/i))){ extra[cur].before = m[1]; sub = 'before'; return; }
        if(/^prompts\s*:?\s*$/i.test(l)){ sub = 'prompts'; return; }
        if(/^links\s*:?\s*$/i.test(l)){ sub = 'links'; return; }
        if(/^(script|shots|edit notes)\b/i.test(l)) sub = null;
        if(sub==='prompts' && l){ const q = r97Strip(l).split('||'); extra[cur].prompts.push({t:q[0].trim(), x:(q[1] || '').trim(), done:false}); return; }
        if(sub==='links' && l){ extra[cur].links.push(r97Strip(l)); return; }
        if(sub==='before' && l){ extra[cur].before += ' '+l; return; }
      }
      keep.push(raw);
    });
    const G = base.call(this, keep.join('\n'));
    G.videos.forEach(function(v){ const x = extra[v.title]; if(x){ v.section = x.section || ''; v.tell = x.tell || ''; v.prompts = x.prompts; v.before = x.before || ''; v.links = x.links; } });
    return G;
  };
})(r97Parse);
// the Mac shoot screen shows the new parts
function r99PromptsHtml(sid, v){
  const P = arr(v.prompts); if(!P.length) return '';
  const nd = P.filter(function(p){ return p.done; }).length;
  return '<div class="r98-h">Questions <small>'+nd+'/'+P.length+'</small></div><div class="r99-ps">'+P.map(function(p, i){ return '<div class="r99-p'+(p.done ? ' is-done' : '')+'">'+r97Tick(sid+'|p|'+v.id+'|'+i, p.done)+'<div><b>'+escapeHtml(p.t)+'</b>'+(p.x ? '<span>'+escapeHtml(p.x)+'</span>' : '')+'</div></div>'; }).join('')+'</div>';
}
function r99Links(t){ return escapeHtml(t).replace(/https?:\/\/[^\s<]+/g, function(u){ return '<a href="'+u+'" target="_blank" rel="noopener">'+u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)+'</a>'; }); }
r97Html = (function(base){
  return function(){
    let h = base.apply(this, arguments);
    const s = r97Shoot(); if(!s || !s.guide) return h;
    const G = s.guide;
    // sections in the video list
    let last = null;
    h = h.replace(/<button class="r98-vr[^"]*" data-action="r98V" data-id="([^"|]+)\|([^"]+)"/g, function(m, sid, vid){ const v = G.videos.find(function(x){ return x.id===vid; }); const sec = v && v.section || ''; if(sec && sec!==last){ last = sec; return '<div class="r99-sec">'+escapeHtml(sec)+'</div>'+m; } last = sec; return m; });
    // the video you're on: the line to tell them, the questions, before you roll, links
    const mm = h.match(/data-action="r97Rec" data-id="[^"|]+\|([^"]+)"/), v = mm && G.videos.find(function(x){ return x.id===mm[1]; });
    if(v){
      const tell = v.tell ? '<p class="r99-tell">&#128172; '+escapeHtml(v.tell.replace(/^tell (him|her|them):\s*/i, ''))+'</p>' : '';
      const pr = r99PromptsHtml(s.id, v);
      const tail = (v.before ? '<div class="r99-before"><b>Before you roll</b><span>'+escapeHtml(v.before)+'</span></div>' : '')+(arr(v.links).length ? '<div class="r98-h">Links</div><div class="r99-links">'+v.links.map(r99Links).join('')+'</div>' : '');
      const at = h.indexOf('<section class="r94-c r98-vd');
      if(at >= 0){
        const end = h.indexOf('</section>', at);
        let sec = h.slice(at, end);
        const sAt = sec.search(/<div class="r98-h">(Script|Shots|Edit notes)/);
        sec = sAt >= 0 ? sec.slice(0, sAt)+tell+pr+sec.slice(sAt) : sec+tell+pr;
        h = h.slice(0, at)+sec+tail+h.slice(end);
      }
    }
    // a doc of questions: count questions, not empty shots
    const P = [].concat.apply([], G.videos.map(function(x){ return arr(x.prompts); }));
    if(P.length){ const qs = '<div class="r98-st"><b>'+P.filter(function(x){ return x.done; }).length+'<small>/'+P.length+'</small></b><span>Questions</span></div>';
      h = h.replace(/<div class="r98-st"><b>0<small>\/0<\/small><\/b><span>Shots<\/span><\/div>/, '').replace(/(<div class="r98-st"><b>\d+<small>\/\d+<\/small><\/b><span>Recorded<\/span><\/div>)/, function(m){ return m+qs; }); }
    // teleprompter, next to "Edit the doc"
    if(G.videos.some(function(x){ return arr(x.script).length; })) h = h.replace('<button class="r98-more"', function(m){ return '<button class="btn btn-ghost btn-sm" data-action="r99Tp" data-id="'+s.id+'">Teleprompter</button>'+m; });
    return h;
  };
})(r97Html);

// ================= 3) teleprompter =================
function r99TeleVid(v){ const L = arr(v.script).map(function(l){ return String(l).replace(/^\d+[.)]\s*/, '').trim(); }).filter(Boolean); return L.length ? v.title.toUpperCase()+'\n\n'+L.join('\n\n') : ''; }
function r99TeleText(sid, vid){ const s = r90Find(sid); if(!s || !s.guide) return ''; return s.guide.videos.filter(function(v){ return !vid || v.id===vid; }).map(r99TeleVid).filter(Boolean).join('\n\n\n'); }
function r99TpName(s, v){ return (r90CliName(s.clientId)+' '+(v ? v.title : 'teleprompter')).replace(/[^\w .-]+/g, '').trim(); }
function r99TpSheet(){
  const s = r90Find(ui.r99Tp); if(!s || !s.guide) return asHead('&#128220;', 'Teleprompter');
  const V = s.guide.videos.filter(function(v){ return arr(v.script).length; });
  const row = function(label, sub, id){ return '<div class="r99-tr"><div><b>'+escapeHtml(label)+'</b><span>'+escapeHtml(sub)+'</span></div><button class="btn btn-ghost btn-sm" data-action="r99TpCopy" data-id="'+id+'">Copy</button><button class="btn btn-ghost btn-sm" data-action="r99TpSave" data-id="'+id+'">Save</button><button class="btn btn-sm" data-action="r99TpDrop" data-id="'+id+'">AirDrop</button></div>'; };
  return asHead('&#128220;', 'Teleprompter')+'<div class="r99-tp">'+row('All scripts', V.length+' video'+(V.length===1 ? '' : 's')+', in order', s.id+'|')+
    V.map(function(v){ return row(v.title, v.script.length+' line'+(v.script.length===1 ? '' : 's'), s.id+'|'+v.id); }).join('')+'</div>';
}
ACTIONS.r99Tp = function(el, e, id){ ui.r99Tp = id; addSheetOpen('r99Tp', r99TpSheet); };
function r99TpArgs(id){ const p = String(id).split('|'), s = r90Find(p[0]), v = s && p[1] && s.guide.videos.find(function(x){ return x.id===p[1]; }); return {text:r99TeleText(p[0], p[1]), name:s ? r99TpName(s, v) : 'Teleprompter'}; }
ACTIONS.r99TpCopy = function(el, e, id){ const a = r99TpArgs(id); try{ navigator.clipboard.writeText(a.text); showToast('Copied. Paste it into your teleprompter app.', {icon:'&#128203;'}); }catch(x){ showToast('Couldn’t copy.', {icon:'&#9888;&#65039;'}); } };
ACTIONS.r99TpSave = async function(el, e, id){ const a = r99TpArgs(id), A = window.operatorApp; if(!A || !A.tpShare) return; const r = await A.tpShare({name:a.name, text:a.text}); if(r && r.ok) showToast('Saved to Downloads.', {icon:'&#128190;'}); };
ACTIONS.r99TpDrop = async function(el, e, id){ const a = r99TpArgs(id), A = window.operatorApp; if(!A || !A.tpShare) return; await A.tpShare({name:a.name, text:a.text, share:true}); };

// ================= 4) the phone =================
r90PhoneShoot = (function(base){
  return function(s){
    const o = base.apply(this, arguments); if(!o || !o.guide || !s || !s.guide) return o;
    o.guide.videos.forEach(function(pv){ const v = s.guide.videos.find(function(x){ return x.id===pv.id; }); if(!v) return;
      pv.section = v.section || ''; pv.ref = v.ref || ''; pv.tell = (v.tell || '').replace(/^tell (him|her|them):\s*/i, ''); pv.prompts = arr(v.prompts); pv.before = v.before || ''; pv.links = arr(v.links); pv.tp = arr(v.script).length > 0; });
    o.guide.tp = s.guide.videos.some(function(v){ return arr(v.script).length; });
    return o;
  };
})(r90PhoneShoot);
// a client's tab opens their real shoot (next one coming up, or the latest), not a new one for today
function r99ClientShoot(cid){
  const L = r90Shoots().filter(function(x){ return x.clientId===cid; }), t = todayStr();
  return L.filter(function(x){ return x.date >= t; }).sort(function(a, b){ return a.date < b.date ? -1 : 1; })[0] || L.filter(function(x){ return x.date >= addDays(t, -14); }).sort(function(a, b){ return a.date > b.date ? -1 : 1; })[0] || null;
}
r90PhoneHub = (function(base){
  return function(){
    const o = base.apply(this, arguments);
    arr(o && o.clients).forEach(function(c){ const s = r99ClientShoot(c.id); c.when = s ? (s.date===todayStr() ? 'Today' : fmtDateShort(s.date)) : ''; });
    return o;
  };
})(r90PhoneHub);
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    if(name==='shootStart' && a.clientId && !a.fresh){ const s = r99ClientShoot(a.clientId); if(s){ state.business.r90Active = s.id; persist('business'); return r90PhoneHub({shootId:s.id}); } }
    if(name==='guideTick' && /\|p\|/.test(String(a.key))){ r97DoTick(a.key); return r90PhoneHub({shootId:String(a.key).split('|')[0]}); }
    if(name==='tpText') return {text:r99TeleText(String(a.shootId || ''), String(a.vid || '')), name:(function(){ const s = r90Find(String(a.shootId || '')); const v = s && a.vid && s.guide && s.guide.videos.find(function(x){ return x.id===a.vid; }); return s ? r99TpName(s, v) : 'Teleprompter'; })()};
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
