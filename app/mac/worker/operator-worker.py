#!/usr/bin/env python3
"""Operator worker: lets another computer work for Operator while nobody is using it.

It asks the Mac that runs Operator for a job (scripts for a client, a caption, the daily note), does it with Claude Code on
this computer, and sends the answer back. Nothing is stored here; it never touches files on this computer.

Needs: Python 3.8+ and Claude Code, signed in (https://claude.com/claude-code). Works on Mac, Windows and Linux.

  python3 operator-worker.py http://<the Mac's address>:8940 <the 6 digit code> [--name "Gaming PC"] [--idle 5] [--always]

--idle N     start working after N minutes without mouse or keyboard (default 5)
--always     work even while the computer is being used
--install    keep it: copies itself to ~/.operator-worker, starts with the computer, no window to leave open
--uninstall  take it off this computer again
"""
import argparse, json, os, platform, shutil, socket, subprocess, sys, tempfile, time, urllib.request, uuid

VERSION = 2   # (the Mac says which version it serves; an installed worker updates itself to it)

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

# ---- staying on a computer: its own folder, started at login, updated from the Mac ----
def home_dir(home=None): return os.path.join(home or os.path.expanduser('~'), '.operator-worker')
def mac_agent(home=None): return os.path.join(home or os.path.expanduser('~'), 'Library', 'LaunchAgents', 'com.operator.worker.plist')
def win_start(home=None): return os.path.join(os.environ.get('APPDATA') or os.path.join(home or os.path.expanduser('~'), 'AppData', 'Roaming'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'Operator worker.cmd')
def pythonw():
    w = os.path.join(os.path.dirname(sys.executable), 'pythonw.exe')
    return w if os.path.exists(w) else sys.executable

def install(cfg, home=None, start=True, system=None):
    """Copy this file to ~/.operator-worker, remember the Mac's address and code, start at login. Returns what it did."""
    system = system or platform.system(); d = home_dir(home); os.makedirs(d, exist_ok=True); me = os.path.join(d, 'operator-worker.py')
    if os.path.abspath(__file__) != os.path.abspath(me): shutil.copyfile(__file__, me)
    with open(os.path.join(d, 'config.json'), 'w', encoding='utf-8') as f: json.dump(cfg, f)
    if system == 'Darwin':
        import plistlib
        p = mac_agent(home); os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'wb') as f: plistlib.dump({'Label': 'com.operator.worker', 'ProgramArguments': [sys.executable, me, '--run'], 'RunAtLoad': True, 'KeepAlive': True, 'ProcessType': 'Background',
                                               'StandardOutPath': os.path.join(d, 'worker.log'), 'StandardErrorPath': os.path.join(d, 'worker.log')}, f)
        if start:
            subprocess.run(['launchctl', 'unload', p], capture_output=True); subprocess.run(['launchctl', 'load', p], capture_output=True)
        return 'It starts with this Mac now and is running in the background. Log: ' + os.path.join(d, 'worker.log')
    if system == 'Windows':
        p = win_start(home); os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8') as f: f.write('@echo off\r\nstart "" "%s" "%s" --run\r\n' % (pythonw(), me))
        if start: subprocess.Popen([pythonw(), me, '--run'], creationflags=0x00000008 | 0x00000200, close_fds=True)
        return 'It starts with Windows now and is running in the background. Log: ' + os.path.join(d, 'worker.log')
    return 'Saved in ' + d + '. Start it yourself with: python3 "' + me + '" --run'

def uninstall(home=None, system=None):
    system = system or platform.system()
    if system == 'Darwin' and os.path.exists(mac_agent(home)):
        if home is None: subprocess.run(['launchctl', 'unload', mac_agent(home)], capture_output=True)
        os.remove(mac_agent(home))
    if system == 'Windows' and os.path.exists(win_start(home)): os.remove(win_start(home))
    shutil.rmtree(home_dir(home), ignore_errors=True)
    return 'Removed. If it is still running, it stops when this computer restarts.' if system == 'Windows' else 'Removed.'

def update_from(url, me, fetch=None):
    """The Mac serves a newer worker: take it (only if it is real Python), so he never pastes the line again."""
    try:
        src = fetch(url) if fetch else urllib.request.urlopen(url.rstrip('/') + '/worker.py', timeout=30).read().decode('utf-8')
        compile(src, 'operator-worker.py', 'exec')
        if 'def main(' not in src or 'VERSION' not in src: return False
        tmp = me + '.new'
        with open(tmp, 'w', encoding='utf-8') as f: f.write(src)
        os.replace(tmp, me); return True
    except Exception:
        return False

def main(argv=None, once=False, ask=ask_claude, idle=idle_seconds, sleep=time.sleep, out=print, home=None, restart=None):
    ap = argparse.ArgumentParser(description='Operator worker')
    ap.add_argument('url', nargs='?'); ap.add_argument('code', nargs='?')
    ap.add_argument('--name', default=socket.gethostname().split('.')[0]); ap.add_argument('--idle', type=float, default=5); ap.add_argument('--always', action='store_true')
    ap.add_argument('--install', action='store_true'); ap.add_argument('--uninstall', action='store_true'); ap.add_argument('--run', action='store_true')
    a = ap.parse_args(argv); installed = False
    if a.uninstall: out(uninstall(home)); return 0
    if a.run:   # started at login: the address and code are in its own folder, and what it says goes to its log
        try: cfg = json.load(open(os.path.join(home_dir(home), 'config.json'), encoding='utf-8'))
        except Exception: out('Not set up on this computer yet. Paste the line from Operator → Content → Workers → Add a computer.'); return 2
        a.url, a.code, a.name, a.idle, a.always, installed = cfg.get('url'), cfg.get('code'), cfg.get('name') or a.name, float(cfg.get('idle', 5)), bool(cfg.get('always')), True
        if out is print:
            log = os.path.join(home_dir(home), 'worker.log')
            def out(t, _f=log):
                try:
                    if os.path.exists(_f) and os.path.getsize(_f) > 400000: os.remove(_f)
                    with open(_f, 'a', encoding='utf-8') as f: f.write(str(t) + '\n')
                except Exception: pass
    if not a.url or not a.code: ap.error('the Mac’s address and the code are needed')
    if a.install:
        if not find_claude() and ask is ask_claude: out('Claude Code is not installed on this computer. Install it, sign in, then paste the line again: https://claude.com/claude-code'); return 2
        out(install({'url': a.url, 'code': a.code, 'name': a.name, 'idle': a.idle, 'always': a.always}, home)); return 0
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
            if installed and int(hello.get('wv') or 0) > VERSION:
                me_file = os.path.join(home_dir(home), 'operator-worker.py')
                if update_from(mac.url, me_file):
                    say('Updated itself from the Mac. Starting again.')
                    if restart: return restart(me_file)
                    if sys.platform == 'win32': subprocess.Popen([pythonw(), me_file, '--run'], creationflags=0x00000008 | 0x00000200, close_fds=True); return 0
                    os.execv(sys.executable, [sys.executable, me_file, '--run'])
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
