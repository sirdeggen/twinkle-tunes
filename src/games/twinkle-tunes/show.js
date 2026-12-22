// A quiet room. Ordinary taps do not throw sparkles.
// A finished song may drop a few wooden chips, then the air is still again.

const CHIP_COLORS = ['#E6D5B8', '#C9A77C', '#9DB08F', '#C98A6A', '#D4A857', '#F5EFE4'];

export function createShow(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 1;
  let height = 1;
  let dirty = false;
  const particles = [];

  function resize(nextWidth, nextHeight) {
    width = Math.max(1, nextWidth);
    height = Math.max(1, nextHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  function burst() {
    // The wooden key moving is the tap. No shower of stars.
  }

  function ring(x, y) {
    particles.push({
      kind: 'ring',
      x,
      y,
      life: 0.7,
      max: 0.7,
      size: 18,
    });
    dirty = true;
  }

  function celebrate() {
    const count = 12;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        kind: 'chip',
        x: width * (0.2 + Math.random() * 0.6),
        y: -8 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 28,
        vy: 30 + Math.random() * 40,
        life: 2.2 + Math.random() * 0.8,
        max: 3,
        size: 6 + Math.random() * 5,
        color: CHIP_COLORS[i % CHIP_COLORS.length],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 2,
      });
    }
    dirty = true;
  }

  function frame(dt) {
    if (particles.length === 0) {
      if (dirty) {
        ctx.clearRect(0, 0, width, height);
        dirty = false;
      }
      return;
    }
    dirty = true;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        particles[i] = particles[particles.length - 1];
        particles.pop();
        continue;
      }
      if (particle.kind === 'chip') {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 220 * dt;
        particle.rot += particle.vr * dt;
      } else {
        particle.size += 70 * dt;
      }
    }
    ctx.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const alpha = Math.max(0, Math.min(1, particle.life / (particle.max * 0.45)));
      ctx.save();
      ctx.globalAlpha = alpha * (particle.kind === 'ring' ? 0.35 : 0.8);
      if (particle.kind === 'ring') {
        ctx.strokeStyle = '#5E4632';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rot);
        ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.size / 2, -particle.size * 0.28, particle.size, particle.size * 0.56);
      }
      ctx.restore();
    }
  }

  return {
    resize,
    burst,
    nudge() {},
    calm() {},
    setBright() {},
    setBase() {},
    ring,
    celebrate,
    endParty() {},
    frame,
  };
}
