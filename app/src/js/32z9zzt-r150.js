// ============================================================
// ROUND 150 (Dec 26, his birthday): "it's my birthday today. dec 26. Maybe you can add something like an animation for
//   my birthday, so i can feel a lil special. Phone and desktop app, maybe OP says something or plays a song for me."
// The app already dresses up on his birthday (bunting, balloons: Round 44). New: the first time he opens it that day,
// confetti falls, a card wishes him a happy birthday, Op says it out loud and his song plays. A cake button stays for
// the day to play it again. The phone does the same.
// ============================================================
const R150 = {ctx:null, t:null};
function r150Is(){ try{ return holMode()!=='off' && holToday()==='birthday'; }catch(e){ return false; } }
function r150Name(){ const n = String(state.profile.name || '').trim().split(/\s+/)[0]; return n && n!=='Operator' ? n : ''; }
function r150Head(){ const n = r150Name(); try{ if(n) return HOL.birthday.h(n); }catch(e){} return 'Happy birthday.'; }
function r150Line(){ return 'You built all of this. Today the team does the work, and you get the cake.'; }
// "Happy Birthday to You" on a music box (the tune is in the public domain)
const R150_F = {G4:392, A4:440, B4:493.88, C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99};
const R150_TUNE = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2], ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2], ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 1.7], ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
const R150_CH = {2:[130.81, 164.81, 196], 5:[98, 123.47, 146.83], 8:[98, 123.47, 146.83], 11:[130.81, 164.81, 196], 14:[130.81, 164.81, 196], 17:[87.31, 110, 130.81], 21:[130.81, 164.81, 196], 23:[98, 123.47, 146.83], 24:[130.81, 164.81, 196]};
function r150Song(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return 0; if(R150.ctx){ try{ R150.ctx.close(); }catch(e){} } const ac = R150.ctx = new AC(), out = ac.createGain(); out.gain.value = .2; out.connect(ac.destination);
    const beat = .5; let t = ac.currentTime + .12, n = 0;
    const tone = function(f, at, len, type, vol){ const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .015); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g); g.connect(out); o.start(at); o.stop(at + len + .05); };
    R150_TUNE.forEach(function(x, i){ const len = x[1]*beat; tone(R150_F[x[0]], t, Math.max(.35, len*1.5), 'triangle', .9); tone(R150_F[x[0]]*2, t, Math.max(.25, len), 'sine', .22);
      if(R150_CH[i]) R150_CH[i].forEach(function(f){ tone(f, t, beat*2.8, 'sine', .28); }); t += len; n++; });
    return n;
  }catch(e){ return 0; }
}
function r150Stop(){ if(R150.ctx){ try{ R150.ctx.close(); }catch(e){} R150.ctx = null; } }
function r150Confetti(){
  const old = document.getElementById('r150Fx'); if(old) old.remove(); const d = document.createElement('div'); d.id = 'r150Fx'; d.className = 'r150-fx'; d.setAttribute('aria-hidden', 'true');
  const C = ['#FF5A8A', '#FFC83D', '#7EE0FF', '#B5E06A', '#C58FFF', '#FFFFFF']; let h = '';
  for(let i = 0; i < 90; i++) h += '<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+C[i % C.length]+';animation-duration:'+(3.2 + Math.random()*3).toFixed(2)+'s;animation-delay:'+(Math.random()*2.2).toFixed(2)+'s;--r:'+Math.round(Math.random()*720 - 360)+'deg;--w:'+Math.round(6 + Math.random()*7)+'px;--sx:'+Math.round(Math.random()*160 - 80)+'px"></i>';
  d.innerHTML = h; document.body.appendChild(d); setTimeout(function(){ if(d.parentNode) d.remove(); }, 9000); return d;
}
function r150Close(){ const c = document.getElementById('r150Card'); if(c) c.remove(); r150Stop(); clearTimeout(R150.t); }
async function r150Party(quiet){
  r150Close(); r150Confetti();
  const c = document.createElement('div'); c.id = 'r150Card'; c.className = 'r150-card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Happy birthday');
  c.innerHTML = '<span class="r150-ck">&#127874;</span><h2>'+escapeHtml(r150Head())+'</h2><p>'+escapeHtml(r150Line())+'</p><div class="r150-bt"><button class="btn btn-primary btn-sm" data-action="r150Play">Play my song</button><button class="btn btn-sm btn-ghost" data-action="r150X">Close</button></div>';
  document.body.appendChild(c); R150.t = setTimeout(r150Close, 60000); if(quiet) return c;
  let said = false; try{ said = await Promise.race([opSay(r150Head()+' '+r150Line()), new Promise(function(r){ setTimeout(function(){ r(false); }, 12000); })]); }catch(e){}
  if(document.getElementById('r150Card')) r150Song(); return c;
}
ACTIONS.r150Play = function(){ r150Confetti(); r150Song(); };
ACTIONS.r150X = function(){ r150Close(); };
ACTIONS.r150Cake = function(){ r150Party(false); };
// the cake button stays for the day; the party starts by itself once (never during an automated run)
afterRenderHooks.push(function(){ try{
  const on = r150Is(); let b = document.getElementById('r150Cake'); if(!on){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.id = 'r150Cake'; b.className = 'r150-cake'; b.setAttribute('data-action', 'r150Cake'); b.setAttribute('aria-label', 'Happy birthday: play it again'); b.innerHTML = '&#127874;'; document.body.appendChild(b); }
  const k = 'r150:'+todayStr(); if(window.__op || (typeof navigator!=='undefined' && navigator.webdriver)) return; let seen = false; try{ seen = !!localStorage.getItem(k); }catch(e){} if(seen) return; try{ localStorage.setItem(k, '1'); }catch(e){} setTimeout(function(){ r150Party(false); }, 1800);
}catch(e){} });
r72PhoneCall = (function(base){ return function(name, a){ if(name==='bday') return {on:r150Is(), head:r150Head(), line:r150Line()}; return base.apply(this, arguments); }; })(r72PhoneCall);
window.r150Party = r150Party;
