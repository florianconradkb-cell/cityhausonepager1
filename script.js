/* ==========================================================================
   CITYHAUS WEINFELDEN — script.js
   Vanilla JS: smooth scroll, hamburger, language switch, lightbox,
   accordion, carousel controls, Leaflet map init, fake contact form.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Smooth-scroll anchor navigation (header-offset aware)
     ------------------------------------------------------------------ */
  function initSmoothScroll() {
    var header = document.getElementById('site-header');
    var links = document.querySelectorAll('a[href^="#"]');

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') { return; }
        var target = document.querySelector(targetId);
        if (!target) { return; }

        event.preventDefault();
        var headerHeight = header ? header.offsetHeight : 0;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Close mobile nav after navigating
        var nav = document.getElementById('main-nav');
        var hamburger = document.getElementById('hamburger');
        if (nav && nav.classList.contains('is-open')) {
          nav.classList.remove('is-open');
          if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); }
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     2. Hamburger toggle (mobile nav, below 768px)
     ------------------------------------------------------------------ */
  function initHamburger() {
    var hamburger = document.getElementById('hamburger');
    var nav = document.getElementById('main-nav');
    if (!hamburger || !nav) { return; }

    hamburger.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------
     3. Language switcher (DE | FR | EN)
     ------------------------------------------------------------------ */
  var translations = {
    founded_label: {
      de: 'Gegründet 1953',
      fr: 'Fondé en 1953',
      en: 'Founded 1953'
    },
    nav_home: { de: 'Home', fr: 'Accueil', en: 'Home' },
    nav_galerie: { de: 'Galerie', fr: 'Galerie', en: 'Gallery' },
    nav_geschichte: { de: 'Geschichte', fr: 'Histoire', en: 'History' },
    nav_ausstellungen: { de: 'Ausstellungen', fr: 'Expositions', en: 'Exhibitions' },
    nav_veranstaltungen: { de: 'Veranstaltungen', fr: 'Événements', en: 'Events' },
    nav_kuenstler: { de: 'Künstler', fr: 'Artistes', en: 'Artists' },
    nav_publikationen: { de: 'Publikationen', fr: 'Presse', en: 'Press' },
    nav_kontakt: { de: 'Besucherinfo', fr: 'Infos visiteurs', en: 'Visitor Info' },
    galerie_title: { de: 'Galerie', fr: 'Galerie', en: 'Gallery' },
    geschichte_title: { de: 'Cityhaus', fr: 'Cityhaus', en: 'Cityhaus' },
    ausstellungen_title: { de: 'Ausstellungen', fr: 'Expositions', en: 'Exhibitions' },
    veranstaltungen_title: { de: 'Veranstaltungen', fr: 'Événements', en: 'Events' },
    kuenstler_title: { de: 'Künstler', fr: 'Artistes', en: 'Artists' },
    publikationen_title: { de: 'Publikationen', fr: 'Presse', en: 'Press' },
    kontakt_title: { de: 'Besucherinfo', fr: 'Infos visiteurs', en: 'Visitor Info' },
    kontakt_hours_title: { de: 'Öffnungszeiten', fr: 'Öffnungszeiten', en: 'Öffnungszeiten' }
  };
  // Note: kontakt_hours_title is not in the required translations table
  // (body copy stays German); kept identical across languages intentionally.

  function applyLanguage(lang) {
    var elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var entry = translations[key];
      if (entry && entry[lang]) {
        el.textContent = entry[lang];
      }
    });

    var buttons = document.querySelectorAll('.lang-btn');
    buttons.forEach(function (btn) {
      if (btn.getAttribute('data-lang') === lang) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });

    document.documentElement.setAttribute('lang', lang === 'de' ? 'de' : lang);
  }

  function initLanguageSwitch() {
    var buttons = document.querySelectorAll('.lang-btn');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        applyLanguage(lang);
      });
    });
  }

  /* ------------------------------------------------------------------
     4. Shared lightbox (used by Galerie Variante C)
     ------------------------------------------------------------------ */
  function initLightbox() {
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var closeBtn = document.getElementById('lightbox-close');
    if (!lightbox || !lightboxImg) { return; }

    var triggers = document.querySelectorAll('[data-lightbox-src]');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var src = trigger.getAttribute('data-lightbox-src');
        var alt = trigger.getAttribute('data-lightbox-alt') || '';
        lightboxImg.setAttribute('src', src);
        lightboxImg.setAttribute('alt', alt);
        lightbox.hidden = false;
      });
    });

    function closeLightbox() {
      lightbox.hidden = true;
      lightboxImg.setAttribute('src', '');
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------
     5. Accordion toggle (Ausstellungen Variante A)
     ------------------------------------------------------------------ */
  function initAccordion() {
    var triggers = document.querySelectorAll('.accordion-trigger');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = trigger.closest('.accordion-item');
        if (!item) { return; }
        var isOpen = item.classList.contains('is-open');
        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      });
    });
  }

  /* ------------------------------------------------------------------
     6. Carousel prev/next controls (Galerie Variante B)
     ------------------------------------------------------------------ */
  function initCarousels() {
    var prevButtons = document.querySelectorAll('[data-carousel-prev]');
    var nextButtons = document.querySelectorAll('[data-carousel-next]');
    var scrollAmount = 240;

    prevButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var trackId = btn.getAttribute('data-carousel-prev');
        var track = document.getElementById(trackId);
        if (track) {
          track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
      });
    });

    nextButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var trackId = btn.getAttribute('data-carousel-next');
        var track = document.getElementById(trackId);
        if (track) {
          track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Leaflet map init (Kontakt Variante A) — guarded
     ------------------------------------------------------------------ */
  function initKontaktMap() {
    var mapEl = document.getElementById('kontakt-map-a');
    if (!mapEl || typeof L === 'undefined') { return; }

    var coords = [47.5674193, 9.1077893];
    var map = L.map('kontakt-map-a', { scrollWheelZoom: false, attributionControl: false }).setView(coords, 16);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map);
    L.circleMarker(coords, { radius: 7, color: '#fff', weight: 2, fillColor: '#b31a25', fillOpacity: 1 })
      .addTo(map)
      .bindTooltip('Cityhaus', { permanent: true, direction: 'right', offset: [10, 0] })
      .openTooltip();
  }

  /* ------------------------------------------------------------------
     8. Fake contact-form submit handler (design mockup, no backend)
     ------------------------------------------------------------------ */
  function initContactForms() {
    var forms = document.querySelectorAll('.contact-form');
    forms.forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var confirmation = form.querySelector('.form-confirmation');
        if (confirmation) {
          confirmation.hidden = false;
        }
        form.reset();
      });
    });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initSmoothScroll();
    initHamburger();
    initLanguageSwitch();
    initLightbox();
    initAccordion();
    initCarousels();
    initKontaktMap();
    initContactForms();
  });
})();
