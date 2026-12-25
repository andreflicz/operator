"""Checks operator-worker.py against a stand-in for the Mac (no Claude, no network beyond localhost).
   python3 mac/worker/test_worker.py"""
import importlib.util, json, os, sys, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('opworker', os.path.join(HERE, 'operator-worker.py')); w = importlib.util.module_from_spec(sp); sp.loader.exec_module(w)
calls, state = [], {'on': True, 'jobs': [{'id': 'j1', 'kind': 'cap', 'label': 'Caption for “A”', 'sys': 'S', 'user': 'U', 'model': 'claude-fable-5-2'}]}
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        x = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}'); code = self.headers.get('x-op-code')
        if code != '123456': self.send_response(401); self.end_headers(); self.wfile.write(b'{"error":"wrong code"}'); return
        calls.append((x['name'], x['args'])); out = {'ok': True}
        if x['name'] == 'wkHello': out['on'] = state['on']
        if x['name'] == 'wkNext': out['job'] = state['jobs'].pop(0) if state['jobs'] else None
        b = json.dumps({'ok': True, 'out': out}).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(b)
srv = HTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); url = 'http://127.0.0.1:%d' % srv.server_port
said, fails = [], []
def check(name, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(extra)));  (fails.append(name) if not ok else None)
run = lambda argv, ask=None, idle=lambda: 9999: w.main(argv, once=True, ask=ask or (lambda b, job: (True, 'ANSWER to ' + job['user'])), idle=idle, sleep=lambda s: None, out=said.append)
run([url, '123456', '--name', 'Gaming PC'])
check('takes a job, answers it, sends it back', [c[0] for c in calls] == ['wkHello', 'wkNext', 'wkDone'] and calls[2][1]['job'] == 'j1' and calls[2][1]['ok'] is True and calls[2][1]['text'] == 'ANSWER to U' and calls[0][1]['name'] == 'Gaming PC', calls)
check('says what it did', any('Done: Caption for' in s for s in said), said)
calls.clear(); run([url, '123456'])
check('nothing to do: asks, then waits', [c[0] for c in calls] == ['wkHello', 'wkNext'] and any('Nothing to do' in s for s in said), calls)
calls.clear(); state['jobs'].append({'id': 'j2', 'label': 'X', 'sys': '', 'user': ''}); run([url, '123456'], idle=lambda: 12)
check('computer in use: does not take a job', [c[0] for c in calls] == ['wkHello'] and calls[0][1]['free'] is False and len(state['jobs']) == 1, calls)
calls.clear(); run([url, '123456', '--always'], idle=lambda: 12, ask=lambda b, job: (False, 'not signed in'))
check('--always works while in use; a failure is reported, not hidden', [c[0] for c in calls] == ['wkHello', 'wkNext', 'wkDone'] and calls[2][1]['ok'] is False and calls[2][1]['error'] == 'not signed in' and calls[2][1]['text'] == '', calls)
calls.clear(); state['on'] = False; run([url, '123456'])
check('workers off in Operator: asks for nothing', [c[0] for c in calls] == ['wkHello'] and any('switched off' in s for s in said), calls)
calls.clear(); said.clear(); run([url, '000000'])
check('wrong code: says it can’t reach the Mac and keeps going', not calls and any('Can’t reach the Mac' in s for s in said), said)
check('model names', w.model_name('claude-opus-5-6') == 'opus' and w.model_name('claude-fable-5-2') == 'fable' and w.model_name('') == 'sonnet')
check('idle time can be read on this computer', w.idle_seconds() is not None)
# ---- staying on a computer (in a throwaway home folder: nothing is installed on this machine) ----
import plistlib, re, tempfile
tmp = tempfile.mkdtemp(prefix='opw-test-'); calls.clear(); said.clear(); state['on'] = True
msg = w.install({'url': url, 'code': '123456', 'name': 'Edit Mac', 'idle': 3, 'always': False}, home=tmp, start=False, system='Darwin')
pl = plistlib.load(open(w.mac_agent(tmp), 'rb')); cfg = json.load(open(os.path.join(w.home_dir(tmp), 'config.json')))
check('--install on a Mac: its own copy, the address and code kept, starts at login and stays running', os.path.exists(os.path.join(w.home_dir(tmp), 'operator-worker.py')) and cfg['url'] == url and cfg['code'] == '123456' and pl['RunAtLoad'] is True and pl['KeepAlive'] is True and pl['ProgramArguments'][1:] == [os.path.join(w.home_dir(tmp), 'operator-worker.py'), '--run'] and 'starts with this Mac' in msg, pl)
os.environ['APPDATA'] = os.path.join(tmp, 'AppData', 'Roaming'); msg = w.install(cfg, home=tmp, start=False, system='Windows'); cmd = open(w.win_start(tmp)).read()
check('--install on Windows: a line in the Startup folder that starts it without a window', 'start ""' in cmd and '--run' in cmd and 'operator-worker.py' in cmd and 'starts with Windows' in msg, cmd)
state['jobs'].append({'id': 'j9', 'label': 'Scripts for X', 'sys': 's', 'user': 'u'}); calls.clear()
w.main(['--run'], once=True, ask=lambda b, j: (True, 'A'), idle=lambda: 9999, sleep=lambda s: None, out=said.append, home=tmp)
check('started at login (--run) it reads its own settings and works', [c[0] for c in calls] == ['wkHello', 'wkNext', 'wkDone'] and calls[0][1]['name'] == 'Edit Mac', calls)
# the Mac serves a newer worker → it replaces its own copy and starts again; rubbish is refused
me_file = os.path.join(w.home_dir(tmp), 'operator-worker.py'); src = open(me_file, encoding='utf-8').read()
check('an update must be real Python with a worker in it', w.update_from(url, me_file, fetch=lambda u: 'this is ( not python') is False and w.update_from(url, me_file, fetch=lambda u: 'print(1)') is False and open(me_file, encoding='utf-8').read() == src)
check('a real one replaces the installed copy', w.update_from(url, me_file, fetch=lambda u: src + '\n# newer\n') is True and open(me_file, encoding='utf-8').read().endswith('# newer\n'))
js = open(os.path.join(HERE, '..', '..', 'src', 'js', '32z9zzc-r133.js'), encoding='utf-8').read(); m = re.search(r'const R133_WV = (\d+);', js)
check('the app and the worker file agree on the worker version', bool(m) and int(m.group(1)) == w.VERSION, m and m.group(1))
w.uninstall(home=tmp, system='Darwin'); w.uninstall(home=tmp, system='Windows')
check('--uninstall takes everything off again', not os.path.exists(w.home_dir(tmp)) and not os.path.exists(w.mac_agent(tmp)) and not os.path.exists(w.win_start(tmp)))
import shutil as _sh; _sh.rmtree(tmp, ignore_errors=True)
srv.shutdown(); print('%d failed' % len(fails)); sys.exit(1 if fails else 0)
