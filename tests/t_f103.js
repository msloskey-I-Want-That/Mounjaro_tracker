// Home Glucose card: a dedicated card for glucose-monitor data (average, first, low, high, 7-day bars), shown only once a monitor has sent data.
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
  const today = ev('todayStr()'), card = $('glucoseTodayCard');
  check('the Glucose card exists on Home', !!card && card.dataset.cardKey === 'glucoseToday');
  ev(`entries = []; applyCardVisibility(); renderGlucoseTrend();`);
  check('with no monitor data the card is hidden', card.classList.contains('gt-empty'));
  ev(`entries = [{ date: '${today}', glucose: '96', glucoseAvg: '118.4', glucoseMin: '82', glucoseMax: '171' }]; applyCardVisibility(); renderGlucoseTrend();`);
  check('with monitor data the card shows', !card.classList.contains('gt-empty') && card.style.display !== 'none');
  const t = $('gtodayBody').textContent;
  check('it shows the average, first, low and high', /118/.test(t) && /First\s*96/.test(t) && /Low\s*82/.test(t) && /High\s*171/.test(t) && /Today/.test(t));
  ev(`entries = [180,150,120,90,65].map((g,i) => ({ date: lbAddDays('${today}', i - 4), glucoseAvg: String(g) })); renderGlucoseTrend();`);
  check('five days show a daily-average bar chart and flags out-of-range in coral', /Daily average, last 5 days/.test($('gtodayBody').textContent) && /var\(--coral\)/.test($('gtodayBody').innerHTML));
  ev(`setAppModeLocal('fitness', 'Dad'); applyCardVisibility();`);
  check('Food & fitness shows it once data exists', card.style.display !== 'none');
  ev(`entries = []; applyCardVisibility(); renderGlucoseTrend();`);
  check('Food & fitness hides it with no data', card.style.display === 'none' || card.classList.contains('gt-empty'));
  ev(`entries = [{ date: '${today}', glucoseAvg: '118' }]; setAppModeLocal('exercise', ''); applyCardVisibility();`);
  check('Workouts only never shows it', card.style.display === 'none');
  ev(`setAppModeLocal('full', ''); hideCard('glucoseToday'); applyCardVisibility();`);
  check('it can be hidden with the card menu like any other card', card.style.display === 'none' && !!ev(`CARD_CATALOG.glucoseToday`));
  check('no script errors', errors.length === 0);
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
