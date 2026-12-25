/* Light and dark theme toggle (reveal.js handles the chart draw-ins).
   It follows the OS until the visitor chooses, then remembers the choice in
   localStorage. The inline script in each page's <head> applies a saved choice
   before first paint; this file wires up the button. */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'theme';
  var BAR = { light: '#f4f4f1', dark: '#222221' };
  var os = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var iconTimer;

  function read() {
    try {
      var value = window.localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function save(value) {
    try {
      window.localStorage.setItem(KEY, value);
    } catch (e) {
      /* Storage is blocked: the theme still switches on this page. */
    }
  }

  function chosen() {
    var value = root.getAttribute('data-theme');
    return value === 'light' || value === 'dark' ? value : null;
  }

  function active() {
    return chosen() || (os && os.matches ? 'dark' : 'light');
  }

  function sync() {
    var dark = active() === 'dark';
    var choice = chosen();
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    var i;

    for (i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', dark ? 'true' : 'false');
    }

    /* With a saved choice every theme-color meta matches it; without one,
       each meta keeps the colour for its own media query. */
    for (i = 0; i < metas.length; i++) {
      var media = metas[i].getAttribute('media') || '';
      metas[i].setAttribute('content', BAR[choice || (media.indexOf('dark') > -1 ? 'dark' : 'light')]);
    }
  }

  function apply(next) {
    root.setAttribute('data-theme', next);
    save(next);
    sync();
  }

  /* The theme the latest click asked for, and how many transition callbacks
     are still queued, so rapid clicks always end on the last click's theme. */
  var wanted = null;
  var queued = 0;
  var fadeToken = 0;

  function toggle() {
    var next = (wanted || active()) === 'dark' ? 'light' : 'dark';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      wanted = null;
      apply(next);
      return;
    }

    /* Feedback on the button: the incoming icon turns in (site.css). */
    root.classList.add('theme-switching');
    window.clearTimeout(iconTimer);
    iconTimer = window.setTimeout(function () {
      root.classList.remove('theme-switching');
    }, 400);

    if (document.startViewTransition) {
      /* The whole page cross-fades to the new theme (opacity only), so the
         brightness change is eased rather than a jump. */
      var token = ++fadeToken;
      var done = function () {
        if (token === fadeToken) root.classList.remove('theme-vt');
      };

      wanted = next;
      queued++;
      root.classList.add('theme-vt');
      var transition = document.startViewTransition(function () {
        queued--;
        apply(wanted || next);
        if (!queued) wanted = null;
      });
      transition.finished.then(done, done);
      return;
    }

    apply(next);
  }

  function init() {
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', toggle);
    }
    sync();
  }

  /* Follow the OS live while no choice is saved. */
  if (os) {
    var onOsChange = function () {
      if (!chosen()) sync();
    };
    if (os.addEventListener) os.addEventListener('change', onOsChange);
    else if (os.addListener) os.addListener(onOsChange);
  }

  /* Keep other open tabs in step with a choice made here. */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    var value = read();
    if (value) root.setAttribute('data-theme', value);
    else root.removeAttribute('data-theme');
    sync();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
