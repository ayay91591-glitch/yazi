const petMotion = matchMedia('(prefers-reduced-motion: reduce)');
const petStates = {
  waving: { frames: [0, 1, 2, 3, 2, 1, 2, 3, 2, 1, 0], count: 4, interval: 95, still: 2 },
  jumping: { frames: [0, 1, 2, 3, 4], count: 5, interval: 100, still: 2 },
};
for (const [action, state] of Object.entries(petStates)) {
  state.sheet = new Image();
  state.sheet.src = 'media/pet-' + action + '.webp';
}

function connectPet(sprite, buttons) {
  let timer;
  let activeRun = 0;
  function reset() {
    clearTimeout(timer);
    sprite.classList.remove('pet-acting');
    sprite.style.removeProperty('background-image');
    sprite.style.removeProperty('background-size');
    sprite.style.removeProperty('background-position');
    for (const button of buttons) button.removeAttribute('aria-pressed');
  }
  for (const button of buttons) {
    button.addEventListener('click', async () => {
      const run = ++activeRun;
      reset();
      const state = petStates[button.dataset.petAction || button.dataset.dockAction];
      try { await state.sheet.decode(); } catch { return; }
      if (run !== activeRun) return;
      button.setAttribute('aria-pressed', 'true');
      sprite.classList.add('pet-acting');
      sprite.style.backgroundImage = 'url("' + state.sheet.src + '")';
      sprite.style.backgroundSize = state.count * 100 + '% 100%';
      const frames = petMotion.matches ? [state.still] : state.frames;
      function show(index) {
        sprite.style.backgroundPosition = frames[index] * 100 / (state.count - 1) + '% 0';
        if (index + 1 < frames.length) timer = setTimeout(() => show(index + 1), state.interval);
        else timer = setTimeout(reset, petMotion.matches ? 650 : state.interval);
      }
      show(0);
    });
  }
  petMotion.addEventListener('change', () => { activeRun++; reset(); });
}

const petActions = document.querySelector('.pet-actions');
connectPet(document.querySelector('.pet-sprite'), petActions.querySelectorAll('button'));
petActions.hidden = false;

const dock = document.querySelector('.pet-dock');
const dockMenu = document.querySelector('#pet-dock-menu');
const dockPanel = document.querySelector('#pet-dock-panel');
const dockMotion = document.querySelector('#pet-dock-motion');
let idlePaused = petMotion.matches;
try {
  const saved = localStorage.getItem('yazi-pet-idle');
  if (saved !== null && !petMotion.matches) idlePaused = saved === 'paused';
} catch {}
function setDockMenu(open) {
  dockPanel.hidden = !open;
  dockMenu.setAttribute('aria-expanded', String(open));
}
function refreshDockMotion() {
  dock.classList.toggle('pet-dock-still', idlePaused);
  dockMotion.textContent = idlePaused ? '播放待机' : '暂停待机';
}
dockMenu.addEventListener('click', () => setDockMenu(dockPanel.hidden));
dockMotion.addEventListener('click', () => {
  idlePaused = !idlePaused;
  refreshDockMotion();
  try { localStorage.setItem('yazi-pet-idle', idlePaused ? 'paused' : 'playing'); } catch {}
});
document.addEventListener('click', event => {
  if (!dock.contains(event.target) || event.target.closest('.pet-dock-panel a')) setDockMenu(false);
});
dock.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dockPanel.hidden) { setDockMenu(false); dockMenu.focus(); }
});
petMotion.addEventListener('change', () => { idlePaused = petMotion.matches; refreshDockMotion(); });
connectPet(dock.querySelector('.pet-dock-character span'), dock.querySelectorAll('[data-dock-action]'));
refreshDockMotion();

