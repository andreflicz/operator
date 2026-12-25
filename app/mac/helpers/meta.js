// Round 118: posting for clients through Meta Business Manager, straight to Meta (no Zernio).
// One Business Manager "system user" token covers every client Page (and the Instagram account linked to it) that is
// assigned to that system user. The token lives in a file on this Mac (mode 600) and never reaches the page.
//
// Facebook Reels: uploaded to the Page; "Later" posts are scheduled on Meta itself (they go out Mac on or off) when the time
// is 10 min – 29 days away. Instagram Reels: Meta's API can't schedule, so this Mac posts them at the time: the video is
// uploaded and processed ~15 min ahead, then published on the minute. If the Mac was asleep, a post up to 2 hours late
// still goes out when it wakes; later than that it waits as "Missed" for Post now / a new time.
//
// Runs in Electron's main process and also under plain Node (the tests point graph/rupload at a fake local server).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), https = require('https');

const VER = 'v27.0';
const LATE_OK = 2 * 3600000;      // up to 2 hours late: still post
const PREP_AHEAD = 15 * 60000;    // Instagram: upload + process this long before the time
const FB_MIN = 10 * 60000, FB_MAX = 29 * 86400000; // Meta schedules Facebook Reels only in this window

function makeMeta(o) {
  o = o || {};
  const DIR = o.dataDir; fs.mkdirSync(DIR, { recursive: true });
  const TOKEN_F = path.join(DIR, 'meta.token'), JOBS_F = path.join(DIR, 'meta-posts.json');
  const GRAPH = (o.graph || 'https://graph.facebook.com').replace(/\/$/, ''), RUP = (o.rupload || 'https://rupload.facebook.com').replace(/\/$/, '');
  const ver = o.ver || VER, now = o.now || (() => Date.now()), sleep = o.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const POLL = o.pollMs || 10000, POLL_MAX = o.pollMax || 90; // ~15 min of processing at most
  const log = o.log || (() => {}), onChange = o.onChange || (() => {}), notify = o.notify || (() => {}), onProgress = o.onProgress || (() => {}), keepAwake = o.keepAwake || (() => {});
  let cache = null, cacheAt = 0, jobs = load(), busy = new Set(), ticking = false;

  // ---------- token ----------
  function token() { try { return fs.readFileSync(TOKEN_F, 'utf8').split('\n')[0].trim(); } catch (e) { return ''; } }
  function saveToken(t) { fs.writeFileSync(TOKEN_F, t + '\n', { mode: 0o600 }); try { fs.chmodSync(TOKEN_F, 0o600); } catch (e) {} cache = null; }

  // ---------- http ----------
  function req(method, url, o2) {
    o2 = o2 || {};
    return new Promise((res) => {
      let u; try { u = new URL(url); } catch (e) { return res({ status: 0, j: { error: { message: 'bad url' } } }); }
      const mod = u.protocol === 'http:' ? http : https, H = Object.assign({ Accept: 'application/json' }, o2.headers || {});
      let body = null;
      if (o2.form) { body = Buffer.from(new URLSearchParams(o2.form).toString()); H['Content-Type'] = 'application/x-www-form-urlencoded'; }
      if (body) H['Content-Length'] = body.length;
      if (o2.file) H['Content-Length'] = o2.file.size - o2.file.from;
      const rq = mod.request({ hostname: u.hostname, port: u.port || undefined, path: u.pathname + u.search, method, headers: H, timeout: o2.file ? 1800000 : 90000 }, (r) => {
        let t = ''; r.setEncoding('utf8'); r.on('data', (d) => { t += d; });
        r.on('end', () => { let j = null; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 400) }; } res({ status: r.statusCode, j }); });
      });
      rq.on('timeout', () => { rq.destroy(new Error('Meta took too long')); });
      rq.on('error', (e) => res({ status: 0, j: { error: { message: e.code === 'ENOTFOUND' || e.code === 'EAI_AGAIN' ? 'no internet' : String(e.message) } } }));
      if (o2.file) {
        const st = fs.createReadStream(o2.file.path, { start: o2.file.from }); let sent = o2.file.from;
        st.on('data', (c) => { sent += c.length; try { o2.file.prog && o2.file.prog(sent, o2.file.size); } catch (e) {} });
        st.on('error', (e) => rq.destroy(e));
        st.pipe(rq);
      } else rq.end(body || undefined);
    });
  }
  const G = (p) => GRAPH + '/' + ver + p;
  async function api(method, p, params, tok) {
    const q = Object.assign({}, params || {}, { access_token: tok || token() });
    const r = method === 'GET' || method === 'DELETE' ? await req(method, G(p) + (p.includes('?') ? '&' : '?') + new URLSearchParams(q)) : await req(method, G(p), { form: q });
    return r;
  }
  // Meta's errors in plain words
  function why(r, who) {
    const e = (r && r.j && r.j.error) || {}, c = Number(e.code), sub = Number(e.error_subcode), m = e.error_user_msg || e.message || (r && r.status ? 'Meta said ' + r.status : 'Couldn’t reach Meta');
    if (/no internet/.test(m)) return 'No internet right now.';
    if (c === 190) return 'The Meta key stopped working (' + (sub === 463 ? 'it expired' : sub === 460 ? 'a password changed' : 'expired or removed') + '). Make a new one in Business Settings → System users and paste it in Posting.';
    if (c === 10 || c === 200 || (c >= 200 && c < 300)) return 'Meta won’t let the key post' + (who ? ' to ' + who : '') + '. In Business Settings, assign that Page (and its Instagram) to the system user with Content / Full control, then make a new key with pages_manage_posts, instagram_content_publish.';
    if (c === 4 || c === 17 || c === 32 || c === 613 || c === 9) return 'Meta’s posting limit for now (Pages get ~30 Reels a day). Try again later.';
    if (c === 368) return 'Meta blocked this for now (it thinks it’s spammy). Try later or post it in Business Suite.';
    if (c === 100 && /scheduled_publish_time/i.test(m)) return 'Meta only schedules Facebook posts 10 minutes to 29 days ahead.';
    return String(m).slice(0, 300);
  }

  // ---------- accounts: every Page the key can use, plus its linked Instagram ----------
  async function accounts(force) {
    const t = token(); if (!t) return { ok: false, noKey: true, error: 'no Meta key' };
    if (!force && cache && now() - cacheAt < 10 * 60000) return cache;
    const me = await api('GET', '/me', { fields: 'id,name' }, t);
    if (me.status !== 200) return { ok: false, error: why(me), status: me.status, bad: me.j && me.j.error && me.j.error.code === 190 };
    const pages = []; let after = '', n = 0;
    do {
      const r = await api('GET', '/me/accounts', Object.assign({ fields: 'id,name,access_token,tasks,instagram_business_account{id,username,name}', limit: '100' }, after ? { after } : {}), t);
      if (r.status !== 200) return { ok: false, error: why(r), status: r.status };
      (r.j.data || []).forEach((p) => pages.push(p));
      after = r.j.paging && r.j.paging.next && r.j.paging.cursors ? r.j.paging.cursors.after : '';
    } while (after && ++n < 20);
    const L = [], tok = {};
    pages.forEach((p) => {
      const tasks = Array.isArray(p.tasks) ? p.tasks : null, can = !tasks || tasks.includes('CREATE_CONTENT') || tasks.includes('MANAGE');
      tok[p.id] = p.access_token || '';
      L.push({ _id: 'meta:fb:' + p.id, platform: 'facebook', displayName: p.name, username: '', profileName: p.name, provider: 'meta', pageId: p.id, canPost: can && !!p.access_token });
      const ig = p.instagram_business_account;
      if (ig && ig.id) L.push({ _id: 'meta:ig:' + ig.id, platform: 'instagram', displayName: ig.name || ig.username || p.name, username: ig.username || '', profileName: p.name, provider: 'meta', pageId: p.id, igId: ig.id, canPost: can });
    });
    cache = { ok: true, who: me.j.name || '', id: me.j.id, accounts: L, tokens: tok }; cacheAt = now();
    return cache;
  }
  const pub = (c) => (c && c.ok ? { ok: true, who: c.who, accounts: c.accounts.map((a) => Object.assign({}, a)) } : c);

  async function setToken(t) {
    t = String(t || '').trim().replace(/^Bearer\s+/i, '');
    if (!/^[A-Za-z0-9_|.-]{30,}$/.test(t)) return { ok: false, error: 'That doesn’t look like a Meta access token (a long code that usually starts with EAA).' };
    const old = token(); saveToken(t);
    const r = await accounts(true);
    if (!r.ok && (r.bad || r.status === 400 || r.status === 401)) { if (old) saveToken(old); else forget(); return { ok: false, error: r.error }; }
    return r.ok ? pub(r) : { ok: true, unchecked: true, error: r.error };
  }
  // Round 140: the team reads through the same key (GET only: nothing here can post, spend or change anything)
  async function read(p, params) {
    const t = token(); if (!t) return { ok: false, noKey: true, error: 'no Meta key' };
    p = String(p || ''); if (!/^\/[A-Za-z0-9_\/.-]{1,200}$/.test(p) || p.includes('..')) return { ok: false, error: 'bad path' };
    const q = {}; Object.keys(params || {}).forEach((k) => { if (!/token/i.test(k)) q[k] = String(params[k]).slice(0, 2000); });
    const r = await api('GET', p, q, t);
    if (r.status !== 200) return { ok: false, status: r.status, error: why(r) };
    return { ok: true, data: r.j };
  }
  function forget() { try { fs.rmSync(TOKEN_F, { force: true }); } catch (e) {} cache = null; return { ok: true }; }
  function hasKey() { return !!token(); }

  // ---------- jobs (kept on disk so a restart doesn't lose a scheduled Instagram post) ----------
  function load() { try { const j = JSON.parse(fs.readFileSync(JOBS_F, 'utf8')); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
  function save() { try { const keep = jobs.filter((j) => !/^(published|canceled)$/.test(j.status) || now() - (j.done || j.created) < 30 * 86400000); jobs = keep; fs.writeFileSync(JOBS_F + '.tmp', JSON.stringify(jobs)); fs.renameSync(JOBS_F + '.tmp', JOBS_F); } catch (e) { log('meta save ' + e.message); } }
  const find = (id) => jobs.find((j) => j.id === id);
  function rollup(j) {
    const has = (re) => j.targets.some((t) => re.test(t.state)), prev = j.status;
    j.status = j.targets.every((t) => t.state === 'canceled') ? 'canceled'
      : has(/^(uploading|processing|publishing)$/) ? 'posting'
      : has(/^missed$/) ? 'missed'
      : has(/^(waiting|ready|scheduled)$/) ? (has(/^failed$/) ? 'partial' : 'scheduled')
      : has(/^failed$/) ? (has(/^published$/) ? 'partial' : 'failed') : 'published';
    if (j.status !== prev && /^(published|failed|partial|canceled)$/.test(j.status)) j.done = now();
    return j.status !== prev;
  }
  function changed(j, say) {
    rollup(j); save(); try { onChange(view(j)); } catch (e) {}
    if (say) try { notify(say[0], say[1]); } catch (e) {}
    awake();
  }
  const NAME = { fb: 'Facebook', ig: 'Instagram' };
  function view(j) {
    return { ok: true, id: j.id, status: j.status, at: j.at || null, platforms: j.targets.map((t) => ({ platform: t.kind === 'ig' ? 'instagram' : 'facebook', accountId: t.acc, name: t.name, status: t.state, mode: t.mode, platformPostUrl: t.url || '', errorMessage: t.error || '' })) };
  }

  // ---------- upload (rupload.facebook.com), resumes from where it stopped ----------
  const rup = (u) => String(u).replace(/^https:\/\/rupload\.facebook\.com/, RUP);
  async function upload(url, tok, file, prog, statusOf) {
    const size = fs.statSync(file).size; let from = 0, tries = 0, last = null;
    while (tries++ < 4) {
      const r = await req('POST', rup(url), { headers: { Authorization: 'OAuth ' + tok, offset: String(from), file_size: String(size), 'Content-Type': 'application/octet-stream' }, file: { path: file, from, size, prog } });
      if (r.status >= 200 && r.status < 300 && r.j && r.j.success !== false) return { ok: true };
      last = r; if (r.j && r.j.debug_info && r.j.debug_info.retriable === false) break;
      await sleep(3000 * tries);
      const s = statusOf ? await statusOf() : null; from = s && s > 0 && s < size ? s : 0;
    }
    return { ok: false, error: 'Upload failed: ' + why(last) };
  }

  // ---------- one target ----------
  async function fbUpload(j, t, tokens, prog, mode) {
    const ptok = tokens[t.pageId]; if (!ptok) throw new Error('The key can’t use the Page “' + t.name + '” any more.');
    const st = await api('POST', '/' + t.pageId + '/video_reels', { upload_phase: 'start' }, ptok);
    if (st.status !== 200 || !st.j.video_id) throw new Error(why(st, t.name));
    t.videoId = st.j.video_id; t.state = 'uploading'; save();
    const up = await upload(st.j.upload_url || (RUP + '/video-upload/' + ver + '/' + t.videoId), ptok, j.file, prog, async () => { const s = await api('GET', '/' + t.videoId, { fields: 'status' }, ptok); return s.j && s.j.status && s.j.status.uploading_phase && (s.j.status.uploading_phase.bytes_transfered || s.j.status.uploading_phase.bytes_transferred); });
    if (!up.ok) throw new Error(up.error);
    const P = { upload_phase: 'finish', video_id: t.videoId, description: j.caption || '' };
    if (j.title) P.title = j.title;
    if (mode === 'schedule') { P.video_state = 'SCHEDULED'; P.scheduled_publish_time = String(Math.floor(j.at / 1000)); } else P.video_state = 'PUBLISHED';
    const fin = await api('POST', '/' + t.pageId + '/video_reels', P, ptok);
    if (fin.status !== 200 || (fin.j && fin.j.success === false)) throw new Error(why(fin, t.name));
    t.state = mode === 'schedule' ? 'scheduled' : 'publishing'; t.mode = mode === 'schedule' ? 'meta' : t.mode; save();
  }
  async function fbCheck(t, tokens) {
    const ptok = tokens[t.pageId]; if (!ptok || !t.videoId) return;
    const s = await api('GET', '/' + t.videoId, { fields: 'status,permalink_url' }, ptok); if (s.status !== 200) return;
    const S = s.j.status || {}, ps = S.publishing_phase || {}, vs = String(S.video_status || '');
    if (s.j.permalink_url) t.url = /^https?:/.test(s.j.permalink_url) ? s.j.permalink_url : 'https://www.facebook.com' + s.j.permalink_url;
    if (ps.publish_status === 'published' || (vs === 'ready' && ps.status === 'complete')) { t.state = 'published'; t.postedAt = now(); }
    else if (/error|failed|expired/.test(vs) || ps.status === 'error' || ps.publish_status === 'error' || (S.processing_phase || {}).status === 'error') { t.state = 'failed'; t.error = ((S.processing_phase || {}).errors || []).map((e) => e.message).join(' · ') || 'Facebook couldn’t process the video (' + vs + ').'; }
  }
  // Instagram calls use the system user key; if Meta refuses it for Instagram (permissions), the linked Page's own token
  const refused = (r) => r && r.j && r.j.error && [10, 200, 3, 100].includes(Number(r.j.error.code)) && !(Number(r.j.error.code) === 100 && !/permission|access|token|support/i.test(r.j.error.message || ''));
  async function igCreate(t, caption) {
    let tok = t.igTok === 'page' ? '' : token(), c = tok ? await api('POST', '/' + t.igId + '/media', { media_type: 'REELS', upload_type: 'resumable', caption }, tok) : null;
    if (!c || (refused(c) && t.pageId)) { const a = await accounts(); const pt = a.ok && a.tokens[t.pageId]; if (pt) { const c2 = await api('POST', '/' + t.igId + '/media', { media_type: 'REELS', upload_type: 'resumable', caption }, pt); if (c2.status === 200 || !c) { tok = pt; c = c2; t.igTok = 'page'; } } }
    return { c, tok };
  }
  async function igPrep(j, t, prog) {
    const { c, tok } = await igCreate(t, j.caption || '');
    if (c.status !== 200 || !c.j.id) throw new Error(why(c, '@' + t.name));
    t.containerId = c.j.id; t.prepAt = now(); t.state = 'uploading'; save();
    const up = await upload(c.j.uri || (RUP + '/ig-api-upload/' + ver + '/' + t.containerId), tok, j.file, prog, async () => { const s = await api('GET', '/' + t.containerId, { fields: 'video_status' }, tok); const u = s.j && s.j.video_status && s.j.video_status.uploading_phase; return u && (u.bytes_transferred || u.bytes_transfered); });
    if (!up.ok) throw new Error(up.error);
    t.state = 'processing'; save();
    for (let i = 0; i < POLL_MAX; i++) {
      const s = await api('GET', '/' + t.containerId, { fields: 'status_code,status' }, tok);
      const sc = s.j && s.j.status_code;
      if (sc === 'FINISHED') { t.state = 'ready'; save(); return; }
      if (sc === 'ERROR' || sc === 'EXPIRED') throw new Error('Instagram couldn’t process the video: ' + (s.j.status || sc) + '. It needs to be a 3 sec – 15 min vertical MP4/MOV.');
      if (s.status !== 200 && s.j && s.j.error && s.j.error.code === 190) throw new Error(why(s));
      await sleep(POLL);
    }
    throw new Error('Instagram was still processing the video after 15 minutes.');
  }
  async function igPublish(t) {
    let tok = token(); if (t.igTok === 'page') { const a = await accounts(); tok = (a.ok && a.tokens[t.pageId]) || tok; }
    const r = await api('POST', '/' + t.igId + '/media_publish', { creation_id: t.containerId }, tok);
    if (r.status !== 200 || !r.j.id) throw new Error(why(r, '@' + t.name));
    t.mediaId = r.j.id; t.state = 'published'; t.postedAt = now();
    const l = await api('GET', '/' + t.mediaId, { fields: 'permalink' }, tok); if (l.status === 200 && l.j.permalink) t.url = l.j.permalink;
  }
  // publish one target now (prepare first if needed)
  async function go(j, t, prog) {
    if (busy.has(t)) return; busy.add(t); awake();
    try {
      if (!fs.existsSync(j.file)) throw new Error('The video file isn’t there anymore (' + path.basename(j.file) + ').');
      const c = await accounts(); if (!c.ok) throw new Error(c.error);
      if (t.kind === 'fb') { await fbUpload(j, t, c.tokens, prog, 'now'); for (let i = 0; i < 30 && t.state === 'publishing'; i++) { await sleep(POLL); await fbCheck(t, c.tokens); save(); } if (t.state === 'publishing') { t.state = 'published'; t.postedAt = now(); } }
      else { if (t.state !== 'ready' || !t.containerId || now() - (t.prepAt || 0) > 23 * 3600000) await igPrep(j, t, prog); t.state = 'publishing'; save(); await igPublish(t); }
      t.error = '';
    } catch (e) { t.state = 'failed'; t.error = String(e.message || e).slice(0, 400); }
    finally { busy.delete(t); }
    const nm = NAME[t.kind] + (t.name ? ' · ' + t.name : '');
    changed(j, t.state === 'published' ? ['Posted: ' + (j.title || 'video'), nm] : t.state === 'failed' ? ['A post failed: ' + (j.title || 'video'), nm + ': ' + t.error] : null);
  }
  async function prep(j, t) {
    if (busy.has(t)) return; busy.add(t); awake();
    try { if (!fs.existsSync(j.file)) throw new Error('The video file isn’t there anymore (' + path.basename(j.file) + ').'); await igPrep(j, t, null); }
    catch (e) { t.state = 'waiting'; t.prepErr = String(e.message || e).slice(0, 300); t.prepTries = (t.prepTries || 0) + 1; log('meta prep ' + t.prepErr); }
    finally { busy.delete(t); }
    changed(j);
  }

  // ---------- post: what the Post button sends ----------
  // p = {file, caption, title, accountIds:[...], at: ms or null}
  async function post(p) {
    p = p || {};
    const c = await accounts(); if (!c.ok) return { ok: false, error: c.error };
    if (!p.file || !fs.existsSync(p.file)) return { ok: false, error: 'The video file isn’t there anymore.' };
    const at = p.at ? Number(p.at) : null;
    if (at && at < now() - 60000) return { ok: false, error: 'That time already passed' };
    const targets = [];
    for (const id of p.accountIds || []) {
      const a = c.accounts.find((x) => x._id === id); if (!a) return { ok: false, error: 'That account isn’t in your Meta key any more. Refresh the accounts.' };
      if (!a.canPost) return { ok: false, error: 'The key can only view “' + a.displayName + '”. Give the system user Content access to it in Business Settings.' };
      targets.push({ acc: a._id, kind: a.platform === 'instagram' ? 'ig' : 'fb', pageId: a.pageId, igId: a.igId || null, name: a.platform === 'instagram' ? (a.username || a.displayName) : a.displayName, state: 'waiting', mode: 'mac' });
    }
    if (!targets.length) return { ok: false, error: 'Pick where it goes' };
    const j = { id: 'mt_' + now().toString(36) + Math.random().toString(36).slice(2, 7), file: p.file, caption: String(p.caption || ''), title: String(p.title || ''), at: at || null, created: now(), status: 'scheduled', targets };
    jobs.push(j); save();
    const size = fs.statSync(p.file).size, ups = targets.filter((t) => !at || (t.kind === 'fb' && at - now() > FB_MIN && at - now() < FB_MAX)).length || 1; let k = 0;
    const prog = (sent) => onProgress({ sent: k * size + sent, size: ups * size });
    // Facebook "later" inside Meta's window: scheduled on Meta now (goes out Mac on or off)
    for (const t of targets) {
      if (at && t.kind === 'fb' && at - now() > FB_MIN && at - now() < FB_MAX) {
        try { await fbUpload(j, t, c.tokens, prog, 'schedule'); } catch (e) { t.state = 'failed'; t.error = String(e.message || e).slice(0, 400); }
        k++;
      }
    }
    // "Now": upload here and now (the sheet waits for the upload), the rest finishes in the background
    if (!at) {
      // uploads one after another (the sheet waits for them); Meta's processing + publishing carry on in the background
      for (let i = 0; i < targets.length; i++) { const t = targets[i]; const pr = go(j, t, (s) => { k = i; prog(s); }); await Promise.race([pr, waitUploaded(t)]); }
    }
    changed(j);
    if (at) tick();
    const v = view(j); v.mac = targets.filter((t) => t.mode === 'mac' && at).map((t) => NAME[t.kind]);
    const bad = targets.filter((t) => t.state === 'failed');
    if (bad.length === targets.length) return { ok: false, error: bad.map((t) => NAME[t.kind] + ': ' + t.error).join(' · '), id: j.id };
    return v;
  }
  // resolves once a target is past uploading (so the sheet can close while Meta processes it)
  function waitUploaded(t) { return new Promise((r) => { const f = () => (/^(processing|publishing|published|failed|ready|scheduled)$/.test(t.state) ? r() : setTimeout(f, 300)); f(); }); }

  async function get(id) {
    const j = find(id); if (!j) return { ok: false, status: 404 };
    const fbs = j.targets.filter((t) => t.kind === 'fb' && /^(scheduled|publishing)$/.test(t.state) && t.videoId && !busy.has(t));
    if (fbs.length && (!j.at || now() >= j.at - 60000 || j.targets.some((t) => t.state === 'publishing'))) {
      const c = await accounts(); if (c.ok) { for (const t of fbs) await fbCheck(t, c.tokens); changed(j); }
    }
    return view(j);
  }
  async function cancel(id) {
    const j = find(id); if (!j) return { ok: true };
    const c = await accounts(); let err = '';
    for (const t of j.targets) {
      if (t.state === 'published' || t.state === 'canceled') continue;
      if (t.kind === 'fb' && t.videoId && t.state === 'scheduled' && c.ok) { const r = await api('DELETE', '/' + t.videoId, {}, c.tokens[t.pageId]); if (!(r.status === 200 && r.j && r.j.success !== false)) { err = why(r, t.name); continue; } }
      t.state = 'canceled';
    }
    changed(j); return err ? { ok: false, error: err } : { ok: true };
  }
  // Missed → post now, or a new time
  function retry(id, at) {
    const j = find(id); if (!j) return { ok: false, error: 'not found' };
    j.at = at ? Number(at) : now();
    j.targets.forEach((t) => { if (/^(missed|failed|waiting|ready)$/.test(t.state)) { t.state = t.state === 'ready' && !at ? 'ready' : 'waiting'; t.error = ''; t.mode = 'mac'; t.prepTries = 0; } });
    changed(j); tick(); return view(j);
  }

  // ---------- the clock: every 30 s (and when the Mac wakes) ----------
  async function tick() {
    if (ticking) return; ticking = true;
    try {
      const T = now();
      for (const j of jobs) {
        if (!/^(scheduled|partial|posting|missed)$/.test(j.status) || !j.at) continue;
        for (const t of j.targets) {
          if (t.mode !== 'mac' || busy.has(t) || !/^(waiting|ready)$/.test(t.state)) continue;
          if (T >= j.at) {
            if (T - j.at > LATE_OK && !j.retried) { t.state = 'missed'; t.error = 'The Mac was off or asleep at ' + new Date(j.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + '.'; changed(j, ['Missed post: ' + (j.title || 'video'), NAME[t.kind] + ' didn’t go out (the Mac was asleep). Open Posting → Post now or pick a new time.']); continue; }
            go(j, t, null);
          } else if (t.kind === 'ig' && t.state === 'waiting' && T >= j.at - PREP_AHEAD && (t.prepTries || 0) < 3) prep(j, t);
        }
      }
      // stuck after a restart: uploads that never finished start over; processing ones keep being checked
      for (const j of jobs) for (const t of j.targets) {
        if (busy.has(t)) continue;
        if (t.state === 'uploading') { t.state = 'waiting'; t.mode = 'mac'; if (!j.at) j.at = T; changed(j); }
        else if (t.state === 'processing' && t.kind === 'ig') { t.state = 'waiting'; changed(j); }
        else if (t.state === 'publishing' && t.kind === 'fb') get(j.id);
        else if (t.state === 'publishing' && t.kind === 'ig' && !t.mediaId) { t.state = 'waiting'; changed(j); }
      }
    } finally { ticking = false; awake(); }
  }
  // keep the Mac from idle-sleeping when a post it has to send is close (lid shut still sleeps)
  function awake() {
    const T = now(), need = busy.size > 0 || jobs.some((j) => /^(scheduled|partial|posting)$/.test(j.status) && j.targets.some((t) => t.mode === 'mac' && /^(waiting|ready|uploading|processing|publishing)$/.test(t.state)) && j.at && j.at - T < 30 * 60000 && T - j.at < LATE_OK);
    try { keepAwake(need); } catch (e) {}
  }
  function list() { return jobs.map(view); }
  // the next posts this Mac has to send itself (for the "keep the Mac on" note)
  function macDue() { return jobs.filter((j) => /^(scheduled|partial)$/.test(j.status) && j.at && j.targets.some((t) => t.mode === 'mac' && /^(waiting|ready)$/.test(t.state))).map((j) => ({ id: j.id, at: j.at, title: j.title })).sort((a, b) => a.at - b.at); }

  // ---------- test without posting: FB = a draft that gets deleted, IG = a container that's never published ----------
  async function test(p) {
    const S = [], step = (t, ok, err) => { S.push({ t, ok: !!ok, err: ok ? '' : String(err || '') }); return !!ok; };
    const c = await accounts(true);
    if (!step('Meta key works' + (c.ok && c.who ? ' (' + c.who + ')' : ''), c.ok, c.error)) return { ok: false, steps: S };
    const A = c.accounts.filter((a) => (p.accountIds || []).includes(a._id)); if (!A.length) A.push(...c.accounts.filter((a) => a.canPost).slice(0, 2));
    step(c.accounts.filter((a) => a.platform === 'facebook').length + ' Pages, ' + c.accounts.filter((a) => a.platform === 'instagram').length + ' Instagram accounts', c.accounts.length > 0, 'No Pages are assigned to this system user yet.');
    for (const a of A) {
      const nm = a.platform === 'instagram' ? 'Instagram @' + (a.username || a.displayName) : 'Facebook ' + a.displayName;
      if (!a.canPost) { step(nm + ': can post', false, 'View only. Give the system user Content access to it.'); continue; }
      try {
        if (a.platform === 'facebook') {
          const ptok = c.tokens[a.pageId], st = await api('POST', '/' + a.pageId + '/video_reels', { upload_phase: 'start' }, ptok);
          if (!step(nm + ': upload allowed', st.status === 200 && st.j.video_id, why(st, a.displayName))) continue;
          const up = await upload(st.j.upload_url || (RUP + '/video-upload/' + ver + '/' + st.j.video_id), ptok, p.file, null, null);
          if (step(nm + ': upload', up.ok, up.error)) { const f = await api('POST', '/' + a.pageId + '/video_reels', { upload_phase: 'finish', video_id: st.j.video_id, video_state: 'DRAFT', description: 'Operator test (draft)' }, ptok); step(nm + ': saved as a draft', f.status === 200, why(f)); }
          const d = await api('DELETE', '/' + st.j.video_id, {}, ptok); step(nm + ': draft deleted', d.status === 200, why(d));
        } else {
          const x = { igId: a.igId, pageId: a.pageId }, { c: cr, tok } = await igCreate(x, 'Operator test');
          if (!step(nm + ': upload allowed', cr.status === 200 && cr.j.id, why(cr, '@' + a.username))) continue;
          const up = await upload(cr.j.uri || (RUP + '/ig-api-upload/' + ver + '/' + cr.j.id), tok, p.file, null, null);
          step(nm + ': upload (never published)', up.ok, up.error);
        }
      } catch (e) { step(nm, false, e.message); }
    }
    return { ok: S.every((s) => s.ok), steps: S };
  }

  return { hasKey, setToken, forget, read, accounts: async (f) => pub(await accounts(f)), post, get, cancel, retry, tick, list, macDue, test, _jobs: () => jobs, VER: ver };
}
module.exports = { makeMeta, LATE_OK, PREP_AHEAD, FB_MIN, FB_MAX };
