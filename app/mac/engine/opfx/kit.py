# opfx.kit: the Premiere timeline for a finished edit (Andre's XML rules, Dec 17 2026):
# link the ORIGINAL raw camera files; punch-ins as Scale/Position he can change; one audio track per source; captions as an
# .srt beside the XML (never caption pictures in the timeline); graphics as one transparent .mov; sound effects as one .wav.
# LUT/grade, blur moves and stabilisation don't travel in XML: say so.
import os, json, re, subprocess as sp, numpy as np
from urllib.parse import quote, unquote
from xml.sax.saxutils import escape
from . import eng
from .eng import FF, FP, W, H, SR, sfx, SG, path
from PIL import Image

def kit(name, E, shots, els, hits, music, mg, od):
    R = eng.R; RS = eng.RS; W, H = eng.W, eng.H
    from .vid import srt, motion_hits
    tb = round(R); nt = 'TRUE' if abs(R-tb) > .005 else 'FALSE'; RT = f'<rate><timebase>{tb}</timebase><ntsc>{nt}</ntsc></rate>'
    ov = os.path.join(od, name+' graphics (transparent).mov')
    if els:
        p = sp.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', RS, '-i', '-', '-c:v', 'prores_videotoolbox', '-profile:v', '4444', '-pix_fmt', 'bgra', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', ov], stdin=sp.PIPE)
        for f in range(E.T):
            b = np.zeros((H, W, 3), np.uint8); w = np.full((H, W, 3), 255, np.uint8)
            for e in els: e.draw(b, f); e.draw(w, f)
            al = 255-(w.astype(np.int16)-b).max(2); al = np.clip(al, 0, 255); al[al < 3] = 0; o = np.zeros((H, W, 4), np.uint8); o[..., :3] = np.clip(b*255./np.maximum(al, 1)[..., None], 0, 255)*(al > 0)[..., None]; o[..., 3] = al; p.stdin.write(o.tobytes())
        p.stdin.close(); assert p.wait() == 0
    hits = list(hits)+motion_hits(shots)
    n = int(E.T/R*SR); a = np.zeros(n, np.float32)
    for f, k in hits:
        x = sfx(k)*SG.get(k, .2); o = int(f/R*SR)
        if o < n: a[o:o+len(x)] += x[:n-o]
    sw = os.path.join(od, name+' sound effects.wav'); sp.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-c:a', 'pcm_s16le', sw], input=np.clip(a, -1, 1).tobytes(), check=True)
    srt([c for c in E.caps if not c.get('hide')], os.path.join(od, name+'.srt'))
    fid = {}; info = {}
    def inf(p):
        if p not in info:
            if os.path.splitext(p)[1].lower() in ('.png', '.jpg', '.jpeg'): info[p] = (*Image.open(p).size, 3600., R, 0)
            else: q = eng.probe(p); info[p] = (q['w'], q['h'], q['dur'], q['fps'], q['ch'])
        return info[p]
    def rate(r_): t = round(r_); return f'<rate><timebase>{t}</timebase><ntsc>{"TRUE" if abs(r_-t) > .005 else "FALSE"}</ntsc></rate>'
    def file(p):
        if p in fid: return f'<file id="{fid[p]}"/>'
        fid[p] = f'file-{len(fid)+1}'; w, h, du, r_, ch = inf(p); rt = rate(r_)
        m = (f'<video><samplecharacteristics>{rt}<width>{w}</width><height>{h}</height></samplecharacteristics></video>' if w else '')+(f'<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>{ch}</channelcount></audio>' if ch else '')
        return f'<file id="{fid[p]}"><name>{escape(os.path.basename(p))}</name><pathurl>file://localhost{quote(p)}</pathurl>{rt if w else RT}<duration>{int(du*(r_ if w else R))}</duration><media>{m}</media></file>'
    PAR = '<parameter authoringApp="PremierePro"><parameterid>{0}</parameterid><name>{1}</name>{2}</parameter>'
    def motion(sc, x=0, y=0):
        return '<filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype>'+PAR.format('scale', 'Scale', f'<valuemin>0</valuemin><valuemax>1000</valuemax><value>{sc:.2f}</value>')+PAR.format('center', 'Center', f'<value><horiz>{x:.5f}</horiz><vert>{y:.5f}</vert></value>')+'</effect></filter>'
    def item(i, p, f0, n_, tin, extra='', kind='video'):
        w, h, du, r_, ch = inf(p); rr = r_ if w else R; i0 = round(tin*rr); i1 = i0+round(n_/R*rr)
        return f'<clipitem id="{i}"><name>{escape(os.path.basename(p))}</name><duration>{int(du*rr)}</duration>{rate(rr)}<start>{f0}</start><end>{f0+n_}</end><in>{i0}</in><out>{i1}</out>{file(p)}{extra}{"<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>" if kind == "audio" else ""}</clipitem>'
    def place(s, p):
        w, h, *_ = inf(p); K = s.get('keys'); z, cx, cy = (max(K, key=lambda k: k[1])[1:] if K else s.get('cam', (1, .5, .5))); hw = .5/z; cx = min(max(cx, hw), 1-hw); cy = min(max(cy, hw), 1-hw)
        base_ = max(2160/w, 3840/h)*100 if w and h else 100; return base_*z, (.5-cx)*z, (.5-cy)*z
    T1, T2 = [], []; f = 0
    for j, s in enumerate(shots):
        if 'src' in s:
            p = path(s['src'][0]); sc, x, y = place(s, p); (T2 if s.get('broll') else T1).append(item(f'v{j}', p, f, s['n'], s['src'][1], motion(sc, x, y)))
            if s.get('broll'):
                g = f
                while g < f+s['n']:
                    i, c_, t_ = E.src(g); e = min(f+s['n'], E.st[i+1]); q = path(c_); T1.append(item(f'u{j}_{g}', q, g, e-g, t_, motion(place({}, q)[0]))); g = e
        f += s['n']
    T3 = []
    if els: info[ov] = (W, H, E.T/R, R, 0); T3 = [item('gfx', ov, 0, E.T, 0, motion(200))]
    vo = [item(f'a{i}', path(c_), f0, n_, t_, kind='audio') for i, (f0, c_, t_, n_, g) in enumerate(E.voice())]
    lv = 10**((mg+12)/20)
    LV = '<filter><effect><name>Audio Levels</name><effectid>audiolevels</effectid><effectcategory>audiolevels</effectcategory><effecttype>audiolevels</effecttype><mediatype>audio</mediatype>'+PAR.format('level', 'Level', f'<valuemin>0</valuemin><valuemax>3.98109</valuemax><value>{lv:.4f}</value>')+'</effect></filter>'
    if music: info[music[0]] = (0, 0, eng.probe(music[0])['dur'], R, 2)
    info[sw] = (0, 0, E.T/R, R, 2)
    mu = [item('mus', music[0], 0, E.T, music[1], LV, 'audio')] if music else []; fx = [item('sfx', sw, 0, E.T, 0, '', 'audio')]
    tr = lambda L: '<track>'+''.join(L)+'</track>'
    x = f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="s1"><name>{escape(name)}</name><duration>{E.T}</duration>{RT}<media><video><format><samplecharacteristics>{RT}<width>2160</width><height>3840</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics></format>{tr(T1)}{tr(T2)}{tr(T3) if T3 else ""}</video><audio><numOutputChannels>2</numOutputChannels>{tr(vo)}{tr(mu) if mu else ""}{tr(fx)}</audio></media></sequence></xmeml>'
    xp = os.path.join(od, name+'.xml'); open(xp, 'w').write(x)
    import xml.dom.minidom as md; md.parseString(x)
    miss = [q for q in re.findall(r'file://localhost([^<]+)<', x) if not os.path.exists(unquote(q))]
    print(xp, 'kit ok' if not miss else ('MISSING', miss), len(T1), len(T2), len(vo))
    return xp
