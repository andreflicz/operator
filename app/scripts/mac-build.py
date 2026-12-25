#!/usr/bin/env python3
"""
Builds the Apple-silicon Mac app on a Mac that has no Node: takes an existing Operator.app (or its zip) and puts this
repo's files in it. Use electron-builder (see CLAUDE.md) when Node is there or when Electron itself changes.

    python3 scripts/build.py && python3 scripts/mac-build.py <Operator-X.Y.Z-arm64.zip | Operator.app> <out folder>
"""
import hashlib, json, os, plistlib, shutil, struct, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MAC = os.path.join(ROOT, 'mac'); RES = os.path.join(MAC, 'res')
src, out = sys.argv[1:3]; app = os.path.join(out, 'Operator.app'); os.makedirs(out, exist_ok=True)
if os.path.exists(app): shutil.rmtree(app)
if src.endswith('.zip'): subprocess.check_call(['ditto', '-x', '-k', src, out])
else: subprocess.check_call(['ditto', src, app])
R = os.path.join(app, 'Contents', 'Resources'); asar = os.path.join(R, 'app.asar'); info = os.path.join(app, 'Contents', 'Info.plist')
ver = json.load(open(os.path.join(MAC, 'package.json')))['version']

# app.asar: swap our files in, keep everything else
b = open(asar, 'rb').read(); _, hsz, _, jl = struct.unpack('<4I', b[:16]); raw = b[16:16+jl]; base = 8+hsz
pl = plistlib.load(open(info, 'rb')); ent = pl['ElectronAsarIntegrity']['Resources/app.asar']
assert hashlib.sha256(raw).hexdigest() == ent['hash'], 'that app.asar was changed by something else'
h = json.loads(raw); files = []
def walk(n, p=''):
    for k, v in n['files'].items():
        if 'files' in v: walk(v, p+'/'+k)
        elif 'offset' in v: files.append((int(v['offset']), p+'/'+k, v))
walk(h); files.sort(key=lambda x: x[0]); data = b''; mine = {'/'+f for f in ('main.js', 'preload.js', 'bubble.html', 'bubble-preload.js', 'phone.html')}; hit = set()
for off, p, v in files:
    d = b[base+off:base+off+v['size']]
    if p in mine: d = open(os.path.join(MAC, p[1:]), 'rb').read(); hit.add(p)
    if p == '/package.json': j = json.loads(d); j['version'] = ver; d = json.dumps(j, indent=2).encode()
    bs = v['integrity']['blockSize']; v['size'] = len(d); v['integrity']['hash'] = hashlib.sha256(d).hexdigest()
    v['integrity']['blocks'] = [hashlib.sha256(d[i:i+bs]).hexdigest() for i in range(0, len(d), bs)] or [hashlib.sha256(b'').hexdigest()]
    v['offset'] = str(len(data)); data += d
assert hit == mine, mine - hit
j = json.dumps(h, separators=(',', ':'), ensure_ascii=False).encode(); pad = -len(j) % 4; pay = 4+len(j)+pad
open(asar, 'wb').write(struct.pack('<4I', 4, pay+4, pay, len(j))+j+b'\0'*pad+data)
ent['hash'] = hashlib.sha256(j).hexdigest(); pl['CFBundleShortVersionString'] = pl['CFBundleVersion'] = ver; ext = json.load(open(os.path.join(MAC, 'package.json'))).get('build', {}).get('mac', {}).get('extendInfo', {}); [pl.__setitem__(k, v) for k, v in ext.items() if k.startswith('NS') and k.endswith('UsageDescription')]; plistlib.dump(pl, open(info, 'wb'), sort_keys=False)

# Resources/app: what stage.js puts there
put = lambda a, n, x=False: (shutil.copy(a, os.path.join(R, 'app', n)), x and os.chmod(os.path.join(R, 'app', n), 0o755))
put(os.path.join(ROOT, 'dist', 'command-center-2.html'), 'command-center-2.html')
for f in ('helper.sh', 'bridge.pl'): put(os.path.join(MAC, 'helpers', f), f, True)
put(os.path.join(MAC, 'helpers', 'meta.js'), 'meta.js')  # Round 118: Facebook/Instagram posting through Meta
put(os.path.join(MAC, 'install-operator.sh'), 'install-operator.sh', True)
put(os.path.join(MAC, 'worker', 'operator-worker.py'), 'operator-worker.py')  # Round 132: other computers run this
for f in ('activity.sh', 'op-listen', 'op-hand'): put(os.path.join(RES, f), f, True)
eng = os.path.join(R, 'app', 'engine')
if os.path.exists(eng): shutil.rmtree(eng)
shutil.copytree(os.path.join(MAC, 'engine'), eng, ignore=shutil.ignore_patterns('__pycache__', '*.pyc')); os.chmod(os.path.join(eng, 'bin', 'opfx'), 0o755)
subprocess.check_call(['codesign', '--force', '--deep', '-s', '-', app], stderr=subprocess.DEVNULL)
z = os.path.join(out, 'Operator-%s-arm64.zip' % ver)
if os.path.exists(z): os.remove(z)
subprocess.check_call(['ditto', '-c', '-k', '--keepParent', '--norsrc', app, z]); print('Built', z)
