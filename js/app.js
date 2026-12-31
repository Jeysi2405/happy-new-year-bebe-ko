import { SITE_CONFIG } from './config.js?v=8';
import { FestiveCanvas } from './fx-canvas.js?v=10';

const VIEWS = ['welcome', 'menu', 'letter', 'memories', 'flower', 'song'];

const state = {
  currentView: 'welcome',
  bgmStarted: false,
  bgmMuted: false,
  bgmPausedForVideo: false,
  letterOpened: false,
  slideshowTimer: null,
  slideshowActive: false,
  flowerTimer: null,
  lightboxIndex: 0,
  audioCtx: null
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

  flowerStage: document.getElementById('flower-stage'),
  flowerHeading: document.getElementById('flower-heading'),
  bouquetCenter: document.getElementById('bouquet-center'),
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

// Cute handmade scrapbook Polaroid SVG artifacts (shared across Slideshow & Gallery)
const ARTIFACT_SVGS = {
  bow: `<svg viewBox="0 0 44 30" class="artifact-svg"><path d="M22 14 C14 4 3 5 3 13 C3 20 13 21 22 15 C31 21 41 20 41 13 C41 5 30 4 22 14 Z" fill="#f26b8a" stroke="#fff4f7" stroke-width="1.4"/><path d="M20 16 L12 28 L17 26 L21 17 M24 16 L32 28 L27 26 L23 17" fill="#d9486b"/><circle cx="22" cy="14.5" r="4" fill="#ff9eb5" stroke="#fff4f7" stroke-width="1.2"/></svg>`,
  clip: `<svg viewBox="0 0 24 44" class="artifact-svg"><path d="M8 14 L8 32 C8 37 16 37 16 32 L16 10 C16 4 6 4 6 10 L6 28 C6 32 13 32 13 28 L13 13" fill="none" stroke="#e8b84b" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  flower: `<svg viewBox="0 0 36 36" class="artifact-svg"><g fill="#ffadc2" stroke="#fff" stroke-width="1"><circle cx="18" cy="9" r="6"/><circle cx="26.5" cy="15.5" r="6"/><circle cx="23" cy="25.5" r="6"/><circle cx="13" cy="25.5" r="6"/><circle cx="9.5" cy="15.5" r="6"/></g><circle cx="18" cy="18" r="5" fill="#ffd966" stroke="#fff" stroke-width="1.2"/></svg>`,
  butterfly: `<svg viewBox="0 0 40 34" class="artifact-svg"><path d="M20 16 C12 4 2 6 4 16 C6 22 13 21 19 18 C11 22 9 30 16 30 C19 30 20 24 20 19 C20 24 21 30 24 30 C31 30 29 22 21 18 C27 21 34 22 36 16 C38 6 28 4 20 16 Z" fill="#d9a7ff" stroke="#fff" stroke-width="1.2"/><ellipse cx="20" cy="18" rx="1.6" ry="7" fill="#6b3fa0"/></svg>`,
  star: `<svg viewBox="0 0 34 34" class="artifact-svg"><polygon points="17,2 21.5,11.5 32,13 24.3,20.4 26.2,31 17,25.8 7.8,31 9.7,20.4 2,13 12.5,11.5" fill="#ffd86b" stroke="#fffaf0" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  heart3d: `<img src="assets/icons/red-heart-3d.png" alt="" class="artifact-img-3d" />`,
  stamp: `<span class="artifact-stamp">2026</span>`,
  stamp27: `<span class="artifact-stamp artifact-stamp-gold">2027</span>`
};

const POLAROID_ARTIFACT_PAIRS = [
  { top: 'bow',       bot: 'star',      cls: 'art-bow' },
  { top: 'clip',      bot: 'flower',    cls: 'art-clip' },
  { top: 'heart3d',   bot: 'stamp',     cls: 'art-heart' },
  { top: 'butterfly', bot: 'star',      cls: 'art-butterfly' },
  { top: 'flower',    bot: 'stamp27',   cls: 'art-flower' },
  { top: 'bow',       bot: 'heart3d',   cls: 'art-bow' },
  { top: 'clip',      bot: 'stamp',     cls: 'art-clip' },
  { top: 'butterfly', bot: 'flower',    cls: 'art-butterfly' },
  { top: 'star',      bot: 'heart3d',   cls: 'art-star' },
  { top: 'bow',       bot: 'stamp27',   cls: 'art-bow' }
];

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

function playBalloonPopSound() {
  if (state.bgmMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) state.audioCtx = new AudioCtx();
    const ctx = state.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    // Crisp short filtered noise burst (realistic balloon pop snap)
    const bufferSize = Math.floor(ctx.sampleRate * 0.085);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.16));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Subtle cute bubble-pop thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.065);
    oscGain.gain.setValueAtTime(0.28, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // AudioContext blocked or unsupported
  }
}

function showPopToast(x, y, text) {
  const toast = document.createElement('span');
  toast.className = 'pop-toast';
  toast.textContent = text;
  toast.style.left = `${x}px`;
  toast.style.top = `${y}px`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 950);
}

function initPoppableBalloons() {
  // Mix of glossy 3D red HEART balloons + special "I Love You" foil balloons (all poppable on tap!)
  const balloonConfigs = [
    { side: 'left',  pos: '2.5%',  size: 74, dur: 16, delay: 0,   c1: '#ff7a92', c2: '#e61c3d', c3: '#8f071c', love: true  },
    { side: 'left',  pos: '10%',   size: 52, dur: 21, delay: -6,  c1: '#ff94a8', c2: '#d9163c', c3: '#7d061a', love: false },
    { side: 'left',  pos: '5.5%',  size: 68, dur: 18, delay: -12, c1: '#ff8da1', c2: '#d41438', c3: '#6e0516', love: true  },
    { side: 'left',  pos: '13.5%', size: 46, dur: 23, delay: -16, c1: '#ff6b81', c2: '#e8294c', c3: '#8c0a21', love: false },
    { side: 'right', pos: '2.5%',  size: 76, dur: 17, delay: -2,  c1: '#ff7a92', c2: '#e61c3d', c3: '#8f071c', love: true  },
    { side: 'right', pos: '10%',   size: 54, dur: 22, delay: -9,  c1: '#ff94a8', c2: '#d9163c', c3: '#7d061a', love: false },
    { side: 'right', pos: '5%',    size: 70, dur: 19, delay: -14, c1: '#ff8da1', c2: '#d41438', c3: '#6e0516', love: true  },
    { side: 'right', pos: '13%',   size: 48, dur: 23, delay: -19, c1: '#ff6b81', c2: '#e8294c', c3: '#8c0a21', love: false }
  ];

  const popWords = ['I Love You!', 'Mahal kita!', 'Bebe ko!', 'Pop!', 'Ganda!'];
  let wordIdx = 0;

  els.balloonsLayer.innerHTML = balloonConfigs
    .map(
      (b, idx) => `
      <button
        type="button"
        class="balloon-float${b.love ? ' balloon-love' : ''}"
        aria-label="${b.love ? 'Pop I Love You balloon' : 'Pop heart balloon'}"
        style="${b.side}:${b.pos}; --b-size:${b.size}px; --b-dur:${b.dur}s; --b-delay:${b.delay}s;"
      >
        <svg viewBox="0 0 88 134" class="balloon-svg" aria-hidden="true">
          <defs>
            <radialGradient id="hbg-${idx}" cx="33%" cy="26%" r="72%">
              <stop offset="0%" stop-color="${b.c1}" />
              <stop offset="38%" stop-color="${b.c2}" />
              <stop offset="82%" stop-color="${b.c3}" />
              <stop offset="100%" stop-color="#4a020d" />
            </radialGradient>
            <linearGradient id="hshine-${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="rgba(255,255,255,0.56)" />
              <stop offset="100%" stop-color="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
          <path d="M44 79 Q38 96 48 110 T42 132" fill="none" stroke="rgba(255,222,175,0.58)" stroke-width="1.5" stroke-linecap="round" />
          <polygon points="40,74 48,74 44,80" fill="${b.c3}" />
          <path d="M44 75 C23 61 6 46 6 26 C6 13 16 4 28 4 C36 4 41 9 44 14 C47 9 52 4 60 4 C72 4 82 13 82 26 C82 46 65 61 44 75 Z" fill="url(#hbg-${idx})" stroke="${b.love ? 'rgba(255,226,150,0.55)' : 'rgba(255,190,200,0.3)'}" stroke-width="${b.love ? '1.6' : '1'}" />
          <ellipse cx="23" cy="22" rx="7.5" ry="11.5" transform="rotate(-24 23 22)" fill="url(#hshine-${idx})" />
          <ellipse cx="63" cy="20" rx="4.5" ry="7.5" transform="rotate(20 63 20)" fill="rgba(255,255,255,0.22)" />
          ${
            b.love
              ? `<text x="44" y="34" text-anchor="middle" fill="#fff3c4" font-family="Dancing Script, Georgia, serif" font-weight="700" font-size="13.5" style="filter:drop-shadow(0 1px 2px rgba(70,0,12,0.85))">I Love</text>
                 <text x="44" y="49" text-anchor="middle" fill="#ffe08a" font-family="Dancing Script, Georgia, serif" font-weight="700" font-size="14" style="filter:drop-shadow(0 1px 2px rgba(70,0,12,0.85))">You</text>`
              : `<circle cx="19" cy="36" r="2.2" fill="rgba(255,255,255,0.35)" />`
          }
        </svg>
      </button>`
    )
    .join('');

  els.balloonsLayer.querySelectorAll('.balloon-float').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.classList.contains('is-popped')) return;

      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.36;

      btn.classList.add('is-popped');
      playBalloonPopSound();
      fx.spawnBalloonPopBurst(cx, cy);

      const label = btn.classList.contains('balloon-love')
        ? 'I Love You!'
        : popWords[wordIdx++ % popWords.length];
      showPopToast(cx, cy, label);

      // Respawn cleanly from bottom after a short beat so she can keep popping!
      setTimeout(() => {
        btn.classList.remove('is-popped');
        btn.style.animation = 'none';
        void btn.offsetWidth;
        btn.style.animation = '';
        btn.style.setProperty('--b-delay', '0s');
      }, 2400);
    });
  });
}

function initDecorations() {
  renderChristmasLights();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderChristmasLights, 160);
  }, { passive: true });

  initPoppableBalloons();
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

  SITE_CONFIG.memories.photos.forEach((photo, idx) => {
    const tapeClass = tapeStyles[idx % tapeStyles.length];
    const art = POLAROID_ARTIFACT_PAIRS[idx % POLAROID_ARTIFACT_PAIRS.length];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `polaroid polaroid-card ${tapeClass}`;
    btn.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
    btn.style.setProperty('--stagger', idx);
    btn.setAttribute('aria-label', `Open ${photo.caption}`);
    btn.innerHTML = `
      <span class="washi-tape" aria-hidden="true"></span>
      <span class="polaroid-pin" aria-hidden="true"></span>
      <span class="polaroid-artifact artifact-tl ${art.cls}" aria-hidden="true">${ARTIFACT_SVGS[art.top]}</span>
      <span class="polaroid-artifact artifact-br" aria-hidden="true">${ARTIFACT_SVGS[art.bot]}</span>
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
  if (state.currentView === 'flower') {
    clearFlowerSpotlight();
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
  } else if (target === 'flower') {
    startFlowerSpotlight();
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

// ==================== FLOWER SPOTLIGHT SEQUENCE ====================
function clearFlowerSpotlight() {
  if (state.flowerTimer) {
    clearTimeout(state.flowerTimer);
    state.flowerTimer = null;
  }
}

function revealFlowerNotes() {
  clearFlowerSpotlight();
  els.flowerStage.classList.remove('is-spotlight');
  els.flowerStage.classList.add('is-notes-revealed');
}

function startFlowerSpotlight() {
  clearFlowerSpotlight();
  els.flowerStage.classList.remove('is-notes-revealed');
  els.flowerStage.classList.add('is-spotlight');

  // Subtle celebratory firework glow behind the bouquet entrance
  fx.spawnFirework(window.innerWidth / 2, window.innerHeight * 0.34, 'heart', 0.9, '#ff3b6b');

  // Hold the grand oversized bouquet spotlight for 2.6 seconds, then smoothly shrink and reveal the 6 Tagalog notes
  state.flowerTimer = setTimeout(() => {
    revealFlowerNotes();
  }, 2600);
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
        const art = POLAROID_ARTIFACT_PAIRS[idx % POLAROID_ARTIFACT_PAIRS.length];
        els.slideshowStickerTl.className = `polaroid-artifact artifact-tl ${art.cls}`;
        els.slideshowStickerTl.innerHTML = ARTIFACT_SVGS[art.top];
        els.slideshowStickerBr.innerHTML = ARTIFACT_SVGS[art.bot];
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
  els.bouquetCenter.addEventListener('click', () => {
    if (els.flowerStage.classList.contains('is-spotlight')) {
      revealFlowerNotes();
    }
  });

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
