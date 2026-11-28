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
}

function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${(seconds - minutes * 60).toFixed(1).padStart(4, '0')}`;
}

function setupHeroVideo() {
  const video = document.querySelector('#hero-video');
  const clock = document.querySelector('#hero-clock');
  if (reduceMotion) return;
  video.play().catch(() => {});
  const tick = () => {
    clock.textContent = formatClock(video.currentTime);
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(tick);
  };
  if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(tick);
  else video.addEventListener('timeupdate', tick);
}

// Scale a one-line wordmark so it spans its container exactly.
function fitWordmarks() {
  document.querySelectorAll('.hero-wordmark, .footer-mark').forEach((element) => {
    element.style.display = 'inline-block';
    element.style.fontSize = '100px';
    const natural = element.getBoundingClientRect().width;
    element.style.display = '';
    const target = element.parentElement.clientWidth;
    if (natural) element.style.fontSize = `${(100 * target) / natural}px`;
  });
}

function splitWords(root) {
  const words = [];
  [...root.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { fragment.appendChild(document.createTextNode(part)); return; }
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = part;
        fragment.appendChild(span);
        words.push(span);
      });
      node.replaceWith(fragment);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      words.push(...splitWords(node));
    }
  });
  return words;
}

function setupScrollEffects() {
  const nav = document.querySelector('#nav');
  const links = [...document.querySelectorAll('.nav-links a')];
  const targets = links.map(link => document.querySelector(link.getAttribute('href')));
  const statements = [...document.querySelectorAll('[data-words]')].map(element => ({ element, words: splitWords(element) }));
  const scrolly = document.querySelector('#scrolly');
  const frames = [...scrolly.querySelectorAll('.frame-img')];
  const steps = [...scrolly.querySelectorAll('.step')];
  const stepList = scrolly.querySelector('#steps');
  const time = scrolly.querySelector('#scrolly-time');
  const status = scrolly.querySelector('#scrolly-status');
  const pinned = window.matchMedia('(min-width: 921px)');
  let activeStep = -1;
  let queued = false;

  function setStep(index) {
    if (index === activeStep) return;
    activeStep = index;
    frames.forEach((frame, i) => frame.classList.toggle('is-active', i === index));
    steps.forEach((step, i) => {
      step.classList.toggle('is-active', i === index);
      step.classList.toggle('is-done', i < index);
    });
    time.textContent = formatClock(Number(steps[index].dataset.time));
    status.textContent = steps[index].dataset.status;
  }

  function update() {
    queued = false;
    const vh = window.innerHeight;
    nav.classList.toggle('is-scrolled', window.scrollY > 40);

    let current = -1;
    targets.forEach((target, i) => { if (target.getBoundingClientRect().top < vh * 0.35) current = i; });
    links.forEach((link, i) => link.classList.toggle('is-current', i === current));

    statements.forEach(({ element, words }) => {
      const rect = element.getBoundingClientRect();
      const progress = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.3)));
      const lit = Math.round(progress * words.length);
      words.forEach((word, i) => word.classList.toggle('is-lit', i < lit));
    });

    if (pinned.matches) {
      const rect = scrolly.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / (rect.height - vh)));
      stepList.style.setProperty('--p', progress.toFixed(3));
      setStep(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
    }
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

function countUp(element) {
  const target = Number(element.dataset.count);
  if (reduceMotion) return;
  const start = performance.now();
  const duration = 1500;
  const frame = (now) => {
    const t = Math.min(1, (now - start) / duration);
    element.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(1);
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function setupReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  const reveal = (element) => {
    element.classList.add('is-in');
    element.querySelectorAll('[data-count]').forEach(countUp);
  };
  if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(reveal); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  items.forEach(item => observer.observe(item));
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
      button.textContent = 'Copy BibTeX';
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
setupHeroVideo();
fitWordmarks();
document.fonts.ready.then(fitWordmarks);
window.addEventListener('resize', fitWordmarks);
setupScrollEffects();
setupReveal();
setupViewer();
setupCopyBibTeX();
