/**
 * data.js — Static data definitions
 * Menu data, image URLs, and chart seed data.
 */

window.ERP = window.ERP || {};

ERP.DATA = {
  /** Brand info */
  BRAND: {
    name:    'Dapur Rasa Nusantara',
    tagline: 'Cita Rasa Asli Nusantara',
    initial: 'D',
  },

  IMG: {
    nasgor: 'assets/images/nasi-goreng.png',
    jajan:  'assets/images/jajanan-tradisional.png',
    esteh:  'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500',
  },

  /** @type {Array<{id:number,name:string,cat:string,price:number,img:string,stock:number,desc:string}>} */
  MENU: [],

  /** Hourly sales seed data (08:00 – 19:00, 12 slots) */
  HOURLY: [8, 22, 38, 55, 70, 62, 90, 78, 65, 50, 35, 20],

  /** Delivery fee in IDR */
  DELIVERY_FEE: 5000,

  /** Service charge rate */
  SERVICE_RATE: 0.05,

  /** Tax rate PB1 (10%) */
  TAX_RATE: 0.10,

  /** Raw materials inventory seed data */
  RAW_MATERIALS: [
    { id: 101, name: 'Beras Premium', unit: 'kg', stock: 25.0, minStock: 10.0, price: 14000, expiry: '2026-08-15' },
    { id: 102, name: 'Telur Ayam', unit: 'kg', stock: 4.0, minStock: 6.0, price: 28000, expiry: '2026-07-30' },
    { id: 103, name: 'Daging Ayam', unit: 'kg', stock: 8.0, minStock: 5.0, price: 38000, expiry: '2026-07-28' },
    { id: 104, name: 'Udang & Cumi', unit: 'kg', stock: 3.0, minStock: 4.0, price: 75000, expiry: '2026-07-29' },
    { id: 105, name: 'Pete Segar', unit: 'kg', stock: 2.0, minStock: 2.0, price: 45000, expiry: '2026-08-01' },
    { id: 106, name: 'Tepung Ketan', unit: 'kg', stock: 15.0, minStock: 5.0, price: 16000, expiry: '2026-11-20' },
    { id: 107, name: 'Gula Merah', unit: 'kg', stock: 10.0, minStock: 3.0, price: 22000, expiry: '2026-10-10' },
    { id: 108, name: 'Kelapa Parut', unit: 'kg', stock: 1.5, minStock: 3.0, price: 18000, expiry: '2026-07-27' },
    { id: 109, name: 'Daun Teh Premium', unit: 'kg', stock: 5.0, minStock: 2.0, price: 50000, expiry: '2027-01-10' },
    { id: 110, name: 'Lemon Segar', unit: 'kg', stock: 3.0, minStock: 2.0, price: 25000, expiry: '2026-08-05' },
    { id: 111, name: 'Susu UHT', unit: 'L', stock: 12.0, minStock: 5.0, price: 19000, expiry: '2026-08-10' },
  ],

  /** Suppliers seed data */
  SUPPLIERS: [
    {
      id: 'SUP-01',
      name: 'PT Sembako Nusantara',
      contact: '0812-3456-7890',
      leadTimeDays: 1,
      items: [
        { materialId: 101, name: 'Beras Premium', unit: 'kg', price: 13500 },
        { materialId: 106, name: 'Tepung Ketan', unit: 'kg', price: 15000 },
        { materialId: 107, name: 'Gula Merah', unit: 'kg', price: 21000 },
      ]
    },
    {
      id: 'SUP-02',
      name: 'CV Poultry Fresh',
      contact: '0813-9876-5432',
      leadTimeDays: 1,
      items: [
        { materialId: 102, name: 'Telur Ayam', unit: 'kg', price: 27000 },
        { materialId: 103, name: 'Daging Ayam', unit: 'kg', price: 36500 },
      ]
    },
    {
      id: 'SUP-03',
      name: 'Toko Bahari Segar',
      contact: '0811-2233-4455',
      leadTimeDays: 2,
      items: [
        { materialId: 104, name: 'Udang & Cumi', unit: 'kg', price: 72000 },
      ]
    },
    {
      id: 'SUP-04',
      name: 'Agro Hasil Tani',
      contact: '0815-6677-8899',
      leadTimeDays: 1,
      items: [
        { materialId: 105, name: 'Pete Segar', unit: 'kg', price: 42000 },
        { materialId: 108, name: 'Kelapa Parut', unit: 'kg', price: 16500 },
        { materialId: 110, name: 'Lemon Segar', unit: 'kg', price: 23000 },
      ]
    },
    {
      id: 'SUP-05',
      name: 'Distributor Teh & Susu',
      contact: '0818-0011-2233',
      leadTimeDays: 1,
      items: [
        { materialId: 109, name: 'Daun Teh Premium', unit: 'kg', price: 48000 },
        { materialId: 111, name: 'Susu UHT', unit: 'L', price: 18000 },
      ]
    }
  ],

  /** Bill of Materials (BoM): material requirements per menu item */
  BOM: {
    1: [{ materialId: 101, qty: 0.15 }, { materialId: 102, qty: 0.10 }, { materialId: 103, qty: 0.05 }], // Nasi Goreng Spesial
    2: [{ materialId: 101, qty: 0.15 }, { materialId: 104, qty: 0.10 }],                                  // Nasi Goreng Seafood
    3: [{ materialId: 101, qty: 0.15 }, { materialId: 102, qty: 0.10 }],                                  // Nasi Goreng Kampung
    4: [{ materialId: 101, qty: 0.15 }, { materialId: 105, qty: 0.05 }, { materialId: 102, qty: 0.05 }],   // Nasi Goreng Pete
    5: [{ materialId: 106, qty: 0.08 }, { materialId: 107, qty: 0.03 }, { materialId: 108, qty: 0.02 }],   // Klepon
    6: [{ materialId: 106, qty: 0.08 }, { materialId: 107, qty: 0.03 }],                                  // Onde-onde
    7: [{ materialId: 106, qty: 0.06 }, { materialId: 107, qty: 0.03 }, { materialId: 108, qty: 0.02 }],   // Dadar Gulung
    8: [{ materialId: 106, qty: 0.08 }, { materialId: 103, qty: 0.05 }],                                  // Lemper Ayam
    9: [{ materialId: 109, qty: 0.01 }, { materialId: 107, qty: 0.02 }],                                  // Es Teh Manis
    10: [{ materialId: 109, qty: 0.01 }, { materialId: 110, qty: 0.03 }],                                 // Es Teh Lemon
    11: [{ materialId: 109, qty: 0.01 }, { materialId: 111, qty: 0.08 }],                                 // Es Teh Susu
    12: [{ materialId: 109, qty: 0.01 }, { materialId: 110, qty: 0.02 }],                                 // Es Teh Peach
  }
};

// Populate menu after IMG is defined
ERP.DATA.MENU = [
  // ── MAKANAN ────────────────────────────────────────────────
  {
    id: 1, cat: 'makanan', stock: 18, price: 28000,
    name: 'Nasi Goreng Spesial',
    desc: 'Nasi goreng telur mata sapi, ayam, dan kerupuk udang',
    img: ERP.DATA.IMG.nasgor,
  },
  {
    id: 2, cat: 'makanan', stock: 10, price: 35000,
    name: 'Nasi Goreng Seafood',
    desc: 'Udang, cumi, dan sayuran segar pilihan bumbu rempah',
    img: ERP.DATA.IMG.nasgor,
  },
  {
    id: 3, cat: 'makanan', stock: 0, price: 22000, // ← Stok habis (demo)
    name: 'Nasi Goreng Kampung',
    desc: 'Resep tradisional dengan bumbu pedesaan asli',
    img: ERP.DATA.IMG.nasgor,
  },
  {
    id: 4, cat: 'makanan', stock: 5, price: 30000,
    name: 'Nasi Goreng Pete',
    desc: 'Nasi goreng khas dengan pete segar dan ikan asin',
    img: ERP.DATA.IMG.nasgor,
  },
  // ── SNACK / JAJANAN ────────────────────────────────────────
  {
    id: 5, cat: 'snack', stock: 30, price: 10000,
    name: 'Klepon',
    desc: 'Bola ketan hijau isi gula merah tabur kelapa parut',
    img: ERP.DATA.IMG.jajan,
  },
  {
    id: 6, cat: 'snack', stock: 24, price: 12000,
    name: 'Onde-onde',
    desc: 'Bola wijen goreng dengan isi kacang hijau manis',
    img: ERP.DATA.IMG.jajan,
  },
  {
    id: 7, cat: 'snack', stock: 15, price: 8000,
    name: 'Dadar Gulung',
    desc: 'Crepe pandan isi kelapa parut gula merah legit',
    img: ERP.DATA.IMG.jajan,
  },
  {
    id: 8, cat: 'snack', stock: 20, price: 15000,
    name: 'Lemper Ayam',
    desc: 'Ketan gurih isi ayam suir berbungkus daun pisang',
    img: ERP.DATA.IMG.jajan,
  },
  // ── MINUMAN ────────────────────────────────────────────────
  {
    id: 9, cat: 'minuman', stock: 50, price: 8000,
    name: 'Es Teh Manis',
    desc: 'Teh segar manis dengan es batu pilihan',
    img: ERP.DATA.IMG.esteh,
  },
  {
    id: 10, cat: 'minuman', stock: 30, price: 12000,
    name: 'Es Teh Lemon',
    desc: 'Teh lemon segar, cocok untuk cuaca panas',
    img: ERP.DATA.IMG.esteh,
  },
  {
    id: 11, cat: 'minuman', stock: 20, price: 15000,
    name: 'Es Teh Susu',
    desc: 'Teh susu creamy manis dengan susu segar',
    img: ERP.DATA.IMG.esteh,
  },
  {
    id: 12, cat: 'minuman', stock: 18, price: 16000,
    name: 'Es Teh Peach',
    desc: 'Teh rasa peach tropis, segar dan harum',
    img: ERP.DATA.IMG.esteh,
  },
];

