/* ════════════════════════════════════════
   PUSHKAR ALANGE — PORTFOLIO JAVASCRIPT
   Advanced · ES6+ · requestAnimationFrame
════════════════════════════════════════ */

'use strict';

// ── Utility ──────────────────────────────────
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp  = (a, b, t) => a + (b - a) * t;
const rnd   = (min, max) => Math.random() * (max - min) + min;

// ── Wait for DOM ─────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initNavbar();
  initHeroCanvas();
  initTyping();
  initHeroTitle();
  initScrollReveal();
  initSkillBars();
  initTilt();
  initContact();
  initRipple();
  initBackTop();
  initParallax();
  initMobileDrawer();
});

/* ════════════════════════════════════════
   PRELOADER
════════════════════════════════════════ */
function initPreloader() {
  const loader  = qs('#preloader');
  const pct     = qs('#prePercent');
  const bar     = qs('#preBar');
  const fill    = qs('.pre-fill');
  const circumf = 2 * Math.PI * 42; // r=42

  let progress  = 0;
  let raf;

  const update = () => {
    progress += rnd(1.5, 4.5);
    if (progress >= 100) progress = 100;

    const p = Math.round(progress);
    pct.textContent = p;
    bar.style.width = p + '%';

    // SVG ring
    const offset = circumf * (1 - p / 100);
    fill.style.strokeDashoffset = offset;

    if (progress < 100) {
      raf = setTimeout(() => requestAnimationFrame(update), rnd(20, 60));
    } else {
      // Finish — hide loader after short pause
      setTimeout(() => {
        loader.classList.add('done');
        setTimeout(() => { loader.style.display = 'none'; }, 700);
        // Trigger hero animations once loaded
        initHeroReveal();
      }, 400);
    }
  };

  requestAnimationFrame(update);
}

/* ════════════════════════════════════════
   CUSTOM CURSOR
════════════════════════════════════════ */
function initCursor() {
  const dot   = qs('#cursor-dot');
  const ring  = qs('#cursor-ring');
  const label = qs('#cursor-label');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let isVisible = false;

  // Smooth ring follows dot
  const animRing = () => {
    rx = lerp(rx, mx, 0.12);
    ry = lerp(ry, my, 0.12);
    ring.style.left  = rx + 'px';
    ring.style.top   = ry + 'px';
    label.style.left = rx + 'px';
    label.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  };
  animRing();

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
    if (!isVisible) {
      isVisible = true;
      dot.style.opacity = ring.style.opacity = '1';
    }
  });

  // Hover effect on interactive elements
  const hoverEls = qsa('a, button, .acard, .pcard, .pill, .ptag');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      const lbl = el.dataset.cursor;
      if (lbl) { label.textContent = lbl; label.style.opacity = '1'; }
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      label.style.opacity = '0';
    });
  });

  // Click burst
  document.addEventListener('click', () => {
    dot.style.transform = 'translate(-50%,-50%) scale(2)';
    setTimeout(() => { dot.style.transform = 'translate(-50%,-50%) scale(1)'; }, 200);
  });
}

/* ════════════════════════════════════════
   NAVBAR
════════════════════════════════════════ */
function initNavbar() {
  const nav      = qs('#navbar');
  const progress = qs('#navProgress');

  const onScroll = () => {
    const scrollY   = window.scrollY;
    const docH      = document.body.scrollHeight - window.innerHeight;
    const pct       = clamp(scrollY / docH * 100, 0, 100);
    progress.style.width = pct + '%';

    scrollY > 60
      ? nav.classList.add('scrolled')
      : nav.classList.remove('scrolled');

    // Back-to-top visibility
    const btn = qs('#backTop');
    scrollY > 600
      ? btn.classList.add('visible')
      : btn.classList.remove('visible');
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  // Active link highlight
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-links a');

  const updateActive = () => {
    const mid = window.scrollY + window.innerHeight * 0.4;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const bot = top + sec.offsetHeight;
      if (mid >= top && mid < bot) {
        navLinks.forEach(a => {
          a.classList.remove('active');
          if (a.getAttribute('href') === '#' + sec.id) a.classList.add('active');
        });
      }
    });
  };
  window.addEventListener('scroll', updateActive, { passive: true });
}

/* ════════════════════════════════════════
   MOBILE DRAWER
════════════════════════════════════════ */
function initMobileDrawer() {
  const burger = qs('#navBurger');
  const drawer = qs('#mobileDrawer');
  const links  = qsa('.drawer-link');

  const close = () => {
    burger.classList.remove('open');
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  };

  burger.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  links.forEach(l => l.addEventListener('click', close));
}

/* ════════════════════════════════════════
   HERO CANVAS — PARTICLE SYSTEM
════════════════════════════════════════ */
function initHeroCanvas() {
  const canvas = qs('#heroCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles, mouse = { x: -999, y: -999 };

  const PARTICLE_COUNT = 90;
  const CONNECT_DIST   = 140;
  const MOUSE_DIST     = 120;

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = rnd(0, W);
      this.y  = init ? rnd(0, H) : rnd(-20, -5);
      this.vx = rnd(-0.3, 0.3);
      this.vy = rnd(0.15, 0.5);
      this.r  = rnd(1, 2.5);
      this.a  = rnd(0.1, 0.5);
      this.da = rnd(0.0005, 0.002);
      this.phase = rnd(0, Math.PI * 2);
    }

    update(t) {
      this.x += this.vx + Math.sin(t * 0.001 + this.phase) * 0.2;
      this.y += this.vy;
      this.a = 0.2 + 0.3 * Math.sin(t * this.da + this.phase);

      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_DIST) {
        const force = (MOUSE_DIST - dist) / MOUSE_DIST;
        this.x += (dx / dist) * force * 2;
        this.y += (dy / dist) * force * 2;
      }

      if (this.y > H + 10) this.reset();
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(106,171,106,${this.a})`;
      ctx.fill();
    }
  }

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  };

  window.addEventListener('resize', resize);
  resize();

  // Track mouse for interactions
  const hero = qs('#hero');
  hero.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });

  let t = 0;
  const loop = () => {
    ctx.clearRect(0, 0, W, H);
    t++;

    // Draw connection lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < CONNECT_DIST) {
          const alpha = (1 - d / CONNECT_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(106,171,106,${alpha})`;
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }

      particles[i].update(t);
      particles[i].draw();
    }

    requestAnimationFrame(loop);
  };

  loop();
}

/* ════════════════════════════════════════
   HERO TITLE REVEAL
════════════════════════════════════════ */
function initHeroTitle() {
  // Will be called after preloader, but set initial state now
  const words = qsa('.title-word');
  words.forEach(w => { w.style.opacity = '0'; w.style.transform = 'translateY(110%)'; });
}

function initHeroReveal() {
  const words    = qsa('.title-word');
  const badge    = qs('.hero-badge');
  const sub      = qs('.hero-sub');
  const desc     = qs('.hero-desc');
  const actions  = qs('.hero-actions');
  const sideInfo = qs('.hero-side-info');

  // Stagger word reveals
  words.forEach((w, i) => {
    const line = w.closest('.title-line');
    const baseDelay = parseFloat(line?.dataset.delay || 0);
    setTimeout(() => {
      w.classList.add('visible');
    }, 300 + baseDelay + i * 80);
  });

  // Reveal other hero elements
  const revealItems = [badge, sub, desc, actions, sideInfo].filter(Boolean);
  revealItems.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('revealed');
    }, 600 + i * 120);
  });
}

/* ════════════════════════════════════════
   TYPING EFFECT
════════════════════════════════════════ */
function initTyping() {
  const el    = qs('#typedText');
  if (!el) return;

  const phrases = [
    'full-stack applications.',
    'immersive web experiences.',
    'clean, scalable code.',
    'beautiful user interfaces.',
    'responsive web solutions.',
  ];

  let pIdx = 0, cIdx = 0, deleting = false;
  let speed = 90;

  const type = () => {
    const current = phrases[pIdx];
    if (deleting) {
      el.textContent = current.slice(0, cIdx--);
      speed = 45;
      if (cIdx < 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        speed = 500; // pause before next
      }
    } else {
      el.textContent = current.slice(0, ++cIdx);
      speed = 90;
      if (cIdx === current.length) {
        speed = 2200; // hold
        deleting = true;
      }
    }
    setTimeout(type, speed);
  };

  setTimeout(type, 2000); // Start after preloader
}

/* ════════════════════════════════════════
   SCROLL REVEAL (INTERSECTION OBSERVER)
════════════════════════════════════════ */
function initScrollReveal() {
  const targets = qsa('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════
   SKILL BAR ANIMATION
════════════════════════════════════════ */
function initSkillBars() {
  const categories = qsa('.skill-category');
  const bars       = qsa('.sbar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const cat = entry.target;
      cat.classList.add('revealed');

      // Find bars within this category and animate them
      const catBars = qsa('.sbar', cat);
      catBars.forEach((bar, i) => {
        const pct  = bar.dataset.pct;
        const fill = qs('.sbar-fill', bar);
        setTimeout(() => {
          fill.style.width = pct + '%';
        }, 200 + i * 150);
      });

      observer.unobserve(cat);
    });
  }, { threshold: 0.3 });

  categories.forEach(c => observer.observe(c));
}

/* ════════════════════════════════════════
   TILT EFFECT — PROJECT CARDS
════════════════════════════════════════ */
function initTilt() {
  const cards = qsa('[data-tilt]');

  cards.forEach(card => {
    const inner   = qs('.pcard-inner', card);
    const glow    = qs('.pcard-glow', card);
    let cx = 0, cy = 0;
    let targetX = 0, targetY = 0;
    let animating = false;

    const animate = () => {
      cx = lerp(cx, targetX, 0.1);
      cy = lerp(cy, targetY, 0.1);
      card.style.transform = `perspective(800px) rotateY(${cx}deg) rotateX(${-cy}deg)`;
      if (glow) {
        glow.style.left = `${50 + cx * 8}%`;
        glow.style.top  = `${50 + cy * 8}%`;
      }
      if (Math.abs(cx) > 0.01 || Math.abs(cy) > 0.01) {
        requestAnimationFrame(animate);
      } else {
        animating = false;
      }
    };

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      targetX = x * 10;
      targetY = y * 10;
      if (!animating) { animating = true; animate(); }
    });

    card.addEventListener('mouseleave', () => {
      targetX = 0; targetY = 0;
      if (!animating) { animating = true; animate(); }
    });
  });
}

/* ════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════ */
function initContact() {
  const form    = qs('#contactForm');
  const success = qs('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const submitBtn = qs('.form-submit', form);
    const sendText  = qs('.submit-text', submitBtn);
    const sendingTxt = qs('.submit-sending', submitBtn);

    // Show sending state
    sendText.style.display    = 'none';
    sendingTxt.style.display  = 'inline';
    submitBtn.disabled = true;

    // Simulate async send
    await new Promise(r => setTimeout(r, 1800));

    // Reset button, show success
    sendText.style.display   = 'inline';
    sendingTxt.style.display = 'none';
    submitBtn.disabled = false;
    form.reset();

    // Manually reset floating labels
    qsa('.form-group input, .form-group textarea', form).forEach(el => {
      el.value = '';
    });

    success.classList.add('visible');
    setTimeout(() => success.classList.remove('visible'), 5000);
  });
}

/* ════════════════════════════════════════
   RIPPLE EFFECT
════════════════════════════════════════ */
function initRipple() {
  qsa('.btn-primary, .pcard-btn-primary').forEach(btn => {
    btn.addEventListener('click', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height);

      const ripple = document.createElement('span');
      ripple.className = 'ripple-circle';
      ripple.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${x - size / 2}px; top: ${y - size / 2}px;
      `;

      const container = qs('.btn-ripple', btn) || btn;
      container.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

/* ════════════════════════════════════════
   BACK TO TOP
════════════════════════════════════════ */
function initBackTop() {
  const btn = qs('#backTop');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ════════════════════════════════════════
   PARALLAX — MOUSE + SCROLL
════════════════════════════════════════ */
function initParallax() {
  const geos  = qsa('.geo');
  const hero  = qs('#hero');
  let mx = 0, my = 0;

  // Mouse-based parallax on hero geos
  hero?.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    mx = (e.clientX - rect.left - rect.width  / 2) / rect.width;
    my = (e.clientY - rect.top  - rect.height / 2) / rect.height;
  });

  let curMx = 0, curMy = 0;

  const animParallax = () => {
    curMx = lerp(curMx, mx, 0.06);
    curMy = lerp(curMy, my, 0.06);

    geos.forEach((geo, i) => {
      const depth = (i + 1) * 18;
      geo.style.transform = `translate(${curMx * depth}px, ${curMy * depth}px) rotate(${30 + curMx * 5}deg)`;
    });

    requestAnimationFrame(animParallax);
  };
  animParallax();

  // Scroll-based subtle parallax on hero content
  const heroContent = qs('.hero-content');
  const grid        = qs('.grid-overlay');

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (heroContent) {
      heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
      heroContent.style.opacity   = Math.max(0, 1 - scrollY / (window.innerHeight * 0.7));
    }
    if (grid) {
      grid.style.transform = `translateY(${scrollY * 0.05}px)`;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ════════════════════════════════════════
   SMOOTH SCROLL for anchor links
════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
    const y = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});

/* ════════════════════════════════════════
   SECTION COUNTER ANIMATION (About stats)
════════════════════════════════════════ */
(function initCounters() {
  const counterEls = qsa('.side-num');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const raw = el.textContent;
      const num = parseInt(raw);
      if (isNaN(num)) return; // skip ∞

      let current = 0;
      const increment = Math.ceil(num / 30);
      const tick = () => {
        current = Math.min(current + increment, num);
        el.textContent = current + (raw.includes('+') ? '+' : '');
        if (current < num) requestAnimationFrame(tick);
      };
      tick();
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => observer.observe(el));
})();

/* ════════════════════════════════════════
   TECH PILL — staggered entrance
════════════════════════════════════════ */
(function initPills() {
  const pills   = qsa('.pill');
  const container = qs('.tech-pills');
  if (!container) return;

  pills.forEach((p, i) => {
    p.style.opacity   = '0';
    p.style.transform = 'translateY(16px)';
    p.style.transition = `opacity 0.5s ease ${i * 0.04}s, transform 0.5s ease ${i * 0.04}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    pills.forEach(p => {
      p.style.opacity   = '1';
      p.style.transform = 'none';
    });
    observer.disconnect();
  }, { threshold: 0.2 });

  observer.observe(container);
})();

/* ════════════════════════════════════════
   NAVBAR ACTIVE GLOW (CSS class)
════════════════════════════════════════ */
(function initNavGlow() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-links a.active {
      color: var(--accent) !important;
      background: var(--accent-glow2) !important;
    }
  `;
  document.head.appendChild(style);
})();

/* ════════════════════════════════════════
   PROJECT CARD REVEAL — staggered
════════════════════════════════════════ */
(function initProjectReveal() {
  const cards   = qsa('.pcard.reveal-up');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = el.style.getPropertyValue('--delay') || '0s';
      el.style.transitionDelay = delay;
      el.classList.add('revealed');
      observer.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  cards.forEach(c => {
    c.style.opacity   = '0';
    c.style.transform = 'translateY(40px)';
    c.style.transition = 'opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)';
    observer.observe(c);
  });

  // Override .revealed for these (since they have inline styles)
  const revStyle = document.createElement('style');
  revStyle.textContent = `.pcard.revealed { opacity: 1 !important; transform: none !important; }`;
  document.head.appendChild(revStyle);
})();

/* ════════════════════════════════════════
   SCROLL PROGRESS LABEL on body
════════════════════════════════════════ */
(function initScrollLabel() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        // Already handled by navbar progress bar
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ════════════════════════════════════════
   CONTACT FORM — input animation helpers
════════════════════════════════════════ */
(function initFormFloats() {
  qsa('.form-group input, .form-group textarea').forEach(el => {
    // Ensure label moves up if field has value on load (e.g. autofill)
    const check = () => {
      const label = el.nextElementSibling;
      if (!label || label.tagName !== 'LABEL') return;
      if (el.value) {
        label.style.top      = '-2px';
        label.style.fontSize = '10px';
        label.style.color    = 'var(--accent)';
      }
    };
    el.addEventListener('change', check);
    el.addEventListener('blur',   check);
    check();
  });
})();

/* ════════════════════════════════════════
   GLOW TRAIL on hero canvas area
════════════════════════════════════════ */
(function initGlowTrail() {
  const trail = [];
  const hero = qs('#hero');
  if (!hero) return;

  hero.addEventListener('mousemove', e => {
    trail.push({ x: e.clientX, y: e.clientY, t: Date.now() });
    if (trail.length > 20) trail.shift();
  });
})();

/* ════════════════════════════════════════
   PORTRAIT HOVER INTERACTION
════════════════════════════════════════ */
(function initPortraitHover() {
  const portrait = qs('.portrait-frame');
  if (!portrait) return;

  portrait.addEventListener('mouseenter', () => {
    qsa('.portrait-ring').forEach(r => r.style.animationPlayState = 'paused');
    qsa('.orbit-dot').forEach(d => d.style.animationPlayState = 'running');
  });

  portrait.addEventListener('mouseleave', () => {
    qsa('.portrait-ring').forEach(r => r.style.animationPlayState = 'running');
  });
})();

/* ════════════════════════════════════════
   KEYBOARD ACCESSIBILITY
════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const drawer = qs('#mobileDrawer');
    const burger = qs('#navBurger');
    if (drawer?.classList.contains('open')) {
      drawer.classList.remove('open');
      burger?.classList.remove('open');
      document.body.style.overflow = '';
    }
  }
});

/* ════════════════════════════════════════
   PERFORMANCE — Pause animations off-screen
════════════════════════════════════════ */
(function initVisibilityPause() {
  document.addEventListener('visibilitychange', () => {
    const animEls = qsa('.orbit-dot, .badge-dot, .scroll-line');
    animEls.forEach(el => {
      el.style.animationPlayState = document.hidden ? 'paused' : 'running';
    });
  });
})();

console.log(
  '%c🟢 Pushkar Alange Portfolio %c\nhttps://github.com/pushkar-alange',
  'background:#6aab6a;color:#0d1a0d;padding:4px 12px;font-weight:bold;font-size:14px;',
  'color:#9dcc9d;font-size:12px;'
);
