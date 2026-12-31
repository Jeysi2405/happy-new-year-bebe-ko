import { SITE_CONFIG } from './config.js?v=8';
import { FestiveCanvas } from './fx-canvas.js?v=2';

const VIEWS = ['welcome', 'menu', 'letter', 'memories', 'flower', 'song'];

const state = {
  currentView: 'welcome',
  bgmStarted: false,
  bgmMuted: false,
  bgmPausedForVideo: false,
  letterOpened: false,
  slideshowTimer: null,
  slideshowActive: false,
  lightboxIndex: 0
};

// DOM references
const els = {
  fxCanvas: document.getElementById('fx-canvas'),
  lightsTop: document.getElementById('lights-top'),
  lightsRight: document.getElementById('lights-right'),
  lightsBottom: document.getElementById('lights-bottom'),
  lightsLeft: document.getElementById('lights-left'),
  balloonsLayer: document.getElementById('balloons-layer'),
  audioToggle: document.getElementById('audio-toggle'),
  bgmAudio: document.getElementById('bgm-audio'),

  welcomeTitle: document.getElementById('welcome-title'),
  welcomeHint: document.getElementById('welcome-hint'),
  welcomeEnvelope: document.getElementById('welcome-envelope'),
  welcomeEnvelopeVisual: document.getElementById('welcome-envelope-visual'),

  menuKicker: document.getElementById('menu-kicker'),
  menuTitle: document.getElementById('menu-title'),
  menuYear: document.getElementById('menu-year'),
  menuHint: document.getElementById('menu-hint'),
  menuMemoriesThumb: document.getElementById('menu-memories-thumb'),
  menuFlowerThumb: document.getElementById('menu-flower-thumb'),
  menuSongThumb: document.getElementById('menu-song-thumb'),

  letterHeading: document.getElementById('letter-heading'),
  letterEnvelope: document.getElementById('letter-envelope'),
  letterEnvelopeVisual: document.getElementById('letter-envelope-visual'),
  letterHint: document.getElementById('letter-hint'),
  letterStage: document.getElementById('letter-stage'),
  parchmentWrap: document.getElementById('parchment-wrap'),
  letterGreeting: document.getElementById('letter-greeting'),
  letterBody: document.getElementById('letter-body'),
  letterSignoff: document.getElementById('letter-signoff'),

  memoriesSlideshow: document.getElementById('memories-slideshow'),
  slideshowPolaroid: document.getElementById('slideshow-polaroid'),
  slideshowImg: document.getElementById('slideshow-img'),
  slideshowCaption: document.getElementById('slideshow-caption'),
  slideshowCounter: document.getElementById('slideshow-counter'),
  slideshowStickerTl: document.getElementById('slideshow-sticker-tl'),
  slideshowStickerBr: document.getElementById('slideshow-sticker-br'),
  slideshowDots: document.getElementById('slideshow-dots'),
  skipSlideshowBtn: document.getElementById('skip-slideshow-btn'),
  replaySlideshowBtn: document.getElementById('replay-slideshow-btn'),
  memoriesGalleryWrap: document.getElementById('memories-gallery-wrap'),
  memoriesHeading: document.getElementById('memories-heading'),
  memoriesSubtitle: document.getElementById('memories-subtitle'),
  polaroidGrid: document.getElementById('polaroid-grid'),

  flowerHeading: document.getElementById('flower-heading'),
  flowerBouquetImg: document.getElementById('flower-bouquet-img'),
  flowerNotesLeft: document.getElementById('flower-notes-left'),
  flowerNotesRight: document.getElementById('flower-notes-right'),

  songHeading: document.getElementById('song-heading'),
  songAlbumCover: document.getElementById('song-album-cover'),
  songCardTitle: document.getElementById('song-card-title'),
  songCardSub: document.getElementById('song-card-sub'),
  songCardCaption: document.getElementById('song-card-caption'),
  watchMvBtn: document.getElementById('watch-mv-btn'),
  watchMvIcon: document.getElementById('watch-mv-icon'),
  watchMvLabel: document.getElementById('watch-mv-label'),
  ourSongVideo: document.getElementById('our-song-video'),
  ourSongSource: document.getElementById('our-song-source'),

  lightbox: document.getElementById('polaroid-lightbox'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxCaption: document.getElementById('lightbox-caption'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next')
};

const fx = new FestiveCanvas(els.fxCanvas);

function renderChristmasLights() {
  const bulbColors = ['#ff4d79', '#ffd166', '#5ce1e6', '#c77dff', '#ff8c42', '#6ef2b4', '#ff2a55', '#ffe885'];
  const w = window.innerWidth;
  const h = window.innerHeight;
  const step = w < 640 ? 34 : 44;
  const hCount = Math.max(9, Math.min(34, Math.floor(w / step)));
  const vCount = Math.max(10, Math.min(24, Math.floor(h / step)));

  let seq = 0;
  const fillEdge = (container, count) => {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement('span');
      bulb.className = 'fairy-bulb';
      bulb.style.setProperty('--bulb-color', bulbColors[seq % bulbColors.length]);
      // Sequential clockwise wave around entire viewport perimeter
      bulb.style.setProperty('--delay', `${(seq % 12) * 0.18}s`);
      container.appendChild(bulb);
      seq += 1;
    }
  };

  fillEdge(els.lightsTop, hCount);
  fillEdge(els.lightsRight, vCount);
  fillEdge(els.lightsBottom, hCount);
  fillEdge(els.lightsLeft, vCount);
}

function initDecorations() {
  renderChristmasLights();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderChristmasLights, 160);
  }, { passive: true });

  // Floating glossy 3D red & ruby HEART balloons along left and right margins
  const balloonConfigs = [
    { side: 'left',  pos: '2.5%', size: 64, dur: 15, delay: 0,   c1: '#ff7a92', c2: '#e61c3d', c3: '#8f071c' },
    { side: 'left',  pos: '10%',  size: 48, dur: 20, delay: -6,  c1: '#ff94a8', c2: '#d9163c', c3: '#7d061a' },
    { side: 'left',  pos: '5.5%', size: 56, dur: 17, delay: -12, c1: '#ff6b81', c2: '#c9122d', c3: '#6e0516' },
    { side: 'left',  pos: '14%',  size: 40, dur: 23, delay: -16, c1: '#ff8da1', c2: '#e8294c', c3: '#8c0a21' },
    { side: 'right', pos: '2.5%', size: 66, dur: 16, delay: -2,  c1: '#ff7a92', c2: '#e61c3d', c3: '#8f071c' },
    { side: 'right', pos: '10%',  size: 50, dur: 21, delay: -9,  c1: '#ff94a8', c2: '#d9163c', c3: '#7d061a' },
    { side: 'right', pos: '5%',   size: 58, dur: 18, delay: -14, c1: '#ff6b81', c2: '#c9122d', c3: '#6e0516' },
    { side: 'right', pos: '13.5%',size: 42, dur: 22, delay: -19, c1: '#ff8da1', c2: '#e8294c', c3: '#8c0a21' }
  ];

  els.balloonsLayer.innerHTML = balloonConfigs
    .map(
      (b, idx) => `
      <div class="balloon-float" style="${b.side}:${b.pos}; --b-size:${b.size}px; --b-dur:${b.dur}s; --b-delay:${b.delay}s;">
        <svg viewBox="0 0 80 128" class="balloon-svg" aria-hidden="true">
          <defs>
            <radialGradient id="hbg-${idx}" cx="33%" cy="27%" r="72%">
              <stop offset="0%" stop-color="${b.c1}" />
              <stop offset="38%" stop-color="${b.c2}" />
              <stop offset="82%" stop-color="${b.c3}" />
              <stop offset="100%" stop-color="#4a020d" />
            </radialGradient>
            <linearGradient id="hshine-${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="rgba(255,255,255,0.52)" />
              <stop offset="100%" stop-color="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
          <!-- Flowing ribbon string -->
          <path d="M40 73 Q34 90 44 103 T38 126" fill="none" stroke="rgba(255,222,175,0.55)" stroke-width="1.4" stroke-linecap="round" />
          <!-- Balloon tie knot -->
          <polygon points="36,68 44,68 40,74" fill="${b.c3}" />
          <!-- 3D Glossy Foil Heart Body -->
          <path d="M40 69 C21 56 6 42 6 24 C6 12 15 4 26 4 C33 4 38 8 40 13 C42 8 47 4 54 4 C65 4 74 12 74 24 C74 42 59 56 40 69 Z" fill="url(#hbg-${idx})" stroke="rgba(255,190,200,0.28)" stroke-width="1" />
          <!-- Specular glossy reflections on both heart lobes -->
          <ellipse cx="22" cy="21" rx="7.5" ry="11.5" transform="rotate(-24 22 21)" fill="url(#hshine-${idx})" />
          <ellipse cx="56" cy="19" rx="4.5" ry="7.5" transform="rotate(20 56 19)" fill="rgba(255,255,255,0.2)" />
          <circle cx="17" cy="34" r="2.2" fill="rgba(255,255,255,0.34)" />
        </svg>
      </div>`
    )
    .join('');
}

function hydrateContent() {
  els.welcomeTitle.textContent = SITE_CONFIG.welcomeTitle;
  els.welcomeHint.textContent = SITE_CONFIG.welcomeHint;
  els.menuKicker.textContent = SITE_CONFIG.menuKicker;
  els.menuTitle.textContent = SITE_CONFIG.menuTitle;
  els.menuYear.textContent = SITE_CONFIG.year;
  els.menuHint.textContent = SITE_CONFIG.menuHint;

  document.querySelectorAll('[data-footer]').forEach((node) => {
    node.innerHTML = `${SITE_CONFIG.footerText} <img src="assets/icons/wine-3d.png?v=4" alt="" class="icon-3d icon-3d-inline" aria-hidden="true" />`;
  });

  // Letter
  els.letterHeading.textContent = SITE_CONFIG.letter.heading;
  els.letterHint.textContent = SITE_CONFIG.letter.closedHint;
  els.letterGreeting.textContent = SITE_CONFIG.letter.greeting;
  els.letterBody.innerHTML = '';
  SITE_CONFIG.letter.paragraphs.forEach((item) => {
    const p = document.createElement('p');
    if (typeof item === 'string') {
      p.textContent = item;
    } else {
      p.textContent = item.text;
      if (item.emphasis) p.classList.add('letter-emphasis');
    }
    els.letterBody.appendChild(p);
  });
  els.letterSignoff.textContent = SITE_CONFIG.letter.signOff;

  // Memories grid
  els.memoriesHeading.textContent = SITE_CONFIG.memories.heading;
  els.memoriesSubtitle.textContent = SITE_CONFIG.memories.subtitle;
  els.polaroidGrid.innerHTML = '';

  const tilts = [-2.8, 2.2, -1.9, 2.5, -2.1, 1.9, -2.4, 1.7, -2.0, 2.4];
  const tapeStyles = ['tape-pink', 'tape-gold', 'tape-blush-dots', 'tape-lilac', 'tape-rose'];
  const cornerCharms = [
    { tl: '✦', br: '★', tone: 'gold' },
    { tl: '✿', br: '✦', tone: 'rose' },
    { tl: '★', br: '✿', tone: 'peach' },
    { tl: '✧', br: '❀', tone: 'lilac' },
    { tl: '❀', br: '★', tone: 'gold' }
  ];

  SITE_CONFIG.memories.photos.forEach((photo, idx) => {
    const tapeClass = tapeStyles[idx % tapeStyles.length];
    const charm = cornerCharms[idx % cornerCharms.length];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `polaroid polaroid-card ${tapeClass} charm-${charm.tone}`;
    btn.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
    btn.style.setProperty('--stagger', idx);
    btn.setAttribute('aria-label', `Open ${photo.caption}`);
    btn.innerHTML = `
      <span class="washi-tape" aria-hidden="true"></span>
      <span class="polaroid-pin" aria-hidden="true"></span>
      <span class="polaroid-sticker sticker-tl" aria-hidden="true">${charm.tl}</span>
      <span class="polaroid-sticker sticker-br" aria-hidden="true">${charm.br}</span>
      <div class="polaroid-photo-wrap">
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" style="object-position:${photo.objectPosition || 'center 25%'}" />
      </div>
      <span class="polaroid-caption">${photo.caption}</span>
    `;
    btn.addEventListener('click', () => openLightbox(idx));
    els.polaroidGrid.appendChild(btn);
  });

  // Flower
  els.flowerHeading.textContent = SITE_CONFIG.flower.heading;
  els.flowerBouquetImg.src = SITE_CONFIG.flower.bouquetSrc;
  els.menuFlowerThumb.src = SITE_CONFIG.flower.bouquetSrc;

  els.flowerNotesLeft.innerHTML = '';
  SITE_CONFIG.flower.leftNotes.forEach((msg, i) => {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.style.setProperty('--stagger', i);
    card.textContent = msg;
    els.flowerNotesLeft.appendChild(card);
  });

  els.flowerNotesRight.innerHTML = '';
  SITE_CONFIG.flower.rightNotes.forEach((msg, i) => {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.style.setProperty('--stagger', i + 3);
    card.textContent = msg;
    els.flowerNotesRight.appendChild(card);
  });

  // Our Song
  els.songHeading.textContent = SITE_CONFIG.song.heading;
  els.songAlbumCover.src = SITE_CONFIG.song.albumCoverSrc;
  els.menuSongThumb.src = SITE_CONFIG.song.albumCoverSrc;
  els.songCardTitle.textContent = SITE_CONFIG.song.title;
  els.songCardSub.textContent = SITE_CONFIG.song.subtitle;
  els.songCardCaption.textContent = SITE_CONFIG.song.caption;

  els.bgmAudio.src = SITE_CONFIG.song.bgmSrc;
  els.ourSongSource.src = SITE_CONFIG.song.videoSrc;
  els.ourSongVideo.poster = SITE_CONFIG.song.posterSrc;
  els.ourSongVideo.load();
}

// ==================== AUDIO ORCHESTRATION ====================
function updateAudioUI() {
  const isPlaying = state.bgmStarted && !state.bgmMuted && !els.bgmAudio.paused;
  els.audioToggle.classList.toggle('is-playing', isPlaying);
  els.audioToggle.classList.toggle('is-muted', state.bgmMuted);
  els.audioToggle.setAttribute('aria-pressed', String(isPlaying));
  els.audioToggle.title = state.bgmMuted ? 'Unmute background music' : 'Mute background music';
}

async function startBgm() {
  if (state.bgmMuted) return;
  try {
    els.bgmAudio.volume = 0.55;
    await els.bgmAudio.play();
    state.bgmStarted = true;
    state.bgmPausedForVideo = false;
  } catch {
    // Autoplay may require another direct user gesture
  }
  updateAudioUI();
}

function pauseBgmForVideo() {
  if (!els.bgmAudio.paused) {
    els.bgmAudio.pause();
    state.bgmPausedForVideo = true;
    updateAudioUI();
  }
}

function resumeBgmAfterVideo() {
  if (state.bgmPausedForVideo && !state.bgmMuted) {
    state.bgmPausedForVideo = false;
    els.bgmAudio.play().catch(() => {});
    updateAudioUI();
  }
}

function toggleBgmMute() {
  if (!state.bgmStarted) {
    state.bgmMuted = false;
    startBgm();
    return;
  }
  state.bgmMuted = !state.bgmMuted;
  if (state.bgmMuted) {
    els.bgmAudio.pause();
  } else if (els.ourSongVideo.paused) {
    els.bgmAudio.play().catch(() => {});
  }
  updateAudioUI();
}

// ==================== VIEW ROUTER ====================
function showView(target) {
  if (!VIEWS.includes(target)) return;

  // Clean up previous view state
  if (state.currentView === 'memories') {
    stopSlideshow(false);
  }
  if (state.currentView === 'song' && target !== 'song') {
    if (!els.ourSongVideo.paused) {
      els.ourSongVideo.pause();
    }
    resumeBgmAfterVideo();
  }

  VIEWS.forEach((name) => {
    const el = document.getElementById(`view-${name}`);
    if (name === target) {
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add('is-active'));
    } else {
      el.classList.remove('is-active');
      el.hidden = true;
    }
  });

  state.currentView = target;
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (target === 'letter') {
    resetLetter();
  } else if (target === 'memories') {
    startMemoriesSlideshow();
  }
}

// ==================== WELCOME ENVELOPE ====================
function handleWelcomeOpen() {
  if (els.welcomeEnvelopeVisual.classList.contains('is-open')) return;

  startBgm();
  els.welcomeEnvelopeVisual.classList.add('is-open');
  els.welcomeHint.textContent = 'Opening your surprise...';

  const rect = els.welcomeEnvelope.getBoundingClientRect();
  fx.triggerCelebrationBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);

  setTimeout(() => {
    showView('menu');
  }, 950);
}

// ==================== MY LETTER SEQUENCE ====================
function resetLetter() {
  state.letterOpened = false;
  els.letterEnvelopeVisual.classList.remove('is-open');
  els.letterStage.classList.remove('is-opened', 'is-unfurled');
  els.letterHint.textContent = SITE_CONFIG.letter.closedHint;
}

function handleLetterOpen() {
  if (state.letterOpened) return;
  state.letterOpened = true;

  els.letterEnvelopeVisual.classList.add('is-open');
  els.letterStage.classList.add('is-opened');
  els.letterHint.textContent = SITE_CONFIG.letter.openHint;

  const rect = els.letterEnvelope.getBoundingClientRect();
  fx.spawnFirework(rect.left + rect.width / 2, rect.top + 20, 'heart', 1.05, '#ff3b6b');

  setTimeout(() => {
    els.letterStage.classList.add('is-unfurled');
  }, 780);
}

// ==================== MEMORIES SLIDESHOW + LIGHTBOX ====================
function startMemoriesSlideshow() {
  stopSlideshow(false);
  const count = Math.min(SITE_CONFIG.memories.slideshowCount, SITE_CONFIG.memories.photos.length);
  if (count <= 0) {
    els.memoriesSlideshow.hidden = true;
    els.memoriesGalleryWrap.classList.remove('is-dimmed');
    return;
  }

  state.slideshowActive = true;
  els.memoriesSlideshow.hidden = false;
  els.memoriesGalleryWrap.classList.add('is-dimmed');

  // Render progress dots
  els.slideshowDots.innerHTML = Array.from({ length: count }, (_, i) =>
    `<span class="slide-dot${i === 0 ? ' is-current' : ''}"></span>`
  ).join('');

  const tilts = ['-2.5deg', '2.1deg', '-1.8deg', '2.3deg', '-2.0deg', '1.9deg', '-2.2deg', '2.0deg', '-1.7deg', '2.2deg'];
  const tapeStyles = ['tape-pink', 'tape-gold', 'tape-blush-dots', 'tape-lilac', 'tape-rose'];
  const charms = [
    ['✦', '★'], ['✿', '✦'], ['★', '❀'], ['✧', '✿'], ['❀', '★']
  ];
  let idx = 0;

  const renderSlide = () => {
    const photo = SITE_CONFIG.memories.photos[idx];
    els.slideshowPolaroid.classList.remove('is-visible');

    setTimeout(() => {
      if (!state.slideshowActive) return;
      els.slideshowImg.src = photo.src;
      els.slideshowImg.alt = photo.caption;
      els.slideshowImg.style.objectPosition = photo.objectPosition || 'center 25%';
      els.slideshowCaption.textContent = photo.caption;
      if (els.slideshowCounter) {
        els.slideshowCounter.textContent = `${idx + 1} / ${count}`;
      }
      tapeStyles.forEach((cls) => els.slideshowPolaroid.classList.remove(cls));
      els.slideshowPolaroid.classList.add(tapeStyles[idx % tapeStyles.length]);
      if (els.slideshowStickerTl && els.slideshowStickerBr) {
        const pair = charms[idx % charms.length];
        els.slideshowStickerTl.textContent = pair[0];
        els.slideshowStickerBr.textContent = pair[1];
      }
      els.slideshowPolaroid.style.setProperty('--slide-tilt', tilts[idx % tilts.length]);

      els.slideshowDots.querySelectorAll('.slide-dot').forEach((dot, dIdx) => {
        dot.classList.toggle('is-current', dIdx === idx);
      });

      requestAnimationFrame(() => {
        els.slideshowPolaroid.classList.add('is-visible');
      });

      idx += 1;
      if (idx < count) {
        state.slideshowTimer = setTimeout(renderSlide, SITE_CONFIG.memories.slideDurationMs);
      } else {
        state.slideshowTimer = setTimeout(() => stopSlideshow(true), SITE_CONFIG.memories.slideDurationMs);
      }
    }, idx === 0 ? 40 : 320);
  };

  renderSlide();
}

function stopSlideshow(animateReveal = true) {
  state.slideshowActive = false;
  if (state.slideshowTimer) {
    clearTimeout(state.slideshowTimer);
    state.slideshowTimer = null;
  }
  els.slideshowPolaroid.classList.remove('is-visible');
  els.memoriesSlideshow.hidden = true;
  els.memoriesGalleryWrap.classList.remove('is-dimmed');
  if (animateReveal) {
    els.memoriesGalleryWrap.classList.add('is-revealed');
  }
}

function openLightbox(index) {
  const photos = SITE_CONFIG.memories.photos;
  state.lightboxIndex = (index + photos.length) % photos.length;
  const photo = photos[state.lightboxIndex];
  els.lightboxImg.src = photo.src;
  els.lightboxImg.alt = photo.caption;
  els.lightboxImg.style.objectPosition = photo.objectPosition || 'center 25%';
  els.lightboxCaption.textContent = photo.caption;

  if (!els.lightbox.open) {
    els.lightbox.showModal();
  }
}

function closeLightbox() {
  if (els.lightbox.open) {
    els.lightbox.close();
  }
}

// ==================== OUR SONG CONTROLS ====================
function syncWatchMvButton() {
  const isPlaying = !els.ourSongVideo.paused && !els.ourSongVideo.ended;
  els.watchMvIcon.textContent = isPlaying ? '❚❚' : '▶';
  els.watchMvLabel.textContent = isPlaying ? 'Pause MV' : 'Watch MV';
  els.watchMvBtn.classList.toggle('is-playing', isPlaying);
}

function handleWatchMvClick() {
  if (els.ourSongVideo.paused) {
    els.ourSongVideo.play().catch(() => {});
    els.ourSongVideo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    els.ourSongVideo.pause();
  }
}

// ==================== EVENT WIRING ====================
function bindEvents() {
  els.welcomeEnvelope.addEventListener('click', handleWelcomeOpen);
  els.audioToggle.addEventListener('click', toggleBgmMute);

  document.querySelectorAll('.menu-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      showView(target);
    });
  });

  document.querySelectorAll('[data-back]').forEach((btn) => {
    btn.addEventListener('click', () => showView('menu'));
  });

  els.letterEnvelope.addEventListener('click', handleLetterOpen);

  els.skipSlideshowBtn.addEventListener('click', () => stopSlideshow(true));
  els.replaySlideshowBtn.addEventListener('click', () => startMemoriesSlideshow());

  // Lightbox controls + light-dismiss on backdrop click
  els.lightboxClose.addEventListener('click', closeLightbox);
  els.lightboxPrev.addEventListener('click', () => openLightbox(state.lightboxIndex - 1));
  els.lightboxNext.addEventListener('click', () => openLightbox(state.lightboxIndex + 1));
  els.lightbox.addEventListener('click', (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!els.lightbox.open) return;
    if (e.key === 'ArrowLeft') openLightbox(state.lightboxIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(state.lightboxIndex + 1);
  });

  // Our Song audio/video coordination
  els.watchMvBtn.addEventListener('click', handleWatchMvClick);
  els.ourSongVideo.addEventListener('play', () => {
    pauseBgmForVideo();
    syncWatchMvButton();
  });
  els.ourSongVideo.addEventListener('pause', () => {
    syncWatchMvButton();
    if (state.currentView === 'song') {
      resumeBgmAfterVideo();
    }
  });
  els.ourSongVideo.addEventListener('ended', () => {
    syncWatchMvButton();
    resumeBgmAfterVideo();
  });

  els.bgmAudio.addEventListener('play', updateAudioUI);
  els.bgmAudio.addEventListener('pause', updateAudioUI);
}

// ==================== INTERACTIVE 3D TILT ENGINE ====================
function init3DTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover)').matches) return;

  const attachTilt = (el, maxDeg = 10) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-py * maxDeg * 2).toFixed(2);
      const ry = (px * maxDeg * 2).toFixed(2);
      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.classList.add('is-tilting');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('is-tilting');
    });
  };

  document.querySelectorAll('.tilt-3d, .note-card, .song-card').forEach((el) => {
    attachTilt(el, el.classList.contains('song-card') ? 4.5 : 9);
  });
}

// Boot
initDecorations();
hydrateContent();
bindEvents();
init3DTilt();
fx.start();
