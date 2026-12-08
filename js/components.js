import { getLang, setLang, applyTranslations } from './i18n.js';

export function mountChrome(activePage) {
  const headerMount = document.getElementById('site-header');
  const footerMount = document.getElementById('site-footer');

  const navItems = [
    { href: 'cercetare.html', key: 'nav.research', id: 'cercetare' },
    { href: 'echipa.html', key: 'nav.team', id: 'echipa' },
    { href: 'publicatii.html', key: 'nav.publications', id: 'publicatii' },
    { href: 'granturi.html', key: 'nav.grants', id: 'granturi' },
    { href: 'noutati.html', key: 'nav.news', id: 'noutati' }
  ];

  if (headerMount) {
    headerMount.className = 'site-header';
    headerMount.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="site-logo" aria-label="SOCPERS Lab Home">
          <img src="assets/img/socpers-logo.svg?v=3" alt="SOCPERS Research Lab">
        </a>

        <nav class="nav-desktop" aria-label="Main navigation">
          <ul class="nav-links">
            ${navItems.map(item => `
              <li><a href="${item.href}" class="${activePage === item.id ? 'active' : ''}" data-i18n="${item.key}"></a></li>
            `).join('')}
          </ul>
          <div class="header-actions">
            <a href="implica-te.html" class="btn btn-primary btn-sm" data-i18n="nav.join"></a>
            <div class="lang-toggle" role="group" aria-label="Language switcher">
              <button type="button" class="lang-btn" data-lang="ro">RO</button>
              <button type="button" class="lang-btn" data-lang="en">EN</button>
            </div>
          </div>
        </nav>

        <button type="button" class="menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Menu">
          ☰
        </button>
      </div>

      <div class="mobile-drawer" id="mobile-drawer">
        <ul>
          ${navItems.map(item => `
            <li><a href="${item.href}" class="${activePage === item.id ? 'active' : ''}" data-i18n="${item.key}"></a></li>
          `).join('')}
          <li><a href="implica-te.html" data-i18n="nav.join"></a></li>
        </ul>
        <div class="lang-toggle" role="group" aria-label="Language switcher mobile">
          <button type="button" class="lang-btn" data-lang="ro">RO</button>
          <button type="button" class="lang-btn" data-lang="en">EN</button>
        </div>
      </div>
    `;

    const menuBtn = headerMount.querySelector('#mobile-menu-btn');
    const drawer = headerMount.querySelector('#mobile-drawer');
    menuBtn?.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    headerMount.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
    });
  }

  if (footerMount) {
    footerMount.className = 'site-footer';
    footerMount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="footer-logo" aria-label="SOCPERS Lab Home">
              <img src="assets/img/socpers-logo-light.svg?v=3" alt="SOCPERS Research Lab">
            </a>
            <address class="footer-address">
              <strong data-i18n="footer.faculty"></strong><br>
              <span data-i18n="footer.university"></span><br>
              <span data-i18n="footer.address"></span><br>
              <a href="mailto:ion.ionascu@e-uvt.ro">ion.ionascu@e-uvt.ro</a>
            </address>
          </div>

          <div>
            <h3 class="footer-heading" data-i18n="footer.quickLinks"></h3>
            <ul class="footer-links">
              <li><a href="index.html" data-i18n="footer.home"></a></li>
              <li><a href="cercetare.html" data-i18n="nav.research"></a></li>
              <li><a href="echipa.html" data-i18n="nav.team"></a></li>
              <li><a href="publicatii.html" data-i18n="nav.publications"></a></li>
              <li><a href="granturi.html" data-i18n="nav.grants"></a></li>
              <li><a href="noutati.html" data-i18n="nav.news"></a></li>
              <li><a href="implica-te.html" data-i18n="nav.join"></a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading" data-i18n="footer.resources"></h3>
            <ul class="footer-links">
              <li><a href="https://fpse.uvt.ro/" target="_blank" rel="noopener noreferrer">FPSE – UVT</a></li>
              <li><a href="https://uvt.ro/" target="_blank" rel="noopener noreferrer">Universitatea de Vest din Timișoara</a></li>
              <li><a href="https://implicit.harvard.edu/implicit/romania/" target="_blank" rel="noopener noreferrer">Project Implicit (România)</a></li>
              <li><a href="https://spsp.org/" target="_blank" rel="noopener noreferrer">SPSP – Society for Personality &amp; Social Psychology</a></li>
              <li><a href="https://www.eapp.org/" target="_blank" rel="noopener noreferrer">EAPP – European Association of Personality Psychology</a></li>
              <li><a href="https://osf.io/" target="_blank" rel="noopener noreferrer">Open Science Framework (OSF)</a></li>
            </ul>
          </div>
        </div>

        <hr class="footer-divider">
        <div class="footer-bottom">
          <span data-i18n="footer.copyright"></span>
          <span data-i18n="footer.openScience"></span>
        </div>
      </div>
    `;
  }

  document.documentElement.lang = getLang();
  applyTranslations(getLang());
}
