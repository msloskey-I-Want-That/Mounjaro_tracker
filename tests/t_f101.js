// Glucose monitor (Dexcom via Apple Health): the Shortcut can send first/avg/low/high glucose; Food & fitness shows glucose once data exists.
const { JSDOM } = require('jsdom'); const fs = require('fs');
const html = fs.readFileSync('/home/claude/live_five.html', 'utf-8');
let fails = 0; const check = (l, c) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable', url: 'https://example.com/', pretendToBeVisual: true,
    beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }); w.confirm = () => true; w.alert = () => {}; w.__noPreviewList = true;
      w.localStorage.setItem('mounjaro-sync-id', 'x'); w.__settingsData = {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; } });
  const errors = []; dom.window.addEventListener('error', e => errors.push(e.message)); await sleep(2500);
  const w = dom.window, doc = w.document, ev = s => w.eval(s), $ = id => doc.getElementById(id);
  const written = []; ev(`syncId = 'x'; window.__setDocImpl = (ref, data) => { window.__written.push(data); return Promise.resolve(); }`); w.__written = written;
  const today = ev('todayStr()');
  check('the glucose message has the right words', ev(`healthInboxMessage('glucose')`) === '{"fields":{"date":{"stringValue":"DATE"},"glucose":{"stringValue":"FIRSTGLUCOSE"},"glucoseAvg":{"stringValue":"GLUCOSEAVG"},"glucoseMin":{"stringValue":"GLUCOSELOW"},"glucoseMax":{"stringValue":"GLUCOSEHIGH"},"healthSyncedAt":{"stringValue":"NOW"}}}');
  check('the owner\'s full message is unchanged (no glucose words)', !/GLUCOSE/.test(ev(`healthInboxMessage('all')`)) && !/GLUCOSE/.test(ev(`healthInboxMessage('steps')`)));
  check('the setup sheet explains the glucose message', /FIRSTGLUCOSE/.test(ev('buildHealthSetupSheet()')) && !!$('copyHealthJsonGlucoseBtn'));
  await ev(`processHealthInbox({ date: '${today}', glucose: '96', glucoseAvg: '118.4', glucoseMin: '82', glucoseMax: '171', healthSyncedAt: new Date().toISOString() })`);
  const p = written[written.length - 1] || {};
  check('a glucose message is filed under the day', p.glucose === '96' && p.glucoseAvg === '118.4' && p.glucoseMin === '82' && p.glucoseMax === '171');
  const bad = written.length; await ev(`processHealthInbox({ date: '${today}', glucose: '5', glucoseAvg: '118', healthSyncedAt: new Date(Date.now()+60000).toISOString() })`);
  check('a nonsense reading (5) is ignored, a good one is kept', (written[written.length - 1] || {}).glucose === undefined && (written[written.length - 1] || {}).glucoseAvg === '118');
  ev(`entries = []; setAppModeLocal('fitness', 'Dad'); applyCardVisibility(); renderGlucoseTrend();`);
  const card = k => doc.querySelector('.stat-card[data-card-key="' + k + '"]');
  check('Food & fitness with no glucose data: glucose cards stay hidden', card('glucose').style.display === 'none' && card('dose').style.display === 'none');
  ev(`entries = [{ date: '${today}', glucose: '96', glucoseAvg: '118.4', glucoseMin: '82', glucoseMax: '171' }]; applyCardVisibility(); renderGlucoseTrend();`);
  check('...and appear once a reading exists, while dose stays hidden', card('glucose').style.display !== 'none' && card('dose').style.display === 'none');
  check('the glucose card shows the day average, low and high', /average\s*118/.test($('gtBody').textContent) && /low\s*82/.test($('gtBody').textContent) && /high\s*171/.test($('gtBody').textContent));
  ev(`setAppModeLocal('full', '')`);
  check('no script errors', errors.length === 0);
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
