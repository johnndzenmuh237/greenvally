/**
 * Public-site interactivity: scroll-reveal animations, animated stat
 * counters, and the testimonial slider. Pure vanilla JS, no dependencies.
 * Respects prefers-reduced-motion (counters jump straight to their final
 * value, reveal elements are simply visible, per the CSS media query).
 */

function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { items.forEach((el) => el.classList.add('is-visible')); return; }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el) => observer.observe(el));
}

function animateCount(el, target, duration = 1600) {
  const start = performance.now();
  const startVal = 0;
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) * (1 - progress); // ease-out
    const value = Math.floor(startVal + (target - startVal) * eased);
    el.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString();
  }
  requestAnimationFrame(tick);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = Number(entry.target.dataset.count);
      if (reduced) entry.target.textContent = target.toLocaleString();
      else animateCount(entry.target, target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counters.forEach((el) => observer.observe(el));
}

function initTestimonialSlider() {
  const root = document.querySelector('[data-testimonial-slider]');
  if (!root) return;
  const slides = Array.from(root.querySelectorAll('.testimonial-slide'));
  const dotsWrap = root.querySelector('.testimonial-dots');
  if (!slides.length) return;

  let current = 0;
  dotsWrap.innerHTML = slides.map((_, i) => `<button aria-label="Show testimonial ${i + 1}" data-dot="${i}"></button>`).join('');
  const dots = Array.from(dotsWrap.querySelectorAll('button'));

  function show(index) {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    current = index;
  }
  dots.forEach((d) => d.addEventListener('click', () => show(Number(d.dataset.dot))));
  show(0);

  let timer = setInterval(() => show((current + 1) % slides.length), 5500);
  root.addEventListener('mouseenter', () => clearInterval(timer));
  root.addEventListener('mouseleave', () => { timer = setInterval(() => show((current + 1) % slides.length), 5500); });
}

function initHeroWords() {
  // Only applies to plain-text elements — an element with nested markup
  // (e.g. a gradient-highlighted phrase) should hand-author its own
  // per-word <span> markup instead, since textContent would flatten it.
  document.querySelectorAll('[data-hero-words]').forEach((el) => {
    if (el.children.length) return;
    const text = el.textContent.trim();
    el.innerHTML = text.split(' ').map((w, i) => `<span class="word" style="animation-delay:${0.15 + i * 0.09}s">${w}</span>`).join(' ');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroWords();
  initScrollReveal();
  initCounters();
  initTestimonialSlider();
});
