/* ─── THEME ──────────────────────────────────────────────────── */
const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

function getThemeIcon(dark) {
  return dark
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

function setTheme(dark) {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  if (themeBtn) themeBtn.innerHTML = getThemeIcon(dark);
}

(function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(saved ? saved === 'dark' : prefersDark);
})();

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    setTheme(root.getAttribute('data-theme') !== 'dark');
  });
}

/* ─── NAVBAR SCROLL SHADOW ───────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ─── MOBILE NAV ─────────────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─── ACTIVE NAV LINK ────────────────────────────────────────── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a, .mobile-nav a');

function updateActiveLink() {
  let current = '';
  const offset = window.innerHeight * 0.35;
  sections.forEach(sec => {
    if (window.scrollY + offset >= sec.offsetTop) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}
window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

/* ─── READING PROGRESS BAR ───────────────────────────────────── */
const progressBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  if (!progressBar) return;
  const doc = document.documentElement;
  progressBar.style.width =
    `${Math.min((doc.scrollTop / (doc.scrollHeight - doc.clientHeight)) * 100, 100)}%`;
}, { passive: true });

/* ─── BACK TO TOP ────────────────────────────────────────────── */
const backTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  if (backTop) backTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });
if (backTop) {
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ─── SCROLL FADE ANIMATIONS ─────────────────────────────────── */
const fadeEls = document.querySelectorAll('.fade-in');
const ioOptions = { threshold: 0.08, rootMargin: '0px 0px -40px 0px' };
const io = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, ioOptions);
fadeEls.forEach((el, i) => {
  el.style.transitionDelay = `${(i % 5) * 55}ms`;
  io.observe(el);
});

/* ─── GENERIC FILTER FACTORY ─────────────────────────────────── */
function initFilters(filterGroupId, gridId, itemSelector, dataAttr) {
  const filterGroup = document.getElementById(filterGroupId);
  const grid        = document.getElementById(gridId);
  if (!filterGroup || !grid) return;

  const buttons = filterGroup.querySelectorAll('.pub-filter');
  const items   = grid.querySelectorAll(itemSelector);

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = (btn.dataset.filter || btn.textContent.trim()).toLowerCase();

      items.forEach(item => {
        const val  = (item.dataset[dataAttr] || item.dataset.type || '').toLowerCase();
        const show = filter === 'all'
          || val === filter
          || (filter === 'under review' && val === 'review');

        // Animate hide/show smoothly
        if (show) {
          item.style.display = '';
          requestAnimationFrame(() => { item.style.opacity = '1'; item.style.transform = ''; });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'translateY(8px)';
          setTimeout(() => { if (item.style.opacity === '0') item.style.display = 'none'; }, 200);
        }
      });
    });
  });
}

/* Publications filter */
initFilters('pub-filters-group', 'pub-list-group', '.pub-item', 'type');

/* Fallback: old selector approach for publications (no scoped IDs) */
(function() {
  const pubFiltersEl = document.querySelector('#publications .pub-filters');
  const pubList      = document.querySelector('#publications .pub-list');
  if (!pubFiltersEl || !pubList) return;
  const btns  = pubFiltersEl.querySelectorAll('.pub-filter');
  const items = pubList.querySelectorAll('.pub-item');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = (btn.dataset.filter || btn.textContent.trim()).toLowerCase();
      items.forEach(item => {
        const val  = (item.dataset.type || '').toLowerCase();
        const show = filter === 'all' || val === filter || (filter === 'under review' && val === 'review');
        item.style.display = show ? '' : 'none';
      });
    });
  });
})();

/* Research filter */
(function() {
  const resFilters = document.getElementById('research-filters');
  const resGrid    = document.getElementById('research-grid');
  if (!resFilters || !resGrid) return;
  const btns  = resFilters.querySelectorAll('.pub-filter');
  const items = resGrid.querySelectorAll('.card');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = (btn.dataset.filter || btn.textContent.trim()).toLowerCase();
      items.forEach(item => {
        const status = (item.dataset.status || '').toLowerCase();
        const show   = filter === 'all' || status === filter;
        item.style.transition = 'opacity .2s ease, transform .2s ease';
        if (show) {
          item.style.display = '';
          requestAnimationFrame(() => { item.style.opacity = '1'; item.style.transform = 'translateY(0)'; });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'translateY(8px)';
          setTimeout(() => { if (item.style.opacity === '0') item.style.display = 'none'; }, 220);
        }
      });
    });
  });
})();

/* Projects filter */
(function() {
  const projFilters = document.getElementById('projects-filters');
  const projGrid    = document.getElementById('projects-grid');
  if (!projFilters || !projGrid) return;
  const btns  = projFilters.querySelectorAll('.pub-filter');
  const items = projGrid.querySelectorAll('.card');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = (btn.dataset.filter || btn.textContent.trim()).toLowerCase();
      items.forEach(item => {
        const status = (item.dataset.status || '').toLowerCase();
        const show   = filter === 'all' || status === filter;
        item.style.transition = 'opacity .2s ease, transform .2s ease';
        if (show) {
          item.style.display = '';
          requestAnimationFrame(() => { item.style.opacity = '1'; item.style.transform = 'translateY(0)'; });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'translateY(8px)';
          setTimeout(() => { if (item.style.opacity === '0') item.style.display = 'none'; }, 220);
        }
      });
    });
  });
})();

/* ─── SMOOTH ANCHOR SCROLL ───────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 80,
        behavior: 'smooth'
      });
    }
  });
});

/* ─── CONTACT FORM (Web3Forms — sends real email, no backend needed) ─── */
/*
 * HOW TO SET UP (takes 2 minutes):
 *  1. Go to https://web3forms.com
 *  2. Enter YOUR email address → click "Create Access Key"
 *  3. Copy the key and paste it below replacing YOUR_ACCESS_KEY_HERE
 *  That's it. Messages will arrive in your inbox instantly.
 */
const WEB3_ACCESS_KEY = '885026ba-0641-4450-b184-c2ca7b53b3fd'; // ← paste your key here

const contactForm = document.getElementById('contact-form');
const cfSubmit    = document.getElementById('cf-submit');
const cfStatus    = document.getElementById('cf-status');

function showStatus(type, msg) {
  if (!cfStatus) return;
  cfStatus.className = `form-status ${type}`;
  cfStatus.textContent = msg;
  if (type === 'success') {
    setTimeout(() => { cfStatus.className = 'form-status'; cfStatus.textContent = ''; }, 6000);
  }
}

function setSubmitState(loading) {
  if (!cfSubmit) return;
  cfSubmit.disabled = loading;
  cfSubmit.innerHTML = loading
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin .8s linear infinite"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg> Sending…`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send Message`;
}

if (contactForm) {
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const name    = document.getElementById('cf-name')?.value.trim()    || '';
    const email   = document.getElementById('cf-email')?.value.trim()   || '';
    const subject = document.getElementById('cf-subject')?.value.trim() || '';
    const message = document.getElementById('cf-message')?.value.trim() || '';

    // Client-side validation
    if (!name)    { showStatus('error', 'Please enter your name.'); return; }
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showStatus('error', 'Please enter a valid email address.'); return; }
    if (!subject) { showStatus('error', 'Please enter a subject.'); return; }
    if (!message) { showStatus('error', 'Please enter a message.'); return; }

    // Check key is configured
    if (WEB3_ACCESS_KEY === '885026ba-0641-4450-b184-c2ca7b53b3fd') {
      // Fallback to mailto if key not yet set
      const body   = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailto = `mailto:yourname@university.edu.bd?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      showStatus('success', '✓ Your email client has opened. Please click Send there to deliver your message.');
      return;
    }

    setSubmitState(true);
    showStatus('', '');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3_ACCESS_KEY,
          name,
          email,
          subject,
          message,
          botcheck: '',        // honeypot — leave empty
        }),
      });

      const data = await res.json();

      if (data.success) {
        showStatus('success', '✓ Message sent! I will get back to you as soon as possible.');
        contactForm.reset();
      } else {
        showStatus('error', data.message || 'Something went wrong. Please try emailing me directly.');
      }
    } catch (err) {
      showStatus('error', 'Network error. Please check your connection and try again, or email me directly.');
    } finally {
      setSubmitState(false);
    }
  });
}

/* Spinner keyframe (injected inline so no extra CSS file needed) */
const spinStyle = document.createElement('style');
spinStyle.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(spinStyle);
