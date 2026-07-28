/**
 * pages/cart.js — Page 2: Keranjang & Pembayaran (Customer View)
 *
 * Responsibilities:
 *  - Show cart items with qty stepper
 *  - Delivery / pickup selector
 *  - Calculate subtotal, delivery fee, service charge, total
 *  - Trigger payment flow (delegates to ERP.App.processPayment)
 */

window.ERP = window.ERP || {};

ERP.Cart = {
  mount() {
    document.getElementById('page-view').innerHTML = this._template();
    this._bindEvents();
    this.render();
  },

  // ── HTML Template ──────────────────────────────────────────
  _template() {
    return `
    <!-- Page Header -->
    <div class="page-header">
      <div class="flex items-center gap-3">
        <button id="back-btn" class="w-9 h-9 rounded-xl bg-gray-50 border border-gray-light flex items-center justify-center hover:bg-gray-100 transition">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#010101" stroke-width="2.3"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div>
          <h2 class="text-xl font-extrabold text-dark">Keranjang Belanja</h2>
          <p class="text-xs text-gray-dark" id="cart-item-count">0 item</p>
        </div>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body">

      <!-- Empty state -->
      <div id="cart-empty" class="hidden text-center py-24">
        <div class="text-6xl mb-4">🛒</div>
        <p class="font-bold text-dark text-lg">Keranjang masih kosong</p>
        <p class="text-sm text-gray-dark mt-1">Silakan pilih menu dari katalog</p>
        <button id="to-menu-btn" class="btn-primary mt-5 px-8 py-3 text-sm rounded-xl">Lihat Menu</button>
      </div>

      <!-- Cart content: stacked on mobile, 2-col on tablet -->
      <div id="cart-content" class="hidden">
        <div class="md:flex md:gap-6 md:items-start">

          <!-- Left: Items -->
          <div class="md:flex-1">
            <h3 class="font-bold text-dark mb-3 text-sm">Daftar Pesanan</h3>
            <div id="cart-list" class="space-y-3"></div>
          </div>

          <!-- Right: Options + Summary -->
          <div class="md:w-80 md:flex-shrink-0">

            <!-- Delivery option -->
            <div class="mt-5 md:mt-0">
              <h3 class="font-bold text-dark mb-3 text-sm">Opsi Pengambilan</h3>
              <div class="space-y-2">
                <label class="delivery-opt selected" id="opt-pickup" for="radio-pickup">
                  <input type="radio" id="radio-pickup" name="delivery" value="pickup" checked class="mt-0.5" />
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-sm text-dark">Ambil Sendiri 🏪</p>
                    <p class="text-xs text-gray-dark">Pengambilan di kasir restoran</p>
                  </div>
                  <span class="font-bold text-sm text-green-600 flex-shrink-0">Gratis</span>
                </label>
                <label class="delivery-opt" id="opt-delivery" for="radio-delivery">
                  <input type="radio" id="radio-delivery" name="delivery" value="delivery" class="mt-0.5" />
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-sm text-dark">Layanan Antar 🛵</p>
                    <p class="text-xs text-gray-dark">Pengiriman ke alamat tujuan</p>
                  </div>
                  <span class="font-bold text-sm text-brand-red flex-shrink-0">+${ERP.Utils.rupiah(ERP.DATA.DELIVERY_FEE)}</span>
                </label>
              </div>
            </div>

            <!-- Note -->
            <div class="mt-4">
              <label class="text-sm font-bold text-dark block mb-1.5" for="order-note">Catatan Pesanan</label>
              <textarea id="order-note" rows="2"
                placeholder="Contoh: tidak pedas, tanpa bawang..."
                class="w-full rounded-xl border border-gray-light px-3 py-2.5 text-sm focus:outline-none focus:border-brand-red resize-none transition"></textarea>
            </div>

            <!-- Price summary -->
            <div class="card mt-4 p-4 space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-dark">Subtotal</span>
                <span id="subtotal-val" class="font-semibold text-dark">Rp 0</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-dark">Ongkos kirim</span>
                <span id="delivery-fee-val" class="font-semibold text-dark">Gratis</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-dark">Biaya layanan (5%)</span>
                <span id="service-fee-val" class="font-semibold text-dark">Rp 0</span>
              </div>
              <div class="border-t border-gray-light pt-2.5 flex justify-between items-center">
                <span class="font-bold text-dark">Total Pembayaran</span>
                <span id="total-val" class="font-extrabold text-brand-red text-lg">Rp 0</span>
              </div>
            </div>

            <!-- Pay button -->
            <button id="pay-btn" class="btn-primary w-full py-4 text-base mt-4 mb-8 rounded-xl text-lg">
              💳 Bayar Sekarang
            </button>
          </div>

        </div><!-- /md:flex -->
      </div><!-- /cart-content -->

      <div class="h-4"></div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    document.getElementById('back-btn')
      ?.addEventListener('click', () => ERP.Nav.go('catalog'));

    document.getElementById('to-menu-btn')
      ?.addEventListener('click', () => ERP.Nav.go('catalog'));

    document.getElementById('radio-pickup')
      ?.addEventListener('change', () => this.selectDelivery('pickup'));

    document.getElementById('radio-delivery')
      ?.addEventListener('change', () => this.selectDelivery('delivery'));

    document.getElementById('pay-btn')
      ?.addEventListener('click', () => ERP.App.processPayment());

    // Cart qty changes (event delegation)
    document.getElementById('cart-list')
      ?.addEventListener('click', e => {
        const btn = e.target.closest('[data-cart-qty-id]');
        if (!btn) return;
        const id    = Number(btn.dataset.cartQtyId);
        const delta = Number(btn.dataset.delta);
        ERP.STATE.cart[id] = (ERP.STATE.cart[id] || 0) + delta;
        if (ERP.STATE.cart[id] <= 0) delete ERP.STATE.cart[id];
        ERP.Utils.updateCartBadge();
        this.render();
      });
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const cartIds = Object.keys(ERP.STATE.cart);
    const isEmpty = cartIds.length === 0;

    document.getElementById('cart-empty')?.classList.toggle('hidden', !isEmpty);
    document.getElementById('cart-content')?.classList.toggle('hidden', isEmpty);

    if (isEmpty) return;

    // Item count label
    const totalQty = ERP.Utils.cartCount();
    const countEl  = document.getElementById('cart-item-count');
    if (countEl) countEl.textContent = `${totalQty} item`;

    // Cart list
    const list = document.getElementById('cart-list');
    if (list) {
      list.innerHTML = cartIds.map(id => {
        const m = ERP.DATA.MENU.find(x => x.id == id);
        const q = ERP.STATE.cart[id];
        return `
        <div class="card flex items-center gap-3 p-3 md:p-4">
          <img src="${m.img}" alt="${m.name}" class="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover flex-shrink-0" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-dark leading-tight">${m.name}</p>
            <p class="text-xs text-gray-dark mt-0.5">${ERP.Utils.rupiah(m.price)} / item</p>
            <p class="text-sm font-extrabold text-brand-red mt-1">${ERP.Utils.rupiah(m.price * q)}</p>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <button class="qty-btn" data-cart-qty-id="${m.id}" data-delta="-1">−</button>
            <span class="font-bold text-sm w-5 text-center">${q}</span>
            <button class="qty-btn" data-cart-qty-id="${m.id}" data-delta="1">+</button>
          </div>
        </div>`;
      }).join('');
    }

    this._updateSummary();
  },

  // ── Delivery Selector ──────────────────────────────────────
  selectDelivery(type) {
    ERP.STATE.deliveryType = type;
    document.getElementById('opt-pickup')?.classList.toggle('selected', type === 'pickup');
    document.getElementById('opt-delivery')?.classList.toggle('selected', type === 'delivery');
    this._updateSummary();
  },

  // ── Price Summary ──────────────────────────────────────────
  _updateSummary() {
    const sub    = ERP.Utils.cartSubtotal();
    const delFee = ERP.STATE.deliveryType === 'delivery' ? ERP.DATA.DELIVERY_FEE : 0;
    const svc    = Math.round(sub * ERP.DATA.SERVICE_RATE);
    const total  = sub + delFee + svc;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('subtotal-val',    ERP.Utils.rupiah(sub));
    set('delivery-fee-val', delFee > 0 ? ERP.Utils.rupiah(delFee) : 'Gratis');
    set('service-fee-val', ERP.Utils.rupiah(svc));
    set('total-val',       ERP.Utils.rupiah(total));
  },

  /** Return current order note value */
  getNote() {
    return document.getElementById('order-note')?.value?.trim() || '-';
  },
};
