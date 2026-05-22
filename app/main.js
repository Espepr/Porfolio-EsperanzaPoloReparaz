
'use strict';

window.addEventListener('load', () => {
  if (typeof gsap === 'undefined') {
    console.warn('GSAP not loaded — animations disabled.');
    document.body.classList.remove('is-loading');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  initApp();
});

async function initApp() {
  initPreloader();
  initCursor();
  initHeader();
  initMobileMenu();
  initHeroVideo();
  initScrollAnimations();
  await loadTrabajosDestacados();
  initDirectorsHover();
  initWorksHover();
  initStatCounters();
}

function initHeroVideo() {
  const heroVideo = document.querySelector('.hero__video');
  if (!heroVideo) return;

  heroVideo.playbackRate = 0.5;
}

function initPreloader() {
  const preloader  = document.getElementById('preloader');
  const counter    = document.getElementById('counter');
  const bar        = document.getElementById('progressBar');

  if (!preloader) return;

  let count = 0;
  const totalMs = 2200;
  const stepMs  = totalMs / 100;

  const tick = setInterval(() => {
    count = Math.min(count + 1, 100);
    counter.textContent = count;
    bar.style.width = `${count}%`;

    if (count >= 100) {
      clearInterval(tick);
      revealSite();
    }
  }, stepMs);

  function revealSite() {
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.style.display = 'none';
        document.body.classList.remove('is-loading');
        initHeroEntrance();
      },
    });

    tl.to('.preloader__inner', { opacity: 0, duration: 0.3, ease: 'power2.out' })
      .to('.preloader__brand', { opacity: 1, duration: 0.5, ease: 'power2.out' }, '<')
      .to('.preloader__brand', { opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.4')
      .to(preloader, {
        yPercent: -100,
        duration: 1.1,
        ease: 'power4.inOut',
      }, '-=0.2');
  }
}

function initHeroEntrance() {
  const inners   = document.querySelectorAll('.headline__inner');
  const eyebrow  = document.querySelector('.hero__eyebrow');
  const meta     = document.querySelector('.hero__meta');
  const scroll   = document.querySelector('.hero__scroll');
  const ticker   = document.querySelector('.hero__ticker');

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from(inners, {
    yPercent: 110,
    duration: 1.3,
    stagger: 0.1,
  })
  .from([eyebrow, meta], {
    opacity: 0,
    y: 22,
    duration: 0.9,
    stagger: 0.1,
    ease: 'power2.out',
  }, '-=0.7')
  .from([scroll, ticker], {
    opacity: 0,
    y: 16,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power2.out',
  }, '-=0.5');
}

function initCursor() {
  const cursor = document.getElementById('cursor');
  if (!cursor || window.innerWidth <= 1024) return;

  const dot  = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');

  let ringX = 0;
  let ringY = 0;
  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.set(dot, { x: mouseX, y: mouseY });
  });

  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    gsap.set(ring, { x: ringX, y: ringY });
    requestAnimationFrame(animateRing);
  };
  animateRing();

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, .work-card, .director__link')) {
      cursor.classList.add('is-hovering');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, .work-card, .director__link')) {
      cursor.classList.remove('is-hovering');
    }
  });

  document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));
}

function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastY = window.scrollY;
  const threshold = 8;

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const delta = y - lastY;

      if (y <= threshold) {
        header.classList.remove('is-hidden');
      } else if (delta > 0) {
        header.classList.add('is-hidden');
      } else if (delta < 0) {
        header.classList.remove('is-hidden');
      }

      lastY = y;
    },
    { passive: true }
  );
}

function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu   = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  let isOpen = false;

  const open = () => {
    isOpen = true;
    menu.hidden = false;
    menu.getBoundingClientRect();
    menu.removeAttribute('hidden');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    const onEnd = () => {
      if (!isOpen) menu.setAttribute('hidden', '');
      menu.removeEventListener('transitionend', onEnd);
    };
    menu.addEventListener('transitionend', onEnd);
    menu.setAttribute('hidden', '');
  };

  toggle.addEventListener('click', () => (isOpen ? close() : open()));
  menu.querySelectorAll('.mobile-nav__link').forEach((link) =>
    link.addEventListener('click', close)
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) close();
  });
}

function initScrollAnimations() {
  gsap.from('.work-card', {
    scrollTrigger: {
      trigger: '#works .works__grid',
      start: 'top 82%',
    },
    opacity: 0,
    y: 60,
    duration: 0.9,
    stagger: 0.08,
    ease: 'power3.out',
  });

  splitReveal('.manifesto__quote', {
    scrollTrigger: {
      trigger: '#manifesto',
      start: 'top 75%',
    },
  });

  gsap.from('.stat', {
    scrollTrigger: {
      trigger: '.manifesto__stats',
      start: 'top 88%',
    },
    opacity: 0,
    y: 30,
    duration: 0.7,
    stagger: 0.15,
    ease: 'power2.out',
  });

  splitReveal('.about__headline', {
    scrollTrigger: {
      trigger: '#about',
      start: 'top 78%',
    },
  });

  gsap.from('.about__text', {
    scrollTrigger: {
      trigger: '.about__text',
      start: 'top 85%',
    },
    opacity: 0,
    y: 20,
    duration: 0.8,
    ease: 'power2.out',
  });

  gsap.from('.footer__wordmark', {
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 80%',
    },
    opacity: 0,
    y: 80,
    duration: 1.3,
    ease: 'power3.out',
  });

  gsap.from('.footer__email', {
    scrollTrigger: {
      trigger: '.footer__contact',
      start: 'top 88%',
    },
    opacity: 0,
    y: 30,
    duration: 0.9,
    ease: 'power2.out',
  });
}

function splitReveal(selector, gsapVars) {
  const el = document.querySelector(selector);
  if (!el) return;

  gsap.from(el, {
    opacity: 0,
    y: 45,
    duration: 1.1,
    ease: 'power3.out',
    ...gsapVars,
  });
}

const FALLBACK_DESTACADOS = [
  { index: '01', name: 'BandCamp',            discipline: 'Plataforma musical',      year: '2026', href: 'trabajos/trabajosDestacados.html', video: 'assets/videos/1.mp4' },
  { index: '02', name: 'Rakuten TV',           discipline: 'Plataforma de Streaming', year: '2026', href: '#',                           video: 'assets/videos/2.mp4' },
  { index: '03', name: 'Disociar',             discipline: 'Proyecto Editorial',       year: '2026', href: '#',                           video: 'assets/videos/3.mp4' },
  { index: '04', name: 'Crisis existenciales', discipline: 'Fanzine',                 year: '2025', href: '#',                           video: 'assets/videos/4.mp4' },
  { index: '05', name: 'Octopus',              discipline: 'Fotografía',              year: '2025', href: '#',                           video: 'assets/videos/5.mp4' },
];

async function loadTrabajosDestacados() {
  const list = document.querySelector('.directors__list');
  if (!list) return;

  let items;
  try {
    const res = await fetch('data/trabajos-destacados.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = await res.json();
  } catch {
    items = FALLBACK_DESTACADOS;
  }

  list.innerHTML = items.map((item) => `
    <li class="director" role="listitem">
      <a href="${item.href}"
         class="director__link"
         aria-label="${item.name} — ${item.discipline}"
         data-video="${item.video}">
        <span class="director__index">${item.index}</span>
        <span class="director__name">${item.name}</span>
        <span class="director__discipline">${item.discipline}</span>
        <span class="director__arrow" aria-hidden="true">${item.year}</span>
      </a>
    </li>
  `).join('');

  gsap.from('.director', {
    scrollTrigger: {
      trigger: '.directors__list',
      start: 'top 78%',
    },
    opacity: 0,
    x: -50,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power2.out',
  });
}

function initDirectorsHover() {
  const preview   = document.getElementById('directorPreview');
  const directors = document.querySelectorAll('.director__link');

  if (!preview || !directors.length) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const colors = ['#1a1a1a', '#141414', '#0d0d0d', '#181818', '#111'];
  const inner  = preview.querySelector('.director-preview__inner');
  const media  = preview.querySelector('.director-preview__media');

  directors.forEach((link, i) => {
    link.addEventListener('pointerenter', () => {
      inner.style.background = `linear-gradient(145deg, ${colors[i % colors.length]} 0%, #222 100%)`;

      const videoSrc = link.dataset.video;
      if (media && videoSrc) {
        if (media.src !== new URL(videoSrc, window.location.href).href) {
          media.src = videoSrc;
        }
        media.currentTime = 0;
        media.play().catch(() => {});
        preview.classList.add('has-media');
      } else if (media) {
        media.pause();
        media.removeAttribute('src');
        media.load();
        preview.classList.remove('has-media');
      }

      preview.setAttribute('aria-hidden', 'false');
      preview.classList.add('is-visible');
    });

    link.addEventListener('pointerleave', () => {
      if (media) {
        media.pause();
        media.currentTime = 0;
      }
      preview.classList.remove('is-visible');
      preview.classList.remove('has-media');
      preview.setAttribute('aria-hidden', 'true');
    });
  });

  let previewX = 0, previewY = 0, mouseX = 0, mouseY = 0;

  document.addEventListener('pointermove', (e) => {
    mouseX = e.clientX + 28;
    mouseY = e.clientY - preview.offsetHeight / 2;
  });

  const followMouse = () => {
    previewX += (mouseX - previewX) * 0.1;
    previewY += (mouseY - previewY) * 0.1;
    gsap.set(preview, { x: previewX, y: previewY });
    requestAnimationFrame(followMouse);
  };
  followMouse();
}

function initWorksHover() {
  const preview = document.getElementById('workPreview');
  const cards   = document.querySelectorAll('.work-card[data-video]');

  if (!preview || !cards.length) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const inner = preview.querySelector('.director-preview__inner');
  const media = preview.querySelector('.director-preview__media');

  const colors = ['#1a1a1a', '#141414', '#0d0d0d', '#181818', '#111', '#0f0f0f'];

  cards.forEach((card, i) => {
    card.addEventListener('pointerenter', () => {
      inner.style.background = `linear-gradient(145deg, ${colors[i % colors.length]} 0%, #222 100%)`;

      const videoSrc = card.dataset.video;
      if (media && videoSrc) {
        if (media.src !== new URL(videoSrc, window.location.href).href) {
          media.src = videoSrc;
        }
        media.currentTime = 0;
        media.play().catch(() => {});
        preview.classList.add('has-media');
      }

      preview.setAttribute('aria-hidden', 'false');
      preview.classList.add('is-visible');
    });

    card.addEventListener('pointerleave', () => {
      if (media) {
        media.pause();
        media.currentTime = 0;
      }
      preview.classList.remove('is-visible');
      preview.classList.remove('has-media');
      preview.setAttribute('aria-hidden', 'true');
    });
  });

  let previewX = 0, previewY = 0, mouseX = 0, mouseY = 0;

  document.addEventListener('pointermove', (e) => {
    mouseX = e.clientX + 28;
    mouseY = e.clientY - preview.offsetHeight / 2;
  });

  const followMouse = () => {
    previewX += (mouseX - previewX) * 0.1;
    previewY += (mouseY - previewY) * 0.1;
    gsap.set(preview, { x: previewX, y: previewY });
    requestAnimationFrame(followMouse);
  };
  followMouse();
}

function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat__number[data-target]');

  statNumbers.forEach((el) => {
    const target = parseInt(el.dataset.target, 10);

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(
          { val: 0 },
          {
            val: target,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = Math.round(this.targets()[0].val);
            },
          }
        );
      },
    });
  });
}
