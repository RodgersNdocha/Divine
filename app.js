/* ==========================================================================
   BEST DIVINE ENTERTAINMENT — ROTATING HERO & 118-PHOTO VISUAL ENGINE
   ========================================================================== */

(() => {
  // ------------------------------------------------------------------------
  // 1. Glass Header & Mobile Drawer
  // ------------------------------------------------------------------------
  const header = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMobileNav() {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = siteNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    siteNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobileNav);
    });
    document.addEventListener('click', (e) => {
      if (siteNav.classList.contains('is-open') && !siteNav.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMobileNav();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. Dynamic Rotating Hero (Alternating Videos & High-Res Photos!)
  // ------------------------------------------------------------------------
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroBarsWrap = document.getElementById('heroBars');
  const heroBadgeEl = document.getElementById('heroSlideBadge');
  const heroCaptionEl = document.getElementById('heroSlideCaption');
  const heroTaglineEl = document.getElementById('heroTagline');
  const heroPrevBtn = document.getElementById('heroPrev');
  const heroNextBtn = document.getElementById('heroNext');

  let heroIdx = 0;
  let heroTimer = null;

  function activateHeroSlide(nextIdx) {
    if (!heroSlides.length) return;
    heroIdx = (nextIdx + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, i) => {
      const active = i === heroIdx;
      slide.classList.toggle('is-active', active);
      const vid = slide.querySelector('video');
      if (vid) {
        if (active) {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });

    const current = heroSlides[heroIdx];
    const kind = current.dataset.kind || 'Photo';
    const caption = current.dataset.caption || '';
    const tagline = current.dataset.tagline || '';

    if (heroBadgeEl) {
      heroBadgeEl.textContent = `0${heroIdx + 1} / 0${heroSlides.length} · ${kind}`;
    }
    if (heroCaptionEl) {
      heroCaptionEl.textContent = caption;
    }
    if (heroTaglineEl && tagline) {
      heroTaglineEl.style.opacity = '0.25';
      setTimeout(() => {
        heroTaglineEl.textContent = tagline;
        heroTaglineEl.style.opacity = '1';
      }, 180);
    }

    if (heroBarsWrap) {
      Array.from(heroBarsWrap.children).forEach((bar, i) => {
        bar.classList.toggle('is-active', i === heroIdx);
      });
    }
  }

  function scheduleHeroAdvance() {
    clearInterval(heroTimer);
    if (heroSlides.length > 1) {
      heroTimer = setInterval(() => activateHeroSlide(heroIdx + 1), 5400);
    }
  }

  if (heroSlides.length) {
    if (heroBarsWrap) {
      heroBarsWrap.innerHTML = heroSlides
        .map((_, i) => `<button type="button" class="hero-bar${i === 0 ? ' is-active' : ''}" aria-label="Slide ${i + 1}"></button>`)
        .join('');
      Array.from(heroBarsWrap.children).forEach((bar, i) => {
        bar.addEventListener('click', () => {
          activateHeroSlide(i);
          scheduleHeroAdvance();
        });
      });
    }
    if (heroPrevBtn) {
      heroPrevBtn.addEventListener('click', () => {
        activateHeroSlide(heroIdx - 1);
        scheduleHeroAdvance();
      });
    }
    if (heroNextBtn) {
      heroNextBtn.addEventListener('click', () => {
        activateHeroSlide(heroIdx + 1);
        scheduleHeroAdvance();
      });
    }
    activateHeroSlide(0);
    scheduleHeroAdvance();
  }

  // ------------------------------------------------------------------------
  // 3. Complete 118-Photo Gallery Engine & Full-Screen Lightbox
  // ------------------------------------------------------------------------
  const GALLERY = Array.isArray(window.DIVINE_GALLERY) ? window.DIVINE_GALLERY : [];
  const allPhotosGrid = document.getElementById('allPhotosGrid');
  const filmstripTrack = document.getElementById('filmstripTrack');

  // Populate Auto-Gliding Photo Filmstrip if present
  if (filmstripTrack && GALLERY.length) {
    const stripItems = GALLERY.filter((p) => p.orient === 'landscape').slice(0, 18);
    const doubled = [...stripItems, ...stripItems];
    filmstripTrack.innerHTML = doubled
      .map(
        (p) => `
        <figure class="filmstrip-frame" data-photo-id="${p.id}">
          <img src="${p.thumb}" alt="${p.label}" loading="lazy" decoding="async">
        </figure>`
      )
      .join('');
  }

  // Render All 118 Photos into the Gallery Wall
  if (allPhotosGrid && GALLERY.length) {
    // Update filter button counts dynamically
    const catCounts = { all: GALLERY.length };
    GALLERY.forEach((p) => {
      catCounts[p.cat] = (catCounts[p.cat] || 0) + 1;
    });

    document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
      const cat = btn.dataset.filter;
      const baseLabel = btn.dataset.label || btn.textContent;
      if (catCounts[cat] !== undefined) {
        btn.textContent = `${baseLabel} (${catCounts[cat]})`;
      }
    });

    allPhotosGrid.innerHTML = GALLERY.map((p, idx) => {
      // Rhythmic sizing so landscape & portrait shots shine naturally
      let spanClass = '';
      if (idx % 11 === 0 && p.orient === 'landscape') spanClass = ' photo-card--wide';
      else if (idx % 9 === 2 && p.orient === 'portrait') spanClass = ' photo-card--tall';

      return `
        <figure class="photo-card${spanClass}" data-category="${p.cat}" data-photo-id="${p.id}" data-full="${p.full}">
          <img src="${p.thumb}" alt="${p.label}" loading="${idx < 12 ? 'eager' : 'lazy'}" decoding="async">
          <figcaption class="photo-card__caption">
            <span class="photo-card__title">${p.label}</span>
            <span class="photo-card__num">${String(idx + 1).padStart(3, '0')}</span>
          </figcaption>
        </figure>`;
    }).join('');
  }

  // Filter Pills
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('#allPhotosGrid .photo-card').forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.hidden = !match;
      });
    });
  });

  // Lightbox Controller (Supports All 118 Photos + Filmstrip Clicks)
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  let activeLightboxList = GALLERY;
  let lbIdx = 0;

  function showLightbox(index) {
    if (!activeLightboxList.length || !lbImg) return;
    lbIdx = (index + activeLightboxList.length) % activeLightboxList.length;
    const item = activeLightboxList[lbIdx];
    lbImg.src = item.full;
    lbImg.alt = item.label;
    if (lbCaption) lbCaption.textContent = item.label;
    if (lbCounter) {
      lbCounter.textContent = `${String(lbIdx + 1).padStart(3, '0')} / ${String(activeLightboxList.length).padStart(3, '0')}`;
    }
  }

  function openLightboxById(photoId) {
    if (!lightbox || !GALLERY.length) return;
    const visibleCards = Array.from(document.querySelectorAll('#allPhotosGrid .photo-card:not([hidden])'));
    if (visibleCards.length) {
      const visibleIds = new Set(visibleCards.map((c) => Number(c.dataset.photoId)));
      const filtered = GALLERY.filter((g) => visibleIds.has(g.id));
      activeLightboxList = filtered.length ? filtered : GALLERY;
    } else {
      activeLightboxList = GALLERY;
    }
    let foundIdx = activeLightboxList.findIndex((g) => g.id === Number(photoId));
    if (foundIdx < 0) {
      activeLightboxList = GALLERY;
      foundIdx = Math.max(0, GALLERY.findIndex((g) => g.id === Number(photoId)));
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    showLightbox(foundIdx);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-photo-id]');
    if (trigger) {
      e.preventDefault();
      openLightboxById(trigger.dataset.photoId);
    }
  });

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIdx - 1); });
  if (lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIdx + 1); });
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // ------------------------------------------------------------------------
  // 4. Live Video Reels Viewport Playback & Cinema Screening Room
  // ------------------------------------------------------------------------
  const REELS_CATALOG = [
    { id: 'celebration', title: 'Ruracio & Wedding Celebration', src: 'assets/media/reels/reel-celebration.mp4', poster: 'assets/media/posters/reel-celebration.jpg' },
    { id: 'dj-night', title: 'After-Dark Pioneer DJ Set', src: 'assets/media/reels/reel-dj-night.mp4', poster: 'assets/media/posters/reel-dj-night.jpg' },
    { id: 'first-dance', title: 'The First Dance — Wedding Film', src: 'assets/media/reels/reel-first-dance.mp4', poster: 'assets/media/posters/reel-first-dance.jpg' },
    { id: 'live-stage', title: 'Live Stage & Golden Lighting', src: 'assets/media/reels/reel-live-stage.mp4', poster: 'assets/media/posters/reel-live-stage.jpg' },
    { id: 'garden-setup', title: 'Emerald & Ivory Garden Pavilion', src: 'assets/media/reels/reel-garden-setup.mp4', poster: 'assets/media/posters/reel-garden-setup.jpg' },
    { id: 'convocation', title: 'Academic Graduation Coverage', src: 'assets/media/reels/reel-convocation.mp4', poster: 'assets/media/posters/reel-convocation.jpg' },
    { id: 'sound-rig', title: 'BD Line-Array Sound Rig Showcase', src: 'assets/media/reels/reel-sound-rig.mp4', poster: 'assets/media/posters/reel-sound-rig.jpg' },
    { id: 'crew-rigging', title: 'Crew PA & Sound Rigging', src: 'assets/media/reels/reel-crew-rigging.mp4', poster: 'assets/media/posters/reel-crew-rigging.jpg' }
  ];

  const inlineReels = document.querySelectorAll('.reel-card video');
  if ('IntersectionObserver' in window && inlineReels.length) {
    const rio = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.play().catch(() => {});
          else en.target.pause();
        });
      },
      { threshold: 0.25 }
    );
    inlineReels.forEach((v) => rio.observe(v));
  }

  const cinemaModal = document.getElementById('cinemaModal');
  const modalVideo = document.getElementById('cinemaModalVideo');
  const modalTitle = document.getElementById('cinemaModalTitle');
  const modalPlaylist = document.getElementById('cinemaPlaylist');
  const modalCloseBtn = document.getElementById('cinemaModalClose');

  function playModalReel(id) {
    const reel = REELS_CATALOG.find((r) => r.id === id) || REELS_CATALOG[0];
    if (!modalVideo) return;
    modalVideo.src = reel.src;
    modalVideo.poster = reel.poster;
    modalVideo.muted = false;
    modalVideo.play().catch(() => {
      modalVideo.muted = true;
      modalVideo.play().catch(() => {});
    });
    if (modalTitle) modalTitle.textContent = reel.title;
    if (modalPlaylist) {
      modalPlaylist.querySelectorAll('.reel-playlist__btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.reelId === reel.id);
      });
    }
  }

  function openCinemaModal(id = 'celebration') {
    if (!cinemaModal) return;
    if (modalPlaylist && !modalPlaylist.children.length) {
      modalPlaylist.innerHTML = REELS_CATALOG.map(
        (r, i) => `<button type="button" class="reel-playlist__btn" data-reel-id="${r.id}">${String(i + 1).padStart(2, '0')}. ${r.title}</button>`
      ).join('');
      modalPlaylist.querySelectorAll('.reel-playlist__btn').forEach((b) => {
        b.addEventListener('click', () => playModalReel(b.dataset.reelId));
      });
    }
    cinemaModal.hidden = false;
    document.body.style.overflow = 'hidden';
    playModalReel(id);
  }

  function closeCinemaModal() {
    if (!cinemaModal || cinemaModal.hidden) return;
    cinemaModal.hidden = true;
    document.body.style.overflow = '';
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.removeAttribute('src');
      modalVideo.load();
    }
  }

  document.querySelectorAll('[data-open-reel]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openCinemaModal(el.dataset.openReel || 'celebration');
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeCinemaModal);
  if (cinemaModal) {
    cinemaModal.addEventListener('click', (e) => {
      if (e.target === cinemaModal) closeCinemaModal();
    });
  }

  // ------------------------------------------------------------------------
  // 5. Scroll Reveals, Counters & Interactive WhatsApp Quote Chips
  // ------------------------------------------------------------------------
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((r) => io.observe(r));
  } else {
    reveals.forEach((r) => r.classList.add('is-visible'));
  }

  document.querySelectorAll('[data-chip-group]').forEach((group) => {
    const multi = group.dataset.multi === 'true';
    group.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (multi) btn.classList.toggle('is-selected');
        else {
          group.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
        }
      });
    });
  });

  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(quoteForm);
      const ev = quoteForm.querySelector('[data-chip-group="event"] .chip-btn.is-selected');
      const svcs = Array.from(quoteForm.querySelectorAll('[data-chip-group="services"] .chip-btn.is-selected')).map((b) => b.dataset.value);

      const lines = [
        'Hello Best Divine Entertainment, I would like a quote.',
        `Name: ${f.get('name') || ''}`,
        `Phone: ${f.get('phone') || ''}`,
        ev ? `Event: ${ev.dataset.value}` : '',
        svcs.length ? `Services: ${svcs.join(', ')}` : '',
        f.get('date') ? `Date: ${f.get('date')}` : '',
        f.get('venue') ? `Venue: ${f.get('venue')}` : '',
        f.get('message') ? `Notes: ${f.get('message')}` : ''
      ].filter(Boolean);

      window.open(`https://wa.me/254725027263?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
    });
  }

  // WhatsApp Widget
  const waTrigger = document.getElementById('waTrigger');
  const waPopup = document.getElementById('waPopup');
  const waClose = document.getElementById('waClose');
  const waBadge = document.getElementById('waBadge');

  if (waTrigger && waPopup) {
    waTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = waPopup.classList.toggle('open');
      if (open && waBadge) waBadge.style.display = 'none';
    });
    if (waClose) {
      waClose.addEventListener('click', () => waPopup.classList.remove('open'));
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCinemaModal();
      closeLightbox();
      closeMobileNav();
      if (waPopup) waPopup.classList.remove('open');
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowRight') showLightbox(lbIdx + 1);
      if (e.key === 'ArrowLeft') showLightbox(lbIdx - 1);
    }
  });
})();
