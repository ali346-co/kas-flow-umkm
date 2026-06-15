/* ═══════════════════════════════════════════
   KAS-FLOW  —  Data Store & Utilities
   localStorage-based backend simulation
═══════════════════════════════════════════ */

// ── DEFAULTS ────────────────────────────────
const DEFAULT_PRODUCTS = [
  { id: 1, nama: 'Kemeja Batik',    harga: 35000, stok: 38, kategori: 'Atasan',  deskripsi: 'Kemeja batik motif modern', status: 'Tersedia' },
  { id: 2, nama: 'Celana Pendek',   harga: 35000, stok: 48, kategori: 'Bawahan', deskripsi: 'Celana pendek casual', status: 'Tersedia' },
  { id: 3, nama: 'Kemeja Polo',     harga: 35000, stok: 20, kategori: 'Atasan',  deskripsi: 'Polo shirt pria/wanita', status: 'Tersedia' },
  { id: 4, nama: 'Celana Training', harga: 35000, stok: 29, kategori: 'Bawahan', deskripsi: 'Celana olahraga training', status: 'Tersedia' },
  { id: 5, nama: 'Rok Brisket',     harga: 35000, stok: 18, kategori: 'Bawahan', deskripsi: 'Rok wanita brisket', status: 'Tersedia' },
  { id: 6, nama: 'Botol Minum',     harga: 35000, stok: 50, kategori: 'Lainnya', deskripsi: 'Botol minum stainless', status: 'Tersedia' },
];

const DEFAULT_TRANSAKSI = [
  { id: 1, no: '00001', waktu: '2026-06-02T08:00:00', items: [{ nama: 'Celana Pendek', qty: 3, harga: 35000 }], total: 105000, metode: 'Tunai', bayar: 110000, kembalian: 5000 },
  { id: 2, no: '00002', waktu: '2026-06-02T09:20:00', items: [{ nama: 'Kemeja Polo', qty: 2, harga: 35000 }], total: 70000, metode: 'Tunai', bayar: 80000, kembalian: 10000 },
  { id: 3, no: '00003', waktu: '2026-06-02T09:58:00', items: [{ nama: 'Botol Minum', qty: 3, harga: 35000 }], total: 105000, metode: 'Transfer', bayar: 105000, kembalian: 0 },
  { id: 4, no: '00004', waktu: '2026-06-02T10:45:00', items: [{ nama: 'Rok Brisket', qty: 5, harga: 35000 }], total: 175000, metode: 'Transfer', bayar: 175000, kembalian: 0 },
  { id: 5, no: '00005', waktu: '2026-06-02T12:58:00', items: [{ nama: 'Celana Training', qty: 1, harga: 35000 }], total: 35000, metode: 'Tunai', bayar: 50000, kembalian: 15000 },
  { id: 6, no: '00006', waktu: '2026-06-02T12:35:00', items: [{ nama: 'Kemeja Polo', qty: 4, harga: 35000 }], total: 140000, metode: 'Transfer', bayar: 140000, kembalian: 0 },
  { id: 7, no: '00007', waktu: '2026-06-02T18:20:00', items: [{ nama: 'Celana Pendek', qty: 2, harga: 35000 }], total: 70000, metode: 'Tunai', bayar: 100000, kembalian: 30000 },
  { id: 8, no: '00008', waktu: '2026-06-02T20:12:00', items: [{ nama: 'Kemeja Batik', qty: 4, harga: 35000 }], total: 140000, metode: 'Transfer', bayar: 140000, kembalian: 0 },
];

const DEFAULT_PENGELUARAN = [
  { id: 1, kategori: 'Bensin Operasional', nominal: 200000, tanggal: '2026-06-02', keterangan: 'BBM motor pengiriman' },
  { id: 2, kategori: 'Uang Makan Admin',   nominal: 200000, tanggal: '2026-06-02', keterangan: 'Makan siang karyawan' },
  { id: 3, kategori: 'Listrik Ruko',       nominal: 2000000, tanggal: '2026-06-02', keterangan: 'Tagihan listrik bulanan' },
  { id: 4, kategori: 'Infaq',              nominal: 40000,  tanggal: '2026-06-02', keterangan: 'Infaq jumat' },
];

const DEFAULT_USER = { username: 'admin', password: 'admin123', nama: 'Admin', toko: 'Toko Serba 35' };

// ── STORAGE HELPERS ──────────────────────────
const DB = {
  get: (key) => {
    const v = localStorage.getItem('kasflow_' + key);
    return v ? JSON.parse(v) : null;
  },
  set: (key, value) => localStorage.setItem('kasflow_' + key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem('kasflow_' + key),
};

// ── INITIALIZATION ───────────────────────────
function initDB() {
  if (!DB.get('initialized')) {
    DB.set('produk', DEFAULT_PRODUCTS);
    DB.set('transaksi', DEFAULT_TRANSAKSI);
    DB.set('pengeluaran', DEFAULT_PENGELUARAN);
    DB.set('user', DEFAULT_USER);
    DB.set('next_tx_id', 9);
    DB.set('next_prod_id', 7);
    DB.set('next_exp_id', 5);
    DB.set('initialized', true);
  }
}

// ── AUTH ─────────────────────────────────────
const Auth = {
  login: (username, password) => {
    const user = DB.get('user');
    if (user.username === username && user.password === password) {
      sessionStorage.setItem('kasflow_logged', 'true');
      return true;
    }
    return false;
  },
  logout: () => {
    sessionStorage.removeItem('kasflow_logged');
    window.location.href = '../index.html';
  },
  check: () => {
    if (!sessionStorage.getItem('kasflow_logged')) {
      window.location.href = '../index.html';
    }
  },
};

// ── PRODUK ───────────────────────────────────
const Produk = {
  getAll: () => DB.get('produk') || [],
  getById: (id) => (DB.get('produk') || []).find(p => p.id === id),
  add: (data) => {
    const list = Produk.getAll();
    const id = DB.get('next_prod_id') || list.length + 1;
    const produk = { ...data, id, status: data.stok > 0 ? 'Tersedia' : 'Habis' };
    list.push(produk);
    DB.set('produk', list);
    DB.set('next_prod_id', id + 1);
    return produk;
  },
  update: (id, data) => {
    let list = Produk.getAll();
    list = list.map(p => p.id === id ? { ...p, ...data, status: data.stok > 0 ? 'Tersedia' : 'Habis' } : p);
    DB.set('produk', list);
  },
  delete: (id) => {
    const list = Produk.getAll().filter(p => p.id !== id);
    DB.set('produk', list);
  },
  search: (q) => Produk.getAll().filter(p => p.nama.toLowerCase().includes(q.toLowerCase())),
};

// ── TRANSAKSI ────────────────────────────────
const Transaksi = {
  getAll: () => DB.get('transaksi') || [],
  getToday: () => {
    const today = new Date().toISOString().split('T')[0];
    return Transaksi.getAll().filter(t => t.waktu.startsWith(today));
  },
  add: (data) => {
    const list = Transaksi.getAll();
    const id = DB.get('next_tx_id') || list.length + 1;
    const no = String(id).padStart(5, '0');
    const tx = { ...data, id, no, waktu: new Date().toISOString() };
    list.unshift(tx);
    DB.set('transaksi', list);
    DB.set('next_tx_id', id + 1);
    // Update stok
    data.items.forEach(item => {
      const prodList = Produk.getAll();
      const prod = prodList.find(p => p.nama === item.nama);
      if (prod) Produk.update(prod.id, { ...prod, stok: Math.max(0, prod.stok - item.qty) });
    });
    return tx;
  },
  totalPendapatan: (list) => list.reduce((s, t) => s + t.total, 0),
  getTopProduk: (limit = 5) => {
    const counts = {};
    Transaksi.getAll().forEach(t => {
      t.items.forEach(item => { counts[item.nama] = (counts[item.nama] || 0) + item.qty; });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([nama, qty]) => ({ nama, qty }));
  },
};

// ── PENGELUARAN ──────────────────────────────
const Pengeluaran = {
  getAll: () => DB.get('pengeluaran') || [],
  getToday: () => {
    const today = new Date().toISOString().split('T')[0];
    return Pengeluaran.getAll().filter(p => p.tanggal === today);
  },
  getThisMonth: () => {
    const month = new Date().toISOString().slice(0, 7);
    return Pengeluaran.getAll().filter(p => p.tanggal.startsWith(month));
  },
  add: (data) => {
    const list = Pengeluaran.getAll();
    const id = DB.get('next_exp_id') || list.length + 1;
    const exp = { ...data, id };
    list.unshift(exp);
    DB.set('pengeluaran', list);
    DB.set('next_exp_id', id + 1);
    return exp;
  },
  total: (list) => list.reduce((s, e) => s + e.nominal, 0),
};

// ── UTILS ────────────────────────────────────
function rupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

function rupiahShort(n) {
  if (n >= 1000000) return 'Rp ' + (n/1000000).toFixed(1).replace('.0','') + 'Jt';
  if (n >= 1000)    return 'Rp ' + (n/1000).toFixed(0) + 'rb';
  return 'Rp ' + n;
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toTimeString().slice(0, 5);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function todayLabel() {
  const d = new Date();
  const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ── TOAST ────────────────────────────────────
function showToast(msg, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── SIDEBAR ACTIVE ───────────────────────────
function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
}

// ── CONFIRM DELETE MODAL ─────────────────────
function confirmDelete(msg, onConfirm) {
  const bd = document.getElementById('confirmModal');
  if (!bd) return;
  document.getElementById('confirmMsg').textContent = msg;
  bd.classList.add('open');
  document.getElementById('confirmYes').onclick = () => { onConfirm(); bd.classList.remove('open'); };
  document.getElementById('confirmNo').onclick = () => bd.classList.remove('open');
}

// COMMON SIDEBAR HTML
function sidebarHTML(activePage) {
  const user = DB.get('user') || DEFAULT_USER;
  const nav = [
    { id: 'dashboard',       icon: '📊', label: 'Dashboard',      href: 'dashboard.html' },
    { id: 'penjualan',       icon: '🛒', label: 'Penjualan',       href: 'penjualan.html' },
    { id: 'pengeluaran',     icon: '💸', label: 'Pengeluaran',     href: 'pengeluaran.html' },
    { id: 'laba-rugi',       icon: '📈', label: 'Laba-Rugi',       href: 'laba-rugi.html' },
    { id: 'riwayat',         icon: '📋', label: 'Riwayat',         href: 'riwayat.html' },
    { id: 'kelola-produk',   icon: '📦', label: 'Kelola Produk',   href: 'kelola-produk.html' },
  ];
  return `
    <nav class="sidebar">
      <ul class="nav-list">
        ${nav.map(n => `
          <li class="nav-item ${activePage === n.id ? 'active' : ''}" data-page="${n.id}">
            <a href="${n.href}">
              <span class="nav-icon">${n.icon}</span>
              <span>${n.label}</span>
            </a>
          </li>
        `).join('')}
      </ul>
      <div class="sidebar-bottom">
        <button class="btn-logout" onclick="Auth.logout()">
          <span>→]</span> Keluar
        </button>
      </div>
    </nav>
  `;
}

// CONFIRM MODAL HTML (append once)
function appendConfirmModal() {
  if (document.getElementById('confirmModal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="confirmModal">
      <div class="modal" style="width:360px">
        <div class="modal-header">
          <h3>⚠️ Konfirmasi</h3>
          <button class="modal-close" id="confirmNo">×</button>
        </div>
        <p id="confirmMsg" style="color:var(--text-secondary);font-size:14px"></p>
        <div class="modal-footer">
          <button class="btn btn-outline" id="confirmNo2" onclick="document.getElementById('confirmModal').classList.remove('open')">Batal</button>
          <button class="btn btn-danger" id="confirmYes">Hapus</button>
        </div>
      </div>
    </div>
  `);
}

// Init on load
document.addEventListener('DOMContentLoaded', () => { initDB(); appendConfirmModal(); });
