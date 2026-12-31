/**
 * Grand New Year's Eve Fireworks + Falling Confetti Canvas Engine
 * Features rising comet rockets, chrysanthemum bursts, double-ring peonies,
 * glittering golden willows, and romantic heart-shaped fireworks.
 */
export class FestiveCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.rafId = null;
    this.lastTime = 0;
    this.launchTimer = 0;
    this.nextLaunchDelay = 0.65;
    this.launchCount = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.rockets = [];
    this.sparks = [];
    this.flashes = [];
    this.confetti = [];

    this.palette = [
      '#ffd966', // rich gold
      '#ff4d79', // ruby rose
      '#ff2a55', // romantic crimson
      '#5be7ff', // icy cyan
      '#d08cff', // royal lilac
      '#ff9a4d', // warm amber
      '#6ef2b4', // emerald mint
      '#fff4cc'  // champagne shimmer
    ];

    this.confettiColors = [
      '#ff4d79', '#ffd166', '#4cc9f0', '#b56cff',
      '#5ce69d', '#ff8c42', '#fff0b3', '#e6193c'
    ];

    this.handleResize = this.resize.bind(this);
    this.handleVisibility = this.onVisibilityChange.bind(this);
    this.loop = this.tick.bind(this);

    this.resize();
    this.seedConfetti();
    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedConfetti() {
    const count = this.reducedMotion ? 20 : Math.min(76, Math.max(40, Math.floor(this.width / 20)));
    this.confetti = [];
    for (let i = 0; i < count; i++) {
      this.confetti.push(this.createConfettiPiece(true));
    }
  }

  createConfettiPiece(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -16 - Math.random() * 60,
      w: 4 + Math.random() * 5,
      h: 7 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 26,
      vy: 30 + Math.random() * 44,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 3.2,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 1.2 + Math.random() * 1.8,
      color: this.confettiColors[Math.floor(Math.random() * this.confettiColors.length)],
      alpha: 0.65 + Math.random() * 0.35
    };
  }

  pickType() {
    this.launchCount += 1;
    // Guarantee regular romantic heart fireworks + grand multi-ring & willow displays
    if (this.launchCount % 5 === 0) return 'heart';
    const r = Math.random();
    if (r < 0.34) return 'doubleRing';
    if (r < 0.64) return 'willow';
    return 'chrysanthemum';
  }

  launchRocket(targetX, targetY, forcedType = null) {
    const tx = targetX ?? (0.08 + Math.random() * 0.84) * this.width;
    const ty = targetY ?? (0.10 + Math.random() * 0.42) * this.height;
    const startX = tx + (Math.random() - 0.5) * Math.min(140, this.width * 0.16);
    const startY = this.height + 10;
    const travelTime = 0.58 + Math.random() * 0.28;
    const type = forcedType || this.pickType();
    const color = type === 'heart'
      ? (Math.random() < 0.65 ? '#ff3b6b' : '#ffd966')
      : this.palette[Math.floor(Math.random() * this.palette.length)];

    this.rockets.push({
      x: startX,
      y: startY,
      px: startX,
      py: startY,
      vx: (tx - startX) / travelTime,
      vy: (ty - startY) / travelTime,
      age: 0,
      travelTime,
      tx,
      ty,
      color,
      type
    });
  }

  addFlash(x, y, color, radius = 140) {
    this.flashes.push({
      x,
      y,
      color,
      radius,
      life: 0,
      maxLife: 0.38
    });
  }

  spawnFirework(x, y, type = 'doubleRing', scale = 1, forcedColor = null) {
    const cx = x ?? (0.12 + Math.random() * 0.76) * this.width;
    const cy = y ?? (0.12 + Math.random() * 0.42) * this.height;
    const primary = forcedColor || this.palette[Math.floor(Math.random() * this.palette.length)];
    const secondary = this.palette[Math.floor(Math.random() * this.palette.length)];
    const isMobile = this.width < 640;
    const s = scale * (isMobile ? 0.78 : 1.08);

    this.addFlash(cx, cy, primary, 150 * s);

    if (type === 'heart') {
      // Parametric romantic heart burst
      const count = 64;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speedMul = (8.8 + Math.random() * 1.4) * s;
        this.sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: hx * speedMul,
          vy: hy * speedMul,
          life: 0,
          maxLife: 1.35 + Math.random() * 0.45,
          drag: 0.955,
          gravity: 34,
          color: i % 5 === 0 ? '#fff3cc' : primary,
          size: 2.1 + Math.random() * 1.1,
          twinkle: true
        });
      }
      // Subtle golden core shimmer inside the heart
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (24 + Math.random() * 55) * s;
        this.sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.35,
          drag: 0.94,
          gravity: 38,
          color: '#ffe699',
          size: 1.5,
          twinkle: true
        });
      }
      return;
    }

    if (type === 'willow') {
      // Grand cascading golden/champagne willow waterfall
      const count = 78;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = (68 + Math.random() * 155) * s;
        this.sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.55 + Math.random() * 0.75,
          drag: 0.955,
          gravity: 96,
          color: i % 3 === 0 ? '#fff6d4' : '#ffd25a',
          size: 1.6 + Math.random() * 1.3,
          twinkle: true
        });
      }
      return;
    }

    if (type === 'doubleRing') {
      // Outer grand ring + contrasting inner ring + bright strobe core
      const outerCount = 68;
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.08;
        const speed = (138 + Math.random() * 72) * s;
        this.sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.55,
          drag: 0.955,
          gravity: 66,
          color: i % 6 === 0 ? '#ffffff' : primary,
          size: 1.7 + Math.random() * 1.5,
          twinkle: i % 2 === 0
        });
      }
      const innerCount = 34;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = (68 + Math.random() * 34) * s;
        this.sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.4,
          drag: 0.95,
          gravity: 54,
          color: secondary,
          size: 1.8 + Math.random() * 1.1,
          twinkle: true
        });
      }
      return;
    }

    // Classic lush chrysanthemum
    const count = 64;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = (78 + Math.random() * 148) * s;
      this.sparks.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.6,
        drag: 0.956,
        gravity: 62,
        color: i % 4 === 0 ? secondary : primary,
        size: 1.5 + Math.random() * 1.6,
        twinkle: i % 3 === 0
      });
    }
  }

  triggerCelebrationBurst(centerX = this.width / 2, centerY = this.height * 0.40) {
    this.spawnFirework(centerX, centerY - 20, 'heart', 1.25, '#ff3565');
    setTimeout(() => {
      this.spawnFirework(centerX - Math.min(220, this.width * 0.26), centerY - 70, 'doubleRing', 1.15, '#ffd966');
    }, 170);
    setTimeout(() => {
      this.spawnFirework(centerX + Math.min(220, this.width * 0.26), centerY - 55, 'willow', 1.18, '#ffd25a');
    }, 330);
    setTimeout(() => {
      this.spawnFirework(centerX, centerY - 120, 'doubleRing', 1.1, '#ff6b8b');
    }, 520);
  }

  spawnBalloonPopBurst(x, y) {
    this.addFlash(x, y, '#ff5c8a', 95);
    const colors = ['#ff3b6b', '#ff85a2', '#ffd966', '#fff2cc', '#ff2a55'];
    for (let i = 0; i < 28; i++) {
      const a = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
      const sp = 55 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 25,
        life: 0,
        maxLife: 0.58 + Math.random() * 0.36,
        drag: 0.93,
        gravity: 115,
        color: colors[i % colors.length],
        size: 2.0 + Math.random() * 1.6,
        twinkle: true
      });
    }
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    // Grand opening salvo right away
    this.spawnFirework(this.width * 0.18, this.height * 0.22, 'doubleRing', 1.05, '#ffd966');
    setTimeout(() => this.spawnFirework(this.width * 0.82, this.height * 0.20, 'willow', 1.08), 260);
    setTimeout(() => this.spawnFirework(this.width * 0.50, this.height * 0.18, 'heart', 1.0, '#ff3b6b'), 640);
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  onVisibilityChange() {
    if (document.hidden) {
      this.stop();
    } else {
      this.lastTime = performance.now();
      this.start();
    }
  }

  tick(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Frequent grand layered launches (with occasional paired salvos!)
    if (!this.reducedMotion) {
      this.launchTimer += dt;
      if (this.launchTimer >= this.nextLaunchDelay) {
        this.launchTimer = 0;
        this.nextLaunchDelay = 0.62 + Math.random() * 0.68;
        this.launchRocket();
        if (Math.random() < 0.36) {
          setTimeout(() => {
            if (this.rafId) this.launchRocket();
          }, 180 + Math.random() * 180);
        }
      }
    }

    // Draw soft radial sky-flash blooms
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.flashes.splice(i, 1);
        continue;
      }
      const alpha = (1 - f.life / f.maxLife) * 0.22;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, f.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw rising rockets with golden spark tails
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      r.px = r.x;
      r.py = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      // Rocket comet trail
      ctx.strokeStyle = '#ffe9a8';
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r.px, r.py);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();

      // Tiny trailing ember behind rocket
      if (Math.random() < 0.65) {
        this.sparks.push({
          x: r.x,
          y: r.y,
          px: r.x,
          py: r.y,
          vx: (Math.random() - 0.5) * 28,
          vy: 25 + Math.random() * 35,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.16,
          drag: 0.94,
          gravity: 40,
          color: '#ffd98a',
          size: 1.2,
          twinkle: false
        });
      }

      if (r.age >= r.travelTime) {
        this.spawnFirework(r.x, r.y, r.type, 0.95 + Math.random() * 0.35, r.color);
        this.rockets.splice(i, 1);
      }
    }

    // Update & draw firework sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }

      s.px = s.x;
      s.py = s.y;
      const damp = Math.pow(s.drag || 0.956, dt * 60);
      s.vx *= damp;
      s.vy *= damp;
      s.vy += (s.gravity ?? 62) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const progress = s.life / s.maxLife;
      let alpha = Math.max(0, 1 - progress * progress);
      if (s.twinkle && progress > 0.45) {
        alpha *= (Math.sin(now * 0.035 + i) > 0 ? 1 : 0.32);
      }

      ctx.strokeStyle = s.color;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = s.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.px, s.py);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = alpha * 0.78;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Update & draw falling confetti
    ctx.save();
    for (let i = 0; i < this.confetti.length; i++) {
      const c = this.confetti[i];
      if (!this.reducedMotion) {
        c.swayPhase += c.swaySpeed * dt;
        c.x += (c.vx + Math.sin(c.swayPhase) * 18) * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;

        if (c.y > this.height + 20) {
          this.confetti[i] = this.createConfettiPiece(false);
        }
        if (c.x < -20) c.x = this.width + 16;
        if (c.x > this.width + 20) c.x = -16;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.restore();

    this.rafId = requestAnimationFrame(this.loop);
  }
}
