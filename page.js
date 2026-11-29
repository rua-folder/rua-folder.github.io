const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const affiliation = document.querySelector('#affiliation');
  if (affiliation && config.affiliation) {
    affiliation.textContent = config.affiliation;
    affiliation.hidden = false;
  }
}

function setupTeaser() {
  const video = document.querySelector('#teaser-video');
  if (!video) return;
  if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); return; }
  video.play().catch(() => {});
}

function setupViewer() {
  const dialog = document.querySelector('#viewer');
  const stage = document.querySelector('#viewer-stage');
  const caption = document.querySelector('#viewer-caption');
  const raw = document.querySelector('#viewer-raw');

  function open(source, text, isVideo) {
    stage.replaceChildren();
    const media = document.createElement(isVideo ? 'video' : 'img');
    media.src = source;
    if (isVideo) {
      media.controls = true;
      media.autoplay = true;
      media.playsInline = true;
    } else {
      media.alt = text || '';
    }
    stage.appendChild(media);
    caption.textContent = text || '';
    raw.href = source;
    dialog.showModal();
  }
  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => open(trigger.dataset.lightbox, trigger.dataset.caption, false));
  });
  document.querySelectorAll('[data-video]').forEach((trigger) => {
    trigger.addEventListener('click', () => open(trigger.dataset.video, trigger.dataset.caption, true));
  });
  document.querySelector('#viewer-close').addEventListener('click', () => dialog.close());
  // A click on the backdrop lands on the dialog element itself.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => stage.replaceChildren());
}

function setupCopyBibTeX() {
  const button = document.querySelector('#copy-citation');
  const code = document.querySelector('#bibtex-code');
  let timer;
  function done(label) {
    button.textContent = label;
    button.classList.toggle('is-copied', label === 'Copied');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = 'Copy';
      button.classList.remove('is-copied');
    }, 1600);
  }
  // navigator.clipboard is unavailable on plain-http previews, so fall back to a selection copy.
  function fallback(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    done(ok ? 'Copied' : 'Press Ctrl+C');
  }
  button.addEventListener('click', () => {
    const text = code.textContent;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => done('Copied'), () => fallback(text));
    } else fallback(text);
  });
}

applyConfig();
setupTeaser();
setupViewer();
setupCopyBibTeX();
