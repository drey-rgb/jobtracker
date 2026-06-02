/* JobTracker — marketing site behaviours (no framework) */
(function () {
  // Mobile nav toggle
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      document.querySelectorAll('.site-nav .links, .site-nav .actions')
        .forEach(function (el) { el.classList.toggle('open'); });
    });
  }

  // FAQ accordion
  function initFaq() {
    document.querySelectorAll('.faq-item .faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.closest('.faq-item');
        var ans = item.querySelector('.faq-a');
        var isOpen = item.classList.contains('open');
        // close siblings in same faq group
        var group = item.closest('.faq');
        if (group) {
          group.querySelectorAll('.faq-item.open').forEach(function (other) {
            if (other !== item) {
              other.classList.remove('open');
              other.querySelector('.faq-a').style.maxHeight = null;
            }
          });
        }
        if (isOpen) {
          item.classList.remove('open');
          ans.style.maxHeight = null;
        } else {
          item.classList.add('open');
          ans.style.maxHeight = ans.querySelector('.inner').scrollHeight + 'px';
        }
      });
    });
  }

  // Reveal on scroll
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || !els.length) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e, i) {
      e.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms';
      io.observe(e);
    });
  }

  // Fake video play
  function initVideo() {
    document.querySelectorAll('.video-frame').forEach(function (v) {
      v.addEventListener('click', function () {
        v.classList.add('playing');
        var play = v.querySelector('.play');
        if (play) play.style.display = 'none';
        var label = v.querySelector('.vlabel');
        if (label) label.innerHTML = '<span class="live"></span> Démo en lecture — 0:14 / 1:48';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initFaq();
    initReveal();
    initVideo();
  });
})();
