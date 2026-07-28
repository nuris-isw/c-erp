/**
 * pages/catalog.js — Page 1: Katalog Menu (Customer View)
 *
 * Responsibilities:
 *  - Render menu grid with category tabs + search
 *  - Handle add-to-cart / qty stepper
 *  - Show out-of-stock state
 */

window.ERP = window.ERP || {};

ERP.Catalog = {
  mount() {
    document.getElementById('page-view').innerHTML = this._template();
    this._bindEvents();
    this.render();
    // Re-apply search value if user came back from another page
    const searchEl = document.getElementById('search-input');
    if (searchEl) searchEl.value = ERP.STATE.searchQ;
  },

  // ── HTML Template ──────────────────────────────────────────
  _template() {
    return `
    <!-- Page Header -->
    <div class="page-header">
      <div class="flex items-center justify-between mb-1">
        <div>
          <p class="text-xs text-gray-dark font-medium">Katalog Penjualan</p>
          <h1 class="text-xl font-extrabold text-dark leading-tight">${ERP.DATA.BRAND.name}</h1>
          <p class="text-xs text-gray-dark">${ERP.DATA.BRAND.tagline}</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-9 h-9 rounded-full bg-brand-red flex items-center justify-center text-white font-bold text-base select-none">${ERP.DATA.BRAND.initial}</div>
        </div>
      </div>

      <!-- Search -->
      <div class="relative mt-3">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-medium pointer-events-none">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </span>
        <input id="search-input" type="text" placeholder="Cari nama atau deskripsi menu..."
          class="w-full pl-9 pr-3 py-2.5 rounded-xl bg-gray-50 border border-gray-light text-sm focus:outline-none focus:border-brand-red transition" />
      </div>

      <!-- Category tabs -->
      <div class="flex gap-2 mt-3 overflow-x-auto pb-1 hide-scrollbar">
        <button class="tab-pill active" data-cat="all">Semua</button>
        <button class="tab-pill" data-cat="makanan">🍔 Makanan</button>
        <button class="tab-pill" data-cat="snack">🍰 Snack</button>
        <button class="tab-pill" data-cat="minuman">🧋 Minuman</button>
      </div>
    </div>

    <!-- Menu body -->
    <div class="page-body">
      <div id="menu-grid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4"></div>
      <div id="empty-state" class="hidden text-center py-20">
        <div class="text-5xl mb-3">🔍</div>
        <p class="font-bold text-dark text-lg">Menu tidak ditemukan</p>
        <p class="text-sm text-gray-dark mt-1">Gunakan kata kunci pencarian lainnya</p>
      </div>
      <div class="h-20 md:h-4"></div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    // Search input
    document.getElementById('search-input')
      ?.addEventListener('input', e => {
        ERP.STATE.searchQ = e.target.value.toLowerCase();
        this.render();
      });

    // Category tabs (event delegation)
    document.querySelector('.page-header')
      ?.addEventListener('click', e => {
        const pill = e.target.closest('[data-cat]');
        if (!pill) return;
        document.querySelectorAll('.tab-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        ERP.STATE.currentCat = pill.dataset.cat;
        this.render();
      });

    // Menu grid — add to cart / qty change (event delegation)
    document.getElementById('menu-grid')
      ?.addEventListener('click', e => {
        const addBtn = e.target.closest('[data-add-id]');
        const qtyBtn = e.target.closest('[data-qty-id]');
        if (addBtn) this.addToCart(Number(addBtn.dataset.addId));
        if (qtyBtn) this.changeQty(Number(qtyBtn.dataset.qtyId), Number(qtyBtn.dataset.delta));
      });
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const { currentCat, searchQ, cart } = ERP.STATE;
    const filtered = ERP.DATA.MENU.filter(m => {
      const matchCat = currentCat === 'all' || m.cat === currentCat;
      const matchQ   = m.name.toLowerCase().includes(searchQ) ||
                       m.desc.toLowerCase().includes(searchQ);
      return matchCat && matchQ;
    });

    const grid  = document.getElementById('menu-grid');
    const empty = document.getElementById('empty-state');
    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty?.classList.remove('hidden');
      return;
    }
    empty?.classList.add('hidden');

    grid.innerHTML = filtered.map(m => this._menuCardHTML(m, cart[m.id] || 0)).join('');
  },

  // ── Menu Card HTML ─────────────────────────────────────────
  _menuCardHTML(m, inCart) {
    const outOfStock = m.stock === 0;
    const lowStock   = !outOfStock && m.stock <= 5;

    const actionHTML = outOfStock
      ? `<button disabled class="btn-primary w-full py-2 text-xs mt-2 rounded-lg cursor-not-allowed opacity-70">
           Stok Habis
         </button>`
      : inCart > 0
      ? `<div class="flex items-center justify-between mt-2">
           <button class="qty-btn" data-qty-id="${m.id}" data-delta="-1">−</button>
           <span class="font-bold text-sm text-dark">${inCart}</span>
           <button class="qty-btn" data-qty-id="${m.id}" data-delta="1">+</button>
         </div>`
      : `<button class="btn-primary w-full py-2 text-xs mt-2 rounded-lg" data-add-id="${m.id}">
           Pesan
         </button>`;

    return `
    <div class="menu-card flex flex-col">
      <div class="relative">
        <img src="${m.img}" alt="${m.name}" loading="lazy" />
        ${outOfStock ? `
          <div class="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span class="bg-white text-brand-red text-xs font-extrabold px-3 py-1 rounded-lg tracking-wide">STOK HABIS</span>
          </div>` : ''}
        ${lowStock ? `
          <span class="absolute top-2 right-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
            Sisa ${m.stock}
          </span>` : ''}
      </div>
      <div class="p-2.5 md:p-3 flex flex-col flex-1 gap-1">
        <p class="text-xs md:text-sm font-bold text-dark leading-tight line-clamp-2">${m.name}</p>
        <p class="text-xs text-gray-dark line-clamp-1">${m.desc}</p>
        <p class="text-sm md:text-base font-extrabold text-brand-red mt-auto">${ERP.Utils.rupiah(m.price)}</p>
        ${actionHTML}
      </div>
    </div>`;
  },

  // ── Cart Actions ───────────────────────────────────────────
  addToCart(id) {
    ERP.STATE.cart[id] = (ERP.STATE.cart[id] || 0) + 1;
    ERP.Utils.updateCartBadge();
    this.render();
    ERP.Utils.showToast('Ditambahkan ke keranjang!', '🛒');
  },

  changeQty(id, delta) {
    ERP.STATE.cart[id] = (ERP.STATE.cart[id] || 0) + delta;
    if (ERP.STATE.cart[id] <= 0) delete ERP.STATE.cart[id];
    ERP.Utils.updateCartBadge();
    this.render();
  },
};
