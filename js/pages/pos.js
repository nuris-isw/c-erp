window.ERP = window.ERP || {};

ERP.POS = {
  _walkInCart: {},

  mount() {
    this._walkInCart = {};
    document.getElementById('page-view').innerHTML = this._template();
    this._bindEvents();
    this.render();
  },

  // ── HTML Template ──────────────────────────────────────────
  _template() {
    return `
    <!-- Page Header -->
    <div class="page-header">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p class="text-xs text-gray-dark font-medium">Dashboard Admin & Kasir</p>
          <h2 class="text-xl font-extrabold text-dark">POS Kasir</h2>
        </div>
        <div class="flex items-center gap-3">
          <button id="btn-open-walkin" class="btn-primary px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm">
            <span>➕</span> Transaksi Walk-in
          </button>
          <div class="text-right hidden sm:block">
            <p class="text-xs text-gray-dark font-medium" id="pos-date"></p>
            <p class="text-xs text-gray-dark font-medium mt-0.5" id="pos-time"></p>
          </div>
        </div>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body space-y-5">

      <!-- Stats grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Omzet Hari Ini</p>
          <p id="pos-omzet" class="text-xl font-extrabold text-dark mt-1">Rp 0</p>
          <p class="text-xs text-green-600 font-semibold mt-0.5 flex items-center gap-0.5">
            <span>▲</span> Real-time Terintegrasi
          </p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Pesanan Masuk</p>
          <p id="pos-order-count" class="text-xl font-extrabold text-dark mt-1">0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">transaksi</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Avg. Order Value</p>
          <p id="pos-avg" class="text-xl font-extrabold text-dark mt-1">Rp 0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">per transaksi</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Item Terjual</p>
          <p id="pos-items-sold" class="text-xl font-extrabold text-dark mt-1">0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">item hari ini</p>
        </div>
      </div>

      <!-- Chart + Top menu: stacked on mobile, side by side on lg -->
      <div class="lg:flex lg:gap-5">

        <!-- Hourly chart -->
        <div class="card p-4 lg:flex-1">
          <div class="flex items-center justify-between mb-3">
            <p class="font-bold text-sm text-dark">Penjualan per Jam</p>
            <span class="text-xs text-gray-dark bg-gray-50 px-2 py-1 rounded-lg border border-gray-light">Sesi Aktif</span>
          </div>
          <div class="chart-bar" id="pos-chart"></div>
          <div class="flex justify-between mt-1.5">
            <span class="text-xs text-gray-dark">08:00</span>
            <span class="text-xs text-gray-dark">11:00</span>
            <span class="text-xs text-gray-dark">14:00</span>
            <span class="text-xs text-gray-dark">17:00</span>
            <span class="text-xs text-gray-dark">20:00</span>
          </div>
        </div>

        <!-- Top selling -->
        <div class="card p-4 mt-4 lg:mt-0 lg:w-80 lg:flex-shrink-0">
          <p class="font-bold text-sm text-dark mb-3">Menu Terlaris (Real-time)</p>
          <div class="space-y-3" id="pos-top-menu"></div>
        </div>
      </div>

      <!-- Incoming orders -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <p class="font-bold text-sm text-dark">Semua Pesanan Hari Ini</p>
          <span id="pos-new-badge" class="status-badge status-new hidden">● Baru Masuk</span>
        </div>
        <div id="pos-orders-list" class="space-y-2"></div>
      </div>

      <div class="h-4"></div>
    </div>

    <!-- Walk-in Order Modal -->
    <div id="pos-walkin-modal" class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-2xl max-w-lg w-full p-5 max-h-[90vh] flex flex-col shadow-2xl">
        <div class="flex justify-between items-center pb-3 border-b border-gray-light">
          <div>
            <h3 class="font-extrabold text-lg text-dark">Input Pesanan Walk-in Kasir</h3>
            <p class="text-xs text-gray-dark">Pilih menu langsung untuk pembeli di tempat</p>
          </div>
          <button id="btn-close-walkin" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray- dark hover:bg-gray-200">✕</button>
        </div>

        <div class="flex-1 overflow-y-auto py-3 space-y-2" id="walkin-menu-list">
          <!-- Populated by JS -->
        </div>

        <div class="border-t border-gray-light pt-3 space-y-3">
          <input type="text" id="walkin-note" placeholder="Catatan Kasir / Nama Pelanggan (opsional)" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red" />
          
          <div class="flex justify-between items-center">
            <span class="text-sm font-bold text-dark">Total Transaksi</span>
            <span id="walkin-total" class="font-extrabold text-brand-red text-base">Rp 0</span>
          </div>

          <button id="btn-submit-walkin" class="btn-primary w-full py-3 text-sm rounded-xl font-bold">
            🧾 Cetak Struk & Kirim ke Dapur
          </button>
        </div>
      </div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    const modal = document.getElementById('pos-walkin-modal');
    document.getElementById('btn-open-walkin')?.addEventListener('click', () => {
      this._walkInCart = {};
      this._renderWalkInMenuList();
      modal?.classList.remove('hidden');
    });

    document.getElementById('btn-close-walkin')?.addEventListener('click', () => {
      modal?.classList.add('hidden');
    });

    document.getElementById('walkin-menu-list')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-walkin-id]');
      if (!btn) return;
      const id = Number(btn.dataset.walkinId);
      const delta = Number(btn.dataset.delta);
      const m = ERP.DATA.MENU.find(x => x.id === id);
      const current = this._walkInCart[id] || 0;
      const next = current + delta;
      
      if (next > m.stock) {
        ERP.Utils.showToast(`Stok ${m.name} hanya tersisa ${m.stock}!`, '⚠️');
        return;
      }
      
      if (next <= 0) delete this._walkInCart[id];
      else this._walkInCart[id] = next;

      this._renderWalkInMenuList();
    });

    document.getElementById('btn-submit-walkin')?.addEventListener('click', () => {
      const items = Object.keys(this._walkInCart).map(id => ({
        id: Number(id),
        qty: this._walkInCart[id]
      }));

      if (items.length === 0) {
        ERP.Utils.showToast('Pilih minimal 1 menu!', '⚠️');
        return;
      }

      const note = document.getElementById('walkin-note')?.value?.trim() || 'Walk-in Kasir';
      const ok = ERP.App.processWalkInOrder(items, note);
      if (ok) {
        modal?.classList.add('hidden');
        this.render();
      }
    });
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    // Date/time
    const dateEl = document.getElementById('pos-date');
    const timeEl = document.getElementById('pos-time');
    if (dateEl) dateEl.textContent = ERP.Utils.dateToday();
    if (timeEl) timeEl.textContent = ERP.Utils.timeNow();

    // Stats
    const { omzet, orderCount, itemsSold } = ERP.STATE.posStats;
    const avg = orderCount > 0 ? Math.round(omzet / orderCount) : 0;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('pos-omzet',       ERP.Utils.rupiah(omzet));
    set('pos-order-count', orderCount);
    set('pos-avg',         ERP.Utils.rupiah(avg));
    set('pos-items-sold',  itemsSold);

    // Chart & Top Menu
    this._renderChart();
    this._renderTopMenu();

    // New badge
    const newOrders = ERP.STATE.kitchenQueue.filter(o => o.status === 'new');
    const badge     = document.getElementById('pos-new-badge');
    if (badge) badge.classList.toggle('hidden', newOrders.length === 0);

    // Orders list
    this._renderOrdersList();
  },

  _renderChart() {
    const chart = document.getElementById('pos-chart');
    if (!chart) return;
    const data = ERP.DATA.HOURLY;
    const max  = Math.max(...data);
    chart.innerHTML = data.map((v, i) => {
      const pct = Math.round((v / max) * 100);
      return `<div class="chart-bar-item" style="height:${pct}%" title="${['08','09','10','11','12','13','14','15','16','17','18','19'][i]}:00 — ${v} pesanan"></div>`;
    }).join('');
  },

  _renderTopMenu() {
    const container = document.getElementById('pos-top-menu');
    if (!container) return;

    // Accumulate sold items from active state orders
    const counts = {};
    const all = [...ERP.STATE.kitchenQueue, ...ERP.STATE.readyOrders, ...ERP.STATE.doneOrders];
    all.forEach(o => {
      o.items.forEach(i => {
        counts[i.id] = (counts[i.id] || 0) + i.qty;
      });
    });

    let sorted = Object.keys(counts).map(id => {
      const m = ERP.DATA.MENU.find(x => x.id == id);
      return { ...m, count: counts[id] };
    }).sort((a,b) => b.count - a.count);

    // Fallback seed top menu if no orders yet
    if (sorted.length === 0) {
      sorted = [
        { ...ERP.DATA.MENU[0], count: 42 },
        { ...ERP.DATA.MENU[8], count: 35 },
        { ...ERP.DATA.MENU[4], count: 24 },
      ];
    }

    const maxCount = sorted[0]?.count || 1;

    container.innerHTML = sorted.slice(0, 3).map(item => `
      <div class="flex items-center gap-3">
        <img src="${item.img}" class="w-10 h-10 rounded-xl object-cover flex-shrink-0" alt="${item.name}" />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-dark truncate">${item.name}</p>
          <div class="progress-bar mt-1.5"><div class="progress-bar-fill" style="width:${Math.round((item.count/maxCount)*100)}%"></div></div>
        </div>
        <span class="text-xs font-bold text-gray-dark flex-shrink-0">${item.count} pcs</span>
      </div>
    `).join('');
  },

  _renderWalkInMenuList() {
    const list = document.getElementById('walkin-menu-list');
    if (!list) return;

    let total = 0;
    list.innerHTML = ERP.DATA.MENU.map(m => {
      const q = this._walkInCart[m.id] || 0;
      total += q * m.price;
      const isOut = m.stock === 0;

      return `
      <div class="flex items-center justify-between p-2 rounded-xl bg-gray-50 border border-gray-100">
        <div class="flex items-center gap-2.5 flex-1 min-w-0">
          <img src="${m.img}" class="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-dark truncate">${m.name}</p>
            <p class="text-xs text-gray-dark">${ERP.Utils.rupiah(m.price)} · <span class="${m.stock <= 5 ? 'text-amber-600 font-bold' : ''}">Stok: ${m.stock}</span></p>
          </div>
        </div>
        ${isOut ? `<span class="text-xs text-red-500 font-bold px-2">Stok Habis</span>` : `
        <div class="flex items-center gap-2 flex-shrink-0">
          <button class="qty-btn" data-walkin-id="${m.id}" data-delta="-1">−</button>
          <span class="text-xs font-bold w-4 text-center">${q}</span>
          <button class="qty-btn" data-walkin-id="${m.id}" data-delta="1">+</button>
        </div>`}
      </div>`;
    }).join('');

    const totalEl = document.getElementById('walkin-total');
    if (totalEl) totalEl.textContent = ERP.Utils.rupiah(total);
  },

  _renderOrdersList() {
    const list = document.getElementById('pos-orders-list');
    if (!list) return;

    const all = [
      ...ERP.STATE.kitchenQueue,
      ...ERP.STATE.readyOrders,
      ...ERP.STATE.doneOrders,
    ].sort((a, b) => b.id - a.id); // newest first

    if (all.length === 0) {
      list.innerHTML = `<p class="text-sm text-gray-dark text-center py-8 bg-white rounded-2xl border border-gray-light">
        Belum ada pesanan masuk hari ini.</p>`;
      return;
    }

    const statusMap = {
      new:     { label: 'Baru Masuk',     cls: 'status-new',     icon: '🆕' },
      cooking: { label: 'Sedang Dimasak', cls: 'status-cooking', icon: '🔥' },
      ready:   { label: 'Siap Diambil',   cls: 'status-ready',   icon: '✅' },
      done:    { label: 'Diserahkan',      cls: 'status-done',    icon: '🤝' },
    };

    list.innerHTML = all.map(o => {
      const s = statusMap[o.status] || statusMap.new;
      return `
      <div class="card p-3 md:p-4 flex items-center gap-3 md:gap-4">
        <div class="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0 border border-gray-light">
          🧾
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-bold text-dark">${ERP.Utils.formatOrderId(o.id)}</p>
            <span class="status-badge ${s.cls}">${s.icon} ${s.label}</span>
          </div>
          <p class="text-xs text-gray-dark mt-0.5">
            ${o.items.length} jenis · ${ERP.Utils.totalQty(o.items)} item ·
            ${o.time} ·
            ${o.deliveryType === 'delivery' ? '🛵 Delivery' : '🏪 Pickup'}
          </p>
          <p class="text-sm font-extrabold text-dark mt-0.5">${ERP.Utils.rupiah(o.total)}</p>
        </div>
      </div>`;
    }).join('');
  },
};

