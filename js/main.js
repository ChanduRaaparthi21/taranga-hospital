/* ============================================================
   TARANGA CHILDREN'S HOSPITAL — Animation Engine v3
   Smooth, spring-based, physics-feel animations
   ============================================================ */

/* ── Easing curves ──────────────────────────────────────────── */
const ease = {
  outCubic:  t => 1 - Math.pow(1 - t, 3),
  outQuart:  t => 1 - Math.pow(1 - t, 4),
  outSpring: t => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1
      : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
};

/* ── Lightweight tweener ────────────────────────────────────── */
function tween(from, to, duration, easeFn, onUpdate, onDone) {
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    onUpdate(from + (to - from) * easeFn(t));
    if (t < 1) requestAnimationFrame(step);
    else if (onDone) onDone();
  }
  requestAnimationFrame(step);
}

/* ── Custom smooth scroll ───────────────────────────────────── */
function smoothScrollTo(targetY, duration = 700) {
  tween(window.scrollY, targetY, duration, ease.outQuart,
    y => window.scrollTo(0, y));
}

document.addEventListener('DOMContentLoaded', () => {

  /* ════════════════════════════════════════
     1. MOBILE NAV — slide + fade
  ════════════════════════════════════════ */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    // Prepare nav for animation
    Object.assign(navLinks.style, {
      transition: 'opacity .32s cubic-bezier(.22,1,.36,1), transform .38s cubic-bezier(.34,1.56,.64,1)',
      transformOrigin: 'top center',
    });

    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.contains('open');
      if (!isOpen) {
        navLinks.style.opacity = '0';
        navLinks.style.transform = 'scaleY(.88) translateY(-12px)';
        navLinks.classList.add('open');
        requestAnimationFrame(() => {
          navLinks.style.opacity = '1';
          navLinks.style.transform = 'scaleY(1) translateY(0)';
        });
        // Animate hamburger bars into X
        const bars = hamburger.querySelectorAll('span');
        bars[0].style.cssText = 'transform:rotate(45deg) translate(5px,5px);';
        bars[1].style.cssText = 'opacity:0; transform:scaleX(0);';
        bars[2].style.cssText = 'transform:rotate(-45deg) translate(5px,-5px);';
      } else {
        navLinks.style.opacity = '0';
        navLinks.style.transform = 'scaleY(.88) translateY(-12px)';
        setTimeout(() => navLinks.classList.remove('open'), 320);
        const bars = hamburger.querySelectorAll('span');
        bars[0].style.cssText = '';
        bars[1].style.cssText = '';
        bars[2].style.cssText = '';
      }
    });

    document.addEventListener('click', e => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.style.opacity = '0';
        navLinks.style.transform = 'scaleY(.88) translateY(-12px)';
        setTimeout(() => navLinks.classList.remove('open'), 320);
        hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
      }
    });
  }

  /* ════════════════════════════════════════
     2. NAVBAR — progressive shadow + shrink
  ════════════════════════════════════════ */
  const navbar = document.querySelector('.navbar');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    navbar?.classList.toggle('scrolled', sy > 40);

    // Hide navbar on fast scroll down, show on scroll up
    if (sy > 200) {
      if (sy > lastScroll + 6) {
        navbar.style.transform = 'translateY(-100%)';
      } else if (sy < lastScroll - 4) {
        navbar.style.transform = 'translateY(0)';
      }
    } else {
      navbar.style.transform = 'translateY(0)';
    }
    lastScroll = sy;
  }, { passive: true });

  if (navbar) {
    navbar.style.transition = 'transform .4s cubic-bezier(.22,1,.36,1), box-shadow .3s';
  }

  /* ════════════════════════════════════════
     3. SMOOTH SCROLL — anchor links
  ════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const sel = link.getAttribute('href');
      if (sel === '#') return;
      const target = document.querySelector(sel);
      if (!target) return;
      e.preventDefault();
      const offset = 76;
      const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
      smoothScrollTo(targetY, 760);
      navLinks?.classList.remove('open');
    });
  });

  /* ════════════════════════════════════════
     4. ACTIVE NAV HIGHLIGHT
  ════════════════════════════════════════ */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }, { passive: true });

  /* ════════════════════════════════════════
     5. SCROLL REVEAL — spring entrance
        Supports: fade-up, fade-left, fade-right, zoom-in, flip-up
  ════════════════════════════════════════ */
  const VARIANTS = {
    default:    { opacity:[0,1], y:[40,0] },
    'fade-left':{ opacity:[0,1], x:[-50,0] },
    'fade-right':{ opacity:[0,1], x:[50,0] },
    'zoom-in':  { opacity:[0,1], scale:[0.82,1] },
    'flip-up':  { opacity:[0,1], y:[60,0], rotateX:[18,0] },
  };

  function applyRevealInit(el) {
    const v = VARIANTS[el.dataset.variant] || VARIANTS.default;
    el.style.willChange = 'transform, opacity';
    el.style.opacity = v.opacity ? v.opacity[0] : 1;
    const parts = [];
    if (v.y)       parts.push(`translateY(${v.y[0]}px)`);
    if (v.x)       parts.push(`translateX(${v.x[0]}px)`);
    if (v.scale)   parts.push(`scale(${v.scale[0]})`);
    if (v.rotateX) parts.push(`perspective(600px) rotateX(${v.rotateX[0]}deg)`);
    if (parts.length) el.style.transform = parts.join(' ');
  }

  function applyRevealDone(el) {
    const delay = parseFloat(el.dataset.delay || 0) * 1000;
    const dur   = parseFloat(el.dataset.dur || 680);
    const v = VARIANTS[el.dataset.variant] || VARIANTS.default;

    setTimeout(() => {
      el.style.transition = `opacity ${dur}ms cubic-bezier(.22,1,.36,1), transform ${dur}ms cubic-bezier(.34,1.28,.64,1)`;
      el.style.opacity = v.opacity ? v.opacity[1] : 1;
      const parts = [];
      if (v.y)       parts.push(`translateY(${v.y[1]}px)`);
      if (v.x)       parts.push(`translateX(${v.x[1]}px)`);
      if (v.scale)   parts.push(`scale(${v.scale[1]})`);
      if (v.rotateX) parts.push(`perspective(600px) rotateX(${v.rotateX[1]}deg)`);
      el.style.transform = parts.length ? parts.join(' ') : 'none';
      el.classList.add('in-view');

      // Clean up will-change after animation
      setTimeout(() => { el.style.willChange = 'auto'; }, dur + delay + 200);
    }, delay);
  }

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        applyRevealDone(entry.target);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });

  // Apply to .reveal elements
  document.querySelectorAll('.reveal').forEach(el => {
    applyRevealInit(el);
    revealObs.observe(el);
  });

  // Also support old .fade-in from v1
  document.querySelectorAll('.fade-in').forEach(el => {
    el.classList.add('reveal');
    applyRevealInit(el);
    revealObs.observe(el);
  });

  /* ════════════════════════════════════════
     6. COUNTER ANIMATION — eased count-up
  ════════════════════════════════════════ */
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const dur    = 1600;
      tween(0, target, dur, ease.outCubic, v => {
        el.textContent = Math.floor(v) + suffix;
      }, () => { el.textContent = target + suffix; });
      counterObs.unobserve(el);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('[data-count]').forEach(el => counterObs.observe(el));

  /* ════════════════════════════════════════
     7. PARALLAX — hero blobs + toy floats
  ════════════════════════════════════════ */
  const blobs = document.querySelectorAll('.hero-blob');
  const toys  = document.querySelectorAll('.toy-float');

  let rafPending = false;
  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      const sy = window.scrollY;
      blobs.forEach((b, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        b.style.transform = `translateY(${sy * 0.18 * dir}px)`;
      });
      toys.forEach((t, i) => {
        const speed = 0.06 + i * 0.018;
        t.style.transform = `translateY(${sy * speed}px)`;
      });
      rafPending = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ════════════════════════════════════════
     8. STAGGERED CARD ENTRANCES
  ════════════════════════════════════════ */
  function staggerGroup(gridSel, cardSel, delayStep = 90) {
    const grid = document.querySelector(gridSel);
    if (!grid) return;
    const cards = grid.querySelectorAll(cardSel);
    cards.forEach(c => {
      c.style.opacity = '0';
      c.style.transform = 'translateY(32px) scale(0.96)';
      c.style.transition = 'opacity .62s cubic-bezier(.22,1,.36,1), transform .62s cubic-bezier(.34,1.3,.64,1)';
    });
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        cards.forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'none';
          }, i * delayStep);
        });
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    obs.observe(grid);
  }

  staggerGroup('.kids-grid',    '.kid-card',    110);
  staggerGroup('.services-grid','.svc-card',     90);
  staggerGroup('.reviews-grid', '.review-card',  75);
  staggerGroup('.about-features','.feat-card',  100);
  staggerGroup('.testimonials', '.testi',        80);

  /* ════════════════════════════════════════
     9. MAGNETIC BUTTON EFFECT — call-to-action btns
  ════════════════════════════════════════ */
  document.querySelectorAll('.btn-coral, .fab-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r   = btn.getBoundingClientRect();
      const dx  = (e.clientX - r.left - r.width  / 2) * 0.3;
      const dy  = (e.clientY - r.top  - r.height / 2) * 0.3;
      btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
      btn.style.transform  = '';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });

  /* ════════════════════════════════════════
     10. CARD TILT on hover (3D)
  ════════════════════════════════════════ */
  document.querySelectorAll('.svc-card, .review-card, .kid-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left) / r.width  - 0.5;
      const y  = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform   = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 5}deg) translateY(-6px) scale(1.02)`;
      card.style.transition  = 'transform .1s linear';
      card.style.boxShadow   = `${-x * 14}px ${-y * 14}px 36px rgba(30,42,58,.14)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition  = 'transform .55s cubic-bezier(.34,1.28,.64,1), box-shadow .55s';
      card.style.transform   = '';
      card.style.boxShadow   = '';
    });
  });

  /* ════════════════════════════════════════
     11. OPD ROW — slide-in on scroll
  ════════════════════════════════════════ */
  const opdRows = document.querySelectorAll('.opd-row, .opd-fee');
  opdRows.forEach(r => {
    r.style.opacity   = '0';
    r.style.transform = 'translateX(-28px)';
    r.style.transition = 'none';
  });
  const opdObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const rows = entry.target.querySelectorAll('.opd-row, .opd-fee');
      rows.forEach((r, i) => {
        setTimeout(() => {
          r.style.transition = 'opacity .54s cubic-bezier(.22,1,.36,1), transform .54s cubic-bezier(.34,1.3,.64,1)';
          r.style.opacity    = '1';
          r.style.transform  = 'translateX(0)';
        }, i * 100);
      });
      opdObs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  const opdTimes = document.querySelector('.opd-times');
  if (opdTimes) opdObs.observe(opdTimes);

  /* ════════════════════════════════════════
     12. TESTIMONIAL SLIDE-IN
  ════════════════════════════════════════ */
  const testiObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.testi').forEach((t, i) => {
        t.style.opacity   = '0';
        t.style.transform = 'translateX(-20px)';
        setTimeout(() => {
          t.style.transition = 'opacity .5s cubic-bezier(.22,1,.36,1), transform .5s cubic-bezier(.34,1.3,.64,1)';
          t.style.opacity    = '1';
          t.style.transform  = 'none';
        }, i * 110);
      });
      testiObs.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  const testiWrap = document.querySelector('.testimonials');
  if (testiWrap) testiObs.observe(testiWrap);

  /* ════════════════════════════════════════
     13. HERO VISUAL — staggered entrance
  ════════════════════════════════════════ */
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    heroVisual.style.opacity   = '0';
    heroVisual.style.transform = 'translateY(36px) scale(0.96)';
    heroVisual.style.transition = 'none';
    setTimeout(() => {
      heroVisual.style.transition = 'opacity .9s cubic-bezier(.22,1,.36,1), transform .9s cubic-bezier(.34,1.2,.64,1)';
      heroVisual.style.opacity    = '1';
      heroVisual.style.transform  = 'none';
    }, 200);
  }

  // Hero chips pop in sequence
  document.querySelectorAll('.hero-chip').forEach((chip, i) => {
    chip.style.opacity   = '0';
    chip.style.transform = 'scale(0.5)';
    chip.style.transition = 'none';
    setTimeout(() => {
      chip.style.transition = 'opacity .6s cubic-bezier(.34,1.56,.64,1), transform .6s cubic-bezier(.34,1.56,.64,1)';
      chip.style.opacity    = '1';
      chip.style.transform  = 'scale(1)';
    }, 600 + i * 200);
  });

  // Hero kids images
  document.querySelectorAll('.hero-kids-img').forEach((img, i) => {
    img.style.opacity   = '0';
    img.style.transform = 'scale(0.8) translateY(20px)';
    img.style.transition = 'none';
    setTimeout(() => {
      img.style.transition = 'opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.34,1.3,.64,1)';
      img.style.opacity    = '1';
      img.style.transform  = 'none';
    }, 400 + i * 180);
  });

  /* ════════════════════════════════════════
     14. TICKER — pause on hover
  ════════════════════════════════════════ */
  const tickerInner = document.querySelector('.ticker-inner');
  if (tickerInner) {
    tickerInner.parentElement.addEventListener('mouseenter', () => {
      tickerInner.style.animationPlayState = 'paused';
    });
    tickerInner.parentElement.addEventListener('mouseleave', () => {
      tickerInner.style.animationPlayState = 'running';
    });
  }

  /* ════════════════════════════════════════
     15. FAB — entrance bounce
  ════════════════════════════════════════ */
  const fab = document.querySelector('.fab-btn');
  if (fab) {
    fab.style.opacity   = '0';
    fab.style.transform = 'scale(0) translateY(24px)';
    fab.style.transition = 'none';
    setTimeout(() => {
      fab.style.transition = 'opacity .6s cubic-bezier(.34,1.56,.64,1), transform .6s cubic-bezier(.34,1.56,.64,1)';
      fab.style.opacity    = '1';
      fab.style.transform  = 'scale(1) translateY(0)';
    }, 1200);
  }

  /* ════════════════════════════════════════
     16. ABOUT BADGE — continuous float sync
  ════════════════════════════════════════ */
  const aboutBadge = document.querySelector('.about-badge');
  if (aboutBadge) {
    let t = 0;
    function floatBadge() {
      t += 0.012;
      const y = Math.sin(t) * 8;
      aboutBadge.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
      requestAnimationFrame(floatBadge);
    }
    floatBadge();
  }

  /* ════════════════════════════════════════
     17. LINK HOVER — underline sweep
  ════════════════════════════════════════ */
  document.querySelectorAll('.footer-links a').forEach(a => {
    a.style.position   = 'relative';
    a.style.display    = 'inline-block';
    const line = document.createElement('span');
    Object.assign(line.style, {
      position:'absolute', bottom:'-2px', left:'0',
      width:'0', height:'2px',
      background:'var(--coral)',
      borderRadius:'99px',
      transition:'width .28s cubic-bezier(.22,1,.36,1)',
    });
    a.appendChild(line);
    a.addEventListener('mouseenter', () => { line.style.width = '100%'; });
    a.addEventListener('mouseleave', () => { line.style.width = '0'; });
  });

  /* ════════════════════════════════════════
     18. REVIEWS HERO — count-up on view
  ════════════════════════════════════════ */
  const ratingBig = document.querySelector('.rating-big');
  if (ratingBig) {
    ratingBig.dataset.count  = '41';
    ratingBig.dataset.suffix = '';
    let done = false;
    const rObs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || done) return;
      done = true;
      tween(0, 41, 1200, ease.outCubic, v => {
        ratingBig.textContent = (v / 10).toFixed(1);
      }, () => { ratingBig.textContent = '4.1'; });
      rObs.disconnect();
    }, { threshold: 0.5 });
    rObs.observe(ratingBig);
  }

});
