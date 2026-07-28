/**
 * pages/orders.js — Page 5: Manajemen Pesanan (Admin)
 *
 * Responsibilities:
 *  - Show "Ready for Pickup" orders for handover
 *  - Show already-handed-over orders
 *  - Table layout on tablet+, card layout on mobile
 *  - Update ready-order badge count
 */

window.ERP = window.ERP || {};

ERP.Orders = {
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
      <div class="flex items-center justify-between">
        <div>
          <p class="text-xs text-gray-dark font-medium">Manajemen Pesanan</p>
          <h2 class="text-xl font-extrabold text-dark">Siap Diambil</h2>
        </div>
        <span id="ready-badge" class="bg-brand-red text-white text-sm font-extrabold px-3 py-1.5 rounded-full">0</span>
      </div>

      <!-- Summary bar -->
      <div class="grid grid-cols-3 gap-3 mt-4">
        <div class="bg-gray-50 border border-gray-light rounded-xl p-3 text-center">
          <p class="text-xs text-gray-dark font-medium">Siap Pickup</p>
          <p id="ord-ready-cnt" class="font-extrabold text-brand-red text-xl mt-0.5">0</p>
        </div>
        <div class="bg-gray-50 border border-gray-light rounded-xl p-3 text-center">
          <p class="text-xs text-gray-dark font-medium">Diserahkan</p>
          <p id="ord-done-cnt" class="font-extrabold text-green-600 text-xl mt-0.5">0</p>
        </div>
        <div class="bg-gray-50 border border-gray-light rounded-xl p-3 text-center">
          <p class="text-xs text-gray-dark font-medium">Total Hari Ini</p>
          <p id="ord-total-cnt" class="font-extrabold text-dark text-xl mt-0.5">0</p>
        </div>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body">

      <!-- Empty state -->
      <div id="orders-empty" class="text-center py-24">
        <div class="text-6xl mb-4">📋</div>
        <p class="font-bold text-dark text-lg">Belum ada pesanan</p>
        <p class="text-sm text-gray-dark mt-1">Pesanan yang selesai dimasak akan muncul di sini</p>
      </div>

      <!-- Mobile cards + Tablet table wrapper -->
      <div id="orders-content" class="hidden">

        <!-- Mobile: Card list -->
        <div id="orders-cards" class="space-y-3 md:hidden"></div>

        <!-- Tablet+: Table -->
        <div class="hidden md:block card overflow-hidden">
          <table class="orders-table">
            <thead>
              <tr>
                <th>ID Pesanan</th>
                <th>Item</th>
                <th>Jenis</th>
                <th>Waktu</th>
                <th>Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody id="orders-table-body"></tbody>
          </table>
        </div>

      </div>

      <div class="h-4"></div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    // Event delegation for handover buttons
    document.getElementById('page-view')
      ?.addEventListener('click', e => {
        const btn = e.target.closest('[data-handover-id]');
        if (btn) this.handoverOrder(Number(btn.dataset.handoverId));
      });
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const readyCnt = ERP.STATE.readyOrders.length;
    const doneCnt  = ERP.STATE.doneOrders.length;
    const total    = readyCnt + doneCnt;

    // Update header counters
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('ready-badge',   readyCnt);
    set('ord-ready-cnt', readyCnt);
    set('ord-done-cnt',  doneCnt);
    set('ord-total-cnt', total);

    const empty   = document.getElementById('orders-empty');
    const content = document.getElementById('orders-content');

    if (total === 0) {
      empty?.classList.remove('hidden');
      content?.classList.add('hidden');
      return;
    }
    empty?.classList.add('hidden');
    content?.classList.remove('hidden');

    // Combined + sorted (ready first, newest first)
    const allOrders = [
      ...ERP.STATE.readyOrders.map(o => ({ ...o, _isReady: true })),
      ...ERP.STATE.doneOrders.map(o =>  ({ ...o, _isReady: false })),
    ].sort((a, b) => b.id - a.id);

    this._renderCards(allOrders);
    this._renderTable(allOrders);
  },

  // ── Mobile Card View ───────────────────────────────────────
  _renderCards(orders) {
    const cards = document.getElementById('orders-cards');
    if (!cards) return;
    cards.innerHTML = orders.map(o => `
    <div class="card p-4">
      <div class="flex items-start gap-3">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0
          ${o._isReady ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-light'}">
          ${o._isReady ? '🟢' : '✔️'}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center flex-wrap gap-2">
            <p class="font-extrabold text-dark">${ERP.Utils.formatOrderId(o.id)}</p>
            <span class="status-badge ${o._isReady ? 'status-ready' : 'status-done'}">
              ${o._isReady ? '✅ Siap Diambil' : '🤝 Diserahkan'}
            </span>
          </div>
          <p class="text-xs text-gray-dark mt-0.5">
            ${o.time} ·
            ${o.deliveryType === 'delivery' ? '🛵 Layanan Antar' : '🏪 Ambil Sendiri'}
          </p>
          <p class="text-sm text-dark font-medium mt-1 leading-relaxed">
            ${o.items.map(i => `${i.name} ×${i.qty}`).join(' • ')}
          </p>
          <p class="text-base font-extrabold text-brand-red mt-1">${ERP.Utils.rupiah(o.total)}</p>
        </div>
      </div>
      ${o._isReady ? `
      <button class="btn-success w-full py-3 text-sm rounded-xl mt-3 font-bold" data-handover-id="${o.id}">
        🤝 Serahkan ke Pelanggan
      </button>` : ''}
    </div>`).join('');
  },

  // ── Tablet Table View ──────────────────────────────────────
  _renderTable(orders) {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;
    tbody.innerHTML = orders.map(o => `
    <tr>
      <td>
        <span class="font-bold text-dark">${ERP.Utils.formatOrderId(o.id)}</span>
      </td>
      <td>
        <div class="flex flex-col gap-0.5">
          ${o.items.slice(0, 2).map(i => `
          <span class="text-sm text-dark">${i.name} <span class="text-brand-red font-bold">×${i.qty}</span></span>
          `).join('')}
          ${o.items.length > 2 ? `<span class="text-xs text-gray-dark">+${o.items.length - 2} item lainnya</span>` : ''}
        </div>
      </td>
      <td>
        <span class="text-sm ${o.deliveryType === 'delivery' ? 'text-blue-600' : 'text-gray-dark'} font-medium">
          ${o.deliveryType === 'delivery' ? '🛵 Layanan Antar' : '🏪 Ambil Sendiri'}
        </span>
      </td>
      <td><span class="text-sm text-gray-dark">${o.time}</span></td>
      <td><span class="font-bold text-dark">${ERP.Utils.rupiah(o.total)}</span></td>
      <td>
        <span class="status-badge ${o._isReady ? 'status-ready' : 'status-done'}">
          ${o._isReady ? '✅ Siap Diambil' : '🤝 Diserahkan'}
        </span>
      </td>
      <td>
        ${o._isReady
          ? `<button class="btn-success px-4 py-2 text-sm rounded-lg" data-handover-id="${o.id}">
               🤝 Serahkan
             </button>`
          : `<span class="text-xs text-gray-dark font-medium">Selesai</span>`
        }
      </td>
    </tr>`).join('');
  },

  // ── Handover ───────────────────────────────────────────────
  handoverOrder(orderId) {
    const idx = ERP.STATE.readyOrders.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    const order = ERP.STATE.readyOrders.splice(idx, 1)[0];
    order.status = 'done';
    ERP.STATE.doneOrders.push(order);

    this.render();
    this.updateBadge();
    ERP.Utils.showToast(`${ERP.Utils.formatOrderId(orderId)} diserahkan! 🤝`, '✅');
  },

  // ── Badge Update (called by kitchen.js) ───────────────────
  updateBadge() {
    const cnt = ERP.STATE.readyOrders.length;
    // Update sidebar badge
    const el = document.getElementById('sidebar-orders-badge');
    if (el) {
      el.textContent = cnt;
      el.style.display = cnt > 0 ? 'flex' : 'none';
    }
    // Update bottom nav badge
    const b = document.getElementById('nav-orders-badge');
    if (b) {
      b.textContent = cnt;
      b.style.display = cnt > 0 ? 'flex' : 'none';
    }
    // Update header badge if on orders page
    const h = document.getElementById('ready-badge');
    if (h) h.textContent = cnt;
  },
};
