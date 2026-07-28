/**
 * pages/purchasing.js — Page: Modul Purchasing (Bagian Pembelian)
 *
 * Responsibilities:
 *  - Display Low-Stock Warnings triggered from Inventory
 *  - Supplier price comparisons & lead time
 *  - Create Purchase Order (PO) flow
 *  - Receive Goods (Terima Barang) action: replenishes Inventory stock & records accounting journal
 */

window.ERP = window.ERP || {};

ERP.Purchasing = {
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
          <p class="text-xs text-gray-dark font-medium">Pengadaan & Supplier (Purchasing)</p>
          <h2 class="text-xl font-extrabold text-dark">Purchase Orders & Low Stock Alert</h2>
        </div>
        <button id="btn-open-po" class="btn-primary px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm">
          <span>📝</span> Buat Purchase Order (PO)
        </button>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body space-y-5">

      <!-- Low stock alerts banner -->
      <div id="purchasing-alerts-container"></div>

      <!-- Supplier Comparison Grid -->
      <div class="card p-4 space-y-3">
        <h3 class="font-bold text-dark text-sm">Perbandingan Harga Pemasok (Vendor Comparison)</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" id="supplier-comparison-grid"></div>
      </div>

      <!-- Purchase Orders Table -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-gray-light flex items-center justify-between flex-wrap gap-2">
          <h3 class="font-bold text-dark text-sm">Riwayat Purchase Order (PO)</h3>
          <span class="text-xs text-gray-dark bg-gray-50 px-2 py-1 rounded-lg border border-gray-light">Terintegrasi Keuangan & Gudang</span>
        </div>
        <div class="overflow-x-auto">
          <table class="orders-table">
            <thead>
              <tr>
                <th>No. PO</th>
                <th>Pemasok</th>
                <th>Item & Kuantitas</th>
                <th>Tanggal</th>
                <th>Total Nilai</th>
                <th>Status</th>
                <th>Aksi Operasional</th>
              </tr>
            </thead>
            <tbody id="po-table-body"></tbody>
          </table>
        </div>
      </div>

      <div class="h-4"></div>
    </div>

    <!-- Create PO Modal -->
    <div id="po-modal" class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 flex flex-col shadow-2xl">
        <div class="flex justify-between items-center pb-3 border-b border-gray-light">
          <div>
            <h3 class="font-extrabold text-lg text-dark">Buat Purchase Order Baru</h3>
            <p class="text-xs text-gray-dark">Pilih vendor & barang yang dibutuhkan</p>
          </div>
          <button id="btn-close-po" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-dark hover:bg-gray-200">✕</button>
        </div>

        <div class="py-4 space-y-3">
          <div>
            <label class="text-xs font-bold text-dark block mb-1">Pilih Pemasok</label>
            <select id="po-supplier-select" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red">
              ${ERP.DATA.SUPPLIERS.map(s => `<option value="${s.id}">${s.name} (Lead Time: ${s.leadTimeDays} hr)</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="text-xs font-bold text-dark block mb-1">Pilih Barang yang Dibeli</label>
            <select id="po-item-select" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red">
              <!-- Populated dynamically -->
            </select>
          </div>

          <div>
            <label class="text-xs font-bold text-dark block mb-1">Jumlah Pembelian (Kuantitas)</label>
            <input type="number" step="1" min="1" id="po-qty-input" value="10" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red" />
          </div>
        </div>

        <div class="pt-2 border-t border-gray-light flex justify-end gap-2">
          <button id="btn-cancel-po" class="px-4 py-2 text-xs font-bold rounded-xl border border-gray-light text-gray-dark">Batal</button>
          <button id="btn-submit-po" class="btn-primary px-5 py-2 text-xs font-bold rounded-xl">Kirim PO ke Pemasok</button>
        </div>
      </div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    const modal = document.getElementById('po-modal');
    const supplierSelect = document.getElementById('po-supplier-select');

    document.getElementById('btn-open-po')?.addEventListener('click', () => {
      this._updatePoItemSelect();
      modal?.classList.remove('hidden');
    });

    document.getElementById('btn-close-po')?.addEventListener('click', () => modal?.classList.add('hidden'));
    document.getElementById('btn-cancel-po')?.addEventListener('click', () => modal?.classList.add('hidden'));

    supplierSelect?.addEventListener('change', () => this._updatePoItemSelect());

    document.getElementById('btn-submit-po')?.addEventListener('click', () => {
      const suppId = supplierSelect?.value;
      const supp = ERP.DATA.SUPPLIERS.find(s => s.id === suppId);
      const itemIdx = Number(document.getElementById('po-item-select')?.value || '0');
      const itemData = supp?.items[itemIdx];
      const qty = parseFloat(document.getElementById('po-qty-input')?.value || '1');

      if (!supp || !itemData || qty <= 0) return;

      const total = qty * itemData.price;
      const newPo = {
        id: `PO-${++ERP.STATE.poIdCtr}`,
        supplierId: supp.id,
        supplierName: supp.name,
        items: [{ materialId: itemData.materialId, name: itemData.name, qty, unit: itemData.unit, price: itemData.price }],
        total,
        status: 'Approved',
        date: ERP.Utils.dateToday(),
      };

      ERP.STATE.purchaseOrders.unshift(newPo);
      ERP.Utils.showToast(`Purchase Order ${newPo.id} berhasil diterbitkan! 📝`, '✅');
      modal?.classList.add('hidden');
      this.render();
    });

    document.getElementById('po-table-body')?.addEventListener('click', e => {
      const receiveBtn = e.target.closest('[data-receive-id]');
      if (receiveBtn) this.receiveGoods(receiveBtn.dataset.receiveId);
    });
  },

  _updatePoItemSelect() {
    const suppId = document.getElementById('po-supplier-select')?.value;
    const supp = ERP.DATA.SUPPLIERS.find(s => s.id === suppId);
    const itemSelect = document.getElementById('po-item-select');
    if (itemSelect && supp) {
      itemSelect.innerHTML = supp.items.map((it, idx) => `
        <option value="${idx}">${it.name} - ${ERP.Utils.rupiah(it.price)} / ${it.unit}</option>
      `).join('');
    }
  },

  // ── Receive Goods Action ───────────────────────────────────
  receiveGoods(poId) {
    const po = ERP.STATE.purchaseOrders.find(p => p.id === poId);
    if (!po || po.status === 'Received') return;

    po.status = 'Received';

    // Replenish stock in inventory
    po.items.forEach(item => {
      const mat = ERP.STATE.inventory.find(m => m.id === item.materialId);
      if (mat) {
        mat.stock += item.qty;
      }
    });

    // Record Accounting Journal Entry
    ERP.STATE.journalEntries.push({
      id: `JRN-${String(ERP.STATE.journalEntries.length + 1).padStart(3, '0')}`,
      date: `${ERP.Utils.dateToday()} ${ERP.Utils.timeNow()}`,
      desc: `Penerimaan Barang Pembelian (${po.id})`,
      debitAccount: 'Persediaan Bahan Baku',
      creditAccount: 'Kas / Utang Pembelian',
      amount: po.total,
      type: 'purchasing'
    });

    ERP.Utils.showToast(`Barang ${po.id} diterima! Stok gudang bertambah. 📦`, '✅');
    this.render();
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    // Check low stock items from inventory
    const lowStockItems = ERP.STATE.inventory.filter(m => m.stock <= m.minStock);
    const alertBox = document.getElementById('purchasing-alerts-container');

    if (alertBox) {
      if (lowStockItems.length === 0) {
        alertBox.innerHTML = `
        <div class="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-between text-green-800 text-xs">
          <div class="flex items-center gap-2">
            <span class="text-base">✅</span>
            <span class="font-bold">Seluruh persediaan bahan baku dalam batas aman. Tidak ada reorder mendesak.</span>
          </div>
        </div>`;
      } else {
        alertBox.innerHTML = `
        <div class="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-2 text-xs">
          <div class="flex items-center gap-2 text-red-700 font-extrabold">
            <span class="text-base">🚨</span>
            <span>PERINGATAN STOK MINIMUM (LOW-STOCK WARNING)</span>
          </div>
          <p class="text-gray-dark">Bahan berikut berada pada atau di bawah batas *Reorder Point*. Segera terbitkan Purchase Order:</p>
          <div class="flex flex-wrap gap-2 pt-1">
            ${lowStockItems.map(m => `
              <span class="bg-white border border-red-300 text-red-700 font-bold px-3 py-1 rounded-xl shadow-sm">
                ${m.name}: ${m.stock.toFixed(1)} ${m.unit} (Min: ${m.minStock} ${m.unit})
              </span>
            `).join('')}
          </div>
        </div>`;
      }
    }

    // Render Suppliers Comparison
    const suppGrid = document.getElementById('supplier-comparison-grid');
    if (suppGrid) {
      suppGrid.innerHTML = ERP.DATA.SUPPLIERS.map(s => `
      <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs space-y-2">
        <div class="flex justify-between items-start">
          <p class="font-bold text-dark text-sm">${s.name}</p>
          <span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">Lead Time: ${s.leadTimeDays} hr</span>
        </div>
        <p class="text-gray-dark">📞 ${s.contact}</p>
        <div class="border-t border-gray-200 pt-2 space-y-1">
          ${s.items.map(it => `
            <div class="flex justify-between text-dark">
              <span>${it.name}</span>
              <span class="font-bold text-brand-red">${ERP.Utils.rupiah(it.price)} / ${it.unit}</span>
            </div>
          `).join('')}
        </div>
      </div>`).join('');
    }

    // Render PO Table Body
    const tbody = document.getElementById('po-table-body');
    if (tbody) {
      if (ERP.STATE.purchaseOrders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-xs text-gray-dark">Belum ada dokumen PO diterbitkan.</td></tr>`;
        return;
      }

      tbody.innerHTML = ERP.STATE.purchaseOrders.map(po => {
        const isReceived = po.status === 'Received';
        const statusCls = isReceived ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';

        return `
        <tr>
          <td class="font-extrabold text-dark text-xs">${po.id}</td>
          <td class="font-bold text-dark text-sm">${po.supplierName}</td>
          <td class="text-xs text-dark">
            ${po.items.map(i => `${i.name} (${i.qty} ${i.unit})`).join(', ')}
          </td>
          <td class="text-xs text-gray-dark">${po.date}</td>
          <td class="font-extrabold text-dark">${ERP.Utils.rupiah(po.total)}</td>
          <td><span class="status-badge ${statusCls}">${isReceived ? '✅ Diterima (Received)' : '⏳ Terbit (Approved)'}</span></td>
          <td>
            ${!isReceived ? `
              <button class="btn-success px-3 py-1.5 text-xs rounded-lg font-bold flex items-center gap-1" data-receive-id="${po.id}">
                <span>📦</span> Terima Barang
              </button>
            ` : `<span class="text-xs text-gray-dark font-medium">Stok Masuk Gudang</span>`}
          </td>
        </tr>`;
      }).join('');
    }
  },
};
