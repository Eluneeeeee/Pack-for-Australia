/* Opening videos hand off to packing.js after the camera settles. */
(() => {
  'use strict';
  const area = document.querySelector('#packing-game .game-area');
  if (!area) return;
  const get = selector => area.querySelector(selector);
  const welcome = get('.game-welcome');
  const art = get('.game-art');
  const intro = get('[data-game-intro]');
  const slide = get('[data-game-video="slide"]');
  const open = get('[data-game-video="open"]');
  const slideStill = get('[data-game-still="slide"]');
  const openStill = get('[data-game-still="open"]');
  const hotspot = get('[data-game-suitcase]');
  const hint = get('[data-game-hint]');
  const skip = get('[data-game-skip]');
  const resume = get('[data-game-resume]');
  const focusVideo = get('[data-game-video="focus"]');
  const status = get('[data-game-status]');
  const start = get('[data-game-start]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let phase = 'welcome';
  let active = null;
  let generation = 0;

  function setPhase(next) {
    phase = next;
    area.dataset.gamePhase = next;
    welcome.hidden = art.hidden = next !== 'welcome';
    intro.hidden = ['welcome', 'ready'].includes(next);
    if (next !== 'ready') area.dispatchEvent(new CustomEvent('packing:hide'));
    slide.hidden = next !== 'entering';
    open.hidden = next !== 'opening';
    slideStill.hidden = hotspot.hidden = hint.hidden = next !== 'waiting';
    openStill.hidden = true;
    focusVideo.hidden = next !== 'focusing';
    skip.hidden = !['entering', 'opening', 'focusing'].includes(next);
    resume.hidden = true;
  }

  function announce(message) { status.textContent = message; }

  function finish() {
    if (!['entering', 'opening', 'focusing'].includes(phase)) return;
    if (phase === 'opening') { play('focusing', focusVideo); return; }
    const next = phase === 'entering' ? 'waiting' : 'ready';
    generation++;
    if (active) active.pause();
    active = null;
    setPhase(next);
    if (next === 'waiting') {
      announce('The suitcase has arrived. Select it to open the packing table.');
      hotspot.focus({preventScroll: true});
    } else {
      announce('Choose your items.');
      area.dispatchEvent(new CustomEvent('packing:ready', {bubbles: true}));
    }
  }

  function tryPlay(video, token) {
    // Invoked by a click, so normal browser playback permission is preserved.
    Promise.resolve(video.play()).catch(() => {
      if (token !== generation || active !== video) return;
      resume.hidden = false;
      announce('Select Play animation to continue, or skip to the next step.');
      resume.focus({preventScroll: true});
    });
  }

  function play(next, video) {
    const token = ++generation;
    if (active) active.pause();
    active = video;
    setPhase(next);
    announce(next === 'entering' ? 'Your suitcase is arriving.' : next === 'focusing' ? 'Moving closer to the packing table.' : 'Opening your suitcase.');
    video.currentTime = 0;
    if (reducedMotion.matches) {
      finish();
      return;
    }
    skip.focus({preventScroll: true});
    tryPlay(video, token);
  }

  function reset() {
    generation++;
    [slide, open, focusVideo].forEach(video => video.pause());
    active = null;
    setPhase('welcome');
    announce('Back at the start.');
    start.focus({preventScroll: true});
  }

  start.addEventListener('click', () => {
    if (phase === 'welcome') play('entering', slide);
  });
  hotspot.addEventListener('click', () => {
    if (phase === 'waiting') play('opening', open);
  });
  skip.addEventListener('click', finish);
  get('[data-game-back]').addEventListener('click', reset);
  area.addEventListener('packing:back', reset);
  resume.addEventListener('click', () => {
    if (!active) return;
    resume.hidden = true;
    tryPlay(active, generation);
  });
  for (const video of [slide, open, focusVideo]) {
    video.addEventListener('ended', () => {
      if (active === video) finish();
    });
    video.addEventListener('error', () => {
      if (active !== video) return;
      finish();
      announce('The animation could not load. A still image is shown; you can continue.');
    });
    video.addEventListener('waiting', () => {
      if (active === video) announce('Loading animation. You can also skip this animation.');
    });
  }
  setPhase('welcome');
})();
