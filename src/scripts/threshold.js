// Threshold scene — the raindrop-on-glass transition
// Called once when the threshold section enters the viewport

export function runThresholdScene(canvas) {
  const ctx = canvas.getContext("2d");
  const W = (canvas.width = canvas.offsetWidth);
  const H = (canvas.height = canvas.offsetHeight);
  const cx = W / 2;
  const cy = H / 2;

  const ripples = [];
  let bgAlpha = 0; // fades from 0 (dark) → 1 (white)
  let done = false;

  function spawnRipple(x, y, delay) {
    ripples.push({ x, y, r: 0, maxR: Math.max(W, H) * 0.7, alpha: 1, delay, started: false });
  }

  // Main drop + 2 secondary rings
  spawnRipple(cx, cy, 0);
  spawnRipple(cx - W * 0.06, cy + H * 0.04, 220);
  spawnRipple(cx + W * 0.04, cy - H * 0.03, 400);

  let startTime = null;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function draw(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;

    // Fade background from dark to white
    bgAlpha = Math.min(elapsed / 2200, 1);

    ctx.clearRect(0, 0, W, H);

    // Backdrop gradient
    const darkAlpha = Math.max(0, 1 - bgAlpha);
    ctx.fillStyle = `rgba(5,7,15,${darkAlpha})`;
    ctx.fillRect(0, 0, W, H);

    // White wash
    ctx.fillStyle = `rgba(247,247,245,${bgAlpha})`;
    ctx.fillRect(0, 0, W, H);

    // Ripple rings
    for (const rp of ripples) {
      if (elapsed < rp.delay) continue;
      if (!rp.started) rp.started = true;

      const age = elapsed - rp.delay;
      const progress = Math.min(age / 1800, 1);
      rp.r = easeOut(progress) * rp.maxR;
      rp.alpha = Math.max(0, 1 - progress * 1.2);

      if (rp.r <= 0) continue;

      // Outer stroke ring
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,212,255,${rp.alpha * 0.55})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner glow
      const grad = ctx.createRadialGradient(rp.x, rp.y, 0, rp.x, rp.y, rp.r * 0.4);
      grad.addColorStop(0, `rgba(0,212,255,${rp.alpha * 0.12})`);
      grad.addColorStop(1, `rgba(0,212,255,0)`);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Centre drop bead (first 300ms)
    if (elapsed < 300) {
      const dropAlpha = 1 - elapsed / 300;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${dropAlpha * 0.9})`;
      ctx.shadowColor = "rgba(0,212,255,0.8)";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (!done) requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);

  // Signal completion at ~2.5s so caller can act
  return new Promise((resolve) => setTimeout(resolve, 2500));
}
