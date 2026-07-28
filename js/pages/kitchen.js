/**
 * pages/kitchen.js — Page 4: Kitchen Display System (KDS)
 *
 * Responsibilities:
 *  - Display active kitchen queue in card grid
 *  - Touch-friendly large buttons for "Mulai Masak" / "Selesai Masak"
 *  - Update order status: new → cooking → ready (moves to orders page)
 *  - Real-time clock display
 *  - Optimized for tablet/touchscreen horizontal layout
 */

window.ERP = window.ERP || {};

ERP.Kitchen = {
  _clockInterval: null,

  mount() {
    document.getElementById('page-view').innerHTML = this._template();
    this._startClock();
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
          <p class="text-xs text-gray-dark font-medium">Antrian Dapur</p>
          <h2 class="text-xl font-extrabold text-dark">Kitchen Display System</h2>
        </div>
        <div class="flex items-center gap-3">
          <button id="btn-open-damage" class="bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
            <span>⚠️</span> Laporkan Bahan Rusak
          </button>
          <!-- Live clock -->
          <div class="bg-dark text-white px-4 py-2 rounded-xl font-bold text-lg tabular-nums" id="kds-clock">00:00</div>
        </div>
      </div>

      <!-- Legend + Summary bar -->
      <div class="flex items-center justify-between mt-3 flex-wrap gap-2">
        <div class="flex gap-4">
          <span class="flex items-center gap-1.5 text-xs font-semibold text-gray-dark">
            <span class="w-3 h-3 rounded-sm bg-brand-red inline-block"></span> Baru
          </span>
          <span class="flex items-center gap-1.5 text-xs font-semibold text-gray-dark">
            <span class="w-3 h-3 rounded-sm bg-amber-400 inline-block"></span> Memasak
          </span>
          <span class="flex items-center gap-1.5 text-xs font-semibold text-gray-dark">
            <span class="w-3 h-3 rounded-sm bg-green-500 inline-block"></span> Selesai
          </span>
        </div>
        <div class="flex gap-2">
          <span class="bg-brand-red/10 text-brand-red text-xs font-bold px-3 py-1 rounded-full" id="kds-count-new">0 Baru</span>
          <span class="bg-amber-400/15 text-amber-700 text-xs font-bold px-3 py-1 rounded-full" id="kds-count-cooking">0 Memasak</span>
        </div>
      </div>
    </div>

    <!-- Queue body -->
    <div class="page-body">
      <div id="kitchen-queue" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
      <div class="h-4"></div>
    </div>

    <!-- Modal Report Damaged Material -->
    <div id="damage-modal" class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 flex flex-col shadow-2xl">
        <div class="flex justify-between items-center pb-3 border-b border-gray-light">
          <div>
            <h3 class="font-extrabold text-lg text-dark">Laporkan Bahan Baku Rusak</h3>
            <p class="text-xs text-gray-dark">Pengurangan stok persediaan bahan rusak</p>
          </div>
          <button id="btn-close-damage" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-dark hover:bg-gray-200">✕</button>
        </div>

        <div class="py-4 space-y-3">
          <div>
            <label class="text-xs font-bold text-dark block mb-1">Pilih Bahan Baku</label>
            <select id="damage-material-select" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red">
              ${ERP.STATE.inventory.map(m => `<option value="${m.id}">${m.name} (Tersisa: ${m.stock.toFixed(1)} ${m.unit})</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="text-xs font-bold text-dark block mb-1">Jumlah Rusak</label>
            <input type="number" step="0.1" min="0.1" id="damage-qty-input" value="1.0" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red" />
          </div>

          <div>
            <label class="text-xs font-bold text-dark block mb-1">Keterangan Alasan</label>
            <input type="text" id="damage-reason-input" placeholder="Contoh: Kemasan rusak, busuk, kedaluwarsa" class="w-full text-xs p-2.5 rounded-xl border border-gray-light focus:outline-none focus:border-brand-red" />
          </div>
        </div>

        <div class="pt-2 border-t border-gray-light flex justify-end gap-2">
          <button id="btn-cancel-damage" class="px-4 py-2 text-xs font-bold rounded-xl border border-gray-light text-gray-dark">Batal</button>
          <button id="btn-submit-damage" class="btn-primary px-5 py-2 text-xs font-bold rounded-xl">Simpan Laporan</button>
        </div>
      </div>
    </div>`;
  },

  // ── Event Bindings ─────────────────────────────────────────
  _bindEvents() {
    const queue = document.getElementById('kitchen-queue');
    queue?.addEventListener('click', e => {
      const startBtn  = e.target.closest('[data-start-id]');
      const finishBtn = e.target.closest('[data-finish-id]');
      if (startBtn)  this.startCooking(Number(startBtn.dataset.startId));
      if (finishBtn) this.finishCooking(Number(finishBtn.dataset.finishId));
    });

    const modal = document.getElementById('damage-modal');
    document.getElementById('btn-open-damage')?.addEventListener('click', () => {
      modal?.classList.remove('hidden');
    });
    document.getElementById('btn-close-damage')?.addEventListener('click', () => {
      modal?.classList.add('hidden');
    });
    document.getElementById('btn-cancel-damage')?.addEventListener('click', () => {
      modal?.classList.add('hidden');
    });

    document.getElementById('btn-submit-damage')?.addEventListener('click', () => {
      const matId = Number(document.getElementById('damage-material-select')?.value);
      const qty = parseFloat(document.getElementById('damage-qty-input')?.value || '0');
      const reason = document.getElementById('damage-reason-input')?.value?.trim() || 'Bahan rusak';

      if (!matId || qty <= 0) {
        ERP.Utils.showToast('Masukkan jumlah yang valid!', '⚠️');
        return;
      }

      const mat = ERP.STATE.inventory.find(m => m.id === matId);
      if (mat) {
        mat.stock = Math.max(0, mat.stock - qty);
        ERP.STATE.damagedMaterials.push({
          id: `DMG-${Date.now()}`,
          date: `${ERP.Utils.dateToday()} ${ERP.Utils.timeNow()}`,
          materialId: mat.id,
          name: mat.name,
          qty,
          unit: mat.unit,
          reason
        });

        ERP.Utils.showToast(`Laporan tersimpan. Stok ${mat.name} berkurang ${qty} ${mat.unit}`, '⚠️');
        modal?.classList.add('hidden');
      }
    });
  },

  // ── Real-time Clock ────────────────────────────────────────
  _startClock() {
    if (this._clockInterval) clearInterval(this._clockInterval);
    this._updateClock();
    this._clockInterval = setInterval(() => this._updateClock(), 1000);
  },

  _updateClock() {
    const el = document.getElementById('kds-clock');
    if (el) {
      el.textContent = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      });
    } else {
      clearInterval(this._clockInterval);
    }
  },

  // ── Render ─────────────────────────────────────────────────
  render() {
    const queue  = document.getElementById('kitchen-queue');
    if (!queue) return;

    const active = ERP.STATE.kitchenQueue.filter(
      o => o.status === 'new' || o.status === 'cooking'
    );

    // Update counters
    const newCnt     = active.filter(o => o.status === 'new').length;
    const cookingCnt = active.filter(o => o.status === 'cooking').length;
    const newEl      = document.getElementById('kds-count-new');
    const cookEl     = document.getElementById('kds-count-cooking');
    if (newEl)  newEl.textContent  = `${newCnt} Baru`;
    if (cookEl) cookEl.textContent = `${cookingCnt} Memasak`;

    if (active.length === 0) {
      queue.innerHTML = `
      <div class="col-span-full text-center py-24">
        <div class="text-6xl mb-4">🧑‍🍳</div>
        <p class="font-bold text-dark text-xl">Tidak Ada Antrian Masak</p>
        <p class="text-sm text-gray-dark mt-2">Semua pesanan telah selesai diproses</p>
      </div>`;
      return;
    }

    queue.innerHTML = active.map(o => this._kdsCardHTML(o)).join('');
  },

  // ── KDS Card HTML ──────────────────────────────────────────
  _kdsCardHTML(o) {
    const isCooking = o.status === 'cooking';
    const elapsed   = this._elapsedMin(o.startTime);

    return `
    <div class="kds-card ${isCooking ? 'cooking' : ''} p-4 md:p-5 flex flex-col" id="kds-${o.id}">

      <!-- Card header -->
      <div class="flex items-start justify-between mb-3">
        <div>
          <p class="font-extrabold text-dark text-lg">${ERP.Utils.formatOrderId(o.id)}</p>
          <p class="text-xs text-gray-dark mt-0.5">
            ${o.time} ·
            ${o.deliveryType === 'delivery' ? '🛵 Layanan Antar' : '🏪 Ambil Sendiri'}
          </p>
        </div>
        <div class="flex flex-col items-end gap-1">
          <span class="status-badge ${isCooking ? 'status-cooking' : 'status-new'}">
            ${isCooking ? '🔥 Memasak' : '🆕 Baru Masuk'}
          </span>
          ${isCooking && elapsed !== null
            ? `<span class="text-xs text-amber-700 font-bold">${elapsed} menit</span>`
            : ''}
        </div>
      </div>

      <!-- Items -->
      <div class="space-y-2 mb-3 flex-1">
        ${o.items.map(i => `
        <div class="flex items-center gap-2.5">
          <img src="${i.img}" class="w-9 h-9 md:w-11 md:h-11 rounded-xl object-cover flex-shrink-0" alt="${i.name}" />
          <p class="text-sm md:text-base text-dark flex-1 font-medium">${i.name}</p>
          <span class="font-extrabold text-base md:text-lg text-brand-red flex-shrink-0">×${i.qty}</span>
        </div>`).join('')}
      </div>

      <!-- Note -->
      ${o.note && o.note !== '-' ? `
      <div class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-3 text-xs text-amber-800 font-medium">
        📝 ${o.note}
      </div>` : ''}

      <!-- Action button — large for touchscreen -->
      ${!isCooking
        ? `<button class="btn-warning w-full py-4 text-base rounded-xl" data-start-id="${o.id}">
             🔥 Mulai Masak
           </button>`
        : `<button class="btn-success w-full py-4 text-base rounded-xl" data-finish-id="${o.id}">
             ✅ Selesai Masak
           </button>`
      }
    </div>`;
  },

  // ── Cook Actions ───────────────────────────────────────────
  startCooking(orderId) {
    const order = ERP.STATE.kitchenQueue.find(o => o.id === orderId);
    if (!order) return;
    order.status    = 'cooking';
    order.startTime = Date.now();
    this.render();
    ERP.Utils.showToast(`${ERP.Utils.formatOrderId(orderId)} mulai dimasak! 🔥`, '👨‍🍳');
  },

  finishCooking(orderId) {
    const idx = ERP.STATE.kitchenQueue.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    const order = ERP.STATE.kitchenQueue.splice(idx, 1)[0];
    order.status   = 'ready';
    order.doneTime = ERP.Utils.timeNow();

    // ── Execute Bill of Materials (BoM) raw material deduction ──
    let totalCogs = 0;
    order.items.forEach(item => {
      const bomList = ERP.DATA.BOM[item.id] || [];
      bomList.forEach(req => {
        const mat = ERP.STATE.inventory.find(m => m.id === req.materialId);
        if (mat) {
          const usedQty = req.qty * item.qty;
          mat.stock = Math.max(0, mat.stock - usedQty);
          totalCogs += usedQty * mat.price;
        }
      });
    });

    order.cogs = Math.round(totalCogs);

    // Record Accounting COGS Journal Entry
    if (order.cogs > 0) {
      ERP.STATE.journalEntries.push({
        id: `JRN-${String(ERP.STATE.journalEntries.length + 1).padStart(3, '0')}`,
        date: `${ERP.Utils.dateToday()} ${ERP.Utils.timeNow()}`,
        desc: `HPP Produksi BoM (${ERP.Utils.formatOrderId(order.id)})`,
        debitAccount: 'Harga Pokok Penjualan (HPP)',
        creditAccount: 'Persediaan Bahan Baku',
        amount: order.cogs,
        type: 'cogs'
      });
    }

    ERP.STATE.readyOrders.push(order);

    this.render();
    ERP.Orders.updateBadge();
    ERP.Utils.showToast(`Pesanan ${ERP.Utils.formatOrderId(orderId)} selesai dimasak.`, '✅');
  },

  // ── Elapsed time helper ────────────────────────────────────
  _elapsedMin(startTime) {
    if (!startTime) return null;
    return Math.max(0, Math.floor((Date.now() - startTime) / 60000));
  },
};

  // ── Elapsed time helper ────────────────────────────────────
  _elapsedMin(startTime) {
    if (!startTime) return null;
    return Math.max(0, Math.floor((Date.now() - startTime) / 60000));
  },
};

