/* ==========================================================================
   Sắc bột trăm năm — eMagazine 12.2026
   Interactive Behaviors:
   1. Top reading progress bar
   2. Compact corner quick-jump 5-chapter menu (unobtrusive)
   3. Smooth scroll-reveal animations
   4. Image Lightbox gallery with keyboard navigation
   5. Subtle scroll-linked parallax motion for decorative gold clouds
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. READING PROGRESS BAR
     ------------------------------------------------------------------------ */
  const progressFill = document.getElementById('progressFill');
  const progressTrack = document.querySelector('.progress-track');

  function updateReadingProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressFill) {
      progressFill.style.width = `${pct.toFixed(2)}%`;
    }
    if (progressTrack) {
      progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
  }

  /* ------------------------------------------------------------------------
     2. COMPACT CORNER 5-CHAPTER NAVIGATION
     ------------------------------------------------------------------------ */
  const quickNav = document.getElementById('quickNav');
  const quickNavToggle = document.getElementById('quickNavToggle');
  const quickNavPanel = document.getElementById('quickNavPanel');
  const quickNavCurrent = document.getElementById('quickNavCurrent');
  const navLinks = Array.from(document.querySelectorAll('.quick-nav__link'));
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const tealZone = document.querySelector('.zone-teal');

  const chapterSections = navLinks
    .map((link, idx) => {
      const id = link.dataset.chapter;
      const el = document.getElementById(id);
      return el ? { id, num: `0${idx + 1}`, el, link } : null;
    })
    .filter(Boolean);

  function setMenuOpen(open) {
    if (!quickNav || !quickNavToggle || !quickNavPanel) return;
    quickNav.classList.toggle('is-open', open);
    quickNavToggle.setAttribute('aria-expanded', String(open));
    quickNavPanel.setAttribute('aria-hidden', String(!open));
  }

  if (quickNavToggle) {
    quickNavToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = quickNav.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });
  }

  document.addEventListener('click', (event) => {
    if (quickNav && quickNav.classList.contains('is-open') && !quickNav.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      setMenuOpen(false);
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      setMenuOpen(false);
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  function updateActiveChapter() {
    const markerY = window.scrollY + window.innerHeight * 0.35;
    let activeItem = null;

    for (const item of chapterSections) {
      const top = item.el.getBoundingClientRect().top + window.scrollY;
      if (markerY >= top - 80) {
        activeItem = item;
      }
    }

    chapterSections.forEach(({ id, link }) => {
      link.classList.toggle('is-active', activeItem ? id === activeItem.id : false);
    });

    if (quickNavCurrent) {
      quickNavCurrent.textContent = activeItem ? activeItem.num : '01';
    }

    if (quickNav && tealZone) {
      const tealRect = tealZone.getBoundingClientRect();
      quickNav.classList.toggle('is-on-dark', tealRect.top < window.innerHeight - 60);
    }
  }

  /* ------------------------------------------------------------------------
     3. SMOOTH SCROLL-REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -5% 0px',
        threshold: 0.06,
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. IMAGE LIGHTBOX GALLERY
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const triggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
  const galleryItems = triggers.map((el) => ({
    el,
    src: el.dataset.src || el.getAttribute('src') || '',
    alt: el.getAttribute('alt') || el.getAttribute('aria-label') || '',
    caption: el.dataset.caption || el.getAttribute('alt') || '',
  }));

  let currentIndex = 0;
  let lastFocusedEl = null;

  function renderLightbox(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];

    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  galleryItems.forEach((item, idx) => {
    item.el.addEventListener('click', () => openLightbox(idx));
    item.el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightbox(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('is-open')) {
        closeLightbox();
      } else if (quickNav && quickNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
      return;
    }
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    if (event.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });

  /* ------------------------------------------------------------------------
     5. SUBTLE SCROLL-LINKED MOTION FOR DECORATIVE CLOUDS
     ------------------------------------------------------------------------ */
  const clouds = Array.from(document.querySelectorAll('[data-cloud-speed]'));

  function updateCloudParallax() {
    if (prefersReducedMotion || !clouds.length) return;
    const viewportH = window.innerHeight || 900;

    clouds.forEach((cloud) => {
      const rect = cloud.getBoundingClientRect();
      if (rect.bottom < -300 || rect.top > viewportH + 300) return;

      const speed = parseFloat(cloud.dataset.cloudSpeed || '0.06');
      const dir = parseFloat(cloud.dataset.cloudDir || '1');
      const centerDelta = rect.top + rect.height / 2 - viewportH / 2;

      const tx = Math.max(-36, Math.min(36, centerDelta * speed * dir * 0.42));
      const ty = Math.max(-24, Math.min(24, centerDelta * speed * 0.28));

      cloud.style.setProperty('--cloud-tx', `${tx.toFixed(1)}px`);
      cloud.style.setProperty('--cloud-ty', `${ty.toFixed(1)}px`);
    });
  }

  /* ------------------------------------------------------------------------
     6. SCROLL-DRIVEN PROGRESSIVE ARROW DRAWING (CHƯƠNG 02: BƯỚC 1 -> BƯỚC 5)
     ------------------------------------------------------------------------ */
  const stepsStage = document.getElementById('stepsStage');
  const desktopArrows = Array.from(document.querySelectorAll('.arrow-mask-path')).map((maskPath) => {
    const id = maskPath.dataset.arrow;
    const head = document.querySelector(`[data-arrow-head="${id}"]`);
    const totalLen = maskPath.getTotalLength();
    const startPt = maskPath.getPointAtLength(0);
    const endPt = maskPath.getPointAtLength(totalLen);

    maskPath.style.strokeDasharray = `${totalLen} ${totalLen + 40}`;
    maskPath.style.strokeDashoffset = prefersReducedMotion ? '0' : `${totalLen}`;

    return {
      maskPath,
      head,
      totalLen,
      yStart: startPt.y,
      yEnd: endPt.y,
    };
  });

  const mobileArrows = Array.from(document.querySelectorAll('.step-arrow-mobile')).map((svg) => {
    const maskPath = svg.querySelector('.mob-arrow-mask');
    const head = svg.querySelector('.mob-arrow-head');
    if (!maskPath || !head) return null;
    const totalLen = maskPath.getTotalLength();
    maskPath.style.strokeDasharray = `${totalLen} ${totalLen + 40}`;
    maskPath.style.strokeDashoffset = prefersReducedMotion ? '0' : `${totalLen}`;
    return { svg, maskPath, head, totalLen };
  }).filter(Boolean);

  function setArrowProgress(maskPath, head, totalLen, progress) {
    const p = Math.max(0, Math.min(1, progress));
    const drawLen = totalLen * p;
    maskPath.style.strokeDashoffset = `${(totalLen - drawLen).toFixed(2)}`;

    if (!head) return;
    if (p <= 0.025) {
      head.setAttribute('opacity', '0');
      return;
    }

    const pt = maskPath.getPointAtLength(drawLen);
    const prevPt = maskPath.getPointAtLength(Math.max(0, drawLen - 4));
    const angle = (Math.atan2(pt.y - prevPt.y, pt.x - prevPt.x) * 180) / Math.PI;

    head.setAttribute('opacity', String(Math.min(1, p * 5).toFixed(2)));
    head.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
  }

  function updateScrollArrows() {
    const viewportH = window.innerHeight || 900;

    if (prefersReducedMotion) {
      desktopArrows.forEach((a) => setArrowProgress(a.maskPath, a.head, a.totalLen, 1));
      mobileArrows.forEach((a) => setArrowProgress(a.maskPath, a.head, a.totalLen, 1));
      return;
    }

    // Desktop overlay arrows inside #stepsStage (viewBox height = 1852)
    if (stepsStage && window.innerWidth > 860) {
      const rect = stepsStage.getBoundingClientRect();
      if (rect.bottom > -200 && rect.top < viewportH + 200) {
        const scaleY = rect.height / 1852;
        const triggerY = viewportH * 0.62;

        desktopArrows.forEach((a) => {
          const topScreen = rect.top + a.yStart * scaleY;
          const bottomScreen = rect.top + a.yEnd * scaleY;
          const span = Math.max(1, bottomScreen - topScreen);
          const progress = (triggerY - topScreen) / span;
          setArrowProgress(a.maskPath, a.head, a.totalLen, progress);
        });
      }
    }

    // Mobile vertical curved arrows
    if (window.innerWidth <= 860) {
      const triggerY = viewportH * 0.68;
      mobileArrows.forEach((a) => {
        const rect = a.svg.getBoundingClientRect();
        const span = Math.max(1, rect.height + 60);
        const progress = (triggerY - (rect.top - 30)) / span;
        setArrowProgress(a.maskPath, a.head, a.totalLen, progress);
      });
    }
  }

  /* ------------------------------------------------------------------------
     UNIFIED rAF SCROLL LOOP
     ------------------------------------------------------------------------ */
  let ticking = false;

  function onScrollFrame() {
    updateReadingProgress();
    updateActiveChapter();
    updateCloudParallax();
    updateScrollArrows();
    ticking = false;
  }

  function requestScrollTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });

  onScrollFrame();
})();
