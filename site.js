const { releases } = window.yaziCatalog;
const tracks = [...window.yaziCatalog.tracks];
if (!tracks.some(track => track.title === '明白')) {
  tracks.push({title: '明白', album: '代表作品', releases: []});
}
const featured = ['繁星', '照片', '独白', '明白', '大瓦房', '三言两语'];
const filters = [...document.querySelectorAll('[data-filter]')];
const trackList = document.querySelector('#tracks');
const search = document.querySelector('#track-search');
const count = document.querySelector('#track-count');
const releaseSelect = document.querySelector('#release-select');
let group = 'featured';
const lookup = new Map();
for (const track of tracks) if (!lookup.has(track.title)) lookup.set(track.title, track);
for (const release of releases) releaseSelect.add(new Option(release.title, release.id));
const groups = {
  featured: featured.map(title => lookup.get(title)).filter(Boolean),
  album: tracks.filter(track => track.releases.includes('72941439')),
  backing: tracks.filter(track => track.title.includes('伴奏')),
  all: tracks,
};
function renderTracks() {
  const query = search.value.trim().toLocaleLowerCase();
  const release = releaseSelect.value;
  let matches = groups[group];
  if (query || release) {
    matches = tracks.filter(track => (!release || track.releases.includes(release)) &&
      (!query || track.title.toLocaleLowerCase().includes(query)));
  }
  count.textContent = matches.length ? matches.length + ' 首 / 版本' : '没有找到匹配的曲目';
  trackList.replaceChildren(...matches.map(track => {
    const row = document.createElement('li');
    const name = document.createElement('b');
    name.textContent = track.title;
    const link = document.createElement(track.url ? 'a' : 'span');
    if (track.url) {
      link.href = track.url;
      link.target = '_blank';
      link.rel = 'noopener';
    }
    link.textContent = track.platform ?? '暂无试听链接';
    link.setAttribute('aria-label', track.title + '，' + link.textContent);
    const description = document.createElement('small');
    description.textContent = track.album;
    const label = document.createElement('div');
    label.append(name, description);
    row.append(label, link);
    return row;
  }));
}
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    group = filter.dataset.filter;
    search.value = '';
    releaseSelect.value = '';
    renderTracks();
  });
}
function renderSearch() {
  group = 'all';
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === 'all'));
  renderTracks();
}
search.addEventListener('input', renderSearch);
releaseSelect.addEventListener('change', renderSearch);
renderTracks();

const stage = document.querySelector('.stage-frame');
const stagePhotos = [...stage.querySelectorAll('img')];
const stageNumber = document.querySelector('#stage-number');
const stagePause = document.querySelector('#stage-pause');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stageIndex = 0;
let timer;
let inView = false;
let paused = reduceMotion.matches;
function stageStep(offset) {
  stagePhotos[stageIndex].hidden = true;
  stagePhotos[stageIndex].classList.remove('beat');
  stageIndex = (stageIndex + offset + stagePhotos.length) % stagePhotos.length;
  stagePhotos[stageIndex].hidden = false;
  stagePhotos[stageIndex].classList.add('beat');
  stageNumber.textContent = String(stageIndex + 1).padStart(2, '0') + ' / 04';
}
function syncStage() {
  clearInterval(timer);
  if (inView && !paused && !document.hidden) timer = setInterval(() => stageStep(1), 2300);
  stagePause.textContent = paused ? '播放轮播' : '暂停';
}
for (const [selector, offset] of [['#stage-prev', -1], ['#stage-next', 1]]) {
  document.querySelector(selector).addEventListener('click', () => { stageStep(offset); syncStage(); });
}
stagePause.addEventListener('click', () => { paused = !paused; syncStage(); });
reduceMotion.addEventListener('change', () => { paused = reduceMotion.matches; syncStage(); });
document.addEventListener('visibilitychange', syncStage);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncStage(); }, {threshold: .35}).observe(stage);
syncStage();

const durations = [48, 37, 27, 16, 28, 47, 17, 21, 55];
const videoRail = document.querySelector('#videos');
const railControls = [...document.querySelectorAll('[data-scroll]')];
const mediaPath = (kind, number, extension) => 'media/' + kind + '-' + String(number).padStart(2, '0') + '.' + extension;
function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
for (let index = 1; index <= 9; index++) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'video-tile';
  tile.dataset.video = index;
  const label = '现场片段 ' + String(index).padStart(2, '0');
  const duration = durations[index - 1];
  tile.innerHTML = '<span class="thumb"><img alt="" loading="lazy"><span class="play-circle" aria-hidden="true"><i class="play-mark"></i></span></span><span></span>';
  tile.querySelector('img').src = mediaPath('live', index, 'webp');
  tile.lastElementChild.textContent = label + (duration ? ' · ' + formatTime(duration) : '');
  videoRail.append(tile);
}
function updateRail() {
  railControls[0].disabled = videoRail.scrollLeft < 4;
  railControls[1].disabled = videoRail.scrollLeft + videoRail.clientWidth >= videoRail.scrollWidth - 4;
}
for (const control of railControls) {
  control.addEventListener('click', () => {
    const distance = videoRail.clientWidth * .82 * Number(control.dataset.scroll);
    videoRail.scrollBy({left: distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
}
videoRail.addEventListener('scroll', updateRail, {passive:true});
new ResizeObserver(updateRail).observe(videoRail);
updateRail();

const captions = {
  1: '吉他弹唱', 2: '牙子与乐队', 3: '黑白舞台侧影', 4: '蓝光下的舞台',
  5: '舞台上的牙子', 6: '举起手机记录观众', 7: '老照片映在舞台屏幕上',
  8: '黑白演出肖像', 9: '红光下的演出', 10: '舞台侧光', 11: '演出组照',
  12: '聚光灯下', 13: '音乐节舞台', 14: '舞台上的肖像', 15: '「你好少年」双城专场海报',
  18: '观众席的荧光棒', 19: '「三言两语」武汉站舞台', 20: '「三言两语」武汉站海报',
};
const selectedPhotos = [1, 12, 4, 13, 3, 6, 8, 10, 18, 2, 5, 7];
const photos = [...selectedPhotos, 9, 11, 14, 19];
const gallery = document.querySelector('#gallery');
const photoToggle = document.querySelector('#all-photos');
for (const index of photos) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.dataset.photo = index;
  tile.hidden = !selectedPhotos.includes(index);
  const photo = new Image();
  photo.alt = captions[index];
  photo.loading = 'lazy';
  photo.src = mediaPath('photo', index, 'webp');
  tile.append(photo);
  gallery.append(tile);
}
photoToggle.addEventListener('click', () => {
  const expanded = photoToggle.getAttribute('aria-expanded') !== 'true';
  for (const tile of gallery.children) tile.hidden = !expanded && !selectedPhotos.includes(Number(tile.dataset.photo));
  photoToggle.setAttribute('aria-expanded', String(expanded));
  photoToggle.textContent = expanded ? '收起现场照片' : '展开照片';
});

const viewer = document.querySelector('#viewer');
const content = document.querySelector('#viewer-content');
const viewerTitle = document.querySelector('#viewer-title');
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-video], [data-photo]');
  if (!trigger) return;
  if (trigger.dataset.video) {
    const index = Number(trigger.dataset.video);
    viewerTitle.textContent = '现场片段 ' + String(index).padStart(2, '0');
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.poster = mediaPath('live', index, 'webp');
    video.src = mediaPath('live', index, 'mp4');
    video.addEventListener('error', () => {
      const fallback = document.createElement('p');
      fallback.textContent = '此浏览器无法播放该视频。';
      const link = document.createElement('a');
      link.href = video.src;
      link.textContent = '打开原视频';
      fallback.append(' ', link);
      content.replaceChildren(fallback);
    });
    content.replaceChildren(video);
    viewer.showModal();
    video.play().catch(() => {});
  } else {
    const index = Number(trigger.dataset.photo);
    viewerTitle.textContent = captions[index];
    const photo = new Image();
    photo.src = mediaPath('photo', index, 'webp');
    photo.alt = captions[index];
    content.replaceChildren(photo);
    viewer.showModal();
  }
});
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  content.querySelector('video')?.pause();
  content.replaceChildren();
});
