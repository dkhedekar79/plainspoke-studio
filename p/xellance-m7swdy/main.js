/* Xellance Barbers: design preview by Plainspoke Studio */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- Open now / closed (Europe/London) ---------------- */
  // Hours from Google Business Profile and Instagram bio: Mon-Sat 9:00-18:30, Sun 10:00-17:00
  var HOURS = { 0: [600, 1020], 1: [540, 1110], 2: [540, 1110], 3: [540, 1110], 4: [540, 1110], 5: [540, 1110], 6: [540, 1110] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function londonNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: wd, min: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  function updateStatus() {
    var n = londonNow(), h = HOURS[n.day], open = n.min >= h[0] && n.min < h[1], text;
    if (open) {
      text = (h[1] - n.min <= 45 ? 'Closing soon' : 'Open now') + ' · until ' + fmt(h[1]);
    } else if (n.min < h[0]) {
      text = 'Closed · opens ' + fmt(h[0]) + ' today';
    } else {
      var nd = (n.day + 1) % 7;
      text = 'Closed · opens ' + fmt(HOURS[nd][0]) + ' tomorrow';
    }
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
      var t = $('[data-status-text]', el); if (t) t.textContent = text;
    });
    $$('[data-hours] li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-day') === n.day); });
  }
  updateStatus();
  setInterval(updateStatus, 60000);
  var yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- Fit the giant wordmark to the viewport ---------------- */
  function fitText() {
    $$('[data-fit]').forEach(function (el) {
      var parent = el.parentElement, avail = parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) - parseFloat(getComputedStyle(parent).paddingRight);
      el.style.fontSize = '100px';
      var inner = el.firstElementChild || el;
      var w = inner.getBoundingClientRect().width;
      if (w) el.style.fontSize = Math.floor(100 * avail / w * 0.99) + 'px';
    });
  }

  /* split hero word into masked chars */
  $$('[data-fit] > span').forEach(function (span) {
    var txt = span.textContent; span.textContent = '';
    txt.split('').forEach(function (ch) {
      var m = document.createElement('span'); m.className = 'mask';
      var c = document.createElement('span'); c.className = 'char'; c.textContent = ch;
      m.appendChild(c); span.appendChild(m);
    });
  });
  fitText();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);
  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { fitText(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 150); });

  /* split statement into words */
  $$('[data-words]').forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    };
    walk(el);
  });

  /* ---------------- Mobile menu ---------------- */
  var menuBtn = $('.nav__menu'), menu = $('#menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------------- Lightbox ---------------- */
  var shots = $$('.shot'), lb = $('.lightbox'), lbImg = $('img', lb), lbCap = $('[data-lb-caption]', lb), lbIndex = 0, lastFocus;
  function showShot(i) {
    lbIndex = (i + shots.length) % shots.length;
    var img = $('img', shots[lbIndex]);
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbCap.textContent = (lbIndex + 1) + ' / ' + shots.length + '  ·  ' + img.alt;
  }
  function openLb(i) { lastFocus = document.activeElement; showShot(i); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); $('.lightbox__close').focus(); if (lenis) lenis.stop(); }
  function closeLb() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); if (lastFocus) lastFocus.focus(); }
  shots.forEach(function (s, i) {
    s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button');
    s.setAttribute('aria-label', 'Open photo: ' + $('img', s).alt);
    s.addEventListener('click', function () { openLb(i); });
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
  });
  $('.lightbox__close').addEventListener('click', closeLb);
  $$('[data-lb]', lb).forEach(function (b) { b.addEventListener('click', function () { showShot(lbIndex + parseInt(b.getAttribute('data-lb'), 10)); }); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (lb.classList.contains('is-open')) closeLb(); else if (document.body.classList.contains('menu-open')) setMenu(false); }
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') showShot(lbIndex + 1);
    if (e.key === 'ArrowLeft') showShot(lbIndex - 1);
  });

  var lenis = null;

  /* ---------------- Motion (GSAP) ---------------- */
  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('js'); return; }
    var gsap = window.gsap; gsap.registerPlugin(ScrollTrigger);

    if (reduce) {
      gsap.set('[data-reveal], [data-hero-fade], .hero__word .char', { clearProps: 'all', opacity: 1 });
      navBehaviour(gsap);
      return;
    }

    /* smooth scroll */
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href'); if (id.length < 2) return;
          var t = $(id); if (!t) return; e.preventDefault();
          lenis.scrollTo(t, { offset: id === '#top' ? 0 : -10, duration: 1.4 });
        });
      });
    }

    /* hero intro */
    var heroImgs = $$('.hero__media img');
    gsap.set('.hero__word .char', { y: 0, yPercent: 105 });
    var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    intro.fromTo('.hero__media', { clipPath: 'inset(12% 8% 12% 8%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.8, ease: 'expo.inOut' })
      .to('.hero__word .char', { yPercent: 0, duration: 1.3, stagger: 0.055 }, '-=1.0')
      .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, '-=1.0');

    /* slow crossfade between the two hero portraits */
    if (heroImgs.length > 1) {
      var cur = 0;
      gsap.set(heroImgs, { opacity: function (i) { return i === 0 ? 1 : 0; } });
      heroImgs.forEach(function (img) { gsap.fromTo(img, { scale: 1.0 }, { scale: 1.08, duration: 14, ease: 'none', repeat: -1, yoyo: true }); });
      setInterval(function () {
        var next = (cur + 1) % heroImgs.length;
        gsap.to(heroImgs[cur], { opacity: 0, duration: 1.6, ease: 'power2.inOut' });
        gsap.to(heroImgs[next], { opacity: 1, duration: 1.6, ease: 'power2.inOut' });
        cur = next;
      }, 6500);
    }

    /* hero parallax out */
    gsap.to('.hero__word h1', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* generic reveals */
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }); }
    });

    /* word-by-word statement */
    $$('[data-words]').forEach(function (el) {
      gsap.fromTo($$('.w', el), { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });

    /* clip reveal + parallax images */
    $$('[data-clip]').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    $$('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var band = $('[data-band]');
    if (band) gsap.fromTo(band, { yPercent: -10, scale: 1.12 }, { yPercent: 10, scale: 1, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
    var ctaBg = $('[data-cta-bg]');
    if (ctaBg) gsap.fromTo(ctaBg, { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* count up stats */
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-dec'), 10) || 0, o = { v: 0 };
      el.textContent = (0).toFixed(dec);
      gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = o.v.toFixed(dec); } });
    });

    /* marquee, speed reacts to scroll velocity */
    var track = $('.marquee__track');
    if (track) {
      var group = $('.marquee__group', track);
      track.appendChild(group.cloneNode(true)).setAttribute('aria-hidden', 'true');
      var loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
      var dir = 1;
      ScrollTrigger.create({
        trigger: '.marquee', start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) {
          var v = self.getVelocity(); dir = v < 0 ? -1 : 1;
          var boost = Math.min(Math.abs(v) / 250, 5);
          gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.2, overwrite: true, onComplete: function () { gsap.to(loop, { timeScale: dir, duration: 1.2 }); } });
        }
      });
    }

    /* horizontal gallery (desktop only) */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      var pin = $('.work__pin'), trk = $('.work__track'), bar = $('.progress i');
      var dist = function () { return Math.max(0, trk.scrollWidth - window.innerWidth); };
      var tween = gsap.to(trk, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'center center', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { if (bar) gsap.set(bar, { scaleX: self.progress }); }
        }
      });
      return function () { tween.scrollTrigger && tween.scrollTrigger.kill(); gsap.set(trk, { x: 0 }); };
    });

    navBehaviour(gsap);
    window.addEventListener('load', function () { fitText(); ScrollTrigger.refresh(); });
  }

  function navBehaviour(gsap) {
    var nav = $('.nav'), lastY = 0;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var y = self.scroll();
        nav.classList.toggle('is-scrolled', y > 80);
        var down = y > lastY;
        nav.classList.toggle('is-hidden', down && y > window.innerHeight * 0.9 && !document.body.classList.contains('menu-open'));
        lastY = y;
      }
    });
  }

  /* ---------------- Cursor, magnetic buttons, service preview (desktop) ---------------- */
  function initPointer() {
    if (!finePointer || reduce || !window.gsap) return;
    var gsap = window.gsap;
    root.classList.add('has-cursor');
    var cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    var dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    var preview = $('.preview'), pImg = $('img', preview);
    var px = gsap.quickTo(preview, 'left', { duration: 0.5, ease: 'power3' }), py = gsap.quickTo(preview, 'top', { duration: 0.5, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { cur.classList.add('is-active'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); px(e.clientX + 140); py(e.clientY); });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      cur.classList.toggle('is-view', !!t.closest('.shot'));
      cur.classList.toggle('is-link', !t.closest('.shot') && !!t.closest('a, button'));
    });
    document.documentElement.addEventListener('mouseleave', function () { cur.classList.remove('is-active'); });

    $$('.magnetic').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', function (e) { var r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
      el.addEventListener('mouseleave', function () { mx(0); my(0); });
    });

    $$('.menu-row[data-img]').forEach(function (row) {
      row.addEventListener('mouseenter', function () { pImg.src = row.getAttribute('data-img'); preview.classList.add('is-on'); });
      row.addEventListener('mouseleave', function () { preview.classList.remove('is-on'); });
    });
  }

  function boot() { initMotion(); initPointer(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
