/* Draw-ins for charts, diagrams and case covers, the site's only other script.
   Each [data-reveal] block and .case-cover gets .is-in once, when enough of it
   scrolls into view; the CSS transitions in site.css do the drawing. The
   inline script in each page's <head> adds .motion to <html> only when
   JavaScript runs, reduced motion is off and IntersectionObserver exists,
   so without it (or if this file never loads) every chart is simply shown
   finished. */
(function () {
  'use strict';

  var root = document.documentElement;
  var BLOCKS = '[data-reveal], .case-cover';
  window.revealReady = true;

  function showAll() {
    var blocks = document.querySelectorAll(BLOCKS);
    for (var i = 0; i < blocks.length; i++) blocks[i].classList.add('is-in');
  }

  function reveal(block) {
    block.classList.add('is-in');
  }

  function init() {
    if (!root.classList.contains('motion') || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        reveal(entries[i].target);
        observer.unobserve(entries[i].target);
      }
    }, { threshold: 0.35 });

    var blocks = document.querySelectorAll(BLOCKS);
    for (var j = 0; j < blocks.length; j++) observer.observe(blocks[j]);

    /* If reduced motion is switched on mid-visit, finish everything at once. */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce) {
      var onChange = function () {
        if (!reduce.matches) return;
        observer.disconnect();
        root.classList.remove('motion');
        showAll();
      };
      if (reduce.addEventListener) reduce.addEventListener('change', onChange);
      else if (reduce.addListener) reduce.addListener(onChange);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
