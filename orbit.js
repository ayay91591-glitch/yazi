const orbitHero = document.querySelector('.hero');
const orbitPhotos = document.querySelector('.orbit-photos');
const orbitCards = [...orbitPhotos.querySelectorAll('button')];
const orbitToggle = document.querySelector('#orbit-toggle');
const orbitMotion = matchMedia('(prefers-reduced-motion: reduce)');
let orbitActive = !orbitMotion.matches;
let orbitVisible = false;
let orbitFrame;
let lastFrame;
let angle = .25;
let lean = 0;
let pointerLean = 0;
const phase = (Math.PI * 2) / orbitCards.length;

function positionCards() {
  const compact = orbitHero.clientWidth < 660;
  const radiusX = Math.min(orbitHero.clientWidth * (compact ? .37 : .335), 510);
  const radiusY = orbitHero.clientHeight * (compact ? .32 : .30);
  for (const [index, card] of orbitCards.entries()) {
    const azimuth = index * phase + angle;
    const depth = (Math.sin(azimuth) + 1) / 2;
    const x = Math.cos(azimuth) * radiusX + lean * (depth - .4);
    const y = Math.sin(azimuth) * radiusY - x * .13;
    const scale = .64 + depth * .55;
    const tilt = Math.cos(azimuth) * 12 - 5;
    card.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${tilt}deg) scale(${scale})`;
    card.style.opacity = .52 + depth * .48;
    card.style.zIndex = Math.round(depth * 20);
  }
}

function advanceOrbit(now) {
  const elapsed = lastFrame ? Math.min(now - lastFrame, 40) : 0;
  lastFrame = now;
  angle = (angle + elapsed * .00032) % (Math.PI * 2);
  lean += (pointerLean - lean) * .07;
  positionCards();
  orbitFrame = requestAnimationFrame(advanceOrbit);
}

function syncOrbit() {
  cancelAnimationFrame(orbitFrame);
  lastFrame = 0;
  orbitToggle.textContent = orbitActive ? '暂停画面' : '播放画面';
  if (orbitActive && orbitVisible && !document.hidden && !document.querySelector('dialog[open]') && !orbitPhotos.contains(document.activeElement)) {
    orbitPhotos.classList.add('is-orbiting');
    orbitFrame = requestAnimationFrame(advanceOrbit);
  }
}
orbitToggle.hidden = false;
orbitToggle.addEventListener('click', () => {
  orbitActive = !orbitActive;
  syncOrbit();
});
orbitMotion.addEventListener('change', () => {
  orbitActive = !orbitMotion.matches;
  syncOrbit();
});
orbitHero.addEventListener('pointermove', event => {
  pointerLean = (event.clientX - innerWidth / 2) * .12;
}, {passive:true});
orbitHero.addEventListener('pointerleave', () => { pointerLean = 0; });
orbitPhotos.addEventListener('focusin', syncOrbit);
orbitPhotos.addEventListener('focusout', () => queueMicrotask(syncOrbit));
document.addEventListener('visibilitychange', syncOrbit);
new MutationObserver(syncOrbit).observe(document.querySelector('#viewer'), {attributes:true,attributeFilter:['open']});
new ResizeObserver(() => {
  if (orbitPhotos.classList.contains('is-orbiting')) positionCards();
}).observe(orbitHero);
new IntersectionObserver(([entry]) => {
  orbitVisible = entry.isIntersecting;
  syncOrbit();
}, {threshold:.12}).observe(orbitHero);
syncOrbit();

for (const [selector, direction] of [['#orbit-prev', -1], ['#orbit-next', 1]]) {
  const button = document.querySelector(selector);
  button.hidden = false;
  button.addEventListener('click', () => {
    orbitActive = false;
    angle += direction * phase;
    orbitPhotos.classList.add('is-orbiting');
    positionCards();
    syncOrbit();
  });
}

let dragStart;
orbitPhotos.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button')) return;
  dragStart = {id: event.pointerId, startX: event.clientX, startAngle: angle};
});
orbitPhotos.addEventListener('pointermove', event => {
  if (!dragStart || dragStart.id !== event.pointerId) return;
  const distance = event.clientX - dragStart.startX;
  if (!orbitPhotos.classList.contains('is-dragging')) {
    if (Math.abs(distance) < 8) return;
    orbitPhotos.setPointerCapture(event.pointerId);
    orbitPhotos.classList.add('is-dragging', 'is-orbiting');
    orbitActive = false;
    syncOrbit();
  }
  angle = dragStart.startAngle + distance / Math.max(125, orbitHero.clientWidth * .28);
  positionCards();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
  orbitPhotos.addEventListener(type, event => {
    if (event.pointerId !== dragStart?.id) return;
    if (type === 'pointerleave' && orbitPhotos.hasPointerCapture(event.pointerId)) return;
    dragStart = undefined;
    orbitPhotos.classList.remove('is-dragging');
  });
}
