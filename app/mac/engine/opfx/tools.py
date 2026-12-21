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

# ---------- steadiness and sharpness per second
def steady(clip, start=0, dur=None, fps=8):
    "per second: shake (px of jitter at 1080 wide, under ~2 is steady), pan (smooth camera move), sharp (higher = sharper)"
    import cv2
    q = eng.probe(clip); dur = dur or max(0, q['dur']-start)
    p = sp.Popen([eng.FF, '-nostdin', '-v', 'error', '-ss', f'{start:.3f}', '-t', f'{dur:.3f}', '-i', eng.path(clip), '-an', '-vf', f'fps={fps},scale=360:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=sp.PIPE)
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
    out = []
    for s in range(int(math.ceil(len(fs)/fps))):
        a, b = s*fps, min(len(fs), (s+1)*fps)
        if b > a: out.append(dict(t=round(start+s, 1), shake=round(float(J[a:b].mean()), 1), pan=round(float(V[a:b].mean()*fps), 0), sharp=round(float(np.mean(sh[a:b])), 0)))
    return out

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
