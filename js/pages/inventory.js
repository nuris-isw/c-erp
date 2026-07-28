/**
 * pages/inventory.js — Page: Manajemen Inventori & Bahan Baku (Manajer Gudang)
 *
 * Responsibilities:
 *  - Display raw materials list sorted by FEFO (First Expired, First Out)
 *  - Visual status indicators (Safe vs Low Stock / Reorder Point)
 *  - Stock Opname / manual adjustment modal
 *  - Overview of Bill of Materials (BoM) per menu
 */

window.ERP = window.ERP || {};

ERP.Inventory = {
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
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p class="text-xs text-gray-dark font-medium">Manajemen Gudang & FEFO</p>
          <h2 class="text-xl font-extrabold text-dark">Stok Bahan Baku (Inventory)</h2>
        </div>
        <button id="btn-open-opname" class="btn-primary px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm">
          <span>✏️</span> Stock Opname / Adjust
        </button>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body space-y-5">

      <!-- Summary KPI Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Total SKU Bahan</p>
          <p id="inv-total-sku" class="text-xl font-extrabold text-dark mt-1">0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">jenis bahan baku</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Stok Kritis (Low Stock)</p>
          <p id="inv-low-stock-cnt" class="text-xl font-extrabold text-red-600 mt-1">0</p>
          <p class="text-xs text-red-500 font-semibold mt-0.5">Perlu Reorder</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Nilai Total Persediaan</p>
          <p id="inv-total-value" class="text-xl font-extrabold text-dark mt-1">Rp 0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">berdasarkan HPP</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Metode Pengeluaran</p>
          <p class="text-lg font-extrabold text-brand-red mt-1">FEFO</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">First Expired, First Out</p>
        </div>
      </div>

      <!-- Main inventory table -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-gray-light flex items-center justify-between flex-wrap gap-2">
          <h3 class="font-bold text-dark text-sm">Daftar Bahan Baku & Tanggal Kedaluwarsa</h3>
          <span class="text-xs text-gray-dark bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-light">Urutan FEFO (Exp Terdekat)</span>
        </div>
        <div class="overflow-x-auto">
          <table class="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Bahan Baku</th>
                <th>Stok Saat Ini</th>
                <th>Stok Minimum</th>
                <th>Kedaluwarsa (FEFO)</th>
                <th>Status</th>
                <th>Harga Dasar / Satuan</th>
              </tr>
            </thead>
            <tbody id="inventory-table-body"></tbody>
          </table>
        </div>
      </div>

      <!-- Bill of Materials (BoM) Reference Section -->
      <div class="card p-4">
        <h3 class="font-bold text-dark text-sm mb-3">Formula BoM (Bill of Materials) Per Menu</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" id="bom-cards-grid"></div>
      </div>

      <div class="h-4"></div>
    </div>

    <!-- Stock Opname Modal -->
    <div id="opname-modal" class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 flex flex-col shadow-2xl">
        <div class="flex justify-between items-center pb-3 border-b border-gray-light">
          <div>
            <h3 class="font-extrabold text-lg text-dark">Stock Opname Manual</h3>
            <p class="text-xs text-gray-dark">Sesuaikan fisik stok di gudang</p>
          </div>
          <button id="btn-close-opname" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-dark hover:bg-gray-200">✕</button>
        </div>

        <div class="py-4 space-y-3">
          <div>
            <label class="text-xs font-bold text-dark block mb-1">Pilih Bahan Baku</label>
            <select id="opname-material-select" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red">
              ${ERP.STATE.inventory.map(m => `<option value="${m.id}">${m.name} (${m.unit})</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="text-xs font-bold text-dark block mb-1">Stok Fisik Baru</label>
            <input type="number" step="0.1" min="0" id="opname-qty-input" value="10.0" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red" />
          </div>
        </div>

        <div class="pt-2 border-t border-gray-light flex justify-end gap-2">
          <button id="btn-cancel-opname" class="px-4 py-2 text-xs font-bold rounded-xl border border-gray-light text-gray-dark">Batal</button>
          <button id="btn-submit-opname" class="btn-primary px-5 py-2 text-xs font-bold rounded-xl">Update Stok</button>
        </div>
      </div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    const modal = document.getElementById('opname-modal');
    document.getElementById('btn-open-opname')?.addEventListener('click', () => modal?.classList.remove('hidden'));
    document.getElementById('btn-close-opname')?.addEventListener('click', () => modal?.classList.add('hidden'));
    document.getElementById('btn-cancel-opname')?.addEventListener('click', () => modal?.classList.add('hidden'));

    document.getElementById('btn-submit-opname')?.addEventListener('click', () => {
      const matId = Number(document.getElementById('opname-material-select')?.value);
      const newQty = parseFloat(document.getElementById('opname-qty-input')?.value || '0');

      const mat = ERP.STATE.inventory.find(m => m.id === matId);
      if (mat) {
        mat.stock = Math.max(0, newQty);
        ERP.Utils.showToast(`Stok ${mat.name} diperbarui menjadi ${mat.stock} ${mat.unit}`, '✏️');
        modal?.classList.add('hidden');
        this.render();
      }
    });
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    // FEFO Sort: Expiry date ascending (earliest expiry first)
    const materials = [...ERP.STATE.inventory].sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

    const totalSku = materials.length;
    const lowStockCnt = materials.filter(m => m.stock <= m.minStock).length;
    const totalVal = materials.reduce((sum, m) => sum + (m.stock * m.price), 0);

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('inv-total-sku', totalSku);
    set('inv-low-stock-cnt', lowStockCnt);
    set('inv-total-value', ERP.Utils.rupiah(Math.round(totalVal)));

    // Render Table Body
    const tbody = document.getElementById('inventory-table-body');
    if (tbody) {
      tbody.innerHTML = materials.map(m => {
        const isLow = m.stock <= m.minStock;
        const isCritical = m.stock <= (m.minStock * 0.5);
        const statusCls = isCritical ? 'bg-red-100 text-red-700' : isLow ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-700';
        const statusLbl = isCritical ? '🚨 Stok Kritis' : isLow ? '⚠️ Low Stock' : '✅ Aman';

        return `
        <tr>
          <td class="font-bold text-gray-dark text-xs">MAT-${m.id}</td>
          <td class="font-bold text-dark text-sm">${m.name}</td>
          <td class="font-extrabold text-dark">${m.stock.toFixed(1)} <span class="text-xs font-normal text-gray-dark">${m.unit}</span></td>
          <td class="text-xs text-gray-dark">${m.minStock.toFixed(1)} ${m.unit}</td>
          <td class="text-xs font-medium ${new Date(m.expiry) < new Date('2026-08-01') ? 'text-red-600 font-bold' : 'text-gray-dark'}">
            📅 ${m.expiry}
          </td>
          <td><span class="status-badge ${statusCls}">${statusLbl}</span></td>
          <td class="text-xs text-dark font-semibold">${ERP.Utils.rupiah(m.price)} / ${m.unit}</td>
        </tr>`;
      }).join('');
    }

    // Render BoM Grid
    const bomGrid = document.getElementById('bom-cards-grid');
    if (bomGrid) {
      bomGrid.innerHTML = ERP.DATA.MENU.map(m => {
        const reqs = ERP.DATA.BOM[m.id] || [];
        return `
        <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs">
          <div class="flex items-center gap-2 mb-2 pb-1 border-b border-gray-200">
            <img src="${m.img}" class="w-7 h-7 rounded-lg object-cover" />
            <p class="font-bold text-dark truncate">${m.name}</p>
          </div>
          <div class="space-y-1 text-gray-dark">
            ${reqs.map(r => {
              const mat = ERP.STATE.inventory.find(x => x.id === r.materialId);
              return `<div class="flex justify-between">
                <span>• ${mat?.name || 'Bahan'}</span>
                <span class="font-semibold text-dark">${r.qty} ${mat?.unit || ''}</span>
              </div>`;
            }).join('')}
          </div>
        </div>`;
      }).join('');
    }
  },
};
