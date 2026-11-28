function applyConfig() {
  const config = window.RUA_CONFIG || {};
  const links = config.links || {};
  document.querySelectorAll('[data-link]').forEach((element) => {
    const value = links[element.dataset.link];
    if (value) {
      element.href = value;
      element.hidden = false;
    } else if (element.dataset.link === 'arxiv' || element.dataset.link === 'code') {
      element.hidden = true;
    }
  });
}

function copyBibTeX() {
  const value = document.querySelector('#bibtex-code').textContent;
  navigator.clipboard.writeText(value).then(() => {
    const button = document.querySelector('#copy-citation');
    button.textContent = 'Copied';
    window.setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 1600);
  });
}

applyConfig();

function setupFoldReplay() {
  const video = document.querySelector('#fold-video');
  const play = document.querySelector('#film-play');
  const caption = document.querySelector('#film-caption');
  const hero = video.closest('.fold-film');
  const overlays = hero.querySelectorAll('.film-title, .film-nav, .film-footer');
  const cues = [
    { start: 19.5, text: 'Inspecting the grasp after a test lift' },
    { start: 20.5, text: 'Checking alignment before release' },
    { start: 22.5, text: 'Final fold after release' }
  ];

  function updateCaption() {
    const cue = cues.find(({ start }) => video.currentTime >= start && video.currentTime < start + 0.5);
    caption.hidden = !cue;
    if (cue) caption.textContent = cue.text;
  }
  function updatePlay() {
    const paused = video.paused;
    const label = video.ended ? 'Replay the fold' : paused ? 'Watch the fold' : 'Pause replay';
    const playing = !paused && !video.ended && !video.error;
    hero.classList.toggle('is-replaying', playing);
    overlays.forEach(element => { element.inert = playing; });
    play.classList.toggle('is-playing', playing);
    play.setAttribute('aria-pressed', String(playing));
    play.querySelector('.play-label').textContent = label;
  }
  play.addEventListener('click', () => {
    if (video.paused) {
      if (video.ended) video.currentTime = 0;
      video.play().catch(error => {
        updatePlay();
        if (error.name === 'AbortError') return;
        caption.textContent = 'Replay unavailable in this browser.';
        caption.hidden = false;
      });
    } else video.pause();
  });
  for (const event of ['play', 'pause', 'ended', 'error']) video.addEventListener(event, updatePlay);
  for (const event of ['playing', 'timeupdate', 'seeked']) video.addEventListener(event, updateCaption);
  updatePlay();
}
setupFoldReplay();
