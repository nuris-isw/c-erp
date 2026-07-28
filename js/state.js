/**
 * state.js — Centralized application state
 * Single source of truth for all reactive data.
 * All page modules read/write via this object.
 */

window.ERP = window.ERP || {};

ERP.STATE = {
  /** Current active page ID */
  currentPage: 'catalog',

  /** Cart: { [menuId]: quantity } */
  cart: {},

  /** Active category filter */
  currentCat: 'all',

  /** Search query string */
  searchQ: '',

  /** 'pickup' | 'delivery' */
  deliveryType: 'pickup',

  /** POS aggregated statistics */
  posStats: {
    omzet:      0,
    orderCount: 0,
    itemsSold:  0,
  },

  /** Orders currently in kitchen queue (status: 'new' | 'cooking') */
  kitchenQueue: [],

  /** Orders ready for pickup (status: 'ready') */
  readyOrders: [],

  /** Orders already handed over (status: 'done') */
  doneOrders: [],

  /** Auto-incrementing order ID counter */
  orderIdCtr: 1000,

  /** Inventory materials tracking array */
  inventory: JSON.parse(JSON.stringify(ERP.DATA.RAW_MATERIALS)),

  /** Purchase orders list */
  purchaseOrders: [
    {
      id: 'PO-5001',
      supplierId: 'SUP-02',
      supplierName: 'CV Poultry Fresh',
      items: [{ materialId: 102, name: 'Telur Ayam', qty: 10, unit: 'kg', price: 27000 }],
      total: 270000,
      status: 'Received',
      date: '2026-07-25',
    }
  ],

  /** Journal entries (Accounting) */
  journalEntries: [
    {
      id: 'JRN-001',
      date: '2026-07-25 08:30',
      desc: 'Pembelian Bahan Baku (PO-5001)',
      debitAccount: 'Persediaan Bahan Baku',
      creditAccount: 'Kas / Utang Usaha',
      amount: 270000,
      type: 'purchasing'
    }
  ],

  /** Log of reported damaged materials from Kitchen */
  damagedMaterials: [],

  /** Counter for PO IDs */
  poIdCtr: 5001,
};

