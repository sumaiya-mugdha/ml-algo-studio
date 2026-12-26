/* ============================================================================
   ML Algo Studio — Portal Router, Search Modal, Theme & Surface Controller
   ============================================================================ */

(function () {
  const THEME_KEY = 'mlas_theme';
  const initialModel = new URLSearchParams(window.location.search).get('algo');
  const VALID_VIEWS = ['home', 'visualizations', 'studio', 'lab', 'path', 'glossary', 'about'];

  const state = {
    view: 'home',
    labId: null,
    theme: 'light',
    searchOpen: false,
    mobileMenuOpen: false
  };

  const getEl = (id) => document.getElementById(id);

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    try { localStorage.setItem(THEME_KEY, state.theme); } catch (_) {}

    const btn = getEl('themeToggleBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', String(state.theme === 'dark'));
      const label = btn.querySelector('.mode-btn-text');
      const icon = btn.querySelector('.mode-icon');
      if (label) label.textContent = state.theme === 'dark' ? 'Dark' : 'Light';
      if (icon) {
        icon.innerHTML = state.theme === 'dark'
          ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>'
          : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    }
    window.dispatchEvent(new CustomEvent('mlas:theme-change', { detail: { theme: state.theme } }));
  }

  function initPreferences() {
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_KEY);

    } catch (_) {}
    if (!savedTheme) {
      savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    applyTheme(savedTheme);

  }

  function parseRouteFromLocation(hashOverride) {
    const raw = typeof hashOverride === 'string' ? hashOverride : (window.location && window.location.hash ? window.location.hash : '');
    const clean = raw.replace(/^#\/?/, '');
    const parts = clean.split('/');
    const head = (parts[0] || '').split('?')[0].toLowerCase();
    if (head === 'lab' && parts[1]) {
      const topic = window.MLCatalog.getById(parts[1]);
      return topic?.mode === 'lab' ? { view: 'lab', labId: topic.id } : { view: 'visualizations', labId: null };
    }
    if ((head === 'algo' || head === 'algorithm') && parts[1]) {
      const match = window.MLCatalog ? (window.MLCatalog.getById(parts[1]) || window.MLCatalog.getByStudioId(parts[1])) : null;
      if (match) {
        if (match.mode === 'studio' && match.studioId) return { view: 'studio', studioId: match.studioId, labId: null };
        return { view: 'lab', labId: match.id };
      }
    }
    // Direct algorithm ID support: e.g. #what-is-a-model, #polynomial-regression, #dbscan
    if (window.MLCatalog) {
      const match = window.MLCatalog.getById(head) || window.MLCatalog.getByStudioId(head);
      if (match) {
        if (match.mode === 'studio' && match.studioId) {
          return { view: 'studio', studioId: match.studioId, labId: null };
        }
        return { view: 'lab', labId: match.id };
      }
    }
    if (VALID_VIEWS.includes(head) && head !== 'lab') {
      return { view: head, labId: null };
    }
    const params = new URLSearchParams(window.location && window.location.search ? window.location.search : '');
    if (params.has('algo') || params.has('preset') || params.has('duel')) {
      return { view: 'studio', labId: null };
    }
    return { view: 'home', labId: null };
  }

  function setView(viewName, options) {
    const opts = options || {};
    const target = VALID_VIEWS.includes(viewName) ? viewName : 'home';
    state.view = target;

    VALID_VIEWS.forEach((v) => {
      const section = getEl('view-' + v);
      if (section) section.classList.toggle('hidden', v !== target);
    });

    const navHighlight = target === 'lab' ? 'visualizations' : target;
    document.querySelectorAll('[data-nav-view]').forEach((link) => {
      const isActive = link.getAttribute('data-nav-view') === navHighlight;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (state.mobileMenuOpen) toggleMobileMenu(false);

    if (!opts.skipHash) {
      const desiredHash = target === 'lab' && state.labId ? `#lab/${state.labId}` : `#${target}`;
      if (window.location.hash !== desiredHash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search + desiredHash);
      }
    }

    if (target === 'studio') {
      const picking = !opts.selected && !(opts.keepScroll && initialModel && window.MLCatalog.getByStudioId(initialModel));
      getEl('studioChooser').hidden = !picking;
      getEl('workspace').hidden = picking;
      if (picking) {
        window.history.replaceState(null, '', window.location.pathname + '#studio');
        chooseModels();
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    } else if (target === 'path') {
      if (window.MLPages && typeof window.MLPages.renderLearningPath === 'function') {
        window.MLPages.renderLearningPath();
      }
    }

    window.dispatchEvent(new CustomEvent('mlas:view-change', { detail: { view: target } }));
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function chooseModels() {
    const list = getEl('studioChoices');
    const start = getEl('beginStudio');
    const note = getEl('pairNote');
    const chosen = new Set();
    const entries = window.MLCatalog.ALGORITHMS;
    list.replaceChildren();
    start.disabled = true;
    start.textContent = 'Start';
    note.textContent = `Choose any of the ${entries.length} topics.`;
    for (const item of entries) {
      const button = document.createElement('button');
      button.className = 'btn';
      button.textContent = item.title;
      button.value = item.studioId || item.id;
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        if (chosen.has(button.value)) chosen.delete(button.value);
        else chosen.add(button.value);
        const [first] = chosen;
        const canCompare = entries.some(a => window.canPair(first,a.studioId));
        note.textContent = chosen.size === 2 ? '2 selected · Both classifiers use the same points.' :
          chosen.size === 0 ? `Choose any of the ${entries.length} topics.` :
          canCompare ? '1 selected · Choose another highlighted classifier or start solo. Other topics use different inputs.' :
          '1 selected · Single mode. This topic has its own data or controls.';
        for (const b of list.children) {
          const selected = chosen.has(b.value);
          b.setAttribute('aria-pressed', String(selected));
          b.disabled = !selected && (chosen.size === 2 || (chosen.size === 1 && !window.canPair(first,b.value)));
        }
        start.disabled = !chosen.size;
        start.textContent = chosen.size === 2 ? 'Compare models' : 'Start';
      };
      list.append(button);
    }
    start.onclick = () => {
      const [first,second] = chosen;
      if (!first) return;
      if (!window.MLCatalog.getByStudioId(first)) return openLab(first);
      openStudio(first,second);
    };
  }

  function openStudio(studioId, second) {
    setView('studio', {selected: !!studioId});
    if (studioId) window.startStudio(studioId, second);
  }

  function openLab(labId) {
    state.labId = labId;
    setView('lab');
    if (window.MLLabRunner) window.MLLabRunner.openLab(labId);
  }

  function openAlgorithm(algoId) {
    if (!window.MLCatalog) return;
    const item = window.MLCatalog.getById(algoId) || window.MLCatalog.getByStudioId(algoId);
    if (!item) {
      setView('visualizations');
      return;
    }
    if (item.mode === 'studio' && item.studioId) {
      openStudio(item.studioId);
    } else {
      openLab(item.id);
    }
  }

  function openGalleryWithFilter(category) {
    setView('visualizations');
    window.dispatchEvent(new CustomEvent('mlas:gallery-filter', { detail: { category: category || 'All' } }));
  }

  function toggleMobileMenu(force) {
    state.mobileMenuOpen = typeof force === 'boolean' ? force : !state.mobileMenuOpen;
    const drawer = getEl('mobileDrawer');
    const btn = getEl('mobileMenuBtn');
    if (drawer) drawer.classList.toggle('hidden', !state.mobileMenuOpen);
    if (btn) btn.setAttribute('aria-expanded', String(state.mobileMenuOpen));
  }

  function openSearch() {
    state.searchOpen = true;
    const modal = getEl('searchModal');
    const input = getEl('searchModalInput');
    if (modal) modal.classList.remove('hidden');
    if (input) {
      input.value = '';
      renderSearchResults('');
      setTimeout(() => input.focus(), 10);
    }
  }

  function closeSearch() {
    state.searchOpen = false;
    const modal = getEl('searchModal');
    if (modal) modal.classList.add('hidden');
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderSearchResults(query) {
    const container = getEl('searchModalResults');
    if (!container || !window.MLCatalog) return;

    const q = (query || '').trim().toLowerCase();
    const list = window.MLCatalog.ALGORITHMS;
    const matches = q
      ? list.filter((a) =>
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.teaches.some((t) => t.toLowerCase().includes(q))
        )
      : list.slice(0, 12);

    if (!matches.length) {
      container.innerHTML = `<div class="search-empty">No algorithms matching &ldquo;${escapeHtml(query)}&rdquo;.</div>`;
      return;
    }

    container.innerHTML = matches
      .map((algo) => `
        <button type="button" class="search-result-item" data-search-id="${escapeHtml(algo.id)}">
          <div class="search-result-main">
            <div class="search-result-title-row">
              <span class="search-result-title">${escapeHtml(algo.title)}</span>
              <span class="pill-badge">${escapeHtml(algo.category)}</span>
            </div>
            <div class="search-result-desc">${escapeHtml(algo.description)}</div>
          </div>
          <span aria-hidden="true" style="color:var(--text-muted);font-size:14px;">&rarr;</span>
        </button>
      `)
      .join('');

    container.querySelectorAll('[data-search-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-search-id');
        closeSearch();
        openAlgorithm(id);
      });
    });
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav-view]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        setView(el.getAttribute('data-nav-view'));
      });
    });

    document.querySelectorAll('[data-footer-category]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openGalleryWithFilter(el.getAttribute('data-footer-category'));
      });
    });

    const themeBtn = getEl('themeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));

    const mobileBtn = getEl('mobileMenuBtn');
    if (mobileBtn) mobileBtn.addEventListener('click', () => toggleMobileMenu());

    const openSearchBtn = getEl('openSearchBtn');
    if (openSearchBtn) openSearchBtn.addEventListener('click', openSearch);

    const closeSearchBtn = getEl('closeSearchBtn');
    if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearch);

    const searchOverlay = getEl('searchModal');
    if (searchOverlay) searchOverlay.addEventListener('click', (e) => { if (e.target === searchOverlay) closeSearch(); });

    const searchInput = getEl('searchModalInput');
    if (searchInput) searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        state.searchOpen ? closeSearch() : openSearch();
      } else if (e.key === 'Escape' && state.searchOpen) {
        closeSearch();
      }
    });

    window.addEventListener('hashchange', () => {
      const r = parseRouteFromLocation();
      if (r.view === 'lab' && r.labId) {
        state.labId = r.labId;
        setView('lab', { skipHash: true });
        if (window.MLLabRunner) window.MLLabRunner.openLab(r.labId);
      } else if (r.view === 'studio' && r.studioId) {
        openStudio(r.studioId);
      } else {
        setView(r.view, { skipHash: true });
      }
    });

    const algoSelect = getEl('algoSelect');
    const crumbName = getEl('studioCrumbAlgo');
    const syncCrumb = () => {
      if (!algoSelect || !crumbName) return;
      const opt = algoSelect.options[algoSelect.selectedIndex];
      if (opt) crumbName.textContent = opt.textContent;
    };
    if (algoSelect) {
      algoSelect.addEventListener('change', syncCrumb);
      setTimeout(syncCrumb, 50);
    }
  }

  function init() {
    initPreferences();
    bindEvents();
    const r = parseRouteFromLocation();
    if (r.view === 'lab' && r.labId) {
      state.labId = r.labId;
      setView('lab', { skipHash: true, keepScroll: true });
      if (window.MLLabRunner) window.MLLabRunner.openLab(r.labId);
    } else if (r.view === 'studio' && r.studioId) {
      openStudio(r.studioId);
    } else {
      setView(r.view, { skipHash: true, keepScroll: true });
    }
  }

  window.MLPortal = {
    setView,
    openStudio,
    openAlgorithm,
    openLab,
    openGalleryWithFilter,
    openSearch,
    closeSearch,
    applyTheme,

    parseRouteFromLocation,
    getState: () => ({ ...state })
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
