#!/usr/bin/env python3
"""Operator worker: lets another computer work for Operator while nobody is using it.

It asks the Mac that runs Operator for a job (scripts for a client, a caption, the daily note), does it with Claude Code on
this computer, and sends the answer back. Nothing is stored here; it never touches files on this computer.

Needs: Python 3.8+ and Claude Code, signed in (https://claude.com/claude-code). Works on Mac, Windows and Linux.

  python3 operator-worker.py http://<the Mac's address>:8940 <the 6 digit code> [--name "Gaming PC"] [--idle 5] [--always]

--idle N    start working after N minutes without mouse or keyboard (default 5)
--always    work even while the computer is being used
"""
import argparse, json, os, platform, shutil, socket, subprocess, sys, tempfile, time, urllib.request, uuid

def idle_seconds():
    """Seconds since the mouse or keyboard was last touched (None when it can't be told)."""
    try:
        if sys.platform == 'win32':
            import ctypes
            class LII(ctypes.Structure): _fields_ = [('cbSize', ctypes.c_uint), ('dwTime', ctypes.c_uint)]
            i = LII(); i.cbSize = ctypes.sizeof(LII)
            if not ctypes.windll.user32.GetLastInputInfo(ctypes.byref(i)): return None
            return ((ctypes.windll.kernel32.GetTickCount() - i.dwTime) & 0xFFFFFFFF) / 1000.0
        if sys.platform == 'darwin':
            out = subprocess.run(['ioreg', '-c', 'IOHIDSystem'], capture_output=True, text=True, timeout=10).stdout
            for line in out.splitlines():
                if 'HIDIdleTime' in line: return int(line.split('=')[-1].strip()) / 1e9
            return None
        if shutil.which('xprintidle'):
            return int(subprocess.run(['xprintidle'], capture_output=True, text=True, timeout=10).stdout.strip()) / 1000.0
    except Exception:
        return None
    return None

def find_claude():
    b = shutil.which('claude')
    if b: return b
    home = os.path.expanduser('~')
    for p in ('.local/bin/claude', '.claude/local/claude', '.local/bin/claude.exe', 'AppData/Roaming/npm/claude.cmd'):
        f = os.path.join(home, *p.split('/'))
        if os.path.exists(f): return f
    for f in ('/opt/homebrew/bin/claude', '/usr/local/bin/claude'):
        if os.path.exists(f): return f
    return None

def model_name(m):
    m = str(m or '')
    return 'opus' if 'opus' in m else 'haiku' if 'haiku' in m else 'fable' if 'fable' in m else 'sonnet'

def ask_claude(bin_, job, timeout=900):
    """One answer from Claude Code: the job's instructions and question in, text out. Runs in an empty folder, no tools."""
    d = tempfile.mkdtemp(prefix='op-worker-')
    try:
        sf = os.path.join(d, 'system.txt')
        with open(sf, 'w', encoding='utf-8') as f: f.write(job.get('sys') or '')
        args = [bin_, '-p', '--output-format', 'json', '--model', model_name(job.get('model')), '--system-prompt-file', sf,
                '--tools', 'Read', '--no-session-persistence', '--strict-mcp-config', '--max-turns', '2']
        r = subprocess.run(args, input=(job.get('user') or '').encode('utf-8'), capture_output=True, cwd=d, timeout=timeout)
        lines = [l for l in r.stdout.decode('utf-8', 'replace').strip().split('\n') if l.strip()]
        try: j = json.loads(lines[-1])
        except Exception: return False, (r.stderr.decode('utf-8', 'replace') or r.stdout.decode('utf-8', 'replace') or 'Claude Code stopped')[-400:].strip()
        if j.get('is_error') or j.get('subtype') != 'success': return False, str(j.get('result') or j.get('error') or j.get('subtype') or 'error')[:400]
        return True, str(j.get('result') or '')
    except subprocess.TimeoutExpired:
        return False, 'took too long'
    except Exception as e:
        return False, str(e)[:400]
    finally:
        shutil.rmtree(d, ignore_errors=True)

class Mac:
    def __init__(self, url, code): self.url, self.code = url.rstrip('/'), code
    def call(self, name, args, timeout=60):
        body = json.dumps({'name': name, 'args': args}).encode('utf-8')
        req = urllib.request.Request(self.url + '/api/call', data=body, headers={'Content-Type': 'application/json', 'x-op-code': self.code})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return (json.loads(r.read().decode('utf-8')) or {}).get('out')

def worker_id():
    f = os.path.join(os.path.expanduser('~'), '.operator-worker-id')
    try:
        return open(f).read().strip()
    except Exception:
        i = uuid.uuid4().hex[:12]
        try: open(f, 'w').write(i)
        except Exception: pass
        return i

def main(argv=None, once=False, ask=ask_claude, idle=idle_seconds, sleep=time.sleep, out=print):
    ap = argparse.ArgumentParser(description='Operator worker')
    ap.add_argument('url'); ap.add_argument('code')
    ap.add_argument('--name', default=socket.gethostname().split('.')[0]); ap.add_argument('--idle', type=float, default=5); ap.add_argument('--always', action='store_true')
    a = ap.parse_args(argv)
    bin_ = find_claude()
    if not bin_ and ask is ask_claude:
        out('Claude Code is not installed on this computer. Install it, sign in, then run this again: https://claude.com/claude-code'); return 2
    mac, me = Mac(a.url, a.code), {'id': worker_id(), 'name': a.name[:40], 'os': platform.system()}
    out('Operator worker “%s” → %s. Works after %s. Ctrl+C stops it.' % (me['name'], mac.url, 'any time' if a.always else '%g minutes without mouse or keyboard' % a.idle))
    said = ''
    def say(t):
        nonlocal said
        if t != said: out(time.strftime('%H:%M ') + t); said = t
    while True:
        wait = 60
        try:
            i = idle(); free = a.always or i is None or i >= a.idle * 60
            hello = mac.call('wkHello', dict(me, idle=int(i or 0), free=bool(free))) or {}
            if not hello.get('ok'): say('The Mac answered, but this Operator has no workers yet (update it to 4.63 or newer).')
            elif not hello.get('on'): say('Connected. Workers are switched off in Operator.')
            elif not free: say('Connected. Waiting until this computer is not being used.'); wait = 30
            else:
                job = (mac.call('wkNext', me) or {}).get('job')
                if not job: say('Connected. Nothing to do right now.')
                else:
                    say('Working: ' + str(job.get('label') or job.get('kind') or 'a job'))
                    ok, text = ask(bin_, job)
                    mac.call('wkDone', dict(me, job=job.get('id'), ok=bool(ok), text=text if ok else '', error='' if ok else text), timeout=120)
                    say(('Done: ' if ok else 'Could not do: ') + str(job.get('label') or '') + ('' if ok else ' (' + text[:120] + ')'))
                    wait = 5 if ok else 60
        except KeyboardInterrupt:
            return 0
        except Exception as e:
            say('Can’t reach the Mac (%s). Trying again in a minute.' % str(e)[:120])
        if once: return 0
        try: sleep(wait)
        except KeyboardInterrupt: return 0

if __name__ == '__main__':
    sys.exit(main())
