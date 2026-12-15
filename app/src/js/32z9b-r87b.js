// ===================== ROUND 87 (part 2): Reset =====================
// Reset takes over: the window goes full screen, every other screen turns into a slow, quiet sky, your calm music
// starts (set it in Settings → Reset). Then, one at a time: breathe; get it out; make sense of it; remember (your
// vision board and your why, and a line to tell yourself); one small thing. It all saves as one journal entry, and
// the line you wrote to yourself stays on Today for a few days. A Reset button lives on Today.

function r87C(){ const s = state.settings; if(!s.r87Reset || typeof s.r87Reset!=='object') s.r87Reset = {screens:true, breathe:true, vision:true}; return s.r87Reset; }
const R87_PROMPTS = ['What happened?', 'What’s actually bothering you?', 'What are you telling yourself right now?', 'What would you say to a friend who felt this?'];
const R87_STEPS = ['Breathe', 'Get it out', 'Make sense of it', 'Remember', 'One thing'];
function r87Why(){ const m = state.focus.motivations || {}; return {toward:arr(m.toward).map(function(x){ return x.text; }).filter(Boolean), away:arr(m.away).map(function(x){ return x.text; }).filter(Boolean)}; }

// ---------------- open / close ----------------
ACTIONS.r86Reset = function(){ r87CalmOpen(); };
function r87CalmOpen(){
  if(document.getElementById('r87Calm')) return;
  const C = r87C();
  ui.r87 = {step:C.breathe===false ? 1 : 0, write:'', way:'', ctrl:'', remind:'', t0:Date.now(), breaths:0};
  document.body.insertAdjacentHTML('beforeend', '<div id="r87Calm" class="r87c" role="dialog" aria-label="Reset">'+r87CalmFrame()+'</div>');
  document.body.classList.add('r87-calm-on');
  r87Stage();
  r86CalmPlay();
  try{ if(window.operatorApp && operatorApp.immersive) operatorApp.immersive(true); }catch(e){}
  try{ if(C.screens!==false && window.operatorApp && operatorApp.calmOpen){ const W = r87Why(); operatorApp.calmOpen({lines:['Breathe.'].concat(W.toward.slice(0, 4)).concat(['You’re allowed to start again.'])}); } }catch(e){}
  requestAnimationFrame(function(){ const el = document.getElementById('r87Calm'); if(el) el.classList.add('is-in'); try{ fitStaticBoards(el); }catch(e){} });
}
function r87CalmClose(finished){
  const el = document.getElementById('r87Calm'); if(!el) return;
  r87Save(finished);
  clearInterval(ui.r87Tick); clearTimeout(ui.r87Breath);
  el.classList.remove('is-in'); el.classList.add('is-out');
  setTimeout(function(){ el.remove(); document.body.classList.remove('r87-calm-on'); renderView(); }, 700);
  try{ if(window.operatorApp && operatorApp.immersive) operatorApp.immersive(false); }catch(e){}
  try{ if(window.operatorApp && operatorApp.calmClose) operatorApp.calmClose(); }catch(e){}
}
window.r87CalmExtClosed = function(){};
function r87Save(finished){
  const R = ui.r87; if(!R || R.saved) return;
  r87Read();
  const parts = [];
  if(R.write.trim()) parts.push(R.write.trim());
  if(R.way.trim()) parts.push('In my way: '+R.way.trim());
  if(R.ctrl.trim()) parts.push('In my control: '+R.ctrl.trim());
  if(R.remind.trim()) parts.push('Reminder to myself: '+R.remind.trim());
  if(parts.length){ state.journal.entries.unshift({id:uid(), date:todayStr(), timestamp:Date.now(), title:'Reset', text:parts.join('\n\n'), type:'freeform', mood:'', photos:[], r86Reset:true}); persist('journal'); }
  if(R.remind.trim()){ state.profile.r87Remind = {text:R.remind.trim().slice(0, 160), date:todayStr()}; }
  state.profile.r86Reset = todayStr(); persist('profile');
  R.saved = true;
}
document.addEventListener('keydown', function(e){
  if(!document.getElementById('r87Calm')) return;
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); r87CalmClose(false); }
}, true);

// ---------------- the frame and the steps ----------------
function r87CalmFrame(){
  const C = r87C(), m = r86Calm(), b = C.vision!==false && typeof masterVisionBoard==='function' ? masterVisionBoard() : null;
  return '<div class="r87c-bg"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div><div class="r87c-grain"></div>'+
    (b && b.elements && b.elements.length ? '<div class="r87c-vb">'+boardStaticHtml(b, 'r87c-board')+'</div>' : '')+
    '<div class="r87c-top"><span class="r87c-dots">'+R87_STEPS.map(function(s, i){ return '<i data-i="'+i+'" title="'+s+'"></i>'; }).join('')+'</span>'+
      '<button class="r87c-x" data-action="r87CalmX" aria-label="Close">&#10005;</button></div>'+
    '<div class="r87c-stage" id="r87Stage"></div>'+
    '<div class="r87c-mu">'+(m ? '<span>&#9835; '+escapeHtml(m.q)+'</span><button data-action="r87MuToggle" aria-label="Pause or play">&#10074;&#10074;</button>' : '<button data-action="r87MuSet">&#9835; Set your calm music</button>')+'</div>';
}
function r87Read(){ const R = ui.r87; if(!R) return; const g = function(id){ const x = document.getElementById(id); return x ? x.value : null; }; ['write', 'way', 'ctrl', 'remind'].forEach(function(k){ const v = g('r87_'+k); if(v!=null) R[k] = v; }); }
function r87Stage(){
  const R = ui.r87, el = document.getElementById('r87Stage'), root = document.getElementById('r87Calm'); if(!R || !el) return;
  clearInterval(ui.r87Tick); clearTimeout(ui.r87Breath);
  root.querySelectorAll('.r87c-dots i').forEach(function(d){ const i = Number(d.dataset.i); d.className = i < R.step ? 'is-done' : i===R.step ? 'is-on' : ''; });
  root.classList.toggle('is-remember', R.step===3);
  root.dataset.step = R.step;
  let h = '';
  if(R.step===0){
    h = '<div class="r87s r87s-breathe"><div class="r87-orb"><i></i><b id="r87BreathT">Breathe in</b></div><p class="r87-soft">Nothing to fix yet. Just this.</p><button class="r87-next" data-action="r87Next">I’m here &#8594;</button></div>';
  } else if(R.step===1){
    h = '<div class="r87s"><h2>Get it out.</h2><p class="r87-pr" id="r87Pr">'+R87_PROMPTS[0]+'</p><textarea class="r87-ta" id="r87_write" placeholder="Write it the way it is. Nobody reads this but you.">'+escapeHtml(R.write)+'</textarea>'+
      '<div class="r87-nav"><button class="r87-back" data-action="r87Back">Back</button><button class="r87-next" data-action="r87Next">Next &#8594;</button></div></div>';
  } else if(R.step===2){
    h = '<div class="r87s"><h2>Make sense of it.</h2><p class="r87-soft">Not working isn’t a flaw. It’s information.</p>'+
      '<label class="r87-q"><span>What’s actually in the way right now?</span><input id="r87_way" value="'+escapeHtml(R.way)+'" placeholder="Tired, a bad call, too many things at once…"></label>'+
      '<label class="r87-q"><span>What’s one thing in your control?</span><input id="r87_ctrl" value="'+escapeHtml(R.ctrl)+'" placeholder="Even something small"></label>'+
      '<div class="r87-nav"><button class="r87-back" data-action="r87Back">Back</button><button class="r87-next" data-action="r87Next">Next &#8594;</button></div></div>';
  } else if(R.step===3){
    const W = r87Why();
    const vb = r87C().vision!==false && typeof masterVisionBoard==='function' ? masterVisionBoard() : null;
    h = '<div class="r87s r87s-rem"><h2>Remember what it’s for.</h2>'+
      (vb && vb.elements && vb.elements.length ? '<div class="r87-vbc">'+boardStaticHtml(vb, 'r87-vbc-b')+'</div>' : '')+
      (W.toward.length ? '<div class="r87-why"><small>Going after</small>'+W.toward.slice(0, 5).map(function(t){ return '<span>'+escapeHtml(t)+'</span>'; }).join('')+'</div>' : '')+
      (W.away.length ? '<div class="r87-why is-away"><small>Leaving behind</small>'+W.away.slice(0, 4).map(function(t){ return '<span>'+escapeHtml(t)+'</span>'; }).join('')+'</div>' : '')+
      '<label class="r87-q"><span>Something to tell yourself</span><input id="r87_remind" value="'+escapeHtml(R.remind)+'" placeholder="One bad day doesn’t undo the work."></label>'+
      '<div class="r87-nav"><button class="r87-back" data-action="r87Back">Back</button><button class="r87-next" data-action="r87Next">Next &#8594;</button></div></div>';
  } else {
    const t = typeof r85NudgeTask==='function' ? r85NudgeTask() : null;
    h = '<div class="r87s r87s-one"><h2>One small thing.</h2><p class="r87-soft">Not the whole day. The first five minutes.</p>'+
      (t ? '<div class="r87-task">'+escapeHtml(t.title)+'</div>' : '')+
      '<div class="r87-nav r87-end">'+(t ? '<button class="r87-next" data-action="r87Go" data-id="'+t.id+'">Start 5 minutes</button>' : '')+'<button class="r87-back" data-action="r87Rest">Rest instead. Tomorrow’s yours.</button></div></div>';
  }
  el.innerHTML = h;
  el.classList.remove('is-anim'); void el.offsetWidth; el.classList.add('is-anim');
  if(R.step===3) requestAnimationFrame(function(){ try{ fitStaticBoards(el); }catch(e){} });
  if(R.step===0) r87BreathRun();
  if(R.step===1){ let i = 0; ui.r87Tick = setInterval(function(){ const p = document.getElementById('r87Pr'); if(!p){ clearInterval(ui.r87Tick); return; } i = (i + 1) % R87_PROMPTS.length; p.classList.add('is-fade'); setTimeout(function(){ p.textContent = R87_PROMPTS[i]; p.classList.remove('is-fade'); }, 600); }, 14000); }
  setTimeout(function(){ const f = el.querySelector('textarea, input'); if(f) f.focus(); }, 450);
}
// 4 in, 4 hold, 6 out; three rounds, then on to writing (or stay: "I'm here" moves on whenever you're ready)
function r87BreathRun(){
  const seq = [['Breathe in', 4000, 'in'], ['Hold', 4000, 'hold'], ['Let it go', 6000, 'out']]; let k = 0;
  const step = function(){
    const R = ui.r87, orb = document.querySelector('#r87Calm .r87-orb'), t = document.getElementById('r87BreathT'); if(!R || R.step!==0 || !orb) return;
    const s = seq[k % 3]; t.textContent = s[0]; orb.dataset.ph = s[2]; orb.style.setProperty('--d', s[1]+'ms');
    k++; if(k % 3===0) R.breaths++;
    ui.r87Breath = setTimeout(function(){ if(R.breaths >= 3 && k % 3===0){ ACTIONS.r87Next(); return; } step(); }, s[1]);
  };
  step();
}
ACTIONS.r87Next = function(){ r87Read(); ui.r87.step = Math.min(4, ui.r87.step + 1); r87Stage(); };
ACTIONS.r87Back = function(){ r87Read(); ui.r87.step = Math.max(0, ui.r87.step - 1); r87Stage(); };
ACTIONS.r87CalmX = function(){ r87CalmClose(false); };
ACTIONS.r87Rest = function(){ r87CalmClose(true); showToast('Rest. Tomorrow’s yours.', {icon:'&#127769;'}); };
ACTIONS.r87Go = function(el, e, id){ r87CalmClose(true); setTimeout(function(){ ACTIONS.r85NTask(null, null, id); }, 750); };
ACTIONS.r87MuToggle = function(el){ const playing = el.dataset.p!=='0'; el.dataset.p = playing ? '0' : '1'; el.innerHTML = playing ? '&#9654;' : '&#10074;&#10074;'; try{ musicApp(playing ? 'pause' : 'play'); }catch(e){} };
ACTIONS.r87MuSet = function(){ r87CalmClose(false); ui.view = 'settings'; ui.settingsTab = 'reset'; setTimeout(renderView, 760); };
// typing in Reset never reaches the app's shortcuts
['keydown', 'keyup'].forEach(function(t){ document.addEventListener(t, function(e){ const c = document.getElementById('r87Calm'); if(c && c.contains(e.target) && e.key!=='Escape') e.stopPropagation(); }, true); });

// ---------------- Settings → Reset ----------------
function r87SetHtml(){
  const C = r87C(), m = r86Calm(), k = ui.r87Kind || (m && m.k) || 'playlist';
  const sw = function(key, on, label){ return '<div class="r87-sr"><span>'+label+'</span><button class="r66-sw'+(on ? ' is-on' : '')+'" data-action="r87SetSw" data-id="'+key+'" aria-label="'+label+'"><i></i></button></div>'; };
  return '<div class="settings-section r87-set"><h3>&#127807; Reset</h3>'+
    '<div class="r87-sr is-col"><span>Calm music</span><div class="r87-sm">'+(m ? '<b>&#9835; '+escapeHtml(m.q)+'</b><small>Apple Music '+(m.k==='playlist' ? 'playlist' : 'song')+'</small><button class="btn btn-sm btn-ghost" data-action="r87SetPlay">Play</button><button class="btn btn-sm btn-ghost" data-action="r86CalmPick">Change</button>' :
      '<span class="seg-tabs seg-sm">'+[['playlist', 'Playlist'], ['song', 'Song']].map(function(x){ return '<button class="seg-tab'+(k===x[0] ? ' active' : '')+'" data-action="r87Kind" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</span>'+
      '<input class="input" id="r87SetQ" placeholder="'+(k==='playlist' ? 'A playlist in Apple Music (e.g. Peaceful Piano)' : 'A song in Apple Music')+'"><button class="btn btn-sm btn-primary" data-action="r87SetSave">Save</button>')+'</div></div>'+
    sw('screens', C.screens!==false, 'Cover all my screens')+sw('breathe', C.breathe!==false, 'Start with breathing')+sw('vision', C.vision!==false, 'Show my vision board')+
    '<div class="r87-sr"><span>Try it</span><button class="btn btn-sm" data-action="r86Reset">&#127807; Start a Reset</button></div>'+
  '</div>';
}
renderSettings = (function(base){
  return function(){
    const on = ui.settingsTab==='reset';
    if(on) ui.settingsTab = 'you';
    let h;
    try{ h = base.apply(this, arguments); } finally { if(on) ui.settingsTab = 'reset'; }
    const btn = '<button class="settings-nav-item'+(on ? ' active' : '')+'" data-action="settingsTab" data-tab="reset"><span style="margin-right:8px;">&#127807;</span>Reset</button>';
    if(h.indexOf('data-tab="reset"') < 0) h = h.replace(/(<button class="settings-nav-item[^"]*" data-action="settingsTab" data-tab="notif">[\s\S]*?<\/button>)/, function(m){ return m+btn; });
    if(!on) return h;
    h = h.replace(/<button class="settings-nav-item active" data-action="settingsTab" data-tab="you">/, '<button class="settings-nav-item" data-action="settingsTab" data-tab="you">');
    const cut = r60Cut(h, '<div class="settings-content'); if(!cut) return h;
    return h.replace(cut.html, function(){ return '<div class="settings-content tab-panel" data-key="settings-reset">'+r87SetHtml()+'</div>'; });
  };
})(renderSettings);
ACTIONS.r87Kind = function(el, e, k){ ui.r87Kind = k; playTick(); renderView(); };
ACTIONS.r87SetSave = function(){ const q = document.getElementById('r87SetQ'), v = q ? q.value.trim() : ''; if(!v){ if(q) q.focus(); return; } state.settings.r86Calm = appleMusicFromLink(v) || {type:'music', q:v, k:ui.r87Kind || 'playlist'}; persist('settings'); playTick(); renderView(); };
ACTIONS.r87SetPlay = function(){ r86CalmPlay(); };
ACTIONS.r87SetSw = function(el, e, k){ const C = r87C(); C[k] = C[k]===false; persist('settings'); playTick(); renderView(); };
ACTIONS.r86CalmPick = (function(base){ return function(){ state.settings.r86Calm = null; persist('settings'); if(ui.view==='settings') renderView(); else if(base) base.apply(this, arguments); }; })(ACTIONS.r86CalmPick);

// ---------------- Today: the Reset button (and the line you told yourself) ----------------
function r87TodayHtml(){
  const rough = typeof r86RoughToday==='function' && r86RoughToday() && state.profile.r86Reset!==todayStr();
  const R = state.profile.r87Remind, keep = R && R.text && R.date >= addDays(todayStr(), -3);
  return '<div class="r87-tp-w">'+(keep ? '<div class="r87-tr" title="You wrote this in a Reset">&#8220;'+escapeHtml(R.text)+'&#8221;</div>' : '')+
    '<button class="r87-tp'+(rough ? ' is-rough' : '')+'" data-action="r86Reset">&#127807; '+(rough ? 'Rough day? Reset' : 'Reset')+'</button></div>';
}
renderToday = (function(base){
  return function(){
    const h = base.apply(this, arguments);
    if(h.indexOf('r87-tp') >= 0) return h;
    const i = h.indexOf('<div class="th-wx'); if(i < 0) return h;
    const cut = r60Cut(h.slice(i), '<div class="th-wx'); if(!cut) return h;
    return h.replace(cut.html, function(m){ return m+r87TodayHtml(); });
  };
})(renderToday);
// the Today nudge for a rough day opens the new Reset too (it already calls r86Reset)
