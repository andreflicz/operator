// ============ ROUND 121 ============
// His App updates notes (Dec 22, 5:09–6:23 PM) + what he said in the chat:
//  0) Fresh sessions save credits but could forget old fixes: every video keeps a "keep" list (keep.md) that Op carries
//     forward with each version; general fixes go to the Algorithm; an Auto answer is never his approval of anything lasting.
//  1) Auto in a chat only answers questions with a recommended option, never "from now on" / "is it final" questions.
//     Background work never waits for a prompt: edits that stop (internet, sleep, restart) carry on by themselves for
//     every video (not only Auto ones), scans wait for the internet instead of giving up, Op's Mac jobs pick up again,
//     footage copies wait for the card and finish.
//  2) "Yes" to a question isn't a new version: Op replies in a line when nothing needs to change.
//  3) Several videos from one chat: a later batch adds to the videos already split off (no doubles); the doubles of
//     "Rank it" are merged back.
//  4) Review: mark a moment, a script line or a shot and it goes into the message; "Not now" → ×.
//  5) Studio sorted by client; ads as a set (hooks × offers, CTAs rotate), checked off as they're made.
//  6) Make: only the picked client's shoot docs.  7) The AI editing card sits at the bottom of Today and Business.
//  8) Bring footage in: a sample clip and Finder per shoot, more than one card at a time (they queue), Client → Date →
//     Card A / Card B, and a check after the copy (files and size on the card vs in the folder).
//  9) Scans: every B-roll clip linked into <client>/All B-roll/<what it shows>/ (nothing moved or copied).

const R121 = {run:null, mk:{}, open:{}, task:false};
function r121App(){ return typeof r94App==='function' ? r94App() : null; }
function r121Sz(b){ return typeof r116Sz==='function' ? r116Sz(b) : (Math.round((b || 0)/1e8)/10)+' GB'; }
function r121Ms(t){ t = Math.max(0, Math.round(t || 0)); return Math.floor(t/60)+':'+String(t % 60).padStart(2, '0'); }

// ================= 0) what must still hold, across fresh sessions =================
const R121_KEEP = '\n\n# What must still hold on this video\n$OP_WORK/keep.md lists every fix he gave on this video that must still hold (the app writes it from your deliveries). Read it and his-notes.md at the start of every session. Every delivery: notes.keep = the whole list again, one short line each (carry every line forward, add his new fixes, drop a line only when he takes it back). Check each line in the render before you deliver.\n'+
  'A fix that would hold for every video (how zooms, captions, music, pacing or framing should be) also goes to the Algorithm: send the rule action and say so in one line.\n'+
  'A message that ends with "(Auto: …)" is the app answering for him while he’s away, not him: go with it for this video only. Never save it to memory or as a rule, and never treat it as his approval of anything beyond this video.\n'+
  'Mark an option "(recommended)" only when you’d be fine going ahead without him. A question about whether a version is final, or about anything “from now on” / for every video, never gets a recommended option.\n'+
  'Not every message is an edit: when he only answers or confirms and nothing needs to change, reply in a line or two and don’t make a version.';
if(typeof r111Sys==='function') r111Sys = (function(base){ return function(j){ return base.apply(this, arguments)+R121_KEEP+r121Sibs(j); }; })(r111Sys);
if(typeof r109Sys==='function') r109Sys = (function(base){ return function(){ return base.apply(this, arguments)+R121_KEEP; }; })(r109Sys);
function r121KeepMd(j){ const K = arr(j.keep); return '# '+(j.title || 'This video')+': fixes that must still hold (newest wins)\n'+(K.length ? K.map(function(k){ return '- '+k; }).join('\n') : '(none yet: build it from his-notes.md and send it as notes.keep)')+'\n'; }
r111Out = (function(base){ return async function(j){
  const P = await base.apply(this, arguments);
  try{ const A = r109App(); if(A && A.edWriteEdit) await A.edWriteEdit({outDir:P.work, name:'keep.md', text:r121KeepMd(j)}); }catch(e){}
  return P;
}; })(r111Out);
// a fresh session starts with the list and all his notes, so nothing he fixed comes undone
r111First = (function(base){ return async function(j){
  const t = await base.apply(this, arguments), K = arr(j.keep), n = arr(j.chat).filter(function(m){ return m.who==='me' && !/\(Auto: /.test(m.text || ''); }).length;
  if(!arr(j.versions).length) return t;
  return '# Before anything\nRead $OP_WORK/his-notes.md in full ('+n+' notes from him on this video) and $OP_WORK/keep.md. '+(K.length ? 'These '+K.length+' fixes must all still hold:\n'+K.map(function(k){ return '- '+k; }).join('\n') : 'There’s no keep list yet: write it from his notes first (every fix that must still hold) and send it as notes.keep.')+'\n\n'+t;
}; })(r111First);
// the deliver tool keeps the list
r109Tool = (function(base){ return async function(q){
  const r = await base.apply(this, arguments);
  try{
    q = q || {}; const j = r94Job(q.job), a = q.args && typeof q.args==='object' ? q.args : {};
    if(j && q.tool==='deliver' && /^Delivered/.test(String(r && r.text || ''))){ const K = arr(a.notes && a.notes.keep).map(function(x){ return String(x && x.text || x || '').trim().slice(0, 240); }).filter(Boolean).slice(0, 40); if(K.length){ j.keep = K; persist('business'); } }
  }catch(e){}
  return r;
}; })(r109Tool);
window.r109Tool = r109Tool;
// the "new session" note says what Op carries
r94Push = (function(base){ return function(j, who, text, x){
  if(x && x.r120New && j){ const K = arr(j.keep).length, n = arr(j.chat).filter(function(m){ return m.who==='me'; }).length; text = 'New session to save credits. '+(K ? 'I’m carrying the '+K+' fixes you gave on this video, and I’ll read all '+n+' of your notes first.' : 'I’ll read all '+n+' of your notes on this video first, so nothing you fixed comes undone.'); }
  return base.call(this, j, who, text, x);
}; })(r94Push);

// ================= 2) an answer isn't a new version =================
function r121LastAsk(j, before){ const L = arr(j.chat); for(let i = L.length - 1; i >= 0; i--){ if(L[i].at >= before) continue; if(L[i].who==='op' && L[i].ask) return L[i]; if(L[i].who==='me') return null; } return null; }
function r121IsAns(j, m){
  const q = r121LastAsk(j, m.at || 0); if(!q) return false;
  const labels = []; arr(q.ask.items).forEach(function(it){ arr(it.opts).forEach(function(o){ labels.push(String(o.l || '').trim().toLowerCase()); }); });
  const lines = String(m.text || '').split('\n').map(function(l){ return l.trim(); }).filter(function(l){ return l && !/^\(Auto: /.test(l); });
  return lines.length > 0 && lines.every(function(l){ l = l.replace(/^\d+\.\s*/, ''); const p = l.split('? '); l = p[p.length - 1].trim().toLowerCase(); return labels.indexOf(l) >= 0 || /^(yes|yeah|yep|ok|okay|sure|good|looks good|perfect|great|no)[.!]*$/.test(l); });
}
r111Next = (function(base){ return function(j){
  const t = base.apply(this, arguments), since = j.r109At || 0, M = arr(j.chat).filter(function(m){ return m.who==='me' && m.at > since; });
  j.r121Talk = M.length > 0 && M.every(function(m){ return r121IsAns(j, m); });
  return j.r121Talk ? '(He only answered your question. If his answer asks for a change, make it. If it only confirms or approves, reply in a line or two and stop: no new version, no render.)\n\n'+t : t;
}; })(r111Next);
r94Set = (function(base){ return function(j, text, prog){ return base.call(this, j, j && j.r121Talk && /^Op is on it$/.test(String(text || '')) ? 'Op is reading your answer' : text, prog); }; })(r94Set);
r109Edit = (function(base){ return async function(j){ try{ return await base.apply(this, arguments); } finally { if(j) delete j.r121Talk; } }; })(r109Edit);

// ================= 1) Auto answers only what it may; stopped work always carries on =================
const R121_LASTING = /from now on|every (future |new )?video|all (your|my|his|the|future) videos|going forward|always|final\b|good to go|ready to (post|go)|approve|sign off|is v\d+ (good|done)|save (it|this) as a rule|remember (this|that)/i;
function r121CanAuto(m){ const I = arr(m.ask && m.ask.items); return I.length > 0 && I.every(function(it){ return arr(it.opts).some(function(o){ return o.rec; }) && !R121_LASTING.test(String(it.q || '')); }); }
const R121_BACK = [60000, 5*60000, 15*60000, 30*60000, 60*60000];
function r121Offline(){ return navigator.onLine===false || (typeof R116!=='undefined' && R116.off); }
// a drive that wasn't plugged in is a reason to try again later too
r120Soft = (function(base){ return function(j){ return base.apply(this, arguments) || /Ai editing folder|isn.t there|plugged in|ENOENT|no such file/i.test(String(j && j.err || '')); }; })(r120Soft);
r120Tick = function(){
  if(!state.business || typeof r94S!=='function' || !r94App()) return;
  const now = Date.now(); let n = 0;
  r120Live().forEach(function(j){
    if(r107Busy(j)) return;
    const i = r120Ask(j);
    if(i >= 0 && j.status!=='failed'){
      if(!r120Auto(j)) return;
      const m = j.chat[i]; if(now - (m.at || 0) < 30000 || m.r120Auto || m.r121Wait) return;
      if(r120Picked(r117Key(j.id, i), j, i)) return;
      if(!r121CanAuto(m)){ m.r121Wait = 1; n++; return; }   // his call: it waits for him
      const ans = m.ask.items.map(function(it){ return [it.opts.find(function(o){ return o.rec; }).l]; });
      m.r120Auto = 1; n++; r94Chat(j.id, r117Answer(j, i, ans)+'\n\n(Auto: your recommended picks.)'); return;
    }
    // stopped for a reason that isn't his to fix: back to work by itself (every video), sooner first, then less often
    if(r120Stalled(j) && r120Soft(j) && !r121Offline()){
      const last = arr(j.chat)[j.chat.length - 1], since = last && last.at || 0, t = j.r120Try || {n:0, at:0};
      if(t.n >= 8 || now - Math.max(since, t.at || 0) < R121_BACK[Math.min(t.n, R121_BACK.length - 1)]) return;
      j.r120Try = {n:t.n + 1, at:now}; n++;
      r120Carry(j, 'Carry on (picked up by itself).');
    }
  });
  if(n) persist('business');
};
// the stop card: it says it'll pick up by itself
r94ChatHtml = (function(base){ return function(j){ const h = base.apply(this, arguments); return typeof h==='string' && h.indexOf('r120-stall')>=0 ? h.replace(/(<div class="r120-stall"[^>]*>[\s\S]*?<b>)([^<]*)(<\/b>)/, function(m, a, b, c){ return a+escapeHtml(String(b).replace(/&amp;/g, '&'))+' · it picks up by itself'+c; }) : h; }; })(r94ChatHtml);

// scans: no internet = wait (tries don't count); back online, after sleep and every 10 minutes: carry on
if(typeof r119Resume==='function'){
  r119Resume = (function(base){ return async function(){ if(r121Offline()) return; return base.apply(this, arguments); }; })(r119Resume);
  window.addEventListener('online', function(){ try{ R119.tries = {}; }catch(e){} setTimeout(function(){ r119Resume().catch(function(){}); r121RunQ(); }, 4000); });
  setInterval(function(){ try{ if(Date.now() - (R121.triesAt || 0) > 3600000){ R121.triesAt = Date.now(); R119.tries = {}; } r119Resume().catch(function(){}); }catch(e){} }, 10*60000);
}
// Op's jobs on the Mac: the internet drops = it waits and goes again; a restart = it picks up (12 h at most)
if(typeof r108Task==='function'){
  r108Task = (function(base){ return async function(task, smart){
    const S = r94S(), me = {task:String(task || ''), smart:!!smart, at:Date.now()};
    if(!R121.task){ S.r121Task = me; persist('business'); }
    try{
      let r = await base.apply(this, arguments);
      for(let k = 0; k < 4 && typeof r==='string' && /^It stopped:/.test(r) && R116_NET.test(r); k++){
        while(!(await r116Up())) await r116Sleep(20000);
        r = await base.call(this, '(The internet dropped while you were on this. Check what’s already done, then finish it.)\n'+task, smart);
      }
      return r;
    } finally { if(S.r121Task===me){ S.r121Task = null; persist('business'); } }
  }; })(r108Task);
  setTimeout(async function(){
    try{
      const S = r94S(), t = S.r121Task; if(!t || !r108App() || Date.now() - t.at > 12*3600000) { if(t){ S.r121Task = null; persist('business'); } return; }
      while(!(await r116Up())) await r116Sleep(20000);
      R121.task = true; const r = await r108Task('(Operator restarted while you were on this. Check what’s already done, then finish it.)\n'+t.task, t.smart); R121.task = false;
      S.r121Task = null; persist('business'); const M = r107Main(); if(M){ r94Push(M, 'op', '↻ Picked up after the restart: '+String(r || 'Done.').slice(0, 1500)); persist('business'); }
    }catch(e){ R121.task = false; }
  }, 60000);
}

// ================= 3) several videos from one chat: no doubles =================
function r121Fam(j){ const root = j.r120From || j.id; return r120Live().filter(function(x){ return x!==j && (x.id===root || x.r120From===root); }); }
function r121Sibs(j){ const F = j ? r121Fam(j) : []; return F.length ? '\n\n# This chat is only for “'+(j.title || 'this video')+'”\nThese are their own videos with their own chats now: '+F.map(function(x){ return '“'+x.title+'”'; }).join(', ')+'. Don’t make or deliver them here. If he asks for something on all of them, do this one and tell him to say it in their chats too.' : ''; }
r120SplitOff = (function(base){ return function(j, V){
  const made = [], rest = [];
  V.forEach(function(v){
    const t = String(v.plan && v.plan.title || '').trim().toLowerCase(), sib = t && r121Fam(j).find(function(x){ return String(x.title || '').trim().toLowerCase()===t; });
    if(!sib){ rest.push(v); return; }
    const n = arr(sib.versions).length + 1; sib.versions = arr(sib.versions).concat([Object.assign({}, v, {v:n})]); sib.status = 'review'; sib.prog = 1; sib.stage = R94_STAGE.review;
    r94Push(sib, 'op', 'v'+n+' is here (made in the “'+(j.title || 'Edit')+'” chat).'); made.push(sib);
  });
  j.versions = arr(j.versions).filter(function(v){ return V.indexOf(v) < 0 || rest.indexOf(v) >= 0; });
  return made.concat(rest.length ? base.call(this, j, rest) : []);
}; })(r120SplitOff);
// the doubles already made ("Rank it - Buildings" and "The job" twice): the versions go together, by time
function r121Dedup(){
  try{
    if(!state.business || typeof r94S!=='function' || r107S().r121Dedup) return 0; let n = 0;
    const L = r120Live(), out = [];
    L.forEach(function(a){
      if(a.drop || !a.r120From || out.indexOf(a) >= 0) return;
      L.forEach(function(b){
        if(b===a || b.drop || out.indexOf(b) >= 0 || out.indexOf(a) >= 0 || b.r120From!==a.r120From || String(b.title || '').trim().toLowerCase()!==String(a.title || '').trim().toLowerCase() || r107Busy(a) || r107Busy(b)) return;
        const keep = (arr(a.chat).length >= arr(b.chat).length) ? a : b, gone = keep===a ? b : a; if(gone.drop) return;
        const add = arr(gone.versions).map(function(v){ return Object.assign({}, v, {r121From:gone.id}); }), all = arr(keep.versions).concat(add).sort(function(x, y){ return (x.at || 0) - (y.at || 0); });
        const ren = {}; all.forEach(function(v, i){ if(!v.r121From) ren[v.v] = i + 1; v.v = i + 1; });
        arr(keep.chat).forEach(function(m){ if(m.who==='op' && add.length && m.at > (add[0].at || 0)) m.text = String(m.text || '').replace(/\bv(\d+)\b/g, function(x, k){ return ren[k] ? 'v'+ren[k] : x; }); });
        keep.versions = all; add.forEach(function(v){ delete v.r121From; });
        r94Push(keep, 'op', 'Also here now: the cut made in the “'+(r94Job(a.r120From) || {title:'first'}).title+'” chat, as v'+(all.indexOf(add[0]) + 1)+'. The newest is v'+all.length+'.');
        out.push(gone); r98Drop(gone); n++;
      });
    });
    r107S().r121Dedup = 1; persist('business'); if(n) try{ renderView(); }catch(e){}
    return n;
  }catch(e){ return 0; }
}
setTimeout(r121Dedup, 0);

// ================= 4) Review: mark a moment, a line or a shot; "Not now" → × =================
r120RefAsk = function(id){ return '<div class="r120-ra"><span class="r120-ri">&#127902;&#65039;</span><b>Add a reference video?</b><span class="r91-sp"></span><button class="btn btn-sm r120-rb" data-action="r120Ref" data-id="'+id+'">Add reference</button><button class="r121-x" data-action="r120RefNo" data-id="'+id+'" aria-label="Hide">&times;</button></div>'; };
function r121RevV(j){ const V = arr(j.versions); return V.find(function(v){ return v.v===ui.r94RevV; }) || r94Ver(j); }
function r121Shots(v){ return v && v.video ? String(v.video).replace(/\/([^/]+)\.[^.\/]+$/, '/_$1.json') : ''; }
function r121Srt(t){ const out = []; String(t || '').replace(/\r/g, '').split(/\n\n+/).forEach(function(b){ const m = /(\d+):(\d\d):(\d\d)[,.](\d+)\s*-->/.exec(b); if(!m) return; const s = (+m[1])*3600 + (+m[2])*60 + (+m[3]) + (+m[4])/1000, x = b.split('\n').slice(2).join(' ').trim(); if(x) out.push({t:s, x:x}); }); return out; }
async function r121MkLoad(j, v){
  const k = j.id+'|'+v.v, A = r121App(); if(R121.mk[k] || !A || !A.edReadText) return; R121.mk[k] = {lines:[], shots:[], busy:true};
  let s = null, js = null; try{ s = v.srt ? await A.edReadText({file:v.srt}) : null; }catch(e){} try{ js = await A.edReadText({file:r121Shots(v)}); }catch(e){}
  const L = r121Srt(s), lines = []; L.forEach(function(l){ const p = lines[lines.length - 1]; if(p && !/[.!?]["”]?$/.test(p.x) && p.x.split(' ').length < 14) p.x += ' '+l.x; else lines.push({t:l.t, x:l.x}); });
  let shots = []; try{ shots = arr(JSON.parse(js || '{}').shots).map(function(x){ return {t:x.at || 0, clip:String(x.clip || '').split('/').pop(), path:x.clip || '', src:x.t || 0, broll:!!x.broll}; }); }catch(e){}
  shots = shots.filter(function(x, i){ return !i || x.clip!==shots[i - 1].clip || x.broll; });
  R121.mk[k] = {lines:lines, shots:shots}; if(ui.r94Rev===j.id) renderView();
}
function r121MkHtml(j){
  const v = r121RevV(j); if(!v || !v.video) return ''; const k = j.id+'|'+v.v, D = R121.mk[k], tab = R121.open[j.id] || '';
  if(tab && !D) setTimeout(function(){ r121MkLoad(j, v); }, 0);
  const T = function(id, l, n){ return '<button class="r121-mt'+(tab===id ? ' is-on' : '')+'" data-action="r121MkT" data-id="'+j.id+'|'+id+'">'+l+(n ? ' <small>'+n+'</small>' : '')+'</button>'; };
  let list = '';
  if(tab && D && !D.busy){
    const I = tab==='lines' ? D.lines : D.shots;
    list = '<div class="r121-ml">'+(I.length ? I.map(function(x, i){ return '<button class="r121-mi" data-action="r121MkUse" data-id="'+j.id+'|'+v.v+'|'+tab+'|'+i+'"><em>'+r121Ms(x.t)+'</em><span>'+escapeHtml(tab==='lines' ? x.x : (x.broll ? x.clip : 'Talking · '+x.clip))+'</span></button>'; }).join('') : '<div class="r121-me">'+(tab==='lines' ? 'No captions file for this version.' : 'No shot list for this version.')+'</div>')+'</div>';
  }
  return '<div class="r121-mk"><button class="r121-pin" data-action="r121Mark" data-id="'+j.id+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>Mark this moment</button><span class="r91-sp"></span>'+T('lines', 'Script')+T('shots', 'Shots')+'</div>'+list;
}
r94ReviewHtml = (function(base){ return function(){
  const pre = r121CliPick(); if(pre) ui.r94Rev = pre;
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev); if(!j || typeof h!=='string') return r121Studio(h);
  const tpl = document.createElement('template'); tpl.innerHTML = h; const rv = tpl.content.querySelector('.r94-rv'), vid = rv && rv.querySelector('video');
  if(vid){ const box = vid.closest('.r94-vid, .r94-pv, .r107-vw') || vid; box.insertAdjacentHTML('afterend', r121MkHtml(j)); }
  return r121Studio(tpl.innerHTML);
}; })(r94ReviewHtml);
ACTIONS.r121MkT = function(el, e, id){ const p = String(id).split('|'); R121.open[p[0]] = R121.open[p[0]]===p[1] ? '' : p[1]; renderView(); };
function r121Put(j, ref){
  const t = document.getElementById('r94Say-'+j.id); if(!t){ showToast('Open its chat to add the note.', {icon:'&#128205;'}); return; }
  const a = t.selectionStart || t.value.length, pre = t.value.slice(0, a), post = t.value.slice(a), sep = pre && !/\s$/.test(pre) ? (/\n$/.test(pre) ? '' : '\n') : '';
  t.value = pre+sep+ref+' '+post; t.focus(); const c = (pre+sep+ref+' ').length; try{ t.setSelectionRange(c, c); }catch(e){}
  t.dispatchEvent(new Event('input', {bubbles:true})); playTick();
}
ACTIONS.r121Mark = function(el, e, id){ const j = r94Job(id); if(!j) return; const v = r121RevV(j), vd = document.querySelector('.r94-rv video'), t = vd ? vd.currentTime || 0 : 0; if(vd) try{ vd.pause(); }catch(x){} r121Put(j, '[v'+v.v+' '+r121Ms(t)+']'); };
ACTIONS.r121MkUse = function(el, e, id){
  const p = String(id).split('|'), j = r94Job(p[0]), D = R121.mk[p[0]+'|'+p[1]]; if(!j || !D) return; const x = (p[2]==='lines' ? D.lines : D.shots)[Number(p[3])]; if(!x) return;
  const vd = document.querySelector('.r94-rv video'); if(vd) try{ vd.currentTime = x.t + 0.05; vd.pause(); }catch(err){}
  r121Put(j, '[v'+p[1]+' '+r121Ms(x.t)+' '+(p[2]==='lines' ? '“'+String(x.x).slice(0, 80)+'”' : x.clip)+']');
};

// ================= 5) Studio sorted by client; ads as a set =================
function r121Cid(j){ return j && j.clientId ? j.clientId : 'me'; }
function r121CliOk(j){ return !ui.r121Cli || r121Cid(j)===ui.r121Cli; }
function r121CliPick(){ if(!ui.r121Cli || ui.r94Seg!=='review') return ''; const j = r94Job(ui.r94Rev); if(j && r121CliOk(j)) return ''; const k = r120Live().find(function(x){ return x.status==='review' && r121CliOk(x); }); return k ? k.id : ''; }
function r121CliSel(){
  const ids = []; r120Live().forEach(function(j){ const c = r121Cid(j); if(ids.indexOf(c) < 0) ids.push(c); });
  if(ids.length < 2 && !ui.r121Cli) return '';
  return '<select class="r121-cf" data-r121cf="1" aria-label="Client"><option value="">All clients</option>'+ids.map(function(c){ return '<option value="'+escapeHtml(c)+'"'+(ui.r121Cli===c ? ' selected' : '')+'>'+escapeHtml(c==='me' ? 'Me' : r90CliName(c))+'</option>'; }).join('')+'</select>';
}
document.addEventListener('change', function(e){ if(!e.target || !e.target.getAttribute || !e.target.getAttribute('data-r121cf')) return; ui.r121Cli = e.target.value; const t = ui.r107T && ui.r107T!=='main' && r94Job(ui.r107T); if(t && !r121CliOk(t)) ui.r107T = 'main'; renderView(); });
function r121Studio(h){
  if(typeof h!=='string' || h.indexOf('r107-th')<0) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; const th = tpl.content.querySelector('.r107-th');
  if(th){ const s = r121CliSel(); if(s){ const w = document.createElement('div'); w.className = 'r121-tr'; th.replaceWith(w); w.innerHTML = s; w.appendChild(th); }
    if(ui.r121Cli) th.querySelectorAll('[data-action="r107T"]').forEach(function(b){ const id = b.getAttribute('data-id'), j = id && id!=='main' && r94Job(id); if(j && !r121CliOk(j) && id!==ui.r107T) b.remove(); }); }
  const ql = tpl.content.querySelector('.r120-ql');
  if(ql){
    if(ui.r121Cli) ql.querySelectorAll('.r94-q').forEach(function(r){ const b = r.querySelector('[data-id]'), j = b && r94Job(b.getAttribute('data-id')); if(j && !r121CliOk(j)) r.remove(); });
    r121AdGroup(ql);
    const left = ql.querySelectorAll('.r94-q').length, c = tpl.content.querySelector('.r120-qh > span'); if(c) c.textContent = left ? left+' video'+(left===1 ? '' : 's') : 'Nothing in line';
    if(!left) ql.remove();
  }
  return tpl.innerHTML;
}
r94QueueHtml = (function(base){ return function(){ return r121Studio(base.apply(this, arguments)); }; })(r94QueueHtml);
r94MakeHtml = (function(base){ return function(){ return r121Studio(base.apply(this, arguments)); }; })(r94MakeHtml);

// ---- ads: the doc's hooks / offers / CTAs ----
function r121AdParts(v){
  if(!v) return null; const T = String(v.notes || '')+'\n'+String(v.edit || '');
  if(!/\bads?\b/i.test([v.type, v.section, v.title].join(' ')) && !/Hooks in order/i.test(T)) return null;
  const hm = /Hooks in order:\s*([^\n]+)/i.exec(T) || /Hooks?:\s*([^\n]+)/i.exec(T); if(!hm) return null;
  const hooks = hm[1].split(/\s*·\s*/).map(function(x){ return x.replace(/^\s*\d+[.)]\s*/, '').replace(/^Hooks in order:\s*/i, '').trim(); }).filter(Boolean);
  const om = /\bOffers?:\s*([\s\S]*?)(?:\n\s*CTAs?:|$)/i.exec(T), offers = [];
  if(om) om[1].split('\n').forEach(function(l){ l = l.trim(); if(!l) return; const m = /^(.*?)\.?\s*On screen:\s*["“]?(.*?)["”]?\s*$/i.exec(l); offers.push(m ? {n:m[1].trim(), on:m[2].trim()} : {n:l.replace(/\.$/, ''), on:''}); });
  const cm = /\bCTAs?:\s*([^\n]+)/i.exec(T), ctas = cm ? cm[1].split(/\s*·\s*/).map(function(x){ return x.trim(); }).filter(Boolean) : [];
  return hooks.length >= 2 ? {hooks:hooks, offers:offers.length ? offers : [{n:'The doc’s offer', on:''}], ctas:ctas.length ? ctas : ['The doc’s CTA']} : null;
}
function r121MkAd(){ const mk = r94S().mk, s = mk.shootId && r90Find(mk.shootId), v = s && s.guide && arr(s.guide.videos).find(function(x){ return x.id===mk.r98Vid; }); const P = r121AdParts(v); return P ? {s:s, v:v, P:P} : null; }
function r121AdSel(mk, P){ const o = mk.r121Sel = mk.r121Sel || {}; if(!Array.isArray(o.h)) o.h = P.hooks.map(function(x, i){ return i; }); if(!Array.isArray(o.o)) o.o = [0]; if(!Array.isArray(o.c)) o.c = P.ctas.map(function(x, i){ return i; }); return o; }
function r121AdCombos(P, o){ const C = []; o.h.forEach(function(h){ o.o.forEach(function(f){ C.push({h:h, o:f}); }); }); C.forEach(function(c, i){ c.c = o.c.length ? o.c[i % o.c.length] : -1; }); return C; }
// what's been made from this doc already (in Review or done), by name
function r121AdMade(vid){ const M = {h:{}, o:{}, c:{}}; r94S().jobs.forEach(function(j){ const a = j.r121Ad; if(!a || a.vid!==vid || j.drop || !arr(j.versions).length) return; if(a.hn) M.h[a.hn] = 1; if(a.on) M.o[a.on] = 1; if(a.cn) M.c[a.cn] = 1; }); return M; }
function r121AdHtml(x){
  const mk = r94S().mk, P = x.P, o = r121AdSel(mk, P), M = r121AdMade(x.v.id), n = r121AdCombos(P, o).length;
  const grp = function(k, l, L, name, made){ return '<div class="r121-ag"><span>'+l+' <small>'+L.filter(function(it){ return made[name(it)]; }).length+'/'+L.length+' made</small></span><div>'+L.map(function(it, i){ const on = o[k].indexOf(i) >= 0; return '<button class="r121-ac'+(on ? ' is-on' : '')+(made[name(it)] ? ' is-made' : '')+'" data-action="r121AdT" data-id="'+k+'|'+i+'">'+(made[name(it)] ? '<i>&#10003;</i>' : '')+escapeHtml(name(it))+'</button>'; }).join('')+'</div></div>'; };
  return '<section class="r94-c r121-ad"><div class="r94-sh"><h3>Ad set</h3><span class="r91-sp"></span><b class="r121-an">'+n+' ad'+(n===1 ? '' : 's')+'</b></div>'+
    grp('h', 'Hooks', P.hooks, function(h){ return h; }, M.h)+grp('o', 'Offers', P.offers, function(f){ return f.n; }, M.o)+grp('c', 'CTAs', P.ctas, function(c){ return c; }, M.c)+'</section>';
}
ACTIONS.r121AdT = function(el, e, id){
  const x = r121MkAd(); if(!x) return; const p = String(id).split('|'), o = r121AdSel(r94S().mk, x.P), L = o[p[0]], i = Number(p[1]), k = L.indexOf(i);
  if(k >= 0){ if(L.length > 1) L.splice(k, 1); } else { L.push(i); L.sort(function(a, b){ return a - b; }); }
  persist('business'); playTick(); renderView();
};
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), x = r121MkAd(); if(!x || typeof h!=='string') return h;
  const tpl = document.createElement('template'), n = r121AdCombos(x.P, r121AdSel(r94S().mk, x.P)).length; tpl.innerHTML = h;
  const pr = tpl.content.querySelector('.r120-pr') || tpl.content.querySelector('#r94Brief'); if(pr) (pr.closest('section') || pr).insertAdjacentHTML('afterend', r121AdHtml(x));
  const mb = tpl.content.querySelector('.r94-make'); if(mb) mb.textContent = n > 1 ? 'Make these '+n+' ads' : 'Make this ad';
  return tpl.innerHTML;
}; })(r94MakeHtml);
function r121AdBrief(P, c, n, k){
  const f = P.offers[c.o] || {}, cta = c.c >= 0 ? P.ctas[c.c] : '';
  return '\n\n# This ad ('+(k + 1)+' of '+n+' in a set from this doc)\nHook: '+P.hooks[c.h]+' (open on that hook’s line from the script, word for word)\nOffer: '+f.n+(f.on ? ' (on screen: “'+f.on+'”)' : '')+(cta ? '\nCTA: '+cta : '')+'\nThe body stays the same in every ad of the set. Make only this ad. Don’t ask which hook, offer or CTA to do next: the app has queued the others.';
}
ACTIONS.r94Make = (function(base){ return function(){
  const S = r94S(), x = r121MkAd(); if(!x) return base.apply(this, arguments);
  const P = x.P, C = r121AdCombos(P, r121AdSel(S.mk, P)), b = document.getElementById('r94Brief'), brief = b ? b.value : S.mk.brief, snap = JSON.parse(JSON.stringify(S.mk)), set = uid();
  let r, k = 0;
  for(; k < C.length; k++){
    if(k){ const nj = r94NewJob(), c = JSON.parse(JSON.stringify(snap)); c.id = nj.id; c.chat = []; c.at = Date.now(); S.mk = c; const bb = document.getElementById('r94Brief'); if(bb) bb.value = brief; }
    const c = C[k], f = P.offers[c.o] || {};
    S.mk.title = 'Ad '+(k + 1)+' · '+P.hooks[c.h]+' · '+f.n; S.mk.r121Ad = {set:set, vid:x.v.id, sid:x.s.id, h:c.h, o:c.o, c:c.c, hn:P.hooks[c.h], on:f.n, cn:c.c >= 0 ? P.ctas[c.c] : '', n:C.length, k:k};
    const was = S.mk; r = base.apply(this, arguments); if(S.mk===was) break;   // it didn't queue (no footage yet): stop
  }
  if(k > 1) showToast(k+' ads in the queue. Op makes them one after another.', {icon:'&#128227;'});
  return r;
}; })(ACTIONS.r94Make);
r94Queue = (function(base){ return function(j){
  if(j && j.r121Ad && !j.r121AdIn && j.status==='draft'){ const s = r90Find(j.r121Ad.sid), v = s && s.guide && arr(s.guide.videos).find(function(x){ return x.id===j.r121Ad.vid; }), P = r121AdParts(v); if(P){ j.brief = String(j.brief || '')+r121AdBrief(P, j.r121Ad, j.r121Ad.n, j.r121Ad.k); j.r121AdIn = 1; } }
  const t = j && j.title, r = base.apply(this, arguments); if(j && j.r121Ad && t) j.title = t; return r;
}; })(r94Queue);
// the queue: an ad set's videos together, under one line with what's made
function r121AdGroup(ql){
  const rows = [].slice.call(ql.querySelectorAll('.r94-q')), sets = {};
  rows.forEach(function(r){ const b = r.querySelector('[data-id]'), j = b && r94Job(b.getAttribute('data-id')); if(j && j.r121Ad && j.r121Ad.set){ (sets[j.r121Ad.set] = sets[j.r121Ad.set] || []).push(r); } });
  Object.keys(sets).forEach(function(k){
    const R = sets[k], all = r94S().jobs.filter(function(j){ return j.r121Ad && j.r121Ad.set===k && !j.drop; }), done = all.filter(function(j){ return arr(j.versions).length; }).length, j0 = r94Job(R[0].querySelector('[data-id]').getAttribute('data-id'));
    const hd = document.createElement('div'); hd.className = 'r121-sh'; hd.innerHTML = '<b>&#128227; Ad set</b><span>'+escapeHtml(r94CliName(j0))+'</span><span class="r91-sp"></span><em>'+done+' of '+all.length+' made</em>';
    ql.insertBefore(hd, R[0]); let at = hd; R.forEach(function(r){ r.classList.add('r121-in'); at.insertAdjacentElement('afterend', r); at = r; });
  });
}
// the "Ad" already made from that doc counts too (its hook and offer, by name, from what it says it did)
function r121AdOld(){
  try{
    if(!state.business || typeof r94S!=='function' || r107S().r121AdOld) return; const S = r94S();
    S.jobs.forEach(function(j){
      if(j.r121Ad || !j.r98Vid || !j.shootId || !arr(j.versions).length) return; const s = r90Find(j.shootId), v = s && s.guide && arr(s.guide.videos).find(function(x){ return x.id===j.r98Vid; }), P = r121AdParts(v); if(!P) return;
      const said = JSON.stringify(arr(j.versions).map(function(x){ return x.plan && x.plan.notes && x.plan.notes.asks; })).toLowerCase(), has = function(n){ return n && said.indexOf(String(n).toLowerCase()) >= 0; };
      const h = P.hooks.findIndex(has), o = P.offers.findIndex(function(f){ return has(f.n); }); if(h < 0 && o < 0) return;
      j.r121Ad = {set:'', vid:v.id, sid:s.id, h:h, o:o, c:-1, hn:h >= 0 ? P.hooks[h] : '', on:o >= 0 ? P.offers[o].n : '', cn:''};
    });
    r107S().r121AdOld = 1; persist('business');
  }catch(e){}
}
setTimeout(r121AdOld, 0);

// ================= 6) Make: the picked client's shoot docs only =================
function r121MkCli(){ const c = r94S().mk.clientId; return c && c!=='me' ? c : ''; }
if(typeof r98DocVideos==='function') r98DocVideos = (function(base){ return function(){ const L = base.apply(this, arguments), c = r121MkCli(); return c ? arr(L).filter(function(x){ return x.s && x.s.clientId===c; }) : L; }; })(r98DocVideos);
if(typeof r101PickSheet==='function') r101PickSheet = (function(base){ return function(){
  const c = r121MkCli(); if(!c) return base.apply(this, arguments);
  const keep = r90Shoots; r90Shoots = function(){ return keep.apply(this, arguments).filter(function(s){ return s.clientId===c; }); };
  let h; try{ h = base.apply(this, arguments); } finally { r90Shoots = keep; }
  return h.replace(/From a shoot doc/, function(){ return escapeHtml(r90CliName(c))+'’s shoot docs'; })+'<div class="as-f"><button class="btn btn-ghost" data-action="r121DocFile">Another file…</button></div>';
}; })(r101PickSheet);
ACTIONS.r121DocFile = function(){ addSheetClose('r101Pick'); ACTIONS.r95Att(null, null, 'doc|'+r94S().mk.id); };
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string') return h; const c = r121MkCli();
  const has = r90Shoots().some(function(s){ return s.guide && arr(s.guide.videos).length && (!c || s.clientId===c); });
  return has ? h.replace(/(<button class="r120-ch") data-action="r95Att" data-id="doc\|[^"]*"/, '$1 data-action="r101PickOpen"') : h;
}; })(r94MakeHtml);

// ================= 7) the AI editing card at the bottom of Today and Business =================
function r121Down(h){
  if(typeof h!=='string' || h.indexOf('r108-ed')<0) return h; const t = document.createElement('template'); t.innerHTML = h; const c = t.content.querySelector('.r108-ed'); if(!c) return h;
  c.remove(); let root = t.content; while(root.children.length===1 && root.firstElementChild.children.length > 1) root = root.firstElementChild;
  root.appendChild(c); c.classList.add('r121-low'); return t.innerHTML;
}
renderToday = (function(base){ return function(){ const h = base.apply(this, arguments); return ui.view==='today' ? r121Down(h) : h; }; })(renderToday);
renderBusiness = (function(base){ return function(){ const h = base.apply(this, arguments); return ui.view==='business' ? r121Down(h) : h; }; })(renderBusiness);

// ================= 8) Bring footage in: queued, Card A / B, checked; a sample and Finder =================
function r121Q(){ const S = r94S(); if(!Array.isArray(S.r121Q)) S.r121Q = []; return S.r121Q; }
function r121Done(){ const S = r94S(); if(!Array.isArray(S.r121Done)) S.r121Done = []; return S.r121Done; }
function r121Vid(p){ return /\.(mp4|mov|mxf|mts|m2ts|avi|m4v)$/i.test(String(p || '')); }
function r121CardKey(g){
  const p = String(g.files[0] && g.files[0].path || ''), root = (p.match(/^\/Volumes\/[^/]+/) || [''])[0] || p.slice(0, p.lastIndexOf('/'));
  let F = g.files; try{ Object.keys(R116.cards).forEach(function(k){ const C = R116.cards[k]; if(C && arr(C.dirs).some(function(d){ return p.indexOf(d)===0; })){ const all = []; arr(C.G).forEach(function(x){ arr(x.files).forEach(function(f){ all.push(f); }); }); if(all.length) F = all; } }); }catch(e){}
  const first = F.map(function(f){ return String(f.name || f.path.split('/').pop()); }).sort()[0] || '';
  return root+'|'+first;
}
r107Bring = function(G){
  G = arr(G).filter(function(g){ return g && g.cid && arr(g.files).length; }); if(!G.length) return Promise.resolve(false);
  const Q = r121Q();
  G.forEach(function(g){ const k = g.cid+'|'+g.day+'|'+g.files[0].path+'|'+g.files.length; if(Q.some(function(x){ return x.k===k; })) return;
    Q.push({k:k, cid:g.cid, day:g.day, sid:g.sid || '', card:r121CardKey(g), files:g.files.map(function(f){ return {path:f.path, size:f.size || 0, at:f.at || 0}; }), at:Date.now(), tries:0}); });
  persist('business'); try{ renderView(); }catch(e){} return r121RunQ();
};
if(typeof r116BringG==='function') r116BringG = async function(key, G){ if(!arr(G).length) return; ui.view = 'content'; ui.ctTab = 'footage'; const ok = await r107Bring(G); const C = R116.cards[key]; if(C) r107Look(C.dirs, true); return ok; };
async function r121Letter(A, cid, dir, day, card){
  const S = r94S(), M = S.r121Cards = S.r121Cards || {}, k = cid+'|'+day+'|'+card; if(M[k]) return M[k];
  let D = []; try{ const r = await A.ftDirs({root:dir+'/'+day}); D = arr(r && r.dirs); }catch(e){}
  const used = D.map(function(n){ const m = /^Card ([A-Z])$/.exec(n); return m ? m[1] : ''; }).concat(Object.keys(M).filter(function(x){ return x.indexOf(cid+'|'+day+'|')===0; }).map(function(x){ return M[x].slice(-1); }));
  let L = 'A'; while(used.indexOf(L) >= 0 && L < 'Z') L = String.fromCharCode(L.charCodeAt(0) + 1);
  M[k] = 'Card '+L; persist('business'); return M[k];
}
async function r121CopyOne(A, x){
  const cid = x.cid==='me' ? '' : x.cid; R107.imp = {label:r90CliName(cid)+' · '+fmtDateShort(x.day), i:0, n:0, bytes:0, total:0}; try{ renderView(); }catch(e){}
  if(!r103Kit(cid).dir) await r105Make([cid]); const dir = r103Kit(cid).dir; if(!dir) return {ok:false, error:'Couldn’t find or make the client’s folder.'};
  const day = (await A.ftDay({dir:dir, day:x.day})) || x.day, card = x.letter || (x.letter = await r121Letter(A, cid, dir, day, x.card)), to = dir+'/'+day+'/'+card;
  R107.imp.label += ' · '+card;
  const r = await A.dumpStart({dest:dir, folder:day+'/'+card, files:x.files.map(function(f){ return {path:f.path, sub:''}; })});
  let chk = null; try{ chk = A.dumpVerify ? await A.dumpVerify({dir:to, files:x.files}) : null; }catch(e){}
  return Object.assign({}, r || {ok:false}, {to:to, card:card, chk:chk, cid:cid});
}
function r121RunQ(){
  if(R121.run) return R121.run;
  R121.run = (async function(){
    const A = r107App(); if(!A || !A.dumpStart) return false; let ok = true; const scan = [];
    for(;;){
      const Q = r121Q(), x = Q.find(function(q){ return !q.wait; }); if(!x) break;
      let has = 1; try{ if(A.dumpHas) has = await A.dumpHas({paths:x.files.slice(0, 3).map(function(f){ return f.path; })}); }catch(e){}
      if(!has){ x.wait = 'card'; persist('business'); continue; }
      let r; try{ r = await r121CopyOne(A, x); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
      const D = r121Done();
      if(r.chk) D.unshift({id:uid(), at:Date.now(), cid:x.cid, day:x.day, card:r.card || '', to:r.to, src:r.chk.src, dst:r.chk.dst, missing:r.chk.missing, ok:!!r.chk.complete});
      if(D.length > 8) D.length = 8;
      if(r.ok && (!r.chk || r.chk.complete)){
        Q.splice(Q.indexOf(x), 1); const s = x.sid && r90Find(x.sid); if(s) s.footage = {dir:r.dir || r.to, n:x.files.length, at:Date.now()};
        scan.push({cid:r.cid, dir:r.dir || r.to, loose:false, sort:true});
      } else { ok = false; x.tries = (x.tries || 0) + 1; x.err = r.error || 'Not complete'; x.wait = /isn.t there|plugged in/i.test(x.err) ? 'drive' : x.tries >= 5 ? 'stop' : 'retry'; x.waitAt = Date.now(); }
      persist('business');
    }
    R107.imp = null;
    if(scan.length){ playPositive(); showToast(r121Q().length ? 'Copied and checked. The rest goes when its card is back.' : 'All copied and checked. Nothing on the card was touched.', {icon:'&#128190;', duration:6000}); try{ await r107Lib(true); }catch(e){} r107ScanAdd(scan); }
    return ok;
  })().finally(function(){ R121.run = null; R107.imp = null; try{ renderView(); }catch(e){} });
  return R121.run;
}
// what's waiting goes by itself: the card is back, the drive is back, or a minute after a hiccup
setInterval(function(){
  try{
    if(!state.business || R121.run || !r107App()) return; const Q = r121Q(); if(!Q.length) return; let n = 0;
    Q.forEach(function(x){ if(x.wait && x.wait!=='stop' && (x.wait!=='retry' || Date.now() - (x.waitAt || 0) > 60000)){ delete x.wait; n++; } });
    if(n) r121RunQ();
  }catch(e){}
}, 30000);
setTimeout(function(){ try{ if(r121Q().length) r121Q().forEach(function(x){ if(x.wait!=='stop') delete x.wait; }); r121RunQ(); }catch(e){} }, 20000);
ACTIONS.r121QGo = function(el, e, id){ const x = r121Q().find(function(q){ return q.k===decodeURIComponent(id); }); if(x){ delete x.wait; x.tries = 0; r121RunQ(); renderView(); } };
ACTIONS.r121QDrop = function(el, e, id){ const Q = r121Q(), i = Q.findIndex(function(q){ return q.k===decodeURIComponent(id); }); if(i >= 0){ Q.splice(i, 1); persist('business'); renderView(); } };
ACTIONS.r121DoneX = function(el, e, id){ const D = r121Done(), i = D.findIndex(function(d){ return d.id===id; }); if(i >= 0){ D.splice(i, 1); persist('business'); renderView(); } };
ACTIONS.r121Open = function(el, e, id){ const A = r107App(); if(A && A.edReveal) A.edReveal(decodeURIComponent(id)); };
ACTIONS.r121Pv = function(el, e, id){ r120Peek(decodeURIComponent(id), 0); };
function r121QHtml(){
  const Q = r121Q(), D = r121Done(); if(!Q.length && !D.length) return '';
  const q = Q.map(function(x){ const n = x.files.length, b = x.files.reduce(function(a, f){ return a + (f.size || 0); }, 0), busy = R107.imp && !x.wait && R121.run && Q.indexOf(x)===Q.findIndex(function(y){ return !y.wait; });
    const st = busy ? 'Copying' : x.wait==='card' ? 'Waiting for the card' : x.wait==='drive' ? 'Waiting for the drive' : x.wait==='stop' ? 'Stopped: '+(x.err || '') : x.wait==='retry' ? 'Trying again soon' : 'In line';
    return '<div class="r121-qr'+(x.wait==='stop' ? ' is-bad' : '')+'"><b>'+escapeHtml(r90CliName(x.cid==='me' ? '' : x.cid))+' · '+escapeHtml(fmtDateShort(x.day))+(x.letter ? ' · '+escapeHtml(x.letter) : '')+'</b><span>'+n+' file'+(n===1 ? '' : 's')+' · '+r121Sz(b)+'</span><span class="r91-sp"></span><em>'+escapeHtml(st)+'</em>'+(x.wait==='stop' ? '<button class="btn btn-sm" data-action="r121QGo" data-id="'+encodeURIComponent(x.k)+'">Try again</button>' : '')+(busy ? '' : '<button class="r121-x" data-action="r121QDrop" data-id="'+encodeURIComponent(x.k)+'" aria-label="Take it out">&times;</button>')+'</div>'; }).join('');
  const d = D.map(function(x){ return '<div class="r121-ck'+(x.ok ? ' is-ok' : ' is-bad')+'"><div class="r121-ckh"><b>'+(x.ok ? '&#10003; Complete' : '&#9888;&#65039; Not complete')+'</b><span>'+escapeHtml(r90CliName(x.cid==='me' ? '' : x.cid))+' · '+escapeHtml(fmtDateShort(x.day))+(x.card ? ' · '+escapeHtml(x.card) : '')+'</span><span class="r91-sp"></span><button class="r94-lnk" data-action="r121Open" data-id="'+encodeURIComponent(x.to)+'">Show in Finder</button><button class="r121-x" data-action="r121DoneX" data-id="'+x.id+'" aria-label="Hide">&times;</button></div>'+
    '<div class="r121-cg"><div><span>On the card</span><b>'+x.src.n+' file'+(x.src.n===1 ? '' : 's')+' · '+r121Sz(x.src.bytes)+'</b></div><i>&rarr;</i><div><span>In the folder</span><b>'+x.dst.n+' file'+(x.dst.n===1 ? '' : 's')+' · '+r121Sz(x.dst.bytes)+'</b></div></div>'+
    (x.ok ? '' : '<p class="r121-miss">'+arr(x.missing).length+' missing: '+escapeHtml(arr(x.missing).slice(0, 6).join(', '))+(arr(x.missing).length > 6 ? '…' : '')+'</p>')+'</div>'; }).join('');
  return '<div class="r121-fq">'+q+d+'</div>';
}
if(typeof r107Html==='function') r107Html = (function(base){ return function(){ const h = base.apply(this, arguments), x = r121QHtml(); if(typeof h!=='string' || !x) return h; const i = h.indexOf('<section'); return i < 0 ? x+h : h.slice(0, i)+x+h.slice(i); }; })(r107Html);
// each shoot on a card: a look at one clip, and Finder
if(typeof r116CardHtml==='function') r116CardHtml = (function(base){ return function(key){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r119Bring')<0) return h;
  const tpl = document.createElement('template'); tpl.innerHTML = h; let G = []; try{ G = r119Groups(key); }catch(e){}
  tpl.content.querySelectorAll('[data-action="r119Bring"]').forEach(function(b){
    const k = decodeURIComponent(b.getAttribute('data-id') || ''), g = G.find(function(x){ return x.k===k; }); if(!g) return;
    const V = g.files.filter(function(f){ return r121Vid(f.path); }), f = V[Math.floor(V.length/2)] || g.files[0]; if(!f) return;
    const queued = r121Q().some(function(q){ return q.k.indexOf(g.cid+'|'+g.day+'|'+g.files[0].path+'|')===0; });
    b.insertAdjacentHTML('beforebegin', (r121Vid(f.path) ? '<button class="r121-ib" data-action="r121Pv" data-id="'+encodeURIComponent(f.path)+'" title="Watch a clip" aria-label="Watch a clip"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></button>' : '')+'<button class="r121-ib" data-action="r121Open" data-id="'+encodeURIComponent(f.path)+'" title="Show in Finder" aria-label="Show in Finder"><svg viewBox="0 0 24 24"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg></button>');
    if(queued){ b.textContent = 'In line'; b.setAttribute('disabled', ''); }
  });
  return tpl.innerHTML;
}; })(r116CardHtml);

// ================= 9) the scan's B-roll, linked into one folder per client =================
async function r121Broll(cids){
  const A = r107App(); if(!A || !A.ftBroll) return; let made = 0, dir = '';
  for(const cid of cids){ const d = r103Kit(cid === 'me' ? '' : cid).dir; if(!d) continue; try{ const r = await A.ftBroll({dir:d}); if(r && r.ok){ made += r.made || 0; dir = r.dir; } }catch(e){} }
  if(made){ R121.broll = dir; showToast(made+' B-roll clip'+(made===1 ? '' : 's')+' added to “All B-roll”, sorted by what they show.', {icon:'&#127916;', duration:7000, actionLabel:'Show', actionAction:'r121BrollOpen'}); }
}
ACTIONS.r121BrollOpen = function(){ const A = r107App(); if(A && R121.broll) A.edReveal(R121.broll); };
if(typeof r107ScanRun==='function') r107ScanRun = (function(base){ return async function(){
  const cids = []; try{ arr(R107.scanQ).concat(R107.scan ? [R107.scan] : []).forEach(function(x){ const c = x.cid || 'me'; if(cids.indexOf(c) < 0) cids.push(c); }); }catch(e){}
  const r = await base.apply(this, arguments);
  if(!R107.scanQ.length && !R107.scan && cids.length) r121Broll(cids).catch(function(){});
  return r;
}; })(r107ScanRun);

// ================= his notes → the Check tab =================
if(typeof R108_LOG==='object') Object.assign(R108_LOG, {
  mxz9b367b50xh:['done', '4.52', 'Op picks crisp B-roll: the steady part, a short slowed bit, or stronger steadying, and drops anything that wobbles. In Review, “Mark this moment”, Script and Shots put a time, a line or a clip into your message.', 'Content:studio'],
  mxz9ct6qphxee:['done', '4.52', 'Studio has a client picker next to the video tabs: the tabs, Queue and Review show only that client.', 'Content:studio'],
  mxz9e1sswo52f:['done', '4.52', 'After a scan, every B-roll clip is linked into <client>/All B-roll, sorted by what it shows (Kitchens, Bathrooms, Crew at work…). Nothing is moved or copied.', 'Content:footage'],
  mxz9hkdhmshik:['done', '4.52', 'Ads made from a doc are an Ad set: together in Queue under one line with how many are made.', 'Content:studio'],
  mxz9iuooo1n52:['done', '4.52', 'Pick a doc’s ad in Make: tick the hooks, offers and CTAs, and Op makes one ad per hook × offer, one after another, without asking which is next. Made ones get a ✓.', 'Content:studio'],
  mxz9kh3pp2959:['done', '4.52', 'Answering Op’s question isn’t a new version: Op replies in a line when nothing needs to change.', 'Content:studio'],
  mxz9nay88n9b0:['done', '4.52', '“Not now” is gone: the reference row has an ×.', 'Content:studio'],
  mxz9u9nntufix:['done', '4.52', 'Make: with a client picked, only their shoot docs show.', 'Content:studio'],
  mxzbpe9k89h19:['done', '4.52', 'The AI editing card is at the bottom of Today and Business.', 'Today'],
  mxzbr8yjdd5lj:['done', '4.52', 'Bring footage in: each shoot has ▶ (watch a clip) and a Finder button.', 'Content:footage'],
  mxzbswn9yhlnn:['done', '4.52', 'Bring in as many cards as you like: they line up and copy one after another, and wait for a card that was pulled out.', 'Content:footage'],
  mxzbvxdmltnzm:['done', '4.52', 'Footage goes into Client → Date → Card A / Card B.', 'Content:footage'],
  mxzbyei1q9n1o:['done', '4.52', 'After each copy: files and size on the card vs in the folder, Complete or Not complete (with what’s missing).', 'Content:footage']
});
