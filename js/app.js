/**
 * app.js — Application entry point & cross-page orchestration
 *
 * Responsibilities:
 *  - Register all page modules with the router
 *  - Handle processPayment() which spans Cart → POS → Kitchen
 *  - Initialize the app on DOMContentLoaded
 */

window.ERP = window.ERP || {};

ERP.App = {
  /**
   * Process payment from cart page.
   * Creates order object, pushes to kitchenQueue, resets cart,
   * updates POS stats, navigates to POS.
   */
  /**
   * Process payment from cart page.
   * Creates order object, pushes to kitchenQueue, resets cart,
   * updates POS stats, deducts menu stock, records accounting journal, navigates to POS.
   */
  processPayment() {
    if (ERP.Utils.cartCount() === 0) return;

    // Validate menu stock before proceeding
    for (const id in ERP.STATE.cart) {
      const menu = ERP.DATA.MENU.find(m => m.id == id);
      if (menu && ERP.STATE.cart[id] > menu.stock) {
        ERP.Utils.showToast(`Stok ${menu.name} tidak mencukupi (Tersisa: ${menu.stock})`, '⚠️');
        return;
      }
    }

    const btn = document.getElementById('pay-btn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '⏳ Memproses…';
    }

    // Simulate network/payment processing delay
    setTimeout(() => {
      // Build order
      const orderId = ++ERP.STATE.orderIdCtr;
      const items   = Object.keys(ERP.STATE.cart).map(id => {
        const m = ERP.DATA.MENU.find(x => x.id == id);
        const qty = ERP.STATE.cart[id];
        // Deduct finished product stock
        m.stock = Math.max(0, m.stock - qty);
        return { ...m, qty };
      });

      const sub    = ERP.Utils.cartSubtotal();
      const delFee = ERP.STATE.deliveryType === 'delivery' ? ERP.DATA.DELIVERY_FEE : 0;
      const svc    = Math.round(sub * ERP.DATA.SERVICE_RATE);
      const total  = sub + delFee + svc;

      const order = {
        id:           orderId,
        items,
        total,
        deliveryType: ERP.STATE.deliveryType,
        note:         ERP.Cart.getNote(),
        time:         ERP.Utils.timeNow(),
        status:       'new',
        startTime:    null,
        doneTime:     null,
      };

      // Push to kitchen queue
      ERP.STATE.kitchenQueue.push(order);

      // Update POS aggregated stats
      ERP.STATE.posStats.omzet      += total;
      ERP.STATE.posStats.orderCount += 1;
      ERP.STATE.posStats.itemsSold  += items.reduce((s, i) => s + i.qty, 0);

      // Record Accounting Journal Entry
      ERP.STATE.journalEntries.push({
        id: `JRN-${String(ERP.STATE.journalEntries.length + 1).padStart(3, '0')}`,
        date: `${ERP.Utils.dateToday()} ${ERP.Utils.timeNow()}`,
        desc: `Penjualan Daring (${ERP.Utils.formatOrderId(orderId)})`,
        debitAccount: 'Kas / Bank',
        creditAccount: 'Pendapatan Penjualan',
        amount: total,
        type: 'sales'
      });

      // Reset cart & delivery selection
      ERP.STATE.cart         = {};
      ERP.STATE.deliveryType = 'pickup';
      ERP.Utils.updateCartBadge();

      // Notify POS sidebar indicator
      ERP.Nav.notifyPOS();

      // Re-enable button
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '💳 Bayar Sekarang';
      }

      // Show success notification then navigate to POS
      ERP.Utils.showToast(
        `Pesanan ${ERP.Utils.formatOrderId(orderId)} berhasil diproses.`,
        '🎉'
      );
      setTimeout(() => ERP.Nav.go('pos'), 900);
    }, 1400);
  },

  /**
   * Process direct Walk-in order from POS screen
   * @param {Array<{id:number, qty:number}>} cartItems
   * @param {string} note
   */
  processWalkInOrder(cartItems, note = 'Kasir Restoran') {
    if (!cartItems || cartItems.length === 0) return false;

    // Check stock
    for (const item of cartItems) {
      const menu = ERP.DATA.MENU.find(m => m.id == item.id);
      if (menu && item.qty > menu.stock) {
        ERP.Utils.showToast(`Stok ${menu.name} kurang! (Tersisa: ${menu.stock})`, '⚠️');
        return false;
      }
    }

    const orderId = ++ERP.STATE.orderIdCtr;
    const items = cartItems.map(item => {
      const m = ERP.DATA.MENU.find(x => x.id == item.id);
      m.stock = Math.max(0, m.stock - item.qty);
      return { ...m, qty: item.qty };
    });

    const sub = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const svc = Math.round(sub * ERP.DATA.SERVICE_RATE);
    const total = sub + svc;

    const order = {
      id: orderId,
      items,
      total,
      deliveryType: 'pickup',
      note: note || 'Kasir Restoran',
      time: ERP.Utils.timeNow(),
      status: 'new',
      startTime: null,
      doneTime: null,
    };

    ERP.STATE.kitchenQueue.push(order);

    ERP.STATE.posStats.omzet += total;
    ERP.STATE.posStats.orderCount += 1;
    ERP.STATE.posStats.itemsSold += items.reduce((s, i) => s + i.qty, 0);

    // Record Journal Entry
    ERP.STATE.journalEntries.push({
      id: `JRN-${String(ERP.STATE.journalEntries.length + 1).padStart(3, '0')}`,
      date: `${ERP.Utils.dateToday()} ${ERP.Utils.timeNow()}`,
      desc: `Penjualan Kasir Restoran (${ERP.Utils.formatOrderId(orderId)})`,
      debitAccount: 'Kas Kasir',
      creditAccount: 'Pendapatan Penjualan',
      amount: total,
      type: 'sales'
    });

    ERP.Utils.showToast(`Pesanan ${ERP.Utils.formatOrderId(orderId)} berhasil dibuat.`, '✅');
    return true;
  },

  /**
   * Register all page modules and perform initial navigation.
   */
  init() {
    // Register all role-based pages with the router
    if (ERP.Dashboard) ERP.Nav.register('dashboard', ERP.Dashboard);
    if (ERP.Catalog)   ERP.Nav.register('catalog',   ERP.Catalog);
    if (ERP.Cart)      ERP.Nav.register('cart',      ERP.Cart);
    if (ERP.POS)       ERP.Nav.register('pos',       ERP.POS);
    if (ERP.Kitchen)   ERP.Nav.register('kitchen',   ERP.Kitchen);
    if (ERP.Orders)    ERP.Nav.register('orders',    ERP.Orders);
    if (ERP.Inventory) ERP.Nav.register('inventory', ERP.Inventory);
    if (ERP.Purchasing)ERP.Nav.register('purchasing',ERP.Purchasing);
    if (ERP.Accounting)ERP.Nav.register('accounting',ERP.Accounting);

    // Initialize cart badge
    ERP.Utils.updateCartBadge();

    // Default home page is Dashboard if available, else Catalog
    ERP.Nav.go(ERP.Dashboard ? 'dashboard' : 'catalog');
  },
};

// ── Bootstrap ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => ERP.App.init());

