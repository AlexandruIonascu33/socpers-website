import { getLang, t } from './i18n.js';
import { mountChrome } from './components.js';

const CAT_LABELS = {
  ec: { ro: 'Condiționare evaluativă', en: 'Evaluative Conditioning' },
  implicit: { ro: 'Măsurători implicite', en: 'Implicit Measures' },
  interventions: { ro: 'Intervenții & Sănătate', en: 'Interventions & Health' },
  decision: { ro: 'Decizie & Muncă', en: 'Decision & Work' }
};

const TAG_LABELS = {
  recruitment: { ro: 'Recrutare', en: 'Recruitment', cls: 'badge-coral' },
  event: { ro: 'Eveniment', en: 'Event', cls: 'badge-lavender' },
  grant: { ro: 'Grant', en: 'Grant', cls: 'badge-gold' },
  publication: { ro: 'Publicație', en: 'Publication', cls: '' }
};

async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function formatApa(pub) {
  const doiPart = pub.doi ? ` https://doi.org/${pub.doi}` : '';
  return `${pub.authors} (${pub.year}). ${pub.title}. ${pub.journal}.${doiPart}`;
}

function renderPubCard(pub, lang) {
  const cat = CAT_LABELS[pub.category]?.[lang] || pub.category;
  const studyType = pub.studyType?.[lang] || '';
  const summary = pub.summary?.[lang] || '';
  const tagsHtml = Array.isArray(pub.tags) && pub.tags.length
    ? `<div class="pub-tags">${pub.tags.map(tg => `<span class="pub-tag">${tg}</span>`).join('')}</div>`
    : '';
  const apa = formatApa(pub).replace(/"/g, '&quot;');
  const copyLabel = lang === 'ro' ? 'Copiază APA' : 'Copy APA';

  return `
    <article class="pub-card">
      <div>
        <div class="pub-meta">
          <span class="badge">${pub.year}</span>
          <span class="badge badge-lavender">${cat}</span>
          ${studyType ? `<span class="badge">${studyType}</span>` : ''}
          ${pub.featured ? `<span class="badge badge-coral">${lang === 'ro' ? 'Reprezentativă' : 'Featured'}</span>` : ''}
        </div>
        <h3 class="pub-title">${pub.title}</h3>
        <p class="pub-authors">${pub.authors}</p>
        <p class="pub-journal">${pub.journal}</p>
        ${summary ? `<p class="pub-summary">${summary}</p>` : ''}
        ${tagsHtml}
      </div>
      <div class="pub-actions">
        ${pub.doi ? `<a class="pub-doi" href="https://doi.org/${pub.doi}" target="_blank" rel="noopener noreferrer">DOI ↗</a>` : ''}
        <button type="button" class="btn-copy-apa" data-apa="${apa}">${copyLabel}</button>
      </div>
    </article>
  `;
}

function bindApaCopyButtons(container) {
  if (!container) return;
  container.querySelectorAll('.btn-copy-apa').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-apa') || '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback if clipboard API is unavailable
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const prev = btn.textContent;
      btn.textContent = getLang() === 'ro' ? 'Copiat ✓' : 'Copied ✓';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1800);
    });
  });
}

function renderNewsCard(item, lang) {
  const tagInfo = TAG_LABELS[item.tag] || { ro: item.tag, en: item.tag, cls: '' };
  const isHighlight = item.tag === 'recruitment';
  const isExternal = item.ctaHref && (item.ctaHref.startsWith('http') || item.ctaHref.startsWith('mailto:'));
  return `
    <article class="news-card ${isHighlight ? 'news-card-highlight' : ''}">
      <div>
        <div class="pub-meta" style="justify-content:space-between;margin-bottom:0.85rem;">
          <span class="badge ${tagInfo.cls}">${tagInfo[lang]}</span>
          <span class="news-date">${item.date}</span>
        </div>
        <h3>${item.title[lang]}</h3>
        <p>${item.summary[lang]}</p>
      </div>
      ${item.ctaHref ? `
        <div style="margin-top:1rem;">
          <a href="${item.ctaHref}" class="link-arrow" ${isExternal && item.ctaHref.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            ${item.ctaLabel[lang]} →
          </a>
        </div>
      ` : ''}
    </article>
  `;
}

async function initHome() {
  const [pubs, news] = await Promise.all([
    fetchJson('data/publications.json'),
    fetchJson('data/news.json')
  ]);

  const render = (lang) => {
    const pubsEl = document.getElementById('home-featured-pubs');
    if (pubsEl) {
      pubsEl.innerHTML = pubs.articles.filter(a => a.featured).slice(0, 4).map(a => renderPubCard(a, lang)).join('');
      bindApaCopyButtons(pubsEl);
    }
    const newsEl = document.getElementById('home-latest-news');
    if (newsEl) {
      newsEl.innerHTML = news.filter(n => !n.archive).slice(0, 3).map(n => renderNewsCard(n, lang)).join('');
    }
  };

  render(getLang());
  window.addEventListener('socpers:langchange', (e) => render(e.detail.lang));
}

async function initTeam() {
  const data = await fetchJson('data/team.json');

  const renderPersonCard = (p, lang) => {
    const linksHtml = p.links ? `
      <div class="team-links">
        ${p.links.scholar ? `<a class="chip-link" href="${p.links.scholar}" target="_blank" rel="noopener noreferrer">Google Scholar</a>` : ''}
        ${p.links.orcid ? `<a class="chip-link" href="${p.links.orcid}" target="_blank" rel="noopener noreferrer">ORCID</a>` : ''}
        ${p.links.uvt ? `<a class="chip-link" href="${p.links.uvt}" target="_blank" rel="noopener noreferrer">Profil UVT</a>` : ''}
      </div>
    ` : '';
    return `
      <article class="team-card">
        <div class="team-photo-wrap">
          <img src="${p.photo}${p.photo.includes('?') ? '&' : '?'}v=4" alt="${p.name}" loading="lazy">
        </div>
        <div class="team-body">
          <span class="team-role">${p.role[lang]}</span>
          <h3 class="team-name">${p.name}</h3>
          ${p.email ? `<a class="team-email" href="mailto:${p.email}">${p.email}</a>` : ''}
          <p class="team-bio">${p.bio[lang]}</p>
          ${linksHtml}
        </div>
      </article>
    `;
  };

  const render = (lang) => {
    const coordsEl = document.getElementById('team-coordinators');
    const postdocsEl = document.getElementById('team-postdocs');
    const phdsEl = document.getElementById('team-phds');
    const mastersEl = document.getElementById('team-masters');
    const collabEl = document.getElementById('team-collaborators');
    const alumniEl = document.getElementById('team-alumni');

    if (coordsEl) coordsEl.innerHTML = (data.coordinators || []).map(p => renderPersonCard(p, lang)).join('');
    if (postdocsEl) postdocsEl.innerHTML = (data.postdocs || []).map(p => renderPersonCard(p, lang)).join('');
    if (phdsEl) phdsEl.innerHTML = (data.phds || []).map(p => renderPersonCard(p, lang)).join('');
    if (mastersEl) mastersEl.innerHTML = (data.masters || []).map(p => renderPersonCard(p, lang)).join('');
    if (collabEl) {
      collabEl.innerHTML = data.collaborators.map(c => `
        <article class="collab-card">
          <h4>${c.url ? `<a href="${c.url}" target="_blank" rel="noopener noreferrer" class="link-arrow" style="border-bottom-width:1.5px;">${c.name}</a>` : c.name}</h4>
          <p>${c.institution}</p>
        </article>
      `).join('');
    }
    if (alumniEl) {
      alumniEl.innerHTML = data.alumni.map(a => `
        <article class="collab-card">
          <h4>${a.name}</h4>
          <p>${a.note[lang]}</p>
        </article>
      `).join('');
    }
  };

  render(getLang());
  window.addEventListener('socpers:langchange', (e) => render(e.detail.lang));
}

async function initPublications() {
  const data = await fetchJson('data/publications.json');
  let activeFilter = 'all';
  let query = '';
  const PAGE_SIZE = 8;
  let visibleCount = PAGE_SIZE;

  const listEl = document.getElementById('pubs-list');
  const moreWrapEl = document.getElementById('pubs-more-wrap');
  const booksEl = document.getElementById('books-list');
  const searchEl = document.getElementById('pub-search');
  const filterBtns = document.querySelectorAll('[data-pub-filter]');

  const render = (lang) => {
    const q = query.trim().toLowerCase();
    const filtered = data.articles.filter((a) => {
      const matchFilter = activeFilter === 'all'
        ? true
        : activeFilter === 'featured'
          ? a.featured
          : a.category === activeFilter;
      const matchQuery = !q || `${a.title} ${a.authors} ${a.journal} ${a.year}`.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });

    const shown = filtered.slice(0, visibleCount);
    if (listEl) {
      listEl.innerHTML = shown.length
        ? shown.map(a => renderPubCard(a, lang)).join('')
        : `<p>${t('pubs.noResults', lang)}</p>`;
      bindApaCopyButtons(listEl);
    }

    if (moreWrapEl) {
      const remaining = filtered.length - shown.length;
      if (remaining > 0) {
        const label = lang === 'ro'
          ? `Vezi mai multe publicații (+${remaining})`
          : `View more publications (+${remaining})`;
        moreWrapEl.innerHTML = `<button type="button" class="btn btn-outline" id="btn-pubs-more">${label}</button>`;
        moreWrapEl.querySelector('#btn-pubs-more')?.addEventListener('click', () => {
          visibleCount += PAGE_SIZE;
          render(getLang());
        });
      } else if (filtered.length > PAGE_SIZE) {
        const lessLabel = lang === 'ro' ? 'Arată mai puține' : 'Show fewer';
        moreWrapEl.innerHTML = `<button type="button" class="btn btn-outline btn-sm" id="btn-pubs-less">${lessLabel}</button>`;
        moreWrapEl.querySelector('#btn-pubs-less')?.addEventListener('click', () => {
          visibleCount = PAGE_SIZE;
          render(getLang());
        });
      } else {
        moreWrapEl.innerHTML = '';
      }
    }

    if (booksEl) {
      booksEl.innerHTML = data.booksAndPatents.map(b => `
        <article class="pub-card">
          <div>
            <div class="pub-meta">
              <span class="badge">${b.year}</span>
              <span class="badge badge-gold">${b.type[lang]}</span>
            </div>
            <h3 class="pub-title">${b.title}</h3>
            <p class="pub-authors">${b.authors}</p>
            <p class="pub-journal">${b.publisher}</p>
          </div>
        </article>
      `).join('');
    }
  };

  searchEl?.addEventListener('input', (e) => {
    query = e.target.value;
    visibleCount = PAGE_SIZE;
    render(getLang());
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-pub-filter');
      visibleCount = PAGE_SIZE;
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      render(getLang());
    });
  });

  render(getLang());
  window.addEventListener('socpers:langchange', (e) => render(e.detail.lang));
}

async function initGrants() {
  const grants = await fetchJson('data/grants.json');
  const INITIAL_COMPLETED = 4;
  let showAllCompleted = false;

  const renderGrant = (g, lang) => `
    <article class="grant-card ${g.status === 'active' ? 'grant-card-active' : ''}">
      <div class="pub-meta">
        <span class="badge ${g.status === 'active' ? 'badge-coral' : ''}">${g.period}</span>
        <span class="badge badge-lavender">${g.acronym}</span>
      </div>
      <h3>${g.title[lang]}</h3>
      <ul class="grant-meta-list">
        <li><strong>${t('grants.piLabel', lang)}</strong> ${g.pi[lang]}</li>
        <li><strong>${t('grants.funderLabel', lang)}</strong> ${g.funder}</li>
        ${g.code ? `<li><strong>${t('grants.codeLabel', lang)}</strong> ${g.code}</li>` : ''}
        ${g.budget ? `<li><strong>${t('grants.budgetLabel', lang)}</strong> ${g.budget}</li>` : ''}
      </ul>
      <p style="margin-bottom:0.75rem;">${g.description[lang]}</p>
      ${g.url ? `<div style="margin-top:auto;"><a href="${g.url}" target="_blank" rel="noopener noreferrer" class="link-arrow">Website proiect ↗</a></div>` : ''}
    </article>
  `;

  const render = (lang) => {
    const activeEl = document.getElementById('grants-active');
    const completedEl = document.getElementById('grants-completed');
    const moreWrapEl = document.getElementById('grants-more-wrap');
    const completed = grants.filter(g => g.status !== 'active');
    const shownCompleted = showAllCompleted ? completed : completed.slice(0, INITIAL_COMPLETED);

    if (activeEl) activeEl.innerHTML = grants.filter(g => g.status === 'active').map(g => renderGrant(g, lang)).join('');
    if (completedEl) completedEl.innerHTML = shownCompleted.map(g => renderGrant(g, lang)).join('');

    if (moreWrapEl) {
      const remaining = completed.length - shownCompleted.length;
      if (remaining > 0) {
        const label = lang === 'ro'
          ? `Vezi mai multe granturi (+${remaining})`
          : `View more grants (+${remaining})`;
        moreWrapEl.innerHTML = `<button type="button" class="btn btn-outline" id="btn-grants-more">${label}</button>`;
        moreWrapEl.querySelector('#btn-grants-more')?.addEventListener('click', () => {
          showAllCompleted = true;
          render(getLang());
        });
      } else if (completed.length > INITIAL_COMPLETED) {
        const lessLabel = lang === 'ro' ? 'Arată mai puține' : 'Show fewer';
        moreWrapEl.innerHTML = `<button type="button" class="btn btn-outline btn-sm" id="btn-grants-less">${lessLabel}</button>`;
        moreWrapEl.querySelector('#btn-grants-less')?.addEventListener('click', () => {
          showAllCompleted = false;
          render(getLang());
        });
      } else {
        moreWrapEl.innerHTML = '';
      }
    }
  };

  render(getLang());
  window.addEventListener('socpers:langchange', (e) => render(e.detail.lang));
}

async function initNews() {
  const news = await fetchJson('data/news.json');
  let activeTag = 'all';
  const listEl = document.getElementById('news-list');
  const filterBtns = document.querySelectorAll('[data-news-filter]');

  const render = (lang) => {
    const filtered = activeTag === 'all' ? news : news.filter(n => n.tag === activeTag);
    if (listEl) listEl.innerHTML = filtered.map(n => renderNewsCard(n, lang)).join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTag = btn.getAttribute('data-news-filter');
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      render(getLang());
    });
  });

  render(getLang());
  window.addEventListener('socpers:langchange', (e) => render(e.detail.lang));
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.getAttribute('data-page') || 'home';
  mountChrome(page);
  if (page === 'home') initHome();
  if (page === 'echipa') initTeam();
  if (page === 'publicatii') initPublications();
  if (page === 'granturi') initGrants();
  if (page === 'noutati') initNews();
});
