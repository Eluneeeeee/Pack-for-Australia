(() => {
  const film = document.getElementById('full-animation-video');
  if (!film) return;
  const error = document.querySelector('[data-film-error]');
  film.addEventListener('error', () => { error.hidden = false; });
  film.addEventListener('loadeddata', () => { error.hidden = true; });
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLMediaElement)) return;
    if (event.target === film) document.querySelectorAll('video').forEach(v => { if (v !== film) v.pause(); });
    else film.pause();
  }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-game-link], [data-game-start], [data-watch-start], [data-open="preview"]')) film.pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) film.pause(); });
})();
