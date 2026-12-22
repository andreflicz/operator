#!/usr/bin/env python3
"""
Andre's App updates notes (Settings -> App updates), read straight from the installed app's storage. Read-only: it copies
the app's Local Storage (leveldb) to a temp folder first, so it is safe while Operator is running.

    python3 scripts/updates.py                 # notes newer than the last round (the newest ROUND-NN-LIST.md's commit)
    python3 scripts/updates.py --since 2026-12-20T22:48
    python3 scripts/updates.py --all           # every App updates note
    python3 scripts/updates.py --json          # machine-readable (id, timestamp, date, text, notes on Check cards)

No third-party packages: a small leveldb + snappy reader is below.
"""
import os, sys, glob, json, shutil, struct, tempfile, subprocess, datetime as dt

LDB = os.path.expanduser('~/Library/Application Support/Operator/App/Local Storage/leveldb')

# ---------------- snappy + leveldb (just enough to read Chromium's localStorage)
def uvarint(b, i):
    r = s = 0
    while True:
        c = b[i]; i += 1; r |= (c & 0x7f) << s; s += 7
        if c < 0x80: return r, i
def snappy(b):
    n, i = uvarint(b, 0); o = bytearray()
    while i < len(b):
        t = b[i]; i += 1; k = t & 3
        if k == 0:
            L = t >> 2
            if L >= 60: m = L-59; L = int.from_bytes(b[i:i+m], 'little'); i += m
            L += 1; o += b[i:i+L]; i += L; continue
        if k == 1: L = ((t >> 2) & 7)+4; off = ((t >> 5) << 8) | b[i]; i += 1
        elif k == 2: L = (t >> 2)+1; off = int.from_bytes(b[i:i+2], 'little'); i += 2
        else: L = (t >> 2)+1; off = int.from_bytes(b[i:i+4], 'little'); i += 4
        for _ in range(L): o.append(o[-off])
    return bytes(o)
def block(f, off, size):
    f.seek(off); d = f.read(size+5); raw, typ = d[:size], d[size]
    return snappy(raw) if typ == 1 else raw
def entries(blk):
    nr = struct.unpack('<I', blk[-4:])[0]; end = len(blk)-4-4*nr; i = 0; key = b''
    while i < end:
        sh, i = uvarint(blk, i); ns, i = uvarint(blk, i); vl, i = uvarint(blk, i)
        key = key[:sh]+blk[i:i+ns]; i += ns; v = blk[i:i+vl]; i += vl; yield key, v
def table(p):
    with open(p, 'rb') as f:
        f.seek(-48, 2); ft = f.read(48); _, i = uvarint(ft, 0); _, i = uvarint(ft, i); io, i = uvarint(ft, i); isz, i = uvarint(ft, i)
        for _, h in entries(block(f, io, isz)):
            o, j = uvarint(h, 0); s, _ = uvarint(h, j)
            for k, v in entries(block(f, o, s)):
                if len(k) >= 8:
                    tag = struct.unpack('<Q', k[-8:])[0]; yield k[:-8], tag >> 8, tag & 0xff, v
def log(p):
    b = open(p, 'rb').read(); i = 0; rec = b''
    while i+7 <= len(b):
        blk_left = 32768-(i % 32768)
        if blk_left < 7: i += blk_left; continue
        n = struct.unpack('<H', b[i+4:i+6])[0]; t = b[i+6]; d = b[i+7:i+7+n]; i += 7+n
        if t == 0 and n == 0: i += 32768-(i % 32768) if i % 32768 else 0; continue
        if t == 1: rec = d
        elif t == 2: rec = d; continue
        elif t == 3: rec += d; continue
        elif t == 4: rec += d
        else: continue
        if len(rec) < 12: continue
        seq = struct.unpack('<Q', rec[:8])[0]; cnt = struct.unpack('<I', rec[8:12])[0]; j = 12
        try:
            for k in range(cnt):
                typ = rec[j]; j += 1; kl, j = uvarint(rec, j); key = rec[j:j+kl]; j += kl
                if typ == 1: vl, j = uvarint(rec, j); v = rec[j:j+vl]; j += vl
                else: v = None
                yield key, seq+k, typ, v
        except IndexError: pass
def latest(name):
    tmp = tempfile.mkdtemp(prefix='opls-')
    for f in glob.glob(os.path.join(LDB, '*')):
        if not f.endswith('LOCK'): shutil.copy(f, tmp)
    best = (-1, None)
    for p in glob.glob(os.path.join(tmp, '*.ldb'))+glob.glob(os.path.join(tmp, '*.log')):
        try:
            for k, seq, typ, v in (table(p) if p.endswith('.ldb') else log(p)):
                if k.endswith(b'\x00\x01'+name.encode()) and seq > best[0]: best = (seq, v if typ == 1 else None)
        except Exception as e: print('skipped', os.path.basename(p), e, file=sys.stderr)
    shutil.rmtree(tmp, ignore_errors=True); v = best[1]
    if v is None: return None
    return json.loads(v[1:].decode('utf-16le') if v[:1] == b'\x00' else v[1:].decode('latin-1'))

# ---------------- the notes
def last_round_time():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L = sorted(glob.glob(os.path.join(here, 'docs/rounds/ROUND-*-LIST.md')), key=lambda p: [int(x) for x in __import__('re').findall(r'\d+', os.path.basename(p))])
    if not L: return 0
    r = subprocess.run(['git', 'log', '-1', '--format=%ct', '--', L[-1]], cwd=here, capture_output=True, text=True).stdout.strip()
    return int(r)*1000 if r else int(os.path.getmtime(L[-1])*1000)
def main(a):
    J = latest('opsdash:journal') or {}; E = J.get('entries') or []
    ut = J.get('updatesType') or next((t.get('id') for t in (J.get('types') or []) if 'update' in (t.get('label', '')+t.get('id', '')).lower()), 'update')
    if '--all' in a: since = 0
    elif '--since' in a: since = int(dt.datetime.fromisoformat(a[a.index('--since')+1]).timestamp()*1000)
    else: since = last_round_time()
    N = [e for e in E if e.get('mood') == ut and (e.get('timestamp') or 0) > since]
    N.sort(key=lambda e: e.get('timestamp') or 0)
    if '--json' in a: print(json.dumps([dict(id=e.get('id'), timestamp=e.get('timestamp'), date=e.get('date'), title=e.get('title', ''), text=e.get('text', '')) for e in N], indent=1, ensure_ascii=False)); return
    print(f'{len(N)} App updates notes since {dt.datetime.fromtimestamp(since/1000):%Y-%m-%d %H:%M}' if since else f'{len(N)} App updates notes')
    for e in N:
        t = dt.datetime.fromtimestamp((e.get('timestamp') or 0)/1000)
        print(f'\n--- {e.get("id")} · {t:%m/%d %I:%M %p}' + (f' · {e["title"]}' if e.get('title') else ''))
        print((e.get('text') or '').strip())

if __name__ == '__main__': main(sys.argv[1:])
