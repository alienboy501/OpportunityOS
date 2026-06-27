import * as THREE from 'https://unpkg.com/three@0.155.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.155.0/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('globe');
const starfieldCanvas = document.getElementById('starfield-canvas');

if (!container) {
  throw new Error('Globe container not found.');
}

const starfieldCtx = starfieldCanvas?.getContext('2d');
const pageLoader = document.getElementById('page-loader');
const loaderMessage = document.getElementById('loader-message');
const loaderPercent = document.getElementById('loader-percent');
const loaderBarFill = document.getElementById('loader-bar-fill');
const loaderParticles = document.getElementById('loader-particles');

const loaderState = {
  progress: 0,
  messages: [
    'Connecting to Global Network...',
    'Loading AI Intelligence...',
    'Synchronizing Opportunities...',
    'Preparing Smart Recommendations...',
    'Launching Experience...'
  ],
  messageIndex: 0,
  lastMessageTime: 0
};

const cursorEl = document.getElementById('custom-cursor');
const cursorDot = cursorEl?.querySelector('.cursor-dot');
const cursorRing = cursorEl?.querySelector('.cursor-ring');
const cursorGlow = cursorEl?.querySelector('.cursor-glow');
const cursorRipple = cursorEl?.querySelector('.cursor-ripple');
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const prefersReducedMotionCursor = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cursorState = {
  mouseX: window.innerWidth / 2,
  mouseY: window.innerHeight / 2,
  targetX: window.innerWidth / 2,
  targetY: window.innerHeight / 2,
  ringX: window.innerWidth / 2,
  ringY: window.innerHeight / 2,
  idleTimer: performance.now(),
  hoveredElement: null,
  trailTime: 0,
  lastUpdate: performance.now()
};

function enableCustomCursor() {
  if (isTouchDevice || prefersReducedMotionCursor || !cursorEl) {
    cursorEl?.classList.add('cursor-disabled');
    return;
  }
  document.body.classList.add('custom-cursor-active');
  cursorEl.style.display = 'block';
}

function disableCustomCursor() {
  document.body.classList.remove('custom-cursor-active');
  cursorEl?.style.setProperty('display', 'none');
}

function animateCursor(now) {
  if (!cursorEl || isTouchDevice || prefersReducedMotionCursor) return;
  updateCursorPosition(now);
  requestAnimationFrame(animateCursor);
}

function setCursorState(type, active) {
  if (!cursorEl) return;
  const className = `cursor-hover-${type}`;
  if (active) {
    cursorEl.classList.add(className);
  } else {
    cursorEl.classList.remove(className);
  }
}

function createCursorParticle(x, y) {
  if (isTouchDevice || prefersReducedMotionCursor) return;
  const particle = document.createElement('span');
  particle.className = 'interactive-ripple';
  const size = 6 + Math.random() * 8;
  particle.style.width = `${size}px`;
  particle.style.height = `${size}px`;
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.opacity = '0.8';
  particle.style.transform = 'translate(-50%, -50%) scale(1)';
  particle.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  cursorEl.appendChild(particle);
  requestAnimationFrame(() => {
    particle.style.opacity = '0';
    particle.style.transform = 'translate(-50%, -50%) scale(1.9)';
  });
  setTimeout(() => particle.remove(), 800);
}

function updateCursorPosition(now) {
  if (!cursorEl || isTouchDevice || prefersReducedMotionCursor) return;

  const ease = 0.18;
  cursorState.targetX += (cursorState.mouseX - cursorState.targetX) * ease;
  cursorState.targetY += (cursorState.mouseY - cursorState.targetY) * ease;
  cursorState.ringX += (cursorState.mouseX - cursorState.ringX) * (ease * 0.68);
  cursorState.ringY += (cursorState.mouseY - cursorState.ringY) * (ease * 0.68);

  cursorEl.style.transform = `translate3d(${cursorState.targetX}px, ${cursorState.targetY}px, 0)`;
  cursorRing.style.transform = `translate3d(${cursorState.ringX - cursorState.targetX}px, ${cursorState.ringY - cursorState.targetY}px, 0)`;
  cursorGlow.style.transform = `translate(-50%, -50%) scale(1)`;

  const idleDelta = now - cursorState.idleTimer;
  if (idleDelta > 1200) {
    cursorEl.classList.add('cursor-idle');
  } else {
    cursorEl.classList.remove('cursor-idle');
  }

  cursorState.trailTime += now - (cursorState.lastUpdate || now);
  if (cursorState.trailTime > 45) {
    createCursorParticle(cursorState.targetX, cursorState.targetY);
    cursorState.trailTime = 0;
  }
  cursorState.lastUpdate = now;
}

function handlePointerMove(event) {
  cursorState.mouseX = event.clientX;
  cursorState.mouseY = event.clientY;
  cursorState.idleTimer = performance.now();
}

function handleClickRipple() {
  if (!cursorEl) return;
  cursorEl.classList.add('cursor-clicking');
  setTimeout(() => cursorEl.classList.remove('cursor-clicking'), 220);
}

function handleHoverState(event, enter) {
  const button = event.target.closest('button, .primary, .secondary, .nav-btn');
  const link = event.target.closest('a');
  const card = event.target.closest('.feature-card');
  const globe = event.target.closest('.globe-frame');

  if (button) setCursorState('button', enter);
  if (link) setCursorState('link', enter);
  if (card) setCursorState('card', enter);
  if (globe) setCursorState('globe', enter);

  if (enter) {
    cursorState.hoveredElement = button || link || card || globe || null;
  } else if (cursorState.hoveredElement && event.target === cursorState.hoveredElement) {
    cursorState.hoveredElement = null;
  }
}

function applyMagneticEffect(event) {
  if (!cursorState.hoveredElement) return;
  const element = cursorState.hoveredElement;
  if (!element || !element.getBoundingClientRect) return;
  const rect = element.getBoundingClientRect();
  const distanceX = (event.clientX - (rect.left + rect.width / 2)) * 0.04;
  const distanceY = (event.clientY - (rect.top + rect.height / 2)) * 0.04;
  element.style.transform = `translate(${distanceX}px, ${distanceY}px)`;
  element.style.transition = 'transform 0.18s ease';
}

function clearMagneticEffect() {
  if (!cursorState.hoveredElement) return;
  cursorState.hoveredElement.style.transform = '';
}

function observeInteractiveHover() {
  document.addEventListener('pointermove', (event) => {
    handlePointerMove(event);
    applyMagneticEffect(event);
  });
  document.addEventListener('pointerdown', handleClickRipple);
  document.addEventListener('pointerover', (event) => handleHoverState(event, true));
  document.addEventListener('pointerout', (event) => {
    handleHoverState(event, false);
    clearMagneticEffect();
  });
}

enableCustomCursor();
observeInteractiveHover();
requestAnimationFrame(animateCursor);

const starfield = {
  stars: [],
  dust: [],
  nebula: [],
  shootingStars: [],
  width: 0,
  height: 0,
  targetX: 0.5,
  targetY: 0.5,
  offsetX: 0,
  offsetY: 0,
  lastTime: performance.now(),
  nextShootingAt: 0,
  time: 0,
  density: 0.00095,
  minStars: 800,
  maxStars: 2000,
  layerWeights: [0.44, 0.34, 0.22]
};
const starColors = ['#f8fbff', '#d9f4ff', '#8be4ff', '#67c8ff'];
const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createStar(layerIndex) {
  const size = 0.6 + Math.random() * 1.8 + layerIndex * 0.4;
  const color = starColors[Math.random() < 0.12 ? 2 + Math.floor(Math.random() * 2) : 0];
  return {
    x: Math.random() * starfield.width,
    y: Math.random() * starfield.height,
    size,
    layerIndex,
    baseAlpha: 0.35 + Math.random() * 0.5,
    color,
    twinkleSpeed: 0.6 + Math.random() * 1.1,
    twinklePhase: Math.random() * Math.PI * 2,
    glow: Math.random() < 0.16,
    driftX: (Math.random() - 0.5) * 0.01,
    driftY: (Math.random() - 0.5) * 0.01
  };
}

function createDustParticle() {
  return {
    x: Math.random() * starfield.width,
    y: Math.random() * starfield.height,
    radius: 0.3 + Math.random() * 0.9,
    alpha: 0.08 + Math.random() * 0.12,
    driftX: (Math.random() - 0.5) * 0.06,
    driftY: (Math.random() - 0.5) * 0.06
  };
}

function createNebulaBlob() {
  return {
    x: Math.random() * starfield.width,
    y: Math.random() * starfield.height,
    radius: 260 + Math.random() * 260,
    blur: 220 + Math.random() * 160,
    alpha: 0.08 + Math.random() * 0.12,
    driftX: (Math.random() - 0.5) * 0.04,
    driftY: (Math.random() - 0.5) * 0.03,
    colorStops: [
      { offset: 0, color: 'rgba(24, 164, 255, 0.24)' },
      { offset: 0.45, color: 'rgba(28, 116, 236, 0.08)' },
      { offset: 1, color: 'rgba(2, 8, 28, 0)'}
    ]
  };
}

function createShootingStar() {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    age: 0,
    length: 0,
    width: 0
  };
}

function initializeStarfield() {
  if (!starfieldCtx) {
    return;
  }

  starfield.stars = [];
  starfield.dust = [];
  starfield.nebula = [];
  starfield.shootingStars = Array.from({ length: 3 }, createShootingStar);
  starfield.nextShootingAt = 0;

  const area = starfield.width * starfield.height;
  const totalStars = clamp(Math.round(area * starfield.density), starfield.minStars, starfield.maxStars);
  let remaining = totalStars;

  for (let layerIndex = 0; layerIndex < starfield.layerWeights.length; layerIndex += 1) {
    const count = layerIndex === starfield.layerWeights.length - 1
      ? remaining
      : Math.round(totalStars * starfield.layerWeights[layerIndex]);

    for (let i = 0; i < count; i += 1) {
      starfield.stars.push(createStar(layerIndex));
    }
    remaining -= count;
  }

  for (let i = 0; i < 260; i += 1) {
    starfield.dust.push(createDustParticle());
  }

  for (let i = 0; i < 4; i += 1) {
    starfield.nebula.push(createNebulaBlob());
  }
}

function scheduleNextShootingStar() {
  starfield.nextShootingAt = starfield.time + 5000 + Math.random() * 10000;
}

function launchShootingStar() {
  const star = starfield.shootingStars.find((item) => !item.active);
  if (!star) {
    return;
  }

  const startX = -80;
  const startY = Math.random() * starfield.height * 0.25 + 30;
  const velocity = 1100 + Math.random() * 520;
  const angle = Math.PI / 5.8 + Math.random() * 0.12;

  star.active = true;
  star.x = startX;
  star.y = startY;
  star.vx = velocity * Math.cos(angle);
  star.vy = velocity * Math.sin(angle);
  star.length = 180 + Math.random() * 180;
  star.life = (starfield.width + 240) / star.vx;
  star.age = 0;
  star.width = 1.2 + Math.random() * 0.9;
}

function resizeStarfield() {
  if (!starfieldCtx || !starfieldCanvas) {
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  starfield.width = Math.max(1, window.innerWidth);
  starfield.height = Math.max(1, window.innerHeight);
  starfieldCanvas.width = Math.round(starfield.width * pixelRatio);
  starfieldCanvas.height = Math.round(starfield.height * pixelRatio);
  starfieldCanvas.style.width = `${starfield.width}px`;
  starfieldCanvas.style.height = `${starfield.height}px`;
  starfieldCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  initializeStarfield();
}

function updateStarfield(delta) {
  const parallaxStrength = motionAllowed ? 0.025 : 0;
  starfield.offsetX += ((starfield.targetX - 0.5) * starfield.width * parallaxStrength - starfield.offsetX) * 0.08;
  starfield.offsetY += ((starfield.targetY - 0.5) * starfield.height * parallaxStrength - starfield.offsetY) * 0.08;

  starfield.stars.forEach((star) => {
    const twinkle = Math.sin(star.twinklePhase + starfield.time * star.twinkleSpeed) * 0.34;
    star.currentAlpha = clamp(star.baseAlpha + twinkle, 0.18, 0.92);
    star.x += star.driftX * delta * 40;
    star.y += star.driftY * delta * 40;

    if (star.x < -40) star.x = starfield.width + 40;
    if (star.x > starfield.width + 40) star.x = -40;
    if (star.y < -40) star.y = starfield.height + 40;
    if (star.y > starfield.height + 40) star.y = -40;
  });

  starfield.dust.forEach((particle) => {
    particle.x += particle.driftX * delta * 22;
    particle.y += particle.driftY * delta * 22;
    if (particle.x < -20) particle.x = starfield.width + 20;
    if (particle.x > starfield.width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = starfield.height + 20;
    if (particle.y > starfield.height + 20) particle.y = -20;
  });

  starfield.nebula.forEach((blob) => {
    blob.x += blob.driftX * delta * 18;
    blob.y += blob.driftY * delta * 18;
    if (blob.x < -blob.radius) blob.x = starfield.width + blob.radius;
    if (blob.x > starfield.width + blob.radius) blob.x = -blob.radius;
    if (blob.y < -blob.radius) blob.y = starfield.height + blob.radius;
    if (blob.y > starfield.height + blob.radius) blob.y = -blob.radius;
  });

  if (starfield.time >= starfield.nextShootingAt) {
    launchShootingStar();
    scheduleNextShootingStar();
  }

  starfield.shootingStars.forEach((star) => {
    if (!star.active) {
      return;
    }
    star.age += delta;
    star.x += star.vx * delta;
    star.y += star.vy * delta;
    if (star.age >= star.life || star.x > starfield.width + 80 || star.y > starfield.height + 80) {
      star.active = false;
    }
  });
}

function drawStarfield() {
  if (!starfieldCtx) {
    return;
  }

  const ctx = starfieldCtx;
  ctx.clearRect(0, 0, starfield.width, starfield.height);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, starfield.width, starfield.height);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  starfield.nebula.forEach((blob) => {
    const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
    gradient.addColorStop(0, `rgba(48, 180, 255, ${blob.alpha * 0.72})`);
    gradient.addColorStop(0.45, `rgba(24, 94, 182, ${blob.alpha * 0.24})`);
    gradient.addColorStop(1, 'rgba(2, 5, 18, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.6;
  starfield.dust.forEach((particle) => {
    ctx.fillStyle = `rgba(180, 220, 255, ${particle.alpha})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  const layerOffsets = [0.16, 0.10, 0.05];
  starfield.stars.forEach((star) => {
    const layerOffsetX = starfield.offsetX * layerOffsets[star.layerIndex];
    const layerOffsetY = starfield.offsetY * layerOffsets[star.layerIndex];
    const x = star.x + layerOffsetX;
    const y = star.y + layerOffsetY;

    const alpha = star.currentAlpha * (0.6 + star.layerIndex * 0.16);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, star.size, 0, Math.PI * 2);
    ctx.fill();

    if (star.glow && alpha > 0.35) {
      const glowSize = star.size * 6;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, glowSize);
      glow.addColorStop(0, `rgba(164, 244, 255, ${alpha * 0.24})`);
      glow.addColorStop(1, 'rgba(164, 244, 255, 0)');
      ctx.fillStyle = glow;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(x, y, glowSize, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  starfield.shootingStars.forEach((shoot) => {
    if (!shoot.active) {
      return;
    }

    const progress = 1 - shoot.age / shoot.life;
    const trailLen = shoot.length * 0.9;
    const tailX = shoot.x - shoot.vx * trailLen / Math.hypot(shoot.vx, shoot.vy);
    const tailY = shoot.y - shoot.vy * trailLen / Math.hypot(shoot.vx, shoot.vy);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gradient = ctx.createLinearGradient(tailX, tailY, shoot.x, shoot.y);
    gradient.addColorStop(0, 'rgba(168, 236, 255, 0)');
    gradient.addColorStop(0.4, 'rgba(180, 245, 255, 0.18)');
    gradient.addColorStop(1, `rgba(255, 255, 255, ${0.82 * progress})`);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = shoot.width;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(shoot.x, shoot.y);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${0.88 * progress})`;
    ctx.beginPath();
    ctx.arc(shoot.x, shoot.y, shoot.width * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function animateStarfield(now) {
  if (!starfieldCtx) {
    return;
  }

  const delta = Math.min((now - starfield.lastTime) / 1000, 0.033);
  starfield.lastTime = now;
  starfield.time += delta;
  updateStarfield(delta);
  drawStarfield();
  requestAnimationFrame(animateStarfield);
}

function createLoaderParticles() {
  if (!loaderParticles) return;
  loaderParticles.innerHTML = '';
  for (let i = 0; i < 18; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'loader-particle';
    const size = 3 + Math.random() * 5;
    const left = 30 + Math.random() * 40;
    const delay = Math.random() * 6;
    const duration = 6 + Math.random() * 6;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.bottom = `${10 + Math.random() * 16}%`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    loaderParticles.appendChild(particle);
  }
}

function updateLoader(now) {
  if (!pageLoader || !loaderMessage || !loaderPercent || !loaderBarFill) return;

  const step = 0.27 + Math.random() * 0.1;
  loaderState.progress = Math.min(100, loaderState.progress + step * 0.3);
  const progressRounded = Math.min(100, Math.floor(loaderState.progress));
  loaderPercent.textContent = `${progressRounded}%`;
  loaderBarFill.style.width = `${progressRounded}%`;

  if (now - loaderState.lastMessageTime > 1600 && loaderState.messageIndex < loaderState.messages.length - 1) {
    loaderState.messageIndex += 1;
    loaderMessage.style.opacity = '0';
    setTimeout(() => {
      loaderMessage.textContent = loaderState.messages[loaderState.messageIndex];
      loaderMessage.style.opacity = '1';
    }, 300);
    loaderState.lastMessageTime = now;
  }

  if (loaderState.progress >= 100) {
    loaderState.progress = 100;
    pageLoader.classList.add('hidden');
    document.body.classList.remove('loading-active');
    pageLoader.setAttribute('aria-hidden', 'true');
  }
}

window.addEventListener('pointermove', (event) => {
  starfield.targetX = event.clientX / starfield.width;
  starfield.targetY = event.clientY / starfield.height;
});
window.addEventListener('pointerleave', () => {
  starfield.targetX = 0.5;
  starfield.targetY = 0.5;
});
window.addEventListener('resize', resizeStarfield);
resizeStarfield();
createLoaderParticles();
requestAnimationFrame(animateStarfield);

function animateLoader(now) {
  if (!pageLoader || pageLoader.classList.contains('hidden')) {
    return;
  }
  updateLoader(now);
  requestAnimationFrame(animateLoader);
}

document.body.classList.add('loading-active');
requestAnimationFrame(animateLoader);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020712);
scene.fog = new THREE.FogExp2(0x020712, 0.001);

const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 1200);
camera.position.set(0, 0, 340);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setClearColor(0x020712, 0);
renderer.shadowMap.enabled = false;
container.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0x7fcfff, 1.0);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x7de0ff, 1.2, 900);
pointLight.position.set(180, 130, 140);
scene.add(pointLight);

const rimLight = new THREE.PointLight(0x1fc8ff, 0.35, 780);
rimLight.position.set(-140, -120, -80);
scene.add(rimLight);

const globeRadius = 150;

const globeMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0x000000,
  emissiveIntensity: 0.0,
  roughness: 0.9,
  metalness: 0.0,
  transparent: false,
  opacity: 1.0
});
const globeBase = new THREE.Mesh(
  new THREE.SphereGeometry(globeRadius, 84, 84),
  globeMaterial
);
scene.add(globeBase);

// Load an earth texture to show continents with diagnostics and fallbacks
const loader = new THREE.TextureLoader();
const textureUrls = [
  'https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg',
  'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/land_ocean_ice_cloud_2048.jpg',
  'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/land_ocean_ice_cloud_2048.jpg'
];
const statusEl = document.createElement('div');
statusEl.id = 'globe-texture-status';
Object.assign(statusEl.style, {
  position: 'absolute',
  left: '12px',
  top: '12px',
  zIndex: 9999,
  color: '#cfefff',
  background: 'rgba(2,6,12,0.6)',
  padding: '6px 10px',
  borderRadius: '8px',
  fontSize: '12px',
  pointerEvents: 'none',
  display: 'none'
});

// Removed visible debug hint overlay for a cleaner landing page.

let loaded = false;
(async function tryLoad() {
  for (const url of textureUrls) {
    try {
      statusEl.textContent = 'Loading texture...';
      const resp = await fetch(url, { mode: 'cors' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const imgURL = URL.createObjectURL(blob);
      await new Promise((resolve, reject) => {
        loader.load(
          imgURL,
          (texture) => {
            try { texture.colorSpace = THREE.SRGBColorSpace; } catch (e) { try { texture.encoding = THREE.sRGBEncoding; } catch (e2) { /* ignore */ } }
            globeMaterial.map = texture;
            // ensure texture displays true colors
            globeMaterial.color.setHex(0xffffff);
            try { globeMaterial.emissive.setHex(0x000000); } catch (e) { globeMaterial.emissive = 0x000000; }
            globeMaterial.transparent = false;
            globeMaterial.opacity = 1.0;
            globeMaterial.roughness = 0.9;
            globeMaterial.metalness = 0.0;
            globeMaterial.emissiveIntensity = 0.0;
            try { renderer.outputColorSpace = THREE.SRGBColorSpace; } catch (e) { try { renderer.outputEncoding = THREE.sRGBEncoding; } catch (e2) { /* ignore */ } }
            globeMaterial.needsUpdate = true;
            loaded = true;
            statusEl.textContent = 'Texture loaded';
            URL.revokeObjectURL(imgURL);
            resolve();
          },
          undefined,
          (err) => {
            URL.revokeObjectURL(imgURL);
            reject(err);
          }
        );
      });
      if (loaded) return;
    } catch (err) {
      console.warn('Texture attempt failed', url, err);
      statusEl.textContent = 'Failed: ' + url.split('/').pop();
      await new Promise((r) => setTimeout(r, 450));
    }
  }
  statusEl.textContent = 'All texture attempts failed — showing plain globe';
})();

// Keyboard toggles for debugging visibility
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'g') {
    grid.visible = !grid.visible;
    statusEl.textContent = grid.visible ? 'Grid visible' : 'Grid hidden';
  } else if (k === 'p') {
    surfacePoints.visible = !surfacePoints.visible;
    statusEl.textContent = surfacePoints.visible ? 'Points visible' : 'Points hidden';
  } else if (k === 'r') {
    rings.forEach((r) => { r.visible = !r.visible; });
    statusEl.textContent = rings[0].visible ? 'Rings visible' : 'Rings hidden';
  }
});

const globeGlow = new THREE.Mesh(
  new THREE.SphereGeometry(globeRadius + 9, 72, 72),
  new THREE.MeshBasicMaterial({
    color: 0x3ac2ff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
  })
);
scene.add(globeGlow);

const grid = new THREE.LineSegments(
  new THREE.WireframeGeometry(new THREE.SphereGeometry(globeRadius + 1.5, 68, 68)),
  new THREE.LineBasicMaterial({ color: 0x2cd8ff, transparent: true, opacity: 0.06 })
);
scene.add(grid);

const pointPositions = new Float32Array(300 * 3);
for (let i = 0; i < 300; i += 1) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = globeRadius + 2.5;
  pointPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  pointPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  pointPositions[i * 3 + 2] = r * Math.cos(phi);
}
const surfacePoints = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pointPositions, 3)),
  new THREE.PointsMaterial({ color: 0x7de4ff, size: 2.5, transparent: true, opacity: 0.6, depthWrite: false })
);
scene.add(surfacePoints);

const ringData = [
  { radius: globeRadius + 48, tilt: 0.34, speed: 0.0032, opacity: 0.14 },
  { radius: globeRadius + 70, tilt: 0.74, speed: -0.0021, opacity: 0.10 },
  { radius: globeRadius + 92, tilt: 0.16, speed: 0.0026, opacity: 0.08 }
];
const rings = ringData.map((data) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(data.radius, 0.8, 14, 180),
    new THREE.MeshBasicMaterial({
      color: 0x46d8ff,
      transparent: true,
      opacity: data.opacity,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = Math.PI / 2 + data.tilt;
  ring.userData.speed = data.speed;
  scene.add(ring);
  return ring;
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enableZoom = true;
controls.autoRotate = false;
controls.minDistance = 220;
controls.maxDistance = 520;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = Math.PI - 0.35;

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
let globeFocus = 0;
let isNavShrunk = false;

function updateGlobePresence(targetValue) {
  globeFocus = targetValue;
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.033);
  globeBase.rotation.y += delta * 0.08;
  globeGlow.rotation.y += delta * (0.085 + globeFocus * 0.03);
  grid.rotation.y += delta * 0.08;
  surfacePoints.rotation.y += delta * 0.08;
  rings.forEach((ring) => { ring.rotation.y += ring.userData.speed; });

  const targetZ = 340 - globeFocus * 14;
  camera.position.z += (targetZ - camera.position.z) * 0.06;
  camera.lookAt(0, 0, 0);

  controls.update();
  renderer.render(scene, camera);
}

function smoothScrollTo(target) {
  const element = document.querySelector(target);
  if (!element) return;
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

const navLinks = document.querySelectorAll('nav a[href^="#"]');
const scrollTargets = Array.from(document.querySelectorAll('section[id], #home'));
const scrollElements = Array.from(document.querySelectorAll('[data-scroll]'));
const timeline = document.querySelector('.timeline');
const statCards = document.querySelectorAll('.stat-card');
const progressFills = document.querySelectorAll('.progress-fill');
const counterItems = document.querySelectorAll('[data-counter]');
const timelineItems = document.querySelectorAll('.timeline-item');
const footerSection = document.querySelector('.footer-section');
const heroGlobe = document.querySelector('[data-globe-animate]');

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      if (entry.target.classList.contains('section-header')) {
        entry.target.parentElement?.classList.add('in-view');
      }
      if (entry.target.matches('.timeline')) {
        entry.target.classList.add('in-view');
      }
      if (entry.target.matches('.footer-section')) {
        entry.target.classList.add('in-view');
      }
      if (entry.target.matches('[data-scroll]')) {
        entry.target.classList.add('in-view');
      }
      if (entry.target.matches('.stat-card')) {
        const fill = entry.target.querySelector('.progress-fill');
        const counter = entry.target.querySelector('[data-counter]');
        if (fill) {
          fill.style.width = `${Math.round((parseFloat(fill.dataset.progress || '0') || 0) * 100)}%`;
        }
        if (counter) {
          animateCounter(counter, Number(counter.dataset.counter));
        }
      }
      if (entry.target.matches('.timeline-item')) {
        entry.target.classList.add('in-view');
      }
      if (entry.target.matches('[data-globe-animate]')) {
        updateGlobePresence(1);
      }
    }
  });
}, {
  threshold: 0.28,
});

scrollElements.forEach((item) => scrollObserver.observe(item));
if (timeline) scrollObserver.observe(timeline);
if (footerSection) scrollObserver.observe(footerSection);
if (heroGlobe) scrollObserver.observe(heroGlobe);
statCards.forEach((card) => scrollObserver.observe(card));
timelineItems.forEach((item) => scrollObserver.observe(item));

function animateCounter(element, to) {
  const duration = 1100;
  const start = 0;
  const startTime = performance.now();
  const step = () => {
    const now = performance.now();
    const elapsed = Math.min(now - startTime, duration);
    const progress = elapsed / duration;
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(start + (to - start) * eased);
    if (elapsed < duration) {
      requestAnimationFrame(step);
    }
  };
  step();
}

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = link.getAttribute('href');
    if (target) smoothScrollTo(target);
  });
});

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const id = entry.target.id;
    const link = document.querySelector(`nav a[href="#${id}"]`);
    if (!link) return;
    if (entry.isIntersecting) {
      navLinks.forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, {
  rootMargin: '-40% 0px -50% 0px',
  threshold: 0.01,
});
scrollTargets.forEach((section) => sectionObserver.observe(section));

const navResizeObserver = new IntersectionObserver((entries) => {
  const entry = entries[0];
  const nav = document.querySelector('nav');
  if (!nav) return;
  if (!entry.isIntersecting && !isNavShrunk) {
    nav.classList.add('scrolled');
    isNavShrunk = true;
  } else if (entry.isIntersecting && isNavShrunk) {
    nav.classList.remove('scrolled');
    isNavShrunk = false;
  }
}, {
  rootMargin: '-120px 0px 0px 0px',
  threshold: 0,
});
const homeSection = document.querySelector('#home');
if (homeSection) navResizeObserver.observe(homeSection);

window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
  if (event.matches) {
    scrollElements.forEach((item) => item.classList.add('in-view'));
    progressFills.forEach((fill) => {
      fill.style.width = `${Math.round((parseFloat(fill.dataset.progress || '0') || 0) * 100)}%`;
    });
    counterItems.forEach((counter) => counter.textContent = counter.dataset.counter || '0');
  }
});

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  scrollElements.forEach((item) => item.classList.add('in-view'));
  progressFills.forEach((fill) => {
    fill.style.width = `${Math.round((parseFloat(fill.dataset.progress || '0') || 0) * 100)}%`;
  });
  counterItems.forEach((counter) => counter.textContent = counter.dataset.counter || '0');
}

animate();
