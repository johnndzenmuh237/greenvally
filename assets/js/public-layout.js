/**
 * Renders the shared site header (logo, nav, mobile drawer), the
 * announcement ticker, and the footer into every public page. One
 * source of truth for navigation — matches the requirement that every
 * page's navigation is wired identically and the mobile drawer works
 * everywhere, not just on the homepage.
 */
const NAV_LINKS = [
  { href: '/index.html', label: 'Home' },
  { href: '/about.html', label: 'About' },
  { href: '/admissions.html', label: 'Admissions' },
  { href: '/classes.html', label: 'Classes' },
  { href: '/teachers.html', label: 'Teachers' },
  { href: '/news.html', label: 'News' },
  { href: '/events.html', label: 'Events' },
  { href: '/contact.html', label: 'Contact' },
];

const TICKER_ITEMS = [
  '🎓 Online registration for the 2027/2028 academic year is now open',
  '📢 PTA meeting holds Saturday, 12th September at 10:00 AM in the main hall',
  '🏆 Green Valley wins Regional Inter-School Science Fair — congratulations to our students!',
  '💳 School fees can now be paid securely online via Mobile Money',
  '📅 First term begins Monday, 1st September 2026',
];

function headerHtml() {
  const current = location.pathname.split('/').pop() || 'index.html';
  const navItems = (linkClass) => NAV_LINKS.map((l) => `<a class="${linkClass}" href="${l.href}" ${l.href.endsWith(current) ? 'aria-current="page"' : ''}>${l.label}</a>`).join('');

  return `
    <header class="site-header">
      <div class="bar">
        <a href="/index.html" class="brand"><span class="mark">GV</span> Green Valley Academy</a>
        <nav class="site-nav" aria-label="Primary">${navItems('')}</nav>
        <div class="site-header-actions">
          <a href="/login.html" class="btn btn-outline btn-sm">Log In</a>
          <a href="/registration.html" class="btn btn-accent btn-sm">Register Now</a>
          <button class="drawer-toggle" id="siteDrawerToggle" aria-label="Open menu" aria-expanded="false"></button>
        </div>
      </div>
    </header>

    <div class="ticker-bar" role="marquee" aria-label="School announcements">
      <div class="ticker-track">
        ${[...TICKER_ITEMS, ...TICKER_ITEMS].map((t) => `<span class="ticker-item"><span class="dot">●</span>${t}</span>`).join('')}
      </div>
    </div>

    <div class="drawer-backdrop" id="siteDrawerBackdrop"></div>
    <div class="drawer" id="siteDrawer" aria-hidden="true">
      <button class="drawer-close" id="siteDrawerClose" aria-label="Close menu">&times;</button>
      <div class="brand" style="margin-top:14px;"><span class="mark">GV</span> Green Valley</div>
      <nav aria-label="Mobile">${navItems('')}
        <a href="/employee-application.html">Careers</a>
      </nav>
      <div style="display:flex;flex-direction:column;gap:10px;margin-top:22px;">
        <a href="/login.html" class="btn btn-outline btn-block">Log In</a>
        <a href="/registration.html" class="btn btn-accent btn-block">Register Now</a>
      </div>
    </div>
  `;
}

function footerHtml() {
  return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <div class="brand" style="color:#fff;margin-bottom:10px;"><span class="mark">GV</span> Green Valley Academy</div>
          <p style="color:rgba(255,255,255,.65);max-width:32ch;">A modern, bilingual school in Douala nurturing curious, confident learners from Nursery through Secondary.</p>
        </div>
        <div>
          <h4 style="color:#fff;">Explore</h4>
          <ul style="list-style:none;padding:0;">
            ${NAV_LINKS.map((l) => `<li style="margin-bottom:8px;"><a href="${l.href}">${l.label}</a></li>`).join('')}
          </ul>
        </div>
        <div>
          <h4 style="color:#fff;">Portals</h4>
          <ul style="list-style:none;padding:0;">
            <li style="margin-bottom:8px;"><a href="/login.html">Student / Parent Login</a></li>
            <li style="margin-bottom:8px;"><a href="/login.html">Staff Login</a></li>
            <li style="margin-bottom:8px;"><a href="/registration.html">Online Registration</a></li>
            <li style="margin-bottom:8px;"><a href="/employee-application.html">Careers / Employee Application</a></li>
          </ul>
        </div>
        <div>
          <h4 style="color:#fff;">Contact</h4>
          <p style="color:rgba(255,255,255,.65);">Bonamoussadi, Douala, Cameroon<br/>+237 6 70 00 00 00<br/>info@greenvalleyacademy.example</p>
        </div>
      </div>
      <div class="container" style="border-top:1px solid rgba(255,255,255,.1);margin-top:28px;padding-top:18px;color:rgba(255,255,255,.5);font-size:0.8rem;">
        © ${new Date().getFullYear()} Green Valley Bilingual Academy. All rights reserved.
      </div>
    </footer>
  `;
}

function wireDrawer() {
  const drawer = document.getElementById('siteDrawer');
  const backdrop = document.getElementById('siteDrawerBackdrop');
  const toggle = document.getElementById('siteDrawerToggle');
  const closeBtn = document.getElementById('siteDrawerClose');

  const open = () => { drawer.classList.add('is-open'); backdrop.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); toggle.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; };
  const close = () => { drawer.classList.remove('is-open'); backdrop.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); toggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };

  toggle.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
}

function mount() {
  const headerMount = document.getElementById('siteHeader');
  const footerMount = document.getElementById('siteFooter');
  if (headerMount) { headerMount.outerHTML = headerHtml(); wireDrawer(); }
  if (footerMount) { footerMount.outerHTML = footerHtml(); }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
