// ============ ROUND 136 (Dec 25, 2026) ============ the workers are one team
// He said: "The analyst should be looking at the content, seeing how it performs and working with the script writer. The
// script writer sends the doc to the editor and the script writer helps the editor make the videos. Then the editor sends
// the video to the Copy writer, and he'll make the copy for the video." / "Pretty much, they all work together."
//  1) How a posted video did (Post → Posted → Results, or tell Op): views, likes, comments, shares, saves, leads, worked or not.
//  2) Analyst: looks over each client's videos and their results when something changed, and hands the Script writer what
//     worked, what fell flat and where to go next (the "Their videos" study). Scripts for a client wait for that look.
//  3) Script writer: writes from it, leaves notes for the editor on every script, and checks the editor's cut against the script.
//  4) Editor → Copywriter: every video the editor finishes gets its copy written by the Copywriter (was "Caption writer").
const R136 = {src:{}};
const R136_F = [['views', 'Views'], ['likes', 'Likes'], ['comments', 'Comments'], ['shares', 'Shares'], ['saves', 'Saves'], ['leads', 'Leads']];
function r136S(){ const S = r94S(); if(!S.r136T0) S.r136T0 = Date.now(); return S; }
function r136R(j){ return j && j.r136 && typeof j.r136==='object' ? j.r136 : null; }
function r136Num(n){ n = Number(n) || 0; return n >= 1e6 ? (n/1e6).toFixed(1).replace(/\.0$/, '')+'M' : n >= 1000 ? (n/1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')+'K' : String(Math.round(n)); }
function r136In(v){ const m = /^\s*([\d.,]+)\s*([kKmM]?)/.exec(String(v == null ? '' : v)); if(!m) return 0; const n = parseFloat(m[2] ? m[1].replace(',', '.') : m[1].replace(/,/g, '')) || 0; return Math.max(0, Math.round(n*(/k/i.test(m[2]) ? 1000 : /m/i.test(m[2]) ? 1e6 : 1))); }
function r136Line(j){ const P = r136R(j); if(!P) return ''; const o = R136_F.filter(function(f){ return P[f[0]] > 0; }).map(function(f){ return r136Num(P[f[0]])+' '+f[1].toLowerCase(); }); if(P.rate) o.push(P.rate==='up' ? 'he says it worked' : 'he says it did not work'); return o.join(', '); }
function r136Set(j, o){
  const P = j.r136 = r136R(j) || {}; R136_F.forEach(function(f){ if(o[f[0]]!==undefined && o[f[0]]!==null && o[f[0]]!=='') P[f[0]] = r136In(o[f[0]]); }); if(o.rate!==undefined) P.rate = o.rate==='up' || o.rate==='down' ? o.rate : '';
  P.at = Date.now(); if(!R136_F.some(function(f){ return P[f[0]] > 0; }) && !P.rate) delete j.r136; persist('business'); return r136R(j);
}

// ---- 1) results: a sheet from the Posted rows, and Op can take them in the chat ----
function r136ResHtml(){
  const j = r94Job(ui.r136R), P = (j && (ui.r136D || r136R(j))) || {}; if(!j) return asHead('&#128202;', 'Results');
  return asHead('&#128202;', escapeHtml(j.title || 'Video'))+'<div class="r136-res"><div class="r136-g">'+R136_F.map(function(f){ return '<label><span>'+f[1]+'</span><input class="input" inputmode="numeric" data-r136="'+f[0]+'" value="'+(P[f[0]] ? escapeHtml(String(P[f[0]])) : '')+'" placeholder="0"></label>'; }).join('')+'</div>'+
    '<div class="r134-seg r93-ns r136-seg">'+[['up', 'It worked'], ['', 'Not sure'], ['down', 'It didn’t']].map(function(x){ return '<button class="'+((P.rate || '')===x[0] ? 'is-on' : '')+'" data-action="r136Rate" data-id="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>'+
    '<button class="btn btn-primary r136-save" data-action="r136Save">Save</button></div>';
}
function r136Read(){ const o = Object.assign({rate:''}, ui.r136D || {}); document.querySelectorAll('.r136-res [data-r136]').forEach(function(i){ o[i.getAttribute('data-r136')] = i.value.trim()==='' ? 0 : r136In(i.value); }); return o; }
ACTIONS.r136Res = function(el, e, id){ const j = r94Job(id); if(!j) return; ui.r136R = id; ui.r136D = Object.assign({rate:''}, r136R(j) || {}); addSheetOpen('r136Res', r136ResHtml); };
ACTIONS.r136Rate = function(el, e, id){ ui.r136D = r136Read(); ui.r136D.rate = id || ''; addSheetRefresh('r136Res'); };
ACTIONS.r136Save = function(){ const j = r94Job(ui.r136R); if(!j) return; const o = r136Read(); j.r136 = null; r136Set(j, o); ui.r136D = null; addSheetClose('r136Res'); playTick(); renderView(); };
r91ScheduleHtml = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r130Unpost') < 0) return h; const t = r124Tpl(h), now = Date.now();
  t.content.querySelectorAll('[data-action="r130Unpost"]').forEach(function(b){ const j = r94Job(b.getAttribute('data-id')); if(!j || !(j.postedAt <= now)) return; const P = r136R(j), main = P && (P.views ? r136Num(P.views)+' views' : P.leads ? r136Num(P.leads)+' leads' : P.likes ? r136Num(P.likes)+' likes' : '');
    b.insertAdjacentHTML('beforebegin', '<button class="btn btn-ghost btn-sm r136-rb'+(P ? ' is-set'+(P.rate ? ' is-'+P.rate : '') : '')+'" data-action="r136Res" data-id="'+j.id+'">'+(P ? escapeHtml(main || (P.rate==='up' ? 'Worked' : P.rate==='down' ? 'Didn’t work' : 'Results')) : 'Results')+'</button>'); });
  return t.innerHTML;
}; })(r91ScheduleHtml);
OP_TOOLS.push({name:'video_results', description:'Record how a posted video did (views, likes, comments, shares, saves, leads, and whether he says it worked). Use it when he tells you numbers or says a video did well or badly. The Analyst and the Script writer learn from it.', input_schema:{type:'object', properties:{video:{type:'string', description:'the video’s title'}, client:{type:'string'}, views:{type:'number'}, likes:{type:'number'}, comments:{type:'number'}, shares:{type:'number'}, saves:{type:'number'}, leads:{type:'number'}, worked:{type:'boolean'}}, required:['video']}});
if(typeof R108_NAMES==='object') Object.assign(R108_NAMES, {video_results:'Saving the results'});
opRunTool = (function(base){ return function(name, x){
  if(name!=='video_results') return base.apply(this, arguments); x = x || {};
  const want = String(x.video || '').trim().toLowerCase(), cid = x.client ? r131CidOf(x) : '', J = r94S().jobs.filter(function(j){ return !j.drop && r94Ver(j) && (!cid || j.clientId===cid); }); if(!want) return 'Which video?';
  const hit = J.filter(function(j){ return String(j.title || '').toLowerCase()===want; }), near = hit.length ? hit : J.filter(function(j){ return String(j.title || '').toLowerCase().indexOf(want) >= 0; });
  if(!near.length) return 'No video called that. Posted lately: '+(J.filter(function(j){ return j.postedAt; }).slice(-8).map(function(j){ return '“'+j.title+'”'; }).join(', ') || 'none')+'.';
  if(near.length > 1) return 'More than one matches: '+near.slice(0, 6).map(function(j){ return '“'+j.title+'” ('+r94CliName(j)+')'; }).join(', ')+'. Which one?';
  const j = near[0], o = {}; R136_F.forEach(function(f){ if(typeof x[f[0]]==='number') o[f[0]] = x[f[0]]; }); if(typeof x.worked==='boolean') o.rate = x.worked ? 'up' : 'down';
  r136Set(j, o); try{ renderView(); }catch(e){} return 'Saved for “'+j.title+'”: '+(r136Line(j) || 'nothing yet')+'.';
}; })(opRunTool);

// ---- 2) the Analyst's look (also what the "Their videos" tile runs) ----
async function r136LookPrompt(cid){
  const J = r134VidJobs(cid); if(!J.length) return null; const V = J.map(function(j){ return (r136R(j) || {}).views || 0; }).filter(Boolean).sort(function(a, b){ return a - b; }), mid = V.length >= 3 ? V[Math.floor(V.length/2)] : 0, parts = [];
  for(const j of J.slice(-40)){ const v = r94Ver(j), said = await r130Script(j), cap = String(r130Cap(j)).trim(), P = r136R(j), res = r136Line(j), vs = P && P.views && mid ? (P.views >= mid*1.5 ? ' (above their usual)' : P.views <= mid*0.6 ? ' (below their usual)' : '') : '';
    parts.push('### '+(j.title || 'Video')+' ('+Math.round((v.plan && v.plan.duration) || 0)+' sec, '+todayStr(new Date(j.doneAt || j.at || Date.now()))+(j.postedAt ? ', posted' : ', not posted')+')\n'+(res ? 'Results: '+res+vs+'\n' : '')+(said ? 'Said: '+said.slice(0, 900) : 'Nobody talks (music and pictures).')+(j.brief ? '\nMade to be: '+String(j.brief).slice(0, 300) : '')+(cap ? '\nCaption: '+cap.slice(0, 300).replace(/\n+/g, ' / ') : '')); }
  const src = parts.join('\n\n'), any = J.some(function(j){ return r136R(j); }); R136.src[cid] = {src:src, n:J.length, res:J.filter(function(j){ return r136R(j); }).length};
  return {max:1800, sys:'You are the analyst of a small content agency. You look over every video made for one client'+(any ? ', and how each one performed where results are given,' : '')+' and write what the script writer must know, so nothing is made twice and the next ones go somewhere new'+(any ? ' and build on what worked' : '')+'. Only from what is given; say nothing about performance where there are no results, and never guess a reason the results do not support.\n'+
      'Answer with JSON only: {"about":"one plain sentence on what has been made so far'+(any ? ' and how it is doing' : '')+'","topics":[{"name":"Themes covered","points":["…"]},{"name":"Hooks used","points":["the opening lines, verbatim"]},{"name":"Formats","points":["…"]},{"name":"Offers and asks used","points":["…"]},{"name":"What did well","points":["the video, its numbers, and what it did that the others did not"]},{"name":"What fell flat","points":["…"]}],"quotes":[],"angles":["an angle NOT made yet that fits this client, best bet first, with a few words on what it builds on"],"never":["what is overused and should rest"]}\nUp to 6 points per topic, 10 angles, 6 never. Leave a topic out when nothing is known.',
    user:'Client: '+r131Name(cid)+'\n'+(r131Brain(cid, 2500) ? 'What we know about them:\n'+r131Brain(cid, 2500)+'\n' : '')+'\nTheir '+J.length+' finished videos:\n\n'+src.slice(0, 120000)};
}
async function r136LookTake(cid, text){
  const st = r134Parse(text), K = R136.src[cid] || {src:'', n:r134VidJobs(cid).length, res:0}, L = r134Docs(cid); let d = L.find(function(x){ return x.kind==='videos'; }); if(!d){ d = {id:uid(), title:'Their videos', kind:'videos', src:'auto', at:Date.now(), on:true}; L.push(d); }
  d.study = st; d.studyAt = Date.now(); d.n = K.n; d.res = K.res; d.chars = K.src.length; delete d.err; persist('business'); if(K.src) try{ await r134Put(cid, d, K.src, ''); }catch(e){} return d;
}
r134Videos = async function(cid){
  if(R134.vid[cid]) return; const p = await r136LookPrompt(cid); if(!p){ showToast('No finished videos for '+r131Name(cid)+' yet.', {icon:'&#127916;'}); return; }
  R134.vid[cid] = 1; try{ renderView(); }catch(e){}
  try{ await r136LookTake(cid, await r134Ask(p.sys, p.user, p.max)); }catch(e){ showToast('Couldn’t look over the videos: '+r126Plain(e)+'.', {icon:'&#9888;&#65039;'}); }
  delete R134.vid[cid]; persist('business'); try{ renderView(); }catch(e){}
};
function r136Stale(cid){ const J = r134VidJobs(cid); if(!J.length) return false; const d = r134Docs(cid).find(function(x){ return x.kind==='videos'; }); return !(d && d.study && d.n===J.length && (d.res || 0)===J.filter(function(j){ return r136R(j); }).length && !J.some(function(j){ return (r136R(j) || {}).at > (d.studyAt || 0); })); }
function r136Found(cid, re){ const d = r134Docs(cid).find(function(x){ return x.kind==='videos' && x.on!==false; }), t = d && d.study && arr(d.study.topics).find(function(x){ return re.test(x.name); }); return t ? t.points : []; }

// ---- 3) the Script writer checks the editor's cut against the script ----
function r136Script(j){ try{ const s = j.shootId && r90Find(j.shootId), v = s && s.guide && arr(s.guide.videos).find(function(x){ return x.id===j.r98Vid; }); return v && arr(v.script).length >= 2 ? v : null; }catch(e){ return null; } }
async function r136ChkPrompt(j, v){
  const sc = r136Script(j), said = sc && await r130Script(j); if(!sc || !said) return null;
  return {max:500, sys:'You are the script writer of a small content agency. The editor cut a video from your script. Compare what is said in the cut with the script and your edit notes. Small rewording, a changed order and trimmed filler are fine; what matters is the hook, the lines that carry the idea, and the ask at the end.\nAnswer with JSON only: {"ok":true or false,"missing":["a script line that matters and is not in the cut, verbatim"],"note":"one or two short plain lines to the editor on what to fix; empty when it follows the script"}',
    user:'Script “'+(sc.title || j.title || 'Video')+'”:\n'+sc.script.join('\n').slice(0, 4000)+(sc.notes ? '\n\nEdit notes: '+String(sc.notes).slice(0, 600) : '')+'\n\nWhat the cut (v'+v.v+') says:\n'+said.slice(0, 4000)};
}
function r136ChkTake(j, vN, text){
  let J = null; try{ J = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }catch(e){} if(!J || typeof J!=='object') throw new Error('no answer to read');
  const v = arr(j.versions).find(function(x){ return x.v===vN; }); if(!v) return null;
  v.r136Chk = {ok:J.ok!==false && !arr(J.missing).length, missing:arr(J.missing).map(function(s){ return String(s || '').trim().slice(0, 240); }).filter(Boolean).slice(0, 6), note:String(J.note || '').trim().slice(0, 400), at:Date.now()}; persist('business'); return v.r136Chk;
}
function r136ChkText(c){ return 'From the script writer: '+(c.note || 'the cut leaves out lines that matter.')+(c.missing.length ? '\nMissing from the cut:\n'+c.missing.map(function(m){ return '- “'+m+'”'; }).join('\n') : '')+'\nPut these back and keep everything else.'; }
ACTIONS.r136ChkSend = function(el, e, id){ const j = r94Job(id), v = j && r121RevV(j), c = v && v.r136Chk; if(!c) return; c.sent = Date.now(); persist('business'); try{ r94Chat(j.id, r136ChkText(c)); }catch(x){} renderView(); };
ACTIONS.r136ChkX = function(el, e, id){ const j = r94Job(id), v = j && r121RevV(j); if(v && v.r136Chk){ v.r136Chk.hide = 1; persist('business'); renderView(); } };
r94ReviewHtml = (function(base){ return function(){
  const h = base.apply(this, arguments), j = r94Job(ui.r94Rev), v = j && r121RevV(j), c = v && v.r136Chk; if(typeof h!=='string' || !c || c.ok || c.sent || c.hide) return h;
  const t = r124Tpl(h), at = t.content.querySelector('.r94-rv .r121-mk') || t.content.querySelector('.r94-rv .r94-ra'); if(!at) return h;
  at.insertAdjacentHTML('beforebegin', '<div class="r136-chk"><div class="r136-ct"><b>Script writer</b><span class="r91-sp"></span><button class="btn btn-sm" data-action="r136ChkSend" data-id="'+j.id+'">Send to the editor</button><button class="r121-x" data-action="r136ChkX" data-id="'+j.id+'" aria-label="Dismiss">&#215;</button></div>'+
    (c.note ? '<p>'+escapeHtml(c.note)+'</p>' : '')+(c.missing.length ? '<ul>'+c.missing.map(function(m){ return '<li>'+escapeHtml(m)+'</li>'; }).join('')+'</ul>' : '')+'</div>');
  return t.innerHTML;
}; })(r94ReviewHtml);

// ---- the jobs, in the order the team works ----
(function(){ const by = {}; R132_W.forEach(function(w){ by[w[0]] = w; }); if(by.caps) by.caps[1] = 'Copywriter'; const L = ['review', 'scripts', 'edit', 'caps'].map(function(k){ return by[k]; }).filter(Boolean); if(L.length===R132_W.length){ R132_W.length = 0; L.forEach(function(w){ R132_W.push(w); }); }
  if(typeof R133_K==='object') R133_K.forEach(function(k){ if(k[0]==='caps') k[1] = 'Copy'; }); })();
r133Does = (function(base){ return function(by, kind){ return base.call(this, by, kind==='look' ? 'review' : kind==='check' ? 'scripts' : kind); }; })(r133Does);
function r136CapWant(j){ const S = r136S(), v = r94Ver(j), P = j.r130 || {}; return !!v && typeof P.cap!=='string' && (v.at || 0) > S.r136T0; }
r132Plan = (function(base){ return function(){
  const W = r132S(), S = r136S(); W.q = W.q.filter(function(q){ return q.st==='run' || !((q.kind==='look' && !W.on.review) || (q.kind==='check' && !W.on.scripts)); });
  // (scripts for a client wait for the Analyst's look at that client)
  const hold = {}; if(W.on.review && W.on.scripts) r94Clients().forEach(function(c){ if(r136Stale(c.id) && Date.now() - (W.did['look:'+c.id] || 0) > 20*3600000){ hold[c.id] = W.did['scr:'+c.id]; W.did['scr:'+c.id] = Date.now(); } });
  base.apply(this, arguments); Object.keys(hold).forEach(function(id){ if(hold[id]===undefined) delete W.did['scr:'+id]; else W.did['scr:'+id] = hold[id]; });
  const have = {}; W.q.forEach(function(q){ have[q.key] = 1; }); const add = function(o, first){ if(have[o.key] || W.q.length >= 12) return; have[o.key] = 1; const q = Object.assign({id:uid(), st:'wait', at:Date.now(), tries:0}, o); if(first) W.q.splice(W.q.findIndex(function(x){ return x.st==='wait'; }) < 0 ? W.q.length : W.q.findIndex(function(x){ return x.st==='wait'; }), 0, q); else W.q.push(q); };
  if(W.on.review) r94Clients().forEach(function(c){ const k = 'look:'+c.id; if(r136Stale(c.id) && Date.now() - (W.did[k] || 0) > 20*3600000) add({kind:'look', key:k, ref:c.id, label:'Look over '+r126CliLabel(c)+(/s$/i.test(r126CliLabel(c)) ? '’' : '’s')+' videos'}, true); });
  if(W.on.scripts) r94S().jobs.filter(function(j){ const v = !j.drop && j.status==='review' && r94Ver(j); return v && !v.r136Chk && v.srt && r136Script(j) && !W.did['chk:'+j.id+':'+v.v]; }).slice(0, 2).forEach(function(j){ const v = r94Ver(j); add({kind:'check', key:'chk:'+j.id+':'+v.v, ref:j.id, v:v.v, label:'Check “'+(j.title || 'Video')+'” against its script'}); });
  // (the editor hands every new video to the Copywriter: finished ones first, then the ones waiting for his review)
  if(W.on.caps) r94S().jobs.filter(function(j){ return !j.drop && !j.postedAt && (j.status==='done' || j.status==='review') && r94Ver(j) && (r136CapWant(j) || (j.status==='review' && !String(r130Cap(j)).trim())) && (W.did['cap:'+j.id] || 0) < 2; }).sort(function(a, b){ return (a.status==='done' ? 0 : 1) - (b.status==='done' ? 0 : 1); }).slice(0, 3).forEach(function(j){ add({kind:'cap', key:'cap:'+j.id, ref:j.id, label:'Copy for “'+(j.title || 'Video')+'”'}); });
  W.q.forEach(function(q){ if(q.kind==='cap' && /^Caption for /.test(q.label)) q.label = q.label.replace(/^Caption for /, 'Copy for '); });
}; })(r132Plan);
r132Prompt = (function(base){ return async function(q){
  if(q.kind==='look') return r136LookPrompt(q.ref);
  if(q.kind==='check'){ const j = r94Job(q.ref), v = j && arr(j.versions).find(function(x){ return x.v===q.v; }); return j && v && j.status==='review' ? r136ChkPrompt(j, v) : null; }
  const p = await base.apply(this, arguments); if(!p) return p;
  if(q.kind==='scripts'){ const up = r136Found(q.ref, /did well|worked/i), dn = r136Found(q.ref, /fell flat|did ?n.t/i);
    p.sys = p.sys.replace('"notes":"edit notes"', '"notes":"to the editor: the first shot for the hook, the pace, where B-roll covers the talking, the words to put on screen, the feel of the music, how it ends"');
    if(up.length || dn.length) p.user = p.user.replace(/\nWrite (\d+) new scripts\./, function(m){ return '\nFrom the analyst (how their videos did):'+(up.length ? '\nWorked: '+up.join(' · ') : '')+(dn.length ? '\nFell flat: '+dn.join(' · ') : '')+'\nBuild most of the new ones on what worked, and say in “goal” what each builds on.\n'+m; }); }
  if(q.kind==='cap'){ const j = r94Job(q.ref), sc = j && r136Script(j), up = j ? r136Found(j.clientId, /did well|worked/i) : []; if(sc && sc.goal) p.user += '\n\nThe script’s goal: '+String(sc.goal).slice(0, 300); if(up.length) p.user += '\n\nWhat has worked for this client (from the analyst): '+up.slice(0, 3).join(' · '); }
  return p;
}; })(r132Prompt);
r132Apply = (function(base){ return function(q, text, by){
  const W = r132S();
  if(q.kind==='look'){ text = String(text || '').trim(); r134Parse(text); r136LookTake(q.ref, text).then(function(){ try{ renderView(); }catch(e){} }).catch(function(){}); W.did[q.key] = Date.now(); const K = R136.src[q.ref] || {};
    if(W.on.scripts) delete W.did['scr:'+q.ref]; return 'Analyst → Script writer: '+r131Name(q.ref)+', '+(K.n || 0)+' video'+(K.n===1 ? '' : 's')+' looked over'+(K.res ? ', '+K.res+' with results' : ''); }
  if(q.kind==='check'){ const j = r94Job(q.ref); W.did[q.key] = Date.now(); if(!j) return ''; const c = r136ChkTake(j, q.v, String(text || '')); try{ renderView(); }catch(e){} return !c ? '' : c.ok ? 'Script writer: “'+(j.title || 'Video')+'” follows its script' : 'Script writer → Editor: “'+(j.title || 'Video')+'” leaves out '+(c.missing.length || 'some')+' line'+(c.missing.length===1 ? '' : 's'); }
  const line = base.apply(this, arguments);
  if(q.kind==='cap' && line) return 'Editor → Copywriter: copy for “'+((r94Job(q.ref) || {}).title || 'Video')+'”';
  if(q.kind==='scripts' && line) return line.replace(/^Wrote/, 'Script writer: wrote');
  return line;
}; })(r132Apply);
r132Finish = (function(base){ return function(q, ok){ const r = base.apply(this, arguments); try{ if(q && q.st==='fail' && (q.kind==='look' || q.kind==='check')) r132S().did[q.key] = Date.now(); }catch(e){} return r; }; })(r132Finish);
r132Line = (function(base){ return function(k){
  const W = r132S();
  if(k==='review'){ const n = r94Clients().filter(function(c){ return r136Stale(c.id); }).length; return W.on.review && n ? n+' client'+(n===1 ? '' : 's')+' to look over' : base.apply(this, arguments); }
  if(k==='caps'){ const n = r94S().jobs.filter(function(j){ return !j.drop && !j.postedAt && (j.status==='done' || j.status==='review') && r94Ver(j) && (!String(r130Cap(j)).trim() || r136CapWant(j)); }).length; return n ? n+' video'+(n===1 ? '' : 's')+' waiting for copy' : 'Every video has its copy'; }
  return base.apply(this, arguments);
}; })(r132Line);
r132Html = (function(base){ return function(){ const h = base.apply(this, arguments); return typeof h==='string' ? h.replace('class="r132-ws"', 'class="r132-ws r136-flow"') : h; }; })(r132Html);
ACTIONS.r132Sw = (function(base){ return function(el, e, id){ const r = base.apply(this, arguments); try{ const W = r132S(); if(id==='review' && W.on.review) Object.keys(W.did).forEach(function(k){ if(/^look:/.test(k)) delete W.did[k]; }); persist('business'); }catch(x){} return r; }; })(ACTIONS.r132Sw);
// ---- the phone: Posted rows with their results ----
r72PhoneCall = (function(base){ return function(name, a){
  if(name==='edResults'){ const j = r94Job(a && a.job); if(!j) return {ok:false}; j.r136 = null; r136Set(j, a || {}); try{ renderView(); }catch(e){} return {ok:true}; }
  const r = base.apply(this, arguments); if(name!=='postList') return r;
  return Promise.resolve(r).then(function(x){ try{ if(x && typeof x==='object'){ const now = Date.now(); x.done = r94S().jobs.filter(function(j){ return !j.drop && j.postedAt && j.postedAt <= now && r94Ver(j); }).sort(function(p, q){ return q.postedAt - p.postedAt; }).slice(0, 10).map(function(j){ const P = r136R(j);
      return {id:j.id, title:j.title || 'Video', client:r94CliName(j), at:fmtDateShort(todayStr(new Date(j.postedAt))), res:P ? Object.assign({}, P) : null, line:P ? (P.views ? r136Num(P.views)+' views' : P.leads ? r136Num(P.leads)+' leads' : P.likes ? r136Num(P.likes)+' likes' : P.rate==='up' ? 'Worked' : P.rate==='down' ? 'Didn’t work' : '') : ''}; }); } }catch(e){} return x; });
}; })(r72PhoneCall);
setTimeout(function(){ try{ r136S(); }catch(e){} }, 0);
window.r136Set = r136Set;
