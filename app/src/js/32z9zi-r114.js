// ============ ROUND 114 ============
// Andre: "look at operator app and make the editing as good as the 'AI Editing' project". Compared today's Op chat for
// "Why I'm on site every day" (v8 → v21) with the old project; they share one engine, so the gap is in cutting and checking.
// He picked what hurts most: bad cuts / leaked words, bad shot picks, not listening; and: several versions in one message
// = send every version.
// 1) Engine (mac/engine): every cut is checked against real pauses in 5 ms steps (RUN-IN / RUN-OUT, with the fix: nearest
//    pause or a clean copy of the word), the render warns about every leftover sound, qc lists them, the voice starts at
//    the exact in-time (no frame rounding), the grade can't silently drop, each render records its shots in order.
// 2) His notes for the video go to $OP_WORK/his-notes.md every turn (they survive the chat being summarised);
//    shots he turned down live in $OP_WORK/shots.md.
// 3) "$OP_ED" others: the client's other videos and their latest version folders (so a hook isn't reused).
// 4) One message can deliver several versions (each goes to Review); every delivery lists his asks and how each was done.

// ================= 2) his notes, on disk =================
function r114Notes(j){
  const n = r95Name(), V = arr(j.versions), out = [];
  out.push('# '+(j.title || 'This video')+' — everything '+n+' said, oldest first (the newest wins when they disagree)');
  out.push('Written by the app at the start of every turn. Version numbers = the version he was looking at.');
  if(j.brief) out.push('\nWhat he wants: '+j.brief);
  let k = 0;
  arr(j.chat).forEach(function(m){
    if(m.who!=='me' || !String(m.text || '').trim()) return;
    const seen = V.filter(function(v){ return (v.at || 0) < (m.at || 0); }).length; k++;
    out.push('\n## '+k+'. '+(seen ? 'after v'+V[seen-1].v : 'before v1')+(m.at ? ' · '+new Date(m.at).toLocaleString('en-US', {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}) : '')+'\n'+String(m.text).trim());
  });
  if(!k) out.push('\n(no notes yet)');
  out.push('\n---\nShots he turned down are in shots.md (you keep that file).');
  return out.join('\n')+'\n';
}
r111Out = (function(base){ return async function(j){
  const P = await base.apply(this, arguments);
  try{ const A = r109App(); if(A && A.edWriteEdit) await A.edWriteEdit({outDir:P.work, name:'his-notes.md', text:r114Notes(j)}); }catch(e){}
  return P;
}; })(r111Out);

// ================= the session's instructions =================
function r114Sys(){
  return '\n\n# Cuts, shots and notes (Round 114: what went wrong on "Why I’m on site every day")\n'+
    '- Clean cuts: his most repeated note is "you can hear what he said before". Every cut must sit in a real pause: run `opfx edges` and fix every RUN-IN / RUN-OUT (README "Clean cuts": move to the pause it lists, borrow the clean copy of the word it lists, or use another take). The render prints LEFTOVER SOUND and `opfx qc` lists leftover_sounds: both must be empty before you deliver. Speech recognition can’t hear a sliver of a word, so never say a cut is clean without those checks.\n'+
    '- His notes: $OP_WORK/his-notes.md has every note he gave on this video (the app rewrites it every turn). Read it at the start of every turn and before you deliver: nothing he asked for earlier may come undone.\n'+
    '- Shots: when he turns a shot down, add it to $OP_WORK/shots.md at once (clip, time, his words) and never use it again in this video. The opening follows README "The hook" (8+ candidates from every shoot, nothing from behind, nothing another video of this client uses: "$OP_ED" others \'{}\').\n'+
    '- Lines he didn’t script ("add more meat"): only ones that make the script’s point stronger. Name them in a bullet.\n'+
    '- deliver.json notes.asks: every request in his message and how this version does it. Check each in the render before you deliver.';
}
r111Sys = (function(base){ return function(j){
  return base.apply(this, arguments)
    .replace('- One message from him = one delivered version (deliver once per turn).', '- One message from him = one delivered version, unless he asks for several ("make two more versions", "work on it a couple more times"): then make, check and deliver each one (one deliver call each, every one better than the last; the app gives you the next folder after each delivery).')
    .replace('\n\n# The Algorithm', r114Sys()+'\n\n# The Algorithm');
}; })(r111Sys);
r111Next = (function(base){ return function(j, P){
  return base.apply(this, arguments).replace(/\)\s*$/, ' First read $OP_WORK/his-notes.md and shots.md. Before delivering: opfx edges clean, no LEFTOVER SOUND, notes.asks filled.)');
}; })(r111Next);

// ================= 3) + 4) the tools =================
r109Tool = (function(base){ return async function(q){
  q = q || {}; const name = String(q.tool || ''), a = q.args && typeof q.args==='object' ? q.args : {}, j = r94Job(q.job);
  if(!j || ['others', 'deliver'].indexOf(name) < 0) return base.apply(this, arguments);
  const A = r109App();
  if(name==='others'){
    const L = arr(r94S().jobs).filter(function(x){ return x.id!==j.id && x.clientId===j.clientId && !x.drop && arr(x.versions).length; }).map(function(x){
      const v = r94Ver(x); return {title:x.title || 'Untitled', status:x.status, versions:arr(x.versions).length, latest_video:v.video || '', latest_folder:v.dir || '', its_shots_file:v.video ? String(v.video).replace(/\/([^/]+)\.[^.\/]+$/, '/_$1.json') : ''};
    });
    return {text:L.length ? JSON.stringify(L, null, 1).slice(0, 30000)+'\n(Each _<name>.json lists "shots" in order with clip and time; older ones may not have it: then look at the first seconds with opfx sheet.)' : 'No other videos of this client have versions yet.'};
  }
  // deliver: asks are required once; several deliveries per turn are fine
  const C = R109.ctx[j.id] = R109.ctx[j.id] || {renders:0, steps:0, first:!arr(j.versions).length, j:j};
  const nt = a.notes || {};
  if(!arr(nt.asks).length && !C.r114Nag){ C.r114Nag = 1; return {text:'Not delivered yet: add notes.asks = every request in his message, each with how this version does it ([{"ask":"…","done":"…"}]), check each one in the render, then deliver again.'}; }
  if(C.done){ if((C.r114N || 1) >= 6) return {text:'That’s 6 versions this turn. Reply to him and stop.'}; C.done = false; }
  const r = await base.apply(this, arguments);
  if(!/^Delivered/.test(String(r && r.text || ''))) return r;
  C.r114N = (C.r114N || 0) + 1;
  const v = r94Ver(j);
  try{ if(v && v.plan && v.plan.notes) v.plan.notes.asks = arr(nt.asks).slice(0, 12).map(function(x){ return typeof x==='string' ? {ask:x, done:''} : {ask:String(x && x.ask || ''), done:String(x && x.done || '')}; }); persist('business'); }catch(e){}
  let next = '';
  try{
    const B = j.r111B || {}; const od = await A.edOutDir({dir:j.dir || (r103Kit(j.clientId).dir || ''), client:B.client || r94CliName(j), date:B.date || r94ShootDate(j), title:B.title || j.title || 'Edit', v:arr(j.versions).length + 1});
    if(od && od.ok) next = od.dir;
  }catch(e){}
  return {text:r.text.replace(/\.\s*Now reply.*$/, '.')+(next ? ' If his message asked for more than one version, make the next one now: render it into OP_OUT="'+next+'", check it, and deliver it too. Otherwise reply to him in the short style and stop.' : ' Now reply to him in the short style and stop.')};
}; })(r109Tool);
window.r109Tool = r109Tool;   // main.js calls it from outside the page's closure (Round 110 lesson)

