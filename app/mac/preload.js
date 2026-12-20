// The page's small window into the Mac app (nothing else from Node reaches it).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('operatorApp', {
  isApp: true,
  platform: process.platform,
  version: process.env.OPERATOR_VERSION || '',
  // what the menu bar shows: "42m" while you're locked in, a dot when Op is holding something
  status: (s) => ipcRenderer.send('op:status', s),
  loginItem: () => ipcRenderer.invoke('op:loginItem'),
  setLoginItem: (on) => ipcRenderer.invoke('op:setLoginItem', !!on),
  importFile: () => ipcRenderer.invoke('op:importFile'),
  show: () => ipcRenderer.send('op:show'),
  // the talk key: on or off, and which key (the app listens for it everywhere)
  talkPrefs: (p) => ipcRenderer.send('op:talkPrefs', p || {}),
  // is the key reaching the app from everywhere? (and open the macOS setting that lets it)
  talkHealth: () => ipcRenderer.invoke('op:talkHealth'),
  openPrivacy: (which) => ipcRenderer.send('op:openPrivacy', String(which || 'ListenEvent')),
  // Round 62: the Check button (asks macOS, opens what's missing, reports back), and a restart once it's turned on
  talkCheck: () => ipcRenderer.invoke('op:talkCheck'),
  relaunch: () => ipcRenderer.send('op:relaunch'),
  // Round 66: save the client report as a PDF
  pdf: (name) => ipcRenderer.invoke('op:pdf', String(name || 'Report.pdf')),
  // Round 68: Operator on your iPhone (on/off, the address, the pairing code)
  phoneInfo: () => ipcRenderer.invoke('phone:info'),
  phoneSet: (on) => ipcRenderer.invoke('phone:set', !!on),
  phoneNewCode: () => ipcRenderer.invoke('phone:newCode'),
  // Round 70: tags away from home, and keeping the Mac awake so a tap always lands
  tailscale: () => ipcRenderer.invoke('phone:tailscale'),
  keepAwake: (on) => ipcRenderer.invoke('phone:keepAwake', !!on),
  // Round 74: Command View on another screen (the main window draws it and sends it over)
  cvDisplays: () => ipcRenderer.invoke('cv:displays'),
  cvOpen: (id) => ipcRenderer.invoke('cv:open', id),
  cvClose: () => ipcRenderer.invoke('cv:close'),
  cvIsOpen: () => ipcRenderer.invoke('cv:isOpen'),
  cvPush: (p) => ipcRenderer.send('cv:push', p),
  immersive: (on) => ipcRenderer.invoke('win:immersive', !!on),
  // Round 87: Reset covers your other screens with a quiet sky
  calmOpen: (p) => ipcRenderer.invoke('calm:open', p || {}),
  calmClose: () => ipcRenderer.invoke('calm:close'),
  shootOpen: (o) => ipcRenderer.invoke('shoot:open', o || {}),
  shootClose: () => ipcRenderer.invoke('shoot:close'),
  // Round 91: the AI editor
  edStatus: () => ipcRenderer.invoke('ed:status'),
  edGet: () => ipcRenderer.invoke('ed:get'),
  edPickFolder: () => ipcRenderer.invoke('ed:pickFolder'),
  edList: (d) => ipcRenderer.invoke('ed:list', d),
  edProbe: (f) => ipcRenderer.invoke('ed:probe', f),
  edFrames: (f, t, w) => ipcRenderer.invoke('ed:frames', f, t, w),
  edRender: (o) => ipcRenderer.invoke('ed:render', o),
  edReveal: (f) => ipcRenderer.invoke('ed:reveal', f),
  edOpen: (f) => ipcRenderer.invoke('ed:open', f),
  edPickFile: (k) => ipcRenderer.invoke('ed:pickFile', k),
  onEdProgress: (fn) => ipcRenderer.on('ed:progress', (e, p) => fn(p)),
  // Round 93
  edFind: (o) => ipcRenderer.invoke('ed:find', o),
  edWriteEdit: (o) => ipcRenderer.invoke('ed:writeEdit', o),
  // Round 94
  edOutDir: (o) => ipcRenderer.invoke('ed:outDir', o),
  edPickDoc: () => ipcRenderer.invoke('ed:pickDoc'),
  ntfySend: (o) => ipcRenderer.invoke('ntfy:send', o),
  phoneLogin: (o) => ipcRenderer.invoke('phone:login', o),
  phoneLoginInfo: () => ipcRenderer.invoke('phone:loginInfo'),
  phoneFunnel: (on) => ipcRenderer.invoke('phone:funnel', on),
  // Round 95: Op's editing tools
  edLs: (o) => ipcRenderer.invoke('ed:ls', o),
  edInfo: (f) => ipcRenderer.invoke('ed:info', f),
  edSheet: (o) => ipcRenderer.invoke('ed:sheet', o),
  edScores: (o) => ipcRenderer.invoke('ed:scores', o),
  edBeats: (o) => ipcRenderer.invoke('ed:beats', o),
  edTools: () => ipcRenderer.invoke('ed:tools'),
  edWhisperSetup: () => ipcRenderer.invoke('ed:whisperSetup'),
  edTranscribe: (o) => ipcRenderer.invoke('ed:transcribe', o),
  edFindAudio: () => ipcRenderer.invoke('ed:findAudio'),
  edSounds: (o) => ipcRenderer.invoke('ed:sounds', o),
  edAssetScan: (o) => ipcRenderer.invoke('ed:assetScan', o),
  ccStatus: () => ipcRenderer.invoke('cc:status'),
  ccCall: (req) => ipcRenderer.invoke('cc:call', req),
  ccTest: () => ipcRenderer.invoke('cc:test'),
  tpShare: (o) => ipcRenderer.invoke('tp:share', o),
  upCheck: () => ipcRenderer.invoke('up:check'),
  upInstall: () => ipcRenderer.invoke('up:install'),
  edRender2: (o) => ipcRenderer.invoke('ed:render2', o),
  onEdSetup: (fn) => ipcRenderer.on('ed:setup', (e, p) => fn(p)),
  znAccounts: () => ipcRenderer.invoke('zn:accounts'),
  znPost: (o) => ipcRenderer.invoke('zn:post', o),
  znGet: (id) => ipcRenderer.invoke('zn:get', id),
  znDelete: (id) => ipcRenderer.invoke('zn:delete', id),
  onZnProgress: (fn) => ipcRenderer.on('zn:progress', (e, p) => fn(p))
});
