// New account on "Everything": Welcome asks for the person's own weights (never the owner's 242/197) and starts an empty routine.
const { JSDOM } = require('jsdom'); const fs = require('fs');
const html = fs.readFileSync('/home/claude/live_five.html', 'utf-8');
let fails = 0; const check = (l, c) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable', url: 'https://example.com/', pretendToBeVisual: true,
    beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }); w.confirm = () => true; w.alert = () => {}; w.__noPreviewList = true; w.__settingsData = {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; } });
  const errors = []; dom.window.addEventListener('error', e => errors.push(e.message)); await sleep(2500);
  const w = dom.window, doc = w.document, ev = s => w.eval(s), $ = id => doc.getElementById(id);
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  ev(`window.__setDocImpl = () => Promise.resolve(); showSyncModal(true)`); await sleep(30);
  check('Everything is selected and the weight fields are visible', doc.querySelector('.welcome-mode-chip[data-mode-choice="full"]').classList.contains('on') && $('welcomeWeightFields').style.display !== 'none');
  click(doc.querySelector('.welcome-mode-chip[data-mode-choice="exercise"]')); await sleep(20);
  check('Workouts only hides them', $('welcomeWeightFields').style.display === 'none');
  click(doc.querySelector('.welcome-mode-chip[data-mode-choice="full"]')); await sleep(20);
  check('back on Everything they show again', $('welcomeWeightFields').style.display !== 'none');
  $('welcomeName').value = 'Dad'; click($('useNewIdBtn')); await sleep(50);
  check('the weight error shows and no account was made', $('welcomeWeightErr').style.display !== 'none' && !w.localStorage.getItem('mounjaro-sync-id'));
  $('welcomeStartWeight').value = '210'; $('welcomeGoalWeight').value = '180'; click($('useNewIdBtn')); await sleep(80);
  check('his own weights are used, not 242/197', ev('baselineWeight') === 210 && ev('goalWeight') === 180);
  check('Everything mode and a build-your-own routine', ev('appMode') === 'full' && ev('workoutPlanMode') === 'custom');
  check('no script errors', errors.length === 0);
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
