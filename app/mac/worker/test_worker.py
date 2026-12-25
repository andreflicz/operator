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
srv.shutdown(); print('%d failed' % len(fails)); sys.exit(1 if fails else 0)
