// ============ ROUND 89b (4.21.1) ============
// Op saying "I couldn't reach my brain". Usually it wasn't the key: a slow answer hit the 25-second cutoff, or
// Anthropic was busy for a moment, and Op gave up on the first try. Now:
//  - he waits longer (45 s, 75 s while searching) and quietly tries again (up to twice) when it's a blip
//    (too slow, busy/overloaded, a 5xx, no answer, the model he had picked is gone);
//  - when it really is the key or credit, you get a notification with a button straight to the key box;
//  - anything else gets a notification with "Check": it tests the helper and the key and tells you which one it is.

function r89bBlip(res){
  if(!res || res.ok || res.cancelled) return false;
  const em = String((res.j && res.j.error && (res.j.error.message || res.j.error.type)) || '');
  if(res.status===401 || /x-api-key|authentication|invalid api key|credit balance|billing|insufficient|not valid JSON|EOF while parsing/i.test(em)) return false;
  return !!(res.timedOut || res.status===0 || res.status===429 || res.status >= 500 || res.status===404 || /overloaded|rate limit|could not reach|took too long|timeout|timed out|not_found/i.test(em));
}
aiCall = (function(base){
  return async function(req){
    const own = !AI.r67Wait; if(own) AI.r67Wait = 45000;
    let res;
    try{
      res = await base.apply(this, arguments);
      for(let n = 0; n < 2 && r89bBlip(res) && !AI.cancelled; n++){
        const em = String((res.j && res.j.error && (res.j.error.message || res.j.error.type)) || '');
        if(/not_found|model/i.test(em) && res.status===404){ AI.model = null; AI.models = null; try{ const id = await aiPickModel(); if(id) req = Object.assign({}, req, {model:id}); }catch(e){} }
        await new Promise(function(r){ setTimeout(r, 1200 + n*1800); });
        if(AI.cancelled) break;
        res = await base.call(this, req);
      }
    } finally { if(own) AI.r67Wait = 0; }
    if(res && res.ok && state.profile.r89bBadAt){ delete state.profile.r89bBadAt; persist('profile'); }
    return res;
  };
})(aiCall);

aiErrLine = (function(base){
  return function(res){
    const line = base.apply(this, arguments);
    if(!res || res.cancelled || (typeof r70KeyBad==='function' && r70KeyBad(line))) return line;  // key/credit: R70 already notifies
    const em = String((res.j && res.j.error && res.j.error.message) || '');
    let out = line;
    if(res.timedOut || /took too long/i.test(em)) out = 'That took me too long, even after trying again. Ask me once more.';
    else if(/could not reach Anthropic/i.test(em)) out = 'I can’t reach Anthropic. Check the internet on this Mac.';
    else if(res.status===0 && !em) out = 'My helper on this Mac isn’t answering. Quit and reopen Operator.';
    try{
      const p = state.profile, now = Date.now();
      if(!p.r89bBadAt || now - p.r89bBadAt > 3600000){
        p.r89bBadAt = now; persist('profile');
        r66FeedAdd({cat:'other', icon:'&#129504;', title:'Op couldn’t reach his brain', sub:out, act:{a:'r89bOpCheck'}});
        showToast(out, {icon:'&#129504;', duration:12000, actionLabel:'Check', actionAction:'r89bOpCheck'});
        try{ notifBadge(); }catch(e){}
      }
    }catch(e){}
    return out;
  };
})(aiErrLine);

// "Check": is the helper up, and does Anthropic take the key?
ACTIONS.r89bOpCheck = async function(){
  showToast('Checking Op…', {icon:'&#129504;', duration:3000});
  let up = false; try{ up = (await opLauncherInfo()).up; }catch(e){}
  if(!up){ showToast('Operator’s helper isn’t running. Quit Operator (⌘Q) and open it again.', {icon:'&#9888;&#65039;', duration:14000}); return; }
  const r = await fetchWithin(WAKE_HELPER+'ai/models', 15000);
  if(!r){ showToast('Can’t reach Anthropic from this Mac. Check the internet.', {icon:'&#9888;&#65039;', duration:12000}); return; }
  if(r.status===401 || r.status===403){ AI.hasKey = false; showToast('The key isn’t working. Paste a new one.', {icon:'&#128273;', duration:14000, actionLabel:'Fix key', actionAction:'r70KeyFix'}); ACTIONS.r70KeyFix(); return; }
  if(!r.ok){ showToast('Anthropic answered with an error ('+r.status+'). It’s on their side; try again in a minute.', {icon:'&#9888;&#65039;', duration:12000}); return; }
  AI.model = null; AI.models = null; delete state.profile.r89bBadAt; persist('profile');
  showToast('Key works. Asking Op a test question…', {icon:'&#129504;', duration:4000});
};

// ============ 4.21.2: the "tool name" error ============
// Two of Op's tools had the same name (start_reset, since 4.18.0) and Anthropic turns the whole request down for that,
// whatever the key. Renamed the Reset one (rough_day_reset, in 32z99-r86.js), and from now on a request never goes out
// with a repeated tool name (the first one wins).
aiCall = (function(base){
  return function(req){
    if(req && Array.isArray(req.tools)){
      const seen = {}; const tools = req.tools.filter(function(t){ const n = t && t.name; if(!n) return true; if(seen[n]) return false; seen[n] = 1; return true; });
      if(tools.length!==req.tools.length) req = Object.assign({}, req, {tools:tools});
    }
    return base.call(this, req);
  };
})(aiCall);
// "Check" now asks Op a real one-word question with all his tools, so it catches what the key test can't, and shows
// Anthropic's own words if it fails.
ACTIONS.r89bOpCheck = (function(base){
  return async function(){
    await base.apply(this, arguments);
    if(state.profile.r89bBadAt) return;
    let id = null; try{ id = await aiPickModel(); }catch(e){}
    if(!id) return;
    const res = await aiCall({model:id, max_tokens:16, tools:OP_TOOLS, messages:[{role:'user', content:'Reply with the word ok.'}]});
    if(res && res.ok){ showToast('Op answered a test question. He’s working.', {icon:'&#9989;', duration:7000}); return; }
    const em = String((res && res.j && res.j.error && res.j.error.message) || 'no answer');
    showToast('Op’s test question failed: '+em.slice(0, 160), {icon:'&#9888;&#65039;', duration:16000});
  };
})(ACTIONS.r89bOpCheck);
