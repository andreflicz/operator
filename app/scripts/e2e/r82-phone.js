// Round 82 — the phone's You tab: level, ratings, streaks, the journal (threads, came back), against a stand-in Mac.
// (Round 83: the night card on Now and the App update button on Op)
// Run: node scripts/e2e/r82-phone.js
const path = require('path');
const { launch, check, report } = require('./common');
(async () => {
  const b = await launch();
  const ctx = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2});
  const p = await ctx.newPage();
  const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'mac', 'phone.html'), 'utf8');
  await p.route(/^http:\/\/op\.local\/(\?.*)?$/, (r) => r.fulfill({status: 200, contentType: 'text/html', body: html}));
  const you = {level: 7, total: 4210, pct: 0.62, toNext: 380, canLevel: false, today: 85, week: 640, rank: 'Operator', ovr: 58,
    areas: [{name: 'Work', v: 71, color: '#ffc56b', subs: [{label: 'Focus', v: 74}, {label: 'Content', v: 66}]}, {name: 'Health', v: 44, color: '#86efac', subs: [{label: 'Training', v: 52}]}],
    streaks: [{label: 'Day streak', n: 4, icon: '🔥'}, {label: 'Deep work', n: 3, icon: '⏱'}, {label: 'Workout', n: 6, icon: '💪'}],
    journal: [{id: 'j1', date: '2026-12-04', label: 'Dec 4', title: 'Shoot day', text: 'Long day at Key Food. '.repeat(20), mood: '🎉 Win', thread: [{date: 'Dec 5', text: 'Edited half of it.'}], capsule: false, back: '', next: ''},
      {id: 'j2', date: '2025-12-04', label: 'Dec 4, 2025', title: 'A capsule', text: 'Hey future me.', mood: '', thread: [], capsule: true, back: 'Dec 4', next: ''}]};
  await p.route('**/api/**', (r) => {
    const req = r.request(), url = req.url(), body = JSON.parse(req.postData() || '{}');
    let out = {};
    if(/\/api\/state/.test(url)) out = {out: {locked: false, mins: '', today: '1h', todayMins: 60, task: ''}};
    else if(body.name === 'you') out = {out: you};
    else if(body.name === 'journalThread'){ global.__th = body.args; out = {out: {ok: true, say: 'Added to it.'}}; }
    else if(body.name === 'night') out = {out: {sleeping: !!global.__sl, ringing: false, alarm: global.__al || '7:30 AM tomorrow', time: '07:30', on: true}};
    else if(body.name === 'sleep'){ global.__sl = true; out = {out: {say: 'Goodnight.', sleeping: true, ringing: false, alarm: '7:30 AM tomorrow'}}; }
    else if(body.name === 'awake'){ global.__sl = false; out = {out: {say: 'Morning.', sleeping: false, ringing: false, alarm: '7:30 AM tomorrow'}}; }
    else if(body.name === 'setAlarm'){ global.__al = '7:20 AM tomorrow'; out = {out: {say: 'Alarm set.', sleeping: false, alarm: global.__al, time: body.args.time}}; }
    else if(body.name === 'appUpdate'){ global.__upd = body.args.text; out = {out: {ok: true, say: 'Filed in App updates.'}}; }
    else if(body.name === 'xp') out = {out: {level: 7, total: 4210, pct: 0.62, toNext: 380, today: 85, week: 640, rank: 'Operator', quests: []}};
    else out = {out: {}};
    r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify(out)});
  });
  await p.addInitScript(() => { try{ localStorage.setItem('opCode', '123456'); }catch(e){} });
  await p.addInitScript(() => { window.__noStart = true; }); // (R96: the phone opens on Start tiles; these tests start on Now)
  await p.goto('http://op.local/');
  await p.waitForTimeout(1500);
  check('Now: the alarm and Going to sleep', /7:30/.test(await p.textContent('#niteA')) && /Going to sleep/.test(await p.textContent('#niteB')));
  await p.click('#niteB [data-nite="sleep"]'); await p.waitForTimeout(300);
  check('…asleep: I’m up', /I’m up/.test(await p.textContent('#niteB')));
  await p.click('#niteB [data-nite="awake"]'); await p.waitForTimeout(300);
  await p.click('#niteSet'); await p.fill('#niteT', '07:20'); await p.click('#niteGo'); await p.waitForTimeout(300);
  check('…set the alarm from the phone', /7:20/.test(await p.textContent('#niteA')));
  await p.screenshot({path: path.join(__dirname, '.out', 'phone-r83-now.png')});
  await p.evaluate((x) => window.__go(x), 'Op'); await p.fill('#say', 'Make the alarm louder.'); /* R92: the button is gone; still callable */ await p.evaluate(() => document.getElementById('updGo').onclick()); await p.waitForTimeout(300);
  check('Op: “It’s an app update” files it', global.__upd === 'Make the alarm louder.');
  await p.evaluate((x) => window.__go(x), 'Now'); await p.waitForTimeout(300);
  await p.evaluate(() => window.__go('Start')); check('a You tab in the bar', await p.isVisible('nav [data-tab="You"]')); /* R96: tiles on Start */
  await p.evaluate((x) => window.__go(x), 'You'); await p.waitForTimeout(600);
  check('your level, rank and how far to the next', (await p.textContent('#yL')) === '7' && /Operator/.test(await p.textContent('#yRank')) && /380 XP to level 8/.test(await p.textContent('#yNext')));
  check('your ratings by area, and your streaks', (await p.$$('#yAreas .ya')).length === 2 && (await p.$$('#yStreaks > div')).length === 3);
  check('your journal: the latest entries', (await p.$$('#yJList .yj')).length === 2);
  await p.screenshot({path: path.join(__dirname, '.out', 'phone-r82-you.png'), fullPage: true});
  if(await p.$('#ySeg')) await p.click('#ySeg [data-ys="journal"]'); /* R92: Personal has groups */
  await p.click('#yJList [data-yje="j1"]'); await p.waitForTimeout(200);
  check('tap an entry: all of it, its thread, and Add to it', /Edited half of it/.test(await p.textContent('#yJList')) && await p.isVisible('[data-yjin="j1"]'));
  await p.fill('[data-yjin="j1"]', 'Posted it.'); await p.click('[data-yjgo="j1"]'); await p.waitForTimeout(300);
  check('adding to a thread goes to the Mac', global.__th && global.__th.id === 'j1' && global.__th.text === 'Posted it.', global.__th);
  await p.click('#yJSeg [data-yj="back"]'); await p.waitForTimeout(150);
  check('Came back: the time capsules that opened', (await p.$$('#yJList .yj')).length === 1 && /capsule/.test(await p.textContent('#yJList')));
  await p.screenshot({path: path.join(__dirname, '.out', 'phone-r82-journal.png'), fullPage: true});
  await b.close();
  report('Round 82 phone');
})();
