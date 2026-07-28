/**
 * utils.js — Shared utility functions
 * Formatting, DOM helpers, cart calculations.
 */

window.ERP = window.ERP || {};

ERP.Utils = {
  /**
   * Format number to Indonesian Rupiah string.
   * @param {number} n
   * @returns {string}
   */
  rupiah(n) {
    return 'Rp\u00A0' + n.toLocaleString('id-ID');
  },

  /**
   * Current time as HH:MM string.
   * @returns {string}
   */
  timeNow() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  },

  /**
   * Today's date as full Indonesian locale string.
   * @returns {string}
   */
  dateToday() {
    return new Date().toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  },

  /**
   * Total number of items across all cart entries.
   * @returns {number}
   */
  cartCount() {
    return Object.values(ERP.STATE.cart).reduce((sum, qty) => sum + qty, 0);
  },

  /**
   * Cart subtotal before fees.
   * @returns {number}
   */
  cartSubtotal() {
    return ERP.DATA.MENU.reduce((sum, m) => sum + (ERP.STATE.cart[m.id] || 0) * m.price, 0);
  },

  /**
   * Update all cart badge elements in the UI.
   */
  updateCartBadge() {
    const count = this.cartCount();
    document.querySelectorAll('[data-cart-badge]').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  /**
   * Show a floating toast notification.
   * @param {string} msg  - Message text
   * @param {string} icon - Emoji icon (default ✅)
   */
  showToast(msg, icon = '✅') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span style="font-size:18px">${icon}</span><span>${msg}</span>`;
    document.body.appendChild(t);

    setTimeout(() => t.remove(), 2800);
  },

  /**
   * Generate a human-readable order ID string.
   * @param {number} id
   * @returns {string}
   */
  formatOrderId(id) {
    return '#' + String(id).padStart(4, '0');
  },

  /**
   * Count items in a given order's item list.
   * @param {Array} items
   * @returns {number}
   */
  totalQty(items) {
    return items.reduce((s, i) => s + i.qty, 0);
  },
};
