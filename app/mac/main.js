// Operator, the Mac app.
// The same Operator page, in its own window, with what a web page can't do on its own:
//  • it lives in the menu bar and keeps running when you close the window (alarms, Op, the tracking);
//  • ⌥O brings it up (or puts it away) from anywhere;
//  • it starts the local helpers the page talks to on 127.0.0.1 (wake/music/voice/AI 8935, GoHighLevel
//    8936, app activity 8934) and the light "what's in front" poller;
//  • the first time, it brings your data over from Operator for Chrome (or from an export).
const { app, BrowserWindow, Tray, Menu, globalShortcut, nativeImage, shell, dialog, session, powerSaveBlocker, ipcMain, screen } = require('electron');
const path = require('path'), fs = require('fs'), os = require('os');
const { spawn, execFileSync } = require('child_process');

const HOME = os.homedir();
const DATA_DIR = path.join(HOME, 'Library', 'Application Support', 'Operator');
const CHROME_PROFILE = path.join(HOME, 'Library', 'Application Support', 'OperatorAppProfile');
const RES = app.isPackaged ? path.join(process.resourcesPath, 'app') : path.join(__dirname, 'res');
// a newer page dropped in by an update (File → Install update…) wins over the one the app shipped with
const PAGE_SHIPPED = path.join(RES, 'command-center-2.html');
const PAGE_UPDATE = path.join(DATA_DIR, 'App', 'page', 'command-center-2.html');
function pageFile() { try { if (fs.statSync(PAGE_UPDATE).size > 100000 && fs.statSync(PAGE_UPDATE).mtimeMs > fs.statSync(PAGE_SHIPPED).mtimeMs) return PAGE_UPDATE; } catch (e) {} return PAGE_SHIPPED; }
const PORTS = { activity: 8934, wake: 8935, ghl: 8936 };
process.env.OPERATOR_VERSION = app.getVersion();

app.setName('Operator');
app.setPath('userData', path.join(DATA_DIR, 'App'));
// an app that has to ring on time: no slowed-down timers in the background, sound without a click
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null, tray = null, quitting = false, status = {}, blocker = null;
const kids = {};
const log = (...a) => { try { fs.appendFileSync(path.join(DATA_DIR, 'app.log'), new Date().toISOString() + ' ' + a.join(' ') + '\n'); } catch (e) {} };
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}

// ---------------- moving in from Operator for Chrome ----------------
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } }
function napSync(s) { try { execFileSync('/bin/sleep', [String(s)]); } catch (e) {} }
function stopOldLauncher() {
  // the Chrome version's launcher owns the same ports: it hands over (its cleanup frees them)
  try {
    const pid = Number(fs.readFileSync(path.join(DATA_DIR, 'launcher.pid'), 'utf8').trim());
    if (pid && pid !== process.pid && alive(pid)) {
      const args = execFileSync('/bin/ps', ['-o', 'args=', '-p', String(pid)]).toString();
      if (/MacOS\/Operator/.test(args) && !/Electron|Frameworks/.test(args)) {
        process.kill(pid, 'SIGTERM'); for (let i = 0; i < 25 && alive(pid); i++) napSync(0.2);
        log('stopped the Chrome launcher', pid);
      }
    }
  } catch (e) {}
}
function migrateFromChrome() {
  const ud = app.getPath('userData'), flag = path.join(ud, '.moved-in');
  if (fs.existsSync(flag)) return null;
  fs.mkdirSync(ud, { recursive: true });
  const src = path.join(CHROME_PROFILE, 'Default');
  let copied = [];
  if (fs.existsSync(src) && !fs.existsSync(path.join(ud, 'Local Storage'))) {
    // the old window has to be closed so its storage is complete on disk
    try { execFileSync('/usr/bin/pkill', ['-TERM', '-f', '--', '--user-data-dir=' + CHROME_PROFILE]); napSync(1.5); } catch (e) {}
    for (const d of ['Local Storage', 'IndexedDB']) {
      const from = path.join(src, d);
      if (fs.existsSync(from)) { try { fs.cpSync(from, path.join(ud, d), { recursive: true, filter: (f) => !/\/LOCK$/.test(f) }); copied.push(d); } catch (e) { log('copy failed', d, e.message); } }
    }
  }
  fs.writeFileSync(flag, JSON.stringify({ at: Date.now(), from: copied.length ? 'chrome' : 'none', copied }));
  return copied.length ? 'chrome' : 'none';
}

// ---------------- the helpers ----------------
function freePorts() {
  const ports = Object.values(PORTS).join(' ');
  const sh = 'for port in ' + ports + '; do for pid in $(lsof -nP -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null); do case "$(ps -o comm= -p "$pid" 2>/dev/null)" in *perl*|*nc|*bash|*cat) kill "$pid" 2>/dev/null ;; esac; done; done';
  try { execFileSync('/bin/bash', ['-c', sh]); } catch (e) {}
}
function helperEnv() { return Object.assign({}, process.env, { DATA_DIR, CHROME_PID: String(process.pid), PROFILE_DIR: '' }); }
function startKid(name, cmd, args) {
  if (quitting) return;
  const k = spawn(cmd, args, { env: helperEnv(), stdio: 'ignore' });
  kids[name] = k;
  k.on('exit', (code) => { if (kids[name] === k) delete kids[name]; if (!quitting) { log(name, 'stopped', code, '- starting it again'); setTimeout(() => startKid(name, cmd, args), 2500); } });
  k.on('error', (e) => log(name, 'error', e.message));
}
function startHelpers() {
  freePorts();
  const helper = path.join(RES, 'helper.sh'), bridge = path.join(RES, 'bridge.pl');
  for (const kind of ['wake', 'ghl', 'activity']) startKid(kind, '/usr/bin/perl', [bridge, String(PORTS[kind]), kind, helper]);
  startKid('poller', '/bin/bash', [path.join(RES, 'activity.sh')]);
  try { fs.writeFileSync(path.join(DATA_DIR, 'window.pid'), String(process.pid)); fs.writeFileSync(path.join(DATA_DIR, 'opfocus'), '0 0'); } catch (e) {}
  // keep the Mac from idle-sleeping while Operator runs (the display can still turn off), so alarms ring
  blocker = powerSaveBlocker.start('prevent-app-suspension');
}
function stopHelpers() {
  try { execFileSync('/bin/bash', [path.join(RES, 'helper.sh'), 'wake', 'GET /music/stop HTTP/1.1'], { env: helperEnv(), timeout: 4000 }); } catch (e) {}
  for (const k of Object.values(kids)) { try { k.kill('SIGTERM'); } catch (e) {} }
  freePorts();
  if (blocker != null) try { powerSaveBlocker.stop(blocker); } catch (e) {}
}

// ---------------- the window ----------------
function run(js) { if (win && !win.isDestroyed()) return win.webContents.executeJavaScript(js, true).catch(() => null); return Promise.resolve(null); }
function showWin() { if (!win) return; if (app.dock) app.dock.show(); if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function toggleWin() { if (!win) return; if (win.isVisible() && win.isFocused()) win.hide(); else showWin(); }
// Round 78: the window remembers where it was (which monitor, where, how big), so a restart or leaving a full
// screen mode puts it back there instead of on the main display.
const WIN_FILE = path.join(DATA_DIR, 'window.json');
let winSaved = null; try { winSaved = JSON.parse(fs.readFileSync(WIN_FILE, 'utf8')); } catch (e) {}
function winBoundsOk(b) {
  if (!b || !(b.width > 300) || !(b.height > 300)) return false;
  return screen.getAllDisplays().some((d) => { const w = d.workArea; return b.x < w.x + w.width - 80 && b.x + b.width > w.x + 80 && b.y >= w.y - 40 && b.y < w.y + w.height - 80; });
}
let winSaveT = null;
function winSave() {
  clearTimeout(winSaveT);
  winSaveT = setTimeout(() => {
    try {
      if (!win || win.isDestroyed() || win.isFullScreen() || win.isSimpleFullScreen() || win.isMinimized()) return;
      const b = win.isMaximized() ? win.getNormalBounds() : win.getBounds();
      winSaved = { x: b.x, y: b.y, width: b.width, height: b.height, max: win.isMaximized() };
      fs.writeFileSync(WIN_FILE, JSON.stringify(winSaved));
    } catch (e) {}
  }, 400);
}
function createWindow() {
  const wb = winBoundsOk(winSaved) ? winSaved : null;
  win = new BrowserWindow({
    width: wb ? wb.width : 1400, height: wb ? wb.height : 900, x: wb ? wb.x : undefined, y: wb ? wb.y : undefined, minWidth: 960, minHeight: 620, show: false, title: 'Operator', backgroundColor: '#0d0b12',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: true }
  });
  win.loadFile(pageFile());
  win.once('ready-to-show', () => { if (wb && wb.max) win.maximize(); showWin(); });
  win.on('moved', winSave); win.on('resize', winSave); win.on('maximize', winSave); win.on('unmaximize', winSave);
  // Round 79: the page is told when it's out of sight (closed or minimized), so it can go to sleep; the timers,
  // alarms, notifications, phone and tags keep working, and it wakes the moment the window is back
  const winVis = () => { if (!win || win.isDestroyed()) return; const shown = win.isVisible() && !win.isMinimized(); run('operatorPage.winState && operatorPage.winState(' + JSON.stringify({ shown, focused: win.isFocused() }) + ')'); };
  let winVisT = null; const winVisSoon = () => { clearTimeout(winVisT); winVisT = setTimeout(winVis, 120); };
  ['show', 'hide', 'minimize', 'restore'].forEach((ev) => win.on(ev, winVisSoon));
  win.webContents.on('did-finish-load', () => setTimeout(winVis, 2000));
  // the red ✕ puts it away; it keeps running in the menu bar (⌘Q or the menu quits)
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); if (app.dock) app.dock.hide(); } });
  win.on('focus', () => { try { fs.writeFileSync(path.join(DATA_DIR, 'opfocus'), '1 ' + Math.floor(Date.now() / 1000)); } catch (e) {} });
  win.on('blur', () => { try { fs.writeFileSync(path.join(DATA_DIR, 'opfocus'), '0 ' + Math.floor(Date.now() / 1000)); } catch (e) {} });
  // links open in your browser, not in here
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:|^mailto:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('render-process-gone', (e, d) => { log('page crashed', d.reason); if (!quitting) setTimeout(() => win && win.reload(), 1000); });
}

// ---------------- the menu bar ----------------
function trayIcon() { const img = nativeImage.createFromPath(path.join(RES, 'trayTemplate.png')); img.setTemplateImage(true); return img; }
function trayMenu() {
  const s = status || {}, login = app.getLoginItemSettings().openAtLogin;
  // Round 74: what you're doing first, then only the buttons that make sense right now; the rest folds away.
  const head = s.locked ? (s.onBreak ? '☕  On a break' : '🔒  Locked in') + (s.label ? '  ·  ' + s.label.trim() : '') : '○  Off the clock';
  const now = [];
  if (s.locked) {
    now.push({ label: s.onBreak ? '🔒  Back to work' : '☕  Take a break', click: () => run("operatorPage.breakToggle ? operatorPage.breakToggle() : null") });
    if (s.music) now.push({ label: '⏸  Pause music', click: () => run("operatorPage.musicStop ? operatorPage.musicStop() : null") });
    now.push({ label: '■  Lock out', click: () => run("operatorPage.lockOutNow ? operatorPage.lockOutNow() : operatorPage.lockOut()") });
  } else {
    now.push({ label: '🔒  Lock in', click: () => run("operatorPage.lockIn()") });
    if (s.music) now.push({ label: '⏸  Pause music', click: () => run("operatorPage.musicStop ? operatorPage.musicStop() : null") });
  }
  const ds = cvDisplays();
  const cv = cvWin && !cvWin.isDestroyed()
    ? { label: 'Close Command View', click: () => cvClose() }
    : ds.length > 1
      ? { label: 'Command View', submenu: ds.map((d) => ({ label: d.label + (d.current ? '  (this screen)' : ''), click: () => cvOpen(d.id) })) }
      : { label: 'Command View', click: () => { showWin(); run("operatorPage.commandView ? operatorPage.commandView() : null"); } };
  return Menu.buildFromTemplate([
    { label: head, enabled: false },
    { type: 'separator' },
    ...now,
    { type: 'separator' },
    { label: 'Show Operator', accelerator: 'Alt+O', click: showWin },
    cv,
    { label: 'Op', submenu: [
      { label: 'Talk to Op', enabled: s.opOn !== false, click: () => { showWin(); run("operatorPage.talk()"); } },
      { label: s.busy ? 'Quiet until ' + s.busy + ' (end it)' : 'Busy for an hour', enabled: s.opOn !== false, click: () => run(s.busy ? "operatorPage.busyEnd()" : "operatorPage.busy(60)") },
      { label: s.opOn === false ? 'Turn Op on' : 'Turn Op off', click: () => run("operatorPage.power()") }
    ] },
    { label: 'More', submenu: [
      { label: 'Journal bubble', type: 'checkbox', accelerator: 'Alt+J', checked: !!bubCfg.on, click: (m) => bubShow(m.checked) },
      { label: 'Open at login', type: 'checkbox', checked: login, click: (m) => app.setLoginItemSettings({ openAtLogin: m.checked, openAsHidden: true }) },
      { label: 'Import data…', click: () => importData() }
    ] },
    { type: 'separator' },
    { label: 'Quit Operator', accelerator: 'Cmd+Q', click: () => { quitting = true; app.quit(); } }
  ]);
}

// ---------------- Command View on another screen (Round 74) ----------------
// A second, borderless, full-screen window. It never runs the app: the main window draws the board and sends
// it over, so nothing there can save, ring or talk. Esc or the ✕ closes it.
let cvWin = null;
function cvDisplays() {
  try {
    const all = screen.getAllDisplays(), mine = win && !win.isDestroyed() ? screen.getDisplayMatching(win.getBounds()).id : null;
    return all.map((d, i) => ({ id: d.id, label: d.label || (d.internal ? 'Built-in display' : 'Display ' + (i + 1)), current: d.id === mine, internal: !!d.internal, w: d.size.width, h: d.size.height }));
  } catch (e) { return []; }
}
const CV_SHELL = '<!doctype html><html><head><meta charset="utf-8"><title>Command View</title><style id="cvBase">html,body{margin:0;height:100%;background:#05060a;overflow:hidden;cursor:default}#r71Full{position:fixed;inset:0}</style><style id="cvCss"></style></head><body><div id="r71Full" class="r71-full is-in r73cv"><canvas class="r73cv-sky"></canvas><div id="cvIn"></div></div><script>' +
  'function cvMorph(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return;}if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}if(a.nodeType!==1)return;' +
  'for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);for(const at of [...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);' +
  'const ac=[...a.childNodes],bc=[...b.childNodes];for(let i=0;i<bc.length;i++){if(i<ac.length)cvMorph(ac[i],bc[i]);else a.appendChild(bc[i].cloneNode(true));}for(let i=bc.length;i<ac.length;i++)ac[i].remove();}' +
  'window.__cv=function(p){if(p.css!=null){document.getElementById("cvCss").textContent=p.css;}if(p.htmlCls!=null)document.documentElement.className=p.htmlCls;if(p.bodyCls!=null)document.body.className=p.bodyCls+" r71-on";if(p.rootStyle!=null)document.documentElement.setAttribute("style",p.rootStyle);' +
  'if(p.html!=null){const t=document.createElement("div");t.id="cvIn";t.innerHTML=p.html;cvMorph(document.getElementById("cvIn"),t);}if(p.sky&&!window.__sky){window.__sky=1;try{(new Function(p.sky))();}catch(e){}}};' +
  'document.addEventListener("keydown",function(e){if(e.key==="Escape")window.close();});' +
  'document.addEventListener("click",function(e){if(e.target.closest(".r71-x,[data-action=r71Close]")){window.close();return;}const a=e.target.closest("[data-action]");if(!a)return;const t=document.querySelector("#cvIn textarea");console.log("__cv:"+JSON.stringify({a:a.dataset.action,id:a.dataset.id||"",v:t?t.value:""}));});' +
  'document.addEventListener("keydown",function(e){if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)&&document.activeElement&&document.activeElement.tagName==="TEXTAREA"){console.log("__cv:"+JSON.stringify({a:"r75BubSave",v:document.activeElement.value}));}});' +
  '</script></body></html>';
function cvOpen(displayId) {
  const d = screen.getAllDisplays().find((x) => x.id === displayId) || screen.getPrimaryDisplay();
  if (cvWin && !cvWin.isDestroyed()) { cvWin.setBounds(d.bounds); cvWin.show(); run('window.r74CvExt && r74CvExt(true)'); trayRefresh(); return true; }
  cvWin = new BrowserWindow({ x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height, frame: false, show: false, backgroundColor: '#05060a', title: 'Command View',
    webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  cvWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(CV_SHELL));
  cvWin.once('ready-to-show', () => { cvWin.setBounds(d.bounds); cvWin.show(); try { cvWin.setSimpleFullScreen(true); } catch (e) {} run('window.r74CvExt && r74CvExt(true)'); trayRefresh(); });
  // presses on the board over there run here (only the few the page allows)
  cvWin.webContents.on('console-message', (e, lvl, msg) => {
    const m = (e && typeof e.message === 'string') ? e.message : String(msg || '');
    if (m.indexOf('__cv:') !== 0) return;
    let p = null; try { p = JSON.parse(m.slice(5)); } catch (x) { return; }
    if (!p || typeof p.a !== 'string' || !/^r75\w+$/.test(p.a)) return;
    run('window.r75CvRemote && r75CvRemote(' + JSON.stringify({ a: p.a, id: String(p.id || '').slice(0, 80), v: String(p.v || '').slice(0, 4000) }) + ')');
  });
  cvWin.on('closed', () => { cvWin = null; run('window.r74CvExt && r74CvExt(false)'); trayRefresh(); });
  return true;
}
function cvClose() { if (cvWin && !cvWin.isDestroyed()) cvWin.close(); }
function cvPush(p) {
  if (!cvWin || cvWin.isDestroyed() || !p) return false;
  cvWin.webContents.executeJavaScript('window.__cv && window.__cv(' + JSON.stringify(p) + ')', true).catch(() => {});
  return true;
}
// ---------------- Reset on every other screen (Round 87) ----------------
// A borderless, full-screen window on each display the app isn't on: a slow sky, a breathing light, and a few lines
// of yours fading in and out. It runs nothing; Esc there closes them all.
let calmWins = [];
function calmHtml(lines, breath) {
  const L = JSON.stringify((Array.isArray(lines) ? lines : []).map((x) => String(x).slice(0, 120)).slice(0, 8));
  return '<!doctype html><html><head><meta charset="utf-8"><title>Reset</title><style>' +
    'html,body{margin:0;height:100%;background:#04060b;overflow:hidden;cursor:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif}' +
    '.b{position:fixed;border-radius:50%;filter:blur(90px);opacity:.55;will-change:transform}' +
    '.b1{width:70vw;height:70vw;left:-15vw;top:-20vw;background:radial-gradient(circle,#1d4b5e,transparent 65%);animation:d1 60s ease-in-out infinite alternate}' +
    '.b2{width:60vw;height:60vw;right:-20vw;bottom:-25vw;background:radial-gradient(circle,#2c2a5e,transparent 65%);animation:d2 75s ease-in-out infinite alternate}' +
    '.b3{width:45vw;height:45vw;left:30vw;top:35vh;background:radial-gradient(circle,#18453a,transparent 65%);animation:d3 90s ease-in-out infinite alternate}' +
    '@keyframes d1{to{transform:translate(18vw,12vh) scale(1.15)}}@keyframes d2{to{transform:translate(-14vw,-10vh) scale(1.1)}}@keyframes d3{to{transform:translate(-12vw,-14vh) scale(.9)}}' +
    '.o{position:fixed;left:50%;top:46%;width:22vmin;height:22vmin;margin:-11vmin 0 0 -11vmin;border-radius:50%;background:radial-gradient(circle,rgba(190,240,225,.35),rgba(120,200,190,.06) 60%,transparent 70%);animation:br 14s ease-in-out infinite}' +
    '@keyframes br{0%{transform:scale(.7)}28%{transform:scale(1.15)}57%{transform:scale(1.15)}100%{transform:scale(.7)}}' +
    '.t{position:fixed;left:0;right:0;top:66%;text-align:center;color:rgba(230,240,245,.78);font-size:3.2vmin;font-weight:300;letter-spacing:.02em;transition:opacity 2.4s ease;opacity:0}' +
    (breath ? '.o{width:40vmin;height:40vmin;margin:-20vmin 0 0 -20vmin;top:50%;background:radial-gradient(circle,rgba(200,245,232,.55),rgba(120,200,190,.14) 58%,transparent 70%);box-shadow:0 0 120px 20px rgba(120,200,190,.16)}' +
      '.r{position:fixed;left:50%;top:50%;width:40vmin;height:40vmin;margin:-20vmin 0 0 -20vmin;border-radius:50%;border:1.5px solid rgba(200,240,230,.22)}' +
      '.t{top:50%;margin-top:-2.4vmin;font-size:4.2vmin;color:rgba(240,250,248,.92);transition:opacity .6s ease}' : '') +
    '</style></head><body><i class="b b1"></i><i class="b b2"></i><i class="b b3"></i>' + (breath ? '<i class="r"></i>' : '') + '<i class="o"></i><div class="t" id="t"></div><script>' +
    'const L=' + L + ';let i=0;const t=document.getElementById("t");' +
    (breath
      ? 'const P=[["Breathe in",4000],["Hold",4000],["Let it go",6000]];let k=0;function s(){const p=P[k%3];t.style.opacity=0;setTimeout(function(){t.textContent=p[0];t.style.opacity=1;},300);k++;setTimeout(s,p[1]);}s();'
      : 'function n(){if(!L.length)return;t.style.opacity=0;setTimeout(function(){t.textContent=L[i%L.length];i++;t.style.opacity=1;},2400);}n();setInterval(n,11000);') +
    'document.addEventListener("keydown",function(e){if(e.key==="Escape")console.log("__calm:close");});' +
    '</script></body></html>';
}
function calmClose() { const w = calmWins; calmWins = []; w.forEach((x) => { try { if (!x.isDestroyed()) x.close(); } catch (e) {} }); }
function calmOpen(p) {
  calmClose();
  try {
    const mine = win && !win.isDestroyed() ? screen.getDisplayMatching(win.getBounds()).id : null;
    screen.getAllDisplays().filter((d) => d.id !== mine).forEach((d) => {
      const w = new BrowserWindow({ x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height, frame: false, show: false, backgroundColor: '#04060b', title: 'Reset',
        skipTaskbar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: true } });
      w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(calmHtml(p && p.lines, !!(p && p.breath))));
      w.once('ready-to-show', () => { try { w.setBounds(d.bounds); w.showInactive(); w.setSimpleFullScreen(true); } catch (e) {} });
      w.webContents.on('console-message', (e, lvl, msg) => { const m = (e && typeof e.message === 'string') ? e.message : String(msg || ''); if (m === '__calm:close') { calmClose(); run('window.r87CalmExtClosed && r87CalmExtClosed()'); } });
      w.on('closed', () => { calmWins = calmWins.filter((x) => x !== w); });
      calmWins.push(w);
    });
  } catch (e) { return false; }
  return calmWins.length;
}
ipcMain.handle('calm:open', (e, p) => calmOpen(p || {}));
ipcMain.handle('calm:close', () => { calmClose(); return true; });
// ---------- Round 96: Shooting mode takes over the other screens (purple); touching any of them = you're home ----------
let shootWins = [];
function shootClose() { shootWins.forEach((w) => { try { if (!w.isDestroyed()) w.close(); } catch (e) {} }); shootWins = []; }
function shootHtml(o) {
  const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;cursor:default;font-family:-apple-system,"SF Pro Display",Helvetica,sans-serif;color:#fff;background:#0d0620}' +
    '.g{position:fixed;inset:-20%;background:radial-gradient(40% 40% at 30% 30%,#7b2ff7aa,transparent 70%),radial-gradient(45% 45% at 75% 65%,#c58fff88,transparent 70%),radial-gradient(35% 35% at 55% 20%,#ff5ec466,transparent 70%);filter:blur(40px);animation:m 18s ease-in-out infinite alternate}' +
    '@keyframes m{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-4%,3%) scale(1.08)}}.w{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}' +
    '.k{font-size:13px;letter-spacing:.32em;text-transform:uppercase;opacity:.75}.t{font-size:min(14vw,150px);font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.c{font-size:26px;font-weight:600;opacity:.9}.h{position:fixed;bottom:28px;width:100%;text-align:center;font-size:13px;opacity:.5}</style></head>' +
    '<body><div class="g"></div><div class="w"><div class="k">&#127916; Shooting mode</div><div class="t" id="t">0:00</div><div class="c">' + esc(o.title || 'Out shooting') + '</div></div><div class="h">Touch anything when you’re back home</div>' +
    '<script>var s=' + Number(o.since || Date.now()) + ';function f(){var m=Math.floor((Date.now()-s)/60000);document.getElementById("t").textContent=Math.floor(m/60)+":"+String(m%60).padStart(2,"0");}f();setInterval(f,10000);' +
    'var x=function(){console.log("__shoot:end")};addEventListener("mousedown",x);addEventListener("keydown",x);</script></body></html>';
}
function shootOpen(o) {
  shootClose();
  try {
    const mine = win && !win.isDestroyed() ? screen.getDisplayMatching(win.getBounds()).id : null;
    screen.getAllDisplays().filter((d) => d.id !== mine).forEach((d) => {
      const w = new BrowserWindow({ x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height, frame: false, show: false, backgroundColor: '#0d0620', title: 'Shooting', skipTaskbar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: true } });
      w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(shootHtml(o || {})));
      w.once('ready-to-show', () => { try { w.setBounds(d.bounds); w.showInactive(); w.setSimpleFullScreen(true); } catch (e) {} });
      w.webContents.on('console-message', (e, lvl, msg) => { const m = (e && typeof e.message === 'string') ? e.message : String(msg || ''); if (m === '__shoot:end') { shootClose(); run('window.r96ShootHome && r96ShootHome("screen")'); } });
      w.on('closed', () => { shootWins = shootWins.filter((x) => x !== w); });
      shootWins.push(w);
    });
  } catch (e) { return false; }
  return shootWins.length;
}
ipcMain.handle('shoot:open', (e, o) => shootOpen(o || {}));
ipcMain.handle('shoot:close', () => { shootClose(); return true; });
// ---------- Round 113: the screensaver: nobody at the Mac for a while → every screen goes dark and calm ----------
const saver = { on: true, min: 10, alarm: '', busy: false, at: 0 };
let saverWins = [];
function saverHtml() {
  const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#000;cursor:none;font-family:-apple-system,"SF Pro Display",Helvetica,sans-serif}' +
    '.g{position:fixed;inset:-30%;background:radial-gradient(30% 30% at 35% 40%,rgba(70,90,160,.10),transparent 70%),radial-gradient(35% 35% at 65% 60%,rgba(120,80,170,.08),transparent 70%);animation:m 90s ease-in-out infinite alternate}' +
    '@keyframes m{0%{transform:translate(0,0)}100%{transform:translate(6%,-4%)}}' +
    '.w{position:fixed;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:1.2vmin;transition:transform 8s ease-in-out,opacity 3s ease;opacity:0}' +
    '.t{font-size:11vmin;font-weight:200;letter-spacing:-.02em;color:rgba(255,255,255,.16);font-variant-numeric:tabular-nums}.a{font-size:1.8vmin;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.09)}</style></head>' +
    '<body><div class="g"></div><div class="w" id="w"><div class="t" id="t"></div><div class="a">' + esc(saver.alarm) + '</div></div><script>' +
    'var w=document.getElementById("w"),t=document.getElementById("t");function f(){var d=new Date();t.textContent=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}).replace(/\\s?[AP]M/i,"");}' +
    'function mv(){var r=w.getBoundingClientRect(),x=Math.random()*(innerWidth-r.width-80)+40,y=Math.random()*(innerHeight-r.height-80)+40;w.style.transform="translate("+x+"px,"+y+"px)";w.style.opacity=1;}' +
    'f();setInterval(f,15000);setTimeout(mv,60);setInterval(mv,60000);var t0=Date.now(),p=null;' +
    'function x(){if(Date.now()-t0>1500)console.log("__saver:end")}addEventListener("mousedown",x);addEventListener("keydown",x);addEventListener("wheel",x);' +
    'addEventListener("mousemove",function(e){if(!p){p=[e.screenX,e.screenY];return;}if(Math.abs(e.screenX-p[0])+Math.abs(e.screenY-p[1])>12)x();});</script></body></html>';
}
function saverClose() { const w = saverWins; saverWins = []; w.forEach((x) => { try { if (!x.isDestroyed()) x.close(); } catch (e) {} }); }
function saverOpen() {
  saverClose(); saver.at = Date.now();
  try {
    screen.getAllDisplays().forEach((d) => {
      const w = new BrowserWindow({ x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height, frame: false, show: false, backgroundColor: '#000000', title: 'Screensaver',
        skipTaskbar: true, hasShadow: false, webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: true } });
      w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(saverHtml()));
      w.once('ready-to-show', () => { try { w.setBounds(d.bounds); w.setAlwaysOnTop(true, 'screen-saver'); w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); w.showInactive(); w.setSimpleFullScreen(true); } catch (e) {} });
      w.webContents.on('console-message', (e, lvl, msg) => { const m = (e && typeof e.message === 'string') ? e.message : String(msg || ''); if (m === '__saver:end') saverClose(); });
      w.on('closed', () => { saverWins = saverWins.filter((x) => x !== w); });
      saverWins.push(w);
    });
  } catch (e) { return false; }
  return saverWins.length;
}
// something else wants the screen awake (a film playing, a call): macOS keeps a "don't dim the display" claim for it
function saverOthersAwake() {
  return new Promise((res) => {
    try {
      require('child_process').execFile('/usr/bin/pmset', ['-g', 'assertions'], { timeout: 4000 }, (err, out) => {
        if (err) return res(false);
        const mine = process.pid, L = String(out || '').split('\n').filter((l) => /PreventUserIdleDisplaySleep|NoDisplaySleepAssertion/.test(l) && /pid \d+\(/.test(l));
        res(L.some((l) => { const m = /pid (\d+)\(([^)]*)\)/.exec(l); return m && Number(m[1]) !== mine && !/Operator|Electron|powerd|coreaudiod/i.test(m[2]); }));
      });
    } catch (e) { res(false); }
  });
}
setInterval(async () => {
  try {
    const { powerMonitor } = require('electron'), idle = powerMonitor.getSystemIdleTime();
    if (saverWins.length) { if (idle < 3 && Date.now() - saver.at > 3000) saverClose(); return; }
    if (!saver.on || saver.busy || calmWins.length || shootWins.length) return;
    if (idle < saver.min * 60) return;
    if (powerMonitor.getSystemIdleState(saver.min * 60) === 'locked') return;
    if (await saverOthersAwake()) return;
    saverOpen();
  } catch (e) {}
}, 5000);
ipcMain.handle('saver:cfg', (e, c) => { c = c || {}; saver.on = c.on !== false; saver.min = Math.max(2, Math.min(120, Number(c.min) || 10)); saver.alarm = String(c.alarm || '').slice(0, 60); saver.busy = !!c.busy; if (saver.busy) saverClose(); return true; });
ipcMain.handle('saver:show', () => saverOpen());
ipcMain.handle('saver:close', () => { saverClose(); return true; });
// ---------- Round 91: the AI editor's hands (ffmpeg, fetched once into Application Support) ----------
const ED_BIN = path.join(DATA_DIR, 'Editor', 'ffmpeg');
const ED_VIDS = /\.(mov|mp4|m4v|mts|m2ts|avi|mkv|mxf|hevc|3gp)$/i;
function edReady() { try { fs.accessSync(ED_BIN, fs.constants.X_OK); return true; } catch (e) { return false; } }
function edRun(args, ms) {
  return new Promise((res) => {
    let out = '', err = '', done = false;
    const p = spawn(ED_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const t = setTimeout(() => { if (!done) { try { p.kill('SIGKILL'); } catch (e) {} } }, ms || 600000);
    p.stdout.on('data', (d) => { out += d; if (out.length > 4e6) out = out.slice(-4e6); });
    p.stderr.on('data', (d) => { err += d; if (err.length > 2e5) err = err.slice(-2e5); });
    p.on('close', (code) => { done = true; clearTimeout(t); res({ code, out, err }); });
    p.on('error', (e) => { done = true; clearTimeout(t); res({ code: -1, out: '', err: String(e && e.message || e) }); });
  });
}
function edGet() {
  const https = require('https'), zlib = require('zlib');
  const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
  const url = 'https://github.com/eugeneware/ffmpeg-static/releases/download/b6.0/ffmpeg-darwin-' + arch + '.gz';
  fs.mkdirSync(path.dirname(ED_BIN), { recursive: true });
  const tmp = ED_BIN + '.part';
  return new Promise((res) => {
    const get = (u, n) => https.get(u, { headers: { 'User-Agent': 'Operator' } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && n < 6) { r.resume(); return get(r.headers.location, n + 1); }
      if (r.statusCode !== 200) { r.resume(); return res({ ok: false, error: 'download failed (' + r.statusCode + ')' }); }
      const w = fs.createWriteStream(tmp, { mode: 0o755 });
      r.pipe(zlib.createGunzip()).on('error', (e) => res({ ok: false, error: String(e.message) })).pipe(w);
      w.on('finish', () => { try { fs.renameSync(tmp, ED_BIN); fs.chmodSync(ED_BIN, 0o755); try { execFileSync('xattr', ['-d', 'com.apple.quarantine', ED_BIN]); } catch (e) {} res({ ok: edReady() }); } catch (e) { res({ ok: false, error: String(e.message) }); } });
    }).on('error', (e) => res({ ok: false, error: String(e.message) }));
    get(url, 0);
  });
}
function edList(dir) {
  const out = [];
  const walk = (d, depth) => { let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    ents.forEach((e) => { if (e.name.startsWith('.') || e.name === 'Operator edits' || e.name === 'Ai editing') return; const f = path.join(d, e.name);
      if (e.isDirectory() && depth < 3) walk(f, depth + 1);
      else if (e.isFile() && ED_VIDS.test(e.name)) { try { const st = fs.statSync(f); out.push({ name: path.relative(dir, f), path: f, size: st.size, mtime: st.mtimeMs }); } catch (x) {} } }); };
  walk(dir, 0);
  return out.sort((a, b) => a.mtime - b.mtime).slice(0, 300);
}
async function edProbe(file) {
  const r = await edRun(['-hide_banner', '-i', file], 30000);
  const m = /Duration:\s*(\d+):(\d+):([\d.]+)/.exec(r.err), v = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(r.err), rot = /rotate\s*:\s*(-?\d+)|rotation of (-?[\d.]+)/.exec(r.err);
  const fp = /,\s*([\d.]+)\s*fps/.exec(r.err);
  return { dur: m ? (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : 0, w: v ? +v[1] : 0, h: v ? +v[2] : 0, audio: /Audio:/.test(r.err), rot: rot ? Math.abs(parseFloat(rot[1] || rot[2])) : 0, fps: fp ? parseFloat(fp[1]) : 0 };
}
async function edFrames(file, times, width) {
  const out = [];
  for (const t of (times || []).slice(0, 8)) {
    const r = await new Promise((res) => {
      const bufs = []; const p = spawn(ED_BIN, ['-hide_banner', '-loglevel', 'error', '-ss', String(Math.max(0, t)), '-i', file, '-frames:v', '1', '-vf', 'scale=' + (width || 360) + ':-2', '-q:v', '5', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
      const k = setTimeout(() => { try { p.kill('SIGKILL'); } catch (e) {} }, 30000);
      p.stdout.on('data', (d) => bufs.push(d)); p.on('close', () => { clearTimeout(k); res(Buffer.concat(bufs)); }); p.on('error', () => { clearTimeout(k); res(Buffer.alloc(0)); });
    });
    out.push(r.length ? r.toString('base64') : null);
  }
  return out;
}
// cuts: [{file, in, out, cap (png base64 or null)}] → one 1080x1920 mp4 in <first clip's folder>/Operator edits/
async function edRender(o) {
  const cuts = (o && o.cuts || []).filter((c) => c && c.file && c.out > c.in).slice(0, 60);
  if (!cuts.length) return { ok: false, error: 'no cuts' };
  const base = o.dir || path.dirname(cuts[0].file), outDir = o.outDir ? String(o.outDir) : path.join(base, 'Operator edits'), tmp = path.join(os.tmpdir(), 'op-edit-' + Date.now());
  fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
  const safe = String(o.name || 'Edit').replace(/[^\w .-]+/g, '').trim().slice(0, 60) || 'Edit';
  let out = path.join(outDir, safe + '.mp4'); for (let n = 2; fs.existsSync(out); n++) out = path.join(outDir, safe + ' ' + n + '.mp4');
  const parts = [];
  const W = 1080, H = 1920;
  for (let i = 0; i < cuts.length; i++) {
    // (R94: speed 0.5 = 50% slow-mo: the source runs (out − in), the timeline twice that; slow-mo plays silent)
    const c2 = cuts[i], sp = Math.max(0.1, Math.min(4, Number(c2.speed) || 1)), src = Math.max(0.1, c2.out - c2.in);
    const info = await edProbe(c2.file), part = path.join(tmp, 'p' + i + '.mp4'), dur = Math.max(0.2, src / sp);
    if (sp !== 1) info.audio = false;
    const args = ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(c2.in), '-t', String(src), '-i', c2.file];
    let capIn = -1, audIn = -1, n = 1;
    if (c2.cap) { const pf = path.join(tmp, 'c' + i + '.png'); fs.writeFileSync(pf, Buffer.from(c2.cap, 'base64')); args.push('-loop', '1', '-t', String(dur), '-i', pf); capIn = n++; }
    if (!info.audio) { args.push('-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000'); audIn = n++; }
    let fc = '[0:v]' + (sp !== 1 ? 'setpts=PTS/' + sp + ',' : '') + 'scale=' + W + ':' + H + ':force_original_aspect_ratio=increase,crop=' + W + ':' + H + ',setsar=1,fps=30,format=yuv420p[v0]';
    let vOut = '[v0]';
    if (capIn >= 0) { fc += ';[v0][' + capIn + ':v]overlay=0:0:shortest=1[v1]'; vOut = '[v1]'; }
    const aSrc = audIn >= 0 ? '[' + audIn + ':a]' : '[0:a]';
    fc += ';' + aSrc + 'aformat=sample_rates=48000:channel_layouts=stereo[a0]';
    args.push('-filter_complex', fc, '-map', vOut, '-map', '[a0]', '-t', String(dur), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', part);
    const r = await edRun(args, 600000);
    if (r.code !== 0) return { ok: false, error: 'cut ' + (i + 1) + ': ' + r.err.split('\n').filter(Boolean).slice(-2).join(' ') };
    parts.push(part);
    try { win && win.webContents.send('ed:progress', { done: i + 1, of: cuts.length }); } catch (e) {}
  }
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, parts.map((p) => "file '" + p.replace(/'/g, "'\\''") + "'").join('\n'));
  const r = await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], 600000);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  if (r.code !== 0) return { ok: false, error: 'joining: ' + r.err.split('\n').filter(Boolean).slice(-2).join(' ') };
  return { ok: true, path: out };
}
// ---------- Round 93: find a shoot's footage, write the Premiere files, post through Zernio ----------
// find: client name + date → folders on any mounted drive ("Drive / Client / YYYY-MM-DD"), newest first
function edNorm(x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function edDateForms(d) {
  if (!/^\d{4}-\d\d-\d\d$/.test(d || '')) return [];
  const [y, m, dd] = d.split('-'), M = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][+m - 1];
  return [y + m + dd, m + dd + y, m + dd + y.slice(2), dd + m + y, M + (+dd) + y, M + dd + y, (+m) + '' + (+dd) + y, M + (+dd), m + dd];
}
function edFind(o) {
  const cli = edNorm(o && o.client), forms = edDateForms(o && o.date), roots = [];
  try { fs.readdirSync('/Volumes').forEach((v) => { if (v !== 'Macintosh HD' && !v.startsWith('.')) roots.push(path.join('/Volumes', v)); }); } catch (e) {}
  [path.join(HOME, 'Movies'), path.join(HOME, 'Desktop'), path.join(HOME, 'Documents')].forEach((d) => { if (fs.existsSync(d)) roots.push(d); });
  const hits = []; let seen = 0;
  const vids = (d) => { try { return fs.readdirSync(d).filter((f) => ED_VIDS.test(f)).length; } catch (e) { return 0; } };
  const walk = (d, depth, inCli) => {
    if (seen++ > 20000 || depth > 5) return;
    let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    ents.forEach((e) => {
      if (!e.isDirectory() || e.name.startsWith('.') || e.name === 'Operator edits' || e.name === 'Ai editing' || /^(System|Library|Applications|node_modules)$/.test(e.name)) return;
      const f = path.join(d, e.name), n = edNorm(e.name);
      const isCli = !!cli && (n.includes(cli) || (cli.length > 4 && cli.includes(n) && n.length > 3));
      const isDate = forms.length ? forms.some((x) => n.includes(x)) : false;
      if ((inCli || isCli) && (isDate || !forms.length)) { const c = vids(f) || edList(f).length; if (c) hits.push({ dir: f, count: c, score: (isCli || inCli ? 2 : 0) + (isDate ? 2 : 0) }); }
      else if (!cli && isDate) { const c = vids(f) || edList(f).length; if (c) hits.push({ dir: f, count: c, score: 1 }); }
      walk(f, depth + 1, inCli || isCli);
    });
  };
  roots.forEach((r) => walk(r, 0, false));
  return hits.sort((a, b) => b.score - a.score || b.count - a.count).slice(0, 12);
}
ipcMain.handle('ed:find', (e, o) => { try { return edFind(o); } catch (x) { return []; } });
// ---------- Round 94: every AI edit goes in one folder, "<drive>/Ai editing/<Client>/<date>/<title>/v1, v2…" ----------
// (raw footage folders are only read; delete "Ai editing" and every byte the editor used is back)
function edClean(x, n) { return String(x || '').replace(/[\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 60); }
ipcMain.handle('ed:outDir', (e, o) => {
  try {
    const dir = String(o && o.dir || ''), m = dir.match(/^\/Volumes\/[^/]+/);
    const root = path.join(m ? m[0] : path.join(HOME, 'Movies'), 'Ai editing');
    const base = path.join(root, edClean(o.client, 50) || 'Me', edClean(o.date, 20) || new Date().toISOString().slice(0, 10), edClean(o.title, 60) || 'Edit');
    let v = Math.max(1, Number(o.v) || 1), out = path.join(base, 'v' + v);
    if (!o.v) { while (fs.existsSync(out)) { v++; out = path.join(base, 'v' + v); } }
    fs.mkdirSync(out, { recursive: true });
    let free = null; try { const st = fs.statfsSync(root); free = Math.round(st.bavail * st.bsize / 1e9); } catch (x) {}
    return { ok: true, dir: out, v: v, root: root, freeGB: free };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
// Round 124: finished videos, all in one place: "<drive>/Ai editing/Finished/<Client>/<video date>/01 Name.mp4". It's a copy:
// the version it came from stays where it is. was = the copy this video had before: when a newer version takes its place, the
// one before moves into "Older" next to it (nothing is ever deleted or written over); move = only the name changed.
function finFree(dir, name, ext) { let f = path.join(dir, name + ext), k = 2; while (fs.existsSync(f)) f = path.join(dir, name + ' (' + (k++) + ')' + ext); return f; }
function finTidy(d, base) { try { if (!d.startsWith(base + path.sep)) return; const L = fs.readdirSync(d), junk = (n) => n === '.DS_Store' || n.startsWith('._'); if (!L.every(junk)) return; L.forEach((n) => fs.unlinkSync(path.join(d, n))); fs.rmdirSync(d); } catch (x) {} }
ipcMain.handle('ed:finish', async (e, o) => {
  let part = '';
  try {
    o = o || {}; const src = (o.from || []).map(edSafe).filter(Boolean).find((f) => ED_VIDS.test(f) && fs.existsSync(f)); if (!src) return { ok: false, gone: true, error: 'the video isn’t there' };
    const home = edSafe(o.home || src) || src, m = home.match(/^(.*?\/Ai editing)\//), v = home.match(/^\/Volumes\/[^/]+/), root = m ? m[1] : path.join(v ? v[0] : path.join(HOME, 'Movies'), 'Ai editing');
    const cl = (x, n) => edClean(x, n).replace(/^[. ]+/, '').trim(), base = path.join(root, 'Finished'), dir = path.join(base, cl(o.client, 50) || 'Me', cl(o.day, 40) || 'No date'), name = cl(o.name, 90) || 'Video', ext = path.extname(src);
    const was = o.was && edSafe(o.was) && path.resolve(String(o.was)).startsWith(base + path.sep) && fs.existsSync(o.was) ? path.resolve(String(o.was)) : '';
    fs.mkdirSync(dir, { recursive: true });
    if (was && (o.move || src === was)) {   // same video, new name
      if (path.dirname(was) === dir && path.basename(was, path.extname(was)) === name) return { ok: true, path: was, from: src };
      const same = path.join(dir, name + path.extname(was)), to = same.toLowerCase() === was.toLowerCase() ? same : finFree(dir, name, path.extname(was)); await fs.promises.rename(was, to); finTidy(path.dirname(was), base); return { ok: true, path: to, from: src };
    }
    if (o.move) return { ok: false, gone: true, error: 'the finished copy isn’t there' };
    part = path.join(dir, '.' + name + ext + '.part'); const size = fs.statSync(src).size;
    await fs.promises.copyFile(src, part); if (fs.statSync(part).size !== size) throw new Error('the copy didn’t finish');
    let older = ''; if (was) { const old = path.join(path.dirname(was), 'Older'); fs.mkdirSync(old, { recursive: true }); older = finFree(old, path.basename(was, path.extname(was)) + (o.wasV ? ' v' + Number(o.wasV) : ''), path.extname(was)); await fs.promises.rename(was, older); }
    const to = finFree(dir, name, ext); await fs.promises.rename(part, to); part = '';
    return { ok: true, path: to, from: src, older };
  } catch (x) { if (part) try { fs.rmSync(part, { force: true }); } catch (y) {} return { ok: false, error: String(x.message).slice(0, 200) }; }
});
// show the first of these that's still there
ipcMain.handle('ed:revealFirst', (e, L) => { const f = (L || []).map(edSafe).filter(Boolean).find((x) => fs.existsSync(x)); if (!f) return false; shell.showItemInFolder(f); return f; });
// a brief or script as a document: text, Word, RTF, Pages (macOS textutil reads them) or a PDF (sent to Op as is)
ipcMain.handle('ed:pickDoc', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'The brief or script', properties: ['openFile'], filters: [{ name: 'Documents', extensions: ['txt', 'md', 'markdown', 'docx', 'doc', 'rtf', 'pages', 'pdf', 'html'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  const f = r.filePaths[0], name = path.basename(f), ext = path.extname(f).toLowerCase();
  try {
    if (ext === '.pdf') { const b = fs.readFileSync(f); if (b.length > 15e6) return { name, error: 'too big' }; return { name, path: f, pdf: b.toString('base64') }; }
    if (ext === '.txt' || ext === '.md' || ext === '.markdown') return { name, path: f, text: fs.readFileSync(f, 'utf8').slice(0, 200000) };
    const out = execFileSync('/usr/bin/textutil', ['-convert', 'txt', '-stdout', f], { maxBuffer: 20e6 }).toString('utf8');
    return { name, path: f, text: out.slice(0, 200000) };
  } catch (x) { return { name, error: String(x.message).slice(0, 200) }; }
});
// ---- Round 134: a client's documents (research, brand, offers). The text lives in Operator's own folder, one file each. ----
const CD_DIR = path.join(app.getPath('userData'), 'ClientDocs');
const cdSafe = (x) => String(x || '').replace(/[^\w-]/g, '').slice(0, 40);
const cdFile = (o, ext) => { const c = cdSafe(o && o.cid), i = cdSafe(o && o.id); return c && i ? path.join(CD_DIR, c, i + (ext || '.txt')) : ''; };
ipcMain.handle('cd:save', (e, o) => {
  try {
    const f = cdFile(o, o && o.pdf ? '.pdf' : '.txt'); if (!f) return { ok: false, error: 'no name' }; fs.mkdirSync(path.dirname(f), { recursive: true });
    if (o.pdf) fs.writeFileSync(f, Buffer.from(String(o.pdf), 'base64')); else fs.writeFileSync(f, String(o.text || '').slice(0, 1500000), 'utf8');
    return { ok: true, file: f };
  } catch (x) { return { ok: false, error: String(x.message).slice(0, 200) }; }
});
ipcMain.handle('cd:read', (e, o) => { try { const f = cdFile(o); return f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; } catch (x) { return ''; } });
ipcMain.handle('cd:del', (e, o) => { for (const x of ['.txt', '.pdf']) { try { const f = cdFile(o, x); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (y) {} } return { ok: true }; });
// a Google Doc: its text through Google's own "download as text", signed in once in a small window of Operator's own
const cdDocId = (u) => { const m = String(u || '').match(/\/document\/(?:u\/\d+\/)?d\/([\w-]{20,})/) || String(u || '').match(/^([\w-]{25,})$/); return m ? m[1] : ''; };
function cdFetch(id) {
  return new Promise((res) => {
    try {
      const { net, session } = require('electron'), ses = session.fromPartition('persist:opgdocs');
      const rq = net.request({ url: 'https://docs.google.com/document/d/' + id + '/export?format=txt', session: ses, useSessionCookies: true, redirect: 'follow' });
      const t = setTimeout(() => { try { rq.abort(); } catch (x) {} res({ ok: false, error: 'Google took too long' }); }, 45000);
      rq.on('response', (r) => {
        const bufs = []; r.on('data', (d) => bufs.push(d));
        r.on('end', () => {
          clearTimeout(t); const type = String(r.headers['content-type'] || ''), disp = String(r.headers['content-disposition'] || ''), body = Buffer.concat(bufs).toString('utf8');
          if (r.statusCode === 200 && /text\/plain/.test(type)) { let title = ''; const m = disp.match(/filename\*=UTF-8''([^;]+)/i) || disp.match(/filename="([^"]+)"/i); if (m) { try { title = decodeURIComponent(m[1]).replace(/\.txt$/i, ''); } catch (x) { title = m[1]; } } return res({ ok: true, text: body.replace(/^\uFEFF/, '').slice(0, 1500000), title }); }
          res({ ok: false, signin: r.statusCode === 401 || r.statusCode === 403 || /text\/html/.test(type), error: r.statusCode === 404 ? 'Google can’t find that document' : 'not signed in' });
        });
      });
      rq.on('error', (x) => { clearTimeout(t); res({ ok: false, error: String(x.message).slice(0, 160) }); });
      rq.end();
    } catch (x) { res({ ok: false, error: String(x.message).slice(0, 160) }); }
  });
}
function cdSignIn(id) {
  return new Promise((res) => {
    let done = false; const w = new BrowserWindow({ width: 520, height: 720, parent: win, title: 'Sign in to Google (once) so Operator can read your documents', webPreferences: { partition: 'persist:opgdocs', contextIsolation: true, nodeIntegration: false } });
    // (Google refuses sign-in to browsers that call themselves Electron)
    w.webContents.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15');
    const fin = (ok) => { if (done) return; done = true; try { if (!w.isDestroyed()) w.close(); } catch (x) {} res(ok); };
    w.webContents.on('did-navigate', (e, url) => { if (/^https:\/\/docs\.google\.com\/document\//.test(url)) setTimeout(() => fin(true), 600); });
    w.on('closed', () => fin(false));
    w.loadURL('https://docs.google.com/document/d/' + id + '/edit').catch(() => {});
  });
}
ipcMain.handle('cd:gdoc', async (e, o) => {
  try {
    let id = cdDocId(o && o.url), title = '';
    if (o && o.pick) {
      const root = drvRoots()[0], r = await dialog.showOpenDialog(win, { title: 'A Google Doc from your Drive', defaultPath: root ? path.join(root, 'My Drive') : undefined, properties: ['openFile'], filters: [{ name: 'Google Docs', extensions: ['gdoc'] }] });
      if (r.canceled || !r.filePaths[0]) return null;
      try { id = String(JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')).doc_id || ''); title = path.basename(r.filePaths[0]).replace(/\.gdoc$/i, ''); } catch (x) { return { ok: false, error: 'that isn’t a Google Doc' }; }
    }
    if (!id) return { ok: false, error: 'that isn’t a Google Docs link' };
    let r = await cdFetch(id);
    if (!r.ok && r.signin) { const ok = await cdSignIn(id); if (!ok) return { ok: false, error: 'You closed the Google window before the document opened', title }; r = await cdFetch(id); }
    if (!r.ok) return { ok: false, error: r.error, title };
    return { ok: true, text: r.text, title: title || r.title || 'Google Doc', gid: id };
  } catch (x) { return { ok: false, error: String(x.message).slice(0, 200) }; }
});
// write a text file (Premiere XML, captions) into "<clips folder>/Operator edits/"
ipcMain.handle('ed:writeEdit', (e, o) => {
  try {
    const dir = o.outDir ? String(o.outDir) : path.join(String(o.dir || ''), 'Operator edits'); if (!o.outDir && (!o.dir || !fs.existsSync(o.dir))) return { ok: false, error: 'no folder' };
    fs.mkdirSync(dir, { recursive: true });
    const name = String(o.name || 'Edit').replace(/[^\w .-]+/g, '').trim().slice(0, 80) || 'Edit';
    const f = path.join(dir, name); fs.writeFileSync(f, String(o.text || ''), 'utf8'); return { ok: true, path: f };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
// ---------- Round 95: Op edits the way Claude does in chat — real tools on this Mac, step by step ----------
// look (contact sheets, frames, sharpness/shake per second, file info), listen (transcripts with word times, beats),
// files (browse, find a shoot, find sounds in the library the app found), render (cuts + slow-mo + captions + the
// song + sound effects) — all reading the raw footage only and writing into "<drive>/Ai editing/".
// ---------- Round 102: a Studio session keeps its own clips, and what Op learned about a clip is kept on disk ----------
// keyed by file name + size + time, so moving or copying a clip into another folder keeps its analysis
const ED_MEM = path.join(DATA_DIR, 'Editor', 'analysis');
function edMemFile(k) { return path.join(ED_MEM, require('crypto').createHash('sha1').update(k).digest('hex') + '.json'); }
function edMemGet(k) { try { return JSON.parse(fs.readFileSync(edMemFile(k), 'utf8')); } catch (x) { return null; } }
function edMemPut(k, v) { try { fs.mkdirSync(ED_MEM, { recursive: true }); const f = edMemFile(k), t = f + '.' + process.pid + '.tmp'; fs.writeFileSync(t, JSON.stringify(v)); fs.renameSync(t, f); return true; } catch (x) { return false; } }
function edClipKey(f) { const st = fs.statSync(f); return path.basename(f) + '|' + st.size + '|' + Math.round(st.mtimeMs / 2000); }
function edMemo(ch, fn) {
  ipcMain.handle(ch, async (e, o) => {
    const file = edSafe(typeof o === 'string' ? o : o && o.file); let k = null;
    try { if (file && !/\/(Ai editing|Operator edits)\//.test(file)) k = ch + '|' + edClipKey(file) + '|' + JSON.stringify(typeof o === 'string' ? {} : Object.assign({}, o, { file: undefined, hints: undefined })); } catch (x) {}
    const hit = k && edMemGet(k); if (hit) { if (hit.file) hit.file = file; return hit; }
    const r = await fn(e, o); if (k && r && r.ok) edMemPut(k, r); return r;
  });
}
ipcMain.handle('ed:clipLog', (e, o) => {
  const f = edSafe(o && o.file); if (!f) return null;
  try { const k = 'log1|' + edClipKey(f); if (o.log) return edMemPut(k, { log: o.log, at: Date.now() }); return edMemGet(k); } catch (x) { return null; }
});
ipcMain.handle('ed:pickClips', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Pick the clips for this video', buttonLabel: 'Use these', properties: ['openFile', 'openDirectory', 'multiSelections'], filters: [{ name: 'Video', extensions: ['mp4', 'mov', 'm4v', 'mts', 'm2ts', 'avi', 'mkv', 'mxf', 'hevc', '3gp'] }] });
  if (r.canceled || !r.filePaths.length) return null;
  const files = [], seen = new Set(), add = (x) => { if (!seen.has(x.path)) { seen.add(x.path); files.push(x); } };
  r.filePaths.forEach((p) => { try { const st = fs.statSync(p); if (st.isDirectory()) edList(p).forEach(add); else if (ED_VIDS.test(p)) add({ name: path.basename(p), path: p, size: st.size, mtime: st.mtimeMs }); } catch (x) {} });
  return files.length ? { dir: path.dirname(files[0].path), files } : { dir: '', files: [] };
});
// "c2001" → the clip with that file name. Copies of the same clip count once (the one in the smallest folder wins).
ipcMain.handle('ed:findClips', async (e, names) => {
  const want = new Set((names || []).map((n) => String(n).toLowerCase())), roots = [], hits = []; let seen = 0;
  try { fs.readdirSync('/Volumes').forEach((v) => { if (v !== 'Macintosh HD' && !v.startsWith('.')) roots.push([path.join('/Volumes', v), 0]); }); } catch (x) {}
  ['Movies', 'Desktop', 'Documents'].forEach((d) => roots.push([path.join(HOME, d), 0]));
  while (roots.length && seen++ < 20000) {
    const [d, depth] = roots.shift(); let ents = []; try { ents = await fs.promises.readdir(d, { withFileTypes: true }); } catch (x) { continue; }
    const vids = ents.filter((x) => x.isFile() && !x.name.startsWith('.') && ED_VIDS.test(x.name));
    vids.forEach((x) => { const base = x.name.replace(/\.[^.]+$/, '').toLowerCase(); if (!want.has(base)) return; const f = path.join(d, x.name); try { const st = fs.statSync(f); hits.push({ name: x.name, path: f, size: st.size, mtime: st.mtimeMs, base, near: vids.length }); } catch (z) {} });
    if (depth < 5) ents.forEach((x) => { if (x.isDirectory() && !x.name.startsWith('.') && !/^(System|Library|Applications|node_modules|Ai editing|Operator edits)$/.test(x.name)) roots.push([path.join(d, x.name), depth + 1]); });
  }
  const one = {}; hits.sort((a, b) => a.near - b.near).forEach((h) => { const k = h.base + '|' + h.size; if (!one[k]) one[k] = h; });
  return Object.values(one).sort((a, b) => b.mtime - a.mtime);
});
// Op's ears: macOS's own on-device speech recognition (macOS 26+), nothing to install. Older Macs keep using whisper.
const ED_EAR = path.join(RES, 'op-listen');
function edEar() { try { if (parseInt(os.release(), 10) < 25 || process.arch !== 'arm64') return null; fs.accessSync(ED_EAR, fs.constants.X_OK); return ED_EAR; } catch (x) { return null; } }
async function edListen(f, o) {
  const start = Math.max(0, Number(o.start) || 0), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'op-ear-')), wav = path.join(tmp, 'a.wav'), hints = path.join(tmp, 'hints.txt');
  try {
    const a = ['-hide_banner', '-loglevel', 'error', '-y']; if (start) a.push('-ss', String(start)); if (o.dur) a.push('-t', String(o.dur));
    const r1 = await edRun(a.concat(['-i', f, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]), 300000);
    if (r1.code !== 0) return { ok: false, error: 'no audio track' };
    fs.writeFileSync(hints, (Array.isArray(o.hints) ? o.hints : []).map((x) => String(x).replace(/\s+/g, ' ').slice(0, 80)).slice(0, 100).join('\n'));
    const r = await edRunBin(ED_EAR, [wav, hints], 900000); let j = null; try { j = JSON.parse(r.out); } catch (x) {}
    if (!j || !j.ok) return { ok: false, error: 'speech: ' + String((j && j.error) || r.err || 'no answer').slice(0, 200) };
    const at = (t) => Math.round((start + t) * 1000) / 1000;
    return { ok: true, words: j.words.map((w) => ({ w: w.w, s: at(w.s), e: at(w.e) })) };
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (x) {} }
}
// ---------- Round 103: the real editing engine (grade, zooms, B-roll, animated graphics, levelled voice) ----------
ipcMain.handle('ed:luts', (e, dirs) => {
  const out = []; const walk = (d, n) => { if (n > 4 || out.length > 200) return; let L = []; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; } L.forEach((x) => { if (x.name.startsWith('.')) return; const f = path.join(d, x.name); if (x.isDirectory()) walk(f, n + 1); else if (/\.cube$/i.test(x.name)) out.push({ name: x.name.replace(/\.cube$/i, ''), path: f }); }); };
  (dirs || []).map(edSafe).filter(Boolean).forEach((d) => walk(d, 0)); return out;
});
ipcMain.handle('ed:seed', () => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Editor', 'seed.json'), 'utf8')); } catch (x) { return null; } });
ipcMain.handle('ed:readImg', (e, f) => { f = edSafe(f); if (!f || !/\.(png|jpe?g|webp)$/i.test(f)) return null; try { if (fs.statSync(f).size > 2e7) return null; return 'data:image/' + (/png$/i.test(f) ? 'png' : /webp$/i.test(f) ? 'webp' : 'jpeg') + ';base64,' + fs.readFileSync(f).toString('base64'); } catch (x) { return null; } });
ipcMain.handle('ed:pickImg', async () => { const r = await dialog.showOpenDialog(win, { title: 'Pick the logo', properties: ['openFile'], filters: [{ name: 'Image', extensions: ['png', 'jpg', 'jpeg', 'webp'] }] }); return r.canceled ? null : r.filePaths[0] || null; });
// graphics arrive as transparent frames drawn by the page; a frame that didn't change is a link to the last one
let edGfx = null;
const edGfxF = (i) => path.join(edGfx, 'f' + String(i).padStart(5, '0') + '.png');
ipcMain.handle('ed:gfxStart', () => { if (edGfx) try { fs.rmSync(edGfx, { recursive: true, force: true }); } catch (x) {} edGfx = fs.mkdtempSync(path.join(os.tmpdir(), 'op-gfx-')); return true; });
ipcMain.handle('ed:gfxFrame', (e, i, data) => { i = Math.floor(Number(i)); if (!edGfx || !(i >= 0 && i < 20000)) return false; if (data) fs.writeFileSync(edGfxF(i), Buffer.from(data)); else fs.linkSync(edGfxF(i - 1), edGfxF(i)); return true; });
ipcMain.handle('ed:gfxMov', async (e, o) => {
  const dir = edSafe(o && o.outDir); if (!edGfx || !dir || !dir.includes('/Ai editing/')) return { ok: false };
  const out = path.join(dir, String(o.name).replace(/[^\w .-]+/g, '').slice(0, 90) + ' graphics (transparent).mov');
  const r = await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-framerate', o.rate === 30 ? '30000/1001' : '24000/1001', '-i', path.join(edGfx, 'f%05d.png'), '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0', out], 900000);
  return r.code === 0 ? { ok: true, path: out } : { ok: false, error: r.err.slice(-200) };
});
const edLogCache = {};
async function edIsLog(f) { if (edLogCache[f] === undefined) { const r = await edRun(['-hide_banner', '-i', f], 30000); const v = (r.err.split('\n').find((l) => /Video:/.test(l)) || ''); edLogCache[f] = /p10/.test(v) && !/arib-std-b67|smpte2084/.test(v); } return edLogCache[f]; }
ipcMain.handle('ed:render3', async (e, o) => {
  const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const RS = o.rate === 30 ? '30000/1001' : '24000/1001', R = (o.rate === 30 ? 30000 : 24000) / 1001, outDir = edSafe(o.outDir);
  if (!edReady() || !outDir || !outDir.includes('/Ai editing/')) return { ok: false, error: 'no output folder' };
  const V = (o.vis || []).filter((s) => edSafe(s.file) && s.n > 0).slice(0, 300), A = (o.aud || []).filter((s) => edSafe(s.file) && s.n > 0).slice(0, 300); if (!V.length) return { ok: false, error: 'no cuts' };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'op-r3-')), bad = (w, r) => ({ ok: false, error: w + ': ' + r.err.split('\n').filter(Boolean).slice(-2).join(' ') });
  const step = (d, of) => { try { win && win.webContents.send('ed:progress', { done: d, of }); } catch (x) {} };
  try {
    let lut = ''; if (o.lut && edSafe(o.lut) && fs.existsSync(o.lut)) { lut = path.join(tmp, 'look.cube'); fs.copyFileSync(o.lut, lut); }
    const ENC = ['-c:v', 'h264_videotoolbox', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
    const list = []; let T = 0;
    for (let i = 0; i < V.length; i++) {
      const s = V[i], n = Math.round(s.n), z = num(s.zoom, 1, 1.6, 1), cx = num(s.x, 0, 1, 0.5), cy = num(s.y, 0, 1, 0.42), push = num(s.push, 0, 0.12, 0.03), sp = num(s.speed, 0.25, 2, 1), part = path.join(tmp, 'v' + i + '.mp4');
      const Z = '(' + z + '*(1+' + push + '*on/' + n + ')' + (s.punch ? '*(1+0.12*pow(1-min(on/7\\,1)\\,3))' : '') + ')', hx = '(W/2/' + Z + ')', hy = '(H/2/' + Z + ')';
      const X = 'min(max(W*' + cx + '-' + hx + '\\,0)\\,W-2*' + hx + ')', Y = 'min(max(H*' + cy + '-' + hy + '\\,0)\\,H-2*' + hy + ')';
      const look = (await edIsLog(s.file)) ? (lut ? 'lut3d=' + lut + ',' : '') + 'eq=gamma=' + num(s.gamma, 0.8, 1.6, 1.17) + ':contrast=1.07:saturation=1.16,colorbalance=rm=.035:gm=-.02:rh=.02:gh=-.015,' : 'eq=contrast=1.05:saturation=1.08,';
      const vf = (sp !== 1 ? 'setpts=PTS/' + sp + ',' : '') + 'fps=' + RS + ',tpad=stop_mode=clone:stop_duration=1,scale=1620:2880:force_original_aspect_ratio=increase:flags=area,crop=1620:2880,setsar=1,' + (o.lut === 'none' ? '' : look) +
        'perspective=x0=' + X + ':y0=' + Y + ':x1=' + X + '+2*' + hx + ':y1=' + Y + ':x2=' + X + ':y2=' + Y + '+2*' + hy + ':x3=' + X + '+2*' + hx + ':y3=' + Y + '+2*' + hy + ':interpolation=linear:sense=source:eval=frame,scale=1080:1920:flags=area:out_color_matrix=bt709:out_range=tv,format=yuv420p';
      const r = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-hwaccel', 'videotoolbox', '-ss', String(Math.max(0, s.t)), '-i', s.file, '-frames:v', String(n), '-an', '-vf', vf].concat(ENC, ['-b:v', '40M', '-video_track_timescale', '24000', part]), 600000);
      if (r.code !== 0) return bad('shot ' + (i + 1), r); list.push("file '" + part + "'"); T += n; step(i + 1, V.length + 2);
    }
    const lf = path.join(tmp, 'l.txt'); fs.writeFileSync(lf, list.join('\n'));
    // the voice: each piece with a tiny fade so cuts don't click, cleaned, then levelled as one
    const D = T / R, args = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lf]; let k = 1; const fc = [], gfx = o.gfx && edGfx;
    if (gfx) { args.push('-framerate', RS, '-i', path.join(edGfx, 'f%05d.png')); k++; fc.push('[0:v][1:v]overlay=0:0:shortest=0:format=auto,format=yuv420p[v]'); } else fc.push('[0:v]null[v]');
    const labs = [];
    for (let i = 0; i < A.length; i++) {
      const s = A[i], d = s.n / R, sp = num(s.speed, 0.25, 2, 1), wav = path.join(tmp, 'a' + i + '.wav');
      const r = s.mute || sp !== 1 ? { code: 1, err: '' } : await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(Math.max(0, s.t)), '-t', d.toFixed(5), '-i', s.file, '-vn', '-ac', '1', '-ar', '48000', '-af', 'highpass=f=85,volume=' + num(s.gain, -20, 14, 0) + 'dB,afade=t=in:d=0.012,afade=t=out:st=' + Math.max(0, d - 0.012).toFixed(4) + ':d=0.012', wav], 120000);
      if (r.code === 0) { args.push('-i', wav); fc.push('[' + (k++) + ':a]apad=whole_dur=' + d.toFixed(5) + ',atrim=duration=' + d.toFixed(5) + ',asetpts=PTS-STARTPTS[p' + i + ']'); } else fc.push('anullsrc=r=48000:cl=mono,atrim=duration=' + d.toFixed(5) + '[p' + i + ']');
      labs.push('[p' + i + ']');
    }
    fc.push(labs.join('') + 'concat=n=' + labs.length + ':v=0:a=1,' + (o.voice ? 'afftdn=nr=8:nf=-45,acompressor=threshold=-22dB:ratio=2.5:attack=12:release=180,loudnorm=I=-15.5:TP=-1.5:LRA=7,' : 'volume=-12dB,') + 'aresample=48000,aformat=channel_layouts=stereo[vo]');
    const mix = []; const mu = o.music && edSafe(o.music.file) ? o.music : null;
    if (mu) { args.push('-i', mu.file); const m = k++; fc.push('[' + m + ':a]atrim=start=' + num(mu.in, 0, 3600, 0) + ':duration=' + D.toFixed(3) + ',asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5,aresample=48000,volume=' + num(mu.gain_db, -40, 3, o.voice ? -22 : 0) + 'dB,afade=t=out:st=' + Math.max(0, D - 0.5).toFixed(2) + ':d=0.5[mu]'); if (o.voice) { fc.push('[vo]asplit[vo1][sc]', '[mu][sc]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=400[md]'); mix.push('[vo1]', '[md]'); } else mix.push('[vo]', '[mu]'); } else mix.push('[vo]');
    (o.sfx || []).filter((s) => s && edSafe(s.file) && s.at >= 0 && s.at < D).slice(0, 60).forEach((s, i) => { args.push('-i', s.file); const ms = Math.round(s.at * 1000); fc.push('[' + (k++) + ':a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration=3,volume=' + num(s.gain_db, -40, 3, -14) + 'dB,adelay=' + ms + '|' + ms + '[s' + i + ']'); mix.push('[s' + i + ']'); });
    fc.push(mix.join('') + 'amix=inputs=' + mix.length + ':normalize=0:duration=first,alimiter=limit=0.93:level=disabled[a]');
    const safe = String(o.name || 'Edit').replace(/[^\w .-]+/g, '').trim().slice(0, 80) || 'Edit', out = path.join(outDir, safe + '.mp4');
    const r = await edRun(args.concat(['-filter_complex', fc.join(';'), '-map', '[v]', '-map', '[a]', '-frames:v', String(T), '-t', D.toFixed(4)], ENC, ['-b:v', '18M', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out]), 900000);
    if (r.code !== 0) return bad('putting it together', r); step(1, 1);
    return { ok: true, path: out, dur: (await edProbe(out)).dur, frames: T };
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (x) {} }
});
// ---------- Round 104: footage off the cards into the shoot's folder ----------
const DUMP_RE = /\.(mp4|mov|mxf|mts|m2ts|avi|braw|r3d|insv|wav|mp3|m4a|jpe?g|heic|arw|cr3|dng|nef|raf)$/i;
let dumpBusy = false, dumpStop = false;
function dumpDest(p) { const f = path.resolve(String(p || '')); return f.startsWith(path.join(HOME, 'Library', 'CloudStorage') + path.sep) && !/\/\./.test(f) ? f : edSafe(f); }
ipcMain.handle('dump:vols', () => { try { return fs.readdirSync('/Volumes').filter((n) => !n.startsWith('.')).map((n) => ({ name: n, path: '/Volumes/' + n })).filter((v) => { try { return fs.realpathSync(v.path) !== '/' && fs.statSync(v.path).isDirectory(); } catch (e) { return false; } }).map((v) => Object.assign(v, { card: ['DCIM', 'PRIVATE', 'M4ROOT', 'CLIP', 'BPAV'].some((d) => fs.existsSync(path.join(v.path, d))) })); } catch (e) { return []; } });
ipcMain.handle('dump:pickDest', async () => { const r = await dialog.showOpenDialog(win, { title: 'Where footage goes (a drive, or a folder that syncs to the cloud)', buttonLabel: 'Put footage here', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : dumpDest(r.filePaths[0]); });
ipcMain.handle('dump:scan', async (e, o) => {
  const out = [], seen = new Set();
  const walk = async (d, n) => { if (n > 8 || out.length >= 5000) return; let L = []; try { L = await fs.promises.readdir(d, { withFileTypes: true }); } catch (x) { return; }
    for (const x of L) { if (x.name.startsWith('.') || x.name === 'Ai editing') continue; const f = path.join(d, x.name); if (x.isDirectory()) { await walk(f, n + 1); continue; } if (!x.isFile() || !DUMP_RE.test(x.name) || seen.has(f)) continue;
      try { const s = await fs.promises.stat(f); if (s.mtimeMs >= o.from && s.mtimeMs < o.to) { seen.add(f); out.push({ path: f, name: x.name, size: s.size, at: s.mtimeMs }); } } catch (q) {} } };
  for (const d of (o.dirs || []).map(edSafe).filter(Boolean)) await walk(d, 0);
  return { files: out.sort((a, b) => a.at - b.at) };
});
async function dumpSame(a, b, size) { const P = async (f) => { const h = await fs.promises.open(f, 'r'), n = Math.min(size, 4194304), x = Buffer.alloc(n), y = Buffer.alloc(n); try { await h.read(x, 0, n, 0); await h.read(y, 0, n, size - n); } finally { await h.close(); } return [x, y]; }; const [p, q] = [await P(a), await P(b)]; return p[0].equals(q[0]) && p[1].equals(q[1]); }
ipcMain.handle('dump:stop', () => { dumpStop = true; return dumpFinderOn ? { finder: true } : true; });
// ---------- Round 123: Finder does the copy (his "regular file transfer"): every clip with the camera's side files
// (C2061.MP4 + C2061M01.XML), same names and dates, never over a file that's there. Nothing else runs after it. ----------
let dumpFinderOn = false;
const DUMP_SIDE = /\.(xml|thm|xmp)$/i;
function dumpSides(p, cache) {
  const d = path.dirname(p), b = path.basename(p, path.extname(p)).toLowerCase();
  if (!cache[d]) { try { cache[d] = fs.readdirSync(d).filter((n) => !n.startsWith('.') && DUMP_SIDE.test(n)); } catch (x) { cache[d] = []; } }
  return cache[d].filter((n) => { const s = n.toLowerCase(), base = s.slice(0, s.length - path.extname(s).length); return base.startsWith(b) && /^(m\d\d)?$/.test(base.slice(b.length)); }).map((n) => path.join(d, n));
}
const DUMP_AS = 'on run argv\nset d to (POSIX file (item 1 of argv)) as alias\nset L to {}\nrepeat with i from 2 to count of argv\nset end of L to ((POSIX file (item i of argv)) as alias)\nend repeat\nwith timeout of 172800 seconds\ntell application "Finder" to duplicate L to d\nend timeout\nreturn "ok"\nend run';
function dumpFinder(dest, files) {
  return new Promise((res) => {
    let p, err = ''; try { p = spawn('/usr/bin/osascript', ['-e', DUMP_AS, dest].concat(files), { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (x) { return res({ ok: false, err: String(x.message) }); }
    p.stderr.on('data', (d) => { err += d; }); p.on('error', (x) => res({ ok: false, err: String(x.message) })); p.on('close', (c) => res({ ok: c === 0, err: err.trim() }));
  });
}
function dumpFinderErr(err) {
  if (/-1743|not authori[sz]ed|not allowed to send/i.test(err)) { try { shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Automation'); } catch (x) {} return 'Operator needs your OK to use Finder: System Settings → Privacy & Security → Automation → Operator → turn on Finder. Then press Try again.'; }
  if (/-128|cancel/i.test(err)) return 'Stopped in Finder. What was already copied is fine.';
  if (/-15267|already exists/i.test(err)) return 'Finder found a file with the same name there and stopped. Nothing was replaced.';
  return 'Finder couldn’t copy it: ' + String(err || 'no answer').replace(/^.*execution error:\s*/i, '').slice(0, 200);
}
ipcMain.handle('dump:start', async (e, o) => {
  if (dumpBusy) return { ok: false, error: 'Already copying.' }; const dest = dumpDest(o.dest); if (!dest || !fs.existsSync(dest)) return { ok: false, error: 'The footage folder isn’t there. Is the drive plugged in?' };
  const clean = (s) => String(s || '').split('/').map((x) => x.replace(/[:\\\u0000-\u001f]/g, ' ').replace(/^\.+/, '').trim()).filter(Boolean).join('/'), dir = path.join(dest, clean(o.folder));
  dumpBusy = true; dumpStop = false; let tick = null;
  try {
    const F = [], seen = new Set(), cache = {};
    const add = (p, sub) => { if (seen.has(p)) return; seen.add(p); let s; try { s = fs.statSync(p); } catch (x) { return; } if (s.isFile()) F.push({ p, size: s.size, sub }); };
    for (const f of (o.files || []).slice(0, 5000)) { const p = edSafe(f.path); if (!p || !DUMP_RE.test(p)) continue; const sub = clean(f.sub); add(p, sub); dumpSides(p, cache).forEach((q) => add(q, sub)); }
    const todo = [], clash = []; let skipped = 0;
    F.forEach((f) => { const to = path.join(dir, f.sub, path.basename(f.p)); let z = -1; try { z = fs.statSync(to).size; } catch (x) {} if (z === f.size) skipped++; else if (z >= 0) clash.push(path.basename(f.p)); else todo.push(Object.assign(f, { to })); });
    const need = todo.reduce((a, f) => a + f.size, 0), st = fs.statfsSync(dest), free = st.bavail * st.bsize;
    if (free < need + 1e9) return { ok: false, room: true, need, free, error: 'Not enough room there: this needs ' + Math.ceil(need / 1e9) + ' GB and ' + Math.floor(free / 1e9) + ' GB is free.' };
    const say = () => { let b = 0, i = 0; todo.forEach((f) => { try { const z = fs.statSync(f.to).size; b += Math.min(z, f.size); if (z === f.size) i++; } catch (x) {} }); try { win && win.webContents.send('dump:progress', { i, n: todo.length, bytes: b, total: need, name: 'Finder is copying', finder: true }); } catch (x) {} };
    if (todo.length) {
      const G = {}; todo.forEach((f) => { (G[f.sub] = G[f.sub] || []).push(f.p); });
      dumpFinderOn = true; say(); tick = setInterval(say, 1000);
      for (const sub of Object.keys(G)) {
        const d = path.join(dir, sub); fs.mkdirSync(d, { recursive: true });
        for (let k = 0; k < G[sub].length; k += 1500) { const r = await dumpFinder(d, G[sub].slice(k, k + 1500)); if (!r.ok) return { ok: false, error: dumpFinderErr(r.err), finder: true, dir: todo.some((f) => fs.existsSync(f.to)) ? dir : '' }; }
      }
      clearInterval(tick); tick = null; say();
    }
    // checked: every file has all its bytes, and its start and end match the card
    const bad = []; for (const f of todo) { let ok = false; try { ok = fs.statSync(f.to).size === f.size && await dumpSame(f.p, f.to, f.size); } catch (x) {} if (!ok) bad.push(path.basename(f.p)); }
    if (bad.length) return { ok: false, error: bad.length + ' file' + (bad.length === 1 ? '' : 's') + ' didn’t copy all the way (' + bad.slice(0, 3).join(', ') + (bad.length > 3 ? '…' : '') + '). Try again.', dir, finder: true };
    if (clash.length) return { ok: false, error: clash.length + ' file' + (clash.length === 1 ? ' has' : 's have') + ' the same name as a different file already there (' + clash.slice(0, 3).join(', ') + (clash.length > 3 ? '…' : '') + '). Nothing was replaced: sort those by hand.', dir, clash, finder: true };
    return { ok: true, dir, copied: todo.length, skipped, finder: true };
  } catch (x) { return { ok: false, error: String(x.message || x), dir: '' }; } finally { if (tick) clearInterval(tick); dumpFinderOn = false; dumpBusy = false; }
});
// Op opens an app, a file or a site he was asked to (never something that would run as a program)
ipcMain.handle('op:open', async (e, o) => {
  o = o || {};
  if (o.url) { if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(o.url) && !/^https?:/i.test(o.url)) return { ok: false, error: 'only websites' }; let u; try { u = new URL(/^https?:/i.test(o.url) ? o.url : 'https://' + o.url); } catch (x) { return { ok: false, error: 'not a web address' }; } if (!/^https?:$/.test(u.protocol)) return { ok: false, error: 'only websites' }; await shell.openExternal(u.href); return { ok: true }; }
  if (o.path) { const f = edSafe(String(o.path).replace(/^~(?=\/)/, HOME)); if (!f || !fs.existsSync(f)) return { ok: false, error: 'can’t find that file' }; if (!fs.statSync(f).isDirectory() && (!/\.(mp4|mov|mxf|wav|mp3|m4a|jpe?g|png|heic|gif|webp|pdf|docx?|xlsx?|pptx?|txt|md|csv|srt|xml|prproj|aep|psd|cube)$/i.test(f)) || /\.(app|pkg|command|workflow)\/?$/i.test(f)) { shell.showItemInFolder(f); return { ok: true }; } const r = await shell.openPath(f); return r ? { ok: false, error: r } : { ok: true }; }
  if (o.app) { const n = String(o.app).replace(/\.app$/i, ''); if (!/^[\w .&+()-]{1,60}$/.test(n) || n.startsWith('-')) return { ok: false, error: 'no app like that' }; return await new Promise((res) => { const p = spawn('/usr/bin/open', ['-a', n], { stdio: 'ignore' }); p.on('error', () => res({ ok: false, error: 'couldn’t open it' })); p.on('close', (c) => res(c === 0 ? { ok: true } : { ok: false, error: 'no app called ' + n })); }); }
  return { ok: false, error: 'nothing to open' };
});
const ED_AUD = /\.(wav|mp3|aif|aiff|m4a|aac|flac|ogg)$/i;
function edSafe(p) {
  const f = path.resolve(String(p || ''));
  if (!(f.startsWith('/Volumes/') || f.startsWith(HOME + path.sep))) return null;
  const rel = f.startsWith(HOME) ? f.slice(HOME.length) : f;
  if (/\/\.|^\/Library\//.test(rel)) return null;
  return f;
}
function edRunBin(bin, args, ms, raw) {
  return new Promise((res) => {
    const out = [], err = []; let done = false, n = 0;
    let p; try { p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return res({ code: -1, out: Buffer.alloc(0), err: String(e.message) }); }
    const t = setTimeout(() => { if (!done) { try { p.kill('SIGKILL'); } catch (e) {} } }, ms || 600000);
    p.stdout.on('data', (d) => { if (n < 80e6) { out.push(d); n += d.length; } });
    p.stderr.on('data', (d) => { err.push(d); });
    p.on('close', (code) => { done = true; clearTimeout(t); const o = Buffer.concat(out); res({ code, out: raw ? o : o.toString('utf8'), err: Buffer.concat(err).toString('utf8').slice(-200000) }); });
    p.on('error', (e) => { done = true; clearTimeout(t); res({ code: -1, out: raw ? Buffer.alloc(0) : '', err: String(e.message) }); });
  });
}
ipcMain.handle('ed:ls', (e, o) => {
  const d = edSafe(o && o.path); if (!d) return { ok: false, error: 'outside your drives and home folder' };
  try {
    const ents = fs.readdirSync(d, { withFileTypes: true }).filter((x) => !x.name.startsWith('.')).slice(0, 400);
    return { ok: true, path: d, items: ents.map((x) => { const f = path.join(d, x.name); let size = 0; try { size = x.isFile() ? fs.statSync(f).size : 0; } catch (z) {} return { name: x.name, dir: x.isDirectory(), size, video: ED_VIDS.test(x.name), audio: ED_AUD.test(x.name) }; }) };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
// metadata the footage carries: when it was shot, which camera (camera clocks can be off — the playbook says so)
edMemo('ed:info', async (e, f) => {
  f = edSafe(f); if (!f || !edReady()) return { ok: false };
  const p = await edProbe(f), r = await edRun(['-hide_banner', '-i', f], 30000);
  const ct = /creation_time\s*:\s*(\S+)/.exec(r.err), mk = /(?:make|com\.apple\.quicktime\.make|manufacturer)\s*:\s*(.+)/i.exec(r.err), md = /(?:model|com\.apple\.quicktime\.model|device_model)\s*:\s*(.+)/i.exec(r.err), enc = /encoder\s*:\s*(.+)/i.exec(r.err);
  let size = 0; try { size = fs.statSync(f).size; } catch (x) {}
  return Object.assign({ ok: true, file: f, size, created: ct ? ct[1] : null, camera: [mk && mk[1].trim(), md && md[1].trim()].filter(Boolean).join(' ') || (enc ? enc[1].trim() : '') }, p);
});
// a contact sheet: n frames of a clip (or part of it) tiled into one picture
edMemo('ed:sheet', async (e, o) => {
  const f = edSafe(o && o.file); if (!f || !edReady()) return { ok: false };
  const info = await edProbe(f), start = Math.max(0, Number(o.start) || 0), dur = Math.max(0.5, Math.min((Number(o.dur) || info.dur || 10), (info.dur || 1e6) - start));
  const n = Math.max(4, Math.min(36, Number(o.n) || Math.min(24, Math.ceil(dur)))), cols = n <= 8 ? 4 : 6, rows = Math.ceil(n / cols), w = Math.max(120, Math.min(320, Number(o.w) || (n <= 8 ? 300 : 200)));
  const out = path.join(os.tmpdir(), 'op-sheet-' + Date.now() + '.jpg');
  // long clips: jump straight to each frame instead of decoding the whole clip; falls back to the full decode below
  let fast = false;
  if (dur / n > 2) {
    let tmp = null;
    try {
      tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'op-sheet-')); let next = 0, bad = false;
      const work = async () => { while (!bad && next < n) { const k = next++, png = path.join(tmp, 'f' + String(k).padStart(3, '0') + '.png');
        const q = await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(start + (k + 0.5) * dur / n), '-i', f, '-an', '-frames:v', '1', '-vf', 'scale=' + w + ':-2', png], 30000);
        if (q.code !== 0 || !fs.existsSync(png)) bad = true; } };
      await Promise.all([work(), work(), work()]);
      if (!bad) { const q = await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(tmp, 'f%03d.png'), '-vf', 'tile=' + cols + 'x' + rows + ':padding=4:color=black', '-frames:v', '1', '-q:v', '6', out], 30000); fast = q.code === 0 && fs.existsSync(out); }
    } catch (x) { fast = false; }
    if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (x) {}
  }
  const r = fast ? { code: 0, err: '' } : await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(start), '-t', String(dur), '-i', f, '-vf', 'fps=' + (n / dur).toFixed(4) + ',scale=' + w + ':-2,tile=' + cols + 'x' + rows + ':padding=4:color=black', '-frames:v', '1', '-q:v', '6', out], 120000);
  if (r.code !== 0 || !fs.existsSync(out)) return { ok: false, error: r.err.split('\n').filter(Boolean).slice(-1)[0] || 'sheet failed' };
  const img = fs.readFileSync(out).toString('base64'); try { fs.unlinkSync(out); } catch (x) {}
  const times = []; for (let k = 0; k < n; k++) times.push(Math.round((start + (k + 0.5) * dur / n) * 100) / 100);
  return { ok: true, img, times, cols, dur: info.dur };
});
// sharpness + shake per second (blurdetect: higher = blurrier; motion: how much the picture changes frame to frame)
edMemo('ed:scores', async (e, o) => {
  const f = edSafe(o && o.file); if (!f || !edReady()) return { ok: false };
  const args = ['-hide_banner', '-loglevel', 'error'];
  if (o.start) args.push('-ss', String(o.start)); if (o.dur) args.push('-t', String(o.dur));
  args.push('-i', f, '-vf', 'fps=4,scale=480:-2,blurdetect=block_width=32:block_height=32,signalstats,metadata=mode=print:file=-', '-an', '-f', 'null', '-');
  const r = await edRun(args, 300000);
  const sec = {}; let t = null;
  String(r.out).split('\n').forEach((l) => {
    const pt = /pts_time:([\d.]+)/.exec(l); if (pt) { t = Math.floor(parseFloat(pt[1]) + (Number(o.start) || 0)); sec[t] = sec[t] || { b: [], m: [] }; return; }
    if (t == null) return; const b = /lavfi\.blur=([\d.]+)/.exec(l); if (b) sec[t].b.push(+b[1]); const m = /lavfi\.signalstats\.YDIF=([\d.]+)/.exec(l); if (m) sec[t].m.push(+m[1]);
  });
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const rows = Object.keys(sec).map(Number).sort((a, b) => a - b).map((s) => ({ t: s, blur: avg(sec[s].b) == null ? null : Math.round(avg(sec[s].b) * 10) / 10, motion: avg(sec[s].m) == null ? null : Math.round(avg(sec[s].m) * 10) / 10 }));
  return { ok: rows.length > 0, rows, note: 'blur: higher = softer/out of focus. motion: higher = more camera/subject movement (shake or a swing between shots).' };
});
// beats: tempo, beat times and the biggest lift (the drop) — from the waveform, no extra installs
edMemo('ed:beats', async (e, o) => {
  const f = edSafe(o && o.file); if (!f || !edReady()) return { ok: false };
  const SR = 11025, start = Math.max(0, Number(o.start) || 0), dur = Math.min(240, Number(o.dur) || 120);
  const r = await edRunBin(ED_BIN, ['-hide_banner', '-loglevel', 'error', '-ss', String(start), '-t', String(dur), '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', 'pipe:1'], 120000, true);
  const buf = r.out; if (!buf || buf.length < SR * 4 * 2) return { ok: false, error: 'no audio' };
  const x = new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 4)), hop = 256, N = Math.floor(x.length / hop);
  const en = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < hop; k++) { const v = x[i * hop + k]; s += v * v; } en[i] = Math.sqrt(s / hop); }
  const on = new Float32Array(N); for (let i = 1; i < N; i++) on[i] = Math.max(0, Math.log(1e-4 + en[i]) - Math.log(1e-4 + en[i - 1]));
  const fps = SR / hop; let best = 0, bestLag = 0;
  const at = (a, t) => { const i = Math.floor(t), f = t - i; return i < 0 || i + 1 >= a.length ? 0 : a[i] * (1 - f) + a[i + 1] * f; };
  for (let bpm = 70; bpm <= 180; bpm += 0.25) { const lag = fps * 60 / bpm; let s = 0; for (let i = Math.ceil(lag); i < N; i++) s += on[i] * at(on, i - lag); s *= (1 + 0.1 * Math.exp(-Math.pow((bpm - 110) / 40, 2))); if (s > best) { best = s; bestLag = lag; } }
  if (!bestLag) return { ok: false, error: 'no beat' };
  const pk = (t) => Math.max(at(on, t - 1), at(on, t), at(on, t + 1));
  let ph = 0, phBest = -1; for (let p = 0; p < bestLag; p += 0.25) { let s = 0; for (let b = p; b < N; b += bestLag) s += pk(b); if (s > phBest) { phBest = s; ph = p; } }
  // refine: fit a straight beat grid through the real onset peaks near each predicted beat
  let mean = 0, sd = 0; for (let i = 0; i < N; i++) mean += on[i]; mean /= N; for (let i = 0; i < N; i++) sd += (on[i] - mean) * (on[i] - mean); sd = Math.sqrt(sd / N);
  const peaks = []; for (let i = 1; i < N - 1; i++) if (on[i] > mean + 1.5 * sd && on[i] >= on[i - 1] && on[i] > on[i + 1] && (!peaks.length || i - peaks[peaks.length - 1] > fps * 0.1)) peaks.push(i);
  let T = bestLag, t0 = ph;
  for (let it = 0; it < 4 && peaks.length > 4; it++) {
    const xs = [], ys = []; let j = 0;
    for (let k = 0; t0 + k * T < N; k++) { const pr = t0 + k * T; while (j < peaks.length - 1 && peaks[j + 1] <= pr) j++; const c = [peaks[j], peaks[j + 1]].filter((x) => x != null).sort((a, b) => Math.abs(a - pr) - Math.abs(b - pr))[0]; if (c != null && Math.abs(c - pr) < 0.3 * T) { xs.push(k); ys.push(c); } }
    if (xs.length < 4) break;
    const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0; for (let q = 0; q < n; q++) { sxy += (xs[q] - mx) * (ys[q] - my); sxx += (xs[q] - mx) * (xs[q] - mx); }
    if (!sxx) break; T = sxy / sxx; t0 = my - T * mx; while (t0 - T >= 0) t0 -= T; while (t0 < 0) t0 += T;
  }
  bestLag = T; ph = t0;
  const beats = []; for (let b = ph; b < N; b += bestLag) beats.push(Math.round((start + b / fps) * 1000) / 1000);
  const win = Math.round(fps), lv = []; for (let i = 0; i + win <= N; i += win) { let s = 0; for (let k = 0; k < win; k++) s += en[i + k]; lv.push(s / win); }
  let drop = null, jump = 0; for (let i = 2; i < lv.length - 1; i++) { const d = (lv[i] + lv[i + 1]) / 2 - (lv[i - 1] + lv[i - 2]) / 2; if (d > jump) { jump = d; drop = start + i; } }
  return { ok: true, bpm: Math.round(60 * fps / bestLag * 10) / 10, beat: Math.round(bestLag / fps * 1000) / 1000, beats: beats.slice(0, 400), drop, loud: lv.map((v) => Math.round(v * 1000) / 1000).slice(0, 240) };
});
// transcripts with word times: whisper.cpp — found where it's already installed, or set up once
const ED_MODELS = path.join(DATA_DIR, 'Editor', 'models');
function edWhisperBin() {
  const c = ['/opt/homebrew/bin/whisper-cli', '/usr/local/bin/whisper-cli', '/opt/homebrew/bin/whisper-cpp', '/usr/local/bin/whisper-cpp', path.join(HOME, 'whisper.cpp', 'build', 'bin', 'whisper-cli'), path.join(HOME, 'whisper.cpp', 'main')];
  return c.find((f) => { try { fs.accessSync(f, fs.constants.X_OK); return true; } catch (e) { return false; } }) || null;
}
function edWhisperModel() {
  const dirs = [ED_MODELS, path.join(HOME, 'whisper.cpp', 'models'), '/opt/homebrew/share/whisper-cpp', '/usr/local/share/whisper-cpp', path.join(HOME, 'models'), path.join(HOME, '.cache', 'whisper')];
  const pref = ['ggml-small.en.bin', 'ggml-base.en.bin', 'ggml-small.bin', 'ggml-base.bin', 'ggml-medium.en.bin'];
  for (const p of pref) for (const d of dirs) { const f = path.join(d, p); if (fs.existsSync(f) && fs.statSync(f).size > 1e7) return f; }
  for (const d of dirs) { try { const f = fs.readdirSync(d).find((x) => /^ggml-.*\.bin$/.test(x)); if (f) return path.join(d, f); } catch (e) {} }
  return null;
}
function edDl(url, dest) {
  const https = require('https');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  return new Promise((res) => {
    const get = (u, n) => https.get(u, { headers: { 'User-Agent': 'Operator' } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && n < 8) { r.resume(); return get(new URL(r.headers.location, u).toString(), n + 1); }
      if (r.statusCode !== 200) { r.resume(); return res({ ok: false, error: 'download failed (' + r.statusCode + ')' }); }
      const w = fs.createWriteStream(dest + '.part'); r.pipe(w);
      w.on('finish', () => { try { fs.renameSync(dest + '.part', dest); res({ ok: true }); } catch (e) { res({ ok: false, error: e.message }); } });
    }).on('error', (e) => res({ ok: false, error: e.message }));
    get(url, 0);
  });
}
ipcMain.handle('ed:tools', () => ({ engine: edReady(), whisper: !!(edEar() || edWhisperBin()), model: !!(edEar() || edWhisperModel()), brew: ['/opt/homebrew/bin/brew', '/usr/local/bin/brew'].some((f) => fs.existsSync(f)) }));
ipcMain.handle('ed:whisperSetup', async () => {
  if (edEar()) { try { win && win.webContents.send('ed:setup', { step: 'Getting speech ready…' }); } catch (e) {} const r = await edRunBin(ED_EAR, ['--setup'], 900000); try { const j = JSON.parse(r.out); return j.ok ? { ok: true } : { ok: false, error: j.error }; } catch (x) { return { ok: false, error: 'Speech recognition didn’t answer.' }; } }
  if (!edWhisperBin()) {
    const brew = ['/opt/homebrew/bin/brew', '/usr/local/bin/brew'].find((f) => fs.existsSync(f));
    if (!brew) return { ok: false, error: 'Transcripts need whisper.cpp. Install Homebrew (brew.sh), then press this again.' };
    try { win && win.webContents.send('ed:setup', { step: 'Installing whisper.cpp (a few minutes)…' }); } catch (e) {}
    const r = await edRunBin(brew, ['install', 'whisper-cpp'], 1800000);
    if (!edWhisperBin()) return { ok: false, error: 'brew install whisper-cpp didn’t finish: ' + String(r.err).split('\n').filter(Boolean).slice(-1)[0] };
  }
  if (!edWhisperModel()) {
    try { win && win.webContents.send('ed:setup', { step: 'Downloading the speech model (~150 MB)…' }); } catch (e) {}
    const d = await edDl('https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin', path.join(ED_MODELS, 'ggml-base.en.bin'));
    if (!d.ok) return d;
  }
  return { ok: true };
});
edMemo('ed:transcribe', async (e, o) => {
  const f = edSafe(o && o.file); if (!f || !edReady()) return { ok: false };
  if (edEar()) return edListen(f, o);
  const bin = edWhisperBin(), model = edWhisperModel(); if (!bin || !model) return { ok: false, error: 'no whisper', setup: true };
  const start = Math.max(0, Number(o.start) || 0), tmp = path.join(os.tmpdir(), 'op-tr-' + Date.now()), wav = tmp + '.wav';
  const a = ['-hide_banner', '-loglevel', 'error', '-y']; if (start) a.push('-ss', String(start)); if (o.dur) a.push('-t', String(o.dur));
  const r1 = await edRun(a.concat(['-i', f, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]), 300000);
  if (r1.code !== 0) return { ok: false, error: 'no audio track' };
  const r2 = await edRunBin(bin, ['-m', model, '-f', wav, '-ml', '1', '-sow', '-oj', '-of', tmp, '-np', '-l', o.lang || 'en'], 900000);
  let words = [];
  try { const j = JSON.parse(fs.readFileSync(tmp + '.json', 'utf8')); words = (j.transcription || []).map((s) => ({ w: String(s.text || '').trim(), s: Math.round((start + s.offsets.from / 1000) * 1000) / 1000, e: Math.round((start + s.offsets.to / 1000) * 1000) / 1000 })).filter((x) => x.w); }
  catch (x) { return { ok: false, error: 'whisper: ' + String(r2.err).split('\n').filter(Boolean).slice(-1)[0] }; }
  finally { [wav, tmp + '.json'].forEach((z) => { try { fs.unlinkSync(z); } catch (q) {} }); }
  return { ok: true, words };
});
// the sound library: folders with music / sound effects on any drive (found, then you confirm once)
ipcMain.handle('ed:findAudio', () => {
  const roots = []; try { fs.readdirSync('/Volumes').forEach((v) => { if (v !== 'Macintosh HD' && !v.startsWith('.')) roots.push(path.join('/Volumes', v)); }); } catch (e) {}
  ['Music', 'Downloads', 'Movies', 'Desktop', 'Documents'].forEach((d) => { const f = path.join(HOME, d); if (fs.existsSync(f)) roots.push(f); });
  const hits = []; let seen = 0;
  const walk = (d, depth) => {
    if (seen++ > 15000 || depth > 4) return; let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    let n = 0; ents.forEach((e) => { if (e.isFile() && ED_AUD.test(e.name)) n++; });
    const named = /sfx|sound|effect|artlist|music|audio|song|epidemic|musicbed/i.test(path.basename(d));
    if (n >= 15 || (named && n >= 3)) hits.push({ dir: d, count: n, named });
    ents.forEach((e) => { if (e.isDirectory() && !e.name.startsWith('.') && !/^(Library|Applications|node_modules|Ai editing|Operator edits|Photos Library\.photoslibrary)$/.test(e.name)) walk(path.join(d, e.name), depth + 1); });
  };
  roots.forEach((r) => walk(r, 0));
  // (a folder whose parent is already listed and named for sound counts with it)
  return hits.sort((a, b) => (b.named - a.named) || (b.count - a.count)).slice(0, 20);
});


// ---------- Round 101: Operator updates itself (a newer Operator zip in Downloads → install + reopen) ----------
function upVer(v) { return String(v || '').split('.').map((x) => parseInt(x, 10) || 0); }
function upNewer(a, b) { const A = upVer(a), B = upVer(b); for (let i = 0; i < 3; i++) { if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); } return false; }
function upFind() {
  const dir = path.join(HOME, 'Downloads'), arch = process.arch === 'arm64' ? 'arm64' : 'x64', cur = app.getVersion();
  let best = null;
  try { fs.readdirSync(dir).forEach((f) => { const m = f.match(/^Operator-(\d+\.\d+\.\d+)-(arm64|x64|AppleSilicon|Intel)\.zip$/); if (!m) return; const a = /arm64|AppleSilicon/.test(m[2]) ? 'arm64' : 'x64'; if (a !== arch) return; if (upNewer(m[1], cur) && (!best || upNewer(m[1], best.version))) best = { version: m[1], zip: path.join(dir, f) }; }); } catch (e) {}
  return { current: cur, update: best };
}
ipcMain.handle('up:check', () => upFind());
ipcMain.handle('up:install', (e, o) => {
  const f = upFind(), u = f.update; if (!u) return { ok: false, error: 'No newer Operator in Downloads.' };
  const sh = [path.join(RES, 'install-operator.sh'), path.join(HOME, 'Downloads', 'install-operator.sh')].find((x) => { try { return fs.existsSync(x); } catch (e) { return false; } });
  if (!sh) return { ok: false, error: 'The installer isn’t here.' };
  const log = path.join(HOME, 'Library', 'Logs', 'Operator-update.log'); try { fs.mkdirSync(path.dirname(log), { recursive: true }); } catch (e) {}
  const fd = fs.openSync(log, 'a');
  const p = spawn('/bin/bash', [sh, u.zip], { detached: true, stdio: ['ignore', fd, fd], env: Object.assign({}, process.env, { PATH: ccEnvPath() }) });
  p.unref();
  return { ok: true, version: u.version };
});
// ---------- Round 138: the Builder. Where the app's source is on this Mac, and whether anybody has unsaved work in it ----------
ipcMain.handle('bd:repo', (e, o) => {
  const C = [o && o.dir, path.join(HOME, 'Documents', 'operator-repo')].filter(Boolean).map(String);
  const dir = C.find((d) => { try { return fs.existsSync(path.join(d, 'app', 'scripts', 'build.py')) && fs.existsSync(path.join(d, '.git')); } catch (x) { return false; } });
  if (!dir) return { ok: false };
  let clean = false, head = '';
  try { const env = Object.assign({}, process.env, { PATH: ccEnvPath() }); clean = !execFileSync('git', ['-C', dir, 'status', '--porcelain'], { timeout: 15000, encoding: 'utf8', env }).trim(); head = execFileSync('git', ['-C', dir, 'log', '-1', '--format=%h %s'], { timeout: 15000, encoding: 'utf8', env }).trim().slice(0, 120); } catch (x) {}
  return { ok: true, dir, clean, head, cc: !!ccFind() };
});
// ---------- Round 99: Op's AI through Claude Code, on the user's Claude plan (not API credits) ----------
let CC_BIN = null, CC_PATH = null;
function ccEnvPath() {
  if (CC_PATH) return CC_PATH;
  try { CC_PATH = execFileSync('/bin/zsh', ['-ilc', 'printf %s "$PATH"'], { timeout: 8000, encoding: 'utf8' }).trim().split('\n').pop(); } catch (e) {}
  if (!CC_PATH) CC_PATH = [process.env.PATH, '/opt/homebrew/bin', '/usr/local/bin', path.join(HOME, '.local', 'bin')].filter(Boolean).join(':');
  return CC_PATH;
}
function ccFind() {
  if (CC_BIN) { try { fs.accessSync(CC_BIN, fs.constants.X_OK); return CC_BIN; } catch (e) { CC_BIN = null; } }
  const L = [path.join(HOME, '.claude', 'local', 'claude'), path.join(HOME, '.local', 'bin', 'claude'), '/opt/homebrew/bin/claude', '/usr/local/bin/claude', path.join(HOME, '.npm-global', 'bin', 'claude'), path.join(HOME, '.bun', 'bin', 'claude')];
  for (const f of L) { try { fs.accessSync(f, fs.constants.X_OK); return (CC_BIN = f); } catch (e) {} }
  try { const out = execFileSync('/bin/zsh', ['-ilc', 'command -v claude'], { timeout: 8000, encoding: 'utf8' }).trim().split('\n').pop(); if (out && out.startsWith('/') && fs.existsSync(out)) return (CC_BIN = out); } catch (e) {}
  return null;
}
function ccModel(m) { m = String(m || ''); if (/^claude-(fable|opus|sonnet|haiku)-\d+-\d+$/.test(m)) return m; return /opus/.test(m) ? 'opus' : /haiku/.test(m) ? 'haiku' : /fable/.test(m) ? 'fable' : 'sonnet'; }
// Round 154: nothing the app starts may open Instagram, TikTok, Facebook or Threads pages from this Mac: his accounts
// and his address stay out of it. Public numbers come through Meta's own key and through Apify's servers instead.
const CC_SOCIAL = ['instagram.com', 'tiktok.com', 'facebook.com', 'threads.net', 'threads.com', 'fb.com', 'fb.watch'];
const CC_NO_SOCIAL = CC_SOCIAL.reduce((a, d) => a.concat(['WebFetch(domain:' + d + ')', 'WebFetch(domain:www.' + d + ')', 'WebFetch(domain:m.' + d + ')', 'WebFetch(domain:*.' + d + ')']), []).join(',');
const CC_SOCIAL_SAY = '\n\nNever open, fetch or scrape pages of instagram.com, tiktok.com, facebook.com or threads from this computer (no WebFetch, no curl, no script, no browser): the owner’s accounts must not be put at risk. Use what web search results say about them, and the numbers you are given.';
function ccExec(prompt, sys, o) {
  o = o || {};
  return new Promise((res) => {
    const bin = ccFind(); if (!bin) return res({ ok: false, notFound: true, error: 'Claude Code isn’t installed on this Mac.' });
    const dir = o.dir || fs.mkdtempSync(path.join(os.tmpdir(), 'op-cc-'));
    const sf = path.join(dir, 'system.txt'); fs.writeFileSync(sf, sys || '');
    const args = ['-p', '--output-format', 'json', '--model', ccModel(o.model), '--system-prompt-file', sf, '--tools', (o.tools || []).join(','), '--disallowedTools', CC_NO_SOCIAL, '--no-session-persistence', '--strict-mcp-config', '--max-turns', String(o.turns || 1)];
    let out = '', err = '', done = false;
    const p = spawn(bin, args, { cwd: dir, env: Object.assign({}, process.env, { PATH: ccEnvPath() }), stdio: ['pipe', 'pipe', 'pipe'] });
    const t = setTimeout(() => { if (!done) { try { p.kill('SIGKILL'); } catch (e) {} } }, o.timeout || 600000);
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; if (err.length > 20000) err = err.slice(-20000); });
    p.on('error', (e) => { done = true; clearTimeout(t); res({ ok: false, error: String(e && e.message || e) }); });
    p.on('close', (code) => {
      done = true; clearTimeout(t);
      if (!o.keep) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
      let j = null; try { j = JSON.parse(out.trim().split('\n').filter(Boolean).pop()); } catch (e) {}
      if (!j) return res({ ok: false, error: (err || out || 'Claude Code stopped (code ' + code + ')').trim().slice(-600) });
      if (j.is_error || j.subtype !== 'success') return res({ ok: false, error: String(j.result || j.error || j.subtype || 'error').slice(0, 600), j });
      res({ ok: true, text: String(j.result || ''), usage: j.usage || null, cost: j.total_cost_usd || 0 });
    });
    p.stdin.end(prompt);
  });
}
// an Anthropic Messages request → one Claude Code run. Pictures and PDFs become files it reads; tools are called by
// answering with <tool_calls>[…]</tool_calls>, turned back into tool_use blocks so the app's tool loops work unchanged.
async function ccMessages(req) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-cc-')); let nf = 0;
  const file = (src, ext) => { const f = 'file-' + (++nf) + '.' + ext; fs.writeFileSync(path.join(dir, f), Buffer.from(String(src.data || ''), 'base64')); return f; };
  const block = (b) => {
    if (!b) return '';
    if (typeof b === 'string') return b;
    if (b.type === 'text') return b.text || '';
    if (b.type === 'image' && b.source && b.source.type === 'base64') { const f = file(b.source, /png/.test(b.source.media_type) ? 'png' : /webp/.test(b.source.media_type) ? 'webp' : /gif/.test(b.source.media_type) ? 'gif' : 'jpg'); return '[picture: ./' + f + ' (open it with Read to see it)]'; }
    if (b.type === 'document' && b.source && b.source.type === 'base64') { const f = file(b.source, /pdf/.test(b.source.media_type) ? 'pdf' : 'txt'); return '[document: ./' + f + ' (open it with Read)]'; }
    if (b.type === 'document' && b.source && b.source.type === 'text') return String(b.source.data || '');
    if (b.type === 'tool_use') return '<tool_calls>' + JSON.stringify([{ id: b.id, name: b.name, input: b.input }]) + '</tool_calls>';
    if (b.type === 'tool_result') { const c = typeof b.content === 'string' ? b.content : (b.content || []).map(block).join('\n'); return '<tool_result id="' + b.tool_use_id + '"' + (b.is_error ? ' error="true"' : '') + '>\n' + c + '\n</tool_result>'; }
    if (b.type === 'server_tool_use' || b.type === 'web_search_tool_result') return '';
    return '';
  };
  const content = (c) => typeof c === 'string' ? c : (c || []).map(block).filter(Boolean).join('\n');
  const tools = (req.tools || []).filter((t) => t && t.name && t.input_schema), web = (req.tools || []).some((t) => t && /web_search|web_fetch/.test(String(t.type || '')));
  const webMax = (req.tools || []).reduce((m, t) => t && /web_search/.test(String(t.type || '')) ? Math.max(m, Number(t.max_uses) || 0) : m, 0);   // (Round 149: a deep research asks for more searches)
  let sys = typeof req.system === 'string' ? req.system : (req.system || []).map(block).join('\n\n');
  if (tools.length) sys += '\n\n# Tools\nYou can use these tools. To call tools, end your answer with exactly one block:\n<tool_calls>[{"name":"tool_name","input":{…}}]</tool_calls>\n(several calls in the array run together; any text before the block is shown as what you say). You get the results in the next message as <tool_result> blocks. When you need no tool, just answer.\n' + tools.map((t) => '## ' + t.name + '\n' + (t.description || '') + '\nInput (JSON Schema): ' + JSON.stringify(t.input_schema)).join('\n\n');
  if (web) sys += '\n\nYou can search the web with your WebSearch and WebFetch tools when it helps.' + CC_SOCIAL_SAY;
  sys += '\n\nFiles mentioned as ./file-N are in your working folder; open pictures and documents with the Read tool when you need to see them.';
  const msgs = req.messages || [];
  const prompt = msgs.length === 1 && msgs[0].role === 'user' ? content(msgs[0].content)
    : '<conversation>\n' + msgs.map((m) => '<' + (m.role === 'assistant' ? 'assistant' : 'user') + '>\n' + content(m.content) + '\n</' + (m.role === 'assistant' ? 'assistant' : 'user') + '>').join('\n') + '\n</conversation>\n\nYou are the assistant. Write your next turn (reply to the last user message) — only the new turn, no tags around it.';
  const r = await ccExec(prompt, sys, { dir, model: req.model, tools: ['Read'].concat(web ? ['WebSearch', 'WebFetch'] : []), turns: 2 + nf + (web ? Math.max(8, Math.min(30, webMax + 4)) : 0), timeout: req.timeout_ms || 600000 });
  if (!r.ok) return { ok: false, status: r.notFound ? 503 : 500, cc: true, j: { error: { type: r.notFound ? 'cc_missing' : 'cc_error', message: r.error } } };
  let text = r.text, calls = [];
  const m = text.match(/<tool_calls>\s*([\s\S]*?)\s*<\/tool_calls>/);
  if (m) { try { const L = JSON.parse(m[1]); calls = (Array.isArray(L) ? L : [L]).filter((c) => c && c.name); text = text.slice(0, m.index).trim(); } catch (e) {} }
  const blocks = []; if (text) blocks.push({ type: 'text', text });
  calls.forEach((c, i) => blocks.push({ type: 'tool_use', id: 'cc_' + Date.now().toString(36) + '_' + i, name: c.name, input: c.input || {} }));
  if (!blocks.length) blocks.push({ type: 'text', text: '' });
  const u = r.usage || {};
  return { ok: true, status: 200, cc: true, j: { content: blocks, stop_reason: calls.length ? 'tool_use' : 'end_turn', usage: { input_tokens: u.input_tokens || 0, output_tokens: u.output_tokens || 0 }, cost: r.cost } };
}
ipcMain.handle('cc:status', () => { const b = ccFind(); let v = ''; if (b) { try { v = execFileSync(b, ['--version'], { timeout: 15000, encoding: 'utf8', env: Object.assign({}, process.env, { PATH: ccEnvPath() }) }).trim(); } catch (e) {} } return { found: !!b, path: b || '', version: v }; });
ipcMain.handle('cc:call', (e, req) => ccMessages(req || {}).catch((x) => ({ ok: false, status: 500, cc: true, j: { error: { message: String(x && x.message || x) } } })));
ipcMain.handle('cc:test', async () => { const r = await ccExec('Reply with exactly: OK', 'Answer briefly.', { timeout: 90000 }); return r; });
// ---------- Round 149: the Analyst's research ----------
// 1) Google Deep Research (Gemini API, Interactions). The key is saved here and never reaches the page.
function ggKey() { try { return fs.readFileSync(path.join(DATA_DIR, 'google.key'), 'utf8').split('\n')[0].trim(); } catch (e) { return ''; } }
function ggReq(method, p, body) {
  const https = require('https'), key = ggKey();
  if (!key) return Promise.resolve({ status: 401, j: { error: { message: 'No Google AI key saved.' } } });
  return new Promise((res) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const rq = https.request({ hostname: 'generativelanguage.googleapis.com', path: '/v1beta' + p, method, headers: Object.assign({ 'x-goog-api-key': key, 'Api-Revision': '2026-05-20', Accept: 'application/json' }, data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}), timeout: 60000 }, (r) => {
      let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => { let j = null; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 400) }; } res({ status: r.statusCode, j }); });
    });
    rq.on('timeout', () => { rq.destroy(); res({ status: 0, j: { error: { message: 'Google took too long to answer.' } } }); });
    rq.on('error', (e) => res({ status: 0, j: { error: { message: String(e.message) } } }));
    if (data) rq.write(data); rq.end();
  });
}
const ggErr = (r) => { const j = r.j || {}, e = j.error || (Array.isArray(j.errors) ? j.errors[0] : j.errors) || {}; return String((e && (e.message || e.status)) || (typeof e === 'string' ? e : '') || j.raw || ('Google answered ' + r.status)).slice(0, 300); };
function ggText(j) {
  if (!j) return '';
  if (typeof j.output_text === 'string' && j.output_text.trim()) return j.output_text;
  const pick = (L) => (Array.isArray(L) ? L : []).filter((s) => s && (!s.type || s.type === 'model_output' || s.type === 'text')).map((s) => typeof s.text === 'string' ? s.text : (Array.isArray(s.content) ? s.content : []).filter((c) => c && typeof c.text === 'string').map((c) => c.text).join('\n')).filter(Boolean);
  const a = pick(j.steps), b = pick(j.outputs); return (a.length ? a[a.length - 1] : b.length ? b[b.length - 1] : '') || '';
}
ipcMain.handle('gg:has', () => ({ ok: true, has: !!ggKey() }));
ipcMain.handle('gg:set', (e, key) => { try { const f = path.join(DATA_DIR, 'google.key'); key = String(key || '').trim(); if (!key) { try { fs.unlinkSync(f); } catch (x) {} return { ok: true, has: false }; } if (!/^[\w-]{20,200}$/.test(key)) return { ok: false, error: 'That doesn’t look like a Google AI key.' }; fs.writeFileSync(f, key + '\n', { mode: 0o600 }); return { ok: true, has: true }; } catch (x) { return { ok: false, error: String(x && x.message || x) }; } });
ipcMain.handle('gg:start', async (e, o) => {
  o = o || {}; const r = await ggReq('POST', '/interactions', { input: String(o.input || '').slice(0, 60000), agent: o.max ? 'deep-research-max-preview-04-2026' : 'deep-research-preview-04-2026', background: true });
  const id = r.j && (r.j.id || (r.j.interaction && r.j.interaction.id)); return r.status >= 200 && r.status < 300 && id ? { ok: true, id: String(id) } : { ok: false, status: r.status, error: ggErr(r) };
});
ipcMain.handle('gg:get', async (e, id) => {
  id = String(id || '').replace(/[^\w.-]/g, ''); if (!id) return { ok: false, error: 'no id' };
  const r = await ggReq('GET', '/interactions/' + id); if (!(r.status >= 200 && r.status < 300)) return { ok: false, status: r.status, error: ggErr(r) };
  const st = String(r.j.status || '').toLowerCase(); return { ok: true, status: st, text: st === 'completed' ? ggText(r.j).slice(0, 120000) : '', error: st === 'failed' || st === 'cancelled' ? ggErr(r) : '' };
});
// 2) (Round 154) The signed-in research window is gone: he does not want an account or this Mac's address put at risk.
//    Public Instagram / TikTok data now comes through Apify: their servers fetch public pages, logged out. Nothing is
//    signed in, and no request to Instagram or TikTok leaves this Mac. The token is his (free plan: $5 of use a month,
//    it pauses when that is used up). Only the Actors listed here can be started, and every run has a cost cap.
const AP_ACTS = { tt: 'clockworks~tiktok-scraper', ig: 'apify~instagram-hashtag-scraper' };
function apKey() { try { return fs.readFileSync(path.join(DATA_DIR, 'apify.key'), 'utf8').split('\n')[0].trim(); } catch (e) { return ''; } }
function apReq(method, p, body, ms) {
  const https = require('https'), key = apKey();
  if (!key) return Promise.resolve({ status: 401, j: { error: { message: 'No Apify key saved.' } } });
  return new Promise((res) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const rq = https.request({ hostname: 'api.apify.com', path: '/v2' + p, method, headers: Object.assign({ Authorization: 'Bearer ' + key, Accept: 'application/json' }, data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}), timeout: ms || 60000 }, (r) => {
      let t = ''; r.on('data', (d) => { t += d; if (t.length > 6e6) rq.destroy(); }); r.on('end', () => { let j = null; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 300) }; } res({ status: r.statusCode, j }); });
    });
    rq.on('timeout', () => { rq.destroy(); res({ status: 0, j: { error: { message: 'Apify took too long to answer.' } } }); });
    rq.on('error', (e) => res({ status: 0, j: { error: { message: String(e.message) } } }));
    if (data) rq.write(data); rq.end();
  });
}
const apErr = (r) => { const e = (r.j && r.j.error) || {}; return String(e.message || e.type || (r.j && r.j.raw) || ('Apify answered ' + r.status)).slice(0, 240); };
const apWords = (L, n) => (Array.isArray(L) ? L : []).map((w) => String(w || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 50)).filter(Boolean).slice(0, n);
ipcMain.handle('ap:has', () => ({ ok: true, has: !!apKey() }));
ipcMain.handle('ap:set', async (e, key) => {
  const f = path.join(DATA_DIR, 'apify.key'); key = String(key || '').trim();
  if (!key) { try { fs.unlinkSync(f); } catch (x) {} return { ok: true, has: false }; }
  if (!/^[\w-]{20,120}$/.test(key)) return { ok: false, error: 'That doesn’t look like an Apify key.' };
  let old = ''; try { old = fs.readFileSync(f, 'utf8'); } catch (x) {}
  try { fs.writeFileSync(f, key + '\n', { mode: 0o600 }); } catch (x) { return { ok: false, error: String(x && x.message || x) }; }
  const r = await apReq('GET', '/users/me', null, 20000);
  if (r.status === 200) return { ok: true, has: true };
  try { if (old) fs.writeFileSync(f, old, { mode: 0o600 }); else fs.unlinkSync(f); } catch (x) {}
  return { ok: false, error: r.status === 401 ? 'Apify didn’t accept that key.' : apErr(r) };
});
// one pull: the top public videos for a few words (kind tt = TikTok, ig = Instagram reels), or an account's latest (tt)
ipcMain.handle('ap:find', async (e, o) => {
  o = o || {}; const kind = o.kind === 'ig' ? 'ig' : 'tt', act = AP_ACTS[kind], per = Math.max(3, Math.min(20, Number(o.n) || 10));
  const words = apWords(o.words, 3), who = kind === 'tt' ? apWords(o.accounts, 3).map((w) => w.replace(/\s+/g, '')) : [];
  if (!words.length && !who.length) return { ok: false, error: 'nothing to look for' };
  const tags = words.map((w) => w.replace(/[\s.-]+/g, '').toLowerCase()).filter(Boolean);
  const input = kind === 'tt'
    ? Object.assign({ resultsPerPage: per, shouldDownloadVideos: false, shouldDownloadCovers: false, shouldDownloadSlideshowImages: false, shouldDownloadAvatars: false, shouldDownloadMusicCovers: false, proxyCountryCode: 'None' }, who.length ? { profiles: who, profileSorting: 'latest' } : { hashtags: tags })
    : { hashtags: words, keywordSearch: words.some((w) => /\s/.test(w)), resultsType: 'reels', resultsLimit: per };
  const total = per * Math.max(1, who.length || words.length), cap = Math.min(0.5, Math.max(0.05, total * 0.006));
  const r = await apReq('POST', '/acts/' + act + '/run-sync-get-dataset-items?timeout=240&maxItems=' + total + '&maxTotalChargeUsd=' + cap.toFixed(2) + '&clean=true&format=json&limit=' + total, input, 290000);
  if (!(r.status >= 200 && r.status < 300) || !Array.isArray(r.j)) return { ok: false, status: r.status, error: r.status === 408 ? 'Apify was still working after 4 minutes.' : r.status === 402 || r.status === 403 ? 'Apify’s free use for this month is used up.' : apErr(r) };
  const num = (v) => { v = Number(v); return isFinite(v) && v >= 0 ? v : null; }, cut = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const items = r.j.filter((x) => x && !x.error).map((x) => kind === 'tt'
    ? { site: 'tt', url: cut(x.webVideoUrl, 300), text: cut(x.text, 260), views: num(x.playCount), likes: num(x.diggCount), comments: num(x.commentCount), shares: num(x.shareCount), saves: num(x.collectCount), secs: num(x.videoMeta && x.videoMeta.duration), by: cut(x.authorMeta && x.authorMeta.name, 60), fans: num(x.authorMeta && x.authorMeta.fans), sound: x.musicMeta && !x.musicMeta.musicOriginal ? cut(x.musicMeta.musicName, 80) : '', at: cut(x.createTimeISO, 30), ad: !!x.isAd, q: cut(x.searchQuery || x.input, 60) }
    : { site: 'ig', url: cut(x.url, 300), text: cut(x.caption, 260), views: num(x.videoPlayCount != null ? x.videoPlayCount : x.igPlayCount), likes: num(x.likesCount), comments: num(x.commentsCount), shares: num(x.reshareCount != null ? x.reshareCount : x.sharesCount), saves: null, secs: num(x.videoDuration), by: cut(x.ownerUsername, 60), fans: null, sound: cut(x.musicInfo && (x.musicInfo.song_name || x.musicInfo.songName), 80), at: cut(x.timestamp, 30), ad: false, q: cut(x.inputUrl, 80) })
    .filter((x) => x.url || x.text);
  return { ok: true, kind, items: items.slice(0, total) };
});
// ---------- Round 154: what the workers need, in one look ----------
// Claude Code installed and signed in (asked of Claude Code itself; only yes / no leaves this function), the editing
// tools, which keys are saved (never their contents), the app's source, Op's permissions.
let WK_AUTH = { at: 0, v: null, p: null };
function wkSigned() {
  const b = ccFind(); if (!b) return Promise.resolve(null); if (Date.now() - WK_AUTH.at < 60000) return Promise.resolve(WK_AUTH.v); if (WK_AUTH.p) return WK_AUTH.p;
  const read = (t) => { try { t = String(t || ''); const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); return typeof j.loggedIn === 'boolean' ? j.loggedIn : null; } catch (x) { return null; } };
  WK_AUTH.p = new Promise((res) => {
    try { require('child_process').execFile(b, ['auth', 'status'], { timeout: 15000, encoding: 'utf8', env: Object.assign({}, process.env, { PATH: ccEnvPath() }) }, (err, out) => res(read(out))); } catch (x) { res(null); }
  }).then((v) => { WK_AUTH = { at: Date.now(), v, p: null }; return v; });
  return WK_AUTH.p;
}
ipcMain.handle('wk:env', async () => {
  const out = { ok: true, cc: { found: !!ccFind(), signed: null }, ed: { ready: false }, fx: { ready: false }, mt: false, ap: false, gg: false, repo: false, hands: { access: false, screen: false, helper: false } };
  try { out.cc.signed = await wkSigned(); } catch (x) {}
  try { out.ed.ready = edReady(); } catch (x) {} try { out.fx.ready = fxReady(); } catch (x) {}
  try { out.mt = !!metaInit().hasKey(); } catch (x) {} try { out.ap = !!apKey(); } catch (x) {} try { out.gg = !!ggKey(); } catch (x) {}
  try { out.repo = [path.join(HOME, 'Documents', 'operator-repo')].some((d) => fs.existsSync(path.join(d, 'app', 'scripts', 'build.py')) && fs.existsSync(path.join(d, '.git'))); } catch (x) {}
  try { const { systemPreferences } = require('electron'); out.hands = { access: systemPreferences.isTrustedAccessibilityClient(false), screen: systemPreferences.getMediaAccessStatus('screen') === 'granted', helper: fs.existsSync(OP_HAND) }; } catch (x) {}
  return out;
});
// ---------- Round 99: teleprompter text out: save to Downloads + the macOS share menu (AirDrop) ----------
ipcMain.handle('tp:share', (e, o) => {
  try {
    const name = String(o && o.name || 'Teleprompter').replace(/[^\w .-]+/g, '').trim() || 'Teleprompter';
    const f = path.join(HOME, 'Downloads', name + '.txt'); fs.writeFileSync(f, String(o && o.text || ''));
    if (o && o.share && win && !win.isDestroyed()) { try { const { ShareMenu } = require('electron'); new ShareMenu({ filePaths: [f] }).popup({ window: win }); } catch (x) { shell.showItemInFolder(f); } }
    else shell.showItemInFolder(f);
    return { ok: true, path: f };
  } catch (x) { return { ok: false, error: String(x && x.message || x) }; }
});
// ---------- Round 105: a folder per client (B-roll, Assets, Graphics), every font on the Mac, free stock ----------
const CL_SUB = ['B-roll', 'Assets', 'Graphics', 'Finished'], CL_NEED = ['B-roll', 'Assets'], CL_IMG = /\.(png|jpe?g|webp)$/i, CL_PIC = /\.(png|jpe?g|webp|heic|tiff?|arw|cr3|dng|nef)$/i;
function clWalk(dirs, re, skip, max) {
  const out = [], seen = new Set(); const walk = (d, root, n) => { if (n > 6 || out.length >= max || seen.has(d)) return; seen.add(d); let L = []; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; }
    L.forEach((x) => { if (x.name.startsWith('.')) return; const f = path.join(d, x.name); if (x.isDirectory()) { if (!skip || !skip.test(x.name)) walk(f, root, n + 1); } else if (re.test(x.name) && out.length < max) out.push({ path: f, name: x.name, folder: path.relative(path.dirname(root), d) }); }); };
  dirs.map(edSafe).filter(Boolean).forEach((d) => walk(d, d, 0)); return out;
}
const clNewest = (L, k) => L.map((f) => { try { return [f.path, fs.statSync(f.path).mtimeMs]; } catch (x) { return null; } }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, k).map((x) => x[0]);
function clInfo(dir) {
  if (!fs.existsSync(dir)) return { ok: false, away: true, dir }; const n = CL_SUB.map((s) => clWalk([path.join(dir, s)], /\.[a-z0-9]{2,5}$/i, null, 2000)), logo = n[1].filter((f) => CL_IMG.test(f.name) && /logo/i.test(f.name)).sort((a, b) => /png$/i.test(b.name) - /png$/i.test(a.name))[0];
  return { ok: true, dir, broll: n[0].filter((f) => ED_VIDS.test(f.name) || CL_PIC.test(f.name)).length, assets: n[1].length, graphics: n[2].length, finished: n[3].filter((f) => ED_VIDS.test(f.name)).length, last: clNewest(n[3].filter((f) => ED_VIDS.test(f.name)), 3), need: CL_NEED.some((s) => !fs.existsSync(path.join(dir, s))), logo: logo ? logo.path : '' };
}
// makes what's missing; an existing folder with the client's name is used as it is, and nothing in it is touched
ipcMain.handle('cl:make', (e, o) => {
  const root = o.root ? edSafe(o.root) : path.join(HOME, 'Movies', 'Operator clients'); if (!root) return { ok: false, why: 'cloud' };
  if (o.root && !fs.existsSync(root)) return { ok: false, why: 'away' };
  try {
    fs.mkdirSync(root, { recursive: true }); const have = fs.readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name), out = [];
    (o.clients || []).slice(0, 200).forEach((c) => {
      const nm = edClean(c.name, 70).replace(/^[. ]+/, '').trim(); if (!nm) return; const dir = path.join(root, have.find((h) => h.trim().toLowerCase() === nm.toLowerCase() || edClean(h, 70).trim().toLowerCase() === nm.toLowerCase()) || nm);
      CL_NEED.forEach((s) => fs.mkdirSync(path.join(dir, s), { recursive: true }));
      const lg = c.logo && edSafe(c.logo); if (lg && CL_IMG.test(lg) && fs.existsSync(lg) && !lg.startsWith(dir + path.sep)) { const to = path.join(dir, 'Assets', /logo/i.test(path.basename(lg)) ? path.basename(lg) : 'Logo' + path.extname(lg)); if (!fs.existsSync(to)) fs.copyFileSync(lg, to, fs.constants.COPYFILE_EXCL); }
      out.push(Object.assign({ id: c.id }, clInfo(dir)));
    });
    return { ok: true, root, clients: out };
  } catch (x) { return { ok: false, why: String(x.message) }; }
});
ipcMain.handle('cl:info', (e, dirs) => (dirs || []).slice(0, 200).map((d) => { d = edSafe(d); return d ? clInfo(d) : { ok: false }; }));
// older shoot folders that carry the client's name
ipcMain.handle('cl:shoots', (e, o) => {
  const root = edSafe(o && o.root), W = (o.words || []).filter((w) => w.length > 3); if (!root || !W.length) return []; let L = []; try { L = fs.readdirSync(root, { withFileTypes: true }); } catch (x) { return []; }
  return L.filter((x) => x.isDirectory() && !x.name.startsWith('.') && W.some((w) => x.name.toLowerCase().includes(w))).map((x) => path.join(root, x.name)).slice(0, 12);
});
// the clips or pictures in some folders: what Op already knows about first, then the newest. Finished edits aren't B-roll.
ipcMain.handle('cl:files', (e, o) => {
  const pics = o.kind === 'pics', L = clWalk(o.dirs || [], pics ? CL_IMG : o.kind === 'photos' ? CL_PIC : ED_VIDS, pics ? null : /^(Ai editing|AI edits?|Operator edits|Graphics|Assets|Finished|.* - AI edits?)$/i, 6000), q = String(o.query || '').toLowerCase().split(/\s+/).filter(Boolean), folders = {};
  L.forEach((f) => { folders[f.folder] = (folders[f.folder] || 0) + 1; try { f.at = fs.statSync(f.path).mtimeMs; const n = !pics && edMemGet('note|' + edClipKey(f.path)); if (n) f.note = n.text; } catch (x) { f.at = 0; } });
  const hit = q.length ? L.map((f) => { const t = (f.folder + '/' + f.name + ' ' + (f.note || '')).toLowerCase(); return Object.assign(f, { s: q.filter((w) => t.includes(w)).length }); }).filter((f) => f.s) : L;
  return { total: L.length, folders, files: hit.sort((a, b) => (b.s || 0) - (a.s || 0) || !!b.note - !!a.note || b.at - a.at).slice(0, Number(o.limit) || 150).map((f) => ({ file: f.path, folder: f.folder, note: f.note })) };
});
ipcMain.handle('cl:note', (e, o) => { const f = edSafe(o && o.file); try { return !!f && edMemPut('note|' + edClipKey(f), { text: String(o.text || '').slice(0, 300) }); } catch (x) { return false; } });
// a picture becomes an 8 second clip, so it cuts, moves and lands in Premiere like any other shot
async function clStill(f, dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'op-st-')), jpg = path.join(tmp, 'a.jpg');
  try {
    fs.mkdirSync(dir, { recursive: true }); const s = await edRunBin('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', '-Z', '3840', f, '--out', jpg], 60000); if (!fs.existsSync(jpg)) return { ok: false, error: 'couldn’t read that picture ' + s.err.slice(-100) };
    const out = path.join(dir, path.basename(f, path.extname(f)).slice(0, 70) + ' (still).mp4');
    const r = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', '8', '-i', jpg, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '20M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], 180000);
    return r.code === 0 ? { ok: true, path: out, dur: 8 } : { ok: false, error: r.err.split('\n').filter(Boolean).slice(-1)[0] || 'failed' };
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (x) {} }
}
ipcMain.handle('cl:still', (e, o) => { const f = edSafe(o && o.file), d = edSafe(o && o.dir); return f && d && CL_PIC.test(f) && fs.existsSync(f) ? clStill(f, d) : { ok: false, error: 'not a picture' }; });
// graphics Op made: a transparent PNG and its editable SVG, in the client's Graphics folder
ipcMain.handle('cl:gfxSave', (e, o) => {
  const dir = edSafe(o && o.dir); if (!dir || path.basename(dir) !== 'Graphics') return { ok: false, error: 'no Graphics folder' };
  try { fs.mkdirSync(dir, { recursive: true }); const b = edClean(o.name, 60).replace(/^\.+/, '') || 'Graphic'; let n = b, k = 1; while (fs.existsSync(path.join(dir, n + '.png'))) n = b + ' ' + (++k); const f = path.join(dir, n + '.png'); fs.writeFileSync(f, Buffer.from(o.png)); fs.writeFileSync(path.join(dir, n + '.svg'), String(o.svg || '')); return { ok: true, path: f }; } catch (x) { return { ok: false, error: String(x.message) }; }
});
// a version's own Graphics folder: the pieces that edit used
ipcMain.handle('cl:gfxFor', (e, o) => { const d = edSafe(o && o.dir); if (!d || !d.includes('/Ai editing/')) return ''; const g = path.join(d, 'Graphics'); try { fs.mkdirSync(g, { recursive: true }); (o.files || []).map(edSafe).filter((f) => f && CL_IMG.test(f)).forEach((f) => { try { fs.copyFileSync(f, path.join(g, path.basename(f))); } catch (x) {} }); return g; } catch (x) { return ''; } });

// every font installed on this Mac (slow to ask, so kept until a font is added), plus font files in linked folders
let fnP = null;
function fnAll() {
  const sig = [path.join(HOME, 'Library', 'Fonts'), '/Library/Fonts'].map((d) => { try { return fs.statSync(d).mtimeMs + ':' + fs.readdirSync(d).length; } catch (x) { return '0'; } }).join('|'), keep = path.join(DATA_DIR, 'Editor', 'fonts.json');
  if (fnP && fnP.sig === sig) return fnP.p; let old = null; try { old = JSON.parse(fs.readFileSync(keep, 'utf8')); } catch (x) {}
  const p = old && old.sig === sig ? Promise.resolve(old.list) : edRunBin('/usr/sbin/system_profiler', ['SPFontsDataType', '-json'], 90000).then((r) => {
    const list = []; (JSON.parse(r.out).SPFontsDataType || []).forEach((f) => (f.typefaces || []).forEach((t) => { const ps = String(t._name || ''); if (!ps || ps.startsWith('.') || t.enabled === 'no' || f.enabled === 'no') return; const full = String(t.fullname || ps); list.push({ ps, name: full, family: String(t.family || full), demo: /demo|personal use|trial/i.test(ps + full + f._name) || undefined }); }));
    const seen = new Set(), L = list.filter((x) => !seen.has(x.ps) && seen.add(x.ps)); if (L.length) { fs.mkdirSync(path.dirname(keep), { recursive: true }); fs.writeFileSync(keep, JSON.stringify({ sig, list: L })); } else fnP = null; return L;
  }).catch(() => { fnP = null; return []; });
  fnP = { sig, p }; return p;
}
ipcMain.handle('fn:list', async (e, dirs) => (await fnAll()).concat(clWalk(dirs || [], /\.(ttf|otf)$/i, null, 800).map((f) => { const n = f.name.replace(/\.\w+$/, ''); return { ps: n, name: n, family: n, file: f.path, demo: /demo|personal.?use|trial/i.test(n) || undefined }; })));
ipcMain.handle('fn:read', (e, f) => { f = edSafe(f); try { return f && /\.(ttf|otf)$/i.test(f) && fs.statSync(f).size < 2e7 ? new Uint8Array(fs.readFileSync(f)) : null; } catch (x) { return null; } });

// free stock: Pexels (with his free key), Openverse and Wikimedia Commons. Only licences that allow ads and edits.
const stHit = new Map(); let stN = 0;
const ST_KEY = path.join(DATA_DIR, 'pexels.key');
function stKey() { try { return fs.readFileSync(ST_KEY, 'utf8').trim(); } catch (x) { return ''; } }
async function stFetch(url, headers, ms) {
  const dns = require('dns').promises, net = require('net');
  for (let k = 0; k < 6; k++) {
    const u = new URL(url); if (u.protocol !== 'https:' || u.port || net.isIP(u.hostname.replace(/[[\]]/g, '')) || !u.hostname.includes('.')) throw new Error('not a public web address');
    const ips = await dns.lookup(u.hostname, { all: true }); if (!ips.length || ips.some((a) => /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1?$|f[cd]|fe80|::ffff:)/i.test(a.address))) throw new Error('not a public web address');
    const r = await fetch(u.href, { redirect: 'manual', headers: Object.assign({ 'User-Agent': 'Operator (video editor)' }, u.hostname === 'api.pexels.com' ? headers : {}), signal: AbortSignal.timeout(ms || 25000) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), u).href; continue; }
    if (!r.ok) throw new Error('the site said ' + r.status); return r;
  }
  throw new Error('too many redirects');
}
// Round 143: what a public web page says (a link he pastes for the Script writer). Public https pages only (stFetch checks).
ipcMain.handle('web:text', async (e, o) => {
  try {
    let url = String(o && o.url || '').trim().replace(/^http:\/\//i, 'https://'); if (!/^https:\/\/[^\s]+$/i.test(url) || url.length > 2000) return { ok: false, error: 'not a link' };
    const r = await stFetch(url, null, 20000), type = String(r.headers.get('content-type') || ''); if (type && !/text\/html|text\/plain|xhtml/i.test(type)) return { ok: false, error: 'no words to read there' };
    const raw = (await r.text()).slice(0, 1500000);
    const dec = (t) => String(t || '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#x27;/gi, "'").replace(/&#(\d{2,6});/g, (m, n) => { try { return String.fromCodePoint(Number(n)); } catch (x) { return ' '; } });
    const meta = (n) => { const tags = raw.match(/<meta\b[^>]*>/gi) || []; for (const t of tags) { if (!new RegExp('(?:property|name)\\s*=\\s*["\']' + n + '["\']', 'i').test(t)) continue; const c = t.match(/content\s*=\s*"([^"]*)"/i) || t.match(/content\s*=\s*'([^']*)'/i); if (c && c[1].trim()) return dec(c[1]).trim(); } return ''; };
    const title = (meta('og:title') || dec((raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '')).replace(/\s+/g, ' ').trim(), desc = meta('og:description') || meta('description');
    const body = dec(raw.replace(/<(script|style|noscript|svg|nav|footer|header|form)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const text = [title, desc, body].filter(Boolean).join('\n').slice(0, 7000);
    return text.replace(/\s/g, '').length > 40 ? { ok: true, title: title.slice(0, 200), text } : { ok: false, error: 'nothing to read there' };
  } catch (x) { return { ok: false, error: String((x && x.message) || 'could not read it') }; }
});
const stTxt = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
async function stPexels(q, video) {
  const key = stKey(); if (!key) return []; const j = await (await stFetch('https://api.pexels.com/' + (video ? 'videos' : 'v1') + '/search?orientation=portrait&per_page=6&query=' + encodeURIComponent(q), { Authorization: key })).json();
  return video ? (j.videos || []).map((v) => { const F = (v.video_files || []).filter((f) => f.file_type === 'video/mp4' && f.width), big = F.filter((f) => Math.min(f.width, f.height) >= 1080).sort((a, b) => a.width * a.height - b.width * b.height)[0] || F.sort((a, b) => b.width * b.height - a.width * a.height)[0]; return big && { url: big.link, thumb: v.image, title: stTxt((v.url || '').split('/').filter(Boolean).pop().replace(/-\d+$/, '').replace(/-/g, ' ')), w: big.width, h: big.height, dur: v.duration, licence: 'Pexels (free, no credit needed)', by: stTxt(v.user && v.user.name), page: v.url, ext: 'mp4' }; }).filter(Boolean)
    : (j.photos || []).map((p) => ({ url: p.src.original, thumb: p.src.medium, title: stTxt(p.alt) || 'Photo', w: p.width, h: p.height, licence: 'Pexels (free, no credit needed)', by: stTxt(p.photographer), page: p.url, ext: 'jpg' }));
}
async function stOpenverse(q) {
  const j = await (await stFetch('https://api.openverse.org/v1/images/?license=cc0,pdm,by&size=large&page_size=8&mature=false&q=' + encodeURIComponent(q))).json();
  return (j.results || []).filter((p) => /^(jpe?g|png|webp)$/i.test(p.filetype || 'jpg')).map((p) => ({ url: p.url, thumb: p.thumbnail, title: stTxt(p.title), w: p.width, h: p.height, licence: p.license === 'by' ? 'CC BY ' + (p.license_version || '') : p.license === 'cc0' ? 'CC0' : 'Public domain', credit: p.license === 'by' ? stTxt(p.title) + ' by ' + (stTxt(p.creator) || 'unknown') + ', CC BY ' + (p.license_version || '') : '', by: stTxt(p.creator), page: p.foreign_landing_url, ext: (p.filetype || 'jpg').toLowerCase() }));
}
async function stCommons(q) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '10', gsrsearch: 'filetype:video ' + q, prop: 'videoinfo', viprop: 'url|size|mime|extmetadata|derivatives', viurlwidth: '480', viextmetadatafilter: 'LicenseShortName|Artist' });
  let j; for (let k = 0; k < 3; k++) { j = await (await stFetch(u)).json(); if (!j.error) break; await new Promise((r) => setTimeout(r, 1500 * (k + 1))); } if (j.error) throw new Error('Wikimedia is busy');
  return Object.values((j.query && j.query.pages) || {}).map((p) => { const v = (p.videoinfo || [])[0]; if (!v) return null; const M = v.extmetadata || {}, lic = stTxt(M.LicenseShortName && M.LicenseShortName.value), by = stTxt(M.Artist && M.Artist.value), T = stTxt(String(p.title).replace(/^File:|\.\w+$/g, '')); if (!/^(cc0|public domain|pd|cc by \d)/i.test(lic) || Math.min(v.width, v.height) < 700) return null;
    const D = (v.derivatives || []).filter((d) => Math.min(d.width || 0, d.height || 0) >= 1000 && d.src).sort((a, b) => a.width - b.width)[0], url = v.size > 2.5e8 && D ? D.src : v.url; return { url, thumb: v.thumburl, title: T, w: v.width, h: v.height, dur: v.duration, licence: lic, credit: /^cc by/i.test(lic) ? T + ' by ' + (by || 'unknown') + ', ' + lic : '', by, page: v.descriptionurl, ext: (/\.(\w{3,4})(?:\?|$)/.exec(url) || [])[1] || 'webm' }; }).filter(Boolean);
}
ipcMain.handle('st:key', async (e, k) => { if (k === undefined) return { pexels: !!stKey() }; k = String(k).trim(); if (!k) { try { fs.rmSync(ST_KEY, { force: true }); } catch (x) {} return { ok: true, pexels: false }; } if (!/^[\w-]{20,100}$/.test(k)) return { ok: false, error: 'That doesn’t look like a Pexels key.' }; try { await stFetch('https://api.pexels.com/v1/search?per_page=1&query=house', { Authorization: k }); } catch (x) { return { ok: false, error: /401|403/.test(x.message) ? 'Pexels didn’t accept that key.' : 'Couldn’t reach Pexels.' }; } fs.writeFileSync(ST_KEY, k, { mode: 0o600 }); return { ok: true, pexels: true }; });
// the site's own preview, or (when that's down) the picture itself made small
async function stThumb(h) {
  for (const u of [h.thumb, h.video ? '' : h.url]) {
    if (!u) continue; let tmp = '';
    try {
      const r = await stFetch(u, null, 12000); if (Number(r.headers.get('content-length')) > 2.5e7) continue; const b = Buffer.from(await r.arrayBuffer()); if (b.length > 2.5e7) continue;
      tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'op-th-')), 'a'); fs.writeFileSync(tmp, b); const q = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-frames:v', '1', '-vf', 'scale=420:420:force_original_aspect_ratio=decrease', '-q:v', '5', tmp + '.jpg'], 20000);
      if (q.code === 0) return { type: 'image/jpeg', data: fs.readFileSync(tmp + '.jpg').toString('base64') };
    } catch (x) {} finally { if (tmp) try { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); } catch (x) {} }
  }
  return null;
}
ipcMain.handle('st:search', async (e, o) => {
  const q = String(o && o.query || '').trim().slice(0, 100), video = !(o && o.kind === 'photo'); if (!q) return { ok: false, error: 'no words' };
  const R = await Promise.allSettled(video ? [stPexels(q, true), stCommons(q)] : [stPexels(q, false), stOpenverse(q)]), L = [].concat(...R.map((r) => (r.status === 'fulfilled' ? r.value : []))).slice(0, 8), why = R.filter((r) => r.status === 'rejected').map((r) => String(r.reason && r.reason.message)).join('; ');
  const out = await Promise.all(L.map(async (h) => { const id = 's' + (++stN); stHit.set(id, Object.assign({ video }, h)); const img = await stThumb(h); return { id, title: h.title, w: h.w, h: h.h, dur: h.dur, licence: h.licence, img }; }));
  return { ok: true, results: out, error: why || undefined, pexels: !!stKey() };
});
// downloads only something the search above found; big files, web formats and pictures come out as normal clips
ipcMain.handle('st:get', async (e, o) => {
  const h = stHit.get(o && o.id), dir = edSafe(o && o.dir); if (!h || !dir || !edReady()) return { ok: false, error: h ? 'no folder' : 'search first, then use an id from the results' };
  const to = path.join(dir, 'Downloaded'), nm = edClean(h.title, 50).replace(/^\.+/, '').replace(/[^\w .-]+/g, '').trim() || 'Stock', mp4 = /^(mp4|mov|m4v)$/i.test(h.ext); let part = '';
  try {
    fs.mkdirSync(to, { recursive: true }); const st = fs.statfsSync(to); if (st.bavail * st.bsize < 1.5e9) return { ok: false, error: 'the drive is almost full' };
    let base = nm, k = 1; while (fs.readdirSync(to).some((f) => f.startsWith(base + '.') || f.startsWith(base + ' (still)'))) base = nm + ' ' + (++k);
    part = path.join(to, '.' + base + '.part'); const r = await stFetch(h.url, null, 300000); let n = 0; const { Readable, Transform } = require('stream');
    await require('stream/promises').pipeline(Readable.fromWeb(r.body), new Transform({ transform(c, _, cb) { n += c.length; cb(n > 4e8 ? new Error('that file is too big') : null, c); } }), fs.createWriteStream(part));
    const p = await edProbe(part); if (!p.w || !p.h || (h.video && !p.dur)) throw new Error('that download isn’t a usable ' + (h.video ? 'video' : 'picture'));
    let file = path.join(to, base + '.' + (h.video ? 'mp4' : h.ext.replace('jpeg', 'jpg'))), clip;
    if (h.video && !mp4) { const c = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', part, '-t', '90', '-an', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '16M', file], 600000); if (c.code !== 0) throw new Error('couldn’t convert it'); fs.rmSync(part, { force: true }); } else fs.renameSync(part, file); part = '';
    if (!h.video) { const s = await clStill(file, to); if (!s.ok) throw new Error(s.error); clip = s.path; }
    fs.appendFileSync(path.join(to, 'Where these came from.txt'), [path.basename(file), h.licence, h.by && 'by ' + h.by, h.page].filter(Boolean).join(' | ') + '\n');
    return { ok: true, file: clip || file, picture: h.video ? undefined : file, dur: h.video ? p.dur : 8, w: p.w, h: p.h, licence: h.licence, credit: h.credit || '', page: h.page };
  } catch (x) { if (part) try { fs.rmSync(part, { force: true }); } catch (y) {} return { ok: false, error: String(x.message || x).slice(0, 160) }; }
});
// ---------- Round 106: finished videos, finding things to link, storage, and a posting test ----------
// an approved edit is copied into the client's Finished folder (never over something that's there)
ipcMain.handle('cl:finish', (e, o) => {
  const dir = edSafe(o && o.dir), f = edSafe(o && o.file); if (!dir || !f || !f.includes('/Ai editing/') || !fs.existsSync(f)) return { ok: false, error: 'the video isn’t there' };
  if (!fs.existsSync(dir)) return { ok: false, error: 'the client folder isn’t there' };
  try {
    const to = path.join(dir, 'Finished'), ext = path.extname(f), b = edClean(o.name, 70).replace(/^[. ]+/, '').trim() || 'Edit'; fs.mkdirSync(to, { recursive: true });
    let n = b, k = 1; while (fs.existsSync(path.join(to, n + ext))) { if (fs.statSync(path.join(to, n + ext)).size === fs.statSync(f).size) return { ok: true, path: path.join(to, n + ext), had: true }; n = b + ' ' + (++k); }
    const t = path.join(to, '.' + n + '.part'); try { fs.copyFileSync(f, t, fs.constants.COPYFILE_FICLONE); fs.renameSync(t, path.join(to, n + ext)); } catch (x) { try { fs.rmSync(t, { force: true }); } catch (y) {} throw x; }
    return { ok: true, path: path.join(to, n + ext) };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
// ---------- Round 115: clients who post their own videos get them in Google Drive (Drive for desktop syncs the folder) ----------
const CLOUD = path.join(HOME, 'Library', 'CloudStorage');
function drvRoots() { try { return fs.readdirSync(CLOUD).filter((d) => /^GoogleDrive-/.test(d)).map((d) => path.join(CLOUD, d)); } catch (x) { return []; } }
function drvSafe(p) { const f = path.resolve(String(p || '')); return drvRoots().some((r) => f === r || f.startsWith(r + path.sep)) && !/\/\.[^/]/.test(f.slice(CLOUD.length)) ? f : null; }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// his habit: two-month folders ("Nov-Dec", "Dec-Jan"). Use the one that starts with this month, else one that has it, else make "<this>-<next>"
function drvMonth(dir, d) {
  const m = MON[d.getMonth()], n = MON[(d.getMonth() + 1) % 12]; let L = []; try { L = fs.readdirSync(dir).filter((x) => { try { return fs.statSync(path.join(dir, x)).isDirectory(); } catch (y) { return false; } }); } catch (x) {}
  const re = (k) => new RegExp('(^|[^a-z])' + k.toLowerCase(), 'i');
  return L.find((x) => re(m).test(x.split(/[-–\s]/)[0])) || L.find((x) => re(m).test(x)) || (m + '-' + n);
}
ipcMain.handle('cl:driveFind', (e, o) => {
  const roots = drvRoots(); if (!roots.length) return { ok: false, error: 'Google Drive for desktop isn’t on this Mac' };
  const words = String(o && o.client || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^(the|and|llc|inc|corp|co)$/.test(w));
  const hits = [];
  for (const r of roots) {
    const my = path.join(r, 'My Drive'); let L = []; try { L = fs.readdirSync(my); } catch (x) { continue; }
    for (const d of L) {
      const f = path.join(my, d); let st; try { st = fs.statSync(f); } catch (x) { continue; } if (!st.isDirectory()) continue;
      const lo = d.toLowerCase(), sc = words.filter((w) => lo.includes(w)).length; if (!sc) continue;
      let sub = ''; try { sub = fs.readdirSync(f).find((x) => /^videos?$/i.test(x)) || ''; } catch (x) {}
      hits.push({ path: sub ? path.join(f, sub) : f, score: sc * 2 + (sub ? 1 : 0) + (/files/i.test(d) ? 1 : 0) });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  return { ok: true, best: hits[0] ? hits[0].path : '', root: path.join(roots[0], 'My Drive'), all: hits.slice(0, 6).map((h) => h.path) };
});
ipcMain.handle('cl:driveSend', (e, o) => {
  const f = edSafe(o && o.file), dir = drvSafe(o && o.dir);
  if (!f || !fs.existsSync(f)) return { ok: false, error: 'the video isn’t there' };
  if (!dir || !fs.existsSync(dir)) return { ok: false, error: 'that Google Drive folder isn’t there' };
  try {
    const to = path.join(dir, drvMonth(dir, new Date())), ext = path.extname(f), b = edClean(o.name, 70).replace(/^[. ]+/, '').trim() || 'Video'; fs.mkdirSync(to, { recursive: true });
    let n = b, k = 1, out = '';
    while (fs.existsSync(path.join(to, n + ext))) { if (fs.statSync(path.join(to, n + ext)).size === fs.statSync(f).size) { out = path.join(to, n + ext); break; } n = b + ' ' + (++k); }
    if (!out) { out = path.join(to, n + ext); const t = path.join(to, '.' + n + '.part'); try { fs.copyFileSync(f, t); fs.renameSync(t, out); } catch (x) { try { fs.rmSync(t, { force: true }); } catch (y) {} throw x; } }
    const cap = String(o.caption || '').trim(); if (cap) fs.writeFileSync(path.join(to, n + ' caption.txt'), cap + '\n', 'utf8');
    return { ok: true, path: out, folder: to };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
// the Drive link of a synced file or folder (Drive for desktop puts its id on the file once it has uploaded it)
ipcMain.handle('cl:driveLink', (e, o) => {
  const f = drvSafe(o && o.path); if (!f || !fs.existsSync(f)) return { ok: false, error: 'not in Google Drive' };
  try {
    const id = execFileSync('/usr/bin/xattr', ['-p', 'com.google.drivefs.item-id#S', f], { timeout: 4000 }).toString().trim();
    if (!/^[\w-]{10,}$/.test(id)) return { ok: false, error: 'not uploaded yet' };
    return { ok: true, id, url: fs.statSync(f).isDirectory() ? 'https://drive.google.com/drive/folders/' + id : 'https://drive.google.com/file/d/' + id + '/view' };
  } catch (x) { return { ok: false, error: 'not uploaded yet' }; }
});
ipcMain.handle('cl:pickDrive', async (e, o) => {
  const roots = drvRoots(), def = drvSafe(o && o.start) || (roots[0] ? path.join(roots[0], 'My Drive') : HOME);
  const r = await dialog.showOpenDialog(win, { title: 'Their Google Drive folder', defaultPath: def, properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null; const p = r.filePaths[0];
  return drvSafe(p) ? { path: p } : { error: 'Pick a folder inside Google Drive' };
});
// find a folder or file by its name (Spotlight; drives it doesn't cover are looked through a few folders deep), or check a path
ipcMain.handle('cl:find', async (e, o) => {
  const one = (p) => { try { const s = fs.statSync(p); return { path: p, dir: s.isDirectory(), size: s.size }; } catch (x) { return null; } }, bad = (p) => !edSafe(p) || /\/(Library|Ai editing|node_modules)(\/|$)|\.app(\/|$)/.test(p);
  let q = String(o && o.query || '').trim().replace(/^['"]|['"]$/g, '').slice(0, 300); if (!q) return []; if (q.startsWith('~/')) q = path.join(HOME, q.slice(2));
  if (q.startsWith('/')) { const p = edSafe(q), r = p && !bad(p) && one(p); return r ? [r] : []; }
  const r = await edRunBin('/usr/bin/mdfind', ['-name', q], 15000), lo = q.toLowerCase(); let L = String(r.out || '').split('\n').filter((p) => p && path.basename(p).toLowerCase().includes(lo));
  try { for (const v of fs.readdirSync('/Volumes')) { const root = path.join('/Volumes', v); if (fs.lstatSync(root).isSymbolicLink()) continue; let n = 0; const walk = (d, k) => { let E = []; try { E = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; } for (const x of E) { if (n++ > 6000) return; if (x.name.startsWith('.')) continue; const f = path.join(d, x.name); if (x.name.toLowerCase().includes(lo)) L.push(f); if (x.isDirectory() && k < 3) walk(f, k + 1); } }; walk(root, 0); } } catch (x) {}
  const sc = (x) => { const b = path.basename(x.path).toLowerCase(), s = b.replace(/\.\w+$/, ''); return (b === lo || s === lo ? 0 : b.startsWith(lo) ? 2 : 4) + (x.dir ? 0 : 1); };
  return [...new Set(L)].filter((p) => !bad(p)).slice(0, 400).map(one).filter(Boolean).sort((a, b) => sc(a) - sc(b) || a.path.length - b.path.length).slice(0, 8).map((x) => Object.assign(x, { exact: sc(x) < 2 }));
});
// free clips he downloaded himself in Chrome: told by the names those sites give their files
const ST_DL = /^(pexels-|mixkit-|\d{4,}-(uhd|hd|sd)_|\d{3,}-\d{6,}_(tiny|small|medium|large)).*\.(mp4|mov)$/i;
ipcMain.handle('st:mine', () => { const d = path.join(HOME, 'Downloads'); try { return clNewest(fs.readdirSync(d).filter((n) => ST_DL.test(n)).map((n) => ({ path: path.join(d, n) })), 40); } catch (x) { return []; } });
// what the AI edits take up: every "Ai editing" folder, the older versions inside, and what Op remembers about the clips
const duOf = async (d) => { if (!fs.existsSync(d)) return 0; const r = await edRunBin('/usr/bin/du', ['-sk', d], 120000); return (parseInt(r.out, 10) || 0) * 1024; };
function aiRoots() { const L = [path.join(HOME, 'Movies')]; try { fs.readdirSync('/Volumes').forEach((v) => { const p = path.join('/Volumes', v); if (!fs.lstatSync(p).isSymbolicLink()) L.push(p); }); } catch (x) {} return L.map((r) => path.join(r, 'Ai editing')).filter((r) => { try { return fs.lstatSync(r).isDirectory(); } catch (x) { return false; } }); }
function aiSub(d) { try { return fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && !x.name.startsWith('.')).map((x) => path.join(d, x.name)); } catch (x) { return []; } }
// older versions: every vN but the newest of each video, plus the old project's "Older versions" and "Phone previews"
// folders (Round 123); anything in keep (the newest of each video, every version of a video in Review, what's waiting to post) stays
function aiOld(keep) {
  const K = (keep || []).map((k) => path.resolve(String(k))), out = [], kept = (v) => K.some((k) => k === v || k.startsWith(v + path.sep));
  aiRoots().forEach((r) => aiSub(r).filter((c) => path.basename(c) !== 'Finished').forEach((c) => aiSub(c).forEach((dt) => aiSub(dt).forEach((t) => {
    const nm = path.basename(t); if (/^phone previews$/i.test(nm)) { if (!kept(t)) out.push(t); return; }
    const S = aiSub(t), V = S.filter((v) => /^v\d+$/.test(path.basename(v))).sort((a, b) => Number(path.basename(b).slice(1)) - Number(path.basename(a).slice(1)));
    V.slice(1).forEach((v) => { if (!kept(v)) out.push(v); });
    S.filter((v) => /^older versions$/i.test(path.basename(v))).forEach((v) => { if (!kept(v)) out.push(v); });
  }))));
  return out;
}
// leftovers: an edit's temp files, failed tries and tools it downloaded, and the shared cache's temp folder
function aiTemp() {
  const out = []; aiRoots().forEach((r) => aiSub(r).forEach((c) => { const t = path.join(c, '_cache', 'tmp'); if (fs.existsSync(t)) out.push(t); aiSub(c).forEach((dt) => aiSub(dt).forEach((v) => ['tmp', 'tools', 'fails'].forEach((n) => { const t2 = path.join(v, '_work', n); if (fs.existsSync(t2)) out.push(t2); }))); }));
  return out;
}
// what Op remembers about clips: scans (Claude wrote them: a clip's log or its one-line note, these cost the plan) are
// never cleared. Only what the Mac makes again by itself goes: pictures of a clip, transcripts, sharpness checks, file facts.
function memMac(v) { return !!v && typeof v === 'object' && (typeof v.img === 'string' || Array.isArray(v.words) || Array.isArray(v.rows) || (typeof v.file === 'string' && v.size !== undefined && v.dur !== undefined)) && v.log === undefined && v.text === undefined; }
async function memSplit() {
  const o = { scan: { n: 0, bytes: 0 }, mac: { n: 0, bytes: 0 }, files: [] }; let L = [], k = 0; try { L = await fs.promises.readdir(ED_MEM); } catch (x) { return o; }
  for (const f of L) {
    if (!f.endsWith('.json')) continue; const p = path.join(ED_MEM, f); let s, v = null; try { s = await fs.promises.stat(p); v = JSON.parse(await fs.promises.readFile(p, 'utf8')); } catch (x) { continue; }
    if (memMac(v)) { o.mac.n++; o.mac.bytes += s.size; o.files.push(p); } else { o.scan.n++; o.scan.bytes += s.size; }
    if (++k % 150 === 0) await new Promise((r) => setImmediate(r));
  }
  return o;
}
ipcMain.handle('ed:storage', async (e, o) => { const old = aiOld(o && o.keep), R = aiRoots(), [a, b, m] = await Promise.all([Promise.all(R.map(duOf)), Promise.all(old.map(duOf)), memSplit()]), sum = (L) => L.reduce((x, y) => x + y, 0); return { ok: true, edits: sum(a), old: sum(b), oldN: old.length, cache: m.mac.bytes, scans: m.scan.n }; });
// Round 123: one map of everything Op keeps, where it is, and what's safe to clear
// one du pass per folder gives the size of every folder inside it (40 du's at once on an exFAT drive took 2 minutes)
async function duMap(root) { const M = {}; if (!fs.existsSync(root)) return M; const r = await edRunBin('/usr/bin/du', ['-k', root], 600000); String(r.out || '').split('\n').forEach((l) => { const i = l.indexOf('\t'); if (i > 0) M[l.slice(i + 1)] = (parseInt(l.slice(0, i), 10) || 0) * 1024; }); return M; }
let stLast = null;
ipcMain.handle('st:map', async (e, o) => {
  if (o && !o.fresh && stLast && Date.now() - stLast.at < 10 * 60000) return stLast.r;
  const sum = (L) => L.reduce((x, y) => x + y, 0), R = aiRoots(), old = aiOld(o && o.keep), tmp = aiTemp(), caches = [];
  R.forEach((r) => aiSub(r).forEach((c) => { const k = path.join(c, '_cache'); if (fs.existsSync(k)) caches.push(k); }));
  const vols = [...new Set(R.map((r) => path.dirname(r)))], chats = vols.map((v) => path.join(HOME, '.claude', 'projects', v.replace(/[^A-Za-z0-9]/g, '-'))).filter((d) => fs.existsSync(d));
  const tools = [path.join(FX_DIR, 'py'), ED_BIN, ED_MODELS, path.join(HOME, '.cache', 'huggingface')].filter((d) => fs.existsSync(d));
  const oldTools = []; try { fs.readdirSync('/Volumes').forEach((v) => { const t = path.join('/Volumes', v, 'tools'); if (fs.existsSync(path.join(t, 'bin', 'ffmpeg'))) oldTools.push(t); }); } catch (x) {}
  const others = []; for (const d of (o && o.roots || []).map(edSafe).filter(Boolean)) { const look = (x, n) => { aiSub(x).forEach((y) => { const b = path.basename(y); if (/^(ai edits?( folder)?)$/i.test(b)) others.push(y); else if (n < 1 && !/^(Ai editing|Assets|Graphics|Finished|B-roll|All B-roll)$/i.test(b)) look(y, n + 1); }); }; look(d, 0); }
  const D = {}; for (const r of R) Object.assign(D, await duMap(r)); const at = (d) => D[d] || 0;
  const [m, ch, to, ot, oth] = await Promise.all([memSplit(), Promise.all(chats.map(duOf)), Promise.all(tools.map(duOf)), Promise.all(oldTools.map(duOf)), Promise.all(others.map(duOf))]);
  const fins = R.map((r) => path.join(r, 'Finished')).filter((d) => fs.existsSync(d)), fin = sum(fins.map(at)), all = sum(R.map(at)), cache = sum(caches.map((c) => at(c) - at(path.join(c, 'tmp')))), ol = sum(old.map(at)), tm = sum(tmp.map(at));
  const r = { ok: true, at: Date.now(), mem: ED_MEM, scans: m.scan, pics: m.mac, roots: R, all, old: ol, oldN: old.length, temp: tm, tempN: tmp.length, cache, caches, fin, fins, newest: Math.max(0, all - ol - tm - cache - fin),
    chats: { bytes: sum(ch), dirs: chats }, tools: { bytes: sum(to), dirs: tools }, oldTools: oldTools.map((d, i) => ({ dir: d, bytes: ot[i] })), others: others.map((d, i) => ({ dir: d, bytes: oth[i] })) };
  stLast = { at: Date.now(), r }; return r;
});
ipcMain.handle('ed:storageClear', async (e, o) => {
  let n = 0, left = 0; stLast = null;
  if (o && o.what === 'cache') { const m = await memSplit(); m.files.forEach((p) => { try { fs.rmSync(p, { force: true }); n++; } catch (x) { left++; } }); return { ok: true, n, left }; }
  if (o && o.what === 'old') { for (const d of aiOld(o.keep)) { try { await shell.trashItem(d); n++; } catch (x) { left++; } } return { ok: true, n, left }; }
  if (o && o.what === 'temp') { for (const d of aiTemp()) { try { await shell.trashItem(d); n++; } catch (x) { left++; } } return { ok: true, n, left }; }
  return { ok: false };
});
// checks posting end to end without posting: a 2 second clip goes up as a draft (drafts never publish), then it's deleted
ipcMain.handle('zn:test', async (e, o) => {
  if (o && (o.platforms || []).some((x) => isMeta(x.accountId))) return metaTest(o);
  const S = [], step = (t, ok, err) => { S.push({ t, ok: !!ok, err: ok ? '' : String(err || '') }); return !!ok; }, msg = (r) => (r.j && (r.j.error || r.j.message)) || r.status; let f = '', id = '';
  try {
    f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'op-zt-')), 'Operator test.mp4');
    const m = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=1080x1920:r=30', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '2', '-c:v', 'h264_videotoolbox', '-b:v', '1M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', f], 60000);
    if (!step('Make a test clip', m.code === 0, m.err)) return { ok: false, steps: S };
    const p = await znReq('POST', '/v1/media/presign', { filename: 'operator-test.mp4', contentType: 'video/mp4', size: fs.statSync(f).size }), up = p.j && p.j.uploadUrl ? await znPut(p.j.uploadUrl, f, 'video/mp4') : null;
    if (!step('Upload it', up && up.ok, up ? up.status : msg(p))) return { ok: false, steps: S };
    const r = await znReq('POST', '/v1/posts', { content: 'Operator test (draft)', isDraft: true, mediaItems: [{ url: p.j.publicUrl, type: 'video' }], platforms: (o && o.platforms || []).map((x) => ({ platform: x.platform, accountId: x.accountId })) }), post = r.j && (r.j.post || r.j.data); id = post && (post._id || post.id);
    if (!step('Save it as a draft', r.status >= 200 && r.status < 300 && id, msg(r))) return { ok: false, steps: S };
    step('It stayed a draft', post.status === 'draft', post.status);
  } catch (x) { step('Posting', false, x.message); } finally {
    if (id) { const d = await znReq('DELETE', '/v1/posts/' + encodeURIComponent(id)); step('Delete the draft', d.status >= 200 && d.status < 300, msg(d)); }
    if (f) try { fs.rmSync(path.dirname(f), { recursive: true, force: true }); } catch (x) {}
  }
  return { ok: S.every((s) => s.ok), steps: S };
});
// Round 118: Meta's test: a 2 second clip; Facebook keeps it as a draft and deletes it, Instagram uploads it and never publishes
async function metaTest(o) {
  let f = '';
  try {
    f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'op-mt-')), 'Operator test.mp4');
    const m = await edRun(['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=1080x1920:r=30', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '4', '-c:v', 'h264_videotoolbox', '-b:v', '1M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', f], 60000);
    if (m.code !== 0) return { ok: false, steps: [{ t: 'Make a test clip', ok: false, err: String(m.err || '') }] };
    return await metaInit().test({ file: f, accountIds: (o.platforms || []).filter((x) => isMeta(x.accountId)).map((x) => x.accountId) });
  } catch (x) { return { ok: false, steps: [{ t: 'Posting', ok: false, err: String(x.message) }] }; }
  finally { if (f) try { fs.rmSync(path.dirname(f), { recursive: true, force: true }); } catch (x) {} }
}
// ---------- Round 107: the footage library, cards, deleted edits ----------
const FT_OUT = /^(Assets|Graphics|Finished|Ai editing|AI edits?( folder)?|Operator edits|All B-roll)$/i, FT_PROXY = /\/(SUB|THMBNL|AVF_INFO|MISC)\//;
const ftRest = () => new Promise((r) => setImmediate(r));
// every video under a folder, without freezing the app on a slow drive
async function ftWalk(root, max, re) {
  const out = [], walk = async (d, n) => { if (n > 6 || out.length >= max) return; let L = []; try { L = await fs.promises.readdir(d, { withFileTypes: true }); } catch (x) { return; }
    for (const x of L) { if (x.name.startsWith('.') || x.isSymbolicLink() || out.length >= max) continue; const f = path.join(d, x.name); if (x.isDirectory()) { if (!FT_OUT.test(x.name)) await walk(f, n + 1); } else if ((re || ED_VIDS).test(x.name)) out.push(f); } };
  await walk(root, 0); return out;
}
async function ftFacts(L) {
  const o = { n: 0, size: 0, last: 0, first: 0, noted: 0, broll: 0, sorted: 0 }; let k = 0;
  for (const f of L) { try { const s = await fs.promises.stat(f); o.n++; o.size += s.size; if (s.mtimeMs > o.last) o.last = s.mtimeMs; if (!o.first || s.mtimeMs < o.first) o.first = s.mtimeMs; const t = edMemGet('note|' + path.basename(f) + '|' + s.size + '|' + Math.round(s.mtimeMs / 2000)); if (t) { if (edMemGet('deep1|' + path.basename(f) + '|' + s.size + '|' + Math.round(s.mtimeMs / 2000))) o.noted++; if (/^B-roll:/.test(t.text || '')) { o.broll++; if (/\/B-roll\//.test(f)) o.sorted++; } } } catch (x) {} if (++k % 40 === 0) await ftRest(); }
  return o;
}
// Round 123: a footage folder for a shoot doc, picked by hand
ipcMain.handle('ft:pickDir', async () => { const r = await dialog.showOpenDialog(win, { title: 'Pick the footage for this shoot doc', buttonLabel: 'Use this folder', properties: ['openDirectory', 'multiSelections'] }); return r.canceled ? [] : r.filePaths.map(edSafe).filter(Boolean); });
ipcMain.handle('ft:dirs', (e, o) => { const d = edSafe(o && o.root); if (!d || !fs.existsSync(d)) return { ok: false, dirs: [] }; try { return { ok: true, dirs: fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && !x.name.startsWith('.')).map((x) => x.name) }; } catch (x) { return { ok: false, dirs: [] }; } });
ipcMain.handle('ft:sub', (e, o) => { const d = edSafe(o && o.dir); if (!d || !fs.existsSync(d)) return { ok: false }; try { CL_NEED.forEach((s) => fs.mkdirSync(path.join(d, s), { recursive: true })); return Object.assign(clInfo(d), { id: o.id }); } catch (x) { return { ok: false, error: String(x.message) }; } });
ipcMain.handle('ft:lib', async (e, o) => {
  const out = [];
  for (const c of (o && o.clients || []).slice(0, 60)) {
    const d = edSafe(c.dir), r = { id: c.id, dir: c.dir, ok: false, shoots: [] }; out.push(r); if (!d || !fs.existsSync(d)) continue; r.ok = true; let L = []; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { continue; }
    const loose = L.filter((x) => x.isFile() && !x.name.startsWith('.') && ED_VIDS.test(x.name)).map((x) => path.join(d, x.name)); if (loose.length) r.shoots.push(Object.assign({ dir: d, name: '', loose: true }, await ftFacts(loose)));
    for (const x of L) { if (!x.isDirectory() || x.name.startsWith('.') || FT_OUT.test(x.name)) continue; const V = await ftWalk(path.join(d, x.name), 2000); if (V.length) r.shoots.push(Object.assign({ dir: path.join(d, x.name), name: x.name, all: x.name === 'B-roll' }, await ftFacts(V))); }
    r.shoots.sort((a, b) => !!a.all - !!b.all || b.last - a.last);
  }
  return out;
});
ipcMain.handle('ft:files', async (e, o) => {
  const d = edSafe(o && o.dir); if (!d) return []; const L = o.loose ? fs.readdirSync(d).filter((n) => !n.startsWith('.') && ED_VIDS.test(n)).map((n) => path.join(d, n)) : await ftWalk(d, 2000), out = [];
  for (const f of L) { try { const s = await fs.promises.stat(f), t = edMemGet('note|' + edClipKey(f)); out.push({ path: f, name: path.relative(d, f), size: s.size, at: s.mtimeMs, note: t ? t.text : '', deep: !!edMemGet('deep1|' + edClipKey(f)) }); } catch (x) {} }
  return out.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
});
// what's on a card or in a folder, and which of it is already in the client folders (same name and size)
ipcMain.handle('ft:new', async (e, o) => {
  const F = [], root = edSafe(o && o.root), by = {};
  for (const d of (o && o.dirs || []).map(edSafe).filter(Boolean)) for (const f of await ftWalk(d, 5000, DUMP_RE)) { if (FT_PROXY.test(f)) continue; try { const s = await fs.promises.stat(f); F.push({ path: f, name: path.basename(f), size: s.size, at: s.mtimeMs, video: ED_VIDS.test(f) }); } catch (x) {} }
  F.forEach((f) => { (by[f.name.toLowerCase()] = by[f.name.toLowerCase()] || []).push(f); });
  if (root && fs.existsSync(root)) for (const f of await ftWalk(root, 40000, DUMP_RE)) { const W = by[path.basename(f).toLowerCase()]; if (!W) continue; try { const z = (await fs.promises.stat(f)).size; W.forEach((w) => { if (w.size === z && w.path !== f) w.have = f; else if (w.path === f) w.have = f; }); } catch (x) {} }
  return { files: F.sort((a, b) => a.at - b.at) };
});
// the folder for a day: the one that's there, or a new one named the way the others are ("Dec 16" or 2026-12-16)
ipcMain.handle('ft:day', async (e, o) => {
  const d = edSafe(o && o.dir), m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(o && o.day || ''); if (!d || !m) return null; const short = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m[2] - 1] + ' ' + Number(m[3]), at = new Date(+m[1], m[2] - 1, +m[3], 12).getTime();
  let L = []; try { L = fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name); } catch (x) {}
  const iso = L.find((n) => n.includes(o.day)); if (iso) return iso;
  for (const n of L.filter((n) => n.trim().toLowerCase() === short.toLowerCase() || n.toLowerCase().startsWith(short.toLowerCase() + ' '))) { const x = await ftFacts((await ftWalk(path.join(d, n), 40)).slice(0, 40)); if (!x.n || Math.abs(x.last - at) < 60 * 864e5) return n; }
  if (!L.some((n) => /^[A-Z][a-z]{2,8} \d{1,2}$/.test(n.trim()))) return o.day; return L.some((n) => n.trim().toLowerCase() === short.toLowerCase()) ? short + ' ' + m[1] : short;
});
// B-roll into the shoot's own B-roll folder, with the camera's little side files; never over something that's there
ipcMain.handle('ft:sort', (e, o) => {
  const d = edSafe(o && o.dir), root = edSafe(o && o.root), moved = []; if (!d || !root || !d.startsWith(root + path.sep) || !fs.existsSync(d)) return { ok: false, moved };
  const to = path.join(d, 'B-roll'); (o.files || []).forEach((f) => { f = edSafe(f); if (!f || !f.startsWith(d + path.sep) || f.startsWith(to + path.sep) || !ED_VIDS.test(f)) return; try { fs.mkdirSync(to, { recursive: true }); const b = path.basename(f), t = path.join(to, b); if (fs.existsSync(t)) return; fs.renameSync(f, t); moved.push([f, t]); const s = path.basename(b, path.extname(b)) + 'M01.XML', a = path.join(path.dirname(f), s); if (fs.existsSync(a) && !fs.existsSync(path.join(to, s))) fs.renameSync(a, path.join(to, s)); } catch (x) {} });
  return { ok: true, moved };
});
// ---------- Round 121: a copy, checked (files and size on the card vs in the folder); the client's B-roll, all in one place ----------
ipcMain.handle('dump:verify', async (e, o) => {
  const d = edSafe(o && o.dir), src = { n: 0, bytes: 0 }, dst = { n: 0, bytes: 0 }, missing = [];
  for (const f of (o && o.files || []).slice(0, 5000)) {
    const p = edSafe(f.path); let s = null; try { s = p && fs.statSync(p); } catch (x) {}
    const size = s ? s.size : Number(f.size || 0); src.n++; src.bytes += size;
    const ext = path.extname(f.path || ''), nm = path.basename(f.path || '', ext); let got = 0;
    if (d) for (let k = 1; k < 6; k++) { const t = path.join(d, k === 1 ? nm + ext : nm + ' (' + k + ')' + ext); try { const z = fs.statSync(t).size; if (z === size) { got = z; break; } } catch (x) { if (k > 1) break; } }
    if (got) { dst.n++; dst.bytes += got; } else missing.push(path.basename(f.path || ''));
    await ftRest();
  }
  return { ok: !!d, src, dst, missing: missing.slice(0, 50), complete: src.n > 0 && src.n === dst.n && src.bytes === dst.bytes };
});
ipcMain.handle('dump:has', (e, o) => { let n = 0; for (const f of (o && o.paths || []).slice(0, 50)) { const p = edSafe(f); try { if (p && fs.existsSync(p)) n++; } catch (x) {} } return n; });
ipcMain.handle('ed:readText', (e, o) => { const f = edSafe(o && o.file); if (!f || !/\.(srt|json|md|txt)$/i.test(f)) return null; try { if (fs.statSync(f).size > 3e6) return null; return fs.readFileSync(f, 'utf8'); } catch (x) { return null; } });
const FT_TOPICS = [['Van and logo', /\b(van|truck|logo|sign|hoodie|shirt|branded)\b/i], ['Kitchens', /kitchen|cabinet|counter ?top|stove|range hood|fridge|backsplash|island/i], ['Bathrooms', /bath|shower|tub|toilet|vanity|niche/i], ['Basements', /basement/i], ['Outside', /exterior|outside|roof|siding|front of the house|street|driveway|yard|porch|facade/i], ['Crew at work', /worker|crew|\bguys?\b|drill|\bsaw\b|cutting|install|measur|demo|hammer|tape|level|sanding|painting|tiling|grout/i]];
// every clip the scan called B-roll, linked (never moved or copied) into <client>/All B-roll/<what it shows>/<shoot> <clip>
ipcMain.handle('ft:broll', async (e, o) => {
  const d = edSafe(o && o.dir); if (!d || !fs.existsSync(d)) return { ok: false, n: 0 }; const all = path.join(d, 'All B-roll'); let n = 0, made = 0;
  for (const f of await ftWalk(d, 20000)) {
    if (f.startsWith(all + path.sep)) continue; let t = null; try { t = edMemGet('note|' + edClipKey(f)); } catch (x) {} const text = t && t.text || ''; if (!/^B-roll:/.test(text)) continue; n++;
    const topic = (FT_TOPICS.find((x) => x[1].test(text)) || ['Other'])[0], shoot = path.relative(d, path.dirname(f)).split(path.sep).filter((x) => x && x !== 'B-roll').join(' ').replace(/[:/\\]/g, ' ').trim();
    const to = path.join(all, topic, (shoot ? shoot + ' ' : '') + path.basename(f));
    try { if (!fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.symlinkSync(f, to); made++; } } catch (x) {}
    if (n % 40 === 0) await ftRest();
  }
  return { ok: true, n, made, dir: all };
});
// edits that are on the drives but not in the app any more
ipcMain.handle('ft:lost', async (e, o) => {
  const K = new Set((o && o.have || []).map(String)), out = [], sub = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && !x.name.startsWith('.')).map((x) => path.join(d, x.name)); } catch (x) { return []; } };
  for (const r of aiRoots()) for (const c of sub(r)) for (const dt of sub(c)) for (const t of sub(dt)) for (const v of sub(t)) {
    if (!/^v\d+$/.test(path.basename(v)) || K.has(v) || out.length > 200) continue; let L = []; try { L = fs.readdirSync(v).filter((n) => !n.startsWith('.')); } catch (x) { continue; } const j = L.find((n) => / cut list\.json$/.test(n)); if (!j) continue; const b = j.replace(/ cut list\.json$/, ''), mp = L.includes(b + '.mp4') ? b + '.mp4' : L.filter((n) => /\.mp4$/i.test(n)).pop(); if (!mp) continue;
    try { const cut = JSON.parse(fs.readFileSync(path.join(v, j), 'utf8')), p = path.join(v, mp); out.push({ client: path.basename(c), date: path.basename(dt), title: path.basename(t), dir: v, video: p, xml: L.includes(b + '.xml') ? path.join(v, b + '.xml') : '', cut, at: fs.statSync(p).mtimeMs }); } catch (x) {} await ftRest();
  }
  return out.sort((a, b) => a.at - b.at);
});
let edAwake = null;
ipcMain.handle('ed:awake', (e, on) => { if (on && edAwake == null) edAwake = powerSaveBlocker.start('prevent-app-suspension'); if (!on && edAwake != null) { try { powerSaveBlocker.stop(edAwake); } catch (x) {} edAwake = null; } return edAwake != null; });
// ---------- Round 108: Op can do anything on the Mac (a Claude Code run with the shell, files, the web, and his hands) ----------
const OP_HAND = path.join(RES, 'op-hand'), OP_TASKS = {};
// Round 124: an edit's Claude Code session ends with the app. (After a restart the old one kept going on its own, next to the
// one that picked the edit up again: twice the usage, two hands on one video.) Only sessions this app started, with what they started.
function procList() { try { return execFileSync('/bin/ps', ['-Awwo', 'pid=,ppid=,command='], { maxBuffer: 3e7, timeout: 5000 }).toString('utf8').split('\n').map((l) => { const m = l.match(/^\s*(\d+)\s+(\d+)\s+(.*)$/); return m ? { id: Number(m[1]), up: Number(m[2]), cmd: m[3] } : null; }).filter(Boolean); } catch (x) { return []; } }
function procEnd(ids, L) {
  const all = [], walk = (id) => { if (!id || id === process.pid || all.includes(id)) return; all.push(id); L.forEach((p) => { if (p.up === id) walk(p.id); }); }; L = L || procList(); ids.forEach(walk);
  all.forEach((id) => { try { process.kill(id, 'SIGTERM'); } catch (x) {} }); return all.length;
}
function opLeft(L, work) { return L.filter((p) => p.id !== process.pid && p.cmd.includes(work + path.sep + 'op-edit-') && /claude/.test(p.cmd) && / -p /.test(p.cmd)).map((p) => p.id); }
function opTaskSys(o) {
  const name = String(o.name || 'him').slice(0, 40), H = '"' + OP_HAND + '"';
  return 'You are Op, working directly on ' + name + '’s Mac for him, through the Operator app. Do the whole job you’re given. Don’t ask questions you can answer yourself: look things up on the Mac. Be quick: use the shell when you can, and the screen only when an app has to be clicked.\n' +
    'The screen and mouse: ' + H + ' shot /tmp/op-shot.png, then Read the picture (its pixels are the coordinates to click). ' + H + ' click X Y (add 2 for a double click, right for a right click), ' + H + ' move X Y, ' + H + ' drag X1 Y1 X2 Y2, ' + H + ' type "text", ' + H + ' key cmd+s (or return, esc, tab, up…), ' + H + ' scroll X Y DY. After a click or typing, take a new shot to check it worked.\n' +
    'Open apps, files and websites with `open`; AppleScript (`osascript`) works too. External drives are under /Volumes.\n' +
    'Never use rm or sudo. To delete something, move it to the Trash with /usr/bin/trash.\n' +
    'Before you delete or trash anything, send a message or an email, post or schedule anything, buy or pay for anything, or change a password or an account: stop there, do nothing more, and end your answer with one line: ASK: <what you’re about to do, in plain words>. You’ll be told yes or no.\n' +
    'When you’re done, answer in one to three short, plain sentences: what you did, and where things are. No headings, no lists unless they help.';
}
// Round 124: what a run used, in tokens (fresh = sent for the first time, again = re-read from the cache, out = written)
function ccTok(j) {
  const o = { fresh: 0, again: 0, out: 0 }, M = j && j.modelUsage, L = M && Object.keys(M).length ? Object.values(M).map((m) => [(m.inputTokens || 0) + (m.cacheCreationInputTokens || 0), m.cacheReadInputTokens || 0, m.outputTokens || 0]) : j && j.usage ? [[(j.usage.input_tokens || 0) + (j.usage.cache_creation_input_tokens || 0), j.usage.cache_read_input_tokens || 0, j.usage.output_tokens || 0]] : [];
  L.forEach((x) => { o.fresh += x[0]; o.again += x[1]; o.out += x[2]; }); return o;
}
// his Claude plan: what's used now and this week. Claude Code answers /usage by itself (no tokens, nothing kept)
function ccUsageParse(t) {
  const L = []; String(t || '').split('\n').forEach((l) => { const m = l.trim().match(/^Current (session|week)(?: \(([^)]+)\))?: (\d+(?:\.\d+)?)% used(.*)$/i); if (!m) return; const r = m[4].match(/resets ([^(·]+)/i); L.push({ k: m[1].toLowerCase(), name: m[2] || '', pct: Number(m[3]), reset: r ? r[1].trim() : '' }); });
  return L;
}
let ccUse = null, ccUseP = null;
ipcMain.handle('cc:usage', (e, o) => {
  if (ccUse && Date.now() - ccUse.at < (o && o.fresh ? 20000 : 5 * 60000)) return ccUse; if (ccUseP) return ccUseP;
  ccUseP = new Promise((res) => {
    const bin = ccFind(); if (!bin) return res({ ok: false, error: 'Claude Code isn’t installed on this Mac.' });
    const work = path.join(app.getPath('userData'), 'Op-work'); try { fs.mkdirSync(work, { recursive: true }); } catch (x) {}
    const p = spawn(bin, ['-p', '/usage', '--output-format', 'json', '--no-session-persistence', '--strict-mcp-config', '--max-turns', '1'], { cwd: work, env: Object.assign({}, process.env, { PATH: ccEnvPath() }), stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '', t = setTimeout(() => { try { p.kill('SIGKILL'); } catch (x) {} }, 45000);
    p.stdout.on('data', (d) => { out += d; }); p.on('error', () => { clearTimeout(t); res({ ok: false, error: 'Couldn’t ask Claude Code.' }); });
    p.on('close', () => { clearTimeout(t); let txt = ''; try { txt = String(JSON.parse(out).result || ''); } catch (x) {} const L = ccUsageParse(txt); if (L.length) { ccUse = { ok: true, at: Date.now(), L }; res(ccUse); } else res({ ok: false, error: 'Claude Code didn’t say.' }); });
  }).finally(() => { ccUseP = null; });
  return ccUseP;
});
function opTaskLabel(b) {
  const x = b.input || {}, c = String(x.command || '');
  if (b.name === 'Bash') {
    if (c.indexOf(OP_HAND) >= 0) { const m = c.split(OP_HAND + '"')[1] || ''; const k = (m.trim().split(/\s+/)[0] || ''); return { shot: 'Looking at the screen', click: 'Clicking', type: 'Typing', key: 'Pressing a key', scroll: 'Scrolling', drag: 'Dragging', move: 'Moving the mouse' }[k] || 'Using the screen'; }
    return String(x.description || c).replace(/\s+/g, ' ').slice(0, 120);
  }
  if (b.name === 'Read') return 'Reading ' + path.basename(String(x.file_path || ''));
  if (b.name === 'Write' || b.name === 'Edit') return 'Writing ' + path.basename(String(x.file_path || ''));
  if (b.name === 'Glob' || b.name === 'Grep') return 'Looking for ' + String(x.pattern || '').slice(0, 60);
  if (b.name === 'WebSearch') return 'Searching the web: ' + String(x.query || '').slice(0, 80);
  if (b.name === 'WebFetch') return 'Reading ' + String(x.url || '').replace(/^https?:\/\//, '').slice(0, 60);
  return b.name;
}
ipcMain.handle('op:task', (e, o) => new Promise((res) => {
  o = o || {}; const bin = ccFind(); if (!bin) return res({ ok: false, error: 'Claude Code isn’t installed on this Mac.' });
  const id = String(o.id || Date.now()), work = path.join(app.getPath('userData'), 'Op-work'); try { fs.mkdirSync(work, { recursive: true }); } catch (x) {}
  const sf = path.join(work, o.sys ? 'op-edit-' + id.replace(/[^\w-]/g, '') + '.txt' : 'op-task.txt'); fs.writeFileSync(sf, (o.sys ? String(o.sys) : opTaskSys(o)) + CC_SOCIAL_SAY);
  const args = ['-p', '--output-format', 'stream-json', '--verbose', '--model', ccModel(o.model || 'sonnet'), '--append-system-prompt-file', sf, '--allowedTools', o.tools ? String(o.tools) : 'Bash,Read,Write,Edit,Glob,Grep,WebSearch,WebFetch', '--disallowedTools', 'Bash(rm:*),Bash(sudo:*),Bash(rm -rf:*),' + CC_NO_SOCIAL, '--add-dir', HOME, '--add-dir', '/Volumes', '--strict-mcp-config', '--max-turns', String(o.turns || 120)];
  if (o.resume) args.push('--resume', String(o.resume));
  const pre = (id.match(/^(ed-.+-)\d+$/) || [])[1], twin = pre ? Object.keys(OP_TASKS).filter((k) => k !== id && k.startsWith(pre)) : []; if (twin.length) procEnd(twin.map((k) => OP_TASKS[k].pid));   // (the page was reloaded in the middle of this video's edit)
  let buf = '', err = '', session = o.resume || '', last = '', done = false;
  const send = (x) => { try { e.sender.send('op:taskStep', Object.assign({ id }, x)); } catch (y) {} };
  const cwd = o.cwd && fs.existsSync(String(o.cwd)) ? String(o.cwd) : work;
  const fx = o.fx ? { OP_PY: FX_PY, PYTHONPATH: FX_ENG, OP_FX: FX_ENG, OP_FFMPEG: ED_BIN, PATH: path.join(FX_ENG, 'bin') + ':' + ccEnvPath(), PYTHONWARNINGS: 'ignore' } : {};
  // (Round 125: an edit runs a notch below everything else, so the Mac, Finder and video playback stay smooth while Op works)
  const lo = o.fx && fs.existsSync('/usr/bin/nice');
  const p = spawn(lo ? '/usr/bin/nice' : bin, lo ? ['-n', '5', bin].concat(args) : args, { cwd, env: Object.assign({}, process.env, { PATH: ccEnvPath(), BASH_DEFAULT_TIMEOUT_MS: '1200000', BASH_MAX_TIMEOUT_MS: '3600000', OP_ED: OP_ED_BIN, OP_ED_PORT: String(OP_ED.port || ''), OP_ED_TOKEN: OP_ED.token }, fx, o.env || {}), stdio: ['pipe', 'pipe', 'pipe'] }); OP_TASKS[id] = p;
  const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch (x) {} }, Math.min(Number(o.timeout) || 2700000, 4 * 3600000));
  const line = (l) => {
    let j = null; try { j = JSON.parse(l); } catch (x) { return; }
    if (j.session_id) session = j.session_id;
    if (j.type === 'assistant' && j.message) (j.message.content || []).forEach((b) => { if (b.type === 'tool_use') send({ step: opTaskLabel(b) }); else if (b.type === 'text' && b.text && b.text.trim()) { last = b.text.trim(); send({ say: last.slice(0, 400) }); } });
    if (j.type === 'result') { done = true; const txt = String(j.result || last || '').trim(), m = txt.match(/(?:^|\n)\s*ASK:\s*([^\n]+)\s*$/); const bad = !!j.is_error && !m; res({ ok: (j.subtype === 'success' && !bad) || !!m, text: bad ? '' : (m ? txt.slice(0, m.index).trim() : txt), ask: m ? m[1].trim() : '', session, cost: j.total_cost_usd || 0, tok: ccTok(j), error: bad ? (txt || 'Claude had a problem').slice(0, 400) : (j.subtype === 'success' ? '' : String(j.subtype || 'stopped')) }); }
  };
  p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (l) line(l); } });
  p.stderr.on('data', (d) => { err += d; if (err.length > 8000) err = err.slice(-8000); });
  p.on('error', (x) => { if (!done) { done = true; clearTimeout(t); delete OP_TASKS[id]; res({ ok: false, error: String(x && x.message || x) }); } });
  p.on('close', (code) => { clearTimeout(t); delete OP_TASKS[id]; if (buf.trim()) line(buf.trim()); if (!done) { done = true; res({ ok: false, stopped: code === null, error: (err || last || 'Claude Code stopped (code ' + code + ')').trim().slice(-400), session }); } });
  p.stdin.end(String(o.task || ''));
}));
// ---------- Round 111: the old engine (opfx). The editor writes a Python script per version on an effects library, renders it,
// looks at it and listens to it, the way the AI Editing project did. Python + numpy/OpenCV/Pillow/faster-whisper live in
// Editor/py (installed once); the engine is copied from the app to Editor/engine on every start.
const FX_DIR = path.join(DATA_DIR, 'Editor'), FX_ENG = path.join(FX_DIR, 'engine'), FX_PY = path.join(FX_DIR, 'py', 'bin', 'python');
function fxSync() {
  const src = app.isPackaged ? path.join(RES, 'engine') : path.join(__dirname, 'engine'); if (!fs.existsSync(src)) return;
  try { fs.mkdirSync(FX_DIR, { recursive: true }); fs.rmSync(FX_ENG, { recursive: true, force: true }); fs.cpSync(src, FX_ENG, { recursive: true }); fs.chmodSync(path.join(FX_ENG, 'bin', 'opfx'), 0o755); } catch (x) { log('fx sync: ' + x.message); }
}
fxSync();
function fxReady() { return fs.existsSync(FX_PY) && fs.existsSync(path.join(FX_ENG, 'opfx', 'eng.py')); }
let fxBusy = null;
ipcMain.handle('fx:status', () => ({ ready: fxReady(), engine: FX_ENG, py: FX_PY, busy: !!fxBusy }));
ipcMain.handle('fx:setup', () => {
  if (fxReady()) return { ok: true };
  if (!fxBusy) fxBusy = (async () => {
    const venv = path.dirname(path.dirname(FX_PY)); let r = await edRunBin('/usr/bin/python3', ['-m', 'venv', venv], 300000);
    if (r.code !== 0) return { ok: false, error: 'python: ' + String(r.err).slice(-300) };
    r = await edRunBin(FX_PY, ['-m', 'pip', 'install', '-q', '--upgrade', 'pip'], 600000);
    r = await edRunBin(FX_PY, ['-m', 'pip', 'install', '-q', 'numpy', 'opencv-python-headless', 'pillow', 'faster-whisper'], 1800000);
    if (r.code !== 0) return { ok: false, error: 'pip: ' + String(r.err).slice(-300) };
    r = await edRunBin(FX_PY, ['-c', 'import numpy, cv2, PIL, faster_whisper'], 120000);
    return r.code === 0 ? { ok: true } : { ok: false, error: String(r.err).slice(-300) };
  })().finally(() => { fxBusy = null; });
  return fxBusy;
});
// ---------- Round 109: the editor as a Claude Code session ----------
// A Claude Code run calls the editor's tools (contact sheets, transcripts, beats, render, finish) through `op-ed`, a tiny
// script that posts to this server on 127.0.0.1 only, with a secret. The page does the work (it has the job); pictures
// come back as files that Claude reads. What a clip shows is analysed once and kept (cl:deep), by name, size and date.
const OP_ED = { port: 0, token: require('crypto').randomBytes(18).toString('hex') }, OP_ED_BIN = path.join(app.getPath('userData'), 'Op-work', 'op-ed');
try {
  fs.mkdirSync(path.dirname(OP_ED_BIN), { recursive: true });
  fs.writeFileSync(OP_ED_BIN, '#!/usr/bin/perl\n# op-ed TOOL \'{json}\'   (or @file.json)\nuse strict; my ($t, $a) = @ARGV; $t //= "help"; $a //= "{}";\n' +
    'if ($a =~ /^@(.+)$/) { open(my $f, "<", $1) or die "can\'t read $1\\n"; local $/; $a = <$f>; }\n' +
    'if ($a !~ /^\\s*[\\{\\[]/) { $a =~ s/\\\\/\\\\\\\\/g; $a =~ s/"/\\\\"/g; $a =~ s/\\r?\\n/\\\\n/g; $a = "{\\"text\\":\\"$a\\"}"; }\n' +
    'my $j = $ENV{OP_JOB} // ""; $t =~ s/[^\\w-]//g; $j =~ s/[^\\w-]//g;\n' +
    'my $b = "{\\"tool\\":\\"$t\\",\\"job\\":\\"$j\\",\\"args\\":$a}";\n' +
    'open(my $c, "-|", "/usr/bin/curl", "-s", "--max-time", "3600", "-X", "POST", "-H", "Content-Type: application/json", "--data-binary", $b, "http://127.0.0.1:$ENV{OP_ED_PORT}/ed?t=$ENV{OP_ED_TOKEN}") or die "no curl\\n";\n' +
    'print while <$c>; close $c; print "\\n";\n');
  fs.chmodSync(OP_ED_BIN, 0o755);
} catch (x) {}
const OP_ED_PICS = path.join(app.getPath('userData'), 'Op-work', 'pictures');
const edBridge = require('http').createServer((req, res) => {
  const end = (code, t) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(String(t)); };
  const ra = String(req.socket.remoteAddress || '');
  if (!/^(::ffff:)?127\.0\.0\.1$|^::1$/.test(ra)) return end(403, 'no');
  let u = null; try { u = new URL(req.url, 'http://x'); } catch (x) { return end(400, 'bad'); }
  if (u.pathname !== '/ed' || u.searchParams.get('t') !== OP_ED.token || req.method !== 'POST') return end(403, 'no');
  let body = ''; req.on('data', (d) => { body += d; if (body.length > 4e6) req.destroy(); });
  req.on('end', async () => {
    let q = null; try { q = JSON.parse(body); } catch (x) { return end(200, 'That wasn’t valid JSON. Use: op-ed TOOL \'{"key":"value"}\''); }
    if (!win || win.isDestroyed()) return end(200, 'The app window is closed.');
    try {
      // Round 112: a delivered version carries the clips its render used (the engine writes them next to the video)
      if (q && q.tool === 'deliver' && q.args && q.args.video && !q.args.clips) { try { const v = String(q.args.video), sc = path.join(path.dirname(v), '_' + path.basename(v).replace(/\.[^.]+$/, '') + '.json'); const J = JSON.parse(fs.readFileSync(sc, 'utf8')); if (Array.isArray(J.clips)) q.args.clips = J.clips.slice(0, 400); } catch (x) {} }
      const r = await win.webContents.executeJavaScript('(typeof r109Tool === "function" ? r109Tool(' + JSON.stringify(q) + ') : Promise.resolve({text:"The editor isn’t loaded."}))', true);
      let t = String(r && r.text || '');
      if (r && r.imgs && r.imgs.length) { fs.mkdirSync(OP_ED_PICS, { recursive: true }); r.imgs.slice(0, 8).forEach((b, i) => { const f = path.join(OP_ED_PICS, Date.now() + '-' + i + '.jpg'); fs.writeFileSync(f, Buffer.from(b, 'base64')); t += '\nPicture: ' + f + '  (Read it to see it)'; }); }
      end(200, t || 'Done.');
    } catch (x) { end(200, 'Error: ' + String(x && x.message || x).slice(0, 300)); }
  });
});
edBridge.listen(0, '127.0.0.1', () => { OP_ED.port = edBridge.address().port; });
// pictures older than a day go
setInterval(() => { try { for (const n of fs.readdirSync(OP_ED_PICS)) { const f = path.join(OP_ED_PICS, n); if (Date.now() - fs.statSync(f).mtimeMs > 86400000) fs.unlinkSync(f); } } catch (x) {} }, 3600000);
ipcMain.handle('cl:deep', (e, o) => { const f = edSafe(o && o.file); if (!f) return null; try { const k = 'deep1|' + edClipKey(f); if (o.log) return edMemPut(k, { log: o.log, at: Date.now() }); return edMemGet(k); } catch (x) { return null; } });
// Round 116: is the internet there? (any answer from Anthropic's API counts; no answer in 6 s = no)
ipcMain.handle('net:up', () => new Promise((res) => {
  let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
  try { const rq = require('https').request({ host: 'api.anthropic.com', path: '/', method: 'HEAD', timeout: 6000 }, (r) => { r.resume(); fin(true); }); rq.on('timeout', () => { rq.destroy(); fin(false); }); rq.on('error', () => fin(false)); rq.end(); } catch (x) { fin(false); }
}));
ipcMain.handle('op:taskStopJob', (e, pre) => { pre = String(pre || ''); if (!/^ed-.+-$/.test(pre)) return 0; let n = 0; Object.keys(OP_TASKS).forEach((id) => { if (id.indexOf(pre) === 0) { try { OP_TASKS[id].kill('SIGTERM'); n++; } catch (x) {} } }); return n; });
ipcMain.handle('op:taskStop', (e, id) => { const p = OP_TASKS[String(id)]; if (p) { try { p.kill('SIGTERM'); } catch (x) {} return true; } return false; });
ipcMain.handle('op:hands', async (e, o) => {
  const { systemPreferences } = require('electron'); o = o || {};
  let access = false, scr = 'unknown'; try { access = systemPreferences.isTrustedAccessibilityClient(!!o.prompt); } catch (x) {}
  try { scr = systemPreferences.getMediaAccessStatus('screen'); } catch (x) {}
  if (o.prompt && scr !== 'granted') { try { execFileSync(OP_HAND, ['shot', path.join(os.tmpdir(), 'op-perm.png')], { timeout: 15000 }); } catch (x) {} try { scr = systemPreferences.getMediaAccessStatus('screen'); } catch (x) {} }
  if (o.open) shell.openExternal('x-apple.systempreferences:com.apple.preference.security?' + (o.open === 'screen' ? 'Privacy_ScreenCapture' : 'Privacy_Accessibility'));
  return { access, screen: scr === 'granted', helper: fs.existsSync(OP_HAND), cc: !!ccFind() };
});
// Round 98: Assets — count what a linked folder holds, by kind
const R98_EXT = { sfx: /\.(wav|mp3|aiff?|m4a|flac|ogg|caf)$/i, music: /\.(wav|mp3|aiff?|m4a|flac|ogg|caf)$/i, gfx: /\.(png|jpe?g|svg|psd|ai|gif|webp|mov|mp4|webm|aep|mogrt)$/i, lut: /\.(cube|3dl|look|lut|xmp)$/i, font: /\.(ttf|otf|woff2?|ttc)$/i };
ipcMain.handle('ed:assetScan', (e, o) => {
  const dir = edSafe(o && o.dir), re = R98_EXT[o && o.kind] || R98_EXT.sfx; if (!dir) return { ok: false, n: 0 };
  let n = 0, seen = 0; const sample = [];
  const walk = (d, depth) => { if (seen++ > 20000 || depth > 5) return; let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (x) { return; }
    ents.forEach((x) => { if (x.name.startsWith('.')) return; if (x.isDirectory()) walk(path.join(d, x.name), depth + 1); else if (re.test(x.name)) { n++; if (sample.length < 6) sample.push(x.name); } }); };
  walk(dir, 0);
  return { ok: fs.existsSync(dir), n, sample };
});
ipcMain.handle('ed:sounds', (e, o) => {
  const dirs = (o && o.dirs || []).map(edSafe).filter(Boolean), q = String(o && o.query || '').toLowerCase().split(/\s+/).filter(Boolean), out = [];
  const walk = (d, depth) => { if (out.length > 4000 || depth > 6) return; let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    ents.forEach((x) => { if (x.name.startsWith('.')) return; const f = path.join(d, x.name); if (x.isDirectory()) walk(f, depth + 1); else if (ED_AUD.test(x.name)) out.push(f); }); };
  dirs.forEach((d) => walk(d, 0));
  const score = (f) => { const n = f.toLowerCase(); return q.reduce((s, w) => s + (path.basename(n).includes(w) ? 3 : n.includes(w) ? 1 : 0), 0); };
  const L = q.length ? out.map((f) => ({ f, s: score(f) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.f) : out;
  return { ok: true, total: out.length, files: L.slice(0, Number(o && o.limit) || 40).map((f) => ({ name: path.basename(f), path: f, folder: path.basename(path.dirname(f)) })) };
});
// the full render: cuts (with slow-mo) → one video, then captions on top, the song under it, sound effects on cue
async function edRender2(o) {
  const cuts = (o && o.cuts || []).filter((c) => c && edSafe(c.file) && c.out > c.in).slice(0, 120);
  if (!cuts.length) return { ok: false, error: 'no cuts' };
  const base = await edRender({ cuts: cuts.map((c) => ({ file: c.file, in: c.in, out: c.out, speed: c.speed })), name: (o.name || 'Edit') + ' (cuts)', outDir: o.outDir });
  if (!base.ok) return base;
  const caps = (o.caps || []).filter((c) => c && c.png && c.end > c.start).slice(0, 120), sfx = (o.sfx || []).filter((s) => s && edSafe(s.file) && s.at >= 0).slice(0, 60), mu = o.music && edSafe(o.music.file) ? o.music : null;
  const safe = String(o.name || 'Edit').replace(/[^\w .-]+/g, '').trim().slice(0, 60) || 'Edit', out = path.join(o.outDir, safe + '.mp4');
  if (!caps.length && !sfx.length && !mu) { try { fs.renameSync(base.path, out); } catch (e) { return { ok: true, path: base.path }; } return { ok: true, path: out }; }
  const tmp = path.join(os.tmpdir(), 'op-mix-' + Date.now()); fs.mkdirSync(tmp, { recursive: true });
  const info = await edProbe(base.path), D = info.dur || 0;
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', base.path]; let n = 1; const fc = []; let v = '[0:v]';
  caps.forEach((c, i) => { const pf = path.join(tmp, 'c' + i + '.png'); fs.writeFileSync(pf, Buffer.from(c.png, 'base64')); args.push('-i', pf); const k = n++; fc.push(v + '[' + k + ':v]overlay=0:0:enable=\'between(t,' + (+c.start).toFixed(3) + ',' + (+c.end).toFixed(3) + ')\'[v' + i + ']'); v = '[v' + i + ']'; });
  const amix = ['[0:a]aformat=sample_rates=48000:channel_layouts=stereo[a0]']; const labs = ['[a0]'];
  if (mu) { args.push('-i', mu.file); const k = n++; amix.push('[' + k + ':a]atrim=start=' + Math.max(0, +mu.in || 0) + ',asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=' + (Number(mu.gain_db) || -6) + 'dB' + (D > 2 ? ',afade=t=out:st=' + (D - 1).toFixed(2) + ':d=1' : '') + '[mu]'); labs.push('[mu]'); }
  sfx.forEach((s, i) => { args.push('-i', s.file); const k = n++, ms = Math.round(s.at * 1000); amix.push('[' + k + ':a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=' + ms + '|' + ms + ',volume=' + (Number(s.gain_db) || -4) + 'dB[s' + i + ']'); labs.push('[s' + i + ']'); });
  fc.push(amix.join(';')); fc.push(labs.join('') + 'amix=inputs=' + labs.length + ':normalize=0:duration=first,alimiter=limit=0.95[aout]');
  args.push('-filter_complex', fc.join(';'), '-map', v === '[0:v]' ? '0:v' : v, '-map', '[aout]', '-t', String(D || 600), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out);
  const r = await edRun(args, 900000);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  if (r.code !== 0) return { ok: false, error: 'mixing: ' + r.err.split('\n').filter(Boolean).slice(-2).join(' ') };
  try { fs.unlinkSync(base.path); } catch (e) {}
  return { ok: true, path: out, dur: (await edProbe(out)).dur };
}
ipcMain.handle('ed:render2', (e, o) => edReady() ? edRender2(o) : { ok: false, error: 'no engine' });
// ---------- Round 95.1: alarms to the iPhone (ntfy) go out from here, and say why when they don't ----------
ipcMain.handle('ntfy:send', (e, o) => new Promise((res) => {
  const https = require('https');
  try {
    const u = new URL('https://ntfy.sh/' + encodeURIComponent(String(o.topic || '')));
    if (o.title) u.searchParams.set('title', String(o.title).slice(0, 120)); if (o.priority) u.searchParams.set('priority', String(o.priority)); if (o.tags) u.searchParams.set('tags', String(o.tags));
    const body = Buffer.from(String(o.body || o.title || 'Operator').slice(0, 1000), 'utf8');
    const rq = https.request(u, { method: 'POST', headers: { 'Content-Type': 'text/plain', 'Content-Length': body.length, 'User-Agent': 'Operator' }, timeout: 12000 }, (r) => {
      let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => {
        let msg = ''; try { msg = JSON.parse(t).error || ''; } catch (x) {}
        res({ ok: r.statusCode >= 200 && r.statusCode < 300, status: r.statusCode, error: r.statusCode === 429 ? 'limit' : (msg || (r.statusCode >= 300 ? 'ntfy said ' + r.statusCode : '')) });
      });
    });
    rq.on('timeout', () => { rq.destroy(new Error('timeout')); });
    rq.on('error', (x) => res({ ok: false, status: 0, error: x.code === 'ENOTFOUND' || x.code === 'EAI_AGAIN' ? 'dns' : String(x.message || x) }));
    rq.end(body);
  } catch (x) { res({ ok: false, status: 0, error: String(x.message) }); }
}));
// Zernio: the key is the one you saved in Settings (Social); it never reaches the page
function znKey() { try { return fs.readFileSync(path.join(DATA_DIR, 'zernio.key'), 'utf8').split('\n')[0].trim(); } catch (e) { return ''; } }
function znReq(method, p, body) {
  const https = require('https'), key = znKey();
  if (!key) return Promise.resolve({ status: 401, j: { error: 'no Zernio key saved' } });
  return new Promise((res) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const rq = https.request({ hostname: 'zernio.com', path: '/api' + p, method, headers: Object.assign({ Authorization: 'Bearer ' + key, Accept: 'application/json' }, data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}), timeout: 60000 }, (r) => {
      let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => { let j = null; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 400) }; } res({ status: r.statusCode, j }); });
    });
    rq.on('timeout', () => { rq.destroy(); res({ status: 0, j: { error: 'Zernio took too long' } }); });
    rq.on('error', (e) => res({ status: 0, j: { error: String(e.message) } }));
    if (data) rq.write(data); rq.end();
  });
}
function znPut(url, file, type) {
  const https = require('https'), u = new URL(url), size = fs.statSync(file).size;
  return new Promise((res) => {
    const rq = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: 'PUT', headers: { 'Content-Type': type, 'Content-Length': size }, timeout: 900000 }, (r) => { r.resume(); r.on('end', () => res({ ok: r.statusCode >= 200 && r.statusCode < 300, status: r.statusCode })); });
    rq.on('timeout', () => { rq.destroy(); res({ ok: false, status: 0 }); });
    rq.on('error', (e) => res({ ok: false, status: 0, error: String(e.message) }));
    let sent = 0; const st = fs.createReadStream(file);
    st.on('data', (c) => { sent += c.length; try { win && win.webContents.send('zn:progress', { sent, size }); } catch (e) {} });
    st.pipe(rq);
  });
}
const znAccountsZ = (async () => { const r = await znReq('GET', '/v1/accounts'); return r.status === 200 ? { ok: true, accounts: (r.j && (r.j.accounts || r.j.data)) || [] } : { ok: false, status: r.status, error: (r.j && (r.j.error || r.j.message)) || 'Zernio error' }; });
const znPostZ = (async (o) => {
  try {
    o = o || {};
    const media = [];
    if (o.file) {
      if (!fs.existsSync(o.file)) return { ok: false, error: 'The video file isn’t there anymore.' };
      const ext = path.extname(o.file).toLowerCase(), type = ext === '.mov' ? 'video/quicktime' : 'video/mp4';
      const pr = await znReq('POST', '/v1/media/presign', { filename: path.basename(o.file), contentType: type, size: fs.statSync(o.file).size });
      if (pr.status !== 200 || !pr.j || !pr.j.uploadUrl) return { ok: false, error: 'Upload link: ' + ((pr.j && (pr.j.error || pr.j.message)) || pr.status) };
      const up = await znPut(pr.j.uploadUrl, o.file, type);
      if (!up.ok) return { ok: false, error: 'Upload failed (' + up.status + ')' };
      media.push({ url: pr.j.publicUrl, type: 'video' });
    }
    const body = { content: String(o.content || ''), mediaItems: media, platforms: (o.platforms || []).map((x) => ({ platform: x.platform, accountId: x.accountId })) };
    if (o.title) body.title = String(o.title);
    if (o.publishNow) body.publishNow = true; else { body.scheduledFor = o.scheduledFor; if (o.timezone) body.timezone = o.timezone; }
    const r = await znReq('POST', '/v1/posts', body);
    const post = r.j && (r.j.post || r.j.data);
    if (!(r.status >= 200 && r.status < 300) || !post) return { ok: false, error: (r.j && (r.j.error || r.j.message)) || ('Zernio said ' + r.status) };
    return { ok: true, id: post._id || post.id, status: post.status, platforms: post.platforms || [], results: r.j.platformResults || [] };
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
const znGetZ = (async (id) => { const r = await znReq('GET', '/v1/posts/' + encodeURIComponent(id)); const post = r.j && (r.j.post || r.j.data || r.j); return r.status === 200 ? { ok: true, status: post.status, platforms: post.platforms || [] } : { ok: false, status: r.status }; });
const znDeleteZ = (async (id) => { const r = await znReq('DELETE', '/v1/posts/' + encodeURIComponent(id)); return { ok: r.status >= 200 && r.status < 300, status: r.status, error: r.j && (r.j.error || r.j.message) }; });
// ---------- Round 118: Facebook + Instagram go straight to Meta (Business Manager system user), Zernio only for the rest ----------
let META = null, metaAwake = null;
function metaInit() {
  if (META) return META;
  let mod; try { mod = require(path.join(RES, 'meta.js')); } catch (e) { mod = require('./helpers/meta.js'); }
  META = mod.makeMeta({
    dataDir: DATA_DIR,
    log: (t) => { try { console.log(t); } catch (e) {} },
    onChange: (v) => { try { win && !win.isDestroyed() && win.webContents.send('zn:changed', v); } catch (e) {} },
    onProgress: (p) => { try { win && !win.isDestroyed() && win.webContents.send('zn:progress', p); } catch (e) {} },
    notify: (title, body) => { try { const { Notification } = require('electron'); if (Notification.isSupported()) new Notification({ title, body, silent: false }).show(); } catch (e) {} },
    keepAwake: (on) => { if (on && metaAwake == null) metaAwake = powerSaveBlocker.start('prevent-app-suspension'); if (!on && metaAwake != null) { try { powerSaveBlocker.stop(metaAwake); } catch (e) {} metaAwake = null; } }
  });
  setInterval(() => { META.tick().catch(() => {}); }, 30000);
  setTimeout(() => { META.tick().catch(() => {}); }, 8000);
  try { require('electron').powerMonitor.on('resume', () => setTimeout(() => { META.tick().catch(() => {}); }, 15000)); } catch (e) {}
  return META;
}
app.whenReady().then(() => { try { metaInit(); } catch (e) { console.log('meta init ' + e.message); } });
const isMeta = (id) => /^meta:/.test(String(id || ''));
// the accounts: Meta's Pages + Instagram first, then Zernio's other platforms (Facebook / Instagram never through Zernio)
ipcMain.handle('zn:accounts', async () => {
  const M = metaInit(), hasZ = !!znKey(), [m, z] = await Promise.all([M.hasKey() ? M.accounts() : Promise.resolve({ ok: false, noKey: true }), hasZ ? znAccountsZ() : Promise.resolve({ ok: false, status: 401 })]);
  const accs = [].concat(m.ok ? m.accounts.filter((a) => a.canPost) : [], z.ok ? (z.accounts || []).filter((a) => !/^(facebook|instagram)$/i.test(String(a.platform || ''))).map((a) => Object.assign({}, a, { provider: 'zernio' })) : []);
  const meta = { key: M.hasKey(), ok: !!m.ok, who: m.who || '', error: m.ok ? '' : (m.noKey ? '' : m.error || ''), viewOnly: m.ok ? m.accounts.filter((a) => !a.canPost).map((a) => a.displayName) : [] };
  if (!meta.key && !hasZ) return { ok: false, status: 401, error: 'no posting key', meta };
  if (!m.ok && !z.ok) return { ok: false, status: m.noKey ? 401 : 0, error: meta.error || z.error || 'Couldn’t reach Meta', meta };
  return { ok: true, accounts: accs, meta, zernio: hasZ ? { ok: !!z.ok, error: z.ok ? '' : z.error || '' } : null };
});
ipcMain.handle('zn:post', async (e, o) => {
  try {
    o = o || {};
    const P = o.platforms || [], mp = P.filter((x) => isMeta(x.accountId)), zp = P.filter((x) => !isMeta(x.accountId));
    let at = null;
    if (!o.publishNow && o.scheduledFor) { at = Date.parse(o.scheduledFor); if (!isFinite(at)) return { ok: false, error: 'Pick a day and time' }; }
    let m = null, z = null;
    if (mp.length) { m = await metaInit().post({ file: o.file, caption: o.content, title: o.title, accountIds: mp.map((x) => x.accountId), at }); if (!m.ok) return { ok: false, error: m.error }; }
    if (zp.length) { z = await znPostZ(Object.assign({}, o, { platforms: zp })); if (!z.ok) return m ? Object.assign({}, m, { warn: 'Zernio: ' + z.error }) : z; }
    if (m && z) return { ok: true, id: m.id + '|' + z.id, status: m.status, platforms: m.platforms.concat(z.platforms || []), mac: m.mac || [] };
    return m || z;
  } catch (x) { return { ok: false, error: String(x.message) }; }
});
const stJoin = (a, b) => (a === b ? a : /fail/.test(a + b) ? (/publish/.test(a + b) ? 'partial' : 'failed') : /missed/.test(a + b) ? 'missed' : /publish/.test(a) && /publish/.test(b) ? 'published' : 'scheduled');
ipcMain.handle('zn:get', async (e, id) => {
  id = String(id || ''); if (!/^mt_/.test(id)) return znGetZ(id);
  const [mid, zid] = id.split('|'), m = await metaInit().get(mid); if (!zid) return m;
  const z = await znGetZ(zid); if (!m.ok || !z.ok) return m.ok ? m : z;
  return { ok: true, status: stJoin(m.status, String(z.status || '')), platforms: m.platforms.concat(z.platforms || []) };
});
ipcMain.handle('zn:delete', async (e, id) => {
  id = String(id || ''); if (!/^mt_/.test(id)) return znDeleteZ(id);
  const [mid, zid] = id.split('|'), m = await metaInit().cancel(mid), z = zid ? await znDeleteZ(zid) : { ok: true };
  return { ok: m.ok && z.ok, error: m.error || z.error };
});
ipcMain.handle('mt:key', async (e, t) => metaInit().setToken(t));
ipcMain.handle('mt:get', async (e, p, q) => { try { return await metaInit().read(p, q); } catch (x) { return { ok: false, error: String(x.message) }; } });   // Round 140: read-only, for the Analyst
ipcMain.handle('mt:has', async () => { try { return metaInit().hasKey(); } catch (x) { return false; } });
ipcMain.handle('mt:forget', () => metaInit().forget());
ipcMain.handle('mt:accounts', (e, force) => metaInit().accounts(!!force));
ipcMain.handle('mt:retry', (e, id, at) => metaInit().retry(String(id || '').split('|')[0], at || null));
ipcMain.handle('mt:due', () => metaInit().macDue());
ipcMain.handle('ed:status', () => ({ ready: edReady() }));
ipcMain.handle('ed:get', () => edGet());
ipcMain.handle('ed:pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Pick the folder with the clips', buttonLabel: 'Use these clips', defaultPath: fs.existsSync('/Volumes') ? '/Volumes' : HOME, properties: ['openDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  return { dir: r.filePaths[0], files: edList(r.filePaths[0]) };
});
ipcMain.handle('ed:list', (e, dir) => { try { return { dir, files: edList(dir) }; } catch (x) { return { dir, files: [] }; } });
ipcMain.handle('ed:probe', (e, f) => edReady() ? edProbe(f) : null);
ipcMain.handle('ed:frames', (e, f, times, w) => edReady() ? edFrames(f, times, w) : []);
// ---------- Round 129: a small copy of part of a raw clip where every frame is a keyframe, so Review can scrub it frame by frame.
// (His camera files are 4K 10-bit: the app's player can't step through those.) Copies live in Application Support, 400 MB at most.
const PX_DIR = path.join(DATA_DIR, 'Editor', 'proxy'); const pxBusy = {};
// (flat 10-bit camera footage gets the editor's own look, when the engine has a copy of it at a path ffmpeg can take)
function pxLut() { try { const d = path.join(HOME, 'Library', 'Caches', 'opfx'); const L = fs.readdirSync(d).filter((n) => /\.cube$/.test(n)).map((n) => path.join(d, n)).filter((p) => !/[\s'",:\\\[\];=]/.test(p)).sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs); return L[0] || ''; } catch (e) { return ''; } }
function pxPrune() { try { const L = fs.readdirSync(PX_DIR).map((n) => { const f = path.join(PX_DIR, n), st = fs.statSync(f); return { f, t: st.mtimeMs, s: st.size }; }).sort((x, y) => y.t - x.t); let sum = 0; L.forEach((x) => { sum += x.s; if (sum > 4e8 || /\.part\.mp4$/.test(x.f) && Date.now() - x.t > 6e5) { try { fs.rmSync(x.f, { force: true }); } catch (e) {} } }); } catch (e) {} }
ipcMain.handle('ed:proxy', async (e, o) => {
  const f = edSafe(o && o.file); if (!f || !fs.existsSync(f)) return { ok: false, error: 'That clip isn’t there. Is the drive plugged in?' };
  if (!edReady()) return { ok: false, error: 'The editing engine isn’t set up yet.' };
  const from = Math.max(0, Math.round((Number(o.from) || 0) * 100) / 100), len = Math.min(180, Math.max(2, Math.round(Number(o.len) || 20)));
  let st; try { st = fs.statSync(f); } catch (x) { return { ok: false, error: 'That clip isn’t there.' }; }
  const lut = pxLut(), key = require('crypto').createHash('sha1').update([f, st.size, Math.round(st.mtimeMs), from, len, lut ? 'look' : ''].join('|')).digest('hex').slice(0, 20), out = path.join(PX_DIR, key + '.mp4');
  const info = async () => { try { const p = await edProbe(f); return { dur: p.dur || 0, fps: p.fps || 0 }; } catch (x) { return { dur: 0, fps: 0 }; } };
  try { if (fs.statSync(out).size > 2000) { const now = new Date(); try { fs.utimesSync(out, now, now); } catch (x) {} return Object.assign({ ok: true, path: out, from, len }, await info()); } } catch (x) {}
  if (pxBusy[key]) return pxBusy[key];
  const run = (async () => {
    try { fs.mkdirSync(PX_DIR, { recursive: true }); pxPrune(); if (fs.statfsSync(PX_DIR).bavail * fs.statfsSync(PX_DIR).bsize < 1.5e9) return { ok: false, error: 'This Mac’s disk is almost full.' }; } catch (x) {}
    const tmp = path.join(PX_DIR, key + '.part.mp4'), log = lut && /p10(le|be)/.test((await edRun(['-hide_banner', '-i', f], 20000)).err || ''), tail = ['-vf', 'scale=-2:540' + (log ? ',lut3d=' + lut + ',eq=gamma=1.17:contrast=1.07:saturation=1.16' : ''), '-c:v', 'libx264', '-preset', 'ultrafast', '-g', '1', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', tmp];
    const head = ['-hide_banner', '-loglevel', 'error', '-y'], src = ['-ss', String(from), '-t', String(len), '-i', f];
    let r = await edRun(head.concat(['-hwaccel', 'videotoolbox'], src, tail), 240000), ok = false;
    try { ok = fs.statSync(tmp).size > 2000 && r.code === 0; } catch (x) {}
    if (!ok) { r = await edRun(head.concat(src, tail), 400000); try { ok = fs.statSync(tmp).size > 2000; } catch (x) {} }
    if (!ok) { try { fs.rmSync(tmp, { force: true }); } catch (x) {} return { ok: false, error: 'Couldn’t open that clip.' }; }
    try { fs.renameSync(tmp, out); } catch (x) { return { ok: false, error: String(x.message) }; }
    return Object.assign({ ok: true, path: out, from, len }, await info());
  })();
  pxBusy[key] = run; try { return await run; } finally { delete pxBusy[key]; }
});
// ---------- Round 129: fast edit. The engine scores every second of a raw clip (steady / sharp), makes a quick copy of a version
// with shots replaced, and hears a spoken note. All read-only on the footage; the quick copy goes in the edit's own "Ai editing" folder.
function fxEnv(cache) { return Object.assign({}, process.env, { OP_PY: FX_PY, PYTHONPATH: FX_ENG, OP_FX: FX_ENG, OP_FFMPEG: ED_BIN, PYTHONWARNINGS: 'ignore', OP_FX_CACHE: cache || path.join(FX_DIR, 'cache') }); }
function fxCli(args, cache, ms) {
  return new Promise((res) => {
    if (!fxReady()) return res({ code: -1, out: '', err: 'The editing engine isn’t set up yet.' });
    let out = '', err = '', done = false, p; const c = cache || path.join(FX_DIR, 'cache'); try { fs.mkdirSync(c, { recursive: true }); } catch (x) {}
    try { p = spawn(FX_PY, ['-m', 'opfx.cli'].concat(args), { cwd: os.tmpdir(), env: fxEnv(c), stdio: ['ignore', 'pipe', 'pipe'] }); } catch (x) { return res({ code: -1, out: '', err: String(x.message) }); }
    const t = setTimeout(() => { if (!done) { try { p.kill('SIGKILL'); } catch (x) {} } }, ms || 300000);
    p.stdout.on('data', (d) => { out += d; if (out.length > 4e6) out = out.slice(-4e6); }); p.stderr.on('data', (d) => { err += d; if (err.length > 2e5) err = err.slice(-2e5); });
    p.on('close', (code) => { done = true; clearTimeout(t); res({ code, out, err }); }); p.on('error', (x) => { done = true; clearTimeout(t); res({ code: -1, out: '', err: String(x.message) }); });
  });
}
function fxCache(c) { const d = c ? edSafe(c) : null; return d && /\/Ai editing\//.test(d + '/') ? d : null; }
let scanChain = Promise.resolve();
ipcMain.handle('ed:scan', (e, o) => {
  const clips = (o && o.clips || []).map(edSafe).filter((f) => f && fs.existsSync(f)).slice(0, 4); if (!clips.length) return { ok: true, clips: [] };
  const run = scanChain.then(async () => {
    const r = await fxCli(['scan'].concat(clips), fxCache(o.cache), 240000), L = [];
    String(r.out).split('\n').forEach((l) => { try { const j = JSON.parse(l); if (j && j.clip) L.push(j); } catch (x) {} });
    return L.length ? { ok: true, clips: L } : { ok: false, error: String(r.err).trim().split('\n').pop() || 'Couldn’t look at that clip.' };
  });
  scanChain = run.catch(() => {}); return run;
});
ipcMain.handle('ed:swap', async (e, o) => {
  const meta = edSafe(o && o.meta), out = edSafe(o && o.out);
  if (!meta || !fs.existsSync(meta)) return { ok: false, error: 'That version’s files aren’t there. Is the drive plugged in?' };
  if (!out || !/\/Ai editing\//.test(out) || !/\.mp4$/i.test(out)) return { ok: false, error: 'bad output' };
  const swaps = (o.swaps || []).map((x) => ({ i: Number(x.i), clip: edSafe(x.clip), t: Math.max(0, Number(x.t) || 0) })).filter((x) => x.clip && x.i >= 0 && fs.existsSync(x.clip)).slice(0, 80);
  if (!swaps.length) return { ok: false, error: 'That clip isn’t there.' };
  try { fs.mkdirSync(path.dirname(out), { recursive: true }); const st = fs.statfsSync(path.dirname(out)); if (st.bavail * st.bsize < 1e9) return { ok: false, error: 'The drive is almost full.' }; } catch (x) { return { ok: false, error: String(x.message) }; }
  const r = await fxCli(['swap', meta, out, JSON.stringify(swaps)], fxCache(o.cache), 600000);
  let j = null; String(r.out).split('\n').forEach((l) => { try { const q = JSON.parse(l); if (q && q.ok) j = q; } catch (x) {} });
  if (!j) return { ok: false, error: String(r.err).trim().split('\n').pop() || 'The quick version didn’t render.' };
  // (an earlier quick copy from the same sitting: only ever a "… quick N.mp4" this app made, in the same folder)
  const drop = o.drop ? edSafe(o.drop) : null; if (drop && drop !== out && path.dirname(drop) === path.dirname(out) && / quick( \d+)?\.mp4$/i.test(drop)) { try { fs.rmSync(drop, { force: true }); fs.rmSync(path.join(path.dirname(drop), '_' + path.basename(drop, '.mp4') + '.json'), { force: true }); } catch (x) {} }
  let dur = 0; try { dur = (await edProbe(out)).dur || 0; } catch (x) {}
  return { ok: true, video: out, shots: j.shots, dur };
});
async function edHearDo(o) {
  let b; try { b = Buffer.from(String(o && o.b64 || ''), 'base64'); } catch (x) { b = null; } if (!b || b.length < 800 || b.length > 3e7) return { ok: false, error: 'Nothing was recorded.' };
  const f = path.join(os.tmpdir(), 'op-hear-' + Date.now() + '.webm'), w = f.replace(/\.webm$/, '.wav');
  try {
    fs.writeFileSync(f, b); const c = await edRun(['-hide_banner', '-loglevel', 'error', '-y', '-i', f, '-vn', '-ac', '1', '-ar', '16000', w], 60000); if (!fs.existsSync(w)) return { ok: false, error: 'Couldn’t read the recording.' };
    const code = 'import sys,json\nfrom opfx import tools\nprint(json.dumps(dict(text=" ".join(x[2] for x in tools.transcribe_file(sys.argv[1])))))';
    const r = await new Promise((res) => { let out = '', err = ''; const p = spawn(FX_PY, ['-c', code, w], { cwd: os.tmpdir(), env: fxEnv(), stdio: ['ignore', 'pipe', 'pipe'] }); const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch (x) {} }, 120000); p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('close', () => { clearTimeout(t); res({ out, err }); }); p.on('error', (x) => { clearTimeout(t); res({ out: '', err: String(x.message) }); }); });
    let text = ''; String(r.out).split('\n').forEach((l) => { try { const j = JSON.parse(l); if (j && typeof j.text === 'string') text = j.text; } catch (x) {} });
    return text.trim() ? { ok: true, text: text.trim() } : { ok: false, error: 'I didn’t catch that.' };
  } catch (x) { return { ok: false, error: String(x.message) }; } finally { try { fs.rmSync(f, { force: true }); fs.rmSync(w, { force: true }); } catch (x) {} }
}
ipcMain.handle('ed:hear', (e, o) => edHearDo(o));
// He presses "Move to <client>'s folder" on clips that were filed under another client. A rename on the same drive: nothing is
// copied or deleted, nothing is ever overwritten, and the camera's sidecar file (C0001M01.XML) goes along.
ipcMain.handle('ft:move', (e, o) => {
  const to = edSafe(o && o.to), moved = [], failed = []; if (!to || !fs.existsSync(to) || !fs.statSync(to).isDirectory()) return { ok: false, error: 'That client’s footage folder isn’t there.', moved, failed };
  const from = (o.from || []).map(edSafe).filter(Boolean);
  (o.files || []).slice(0, 200).forEach((f0) => {
    const f = edSafe(f0); if (!f || !ED_VIDS.test(f) || !fs.existsSync(f) || f.startsWith(to + path.sep)) { failed.push(f0); return; }
    try {
      if (fs.statSync(f).dev !== fs.statSync(to).dev) { failed.push(f0); return; }
      const par = path.dirname(f), sub = from.indexOf(par) >= 0 ? '' : path.basename(par), dir = sub ? path.join(to, sub) : to; fs.mkdirSync(dir, { recursive: true });
      const t = path.join(dir, path.basename(f)); if (fs.existsSync(t)) { failed.push(f0); return; }
      fs.renameSync(f, t); moved.push({ from: f, to: t });
      const side = f.replace(/\.[^./]+$/, 'M01.XML'), st = path.join(dir, path.basename(side)); try { if (fs.existsSync(side) && !fs.existsSync(st)) fs.renameSync(side, st); } catch (x) {}
    } catch (x) { failed.push(f0); }
  });
  return { ok: moved.length > 0 || !failed.length, moved, failed, error: failed.length && !moved.length ? 'Couldn’t move them (another drive, or a file with that name is already there).' : '' };
});
ipcMain.handle('ed:render', (e, o) => edReady() ? edRender(o) : { ok: false, error: 'no engine' });
ipcMain.handle('ed:reveal', (e, f) => { try { shell.showItemInFolder(f); return true; } catch (x) { return false; } });
ipcMain.handle('ed:open', (e, f) => { try { shell.openPath(f); return true; } catch (x) { return false; } });
ipcMain.handle('ed:pickFile', async (e, kind) => {
  const filters = kind === 'any' ? [] : kind === 'text' ? [{ name: 'Text', extensions: ['md', 'txt', 'markdown', 'json'] }] : kind === 'audio' ? [{ name: 'Audio', extensions: ['wav', 'mp3', 'aif', 'aiff', 'm4a', 'aac', 'flac'] }] : [{ name: 'Video', extensions: ['mp4', 'mov', 'm4v'] }];
  const r = await dialog.showOpenDialog(win, { title: kind === 'any' ? 'Give Op a file (a song, a sound, a clip, a logo, a reference)' : kind === 'text' ? 'Import editing rules' : kind === 'audio' ? 'Pick the sound' : 'Pick the video', properties: ['openFile'], filters });
  if (r.canceled || !r.filePaths[0]) return null;
  const f = r.filePaths[0];
  if (kind === 'text') { try { return { path: f, text: fs.readFileSync(f, 'utf8').slice(0, 400000) }; } catch (x) { return null; } }
  return { path: f };
});
ipcMain.handle('cv:displays', () => cvDisplays());
ipcMain.handle('cv:open', (e, id) => cvOpen(Number(id)));
ipcMain.handle('cv:close', () => { cvClose(); return true; });
ipcMain.handle('cv:isOpen', () => !!(cvWin && !cvWin.isDestroyed()));
ipcMain.on('cv:push', (e, p) => cvPush(p));
// Round 75: the Command Center here hides the Mac's title bar and menu bar while it's open
// (only undoes what it did: a window you put in full screen yourself stays that way)
let immersed = false, immersedFrom = null;
ipcMain.handle('win:immersive', (e, on) => {
  try {
    if (!win || win.isDestroyed()) return false;
    if (on && !immersed && !win.isFullScreen() && !win.isSimpleFullScreen()) { immersedFrom = { b: win.isMaximized() ? win.getNormalBounds() : win.getBounds(), max: win.isMaximized() }; win.setSimpleFullScreen(true); immersed = true; }
    else if (!on && immersed) {
      win.setSimpleFullScreen(false); immersed = false;
      // (macOS can drop it back on the main display; put it back exactly where it was)
      const f = immersedFrom; immersedFrom = null;
      if (f && f.b) { const put = () => { try { if (win && !win.isDestroyed() && !win.isSimpleFullScreen()) { win.setBounds(f.b); if (f.max) win.maximize(); } } catch (x) {} }; put(); setTimeout(put, 120); setTimeout(put, 450); }
    }
  } catch (x) {}
  return true;
});
// (for the app's own tests: what the menu bar menu shows right now)
global.__opMenu = () => trayMenu().items.map((i) => ({ label: i.label, enabled: i.enabled, sub: i.submenu ? i.submenu.items.map((x) => x.label) : null }));
function trayRefresh() {
  if (!tray) return;
  const s = status || {};
  tray.setTitle(s.label ? ' ' + s.label : '', { fontType: 'monospacedDigit' });
  tray.setToolTip(s.tip || 'Operator');
  tray.setContextMenu(trayMenu());
}
function appMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu', submenu: [{ role: 'about' }, { type: 'separator' }, { label: 'Settings…', accelerator: 'Cmd+,', click: () => { showWin(); run("operatorPage.settings()"); } }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { label: 'Quit Operator', accelerator: 'Cmd+Q', click: () => { quitting = true; app.quit(); } }] },
    { label: 'File', submenu: [{ label: 'Import data…', click: () => importData() }, { label: 'Install update…', click: () => installUpdate() }, { label: 'Export data', click: () => run('operatorPage.exportData()') }, { type: 'separator' }, { role: 'close' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' }
  ]));
}

// ---------------- a page update (a new command-center-2.html) ----------------
async function installUpdate() {
  const r = await dialog.showOpenDialog(win, { title: 'Install an Operator update', buttonLabel: 'Install', properties: ['openFile'], filters: [{ name: 'Operator page', extensions: ['html'] }], defaultPath: path.join(HOME, 'Downloads') });
  if (r.canceled || !r.filePaths[0]) return;
  const f = r.filePaths[0], txt = fs.readFileSync(f, 'utf8');
  if (!/<title>Operator<\/title>/.test(txt) || txt.length < 100000) { dialog.showMessageBox(win, { type: 'warning', message: 'That isn’t an Operator update.' }); return; }
  fs.mkdirSync(path.dirname(PAGE_UPDATE), { recursive: true }); fs.writeFileSync(PAGE_UPDATE, txt);
  win.loadFile(PAGE_UPDATE);
}

// ---------------- your data from an export ----------------
async function importText(text) {
  JSON.parse(text);   // (not a JSON file: stop here)
  await run('operatorPage.importText(' + JSON.stringify(text) + ')');
}
async function importData(file) {
  try {
    if (!file) {
      const r = await dialog.showOpenDialog(win, { title: 'Import Operator data', buttonLabel: 'Import', properties: ['openFile'], filters: [{ name: 'Operator export', extensions: ['json'] }], defaultPath: path.join(HOME, 'Downloads') });
      if (r.canceled || !r.filePaths[0]) return false;
      file = r.filePaths[0];
    }
    await importText(fs.readFileSync(file, 'utf8'));
    showWin(); return true;
  } catch (e) { dialog.showMessageBox(win, { type: 'warning', message: 'That file couldn’t be imported.', detail: String(e.message || e) }); return false; }
}
function latestExport() {
  try {
    const dir = path.join(HOME, 'Downloads');
    const f = fs.readdirSync(dir).filter((n) => /^operator-data.*\.json$/i.test(n)).map((n) => ({ n, t: fs.statSync(path.join(dir, n)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
    return f ? { file: path.join(dir, f.n), at: new Date(f.t) } : null;
  } catch (e) { return null; }
}
async function afterMoveIn(how) {
  // the Chrome version's data came over? (the page has a name, tasks or clients)
  const has = await run("operatorPage.hasData()");
  if (has) { if (how === 'chrome') log('moved in from Chrome'); return; }
  const ex = latestExport();
  const r = await dialog.showMessageBox(win, {
    type: 'question', message: 'Bring your Operator data over?',
    detail: ex ? 'Found an export in Downloads from ' + ex.at.toLocaleString() + '.' : 'In Operator for Chrome: Settings → Connections & data → Export. Then import the file here (File → Import data…).',
    buttons: ex ? ['Import it', 'Choose a file…', 'Start fresh'] : ['Choose a file…', 'Start fresh'], defaultId: 0, cancelId: ex ? 2 : 1
  });
  if (ex && r.response === 0) importData(ex.file);
  else if ((ex && r.response === 1) || (!ex && r.response === 0)) importData();
}


// ---------------- the journal bubble ----------------
// A little round button that floats over everything (drag it where you like). Tap it, write, ⌘↩: it's in your
// journal. ⌥J or the menu bar shows and hides it; where it sits and whether it's out are remembered.
const BUB_FILE = path.join(DATA_DIR, 'bubble.json');
const BUB_SMALL = { w: 64, h: 64 }, BUB_BIG = { w: 340, h: 230 };
let bub = null, bubCfg = { on: true };
try { bubCfg = Object.assign(bubCfg, JSON.parse(fs.readFileSync(BUB_FILE, 'utf8'))); } catch (e) {}
function bubSave() { try { fs.writeFileSync(BUB_FILE, JSON.stringify(bubCfg)); } catch (e) {} }
function bubCreate() {
  if (bub && !bub.isDestroyed()) return bub;
  const { screen } = require('electron'), wa = screen.getPrimaryDisplay().workArea;
  let x = bubCfg.x, y = bubCfg.y;
  const onScreen = x != null && screen.getAllDisplays().some((d) => x >= d.workArea.x - 20 && y >= d.workArea.y - 20 && x <= d.workArea.x + d.workArea.width - 40 && y <= d.workArea.y + d.workArea.height - 40);
  if (!onScreen) { x = wa.x + wa.width - BUB_SMALL.w - 24; y = wa.y + wa.height - BUB_SMALL.h - 24; }
  bub = new BrowserWindow({ x, y, width: BUB_SMALL.w, height: BUB_SMALL.h, frame: false, transparent: true, resizable: false, movable: true, minimizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, hasShadow: false, alwaysOnTop: true, show: false, backgroundColor: '#00000000', acceptFirstMouse: true,
    webPreferences: { preload: path.join(__dirname, 'bubble-preload.js'), contextIsolation: true, nodeIntegration: false } });
  bub.setAlwaysOnTop(true, 'floating');
  try { bub.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch (e) {}
  bub.loadFile(path.join(__dirname, 'bubble.html'));
  bub.once('ready-to-show', () => { if (bubCfg.on) bub.showInactive(); });
  bub.on('moved', () => { const b = bub.getBounds(); bubCfg.x = b.x + b.width - BUB_SMALL.w; bubCfg.y = b.y + b.height - BUB_SMALL.h; bubSave(); });
  bub.on('closed', () => { bub = null; });
  return bub;
}
function bubShow(on) {
  bubCfg.on = on; bubSave();
  if (on) { bubCreate(); if (bub.webContents.isLoading()) return; bub.showInactive(); } else if (bub) bub.hide();
  trayRefresh();
}
function bubToggle() {
  // ⌥J: out and closed → open it to write; open → put it away
  if (!bubCfg.on || !bub || !bub.isVisible()) { bubShow(true); const w = bubCreate(); const go = () => { w.show(); w.focus(); w.webContents.send('bubble:focus'); }; if (w.webContents.isLoading()) w.webContents.once('did-finish-load', go); else go(); }
  else bubShow(false);
}
ipcMain.on('bubble:open', (e, on) => {
  if (!bub) return;
  const b = bub.getBounds(), s = on ? BUB_BIG : BUB_SMALL;
  // (it grows up and to the left, so the corner it sits in stays put)
  bub.setBounds({ x: b.x + b.width - s.w, y: b.y + b.height - s.h, width: s.w, height: s.h });
  if (on) bub.focus();
});
// (Round 69: the dot is moved by hand, not as a window drag area: on a Mac a drag area swallows the click, so tapping
// the bubble did nothing)
ipcMain.on('bubble:moveTo', (e, x, y) => { if (!bub) return; const b = bub.getBounds(); bub.setBounds({ x: Math.round(x), y: Math.round(y), width: b.width, height: b.height }); });
ipcMain.handle('bubble:pos', () => { if (!bub) return null; const b = bub.getBounds(); return [b.x, b.y]; });
ipcMain.on('bubble:moved', () => { if (!bub) return; const b = bub.getBounds(); bubCfg.x = b.x + b.width - BUB_SMALL.w; bubCfg.y = b.y + b.height - BUB_SMALL.h; bubSave(); });
ipcMain.handle('bubble:save', async (e, text) => {
  const ok = await run('operatorPage.addJournal(' + JSON.stringify(String(text || '').slice(0, 20000)) + ')');
  return !!ok;
});
// Round 70: a voice memo recorded in the bubble goes to Journal → Memos (the audio, and what was typed, if anything)
ipcMain.handle('bubble:memo', async (e, m) => {
  m = m || {};
  const b64 = String(m.b64 || ''); if (!b64 || b64.length > 34 * 1024 * 1024) return false;
  const ok = await run('operatorPage.addVoiceMemo ? operatorPage.addVoiceMemo(' + JSON.stringify({ b64, mime: String(m.mime || 'audio/webm').slice(0, 80), dur: Number(m.dur) || 0, text: String(m.text || '').slice(0, 20000) }) + ') : false');
  return !!ok;
});


// ---------------- the talk key, anywhere on the Mac ----------------
// Like a Discord bind: any key (or a mouse side button) you pick in Settings → Op. Hold it to talk, let go to send
// (or tap on, tap off). It works with Operator hidden. With Operator in front the page handles the key itself, so
// it works there even before macOS lets the app see keys everywhere. macOS needs Operator turned on in
// Privacy & Security → Input Monitoring (and Accessibility); when it isn't, the page is told so and says what to do.
let talk = { on: true, key: 'AltRight', mode: 'hold' }, hookOk = false, held = null, hookTried = false, lastHook = 0, hookErr = '';
function uKey(code) {
  let K = null; try { K = require('uiohook-napi').UiohookKey; } catch (e) { return null; }
  if (!code) return null;
  const alias = { AltLeft: 'Alt', ControlLeft: 'Ctrl', ControlRight: 'CtrlRight', ShiftLeft: 'Shift', MetaLeft: 'Meta' };
  let name = alias[code] || code;
  name = name.replace(/^Key([A-Z])$/, '$1').replace(/^Digit(\d)$/, '$1');
  return K && K[name] != null ? K[name] : null;
}
// (the page names buttons from the browser's numbering: Mouse3 is the right button, Mouse4/5 the side buttons; the global
// hook numbers them 2 = right, 3 = middle, 4/5 = side buttons)
function mouseBtn(code) { const m = /^Mouse(\d)$/.exec(code || ''); if (!m) return null; const n = Number(m[1]); return n === 3 ? 2 : n === 2 ? 3 : n; }
function front() { return !!(win && !win.isDestroyed() && win.isVisible() && win.isFocused()); }
// Round 67: the Option key from other apps. On a Mac, Option, Control, Shift and Command don't arrive as key presses but
// as "the modifier keys changed", and if the global hook misses those (or macOS hasn't let it in yet) nothing happens.
// So for those keys there's a second, independent listener: a tiny script that reads which modifier keys are held,
// left and right apart (CGEventSourceFlagsState, about 30 times a second), and reports a change. Either one can start
// talking; the other is ignored while the key is held.
const MOD_MASK = { AltLeft: 0x20, AltRight: 0x40, ControlLeft: 0x01, ControlRight: 0x2000, ShiftLeft: 0x02, ShiftRight: 0x04, MetaLeft: 0x08, MetaRight: 0x10 };
let modProc = null, modTries = 0, modDown = false, lastTalk = 0, lastVia = '';
const MOD_JXA = [
  "ObjC.import('Cocoa'); try { ObjC.import('CoreGraphics'); } catch (e) {}",
  "var last = -1;",
  "while (true) {",
  "  var f = Number($.CGEventSourceFlagsState(1)) & 0x207f;",
  "  if (f !== last) { last = f; console.log('F ' + f); }",
  "  delay(0.03);",
  "}"
].join('\n');
function modStart() {
  if (process.platform !== 'darwin' || modProc || !MOD_MASK[talk.key] || !talk.on) return;
  if (modTries > 5) return;
  modTries++;
  try {
    const { spawn } = require('child_process');
    const p = spawn('/usr/bin/osascript', ['-l', 'JavaScript', '-e', MOD_JXA], { stdio: ['ignore', 'pipe', 'pipe'] });
    modProc = p;
    let buf = '';
    const onData = (d) => {
      buf += String(d); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        const m = /^F (\d+)$/.exec(line); if (!m) continue;
        const mask = MOD_MASK[talk.key]; if (!mask) continue;
        const on = (Number(m[1]) & mask) !== 0;
        if (on && !modDown) { modDown = true; lastTalk = Date.now(); lastVia = 'modifiers'; pressDown(); }
        else if (!on && modDown) { modDown = false; pressUp(); }
      }
    };
    p.stdout.on('data', onData); p.stderr.on('data', onData);
    p.on('exit', (code) => { modProc = null; modDown = false; log('modifier listener stopped', code); if (talk.on && MOD_MASK[talk.key]) setTimeout(modStart, 5000); });
    log('modifier listener on for', talk.key);
  } catch (e) { modProc = null; log('modifier listener failed', String(e && e.message || e)); }
}
function modStop() { if (modProc) { try { modProc.kill(); } catch (e) {} modProc = null; modDown = false; } }
function keyHealth() {
  let need = '';
  if (process.platform === 'darwin') { try { if (!require('electron').systemPreferences.isTrustedAccessibilityClient(false)) need = 'Accessibility'; } catch (e) {} }
  if (!need && hookOk && !lastHook) need = 'ListenEvent';
  return { hooked: hookOk, last: lastHook, now: Date.now(), ok: hookOk && !need ? true : (need ? false : null), need: need || '', err: hookErr, talkAt: lastTalk, via: lastVia, mods: !!modProc };
}
function healthToPage() { run('operatorPage.talkKeyHealth && operatorPage.talkKeyHealth(' + JSON.stringify(keyHealth()) + ')'); }
function pressDown() { if (held) return; held = { other: false, at: Date.now() }; if (talk.mode === 'hold' && talk.on && !front()) run('operatorPage.talkDown ? operatorPage.talkDown() : operatorPage.talkToggle()'); }
function pressUp() { const h = held; held = null; if (!h || !talk.on || front()) return; if (talk.mode === 'hold') run('operatorPage.talkUp ? operatorPage.talkUp() : null'); else if (!h.other) run('operatorPage.talkToggle()'); }
function hookStart() {
  if (hookOk) return;
  try {
    if (process.platform === 'darwin') {
      const { systemPreferences } = require('electron');
      if (!systemPreferences.isTrustedAccessibilityClient(false)) {
        if (!hookTried) { hookTried = true; systemPreferences.isTrustedAccessibilityClient(true); }
        healthToPage(); setTimeout(hookStart, 10000); return;
      }
    } else if (!process.env.OP_KEY_HOOK) return;
    const { uIOhook } = require('uiohook-napi');
    uIOhook.on('keydown', (e) => { lastHook = Date.now(); const k = uKey(talk.key); if (k != null && e.keycode === k) { lastTalk = Date.now(); lastVia = 'hook'; pressDown(); } else if (held) held.other = true; });
    uIOhook.on('keyup', (e) => { lastHook = Date.now(); const k = uKey(talk.key); if (k != null && e.keycode === k) pressUp(); });
    uIOhook.on('mousedown', (e) => { lastHook = Date.now(); if (mouseBtn(talk.key) === e.button) pressDown(); else if (held) held.other = true; });
    uIOhook.on('mouseup', (e) => { lastHook = Date.now(); if (mouseBtn(talk.key) === e.button) pressUp(); });
    uIOhook.start(); hookOk = true;
    run('window.__opGlobalKey = true');
    log('talk key hooked');
    setTimeout(healthToPage, 15000);
  } catch (e) { hookErr = String(e && e.message || e); log('talk key hook failed', hookErr); healthToPage(); }
}
ipcMain.on('op:talkPrefs', (e, p) => { talk.on = p.on !== false; if (p.key) talk.key = String(p.key); talk.mode = p.mode === 'tap' ? 'tap' : 'hold'; if (talk.on) { hookStart(); modTries = 0; modStart(); } if (!talk.on || !MOD_MASK[talk.key]) modStop(); healthToPage(); });
ipcMain.handle('op:talkHealth', () => keyHealth());
function openPane(which) {
  const pane = which === 'Accessibility' ? 'Privacy_Accessibility' : 'Privacy_ListenEvent';
  // (newer macOS names the pane differently; the old link still works on most versions, so try it first)
  return shell.openExternal('x-apple.systempreferences:com.apple.preference.security?' + pane)
    .catch(() => shell.openExternal('x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension?' + pane))
    .catch(() => null);
}
ipcMain.on('op:openPrivacy', (e, which) => { openPane(which); });
// Round 62: "Check" does something you can see. It asks macOS to list Operator under Accessibility (macOS shows its own
// prompt the first time), starts listening for the key if it wasn't, opens the setting still missing, and reports back.
// macOS only lets an app see keys from other apps after the app restarts, so the page then offers a restart.
// Round 69: a switch that shows on in System Settings but belongs to an older copy of Operator (another signature) does
// nothing, and turning it off and on doesn't help. So when macOS says Operator isn't allowed, Check clears Operator's old
// entries first (tccutil reset, only Operator's own) and asks again: a fresh switch appears, off, ready to turn on.
const BUNDLE_ID = 'com.local.operator';
let lastCheck = 0;
function tccReset(service) {
  return new Promise((res) => { try { require('child_process').execFile('/usr/bin/tccutil', ['reset', service, BUNDLE_ID], (err) => { log('tcc reset', service, err ? String(err.message || err) : 'ok'); res(!err); }); } catch (e) { res(false); } });
}
ipcMain.handle('op:talkCheck', async () => {
  let trusted = true, reset = '';
  if (process.platform === 'darwin') {
    try { trusted = require('electron').systemPreferences.isTrustedAccessibilityClient(false); } catch (e) {}
    if (!trusted) {
      if (await tccReset('Accessibility')) reset = 'Accessibility';
      await tccReset('ListenEvent');
      try { trusted = require('electron').systemPreferences.isTrustedAccessibilityClient(true); } catch (e) {}
    } else if (hookOk && !lastHook && lastCheck && Date.now() - lastCheck > 20000) {
      // allowed, listening, but not one key has come through: the Input Monitoring switch is the stale one
      if (await tccReset('ListenEvent')) reset = 'Input Monitoring';
    }
  }
  lastCheck = Date.now();
  if (talk.on) hookStart();
  const h = keyHealth();
  openPane(!trusted ? 'Accessibility' : 'ListenEvent');
  return Object.assign(h, { trusted: trusted, reset: reset, opened: !trusted ? 'Accessibility' : 'Input Monitoring' });
});
// Round 66: the client report as a real PDF (the page shows only the report while it prints)
ipcMain.handle('op:pdf', async (e, name) => {
  try {
    const wc = e.sender, owner = BrowserWindow.fromWebContents(wc) || win;
    const data = await wc.printToPDF({ printBackground: true, pageSize: 'Letter', margins: { marginType: 'none' }, preferCSSPageSize: true });
    const r = await dialog.showSaveDialog(owner, { title: 'Save the report', defaultPath: path.join(HOME, 'Downloads', String(name || 'Report.pdf').replace(/[\/:*?"<>|]+/g, '-')), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled || !r.filePath) return { saved: false };
    fs.writeFileSync(r.filePath, data);
    shell.showItemInFolder(r.filePath);
    return { saved: true, path: r.filePath };
  } catch (err) { return { saved: false, err: String(err && err.message || err) }; }
});
ipcMain.on('op:relaunch', () => { quitting = true; app.relaunch(); app.quit(); });

// ---------------- the page talks back ----------------
ipcMain.on('op:status', (e, s) => {
  status = s || {}; trayRefresh();
  // (Round 70: on a break? music playing? the menu's Break and Stop music follow it)
  run('operatorPage.trayState ? operatorPage.trayState() : null').then((x) => { if (x && typeof x === 'object') { Object.assign(status, x); trayRefresh(); } }).catch(() => {});
});
ipcMain.on('op:show', () => showWin());
ipcMain.handle('op:loginItem', () => app.getLoginItemSettings().openAtLogin);
ipcMain.handle('op:setLoginItem', (e, on) => { app.setLoginItemSettings({ openAtLogin: !!on, openAsHidden: true }); return app.getLoginItemSettings().openAtLogin; });
ipcMain.handle('op:importFile', () => importData());

// ---------------- start, stop ----------------
app.on('second-instance', () => showWin());
app.on('activate', () => showWin());
app.on('before-quit', () => { quitting = true; });
app.on('will-quit', () => { try { const T = Object.values(OP_TASKS).map((p) => p.pid); if (T.length) procEnd(T); } catch (e) {} globalShortcut.unregisterAll(); stopHelpers(); modStop(); try { if (hookOk) require('uiohook-napi').uIOhook.stop(); } catch (e) {} });
// (before anything opens the page's storage)
let how = null;
if (app.hasSingleInstanceLock()) { stopOldLauncher(); try { how = migrateFromChrome(); } catch (e) { log('move-in failed', e.message); } }
try { app.commandLine.appendSwitch('js-flags', '--expose-gc'); } catch (e) {}
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'notifications', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'speaker-selection', 'idle-detection'].includes(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => ['media', 'notifications', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'speaker-selection'].includes(perm));
  startHelpers();
  try { const L = procList(), left = opLeft(L, path.join(app.getPath('userData'), 'Op-work')); if (left.length) { procEnd(left, L); log('ended ' + left.length + ' edit session(s) left from before'); } } catch (e) {}
  appMenu();
  createWindow();
  tray = new Tray(trayIcon()); trayRefresh();
  if (!globalShortcut.register('Alt+O', toggleWin)) log('⌥O is taken by another app');
  if (!globalShortcut.register('Alt+J', bubToggle)) log('⌥J is taken by another app');
  if (bubCfg.on) bubCreate();
  if (how) win.webContents.once('did-finish-load', () => setTimeout(() => afterMoveIn(how), 2500));
  win.webContents.on('did-finish-load', () => { if (hookOk) run('window.__opGlobalKey = true'); });
});

// ---- Round 68: Operator on your iPhone ----
// Off until you turn it on (Settings → Connections & data → Your iPhone). Then a small page is served on your home
// Wi-Fi (port 8940): open it in Safari on the iPhone, type the 6-digit code once, and Add to Home Screen. From there you
// can talk to Op (typed or dictated), lock in and out, and add a task. Every request needs the code; nothing is
// reachable from outside your network, and the page only asks the app the few things below.
const PHONE_FILE = path.join(DATA_DIR, 'phone.json');
const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let phone = { on: false, code: '' }, phoneSrv = null, phoneSeen = 0, phoneIcon = null, loginFails = { n: 0, at: 0 };
function loginHash(pass, salt) { return require('crypto').scryptSync(String(pass), salt, 32).toString('hex'); }
function loginCheck(pass, L) { try { const a = Buffer.from(loginHash(pass, L.salt), 'hex'), b = Buffer.from(L.hash, 'hex'); return a.length === b.length && require('crypto').timingSafeEqual(a, b); } catch (e) { return false; } }
try { phone = Object.assign(phone, JSON.parse(fs.readFileSync(PHONE_FILE, 'utf8'))); } catch (e) {}
function phoneSave() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(PHONE_FILE, JSON.stringify(phone), { mode: 0o600 }); } catch (e) {} }
// Round 78: the home Wi-Fi address, never Tailscale's own (100.64–100.127 on a utun) or a VM bridge. Wi-Fi/Ethernet
// (en0, en1…) with a private address wins; that's the one a phone on the same Wi-Fi can reach without the VPN.
function lanIp() {
  const nets = os.networkInterfaces(), found = [];
  for (const k of Object.keys(nets)) for (const n of nets[k] || []) {
    if (n.family !== 'IPv4' && n.family !== 4) continue;
    if (n.internal || /^169\.254\./.test(n.address)) continue;
    if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(n.address)) continue;
    if (/^(utun|tun|tap|bridge|vmnet|vboxnet|docker|awdl|llw|gif|stf|ipsec|ppp)/i.test(k)) continue;
    const priv = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address);
    found.push({ a: n.address, score: (/^en\d/.test(k) ? 2 : 0) + (priv ? 1 : 0) });
  }
  found.sort((x, y) => y.score - x.score);
  return found.length ? found[0].a : '';
}
// the Mac's Bonjour name (Andres-MacBook-Pro.local) doesn't change when the router hands out a new address
let localHostName = null;
function localHost() {
  if (localHostName != null) return localHostName;
  localHostName = '';
  try { if (process.platform === 'darwin') localHostName = String(execFileSync('scutil', ['--get', 'LocalHostName'], { timeout: 3000, encoding: 'utf8' })).trim(); } catch (e) {}
  if (!localHostName) { const h = os.hostname(); localHostName = h ? h.replace(/\.local$/i, '') : ''; }
  localHostName = localHostName ? localHostName + '.local' : '';
  return localHostName;
}
function phoneInfo() {
  const ip = lanIp(), host = localHost();
  return { on: !!phone.on, code: phone.code, url: phone.on && ip ? 'http://' + ip + ':8940' : '', home: phone.on && (host || ip) ? 'http://' + (host || ip) + ':8940' : '', seen: phoneSeen };
}
function phoneStop() { if (phoneSrv) { try { phoneSrv.close(); } catch (e) {} phoneSrv = null; } }
function phoneStart() {
  phoneStop(); if (!phone.on) return;
  if (!/^\d{6}$/.test(phone.code || '')) { phone.code = String(Math.floor(100000 + Math.random() * 900000)); phoneSave(); }
  const http = require('http');
  const page = (() => { try { return fs.readFileSync(path.join(__dirname, 'phone.html'), 'utf8'); } catch (e) { return '<h1>Operator</h1>'; } })();
  const fails = {}, tagFails = {};
  // what a browser (or the iPhone's banner) sees after a tap: one line, big, and it closes itself
  const tagPage = (r) => '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + (r.tag ? esc(r.tag) : 'Operator') + '</title><style>'
    + 'html,body{margin:0;height:100%;background:#0d0f14;color:#eef1f7;font:500 17px/1.5 -apple-system,system-ui,sans-serif;}'
    + 'main{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:28px;text-align:center;box-sizing:border-box;}'
    + '.d{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font-size:28px;background:' + (r.ok ? 'rgba(126,240,192,.14)' : 'rgba(255,143,143,.14)') + ';}'
    + 'h1{margin:0;font-size:15px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;opacity:.5;}'
    + 'p{margin:0;font-size:20px;max-width:21em;}'
    + '</style></head><body><main><div class="d">' + (r.ok ? '&#10003;' : '&#9888;') + '</div>'
    + '<h1>' + (r.tag ? esc(r.tag) : 'Operator') + '</h1><p>' + esc(r.say || '') + '</p></main>'
    + '<script>setTimeout(function(){ try{ window.close(); }catch(e){} }, 2600);</script></body></html>';
  // an IPv6 address on the same network as this Mac (same /64 as one of its own addresses)
  const sameLan6 = (ip) => {
    if (!/:/.test(ip)) return false;
    const pre = (a) => String(a).toLowerCase().split('%')[0].split(':').slice(0, 4).join(':');
    try { const mine = Object.values(os.networkInterfaces()).flat().filter((x) => x && x.family === 'IPv6' && !x.internal).map((x) => pre(x.address)); return mine.indexOf(pre(ip)) >= 0; } catch (e) { return false; }
  };
  phoneSrv = http.createServer((req, res) => {
    const ip = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
    // (only your own network: private addresses, plus a Tailscale tailnet at 100.64–100.127, which is
    //  just as private — it's a line between your own devices. `tailscale serve` arrives from 127.0.0.1.)
    const tailnet = /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip);
    // (Round 95.1: an iPhone on the same Wi-Fi often talks IPv6 — a private fc00::/7 address or one on the Mac's own
    //  network prefix. Those were refused, so the page loaded but most calls failed. They're home too.)
    if (!tailnet && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.|::1$|fe80:|f[cd][0-9a-f]{2}:)/i.test(ip) && !sameLan6(ip)) { log('phone server: refused ' + ip); res.writeHead(403, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ error: 'not home', ip: ip })); }
    const send = (code, obj, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' }); res.end(type ? obj : JSON.stringify(obj)); };
    const u = new URL(req.url, 'http://x');
    if (req.method === 'GET' && (u.pathname === '/' || u.pathname === '/index.html')) return send(200, page, 'text/html; charset=utf-8');
    // ---- Round 70: a tag's own link ----
    // The secret in the address is the whole of the authentication, because a tag can't carry a header and an
    // iPhone banner can't type a code. It runs the tag and says what happened — as a small page for a browser,
    // or as JSON for a Shortcut. It can never do anything but run a tag.
    if (/^\/t\/[0-9a-zA-Z]{8,64}$/.test(u.pathname)) {
      const sec = u.pathname.slice(3);
      const t = tagFails[ip] || { n: 0, at: 0 };
      if (t.n >= 10 && Date.now() - t.at < 60000) return send(429, { error: 'too many', hint: 'Wait a minute.' });
      const wantsJson = /application\/json/.test(req.headers.accept || '') || u.searchParams.get('json') === '1';
      let val = u.searchParams.get('value') || '';
      const finish = async () => {
        const out = await run('Promise.resolve(operatorPage.phoneTag ? operatorPage.phoneTag(' + JSON.stringify(sec) + ', ' + JSON.stringify(String(val).slice(0, 4000)) + ') : null)');
        if (!out) { tagFails[ip] = { n: t.n + 1, at: Date.now() }; }
        else if (out.code === 'unknown') { tagFails[ip] = { n: t.n + 1, at: Date.now() }; }
        else tagFails[ip] = { n: 0, at: 0 };
        phoneSeen = Date.now();
        const r = out || { ok: false, say: 'Operator is running but didn’t answer. Open it on the Mac.', code: 'noanswer' };
        if (wantsJson) return send(r.ok ? 200 : 404, r);
        return send(200, tagPage(r), 'text/html; charset=utf-8');
      };
      if (req.method === 'POST') { let b = ''; req.on('data', (c) => { b += c; if (b.length > 8000) req.destroy(); }); req.on('end', () => { try { const j = JSON.parse(b || '{}'); if (j && j.value != null) val = String(j.value); } catch (e) { if (b) val = b.slice(0, 4000); } finish(); }); }
      else finish();
      return;
    }
    if (u.pathname === '/manifest.json') return send(200, JSON.stringify({ name: 'Operator', short_name: 'Operator', display: 'standalone', background_color: '#0d0f14', theme_color: '#0d0f14', start_url: '/', icons: [{ src: '/icon.png', sizes: '180x180', type: 'image/png' }] }), 'application/manifest+json');
    // a real Home Screen icon: the app's own, at 180px, which is what iOS asks for
    if (u.pathname === '/icon.png') {
      if (!phoneIcon) { try { phoneIcon = nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.icns')).resize({ width: 180, height: 180 }).toPNG(); } catch (e) { phoneIcon = Buffer.alloc(0); } }
      if (!phoneIcon.length) return send(404, { error: 'no icon' });
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=86400' });
      return res.end(phoneIcon);
    }
    // ---- Round 99: a shoot's teleprompter scripts as plain text (for teleprompter apps that import a link) ----
    // ---- Round 132: the worker file another computer runs (no secrets in it; it still needs the code to do anything) ----
    if (req.method === 'GET' && u.pathname === '/worker.py') {
      let w = ''; for (const f of [path.join(RES, 'operator-worker.py'), path.join(__dirname, 'worker', 'operator-worker.py')]) { try { w = fs.readFileSync(f, 'utf8'); break; } catch (e) {} }
      if (!w) return send(404, { error: 'not found' });
      res.writeHead(200, { 'Content-Type': 'text/x-python; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(w);
    }
    if (req.method === 'GET' && u.pathname.startsWith('/tp/')) {
      const p = u.pathname.split('/').filter(Boolean), tk = decodeURIComponent(p[1] || ''), viaFunnel = !!req.headers['tailscale-funnel-request'];
      if (!((tk === phone.code && !viaFunnel) || (phone.token && tk === phone.token))) return send(401, { error: 'wrong code' });
      const sid = String(p[2] || '').replace(/\.txt$/, ''), vid = String(p[3] || '').replace(/\.txt$/, '');
      return run('typeof r99TeleText==="function" ? r99TeleText(' + JSON.stringify(sid) + ', ' + JSON.stringify(vid) + ') : ""').then((t) => {
        if (!t) return send(404, { error: 'no scripts' });
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(String(t));
      });
    }
    // ---- Round 94: watch an AI edit's preview on the phone. Only files inside an "Ai editing" folder. ----
    if (req.method === 'GET' && u.pathname === '/api/video') {
      const vc = String(u.searchParams.get('c') || ''), viaFunnel = !!req.headers['tailscale-funnel-request'];
      if (!((vc === phone.code && !viaFunnel) || (phone.token && vc === phone.token))) return send(401, { error: 'wrong code' });
      const fp = String(u.searchParams.get('p') || '');
      if (!/\/Ai editing\//.test(fp) || !/\.mp4$/i.test(fp) || fp.includes('..') || !fs.existsSync(fp)) return send(404, { error: 'no video' });
      const size = fs.statSync(fp).size, rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (rg) {
        const a = rg[1] ? Number(rg[1]) : 0, b = rg[2] ? Math.min(Number(rg[2]), size - 1) : size - 1;
        res.writeHead(206, { 'Content-Type': 'video/mp4', 'Content-Range': 'bytes ' + a + '-' + b + '/' + size, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 });
        return fs.createReadStream(fp, { start: a, end: b }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': size, 'Accept-Ranges': 'bytes' });
      return fs.createReadStream(fp).pipe(res);
    }
    if (!u.pathname.startsWith('/api/')) return send(404, { error: 'not found', hint: 'Operator serves / for the page and /t/<tag> for a tag.' });
    // what this build can do, so an error can explain itself instead of going quiet
    if (u.pathname === '/api/version') return send(200, { ok: true, app: app.getVersion(), tags: true, routes: ['state', 'lockin', 'lockout', 'break', 'ask', 'task', 'tag', 'tags', 'runtag', 'speak', 'today', 'meals', 'meal', 'weigh', 'quick', 'taskdone', 'standard', 'call', 'hear', 'version'] });
    // ---- Round 96.1: sign in with a username + password (so the one public link works anywhere) ----
    // Through Tailscale Funnel every request comes from 127.0.0.1 with a Tailscale-Funnel-Request header: those
    // need the long token a login gives; the 6-digit code only works on your own network / tailnet.
    const funnel = !!req.headers['tailscale-funnel-request'];
    if (req.method === 'POST' && u.pathname === '/api/login') {
      if (loginFails.n >= 8 && Date.now() - loginFails.at < 15 * 60000) return send(429, { error: 'too many tries', hint: 'Wait 15 minutes.' });
      let b = ''; req.on('data', (d) => { b += d; if (b.length > 4000) req.destroy(); });
      req.on('end', () => {
        let x = {}; try { x = JSON.parse(b || '{}'); } catch (e) {}
        const L = phone.login || {};
        if (!L.user || !L.hash) return send(403, { error: 'no login', hint: 'Set a username and password on the Mac: Settings → Your iPhone.' });
        const ok = String(x.user || '').trim().toLowerCase() === L.user && loginCheck(String(x.pass || ''), L);
        if (!ok) { loginFails = { n: loginFails.n + 1, at: Date.now() }; return send(401, { error: 'wrong login' }); }
        loginFails = { n: 0, at: 0 };
        if (!phone.token) { phone.token = require('crypto').randomBytes(24).toString('hex'); phoneSave(); }
        send(200, { ok: true, token: phone.token });
      });
      return;
    }
    const given = String(req.headers['x-op-code'] || '');
    if (phone.token && given === phone.token) { phoneSeen = Date.now(); return phoneApi(req, res, u, send); }
    if (funnel) return send(401, { error: 'sign in', hint: 'Sign in with your username and password.' });
    // (six wrong codes from one address: it waits a minute)
    const f = fails[ip] || { n: 0, at: 0 };
    if (f.n >= 6 && Date.now() - f.at < 60000) return send(429, { error: 'too many tries', hint: 'Wait a minute, then try the code again.' });
    if (req.headers['x-op-code'] !== phone.code) { fails[ip] = { n: f.n + 1, at: Date.now() }; return send(401, { error: 'wrong code', hint: 'The code is in Settings → Connections & data → Your iPhone on the Mac.' }); }
    fails[ip] = { n: 0, at: 0 }; phoneSeen = Date.now();
    return phoneApi(req, res, u, send);
  });
  function phoneApi(req, res, u, send) {
    // Round 143: a voice note from the phone's mic button comes back as text (the same ears as the Mac's mic button)
    if (u.pathname === '/api/hear') { let b = ''; req.on('data', (c) => { b += c; if (b.length > 12e6) req.destroy(); }); req.on('end', async () => { let x = {}; try { x = JSON.parse(b || '{}'); } catch (e) {} try { send(200, await edHearDo({ b64: String(x.b64 || '') })); } catch (e) { send(200, { ok: false, error: 'The Mac couldn’t hear that.' }); } }); return; }
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 200000) req.destroy(); });   // (a worker sends back whole scripts)
    req.on('end', async () => {
      let x = {}; try { x = body ? JSON.parse(body) : {}; } catch (e) {}
      const act = u.pathname.slice(5);
      const calls = {
        state: 'operatorPage.phoneState()',
        lockin: 'operatorPage.phoneLockIn()',
        lockout: 'operatorPage.phoneLockOut()',
        ask: 'operatorPage.ask(' + JSON.stringify(String(x.text || '').slice(0, 4000)) + ')',
        task: 'operatorPage.phoneTask(' + JSON.stringify(String(x.title || '').slice(0, 200)) + ')',
        break: 'operatorPage.phoneBreak ? operatorPage.phoneBreak(' + (Math.max(0, Math.min(240, Math.round(Number(x.min) || 0)))) + ') : null',
        // ---- Round 70 ----
        tag: 'operatorPage.phoneTag ? operatorPage.phoneTag(' + JSON.stringify(String(x.secret || '').slice(0, 64)) + ', ' + JSON.stringify(String(x.value == null ? '' : x.value).slice(0, 4000)) + ') : null',
        tags: 'operatorPage.phoneTags ? operatorPage.phoneTags() : null',
        runtag: 'operatorPage.phoneRunTag ? operatorPage.phoneRunTag(' + JSON.stringify(String(x.id || '')) + ') : null',
        today: 'operatorPage.phoneToday ? operatorPage.phoneToday() : null',
        meals: 'operatorPage.phoneMeals ? operatorPage.phoneMeals() : null',
        meal: 'operatorPage.phoneMeal ? operatorPage.phoneMeal(' + JSON.stringify(String(x.id || '')) + ', ' + JSON.stringify(String(x.text || '').slice(0, 200)) + ') : null',
        weigh: 'operatorPage.phoneWeigh ? operatorPage.phoneWeigh(' + (Number(x.value) || 0) + ') : null',
        quick: 'operatorPage.phoneQuick ? operatorPage.phoneQuick(' + JSON.stringify(String(x.what || '')) + ', ' + JSON.stringify(String(x.value || '').slice(0, 2000)) + ') : null',
        taskdone: 'operatorPage.phoneTaskDone ? operatorPage.phoneTaskDone(' + JSON.stringify(String(x.id || '')) + ') : null',
        standard: 'operatorPage.phoneStandard ? operatorPage.phoneStandard(' + JSON.stringify(String(x.id || '')) + ') : null',
        // ---- Round 72: the phone's dashboard (tasks, calendar, clients, journal, alarms) through one call ----
        call: 'operatorPage.phoneCall ? operatorPage.phoneCall(' + JSON.stringify(String(x.name || '').slice(0, 40)) + ', ' + JSON.stringify(x.args && typeof x.args === 'object' ? x.args : {}) + ') : null'
      };
      // Op's own voice on the phone: the page knows which engine and which voice, the helper has the audio
      // already cached from the Mac, and this just hands the mp3 over. No new helper route.
      if (act === 'speak') {
        const url = await run('operatorPage.phoneSpeakUrl ? operatorPage.phoneSpeakUrl(' + JSON.stringify(String(x.text || '').slice(0, 2000)) + ') : ""');
        if (!url) return send(503, { error: 'no voice', hint: 'Turn Op’s voice on in Settings → Op on the Mac.' });
        return http.get(url, (r2) => {
          if (r2.statusCode !== 200) { r2.resume(); return send(502, { error: 'the voice helper said ' + r2.statusCode }); }
          res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' });
          r2.pipe(res);
        }).on('error', (e) => send(502, { error: 'couldn’t reach the voice helper', hint: e.message }));
      }
      if (!calls[act]) return send(404, { error: 'not found', hint: 'This Operator is ' + app.getVersion() + '. Ask /api/version for what it can do.' });
      const out = await run('Promise.resolve(' + calls[act] + ')');
      // (how long since the Mac was last touched, in seconds: the phone shows "Idle 40m" when you've walked off)
      if (out && typeof out === 'object') { try { out.idle = require('electron').powerMonitor.getSystemIdleTime(); } catch (e) {} }
      send(200, { ok: out != null, out: out });
    });
  }
  phoneSrv.on('error', (e) => log('phone server', e.message));
  phoneSrv.listen(8940, '0.0.0.0');
}
ipcMain.handle('phone:info', () => phoneInfo());
// (Round 132) seconds since the mouse or keyboard was touched: workers only run when nobody is at the Mac
ipcMain.handle('sys:idle', () => { try { return require('electron').powerMonitor.getSystemIdleTime(); } catch (e) { return 0; } });
ipcMain.handle('phone:login', (e, o) => {
  const user = String(o && o.user || '').trim().toLowerCase(), pass = String(o && o.pass || '');
  if (!user || pass.length < 8) return { ok: false, error: 'A username and a password of at least 8 characters.' };
  const salt = require('crypto').randomBytes(16).toString('hex');
  phone.login = { user, salt, hash: loginHash(pass, salt) }; phone.token = require('crypto').randomBytes(24).toString('hex'); phoneSave();
  return { ok: true, user };
});
ipcMain.handle('phone:loginInfo', () => ({ user: phone.login && phone.login.user || '' }));
// one link that works anywhere: Tailscale Funnel on the same https address (needs the login above)
ipcMain.handle('phone:funnel', async (e, on) => {
  if (on && !(phone.login && phone.login.hash)) return { ok: false, error: 'Set the username and password first.' };
  const tries = ['/usr/local/bin/tailscale', '/opt/homebrew/bin/tailscale', '/Applications/Tailscale.app/Contents/MacOS/Tailscale'];
  const bin = tries.find((f) => fs.existsSync(f)); if (!bin) return { ok: false, error: 'No Tailscale on this Mac.' };
  return await new Promise((res) => {
    require('child_process').execFile(bin, on ? ['funnel', '--bg', '8940'] : ['funnel', '--bg', '8940', 'off'], { timeout: 20000, encoding: 'utf8' }, (err, out, er) => {
      const txt = String(out || '') + String(er || ''), url = (txt.match(/https:\/\/login\.tailscale\.com\/[^\s]+/) || [])[0];
      if (url) return res({ ok: false, enable: url, error: 'Tailscale needs you to allow Funnel once for this Mac.' });
      res(err ? { ok: false, error: txt.split('\n').filter(Boolean).slice(-1)[0] || err.message } : { ok: true, on: !!on, text: txt.slice(0, 400) });
    });
  });
});
ipcMain.handle('phone:set', (e, on) => { phone.on = !!on; if (on && !phone.code) phone.code = ''; phoneSave(); phoneStart(); return phoneInfo(); });
ipcMain.handle('phone:newCode', () => { phone.code = ''; phoneSave(); phoneStart(); return phoneInfo(); });
// ---- Round 70: away from home, and staying awake for a tap ----
// Tailscale is a free, private line between your own devices. With `tailscale serve --bg 8940` the Mac also gets
// an https address, which is the only way the phone page can use the microphone. We only ever read its status.
ipcMain.handle('phone:tailscale', async () => {
  // (Round 84: asked without blocking the app; before, this froze every window for up to a few seconds at startup)
  const tries = ['/usr/local/bin/tailscale', '/opt/homebrew/bin/tailscale', '/Applications/Tailscale.app/Contents/MacOS/Tailscale', 'tailscale'];
  const run = (bin) => new Promise((res) => { try { require('child_process').execFile(bin, ['status', '--json'], { timeout: 6000, encoding: 'utf8' }, (err, out) => res(err ? null : out)); } catch (e) { res(null); } });
  for (const bin of tries) {
    const out = await run(bin); if (!out) continue;
    try {
      const j = JSON.parse(out);
      if (!j || !j.Self) continue;
      if (j.BackendState && j.BackendState !== 'Running') return { host: '', why: 'Tailscale is installed but not running. Open it and sign in.' };
      const dns = String(j.Self.DNSName || '').replace(/\.$/, '');
      const ip = (j.Self.TailscaleIPs || [])[0] || '';
      if (!dns && !ip) return { host: '', why: 'Tailscale is running but this Mac has no address yet.' };
      return { host: dns || ip, ip: ip, serve: !!(j.Self.CapMap && j.Self.CapMap.serve), why: '' };
    } catch (e) {}
  }
  return { host: '', why: 'No Tailscale on this Mac yet. Install it from tailscale.com, sign in on the Mac and the iPhone, then press Check again.' };
});
// A sleeping Mac can't answer a tap. This is the same blocker the app already uses; this just turns it on and off.
let tagBlocker = null;
ipcMain.handle('phone:keepAwake', (e, on) => {
  try {
    if (on && tagBlocker == null) tagBlocker = powerSaveBlocker.start('prevent-app-suspension');
    if (!on && tagBlocker != null) { powerSaveBlocker.stop(tagBlocker); tagBlocker = null; }
  } catch (err) {}
  return tagBlocker != null;
});
app.whenReady().then(() => { if (phone.on) phoneStart(); });
app.on('will-quit', () => phoneStop());
