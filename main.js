/**
 * main.js — Portfolio Website Interactive Logic
 * Handles: Navigation, scroll effects, reveal animations, contact form validation
 */

(function () {
  'use strict';

  /* ===================================================================
     NAVIGATION — Mobile toggle, backdrop, scroll header
     =================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navBackdrop = document.getElementById('nav-backdrop');
  const siteHeader = document.querySelector('.site-header');

  // Toggle mobile menu
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navMenu.classList.toggle('open');
      if (navBackdrop) navBackdrop.classList.toggle('open');

      // Trap focus in menu when open
      if (!isOpen) {
        const firstLink = navMenu.querySelector('.nav-link');
        if (firstLink) firstLink.focus();
      }
    });

    // Close menu on backdrop click
    if (navBackdrop) {
      navBackdrop.addEventListener('click', function () {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
        navBackdrop.classList.remove('open');
        navToggle.focus();
      });
    }

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
        if (navBackdrop) navBackdrop.classList.remove('open');
        navToggle.focus();
      }
    });
  }

  // Header scroll effect
  if (siteHeader) {
    let lastScroll = 0;
    window.addEventListener('scroll', function () {
      const currentScroll = window.scrollY;
      if (currentScroll > 50) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
      lastScroll = currentScroll;
    }, { passive: true });
  }


  /* ===================================================================
     SCROLL REVEAL — Intersection Observer for .reveal elements
     =================================================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything if no IntersectionObserver
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }


  /* ===================================================================
     CONTACT FORM — Accessible validation & submission
     =================================================================== */
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Clear previous status
      if (formStatus) {
        formStatus.className = 'live-region';
        formStatus.textContent = '';
      }

      // Validate required fields
      const requiredFields = contactForm.querySelectorAll('[required]');
      let isValid = true;
      let firstInvalid = null;

      requiredFields.forEach(function (field) {
        const errorEl = document.getElementById(field.id + '-error');

        if (!field.value.trim()) {
          isValid = false;
          field.setAttribute('aria-invalid', 'true');
          if (errorEl) errorEl.style.display = 'block';
          if (!firstInvalid) firstInvalid = field;
        } else if (field.type === 'email' && !isValidEmail(field.value)) {
          isValid = false;
          field.setAttribute('aria-invalid', 'true');
          if (errorEl) errorEl.style.display = 'block';
          if (!firstInvalid) firstInvalid = field;
        } else {
          field.removeAttribute('aria-invalid');
          if (errorEl) errorEl.style.display = 'none';
        }
      });

      if (!isValid) {
        if (firstInvalid) firstInvalid.focus();
        if (formStatus) {
          formStatus.className = 'live-region error';
          formStatus.textContent = 'Please fix the errors above and try again.';
        }
        return;
      }

      // Simulate successful submission
      const submitBtn = document.getElementById('submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">⏳</span> Sending...';
      }

      setTimeout(function () {
        if (formStatus) {
          formStatus.className = 'live-region success';
          formStatus.textContent = '✅ Message sent successfully! I\'ll get back to you within 24 hours.';
        }

        contactForm.reset();

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">🚀</span> Send Message';
        }

        // Clear success after 6 seconds
        setTimeout(function () {
          if (formStatus) {
            formStatus.className = 'live-region';
            formStatus.textContent = '';
          }
        }, 6000);
      }, 1500);
    });

    // Real-time validation on input
    const formInputs = contactForm.querySelectorAll('.form-input, .form-textarea');
    formInputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        if (input.hasAttribute('required') && !input.value.trim()) {
          input.setAttribute('aria-invalid', 'true');
          const errorEl = document.getElementById(input.id + '-error');
          if (errorEl) errorEl.style.display = 'block';
        }
      });

      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true' && input.value.trim()) {
          input.removeAttribute('aria-invalid');
          const errorEl = document.getElementById(input.id + '-error');
          if (errorEl) errorEl.style.display = 'none';
        }
      });
    });
  }

  /**
   * Simple email validation
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }


  /* ===================================================================
     SMOOTH SCROLL — For anchor links
     =================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
      }
    });
  });


  /* ===================================================================
     REDUCED MOTION — Respect user preference
     =================================================================== */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (prefersReducedMotion.matches) {
    document.documentElement.style.setProperty('--transition-smooth', '0ms');
    document.documentElement.style.setProperty('--transition-base', '0ms');
    document.documentElement.style.setProperty('--transition-fast', '0ms');
    document.documentElement.style.setProperty('--transition-spring', '0ms');

    // Show all reveal elements immediately
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
    });
  }

})();
