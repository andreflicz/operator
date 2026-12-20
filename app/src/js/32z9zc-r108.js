// ============ ROUND 108 ============
// From App updates 12/20 3:21 PM to 4:04 PM, the 3:58 AM note (Op does everything), and the chat:
//  1) Op can do anything on the Mac: mac_task hands the job to Claude Code on the Mac (shell, files, apps, the web,
//     and his hands on the screen through res/op-hand). He asks first before deleting, sending, posting or paying.
//  2) Studio chats: Op (general threads, the full Op with every tool), New video, Videos. Op opens threads himself.
//  3) Make: no brief box (the New video chat is the brief), footage = a shoot day, Remakes as a number, no folder card.
//  4) The chat: no Song / Sound / Reference buttons (a paperclip for the shoot doc), no asking for a reference mid-edit.
//  5) A long shoot doc is broken down once and Op works from that (fewer tokens, more specific).
//  6) Rules from any chat wait for approval on the Algorithm tab.
//  7) Footage: icons instead of repeat buttons, "12 of 40 scanned", the scan notes stay visible per shoot.
//  8) Only B-roll is checked for sharpness and shake.
//  9) XP pop-ups only for big things.
// 10) App updates → Check: every note with what happened to it; Works / Still broken.
// 11) Content → Library: every video's stage (idea, recorded, edited, posted, not posting) and the idea history.
// 12) AI edits on the dashboards, and time spent AI editing.
// 13) Shooting in analytics on top of the week. 14) Inspiration logging. 15) Op's "no connection" when it was saved.
function r108End(h, i){ const re = /<\/?div\b[^>]*>/g; re.lastIndex = i; let d = 0, m; while((m = re.exec(h))){ d += m[0][1]==='/' ? -1 : 1; if(!d) return re.lastIndex; } return -1; }
function r108AfterHead(h, c){ const i = h.indexOf('<div class="view-header'), e = i >= 0 ? r108End(h, i) : -1; return e > 0 ? h.slice(0, e)+c+h.slice(e) : c+h; }
const R108 = {live:{}, cur:null, to:null, dg:{}, files:{}, kind:{}, kindDir:{}, task:null};
function r108App(){ return r94App(); }

// ================= 1) Op on the whole Mac =================
OP_TOOLS.push({name:'mac_task', description:'Do anything on his Mac: find, move, copy, rename and organize files and folders, open and use apps, change settings, look things up on the web, run scripts, and see the screen and click and type when an app has to be used by hand. Describe the whole job in plain words (with paths if you know them); an agent on the Mac does it and tells you what it did. It asks him itself before deleting, sending, posting or paying, so just do what he asks.', input_schema:{type:'object', properties:{task:{type:'string', description:'The job, in plain words'}, smart:{type:'boolean', description:'true for a hard, long job (a stronger, slower model)'}}, required:['task']}});
OP_TOOLS.push({name:'suggest_rule', description:'Send a rule for the video Algorithm (how his videos should be edited from now on) to the Algorithm tab, where he approves it or not.', input_schema:{type:'object', properties:{text:{type:'string'}, scope:{type:'string', description:'general, or a niche id'}}, required:['text']}});
OP_TOOLS.push({name:'video_chat', description:'Talk to the AI editor about one video: video "new" starts a new video (it gets its own thread under Videos and goes Make → Queue → Review), or a video id from the list to change one. Pass along exactly what he wants.', input_schema:{type:'object', properties:{video:{type:'string'}, message:{type:'string'}}, required:['video', 'message']}});
OP_TOOLS.push({name:'new_thread', description:'Open a new thread in the Studio’s Op chat for a separate topic. The rest of this conversation continues there.', input_schema:{type:'object', properties:{title:{type:'string', description:'2 to 4 words'}}, required:['title']}});
function r108Step(id, t){ const L = R108.live[id] = arr(R108.live[id]); if(t && L[L.length - 1]!==t){ L.push(t); if(L.length > 40) L.shift(); } r108LiveTick(id); }
function r108LiveTick(id){ const el = document.querySelector('[data-r108-live="'+id+'"]'); if(!el) return; const b = el.closest('.r94-msgs'), low = b && b.scrollHeight - b.scrollTop - b.clientHeight < 60; el.innerHTML = r108LiveHtml(id); if(low) b.scrollTop = b.scrollHeight; }
function r108LiveHtml(id){ const L = arr(R108.live[id]); return L.slice(-5, -1).map(function(x){ return '<p>&#10003; '+escapeHtml(x)+'</p>'; }).join('')+r101Load(L[L.length - 1] || 'Thinking'); }
(function(){ const A = r108App(); if(A && A.onOpTask) A.onOpTask(function(x){ const T = R108.task; if(!T || x.id!==T.id) return; if(x.step) r108Step(T.where, x.step); else if(x.say) r108Step(T.where, String(x.say).split('\n')[0].slice(0, 140)); if(T.where==='voice' && typeof opCaption==='function' && x.step) opCaption(x.step+'…'); }); })();
async function r108Task(task, smart){
  const A = r108App(); if(!A || !A.opTask) return 'That only works in the Operator app on the Mac.';
  if(R108.task) return 'Another Mac job is still running. Wait for it, or tell him.';
  const T = R108.task = {id:uid(), where:R108.cur ? R108.cur.id : 'voice'}; r108Step(T.where, 'Working on the Mac');
  const o = {id:T.id, task:String(task || ''), name:r95Name(), model:smart ? 'opus' : 'sonnet'};
  try{
    let r = await A.opTask(o);
    for(let n = 0; r && r.ask && n < 6; n++){
      const ok = await uiConfirm({title:'Op wants to', text:r.ask, ok:'Yes, do it', cancel:'No'});
      r8Ask(T.where, r.ask, ok); r = await A.opTask(Object.assign({}, o, {resume:r.session, task:ok ? 'Yes, go ahead.' : 'No, don’t do that. Stop there and say where things are.'}));
    }
    if(!r) return 'The Mac didn’t answer.';
    if(!r.ok) return 'It stopped: '+String(r.error || 'unknown').slice(0, 300)+(/permission|Accessibility|Screen Recording/i.test(r.error || r.text || '') ? ' (Settings → Op → Op’s hands)' : '');
    return String(r.text || 'Done.').slice(0, 3000);
  } finally { R108.task = null; }
}
function r8Ask(where, ask, ok){ r108Step(where, (ok ? 'He said yes: ' : 'He said no: ')+String(ask).slice(0, 100)); }
opRunTool = (function(base){
  return function(name, x){
    x = x || {};
    if(name==='mac_task') return r108Task(x.task, !!x.smart);
    if(name==='suggest_rule'){ const ok = r108PendAdd({text:x.text, scope:x.scope || 'general'}, R108.cur ? 'Op chat' : 'Op'); return ok ? 'Sent to the Algorithm tab for him to approve.' : 'Already there.'; }
    if(name==='video_chat') return r108Video(x.video, x.message);
    if(name==='new_thread') return r108NewThread(x.title);
    return base.apply(this, arguments);
  };
})(opRunTool);
// Settings → Op: his hands (Accessibility and Screen Recording)
function r108HandsHtml(){
  const A = r108App(); if(!A || !A.opHands) return ''; if(!R108.hands && !R108.handsAsk){ R108.handsAsk = 1; A.opHands({}).then(function(h){ R108.hands = h; R108.handsAsk = 0; renderView(); }); }
  const H = R108.hands || {}, row = function(k, l){ return '<div class="r108-hr"><span>'+l+'</span>'+(H[k] ? '<em class="is-ok">&#10003; On</em>' : '<button class="btn btn-sm" data-action="r108Hands" data-id="'+k+'">Turn on</button>')+'</div>'; };
  return '<div class="r108-hands"><div class="r108-ht">Op’s hands</div>'+row('access', 'Click and type')+row('screen', 'See the screen')+(H.cc===false ? '<div class="r98-none">Install Claude Code for Op to work on the Mac.</div>' : '')+'</div>';
}
ACTIONS.r108Hands = async function(el, e, id){ const A = r108App(); if(!A) return; R108.hands = await A.opHands({prompt:true, open:id==='screen' ? 'screen' : 'access'}); renderView(); setTimeout(function(){ R108.hands = null; renderView(); }, 15000); };
opSettingsHtml = (function(base){ return function(){ return base.apply(this, arguments)+r108HandsHtml(); }; })(opSettingsHtml);
// he said "it's not connected" and then it was saved: Op's tools always work from here
aiSystem = (function(base){ return function(){ return base.apply(this, arguments)+'\nYour tools are connected to the app and work from here: never say you have no connection or can’t save something; call the tool. You can do anything on his Mac with mac_task.'; }; })(aiSystem);
aiAsk = (function(base){
  return function(){
    const r = base.apply(this, arguments);
    Promise.resolve(r).then(function(){ setTimeout(function(){
      const last = AI.history[AI.history.length - 1], T = typeof R60!=='undefined' && R60.lastTurn; if(!last || last.role!=='assistant' || !T || !T.filed) return;
      if(/\b(no|not|n['’]t|can['’]?t|cannot|unable)\b[^.]{0,50}\b(connect|connection|access|able|save|upload|log|file|add)/i.test(String(last.content || ''))){ last.content = 'Saved to App updates.'; if(typeof opCaption==='function') opCaption('Saved to App updates.'); }
    }, 50); }).catch(function(){});
    return r;
  };
})(aiAsk);

// ================= 2) Studio chats: Op · New video · Videos =================
function r108Ths(){ const S = r94S(); S.r108Th = arr(S.r108Th); return S.r108Th; }
function r108Gen(j){ return !!j && (j.id==='main' || /^th/.test(String(j.id))); }
r94Job = (function(base){ return function(id){ if(/^th/.test(String(id))){ const t = r108Ths().find(function(x){ return x.id===id; }); if(t){ t.chat = arr(t.chat); return t; } } return base.apply(this, arguments); }; })(r94Job);
r107Thread = (function(base){ return function(){ if(ui.r107T && /^th/.test(ui.r107T)){ const t = r94Job(ui.r107T); if(t && t.status==='main') return t; } return base.apply(this, arguments); }; })(r107Thread);
function r108Vids(){ const L = r94S().jobs.filter(function(j){ return !j.drop; }), rank = function(j){ return r107Busy(j) || j.status==='waiting' || j.status==='failed' ? 0 : j.status==='review' ? 1 : 2; }; return L.slice().reverse().sort(function(a, b){ return rank(a) - rank(b); }).slice(0, 30); }
function r108Group(j){ return r108Gen(j) ? 'op' : j===r94S().mk ? 'new' : 'vid'; }
r107ChatPanel = function(){
  const S = r94S(), cur = r107Thread(), g = r108Group(cur), V = r108Vids(), nV = V.filter(function(j){ return j.status!=='done'; }).length;
  if(g==='op') ui.r108Op = cur.id; if(g==='vid') ui.r108Vid = cur.id;
  const chip = function(j, t){ const d = r107Dot(j); return '<button class="'+(j.id===cur.id ? 'is-on' : '')+'" data-action="r107T" data-id="'+j.id+'" title="'+escapeHtml(t)+'">'+(d ? '<i class="is-'+d+'"></i>' : '')+'<span>'+escapeHtml(t)+'</span></button>'; };
  const top = '<div class="r108-g">'+[['op', 'Op'], ['new', 'New video'], ['vid', 'Videos'+(nV ? ' <em>'+nV+'</em>' : '')]].map(function(x){ return '<button class="'+(g===x[0] ? 'is-on' : '')+'" data-action="r108G" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>';
  const sub = g==='op' ? '<div class="r107-th r108-sub">'+[r107Main()].concat(r108Ths().slice().reverse()).map(function(t){ return chip(t, t.title || 'Op').replace(/<\/button>$/, t.id!=='main' && t.id===cur.id ? '<em class="r108-x" data-action="r108ThDel" data-id="'+t.id+'" title="Delete this thread">&times;</em></button>' : '</button>'); }).join('')+'<button class="r108-plus" data-action="r108NewTh" title="New thread">+</button></div>'
    : g==='vid' ? '<div class="r107-th r108-sub">'+(V.length ? V.map(function(j){ return chip(j, j.title || 'Edit'); }).join('') : '<span class="r108-none">No videos yet</span>')+'</div>' : '';
  return '<section class="r94-c r101-opc r107-chat r108-chat">'+top+sub+r94ChatHtml(cur)+'</section>';
};
ACTIONS.r108G = function(el, e, id){
  const S = r94S(); let t = null;
  if(id==='op') t = r94Job(ui.r108Op) && r108Gen(r94Job(ui.r108Op)) ? ui.r108Op : 'main';
  else if(id==='new') t = S.mk.id;
  else { const V = r108Vids(); t = V.some(function(j){ return j.id===ui.r108Vid; }) ? ui.r108Vid : V[0] && V[0].id; }
  if(!t){ showToast('No videos yet.', {icon:'&#127916;'}); return; }
  ACTIONS.r107T(el, e, t); if(id==='new'){ ui.r94Seg = 'make'; renderView(); }
};
ACTIONS.r107T = (function(base){ return function(el, e, id){ const seg = ui.r94Seg, j = r94Job(id), r = base.apply(this, arguments); if(r108Gen(j)){ ui.r94Seg = seg; renderView(); } return r; }; })(ACTIONS.r107T);
ACTIONS.r108NewTh = function(){ const t = r94NewJob({id:'th'+uid(), status:'main', title:'New thread'}); r108Ths().push(t); persist('business'); ACTIONS.r107T(null, null, t.id); setTimeout(function(){ const i = document.getElementById('r94Say-'+t.id); if(i) i.focus(); }, 60); };
ACTIONS.r108ThDel = async function(el, e, id){ if(e && e.stopPropagation) e.stopPropagation(); const t = r94Job(id); if(t && arr(t.chat).length && !await uiConfirm({title:'Delete “'+(t.title || 'this thread')+'”?', ok:'Delete'})) return; const S = r94S(); S.r108Th = r108Ths().filter(function(t){ return t.id!==id; }); if(ui.r107T===id) ui.r107T = 'main'; persist('business'); renderView(); };

// ================= 3) the Op threads are the full Op =================
const R108_NAMES = {mac_task:'Working on the Mac', video_chat:'Talking to the editor', new_thread:'Opening a thread', suggest_rule:'Sending it to the Algorithm', remember:'Remembering', open_page:'Opening it', upload_footage:'Bringing the footage in', studio_status:'Checking the studio', open_on_mac:'Opening it'};
function r108Sys(j){
  const V = r108Vids().slice(0, 12).map(function(x){ return '- '+x.id+': '+(x.title || 'Edit')+' ('+r94CliName(x)+', '+x.status+(x.stage && r107Busy(x) ? ': '+x.stage : '')+')'; }).join('\n');
  return '\n\n# This chat\nYou’re in the Studio of the Operator app, in the Op chat, thread “'+(j.title || 'Op')+'”. It’s text, not voice: plain, short, no headings. You are the general AI and his editor, file manager and everything else. Do things, don’t describe them: '+
    'anything on the Mac (files, folders, apps, the web, the screen) → mac_task; a video → video_chat (video "new" starts one; it gets its own thread under Videos); a lasting rule for how videos are edited → suggest_rule (he approves it on the Algorithm tab). '+
    'When he starts something that has nothing to do with this thread, call new_thread first (2 to 4 word title) and carry on. Keep token use low: don’t repeat what’s already in the chat.\n\nVideos now:\n'+(V || '(none)')+r108Recent('');
}
async function r108Turn(j, text){
  if(R94.chat[j.id]) return {busy:true};
  r94Push(j, 'me', text); if(j.id!=='main' && j.title==='New thread') j.title = text.split(/\s+/).slice(0, 4).join(' ').slice(0, 28);
  R94.chat[j.id] = true; R108.live[j.id] = []; R108.cur = j; R108.to = null; R108.link = null; persist('business'); try{ renderView(); }catch(e){}
  let reply = '', link = null;
  try{
    const model = await aiPickModel(); if(!model) throw new Error('Op isn’t connected. Settings → Op.');
    const H = []; arr(j.chat).slice(-13, -1).forEach(function(m){ const role = m.who==='me' ? 'user' : 'assistant', c = String(m.text || '').slice(0, 1500); if(H.length && H[H.length - 1].role===role) H[H.length - 1].content += '\n'+c; else H.push({role:role, content:c}); });
    while(H.length && H[0].role!=='user') H.shift();
    const msgs = H.concat([{role:'user', content:text}]); if(msgs.length > 1 && msgs[msgs.length - 2].role==='user'){ const u = msgs.pop(); msgs[msgs.length - 1].content += '\n'+u.content; }
    for(let round = 0; round < 10; round++){
      const res = await aiCall({model:model, max_tokens:1500, system:aiSystem()+r108Sys(j), tools:OP_TOOLS, messages:msgs});
      if(!res || !res.ok) throw new Error(aiErrLine(res));
      const uses = arr(res.j.content).filter(function(c){ return c.type==='tool_use'; });
      if(res.j.stop_reason==='tool_use' && uses.length){
        msgs.push({role:'assistant', content:res.j.content});
        msgs.push({role:'user', content:await Promise.all(uses.map(async function(u){ r108Step(j.id, R108_NAMES[u.name] || u.name.replace(/_/g, ' ')); try{ const out = await Promise.resolve(opRunTool(u.name, u.input)); return {type:'tool_result', tool_use_id:u.id, content:String(out == null ? 'Done.' : out).slice(0, 6000)}; }catch(e){ return {type:'tool_result', tool_use_id:u.id, content:'Error: '+(e && e.message || e), is_error:true}; } }))});
        continue;
      }
      reply = aiText(res.j); break;
    }
  }catch(e){ reply = 'I couldn’t: '+String(e && e.message || e).slice(0, 200); }
  finally {
    const T = R108.to && r94Job(R108.to) || j; link = R108.link; R108.link = null; R108.cur = null; R108.to = null; R94.chat[j.id] = false; delete R108.live[j.id];
    r94Push(T, 'op', reply || 'Done.', link ? {to:link} : null); persist('business'); try{ renderView(); }catch(e){}
  }
  return {ok:true};
}
// a video, from the Op chat: the editor's own chat for it (its thread under Videos), with a link here
async function r108Video(video, message){
  const S = r94S(), was = S.mk, id = !video || video==='new' ? was.id : video, j = r94Job(id); if(!j || r108Gen(j)) return 'There’s no video '+video+'. Use one of the ids in the list, or "new".';
  const keep = {t:ui.r107T, s:ui.r94Seg}; await R108.chat0(id, String(message || '')); ui.r107T = keep.t; ui.r94Seg = keep.s;
  const k = j===was && S.mk!==was ? was : r94Job(id), m = arr(k && k.chat).filter(function(x){ return x.who==='op'; }).pop(); R108.link = k && k.id;
  return 'The editor ('+(k && k.title || 'the video')+', '+(k && k.status)+') said: '+(m ? m.text : 'nothing yet');
}
function r108NewThread(title){
  const j = R108.cur; if(!j) return 'Threads are only in the Studio chat.';
  const t = r94NewJob({id:'th'+uid(), status:'main', title:String(title || 'New thread').slice(0, 30)}), me = arr(j.chat).filter(function(m){ return m.who==='me'; }).pop();
  if(me) r94Push(t, 'me', me.text); r108Ths().push(t); r94Push(j, 'op', 'Moved to “'+t.title+'”.', {to:t.id}); R108.to = t.id; R108.live[t.id] = R108.live[j.id]; ui.r107T = t.id; persist('business'); try{ renderView(); }catch(e){}
  return 'Opened “'+t.title+'”. Your answer goes there.';
}
R108.chat0 = r94Chat;
r94Chat = (function(base){ return function(id, text){ const j = r94Job(id); if(r108Gen(j) && r108App()){ text = String(text || '').trim(); return text ? r108Turn(j, text) : null; } return base.apply(this, arguments); }; })(r94Chat);
r94ChatHtml = (function(base){
  return function(j){
    const tpl = document.createElement('template'); tpl.innerHTML = base.apply(this, arguments);
    const att = tpl.content.querySelector('.r95-att'); if(att) att.remove();
    const inp = tpl.content.querySelector('.r94-in'); if(inp && r108App() && !r108Gen(j)) inp.insertAdjacentHTML('afterbegin', '<button class="r108-pc" data-action="r95Att" data-id="doc|'+j.id+'" title="Attach a shoot doc">&#128206;</button>');
    const box = tpl.content.querySelector('.r94-msgs');
    if(box && r108Gen(j)){
      const M = box.querySelectorAll('.r94-m:not(.is-busy)'), L = arr(j.chat).slice(-30); L.forEach(function(m, i){ if(m.to && M[i] && !M[i].querySelector('.r107-to')){ const k = r94Job(m.to); if(k && !k.drop) M[i].insertAdjacentHTML('beforeend', '<button class="r107-to" data-action="r107Open" data-id="'+escapeHtml(m.to)+'">'+escapeHtml(k.title || 'Open it')+' &#8250;</button>'); } });
      const h = box.querySelector('.r94-hint'); if(h) h.textContent = j.id==='main' ? 'Anything: a video, your files, the Mac, a question.' : 'Ask Op anything.';
      if(R94.chat[j.id]){ const b = box.querySelector('.is-busy'); if(b) b.remove(); box.insertAdjacentHTML('beforeend', '<div class="r107-live" data-r108-live="'+j.id+'">'+r108LiveHtml(j.id)+'</div>'); }
    }
    return tpl.innerHTML;
  };
})(r94ChatHtml);
r94ChatSys = (function(base){ return function(){ return base.apply(this, arguments)+'\nOnce a video is being made or reviewed, don’t ask for a reference video, a song or sounds: work with what you have. Rules you propose wait on the Algorithm tab for him to approve.'; }; })(r94ChatSys);
r94JobBrief = (function(base){ return function(j){ const o = JSON.parse(base.apply(this, arguments)), R = r108Recent(j.clientId || ''); if(R) o.recent_videos = R.trim(); return JSON.stringify(o); }; })(r94JobBrief);

// ================= 4) Make =================
function r108Times(){ const x = r107S(); if(typeof x.times==='number') return x.times; return x.mode==='once' ? 0 : x.mode==='night' ? 13 : 1; }
r107Auto = function(m){ if(m==='night') return {until:r107Morning()}; const t = r108Times(); return t >= 13 ? {until:r107Morning()} : t > 0 ? {left:t} : null; };
r107ModeHtml = function(){ const t = r108Times(); return '<div class="r108-rm"><span>Remakes</span><button data-action="r108Rm" data-id="-1"'+(t <= 0 ? ' disabled' : '')+' aria-label="Fewer">&minus;</button><b>'+(t >= 13 ? 'All night' : t)+'</b><button data-action="r108Rm" data-id="1"'+(t >= 13 ? ' disabled' : '')+' aria-label="More">+</button></div>'; };
ACTIONS.r108Rm = function(el, e, id){ const x = r107S(); let t = r108Times() + Number(id); t = t > 10 && Number(id) > 0 ? 13 : t > 10 ? 10 : Math.max(0, t); x.times = t; x.mode = t===0 ? 'once' : t >= 13 ? 'night' : 'better'; persist('business'); playTick(); renderView(); };
function r108Foot(j){
  const L = arr(R107.lib), c = L.find(function(x){ return x.id===(j.clientId || ''); }), sh = c ? c.shoots : [], on = j.clips.filter(function(x){ return x.on; }).length;
  const has = sh.some(function(s){ return s.dir===j.dir; });
  const pick = !r105S().root ? '<div class="r98-none">Pick the folder with all your clients on Footage.</div>' : R107.lib===null ? r101Load('Looking through your folders') : c && !c.ok ? '<div class="r98-none">The drive isn’t plugged in.</div>' : !sh.length ? '<div class="r98-none">No shoot days for them yet. Bring the footage in on Footage.</div>'
    : '<select class="input" id="r108Day"><option value="">'+(j.dir && !has ? '&#128193; '+escapeHtml(j.dir.split('/').pop()) : 'Pick a shoot day…')+'</option>'+sh.map(function(s){ return '<option value="'+r107Key(s)+'"'+(has && s.dir===j.dir ? ' selected' : '')+'>'+escapeHtml(r107When(s))+' · '+s.n+' clip'+(s.n===1 ? '' : 's')+(s.noted >= s.n ? ' · ✓ scanned' : '')+'</option>'; }).join('')+'</select>';
  return pick+(j.clips.length ? '<div class="r108-cl"><span>'+on+' of '+j.clips.length+' clips</span><span class="r91-sp"></span><button class="r94-lnk" data-action="r108Clips">'+(ui.r108Clips ? 'Done' : 'Choose')+'</button><button class="r94-lnk" data-action="r107Clear">Clear</button></div>' : '');
}
ACTIONS.r108Clips = function(){ ui.r108Clips = !ui.r108Clips; renderView(); };
function r108DayGo(e){ const t = e.target; if(!t || t.id!=='r108Day' || !t.value || R108.dayGo===t.value) return; R108.dayGo = t.value; setTimeout(function(){ R108.dayGo = null; }, 1500); const j = r94S().mk; ACTIONS.r107Make(null, null, (j.clientId || '')+'|'+t.value); }
document.addEventListener('input', r108DayGo, true); document.addEventListener('change', r108DayGo, true);
r94MakeHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94S().mk; if(!r108App()) return h; r107Lib(); const tpl = document.createElement('template'); tpl.innerHTML = h;
  ['#r94Brief', '[data-action="r94RefPick"]', '[data-action="r94DocPick"]', '.r103-kit'].forEach(function(q){ const x = tpl.content.querySelector(q); if(x) x.remove(); }); const rf = tpl.content.querySelector('[data-action="r94RefDel"]'); if(rf && rf.closest('.r94-chip')) rf.closest('.r94-chip').remove();
  const f = tpl.content.querySelector('#r94Find'), sec = f && f.closest('section');
  if(sec){ const grid = sec.querySelector('.r94-clips'); sec.className = 'r94-c r108-foot'; sec.innerHTML = '<div class="r94-sh"><h3>Footage</h3><span class="r91-sp"></span><button class="r108-ic" data-action="r94Folder" title="Another folder">&#128193;</button></div>'+r108Foot(j)+(ui.r108Clips && grid ? grid.outerHTML : ''); }
  return tpl.innerHTML;
}; })(r94MakeHtml);
// the New video chat is the brief
ACTIONS.r94Make = (function(base){ return function(){ const j = r94S().mk; if(!String(j.brief || '').trim()){ const said = arr(j.chat).filter(function(m){ return m.who==='me'; }).map(function(m){ return m.text; }).join('\n'); if(said) j.brief = said.slice(0, 4000); } return base.apply(this, arguments); }; })(ACTIONS.r94Make);
// the header: one icon (with a dot when something needs setting up) instead of a row of buttons
r95ToolsHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), need = /is-todo/.test(h), m = h.match(/data-action="(\w+)"[^>]*>([^<]*)</); if(!need) return '<span class="r95-tls"></span>';
  return '<span class="r95-tls"><button class="r108-ic r108-dot" data-action="'+(m ? m[1] : 'r95Setup')+'" title="'+escapeHtml(m ? m[2] : 'Set up')+'">&#9881;&#65039;</button></span>';
}; })(r95ToolsHtml);

// ================= 5) a long shoot doc: broken down once =================
function r108DocKey(d){ const t = String(d.full || d.text || ''); let h = 0; for(let i = 0; i < t.length; i += 7) h = (h*31 + t.charCodeAt(i)) | 0; return d.name+'|'+t.length+'|'+h; }
async function r108Digest(j){
  const d = j.doc, S = r94S(), C = S.r108Dg = S.r108Dg && typeof S.r108Dg==='object' ? S.r108Dg : {}, k = r108DocKey(d); R108.dg[j.id] = 1;
  try{
    let dg = C[k];
    if(!dg){
      const ids = arr(await aiModels()), res = await aiCall({model:ids.indexOf('claude-sonnet-5-5') >= 0 ? 'claude-sonnet-5-5' : await aiPickModel(), max_tokens:4000, system:'You break shoot documents down for a video editor, so it never has to read the whole document again. Keep what an editor needs and drop the rest.', messages:[{role:'user', content:'The document “'+d.name+'”:\n\n'+String(d.text).slice(0, 80000)+'\n\nWrite the breakdown, plain text, no more than about 1500 words: the client, who it’s for and the offer in one or two lines; then for each video: its title, every script line word for word (in order, with any [Hook]/[Offer]/[Body]/[CTA] stages), the shots and B-roll it asks for, on-screen text, and edit notes. Then anything for every video (style, music, things to avoid).'}]});
      if(!res || !res.ok) return; dg = aiText(res.j).trim(); if(dg.length < 200) return; C[k] = dg; const K = Object.keys(C); if(K.length > 30) delete C[K[0]];
    }
    if(j.doc!==d) return; d.full = d.full || d.text; d.text = '[Op’s breakdown of this document. The full document: '+(d.path || d.name)+']\n'+dg; d.dg = 1; persist('business');
  }catch(e){} finally { delete R108.dg[j.id]; }
}
setInterval(function(){ if(!r108App() || typeof aiCall!=='function') return; const S = r94S(); [S.mk].concat(S.jobs.filter(function(j){ return j.status==='queued' || j.status==='draft'; })).forEach(function(j){ const d = j && j.doc; if(d && !d.dg && !d.pdf && String(d.text || '').length > 4000 && !R108.dg[j.id]) r108Digest(j); }); }, 4000);

// ================= 6) rules wait for approval =================
function r108Pend(){ const S = r93S(); S.r108P = arr(S.r108P); return S.r108P; }
function r108PendAdd(r, from, src){ const t = String(r.text || '').trim().slice(0, 600); if(!t) return false; if(r93S().rules.some(function(x){ return x.text===t; }) || r108Pend().some(function(x){ return x.text===t; })) return false; r108Pend().unshift({id:uid(), text:t, scope:r.scope || 'general', from:String(from || '').slice(0, 200), at:Date.now(), src:src || null}); persist('business'); return true; }
r106Save = function(r, from){ r108PendAdd(r, from); return false; }; // (so the chat keeps the rule as asked, with its own Add / Not that)
r94Push = (function(base){ return function(j, who, text, x){ const r = base.apply(this, arguments); if(x && x.rule){ const m = j.chat[j.chat.length - 1], p = r108Pend().find(function(q){ return q.text===String(m.rule.text).trim().slice(0, 600); }); if(p) p.src = {job:j.id, at:m.at}; } return r; }; })(r94Push);
function r108Src(p){ const s = p.src, j = s && s.job && r94Job(s.job), m = j && arr(j.chat).find(function(x){ return x.at===s.at && x.rule && String(x.rule.text).trim().slice(0, 600)===p.text; }); return m ? m.rule : null; }
function r108Live(){ const R = r93S().rules; return r108Pend().filter(function(p){ const m = r108Src(p); return !(m && (m.state==='ok' || m.state==='no')) && !R.some(function(x){ return x.text===p.text; }); }); }
ACTIONS.r108Ok = function(el, e, id){ const p = r108Pend().find(function(x){ return x.id===id; }); if(!p) return; const S = r93S(); if(!S.rules.some(function(x){ return x.text===p.text; })) S.rules.unshift({id:uid(), date:todayStr(), at:Date.now(), text:p.text, scope:p.scope, from:p.from}); const m = r108Src(p); if(m) m.state = 'ok'; S.r108P = r108Pend().filter(function(x){ return x!==p; }); persist('business'); playTick(); renderView(); };
ACTIONS.r108No = function(el, e, id){ const p = r108Pend().find(function(x){ return x.id===id; }); if(!p) return; const m = r108Src(p); if(m) m.state = 'no'; const S = r93S(); S.r108P = r108Pend().filter(function(x){ return x!==p; }); persist('business'); renderView(); };
r94AlgoHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), L = r108Live(); if(!L.length) return h;
  const box = '<section class="r94-c r108-ap"><div class="r94-sh"><h3>To approve</h3><span class="r94-opt">'+L.length+'</span></div>'+L.slice(0, 40).map(function(p){ return '<div class="r108-ar"><div><p>'+escapeHtml(p.text)+'</p><small>'+escapeHtml((p.scope==='general' ? 'Every video' : r93NicheName(p.scope))+(p.from ? ' · '+String(p.from).slice(0, 60) : ''))+'</small></div><button class="btn btn-ghost btn-sm" data-action="r108No" data-id="'+p.id+'">No</button><button class="btn btn-primary btn-sm" data-action="r108Ok" data-id="'+p.id+'">Add</button></div>'; }).join('')+'</section>';
  return h.replace(/(<div class="r94-algo[^"]*"><div class="r94-col">)/, function(m){ return m+box; });
}; })(r94AlgoHtml);
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments), n = r108App() ? r108Live().length : 0; return n ? h.replace(/(data-tab="algo">Algorithm)/, function(m){ return m+' <span class="r58-tn">'+n+'</span>'; }) : h; }; })(r95cHtml);

// ================= 7) Footage: icons, how much is scanned, the notes stay =================
r107Row = function(c, s){
  const b = R107.scan && R107.scan.dir===s.dir && !!R107.scan.loose===!!s.loose, q = R107.scanQ.some(function(x){ return x.dir===s.dir && !!x.loose===!!s.loose; }), all = s.noted >= s.n, sort = all && !s.loose && !s.all && s.broll > s.sorted, k = c.id+'|'+r107Key(s), open = ui.r108N && ui.r108N[k];
  const st = b ? '<div class="r107-pg"><u><i style="width:'+Math.round(100*R107.scan.n/Math.max(1, R107.scan.total))+'%"></i></u><small>'+R107.scan.n+' of '+R107.scan.total+'</small></div><button class="btn btn-ghost btn-sm" data-action="r107Stop">Stop</button>'
    : q ? '<em>In line</em>' : all ? (sort ? '<button class="btn btn-ghost btn-sm" data-action="r107Sort" data-id="'+k+'">Sort B-roll ('+(s.broll - s.sorted)+')</button>' : '') : '<button class="btn btn-ghost btn-sm" data-action="r107Scan" data-id="'+k+'">'+(s.noted ? 'Scan the other '+(s.n - s.noted) : 'Scan')+'</button>';
  const row = '<div class="r107-r'+(open ? ' is-open' : '')+'"><button class="r107-rn r108-rn" data-action="r108Notes" data-id="'+k+'"><b>'+escapeHtml(r107When(s))+(all ? ' <i class="r108-ok" title="Scanned">&#10003;</i>' : '')+'</b><span>'+s.n+' clip'+(s.n===1 ? '' : 's')+' · '+r107Sz(s.size)+(s.noted && !all ? ' · '+s.noted+' of '+s.n+' scanned' : '')+(s.noted ? ' · '+(open ? 'hide notes' : 'notes') : '')+'</span></button>'+st+'<button class="btn btn-sm" data-action="r107Make" data-id="'+k+'">Make a video</button></div>';
  if(!open) return row; const F = R108.files[k];
  return row+'<div class="r108-nl">'+(!F ? r101Load('Reading the notes') : !F.length ? '<div class="r98-none">No clips.</div>' : F.map(function(f){ const m = String(f.note || '').match(/^(Talking|B-roll|Other):\s*([\s\S]*)$/), kd = m ? m[1] : ''; return '<div class="r108-n"><b>'+escapeHtml(f.name)+'</b>'+(kd ? '<em class="is-'+kd.toLowerCase().replace(/[^a-z]/g, '')+'">'+kd+'</em>' : '<em>Not scanned</em>')+'<span>'+escapeHtml(m ? m[2] : f.note || '')+'</span></div>'; }).join(''))+'</div>';
};
ACTIONS.r108Notes = async function(el, e, id){ ui.r108N = ui.r108N || {}; ui.r108N[id] = !ui.r108N[id]; renderView(); if(!ui.r108N[id]) return; const x = r107Pick(id), A = r107App(); try{ R108.files[id] = arr(await A.ftFiles({dir:x.dir, loose:x.loose})); }catch(err){ R108.files[id] = []; } renderView(); };
r107Html = (function(base){ return function(){
  const h = base.apply(this, arguments), root = r105S().root;
  return h.replace(/<button class="btn btn-ghost btn-sm" data-action="r105Open" data-id="([^"]*)">Open folder<\/button>/g, '<button class="r108-ic" data-action="r105Open" data-id="$1" title="Open their folder">&#128193;</button>')
    .replace(/<button class="btn btn-ghost btn-sm" data-action="r105Root">[^<]*<\/button>/, function(){ return '<button class="r108-ic" data-action="r105Root" title="'+escapeHtml('Where all your clients are: '+(root || '')+'. Click to change.')+'">&#128193;</button>'; });
}; })(r107Html);
setInterval(function(){ if(!R107.scan) return; Object.keys(ui.r108N || {}).forEach(function(k){ if(ui.r108N[k] && r107Pick(k).dir===R107.scan.dir){ const A = r107App(); A.ftFiles({dir:R107.scan.dir, loose:R107.scan.loose}).then(function(F){ R108.files[k] = arr(F); if(ui.ctTab==='footage') renderView(); }).catch(function(){}); } }); }, 6000);

// ================= 8) only B-roll is checked for sharpness and shake =================
async function r108IsB(p){
  if(/(^|\/)b-?roll\//i.test(p)) return true; if(p in R108.kind) return R108.kind[p]==='broll';
  const d = p.slice(0, p.lastIndexOf('/')), A = r107App(); if(A && !R108.kindDir[d]){ R108.kindDir[d] = 1; try{ arr(await A.ftFiles({dir:d, loose:true})).forEach(function(f){ const m = String(f.note || '').match(/^(Talking|B-roll|Other):/); if(m) R108.kind[f.path] = m[1]==='B-roll' ? 'broll' : 'no'; }); }catch(e){} }
  return R108.kind[p] ? R108.kind[p]==='broll' : false;
}
r102Clip = (function(base){ return async function(j, c, say){
  const A = r94App(); if(!A || R102.logs[c.path] || await r108IsB(c.path)) return base.apply(this, arguments);
  const sc = A.edScores; A.edScores = async function(){ return {ok:true, rows:[]}; };
  try{ return await base.call(this, j, c, function(p, t){ if(!/^Checking sharpness/.test(String(t))) say(p, t); }); } finally { A.edScores = sc; }
}; })(r102Clip);

// ================= 9) XP: only the big ones =================
xpToast = (function(base){ return function(g, why){ if(Number(g) >= 10 || /task|level|streak/i.test(String(why || ''))) return base.apply(this, arguments); }; })(xpToast);

// ================= 11) Content → Library =================
const R108_ST = [['idea', 'Idea'], ['rec', 'Recorded'], ['edit', 'Edited'], ['posted', 'Posted'], ['skip', 'Not posting'], ['nolike', 'Client said no']];
function r108LibRows(){
  const out = [], seen = {}, J = r94S().jobs.filter(function(j){ return !j.drop; });
  r90Shoots().forEach(function(s){ arr(s.videos).forEach(function(v){
    const j = J.find(function(x){ return x.r98Vid===v.id || (x.shootId===s.id && x.title && v.title && r107Cx(x.title)===r107Cx(v.title)); }); if(j) seen[j.id] = 1;
    const auto = j && j.postedAt ? 'posted' : (j && (j.status==='done' || j.status==='review')) || v.edited ? 'edit' : v.rec ? 'rec' : 'idea';
    out.push({k:'v|'+s.id+'|'+v.id, title:v.title || 'Video', cid:s.clientId || '', date:s.date, st:v.r108St || auto, auto:!v.r108St, job:j && j.id, kind:v.kind});
  }); });
  J.forEach(function(j){ if(seen[j.id]) return; out.push({k:'j|'+j.id, title:j.title || 'Edit', cid:j.clientId || '', date:todayStr(new Date(j.at || Date.now())), st:j.r108St || (j.postedAt ? 'posted' : j.status==='done' || j.status==='review' ? 'edit' : 'rec'), auto:!j.r108St, job:j.id}); });
  return out.sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); });
}
function r108Recent(cid){ const L = r108LibRows().filter(function(r){ return !cid || r.cid===cid; }).filter(function(r){ return r.st!=='idea'; }).slice(0, 40); return L.length ? '\n\nVideos already made'+(cid ? ' for this client' : '')+' (don’t repeat these ideas): '+L.map(function(r){ return r.title+' ('+r.st+', '+r.date+')'; }).join('; ') : ''; }
function r108LibHtml(){
  const L = r108LibRows(), f = ui.r108LF || 'all', c = ui.r108LC || 'any', q = String(ui.r108LQ || '').toLowerCase();
  const pool = L.filter(function(r){ return (c==='any' || r.cid===c) && (!q || r.title.toLowerCase().indexOf(q) >= 0); }), n = {}; pool.forEach(function(r){ n[r.st] = (n[r.st] || 0) + 1; });
  const rows = pool.filter(function(r){ return f==='all' || r.st===f; });
  const cl = '<select class="input input-sm" id="r108LC"><option value="any">Every client</option>'+r94Clients().map(function(x){ return '<option value="'+x.id+'"'+(c===x.id ? ' selected' : '')+'>'+escapeHtml(x.business || x.name)+'</option>'; }).join('')+'<option value=""'+(c==='' ? ' selected' : '')+'>Me</option></select>';
  const chips = '<div class="r108-lf">'+[['all', 'All', pool.length]].concat(R108_ST.map(function(s){ return [s[0], s[1], n[s[0]] || 0]; })).map(function(x){ return '<button class="'+(f===x[0] ? 'is-on' : '')+'" data-action="r108LF" data-id="'+x[0]+'">'+x[1]+' <em>'+x[2]+'</em></button>'; }).join('')+'</div>';
  const sel = function(r){ return '<select class="input input-sm r108-ls is-'+r.st+'" data-r108-st="'+escapeHtml(r.k)+'">'+R108_ST.map(function(s){ return '<option value="'+s[0]+'"'+(r.st===s[0] ? ' selected' : '')+'>'+s[1]+'</option>'; }).join('')+'</select>'; };
  const list = rows.length ? rows.slice(0, 300).map(function(r){ return '<div class="r108-lr"><div><b>'+escapeHtml(r.title)+'</b><span>'+escapeHtml((r.cid ? r90CliName(r.cid) : 'Me')+' · '+fmtDateShort(r.date))+'</span></div>'+(r.job ? '<button class="r108-ic" data-action="r107Open" data-id="'+r.job+'" title="Open the edit">&#127916;</button>' : '')+sel(r)+'</div>'; }).join('') : '<div class="r94-hint">Nothing here.</div>';
  return '<div class="r108-lib"><div class="r108-lh">'+cl+'<input class="input input-sm" id="r108LQ" placeholder="Search every idea" value="'+escapeHtml(ui.r108LQ || '')+'"></div>'+chips+'<section class="r94-c r108-ll">'+list+'</section></div>';
}
ACTIONS.r108LF = function(el, e, id){ ui.r108LF = id; renderView(); };
document.addEventListener('change', function(e){
  const t = e.target; if(!t) return;
  if(t.id==='r108LC'){ ui.r108LC = t.value; renderView(); }
  const k = t.getAttribute && t.getAttribute('data-r108-st'); if(k){ const p = k.split('|'); if(p[0]==='v'){ const s = r90Find(p[1]), v = s && arr(s.videos).find(function(x){ return x.id===p[2]; }); if(v){ v.r108St = t.value; if(t.value==='edit' || t.value==='posted') v.edited = v.edited || Date.now(); persist('business'); } } else { const j = r94Job(p[1]); if(j){ j.r108St = t.value; persist('business'); } } renderView(); }
});
document.addEventListener('input', function(e){ if(e.target && e.target.id==='r108LQ'){ ui.r108LQ = e.target.value; clearTimeout(R108.lq); R108.lq = setTimeout(renderView, 200); } });
(function(){ const i = R95C_TABS.findIndex(function(x){ return x[0]==='post'; }); if(!R95C_TABS.some(function(x){ return x[0]==='lib'; })) R95C_TABS.splice(i + 1, 0, ['lib', 'Library']); })();
r95cHtml = (function(base){ return function(){ const h = base.apply(this, arguments); if(r95cTab()!=='lib') return h; return h.replace(/<div class="sub-pills r95c-sub">[\s\S]*$/, '').replace(/(<div class="tab-panel r95c-p" data-key="content-lib">)[\s\S]*$/, function(m, a){ return a+r108LibHtml()+'</div></div>'; }); }; })(r95cHtml);

// ================= 12) AI edits on the dashboards, and the time they take =================
function r108T(){ const S = r94S(); if(!S.r108T || typeof S.r108T!=='object') S.r108T = {}; return S.r108T; }
setInterval(function(){ const S = r94S && state && state.business ? r94S() : null; if(!S || !S.jobs.some(function(j){ return j.status==='planning' || j.status==='rendering'; })) return; const T = r108T(), d = todayStr(); T[d] = (T[d] || 0) + 15; if(!R108.tsave || Date.now() - R108.tsave > 120000){ R108.tsave = Date.now(); persist('business'); } }, 15000);
function r108Dur(s){ const m = Math.round((s || 0)/60); return m >= 60 ? Math.floor(m/60)+'h '+(m % 60 ? (m % 60)+'m' : '') : m+'m'; }
function r108Week(){ const T = r108T(); let s = 0; for(let i = 0; i < 7; i++) s += T[addDays(todayStr(), -i)] || 0; return s; }
function r108EditsHtml(){
  if(!state.business || !r94S) return ''; const S = r94S(), A = S.jobs.filter(function(j){ return !j.drop && (r107Busy(j) || j.status==='waiting' || j.status==='failed'); }), R = S.jobs.filter(function(j){ return !j.drop && j.status==='review'; }), t = r108T()[todayStr()] || 0;
  if(!A.length && !R.length && !t) return '';
  const row = function(j){ const p = j.status==='queued' ? 0 : Math.round((j.prog || 0)*100); return '<button class="r108-er" data-action="r107Open" data-id="'+j.id+'"><div><b>'+escapeHtml(j.title || 'Edit')+'</b><span>'+escapeHtml(r94CliName(j)+' · '+(j.status==='waiting' ? 'Has a question' : j.status==='failed' ? 'Stopped' : j.status==='queued' ? 'In line' : (j.stage || R94_STAGE[j.status] || '')))+'</span></div><u><i style="width:'+p+'%"></i></u><em>'+(j.status==='queued' ? '' : p+'%')+'</em></button>'; };
  return '<section class="card r108-ed"><div class="r108-eh"><b>AI edits</b><span>'+r108Dur(t)+' today · '+r108Dur(r108Week())+' this week</span><span class="r91-sp"></span>'+(R.length ? '<button class="btn btn-sm" data-action="r108ToRev">'+R.length+' to review</button>' : '')+'</div>'+A.map(row).join('')+(A.length ? '' : '<div class="r108-eq">Nothing editing right now.</div>')+'</section>';
}
ACTIONS.r108ToRev = function(){ ui.view = 'content'; ui.ctTab = 'studio'; ui.r94Seg = 'review'; ui.r107T = null; renderView(); };
renderToday = (function(base){ return function(){ const h = base.apply(this, arguments); if(ui.view!=='today' || typeof h!=='string') return h; const c = r108EditsHtml(); return c ? r108AfterHead(h, c) : h; }; })(renderToday);
renderBusiness = (function(base){ return function(){ const h = base.apply(this, arguments); if(ui.view!=='business' || typeof h!=='string') return h; const c = r108EditsHtml(); return c ? r108AfterHead(h, c) : h; }; })(renderBusiness);
setInterval(function(){ if(ui.view!=='today' && ui.view!=='business') return; const el = document.querySelector('.r108-ed'); if(!el) return; const t = document.createElement('template'); t.innerHTML = r108EditsHtml(); const n = t.content.firstChild; if(n && n.innerHTML!==el.innerHTML) el.innerHTML = n.innerHTML; }, 2000);
renderAnalyticsWeek = (function(base){ return function(off){ const h = base.apply(this, arguments), T = r108T(), D = weekDays(off || 0); let s = 0; D.forEach(function(d){ s += T[d] || 0; }); return s ? h+'<div class="r108-aw"><i></i>AI editing this week <b>'+r108Dur(s)+'</b></div>' : h; }; })(renderAnalyticsWeek);

// ================= 13) shooting: its own colour, on top of the week =================
(function(){ const i = TIME_TYPES.findIndex(function(t){ return t.id==='shooting'; }); if(i >= 0 && i < TIME_TYPES.length - 1){ const x = TIME_TYPES.splice(i, 1)[0]; TIME_TYPES.push(x); } })();
function r108ShootMin(d){ const T = []; r90Shoots().forEach(function(s){ arr(s.videos).forEach(function(v){ if(v.rec && todayStr(new Date(v.rec))===d) T.push(v.rec); }); }); if(!T.length) return 0; return Math.min(600, Math.round((Math.max.apply(null, T) - Math.min.apply(null, T))/60000) + 20); }
dayModeTotals = (function(base){ return function(d){ const t = base.apply(this, arguments), m = r108ShootMin(d); if(m > t.shooting){ t.total += m - t.shooting; t.shooting = m; } return t; }; })(dayModeTotals);

// ================= 14) Inspiration: log any day, by kind, without typing =================
inspHtml = (function(base){
  return function(){
    let h = base.apply(this, arguments); if(!ui.inspSheet) return h;
    const day = ui.r70InspWhen || todayStr(), tab = ui.r108IT || 'top', acts = inspActs(), hid = typeof inspHidden==='function' ? inspHidden() : [], L = inspStore().log;
    const used = {}; L.forEach(function(x){ used[x.act] = (used[x.act] || 0) + 1; });
    const cats = [['top', 'Yours']].concat(R70_INSP_ORDER.filter(function(g){ return g[0]!=='own' && acts.some(function(a){ return a.cat===g[0] && hid.indexOf(a.id) < 0; }); }));
    const pick = tab==='top' ? acts.filter(function(a){ return (used[a.id] || a.own) && hid.indexOf(a.id) < 0; }).sort(function(a, b){ return (used[b.id] || 0) - (used[a.id] || 0); }) : acts.filter(function(a){ return a.cat===tab && hid.indexOf(a.id) < 0; });
    const btn = function(a){ return '<button class="izs-a c-'+a.cat+'" data-action="inspLogFromSheet" data-id="'+a.id+'"><span>'+a.e+'</span>'+escapeHtml(a.label)+(a.own ? '<i class="r70-io-x" data-action="r70InspOwnDel" data-id="'+a.id+'" title="Remove">&#10005;</i>' : '')+'</button>'; };
    const days = [[todayStr(), 'Today'], [addDays(todayStr(), -1), 'Yesterday'], [addDays(todayStr(), -2), weekdayShort(addDays(todayStr(), -2))]];
    const when = '<div class="r108-iw">'+days.map(function(d){ return '<button class="'+(day===d[0] ? 'is-on' : '')+'" data-action="r108IDay" data-id="'+d[0]+'">'+d[1]+'</button>'; }).join('')+'<input type="date" id="r70InspWhen" max="'+todayStr()+'" value="'+escapeHtml(day)+'" class="'+(days.some(function(d){ return d[0]===day; }) ? '' : 'is-on')+'"></div>';
    const tabs = '<div class="r108-it">'+cats.map(function(c){ return '<button class="'+(tab===c[0] ? 'is-on' : '')+'" data-action="r108ITab" data-id="'+c[0]+'">'+c[1]+'</button>'; }).join('')+'</div>';
    const own = '<span class="r70-io"><input id="r70InspE" maxlength="4" placeholder="&#127775;" aria-label="Emoji"><input id="r70InspN" maxlength="40" placeholder="Add your own (piano, gym…)"><button data-action="r70InspOwnAdd">Add</button></span>';
    const logged = L.filter(function(x){ return x.date===day; }).slice(-8).reverse(), lg = logged.length ? '<div class="r108-il"><small>'+(day===todayStr() ? 'Today' : fmtDateShort(day))+'</small>'+logged.map(function(x){ const a = inspAct(x.act); return '<span>'+a.e+' '+escapeHtml(x.label || a.label)+'<button data-action="inspUndo" data-id="'+x.id+'" title="Remove">&#10005;</button></span>'; }).join('')+'</div>' : '';
    const body = '<div class="izs-h">What did you do?</div>'+when+tabs+'<div class="izs-grid r108-ig">'+(pick.length ? pick.map(btn).join('') : '<span class="r108-none">Log something once and it shows up here.</span>')+(tab==='top' ? own : '')+'</div>'+lg+'<div class="izs-more"><input class="input" id="inspMin" type="number" min="0" placeholder="Minutes"><input class="input" id="inspNote" placeholder="A note"></div>';
    const i = h.indexOf('<div class="insp-sheet">'), e = i >= 0 ? r108End(h, i) : -1; return e > 0 ? h.slice(0, i)+'<div class="insp-sheet r108-is">'+body+'</div>'+h.slice(e) : h;
  };
})(inspHtml);
ACTIONS.r108IDay = function(el, e, id){ ui.r70InspWhen = id; inspRender(); };
ACTIONS.r108ITab = function(el, e, id){ ui.r108IT = id; inspRender(); };
document.addEventListener('change', function(e){ if(e.target && e.target.id==='r70InspWhen' && document.querySelector('.r108-is')) inspRender(); });
ACTIONS.inspLogFromSheet = (function(base){ return function(){ const d = ui.r70InspWhen, r = base.apply(this, arguments); if(d && d!==todayStr()){ ui.r70InspWhen = d; ui.inspSheet = true; inspRender(); } return r; }; })(ACTIONS.inspLogFromSheet);
ACTIONS.inspLogSheet = (function(base){ return function(){ const r = base.apply(this, arguments); if(ui.inspSheet && !ui.r108IT){ const L = inspStore().log; ui.r108IT = L.length ? 'top' : 'mind'; } return r; }; })(ACTIONS.inspLogSheet);

// ================= 10) App updates → Check: every note, what happened to it, Works / Still broken =================
// [state, version, what was done]. done = built, part = some of it, no = not yet. Notes after the newest one listed
// here are "New" (not looked at yet); notes before the first one are older history.
const R108_LOG = {
  // id: [Done / Partly / Not yet, the version, what changed, where to look]
  mxtmz6f1g7pzb:['done', '4.24', 'NFC tags have “A journal entry in a section” (App updates is one) and client tags: shooting at a client, log a touch.', 'Settings:tags'],
  mxujz4le2q7vs:['done', '4.20', 'The ⌄ next to a name opens the touch menu; pick the day there to log a past touch.', 'Focus'],
  mxun3gi5texvj:['done', '4.30', 'Done on a video in Review sends it to Posting.', 'Content:studio'],
  mxun6e99d46dl:['done', '4.36', 'Review is the video and a chat with Op; what you teach goes to the Algorithm.', 'Content:studio'],
  mxur9guwvgnss:['done', '4.28', 'The + makes a routine; alarms are routines now.', 'Calendar'],
  mxurbnm3h92r3:['done', '4.31', 'Op edits through your Claude plan, not paid API calls.', 'Settings:op'],
  mxv53k4fdzq66:['done', '4.30', 'Shoot is laid out clearer.', 'Content:shoot'],
  mxv55ou597qvm:['done', '4.30', 'Teach it is a chat with Op.', 'Content:algo'],
  mxv59aw0ui9rr:['done', '4.30', 'A shoot can move to another client, take its doc off, or be deleted.', 'Content:shoot'],
  mxvljuukua01c:['done', '4.34', 'Footage: drop a card or folder, Op files it by client and day.', 'Content:footage'],
  mxvlys4laad08:['done', '4.34', 'The journal button works again.', 'Personal:journal'],
  mxvm358ok0nh5:['done', '4.34', 'Notes for the Algorithm, so it learns.', 'Content:algo'],
  mxvm358k4jghg:['done', '4.34', 'Video length is picked per video.', 'Content:studio'],
  mxvm5tvrwk28m:['part', '4.38', 'Op can do anything on the Mac now (files, apps, clicking and typing), asking before deleting, sending, posting or paying. Turn on his hands in Settings → Op. Phone voice uses the Mac’s voice.', 'Settings:op'],
  mxw5mz6vu4q7a:['done', '4.36', 'Ads: one video, many variations.', 'Content:studio'],
  mxw5pbusb9qwj:['done', '4.36', 'Videos on the left grouped by type.', 'Content:shoot'],
  mxw5shhyq3gjs:['done', '4.36', 'Phone: “just recorded” wording fixed.', ''],
  mxw5v59jxgnih:['done', '4.36', 'The random sound effects are gone.', ''],
  mxw618uqhdhld:['done', '4.36', 'Shoot doc + Clips card removed.', 'Content:studio'],
  mxw62rzxht0iv:['done', '4.36', 'Free stock opens in Chrome, no API key.', 'Content:assets'],
  mxw6ac6o49b6k:['done', '4.36', 'Going past your locked-in time does nothing.', 'Focus'],
  mxw6j2ul86p2r:['done', '4.36', 'Each client: B-roll, Assets, Logo, Finished.', 'Content:assets'],
  mxw77uo3c3qgh:['done', '4.36', 'Op links things in his replies.', 'Content:studio'],
  mxw7941hznxbk:['done', '4.36', 'Review is the video and a chat.', 'Content:studio'],
  mxw7atehi6a7c:['done', '4.37', 'Versions: go back to any one; deleted videos can come back.', 'Content:studio'],
  mxw8fe4jzutkm:['done', '4.37', 'A made video goes straight to Queue, then Review.', 'Content:studio'],
  mxw8fsmacc80n:['done', '4.37', 'Chats scroll in their own box.', 'Content:studio'],
  mxw8i9x32av6q:['done', '4.37', 'One chat, with threads.', 'Content:studio'],
  mxw8lqxo30k6j:['done', '4.37', 'One Content folder with every client in it.', 'Content:footage'],
  mxw8orhn1blcx:['done', '4.37', 'Deleted videos can be brought back.', 'Content:studio'],
  mxwak0es0ohj3:['done', '4.38', 'Phone: Content → Backlog (tick things off), and Now shows the AI edits.', ''],
  mxwakwrjn6w0m:['done', '4.38', 'Scanning happens once; a green ✓ on Footage when a day is scanned. Click a day for its notes.', 'Content:footage'],
  mxwal9sj2aq5a:['done', '4.38', 'XP pop-ups only for level ups, finished tasks and 10+ XP.', ''],
  mxwalmbha2sul:['done', '4.38', 'The folder buttons are a 📁 icon now.', 'Content:footage'],
  mxwbh2ukvw7s1:['done', '4.38', 'Logging: pick the day (yesterday works), tabs instead of a long list, your own things under Yours.', 'Inspiration'],
  mxwbifbcgsjps:['done', '4.38', 'Only B-roll is checked for sharpness and shake. Scanned files keep their notes on Footage.', 'Content:footage'],
  mxwbke6yfx428:['done', '4.38', 'No song / sound buttons in the chat, and Op doesn’t ask for references mid-edit.', 'Content:studio'],
  mxwbn0o4s6ty4:['done', '4.38', 'Chat: Op (does anything, with threads), New video, Videos. Remakes is a number. Footage is a shoot day.', 'Content:studio'],
  mxwbpycqvpe3p:['done', '4.38', 'No brief box: the New video chat is the brief. The 📎 takes a shoot doc, Op breaks it down once. Op opens threads. Rules wait for you on the Algorithm tab.', 'Content:studio'],
  mxwbs3vi3qr4q:['done', '4.38', 'Folder buttons are icons.', 'Content:footage'],
  mxwbvsr6yx7ei:['done', '4.38', 'Content → Library: every video’s stage per client; Op sees what’s been made when writing.', 'Content:lib'],
  mxwbw6sztk2zb:['done', '4.38', 'Op no longer says “no connection” after filing it.', ''],
  mxwc13p7zoh2u:['done', '4.38', 'Shooting shows on top of the week in its own colour, not as deep work.', 'Focus:week'],
  mxwc3nd18fm0r:['done', '4.38', 'AI edits card on Today and Business, with progress and time spent.', 'Today']
};
const R108_FROM = 1797637539000; // 12/18 6:45 PM, the first note listed above
function r108Rev(){ const s = state.settings; if(!s.r108Rev || typeof s.r108Rev!=='object') s.r108Rev = {}; return s.r108Rev; }
function r108UpSt(e){ const x = R108_LOG[e.id]; return x ? {st:x[0], v:x[1], what:x[2], go:x[3] || ''} : {st:(e.timestamp || 0) < R108_FROM ? 'old' : 'new'}; }
ACTIONS.r108UpGo = function(el, e, id){
  const p = String(id).split(':'), lab = p[0], sub = p[1];
  const b = Array.from(document.querySelectorAll('.sidebar *, nav *')).find(function(x){ return x.children.length <= 2 && (x.getAttribute('data-action') || x.onclick) && x.textContent.trim()===lab; });
  if(b) b.click(); else if(lab==='Settings'){ ui.view = 'settings'; } else ui.view = lab.toLowerCase();
  if(lab==='Content' && sub) ui.ctTab = sub; if(lab==='Personal' && sub) ui.personalTab = sub; if(lab==='Focus' && sub){ ui.focusTab = 'analytics'; ui.analyticsRange = sub; } if(lab==='Settings' && sub){ ui.view = 'settings'; ui.settingsTab = sub; }
  renderView(); try{ window.scrollTo(0, 0); }catch(x){}
};
function r108CheckHtml(){
  const L = state.journal.entries.filter(isUpdateEntry).sort(function(a, b){ return (b.timestamp || 0) - (a.timestamp || 0); }), R = r108Rev(), G = {check:[], todo:[], seen:[]}; let old = 0;
  L.forEach(function(e){ const x = r108UpSt(e); if(x.st==='old'){ old++; return; } (R[e.id] ? G.seen : x.st==='done' || x.st==='part' ? G.check : G.todo).push([e, x]); });
  const chip = function(x){ return x.st==='done' ? '<em class="is-done">Done'+(x.v ? ' · '+x.v : '')+'</em>' : x.st==='part' ? '<em class="is-part">Partly'+(x.v ? ' · '+x.v : '')+'</em>' : x.st==='no' ? '<em class="is-no">Not yet</em>' : '<em class="is-new">New</em>'; };
  const card = function(p){ const e = p[0], x = p[1], r = R[e.id], t = String(e.text || e.title || ''); return '<article class="r108-uc"><header><span>'+escapeHtml(fmtDateShort(e.date))+' · '+(e.timestamp ? fmtTimeShort(e.timestamp) : '')+'</span>'+chip(x)+'</header><p>'+escapeHtml(t.length > 320 ? t.slice(0, 320)+'…' : t)+'</p>'+(x.what ? '<div class="r108-uw">'+escapeHtml(x.what)+'</div>' : '')+
    (ui.r108Bad===e.id ? '<div class="r108-ub"><textarea class="input" id="r108BadT" rows="2" placeholder="What’s still wrong?"></textarea><button class="btn btn-ghost btn-sm" data-action="r108Bad" data-id="">Cancel</button><button class="btn btn-primary btn-sm" data-action="r108BadGo" data-id="'+e.id+'">Send</button></div>'
     : '<footer>'+(r ? '<b class="'+(r==='ok' ? 'is-ok' : 'is-bad')+'">'+(r==='ok' ? '&#10003; Works' : '&#10005; Still broken')+'</b><button class="r94-lnk" data-action="r108UpUndo" data-id="'+e.id+'">Undo</button>' : x.st==='done' || x.st==='part' ? (x.go ? '<button class="r94-lnk r108-go" data-action="r108UpGo" data-id="'+escapeHtml(x.go)+'">Go there</button>' : '')+'<button class="btn btn-ghost btn-sm" data-action="r108Bad" data-id="'+e.id+'">Still broken</button><button class="btn btn-sm" data-action="r108Ok2" data-id="'+e.id+'">Works</button>' : '')+'</footer>')+'</article>'; };
  const sec = function(k, t){ return G[k].length ? '<div class="kind-label">'+t+' <span>'+G[k].length+'</span></div>'+G[k].map(card).join('') : ''; };
  return '<div class="r108-up">'+(sec('check', 'To check')+sec('todo', 'Not done yet')+sec('seen', 'Checked') || '<div class="empty">Nothing to check.</div>')+(old ? '<div class="r108-uo">'+old+' older notes, from before 4.34</div>' : '')+'</div>';
}
renderUpdatesTab = (function(base){ return function(){
  const h = base.apply(this, arguments); if(h.indexOf('upd-bar') < 0) return h; const v = ui.r108Up || 'notes', n = state.journal.entries.filter(function(e){ return isUpdateEntry(e) && !r108Rev()[e.id] && ['done', 'part'].indexOf(r108UpSt(e).st) >= 0; }).length;
  const seg = '<div class="seg-tabs r108-us"><button class="seg-tab'+(v==='notes' ? ' active' : '')+'" data-action="r108UpV" data-id="notes">Notes</button><button class="seg-tab'+(v==='check' ? ' active' : '')+'" data-action="r108UpV" data-id="check">Check'+(n ? ' <em>'+n+'</em>' : '')+'</button></div>';
  return v==='check' ? seg+r108CheckHtml() : seg+h;
}; })(renderUpdatesTab);
ACTIONS.r108UpV = function(el, e, id){ ui.r108Up = id; renderView(); };
ACTIONS.r108Ok2 = function(el, e, id){ r108Rev()[id] = 'ok'; persist('settings'); playTick(); renderView(); };
ACTIONS.r108UpUndo = function(el, e, id){ delete r108Rev()[id]; persist('settings'); renderView(); };
ACTIONS.r108Bad = function(el, e, id){ ui.r108Bad = id || null; renderView(); setTimeout(function(){ const t = document.getElementById('r108BadT'); if(t) t.focus(); }, 40); };
ACTIONS.r108BadGo = function(el, e, id){
  const o = state.journal.entries.find(function(x){ return x.id===id; }), t = document.getElementById('r108BadT'), w = t ? t.value.trim() : ''; if(!o) return;
  const first = String(o.title || o.text || '').split('\n')[0].slice(0, 90), tag = updatesTypeId() || (typeof r57UpdateType==='function' ? r57UpdateType() : null);
  if(tag) state.journal.entries.push({id:uid(), date:todayStr(), timestamp:Date.now(), title:'Still broken: '+first, text:'Still broken (from my '+fmtDateShort(o.date)+' note: “'+first+'”)'+(w ? '\n\n'+w : ''), type:'freeform', mood:tag, pinned:false, photos:[], by:'me'});
  r108Rev()[id] = 'bad'; ui.r108Bad = null; persist('journal'); persist('settings'); showToast('Sent back to App updates.', {icon:'&#128736;&#65039;'}); renderView();
};

// ================= phone: the client backlog, and the AI edits =================
r72PhoneCall = (function(base){
  return function(name, a){
    a = a || {};
    try{
      if(name==='backlog') return mtActiveClients().map(function(c){
        const cy = dvwCycle(c), D = arr(c.deliverables).filter(function(d){ return d.recurring; }), today = todayStr();
        const t = function(x){ return {id:x.id, title:x.title, done:x.status==='done', late:x.status!=='done' && x.deadline && x.deadline < today, when:x.status==='done' ? 'Done' : x.deadline ? (x.deadline < today ? 'Overdue · ' : 'Due ')+fmtDateShort(x.deadline) : ''}; };
        const d = D.map(function(d){ return {name:dvwBaseName(d), of:dvwCycleCount(d, cy)+'/'+monthlyTargetFor(d)+' this cycle', t:dvwTasksFor(c, d, cy).map(t)}; });
        const ones = arr(c.deliverables).filter(function(d){ return !d.recurring && d.linkedTaskId; }).map(function(d){ return state.tasks.items.find(function(x){ return x.id===d.linkedTaskId; }); }).filter(function(x){ return x && x.status!=='done'; });
        if(ones.length) d.push({name:'One-offs', of:String(ones.length), t:ones.map(t)});
        return d.length ? {name:c.business || c.name, d:d} : null;
      }).filter(Boolean);
      if(name==='backlogDone'){ const id = String(a.id || ''); if(ACTIONS.dvwDone && state.tasks.items.some(function(t){ return t.id===id; })){ ACTIONS.dvwDone(null, null, id); return {ok:true}; } return {ok:false}; }
      if(name==='edits'){ const S = r94S(); return {time:r108Dur(r108T()[todayStr()] || 0)+' today', review:S.jobs.filter(function(j){ return !j.drop && j.status==='review'; }).length, jobs:S.jobs.filter(function(j){ return !j.drop && (r107Busy(j) || j.status==='waiting'); }).map(function(j){ return {title:j.title || 'Edit', stage:(j.status==='queued' ? 'In line' : j.status==='waiting' ? 'Has a question' : j.stage || '')+(r94CliName(j) ? ' · '+r94CliName(j) : ''), p:j.status==='queued' ? 0 : Math.round((j.prog || 0)*100)}; })}; }
    }catch(e){ return {ok:false, error:String(e && e.message || e)}; }
    return base.apply(this, arguments);
  };
})(r72PhoneCall);
