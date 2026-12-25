# opfx.tools: what the editor measures — transcripts, voice levels, steadiness, the voice cleaner, checks on a finished video.
import os, sys, json, wave, re, subprocess as sp, hashlib, math
import numpy as np
from . import eng

def _c(*a): d = os.path.join(eng.CACHE, *a[:-1]); os.makedirs(d, exist_ok=True); return os.path.join(d, a[-1])

# ---------- audio at 16k (levels, transcripts)
def wav16(clip):
    p = _c('wav', eng.key(clip)+'.wav')
    if not os.path.exists(p): sp.run([eng.FF, '-nostdin', '-v', 'error', '-y', '-i', eng.path(clip), '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', p+'.tmp.wav'], check=True); os.replace(p+'.tmp.wav', p)
    return p
_db = {}
def levels(clip):
    "dB per 20 ms"
    k = eng.key(clip)
    if k not in _db:
        w = wave.open(wav16(clip)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16)/32768.; h = 320; n = len(x)//h
        _db[k] = 20*np.log10(np.sqrt((x[:n*h].reshape(n, h)**2).mean(1))+1e-6)
    return _db[k]
def level(clip, t):
    d = levels(clip); i = int(t/.02); return d[i] if 0 <= i < len(d) else -99

# ---------- transcripts (faster-whisper small.en, word times; cached per clip)
_M = None
def model():
    global _M
    if _M is None:
        import logging, warnings; warnings.filterwarnings('ignore'); logging.getLogger('faster_whisper').setLevel(logging.ERROR)
        import ctranslate2; ctranslate2.set_log_level(logging.ERROR)
        from faster_whisper import WhisperModel
        try: _M = WhisperModel('small.en', compute_type='int8', cpu_threads=4, local_files_only=True)
        except Exception: _M = WhisperModel('small.en', compute_type='int8', cpu_threads=4)
    return _M
def transcribe_file(p, prompt=None, start=None, dur=None):
    x = p
    if start is not None:
        x = _c('tmp', hashlib.md5(f'{p}{start}{dur}'.encode()).hexdigest()[:10]+'.wav')
        sp.run([eng.FF, '-nostdin', '-v', 'error', '-y', '-ss', f'{start:.3f}']+(['-t', f'{dur:.3f}'] if dur else [])+['-i', p, '-vn', '-ac', '1', '-ar', '16000', x], check=True)
    segs, _ = model().transcribe(x, word_timestamps=True, vad_filter=prompt is None, condition_on_previous_text=False, beam_size=5, initial_prompt=prompt)
    o = (start or 0)
    return [(round(w.start+o, 2), round(w.end+o, 2), w.word.strip()) for s in segs for w in s.words]
def words(clip):
    p = _c('tr', eng.key(clip)+'.json')
    if not os.path.exists(p): json.dump(transcribe_file(wav16(clip)), open(p, 'w'))
    return [tuple(w) for w in json.load(open(p))]

# ---------- speech islands (exact edges from the level, not the transcript)
def islands(clip, a, b, thr=None):
    d = levels(clip); i0, i1 = int(a/.02), int(b/.02); x = d[i0:i1]
    if not len(x): return []
    thr = thr if thr is not None else (np.percentile(x, 15)+np.percentile(x, 97))/2-4
    on = x > thr; out = []; s = None; last = None
    for i, v in enumerate(on):
        if v:
            if s is None: s = i
            last = i
        elif s is not None and i-last > 9:
            if last-s > 2: out.append((round(a+s*.02, 2), round(a+last*.02+.02, 2), round(float(x[s:last+1].max()))))
            s = None
    if s is not None: out.append((round(a+s*.02, 2), round(a+last*.02, 2), round(float(x[s:].max()))))
    return out

# ---------- cut edges at 5 ms (Round 114). Where words run together, a cut starts inside the word before ("-ture because",
# "wall We") and the viewer hears it. Speech recognition can't hear a leaked syllable, so this goes by the level of the
# cleaned voice: a cut is safe only inside a real pause.
_E5 = {}
def _env5_all(clip):
    "the whole clip's level every 5 ms (10 ms window) of the voice the render uses; once per clip (memory + disk cache)"
    f = eng.voice_file(clip); k = eng.key(clip)+('-vox' if f != eng.path(clip) else '')
    if k in _E5: return _E5[k]
    c = _c('env5', k+'.npy')
    try:
        if os.path.getmtime(c) >= os.path.getmtime(f): _E5[k] = np.load(c); return _E5[k]
    except OSError: pass
    x = eng.pcm(f); h = int(.005*eng.SR); n = max(0, len(x)//h-1)
    if n:
        p2 = (x[:(n+1)*h].reshape(n+1, h)**2).mean(1); e = 20*np.log10(np.sqrt((p2[:-1]+p2[1:])/2)+1e-7)
    else: e = np.zeros(0)
    e = e.astype(np.float32)
    try: np.save(c+'.tmp.npy', e); os.replace(c+'.tmp.npy', c)
    except OSError: pass
    _E5[k] = e; return e
def env5(clip, a, b):
    "level (dB) every 5 ms (10 ms window) of the voice the render uses (cleaned if vox ran), from a to b seconds"
    E = _env5_all(clip); i0 = max(0, int(round(a/.005))); i1 = max(i0, int(round(b/.005)))
    return i0*.005, E[i0:i1]
def _floor(clip, t, span=2.):
    "the room's level near t (10th percentile over ±span s): a real pause sits within ~5 dB of it"
    _, e = env5(clip, max(0, t-span), t+span); return float(np.percentile(e, 10)) if len(e) else -40.
def pauses(clip, a, b, over=5, min_s=.04, fl=None):
    "real pauses in [a, b]: at least min_s within `over` dB of the room's level -> [(start, end)]"
    a0, e = env5(clip, a, b)
    if not len(e): return []
    fl = fl if fl is not None else _floor(clip, (a+b)/2); q = e <= fl+over; out = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j-i)*.005 >= min_s-1e-9: out.append((round(a0+i*.005, 3), round(a0+j*.005+.005, 3)))
            i = j
        else: i += 1
    return out
def edge_check(clip, t, side='in', fl=None):
    """is a cut at t (side 'in' = the cut starts here, 'out' = it ends here) in a real pause?
    -> (ok, text). Not ok = the word before (in) or after (out) runs into this one, so part of it is heard."""
    fl = fl if fl is not None else _floor(clip, t)
    P = pauses(clip, t-.9, t+.9, fl=fl)
    if any(p[0] <= t+.01 and p[1] >= t-.04 for p in P) if side == 'in' else any(p[0] <= t+.04 and p[1] >= t-.01 for p in P):
        return True, 'in a pause'
    prev = [p for p in P if p[1] <= t]; nxt = [p for p in P if p[0] >= t]
    if side == 'out' and nxt and nxt[0][0] <= t+.25 and not (prev and prev[-1][1] > t-.12):
        a0, e = env5(clip, t-.03, nxt[0][0]+.005)
        if len(e) and all(e[k] <= e[:k+1].min()+4 for k in range(len(e))): return True, 'own word fading out into a pause'
    f = lambda p: f'{p[0]:.2f}-{p[1]:.2f}'
    if side == 'in':
        tip = ([f'nearest pause before {f(prev[-1])} (start a word earlier)'] if prev else [])+([f'nearest pause after {f(nxt[0])} (start a word later)'] if nxt else [])
        return False, 'RUN-IN: no pause before this word, the end of the word before would be heard. '+('; '.join(tip) or 'no pause within 0.9 s')
    tip = ([f'nearest pause after {f(nxt[0])} (end a word later)'] if nxt else [])+([f'nearest pause before {f(prev[-1])} (end a word earlier)'] if prev else [])
    return False, 'RUN-OUT: no pause after this word, the start of the next word would be heard. '+('; '.join(tip) or 'no pause within 0.9 s')
def clean_copies(clip, word, side='in', n=6):
    "the same word elsewhere in the clip with a real pause before it (side in) or after it (side out): borrow it"
    w0 = re.sub(r"[^a-z']", '', word.lower()); W = words(clip); out = []
    if not w0: return out
    for k, w in enumerate(W):
        if re.sub(r"[^a-z']", '', w[2].lower()) != w0: continue
        if side == 'in':
            P = pauses(clip, w[0]-.5, w[0]+.4); P = [p for p in P if p[0] <= w[0]+.1 and p[1] >= w[0]-.08 and (k == 0 or p[1] >= W[k-1][1]-.06)]
            if P and edge_check(clip, P[-1][1]-.01, 'in')[0]: out.append((round(P[-1][1]-.01, 3), w[0], w[1], ' '.join(x[2] for x in W[k:k+4])))
        else:
            P = pauses(clip, w[1]-.4, w[1]+.5); P = [p for p in P if p[1] >= w[1]-.1 and p[0] >= w[1]-.05 and p[0] <= w[1]+.12 and (k+1 >= len(W) or p[0] <= W[k+1][0]+.06)]
            if P and edge_check(clip, P[0][0]+.01, 'out')[0]: out.append((round(P[0][0]+.01, 3), w[0], w[1], ' '.join(x[2] for x in W[max(0, k-3):k+1])))
        if len(out) >= n: break
    return out

# ---------- steadiness and sharpness per second
def _shake(clip, start=0, dur=None, fps=8):
    "per frame: jitter (px at 1080 wide), smooth camera move, sharpness. steady() averages these per second; finest() slides over them"
    import cv2
    q = eng.probe(clip); dur = dur or max(0, q['dur']-start)
    p = sp.Popen([eng.FF, '-nostdin', '-v', 'error', '-hwaccel', 'videotoolbox', '-ss', f'{start:.3f}', '-t', f'{dur:.3f}', '-i', eng.path(clip), '-an', '-vf', f'fps={fps},scale=360:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=sp.PIPE)
    w = 360; h = int(round(360*q['h']/max(1, q['w'])/2)*2) or 640; fs = []; sh = []
    while True:
        b = p.stdout.read(w*h)
        if len(b) < w*h: break
        fs.append(np.frombuffer(b, np.uint8).reshape(h, w))
    p.wait(); P = [np.zeros(2)]
    for x, y in zip(fs, fs[1:]):
        pt = cv2.goodFeaturesToTrack(x, 300, .01, 8); M = None
        if pt is not None:
            nx, st, _ = cv2.calcOpticalFlowPyrLK(x, y, pt, None); ok = st[:, 0] == 1
            if ok.sum() > 10: M, _ = cv2.estimateAffinePartial2D(pt[ok], nx[ok])
        P.append(P[-1]+(M[:, 2] if M is not None else 0))
    for f in fs: sh.append(cv2.Laplacian(f, cv2.CV_64F).var())
    P = np.array(P)*3; k = max(3, fps//2); S = np.array([np.convolve(np.pad(P[:, i], k, mode='edge'), np.ones(2*k+1)/(2*k+1), 'valid') for i in range(2)]).T
    J = np.linalg.norm(P-S, axis=1); V = np.r_[0, np.linalg.norm(np.diff(S, axis=0), axis=1)]
    return J, V, np.array(sh, dtype=float)

def steady(clip, start=0, dur=None, fps=8):
    "per second: shake (px of jitter at 1080 wide, under ~2 is steady), pan (smooth camera move), sharp (higher = sharper)"
    J, V, sh = _shake(clip, start, dur, fps); fs = sh
    out = []
    for s in range(int(math.ceil(len(fs)/fps))):
        a, b = s*fps, min(len(fs), (s+1)*fps)
        if b > a: out.append(dict(t=round(start+s, 1), shake=round(float(J[a:b].mean()), 1), pan=round(float(V[a:b].mean()*fps), 0), sharp=round(float(np.mean(sh[a:b])), 0)))
    return out

def _shake_all(clip, fps=8):
    "the whole clip's per-frame numbers, kept in the cache (a take is measured once)"
    p = eng.path(clip); d = os.path.join(eng.CACHE, 'shake'); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, eng.key(p) + f'-{os.stat(p).st_size}-{fps}.npz')
    try:
        z = np.load(f); return z['J'], z['V'], z['S']
    except (OSError, ValueError, KeyError): pass
    J, V, S = _shake(p, 0, None, fps)
    try: np.savez(f + '.tmp.npz', J=J, V=V, S=S); os.replace(f + '.tmp.npz', f)
    except OSError: pass
    return J, V, S

def finest(clip, length=1.5, start=0, dur=None, n=3, fps=8, step=.25):
    """the steadiest sharp stretches of a take, of any length (1 to 2 s is enough for a shot): best first.
    Finer than best(): a window starts every quarter second, and one jerk inside it counts against it (worst = the 90th
    percentile of the jitter in the window). [{t_in, t_out, shake, worst, sharp, note}]"""
    J, V, S = _shake_all(clip, fps); N = len(S); w = max(2, int(round(length*fps)))
    lo = max(0, int(round(start*fps))); hi = N if dur is None else min(N, int(round((start+dur)*fps)))
    if hi - lo < w: return []
    med = float(np.median(S)) or 1; st = max(1, int(round(step*fps))); out = []
    for i in range(lo, hi-w+1, st):
        j = J[i:i+w]; mean = float(j.mean()); worst = float(np.percentile(j, 90)); sp_ = float(S[i:i+w].mean()); pan = float(V[i:i+w].mean()*fps)
        out.append((.6*mean + .4*worst + (0 if sp_ >= .8*med else 2.5) + (.5 if pan > 40 else 0), i, mean, worst, sp_, pan))
    out.sort(); got = []
    for x in out:
        if all(abs(x[1]-g[1]) >= w for g in got): got.append(x)
        if len(got) == n: break
    def note(g): return ('steady as it is' if g[2] < 1.2 and g[3] < 2 else 'stab=1' if g[2] < 2.5 and g[3] < 4.5 else 'stab=2, then look' if g[2] < 5 else 'too shaky: leave it') + (', sharp' if g[4] >= .8*med else ', soft') + (', camera moving' if g[5] > 40 else '')
    return [dict(t_in=round(g[1]/fps, 2), t_out=round((g[1]+w)/fps, 2), shake=round(g[2], 1), worst=round(g[3], 1), sharp=round(g[4]), note=note(g)) for g in got]

VIDEO_EXT = ('.mp4', '.mov', '.m4v', '.mxf', '.avi')
def pick(paths, length=1.5, cap=80):
    """every take compared: the steadiest stretch of each clip (folders are opened), steadiest first.
    [{clip, t_in, t_out, shake, worst, sharp, note, dur}] — use the first rows; a steady 1.5 s beats a longer shaky one."""
    clips = []
    for x in paths:
        if not os.path.isdir(x) and not os.path.isdir(os.path.join(os.environ.get('OP_FOOTAGE', ''), x)):
            clips.append(x); continue
        x = x if os.path.isdir(x) else os.path.join(os.environ.get('OP_FOOTAGE', ''), x)
        if os.path.isdir(x): clips += [os.path.join(x, f) for f in sorted(os.listdir(x)) if f.lower().endswith(VIDEO_EXT) and not f.startswith('.')]
        else: clips.append(x)
    rows = []
    for c in clips[:cap]:
        try:
            F = finest(c, length, n=1)
            if F: rows.append(dict(clip=c, dur=round(eng.probe(c)['dur'], 1), **F[0]))
        except (Exception, SystemExit) as e: rows.append(dict(clip=c, error=str(e)[:80], shake=99, worst=99))
    rows.sort(key=lambda r: .6*r['shake'] + .4*r['worst'] + (2.5 if 'soft' in r.get('note', '') else 0)); return rows

def best(clip, length=2.0, start=0, dur=None):
    "the steadiest sharp stretches of a clip: [(in, out, shake, sharp, note)], best first (from steady())"
    R = steady(clip, start, dur)
    if not R: return []
    q = eng.probe(clip); fps = q.get('fps') or 0; fps = float(__import__('fractions').Fraction(fps)) if isinstance(fps, str) else float(fps or 0)
    med = float(np.median([r['sharp'] for r in R])) or 1; n = max(1, int(round(length))); out = []
    for i in range(0, max(1, len(R)-n+1)):
        W = R[i:i+n]; sh = float(np.mean([w['shake'] for w in W])); sp_ = float(np.mean([w['sharp'] for w in W])); pan = float(np.mean([w['pan'] for w in W]))
        score = sh + (0 if sp_ >= .8*med else 2.5) + (.5 if pan > 40 else 0)
        out.append((score, W[0]['t'], W[0]['t']+n, round(sh, 1), round(sp_), pan))
    out.sort(); pick = []
    for x in out:
        if all(x[2] <= p[1] or x[1] >= p[2] for p in pick): pick.append(x)
        if len(pick) == 3: break
    slow = fps >= 47
    return [dict(t_in=p[1], t_out=p[2], shake=p[3], sharp=p[4], note=('steady' if p[3] < 2 else 'stab=1' if p[3] < 4 else 'stab=2, then look') + (', sharp' if p[4] >= .8*med else ', soft') + (', can slow to speed=.5' if slow else '')) for p in pick]

# ---------- the voice cleaner (Apple's voice isolation, like Premiere's "Voice" setting): removes room echo
def vox_paths(clip):
    k = eng.key(clip); return dict(raw=_c('vox', k+'.raw.wav'), iso=_c('vox', k+'.iso.wav'), mix=_c('vox', k+'.mix.wav'), cue=_c('vox', k+'.cue.wav'))
def _iso_bin():
    src = os.path.join(eng.HERE, 'iso.swift'); b = os.path.expanduser('~/Library/Application Support/Operator/Editor/iso')
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(src):
        sp.run(['/usr/bin/swiftc', '-O', '-o', b, src], check=True, capture_output=True)
    return b
def vox(clip, keep=.09, cue_keep=.35):
    """cleans the clip's voice once (cached). mix = clean + 9% raw (on-camera); cue = clean + 35% raw (an off-camera voice, which
    vanishes otherwise). mix() uses them automatically: cue when the cut's gain is 5 dB or more."""
    v = vox_paths(clip)
    if os.path.exists(v['mix']) and os.path.exists(v['cue']): return v
    sp.run([eng.FF, '-nostdin', '-v', 'error', '-y', '-i', eng.path(clip), '-vn', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_f32le', v['raw']], check=True)
    sp.run([_iso_bin(), v['raw'], v['iso'], '100', '0'], check=True, capture_output=True)
    a = eng.pcm(v['raw']); b = eng.pcm(v['iso'])[4440:4440+len(a)]; b = np.pad(b, (0, len(a)-len(b)))
    def sv(x, p): sp.run([eng.FF, '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le', p], input=x.astype(np.float32).tobytes(), check=True)
    sv(b+keep*a, v['mix']); m = b+cue_keep*a; k = np.sqrt((a**2).mean()+1e-12)/np.sqrt((m**2).mean()+1e-12); sv(m*k, v['cue'])
    for x in ('raw', 'iso'):
        try: os.remove(v[x])
        except OSError: pass
    return v

# ---------- checks on a finished video
def srt_times(p):
    T = lambda x: sum(float(a)*b for a, b in zip(x.replace(',', '.').split(':'), (3600, 60, 1)))
    s = open(p).read(); return [(T(a), T(b)) for a, b in re.findall(r'(\S+) --> (\S+)', s)], ' '.join(l for l in s.splitlines() if l and not l.isdigit() and '-->' not in l)
def qc(video, hear=True):
    "caption gaps, black/frozen frames, silences, loudness, and what a listener hears vs the captions"
    out = {}; s = os.path.splitext(video)[0]+'.srt'
    if os.path.exists(s):
        c, txt = srt_times(s); out['caption_gaps'] = [(round(a[1], 2), round(b[0]-a[1], 3)) for a, b in zip(c, c[1:]) if 0.001 < b[0]-a[1] < .5]
        out['shortest_caption'] = round(min((b-a for a, b in c), default=0), 2); out['captions'] = txt
    e = sp.run([eng.FF, '-hide_banner', '-hwaccel', 'videotoolbox', '-i', video, '-vf', 'blackdetect=d=0.04:pix_th=0.08,freezedetect=n=0.0005:d=0.3', '-af', 'silencedetect=n=-38dB:d=0.3,ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    out['black_freeze_silence'] = [l.split(']')[-1].strip() for l in e.splitlines() if re.search('black_start|freeze_start|silence_start', l)]
    out['loudness'] = [l.strip() for l in e.splitlines() if re.search(r'^\s+(I|Peak):', l)]
    if hear: out['heard'] = ' '.join(w[2] for w in transcribe_file(video))
    j = os.path.join(os.path.dirname(video), '_'+os.path.splitext(os.path.basename(video))[0]+'.json')
    try: out['leftover_sounds'] = json.load(open(j)).get('edges', 'not measured (rendered before Round 114)')
    except (OSError, ValueError): pass
    return out

# ---------- contact sheets
def sheet(video, out, fps=1, cols=10, rows=None, start=0, w=180):
    d = eng.probe(video)['dur']; rows = rows or max(1, math.ceil((d-start)*fps/cols))
    sp.run([eng.FF, '-nostdin', '-v', 'error', '-y', '-ss', f'{start}', '-i', video, '-vf', f"fps={fps},scale={w}:-2,drawtext=text='%{{pts\\:hms}}':x=4:y=4:fontsize=13:fontcolor=yellow:box=1:boxcolor=black@0.5,tile={cols}x{rows}:padding=3", '-frames:v', '1', '-q:v', '3', out], check=True)
    return out
def strip(out, clips, n=6):
    "n ungraded frames across each clip, two clips per row: a fast look at many clips"
    import cv2
    from concurrent.futures import ThreadPoolExecutor
    def one(c):
        d = eng.probe(c)['dur']; fs = []
        for k in range(n):
            t = d*(k+.4)/(n+.2)
            try: i = next(eng.read(c, t, 1, 180, 320, look=False)).copy()
            except BaseException: i = np.zeros((320, 180, 3), np.uint8)
            cv2.putText(i, f'{os.path.basename(c)[:10]} {t:.1f}', (4, 14), 0, .42, (0, 255, 255), 1); fs.append(i)
        return np.hstack(fs)
    with ThreadPoolExecutor(4) as ex: r = list(ex.map(one, clips))
    if len(r) % 2: r.append(r[-1]*0)
    cv2.imwrite(out, np.vstack([np.hstack(r[i:i+2]) for i in range(0, len(r), 2)]), [1, 85]); return out
