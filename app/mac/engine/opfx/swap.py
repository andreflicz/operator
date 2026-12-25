# Round 130: the app's fast edit. Two jobs, both read-only on the footage:
#   scan(clip)            how steady and sharp every second of a raw clip is (cached), so the app can show it and pick good parts
#   swap(meta, swaps, out) a quick copy of a finished version with some shots replaced by other stretches of footage.
# The quick copy is not a full render: the new stretch gets the same look, speed and framing as the shot it replaces, the
# version's own graphics go back on top, the sound is untouched. It is not stabilized: the editor does that when asked to polish.
import os, sys, json, math, subprocess as sp
import numpy as np
from . import eng, tools

def scan(clip):
    "{'clip','dur','fps','secs':[{'t','shake','pan','sharp'}]} for one raw clip, cached next to the other caches"
    p = eng.path(clip); st = os.stat(p); d = os.path.join(eng.CACHE, 'steady'); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, eng.key(p) + f'-{st.st_size}.json')
    try: return json.load(open(f))
    except (OSError, ValueError): pass
    q = eng.probe(p); R = tools.steady(p) if q['dur'] > 0 else []
    o = dict(clip=p, dur=round(q['dur'], 2), fps=round(float(q['fps'] or 0), 2), secs=R)
    try: json.dump(o, open(f + '.tmp', 'w')); os.replace(f + '.tmp', f)
    except OSError: pass
    return o

def _gfx(mov, f0, n, W, H):
    "n frames of the version's transparent graphics from frame f0 (premultiplied float), or None"
    if not mov or not os.path.exists(mov): return None
    p = sp.Popen([eng.FF, '-nostdin', '-v', 'error', '-ss', f'{f0/eng.R:.4f}', '-i', mov, '-frames:v', str(n), '-vf', f'scale={W}:{H},format=bgra', '-f', 'rawvideo', '-'], stdout=sp.PIPE, bufsize=W*H*4)
    out = []
    for _ in range(n):
        b = p.stdout.read(W*H*4)
        if len(b) < W*H*4: break
        out.append(np.frombuffer(b, np.uint8).reshape(H, W, 4))
    p.stdout.close(); p.wait(); return out or None

def swap(meta, swaps, out):
    """meta: the version's _<name>.json. swaps: [{"i": shot index, "clip": path, "t": seconds in that clip}]. out: the new mp4.
    Returns the new shot list (same shape as meta's), which the app saves next to the copy."""
    import cv2
    J = json.load(open(meta)); d = os.path.dirname(os.path.abspath(meta)); name = J['name']; src = os.path.join(d, name + '.mp4')
    if not os.path.exists(src): raise SystemExit('no video ' + src)
    q = eng.probe(src); eng.setup(fps=J.get('fps') or q['fps'], w=q['w'] or 1080, h=q['h'] or 1920); W, H, R = eng.W, eng.H, eng.R
    mov = os.path.join(d, name + ' graphics (transparent).mov'); S = [dict(s) for s in J['shots']]; plan = {}
    for s in swaps:
        i = int(s['i']); sh = S[i]; f0 = int(round(sh['at']*R)); n = max(1, int(round(sh['dur']*R))); sp_ = float(sh.get('speed') or 1); cam = tuple(sh.get('cam') or (1, .5, .5))[:3]
        c = eng.path(s['clip']); t = max(0.0, float(s['t'])); pq = eng.probe(c); need = n/R*sp_
        if pq['dur'] and t + need > pq['dur']: t = max(0.0, pq['dur'] - need)
        plan[i] = (f0, n, c, t, sp_, cam, float(sh.get('g') or 1.17)); sh['clip'] = c; sh['t'] = round(t, 2)
    total = int(J.get('frames') or round(q['dur']*R))
    dec = sp.Popen([eng.FF, '-nostdin', '-v', 'error', '-i', src, '-an', '-vf', f'fps={eng.RS},format=bgr24', '-f', 'rawvideo', '-'], stdout=sp.PIPE, bufsize=W*H*3)
    enc = sp.Popen([eng.FF, '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', eng.RS, '-i', '-', '-i', src, '-map', '0:v', '-map', '1:a?',
                    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '18M', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    '-c:a', 'copy', '-movflags', '+faststart', out], stdin=sp.PIPE)
    new = {}   # frame -> picture, built one shot at a time
    def build(i):
        f0, n, c, t, sp_, cam, g = plan[i]; rw, rh = (2160, 3840) if cam[0] > 1.2 else (W*3//2, H*3//2); G = _gfx(mov, f0, n, W, H)
        for x, img in enumerate(eng.read(c, t, n, rw, rh, g, sp_)):
            o = eng.view(img, [(cam[0], cam[1], cam[2], 0, 0, 0)])
            if G and x < len(G):
                a = G[x][..., 3:].astype(np.float32)/255
                if a.max() > 0: o = (o.astype(np.float32)*(1-a) + G[x][..., :3].astype(np.float32)*a).astype(np.uint8)
            new[f0 + x] = o
    starts = {plan[i][0]: i for i in plan}; f = 0; last = None
    while True:
        b = dec.stdout.read(W*H*3)
        if len(b) < W*H*3: break
        if f in starts: build(starts[f])
        o = new.pop(f, None)
        enc.stdin.write(o.tobytes() if o is not None else b); f += 1
    dec.stdout.close(); dec.wait(); enc.stdin.close(); enc.wait()
    if enc.returncode or not os.path.exists(out) or os.path.getsize(out) < 2000: raise SystemExit('the quick copy did not render')
    nm = os.path.splitext(os.path.basename(out))[0]
    M = dict(J, name=nm, shots=S, quick=True, base=name, at=__import__('time').time()); M['clips'] = sorted(set(list(J.get('clips') or []) + [plan[i][2] for i in plan]))
    json.dump(M, open(os.path.join(os.path.dirname(os.path.abspath(out)), '_' + nm + '.json'), 'w'))
    for ext in (' graphics (transparent).mov',):     # the graphics still fit (same timing): point the copy at them
        pass
    return M
