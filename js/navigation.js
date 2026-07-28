/**
 * navigation.js — Page routing & navigation state
 * Manages the page-view mount point and nav UI.
 */

window.ERP = window.ERP || {};

ERP.Nav = {
  /** Map of pageId → Page module */
  _pages: {},

  /**
   * Register a page module.
   * @param {string} id        - Page identifier (e.g. 'catalog')
   * @param {object} module    - Page module with mount() method
   */
  register(id, module) {
    this._pages[id] = module;
  },

  /**
   * Navigate to a page.
   * @param {string} pageId
   */
  go(pageId) {
    const page = this._pages[pageId];
    if (!page) {
      console.warn(`[ERP.Nav] Page "${pageId}" not registered.`);
      return;
    }

    ERP.STATE.currentPage = pageId;

    // Mount the page HTML into the view container
    page.mount();

    // Update nav UI
    this._updateNavUI(pageId);

    // Floating cart: visible only on catalog page (mobile)
    const floatCart = document.getElementById('float-cart');
    if (floatCart) {
      floatCart.style.display = pageId === 'catalog' ? 'flex' : 'none';
    }
  },

  /**
   * Update active state on both sidebar and bottom nav buttons.
   * @param {string} activeId
   */
  _updateNavUI(activeId) {
    // Bottom nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const isActive = btn.dataset.page === activeId;
      btn.classList.toggle('active', isActive);
    });

    // Sidebar
    document.querySelectorAll('.sidebar-item').forEach(item => {
      const isActive = item.dataset.page === activeId;
      item.classList.toggle('active', isActive);
    });

    // POS notification dot — hide after visiting POS
    if (activeId === 'pos') {
      const dot = document.getElementById('sidebar-pos-dot');
      if (dot) dot.style.display = 'none';
    }
  },

  /**
   * Show the POS notification indicator (new order arrived).
   */
  notifyPOS() {
    const dot = document.getElementById('sidebar-pos-dot');
    if (dot) dot.style.display = 'block';
  },
};
