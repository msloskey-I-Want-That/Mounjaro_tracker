// Settings > "Start fresh on this phone": drops this phone's account and local data, keeps the cloud data, shows Welcome for a new account.
const { JSDOM } = require('jsdom'); const fs = require('fs');
const html = fs.readFileSync('/home/claude/live_five.html', 'utf-8');
let fails = 0; const check = (l, c) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let reloaded = 0, confirmAnswer = true, confirmText = '';
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable', url: 'https://example.com/', pretendToBeVisual: true,
    beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }); w.confirm = m => { confirmText = m; return confirmAnswer; }; w.alert = () => {}; w.__noPreviewList = true;
      w.localStorage.setItem('mounjaro-sync-id', 'owner-id-123'); w.localStorage.setItem('mounjaro-draft', 'owner workout'); w.localStorage.setItem('fit-gym-link', 'keep'); w.__settingsData = {};
      w.__reloadHook = () => { reloaded++; }; w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; } });
  const errors = []; dom.window.addEventListener('error', e => errors.push(e.message)); await sleep(2300);
  const w = dom.window, doc = w.document, ev = s => w.eval(s), $ = id => doc.getElementById(id);
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const btn = $('startFreshBtn');
  check('Settings has a Start fresh button', !!btn);
  confirmAnswer = false; click(btn); await sleep(50);
  check('the confirm shows the old Sync ID so it can be reopened', /owner-id-123/.test(confirmText));
  check('Cancel changes nothing', w.localStorage.getItem('mounjaro-sync-id') === 'owner-id-123' && reloaded === 0 && w.localStorage.getItem('mounjaro-draft') === 'owner workout');
  confirmAnswer = true; click(btn); await sleep(50);
  check('OK removes this phone\'s Sync ID', w.localStorage.getItem('mounjaro-sync-id') === null);
  check('OK clears the old account\'s local data', w.localStorage.getItem('mounjaro-draft') === null);
  check('device-only items survive', w.localStorage.getItem('fit-gym-link') === 'keep');
  check('the app reloads', reloaded === 1);
  check('no script errors', errors.length === 0);
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
