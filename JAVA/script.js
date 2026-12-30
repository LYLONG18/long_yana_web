const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
const intro = document.getElementById("intro-screen");
const journey = document.getElementById("journey");

let width = 0;
let height = 0;
let particles = [];
let rockets = [];
let trails = [];
let flashes = [];
let lastLaunch = 0;

const colors = ["#e8789a", "#fff0f2", "#d4ad62", "#f3a5bd"];

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function launchRocket(x, targetY, delay = 0) {
  window.setTimeout(() => {
    rockets.push({
      x,
      y: height,
      targetY,
      vx: (Math.random() - 0.5) * 0.7,
      vy: -(10.5 + Math.random() * 2),
      life: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
      shell: Math.floor(Math.random() * 3)
    });
  }, delay);
}

function addParticle(x, y, vx, vy, color, options = {}) {
  particles.push({
    x,
    y,
    vx,
    vy,
    gravity: options.gravity ?? 0.045,
    drag: options.drag ?? 0.982,
    alpha: options.alpha ?? 1,
    decay: options.decay ?? 0.008 + Math.random() * 0.006,
    size: options.size ?? 1 + Math.random() * 1.8,
    color,
    twinkle: options.twinkle ?? Math.random() > 0.72,
    trail: options.trail ?? true
  });
}

function burst(x, y, count = 72, shell = 0) {
  const palette = shell === 1
    ? ["#f3a5bd", "#fff6d8", "#d4ad62"]
    : shell === 2
      ? ["#e8789a", "#f3a5bd", "#fff0f2"]
      : colors;

  flashes.push({ x, y, radius: 4, alpha: 0.55 });

  if (shell === 1) {
    for (let ring = 0; ring < 3; ring += 1) {
      const ringCount = 18 - ring * 3;
      for (let i = 0; i < ringCount; i += 1) {
        const angle = (Math.PI * 2 * i) / ringCount + ring * 0.18;
        const speed = 1.8 + ring * 1.35;
        const color = palette[(i + ring) % palette.length];
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color, {
          gravity: 0.032,
          drag: 0.978,
          size: 1.3
        });
      }
    }
  } else if (shell === 2) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.08;
      const speed = 2.5 + Math.random() * 3.8;
      addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette[i % palette.length], {
        gravity: 0.025,
        drag: 0.988,
        decay: 0.006 + Math.random() * 0.004,
        size: 1.1
      });
    }
  } else {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
      const speed = 2.2 + Math.random() * 4.2;
      addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette[Math.floor(Math.random() * palette.length)], {
        gravity: 0.035,
        drag: 0.985
      });
    }

    for (let i = 0; i < 18; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4.5 + Math.random() * 1.4;
      addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, "#fff9df", {
        gravity: 0.018,
        drag: 0.992,
        decay: 0.012,
        size: 0.8,
        twinkle: true
      });
    }
  }
}

function celebrate() {
  const zoneStart = width > 900 ? width * 0.48 : width * 0.1;
  const zoneEnd = width > 900 ? width * 0.94 : width * 0.9;
  const positions = [
    [0.58, 0.28],
    [0.82, 0.20],
    [0.68, 0.42],
    [0.72, 0.30]
  ];

  positions.forEach(([xRatio, yRatio], index) => {
    const x = width > 900
      ? width * xRatio
      : zoneStart + (zoneEnd - zoneStart) * xRatio;
    launchRocket(x, height * yRatio, index * 260);
  });
}

function animate(time) {
  ctx.clearRect(0, 0, width, height);

  rockets = rockets.filter((rocket) => {
    rocket.x += rocket.vx;
    rocket.y += rocket.vy;
    rocket.life += 1;
    rocket.vy += 0.04;

    trails.push({
      x: rocket.x,
      y: rocket.y,
      vx: -rocket.vx * 0.12 + (Math.random() - 0.5) * 0.2,
      vy: 0.7 + Math.random() * 0.6,
      alpha: 0.9,
      decay: 0.035,
      size: 1.2,
      color: rocket.color
    });

    ctx.beginPath();
    ctx.arc(rocket.x, rocket.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = rocket.color;
    ctx.fill();

    if (rocket.y <= rocket.targetY || rocket.vy >= -2) {
      burst(rocket.x, rocket.targetY, 72, rocket.shell);
      return false;
    }
    return true;
  });

  particles = particles.filter((particle) => {
    particle.vx *= particle.drag;
    particle.vy *= particle.drag;
    particle.vy += particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.alpha -= particle.decay;

    if (particle.trail && Math.random() > 0.82) {
      trails.push({
        x: particle.x,
        y: particle.y,
        vx: -particle.vx * 0.03,
        vy: -particle.vy * 0.03,
        alpha: particle.alpha * 0.55,
        decay: 0.04,
        size: particle.size * 0.45,
        color: particle.color
      });
    }

    ctx.globalAlpha = particle.twinkle && Math.random() > 0.82
      ? Math.max(particle.alpha * 0.35, 0)
      : Math.max(particle.alpha, 0);
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = particle.twinkle ? 5 : 2;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    return particle.alpha > 0;
  });

  trails = trails.filter((trail) => {
    trail.x += trail.vx;
    trail.y += trail.vy;
    trail.alpha -= trail.decay;
    ctx.globalAlpha = Math.max(trail.alpha, 0);
    ctx.beginPath();
    ctx.arc(trail.x, trail.y, trail.size, 0, Math.PI * 2);
    ctx.fillStyle = trail.color;
    ctx.fill();
    ctx.globalAlpha = 1;
    return trail.alpha > 0;
  });

  flashes = flashes.filter((flash) => {
    flash.radius += 5;
    flash.alpha -= 0.045;
    ctx.globalAlpha = Math.max(flash.alpha, 0);
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#fff7d6";
    ctx.fill();
    ctx.globalAlpha = 1;
    return flash.alpha > 0;
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (time - lastLaunch > 3200 && Math.random() < 0.018) {
      const x = width > 900 ? width * (0.55 + Math.random() * 0.38) : width * (0.15 + Math.random() * 0.7);
      launchRocket(x, height * (0.18 + Math.random() * 0.3));
      lastLaunch = time;
    }
  }

  requestAnimationFrame(animate);
}

document.body.classList.add("intro-active");
journey.inert = true;
window.addEventListener("resize", resize);
resize();
requestAnimationFrame(animate);
window.setTimeout(celebrate, 650);

const countdown = document.getElementById("entry-countdown");
let secondsRemaining = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 3 : 5;
countdown.textContent = String(secondsRemaining);
countdown.setAttribute("aria-label", `${secondsRemaining} seconds`);

const countdownInterval = window.setInterval(() => {
  secondsRemaining -= 1;
  countdown.textContent = String(secondsRemaining);
  countdown.setAttribute("aria-label", secondsRemaining === 1 ? "1 second" : `${secondsRemaining} seconds`);

  if (secondsRemaining === 0) {
    window.clearInterval(countdownInterval);
    intro.classList.add("is-leaving");
    window.setTimeout(() => {
      intro.hidden = true;
      document.body.classList.remove("intro-active");
      journey.inert = false;
    }, 750);
  }
}, 1000);
