// Round 105: client folders (B-roll, Assets, Graphics), all the Mac's fonts, free stock, Op's own graphics, music from the library.
const path = require('path');
const { instrument, launch, newPage, check, report, OUT } = require('./common');
const FILE = path.join(OUT, 'r105.html'); instrument(process.argv[2] || 'dist/command-center-2.html', FILE);
(async () => {
  const b = await launch(); const seed = require('./heavy-seed')(); seed.business.clients = seed.business.clients.slice(0, 3); seed.business.clients[0].business = 'Test Co';
  const app = await newPage(b, FILE, seed); await app.setViewportSize({width:1440, height:900});
  const errs = []; app.on('pageerror', (e) => errs.push(e.message));
  const ev = (code) => app.evaluate((c) => window.__op.ev(c), `(async function(){ ${code} })()`);
  await app.waitForTimeout(1800);
  await ev(`document.querySelectorAll('.as-ov').forEach(o=>o.classList.add('hidden')); window.__c = []; const rec = (n, r) => async (o) => { __c.push([n, o]); return typeof r==='function' ? r(o) : r; };
    const cv = document.createElement('canvas'); cv.width = 40; cv.height = 20; cv.getContext('2d').fillRect(0, 0, 40, 20); window.__png = cv.toDataURL();
    window.operatorApp = Object.assign(window.operatorApp || {}, {edStatus: async () => ({ready:true}), edTools: async () => ({engine:true}), ccStatus: async () => ({found:true}),
      edRender3: rec('render', {ok:true, path:'/tmp/a.mp4', dur:4}), edGfxStart: async () => true, edGfxFrame: async () => true, edGfxMov: rec('mov', (o) => ({ok:true, path:o.outDir+'/g.mov'})), edOutDir: async () => ({ok:true, dir:'/Volumes/X/Ai editing/T/v1'}), edWriteEdit: async (o) => ({ok:true, path:o.outDir+'/'+o.name}), edProbe: async () => ({w:1080, h:1920, dur:9}), edLuts: async () => [], edTranscribe: async () => ({ok:true, words:[]}), edSheet: async () => ({ok:true, times:[0], img:'x'}), edReadImg: async () => __png, edOpen: rec('open', true),
      dumpPickDest: async () => '/Volumes/X/Clients', clMake: rec('make', (o) => ({ok:true, root:o.root, clients:o.clients.map((c) => ({id:c.id, ok:true, dir:(o.root || '/Users/a/Movies/Operator clients')+'/'+c.name, broll:3, assets:2, graphics:1, logo:c.name==='Test Co' ? o.root+'/Test Co/Assets/logo.png' : ''}))})),
      clInfo: async (L) => L.map((d) => ({ok:true, dir:d, broll:3, assets:2, graphics:1, logo:''})), clShoots: async () => ['/Volumes/X/Clients/Test old shoot'], clFiles: rec('files', {total:1, folders:{}, files:[{file:'/Volumes/X/Clients/Test Co/B-roll/a.mp4', folder:'Test Co'}]}), clNote: rec('note', true), clStill: rec('still', {ok:true, path:'/Volumes/X/Clients/Test Co/B-roll/Stills/p.mp4'}), clGfxSave: rec('gfx', (o) => ({ok:true, path:o.dir+'/'+o.name+'.png'})), clGfxFor: async (o) => o.dir+'/Graphics',
      fnList: async () => [{ps:'Georgia-Bold', name:'Georgia Bold', family:'Georgia'}, {ps:'Georgia', name:'Georgia', family:'Georgia'}, {ps:'X', name:'Nope Demo', family:'Nope', demo:true}, {ps:'NotInstalledAnywhere', name:'Broken', family:'Broken'}], fnRead: async () => null,
      stKey: async (k) => ({ok:true, pexels:!!k}), stSearch: rec('search', {ok:true, results:[{id:'s1', title:'Kitchen', w:1080, h:1920, dur:9, licence:'CC BY 4.0', img:{type:'image/jpeg', data:'x'}}]}), stGet: rec('get', (o) => ({ok:true, file:o.dir+'/Downloaded/k.mp4', dur:9, w:1080, h:1920, credit:'Kitchen by Ann, CC BY 4.0'})),
      edPickFile: async () => ({path:'/Users/a/Downloads/New song.mp3'}), edSounds: async () => ({files:[{name:'Flint - Kick It.wav', path:'/Volumes/X/Music/Flint - Kick It.wav'}, {name:'Flint - Kick It (1).wav', path:'/Volumes/X/Music/Flint - Kick It (1).wav'}, {name:'Nono - Interlude.wav', path:'/Volumes/X/Music/Nono - Interlude.wav'}]})});
    const A = r98A(); A.music = ['/Volumes/X/Music']; A.sfx = ['/Volumes/X/SFX']; r98SyncAudio(); const j = r94S().mk; j.clientId = state.business.clients[0].id; j.clips = [{path:'/Volumes/X/s/C1.MP4', name:'C1.MP4', dur:9}]; j.brief = 'x'; j.dir = '/Volumes/X/s'; R102.logs['/Volumes/X/s/C1.MP4'] = {}; R102.words['/Volumes/X/s/C1.MP4'] = [];
    ui.view='content'; ui.ctTab='assets'; renderView(); return 1`);
  await app.waitForTimeout(500);
  // the folders
  check('Nothing is made until you pick where client folders live', await ev(`return !__c.some(x => x[0]==='make');`));
  await app.click('[data-action="r105Root"]'); await app.waitForTimeout(500);
  const f = await ev(`const K = r103Kit(state.business.clients[0].id); return {n:__c.find(x => x[0]==='make')[1].clients.length, want:r94Clients().length, dir:K.dir, logo:K.logo, tiles:document.querySelectorAll('.r105-cl .r105-t').length};`); await app.screenshot({path:path.join(OUT, 'r105-assets.png')});
  check('One pick makes a folder for every client, and the logo in Assets is found', f.n===f.want && f.tiles===f.want && f.dir==='/Volumes/X/Clients/Test Co' && /logo\.png$/.test(f.logo), f);
  check('Assets shows every font on the Mac, and free stock', await ev(`const t = document.querySelector('.r98-ag').innerText; return /Every font on this Mac\\s*4/.test(t) && /Pexels/i.test(t);`));
  await app.click('.r105-cl .r105-t button'); check('A count opens that folder', await ev(`const o = __c.find(x => x[0]==='open'); return !!o && /\\/B-roll$/.test(o[1]);`));
  // Make: kit and music
  await ev(`ui.ctTab='studio'; ui.r94Seg='make'; renderView(); return 1`); await app.waitForTimeout(500); await app.screenshot({path:path.join(OUT, 'r105-make.png')});
  check('The client’s folder: B-roll, Assets, Logo, Finished', await ev(`if(typeof r108Pend==='function') return !document.querySelector('.r103-kit'); /* Round 108: folder link card gone from Make */ return !!document.querySelector('.r103-kit .r105-t') && Array.from(document.querySelectorAll('.r103-kit .r105-t span')).map(x => x.textContent).join()==='B-roll,Assets,Logo,Finished';`));
  check('Music starts on “Op picks”', /Op picks/.test(await app.textContent('.r105-mu')));
  await app.click('.r105-mu'); await app.waitForTimeout(400); await app.screenshot({path:path.join(OUT, 'r105-music.png')});
  check('The library lists each song once', await ev(`return document.querySelectorAll('.r105-so').length===2;`));
  await app.fill('#r105Q', 'nono'); await app.waitForTimeout(150); await app.click('.r105-so .btn'); await app.waitForTimeout(200);
  check('Search and use a library song', await ev(`return r94S().mk.song.path==='/Volumes/X/Music/Nono - Interlude.wav' && /Nono - Interlude/.test(document.querySelector('.r105-mu').innerText);`));
  await app.click('[data-action="r105MuSet"][data-id="file"]'); await app.waitForTimeout(200); check('…or one you downloaded', await ev(`return r94S().mk.song.name==='New song.mp3' && r105Music(r94S().mk)==='song';`));
  await app.click('[data-action="r105MuSet"][data-id="none"]'); await app.waitForTimeout(200); check('…or no music', await ev(`const j = r94S().mk; return r105Music(j)==='none' && r95Clean({cuts:[{file:'/a', in:0, out:2}], music:{file:'/Volumes/X/Music/a.wav'}}, j).music===null;`));
  await app.click('[data-action="r105MuSet"][data-id="op"]'); await app.click('[data-action="r105MuOk"]'); await app.waitForTimeout(200);
  // what Op is told and may open
  const s = await ev(`const j = r94S().mk, t = r95AgentSys(j); return {own:/You choose the music/.test(t), old:/never choose a song yourself|No B-roll folder is linked|name any to use in your notes/.test(t), fonts:/every font on this Mac/.test(t), stock:/before\\/after/.test(t), task:/you pick from the library/.test(r95AgentTask(j)), ok:[r102Ok(j, '/Volumes/X/Clients/Test Co/2026-12-01 Shoot/C1.MP4'), r102Ok(j, '/Volumes/X/Clients/Other/a.mp4'), r102Ok(j, '/Volumes/X/Clients/Test Co/../Other/a.mp4')]};`);
  check('Op is told the new rules, and the old ones that clash are gone', s.own && !s.old && s.fonts && s.stock && s.task, s);
  check('Op opens all of this client’s shoots, and nobody else’s', s.ok.join()==='true,false,false', s.ok);
  // the tools
  const t = await ev(`const j = r94S().mk, T = (n, x) => r95Tool(j, n, x, {renders:0}), tx = (r) => r.map(b => b.text || '['+b.type+']').join(' ');
    const o = {songs:tx(await T('files', {action:'songs'})), fam:tx(await T('files', {action:'fonts'})), broll:tx(await T('files', {action:'broll'})), search:tx(await T('stock', {action:'search', query:'kitchen'})), get:tx(await T('stock', {action:'get', id:'s1'})), bad:tx(await T('graphic', {name:'x', svg:'<svg><b'}))};
    const g = await T('graphic', {name:'Price card', svg:'<svg viewBox="0 0 200 100"><script>1</'+'script><rect width="200" height="100" rx="20" fill="#fff"/><text x="20" y="60" font-family="Georgia">$3k</text><image href="/Volumes/X/Clients/Test Co/Assets/logo.png" width="40" height="20"/></svg>'}); o.g = tx(g); const sv = __c.find(x => x[0]==='gfx')[1]; o.dir = sv.dir; o.png = sv.png.length; o.script = /script/.test(sv.svg);
    o.steal = tx(await T('graphic', {name:'x', svg:'<svg viewBox="0 0 9 9"><image href="/Users/a/private.png"/></svg>'})); o.still = tx(await T('files', {action:'still', path:'/Volumes/X/Clients/Test Co/pics/p.jpg'})); return o;`);
  check('Op sees the songs, the fonts (not the demo ones) and the B-roll', /Kick It/.test(t.songs) && /Georgia/.test(t.fam) && !/Nope/.test(t.fam) && /a\.mp4/.test(t.broll), t);
  check('Op searches free stock with pictures, and downloads into the client’s B-roll', /\[image\]/.test(t.search) && /Test Co\/B-roll\/Downloaded/.test(t.get) && /Credit required/.test(t.get), t);
  check('Op’s own graphic is drawn and saved in the client’s Graphics folder; scripts and other people’s files stay out', /\[image\]/.test(t.g) && t.dir==='/Volumes/X/Clients/Test Co/Graphics' && t.png > 500 && !t.script && /valid SVG/.test(t.bad) && /isn’t in the client/.test(t.steal), t);
  check('A photo becomes a shot', /Stills\/p\.mp4/.test(t.still), t.still);
  // a whole render and finish with all of it
  const r = await ev(`const j = r94S().mk, ctx = {renders:0, steps:0}, cl = {title:'T', cuts:[{file:'/Volumes/X/s/C1.MP4', in:0, out:4}], captions:[{start:0, end:1, text:'Hello there', style:'caption_talking'}], fonts:{caption:'Georgia', title:'Broken'}, graphics:[{type:'image', file:'/Volumes/X/Clients/Test Co/Graphics/Price card.png', w:600, start:1, end:3}], broll:[{file:'/Volumes/X/Clients/Test Co/B-roll/Downloaded/k.mp4', in:0, start:1, end:2}], music:{file:'/Volumes/X/Music/Flint - Kick It.wav', gain_db:-20}};
    const no = await r95Tool(j, 'render', {cutlist:Object.assign({}, cl, {music:{file:'/Users/a/x.mp3'}})}, ctx), no2 = await r95Tool(j, 'render', {cutlist:Object.assign({}, cl, {graphics:[{type:'image', file:'/Users/a/x.png', start:0, end:1}]})}, ctx);
    const a = await r95Tool(j, 'render', {cutlist:cl}, ctx), S = r103Scene(R103.cl, j, r103R(24)), im = S.G.find(g => g.type==='image'), e = r103El(im, im.f0 + 10, null); const z = await r95Tool(j, 'finish', {cutlist:cl, notes:{}}, ctx), v = r94Ver(j), rn = __c.filter(x => x[0]==='render').pop()[1], again = r95Clean(v.cutlist, j);
    return {no:no[0].text, no2:no2[0].text, a:a.map(x => x.text).join(' '), z:z[0].text, w:e && e.pic.width, pics:rn.vis.map(x => x.file.split('/').pop()), mu:rn.music && rn.music.file, mov:__c.find(x => x[0]==='mov')[1].outDir, notes:v.plan.notes.guesses, cap:R105.faces, again:again.graphics.length};`);
  check('Songs and pictures from outside his folders are refused', /Not in the music library/.test(r.no) && /Not a picture from/.test(r.no2), r);
  check('A render uses the stock clip, the library song, his graphic and fonts; a font that can’t load is reported', r.w===600 && r.pics.join()==='C1.MP4,k.mp4,C1.MP4' && /Kick It/.test(r.mu) && /couldn’t be used[^.]*Broken/.test(r.a), r);
  check('Finish: graphics in their own folder, stock and its credit in the notes, and a redo keeps the graphic', r.z==='Delivered.' && /v1\/Graphics$/.test(r.mov) && /k\.mp4/.test(r.notes[0]) && /Ann, CC BY/.test(r.notes[1]) && r.again===1, r);
  const fw = await ev(`const j = r94S().mk, w = async (F) => { R103.cl = {fonts:F, graphics:[]}; await r103Fonts(); return r103Wd('72px OpCap', 'Hello there'); }; const a = await w({}), b = await w({caption:'Georgia Bold'}), c = await w({}); return [a, b, c];`);
  check('The chosen font really draws, and the next video is back to the usual one', fw[0]!==fw[1] && fw[0]===fw[2], fw);
  check('Saying “op picks” or “no music” in chat works', await ev(`const j = r94NewJob({}); j.song = await r95FindSound('no music'); const a = r105Music(j); j.song = await r95FindSound('op picks'); return a==='none' && r105Music(j)==='op' && j.song===null;`));
  check('no page errors', !errs.length, errs);
  await b.close(); report('Round 105');
})().catch((e) => { console.log('FAIL crashed '+e.message); report(); process.exit(1); });
