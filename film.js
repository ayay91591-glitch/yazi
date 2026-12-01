const film = document.querySelector('#fanxing-film');
const filmPlay = document.querySelector('#play-fanxing');
filmPlay.hidden = false;
filmPlay.addEventListener('click', () => {
  film.play().catch(() => { film.controls = true; filmPlay.hidden = true; });
});
film.addEventListener('play', () => { filmPlay.hidden = true; });
film.addEventListener('ended', () => { filmPlay.textContent = '重播短片'; filmPlay.hidden = false; });
document.addEventListener('play', event => {
  if (event.target !== film && event.target instanceof HTMLVideoElement) film.pause();
}, true);
