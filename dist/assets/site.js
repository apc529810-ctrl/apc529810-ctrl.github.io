const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');

if (menuButton && navLinks) {
  const setMenuState = (open) => {
    navLinks.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };

  menuButton.addEventListener('click', () => {
    setMenuState(!navLinks.classList.contains('is-open'));
  });

  navLinks.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuState(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
      setMenuState(false);
      menuButton.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-shell')) setMenuState(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) setMenuState(false);
  });
}

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

document.querySelectorAll('[data-app-link][aria-disabled="true"]').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});

document.querySelectorAll('[data-film]').forEach((frame) => {
  const video = frame.querySelector('video');
  const playButton = frame.querySelector('[data-film-play]');
  if (!video || !playButton) return;

  const syncPlayButton = () => {
    playButton.hidden = !video.paused && !video.ended;
  };
  playButton.addEventListener('click', () => {
    video.play().catch(() => {});
  });
  ['play', 'pause', 'ended'].forEach((eventName) => {
    video.addEventListener(eventName, syncPlayButton);
  });
  syncPlayButton();
});

// Keep a visitor's motion preference across the six pages.
const motionButton = document.querySelector('.motion-switch');
const systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionChoice;
try {
  motionChoice = localStorage.getItem('kh-motion');
} catch { /* Storage is optional. */ }

function applyMotion() {
  const enabled = !systemMotion.matches && motionChoice !== 'off';
  document.documentElement.classList.toggle('still', !enabled);
  motionButton.hidden = systemMotion.matches;
  motionButton.setAttribute('aria-pressed', String(enabled));
  motionButton.title = enabled ? 'Pause animations' : 'Enable animations';
}

motionButton.addEventListener('click', () => {
  motionChoice = motionChoice === 'off' ? 'on' : 'off';
  applyMotion();
  try {
    localStorage.setItem('kh-motion', motionChoice);
  } catch { /* Continue with this page only. */ }
});
systemMotion.addEventListener('change', applyMotion);
applyMotion();

// Animate on entry only. Content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -4% 0px' });
  document.querySelectorAll('.reveal, .work-heading, .showcase article').forEach(node => observer.observe(node));
}

const player = document.querySelector('#player');
if (player?.showModal) {
  const film = player.querySelector('video');
  document.querySelectorAll('.demo').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const name = button.closest('article').querySelector('h3').textContent;
      player.querySelector('strong').textContent = name;
      film.setAttribute('aria-label', name + ' demo');
      film.src = button.dataset.filmSrc;
      player.showModal();
      film.play().catch(() => { /* Native controls remain available. */ });
    });
  });
  player.querySelector('button').addEventListener('click', () => player.close());
  player.addEventListener('click', event => {
    if (event.target === player) player.close();
  });
  player.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
  });
}

const chapters = [...document.querySelectorAll('.years a')];
if (chapters.length) {
  const showChapter = () => {
    const selected = chapters.find(link => link.hash === location.hash) || chapters[2];
    chapters.forEach(link => {
      const active = link === selected;
      if (active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      document.querySelector(link.hash).hidden = !active;
    });
  };
  chapters.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    showChapter();
  }));
  window.addEventListener('popstate', showChapter);
  showChapter();
}

// Keep one illustration in view on wide screens.
const examples = document.querySelectorAll('.example');
examples.forEach(example => {
  example.querySelector('summary').addEventListener('click', event => {
    if (example.open && matchMedia('(min-width: 851px)').matches) event.preventDefault();
    else examples.forEach(other => {
      if (other !== example) other.open = false;
    });
  });
});
if (examples.length) {
  matchMedia('(min-width: 851px)').addEventListener('change', event => {
    if (event.matches && !document.querySelector('.example[open]')) examples[0].open = true;
  });
}
