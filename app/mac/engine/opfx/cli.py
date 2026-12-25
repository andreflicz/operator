# opfx command line:  opfx <command> ...   (run `opfx help`)
import sys, os, json, runpy
from . import eng, tools

HELP = """opfx words CLIP [from to]        every word with its start-end (transcribed once, cached)
opfx hear CLIP from to [stutter]  listen again to one spot (stutter = catch repeated words: "I I narrowed")
opfx islands CLIP from to         where the voice really starts and stops (from the level, not the transcript)
opfx steady CLIP [from dur]       per second: shake (under ~2 = steady), pan, sharp
opfx best CLIP [len] [from dur]   the 3 steadiest sharp stretches of len s (default 2), with what to do (stab, slow-mo)
opfx pick [len] CLIP_OR_FOLDER... every take compared: the steadiest stretch (default 1.5 s) of each clip, steadiest first. USE THIS to choose B-roll
opfx finest CLIP [len] [from dur] the 3 steadiest stretches of one take to the quarter second (finer than best)
opfx strip OUT.jpg CLIP...        6 frames across each clip (a fast look at many clips)
opfx sheet VIDEO OUT.jpg [fps] [cols] [from]   contact sheet with timestamps
opfx edges SCRIPT.py              every cut: RUN-IN / RUN-OUT (a cut inside running speech: a bit of the word before/after
                                  is heard), clipped words, dead air; with the fix (nearest pause, or a clean copy of the word)
opfx edge CLIP t [in|out]         one cut point up close: the level every 10 ms, the words, the pauses, clean copies
opfx qc VIDEO.mp4 [nohear]        caption gaps, black/frozen frames, silences, loudness, and what a listener hears
opfx vox CLIP...                  clean the voice (room echo) once; renders use it automatically
opfx probe CLIP                   size, length, fps, log or not
opfx scan CLIP...                 (used by the app) every second of a clip as JSON: shake, pan, sharp
opfx swap META.json OUT.mp4 JSON  (used by the app) a quick copy of a version with shots replaced: [{"i","clip","t"}]
opfx xmlcheck FILE.xml            overlaps / past-the-end / missing files in a Premiere XML
CLIP = a full path, or a name like C2011 found under $OP_FOOTAGE (folders split by |)."""

def _E(script):
    d = os.path.dirname(os.path.abspath(script)); sys.path.insert(0, d); old = sys.argv; sys.argv = [script, 'check']
    try: g = runpy.run_path(script, run_name='opfx_check')
    finally: sys.argv = old
    if 'E' not in g: raise SystemExit('the script needs a top-level E = Edit(...) (put the rest under if __name__ == "__main__":)')
    return g['E']

def _first_word(cap):
    import re
    for x in str(cap or '').split():
        x = re.sub(r'^@[\d.]+:', '', x).lstrip('*!+'); x = re.sub(r"[^A-Za-z']", '', x.split('_')[0])
        if x: return x
    return ''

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
    elif c == 'best':
        for r in tools.best(a[0], float(a[1]) if len(a) > 1 else 2.0, float(a[2]) if len(a) > 2 else 0, float(a[3]) if len(a) > 3 else None): print(r)
    elif c == 'finest':    # opfx finest CLIP [len] [from] [dur]: the steadiest stretches of one take, to the quarter second
        for r in tools.finest(a[0], float(a[1]) if len(a) > 1 else 1.5, float(a[2]) if len(a) > 2 else 0, float(a[3]) if len(a) > 3 else None): print(r)
    elif c == 'pick':      # opfx pick [len] CLIP_OR_FOLDER…: the steadiest stretch of every take, steadiest first
        L = 1.5
        try: L = float(a[0]); a = a[1:]
        except (ValueError, IndexError): pass
        for r in tools.pick(a, L): print(('%-28s' % os.path.basename(r['clip'])) + (' ERROR ' + r['error'] if r.get('error') else f" {r['t_in']:.2f}-{r['t_out']:.2f} of {r['dur']}s  shake {r['shake']} (worst {r['worst']})  {r['note']}"))
    elif c == 'steady':
        for r in tools.steady(a[0], float(a[1]) if len(a) > 1 else 0, float(a[2]) if len(a) > 2 else None): print(r)
    elif c == 'strip': print(tools.strip(a[0], a[1:]))
    elif c == 'scan':      # (the app's fast edit) one JSON line per clip
        from . import swap as _sw
        for x in a:
            try: print(json.dumps(_sw.scan(x)), flush=True)
            except BaseException as e: print(json.dumps(dict(clip=x, error=str(e))), flush=True)
    elif c == 'swap':      # opfx swap META.json OUT.mp4 '[{"i":2,"clip":"/…/C1.MP4","t":4.2}]'
        from . import swap as _sw
        M = _sw.swap(a[0], json.loads(a[2]), a[1]); print(json.dumps(dict(ok=True, video=a[1], shots=M['shots'])))
    elif c == 'sheet':
        print(tools.sheet(a[0], a[1], float(a[2]) if len(a) > 2 else 1, int(a[3]) if len(a) > 3 else 10, None, float(a[4]) if len(a) > 4 else 0))
    elif c == 'edges':
        E = _E(a[0]); bad = 0
        for i, cut in enumerate(E.cuts):
            if cut[3] is None: continue
            clip, s, e = cut[0], cut[1], cut[2]
            nxt = E.cuts[i+1] if i+1 < len(E.cuts) else None; prv = E.cuts[i-1] if i else None
            cont = nxt and nxt[0] == clip and abs(nxt[1]-e) < .07; con2 = prv and prv[0] == clip and abs(prv[2]-s) < .07
            msg = []
            if not con2:
                ok, t = tools.edge_check(clip, s, 'in')
                if not ok:
                    w = _first_word(cut[4]); cp = [x for x in tools.clean_copies(clip, w, 'in', 8) if abs(x[0]-s) > .3][:3] if w else []
                    msg.append(t+(f' | clean "{w}" to borrow: '+', '.join(f'{x[0]:.2f} ({x[3]})' for x in cp) if cp else ''))
            if not cont:
                ok, t = tools.edge_check(clip, e, 'out')
                if not ok: msg.append(t)
            gaps = []; q = None; t_ = s
            while t_ <= e+.001:
                l = tools.level(clip, t_) < -36 and t_ < e
                if l and q is None: q = t_
                if not l and q is not None:
                    if t_-q >= .25 and q > s+.05 and t_ < e-.05: gaps.append(f'{q:.2f}-{t_:.2f}')
                    q = None
                t_ += .02
            if gaps: msg.append('dead air '+', '.join(gaps))
            if msg:
                bad += 1; print(f'cut {i} {os.path.basename(clip)} {s:.2f}-{e:.2f} | {str(cut[4])[:40]}'); [print('   '+m) for m in msg]
        print('all cuts clean' if not bad else f'{bad} cuts to fix (a RUN-IN / RUN-OUT is heard as a leftover bit of a word: Andre hears every one)')
    elif c == 'edge':
        clip, t = a[0], float(a[1]); side = a[2] if len(a) > 2 else 'in'
        a0, e = tools.env5(clip, t-.4, t+.4); fl = tools._floor(clip, t)
        print(f'room level {fl:.0f} dB (a pause is under {fl+5:.0f})')
        print(' '.join(f'{a0+k*.005:.2f}:{e[k]:.0f}{"*" if e[k] <= fl+5 else ""}' for k in range(0, len(e), 2)))
        print('words:', ' '.join(f'{w[2]}@{w[0]:.2f}-{w[1]:.2f}' for w in tools.words(clip) if t-.8 < w[0] < t+.8))
        print('pauses:', ', '.join(f'{p[0]:.2f}-{p[1]:.2f}' for p in tools.pauses(clip, t-.9, t+.9)) or 'none')
        ok, m = tools.edge_check(clip, t, side); print(('OK: ' if ok else '')+m)
        if not ok:
            W = [w for w in tools.words(clip) if (w[0] >= t-.15 if side == 'in' else w[1] <= t+.15)]
            w = (W[0] if side == 'in' else W[-1])[2] if W else ''
            for x in [x for x in tools.clean_copies(clip, w, side, 8) if abs(x[0]-t) > .3][:5]: print(f'clean "{w}": cut at {x[0]:.2f} ({x[3]})')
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
