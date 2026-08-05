/* ============================================
   BlazeWatch — Fire & Emergency Response
   JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => setTimeout(() => preloader.classList.add('hidden'), 600));
  setTimeout(() => preloader.classList.add('hidden'), 2200);

  /* ---------- Alert bar ---------- */
  const alertBar = document.getElementById('alertBar');
  const navbar = document.getElementById('navbar');

  if (localStorage.getItem('bw.alertClosed') === 'true') {
    alertBar.style.display = 'none';
    navbar.classList.add('alert-hidden');
  }
  window.closeAlert = function () {
    alertBar.style.display = 'none';
    navbar.classList.add('alert-hidden');
    localStorage.setItem('bw.alertClosed', 'true');
  };

  /* ---------- Mobile nav ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navOverlay = document.createElement('div');
  navOverlay.className = 'nav-overlay';
  document.body.appendChild(navOverlay);

  function toggleNav() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  }
  hamburger.addEventListener('click', toggleNav);
  navOverlay.addEventListener('click', toggleNav);
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { if (navLinks.classList.contains('open')) toggleNav(); });
  });

  /* ---------- Scroll effects: navbar bg, back-to-top, active link ---------- */
  const backToTop = document.getElementById('backToTop');
  const sections = document.querySelectorAll('section[id], .hero[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  function handleScroll() {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 40);
    backToTop.classList.toggle('show', y > 500);

    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 140;
      if (y >= top) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Hero slider ---------- */
  const slides = document.querySelectorAll('.slide');
  if (slides.length) {
    let i = 0;
    setInterval(() => {
      slides[i].classList.remove('active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('active');
    }, 5000);
  }

  /* ---------- Stat counters (animate once in view) ---------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10) || 0;
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(progress * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(tick);
      statObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  statNumbers.forEach(el => statObserver.observe(el));

  /* ---------- Gallery filter ---------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      galleryItems.forEach(item => {
        item.style.display = (cat === 'all' || item.dataset.category === cat) ? '' : 'none';
      });
    });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  document.querySelectorAll('.gallery-expand, .gallery-item img').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const item = el.closest('.gallery-item');
      const img = item.querySelector('img');
      const title = item.querySelector('h4');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = title ? title.textContent : '';
      lightbox.classList.add('open');
    });
  });
  document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('open'); });

  /* ---------- Toast notifications ---------- */
  const toastContainer = document.getElementById('toastContainer');
  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'success' ? ' success' : '');
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  /* ---------- Contact form: validation + localStorage ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const required = contactForm.querySelectorAll('[required]');
      let valid = true;
      required.forEach(field => {
        const filled = field.type === 'checkbox' ? field.checked : field.value.trim();
        field.style.borderColor = filled ? '' : 'var(--ember)';
        if (!filled) valid = false;
      });

      const email = document.getElementById('email');
      if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.style.borderColor = 'var(--ember)';
        valid = false;
      }

      if (!valid) {
        showToast('Please fill in all required fields correctly.');
        return;
      }

      const data = Object.fromEntries(new FormData(contactForm).entries());
      data.submittedAt = new Date().toISOString();
      try {
        const all = JSON.parse(localStorage.getItem('bw.messages')) || [];
        all.unshift(data);
        localStorage.setItem('bw.messages', JSON.stringify(all.slice(0, 20)));
      } catch (err) { /* storage unavailable, ignore */ }

      showToast('Report submitted. Our team will follow up shortly.', 'success');
      contactForm.reset();
    });
  }

});
