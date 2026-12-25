/* Oded Netzer — small enhancements for the research page.
   1. PDF links for papers whose file has not been uploaded yet are hidden in the HTML
      (data-pending). On the live server each one is checked; it appears as soon as the
      PDF is in the Papers folder, so no HTML edit is needed after uploading a file.
   2. Search box filters the publication lists.
   3. The section bar marks the section currently on screen. */
(function () {
  'use strict';

  // 1. Reveal pending PDF links once the file exists.
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    document.querySelectorAll('a[data-pending]').forEach(function (a) {
      fetch(a.href, { method: 'HEAD', cache: 'no-cache' })
        .then(function (r) { if (r.ok) { a.hidden = false; a.removeAttribute('data-pending'); } })
        .catch(function () {});
    });
  }

  // 2. Search.
  var input = document.getElementById('pub-search');
  if (input) {
    var items = Array.prototype.slice.call(document.querySelectorAll('.pub[data-search]'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.year-group'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('.pub-section'));
    var status = document.getElementById('search-status');
    var none = document.getElementById('no-results');
    var fold = function (s) {
      return s.normalize ? s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : s.toLowerCase();
    };
    var run = function () {
      var terms = fold(input.value.trim()).split(/\s+/).filter(Boolean);
      var shown = 0;
      items.forEach(function (li) {
        var hay = li.getAttribute('data-search');
        var ok = terms.every(function (t) { return hay.indexOf(t) !== -1; });
        li.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector('.pub:not([hidden])'); });
      sections.forEach(function (s) { s.hidden = !s.querySelector('.pub:not([hidden])'); });
      if (terms.length) {
        status.textContent = shown === 1 ? '1 match' : shown + ' matches';
      } else {
        status.textContent = '';
      }
      none.hidden = shown !== 0;
    };
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { input.value = ''; run(); }
    });
  }

  // 3. Current section in the sticky bar: the last section whose top has scrolled past the bar.
  var links = document.querySelectorAll('.subnav-links a');
  if (links.length) {
    var secs = Array.prototype.slice.call(document.querySelectorAll('.pub-section'));
    var ticking = false;
    var mark = function () {
      ticking = false;
      var line = 140, current = null;
      secs.forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top <= line) current = s.id; });
      links.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + current); });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    window.addEventListener('hashchange', mark);
    mark();
  }
})();
