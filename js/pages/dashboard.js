/**
 * pages/dashboard.js — Page: Management Dashboard (Role: Owner / Direksi)
 *
 * Responsibilities:
 *  - Central visual command center unifying operational, financial, & sales metrics
 *  - Real-time visibility & Early Problem Detection Radar
 *  - Data-Driven Decision Making & executive KPIs
 */

window.ERP = window.ERP || {};

ERP.Dashboard = {
  mount() {
    document.getElementById('page-view').innerHTML = this._template();
    this.render();
  },

  // ── HTML Template ──────────────────────────────────────────
  _template() {
    return `
    <!-- Page Header -->
    <div class="page-header">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p class="text-xs text-gray-dark font-medium">Pusat Kendali Eksekutif (Management Dashboard)</p>
          <h1 class="text-xl font-extrabold text-dark">Executive Overview — ${ERP.DATA.BRAND.name}</h1>
        </div>
        <div class="flex items-center gap-2">
          <span class="bg-brand-red text-white text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-sm">
            👑 Role: Owner / Direksi
          </span>
        </div>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body space-y-5">

      <!-- Executive KPI Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div class="stat-card border-l-4 border-l-brand-red">
          <p class="text-xs text-gray-dark font-medium">Total Omzet Penjualan</p>
          <p id="dash-omzet" class="text-xl font-extrabold text-dark mt-1">Rp 0</p>
          <p class="text-xs text-green-600 font-semibold mt-0.5">▲ Real-time terintegrasi</p>
        </div>
        <div class="stat-card border-l-4 border-l-green-500">
          <p class="text-xs text-gray-dark font-medium">Laba Bersih Estimasi</p>
          <p id="dash-net-profit" class="text-xl font-extrabold text-green-700 mt-1">Rp 0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">Setelah HPP & Service</p>
        </div>
        <div class="stat-card border-l-4 border-l-amber-500">
          <p class="text-xs text-gray-dark font-medium">Bahan Baku Low-Stock</p>
          <p id="dash-low-stock" class="text-xl font-extrabold text-amber-800 mt-1">0 SKU</p>
          <p class="text-xs text-amber-700 font-semibold mt-0.5">Perlu perhatian</p>
        </div>
        <div class="stat-card border-l-4 border-l-blue-500">
          <p class="text-xs text-gray-dark font-medium">Total Transaksi Sesi</p>
          <p id="dash-total-orders" class="text-xl font-extrabold text-dark mt-1">0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">Online & Walk-in</p>
        </div>
      </div>

      <!-- Radar Peringatan Dini Operasional (Early Problem Detection) -->
      <div class="card p-4 space-y-3">
        <div class="flex justify-between items-center">
          <h3 class="font-extrabold text-dark text-sm flex items-center gap-2">
            <span>🛡️</span> Radar Peringatan Dini Operasional (Operational Radar)
          </h3>
          <span class="text-xs text-gray-dark bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-light">Deteksi Otomatis ERP</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3" id="dash-radar-grid"></div>
      </div>

      <!-- Live Operational Pipeline & Cross-Role Quick Nav -->
      <div class="lg:flex lg:gap-5">

        <!-- Live Pipeline Status -->
        <div class="card p-4 lg:flex-1 space-y-3">
          <h3 class="font-bold text-dark text-sm">Status Pipeline Operasional Real-Time</h3>
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-red-50 border border-red-200 rounded-xl p-3">
              <p class="text-xs text-red-700 font-semibold">Antrian Dapur</p>
              <p id="pipe-kitchen" class="text-2xl font-extrabold text-brand-red mt-1">0</p>
              <p class="text-[10px] text-gray-dark mt-0.5">Pesanan dimasak</p>
            </div>
            <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p class="text-xs text-amber-800 font-semibold">Siap Diambil</p>
              <p id="pipe-ready" class="text-2xl font-extrabold text-amber-800 mt-1">0</p>
              <p class="text-[10px] text-gray-dark mt-0.5">Menunggu pickup</p>
            </div>
            <div class="bg-green-50 border border-green-200 rounded-xl p-3">
              <p class="text-xs text-green-800 font-semibold">Selesai/Diserahkan</p>
              <p id="pipe-done" class="text-2xl font-extrabold text-green-700 mt-1">0</p>
              <p class="text-[10px] text-gray-dark mt-0.5">Transaksi sukses</p>
            </div>
          </div>
        </div>

        <!-- Role POV Quick Jump Buttons -->
        <div class="card p-4 lg:w-80 lg:flex-shrink-0 space-y-3 mt-4 lg:mt-0">
          <h3 class="font-bold text-dark text-sm">Pintas POV Role ERP</h3>
          <p class="text-xs text-gray-dark">Klik untuk berpindah ke tampilan perspektif masing-masing role:</p>
          <div class="space-y-1.5 text-xs">
            <button onclick="ERP.Nav.go('catalog')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>🍽️ POV Pelanggan (eCommerce)</span> ➔
            </button>
            <button onclick="ERP.Nav.go('pos')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>💻 POV Kasir / Admin (POS)</span> ➔
            </button>
            <button onclick="ERP.Nav.go('kitchen')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>🧑‍🍳 POV Tim Dapur (KDS & BoM)</span> ➔
            </button>
            <button onclick="ERP.Nav.go('inventory')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>🗃️ POV Gudang (FEFO Inventory)</span> ➔
            </button>
            <button onclick="ERP.Nav.go('purchasing')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>🛒 POV Purchasing (Vendor PO)</span> ➔
            </button>
            <button onclick="ERP.Nav.go('accounting')" class="w-full text-left p-2 rounded-xl bg-gray-50 hover:bg-gray-100 font-semibold text-dark flex items-center justify-between border border-gray-100">
              <span>📊 POV Akuntan (Laba Rugi)</span> ➔
            </button>
          </div>
        </div>

      </div>

      <div class="h-4"></div>
    </div>`;
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const { omzet, orderCount } = ERP.STATE.posStats;

    // COGS
    const allDone = [...ERP.STATE.kitchenQueue, ...ERP.STATE.readyOrders, ...ERP.STATE.doneOrders];
    let totalCogs = 0;
    allDone.forEach(o => { if (o.cogs) totalCogs += o.cogs; });

    const totalDamagedLoss = ERP.STATE.damagedMaterials.reduce((sum, d) => {
      const mat = ERP.STATE.inventory.find(m => m.id === d.materialId);
      return sum + (d.qty * (mat?.price || 0));
    }, 0);

    const serviceRev = Math.round(omzet * ERP.DATA.SERVICE_RATE);
    const netProfit = omzet - totalCogs + serviceRev - totalDamagedLoss;

    const lowStockItems = ERP.STATE.inventory.filter(m => m.stock <= m.minStock);

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('dash-omzet', ERP.Utils.rupiah(omzet));
    set('dash-net-profit', ERP.Utils.rupiah(netProfit));
    set('dash-low-stock', `${lowStockItems.length} SKU`);
    set('dash-total-orders', orderCount);

    set('pipe-kitchen', ERP.STATE.kitchenQueue.length);
    set('pipe-ready', ERP.STATE.readyOrders.length);
    set('pipe-done', ERP.STATE.doneOrders.length);

    // Render Radar Grid
    const radarGrid = document.getElementById('dash-radar-grid');
    if (radarGrid) {
      radarGrid.innerHTML = `
      <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-1 text-xs">
        <p class="font-bold text-dark flex items-center gap-1">📦 Status Inventori</p>
        ${lowStockItems.length > 0 
          ? `<p class="text-red-600 font-bold">${lowStockItems.length} bahan menyentuh reorder point.</p>`
          : `<p class="text-green-600 font-semibold">Seluruh stok bahan aman & mencukupi.</p>`}
      </div>

      <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-1 text-xs">
        <p class="font-bold text-dark flex items-center gap-1">⚠️ Bahan Rusak / Waste</p>
        ${ERP.STATE.damagedMaterials.length > 0 
          ? `<p class="text-amber-800 font-bold">${ERP.STATE.damagedMaterials.length} laporan bahan rusak terdeteksi.</p>`
          : `<p class="text-green-600 font-semibold">Belum ada laporan kerugian bahan baku.</p>`}
      </div>

      <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-1 text-xs">
        <p class="font-bold text-dark flex items-center gap-1">🛒 Status PO Pembelian</p>
        <p class="text-dark font-semibold">${ERP.STATE.purchaseOrders.length} PO diterbitkan (${ERP.STATE.purchaseOrders.filter(p => p.status === 'Received').length} diterima).</p>
      </div>`;
    }
  },
};
