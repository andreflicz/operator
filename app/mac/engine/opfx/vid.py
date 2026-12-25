# opfx.vid: an edit = talking cuts (the voice track) + shots on top (talking framing or B-roll) + graphics + sound.
# Ported from the AI Editing project's vid.py; clips are full paths (or names found under FOOTAGE).
import sys, os, time, json, glob
from . import eng
from .eng import *
from . import tools

def loud(clip, t):
    "voice level (dB) of clip at t seconds, from a 16k copy of its audio"
    return tools.level(clip, t)
def snap(clip, s, lim, thr=-36):
    "move a word start forward to where the voice is really there (transcripts start early after a pause)"
    t = s
    while t < min(s+.7, lim) and loud(clip, t) < thr: t += .02
    return t if t < min(s+.7, lim) else s
def words(clip): return tools.words(clip)

class Edit:
    """cuts: [(clip, in_s, out_s, gain_db or None, caption)] — the voice track in order.
    caption: words line up 1:1 with the transcript's words in [in, out). '|' starts a new caption page; a leading * makes a word
    yellow, ! red, + green; '_' joins two words into one ("New_York"). '@t:word' gives explicit times instead.
    End a caption with '>' to carry its last page into the next cut. gain None = no voice from this cut (silent B-roll beat).
    gamma: {clip: g} brightness per talking clip (1.17 normal)."""
    def __init__(s, cuts, capy=1330, size=72, maxw=900, gamma=None):
        s.cuts = cuts; s.st = [0]; s.gamma = gamma or {}
        for c in cuts: s.st.append(s.st[-1]+fr(c[2])-fr(c[1]))
        s.T = s.st[-1]; ch = []; carry = None
        for i, (clip, a, b, g, cap) in enumerate(cuts):
            if not cap: continue
            keep = cap.endswith('>'); cap = cap.rstrip('> ')
            W_ = [w for w in words(clip) if a-.35 <= w[0] < b-.04]; tok = [t for t in cap.split() if t != '|']
            if cap.startswith('@'):
                groups = [[(float(x.split(':', 1)[0][1:]), x.split(':', 1)[1]) for x in g_.split()] for g_ in cap.split('|')]
            else:
                if len(tok) != len(W_): raise SystemExit(f'caption mismatch in cut {i} ({a}-{b}): {len(tok)} caption words vs heard {[w[2] for w in W_]}')
                it = iter(W_); groups = []
                for g_ in cap.split('|'): groups.append([(next(it)[0], x) for x in g_.split()])
            run = []
            fl = [(t, x) for g_ in groups for t, x in g_]; ts = [snap(clip, t, fl[k+1][0] if k+1 < len(fl) else b) for k, (t, x) in enumerate(fl)]; k = 0
            for g_ in groups:
                ws = []
                for t, x in g_:
                    col = {'*': 'y', '!': 'r', '+': 'g'}.get(x[0], 'w'); x = x[1:] if col != 'w' else x; ws.append((max(s.st[i], s.st[i]+fr(ts[k])-fr(a)), x.replace('_', ' '), col)); k += 1
                run.append(ws)
            for j, ws in enumerate(run):
                f0 = s.st[i] if j == 0 else ws[0][0]; f1 = run[j+1][0][0] if j+1 < len(run) else s.st[i+1]
                if j == 0: ws[0] = (f0,)+ws[0][1:]
                if j == 0 and carry: f0 = carry[0]; ws[:0] = carry[1]; carry = None
                if keep and j == len(run)-1: carry = (f0, ws); continue
                ch.append(dict(f0=f0, f1=f1, words=ws, x=540, y=capy, size=size, maxw=maxw))
        s.caps = ch
    def at(s, t, clip=None):
        "timeline frame of source time t (in the cut that holds it)"
        for i, c in enumerate(s.cuts):
            if (clip is None or c[0] == clip) and c[1]-1e-6 <= t <= c[2]+1e-6: return min(s.st[i]+fr(t)-fr(c[1]), s.st[i+1]-1)
        raise SystemExit(f'time {t} not in a cut')
    def src(s, f):
        for i, c in enumerate(s.cuts):
            if s.st[i] <= f < s.st[i+1]: return i, c[0], (fr(c[1])+f-s.st[i])/R
    def shots(s, vis, w=1620, h=2880, jump=1.13):
        """vis: [(frame, 'T' | clip | picture, in_s, opts)] -> shots. 'T' = the talking cut under it (split at its audio cuts;
        a jump cut inside one take alternates zoom 1 / jump unless opts has keys or jump=1).
        opts: tr (cut|dis|wipe|L|R|U|punch|zoomout), cam (zoom, cx, cy), keys [(frame, zoom, cx, cy)], push (0–.04),
        stab (1 = light, 2 = strong for walking / handheld), speed (.4–1 slow-mo), g (gamma), still (1 = never shake), scene / over (fn(img, f, x))"""
        out = []
        for k, (f0, what, tin, o) in enumerate(vis):
            f1 = vis[k+1][0] if k+1 < len(vis) else s.T
            if f1 <= f0: raise SystemExit(f'bad vis order at {k}: {f0} then {f1}')
            if what != 'T':
                if os.path.splitext(what)[1].lower() in ('.png', '.jpg', '.jpeg', '.heic', '.webp'):
                    out.append(dict(o, n=f1-f0, src=(what, 0), broll=1, pic=1, gen=(lambda n, p=what: picture(p, 1440, 2560, n)))); continue
                out.append(dict(o, n=f1-f0, src=(what, tin), broll=1, gen=(lambda n, c=what, t=tin, o=o: (lambda q: stab(list(q), **({'rad': 40, 'z': 1.16} if o.get('stab') == 2 else {})) if o.get('stab') else q)(read(c, t, n, 1440, 2560, o.get('g', 1.17), o.get('speed', 1)))))); continue
            f = f0; j = 0
            while f < f1:
                i, clip, t = s.src(f); k_ = i
                while s.joined(k_): k_ += 1
                e = min(f1, s.st[k_+1]); d = dict(o)
                if j and 'keys' not in o and jump != 1: z, cx, cy = o.get('cam', (1, .5, .5)); d['cam'] = (z*(jump if j % 2 else 1), cx, cy); d.pop('shake', None)
                if j: d['tr'] = 'cut'
                d.update(n=e-f, src=(clip, t), gen=(lambda n, c=clip, t=t: read(c, t, n, w, h, o.get('g', s.gamma.get(c, 1.17))))); out.append(d); f = e; j += 1
        assert sum(x['n'] for x in out) == s.T; return out
    def joined(s, i): return i+1 < len(s.cuts) and s.cuts[i][0] == s.cuts[i+1][0] and fr(s.cuts[i][2]) == fr(s.cuts[i+1][1]) and s.cuts[i][3] == s.cuts[i+1][3] is not None
    def voice(s):
        o = []
        for i, c in enumerate(s.cuts):
            if c[3] is None: continue
            if i and s.joined(i-1): o[-1] = o[-1][:3]+(o[-1][3]+s.st[i+1]-s.st[i], c[3])
            else: o.append((s.st[i], c[0], c[1], s.st[i+1]-s.st[i], c[3]))   # exact in-time (Round 114: frame rounding started up to 21 ms inside the word before)
        return o

def srt(caps, path_):
    q = lambda f: (lambda ms: f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}')(int(round(f/R*1000)))
    open(path_, 'w').write('\n'.join(f"{i+1}\n{q(c['f0'])} --> {q(c['f1'])}\n{' '.join(w[1] for w in c['words'])}\n" for i, c in enumerate(caps)))

def outdir():
    d = os.environ.get('OP_OUT') or os.path.join(os.getcwd(), 'out'); os.makedirs(d, exist_ok=True); return d

def finish(name, E, shots, els, hits, music=None, mg=-25, also_dry=False, tags=(), extra_caps=(), **k):
    """renders the video (python v3.py), or:  python v3.py still 2.5,8,14   (frames at those seconds -> one jpg to Read)
       python v3.py kit   (Premiere XML on the raw clips + captions .srt + transparent graphics .mov + sound effects .wav)
    name: file name without extension (e.g. 'Why Im on site every day v3'). music: (file, start_s) or None. mg: music LUFS.
    Writes into $OP_OUT (the version's folder). also_dry: a no-music copy too. extra_caps: more Caps-like objects drawn on top."""
    t0 = time.time(); caps = Caps([c for c in E.caps if not c.get('hide')])
    class Both:
        def draw(s, o, f):
            caps.draw(o, f)
            for c in extra_caps: c.draw(o, f)
    cv = Both()
    if PLAIN: els = [e for e in els if getattr(e, 'keep', 1)]; hits = [h for h in hits if h[1] in ('ding', 'whoosh', 'whoosh2')]; name += ' clean'; mg -= 2
    f = 0
    for s in shots: s['shakes'] = [h[0]-f for h in hits if h[1] == 'stamp' and not s.get('still') and f <= h[0] < f+s['n']]; f += s['n']
    od = outdir(); a = sys.argv
    if len(a) > 1 and a[1] == 'still':
        fs = [min(E.T-1, int(float(x)*R)) for x in a[2].split(',')]; g = render(shots, els, cv, None, None, only=set(fs))
        p = os.path.join(od, '_stills.jpg'); cv2.imwrite(p, np.hstack([cv2.resize(g[f], (405, 720), interpolation=cv2.INTER_AREA) for f in fs]), [1, 88]); print('stills', p, f'{E.T/R:.2f}s'); return
    if len(a) > 1 and a[1] == 'kit':
        from .kit import kit; return kit(name, E, shots, els+list(tags), hits, music, mg, od)
    if len(a) > 1 and a[1] == 'part':
        i, N = int(a[2]), int(a[3]); cuts = [0]; acc = 0
        for s in shots: acc += s['n']; cuts.append(acc)
        lo = [min(cuts, key=lambda c: abs(c-E.T*j/N)) for j in range(N+1)]; partr(shots, els, cv, lo[i], lo[i+1], os.path.join(od, f'_{name}_{i}.mp4')); return
    hits = list(hits)+motion_hits(shots)
    wav = os.path.join(od, f'_{name}.wav'); L = mix(E.voice(), E.T, hits, music, wav, mg, **k)
    prender(name, E, wav, od)
    if also_dry:
        w2 = os.path.join(od, f'_{name}_dry.wav'); mix(E.voice(), E.T, hits, None, w2, mg, **k)
        sp.run([FF, '-nostdin', '-v', 'error', '-y', '-i', os.path.join(od, name+'.mp4'), '-i', w2, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', os.path.join(od, name+' no music.mp4')], check=True); os.remove(w2)
    os.remove(wav); srt([c for c in E.caps if not c.get('hide')], os.path.join(od, name+'.srt'))
    for x in [s_.get('src', (None,))[0] for s_ in shots] + [c[0] for c in E.cuts]:   # the parts render in other processes: resolve here too
        try: path(x) if isinstance(x, str) else None
        except BaseException: pass
    sh_ = []; f_ = 0
    for s_ in shots:
        if 'src' in s_: sh_.append(dict(at=round(f_/R, 2), dur=round(s_['n']/R, 2), clip=path(s_['src'][0]) if isinstance(s_['src'][0], str) else str(s_['src'][0]), t=round(float(s_['src'][1]), 2), broll=bool(s_.get('broll')), speed=_num(s_.get('speed'), 1), cam=_cam(s_), g=_num(s_.get('g'), 1.17)))
        f_ += s_['n']
    ed_ = cut_edges(E)
    for m in ed_: print('LEFTOVER SOUND', m, file=sys.stderr)
    json.dump(dict(name=name, dur=round(E.T/R, 3), frames=E.T, fps=RS, loudness=L, shots=sh_, edges=ed_, cuts=[list(c) for c in E.cuts], clips=sorted(x for x in eng.USED if os.path.splitext(x)[1].lower() in {'.mp4', '.mov', '.mxf', '.m4v'}), at=time.time()), open(os.path.join(od, '_'+name+'.json'), 'w'))
    print(f'{os.path.join(od, name)}.mp4  {E.T/R:.1f}s  loudness {L:.1f}  render {time.time()-t0:.0f}s')

def _num(x, d):
    try: return round(float(x), 3)
    except (TypeError, ValueError): return d
def _cam(s_):
    "the shot's framing (zoom, centre x, centre y) for the app's fast edit"
    try: c = s_.get('cam') or (s_.get('keys') or [(0, 1, .5, .5)])[0][1:]; return [round(float(v), 3) for v in tuple(c)[:3]]
    except (TypeError, ValueError, IndexError): return [1, .5, .5]
def cut_edges(E):
    "Round 114: every cut that starts or ends inside running speech (a bit of the word before/after is heard), in timeline seconds"
    out = []
    try:
        for i, c in enumerate(E.cuts):
            if c[3] is None: continue
            nxt = E.cuts[i+1] if i+1 < len(E.cuts) else None; prv = E.cuts[i-1] if i else None
            if not (prv and prv[0] == c[0] and abs(prv[2]-c[1]) < .07) and not tools.edge_check(c[0], c[1], 'in')[0]: out.append(f'{E.st[i]/R:.2f}s: the start of cut {i} ({os.path.basename(str(c[0]))} {c[1]:.2f}) has the end of the word before in it')
            if not (nxt and nxt[0] == c[0] and abs(nxt[1]-c[2]) < .07) and not tools.edge_check(c[0], c[2], 'out')[0]: out.append(f'{E.st[i+1]/R:.2f}s: the end of cut {i} ({os.path.basename(str(c[0]))} {c[2]:.2f}) has the start of the next word in it')
    except BaseException as e: out.append('edge check failed: '+str(e)[:120])
    return out
def motion_hits(shots):
    "a whoosh on each motion transition"
    o = []; f = 0
    for s in shots:
        if s.get('tr') in ('L', 'R', 'U', 'zoomout') and f: o.append((max(0, f-3), 'whoosh' if s['tr'] != 'zoomout' else 'whoosh2'))
        f += s['n']
    return o
def partr(shots, els, caps, a, b, out):
    if b <= a: return
    p = sp.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', RS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '18M', '-profile:v', 'high', '-g', '24', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=sp.PIPE); f = 0
    for i, s in enumerate(shots):
        if a <= f < b:
            for x, o in enumerate(frames(shots, i, f)):
                for e in els: e.draw(o, f+x)
                caps.draw(o, f+x); p.stdin.write(o.tobytes())
        f += s['n']
    p.stdin.close(); assert p.wait() == 0
def prender(name, E, wav, od, N=2):
    "two parts at once (never more: the Mac has 24 GB and Andre works in Adobe apps meanwhile), then joined"
    lk = render_lock()
    try: return _prender(name, E, wav, od, N)
    finally: lk.close()
def render_lock():
    "one full render at a time on this Mac, whichever video it is for: two edits can be in the works, their renders take turns"
    import fcntl, tempfile
    f = open(os.path.join(tempfile.gettempdir(), 'operator-render.lock'), 'w')
    try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: print('Another video is rendering: waiting for its turn…', flush=True); fcntl.flock(f, fcntl.LOCK_EX)
    return f
def _prender(name, E, wav, od, N=2):
    for g in glob.glob(os.path.join(glob.escape(od), f'_{glob.escape(name)}_*.mp4')): os.remove(g)
    ps = [sp.Popen([sys.executable, sys.argv[0], 'part', str(i), str(N)]) for i in range(N)]; assert all(p.wait() == 0 for p in ps), 'a render part failed'
    fs = [f'_{name}_{i}.mp4' for i in range(N) if os.path.exists(os.path.join(od, f'_{name}_{i}.mp4'))]
    lst = os.path.join(od, f'_{name}.txt'); open(lst, 'w').write(''.join("file '" + x.replace("'", "'\\''") + "'\n" for x in fs))
    out = os.path.join(od, name+'.mp4'); sp.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], check=True)
    n = int(sp.run([FP, '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip().strip(','))
    assert n == E.T, ('frame count', n, E.T)
    for x in fs: os.remove(os.path.join(od, x))
    os.remove(lst)
