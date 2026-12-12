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

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
const reveals = [...document.querySelectorAll('.reveal')];

reveals.forEach((node, index) => {
  node.style.setProperty('--reveal-order', String(index % 4));
});

if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((node) => node.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.13, rootMargin: '0px 0px -7% 0px' });

  reveals.forEach((node) => observer.observe(node));
}

document.documentElement.classList.add('motion-ready');

const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
progressBar.setAttribute('aria-hidden', 'true');
document.body.prepend(progressBar);

const cursorGlow = document.createElement('div');
cursorGlow.className = 'cursor-glow';
cursorGlow.setAttribute('aria-hidden', 'true');
document.body.append(cursorGlow);

const depthNodes = [...document.querySelectorAll([
  '.hero-copy',
  '.portrait-shell',
  '.page-hero .container',
  '.section-head',
  '.belief',
  '.cta-panel',
  '.product-story',
  '.contact-layout'
].join(','))];

depthNodes.forEach((node, index) => {
  node.classList.add('motion-depth');
  node.style.setProperty('--depth-rate', String(0.025 + (index % 3) * 0.012));
});

const tiltNodes = [...document.querySelectorAll([
  '.portrait-frame',
  '.signal-card',
  '.skill-card',
  '.mission-card',
  '.product-visual',
  '.social-link',
  '.contact-panel'
].join(','))];

tiltNodes.forEach((node) => node.classList.add('motion-tilt'));

let frameRequested = false;

const renderScrollMotion = () => {
  frameRequested = false;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollTop / scrollRange));
  document.documentElement.style.setProperty('--scroll-progress', String(progress));
  document.body.classList.toggle('is-scrolled', scrollTop > 18);

  if (reducedMotion) return;

  depthNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    const distance = rect.top + rect.height / 2 - window.innerHeight / 2;
    const rate = Number(node.style.getPropertyValue('--depth-rate')) || 0.025;
    const offset = Math.max(-18, Math.min(18, -distance * rate));
    node.style.setProperty('--depth-y', `${offset.toFixed(2)}px`);
  });
};

const requestScrollFrame = () => {
  if (frameRequested) return;
  frameRequested = true;
  requestAnimationFrame(renderScrollMotion);
};

window.addEventListener('scroll', requestScrollFrame, { passive: true });
window.addEventListener('resize', requestScrollFrame);
renderScrollMotion();

if (!reducedMotion && !coarsePointer) {
  window.addEventListener('pointermove', (event) => {
    cursorGlow.style.setProperty('--cursor-x', `${event.clientX}px`);
    cursorGlow.style.setProperty('--cursor-y', `${event.clientY}px`);
    cursorGlow.classList.add('is-active');
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    cursorGlow.classList.remove('is-active');
  });

  tiltNodes.forEach((node) => {
    node.addEventListener('pointermove', (event) => {
      const bounds = node.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      node.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
      node.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`);
      node.style.setProperty('--shine-x', `${((x + 0.5) * 100).toFixed(1)}%`);
      node.style.setProperty('--shine-y', `${((y + 0.5) * 100).toFixed(1)}%`);
      node.classList.add('is-tilting');
    });

    node.addEventListener('pointerleave', () => {
      node.style.setProperty('--tilt-x', '0deg');
      node.style.setProperty('--tilt-y', '0deg');
      node.classList.remove('is-tilting');
    });
  });
}
