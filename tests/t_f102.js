// "Copy everything message": one message with every health number plus glucose (one Shortcut sends it all; a second send would replace the first).
const { JSDOM } = require('jsdom'); const fs = require('fs');
const html = fs.readFileSync('/home/claude/live_five.html', 'utf-8');
let fails = 0; const check = (l, c) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable', url: 'https://example.com/', pretendToBeVisual: true,
    beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }); w.confirm = () => true; w.alert = () => {}; w.__noPreviewList = true;
      w.localStorage.setItem('mounjaro-sync-id', 'x'); w.__settingsData = {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; } });
  const errors = []; dom.window.addEventListener('error', e => errors.push(e.message)); await sleep(2500);
  const w = dom.window, doc = w.document, ev = s => w.eval(s);
  const m = JSON.parse(ev(`healthInboxMessage('everything')`)).fields, keys = Object.keys(m);
  check('the everything message has every health number and every glucose number', ['steps','restHR','sleepHrs','healthMin','sleepScore','activeCal','distanceMi','hrv','glucose','glucoseAvg','glucoseMin','glucoseMax','date','healthSyncedAt'].every(k => keys.includes(k)));
  check('each word is a capital placeholder', keys.every(k => /^[A-Z]+$/.test(m[k].stringValue)));
  check('the button and the setup sheet line exist', !!doc.getElementById('copyHealthJsonEverythingBtn') && /everything in one/.test(ev('buildHealthSetupSheet()')));
  check('the owner\'s "all" message is unchanged (no glucose words)', !/GLUCOSE/.test(ev(`healthInboxMessage('all')`)));
  check('no script errors', errors.length === 0);
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
