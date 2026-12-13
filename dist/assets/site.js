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
