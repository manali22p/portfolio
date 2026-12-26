/* ============================================================
   Alex Morgan — Developer Portfolio
   Vanilla JS interactions & animations
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Case study data ────────────────────────────────────── */
  const projects = {
    northstar: {
      kicker: 'Web App · 2026',
      title: 'Northstar Analytics',
      lead: 'A real-time product analytics dashboard designed to make complex funnels feel calm and immediately understandable.',
      challenge: 'Teams were drowning in dense tables and 40+ configuration options. New users took weeks to build a single report, and key metrics were buried beneath noise.',
      approach: 'I led the redesign from discovery through implementation: progressive disclosure, opinionated defaults, keyboard-driven navigation, and a lightweight charting layer built for 60fps updates on large datasets.',
      role: 'Product design & frontend lead',
      year: '2026',
      stack: 'TypeScript, React, D3, CSS',
      outcome: '+31% report creation, 2.1× faster load',
      tags: ['Dashboard', 'Data viz', 'Design system', 'Accessibility']
    },
    atlas: {
      kicker: 'Design System · 2025',
      title: 'Atlas Design System',
      lead: 'A shared visual language and component library that brought five product teams onto the same page.',
      challenge: 'Five autonomous squads had drifted into five different button styles, spacing scales, and accessibility standards. Shipping consistent UI was slow and error-prone.',
      approach: 'Defined semantic design tokens, built 80+ documented components with WCAG AA contrast baked in, and set up visual regression tests plus a Figma-to-code token sync.',
      role: 'Design systems architect',
      year: '2025',
      stack: 'Figma, React, Storybook, Tokens Studio',
      outcome: '48% faster UI delivery, 100% AA audited',
      tags: ['Tokens', 'Components', 'Documentation', 'Figma']
    },
    verdant: {
      kicker: 'E-commerce · 2025',
      title: 'Verdant Commerce',
      lead: 'A headless storefront for a botanical studio, pairing editorial storytelling with a frictionless checkout.',
      challenge: 'The old template store took over 6 seconds to load on mobile and buried the product story beneath generic marketing blocks.',
      approach: 'Built a static-first storefront with edge-rendered product pages, art-directed imagery, a three-step checkout, and a custom CMS schema tailored to seasonal drops.',
      role: 'Design & full-stack implementation',
      year: '2025',
      stack: 'Next.js, Shopify Storefront API, CSS',
      outcome: '99 Lighthouse score, +22% mobile conversion',
      tags: ['Headless', 'Performance', 'Art direction', 'Checkout']
    },
    pulse: {
      kicker: 'Open Source · 2025',
      title: 'Pulse UI',
      lead: '24 tiny, unstyled React primitives with keyboard-first behavior and a 3.2 kB gzipped footprint.',
      challenge: 'Most accessible component libraries ship heavy opinionated styles, forcing teams to either fight defaults or roll their own focus and ARIA logic.',
      approach: 'Separated behavior from presentation completely. Every primitive handles focus management, keyboard interaction, and ARIA semantics while leaving styling to the consumer.',
      role: 'Creator & maintainer',
      year: '2025',
      stack: 'TypeScript, React, Vitest',
      outcome: '1.8k GitHub stars, used in 120+ projects',
      tags: ['Open source', 'Accessibility', 'React', 'Library']
    },
    kinfolk: {
      kicker: 'Editorial · 2024',
      title: 'Kinfolk Journal',
      lead: 'A digital magazine that brings the pacing and warmth of print into the browser.',
      challenge: 'Long-form articles felt cramped on desktop and overwhelming on mobile, with typography that ignored the publication’s editorial identity.',
      approach: 'Created a fluid type scale, generous reading measure, subtle chapter transitions, and a flexible grid that lets editors compose feature spreads without writing code.',
      role: 'Art direction & frontend',
      year: '2024',
      stack: 'Astro, Sanity CMS, CSS Grid',
      outcome: '4m 12s average read time, +58% returning readers',
      tags: ['Editorial', 'Typography', 'CMS', 'Responsive']
    },
    orbit: {
      kicker: 'SaaS · 2024',
      title: 'Orbit Collaborative',
      lead: 'A multiplayer task workspace with live cursors, optimistic updates, and offline-first sync.',
      challenge: 'Distributed teams needed real-time collaboration that stayed responsive on flaky connections without losing edits or creating merge conflicts.',
      approach: 'Designed a board interaction model with optimistic UI, presence indicators, and conflict-free local state backed by CRDTs, then tuned rendering for boards with thousands of cards.',
      role: 'Frontend engineering & interaction design',
      year: '2024',
      stack: 'React, WebSockets, Yjs, IndexedDB',
      outcome: '<80ms interaction latency, 0 lost edits',
      tags: ['Real-time', 'Offline-first', 'CRDT', 'SaaS']
    }
  };

  /* ── Header, scroll progress & active nav ───────────────── */
  const header = $('#site-header');
  const progressBar = $('#scroll-progress-bar');
  const navLinks = $$('.nav-link');
  const sections = ['home', 'about', 'skills', 'projects', 'education', 'contact'].map(id => document.getElementById(id));

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      header?.classList.toggle('is-scrolled', y > 12);

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) progressBar.style.width = `${scrollable > 0 ? (y / scrollable) * 100 : 0}%`;

      let active = 'home';
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.36) active = section.id;
      }
      navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === `#${active}`));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile navigation ──────────────────────────────────── */
  const menuToggle = $('#menu-toggle');
  const nav = $('#primary-nav');

  function setMenu(open) {
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav?.classList.toggle('is-open', open);
  }

  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  $$('.primary-nav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', e => {
    if (nav?.classList.contains('is-open') && !nav.contains(e.target) && !menuToggle?.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

  /* ── Typing animation ───────────────────────────────────── */
  const typedEl = $('#typed-role');
  if (typedEl && !reducedMotion) {
    const roles = ['Full-Stack Developer', 'UI Engineer', 'Design Systems Builder', 'Creative Coder'];
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    function typeStep() {
      const word = roles[roleIndex];
      if (deleting) {
        charIndex--;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(typeStep, 320);
          return;
        }
        setTimeout(typeStep, 45);
      } else {
        charIndex++;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          setTimeout(typeStep, 1900);
          return;
        }
        setTimeout(typeStep, 85);
      }
    }
    setTimeout(typeStep, 2100);
  }

  /* ── Count-up stats ─────────────────────────────────────── */
  function animateCount(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reducedMotion) {
      el.textContent = `${target}${el.dataset.suffix || ''}`;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${el.dataset.suffix || ''}`;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ── Scroll reveal ──────────────────────────────────────── */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          $$('[data-count]', entry.target).forEach(animateCount);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
    $$('[data-count]').forEach(animateCount);
  }

  /* ── Pointer spotlight on cards ─────────────────────────── */
  if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
    $$('.spotlight').forEach(card => {
      card.addEventListener('pointermove', e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ── Project filters ────────────────────────────────────── */
  const filterButtons = $$('.filter-btn');
  const cards = $$('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* ── Case study modal ───────────────────────────────────── */
  const modal = $('#project-modal');
  let lastFocused = null;

  function openModal(key) {
    const data = projects[key];
    if (!data || !modal) return;
    lastFocused = document.activeElement;

    $('#modal-kicker').textContent = data.kicker;
    $('#modal-title').textContent = data.title;
    $('#modal-lead').textContent = data.lead;
    $('#modal-challenge').textContent = data.challenge;
    $('#modal-approach').textContent = data.approach;
    $('#modal-role').textContent = data.role;
    $('#modal-year').textContent = data.year;
    $('#modal-stack').textContent = data.stack;
    $('#modal-outcome').textContent = data.outcome;
    $('#modal-tags').replaceChildren(...data.tags.map(tag => {
      const span = document.createElement('span');
      span.textContent = tag;
      return span;
    }));

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modal-close')?.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    lastFocused?.focus();
  }

  cards.forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset.project));
  });

  $('#modal-close')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); setMenu(false); }
    if (e.key === 'Tab' && modal && !modal.hidden) {
      const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ── Toast & copy email ─────────────────────────────────── */
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  $('#copy-email')?.addEventListener('click', async e => {
    const email = e.currentTarget.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch (err) {
      const input = document.createElement('textarea');
      input.value = email;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    showToast('Email copied to clipboard');
  });

  /* ── Contact form validation ────────────────────────────── */
  const form = $('#contact-form');
  const formStatus = $('#form-status');

  function setError(field, message) {
    const wrapper = field.closest('.field');
    wrapper.classList.toggle('is-invalid', Boolean(message));
    $('.field-error', wrapper).textContent = message || '';
    field.setAttribute('aria-invalid', String(Boolean(message)));
  }

  form?.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.elements.name;
    const email = form.elements.email;
    const message = form.elements.message;
    let valid = true;

    setError(name, name.value.trim().length >= 2 ? '' : 'Please enter your name.');
    if (name.closest('.field').classList.contains('is-invalid')) valid = false;

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setError(email, emailOk ? '' : 'Please enter a valid email address.');
    if (email.closest('.field').classList.contains('is-invalid')) valid = false;

    setError(message, message.value.trim().length >= 10 ? '' : 'Please write at least 10 characters.');
    if (message.closest('.field').classList.contains('is-invalid')) valid = false;

    if (!valid) {
      formStatus.textContent = 'Please fix the highlighted fields.';
      formStatus.classList.add('is-error');
      form.querySelector('.is-invalid input, .is-invalid textarea')?.focus();
      return;
    }

    formStatus.classList.remove('is-error');
    formStatus.textContent = 'Opening your email app with the message ready to send…';

    const subject = encodeURIComponent(`[Portfolio] ${form.elements.subject.value} — ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\n— ${name.value.trim()}\n${email.value.trim()}`);
    window.location.href = `mailto:hello@alexmorgan.dev?subject=${subject}&body=${body}`;
  });

  $$('#contact-form input, #contact-form textarea').forEach(field => {
    field.addEventListener('input', () => setError(field, ''));
  });

  /* ── Footer year ────────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
