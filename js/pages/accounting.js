/**
 * pages/accounting.js — Page: Modul Keuangan & Akuntansi (Akuntan)
 *
 * Responsibilities:
 *  - Automatic journal entries (General Ledger)
 *  - Income Statement (Laporan Laba Rugi)
 *  - Dynamic COGS (HPP) calculation from BoM & Purchasing
 *  - Restaurant Tax (PB1 10%) separation & tracking
 */

window.ERP = window.ERP || {};

ERP.Accounting = {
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
          <p class="text-xs text-gray-dark font-medium">Laporan Keuangan & Pembukuan (Accounting)</p>
          <h2 class="text-xl font-extrabold text-dark">Akuntansi, HPP & Laba Rugi</h2>
        </div>
        <div class="text-xs text-gray-dark bg-gray-50 border border-gray-light px-3 py-1.5 rounded-xl font-bold">
          ⚡ Otomatisasi Real-time ERP
        </div>
      </div>
    </div>

    <!-- Page body -->
    <div class="page-body space-y-5">

      <!-- Executive Financial Summary Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Total Pendapatan (Omzet)</p>
          <p id="acc-total-revenue" class="text-xl font-extrabold text-dark mt-1">Rp 0</p>
          <p class="text-xs text-green-600 font-semibold mt-0.5">Penjualan Kotor</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Total HPP Produksi (COGS)</p>
          <p id="acc-total-cogs" class="text-xl font-extrabold text-amber-700 mt-1">Rp 0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">Dihitung dari BoM</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Kewajiban Pajak PB1 (10%)</p>
          <p id="acc-total-tax" class="text-xl font-extrabold text-blue-700 mt-1">Rp 0</p>
          <p class="text-xs text-gray-dark font-medium mt-0.5">Pajak Restoran Terpisah</p>
        </div>
        <div class="stat-card">
          <p class="text-xs text-gray-dark font-medium">Laba Bersih Estimasi</p>
          <p id="acc-net-profit" class="text-xl font-extrabold text-brand-red mt-1">Rp 0</p>
          <p class="text-xs text-green-600 font-bold mt-0.5">Margin Operasional</p>
        </div>
      </div>

      <!-- Income Statement (Laporan Laba Rugi) & Tax breakdown -->
      <div class="lg:flex lg:gap-5">

        <!-- Laporan Laba Rugi Card -->
        <div class="card p-5 lg:flex-1 space-y-4">
          <div class="flex justify-between items-center pb-3 border-b border-gray-light">
            <h3 class="font-extrabold text-dark text-base">Laporan Laba Rugi (Income Statement)</h3>
            <span class="text-xs text-gray-dark font-semibold">Periode Sesi Aktif</span>
          </div>

          <div class="space-y-2 text-sm">
            <div class="flex justify-between items-center py-1">
              <span class="text-dark font-semibold">1. Pendapatan Penjualan Makanan & Minuman</span>
              <span id="pnl-revenue" class="font-bold text-dark">Rp 0</span>
            </div>

            <div class="flex justify-between items-center py-1 text-gray-dark pl-4 border-l-2 border-amber-300">
              <span>Kurangi: Harga Pokok Penjualan (HPP Bahan Baku BoM)</span>
              <span id="pnl-cogs" class="font-semibold text-amber-800">- Rp 0</span>
            </div>

            <div class="flex justify-between items-center py-2 bg-gray-50 px-3 rounded-xl font-extrabold text-dark border border-gray-200">
              <span>LABA KOTOR (Gross Profit)</span>
              <span id="pnl-gross-profit" class="text-brand-red">Rp 0</span>
            </div>

            <div class="flex justify-between items-center py-1 text-gray-dark">
              <span>+ Pendapatan Biaya Layanan (Service Charge 5%)</span>
              <span id="pnl-service" class="font-semibold text-green-700">+ Rp 0</span>
            </div>

            <div class="flex justify-between items-center py-1 text-gray-dark">
              <span>- Potongan Kerusakan Bahan Baku (Damaged Loss)</span>
              <span id="pnl-damaged" class="font-semibold text-red-600">- Rp 0</span>
            </div>

            <div class="border-t-2 border-dark pt-3 flex justify-between items-center font-extrabold text-base">
              <span class="text-dark">ESTIMASI LABA BERSIH (Net Profit)</span>
              <span id="pnl-net-profit" class="text-brand-red text-lg">Rp 0</span>
            </div>
          </div>
        </div>

        <!-- PB1 Tax Breakdown Card -->
        <div class="card p-5 lg:w-80 lg:flex-shrink-0 space-y-3 mt-4 lg:mt-0">
          <h3 class="font-bold text-dark text-sm border-b border-gray-light pb-2">Analisis Pajak Restoran (PB1)</h3>
          <p class="text-xs text-gray-dark leading-relaxed">
            Sesuai rekomendasi <span class="font-bold text-dark">flow.md</span>, komponen Pajak Restoran (PB1 10%) dipisahkan secara otomatis dari pendapatan bersih agar laporan keuangan bersih & presisi.
          </p>

          <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2 text-xs">
            <div class="flex justify-between text-blue-900">
              <span>Dasar Pengenaan Pajak (DPP):</span>
              <span id="tax-dpp" class="font-bold">Rp 0</span>
            </div>
            <div class="flex justify-between text-blue-900">
              <span>Tarif PB1:</span>
              <span class="font-bold">10%</span>
            </div>
            <div class="border-t border-blue-200 pt-1.5 flex justify-between font-extrabold text-blue-900 text-sm">
              <span>Total Pajak Terutang:</span>
              <span id="tax-amount">Rp 0</span>
            </div>
          </div>
        </div>

      </div>

      <!-- Automated General Ledger Journal Table -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-gray-light flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 class="font-bold text-dark text-sm">Jurnal Umum Otomatis (General Ledger)</h3>
            <p class="text-xs text-gray-dark">Pencatatan ganda (Double-entry) terakumulasi dari seluruh modul</p>
          </div>
          <span class="text-xs text-gray-dark bg-gray-50 px-2 py-1 rounded-lg border border-gray-light">Real-time ERP Audit Trail</span>
        </div>

        <div class="overflow-x-auto">
          <table class="orders-table">
            <thead>
              <tr>
                <th>No. Jurnal</th>
                <th>Waktu Transaksi</th>
                <th>Keterangan Transaksi</th>
                <th>Akun Debit</th>
                <th>Akun Kredit</th>
                <th>Nominal (IDR)</th>
              </tr>
            </thead>
            <tbody id="journal-table-body"></tbody>
          </table>
        </div>
      </div>

      <div class="h-4"></div>
    </div>`;
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const { omzet } = ERP.STATE.posStats;

    // Calculate total COGS from finished orders
    const allDone = [...ERP.STATE.kitchenQueue, ...ERP.STATE.readyOrders, ...ERP.STATE.doneOrders];
    let totalCogs = 0;
    allDone.forEach(o => {
      if (o.cogs) totalCogs += o.cogs;
    });

    // Damaged materials loss
    const totalDamagedLoss = ERP.STATE.damagedMaterials.reduce((sum, d) => {
      const mat = ERP.STATE.inventory.find(m => m.id === d.materialId);
      return sum + (d.qty * (mat?.price || 0));
    }, 0);

    const serviceRevenue = Math.round(omzet * ERP.DATA.SERVICE_RATE);
    const taxPB1 = Math.round(omzet * ERP.DATA.TAX_RATE);
    const grossProfit = omzet - totalCogs;
    const netProfit = grossProfit + serviceRevenue - totalDamagedLoss;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('acc-total-revenue', ERP.Utils.rupiah(omzet));
    set('acc-total-cogs', ERP.Utils.rupiah(totalCogs));
    set('acc-total-tax', ERP.Utils.rupiah(taxPB1));
    set('acc-net-profit', ERP.Utils.rupiah(netProfit));

    set('pnl-revenue', ERP.Utils.rupiah(omzet));
    set('pnl-cogs', `- ${ERP.Utils.rupiah(totalCogs)}`);
    set('pnl-gross-profit', ERP.Utils.rupiah(grossProfit));
    set('pnl-service', `+ ${ERP.Utils.rupiah(serviceRevenue)}`);
    set('pnl-damaged', `- ${ERP.Utils.rupiah(totalDamagedLoss)}`);
    set('pnl-net-profit', ERP.Utils.rupiah(netProfit));

    set('tax-dpp', ERP.Utils.rupiah(omzet));
    set('tax-amount', ERP.Utils.rupiah(taxPB1));

    // Render Journal Table
    const tbody = document.getElementById('journal-table-body');
    if (tbody) {
      if (ERP.STATE.journalEntries.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-xs text-gray-dark">Belum ada entri jurnal.</td></tr>`;
        return;
      }

      const entries = [...ERP.STATE.journalEntries].reverse();
      tbody.innerHTML = entries.map(j => `
        <tr>
          <td class="font-extrabold text-dark text-xs">${j.id}</td>
          <td class="text-xs text-gray-dark">${j.date}</td>
          <td class="font-bold text-dark text-sm">${j.desc}</td>
          <td class="text-xs text-blue-700 font-semibold">${j.debitAccount}</td>
          <td class="text-xs text-amber-800 font-semibold">${j.creditAccount}</td>
          <td class="font-extrabold text-dark text-sm">${ERP.Utils.rupiah(j.amount)}</td>
        </tr>
      `).join('');
    }
  },
};
