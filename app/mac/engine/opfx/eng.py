# opfx.eng: the frame engine. Ported from the AI Editing project's eng.py (Dec 2026, the Batusha videos Andre approved),
# made general: any clip path, any client, any frame rate. Frames are numpy BGR images; everything is drawn per frame.
import subprocess as sp, numpy as np, cv2, math, json, os, sys, glob, hashlib, functools, re
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter
cv2.setNumThreads(3)
PLAIN = bool(os.environ.get('CLEAN'))
HERE = os.path.dirname(os.path.abspath(__file__))

# ---------- setup: ffmpeg, frame rate, canvas, folders
def _ff():
    for p in (os.environ.get('OP_FFMPEG'), os.path.expanduser('~/Library/Application Support/Operator/Editor/ffmpeg'), '/Volumes/T9/tools/bin/ffmpeg', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg'):
        if p and os.path.exists(p): return p
    return 'ffmpeg'
FF = _ff()
def _fp():
    for p in (os.environ.get('OP_FFPROBE'), FF.replace('ffmpeg', 'ffprobe'), '/Volumes/T9/tools/bin/ffprobe', '/opt/homebrew/bin/ffprobe'):
        if p and os.path.exists(p): return p
    return None
FP = _fp()
R = 24000/1001; RS = '24000/1001'; W, H = 1080, 1920
fr = lambda t: int(round(t*R))
CACHE = os.environ.get('OP_FX_CACHE') or os.path.join(os.getcwd(), '_cache')
FOOTAGE = [d for d in re.split(r'[|\n]', os.environ.get('OP_FOOTAGE', '')) if d]   # folders split by | (paths can hold ':')

def setup(fps=None, cache=None, footage=None, w=1080, h=1920):
    """fps: 23.976 / 29.97 / 59.94 (or the exact fraction string). Call once at the top of a video script."""
    global R, RS, W, H, CACHE, FOOTAGE
    if fps:
        f = float(eval(str(fps))) if isinstance(fps, str) and '/' in fps else float(fps)
        RS = {23: '24000/1001', 24: '24/1', 29: '30000/1001', 30: '30/1', 59: '60000/1001', 60: '60/1', 25: '25/1', 50: '50/1'}.get(int(f), f'{f:.3f}')
        R = float(eval(RS)) if '/' in RS else float(RS)
    if cache: CACHE = cache
    if footage: FOOTAGE = list(footage) if isinstance(footage, (list, tuple)) else [footage]
    W, H = w, h
    os.makedirs(CACHE, exist_ok=True)

# ---------- clips
VID = ('.mp4', '.MP4', '.mov', '.MOV', '.mxf', '.MXF', '.m4v')
USED = set()   # every source file this run touched (the app marks them as scanned footage)
def path(s):
    """a clip by full path, or by name (C2011, IMG_1862) searched under the FOOTAGE folders"""
    p = _path(s); USED.add(p); return p
@lru_cache(None)
def _path(s):
    if '/' in s:
        if os.path.exists(s): return s
        raise SystemExit('no file ' + s)
    for d in FOOTAGE:
        for e in VID + ('',):
            for p in glob.glob(os.path.join(glob.escape(d), '**', s + e), recursive=True):
                if os.path.isfile(p): return _real(p)
    raise SystemExit(f'no clip {s} under {FOOTAGE}')
def _real(p):
    "the file's own spelling (the drives match C2011.mp4 to C2011.MP4)"
    d, b = os.path.split(p)
    try: return next((os.path.join(d, n) for n in os.listdir(d) if n.lower() == b.lower() and n == b), None) or next(os.path.join(d, n) for n in os.listdir(d) if n.lower() == b.lower())
    except (OSError, StopIteration): return p
def key(s):
    p = path(s); return os.path.splitext(os.path.basename(p))[0] + '-' + hashlib.md5(p.encode()).hexdigest()[:6]
@lru_cache(None)
def probe(s):
    """width, height (after rotation), duration, fps, audio channels, is_log"""
    p = path(s) if not os.path.isabs(s) or os.path.exists(s) else s
    j = json.loads(sp.run([FP, '-v', 'error', '-show_streams', '-show_format', '-of', 'json', p], capture_output=True, text=True).stdout or '{}')
    st = j.get('streams', []); v = [x for x in st if x.get('codec_type') == 'video']; du = float(j.get('format', {}).get('duration', 0) or 0)
    ch = next((x.get('channels', 0) for x in st if x.get('codec_type') == 'audio'), 0)
    if not v: return dict(w=0, h=0, dur=du, fps=R, ch=ch, log=False)
    v = v[0]; w, h = v.get('width', 0), v.get('height', 0)
    rot = [x.get('rotation') for x in v.get('side_data_list', []) if 'rotation' in x]
    if rot and abs(int(rot[0])) % 180 == 90: w, h = h, w
    n, d = map(int, v.get('r_frame_rate', '24000/1001').split('/'))
    pf, tr = v.get('pix_fmt', ''), v.get('color_transfer', '')
    log = ('10' in pf) and tr not in ('arib-std-b67', 'smpte2084') and not p.lower().endswith('.mov')
    if os.environ.get('OP_LOG') == '1': log = True
    return dict(w=w, h=h, dur=du, fps=n/d, ch=ch, log=log)

def _lut():
    for p in (os.environ.get('OP_LUT'), os.path.join(CACHE, 'look.cube')):
        if p and os.path.exists(p): return p
    for p in sorted(glob.glob('/Applications/Adobe Premiere Pro*/Adobe Premiere Pro*.app/Contents/Lumetri/LUTs/Technical/Corktown.cube')):
        return p
    return None
def lut_path():
    """ffmpeg's lut3d can't take spaces or quotes in a path, and /tmp gets cleared: keep a copy in ~/Library/Caches/opfx
    (checked on every call). Round 114: before this, any client cache with a space ("Ai editing") silently lost the grade."""
    p = _lut()
    if not p: return None
    q = os.path.join(CACHE, 'look.cube')
    if p != q and not os.path.exists(q):
        try: os.makedirs(CACHE, exist_ok=True); import shutil; shutil.copy(p, q)
        except OSError: q = p
    if not re.search(r"[\s'\",:\\\[\];=]", q): return q
    import shutil
    for d in (os.path.expanduser('~/Library/Caches/opfx'), '/tmp/opfx'):
        if re.search(r"[\s'\",:\\\[\];=]", d): continue
        try:
            os.makedirs(d, exist_ok=True); t = os.path.join(d, hashlib.md5(open(q, 'rb').read()).hexdigest()[:12]+'.cube')
            if not os.path.exists(t): shutil.copy(q, t+'.tmp'); os.replace(t+'.tmp', t)
            return t
        except OSError: continue
    print('WARNING: no usable copy of the look (LUT): log footage will render ungraded', file=sys.stderr); return None
GR = 'eq=gamma={g}:contrast=1.07:saturation=1.16,colorbalance=rm=.035:gm=-.02:bm=.0:rh=.02:gh=-.015'
def grade(s, g=1.17):
    if probe(s)['log']:
        l = lut_path(); return (f'lut3d={l},' if l else '') + GR.format(g=g)
    return 'eq=contrast=1.05:saturation=1.08'
def read(s, t, n, w, h, g=1.17, speed=1, look=True):
    """n frames of clip s from t seconds, filled to w x h (centre crop), graded, at the edit's frame rate"""
    vf = f'scale={w}:{h}:force_original_aspect_ratio=increase:flags=area,crop={w}:{h}'
    if speed != 1: vf = f'setpts=PTS/{speed},' + vf
    vf += f',fps={RS}'
    if look: vf += ',' + grade(s, g)
    p = sp.Popen([FF, '-nostdin', '-v', 'error', '-hwaccel', 'videotoolbox', '-ss', f'{max(0, t):.4f}', '-i', path(s), '-frames:v', str(n), '-an', '-vf', vf + ',format=bgr24', '-f', 'rawvideo', '-'], stdout=sp.PIPE, bufsize=w*h*3)
    last = None
    for i in range(n):
        b = p.stdout.read(w*h*3)
        if len(b) == w*h*3: last = np.frombuffer(b, np.uint8).reshape(h, w, 3)
        elif last is None: raise SystemExit(f'no frames {s} {t}')
        elif i < n-2: print('SHORT', s, t, i, n)
        yield last
    p.stdout.close(); p.wait()
def picture(p, w, h, n):
    """a still image (png/jpg/heic) as n frames"""
    im = cv2.imread(p) if not p.lower().endswith('.heic') else None
    if im is None:
        tmp = os.path.join(CACHE, 'still-' + hashlib.md5(p.encode()).hexdigest()[:8] + '.png')
        if not os.path.exists(tmp): sp.run([FF, '-v', 'error', '-y', '-i', p, tmp], check=True)
        im = cv2.imread(tmp)
    ih, iw = im.shape[:2]; k = max(w/iw, h/ih); im = cv2.resize(im, (int(iw*k+.5), int(ih*k+.5)), interpolation=cv2.INTER_AREA)
    y, x = (im.shape[0]-h)//2, (im.shape[1]-w)//2; im = np.ascontiguousarray(im[y:y+h, x:x+w])
    for _ in range(n): yield im

def stab(fs, rad=16, z=1.10):
    "steady a handheld clip: smooth the measured camera path, then crop in slightly (light: never warps perspective)"
    h, w = fs[0].shape[:2]; k = 360/w; gs = [cv2.cvtColor(cv2.resize(f, (360, int(h*k)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for f in fs]; P = [np.zeros(3)]
    for x, y in zip(gs, gs[1:]):
        p = cv2.goodFeaturesToTrack(x, 400, .01, 8); M = None
        if p is not None:
            q, st, _ = cv2.calcOpticalFlowPyrLK(x, y, p, None); ok = st[:, 0] == 1
            if ok.sum() > 12: M, _ = cv2.estimateAffinePartial2D(p[ok], q[ok], ransacReprojThreshold=2)
        cx, cy = 180, h*k/2
        P.append(P[-1]+(np.array([M[0, 0]*cx+M[0, 1]*cy+M[0, 2]-cx, M[1, 0]*cx+M[1, 1]*cy+M[1, 2]-cy, math.atan2(M[1, 0], M[0, 0])*k]) if M is not None else 0))
    P = np.array(P)/k; n = len(P); g = np.exp(-.5*(np.arange(-3*rad, 3*rad+1)/rad)**2); g /= g.sum()
    S = np.stack([np.convolve(np.pad(P[:, i], 3*rad, mode='reflect', reflect_type='odd') if n > 3*rad else np.interp(np.arange(-3*rad, n+3*rad), np.arange(n), P[:, i]), g, 'valid') for i in range(3)], 1)
    D = S-P; lim = np.array([(z-1)*w/2*.95, (z-1)*h/2*.95, .03]); D = np.clip(D, -lim, lim)
    for f, (dx, dy, a) in zip(fs, D):
        M = cv2.getRotationMatrix2D((w/2, h/2), -math.degrees(a), z); M[0, 2] += dx; M[1, 2] += dy
        yield cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)

# ---------- transitions and the camera
XF = dict(dis=8, wipe=11)
def frames(shots, i, f, scene=True):
    "camera-moved frames of shot i; 'dis' = soft dissolve, 'wipe' = clean edge wipe (both use the live tail of the previous shot)"
    s = shots[i]; K = min(XF.get(s.get('tr'), 0), s['n']) if i else 0; tail = []
    if K:
        u = shots[i-1]; g = u['gen'](u['n']+K)
        for j, im in enumerate(g):
            if j >= u['n']: tail.append(view(im, [camat(shots, i-1, j)]))
    for x, img in enumerate(s['gen'](s['n'])):
        if scene and s.get('scene'): img = img.copy(); s['scene'](img, f+x, x)
        o = view(img, cams(shots, i, x)).copy()
        if x < K:
            p = (x+1)/(K+1); p = p*p*(3-2*p)
            if s['tr'] == 'dis': o = cv2.addWeighted(o, p, tail[x], 1-p, 0)
            else:
                e = int(W*(1-p)); o[:, :e] = tail[x][:, :e]; o[:, max(0, e-7):e+7] = 255
        if s.get('over'): s['over'](o, f+x, x)
        yield o
eo = lambda p: 1-(1-min(max(p, 0), 1))**3
ei = lambda p: min(max(p, 0), 1)**3
def view(img, cams):
    h, w = img.shape[:2]; acc = None
    for z, cx, cy, dx, dy, rot in cams:
        s = W/w*z; a = math.radians(rot); c, si = math.cos(a)*s, math.sin(a)*s
        hw = .5/z; cx = min(max(cx, hw), 1-hw); cy = min(max(cy, hw), 1-hw)
        M = np.float32([[c, -si, W/2-c*cx*w+si*cy*h+dx], [si, c, H/2-si*cx*w-c*cy*h+dy]])
        o = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR if s >= .7 else cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT_101)
        if len(cams) == 1: return o
        acc = o.astype(np.float32) if acc is None else cv2.add(acc, o.astype(np.float32))
    return (acc/len(cams)).astype(np.uint8)
def camat(shots, i, x):
    """camera of shot i at float frame x (relative to shot start): (zoom, cx, cy, dx, dy, rot)"""
    s = shots[i]; n = s['n']; K = s.get('keys') or [(0,)+tuple(s.get('cam', (1, .5, .5)))]
    cur = K[0][1:]
    for k in K[1:]:
        if x >= k[0]:
            p = eo((x-k[0])/7); cur = tuple(a+(b-a)*p for a, b in zip(cur, k[1:]))
    z, cx, cy = cur; z *= 1+s.get('push', 0)*x/max(n, 1); dx = dy = rot = 0; t = s.get('tr', 'cut')
    if t == 'punch' and x < 7: z *= 1+.30*(1-eo(x/7))
    if t == 'zoomout' and x < 7: z *= 1+.9*(1-eo(x/7))
    if t in ('L', 'R') and x < 6: dx = (W if t == 'L' else -W)*1.0*(1-eo((x+.6)/6.6))
    if t == 'U' and x < 6: dy = H*(1-eo((x+.6)/6.6))
    if i+1 < len(shots):
        u = shots[i+1].get('tr', 'cut'); r = n-x
        if u in ('L', 'R') and r < 4: dx = (-W if u == 'L' else W)*.85*ei((4-r)/4)
        if u == 'U' and r < 4: dy = -H*.85*ei((4-r)/4)
        if u == 'zoomout' and r < 4: z *= 1+.5*ei((4-r)/4)
    for sk in s.get('shakes', ()):
        q = x-sk
        if 0 <= q < 8: z *= 1+.045*(1-q/8); dx += 14*math.sin(q*2.6)*(1-q/8); dy += 11*math.cos(q*3.1)*(1-q/8)
    return z, cx, cy, dx, dy, rot
def cams(shots, i, x):
    "real motion blur: when the camera moves fast inside a frame, average sub-frame positions"
    a = camat(shots, i, x); b = camat(shots, i, min(x+.75, shots[i]['n']-.001))
    mv = abs(a[3]-b[3])+abs(a[4]-b[4])+abs(a[0]/b[0]-1)*900+(abs(a[1]-b[1])*W+abs(a[2]-b[2])*H)*a[0]
    if mv < 9: return [a]
    k = int(min(44, max(5, mv/9))); return [camat(shots, i, min(x+.75*j/(k-1), shots[i]['n']-.001)) for j in range(k)]

# ---------- type and graphics
HN = '/System/Library/Fonts/HelveticaNeue.ttc'; IDX = {}
for _i in range(20):
    try: IDX[ImageFont.truetype(HN, 20, index=_i).getname()[1]] = _i
    except OSError: break
FONTS = {}   # style name -> font file, e.g. FONTS['caption'] = '/Library/Fonts/HelveticaNowDisplay-ExtraBold.ttf'
@lru_cache(None)
def F(st, s):
    if st in FONTS: return ImageFont.truetype(FONTS[st], s)
    if st == 'impact': return ImageFont.truetype('/System/Library/Fonts/Supplemental/Impact.ttf', s)
    if os.path.sep in st: return ImageFont.truetype(st, s)
    return ImageFont.truetype(HN, s, index=IDX.get(st, IDX.get('Bold', 0)))
CB = 'Condensed Black' if 'Condensed Black' in IDX else 'Condensed Bold'
COL = dict(y=(255, 204, 0), r=(230, 46, 52), g=(30, 160, 84), b=(38, 110, 255), o=(255, 122, 26), n=(16, 24, 60), w=(255, 255, 255), k=(0, 0, 0), p=(138, 79, 255))
def color(c): return COL[c] if isinstance(c, str) and c in COL else tuple(int(c.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)) if isinstance(c, str) else tuple(c)
def shadow(im, b=14, off=(0, 8), al=.55, pad=30):
    c = Image.new('RGBA', (im.width+2*pad, im.height+2*pad), (0, 0, 0, 0)); a = Image.new('L', c.size, 0); a.paste(im.getchannel('A'), (pad+off[0], pad+off[1]))
    a = a.filter(ImageFilter.GaussianBlur(b)).point(lambda v: int(v*al)); c.putalpha(a); c.alpha_composite(im, (pad, pad)); return c
def box(t, size=50, fg='w', bg='k', st='Medium', px=28, py=14, r=12, edge=None, sh=True):
    "rounded box with text ('\\n' for lines): titles, tags, labels"
    f = F(st, size); L = t.split('\n'); w = max(f.getlength(l) for l in L); lh = int(size*1.16)
    im = Image.new('RGBA', (int(w)+2*px, lh*len(L)+2*py), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, im.width-1, im.height-1), r, fill=color(bg), outline=color(edge) if edge else None, width=6 if edge else 0)
    for i, l in enumerate(L): d.text((im.width/2, py+lh*(i+.5)+size*.02), l, font=f, fill=color(fg), anchor='mm')
    return shadow(im) if sh else im
def stamp(t, c='r', size=150, tilt=-7):
    "a big tilted stamp (OVERRATED, -$3,000, EVERY DAY)"
    f = F('impact', size); w = int(f.getlength(t)); im = Image.new('RGBA', (w+80, int(size*1.12)+56), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width-1, im.height-1), 22, fill=(255, 255, 255), outline=color(c), width=14); d.text((im.width/2, im.height/2), t, font=f, fill=color(c), anchor='mm')
    return shadow(im).rotate(tilt, resample=Image.BICUBIC, expand=True)
def emoji(ch, s):
    f = ImageFont.truetype('/System/Library/Fonts/Apple Color Emoji.ttc', 160); im = Image.new('RGBA', (220, 220), (0, 0, 0, 0)); ImageDraw.Draw(im).text((110, 110), ch, font=f, embedded_color=True, anchor='mm'); im = im.crop(im.getbbox()); k = s/max(im.size)
    return im.resize((int(im.width*k), int(im.height*k)), Image.LANCZOS)
def badge(n, t, c='y', size=92):
    "number in a circle + a navy label: list points (1 SOFT FLOOR)"
    f = F(CB, size); w = int(f.getlength(t)); D = 190; im = Image.new('RGBA', (D+w+90, D), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((D//2, 28, im.width-1, D-28), 26, fill=COL['n']); d.ellipse((0, 0, D-1, D-1), fill=color(c), outline=COL['w'], width=8)
    d.text((D/2, D/2+4), str(n), font=F('impact', 128), fill=COL['n'], anchor='mm'); d.text((D+26, D/2+3), t, font=f, fill=(255, 255, 255), anchor='lm'); r = shadow(im); r.keep = 1; return r
def rows(title, items, n, c='y', w=760, rh=104):
    """list card with the first n rows showing (build it up over time by drawing rows(..., n) per step). items: (emoji, left, right) — right starts with a colour letter, e.g. 'r$3,000'"""
    im = Image.new('RGBA', (w, 118+rh*len(items)+18), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, w-1, im.height-1), 34, fill=(255, 255, 255)); d.rounded_rectangle((0, 0, w-1, 110), 34, fill=COL['n']); d.rectangle((0, 60, w-1, 110), fill=COL['n'])
    d.text((w/2, 57), title, font=F(CB, 66), fill=color(c), anchor='mm')
    for i, (e, a, b) in enumerate(items[:n]):
        y = 118+rh*i+rh/2+4
        if i: d.line((34, y-rh/2, w-34, y-rh/2), fill=(222, 224, 232), width=3)
        if e: m = emoji(e, 58); im.alpha_composite(m, (36, int(y-m.height/2)))
        d.text((112 if e else 40, y), a, font=F(CB, 60), fill=COL['n'], anchor='lm')
        if b: d.text((w-40, y), b[1:], font=F(CB, 60), fill=color(b[0]), anchor='rm')
    r = shadow(im); r.keep = 1; return r
def bubble(words, n=None, size=64, w=860):
    """the off-camera speech bubble (white, navy rounded caps, megaphone): Andre's own voice behind the camera.
    n = how many words are filled in so far (words fill in as spoken)."""
    f = F(CB, size); txt = ' '.join(words).upper(); L = []; cur = ''
    for x in txt.split():
        if cur and f.getlength(cur+' '+x) > w-200: L.append(cur); cur = x
        else: cur = (cur+' '+x).strip()
    L.append(cur); lh = int(size*1.18); hh = lh*len(L)+70
    im = Image.new('RGBA', (w, hh+46), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w-1, hh), 46, fill=(255, 255, 255)); d.polygon([(w*.42, hh-2), (w*.5, hh+44), (w*.56, hh-2)], fill=(255, 255, 255))
    m = emoji('📣', 96); im.alpha_composite(m, (30, int(hh/2-m.height/2)))
    k = 0; shown = len(words) if n is None else n
    for i, l in enumerate(L):
        x = 150; y = 35+lh*(i+.5)
        for wd in l.split():
            d.text((x, y), wd, font=f, fill=COL['n'] if k < shown else (205, 210, 222), anchor='lm'); x += f.getlength(wd+' '); k += 1
    r = shadow(im); r.keep = 1; return r
def logo(p, w=340, bg=(255, 255, 255)):
    "the client's logo on a white rounded card (trims a white/transparent border)"
    l = Image.open(p).convert('RGBA'); a = np.asarray(l); m = (a[..., 3] > 10) & (a[..., :3].min(2) < 245); ys, xs = np.where(m)
    if len(xs): l = l.crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
    l = l.resize((w, int(l.height*w/l.width)), Image.LANCZOS)
    im = Image.new('RGBA', (w+80, l.height+60), (0, 0, 0, 0)); ImageDraw.Draw(im).rounded_rectangle((0, 0, im.width-1, im.height-1), 26, fill=bg); im.alpha_composite(l, (40, 30)); r = shadow(im); r.keep = 1; return r
def image(p, w):
    "a picture (photo, cutout png) scaled to width w, with a soft shadow"
    im = Image.open(p).convert('RGBA'); im = im.resize((w, int(im.height*w/im.width)), Image.LANCZOS); return shadow(im)
def np_(im): a = np.asarray(im.convert('RGBA')).astype(np.float32); a = a.copy(); a[..., :3] = a[..., 2::-1]*a[..., 3:]/255; a[..., 3] /= 255; return a
def blit(o, a, cx, cy, sc=1, al=1, rot=0, blur=0):
    if al <= 0: return
    if rot or sc != 1:
        h, w = a.shape[:2]; c = math.cos(math.radians(rot))*sc; s = math.sin(math.radians(rot))*sc; nw = int(abs(w*c)+abs(h*s))+2; nh = int(abs(h*c)+abs(w*s))+2
        a = cv2.warpAffine(a, np.float32([[c, s, nw/2-c*w/2-s*h/2], [-s, c, nh/2+s*w/2-c*h/2]]), (nw, nh), flags=cv2.INTER_AREA if sc < .6 and not rot else cv2.INTER_LINEAR)
    if blur > 2: k = int(blur); a = cv2.copyMakeBorder(a, 0, 0, k, k, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); a = cv2.blur(a, (k, 1))
    h, w = a.shape[:2]; x = int(round(cx-w/2)); y = int(round(cy-h/2)); x0, y0, x1, y1 = max(0, x), max(0, y), min(o.shape[1], x+w), min(o.shape[0], y+h)
    if x1 <= x0 or y1 <= y0: return
    b = a[y0-y:y1-y, x0-x:x1-x]; r = o[y0:y1, x0:x1]; r[:] = np.clip(r*(1-b[..., 3:]*al)+b[..., :3]*al, 0, 255).astype(np.uint8)
POP = [.62, .9, 1.08, 1.04, 1.01]
class El:
    """a graphic on screen from frame f0 to f1 at centre (x, y). an: pop | fade | slam | L | R | drop | none.
    im can be a PIL image, or a function q -> PIL/np image (q = frames since f0) for things that change (build-ups, counters)."""
    def __init__(s, im, f0, f1, x, y, an='pop', out=True):
        s.keep = getattr(im, 'keep', 0) or an == 'none' or callable(im); s.fn = im if callable(im) else None
        s.a = np_(im) if isinstance(im, Image.Image) else im; s.f0, s.f1, s.x, s.y, s.an, s.out = f0, f1, x, y, an, out; s._c = {}
    def draw(s, o, f):
        if not s.f0 <= f < s.f1: return
        q = f-s.f0; sc = al = 1; dx = dy = 0; bl = 0; rot = 0; a = s.a
        if s.fn:
            a = s.fn(q)
            if isinstance(a, Image.Image): a = np_(a)
        elif callable(a): a = a(q)
        if s.an == 'pop': sc = POP[q] if q < 5 else 1; al = min(1, (q+1.5)/3)
        elif s.an == 'fade': al = min(1, (q+1)/6)
        elif s.an == 'slam': sc = [2.1, 1.5, .94, 1.03, 1][q] if q < 5 else 1; al = min(1, (q+1)/2)
        elif s.an in ('L', 'R'):
            p = eo((q+1)/7); d = (1-p)*W; dx = -d if s.an == 'L' else d; bl = (eo((q+2)/7)-p)*W*.7
        elif s.an == 'drop': p = eo((q+1)/6); dy = -(1-p)*500; al = min(1, (q+1)/2)
        r = s.f1-f
        if s.out and r <= 3:
            al *= r/4
            if s.an != 'fade': sc *= .82+.06*r
        blit(o, a, s.x+dx, s.y+dy, sc, al, rot, bl)
class Fx:
    "a custom effect: fn(frame_bgr, f) draws straight onto the frame (mold spreading, water drops, a map…)"
    keep = 1
    def __init__(s, fn): s.fn = fn
    def draw(s, o, f): s.fn(o, f)

# ---------- word captions
CAP_STYLE = 'Bold Italic'
@lru_cache(None)
def wimg(t, c, size, st=None):
    st = st or ('caption' if 'caption' in FONTS else CAP_STYLE)
    f = F(st, size); w = int(f.getlength(t)); im = Image.new('RGBA', (w+70, int(size*1.35)+60), (0, 0, 0, 0)); d = ImageDraw.Draw(im); p = (35, im.height/2)
    d.text((p[0]+2, p[1]+5), t, font=f, fill=(0, 0, 0, 230), anchor='lm', stroke_width=5, stroke_fill=(0, 0, 0, 230)); im = im.filter(ImageFilter.GaussianBlur(5)); d = ImageDraw.Draw(im)
    d.text(p, t, font=f, fill={'r': (255, 92, 84), 'g': (92, 240, 140)}.get(c, color(c)), anchor='lm', stroke_width=3, stroke_fill=(0, 0, 0, 255)); return np_(im), w
class Caps:
    """chunks: list of dict(f0, f1, words=[(f, text, col)], x, y, size, maxw). The word being said turns yellow (unless CLEAN=1)."""
    def __init__(s, ch, hl=True): s.ch = ch; s.hl = hl
    def draw(s, o, f):
        for c in s.ch:
            if not c['f0'] <= f < c['f1']: continue
            size = c.get('size', 68); sp_ = F(CAP_STYLE if 'caption' not in FONTS else 'caption', size).getlength(' '); ws = c['words']
            L = [[]]; w = 0
            for it in ws:
                a, ww = wimg(it[1], 'w', size)
                if L[-1] and w+sp_+ww > c.get('maxw', 900): L.append([]); w = 0
                w += (sp_ if L[-1] else 0)+ww; L[-1].append((it, ww))
            q = f-c['f0']; pop = [.78, 1.07, 1.03][q] if q < 3 else 1; y = c['y']-(len(L)-1)*size*.6+([16, 4][q] if q < 2 else 0)
            for ln in L:
                tw = sum(x[1] for x in ln)+sp_*(len(ln)-1); x = c['x']-tw/2
                for it, ww in ln:
                    nx = [z[0] for z in ws if z[0] > it[0]]; act = it[0] <= f < (nx[0] if nx else c['f1'])
                    col = 'w' if PLAIN else it[2] if it[2] != 'w' else ('y' if act and s.hl else 'w'); k = 1.06 if act and f-it[0] < 3 else 1
                    blit(o, wimg(it[1], col, size)[0], c['x']+(x+ww/2-c['x'])*pop, y, pop*k); x += sp_+ww
                y += size*1.2

# ---------- render
def encode(out, wav):
    return sp.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', RS, '-i', '-', '-i', wav, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '18M', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], stdin=sp.PIPE)
def render(shots, els, caps, out, wav, only=None):
    """shots: dict(n, gen=callable->frames, cam/keys, tr, push, shakes). only = set of frames -> returns {frame: image} (stills)"""
    p = encode(out, wav) if only is None else None; got = {}; f = 0
    for i, s in enumerate(shots):
        if only is not None and not any(f <= k < f+s['n'] for k in only): f += s['n']; continue
        g = frames(shots, i, f)
        for x in range(s['n']):
            o = next(g)
            if only is None or f in only:
                for e in els: e.draw(o, f)
                if caps: caps.draw(o, f)
                if p: p.stdin.write(o.tobytes())
                else: got[f] = o
            f += 1
        g.close() if hasattr(g, 'close') else None
    if p: p.stdin.close(); assert p.wait() == 0
    return got

# ---------- audio
SR = 48000
def pcm(p, a=0, d=None, ch=1):
    c = [FF, '-nostdin', '-v', 'error', '-ss', f'{a:.4f}']+(['-t', f'{d:.4f}'] if d else [])+['-i', p, '-vn', '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(sp.run(c, capture_output=True, check=True).stdout, np.float32).copy(); return x.reshape(-1, ch) if ch > 1 else x
SOUNDS = [d for d in re.split(r'[|\n]', os.environ.get('OP_SOUNDS', '')) if d]+[os.path.expanduser('~/Documents/previous pr files/Premiere Composer Files/Starter Pack/(7) Sounds')]
def _snd(rel):
    for d in SOUNDS:
        p = os.path.join(d, rel)
        if os.path.exists(p): return p
    return None
@lru_cache(None)
def sfx(k):
    "whoosh, whoosh2, pop, click, stamp, ding, buzz, knock, cash, riser — or a path to any sound file"
    rng = np.random.default_rng(3); t = lambda n: np.arange(n)/SR; x = None
    if os.path.sep in k: x = pcm(k)
    elif k in ('whoosh', 'whoosh2', 'pop', 'click'):
        p = _snd({'whoosh': 'Swoosh/Swoosh 01 - 01.wav', 'whoosh2': 'Swoosh/Swoosh 01 - 02.wav', 'pop': 'Pop/Hollow Pop 06.wav', 'click': 'Click/Mechanical Keyboard Click 03.wav'}[k])
        if p: x = pcm(p)
    if x is None:
        if k in ('whoosh', 'whoosh2'):
            n = int(.45*SR); e = np.sin(np.pi*np.linspace(0, 1, n))**2; x = np.convolve(rng.normal(size=n), np.ones(30)/30, 'same')*e
        elif k == 'pop': n = int(.12*SR); x = np.sin(2*np.pi*np.cumsum(np.linspace(900, 300, n))/SR)*np.exp(-t(n)/.03)
        elif k == 'click': n = int(.03*SR); x = rng.normal(size=n)*np.exp(-t(n)/.004)
        elif k == 'stamp':
            n = int(.5*SR); f = np.linspace(95, 42, n); x = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t(n)/.14); m = int(.05*SR); x[:m] += rng.normal(size=m)*.4*np.linspace(1, 0, m)
        elif k == 'ding': n = int(.9*SR); x = (np.sin(2*np.pi*1320*t(n))+.6*np.sin(2*np.pi*1980*t(n)))*np.exp(-t(n)/.2)*np.minimum(1, t(n)/.003)
        elif k == 'cash': n = int(.7*SR); x = (np.sin(2*np.pi*2093*t(n))+.7*np.sin(2*np.pi*2637*t(n)))*np.exp(-t(n)/.18)*np.minimum(1, t(n)/.002); x[:int(.06*SR)] += rng.normal(size=int(.06*SR))*.5*np.linspace(1, 0, int(.06*SR))
        elif k == 'buzz': n = int(.3*SR); x = np.convolve(np.sign(np.sin(2*np.pi*150*t(n))), np.ones(10)/10, 'same')*np.minimum(1, (.3-t(n))/.05)
        elif k == 'knock':
            n = int(.13*SR); one = np.sin(2*np.pi*210*t(n))*np.exp(-t(n)/.025)+.4*np.sin(2*np.pi*520*t(n))*np.exp(-t(n)/.012); x = np.concatenate([one, np.zeros(int(.07*SR)), one])
        elif k == 'riser': n = int(1.2*SR); x = np.convolve(rng.normal(size=n), np.ones(12)/12, 'same')*np.linspace(0, 1, n)**2
        else: raise SystemExit('unknown sound ' + k)
    x = x.astype(np.float32); return x/max(1e-6, abs(x).max())
SG = dict(whoosh=.22, whoosh2=.22, pop=.25, click=.25, stamp=.42, ding=.16, buzz=.13, knock=.5, cash=.2, riser=.12)
def lufs(x):
    p = sp.run([FF, '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    try: return float(p.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
    except (IndexError, ValueError): return -70.
def voice_file(s, cue=False):
    "the cleaned voice of clip s if it was cleaned (vox), else the raw clip"
    from . import tools
    v = tools.vox_paths(s)
    p = v['cue'] if cue else v['mix']
    return p if os.path.exists(p) else path(s)
def mix(voice, T, hits, music, wav, mgain=-24, vt=-15.5):
    """voice: [(f, clip, in_s, nframes, gainDb)] · hits: [(f, sound)] · music: (file, start_s) or None. Returns the mix's LUFS."""
    n = int(T/R*SR)+1; v = np.zeros(n+SR, np.float32); m = int(.012*SR)
    for f, s, a, nf, g in voice:
        x = pcm(voice_file(s, g >= 5), a, nf/R)*10**(g/20); x = x[:int(nf/R*SR)]
        fd = np.ones(len(x), np.float32); fd[:m] = np.linspace(0, 1, m); fd[-m:] = np.linspace(1, 0, m); o = int(f/R*SR); v[o:o+len(x)] += x*fd
    v = v[:n]; F_ = np.fft.rfft(v); q = np.fft.rfftfreq(n, 1/SR); F_ *= 1/(1+(85/np.maximum(q, 1))**6)**.5; v = np.fft.irfft(F_, n).astype(np.float32)
    # gentle levelling so every line sits at the same loudness
    w = int(.4*SR); e = np.sqrt(np.convolve(v**2, np.ones(w)/w, 'same')+1e-9); tgt = np.percentile(e, 80); g = np.clip((tgt/np.maximum(e, tgt*.35))**.5, .7, 1.6); v *= g; v *= 10**((vt-lufs(v))/20)
    a = v.copy()
    if music:
        x = pcm(music[0], music[1], T/R+.1)[:n]; x = np.pad(x, (0, n-len(x))); x *= 10**((mgain-lufs(x))/20); fo = int(.5*SR); x[-fo:] *= np.linspace(1, 0, fo)
        act = np.convolve((abs(v) > .03).astype(np.float32), np.ones(w)/w, 'same') > .05; duck = np.convolve(np.where(act, 1, 1.7), np.ones(w)/w, 'same'); a += x*duck
    for f, k in hits:
        x = sfx(k)*SG.get(k, .2); o = int(f/R*SR)
        if o < n: a[o:o+len(x)] += x[:n-o]
    a = np.tanh(a*1.05)/1.02; a = np.clip(a, -.93, .93)
    sp.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-c:a', 'pcm_s16le', wav], input=a.astype(np.float32).tobytes(), check=True); return lufs(a)
