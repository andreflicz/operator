# opfx command line:  opfx <command> ...   (run `opfx help`)
import sys, os, json, runpy
from . import eng, tools

HELP = """opfx words CLIP [from to]        every word with its start-end (transcribed once, cached)
opfx hear CLIP from to [stutter]  listen again to one spot (stutter = catch repeated words: "I I narrowed")
opfx islands CLIP from to         where the voice really starts and stops (from the level, not the transcript)
opfx steady CLIP [from dur]       per second: shake (under ~2 = steady), pan, sharp
opfx strip OUT.jpg CLIP...        6 frames across each clip (a fast look at many clips)
opfx sheet VIDEO OUT.jpg [fps] [cols] [from]   contact sheet with timestamps
opfx edges SCRIPT.py              every cut: clipped words (voice already up at a cut) and dead air inside cuts
opfx qc VIDEO.mp4 [nohear]        caption gaps, black/frozen frames, silences, loudness, and what a listener hears
opfx vox CLIP...                  clean the voice (room echo) once; renders use it automatically
opfx probe CLIP                   size, length, fps, log or not
opfx xmlcheck FILE.xml            overlaps / past-the-end / missing files in a Premiere XML
CLIP = a full path, or a name like C2011 found under $OP_FOOTAGE (folders split by |)."""

def _E(script):
    d = os.path.dirname(os.path.abspath(script)); sys.path.insert(0, d); old = sys.argv; sys.argv = [script, 'check']
    try: g = runpy.run_path(script, run_name='opfx_check')
    finally: sys.argv = old
    if 'E' not in g: raise SystemExit('the script needs a top-level E = Edit(...) (put the rest under if __name__ == "__main__":)')
    return g['E']

def main(a):
    if not a or a[0] in ('help', '-h', '--help'): print(HELP); return
    c, a = a[0], a[1:]; eng.setup()
    if c == 'words':
        W = tools.words(a[0]); lo = float(a[1]) if len(a) > 1 else 0; hi = float(a[2]) if len(a) > 2 else 1e9
        W = [w for w in W if lo <= w[0] < hi]; line = []
        for w in W:
            line.append(f'{w[2]}@{w[0]:.2f}')
            if len(line) >= 10 or w[2][-1:] in '.?!': print(' '.join(line)); line = []
        if line: print(' '.join(line))
        if W: print(f'(last word ends {W[-1][1]:.2f}s)')
    elif c == 'hear':
        p = eng.path(a[0]); s, e = float(a[1]), float(a[2])
        pr = 'Um, uh, I I, I narrowed, I narrow it, like, you know, so so.' if len(a) > 3 else None
        print(' '.join(f'{w[2]}@{w[0]:.2f}' for w in tools.transcribe_file(p, prompt=pr, start=s, dur=e-s)))
    elif c == 'islands':
        for x in tools.islands(a[0], float(a[1]), float(a[2])): print(f'{x[0]:.2f}-{x[1]:.2f} ({x[2]} dB)')
    elif c == 'steady':
        for r in tools.steady(a[0], float(a[1]) if len(a) > 1 else 0, float(a[2]) if len(a) > 2 else None): print(r)
    elif c == 'strip': print(tools.strip(a[0], a[1:]))
    elif c == 'sheet':
        print(tools.sheet(a[0], a[1], float(a[2]) if len(a) > 2 else 1, int(a[3]) if len(a) > 3 else 10, None, float(a[4]) if len(a) > 4 else 0))
    elif c == 'edges':
        E = _E(a[0]); bad = 0
        for i, cut in enumerate(E.cuts):
            if cut[3] is None: continue
            clip, s, e = cut[0], cut[1], cut[2]; f = lambda t: round(float(tools.level(clip, t)))
            nxt = E.cuts[i+1] if i+1 < len(E.cuts) else None; prv = E.cuts[i-1] if i else None
            cont = nxt and nxt[0] == clip and abs(nxt[1]-e) < .07; con2 = prv and prv[0] == clip and abs(prv[2]-s) < .07
            hin = max(f(s), f(s+.02)) > -27 and not con2; hout = max(f(e-.04), f(e-.02)) > -27 and not cont
            gaps = []; t = s; q = None
            while t <= e+.001:
                l = tools.level(clip, t) < -36 and t < e
                if l and q is None: q = t
                if not l and q is not None:
                    if t-q >= .25 and q > s+.05 and t < e-.05: gaps.append(f'{q:.2f}-{t:.2f}')
                    q = None
                t += .02
            if hin or hout or gaps:
                bad += 1; print(f'cut {i} {os.path.basename(clip)} {s:.2f}-{e:.2f}', 'CLIPPED-IN' if hin else '', 'CLIPPED-OUT' if hout else '', ('dead air '+', '.join(gaps)) if gaps else '', '|', str(cut[4])[:40])
        print('all cuts clean' if not bad else f'{bad} cuts to fix')
    elif c == 'qc': print(json.dumps(tools.qc(a[0], hear=not (len(a) > 1 and a[1] == 'nohear')), indent=1))
    elif c == 'vox':
        for x in a: tools.vox(x); print('clean voice', x)
    elif c == 'probe': print(json.dumps(eng.probe(a[0])))
    elif c == 'xmlcheck':
        import xml.etree.ElementTree as ET; from urllib.parse import unquote; import re
        x = open(a[0]).read(); r = ET.fromstring(x); s = r.find('sequence'); bad = []
        for ti, t in enumerate(s.findall('media/video/track')+s.findall('media/audio/track')):
            e0 = 0
            for cl in t.findall('clipitem'):
                g = lambda k: int(cl.find(k).text); st, en, i, o, d = map(g, ('start', 'end', 'in', 'out', 'duration'))
                if st < e0: bad.append(('overlap', ti, cl.get('id')))
                if o > d: bad.append(('past end', cl.get('id'), o, d))
                e0 = en
        bad += [('missing', unquote(q)) for q in re.findall(r'file://localhost([^<]+)<', x) if not os.path.exists(unquote(q))]
        print('xml ok' if not bad else bad)
    else: print(HELP)

if __name__ == '__main__': main(sys.argv[1:])
