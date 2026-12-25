// ============ ROUND 138 (Dec 25, 2026) ============ the team hands work on; his green light; the Builder
// His notes (Dec 25): "I need him [the analyst] to be working 24/7… He also works in the ads manager. Understanding what
// each post does, or what type of person. He works directly with the script writer and copywriter. Copywriter is also
// responsible for setting up post to be posted by me, after getting the finalized footage from the editor (which we still
// have to green light ourselves). Editor needs to take videos from the script writer, which is created from what the
// analyst gets. Everything still has to be green lighted by a human, but they do the physical work themselves." ·
// "add a bot worker that always works on the app, when on he will go through the updates check for us, test things in
// app, find gaps, and update the app himself."
//  1. Analyst: always on (looks again half an hour after anything new, not once a day), says what each post does and who
//     it is for, and reads an Ads Manager export. The daily note is now the Daily report.
//  2. Editor: Autopilot's videos come from the Script writer (footage scripts, built on the Analyst's findings).
//  3. Copywriter: after he green-lights a video, sets its post up (copy + a day and time). He still posts it himself.
//  4. Your green light: one row of what waits for him (videos, posts, scripts, a new app version).
//  5. Builder: an explicit switch. Reads his App updates notes, tests, fixes, builds the next version. Never installs.
const R138 = {bd:{run:null, steps:[], say:''}, ads:{}, why:''};
function r138S(){ const S = r94S(); if(!S.r138 || typeof S.r138!=='object') S.r138 = {}; const X = S.r138; if(!X.ads || typeof X.ads!=='object') X.ads = {}; if(!X.bd || typeof X.bd!=='object') X.bd = {on:false, seen:0, tryAt:0, gapAt:0, last:null}; if(!X.hold || typeof X.hold!=='object') X.hold = {}; return X; }
function r138Pos(n){ return n+(/s$/i.test(n) ? '’' : '’s'); }

// ---------- 1) the Analyst ----------
function r138Untagged(cid){ return r134VidJobs(cid).filter(function(j){ return !j.r138T; }); }
async function r138TagPrompt(cid){
  const J = r138Untagged(cid).slice(0, 8); if(!J.length) return null; R138['tag:'+cid] = J.map(function(j){ return j.id; }); const parts = [];
  for(let n = 0; n < J.length; n++){ const j = J[n], said = await r130Script(j), cap = String(r130Cap(j)).trim(), res = r136Line(j);
    parts.push('### '+(n + 1)+'. '+(j.title || 'Video')+(j.postedAt ? ' (posted)' : ' (not posted yet)')+'\n'+(res ? 'Results: '+res+'\n' : '')+(said ? 'Said: '+said.slice(0, 600) : 'Nobody talks (music and pictures).')+(cap ? '\nCaption: '+cap.slice(0, 240).replace(/\n+/g, ' / ') : '')+(j.brief ? '\nMade to be: '+String(j.brief).slice(0, 200) : '')); }
  return {max:900, sys:'You are the analyst of a small content agency. For each video of one client, say what the post does and what type of person it is for, so the script writer and the copywriter can aim the next ones. Only from what is given; plain words; a few words each.\nAnswer with JSON only: {"videos":[{"n":1,"does":"what this post is for (e.g. shows the finished work, answers the price question, introduces the owner, pushes the offer)","who":"the type of person it speaks to (e.g. homeowners planning a remodel, people comparing quotes)","kind":"awareness | trust | proof | offer | how-to"}]}',
    user:'Client: '+r131Name(cid)+'\n'+(r131Brain(cid, 1500) ? 'What we know about them:\n'+r131Brain(cid, 1500)+'\n' : '')+'\n'+parts.join('\n\n')};
}
function r138TagTake(cid, text){
  let J = null; try{ J = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }catch(e){} if(!J || !arr(J.videos).length) throw new Error('no answer to read');
  const ids = R138['tag:'+cid] || []; let n = 0; arr(J.videos).forEach(function(x){ const j = r94Job(ids[Number(x.n) - 1]); if(!j || !x) return; j.r138T = {does:String(x.does || '').trim().slice(0, 140), who:String(x.who || '').trim().slice(0, 140), kind:String(x.kind || '').trim().toLowerCase().slice(0, 20), at:Date.now()}; n++; });
  ids.forEach(function(id){ const j = r94Job(id); if(j && !j.r138T) j.r138T = {does:'', who:'', kind:'', at:Date.now()}; }); persist('business'); return n;
}
function r138Tags(cid, max){ return r134VidJobs(cid).filter(function(j){ return j.r138T && (j.r138T.does || j.r138T.who); }).slice(-(max || 30)).map(function(j){ const T = j.r138T, res = r136Line(j); return '- “'+(j.title || 'Video')+'”: '+(T.does || '?')+(T.who ? ' · for '+T.who : '')+(res ? ' · '+res : ''); }); }
function r138AdsLine(cid){ const a = r138S().ads[cid]; return a && (a.who || arr(a.points).length) ? (a.who ? 'Who responds: '+a.who : '')+(arr(a.points).length ? (a.who ? '\n' : '')+a.points.map(function(p){ return '- '+p; }).join('\n') : '') : ''; }
function r138AdsPrompt(cid, text){
  const J = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && r94Ver(j) && (j.postedAt || j.status==='done'); }).slice(-60); R138['ads:'+cid] = J.map(function(j){ return j.id; });
  return {max:2200, sys:'You are the analyst of a small content agency. He pasted an export from Meta Ads Manager / Business Suite (rows of posts or ads with their numbers; it may be messy, tab or comma separated, with breakdowns by age, gender or placement). Read it for ONE client.\n1. Match rows to our videos where the name, caption or date clearly fits; leave a row unmatched when unsure.\n2. Say what type of person responds, only if the export shows it (age, gender, place, placement).\n3. Give the findings a script writer and copywriter can use, each with its numbers.\nNumbers exactly as given, never estimated.\nAnswer with JSON only: {"videos":[{"n":1,"views":0,"likes":0,"comments":0,"shares":0,"saves":0,"leads":0,"spend":0,"who":"who it reached most, if shown"}],"who":"one or two plain lines on the type of person who responds, or empty","points":["finding with its numbers"],"rows":0}\nLeave out numbers the export does not have. Up to 6 points.',
    user:'Client: '+r131Name(cid)+'\n\nOur videos for them:\n'+(J.length ? J.map(function(j, n){ return (n + 1)+'. '+(j.title || 'Video')+(j.postedAt ? ' (posted '+todayStr(new Date(j.postedAt))+')' : '')+(String(r130Cap(j)).trim() ? ' · caption: '+String(r130Cap(j)).trim().slice(0, 100).replace(/\n+/g, ' / ') : ''); }).join('\n') : '(none yet)')+'\n\nThe export:\n'+String(text).slice(0, 60000)};
}
function r138AdsTake(cid, text){
  let J = null; try{ J = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }catch(e){} if(!J || typeof J!=='object') throw new Error('no answer to read');
  const ids = R138['ads:'+cid] || []; let n = 0; arr(J.videos).forEach(function(x){ const j = x && r94Job(ids[Number(x.n) - 1]); if(!j) return; const o = {}; R136_F.forEach(function(f){ if(Number(x[f[0]]) > 0) o[f[0]] = Number(x[f[0]]); }); if(!Object.keys(o).length && !x.who && !(Number(x.spend) > 0)) return;
    r136Set(j, o); const P = j.r136 = r136R(j) || {}; if(Number(x.spend) > 0) P.spend = Math.round(Number(x.spend)*100)/100; if(x.who) P.who = String(x.who).trim().slice(0, 160); P.at = Date.now(); P.from = 'ads'; n++; });
  r138S().ads[cid] = {at:Date.now(), who:String(J.who || '').trim().slice(0, 400), points:arr(J.points).map(function(p){ return String(p || '').trim().slice(0, 240); }).filter(Boolean).slice(0, 6), n:n, rows:Number(J.rows) || 0}; persist('business'); return n;
}
function r138AdsHtml(){
  const cid = ui.r138Ac || (r94Clients()[0] || {}).id || '', a = r138S().ads[cid], busy = !!R138.ads[cid];
  return asHead('&#128202;', 'Ads Manager')+'<div class="r138-ads"><div class="r138-cl">'+r94Clients().map(function(c){ return '<button class="'+(c.id===cid ? 'is-on' : '')+'" data-action="r138AdsC" data-id="'+c.id+'">'+escapeHtml(r126CliLabel(c))+'</button>'; }).join('')+'</div>'+
    '<textarea class="input" id="r138AdsT" rows="7" placeholder="Paste the rows from Ads Manager or Business Suite"'+(busy ? ' disabled' : '')+'></textarea>'+
    '<div class="r138-ar"><label class="btn btn-sm">Choose the export<input type="file" id="r138AdsF" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden></label><span class="r91-sp"></span><button class="btn btn-primary btn-sm" data-action="r138AdsGo" data-id="'+cid+'"'+(busy ? ' disabled' : '')+'>'+(busy ? 'Reading it…' : 'Give it to the Analyst')+'</button></div>'+
    (a ? '<div class="r138-af"><b>'+escapeHtml('Read '+r132Ago(a.at)+' · '+a.n+' video'+(a.n===1 ? '' : 's')+' matched')+'</b>'+(a.who ? '<p>'+escapeHtml(a.who)+'</p>' : '')+(arr(a.points).length ? '<ul>'+a.points.map(function(p){ return '<li>'+escapeHtml(p)+'</li>'; }).join('')+'</ul>' : '')+'</div>' : '')+'</div>';
}
ACTIONS.r138Ads = function(el, e, id){ if(id) ui.r138Ac = id; addSheetOpen('r138Ads', r138AdsHtml); };
ACTIONS.r138AdsC = function(el, e, id){ const t = document.getElementById('r138AdsT'), v = t ? t.value : ''; ui.r138Ac = id; addSheetRefresh('r138Ads'); const n = document.getElementById('r138AdsT'); if(n) n.value = v; };
document.addEventListener('change', function(e){ const f = e.target && e.target.id==='r138AdsF' && e.target.files && e.target.files[0]; if(!f) return; if(f.size > 4e6){ showToast('That file is too big. Export fewer rows.', {icon:'&#9888;&#65039;'}); return; } const rd = new FileReader(); rd.onload = function(){ const t = document.getElementById('r138AdsT'); if(t) t.value = String(rd.result || '').slice(0, 60000); }; rd.readAsText(f); }, true);
async function r138AdsRun(cid, text){
  if(R138.ads[cid]) return; R138.ads[cid] = 1; try{ addSheetRefresh('r138Ads'); const t = document.getElementById('r138AdsT'); if(t) t.value = text; }catch(e){}
  try{ const p = r138AdsPrompt(cid, text), n = r138AdsTake(cid, await r130Ask(p.sys, p.user, p.max)); r132Log('Analyst: read '+r138Pos(r131Name(cid))+' Ads Manager export, '+n+' video'+(n===1 ? '' : 's')+' matched'); persist('business'); showToast('The Analyst read it: '+n+' video'+(n===1 ? '' : 's')+' matched.', {icon:'&#128202;'}); }
  catch(e){ showToast('Couldn’t read the export: '+r126Plain(e)+'.', {icon:'&#9888;&#65039;'}); }
  delete R138.ads[cid]; try{ addSheetRefresh('r138Ads'); renderView(); }catch(e){}
}
ACTIONS.r138AdsGo = function(el, e, id){ const t = document.getElementById('r138AdsT'), v = t ? t.value.trim() : ''; if(v.length < 20){ showToast('Paste the rows from Ads Manager first.', {icon:'&#128202;'}); return; } r138AdsRun(id, v); };
window.r138AdsRun = r138AdsRun;
// what each post does, on its Results sheet
r136ResHtml = (function(base){ return function(){ const h = base.apply(this, arguments), j = r94Job(ui.r136R), T = j && j.r138T, P = j && r136R(j); if(typeof h!=='string' || !j || !((T && (T.does || T.who)) || (P && (P.who || P.spend)))) return h;
  const row = function(a, b){ return b ? '<div><span>'+a+'</span><b>'+escapeHtml(b)+'</b></div>' : ''; };
  return h+'<div class="r138-tg">'+row('Does', T && T.does)+row('For', T && T.who)+row('Reached', P && P.who)+row('Spent', P && P.spend ? '$'+P.spend : '')+'</div>'; }; })(r136ResHtml);

// ---------- 2) the Editor works from the Script writer ----------
function r138Foot(cid){ const C = r131C(cid); C.r138F = arr(C.r138F); return C.r138F; }
function r138FootPrompt(cid, n){
  const c = r126Cli(cid); if(!c) return null; const up = r136Found(cid, /did well|worked/i), dn = r136Found(cid, /fell flat|did ?n.t/i), tags = r138Tags(cid, 20), ads = r138AdsLine(cid), brain = r131Brain(cid, 4000), ni = r93ClientNiche(c),
    have = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.title; }).map(function(j){ return j.title; }).concat(r138Foot(cid).map(function(x){ return x.title; }));
  return {max:1800, sys:'You are the script writer of a small agency that makes short vertical videos (Reels) for local businesses. Write scripts for videos the editor can make TODAY from footage that already exists: nothing new is filmed and nobody speaks to camera. The idea is carried by pictures of the work, the place and the people, short lines of text on screen, and music. One idea per video, 12 to 30 seconds, the hook in the first shot and first line, a clear ask at the end. Each one must be a new idea for this client. Only say what the notes support; never invent prices, awards or numbers.\n'+
      'Answer with JSON only: {"scripts":[{"title":"…","goal":"what this post does and who it is for, and what finding it builds on","text":["line of text on screen, in order", "…"],"shots":["kind of shot to look for in their footage", "…"],"notes":"to the editor: the first shot, the pace, the feel of the music, how it ends"}]}',
    user:'Client: '+r126CliLabel(c)+(ni ? ' ('+r93NicheName(ni)+')' : '')+'\n'+(brain ? 'What we know about them:\n'+brain+'\n' : '')+
      (up.length || dn.length ? '\nFrom the analyst (how their videos did):'+(up.length ? '\nWorked: '+up.join(' · ') : '')+(dn.length ? '\nFell flat: '+dn.join(' · ') : '')+'\n' : '')+(tags.length ? '\nWhat each post so far does and who it is for:\n'+tags.join('\n')+'\n' : '')+(ads ? '\nFrom Ads Manager:\n'+ads+'\n' : '')+
      (have.length ? '\nAlready made or written (do not repeat any):\n- '+have.slice(-80).join('\n- ')+'\n' : '')+'\nWrite '+(n || 2)+' new scripts.'};
}
function r138FootTake(cid, text){
  let J = null; try{ J = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }catch(e){} if(!J || !arr(J.scripts).length) throw new Error('no scripts in the answer');
  const F = r138Foot(cid), cl = function(a, n, m){ return arr(a).map(function(s){ return String(s || '').trim().slice(0, m); }).filter(Boolean).slice(0, n); }; let n = 0;
  arr(J.scripts).slice(0, 4).forEach(function(x){ const t = String(x && x.title || '').trim().slice(0, 90); if(!t || F.some(function(y){ return y.title.toLowerCase()===t.toLowerCase(); })) return; F.push({id:uid(), title:t, goal:String(x.goal || '').trim().slice(0, 300), text:cl(x.text, 10, 120), shots:cl(x.shots, 10, 140), notes:String(x.notes || '').trim().slice(0, 400), at:Date.now(), job:''}); n++; });
  persist('business'); return n;
}
function r138Brief(c, F){
  const name = r126CliLabel(c), used = r129Used(c.id), titles = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===c.id && j.title; }).map(function(j){ return j.title; });
  return 'Autopilot, from the Script writer. Make this video for '+name+' from footage they already have (nothing new is filmed, nobody speaks to camera). It must be finished and ready to post.\n'+
    'Title: '+F.title+(F.goal ? '\nWhat it is for: '+F.goal : '')+(F.text.length ? '\nText on screen, in order:\n'+F.text.map(function(t, i){ return (i + 1)+'. '+t; }).join('\n') : '')+(F.shots.length ? '\nShots to look for:\n- '+F.shots.join('\n- ') : '')+(F.notes ? '\nFrom the script writer: '+F.notes : '')+'\n'+
    '1. Look at their footage first and build it mostly from clips that were never used. Follow the script; where the footage can’t show a line, use the closest honest shot or drop that line. Never remake a past video.\n'+
    '2. Deliver it yourself the usual way: build it, look at it, listen to it, then deliver. Keep the title, and write the caption.\n'+
    '3. If the footage can’t carry this script, don’t force it: say so in one line and stop without delivering.\n'+
    (titles.length ? '\nAlready made for '+name+': '+titles.slice(-60).join('; ')+'.' : '')+(used.length ? '\nClips already used in their videos: '+used.slice(-160).join(', ')+'.' : '');
}
r129Make = (function(base){ return function(c){
  const W = r132S(), X = r138S(); let f = null; try{ f = r129Filmed(c.id); }catch(e){}
  if(f || !W.on.scripts) return base.apply(this, arguments);              // a filmed script comes first; without a Script writer he works as before
  const F = r138Foot(c.id).find(function(x){ return !x.job; });
  if(!F){ if(!X.hold[c.id]) X.hold[c.id] = Date.now(); if(Date.now() - X.hold[c.id] < 40*60000){ R129.why = 'Waiting for the Script writer'; persist('business'); return null; } delete X.hold[c.id]; return base.apply(this, arguments); }   // (no script after 40 minutes: he doesn't stall)
  delete X.hold[c.id]; const S = r129S(), A = S.r129A, j = r94NewJob({clientId:c.id, niche:r93ClientNiche(c), len:30, title:F.title, brief:r138Brief(c, F), dir:r103Kit(c.id).dir || '', find:r126CliLabel(c)});
  S.jobs.push(j); j.status = 'queued'; j.stage = R94_STAGE.queued; j.prog = 0; j.queuedAt = Date.now(); j.r129A = Date.now(); j.r109M = 'auto'; j.r138F = F.id; F.job = j.id; A.log.unshift({at:Date.now(), cid:c.id, job:j.id}); A.log = A.log.slice(0, 40);
  r132Log('Script writer → Editor: “'+F.title+'” for '+r126CliLabel(c)); persist('business'); setTimeout(r94Work, 50); return j;
}; })(r129Make);

// ---------- 3) the Copywriter sets the post up ----------
function r138Hour(cid){ const H = r94S().jobs.filter(function(j){ return !j.drop && j.clientId===cid && j.postedAt; }).map(function(j){ return new Date(j.postedAt).getHours(); }).sort(function(a, b){ return a - b; }); return H.length >= 3 ? H[Math.floor(H.length/2)] : 18; }
function r138Slot(j){
  const cid = j.clientId, taken = {}; r94S().jobs.forEach(function(x){ if(x.drop || x.clientId!==cid || x===j) return; const P = x.r130 || {}; if(x.postedAt) taken[todayStr(new Date(x.postedAt))] = 1; if(!x.postedAt && P.when==='later' && P.date) taken[P.date] = 1; });
  let d = addDays(todayStr(), 1); for(let i = 0; i < 30 && taken[d]; i++) d = addDays(d, 1); const h = r138Hour(cid); return {date:d, time:(h < 10 ? '0' : '')+h+':00'};
}
function r138Setup(){
  const W = r132S(); if(!W.on.caps) return 0; let n = 0;
  let one = null; r94Ready().forEach(function(j){ const P = r130J(j); if(P.r138 || P.when || P.posted || !String(r130Cap(j)).trim()) return; const s = r138Slot(j); P.when = 'later'; P.date = s.date; P.time = s.time; P.r138 = Date.now(); n++; one = j; });
  if(n){ r132Log(n===1 ? 'Copywriter: set up “'+(one.title || 'Video')+'” for '+r130Day(r130When(r130J(one))) : 'Copywriter: set up '+n+' posts, one a day per client'); persist('business'); } return n;
}

// ---------- the plan: who does what next ----------
r133Does = (function(base){ return function(by, kind){ return base.call(this, by, kind==='tag' ? 'review' : kind==='fscripts' ? 'scripts' : kind); }; })(r133Does);
r132Plan = (function(base){ return function(){
  base.apply(this, arguments); const W = r132S(), X = r138S(), now = Date.now(), have = {}; W.q = W.q.filter(function(q){ return q.st==='run' || !((q.kind==='tag' && !W.on.review) || (q.kind==='fscripts' && !W.on.scripts)); }); W.q.forEach(function(q){ have[q.key] = 1; });
  const add = function(o, first){ if(have[o.key] || W.q.length >= 12) return; have[o.key] = 1; const q = Object.assign({id:uid(), st:'wait', at:now, tries:0}, o), i = W.q.findIndex(function(x){ return x.st==='wait'; }); if(first && i >= 0) W.q.splice(i, 0, q); else W.q.push(q); };
  const ok = function(k, ms){ return now - (W.did[k] || 0) > ms && now - (X.hold['f:'+k] || 0) > 20*3600000; };
  if(W.on.review) r94Clients().forEach(function(c){ const n = r126CliLabel(c);
    if(r136Stale(c.id) && ok('look:'+c.id, 30*60000)) add({kind:'look', key:'look:'+c.id, ref:c.id, label:'Look over '+r138Pos(n)+' videos'}, true);     // (anything new, half an hour later: not once a day)
    if(r138Untagged(c.id).length && ok('tag:'+c.id, 30*60000)) add({kind:'tag', key:'tag:'+c.id, ref:c.id, label:'What each of '+r138Pos(n)+' posts does'}); });
  if(W.on.scripts && r129S().r129A.on){ let L = []; try{ L = r129Cands(); }catch(e){} L.forEach(function(c){ let f = null; try{ f = r129Filmed(c.id); }catch(e){} if(f) return; const free = r138Foot(c.id).filter(function(x){ return !x.job; }).length; if(free < 2 && ok('fsc:'+c.id, 3*3600000)) add({kind:'fscripts', key:'fsc:'+c.id, ref:c.id, n:2 - free, label:'Scripts for the Editor: '+r126CliLabel(c)}, true); }); }
  try{ r138Setup(); }catch(e){}
}; })(r132Plan);
r132Prompt = (function(base){ return async function(q){
  if(q.kind==='tag') return r138TagPrompt(q.ref);
  if(q.kind==='fscripts') return r138FootPrompt(q.ref, q.n);
  const p = await base.apply(this, arguments); if(!p) return p;
  if(q.kind==='scripts'){ const tags = r138Tags(q.ref, 20), ads = r138AdsLine(q.ref), ins = (tags.length ? '\nWhat each post so far does and who it is for:\n'+tags.join('\n') : '')+(ads ? '\nFrom Ads Manager:\n'+ads : ''); if(ins) p.user = p.user.replace(/\nWrite (\d+) new scripts\./, function(m){ return ins+'\n'+m; }); }
  if(q.kind==='cap'){ const j = r94Job(q.ref), T = j && j.r138T, F = j && j.r138F && r138Foot(j.clientId).find(function(x){ return x.id===j.r138F; }), ads = j ? r138AdsLine(j.clientId) : '';
    if(T && (T.does || T.who)) p.user += '\n\nFrom the analyst, this post: '+(T.does || '')+(T.who ? ' · for '+T.who : ''); else if(F && F.goal) p.user += '\n\nThe script’s goal: '+F.goal; if(ads) p.user += '\n\nFrom Ads Manager: '+ads.replace(/\n/g, ' '); }
  if(q.kind==='look'){ const ads = r138AdsLine(q.ref); if(ads) p.user += '\n\nFrom their Ads Manager export:\n'+ads; }
  if(q.kind==='review'){ p.sys = p.sys.replace('write today’s note for the owner', 'write today’s report for the owner'); const L = r138Lights().filter(function(l){ return l.n; }).map(function(l){ return l.n+' '+l.label; }); if(L.length) p.user += '\n\nWaiting for his green light: '+L.join(', ')+'.'; }
  return p;
}; })(r132Prompt);
r132Apply = (function(base){ return function(q, text, by){
  const W = r132S();
  if(q.kind==='tag'){ const n = r138TagTake(q.ref, String(text || '')); W.did[q.key] = Date.now(); return n ? 'Analyst → Script writer and Copywriter: what '+n+' of '+r138Pos(r131Name(q.ref))+' posts do' : ''; }
  if(q.kind==='fscripts'){ const n = r138FootTake(q.ref, String(text || '')); W.did[q.key] = Date.now(); delete r138S().hold[q.ref]; if(R129.why==='Waiting for the Script writer') R129.why = ''; return n ? 'Script writer → Editor: '+n+' script'+(n===1 ? '' : 's')+' for '+r131Name(q.ref) : ''; }
  const line = base.apply(this, arguments); if(q.kind==='review' && line) return 'Analyst: wrote the daily report'; if(q.kind==='cap') setTimeout(function(){ try{ if(r138Setup() && ui.view==='content' && (ui.ctTab==='workers' || ui.ctTab==='post')) renderView(); }catch(e){} }, 0); return line;
}; })(r132Apply);
r132Finish = (function(base){ return function(q, ok){ const r = base.apply(this, arguments); try{ const X = r138S(); if(q && q.st==='fail' && /^(look|tag|fscripts)$/.test(q.kind)){ r132S().did[q.key] = Date.now(); X.hold['f:'+q.key] = Date.now(); persist('business'); } else if(q && q.st==='done') delete X.hold['f:'+q.key]; }catch(e){} return r; }; })(r132Finish);
r132Line = (function(base){ return function(k){
  const W = r132S();
  if(k==='review' && W.on.review){ const n = r94Clients().filter(function(c){ return r136Stale(c.id) || r138Untagged(c.id).length; }).length, q = W.q.find(function(x){ return x.st==='run' && /^(look|tag|review)$/.test(x.kind); }); return q ? 'Working: '+q.label : n ? n+' client'+(n===1 ? '' : 's')+' to look over' : 'Up to date · always on'; }
  if(k==='review') return 'Always on, a report a day';
  if(k==='edit' && r132On('edit') && W.on.scripts){ const n = r94Clients().reduce(function(a, c){ return a + r138Foot(c.id).filter(function(x){ return !x.job; }).length; }, 0), b = base.apply(this, arguments); return n && !/Working|Making|Editing/i.test(b) ? n+' script'+(n===1 ? '' : 's')+' from the Script writer' : b; }
  if(k==='caps' && W.on.caps){ const b = base.apply(this, arguments), n = r94Ready().filter(function(j){ return (j.r130 || {}).r138 && !(j.r130 || {}).posted; }).length; return /waiting for copy/.test(b) ? b : n ? n+' post'+(n===1 ? '' : 's')+' set up for you' : b; }
  return base.apply(this, arguments);
}; })(r132Line);

// ---------- 4) your green light ----------
function r138Lights(){
  const J = r94S().jobs.filter(function(j){ return !j.drop; }), L = [], up = typeof R101==='object' && R101.up && R101.up.update;
  L.push({k:'review', n:J.filter(function(j){ return j.status==='review'; }).length, label:'videos to review', one:'video to review'});
  L.push({k:'post', n:r94Ready().filter(function(j){ return String(r130Cap(j)).trim(); }).length, label:'posts ready to post', one:'post ready to post'});
  L.push({k:'scripts', n:r94Clients().reduce(function(a, c){ return a + r131Rows(c.id).filter(function(r){ return r.st==='draft'; }).length; }, 0), label:'scripts to pick for a shoot', one:'script to pick for a shoot'});
  L.push({k:'app', n:up ? 1 : 0, label:up ? 'Operator '+up.version+' to install' : 'app update', one:up ? 'Operator '+up.version+' to install' : 'app update', app:true});
  return L;
}
ACTIONS.r138Go = function(el, e, id){ if(id==='app'){ if(typeof ACTIONS.r101UpGo==='function' && R101.up && R101.up.update) return r138Install(); return; } ui.view = 'content'; if(id==='review'){ ui.ctTab = 'studio'; ui.r94Seg = 'review'; } else ui.ctTab = id==='post' ? 'post' : 'scripts'; renderView(); };
async function r138Install(){ const u = R101.up && R101.up.update; if(!u) return; if(!(await uiConfirm({title:'Install Operator '+u.version+'?', text:'Operator closes, installs it and opens again. Your data stays as it is.', ok:'Install'}))) return; if(!r129Idle()){ showToast('An edit is running. Install it when the editor is done.', {icon:'&#9203;'}); return; } ACTIONS.r101UpGo(); }

// ---------- 5) the Builder ----------
function r138Notes(){ const B = r138S().bd; let from = B.seen || 0; try{ from = Math.max(from, r54SinceUpdate() || 0); }catch(e){} try{ return state.journal.entries.filter(function(e){ return isUpdateEntry(e) && (e.timestamp || 0) > from && String(e.text || '').trim(); }).sort(function(a, b){ return b.timestamp - a.timestamp; }); }catch(e){ return []; } }
function r138BdSys(){
  return 'You are the Builder: the worker that keeps improving the Mac app Operator for its owner, Andre, while he is away. You are in the app’s source (this folder). Read CLAUDE.md first and follow it; it tells you how a round is built, tested, packaged and pushed on this Mac.\n\n'+
    'Nobody is here to answer. Never ask a question and never wait. Where a note needs his decision, take the safest reading, and list the question under “Questions for Andre” in the round list and in your last message.\n\n'+
    'Rules that are never broken:\n- Never install the app, never quit or open Operator, never run its program except with ELECTRON_RUN_AS_NODE=1 for tests. He installs the new version himself: that is his green light.\n- Never change, move or delete his own folders, footage, drives or the app’s stored data. Read-only there. Never upload anything anywhere except the git push of this source.\n- Never run the video engine with this folder as the working folder.\n- Check free disk space before a Mac build (df): under 8 GB free, stop and say so.\n- Never commit copies of his data or probe files. Commit on main with the usual trailer and push.\n- Keep his taste: minimal, level, symmetrical, no small grey explainer text, plain short words. Never bring back what CLAUDE.md says not to bring back.\n- If the source has work in it that is not yours (git status is not clean when you start), stop.\n\n'+
    'Your last message: at most 8 short plain lines on what changed for him (no code words), then any questions, then one last line that is exactly one of:\nBUILT <version>\nNOTHING\nSTOPPED: <why>';
}
function r138BdTask(mode, N){
  return mode==='notes' ? 'He wrote '+N.length+' new App updates note'+(N.length===1 ? '' : 's')+'. Build the next round from them:\n1. Read them: cd app && python3 scripts/updates.py (it lists the notes newer than the last round). If it shows none, do the upkeep pass below instead.\n2. Handle every note, or flag it. Write the code, the tests, the round list.\n3. Run the new tests and the regressions for the rounds you touched. Fix what you broke.\n4. Bump the version, build the Mac app and put the zip in ~/Downloads. Commit and push.\nThe upkeep pass (only when there are no notes): run the tests of the newest six rounds, look for things that are broken or rough in what those rounds added, fix only small, safe things, and build a version only if you changed something.'
    : 'Upkeep pass, no new notes. Run the tests of the newest six rounds (and their regressions), look for things that are broken or rough in what those rounds added, and fix only small, safe things: no redesigns, nothing removed. If you changed something: tests, round list, version bump, Mac build into ~/Downloads, commit, push. If nothing needed fixing, change nothing and end with NOTHING.';
}
function r138BdLine(){
  const B = r138S().bd, R = R138.bd, up = typeof R101==='object' && R101.up && R101.up.update;
  if(R.run) return 'Working: '+(R.steps[0] || (R.mode==='notes' ? 'reading your notes' : 'testing the app'));
  if(up) return 'Operator '+up.version+' is ready to install';
  if(!B.on) return 'Reads your notes, tests, builds the next version';
  if(R138.why) return R138.why; const n = r138Notes().length; return n ? n+' new note'+(n===1 ? '' : 's')+' to build' : B.last ? 'Up to date · last run '+r132Ago(B.last.at) : 'Watching your App updates notes';
}
async function r138BdRun(mode, force){
  const B = r138S().bd, A = r94App(); if(!A || !A.opTask || !A.bdRepo || R138.bd.run) return false;
  if(!r129Idle() || Object.keys(R94.chat).length){ R138.why = 'Waiting for the editor to finish'; if(force) showToast('The editor is working. The Builder starts when it’s done.', {icon:'&#9203;'}); return false; }
  let R = null; try{ R = await A.bdRepo({dir:B.dir || ''}); }catch(e){} if(!R || !R.ok){ R138.why = 'The app’s source isn’t on this Mac'; if(force) showToast(R138.why+'.', {icon:'&#9888;&#65039;'}); try{ renderView(); }catch(e){} return false; }
  if(!R.clean){ R138.why = 'Someone is working in the source: waiting'; if(force) showToast('The source has unfinished work in it. The Builder waits until it’s saved.', {icon:'&#9203;'}); try{ renderView(); }catch(e){} return false; }
  const N = r138Notes(), id = 'bd-'+Date.now(), t0 = Date.now(); R138.why = ''; R138.bd = {run:id, steps:[], say:'', at:t0, mode:mode}; B.tryAt = t0; B.dir = R.dir; persist('business'); try{ renderView(); }catch(e){}
  let r = null; try{ r = await A.opTask({id:id, sys:r138BdSys(), task:r138BdTask(mode, N), cwd:R.dir, model:B.model || 'fable', turns:500, timeout:4*3600000}); }catch(e){ r = {ok:false, error:String(e && e.message || e)}; }
  const text = String((r && (r.text || r.error)) || R138.bd.say || '').trim(), m = text.match(/(?:^|\n)\s*(BUILT\s+(\d+\.\d+\.\d+)|NOTHING|STOPPED:?\s*([^\n]*))\s*$/), built = m && m[2], ok = !!(r && r.ok && m && !/^STOPPED/.test(m[1]));
  B.last = {at:Date.now(), ok:ok, mode:mode, version:built || '', text:text.replace(/(?:^|\n)\s*(BUILT\s+[\d.]+|NOTHING)\s*$/, '').trim().slice(-1600), took:Math.round((Date.now() - t0)/60000), stopped:!!(r && r.stopped)};
  if(ok){ B.seen = t0; B.gapAt = Date.now(); } R138.bd = {run:null, steps:[], say:''};
  r132Log(built ? 'Builder: Operator '+built+' is ready to install' : ok ? 'Builder: checked the app, nothing to change' : 'Builder: stopped'+(m && m[3] ? ' ('+m[3].slice(0, 80)+')' : ''), 'mac'); persist('business');
  try{ if(typeof r101UpCheck==='function'){ await r101UpCheck(); if(R101.up && R101.up.update){ R101.upDismissed = ''; if(typeof r101UpCard==='function') r101UpCard(); } } }catch(e){} try{ renderView(); }catch(e){} return true;
}
async function r138BdTick(){
  const B = r138S().bd; if(!B.on || R138.bd.run) return; const now = Date.now(), N = r138Notes(), up = typeof R101==='object' && R101.up && R101.up.update;
  if(up) return;                                                    // a version is waiting for his green light: nothing more until he installs it
  const notes = N.length && now - N[0].timestamp > 10*60000, gap = !N.length && now - (B.gapAt || 0) > 24*3600000;
  if((!notes && !gap) || now - (B.tryAt || 0) < 3*3600000) return; await r138BdRun(notes ? 'notes' : 'gaps');
}
(function(){ const A = r94App(); try{ if(A && A.onOpTask) A.onOpTask(function(x){ if(!x || x.id!==R138.bd.run) return; if(x.step){ R138.bd.steps.unshift(String(x.step).slice(0, 90)); R138.bd.steps = R138.bd.steps.slice(0, 6); } if(x.say) R138.bd.say = String(x.say); const el = document.getElementById('r138BdL'); if(el) el.textContent = r138BdLine(); }); }catch(e){}
  if(!R138.timer && typeof document!=='undefined'){ R138.timer = setInterval(function(){ r138BdTick().catch(function(){}); }, 5*60000); setTimeout(function(){ r138BdTick().catch(function(){}); }, 90000); } })();
ACTIONS.r138Bd = function(el, e, id){ const B = r138S().bd;
  if(id==='sw'){ B.on = !B.on; if(B.on){ B.tryAt = 0; R138.why = ''; setTimeout(function(){ r138BdTick().catch(function(){}); }, 400); } persist('business'); renderView(); }
  else if(id==='now'){ r138BdRun(r138Notes().length ? 'notes' : 'gaps', true); }
  else if(id==='stop'){ const A = r94App(); if(A && A.opTaskStop && R138.bd.run) A.opTaskStop(R138.bd.run); }
  else if(id==='install') r138Install(); };
window.r138BdTick = r138BdTick; window.r138BdRun = r138BdRun;

// ---------- Workers: the green-light row, the Builder, Ads Manager, the Daily report ----------
r132Html = (function(base){ return function(){
  const h = base.apply(this, arguments); if(typeof h!=='string' || h.indexOf('r132-ws') < 0) return h; const B = r138S().bd, R = R138.bd, L = r138Lights().filter(function(l){ return l.n; }), up = typeof R101==='object' && R101.up && R101.up.update;
  const lights = '<div class="r138-gl"><b>Your green light</b>'+(L.length ? L.map(function(l){ return '<button data-action="r138Go" data-id="'+l.k+'"><i>'+(l.app ? '&#8593;' : l.n)+'</i>'+escapeHtml(l.app ? l.label : l.n===1 ? l.one : l.label)+'</button>'; }).join('') : '<span>Nothing is waiting for you</span>')+'</div>';
  const bd = '<section class="r94-c r132-c r138-bd'+(B.on ? ' is-on' : '')+'"><div class="r94-sh"><h3>Builder</h3><span class="r132-n" id="r138BdL">'+escapeHtml(r138BdLine())+'</span><span class="r91-sp"></span>'+
    (R.run ? '<button class="btn btn-sm btn-ghost" data-action="r138Bd" data-id="stop">Stop</button>' : up ? '<button class="btn btn-sm btn-primary" data-action="r138Bd" data-id="install">Install '+escapeHtml(up.version)+'</button>' : '<button class="btn btn-sm btn-ghost" data-action="r138Bd" data-id="now">Run now</button>')+
    '<button class="r129-sw" role="switch" aria-checked="'+(B.on ? 'true' : 'false')+'" aria-label="Builder" data-action="r138Bd" data-id="sw"><i></i></button></div>'+
    (B.last && B.last.text ? '<div class="r132-note">'+escapeHtml(B.last.text)+'</div><div class="r132-by">'+escapeHtml(r132Ago(B.last.at)+(B.last.took ? ' · took '+B.last.took+' min' : ''))+'</div>' : '')+'</section>';
  const t = r124Tpl(h), ws = t.content.querySelector('.r132-ws'), grid = t.content.querySelector('.r132'); if(!ws) return h; ws.insertAdjacentHTML('beforebegin', lights);
  const hd = [].slice.call(t.content.querySelectorAll('.r94-sh h3')).find(function(x){ return /Today’s note/.test(x.textContent); }); if(hd){ hd.textContent = 'Daily report'; const b = hd.parentNode.querySelector('[data-action="r132Now"]'); if(b){ if(/Write one now/.test(b.textContent)) b.textContent = 'Write it now'; b.insertAdjacentHTML('beforebegin', '<button class="btn btn-sm btn-ghost" data-action="r138Ads">Ads Manager</button>'); } const em = hd.closest('section').querySelector('.r131-be'); if(em) em.textContent = 'No report yet.'; }
  if(grid) grid.insertAdjacentHTML('afterend', bd); return t.innerHTML;
}; })(r132Html);

// ---------- the phone ----------
r94PhoneEd = (function(base){ return function(){ const o = base.apply(this, arguments); try{ if(o && typeof o==='object'){ const B = r138S().bd, up = typeof R101==='object' && R101.up && R101.up.update;
  o.lights = r138Lights().filter(function(l){ return l.n; }).map(function(l){ return {k:l.k, n:l.n, label:l.app ? l.label : l.n===1 ? l.one : l.label}; });
  o.builder = {on:!!B.on, line:r138BdLine(), running:!!R138.bd.run, ready:up ? up.version : '', last:B.last && B.last.text ? B.last.text.slice(0, 600) : ''}; o.r138 = 1; } }catch(e){} return o; }; })(r94PhoneEd);
function r138PhShots(j, L){
  const v = r121RevV(j), next = Math.max.apply(null, arr(j.versions).map(function(x){ return x.v; })) + 1, W = r137V(j, v, true);
  return {ok:true, job:j.id, v:v.v, next:next, rates:R135_RATE, fixes:R137_FIX, wv:R137_WV.map(function(f){ return [f[0], f[1], W.some(function(m){ return !m.shot && m.tag===f[0]; })]; }),
    shots:L.map(function(s, n){ return {n:n + 1, at:s.at, dur:Math.round(s.dur*10)/10, clip:r129Base(s.clip).replace(/\.\w+$/, ''), rate:r135Rated(j, v, n), fix:r137Fixes(j, v, n).map(function(m){ return m.tag; })}; }),
    changes:r137Changes(j, v).map(function(c){ return {id:c.k+c.id, shot:c.shot || 0, text:c.text}; }), more:r137S().r137T[j.id] || ''};
}
async function r138PhLoad(j){ const v = j && r121RevV(j), A = r94App(); if(!v) return null; const k = r135Key(j, v); if(Array.isArray(R135.sh[k])) return R135.sh[k];
  let L = []; try{ const js = await A.edReadText({file:r121Shots(v)}); L = arr(JSON.parse(js || '{}').shots).filter(function(x){ return x && x.clip && Number(x.dur) > 0; }).map(function(x){ return {at:Number(x.at) || 0, dur:Number(x.dur) || 0, clip:String(x.clip), t:Number(x.t) || 0, speed:Number(x.speed) > 0 ? Number(x.speed) : 1}; }); }catch(e){} return L; }
r72PhoneCall = (function(base){ return function(name, a){
  a = a || {};
  if(name==='bdSwitch'){ const B = r138S().bd; if(!!a.on!==!!B.on) ACTIONS.r138Bd(null, null, 'sw'); return r94PhoneEd(); }
  if(name==='bdInstall'){ const u = typeof R101==='object' && R101.up && R101.up.update; if(!u) return {ok:false, error:'Nothing to install.'}; if(!r129Idle()) return {ok:false, error:'An edit is running. Install it when the editor is done.'}; if(!(R138.inst && Date.now() - R138.inst < 30000)){ R138.inst = Date.now(); setTimeout(function(){ ACTIONS.r101UpGo(); }, 600); } return {ok:true, version:u.version}; }
  if(!/^edShot/.test(name)) return base.apply(this, arguments);
  const j = r94Job(a.job), v = j && r121RevV(j); if(!j || !v) return {ok:false, error:'That video isn’t in Review any more.'};
  return r138PhLoad(j).then(function(L){
    if(!L || !L.length) return {ok:true, job:j.id, shots:[], none:true}; const sel = arr(a.shots).map(function(n){ return Number(n) - 1; }).filter(function(n){ return n >= 0 && n < L.length; }), X = {j:j, v:v, L:L, k:r135Key(j, v), sel:sel};
    if(name==='edShotRate' && sel.length && R135_RATE.some(function(r){ return r[0]===a.tag; })) r135Mark(a.tag, '', X);
    else if(name==='edShotFix' && sel.length) r137Fix(String(a.tag), X);
    else if(name==='edShotWv' && R137_WV.some(function(f){ return f[0]===a.tag; })) r137Tog(0, a.tag, null, X);
    else if(name==='edShotNote' && sel.length && String(a.text || '').trim()) r135Mark('note', String(a.text), Object.assign({}, X, {sel:[sel[0]]}));
    else if(name==='edShotX' && a.id){ ACTIONS.r137ChX(null, null, String(a.id)); }
    else if(name==='edShotMake'){ if(typeof a.more==='string') r137S().r137T[j.id] = a.more.slice(0, 2000); const C = r137Changes(j, v), more = String(r137S().r137T[j.id] || '').trim(); if(!C.length && !more) return Object.assign(r138PhShots(j, L), {error:'Mark something first.'});
      const text = r137Text(j, v, L), now = Date.now(); r129S().r129M.forEach(function(m){ if(m.job===j.id && !m.sent) m.sent = now; }); r137S().r137V.forEach(function(m){ if(m.job===j.id && !m.sent) m.sent = now; }); delete r137S().r137T[j.id]; persist('business'); try{ r94Chat(j.id, text); }catch(e){} try{ renderView(); }catch(e){} return {ok:true, job:j.id, sent:true, ed:r94PhoneEd()}; }
    return r138PhShots(j, L);
  });
}; })(r72PhoneCall);
setTimeout(function(){ try{ r138S(); }catch(e){} }, 0);
