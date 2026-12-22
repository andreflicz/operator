// Round 118: the Meta posting module (mac/helpers/meta.js) against a fake Graph API + rupload server.
// Plain Node (on the Mac: ELECTRON_RUN_AS_NODE=1 /Applications/Operator.app/Contents/MacOS/Operator scripts/e2e/r118-meta-test.js)
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { makeMeta } = require('../../mac/helpers/meta.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };

// ---------- the fake Meta ----------
const TOK = 'EAAtestsystemusertoken0123456789abcdef', PT = { p1: 'EAApagetoken1xxxxxxxxxxxxxxxxxxxxxxxx', p2: 'EAApagetoken2xxxxxxxxxxxxxxxxxxxxxxxx' };
const F = { calls: [], uploads: {}, vids: {}, cons: {}, published: [], deleted: [], failUpload: 0, igProcess: 2, perms: true };
let n = 0, clock = Date.now();
const srv = http.createServer((q, r) => {
  let b = []; q.on('data', (d) => b.push(d)); q.on('end', () => {
    b = Buffer.concat(b); const u = new URL(q.url, 'http://x'), P = Object.fromEntries(u.searchParams);
    if (q.headers['content-type'] === 'application/x-www-form-urlencoded') Object.assign(P, Object.fromEntries(new URLSearchParams(b.toString())));
    const send = (c, j) => { r.writeHead(c, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(j)); };
    const p = u.pathname; F.calls.push(q.method + ' ' + p + (P.upload_phase ? ' ' + P.upload_phase : '') + (P.video_state ? ' ' + P.video_state : ''));
    // rupload
    if (p.startsWith('/video-upload/') || p.startsWith('/ig-api-upload/')) {
      const id = p.split('/').pop(), tok = String(q.headers.authorization || '').replace(/^OAuth /, '');
      if (F.failUpload > 0) { F.failUpload--; F.uploads[id] = Math.min(b.length, 4); return send(500, { debug_info: { retriable: true, type: 'Transient' } }); }
      F.uploads[id] = (Number(q.headers.offset) || 0) + b.length; F.lastUploadTok = tok; F.lastOffset = Number(q.headers.offset);
      F.lastSize = Number(q.headers.file_size); return send(200, { success: true });
    }
    const v = p.replace(/^\/v27\.0/, ''), tok = P.access_token;
    if (tok !== TOK && !Object.values(PT).includes(tok)) return send(400, { error: { message: 'Invalid OAuth access token.', code: 190 } });
    if (v === '/me') return send(200, { id: 'su1', name: 'Batusha Poster' });
    if (v === '/me/accounts') {
      if (!P.after) return send(200, { data: [{ id: 'p1', name: 'Vigan Remodeling', access_token: PT.p1, tasks: ['CREATE_CONTENT', 'ANALYZE'], instagram_business_account: { id: 'ig1', username: 'viganremodeling', name: 'Vigan Remodeling' } }], paging: { cursors: { after: 'c2' }, next: 'https://graph.facebook.com/next' } });
      return send(200, { data: [{ id: 'p2', name: 'Kosta Roofing', access_token: PT.p2, tasks: F.perms ? ['CREATE_CONTENT'] : ['ANALYZE'] }], paging: { cursors: { after: 'c3' } } });
    }
    let m;
    if ((m = /^\/(p\d)\/video_reels$/.exec(v))) {
      if (tok !== PT[m[1]]) return send(400, { error: { message: '(#200) needs page token', code: 200 } });
      if (P.upload_phase === 'start') { const id = 'v' + (++n); F.vids[id] = { page: m[1] }; return send(200, { video_id: id, upload_url: 'https://rupload.facebook.com/video-upload/v27.0/' + id }); }
      if (P.upload_phase === 'finish') {
        const x = F.vids[P.video_id]; if (!x) return send(400, { error: { message: 'no video', code: 100 } });
        if (P.video_state === 'SCHEDULED') { const t = Number(P.scheduled_publish_time); if (!(t * 1000 > clock + 9 * 60000)) return send(400, { error: { message: 'Invalid scheduled_publish_time', code: 100 } }); }
        Object.assign(x, { state: P.video_state, at: P.scheduled_publish_time, desc: P.description, size: F.uploads[P.video_id] }); return send(200, { success: true });
      }
    }
    if (F.igPageOnly && /^\/ig\d\/media/.test(v) && tok === TOK) return send(400, { error: { message: '(#10) Application does not have permission for this action', code: 10 } });
    if ((m = /^\/(ig\d)\/media$/.exec(v)) && q.method === 'POST') { if (P.media_type !== 'REELS' || P.upload_type !== 'resumable') return send(400, { error: { message: 'bad', code: 100 } }); const id = 'c' + (++n); F.cons[id] = { ig: m[1], cap: P.caption, polls: 0 }; return send(200, { id, uri: 'https://rupload.facebook.com/ig-api-upload/v27.0/' + id }); }
    if ((m = /^\/(ig\d)\/media_publish$/.exec(v))) { const c = F.cons[P.creation_id]; if (!c || c.polls < F.igProcess) return send(400, { error: { message: 'Media ID is not available', code: 9007 } }); const id = 'm' + (++n); F.published.push({ ig: m[1], id, cap: c.cap, at: Date.now() }); return send(200, { id }); }
    if ((m = /^\/(c\d+)$/.exec(v))) { const c = F.cons[m[1]]; if (!c) return send(404, { error: { message: 'no', code: 100 } }); if (/status_code/.test(P.fields)) c.polls++; return send(200, { id: m[1], status_code: c.polls >= F.igProcess ? 'FINISHED' : 'IN_PROGRESS', video_status: { uploading_phase: { bytes_transferred: F.uploads[m[1]] || 0 } } }); }
    if ((m = /^\/(m\d+)$/.exec(v))) return send(200, { id: m[1], permalink: 'https://www.instagram.com/reel/' + m[1] + '/' });
    if ((m = /^\/(v\d+)$/.exec(v))) {
      const x = F.vids[m[1]]; if (!x) return send(404, { error: { message: 'gone', code: 100 } });
      if (q.method === 'DELETE') { F.deleted.push(m[1]); delete F.vids[m[1]]; return send(200, { success: true }); }
      const pubd = x.state === 'PUBLISHED' || (x.state === 'SCHEDULED' && Number(x.at) * 1000 <= clock);
      return send(200, { id: m[1], permalink_url: '/reel/' + m[1], status: { video_status: pubd ? 'ready' : 'processing', uploading_phase: { status: 'complete', bytes_transfered: F.uploads[m[1]] || 0 }, publishing_phase: { status: pubd ? 'complete' : 'not_started', publish_status: pubd ? 'published' : x.state === 'SCHEDULED' ? 'scheduled' : 'draft' } } });
    }
    send(404, { error: { message: 'unknown ' + v, code: 100 } });
  });
});

(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r118-'));
  const vid = path.join(dir, 'clip.mp4'); fs.writeFileSync(vid, Buffer.alloc(300000, 7));
  const notes = [], prog = [], awake = [];
  const M = makeMeta({ dataDir: dir, graph: base, rupload: base, now: () => clock, sleep: (ms) => new Promise((r) => setTimeout(r, 5)), pollMs: 1, notify: (a, b) => notes.push(a + ' | ' + b), onProgress: (p) => prog.push(p), keepAwake: (x) => awake.push(x) });

  // 1. no key
  let a = await M.accounts(); ok(!a.ok && a.noKey, 'no key: noKey');
  // 2. bad key rejected, not saved
  let s = await M.setToken('EAAbadbadbadbadbadbadbadbadbadbadbad'); ok(!s.ok && /stopped working|expired/.test(s.error), 'bad key refused: ' + s.error);
  ok(!M.hasKey(), 'bad key not kept');
  s = await M.setToken('hello'); ok(!s.ok, 'junk refused');
  // 3. good key
  s = await M.setToken('Bearer ' + TOK); ok(s.ok && s.who === 'Batusha Poster', 'key saved, who = system user');
  ok(fs.statSync(path.join(dir, 'meta.token')).mode % 512 === 0o600, 'token file is 600');
  a = await M.accounts();
  const ids = a.accounts.map((x) => x._id).join(',');
  ok(ids === 'meta:fb:p1,meta:ig:ig1,meta:fb:p2', 'pages + linked IG, paged: ' + ids);
  ok(!JSON.stringify(a).includes('EAApagetoken'), 'page tokens never leave the module');
  ok(a.accounts.find((x) => x._id === 'meta:ig:ig1').profileName === 'Vigan Remodeling', 'IG carries the Page name (client matching)');

  // 4. post now to FB + IG
  F.calls = [];
  let r = await M.post({ file: vid, caption: 'Tile reveal #remodel', title: 'Tile', accountIds: ['meta:fb:p1', 'meta:ig:ig1'], at: null });
  ok(r.ok && /^mt_/.test(r.id), 'post now returns an id');
  ok(prog.length > 0 && prog[prog.length - 1].size === 600000, 'progress covers both uploads');
  for (let i = 0; i < 100 && (await M.get(r.id)).status !== 'published'; i++) await new Promise((q) => setTimeout(q, 20));
  let g = await M.get(r.id);
  ok(g.status === 'published', 'both published: ' + g.status + ' ' + JSON.stringify(g.platforms.map((x) => x.status + ':' + x.errorMessage)));
  ok(F.published.length === 1 && F.published[0].cap === 'Tile reveal #remodel', 'IG published with caption');
  const fbv = Object.values(F.vids).find((x) => x.state === 'PUBLISHED'); ok(fbv && fbv.desc === 'Tile reveal #remodel' && fbv.size === 300000, 'FB reel finished PUBLISHED with whole file + description');
  ok(g.platforms.find((x) => x.platform === 'instagram').platformPostUrl.startsWith('https://www.instagram.com/reel/'), 'IG permalink');
  ok(g.platforms.find((x) => x.platform === 'facebook').platformPostUrl === 'https://www.facebook.com/reel/' + Object.keys(F.vids).find((k) => F.vids[k] === fbv), 'FB permalink');
  ok(notes.some((x) => /^Posted: Tile/.test(x)), 'notification on posted');
  ok(F.lastUploadTok === TOK, 'IG upload uses the system user token (OAuth header)');

  // 5. later: FB is scheduled on Meta, IG waits for the Mac
  F.calls = []; const at = clock + 3 * 3600000;
  r = await M.post({ file: vid, caption: 'Later one', title: 'Later', accountIds: ['meta:fb:p1', 'meta:ig:ig1'], at });
  ok(r.ok && r.status === 'scheduled', 'later: scheduled');
  ok(JSON.stringify(r.mac) === '["Instagram"]', 'later: only Instagram needs the Mac');
  ok(F.calls.includes('POST /v27.0/p1/video_reels finish SCHEDULED'), 'FB scheduled on Meta');
  ok(!F.calls.some((c) => /ig1\/media/.test(c)), 'IG not touched yet');
  ok(M.macDue().length === 1 && M.macDue()[0].at === at, 'macDue lists it');
  // 20 min before: nothing; 15 min before: IG prepared (uploaded, processed), not published
  clock = at - 20 * 60000; await M.tick(); await new Promise((q) => setTimeout(q, 50)); ok(!F.calls.some((c) => /ig1\/media/.test(c)), '20 min before: not yet');
  ok(awake[awake.length - 1] === true, 'keeps the Mac awake when a post is due within 30 min');
  clock = at - 14 * 60000; await M.tick(); for (let i = 0; i < 50 && !M._jobs().find((j) => j.id === r.id).targets[1].state.match(/ready|failed/); i++) await new Promise((q) => setTimeout(q, 20));
  let J = M._jobs().find((j) => j.id === r.id);
  ok(J.targets[1].state === 'ready', 'IG prepared ahead: ' + J.targets[1].state + ' ' + (J.targets[1].prepErr || ''));
  ok(F.published.length === 1, 'not published early');
  clock = at + 30000; await M.tick(); for (let i = 0; i < 50 && J.targets[1].state !== 'published'; i++) await new Promise((q) => setTimeout(q, 20));
  ok(J.targets[1].state === 'published' && F.published.length === 2, 'IG published on time');
  g = await M.get(r.id); ok(g.status === 'published', 'FB picked up as published after its time: ' + g.status);

  // 6. missed: more than 2 h late → missed, no post; Post now → posts
  const at2 = clock + 3600000; r = await M.post({ file: vid, caption: 'm', title: 'Missed one', accountIds: ['meta:ig:ig1'], at: at2 });
  clock = at2 + 3 * 3600000; await M.tick(); await new Promise((q) => setTimeout(q, 50));
  J = M._jobs().find((j) => j.id === r.id); ok(J.status === 'missed' && F.published.length === 2, 'over 2 h late: missed, not posted');
  ok(notes.some((x) => /^Missed post: Missed one/.test(x)), 'missed notification');
  M.retry(r.id, null); for (let i = 0; i < 80 && J.status !== 'published'; i++) await new Promise((q) => setTimeout(q, 20));
  ok(J.status === 'published' && F.published.length === 3, 'Post now after missed: ' + J.status);
  // 6b. 1 h late (Mac woke up) → still posts
  const at3 = clock + 3600000; r = await M.post({ file: vid, caption: 'w', title: 'Woke', accountIds: ['meta:ig:ig1'], at: at3 });
  clock = at3 + 3600000; await M.tick(); J = M._jobs().find((j) => j.id === r.id); for (let i = 0; i < 80 && J.status !== 'published'; i++) await new Promise((q) => setTimeout(q, 20));
  ok(J.status === 'published', 'up to 2 h late: posts when the Mac wakes');

  // 7. cancel a scheduled FB → deleted on Meta
  r = await M.post({ file: vid, caption: 'c', title: 'Cancel me', accountIds: ['meta:fb:p1', 'meta:ig:ig1'], at: clock + 86400000 });
  const vidId = M._jobs().find((j) => j.id === r.id).targets[0].videoId;
  let c = await M.cancel(r.id); ok(c.ok && F.deleted.includes(vidId), 'cancel deletes the scheduled FB reel');
  ok(M._jobs().find((j) => j.id === r.id).status === 'canceled', 'job canceled');

  // 8. upload breaks once → resumes from what Meta got
  F.failUpload = 1; r = await M.post({ file: vid, caption: 'x', title: 'Flaky', accountIds: ['meta:fb:p1'], at: null });
  J = M._jobs().find((j) => j.id === r.id); for (let i = 0; i < 80 && J.status !== 'published'; i++) await new Promise((q) => setTimeout(q, 20));
  ok(J.status === 'published' && F.lastOffset === 4, 'upload resumed at the offset Meta reported (' + F.lastOffset + ')');

  // 9. view-only page refused before uploading
  F.perms = false; await M.accounts(true);
  r = await M.post({ file: vid, caption: 'x', accountIds: ['meta:fb:p2'], at: null }); ok(!r.ok && /view/.test(r.error), 'view-only page refused: ' + r.error);
  F.perms = true; await M.accounts(true);
  // 10. FB "later" under 10 min → the Mac posts it
  r = await M.post({ file: vid, caption: 'soon', title: 'Soon', accountIds: ['meta:fb:p2'], at: clock + 5 * 60000 });
  ok(r.ok && JSON.stringify(r.mac) === '["Facebook"]', 'FB under 10 min ahead: Mac posts it');
  // 11. file gone
  r = await M.post({ file: path.join(dir, 'nope.mp4'), accountIds: ['meta:fb:p1'] }); ok(!r.ok && /isn’t there/.test(r.error), 'missing file');
  // 12. restart: jobs come back from disk
  const M2 = makeMeta({ dataDir: dir, graph: base, rupload: base, now: () => clock, sleep: () => Promise.resolve(), pollMs: 1 });
  ok(M2.list().length === M.list().length && M2.macDue().length === 1, 'jobs survive a restart');
  // 13. test-without-posting
  F.calls = []; const before = F.published.length;
  const t = await M.test({ file: vid, accountIds: ['meta:fb:p1', 'meta:ig:ig1'] });
  ok(t.ok, 'test posting: ' + t.steps.map((x) => (x.ok ? '✓ ' : '× ') + x.t + (x.err ? ' (' + x.err + ')' : '')).join(' / '));
  ok(F.published.length === before && F.calls.includes('POST /v27.0/p1/video_reels finish DRAFT') && F.calls.some((x) => /^DELETE \/v27\.0\/v/.test(x)), 'test: FB draft deleted, nothing published');
  // 13b. Meta refuses the system user key for Instagram → the Page's own token is used, start to end
  F.igPageOnly = true; const pb = F.published.length;
  r = await M.post({ file: vid, caption: 'page token', title: 'PT', accountIds: ['meta:ig:ig1'], at: null });
  J = M._jobs().find((j) => j.id === r.id); for (let i = 0; i < 80 && !/published|failed/.test(J.status); i++) await new Promise((q) => setTimeout(q, 20));
  ok(J.status === 'published' && F.published.length === pb + 1 && F.lastUploadTok === PT.p1, 'Instagram falls back to the Page token: ' + J.status + ' ' + (J.targets[0].error || ''));
  F.igPageOnly = false;
  // 14. forget
  M.forget(); a = await M.accounts(); ok(a.noKey, 'forget removes the key');

  srv.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed', e && e.stack); process.exit(1); });
