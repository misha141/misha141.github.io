/* ============================================================
   Portfolio — interactions
   - seamless video fade-loop (rAF, no CSS transitions)
   - scroll reveal
   - nav scrolled state
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Video fade-loop ---------- */
  const video = document.getElementById('heroVideo');
  if (video) {
    const FADE_MS = 500;
    const FADE_OUT_LEAD = 0.55; // seconds before end
    let rafId = null;
    let fadingOut = false;

    function setOpacity(v) { video.style.opacity = String(v); }

    function animateTo(target) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      const start = parseFloat(video.style.opacity || '0');
      const t0 = performance.now();
      function step(now) {
        const p = Math.min(1, (now - t0) / FADE_MS);
        setOpacity(start + (target - start) * p);
        if (p < 1) { rafId = requestAnimationFrame(step); }
        else { rafId = null; }
      }
      rafId = requestAnimationFrame(step);
    }

    function startPlayback() {
      fadingOut = false;
      const p = video.play();
      if (p && typeof p.catch === 'function') { p.catch(function () {}); }
      animateTo(1);
    }

    video.addEventListener('loadeddata', startPlayback);
    if (video.readyState >= 2) { startPlayback(); }

    video.addEventListener('timeupdate', function () {
      if (!video.duration || fadingOut) return;
      const remaining = video.duration - video.currentTime;
      if (remaining <= FADE_OUT_LEAD) {
        fadingOut = true;
        animateTo(0);
      }
    });

    video.addEventListener('ended', function () {
      setOpacity(0);
      setTimeout(function () {
        try { video.currentTime = 0; } catch (e) {}
        const p = video.play();
        if (p && typeof p.catch === 'function') { p.catch(function () {}); }
        fadingOut = false;
        animateTo(1);
      }, 100);
    });
  }

  /* ---------- Nav scrolled state ---------- */
  const nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
