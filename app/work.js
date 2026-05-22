
'use strict';

window.addEventListener('load', () => {
  if (typeof gsap === 'undefined') {
    console.warn('GSAP not loaded — animations disabled.');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  initWorkPage();
});

function initWorkPage() {
  initWorkCursor();
  initWorkHeader();
  initWorkMenu();
  initTitleEntrance();
  initScrollAnimations();
  initVideoInteraction();
}

function initWorkCursor() {
  const cursor  = document.getElementById('cursor');
  if (!cursor || window.innerWidth <= 1024) return;

  const dot  = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');
  const brand = document.getElementById('workBrand');

  let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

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

  ScrollTrigger.create({
    trigger: brand,
    start: 'top 50%',
    end: 'bottom 50%',
    onEnter: ()  => cursor.classList.add('on-red'),
    onLeave: ()  => cursor.classList.remove('on-red'),
    onEnterBack: () => cursor.classList.add('on-red'),
    onLeaveBack: () => cursor.classList.remove('on-red'),
  });

  document.querySelectorAll('a, button, .work-video').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
  });

  document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));
}

function initWorkHeader() {
  const header = document.getElementById('workHeader');
  if (!header) return;

  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('is-hidden', y > lastY && y > 80);
    lastY = y;
  }, { passive: true });
}

function initWorkMenu() {
  const toggle = document.getElementById('workMenuToggle');
  const menu   = document.getElementById('workMenu');
  if (!toggle || !menu) return;

  let isOpen = false;

  const open = () => {
    isOpen = true;
    menu.hidden = false;
    menu.getBoundingClientRect(); 
    menu.removeAttribute('hidden');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.innerHTML = '<span class="menu__plus">×</span> CLOSE';
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span class="menu__plus">+</span> MENU';
    document.body.style.overflow = '';

    const onEnd = () => {
      if (!isOpen) menu.setAttribute('hidden', '');
      menu.removeEventListener('transitionend', onEnd);
    };
    menu.addEventListener('transitionend', onEnd);
    menu.setAttribute('hidden', '');
  };

  toggle.addEventListener('click', () => (isOpen ? close() : open()));
  menu.querySelectorAll('.work-menu__link').forEach((l) => l.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) close(); });
}

function initTitleEntrance() {
  const lines  = document.querySelectorAll('.title-line span');
  const credit = document.querySelector('.director-credit');
  const video  = document.querySelector('.work-hero__video-wrap');
  const over   = document.querySelector('.work-overview');

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from(lines, {
    yPercent: 110,
    duration: 1.4,
    stagger: 0.12,
    delay: 0.1,
  })

  .from(credit, {
    opacity: 0,
    y: 24,
    duration: 0.9,
    ease: 'power2.out',
  }, '-=0.7')

  .from(video, {
    opacity: 0,
    y: 50,
    scale: 0.96,
    duration: 1.1,
    ease: 'power3.out',
  }, '-=0.6')

  .from(over, {
    opacity: 0,
    y: 35,
    duration: 0.9,
    ease: 'power2.out',
  }, '-=0.5');
}

function initScrollAnimations() {
  const brand = document.getElementById('workBrand');

  gsap.from('.work-brand__wordmark', {
    scrollTrigger: {
      trigger: brand,
      start: 'top 80%',
    },
    yPercent: 40,
    opacity: 0,
    duration: 1.4,
    ease: 'power4.out',
  });

  gsap.from(['.work-brand__icon', '.work-brand__sub'], {
    scrollTrigger: {
      trigger: brand,
      start: 'top 75%',
    },
    opacity: 0,
    y: 20,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power2.out',
  });

  gsap.from('.work-brand__newsletter', {
    scrollTrigger: {
      trigger: '.work-brand__newsletter',
      start: 'top 88%',
    },
    opacity: 0,
    y: 30,
    duration: 0.9,
    ease: 'power2.out',
  });

  gsap.from('.work-brand__footer', {
    scrollTrigger: {
      trigger: '.work-brand__footer',
      start: 'top 95%',
    },
    opacity: 0,
    duration: 0.7,
    ease: 'power1.out',
  });
}

function initVideoInteraction() {
  const videoBox = document.getElementById('workVideo');
  if (!videoBox) return;

  const handleActivate = () => {

    const thumb = videoBox.querySelector('.work-video__thumb');
    const play  = videoBox.querySelector('.work-video__play');

    gsap.to(play, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
    gsap.to(thumb, {
      background: 'linear-gradient(160deg, #0a0505 0%, #1a0505 40%, #050505 100%)',
      duration: 0.4,
    });
  };

  videoBox.addEventListener('click', handleActivate);
  videoBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleActivate();
    }
  });
}
