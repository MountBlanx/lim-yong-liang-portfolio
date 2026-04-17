// Rain system — three-canvas architecture (bg, drops, splash)
// Intensity is driven externally by scroll position (0–1 scale)

const CONFIG = {
  maxDrops: 280,
  baseIntensity: 0.28,
  dropColor: [0, 200, 240],   // RGB for rgba
  dropAlphaRange: [0.08, 0.38],
  dropSpeedRange: [6, 18],
  dropLengthRange: [12, 28],
  dropWidthRange: [0.6, 1.4],
  angle: 0.12,                // slight diagonal
};

class Drop {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.init(true);
  }

  init(scattered = false) {
    this.x = Math.random() * (this.w + 100) - 50;
    this.y = scattered ? Math.random() * this.h : -30;
    this.speed = CONFIG.dropSpeedRange[0] + Math.random() * (CONFIG.dropSpeedRange[1] - CONFIG.dropSpeedRange[0]);
    this.len = CONFIG.dropLengthRange[0] + Math.random() * (CONFIG.dropLengthRange[1] - CONFIG.dropLengthRange[0]);
    this.width = CONFIG.dropWidthRange[0] + Math.random() * (CONFIG.dropWidthRange[1] - CONFIG.dropWidthRange[0]);
    this.alpha = CONFIG.dropAlphaRange[0] + Math.random() * (CONFIG.dropAlphaRange[1] - CONFIG.dropAlphaRange[0]);
  }

  update(multiplier) {
    this.y += this.speed * multiplier;
    this.x += this.speed * CONFIG.angle * multiplier;
    if (this.y > this.h + this.len) this.init(false);
  }

  draw(ctx) {
    const [r, g, b] = CONFIG.dropColor;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${r},${g},${b},${this.alpha})`;
    ctx.lineWidth = this.width;
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + this.len * CONFIG.angle, this.y + this.len);
    ctx.stroke();
  }
}

export class RainSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.drops = [];
    this.intensity = CONFIG.baseIntensity;
    this.speedMultiplier = 1;
    this.running = true;
    this._raf = null;

    this._resize();
    window.addEventListener("resize", () => this._resize());
    this._populate();
    this._loop();
  }

  _resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.drops.forEach((d) => { d.w = this.canvas.width; d.h = this.canvas.height; });
  }

  _populate() {
    const count = Math.floor(CONFIG.maxDrops * this.intensity);
    this.drops = Array.from({ length: count }, () => new Drop(this.canvas.width, this.canvas.height));
  }

  setIntensity(val) {
    this.intensity = Math.max(0, Math.min(1, val));
    this.speedMultiplier = 1 + this.intensity * 1.8;
    const target = Math.floor(CONFIG.maxDrops * this.intensity);
    while (this.drops.length < target) {
      this.drops.push(new Drop(this.canvas.width, this.canvas.height));
    }
    if (this.drops.length > target + 40) {
      this.drops.splice(target);
    }
  }

  _loop() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const d of this.drops) {
      d.update(this.speedMultiplier);
      d.draw(this.ctx);
    }
    this._raf = requestAnimationFrame(() => this._loop());
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  fadeOut(duration = 1200) {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      this.canvas.style.opacity = String(1 - t);
      if (t < 1) requestAnimationFrame(tick);
      else this.stop();
    };
    requestAnimationFrame(tick);
  }
}
