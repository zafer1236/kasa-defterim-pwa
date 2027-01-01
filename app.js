'use strict';

const STORAGE_KEY = 'kasa_defterim_local_v1';
const APP_VERSION = 'v6.6';
const MONTHS_TR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const SHORT_MONTHS_TR = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const ACCOUNT_TYPE_LABELS = { cash: 'Nakit Kasa', bank: 'Banka Hesabı', credit_card: 'Kredi Kartı', savings: 'Birikim / Altın' };
const FREQ_LABELS = { weekly: 'Haftalık', monthly: 'Aylık', yearly: 'Yıllık' };

const DEFAULT_CATEGORIES = [
  { id: 'c_salary', name: 'Maaş', type: 'income', color: '#16a34a', isDefault: true },
  { id: 'c_extra', name: 'Ek Gelir', type: 'income', color: '#0891b2', isDefault: true },
  { id: 'c_trade', name: 'Ticaret / Satış', type: 'income', color: '#0f6b5b', isDefault: true },
  { id: 'c_rent_in', name: 'Kira Geliri', type: 'income', color: '#4f46e5', isDefault: true },
  { id: 'c_interest_in', name: 'Faiz Geliri', type: 'income', color: '#4338ca', isDefault: true },
  { id: 'c_collect', name: 'Alacak Tahsilatı', type: 'income', color: '#059669', isDefault: true },
  { id: 'c_other_in', name: 'Diğer Gelir', type: 'income', color: '#64748b', isDefault: true },
  { id: 'c_market', name: 'Market & Gıda', type: 'expense', color: '#ea580c', isDefault: true },
  { id: 'c_bills', name: 'Fatura & Aidat', type: 'expense', color: '#d97706', isDefault: true },
  { id: 'c_rent', name: 'Kira', type: 'expense', color: '#dc2626', isDefault: true },
  { id: 'c_transport', name: 'Ulaşım & Yakıt', type: 'expense', color: '#2563eb', isDefault: true },
  { id: 'c_food', name: 'Yeme & İçme', type: 'expense', color: '#db2777', isDefault: true },
  { id: 'c_health', name: 'Sağlık', type: 'expense', color: '#e11d48', isDefault: true },
  { id: 'c_clothing', name: 'Giyim', type: 'expense', color: '#7c3aed', isDefault: true },
  { id: 'c_phone', name: 'Telefon & İnternet', type: 'expense', color: '#0891b2', isDefault: true },
  { id: 'c_debt_pay', name: 'Borç Ödemesi', type: 'expense', color: '#991b1b', isDefault: true },
  { id: 'c_other_ex', name: 'Diğer Gider', type: 'expense', color: '#64748b', isDefault: true }
];

const DEFAULT_ACCOUNTS = [
  { id: 'a_cash', name: 'Nakit Kasa', type: 'cash', initialBalance: 0, color: '#0f6b5b' },
  { id: 'a_bank', name: 'Banka Hesabı', type: 'bank', initialBalance: 0, color: '#2563eb' },
  { id: 'a_card', name: 'Kredi Kartı', type: 'credit_card', initialBalance: 0, color: '#7c3aed', creditLimit: 0, statementDay: null, dueDay: null }
];

const GOLD_TYPES = [
  { id: 'gram24', label: 'Gram Altın (24 Ayar)', shortLabel: '24A Gram', unit: 'gr', gramsPerUnit: 1.0, purity: 0.995, ratioFrom24: 1.0 },
  { id: 'bilezik22', label: '22 Ayar Bilezik / Takı', shortLabel: '22A Bilezik', unit: 'gr', gramsPerUnit: 1.0, purity: 0.916, ratioFrom24: 0.916 },
  { id: 'ceyrek', label: 'Çeyrek Altın', shortLabel: 'Çeyrek', unit: 'adet', gramsPerUnit: 1.754, purity: 0.916, ratioFrom24: 1.63 },
  { id: 'yarim', label: 'Yarım Altın', shortLabel: 'Yarım', unit: 'adet', gramsPerUnit: 3.508, purity: 0.916, ratioFrom24: 3.26 },
  { id: 'tam', label: 'Tam Altın (Ziynet)', shortLabel: 'Tam', unit: 'adet', gramsPerUnit: 7.016, purity: 0.916, ratioFrom24: 6.52 },
  { id: 'ata', label: 'Ata / Cumhuriyet Altını', shortLabel: 'Ata / Cumh.', unit: 'adet', gramsPerUnit: 7.216, purity: 0.916, ratioFrom24: 6.72 },
  { id: 'gremse', label: "Gremse Altın (2,5'luk / 10 Çeyrek)", shortLabel: 'Gremse', unit: 'adet', gramsPerUnit: 17.54, purity: 0.916, ratioFrom24: 16.22 },
  { id: 'besli', label: "Beşli Altın (5'li Ziynet)", shortLabel: 'Beşli', unit: 'adet', gramsPerUnit: 35.08, purity: 0.916, ratioFrom24: 32.51 },
  { id: 'ataBesli', label: "Ata Beşli (5'li Cumhuriyet)", shortLabel: 'Ata Beşli', unit: 'adet', gramsPerUnit: 36.08, purity: 0.916, ratioFrom24: 33.60 },
  { id: 'resat', label: 'Reşat Altın', shortLabel: 'Reşat', unit: 'adet', gramsPerUnit: 7.20, purity: 0.916, ratioFrom24: 6.72 },
  { id: 'hamit', label: 'Hamit Altın', shortLabel: 'Hamit', unit: 'adet', gramsPerUnit: 7.20, purity: 0.916, ratioFrom24: 6.72 },
  { id: 'hasAltin', label: 'Has Altın (999,9 Saf / Külçe)', shortLabel: 'Has Altın', unit: 'gr', gramsPerUnit: 1.0, purity: 0.9999, ratioFrom24: 0.995 },
  { id: 'ayar18', label: '18 Ayar Takı / Altın', shortLabel: '18A Takı', unit: 'gr', gramsPerUnit: 1.0, purity: 0.750, ratioFrom24: 0.750 },
  { id: 'ayar14', label: '14 Ayar Takı / Altın', shortLabel: '14A Takı', unit: 'gr', gramsPerUnit: 1.0, purity: 0.585, ratioFrom24: 0.585 },
  { id: 'gumus', label: 'Gümüş (Gram)', shortLabel: 'Gümüş', unit: 'gr', gramsPerUnit: 1.0, purity: 0, ratioFrom24: 0 }
];

const DEFAULT_GOLD_PRICES = {
  gram24: 0, bilezik22: 0, ceyrek: 0, yarim: 0, tam: 0, ata: 0, gremse: 0, besli: 0, ataBesli: 0, resat: 0, hamit: 0, hasAltin: 0, ayar18: 0, ayar14: 0, gumus: 0, updatedAt: null, source: ''
};

const FX_CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'Amerikan Doları ($)', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)', flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', label: 'İngiliz Sterlini (£)', flag: '🇬🇧' },
  { code: 'CHF', symbol: '₣', label: 'İsviçre Frangı (CHF)', flag: '🇨🇭' }
];

const DEFAULT_FX_RATES = { USD: 0, EUR: 0, GBP: 0, CHF: 0, updatedAt: null, source: '' };

let storageAvailable = true;
function clone(x) { return JSON.parse(JSON.stringify(x)); }

function normalizeState(p) {
  p = p || {};
  const defaultCatIds = new Set(DEFAULT_CATEGORIES.map(c => c.id));
  const rawAccounts = (Array.isArray(p.accounts) && p.accounts.length) ? p.accounts : clone(DEFAULT_ACCOUNTS);
  const rawCats = (Array.isArray(p.categories) && p.categories.length) ? p.categories.slice() : clone(DEFAULT_CATEGORIES);
  // Ensure Faiz Geliri default category exists for upgraded v1-v4.3 users
  if (!rawCats.some(c => c && c.id === 'c_interest_in')) {
    const rentIdx = rawCats.findIndex(c => c && c.id === 'c_rent_in');
    const intCat = { id: 'c_interest_in', name: 'Faiz Geliri', type: 'income', color: '#4338ca', isDefault: true };
    if (rentIdx >= 0) rawCats.splice(rentIdx + 1, 0, intCat);
    else rawCats.unshift(intCat);
  }
  const defRemind = (p.settings && Array.isArray(p.settings.defaultRemindDays) && p.settings.defaultRemindDays.length)
    ? p.settings.defaultRemindDays.map(Number)
    : [3, 0];
  return {
    accounts: rawAccounts.map(a => Object.assign({ bankName: '', creditLimit: 0, statementDay: 0, dueDay: 0 }, a, {
      bankName: String(a.bankName || '').trim(),
      initialBalance: Number(a.initialBalance) || 0,
      creditLimit: Number(a.creditLimit) || 0,
      statementDay: Number(a.statementDay) || 0,
      dueDay: Number(a.dueDay) || 0
    })),
    categories: rawCats.map(c => Object.assign({}, c, {
      isDefault: c.isDefault != null ? !!c.isDefault : defaultCatIds.has(c.id)
    })),
    transactions: Array.isArray(p.transactions) ? p.transactions : [],
    debts: (Array.isArray(p.debts) ? p.debts : []).map(d => Object.assign({ remindDays: defRemind.slice() }, d)),
    recurring: (Array.isArray(p.recurring) ? p.recurring : []).map(r => Object.assign({
      kind: 'bill', totalInstallments: 0, paidInstallments: 0, remindDays: defRemind.slice()
    }, r)),
    budgets: Array.isArray(p.budgets) ? p.budgets : [],
    goldItems: Array.isArray(p.goldItems) ? p.goldItems : [],
    goldPrices: Object.assign(clone(DEFAULT_GOLD_PRICES), p.goldPrices || {}),
    fxItems: Array.isArray(p.fxItems) ? p.fxItems : [],
    fxRates: Object.assign(clone(DEFAULT_FX_RATES), p.fxRates || {}),
    deposits: (Array.isArray(p.deposits) ? p.deposits : []).map(dep => Object.assign({
      status: 'active', remindDays: defRemind.slice(), note: ''
    }, dep)),
    rentals: (Array.isArray(p.rentals) ? p.rentals : []).map(r => Object.assign({
      propertyType: 'residential', paidMonths: [], remindDays: defRemind.slice(), active: true, note: ''
    }, r)),
    otherAssets: Array.isArray(p.otherAssets) ? p.otherAssets : [],
    priceAlerts: Array.isArray(p.priceAlerts) ? p.priceAlerts : [],
    goals: (Array.isArray(p.goals) ? p.goals : []).map(g => Object.assign({
      icon: '🏺', targetAmount: 0, savedAmount: 0, deadline: '', accountId: '', note: ''
    }, g, {
      targetAmount: Number(g.targetAmount) || 0,
      savedAmount: Number(g.savedAmount) || 0
    })),
    netWorthHistory: (Array.isArray(p.netWorthHistory) ? p.netWorthHistory : [])
      .filter(h => h && typeof h.month === 'string')
      .map(h => ({
        month: h.month,
        netWorth: Number(h.netWorth) || 0,
        grossAssets: Number(h.grossAssets) || 0,
        totalDebts: Number(h.totalDebts) || 0
      })),
    templates: Array.isArray(p.templates) ? p.templates : [],
    settings: {
      currency: (p.settings && p.settings.currency) || '₺',
      hideAmounts: !!(p.settings && p.settings.hideAmounts),
      pinHash: (p.settings && p.settings.pinHash) || null,
      theme: (p.settings && p.settings.theme) || 'system',
      notificationsEnabled: !!(p.settings && p.settings.notificationsEnabled),
      lastNotifiedDay: (p.settings && p.settings.lastNotifiedDay) || null,
      lastBackupAt: (p.settings && p.settings.lastBackupAt) || null,
      backupIntervalDays: [7, 15, 30].includes(Number(p.settings && p.settings.backupIntervalDays)) ? Number(p.settings.backupIntervalDays) : 30,
      backupEmail: String((p.settings && p.settings.backupEmail) || '').trim(),
      readAlerts: (p.settings && p.settings.readAlerts && typeof p.settings.readAlerts === 'object' && !Array.isArray(p.settings.readAlerts)) ? Object.assign({}, p.settings.readAlerts) : {},
      defaultRemindDays: defRemind,
      priceMode: (p.settings && p.settings.priceMode === 'sell') ? 'sell' : 'buy'
    }
  };
}

function loadState() {
  try {
    localStorage.setItem('__kd_test__', '1');
    localStorage.removeItem('__kd_test__');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) {
    storageAvailable = false;
  }
  return normalizeState(null);
}

let state = loadState();
let ui = {
  tab: 'home',
  assetsSubTab: 'gold', // 'gold' | 'fx' | 'deposits' | 'other'
  planSubTab: 'rentals', // 'rentals' | 'payments' | 'alerts' | 'goals'
  txMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  txAllTime: false,
  txTypeFilter: 'all',
  txAccountFilter: 'all',
  txCategoryFilter: 'all',
  txSearch: '',
  debtTab: 'payable',
  debtSearch: '',
  rentalYear: new Date().getFullYear(),
  reportSubTab: 'wealth', // 'wealth' | 'cash' | 'analysis'
  reportMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  reportChartType: 'expense',
  queryPreset: 'this_year',
  queryFrom: new Date().getFullYear() + '-01-01',
  queryTo: '',
  queryType: 'all',
  queryCatId: 'all',
  queryAccId: 'all',
  queryKeyword: '',
  calMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  calSelectedDay: ''
};

const IDB_NAME = 'kasa_defterim_db_v1';
const IDB_VERSION = 1;
let _idbPromise = null;
const idbStatus = {
  ready: false,
  persisted: false,
  quotaBytes: 0,
  usageBytes: 0,
  receiptCount: 0,
  receiptBytes: 0
};

function idbOpen() {
  if (_idbPromise) return _idbPromise;
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  _idbPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('receipts')) db.createObjectStore('receipts', { keyPath: 'id' });
      };
      req.onsuccess = e => { idbStatus.ready = true; resolve(e.target.result); };
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
  return _idbPromise;
}

async function idbSaveState(snapshot) {
  const db = await idbOpen();
  if (!db) return false;
  return new Promise(resolve => {
    try {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put({ savedAt: Date.now(), state: snapshot }, 'main_state');
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}

async function idbLoadState() {
  const db = await idbOpen();
  if (!db) return null;
  return new Promise(resolve => {
    try {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get('main_state');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}

async function idbPutReceipt(id, dataUrl, size) {
  const db = await idbOpen();
  if (!db) return false;
  return new Promise(resolve => {
    try {
      const tx = db.transaction('receipts', 'readwrite');
      tx.objectStore('receipts').put({ id, dataUrl, size: size || dataUrl.length, createdAt: todayISO() });
      tx.oncomplete = () => { refreshReceiptStats(); resolve(true); };
      tx.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}

async function idbGetReceipt(id) {
  const db = await idbOpen();
  if (!db) return null;
  return new Promise(resolve => {
    try {
      const tx = db.transaction('receipts', 'readonly');
      const req = tx.objectStore('receipts').get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}

async function idbDeleteReceipt(id) {
  const db = await idbOpen();
  if (!db) return false;
  return new Promise(resolve => {
    try {
      const tx = db.transaction('receipts', 'readwrite');
      tx.objectStore('receipts').delete(id);
      tx.oncomplete = () => { refreshReceiptStats(); resolve(true); };
      tx.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}

async function idbClearAll() {
  const db = await idbOpen();
  if (!db) return;
  await new Promise(resolve => {
    try {
      const tx = db.transaction(['kv', 'receipts'], 'readwrite');
      tx.objectStore('kv').clear();
      tx.objectStore('receipts').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (e) { resolve(); }
  });
  idbStatus.receiptCount = 0;
  idbStatus.receiptBytes = 0;
}

async function refreshReceiptStats() {
  const db = await idbOpen();
  if (!db) return;
  try {
    await new Promise(resolve => {
      const tx = db.transaction('receipts', 'readonly');
      const req = tx.objectStore('receipts').getAll();
      req.onsuccess = () => {
        const rows = req.result || [];
        idbStatus.receiptCount = rows.length;
        idbStatus.receiptBytes = rows.reduce((s, r) => s + (Number(r.size) || (r.dataUrl ? r.dataUrl.length : 0)), 0);
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch (e) {}
  await refreshStorageEstimate();
}

async function refreshStorageEstimate() {
  try {
    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      idbStatus.persisted = !!(await navigator.storage.persisted());
    }
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      if (est) {
        idbStatus.quotaBytes = Number(est.quota) || 0;
        idbStatus.usageBytes = Number(est.usage) || 0;
      }
    }
  } catch (e) {}
}

function stateRecordWeight(st) {
  if (!st) return 0;
  return (st.transactions?.length || 0) + (st.debts?.length || 0) + (st.deposits?.length || 0)
    + (st.rentals?.length || 0) + (st.goldItems?.length || 0) + (st.fxItems?.length || 0)
    + (st.otherAssets?.length || 0) + (st.goals?.length || 0) + (st.recurring?.length || 0);
}

async function initPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      idbStatus.persisted = !!(await navigator.storage.persist());
    }
  } catch (e) {}

  const db = await idbOpen();
  if (db) {
    storageAvailable = true;
    const saved = await idbLoadState();
    const idbWeight = saved && saved.state ? stateRecordWeight(saved.state) : -1;
    const lsWeight = stateRecordWeight(state);
    if (saved && saved.state && idbWeight > lsWeight) {
      state = normalizeState(saved.state);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      render();
    } else {
      await idbSaveState(clone(state));
    }
    await refreshReceiptStats();
    if (ui.tab === 'settings') render();
  }
}

function saveState() {
  let lsOk = false;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); lsOk = true; } catch (e) {}
  if (idbStatus.ready || typeof indexedDB !== 'undefined') {
    idbSaveState(clone(state)).catch(() => {});
    storageAvailable = true;
  } else if (!lsOk) {
    storageAvailable = false;
  }
}

function applyTheme() {
  const root = document.documentElement;
  root.classList.remove('theme-light', 'theme-dark');
  const t = state.settings.theme || 'system';
  if (t === 'light') root.classList.add('theme-light');
  else if (t === 'dark') root.classList.add('theme-dark');
}

function uid(p) { return p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }
function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function trLower(s) {
  const str = String(s == null ? '' : s);
  try { return str.toLocaleLowerCase('tr-TR'); } catch (e) { return str.toLowerCase(); }
}
function extractTagsFromText(text) {
  const s = String(text || '');
  const m = s.match(/#[a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+/g);
  return m ? [...new Set(m.map(t => trLower(t)))] : [];
}
function collectAllTags() {
  const counts = {};
  for (const tx of state.transactions) {
    const tags = extractTagsFromText((tx.title || '') + ' ' + (tx.note || ''));
    for (const t of tags) counts[t] = (counts[t] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
function parseSingleNumber(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/\s/g, '');
  if (!s) return NaN;
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s);
}
function parseAmount(v) {
  let s = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/');
  if (!s) return NaN;
  // Plain single signed number (fast path)
  if (/^[+-]?[\d.,]+$/.test(s)) return parseSingleNumber(s);
  // Safe basic arithmetic expression (+ - * /) without eval
  if (!/^[+-]?[\d.,]+(?:[+\-*/][+-]?[\d.,]+)+$/.test(s)) return NaN;
  const nums = [], ops = [];
  let i = 0;
  while (i < s.length) {
    let tok = '';
    if ((s[i] === '+' || s[i] === '-') && (i === 0 || '+-*/'.includes(s[i - 1]))) {
      tok += s[i++];
    }
    while (i < s.length && /[\d.,]/.test(s[i])) tok += s[i++];
    const n = parseSingleNumber(tok);
    if (!Number.isFinite(n)) return NaN;
    nums.push(n);
    if (i < s.length) {
      const op = s[i++];
      if (!'+-*/'.includes(op)) return NaN;
      ops.push(op);
    }
  }
  if (nums.length !== ops.length + 1) return NaN;
  // Pass 1: * and /
  const nums2 = [nums[0]], ops2 = [];
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k], rhs = nums[k + 1];
    if (op === '*') nums2[nums2.length - 1] *= rhs;
    else if (op === '/') { if (rhs === 0) return NaN; nums2[nums2.length - 1] /= rhs; }
    else { ops2.push(op); nums2.push(rhs); }
  }
  // Pass 2: + and -
  let res = nums2[0];
  for (let k = 0; k < ops2.length; k++) {
    res = ops2[k] === '+' ? (res + nums2[k + 1]) : (res - nums2[k + 1]);
  }
  return Number.isFinite(res) ? Math.round(res * 100) / 100 : NaN;
}
function backupDaysAgo() {
  if (!state.settings.lastBackupAt) return null;
  const d = daysUntil(state.settings.lastBackupAt);
  return d === null ? null : Math.max(0, -d);
}
function shouldRemindBackup() {
  const hasData = state.transactions.length + state.debts.length + state.deposits.length + state.rentals.length + state.goldItems.length + state.fxItems.length + state.otherAssets.length + state.goals.length >= 5;
  if (!hasData) return false;
  const interval = Number(state.settings && state.settings.backupIntervalDays) || 30;
  const ago = backupDaysAgo();
  return ago === null || ago >= interval;
}
function computeRealNetWorthSnapshot() {
  let cashPos = 0, cardDebt = 0;
  for (const a of state.accounts) {
    const b = accountBalance(a.id);
    if (b >= 0) cashPos += b;
    else cardDebt += Math.abs(b);
  }
  const depSum = typeof depositPortfolioSummary === 'function' ? depositPortfolioSummary() : { totalPrincipal: 0, totalNetInterest: 0 };
  const otherSum = typeof otherAssetsSummary === 'function' ? otherAssetsSummary() : { count: 0, totalValue: 0, liquidValue: 0, fixedValue: 0 };
  const goldSum = goldPortfolioSummary();
  const fxSum = fxPortfolioSummary();
  const openPay = state.debts.filter(d => !d.isSettled && d.direction === 'payable').reduce((s, d) => s + debtRemaining(d), 0);
  const openRec = state.debts.filter(d => !d.isSettled && d.direction === 'receivable').reduce((s, d) => s + debtRemaining(d), 0);
  const investVal = Number(otherSum.liquidValue) || 0;
  const fixedVal = otherSum.fixedValue != null ? Number(otherSum.fixedValue) : (Number(otherSum.totalValue) || 0);
  const liquidAssets = cashPos + depSum.totalPrincipal + goldSum.totalValue + fxSum.totalValue + investVal;
  const grossAssets = liquidAssets + fixedVal;
  const totalDebts = cardDebt + openPay;
  const liquidNet = liquidAssets + openRec - totalDebts;
  const realNetWorth = liquidNet + fixedVal;
  return {
    cashPos, cardDebt,
    depPrincipal: depSum.totalPrincipal,
    goldVal: goldSum.totalValue,
    fxVal: fxSum.totalValue,
    investVal, fixedVal,
    otherVal: otherSum.totalValue,
    liquidAssets, liquidNet,
    openPay, openRec, grossAssets, totalDebts, realNetWorth
  };
}
function recordNetWorthSnapshot() {
  try {
    const snap = computeRealNetWorthSnapshot();
    const mKey = monthPrefix(new Date());
    const nw = Math.round(snap.realNetWorth * 100) / 100;
    const ga = Math.round(snap.grossAssets * 100) / 100;
    const td = Math.round(snap.totalDebts * 100) / 100;
    if (!Array.isArray(state.netWorthHistory)) state.netWorthHistory = [];
    const idx = state.netWorthHistory.findIndex(h => h.month === mKey);
    if (idx >= 0) {
      const cur = state.netWorthHistory[idx];
      if (cur.netWorth === nw && cur.grossAssets === ga && cur.totalDebts === td) return;
      state.netWorthHistory[idx] = { month: mKey, netWorth: nw, grossAssets: ga, totalDebts: td };
    } else {
      state.netWorthHistory.push({ month: mKey, netWorth: nw, grossAssets: ga, totalDebts: td });
      state.netWorthHistory.sort((a, b) => a.month.localeCompare(b.month));
      if (state.netWorthHistory.length > 24) state.netWorthHistory = state.netWorthHistory.slice(-24);
    }
    saveState();
  } catch (e) {}
}
function fmtBytesHuman(b) {
  const n = Number(b) || 0;
  if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + ' MB';
  return (n / 1024).toFixed(1) + ' KB';
}
function getStorageUsageInfo() {
  let stateBytes = 0;
  try {
    const raw = (storageAvailable && localStorage.getItem(STORAGE_KEY)) || JSON.stringify(state);
    stateBytes = typeof Blob !== 'undefined' ? new Blob([raw]).size : raw.length * 2;
  } catch (e) {
    stateBytes = JSON.stringify(state).length * 2;
  }
  const totalLocalBytes = stateBytes + (idbStatus.receiptBytes || 0);
  const usedBytes = idbStatus.usageBytes > totalLocalBytes ? idbStatus.usageBytes : totalLocalBytes;
  const idbActive = idbStatus.ready;
  const quotaBytes = idbActive ? (idbStatus.quotaBytes || (512 * 1024 * 1024)) : (5000 * 1024);
  const pct = quotaBytes > 0 ? Math.min(100, (usedBytes / quotaBytes) * 100) : 0;
  return {
    bytes: usedBytes,
    kb: usedBytes / 1024,
    maxKb: Math.round(quotaBytes / 1024),
    pct,
    idbActive,
    persisted: idbStatus.persisted,
    receiptCount: idbStatus.receiptCount,
    receiptBytes: idbStatus.receiptBytes,
    usedLabel: fmtBytesHuman(usedBytes),
    quotaLabel: idbActive ? fmtBytesHuman(quotaBytes) : '5.000 KB'
  };
}
let _pendingConfirmFn = null;
function openConfirmModal(title, message, onConfirm) {
  _pendingConfirmFn = onConfirm;
  showModal(`
    <div class="col" style="gap:12px;">
      <h3 style="margin:0;font-size:16px;font-weight:800;color:#dc2626;">${esc(title)}</h3>
      <div class="xs muted">${esc(message)}</div>
      <div class="grid-2">
        <button type="button" class="chip" style="justify-content:center;padding:11px;" onclick="closeModal()">Vazgeç</button>
        <button type="button" class="btn-primary full" style="background:#dc2626;" onclick="runPendingConfirm()">Evet, Sil</button>
      </div>
    </div>`);
}
function runPendingConfirm() {
  const fn = _pendingConfirmFn;
  _pendingConfirmFn = null;
  if (typeof fn === 'function') fn();
}
function fmtMoney(amount, opts) {
  opts = opts || {};
  const sym = opts.symbol || state.settings.currency || '₺';
  if (state.settings.hideAmounts && !opts.forceShow) return '•••• ' + sym;
  const neg = amount < 0;
  const abs = Math.abs(Number(amount) || 0);
  const num = abs.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = neg ? '-' : (opts.showPlus && amount > 0 ? '+' : '');
  return sign + num + ' ' + sym;
}
function fmtGrams(g) {
  return Number(g || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' gr';
}
function fmtDateShort(iso) {
  if (!iso) return '';
  const p = iso.slice(0, 10).split('-').map(Number);
  return p[2] + ' ' + SHORT_MONTHS_TR[p[1] - 1] + ' ' + p[0];
}
function fmtMonthYear(d) { return MONTHS_TR[d.getMonth()] + ' ' + d.getFullYear(); }
function daysUntil(iso) {
  if (!iso) return null;
  const p = iso.slice(0, 10).split('-').map(Number);
  const t = new Date(p[0], p[1] - 1, p[2]);
  const n = new Date();
  const today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((t - today) / 86400000);
}
function addMonthsISO(iso, monthsToAdd) {
  const p = iso.slice(0, 10).split('-').map(Number);
  const target = new Date(p[0], (p[1] - 1) + monthsToAdd, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const day = Math.min(p[2], last);
  return target.getFullYear() + '-' + String(target.getMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}
function advanceDate(iso, freq) {
  const p = iso.slice(0, 10).split('-').map(Number);
  if (freq === 'weekly') {
    const n = new Date(p[0], p[1] - 1, p[2] + 7);
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }
  if (freq === 'yearly') return addMonthsISO(iso, 12);
  return addMonthsISO(iso, 1);
}

function nextDayOfMonthISO(dayNum) {
  const d = Number(dayNum);
  if (!d || d < 1 || d > 31) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let candidate = new Date(now.getFullYear(), now.getMonth(), Math.min(d, lastThisMonth));
  if (candidate < today) {
    const lastNext = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
    candidate = new Date(now.getFullYear(), now.getMonth() + 1, Math.min(d, lastNext));
  }
  return candidate.getFullYear() + '-' + String(candidate.getMonth() + 1).padStart(2, '0') + '-' + String(candidate.getDate()).padStart(2, '0');
}

function processAutoRecurring() {
  let changed = false;
  const today = todayISO();
  for (const r of state.recurring) {
    if (!r.active || !r.autoPost) continue;
    let guard = 0;
    const hasInst = Number(r.totalInstallments) > 0;
    while (r.active && r.nextDueDate <= today && guard < 12) {
      const nextPaid = hasInst ? (Number(r.paidInstallments) || 0) + 1 : 0;
      const instLabel = hasInst ? ` (${nextPaid}/${r.totalInstallments})` : '';
      const safeAccId = accById(r.accountId) ? r.accountId : (state.accounts[0] && state.accounts[0].id);
      state.transactions.unshift({
        id: uid('tx'), type: r.type, amount: r.amount, accountId: safeAccId, toAccountId: null,
        categoryId: r.categoryId, title: r.title + instLabel,
        note: r.note ? ('Sabit kayıt • ' + r.note) : ('Sabit tekrarlayan (' + FREQ_LABELS[r.frequency] + ')'),
        date: r.nextDueDate
      });
      if (hasInst) {
        r.paidInstallments = nextPaid;
        if (r.paidInstallments >= r.totalInstallments) r.active = false;
      }
      r.nextDueDate = advanceDate(r.nextDueDate, r.frequency);
      changed = true; guard++;
    }
  }
  if (changed) saveState();
}

function accById(id) { return state.accounts.find(a => a.id === id); }
function catById(id) { return state.categories.find(c => c.id === id); }

function accountBalance(accId) {
  const acc = accById(accId);
  if (!acc) return 0;
  const today = todayISO();
  const isCard = acc.type === 'credit_card';
  let bal = Number(acc.initialBalance || 0);
  for (const tx of state.transactions) {
    // Geçmiş / arşiv kayıtları bugünkü kasa/banka bakiyesini etkilemez (rapor & GİB hesabında yer alır)
    if (tx.archiveOnly) continue;
    // Banka/nakit hesaplarda ileri tarihli taksitler günü gelmeden bugünkü bakiyeyi düşmesin
    if (!isCard && tx.date && tx.date.slice(0, 10) > today) continue;
    if (tx.type === 'income' && tx.accountId === accId) bal += tx.amount;
    else if (tx.type === 'expense' && tx.accountId === accId) bal -= tx.amount;
    else if (tx.type === 'transfer') {
      if (tx.accountId === accId) bal -= tx.amount;
      if (tx.toAccountId === accId) bal += tx.amount;
    }
  }
  return bal;
}
function totalNetBalance() { return state.accounts.reduce((s, a) => s + accountBalance(a.id), 0); }
function monthPrefix(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function monthlyTotals(d) {
  const pref = monthPrefix(d);
  let income = 0, expense = 0;
  for (const tx of state.transactions) {
    if (!tx.date.startsWith(pref)) continue;
    if (tx.type === 'income') income += tx.amount;
    else if (tx.type === 'expense') expense += tx.amount;
  }
  return { income, expense, net: income - expense };
}
function budgetStatuses(d) {
  const pref = monthPrefix(d);
  const totalExp = monthlyTotals(d).expense;
  return state.budgets.map(b => {
    let spent = totalExp;
    if (b.categoryId) {
      spent = state.transactions.filter(t => t.type === 'expense' && t.categoryId === b.categoryId && t.date.startsWith(pref)).reduce((s, t) => s + t.amount, 0);
    }
    const cat = b.categoryId ? catById(b.categoryId) : null;
    const ratio = b.limit > 0 ? spent / b.limit : 0;
    const percent = ratio * 100;
    return {
      budget: b, title: cat ? cat.name : 'Genel Aylık Bütçe', spent,
      remaining: b.limit - spent, ratio, percent,
      isExceeded: spent >= b.limit && b.limit > 0,
      isWarning: spent < b.limit && percent >= (b.warnPercent || 80)
    };
  }).sort((a, b) => (b.isExceeded - a.isExceeded) || (b.isWarning - a.isWarning) || (b.ratio - a.ratio));
}
function debtRemaining(d) { const r = d.totalAmount - (d.paidAmount || 0); return r < 0.005 ? 0 : r; }

function upcomingCreditCards() {
  const list = [];
  for (const a of state.accounts) {
    if (a.type !== 'credit_card' || !a.dueDay) continue;
    const bal = accountBalance(a.id);
    if (bal >= -0.01) continue; // Borcu 0 TL olan kartlar için boş bildirim üretme
    const nextDue = nextDayOfMonthISO(a.dueDay);
    const diff = daysUntil(nextDue);
    if (diff !== null && diff <= 5) {
      list.push({ account: a, dueDate: nextDue, days: diff, balance: bal });
    }
  }
  return list.sort((a, b) => a.days - b.days);
}

// ---- Gold Helpers ----
function goldTypeById(id) { return GOLD_TYPES.find(g => g.id === id) || GOLD_TYPES[0]; }
function goldUnitPrice(typeId) {
  const p = Number((state.goldPrices && state.goldPrices[typeId]) || 0);
  if (p > 0) return p;
  const g24 = Number((state.goldPrices && state.goldPrices.gram24) || 0);
  const t = goldTypeById(typeId);
  if (g24 > 0 && t.ratioFrom24 > 0) return g24 * t.ratioFrom24;
  return 0;
}
function goldItemUnits(item) {
  const t = goldTypeById(item.typeId);
  return t.unit === 'gr' ? Number(item.grams || 0) * Number(item.count || 1) : Number(item.count || 0);
}
function goldItemTotalGrams(item) {
  const t = goldTypeById(item.typeId);
  return t.unit === 'gr' ? Number(item.grams || 0) * Number(item.count || 1) : Number(item.count || 0) * t.gramsPerUnit;
}
function goldItemPureGrams(item) { return goldItemTotalGrams(item) * goldTypeById(item.typeId).purity; }
function goldItemCurrentValue(item) { return goldItemUnits(item) * goldUnitPrice(item.typeId); }
function goldItemCost(item) { const b = Number(item.buyUnitPrice || 0); return b > 0 ? goldItemUnits(item) * b : 0; }
function goldPortfolioSummary() {
  let totalValue = 0, totalCost = 0, costedValue = 0, totalGrams = 0, pureGrams = 0;
  for (const item of state.goldItems) {
    const val = goldItemCurrentValue(item), cost = goldItemCost(item);
    totalValue += val;
    if (item.typeId !== 'gumus') { totalGrams += goldItemTotalGrams(item); pureGrams += goldItemPureGrams(item); }
    if (cost > 0) { totalCost += cost; costedValue += val; }
  }
  const profit = totalCost > 0 ? (costedValue - totalCost) : null;
  const profitPct = totalCost > 0 ? ((costedValue - totalCost) / totalCost) * 100 : null;
  return { totalValue, totalCost, profit, profitPct, totalGrams, pureGrams };
}

// ---- FX (Döviz) Helpers ----
function fxInfo(code) { return FX_CURRENCIES.find(c => c.code === code) || FX_CURRENCIES[0]; }
function fxRate(code) { return Number((state.fxRates && state.fxRates[code]) || 0); }
function fxItemValue(item) { return Number(item.amount || 0) * fxRate(item.code); }
function fxItemCost(item) { const b = Number(item.buyRate || 0); return b > 0 ? Number(item.amount || 0) * b : 0; }
function fxPortfolioSummary() {
  let totalValue = 0, totalCost = 0, costedValue = 0;
  const byCode = {};
  for (const item of state.fxItems) {
    const val = fxItemValue(item), cost = fxItemCost(item);
    totalValue += val;
    byCode[item.code] = (byCode[item.code] || 0) + Number(item.amount || 0);
    if (cost > 0) { totalCost += cost; costedValue += val; }
  }
  const profit = totalCost > 0 ? (costedValue - totalCost) : null;
  const profitPct = totalCost > 0 ? ((costedValue - totalCost) / totalCost) * 100 : null;
  return { totalValue, totalCost, profit, profitPct, byCode };
}

// ---- Notifications, Read/Unread Center, App Badge & iOS .ics Background Alarms ----
function collectUrgentAlerts() {
  const alerts = [];
  const today = todayISO();
  const maxWin = (daysArr, fallback) => {
    const list = typeof normalizeRemindDays === 'function' ? normalizeRemindDays(daysArr, fallback) : [3, 0];
    return Math.max(...list, 0);
  };

  // 1. Vadeli Mevduatlar
  if (typeof depositMetrics === 'function') {
    for (const dep of state.deposits) {
      if (dep.status === 'closed') continue;
      const m = depositMetrics(dep);
      const win = maxWin(dep.remindDays, [3, 0]);
      if (m.daysLeft !== null && m.daysLeft <= win) {
        alerts.push({
          key: `deposit:${dep.id}:${m.maturityDate}`,
          type: 'deposit', id: dep.id,
          title: `🏦 Vade Sonu: ${dep.bankName}`,
          sub: `Ana: ${fmtMoney(m.principal)} + Net Faiz: ${fmtMoney(m.netInterest, { showPlus: true })}`,
          amount: m.maturityTotal, dueDate: m.maturityDate, days: m.daysLeft
        });
      }
    }
  }

  // 2. Kira Gelirleri
  if (typeof rentalCurrentDueISO === 'function') {
    for (const r of state.rentals) {
      if (r.active === false || isRentalPaidThisMonth(r)) continue;
      const due = rentalCurrentDueISO(r);
      const diff = daysUntil(due);
      const win = maxWin(r.remindDays, [3, 0]);
      if (diff !== null && diff <= win) {
        alerts.push({
          key: `rental:${r.id}:${due}`,
          type: 'rental', id: r.id,
          title: `🏠 Kira Geliri: ${r.propertyName}`,
          sub: r.tenantName ? ('Kiracı: ' + r.tenantName) : ('Her ayın ' + r.dueDay + '\'i'),
          amount: r.amount, dueDate: due, days: diff
        });
      }
    }
  }

  // 3. Planlı Ödemeler, Faturalar & Kredi Taksitleri
  for (const r of state.recurring) {
    if (!r.active) continue;
    const diff = daysUntil(r.nextDueDate);
    const win = maxWin(r.remindDays, [3, 0]);
    if (r.nextDueDate <= today || (diff !== null && diff <= win)) {
      const k = (typeof RECURRING_KINDS !== 'undefined' && RECURRING_KINDS[r.kind || 'bill']) || { icon: '📅', label: 'Ödeme' };
      alerts.push({
        key: `recurring:${r.id}:${r.nextDueDate}`,
        type: 'recurring', id: r.id,
        title: `${k.icon} ${r.title}`,
        sub: k.label,
        amount: r.amount, dueDate: r.nextDueDate, days: diff || 0
      });
    }
  }

  // 4. Borç & Alacaklar
  for (const d of state.debts) {
    if (d.isSettled || !d.dueDate) continue;
    const diff = daysUntil(d.dueDate);
    const win = Math.max(3, maxWin(d.remindDays, [3, 0]));
    if (diff !== null && diff <= win) {
      alerts.push({
        key: `debt:${d.id}:${d.dueDate}`,
        type: 'debt', id: d.id,
        title: (d.direction === 'payable' ? 'Borç Vadesi: ' : 'Alacak Vadesi: ') + d.personName,
        sub: d.note || '',
        amount: debtRemaining(d), dueDate: d.dueDate, days: diff
      });
    }
  }

  // 5. Kredi Kartları (sadece borcu olan kartlar)
  for (const c of upcomingCreditCards()) {
    alerts.push({
      key: `card:${c.account.id}:${c.dueDate}`,
      type: 'card', id: c.account.id,
      title: '💳 Kart Son Ödeme: ' + c.account.name,
      sub: 'Son ödeme tarihi',
      amount: Math.abs(Math.min(0, c.balance)), dueDate: c.dueDate, days: c.days
    });
  }

  // 6. Hedefi Tutan Altın / Döviz Fiyat Alarmları
  if (typeof evaluatePriceAlerts === 'function') {
    for (const h of evaluatePriceAlerts()) {
      alerts.push({
        key: `price:${h.alert.id}:${today}`,
        type: 'price', id: h.alert.id,
        title: `🎯 ${getAlertAssetLabel(h.alert)} Hedef Tuttu!`,
        sub: `Güncel: ${fmtMoney(h.current, { forceShow: true })} (${h.alert.condition === 'lte' ? '≤' : '≥'} ${fmtMoney(h.alert.targetPrice, { forceShow: true })})`,
        amount: h.current, dueDate: today, days: 0
      });
    }
  }

  // 7. Aşılan Aylık Bütçe Limitleri
  const ym = monthPrefix(new Date());
  for (const b of budgetStatuses(new Date())) {
    if (!b.isExceeded) continue;
    alerts.push({
      key: `budget:${b.budget.id}:${ym}`,
      type: 'budget', id: b.budget.id,
      title: `⚠️ Bütçe Aşıldı: ${b.title}`,
      sub: `Harcanan: ${fmtMoney(b.spent)} / Limit: ${fmtMoney(b.budget.limit)}`,
      amount: b.spent, dueDate: today, days: 0
    });
  }

  return alerts.sort((a, b) => (a.days ?? 99) - (b.days ?? 99));
}

function pruneOldReadAlerts() {
  if (!state.settings.readAlerts || typeof state.settings.readAlerts !== 'object') {
    state.settings.readAlerts = {};
    return;
  }
  const ra = state.settings.readAlerts;
  for (const k of Object.keys(ra)) {
    const age = daysUntil(ra[k]);
    if (age !== null && age < -45) delete ra[k];
  }
}

function collectAllNotifications() {
  const ra = (state.settings && state.settings.readAlerts) || {};
  const all = collectUrgentAlerts().map(al => Object.assign({}, al, { isRead: !!ra[al.key] }));
  return {
    all,
    unread: all.filter(a => !a.isRead),
    read: all.filter(a => a.isRead)
  };
}

function syncTopNotifBadge(unreadCount) {
  const el = document.getElementById('notif-badge');
  if (!el) return;
  if (unreadCount > 0) {
    el.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
    el.style.display = 'inline-flex';
  } else {
    el.style.display = 'none';
  }
}

function syncIosAppBadge(unreadCount) {
  syncTopNotifBadge(unreadCount);
  try {
    if ('setAppBadge' in navigator) {
      if (unreadCount > 0) navigator.setAppBadge(unreadCount).catch(() => {});
      else navigator.clearAppBadge().catch(() => {});
    }
  } catch (e) {}
}

function navigateToAlertTarget(type) {
  if (type === 'deposit') { ui.assetsSubTab = 'deposits'; switchTab('assets'); }
  else if (type === 'rental') { ui.planSubTab = 'rentals'; switchTab('plan'); }
  else if (type === 'recurring') { ui.planSubTab = 'payments'; switchTab('plan'); }
  else if (type === 'price') { ui.planSubTab = 'alerts'; switchTab('plan'); }
  else if (type === 'debt') { switchTab('debts'); }
  else if (type === 'budget') { ui.reportSubTab = 'cash'; switchTab('reports'); }
  else { switchTab('settings'); }
}

function markAlertRead(key, reopenModal) {
  if (!key) return;
  state.settings.readAlerts = state.settings.readAlerts || {};
  state.settings.readAlerts[key] = todayISO();
  pruneOldReadAlerts();
  saveState();
  const n = collectAllNotifications();
  syncIosAppBadge(n.unread.length);
  render();
  if (reopenModal) openNotificationsModal();
}

function markAlertUnread(key) {
  if (!key || !state.settings.readAlerts) return;
  delete state.settings.readAlerts[key];
  saveState();
  const n = collectAllNotifications();
  syncIosAppBadge(n.unread.length);
  render();
  openNotificationsModal();
}

function markAllAlertsRead(reopenModal) {
  const n = collectAllNotifications();
  state.settings.readAlerts = state.settings.readAlerts || {};
  const today = todayISO();
  for (const al of n.all) state.settings.readAlerts[al.key] = today;
  pruneOldReadAlerts();
  saveState();
  syncIosAppBadge(0);
  render();
  if (reopenModal) openNotificationsModal();
  toast('Tüm bildirimler okundu işaretlendi.');
}

function openAlertAndRead(key, type) {
  if (key) {
    state.settings.readAlerts = state.settings.readAlerts || {};
    state.settings.readAlerts[key] = todayISO();
    pruneOldReadAlerts();
    saveState();
  }
  closeModal();
  navigateToAlertTarget(type);
  const n = collectAllNotifications();
  syncIosAppBadge(n.unread.length);
}

function openNotificationsModal() {
  const { unread, read } = collectAllNotifications();
  const renderRow = (al, isRead) => {
    const dayTxt = al.type === 'price' ? 'Hedef!' : al.type === 'budget' ? 'Limit!' : (al.days < 0 ? (Math.abs(al.days) + 'g geçti') : al.days === 0 ? 'Bugün!' : (al.days + 'g kaldı'));
    const safeKey = esc(al.key).replace(/'/g, '&#39;');
    return `
      <div class="card card-pad row-between" style="gap:8px;${isRead ? 'opacity:.62;' : 'border-color:rgba(217,119,6,0.36);'}">
        <button type="button" class="grow" style="text-align:left;" onclick="openAlertAndRead('${safeKey}','${al.type}')">
          <div class="bold xs truncate">${esc(al.title)}</div>
          ${al.sub ? `<div class="muted truncate" style="font-size:11px;margin-top:2px;">${esc(al.sub)}</div>` : ''}
          <div class="row" style="gap:6px;margin-top:4px;">
            <span class="xs extrabold tabular">${fmtMoney(al.amount)}</span>
            <span class="badge-pill" style="background:${al.days <= 0 ? 'rgba(220,38,38,0.14)' : 'rgba(217,119,6,0.16)'};color:${al.days <= 0 ? '#dc2626' : '#b45309'};">${dayTxt}</span>
          </div>
        </button>
        ${!isRead
          ? `<button type="button" class="chip" style="padding:5px 8px;font-size:11px;color:#16a34a;border-color:rgba(22,163,74,0.35);" onclick="markAlertRead('${safeKey}',true)" title="Okundu işaretle">✓ Okundu</button>`
          : `<button type="button" class="chip" style="padding:4px 7px;font-size:11px;" onclick="markAlertUnread('${safeKey}')" title="Okunmadı yap">Geri Al</button>`}
      </div>`;
  };

  showModal(`
    <div class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🔔 Bildirimler ${unread.length ? `<span class="badge-pill" style="background:rgba(220,38,38,0.15);color:#dc2626;">${unread.length} yeni</span>` : ''}</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>

      ${unread.length ? `
        <div class="row-between">
          <span class="xs bold muted">OKUNMAMIŞ BİLDİRİMLER (${unread.length})</span>
          <button type="button" class="btn-link" onclick="markAllAlertsRead(true)">✓ Tümünü Okundu İşaretle</button>
        </div>
        <div class="col" style="gap:7px;">${unread.map(al => renderRow(al, false)).join('')}</div>` : `
        <div class="card empty" style="padding:18px 14px;">
          <div class="bold green">✓ Okunmamış bildiriminiz yok</div>
          <div class="xs muted" style="margin-top:4px;">Ana ekrandaki kırmızı bildirim sayısı sıfırlandı. Yeni bir vade veya alarm yaklaştığında burada görünür.</div>
        </div>`}

      ${read.length ? `
        <div class="col" style="gap:7px;margin-top:4px;">
          <span class="xs bold muted">OKUNANLAR (${read.length})</span>
          ${read.map(al => renderRow(al, true)).join('')}
        </div>` : ''}

      <button type="button" class="chip full" style="justify-content:center;padding:9px;" onclick="exportAllRemindersToCalendar()">📅 Tüm Hatırlatmaları iPhone Takvime Aktar (.ics)</button>
    </div>`);
}

function updateAppBadgeAndNotify() {
  pruneOldReadAlerts();
  const { unread } = collectAllNotifications();
  const count = unread.length;
  syncIosAppBadge(count);

  if (state.settings.notificationsEnabled && count > 0 && 'Notification' in window && Notification.permission === 'granted') {
    const today = todayISO();
    if (state.settings.lastNotifiedDay !== today) {
      state.settings.lastNotifiedDay = today;
      saveState();
      const first = unread[0];
      const body = `${first.title} (${fmtMoney(first.amount, { forceShow: true })})${count > 1 ? ' ve +' + (count - 1) + ' bildirim daha' : ''}`;
      try {
        new Notification('Kasa Defterim Hatırlatma', { body, icon: './icon-192.png' });
      } catch (e) {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then(reg => {
            if (reg.showNotification) reg.showNotification('Kasa Defterim Hatırlatma', { body, icon: './icon-192.png' });
          }).catch(() => {});
        }
      }
    }
  }
}

async function toggleNotifications() {
  if (!('Notification' in window)) {
    toast('Bu tarayıcıda anlık bildirim yok; iPhone Takvim Hatırlatıcısını (.ics) kullanabilirsiniz.');
    return;
  }
  if (state.settings.notificationsEnabled) {
    state.settings.notificationsEnabled = false;
    saveState(); render(); toast('Uygulama bildirimleri kapatıldı.');
    return;
  }
  try {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      state.settings.notificationsEnabled = true;
      state.settings.lastNotifiedDay = null;
      saveState(); render(); updateAppBadgeAndNotify();
      toast('Bildirimler ve ikon rozeti etkinleştirildi.');
    } else {
      toast('Bildirim izni verilmedi. iPhone Ayarlar > Bildirimler bölümünden açabilirsiniz.');
    }
  } catch (e) {
    toast('Bildirim izni alınamadı.');
  }
}

function icsEscape(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
function formatIcsDate(iso) { return iso.slice(0, 10).replace(/-/g, ''); }

function buildIcsCalendar(events) {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kasa Defterim//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];
  const fallbackDays = (state.settings && Array.isArray(state.settings.defaultRemindDays) && state.settings.defaultRemindDays.length)
    ? state.settings.defaultRemindDays : [3, 0];

  for (const ev of events) {
    const dStr = formatIcsDate(ev.date);
    const title = ev.title || ev.summary || 'Kasa Defterim Hatırlatma';
    const rDays = (Array.isArray(ev.remindDays) && ev.remindDays.length) ? ev.remindDays : fallbackDays;
    const alarms = [];
    for (const dayOff of rDays) {
      const n = Number(dayOff);
      if (isNaN(n) || n < 0) continue;
      const trig = n === 0 ? 'PT0S' : ('-P' + n + 'D');
      const prefix = n === 0 ? 'Bugün: ' : (n + ' gün kaldı: ');
      alarms.push(
        'BEGIN:VALARM',
        'TRIGGER:' + trig,
        'ACTION:DISPLAY',
        'DESCRIPTION:' + icsEscape(prefix + title),
        'END:VALARM'
      );
    }
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + (ev.uid || uid('kdcal')) + '@kasadefterim.local',
      'DTSTAMP:' + nowStamp,
      'DTSTART:' + dStr + 'T090000',
      'DTEND:' + dStr + 'T093000',
      'SUMMARY:' + icsEscape(title),
      'DESCRIPTION:' + icsEscape(ev.description || 'Kasa Defterim Hatırlatması'),
      ...(ev.rrule ? ['RRULE:' + ev.rrule] : []),
      ...alarms,
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function downloadIcs(filename, events) {
  if (!events.length) return toast('Takvime eklenecek vadeli kayıt bulunamadı.');
  downloadBlob(filename, buildIcsCalendar(events), 'text/calendar;charset=utf-8');
  toast('iPhone alarm dosyası hazırlandı! Açıp "Ekle" deyin — kapalıyken bile çalar.');
}

function exportDebtCalendar(debtId) {
  const d = state.debts.find(x => x.id === debtId);
  if (!d || !d.dueDate) return toast('Bu kayıt için vade tarihi eklenmemiş.');
  const lbl = d.direction === 'payable' ? 'Borç Ödemesi' : 'Alacak Tahsilatı';
  downloadIcs('kasa_vade_' + d.dueDate + '.ics', [{
    date: d.dueDate,
    title: `${lbl}: ${d.personName} (${fmtMoney(debtRemaining(d), { forceShow: true })})`,
    description: d.note || 'Kasa Defterim borç/alacak vade hatırlatması',
    remindDays: typeof normalizeRemindDays === 'function' ? normalizeRemindDays(d.remindDays) : [3, 0]
  }]);
}

function exportRecurringCalendar(recId) {
  const r = state.recurring.find(x => x.id === recId);
  if (!r) return;
  if (typeof buildIcsEventsForRecurring === 'function') {
    return downloadIcs('kasa_odeme_' + r.nextDueDate + '.ics', [buildIcsEventsForRecurring(r)]);
  }
  const rrule = r.frequency === 'weekly' ? 'FREQ=WEEKLY' : r.frequency === 'yearly' ? 'FREQ=YEARLY' : 'FREQ=MONTHLY';
  downloadIcs('kasa_sabit_' + r.nextDueDate + '.ics', [{
    date: r.nextDueDate,
    title: `Sabit ${r.type === 'income' ? 'Gelir' : 'Ödeme'}: ${r.title} (${fmtMoney(r.amount, { forceShow: true })})`,
    description: r.note || 'Kasa Defterim tekrarlayan kayıt hatırlatması',
    rrule,
    remindDays: r.remindDays
  }]);
}

function exportAllRemindersToCalendar() {
  const events = [];
  if (typeof buildIcsEventsForDeposit === 'function') {
    for (const dep of state.deposits) {
      if (dep.status !== 'closed') events.push(buildIcsEventsForDeposit(dep));
    }
  }
  if (typeof buildIcsEventsForRental === 'function') {
    for (const r of state.rentals) {
      if (r.active !== false) events.push(buildIcsEventsForRental(r));
    }
  }
  for (const r of state.recurring) {
    if (r.active) {
      events.push(typeof buildIcsEventsForRecurring === 'function'
        ? buildIcsEventsForRecurring(r)
        : { date: r.nextDueDate, title: `Sabit: ${r.title}`, rrule: 'FREQ=MONTHLY', remindDays: r.remindDays });
    }
  }
  for (const d of state.debts) {
    if (!d.isSettled && d.dueDate) {
      const lbl = d.direction === 'payable' ? 'Borç Ödemesi' : 'Alacak Tahsilatı';
      events.push({
        date: d.dueDate,
        title: `${lbl}: ${d.personName} (${fmtMoney(debtRemaining(d), { forceShow: true })})`,
        description: d.note || 'Kasa Defterim borç/alacak vadesi',
        remindDays: d.remindDays
      });
    }
  }
  for (const a of state.accounts) {
    if (a.type === 'credit_card' && a.dueDay) {
      const due = nextDayOfMonthISO(a.dueDay);
      if (due) {
        events.push({
          date: due,
          title: `💳 Kredi Kartı Son Ödeme: ${a.name}`,
          description: 'Kasa Defterim kredi kartı son ödeme günü',
          rrule: 'FREQ=MONTHLY',
          remindDays: state.settings.defaultRemindDays || [3, 0]
        });
      }
    }
  }
  downloadIcs('kasa_defterim_tum_alarmlar.ics', events);
}

// ---- Toast & Navigation ----
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2800);
}
function switchTab(tab) { ui.tab = tab; render(); window.scrollTo(0, 0); }
function toggleHideAmounts() { state.settings.hideAmounts = !state.settings.hideAmounts; saveState(); render(); }

function render() {
  applyTheme();
  recordNetWorthSnapshot();
  const titles = {
    home: 'Kasa Defterim', tx: 'Kasa Defteri', debts: 'Borç & Alacak',
    reports: 'Raporlar & Bütçe', settings: 'Hesaplar & Ayarlar',
    assets: 'Varlıklar & Mevduat', plan: 'Kira, Ödeme & Hedefler'
  };
  document.getElementById('header-title').textContent = titles[ui.tab] || 'Kasa Defterim';
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
  const assetsBtn = document.getElementById('btn-assets-top');
  if (assetsBtn) assetsBtn.classList.toggle('active', ui.tab === 'assets');

  const eye = document.getElementById('icon-eye');
  eye.innerHTML = state.settings.hideAmounts
    ? '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>'
    : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';

  const main = document.getElementById('main-content');
  if (ui.tab === 'home') main.innerHTML = renderHome();
  else if (ui.tab === 'tx') main.innerHTML = renderTransactions();
  else if (ui.tab === 'debts') main.innerHTML = renderDebts();
  else if (ui.tab === 'reports') main.innerHTML = renderReports();
  else if (ui.tab === 'settings') main.innerHTML = renderSettings();
  else if (ui.tab === 'assets') main.innerHTML = renderAssets();
  else if (ui.tab === 'plan' && typeof renderPlanScreen === 'function') main.innerHTML = renderPlanScreen();

  updateAppBadgeAndNotify();
}

function renderTxRow(tx, showDate) {
  const cat = catById(tx.categoryId);
  const acc = accById(tx.accountId);
  const toAcc = accById(tx.toAccountId);
  const isInc = tx.type === 'income', isExp = tx.type === 'expense', isTrf = tx.type === 'transfer';
  const color = isInc ? '#16a34a' : isExp ? '#dc2626' : '#2563eb';
  const badgeColor = isTrf ? '#2563eb' : ((cat && cat.color) || color);
  const isFutureBank = !tx.archiveOnly && acc && acc.type !== 'credit_card' && tx.date && tx.date.slice(0, 10) > todayISO();
  const sub = isTrf
    ? ((acc ? acc.name : 'Hesap') + ' → ' + (toAcc ? toAcc.name : 'Hesap'))
    : ((cat ? cat.name : (isInc ? 'Gelir' : 'Gider')) + ' • ' + (acc ? acc.name : 'Hesap'));
  return `
    <button class="tx-row" onclick="openTxModal('${tx.type}','${tx.id}')">
      <div class="tx-badge" style="background:${badgeColor}20;color:${badgeColor};">${isTrf ? '⇄' : isInc ? '↑' : '↓'}</div>
      <div class="grow">
        <div class="tx-title truncate">${esc(tx.title)}${tx.hasReceipt ? ' <span title="Fiş fotoğrafı ekli" style="font-size:12px;">📷</span>' : ''}${tx.archiveOnly ? ' <span class="badge-pill" style="background:rgba(100,116,139,0.16);color:var(--muted);font-size:10px;vertical-align:middle;">🗂️ Arşiv</span>' : ''}${isFutureBank ? ' <span class="badge-pill" style="background:rgba(37,99,235,0.12);color:#2563eb;font-size:10px;vertical-align:middle;">🗓️ İleri</span>' : ''}</div>
        <div class="xs muted truncate">${esc(sub)}${showDate ? ' • ' + fmtDateShort(tx.date) : ''}</div>
        ${tx.note ? `<div class="xs muted truncate" style="font-style:italic;opacity:.8;">${esc(tx.note)}</div>` : ''}
      </div>
      <div class="extrabold tabular" style="color:${color};font-size:13.5px;flex-shrink:0;">${fmtMoney(isExp ? -tx.amount : tx.amount, { showPlus: isInc })}</div>
    </button>`;
}

// ---- Home Screen ----
function renderHome() {
  const now = new Date();
  const tot = monthlyTotals(now);
  const net = totalNetBalance();
  const goldSum = goldPortfolioSummary();
  const fxSum = fxPortfolioSummary();
  const depSum = typeof depositPortfolioSummary === 'function' ? depositPortfolioSummary() : { count: 0, totalPrincipal: 0, totalNetInterest: 0, totalMaturity: 0 };
  const otherSum = typeof otherAssetsSummary === 'function' ? otherAssetsSummary() : { count: 0, totalValue: 0 };
  const rentSum = typeof rentalSummary === 'function' ? rentalSummary() : { count: 0, monthlyTotal: 0, collected: 0, remaining: 0, pendingCount: 0 };
  const goalSum = typeof goalsSummary === 'function' ? goalsSummary() : { count: 0, totalSaved: 0, totalTarget: 0, pct: 0 };
  const snap = computeRealNetWorthSnapshot();
  const hasInvestments = state.goldItems.length > 0 || state.fxItems.length > 0 || depSum.count > 0 || otherSum.count > 0;
  const openPay = snap.openPay;
  const openRec = snap.openRec;
  const notifData = collectAllNotifications();
  const allAlerts = notifData.unread;
  const alertBuds = budgetStatuses(now).filter(b => b.isExceeded || b.isWarning);
  const activeAlertsCount = state.priceAlerts.filter(a => a.active).length;
  const cf30 = typeof compute30DayCashflow === 'function' ? compute30DayCashflow() : null;
  const backupWarn = shouldRemindBackup();
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return `
    ${!storageAvailable ? '<div class="alert-box alert-amber xs"><strong>Bilgi:</strong> Bu görüntüleyici kalıcı depolamayı kısıtlıyor. Veriler için Safari Ana Ekran uygulamasını kullanın.</div>' : ''}

    ${backupWarn ? `
      <div class="alert-box alert-blue row-between" style="gap:8px;">
        <div class="grow">
          <div class="xs extrabold blue">💾 Yedekleme Hatırlatması</div>
          <div class="xs muted" style="margin-top:2px;">${state.settings.lastBackupAt ? ('Son yedeğinizin üzerinden ' + backupDaysAgo() + ' gün geçti.') : 'Verileriniz %100 bu telefonda duruyor; e-posta veya iCloud yedeği almanız önerilir.'}</div>
        </div>
        <div class="row" style="gap:5px;flex-shrink:0;">
          <button class="btn-primary" style="background:#2563eb;padding:6px 9px;font-size:12px;" onclick="shareBackupByEmail()">📧 Mail</button>
          <button class="chip" style="padding:5px 8px;font-size:11.5px;" onclick="exportJsonBackup()">İndir</button>
        </div>
      </div>` : ''}

    <section class="hero">
      <div class="hero-top">
        <span style="opacity:.85;font-weight:600;">Toplam Kasa Bakiyesi</span>
        <span class="hero-pill">${fmtMonthYear(now)}</span>
      </div>
      <div class="hero-amount">${fmtMoney(net)}</div>
      ${hasInvestments ? `
        <div class="grid-2" style="gap:6px 10px;background:rgba(255,255,255,0.10);border-radius:14px;padding:9px 11px;margin-top:-4px;">
          <button type="button" style="text-align:left;" onclick="ui.reportSubTab='wealth';switchTab('reports')">
            <div style="font-size:10.5px;opacity:.78;">Likit Varlık ›</div>
            <div class="xs extrabold tabular" style="margin-top:1px;">${fmtMoney(snap.liquidAssets)}</div>
          </button>
          <button type="button" style="text-align:left;" onclick="ui.reportSubTab='wealth';switchTab('reports')">
            <div style="font-size:10.5px;opacity:.78;">${(snap.totalDebts > 0 || snap.openRec > 0) ? 'Borç Sonrası Net' : 'Beklenen Faiz'}</div>
            <div class="xs extrabold tabular" style="margin-top:1px;">${(snap.totalDebts > 0 || snap.openRec > 0) ? fmtMoney(snap.liquidNet) : fmtMoney(depSum.totalNetInterest, { showPlus: true })}</div>
          </button>
          ${snap.fixedVal > 0 ? `
          <button type="button" style="text-align:left;border-top:1px solid rgba(255,255,255,0.14);padding-top:6px;" onclick="ui.assetsSubTab='other';switchTab('assets')">
            <div style="font-size:10.5px;opacity:.78;">🏠 Ev / Araç / Eşya ›</div>
            <div class="xs extrabold tabular" style="margin-top:1px;">${fmtMoney(snap.fixedVal)}</div>
          </button>
          <button type="button" style="text-align:left;border-top:1px solid rgba(255,255,255,0.14);padding-top:6px;" onclick="ui.reportSubTab='wealth';switchTab('reports')">
            <div style="font-size:10.5px;opacity:.78;">Genel Net Servet ›</div>
            <div class="xs extrabold tabular" style="margin-top:1px;">${fmtMoney(snap.realNetWorth)}</div>
          </button>` : ''}
        </div>` : ''}
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">Bu Ay Gelir</div><div class="hero-stat-val" style="color:#86efac;">${fmtMoney(tot.income)}</div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">Bu Ay Gider</div><div class="hero-stat-val" style="color:#fca5a5;">${fmtMoney(tot.expense)}</div></div>
      </div>
    </section>

    <section class="grid-4">
      <button class="quick-btn" onclick="openTxModal('income')"><span class="quick-ico" style="background:rgba(22,163,74,.14);color:#16a34a;">+</span><span class="quick-lbl">Gelir</span></button>
      <button class="quick-btn" onclick="openTxModal('expense')"><span class="quick-ico" style="background:rgba(220,38,38,.14);color:#dc2626;">−</span><span class="quick-lbl">Gider</span></button>
      <button class="quick-btn" onclick="ui.assetsSubTab='deposits';switchTab('assets')"><span class="quick-ico" style="background:rgba(67,56,202,.15);color:#4338ca;">🏦</span><span class="quick-lbl">Mevduat</span></button>
      <button class="quick-btn" onclick="ui.planSubTab='rentals';switchTab('plan')"><span class="quick-ico" style="background:rgba(5,150,105,.15);color:#059669;">📅</span><span class="quick-lbl">Kira/Plan</span></button>
    </section>

    ${cf30 && (cf30.inflow > 0 || cf30.outflow > 0) ? `
      <button class="card card-pad row-between" style="text-align:left;width:100%;" onclick="ui.reportSubTab='cash';switchTab('reports')">
        <div class="grow">
          <div class="xs bold">🔮 Önümüzdeki 30 Gün Tahmini Kasa</div>
          <div class="xs muted" style="margin-top:2px;">Girecek: <span class="green bold">+${fmtMoney(cf30.inflow)}</span> • Çıkacak: <span class="red bold">−${fmtMoney(cf30.outflow)}</span></div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div class="extrabold tabular ${cf30.projected >= 0 ? 'green' : 'red'}">${fmtMoney(cf30.projected)}</div>
          <div class="xs muted">Detay ›</div>
        </div>
      </button>` : ''}

    <!-- Unified Unread Notifications Banner -->
    ${allAlerts.length ? `
      <div class="alert-box alert-amber col" style="gap:8px;">
        <div class="row-between">
          <button type="button" class="xs extrabold amber" onclick="openNotificationsModal()">🔔 Okunmamış Bildirimler (${allAlerts.length}) ›</button>
          <div class="row" style="gap:5px;">
            <button type="button" class="chip" style="padding:3px 7px;font-size:11px;color:#16a34a;" onclick="markAllAlertsRead(false)">✓ Tümünü Oku</button>
            <button type="button" class="chip" style="padding:3px 7px;font-size:11px;" onclick="exportAllRemindersToCalendar()">.ics</button>
          </div>
        </div>
        ${allAlerts.slice(0, 4).map(al => {
          const dayTxt = al.type === 'price' ? 'Hedef!' : al.type === 'budget' ? 'Limit!' : (al.days < 0 ? (Math.abs(al.days) + 'g geçti') : al.days === 0 ? 'Bugün!' : (al.days + 'g kaldı'));
          const safeKey = esc(al.key).replace(/'/g, '&#39;');
          return `
            <div class="row-between xs" style="width:100%;padding:5px 0;border-top:1px solid rgba(217,119,6,0.18);gap:6px;">
              <button type="button" class="row-between grow" style="text-align:left;gap:8px;min-width:0;" onclick="openAlertAndRead('${safeKey}','${al.type}')">
                <div class="grow" style="min-width:0;">
                  <div class="bold truncate">${esc(al.title)}</div>
                  ${al.sub ? `<div class="muted truncate" style="font-size:11px;">${esc(al.sub)}</div>` : ''}
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div class="extrabold tabular">${fmtMoney(al.amount)}</div>
                  <div class="${al.days <= 0 ? 'red' : 'amber'} bold" style="font-size:11px;">${dayTxt}</div>
                </div>
              </button>
              <button type="button" class="chip" style="padding:4px 7px;font-size:11px;color:#16a34a;flex-shrink:0;" onclick="markAlertRead('${safeKey}',false)" title="Okundu işaretle">✓</button>
            </div>`;
        }).join('')}
      </div>` : ''}

    <!-- 2x2 Finance Modules Hub -->
    <section class="grid-2">
      <button class="card card-pad" style="text-align:left;border-color:rgba(67,56,202,0.34);" onclick="ui.assetsSubTab='deposits';switchTab('assets')">
        <div class="xs bold indigo">🏦 Vadeli Mevduat</div>
        <div class="extrabold tabular indigo" style="font-size:15px;margin-top:4px;">${fmtMoney(depSum.totalMaturity)}</div>
        <div class="xs muted truncate" style="margin-top:2px;">${depSum.count ? (depSum.count + ' aktif • Faiz +' + fmtMoney(depSum.totalNetInterest)) : 'Faiz & vade ekle ›'}</div>
      </button>
      <button class="card card-pad" style="text-align:left;border-color:rgba(5,150,105,0.34);" onclick="ui.planSubTab='rentals';switchTab('plan')">
        <div class="xs bold green">🏠 Kira Gelirleri</div>
        <div class="extrabold tabular green" style="font-size:15px;margin-top:4px;">${fmtMoney(rentSum.monthlyTotal)}</div>
        <div class="xs muted truncate" style="margin-top:2px;">${rentSum.count ? (rentSum.pendingCount ? rentSum.pendingCount + ' bekleyen kira' : '✓ Tümü tahsil edildi') : 'Kira günü ekle ›'}</div>
      </button>
      <button class="card card-pad" style="text-align:left;border-color:rgba(217,119,6,0.36);" onclick="ui.assetsSubTab='gold';switchTab('assets')">
        <div class="xs bold amber">🪙 Altın & 💱 Döviz</div>
        <div class="extrabold tabular amber" style="font-size:15px;margin-top:4px;">${fmtMoney(goldSum.totalValue + fxSum.totalValue)}</div>
        <div class="xs muted truncate" style="margin-top:2px;">${(state.goldItems.length || state.fxItems.length) ? (fmtGrams(goldSum.totalGrams) + ' • ' + state.fxItems.length + ' döviz') : 'Portföy ekle ›'}</div>
      </button>
      <button class="card card-pad" style="text-align:left;border-color:rgba(37,99,235,0.34);" onclick="ui.planSubTab='${goalSum.count ? 'goals' : 'payments'}';switchTab('plan')">
        <div class="xs bold blue">${goalSum.count ? '🏺 Birikim Hedefleri' : '📅 Ödeme & 🎯 Alarm'}</div>
        <div class="extrabold tabular blue" style="font-size:15px;margin-top:4px;">${goalSum.count ? (fmtMoney(goalSum.totalSaved) + ' (%' + Math.round(goalSum.pct) + ')') : (state.recurring.filter(r => r.active).length + ' plan • ' + activeAlertsCount + ' alarm')}</div>
        <div class="xs muted truncate" style="margin-top:2px;">${goalSum.count ? (goalSum.count + ' hedef • Hedef: ' + fmtMoney(goalSum.totalTarget)) : 'Fatura, kredi, hedef kur ›'}</div>
      </button>
    </section>

    <!-- Accounts & Credit Cards (Smart-Sorted 2-Column Grid — No Horizontal Swipe Needed!) -->
    <section class="col">
      <div class="row-between">
        <h2 class="sec-title">Kasalarım & Bankalarım</h2>
        <div class="row" style="gap:10px;">
          <button class="btn-link" style="color:#2563eb;" onclick="openBankSummaryModal()">🏦 Banka Özeti</button>
          <button class="btn-link" onclick="openAccountModal(null,'bank')">+ Banka</button>
        </div>
      </div>
      <div class="grid-2">
        ${state.accounts
          .map(a => ({ a, bal: accountBalance(a.id) }))
          .sort((x, y) => {
            const xActive = Math.abs(x.bal) > 0.009 ? 1 : 0;
            const yActive = Math.abs(y.bal) > 0.009 ? 1 : 0;
            if (xActive !== yActive) return yActive - xActive;
            if (xActive && Math.abs(y.bal) !== Math.abs(x.bal)) return Math.abs(y.bal) - Math.abs(x.bal);
            const xCard = x.a.type === 'credit_card' ? 1 : 0;
            const yCard = y.a.type === 'credit_card' ? 1 : 0;
            return xCard - yCard;
          })
          .map(({ a, bal }) => {
            const isCard = a.type === 'credit_card';
            const limit = Number(a.creditLimit || 0);
            const used = isCard ? Math.max(0, -bal) : 0;
            const avail = isCard && limit > 0 ? (limit - used) : null;
            const pct = isCard && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
            const subLbl = a.bankName ? (a.bankName + (isCard ? ' • Kart' : '')) : (ACCOUNT_TYPE_LABELS[a.type] || 'Hesap');
            const mutedZero = Math.abs(bal) < 0.01 ? 'opacity:.78;' : '';
            return `
              <div class="card col" style="padding:11px 12px;gap:4px;${mutedZero}">
                <button style="text-align:left;width:100%;display:flex;flex-direction:column;gap:4px;" onclick="openAccountModal('${a.id}')">
                  <div class="row" style="gap:5px;"><span class="dot" style="width:8px;height:8px;background:${a.color};"></span><span class="muted truncate" style="font-size:11px;">${esc(subLbl)}</span></div>
                  <div class="bold xs truncate">${esc(a.name)}</div>
                  <div class="extrabold tabular ${bal < 0 ? 'red' : ''}" style="font-size:14.5px;">${fmtMoney(bal)}</div>
                  ${isCard && limit > 0 ? `
                    <div class="progress" style="height:4px;margin-top:2px;"><div class="progress-fill" style="width:${pct}%;background:${pct >= 85 ? '#dc2626' : '#7c3aed'};"></div></div>
                    <div class="muted truncate" style="font-size:10.5px;">Limit: ${fmtMoney(avail)}</div>` : ''}
                </button>
                ${isCard && bal < 0 ? `<button type="button" class="chip" style="justify-content:center;padding:3px 7px;font-size:11px;margin-top:2px;border-color:rgba(124,58,237,0.35);color:#7c3aed;" onclick="openCardPayModal('${a.id}')">💳 Borç Öde</button>` : ''}
              </div>`;
          }).join('')}
      </div>
    </section>

    <!-- Quick Favorite Templates (Compact when empty) -->
    ${state.templates.length ? `
      <section class="col">
        <div class="row-between">
          <h2 class="sec-title">Hızlı Şablonlar</h2>
          <button class="btn-link" onclick="openTemplateModal()">+ Şablon Ekle</button>
        </div>
        <div class="h-scroll">
          ${state.templates.map(tp => `
            <button class="chip" onclick="runTemplate('${tp.id}')" oncontextmenu="event.preventDefault();openTemplateModal('${tp.id}')">
              <span class="${tp.type === 'income' ? 'green' : 'red'}">${tp.type === 'income' ? '+' : '−'}</span>
              <span>${esc(tp.title)}</span>
              <span class="muted">${fmtMoney(tp.amount)}</span>
            </button>`).join('')}
        </div>
      </section>` : `
      <button class="card row-between" style="padding:10px 13px;text-align:left;width:100%;" onclick="openTemplateModal()">
        <span class="xs muted">⚡ <strong>Hızlı Şablonlar:</strong> Sık harcamaları (Kahve, Yakıt vb.) tek dokunuşla ekle</span>
        <span class="xs bold" style="color:var(--primary);flex-shrink:0;">+ Ekle</span>
      </button>`}

    <section class="grid-2">
      <button class="card card-pad" style="text-align:left;" onclick="switchTab('debts')">
        <div class="xs muted bold">Borçlarım</div>
        <div class="extrabold red tabular" style="font-size:15px;margin-top:4px;">${fmtMoney(openPay)}</div>
      </button>
      <button class="card card-pad" style="text-align:left;" onclick="switchTab('debts')">
        <div class="xs muted bold">Alacaklarım</div>
        <div class="extrabold green tabular" style="font-size:15px;margin-top:4px;">${fmtMoney(openRec)}</div>
      </button>
    </section>

    ${alertBuds.length ? `
      <button class="alert-box ${alertBuds.some(b => b.isExceeded) ? 'alert-red' : 'alert-amber'} row-between" onclick="ui.reportSubTab='cash';switchTab('reports')">
        <div class="grow">
          <div class="xs extrabold ${alertBuds.some(b => b.isExceeded) ? 'red' : 'amber'}">${alertBuds.some(b => b.isExceeded) ? 'Bütçe Limiti Aşıldı!' : 'Bütçe Limitine Yaklaşıldı'}</div>
          <div class="xs truncate" style="margin-top:2px;">${alertBuds.slice(0,2).map(b => esc(b.title) + ': %' + Math.round(b.percent)).join(' • ')}</div>
        </div>
        <span class="bold">›</span>
      </button>` : ''}

    <section class="col">
      <div class="row-between"><h2 class="sec-title">Son İşlemler</h2><button class="btn-link" onclick="switchTab('tx')">Tümünü Gör</button></div>
      <div class="card divide">
        ${recent.length ? recent.map(t => renderTxRow(t, true)).join('') : '<div class="empty"><div class="bold">Henüz kayıtlı işlem yok</div><div class="xs muted" style="margin-top:4px;">Gelir veya Gider butonlarından ilk kaydınızı ekleyebilirsiniz.</div></div>'}
      </div>
    </section>`;
}

// ---- Transactions Screen (Focus-Safe Search + All-Time Mode + Category Filter + Live Totals!) ----
function shiftTxMonth(d) {
  ui.txAllTime = false;
  ui.txMonth = new Date(ui.txMonth.getFullYear(), ui.txMonth.getMonth() + d, 1);
  render();
}
function toggleTxAllTime() {
  ui.txAllTime = !ui.txAllTime;
  render();
}
function onTxSearchInput(val) {
  ui.txSearch = val;
  const sumEl = document.getElementById('tx-summary-bar');
  if (sumEl) sumEl.innerHTML = buildTxSummaryHtml();
  const el = document.getElementById('tx-list-container');
  if (el) el.innerHTML = buildTxListHtml();
}
function getFilteredTransactions() {
  const pref = monthPrefix(ui.txMonth);
  const q = trLower(ui.txSearch.trim());
  return state.transactions.filter(tx => {
    if (!ui.txAllTime && !tx.date.startsWith(pref)) return false;
    if (ui.txTypeFilter !== 'all' && tx.type !== ui.txTypeFilter) return false;
    if (ui.txCategoryFilter !== 'all' && tx.categoryId !== ui.txCategoryFilter) return false;
    if (ui.txAccountFilter !== 'all' && tx.accountId !== ui.txAccountFilter && tx.toAccountId !== ui.txAccountFilter) return false;
    if (q) {
      const cat = trLower(catById(tx.categoryId)?.name || '');
      const acc = trLower(accById(tx.accountId)?.name || '');
      const toAcc = trLower(accById(tx.toAccountId)?.name || '');
      return trLower(tx.title).includes(q) || trLower(tx.note || '').includes(q) || cat.includes(q) || acc.includes(q) || toAcc.includes(q);
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));
}
function buildTxSummaryHtml() {
  const filtered = getFilteredTransactions();
  let income = 0, expense = 0;
  for (const tx of filtered) {
    if (tx.type === 'income') income += tx.amount;
    else if (tx.type === 'expense') expense += tx.amount;
  }
  const net = income - expense;
  const hasFilter = ui.txAllTime || ui.txSearch.trim() || ui.txTypeFilter !== 'all' || ui.txCategoryFilter !== 'all' || ui.txAccountFilter !== 'all';
  return `
    <div class="grid-3" style="text-align:center;">
      <div><div class="xs muted">Gelir</div><div class="xs extrabold green tabular">${fmtMoney(income)}</div></div>
      <div><div class="xs muted">Gider</div><div class="xs extrabold red tabular">${fmtMoney(expense)}</div></div>
      <div><div class="xs muted">Net</div><div class="xs extrabold tabular ${net >= 0 ? 'green' : 'red'}">${fmtMoney(net, { showPlus: true })}</div></div>
    </div>
    ${hasFilter ? `<div class="xs muted" style="text-align:center;margin-top:6px;">Filtrelenen: <strong>${filtered.length}</strong> kayıt</div>` : ''}`;
}
function buildTxListHtml() {
  const filtered = getFilteredTransactions();
  const grouped = {};
  for (const tx of filtered) { const k = tx.date.slice(0, 10); (grouped[k] = grouped[k] || []).push(tx); }
  const days = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  return days.length ? days.map(day => `
    <div class="col">
      <div class="xs bold muted" style="padding:0 4px;">${fmtDateShort(day)}</div>
      <div class="card divide">${grouped[day].map(t => renderTxRow(t, false)).join('')}</div>
    </div>`).join('') : `<div class="card empty muted">${ui.txAllTime ? 'Arama kriterine uygun işlem bulunamadı.' : 'Bu dönem için kayıt bulunamadı. Tüm geçmişte aramak için "Tüm Tarihler"e dokunun.'}</div>`;
}
function renderTransactions() {
  const expCats = state.categories.filter(c => c.type === 'expense');
  const incCats = state.categories.filter(c => c.type === 'income');
  return `
    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <button class="icon-btn bold" style="font-size:18px;" onclick="shiftTxMonth(-1)" title="Önceki Ay">‹</button>
        <div class="row" style="gap:6px;">
          <span class="bold">${ui.txAllTime ? 'Tüm Tarihler' : fmtMonthYear(ui.txMonth)}</span>
          <button class="chip ${ui.txAllTime ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="toggleTxAllTime()">${ui.txAllTime ? '✓ Tümü' : 'Tüm Tarihler'}</button>
        </div>
        <button class="icon-btn bold" style="font-size:18px;" onclick="shiftTxMonth(1)" title="Sonraki Ay">›</button>
      </div>
      <div id="tx-summary-bar" style="border-top:1px solid var(--card-bd);padding-top:10px;">${buildTxSummaryHtml()}</div>
    </div>
    <div class="row" style="gap:6px;">
      <input class="grow" type="search" value="${esc(ui.txSearch)}" oninput="onTxSearchInput(this.value)" placeholder="${ui.txAllTime ? 'Tüm geçmişte ara (örn: benzin, faiz)...' : 'Bu ayda ara (örn: benzin, market)...'}" />
      <button class="chip" style="padding:9px 9px;white-space:nowrap;" onclick="openFinanceCalendarModal()" title="Aylık Finans Takvimi">📅</button>
      <button class="chip active" style="padding:9px 10px;white-space:nowrap;" onclick="openAnalyticsQueryModal({keyword:ui.txSearch,catId:ui.txCategoryFilter,type:ui.txTypeFilter,accId:ui.txAccountFilter})" title="Tarih aralıklı detaylı rapor">🔍 Rapor</button>
    </div>
    <select onchange="ui.txCategoryFilter=this.value;render()">
      <option value="all" ${ui.txCategoryFilter === 'all' ? 'selected' : ''}>Tüm Kategoriler</option>
      <optgroup label="Gider Kategorileri">
        ${expCats.map(c => `<option value="${c.id}" ${ui.txCategoryFilter === c.id ? 'selected' : ''}>↓ ${esc(c.name)}</option>`).join('')}
      </optgroup>
      <optgroup label="Gelir Kategorileri">
        ${incCats.map(c => `<option value="${c.id}" ${ui.txCategoryFilter === c.id ? 'selected' : ''}>↑ ${esc(c.name)}</option>`).join('')}
      </optgroup>
    </select>
    <div class="h-scroll">
      ${[['all','Tümü'],['income','Gelir'],['expense','Gider'],['transfer','Transfer']].map(([v, l]) =>
        `<button class="chip ${ui.txTypeFilter === v ? 'active' : ''}" onclick="ui.txTypeFilter='${v}';render()">${l}</button>`
      ).join('')}
      ${state.accounts.map(a =>
        `<button class="chip ${ui.txAccountFilter === a.id ? 'active-blue' : ''}" onclick="ui.txAccountFilter=ui.txAccountFilter==='${a.id}'?'all':'${a.id}';render()">${esc(a.name)}</button>`
      ).join('')}
    </div>
    <div id="tx-list-container" class="col" style="gap:12px;">${buildTxListHtml()}</div>`;
}

// ---- Debts Screen (Focus-Safe Search + WhatsApp Share + Calendar Alarm!) ----
function onDebtSearchInput(val) {
  ui.debtSearch = val;
  const el = document.getElementById('debt-list-container');
  if (el) el.innerHTML = buildDebtListHtml();
}
function buildDebtListHtml() {
  const q = trLower(ui.debtSearch.trim());
  const list = state.debts.filter(d => {
    if (ui.debtTab === 'payable' && (d.isSettled || d.direction !== 'payable')) return false;
    if (ui.debtTab === 'receivable' && (d.isSettled || d.direction !== 'receivable')) return false;
    if (ui.debtTab === 'settled' && !d.isSettled) return false;
    if (q) return trLower(d.personName).includes(q) || trLower(d.note || '').includes(q);
    return true;
  });
  return list.length ? list.map(d => {
    const isPay = d.direction === 'payable';
    const accent = d.isSettled ? '#16a34a' : (isPay ? '#dc2626' : '#16a34a');
    const rem = debtRemaining(d);
    const pct = d.totalAmount > 0 ? Math.min(100, Math.round(((d.paidAmount || 0) / d.totalAmount) * 100)) : 100;
    const diff = daysUntil(d.dueDate);
    let badge = isPay ? 'Ödeyeceğim' : 'Tahsil Edeceğim';
    if (d.isSettled) badge = '<span class="green bold">✓ Kapandı</span>';
    else if (diff !== null) {
      if (diff < 0) badge = `<span class="red bold">${Math.abs(diff)} gün gecikti</span>`;
      else if (diff === 0) badge = '<span class="amber bold">Bugün vade</span>';
      else if (diff <= 7) badge = `<span class="amber bold">${diff} gün kaldı</span>`;
      else badge = '<span class="muted">Vade: ' + fmtDateShort(d.dueDate) + '</span>';
    }
    return `
      <div class="card card-pad col" style="gap:10px;">
        <div class="row-between">
          <button class="row grow" style="text-align:left;" onclick="openDebtDetailModal('${d.id}')">
            <div class="tx-badge" style="border-radius:50%;background:${accent}20;color:${accent};">${esc((d.personName[0] || '?').toUpperCase())}</div>
            <div class="grow">
              <div class="bold truncate">${esc(d.personName)}</div>
              <div class="xs">${badge}</div>
            </div>
          </button>
          <div style="text-align:right;flex-shrink:0;">
            <div class="extrabold tabular" style="color:${accent};">${fmtMoney(d.isSettled ? d.totalAmount : rem)}</div>
            <div class="xs muted">${d.isSettled ? 'Tamamlandı' : 'Kalan'}</div>
          </div>
        </div>
        <div class="progress"><div class="progress-fill" style="width:${pct}%;background:${accent};"></div></div>
        <div class="row-between xs">
          <span class="muted">Ödenen: ${fmtMoney(d.paidAmount || 0)} / ${fmtMoney(d.totalAmount)}</span>
          <div class="row" style="gap:6px;">
            <button class="chip" style="padding:4px 8px;" onclick="shareDebtSummary('${d.id}')" title="WhatsApp / Paylaş">📤</button>
            ${!d.isSettled ? `<button onclick="openDebtPayModal('${d.id}')" style="background:${accent}18;color:${accent};padding:5px 10px;border-radius:10px;font-weight:700;">${isPay ? '+ Ödeme' : '+ Tahsil Et'}</button>` : ''}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="card empty muted">Kayıt bulunamadı.</div>';
}
function renderDebts() {
  const openPay = state.debts.filter(d => !d.isSettled && d.direction === 'payable').reduce((s, d) => s + debtRemaining(d), 0);
  const openRec = state.debts.filter(d => !d.isSettled && d.direction === 'receivable').reduce((s, d) => s + debtRemaining(d), 0);
  return `
    <div class="grid-2">
      <div class="card card-pad"><div class="xs muted">Toplam Borcum</div><div class="extrabold red tabular" style="font-size:15px;margin-top:4px;">${fmtMoney(openPay)}</div></div>
      <div class="card card-pad"><div class="xs muted">Toplam Alacağım</div><div class="extrabold green tabular" style="font-size:15px;margin-top:4px;">${fmtMoney(openRec)}</div></div>
    </div>
    <div class="row">
      <div class="seg grow">
        ${[['payable','Borçlarım'],['receivable','Alacaklarım'],['settled','Kapanan']].map(([k, l]) =>
          `<button class="${ui.debtTab === k ? 'active' : 'muted'}" onclick="ui.debtTab='${k}';render()">${l}</button>`
        ).join('')}
      </div>
      <button class="btn-primary" onclick="openDebtModal('${ui.debtTab === 'receivable' ? 'receivable' : 'payable'}')">+ Ekle</button>
    </div>
    <input type="search" value="${esc(ui.debtSearch)}" oninput="onDebtSearchInput(this.value)" placeholder="Kişi veya not ara..." />
    <div id="debt-list-container" class="col" style="gap:10px;">${buildDebtListHtml()}</div>`;
}

async function shareDebtSummary(debtId) {
  const d = state.debts.find(x => x.id === debtId); if (!d) return;
  const isPay = d.direction === 'payable';
  const lines = [
    `📒 Kasa Defterim — ${isPay ? 'Borç' : 'Alacak'} Özeti`,
    `Kişi: ${d.personName}`,
    `Toplam: ${fmtMoney(d.totalAmount, { forceShow: true })}`,
    `${isPay ? 'Ödenen' : 'Tahsil Edilen'}: ${fmtMoney(d.paidAmount || 0, { forceShow: true })}`,
    `Kalan: ${fmtMoney(debtRemaining(d), { forceShow: true })}`,
    ...(d.dueDate ? [`Vade: ${fmtDateShort(d.dueDate)}`] : []),
    ...(d.note ? [`Not: ${d.note}`] : [])
  ];
  const text = lines.join('\n');
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Kasa Defterim Ekstre', text });
      return;
    }
  } catch (e) {}
  try {
    await navigator.clipboard.writeText(text);
    toast('Özet kopyalandı — WhatsApp\'a yapıştırabilirsiniz.');
  } catch (e) {
    toast(text);
  }
}

// ---- Assets Screen (Gold + FX + Deposits + Other/Stocks) ----
function renderAssets() {
  const sub = ui.assetsSubTab || 'gold';
  return `
    <div class="seg seg-4">
      <button class="${sub === 'gold' ? 'active' : 'muted'}" onclick="ui.assetsSubTab='gold';render()">🪙 Altın</button>
      <button class="${sub === 'fx' ? 'active' : 'muted'}" onclick="ui.assetsSubTab='fx';render()">💱 Döviz</button>
      <button class="${sub === 'deposits' ? 'active' : 'muted'}" onclick="ui.assetsSubTab='deposits';render()">🏦 Mevduat</button>
      <button class="${sub === 'other' ? 'active' : 'muted'}" onclick="ui.assetsSubTab='other';render()">🏘️ Diğer</button>
    </div>
    ${sub === 'gold' ? renderGoldSection() : sub === 'fx' ? renderFxSection() : sub === 'deposits' ? (typeof renderDepositsSection === 'function' ? renderDepositsSection() : '') : (typeof renderOtherAssetsSection === 'function' ? renderOtherAssetsSection() : '')}`;
}

function setPriceMode(mode) {
  state.settings.priceMode = mode === 'sell' ? 'sell' : 'buy';
  saveState();
  render();
  if (state.settings.currency === '₺' && navigator.onLine) {
    fetchLiveGoldAndFx();
  } else {
    toast(state.settings.priceMode === 'sell' ? 'Satış fiyatı modu seçildi.' : 'Alış fiyatı modu seçildi.');
  }
}

function fmtPriceMeta(updatedAt, source) {
  if (!updatedAt) return 'Henüz girilmedi';
  const dStr = fmtDateShort(updatedAt);
  const tPart = String(updatedAt).length >= 16 ? (' ' + String(updatedAt).slice(11, 16)) : '';
  return dStr + tPart + (source ? (' • ' + source) : '');
}

function renderGoldSection() {
  const sum = goldPortfolioSummary();
  const items = state.goldItems;
  const hasAnyPrice = GOLD_TYPES.some(t => goldUnitPrice(t.id) > 0);
  const updated = fmtPriceMeta(state.goldPrices.updatedAt, state.goldPrices.source);
  const pMode = state.settings.priceMode === 'sell' ? 'sell' : 'buy';

  return `
    <section class="hero-gold">
      <div class="hero-top"><span style="opacity:.9;font-weight:700;">Toplam Altın & Bilezik Değeri</span><span class="hero-pill">${items.length} kayıt</span></div>
      <div class="hero-amount">${fmtMoney(sum.totalValue)}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">Toplam Gram (Brüt / Has)</div><div class="hero-stat-val">${fmtGrams(sum.totalGrams)} <span style="opacity:.82;font-size:11px;">(${fmtGrams(sum.pureGrams)} has)</span></div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">Tahmini Kâr / Zarar</div><div class="hero-stat-val" style="color:${sum.profit === null ? '#fef3c7' : (sum.profit >= 0 ? '#bbf7d0' : '#fecaca')};">${sum.profit === null ? 'Alış fiyatı yok' : (fmtMoney(sum.profit, { showPlus: true }) + ' (' + (sum.profitPct >= 0 ? '+' : '') + sum.profitPct.toFixed(1) + '%)')}</div></div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" style="background:#b47312;" onclick="openGoldItemModal()">+ Altın / Bilezik Ekle</button>
      <button id="btn-fetch-gold" class="btn-primary full" onclick="fetchLiveGoldAndFx()">↻ Fiyatları Güncelle</button>
    </div>

    ${!hasAnyPrice ? `
      <button class="alert-box alert-amber row-between" onclick="fetchLiveGoldAndFx()">
        <div class="grow"><div class="xs extrabold amber">Güncel Türkiye altın fiyatlarını tek tıkla çekin</div><div class="xs muted" style="margin-top:2px;">"Fiyatları Güncelle" ile Türkiye piyasası alış/satış fiyatlarını çekebilir veya "Düzenle" ile elle girebilirsiniz.</div></div>
        <span class="bold">›</span>
      </button>` : ''}

    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <div><h2 class="sec-title">Güncel Altın Fiyatları</h2><div class="xs muted">${esc(updated)}</div></div>
        <div class="row" style="gap:8px;">
          <button class="btn-link" onclick="openPriceAlertModal('','gold')">🎯 Alarm</button>
          <button class="btn-link" style="color:#b47312;" onclick="openGoldPricesModal()">Düzenle</button>
        </div>
      </div>
      ${state.settings.currency === '₺' ? `
        <div class="row-between xs">
          <span class="muted">Türkiye Piyasası Fiyat Türü:</span>
          <div class="row" style="gap:4px;">
            <button class="chip ${pMode === 'buy' ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="setPriceMode('buy')">Alış</button>
            <button class="chip ${pMode === 'sell' ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="setPriceMode('sell')">Satış</button>
          </div>
        </div>` : ''}
      <div class="grid-2">
        ${GOLD_TYPES.slice(0, 8).map(t => {
          const p = goldUnitPrice(t.id);
          return `<button onclick="openGoldPricesModal()" style="text-align:left;background:var(--soft);border-radius:13px;padding:9px 11px;"><div class="xs muted truncate">${t.shortLabel}</div><div class="bold tabular" style="margin-top:2px;">${p > 0 ? fmtMoney(p, { forceShow: true }) : '—'}</div></button>`;
        }).join('')}
      </div>
    </div>

    ${items.length >= 2 ? (() => {
      const grp = {};
      for (const it of items) {
        const t = goldTypeById(it.typeId);
        if (!grp[t.id]) grp[t.id] = { t, count: 0, grams: 0, val: 0 };
        grp[t.id].count += Number(it.count || 0);
        grp[t.id].grams += goldItemTotalGrams(it);
        grp[t.id].val += goldItemCurrentValue(it);
      }
      const rows = Object.values(grp).sort((a, b) => b.val - a.val);
      return `
        <div class="card card-pad col" style="gap:7px;">
          <div class="row-between">
            <h2 class="sec-title">📊 Tür Bazlı Altın Özeti</h2>
            <span class="xs muted">${rows.length} farklı tür</span>
          </div>
          <div class="col" style="gap:5px;">
            ${rows.map(g => {
              const qStr = g.t.unit === 'gr' ? fmtGrams(g.grams) : (g.count + ' adet • ' + fmtGrams(g.grams));
              return `<div class="row-between xs" style="background:var(--soft);border-radius:10px;padding:7px 10px;">
                <span class="bold">${esc(g.t.shortLabel)} <span class="muted" style="font-weight:600;">(${qStr})</span></span>
                <span class="extrabold tabular amber">${fmtMoney(g.val)}</span>
              </div>`;
            }).join('')}
          </div>
        </div>`;
    })() : ''}

    <div class="col" style="gap:8px;">
      <div class="row-between"><h2 class="sec-title">Altın & Bilezik Varlıklarım</h2>${items.length ? '<button class="btn-link" onclick="exportGoldCsv()">CSV İndir</button>' : ''}</div>
      ${items.length ? items.map(item => {
        const t = goldTypeById(item.typeId), curVal = goldItemCurrentValue(item), cost = goldItemCost(item), profit = cost > 0 ? (curVal - cost) : null;
        const totalGr = goldItemTotalGrams(item);
        const qtyText = t.unit === 'gr' ? ((Number(item.count || 1) > 1 ? (item.count + ' adet × ' + fmtGrams(item.grams) + ' = ') : '') + fmtGrams(totalGr)) : (item.count + ' adet (' + fmtGrams(totalGr) + ')');
        return `
          <div class="card card-pad col" style="gap:8px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openGoldItemModal('${item.id}')">
                <div class="tx-badge" style="background:rgba(217,119,6,0.16);color:#b45309;font-size:17px;">🪙</div>
                <div class="grow"><div class="bold truncate">${esc(item.title || t.label)}</div><div class="xs muted truncate">${t.shortLabel} • ${qtyText}</div>${item.note ? `<div class="xs muted truncate" style="font-style:italic;">${esc(item.note)}</div>` : ''}</div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold tabular amber">${fmtMoney(curVal)}</div>
                ${profit !== null ? `<div class="xs bold tabular ${profit >= 0 ? 'green' : 'red'}">${fmtMoney(profit, { showPlus: true })}</div>` : `<div class="xs muted">${fmtDateShort(item.date)}</div>`}
              </div>
            </div>
            <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:8px;">
              <span class="muted">${cost > 0 ? ('Alış: ' + fmtMoney(cost)) : ('Birim: ' + (goldUnitPrice(item.typeId) > 0 ? fmtMoney(goldUnitPrice(item.typeId), { forceShow: true }) : '—'))}</span>
              <div class="row" style="gap:6px;">
                <button class="chip" onclick="openGoldItemModal('${item.id}')">Düzenle</button>
                <button onclick="openGoldSellModal('${item.id}')" style="background:rgba(22,163,74,0.15);color:#16a34a;padding:5px 10px;border-radius:10px;font-weight:700;">Bozdur / Sat</button>
              </div>
            </div>
          </div>`;
      }).join('') : '<div class="card empty"><div class="bold">Henüz altın veya bilezik kaydı yok</div><div class="xs muted" style="margin-top:4px;">Gram, çeyrek, yarım, tam, ata veya 22 ayar bileziklerinizi ekleyebilirsiniz.</div></div>'}
    </div>`;
}

function renderFxSection() {
  const sum = fxPortfolioSummary();
  const items = state.fxItems;
  const updated = fmtPriceMeta(state.fxRates.updatedAt, state.fxRates.source);
  const pMode = state.settings.priceMode === 'sell' ? 'sell' : 'buy';

  return `
    <section class="hero-fx">
      <div class="hero-top"><span style="opacity:.9;font-weight:700;">Toplam Döviz Portföyü</span><span class="hero-pill">${items.length} kayıt</span></div>
      <div class="hero-amount">${fmtMoney(sum.totalValue)}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">Döviz Dağılımı</div><div class="hero-stat-val truncate">${Object.keys(sum.byCode).length ? Object.entries(sum.byCode).map(([k, v]) => v.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' ' + k).join(' • ') : 'Kayıt yok'}</div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">Tahmini Kâr / Zarar</div><div class="hero-stat-val" style="color:${sum.profit === null ? '#dbeafe' : (sum.profit >= 0 ? '#bbf7d0' : '#fecaca')};">${sum.profit === null ? 'Alış kuru yok' : (fmtMoney(sum.profit, { showPlus: true }) + ' (' + (sum.profitPct >= 0 ? '+' : '') + sum.profitPct.toFixed(1) + '%)')}</div></div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" style="background:#2563eb;" onclick="openFxItemModal()">+ Döviz Ekle</button>
      <button id="btn-fetch-fx" class="btn-primary full" onclick="fetchLiveGoldAndFx()">↻ Kurları Güncelle</button>
    </div>

    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <div><h2 class="sec-title">Güncel Döviz Kurları</h2><div class="xs muted">${esc(updated)}</div></div>
        <div class="row" style="gap:8px;">
          <button class="btn-link" onclick="openPriceAlertModal('','fx')">🎯 Alarm</button>
          <button class="btn-link" style="color:#2563eb;" onclick="openFxRatesModal()">Düzenle</button>
        </div>
      </div>
      ${state.settings.currency === '₺' ? `
        <div class="row-between xs">
          <span class="muted">Türkiye Piyasası Kur Türü:</span>
          <div class="row" style="gap:4px;">
            <button class="chip ${pMode === 'buy' ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="setPriceMode('buy')">Alış</button>
            <button class="chip ${pMode === 'sell' ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="setPriceMode('sell')">Satış</button>
          </div>
        </div>` : ''}
      <div class="grid-2">
        ${FX_CURRENCIES.map(c => {
          const r = fxRate(c.code);
          return `<button onclick="openFxRatesModal()" style="text-align:left;background:var(--soft);border-radius:13px;padding:9px 11px;"><div class="xs muted">${c.flag} 1 ${c.code}</div><div class="bold tabular" style="margin-top:2px;">${r > 0 ? fmtMoney(r, { forceShow: true }) : '—'}</div></button>`;
        }).join('')}
      </div>
    </div>

    <div class="col" style="gap:8px;">
      <div class="row-between"><h2 class="sec-title">Döviz Varlıklarım</h2>${items.length ? '<button class="btn-link" onclick="exportFxCsv()">CSV İndir</button>' : ''}</div>
      ${items.length ? items.map(item => {
        const info = fxInfo(item.code), curVal = fxItemValue(item), cost = fxItemCost(item), profit = cost > 0 ? (curVal - cost) : null;
        return `
          <div class="card card-pad col" style="gap:8px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openFxItemModal('${item.id}')">
                <div class="tx-badge" style="background:rgba(37,99,235,0.14);color:#2563eb;font-size:18px;">${info.flag}</div>
                <div class="grow"><div class="bold truncate">${esc(item.title || info.label)}</div><div class="xs muted">${Number(item.amount).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${item.code}${item.note ? ' • ' + esc(item.note) : ''}</div></div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold tabular blue">${fmtMoney(curVal)}</div>
                ${profit !== null ? `<div class="xs bold tabular ${profit >= 0 ? 'green' : 'red'}">${fmtMoney(profit, { showPlus: true })}</div>` : `<div class="xs muted">${fmtDateShort(item.date)}</div>`}
              </div>
            </div>
            <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:8px;">
              <span class="muted">${cost > 0 ? ('Alış kuru: ' + fmtMoney(item.buyRate, { forceShow: true })) : ('Güncel kur: ' + (fxRate(item.code) > 0 ? fmtMoney(fxRate(item.code), { forceShow: true }) : '—'))}</span>
              <div class="row" style="gap:6px;">
                <button class="chip" onclick="openFxItemModal('${item.id}')">Düzenle</button>
                <button onclick="openFxSellModal('${item.id}')" style="background:rgba(22,163,74,0.15);color:#16a34a;padding:5px 10px;border-radius:10px;font-weight:700;">Bozdur</button>
              </div>
            </div>
          </div>`;
      }).join('') : '<div class="card empty"><div class="bold">Henüz döviz kaydı yok</div><div class="xs muted" style="margin-top:4px;">USD, EUR, GBP veya CHF birikimlerinizi ekleyip canlı kurla takip edebilirsiniz.</div></div>'}
    </div>`;
}

// ---- Reports Screen ----
function shiftReportMonth(d) { ui.reportMonth = new Date(ui.reportMonth.getFullYear(), ui.reportMonth.getMonth() + d, 1); render(); }
function renderReports() {
  const tot = monthlyTotals(ui.reportMonth);
  const buds = budgetStatuses(ui.reportMonth);
  const pref = monthPrefix(ui.reportMonth);
  const byCat = {}; let catGrand = 0;
  for (const tx of state.transactions) {
    if (tx.type !== ui.reportChartType || !tx.date.startsWith(pref)) continue;
    const cid = tx.categoryId || '_other';
    byCat[cid] = (byCat[cid] || 0) + tx.amount;
    catGrand += tx.amount;
  }
  const breakdown = Object.entries(byCat).map(([cid, amount]) => {
    const cat = catById(cid) || { name: 'Diğer', color: '#64748b' };
    return { id: cid, name: cat.name, color: cat.color, amount, pct: catGrand > 0 ? (amount / catGrand) * 100 : 0 };
  }).sort((a, b) => b.amount - a.amount);

  let donut = '';
  if (breakdown.length) {
    const r = 64, circ = 2 * Math.PI * r; let off = 0;
    const segs = breakdown.map(it => {
      const len = (it.pct / 100) * circ;
      const el = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${it.color}" stroke-width="24" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)" />`;
      off += len; return el;
    }).join('');
    donut = `<div style="display:flex;justify-content:center;padding:6px 0;"><svg width="180" height="180" viewBox="0 0 180 180">${segs}<text x="90" y="84" text-anchor="middle" fill="#6b7280" font-size="12">Toplam</text><text x="90" y="102" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${fmtMoney(catGrand)}</text></svg></div>`;
  }
  const pts = []; let maxV = 0;
  for (let i = 5; i >= 0; i--) {
    const d = new Date(ui.reportMonth.getFullYear(), ui.reportMonth.getMonth() - i, 1);
    const t = monthlyTotals(d);
    maxV = Math.max(maxV, t.income, t.expense);
    pts.push({ label: SHORT_MONTHS_TR[d.getMonth()], income: t.income, expense: t.expense });
  }
  if (maxV <= 0) maxV = 1000;
  const bars = `<svg viewBox="0 0 330 155" style="width:100%;height:155px;">${pts.map((p, i) => {
    const x = 14 + i * 52, h1 = Math.max(2, (p.income / maxV) * 110), h2 = Math.max(2, (p.expense / maxV) * 110);
    return `<rect x="${x}" y="${125 - h1}" width="16" height="${h1}" rx="4" fill="#16a34a" /><rect x="${x + 19}" y="${125 - h2}" width="16" height="${h2}" rx="4" fill="#dc2626" /><text x="${x + 17}" y="145" text-anchor="middle" fill="#6b7280" font-size="12" font-weight="600">${p.label}</text>`;
  }).join('')}</svg>`;

  // Wealth distribution & real net worth (Likit Finansal vs Ev/Araç/Eşya ayrı!)
  const snap = computeRealNetWorthSnapshot();
  const { cashPos, cardDebt, depPrincipal, goldVal, fxVal, investVal, fixedVal, liquidAssets, liquidNet, openPay, openRec, grossAssets, totalDebts, realNetWorth } = snap;

  const liquidParts = [
    { name: 'Kasa & Banka (Vadesiz)', color: '#0f6b5b', amount: cashPos },
    { name: 'Vadeli Mevduat', color: '#4338ca', amount: depPrincipal },
    { name: 'Altın & Bilezik', color: '#d97706', amount: goldVal },
    { name: 'Döviz', color: '#2563eb', amount: fxVal },
    { name: 'Borsa & Yatırım Fonu', color: '#16a34a', amount: investVal }
  ].filter(w => w.amount > 0);

  let wealthDonut = '';
  if (liquidAssets > 0) {
    const r = 64, circ = 2 * Math.PI * r; let off = 0;
    const segs = liquidParts.map(w => {
      const pct = (w.amount / liquidAssets) * 100;
      const len = (pct / 100) * circ;
      const el = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${w.color}" stroke-width="24" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)" />`;
      off += len; return el;
    }).join('');
    wealthDonut = `<div style="display:flex;justify-content:center;padding:6px 0;"><svg width="180" height="180" viewBox="0 0 180 180">${segs}<text x="90" y="84" text-anchor="middle" fill="#6b7280" font-size="11">Likit Varlık</text><text x="90" y="102" text-anchor="middle" fill="currentColor" font-size="12.5" font-weight="800">${fmtMoney(liquidAssets)}</text></svg></div>`;
  }

  // Monthly Net Worth History SVG Trend Chart
  const nwHist = (state.netWorthHistory || []).slice(-12);
  let nwDeltaHtml = '<span class="xs muted">Aylık otomatik kaydedilir</span>';
  if (nwHist.length >= 2) {
    const prevNw = nwHist[nwHist.length - 2].netWorth;
    const curNw = nwHist[nwHist.length - 1].netWorth;
    const diffNw = curNw - prevNw;
    const pctNw = Math.abs(prevNw) > 0 ? (diffNw / Math.abs(prevNw)) * 100 : null;
    nwDeltaHtml = `<span class="xs extrabold tabular ${diffNw >= 0 ? 'green' : 'red'}">${fmtMoney(diffNw, { showPlus: true })}${pctNw !== null ? ' (' + (pctNw >= 0 ? '+' : '') + pctNw.toFixed(1) + '%)' : ''}</span>`;
  }
  let nwChartHtml = '';
  if (nwHist.length) {
    const vals = nwHist.map(h => h.netWorth);
    const minV = Math.min(...vals), maxV = Math.max(...vals);
    const span = (maxV - minV) || Math.max(Math.abs(maxV) * 0.2, 1000);
    const padLo = minV - span * 0.15, padHi = maxV + span * 0.15;
    const coords = nwHist.map((h, i) => {
      const x = nwHist.length === 1 ? 165 : (24 + (i / (nwHist.length - 1)) * 282);
      const y = padHi === padLo ? 62 : (108 - ((h.netWorth - padLo) / (padHi - padLo)) * 88);
      const mp = h.month.split('-');
      const lbl = (SHORT_MONTHS_TR[Number(mp[1]) - 1] || mp[1]) + (nwHist.length <= 6 ? (' ' + mp[0].slice(2)) : '');
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), lbl, h };
    });
    const linePts = coords.map(c => `${c.x},${c.y}`).join(' ');
    const areaPts = coords.length > 1 ? `${coords[0].x},116 ${linePts} ${coords[coords.length - 1].x},116` : '';
    const labelStep = coords.length > 7 ? 2 : 1;
    nwChartHtml = `
      <svg viewBox="0 0 330 138" style="width:100%;height:138px;">
        <line x1="16" y1="116" x2="314" y2="116" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
        ${areaPts ? `<polygon points="${areaPts}" fill="#0f6b5b" fill-opacity="0.14" />` : ''}
        ${coords.length > 1 ? `<polyline points="${linePts}" fill="none" stroke="#0f6b5b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${coords.map((c, idx) => `
          <circle cx="${c.x}" cy="${c.y}" r="${idx === coords.length - 1 ? 4.5 : 3}" fill="${idx === coords.length - 1 ? '#0f6b5b' : '#148773'}" />
          ${(idx % labelStep === 0 || idx === coords.length - 1) ? `<text x="${c.x}" y="132" text-anchor="middle" fill="#6b7280" font-size="10.5" font-weight="600">${c.lbl}</text>` : ''}
        `).join('')}
      </svg>`;
  }

  const rSub = ui.reportSubTab || 'wealth';

  const wealthTabHtml = `
    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <h2 class="sec-title">Likit / Finansal Varlık Dağılımı</h2>
        <span class="xs bold ${liquidNet >= 0 ? 'green' : 'red'}">Net: ${fmtMoney(liquidNet)}</span>
      </div>
      ${liquidAssets > 0 ? wealthDonut + liquidParts.map(w => {
        const pct = (w.amount / liquidAssets) * 100;
        return `<div class="col" style="gap:4px;">
          <div class="row-between xs"><span class="row bold" style="gap:6px;"><span class="dot" style="background:${w.color};"></span>${w.name}</span><span class="bold tabular">${pct.toFixed(1)}% • ${fmtMoney(w.amount)}</span></div>
          <div class="progress" style="height:6px;"><div class="progress-fill" style="width:${pct}%;background:${w.color};"></div></div>
        </div>`;
      }).join('') : '<div class="xs muted">Kasa, mevduat, altın, döviz veya borsa ekledikçe finansal dağılımınız burada grafikleşir.</div>'}
      <div class="calc-preview" style="margin-top:4px;">
        <div class="row-between xs"><span class="muted">Likit / Finansal Varlıklar:</span><span class="bold tabular">${fmtMoney(liquidAssets)}</span></div>
        ${openRec > 0 ? `<div class="row-between xs"><span class="muted">+ Açık Alacaklarım:</span><span class="bold green tabular">${fmtMoney(openRec, { showPlus: true })}</span></div>` : ''}
        ${totalDebts > 0 ? `<div class="row-between xs"><span class="muted">− Toplam Borçlar (Kart + Borçlarım):</span><span class="bold red tabular">−${fmtMoney(totalDebts)}</span></div>` : ''}
        <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:6px;"><span class="bold">Borç Sonrası Net Finansal:</span><span class="extrabold tabular ${liquidNet >= 0 ? 'green' : 'red'}" style="font-size:14px;">${fmtMoney(liquidNet)}</span></div>
      </div>
      ${fixedVal > 0 ? `
        <button type="button" class="calc-preview" style="text-align:left;width:100%;border-color:rgba(15,118,110,0.34);" onclick="ui.assetsSubTab='other';switchTab('assets')">
          <div class="row-between xs"><span class="bold" style="color:#0f766e;">🏠 Ev / Araç / Eşya (Ayrı Hesaplanır) ›</span><span class="extrabold tabular" style="color:#0f766e;">${fmtMoney(fixedVal)}</span></div>
          <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:5px;"><span class="muted">Genel Toplam Net Servet (Mülk Dahil):</span><span class="bold tabular ${realNetWorth >= 0 ? 'green' : 'red'}">${fmtMoney(realNetWorth)}</span></div>
        </button>` : ''}
      ${(() => {
        if ((state.settings.currency || '₺') !== '₺') return '';
        const usdR = fxRate('USD'), eurR = fxRate('EUR'), hasR = goldUnitPrice('hasAltin') || goldUnitPrice('gram24');
        if (!usdR && !eurR && !hasR) return '';
        const fmtEq = (val) => {
          const p = [];
          if (usdR > 0) p.push(Math.round(val / usdR).toLocaleString('tr-TR') + ' $');
          if (eurR > 0) p.push(Math.round(val / eurR).toLocaleString('tr-TR') + ' €');
          if (hasR > 0) {
            const gr = val / hasR;
            p.push(gr >= 1000 ? ((gr / 1000).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg Has') : (gr.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' gr Has'));
          }
          return p.join(' • ');
        };
        return `
          <div class="calc-preview" style="gap:4px;">
            <div class="xs bold blue">💱 Servetin Döviz & Has Altın Karşılığı</div>
            <div class="xs muted">Likit (${fmtMoney(liquidAssets)}): <strong style="color:var(--fg);">${fmtEq(liquidAssets)}</strong></div>
            ${fixedVal > 0 ? `<div class="xs muted">Genel Net (${fmtMoney(realNetWorth)}): <strong style="color:var(--fg);">${fmtEq(realNetWorth)}</strong></div>` : ''}
          </div>`;
      })()}
    </div>

    ${typeof renderPassiveIncomeCard === 'function' ? renderPassiveIncomeCard() : ''}

    <div class="card card-pad col" style="gap:8px;">
      <div class="row-between">
        <h2 class="sec-title">📈 Aylık Servet Gelişimi</h2>
        ${nwDeltaHtml}
      </div>
      ${nwChartHtml}
      <div class="xs muted">${nwHist.length >= 2 ? `Son ${nwHist.length} ay net servet trendi • En güncel: ${fmtMoney(nwHist[nwHist.length - 1].netWorth)}` : 'İlk ay kaydınız oluşturuldu. Aylar ilerledikçe gerçek net servetinizin artış grafiği burada otomatik birikir.'}</div>
    </div>`;

  const cashTabHtml = `
    ${typeof renderFinancialHealthCard === 'function' ? renderFinancialHealthCard() : ''}

    ${typeof renderCashflow30Card === 'function' ? renderCashflow30Card() : ''}

    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between"><h2 class="sec-title">Aylık Bütçe Limitleri</h2><button class="btn-link" onclick="openBudgetModal()">+ Limit Ekle</button></div>
      ${buds.length ? buds.map(s => {
        const c = s.isExceeded ? '#dc2626' : s.isWarning ? '#d97706' : '#16a34a';
        return `<button style="text-align:left;width:100%;" class="col" onclick="openBudgetModal('${s.budget.id}')">
          <div class="row-between xs"><span class="bold">${esc(s.title)}</span><span class="bold" style="color:${c};background:${c}20;padding:2px 8px;border-radius:99px;">${s.isExceeded ? 'Aşıldı ' : ''}%${Math.round(s.percent)}</span></div>
          <div class="progress"><div class="progress-fill" style="width:${Math.min(100, s.percent)}%;background:${c};"></div></div>
          <div class="row-between xs muted"><span>Harcanan: ${fmtMoney(s.spent)}</span><span class="${s.remaining < 0 ? 'red bold' : ''}">${s.remaining >= 0 ? 'Kalan: ' + fmtMoney(s.remaining) : 'Aşım: ' + fmtMoney(Math.abs(s.remaining))}</span></div>
        </button>`;
      }).join('') : '<div class="xs muted">Genel veya kategori bazlı aylık harcama limiti ekleyerek bütçenizi aşmadan uyarı alabilirsiniz.</div>'}
    </div>`;

  const analysisTabHtml = `
    <!-- Custom Category, Keyword & Interest Analytics Quick Hub -->
    <div class="card card-pad col" style="gap:9px;border-color:rgba(37,99,235,0.28);">
      <div class="row-between">
        <h2 class="sec-title">🔍 Kategori, Kelime & Faiz Raporu</h2>
        <button class="btn-link" onclick="openAnalyticsQueryModal()">Detaylı Aç ›</button>
      </div>
      <div class="xs muted">Örn: "Son 1 yılda kaç ₺ benzin aldım?" veya "Faizden toplam ne kadar kazandım?" — tarih aralığı seçip anında görün.</div>
      <div class="wrap">
        <button class="chip" onclick="openAnalyticsQueryModal({preset:'this_year',type:'expense',catId:'c_transport',keyword:''})">⛽ Yakıt / Ulaşım</button>
        <button class="chip" onclick="openAnalyticsQueryModal({preset:'this_year',type:'income',catId:'c_interest_in',keyword:''})">🏦 Faiz Gelirleri</button>
        <button class="chip" onclick="openAnalyticsQueryModal({preset:'this_year',type:'income',catId:'c_rent_in',keyword:''})">🏠 Kira Gelirleri</button>
        <button class="chip" onclick="openAnalyticsQueryModal({preset:'this_year',type:'expense',catId:'c_market',keyword:''})">🛒 Market & Gıda</button>
        <button class="chip active-blue" onclick="openAnalyticsQueryModal({preset:'this_year',type:'all',catId:'all',keyword:''})">📅 Özel Tarih Aralığı</button>
      </div>
      ${(() => {
        const tags = collectAllTags().slice(0, 8);
        return tags.length ? `
          <div class="wrap" style="border-top:1px solid var(--card-bd);padding-top:8px;">
            ${tags.map(t => `<button class="chip" style="padding:3px 8px;font-size:11px;" onclick="openAnalyticsQueryModal({preset:'all',type:'all',catId:'all',keyword:'${esc(t.tag)}'})">🏷️ ${esc(t.tag)} (${t.count})</button>`).join('')}
          </div>` : '';
      })()}
    </div>

    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <button class="icon-btn bold" style="font-size:18px;" onclick="shiftReportMonth(-1)">‹</button>
        <span class="bold">${fmtMonthYear(ui.reportMonth)}</span>
        <button class="icon-btn bold" style="font-size:18px;" onclick="shiftReportMonth(1)">›</button>
      </div>
      <div class="grid-3" style="text-align:center;border-top:1px solid var(--card-bd);padding-top:10px;">
        <div><div class="xs muted">Gelir</div><div class="xs extrabold green tabular">${fmtMoney(tot.income)}</div></div>
        <div><div class="xs muted">Gider</div><div class="xs extrabold red tabular">${fmtMoney(tot.expense)}</div></div>
        <div><div class="xs muted">Tasarruf</div><div class="xs extrabold tabular ${tot.net >= 0 ? 'green' : 'red'}">${fmtMoney(tot.net, { showPlus: true })}</div></div>
      </div>
    </div>

    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <h2 class="sec-title">Kategori Dağılımı</h2>
        <div class="row" style="gap:4px;">
          <button class="chip ${ui.reportChartType === 'expense' ? 'active' : ''}" onclick="ui.reportChartType='expense';render()">Gider</button>
          <button class="chip ${ui.reportChartType === 'income' ? 'active' : ''}" onclick="ui.reportChartType='income';render()">Gelir</button>
        </div>
      </div>
      ${breakdown.length ? donut + breakdown.map(it => `
        <button style="text-align:left;width:100%;" class="col" onclick="openAnalyticsQueryModal({preset:'this_year',type:'${ui.reportChartType}',catId:'${it.id === '_other' ? 'all' : it.id}',keyword:''})">
          <div class="row-between xs"><span class="row bold" style="gap:6px;"><span class="dot" style="background:${it.color};"></span>${esc(it.name)} <span class="muted">›</span></span><span class="bold tabular">${it.pct.toFixed(1)}% • ${fmtMoney(it.amount)}</span></div>
          <div class="progress" style="height:6px;"><div class="progress-fill" style="width:${it.pct}%;background:${it.color};"></div></div>
        </button>`).join('') : '<div class="xs muted" style="text-align:center;padding:12px;">Bu ay için kayıt bulunmuyor.</div>'}
    </div>

    <div class="card card-pad col">
      <div class="row-between"><h2 class="sec-title">Son 6 Ay Gelir / Gider</h2><div class="row xs"><span class="row" style="gap:4px;"><span class="dot" style="background:#16a34a;"></span>Gelir</span><span class="row" style="gap:4px;"><span class="dot" style="background:#dc2626;"></span>Gider</span></div></div>
      ${bars}
    </div>`;

  return `
    <div class="row-between">
      <span class="xs muted bold">Finansal Özet & Analiz</span>
      <div class="row" style="gap:5px;">
        <button class="chip" onclick="openFinanceCalendarModal()">📅 Takvim</button>
        <button class="chip active-blue" onclick="openAnalyticsQueryModal()">🔍 Sorgu</button>
        <button class="chip active" onclick="exportPrintableReport()">📄 PDF</button>
      </div>
    </div>

    <div class="seg">
      <button class="${rSub === 'wealth' ? 'active' : 'muted'}" onclick="ui.reportSubTab='wealth';render()">💎 Servet</button>
      <button class="${rSub === 'cash' ? 'active' : 'muted'}" onclick="ui.reportSubTab='cash';render()">💵 Nakit & Bütçe</button>
      <button class="${rSub === 'analysis' ? 'active' : 'muted'}" onclick="ui.reportSubTab='analysis';render()">📊 Gelir / Gider</button>
    </div>

    ${rSub === 'wealth' ? wealthTabHtml : rSub === 'cash' ? cashTabHtml : analysisTabHtml}`;
}

// ---- Settings Screen ----
function toggleDefaultRemindDay(day) {
  const cur = new Set(state.settings.defaultRemindDays || [3, 0]);
  if (cur.has(day) && cur.size > 1) cur.delete(day);
  else cur.add(day);
  state.settings.defaultRemindDays = [...cur].sort((a, b) => b - a);
  saveState(); render(); toast('Varsayılan hatırlatma günleri güncellendi.');
}

function renderSettings() {
  const pinOn = !!state.settings.pinHash;
  const theme = state.settings.theme || 'system';
  const defRemind = new Set(state.settings.defaultRemindDays || [3, 0]);
  const activeDepCount = state.deposits.filter(d => d.status !== 'closed').length;
  const activeRentCount = state.rentals.filter(r => r.active !== false).length;
  const activeRecCount = state.recurring.filter(r => r.active).length;
  const activeAlertCount = state.priceAlerts.filter(a => a.active).length;
  const goalsCount = (state.goals || []).length;
  const lastBkp = state.settings.lastBackupAt ? ('Son yedek: ' + fmtDateShort(state.settings.lastBackupAt)) : 'Henüz yedek alınmadı';
  const storage = getStorageUsageInfo();
  const storageColor = storage.pct >= 80 ? '#dc2626' : storage.pct >= 50 ? '#d97706' : '#0f6b5b';

  return `
    <div class="col">
      <h2 class="sec-title">Yedekleme, Mail & Dışa Aktarma</h2>
      <div class="card divide">
        <button class="list-btn" onclick="shareBackupByEmail()"><div><div class="bold blue">📧 Mail / iCloud ile Yedekle (Paylaş)</div><div class="xs muted">iPhone paylaşım menüsüyle .json dosyasını doğrudan e-postana gönder • ${lastBkp}</div></div><span class="xs extrabold blue">Gönder</span></button>
        <div class="card-pad col" style="gap:9px;">
          <div class="row-between">
            <div class="bold xs">Periyodik Yedekleme Sıklığı</div>
            <span class="xs muted">${state.settings.backupIntervalDays === 7 ? 'Haftalık' : state.settings.backupIntervalDays === 15 ? '15 Günde Bir' : 'Aylık'}</span>
          </div>
          <div class="row" style="gap:6px;">
            ${[[7,'Haftalık (7g)'],[15,'15 Gün'],[30,'Aylık (30g)']].map(([d, l]) =>
              `<button class="chip ${(state.settings.backupIntervalDays || 30) === d ? 'active' : ''}" onclick="setBackupInterval(${d})">${l}</button>`
            ).join('')}
          </div>
          <div class="row" style="gap:6px;">
            <input id="set-bkp-email" type="email" value="${esc(state.settings.backupEmail || '')}" placeholder="Yedek e-posta adresiniz (isteğe bağlı)" onchange="saveBackupEmail(this.value)" style="padding:8px 10px;font-size:12.5px;" />
          </div>
          <button class="btn-primary full" style="background:#2563eb;padding:9px;font-size:12.5px;" onclick="exportBackupReminderCalendar()">🔔 Tekrarlayan iPhone Yedek Alarmı Kur</button>
        </div>
        <button class="list-btn" onclick="exportPrintableReport()"><div><div class="bold">📄 Aylık Özet PDF / Yazdır</div><div class="xs muted">Net servet, nakit akışı, mevduat ve kira raporu</div></div><span class="xs extrabold indigo">PDF</span></button>
        <button class="list-btn" onclick="exportJsonBackup()"><div><div class="bold">JSON Tam Yedek İndir</div><div class="xs muted">${lastBkp}</div></div><span class="xs extrabold" style="color:#0f6b5b;">İndir</span></button>
        <button class="list-btn" onclick="document.getElementById('json-file-input').click()"><div><div class="bold">JSON Yedekten Geri Yükle</div><div class="xs muted">Eski veya yeni yedek dosyasını içe aktar</div></div><span class="xs extrabold blue">Seç</span></button>
        <details>
          <summary class="list-btn" style="cursor:pointer;list-style:none;">
            <div><div class="bold">📊 Excel / CSV Tabloları (8 Tablo)</div><div class="xs muted">İşlem, mevduat, kira, hedef, varlık, borç, altın ve döviz CSV</div></div>
            <span class="xs extrabold green">Aç ▾</span>
          </summary>
          <div class="card-pad grid-2" style="gap:7px;border-top:1px solid var(--card-bd);">
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportTransactionsCsv()">📄 İşlemler</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportDepositsCsv()">🏦 Mevduatlar</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportRentalsCsv()">🏠 Kiralar</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportGoalsCsv()">🏺 Hedefler</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportOtherAssetsCsv()">🏘️ Sabit Varlık</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportDebtsCsv()">🤝 Borç/Alacak</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportGoldCsv()">🪙 Altın</button>
            <button class="chip" style="justify-content:center;padding:8px 6px;" onclick="exportFxCsv()">💱 Döviz</button>
          </div>
        </details>
      </div>
    </div>

    <div class="col">
      <h2 class="sec-title">Görünüm, Güvenlik & Güncelleme</h2>
      <div class="card card-pad col" style="gap:14px;">
        <div>
          <div class="field-lbl">Tema</div>
          <div class="seg">
            ${[['system','Sistem'],['light','Açık'],['dark','Koyu']].map(([k, l]) =>
              `<button class="${theme === k ? 'active' : 'muted'}" onclick="state.settings.theme='${k}';saveState();render()">${l}</button>`
            ).join('')}
          </div>
        </div>
        <div style="border-top:1px solid var(--card-bd);padding-top:12px;">
          <div class="field-lbl">Para Birimi</div>
          <div class="row">${['₺','$','€','£'].map(s => `<button class="chip ${state.settings.currency === s ? 'active' : ''}" onclick="state.settings.currency='${s}';saveState();render()">${s}</button>`).join('')}</div>
        </div>
        <div style="border-top:1px solid var(--card-bd);padding-top:12px;" class="col">
          <div class="row-between xs">
            <span class="bold">💾 ${storage.idbActive ? 'Yerel Veritabanı (IndexedDB / iOS SQLite)' : 'Yerel Hafıza Kullanımı'}</span>
            <span class="bold tabular" style="color:${storageColor};">${storage.usedLabel} / ${storage.quotaLabel}</span>
          </div>
          <div class="progress" style="height:6px;"><div class="progress-fill" style="width:${Math.max(1, storage.pct)}%;background:${storageColor};"></div></div>
          <div class="xs muted">${storage.idbActive ? '✓ Çift-Korumalı kayıt aktif' : 'Standart bellek'}${storage.persisted ? ' • 🔒 Kalıcı koruma açık' : ''}${storage.receiptCount > 0 ? (' • 📷 ' + storage.receiptCount + ' fiş (' + fmtBytesHuman(storage.receiptBytes) + ')') : ''}</div>
        </div>
        <div style="border-top:1px solid var(--card-bd);padding-top:12px;" class="row-between">
          <div><div class="bold">4 Haneli PIN Kilidi</div><div class="xs muted">${pinOn ? 'Aktif — açılışta PIN sorulur' : 'Kapalı — isteğe bağlı koruma'}</div></div>
          <button class="${pinOn ? 'btn-danger-soft' : 'btn-primary'}" onclick="startPinFlow('${pinOn ? 'disable' : 'setup'}')">${pinOn ? 'Kapat' : 'Etkinleştir'}</button>
        </div>
        <div style="border-top:1px solid var(--card-bd);padding-top:12px;" class="row-between">
          <div><div class="bold">Uygulamayı Güncelle (${APP_VERSION})</div><div class="xs muted">İnternet varsa veriler silinmeden en son sürümü yükle</div></div>
          <button class="btn-primary" onclick="checkAppUpdate()">↻ Güncelle</button>
        </div>
        <div style="border-top:1px solid var(--card-bd);padding-top:12px;" class="row-between">
          <div><div class="bold red">Tüm Verileri Sıfırla</div><div class="xs muted">Tüm kayıtları sil ve temiz başlangıç yap</div></div>
          <button class="btn-danger-soft" onclick="openResetConfirmModal()">Sıfırla</button>
        </div>
      </div>
    </div>

    <div class="col">
      <h2 class="sec-title">Bildirimler & iPhone Yerli Alarmları</h2>
      <div class="card divide">
        <div class="card-pad col" style="gap:8px;">
          <div class="bold">Varsayılan Hatırlatma Günleri</div>
          <div class="xs muted">Yeni eklenen mevduat, kira, ödeme ve borçlarda seçili gelir</div>
          <div class="wrap">
            ${[[7,'7 gün önce'],[3,'3 gün önce'],[1,'1 gün önce'],[0,'Tam günü']].map(([d, l]) =>
              `<button class="chip ${defRemind.has(d) ? 'active' : ''}" onclick="toggleDefaultRemindDay(${d})">${l}</button>`
            ).join('')}
          </div>
        </div>
        <div class="list-btn">
          <div><div class="bold">Uygulama İçi Bildirim & İkon Rozeti</div><div class="xs muted">${state.settings.notificationsEnabled ? 'Aktif — vade & bütçe rozeti gösterilir' : 'Kapalı — uygulama içi bildirim & rozet'}</div></div>
          <button class="${state.settings.notificationsEnabled ? 'btn-danger-soft' : 'btn-primary'}" onclick="toggleNotifications()">${state.settings.notificationsEnabled ? 'Kapat' : 'Aç'}</button>
        </div>
        <button class="list-btn" onclick="exportAllRemindersToCalendar()">
          <div><div class="bold">🔔 Tüm Alarmları iPhone'a Aktar (.ics)</div><div class="xs muted">Mevduat, kira, kredi, kart ve borçlar kapalıyken bile çalar</div></div>
          <span class="xs extrabold" style="color:#0f6b5b;">Aktar</span>
        </button>
      </div>
    </div>

    <div class="col">
      <div class="row-between">
        <h2 class="sec-title">Kasalar, Bankalar & Kartlar</h2>
        <div class="row" style="gap:10px;">
          <button class="btn-link" style="color:#2563eb;" onclick="openBankSummaryModal()">🏦 Banka Özeti</button>
          <button class="btn-link" onclick="openAccountModal(null,'bank')">+ Banka Ekle</button>
        </div>
      </div>
      <div class="card divide">
        ${state.accounts.map(a => {
          const bal = accountBalance(a.id);
          const isCardDebt = a.type === 'credit_card' && bal < 0;
          return `
          <div class="list-btn">
            <button style="text-align:left;" class="grow" onclick="openAccountModal('${a.id}')">
              <div class="row bold" style="gap:8px;"><span class="dot" style="background:${a.color};"></span>${esc(accountDisplayName(a))}</div>
              <div class="xs muted">${a.bankName ? (esc(a.bankName) + ' • ') : ''}${ACCOUNT_TYPE_LABELS[a.type] || 'Hesap'}${a.type === 'credit_card' && a.dueDay ? (' • Son ödeme: her ayın ' + a.dueDay + '\'i') : ''}</div>
            </button>
            <div class="row" style="gap:7px;flex-shrink:0;">
              ${isCardDebt ? `<button type="button" class="chip" style="padding:4px 8px;font-size:11px;border-color:rgba(124,58,237,0.35);color:#7c3aed;" onclick="openCardPayModal('${a.id}')">💳 Öde</button>` : ''}
              <button class="extrabold tabular ${bal < 0 ? 'red' : ''}" onclick="openAccountModal('${a.id}')">${fmtMoney(bal)}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="col">
      <h2 class="sec-title">Yönetim, Vergi & Modül Kısayolları</h2>
      <div class="card divide">
        <button class="list-btn" onclick="openGibRentalTaxModal()"><div><div class="bold">🏛️ GİB Kira Geliri Beyanı & Vergi Hesapla</div><div class="xs muted">2026 & 2027 resmi GİB dilimleri (332/337 Tebliğ), Götürü vs Gerçek Gider</div></div><span class="bold">›</span></button>
        <button class="list-btn" onclick="openTaxCalendarModal()"><div><div class="bold">📆 Yıllık Vergi Takvimi (MTV / Emlak / Kira)</div><div class="xs muted">Ocak, Mart, Mayıs, Temmuz, Kasım tek tıkla iPhone alarmı</div></div><span class="bold">›</span></button>
        <button class="list-btn" onclick="openBudgetModal()"><div><div class="bold">🎯 Aylık Bütçe Limiti Ekle</div><div class="xs muted">${state.budgets.length ? state.budgets.length + ' tanımlı limit' : 'Genel veya kategori bazlı sınır'}</div></div><span class="bold">›</span></button>
        <button class="list-btn" onclick="openCategoryManagerModal()"><div><div class="bold">🏷️ Kategorileri Yönet</div><div class="xs muted">${state.categories.length} kategori (özel ekle / sil)</div></div><span class="bold">›</span></button>
        <button class="list-btn" onclick="openTemplateManagerModal()"><div><div class="bold">⚡ Hızlı Şablonları Yönet</div><div class="xs muted">${state.templates.length} tek dokunuşluk şablon</div></div><span class="bold">›</span></button>
        <details>
          <summary class="list-btn" style="cursor:pointer;list-style:none;">
            <div><div class="bold">📂 Tüm Finans Modülleri (7 Kısayol)</div><div class="xs muted">Mevduat, Altın/Döviz, Mülk/Borsa, Kira, Hedef, Ödeme, Alarmlar</div></div>
            <span class="xs extrabold muted">Aç ▾</span>
          </summary>
          <div class="divide" style="border-top:1px solid var(--card-bd);">
            <button class="list-btn" onclick="ui.assetsSubTab='deposits';switchTab('assets')"><div><div class="bold">🏦 Vadeli Mevduat / Faiz Takibi</div><div class="xs muted">${activeDepCount ? activeDepCount + ' aktif vadeli mevduat' : 'Banka, ana para, faiz & vade sonu takibi'}</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.assetsSubTab='other';switchTab('assets')"><div><div class="bold">🏘️ Sabit Varlıklar & Borsa / Fon</div><div class="xs muted">${state.otherAssets.length ? state.otherAssets.length + ' kayıtlı varlık / hisse / fon' : 'Ev, arsa, araç, BIST/TEFAS ekle'}</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.assetsSubTab='gold';switchTab('assets')"><div><div class="bold">🪙 Altın, Bilezik & Döviz Portföyü</div><div class="xs muted">${state.goldItems.length} altın, ${state.fxItems.length} döviz kaydı</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.planSubTab='rentals';switchTab('plan')"><div><div class="bold">🏠 Kira Gelirleri & TÜFE Artış</div><div class="xs muted">${activeRentCount ? activeRentCount + ' kayıtlı mülk / kira günü' : 'Kiracı, tutar & 12 aylık ödeme takvimi'}</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.planSubTab='goals';switchTab('plan')"><div><div class="bold">🏺 Birikim Hedefleri (Kumbara)</div><div class="xs muted">${goalsCount ? goalsCount + ' aktif birikim hedefi' : 'Ev, araba, tatil veya acil fon hedefi ekle'}</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.planSubTab='payments';switchTab('plan')"><div><div class="bold">📅 Ödeme, Fatura & Kredi Taksitleri</div><div class="xs muted">${activeRecCount ? activeRecCount + ' aktif ödeme / kredi' : 'Fatura, aidat, banka kredisi taksiti tanımla'}</div></div><span class="bold">›</span></button>
            <button class="list-btn" onclick="ui.planSubTab='alerts';switchTab('plan')"><div><div class="bold">🎯 Altın & Döviz Fiyat Alarmları</div><div class="xs muted">${activeAlertCount ? activeAlertCount + ' aktif hedef fiyat alarmı' : 'Hedef kur / gram fiyatı belirle'}</div></div><span class="bold">›</span></button>
          </div>
        </details>
      </div>
    </div>
    <div class="xs muted" style="text-align:center;padding-top:4px;">Kasa Defterim ${APP_VERSION} • %100 Yerel & Çevrimdışı</div>`;
}

// ---- Modals Core ----
function showModal(html) { document.getElementById('modal-panel').innerHTML = html; document.getElementById('modal-root').classList.add('open'); }
function closeModal() { document.getElementById('modal-root').classList.remove('open'); }

// ---- Transaction Modal (with Installments, Auto-Category, Inline Math & Duplicate!) ----
let _txCatTouchedManually = false;
const AUTO_CAT_KEYWORDS = {
  expense: [
    ['c_transport', ['benzin','mazot','motorin','lpg','akaryakıt','yakıt','opet','shell','petrol ofisi','bp','total','hgs','ogs','otopark','köprü','otoyol','taksi','uber','martı','otobüs','metro','uçak','bilet','servis','bakım','lastik','sanayi']],
    ['c_market', ['migros','bim','a101','şok','carrefour','macro','file','market','bakkal','manav','kasap','fırın','ekmek','süt','yumurta','pazar','gıda']],
    ['c_bills', ['elektrik','su fatura','doğalgaz','igdaş','bedaş','ayedaş','iski','aidat','apartman','site','fatura','vergi','mtv','sigorta','kasko','trafik']],
    ['c_rent', ['kira','ev kirası','dükkan kirası']],
    ['c_food', ['kahve','starbucks','restoran','lokanta','kafe','cafe','kebap','pizza','burger','yemek','yemeksepeti','getir','trendyol yemek','döner','pastane']],
    ['c_health', ['eczane','ilaç','hastane','doktor','diş','klinik','muayene','sağlık','gözlük','optik']],
    ['c_clothing', ['giyim','kıyafet','ayakkabı','zara','lcw','mavi','defacto','koton','boyner','nike','adidas','pantolon','mont']],
    ['c_phone', ['turkcell','vodafone','türk telekom','superonline','turknet','internet','telefon','gsm','mobil','netflix','spotify','youtube','icloud','abonelik']],
    ['c_debt_pay', ['kredi','taksit','borç','ekstre']]
  ],
  income: [
    ['c_interest_in', ['faiz','mevduat','vadeli','nemalandırma']],
    ['c_rent_in', ['kira','kiracı']],
    ['c_salary', ['maaş','avans','prim','ikramiye','ücret']],
    ['c_trade', ['satış','ticaret','tahsil','komisyon','fatura bedeli']],
    ['c_collect', ['alacak','iade','geri ödeme']]
  ]
};
function suggestCategoryForTitle(title, type) {
  if (type === 'transfer') return null;
  const q = trLower((title || '').trim());
  if (q.length < 2) return null;
  const validIds = new Set(state.categories.filter(c => c.type === type).map(c => c.id));
  // 1. Check user's own past transactions first
  for (const prev of state.transactions) {
    if (prev.type !== type || !prev.categoryId || !validIds.has(prev.categoryId)) continue;
    const pt = trLower(prev.title || '');
    if (pt && (pt === q || (q.length >= 3 && pt.includes(q)) || (pt.length >= 3 && q.includes(pt)))) {
      return prev.categoryId;
    }
  }
  // 2. Fallback to Turkish keyword dictionary
  const rules = AUTO_CAT_KEYWORDS[type] || [];
  for (const [cid, words] of rules) {
    if (!validIds.has(cid)) continue;
    if (words.some(w => q.includes(w))) return cid;
  }
  return null;
}
function onTxTitleInput(val) {
  if (_txCatTouchedManually) return;
  const typeEl = document.getElementById('tx-type');
  const catEl = document.getElementById('tx-cat');
  if (!typeEl || !catEl) return;
  const suggested = suggestCategoryForTitle(val, typeEl.value);
  if (suggested && catEl.value !== suggested) {
    catEl.value = suggested;
    const hint = document.getElementById('tx-cat-hint');
    if (hint) hint.textContent = '✨ Otomatik seçildi';
  }
}
function onTxAmountInput(val) {
  const prevEl = document.getElementById('tx-math-preview');
  if (!prevEl) return;
  const s = String(val || '').trim();
  const hasOp = /[+\-*/×÷]/.test(s.slice(1));
  if (!hasOp) { prevEl.textContent = ''; return; }
  const res = parseAmount(s);
  prevEl.textContent = Number.isFinite(res) ? ('= ' + fmtMoney(res, { forceShow: true })) : 'Geçersiz işlem';
}
let _pendingReceiptDataUrl = null;
let _pendingReceiptRemoved = false;

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_err'));
      reader.onload = ev => {
        const img = new Image();
        img.onerror = () => reject(new Error('img_err'));
        img.onload = () => {
          const maxSide = 1100;
          let w = img.width, h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          resolve(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    } catch (e) { reject(e); }
  });
}

async function onTxReceiptSelected(inp) {
  const file = inp && inp.files && inp.files[0];
  if (inp) inp.value = '';
  if (!file) return;
  toast('Fiş fotoğrafı sıkıştırılıyor...');
  try {
    const dataUrl = await compressImageFile(file);
    _pendingReceiptDataUrl = dataUrl;
    _pendingReceiptRemoved = false;
    renderTxReceiptPreview(dataUrl);
    toast(`Fiş eklendi (${fmtBytesHuman(dataUrl.length)}). Kaydet'e basın.`);
  } catch (e) {
    toast('Fotoğraf işlenemedi.');
  }
}

function clearPendingReceipt() {
  _pendingReceiptDataUrl = null;
  _pendingReceiptRemoved = true;
  renderTxReceiptPreview(null);
}

function renderTxReceiptPreview(dataUrl) {
  const box = document.getElementById('tx-receipt-preview');
  if (!box) return;
  if (!dataUrl) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `
    <div class="row-between" style="background:var(--soft);padding:8px 10px;border-radius:12px;">
      <button type="button" class="row grow" style="text-align:left;" onclick="openReceiptViewerModal()">
        <img src="${dataUrl}" alt="Fiş" style="width:42px;height:42px;object-fit:cover;border-radius:8px;flex-shrink:0;" />
        <div class="grow"><div class="xs bold">Fiş Fotoğrafı Hazır</div><div class="xs muted">Büyütmek için dokunun (${fmtBytesHuman(dataUrl.length)})</div></div>
      </button>
      <button type="button" class="btn-danger-soft" onclick="clearPendingReceipt()">Kaldır</button>
    </div>`;
}

async function loadTxReceiptPreview(txId) {
  const rec = await idbGetReceipt(txId);
  if (rec && rec.dataUrl) {
    _pendingReceiptDataUrl = rec.dataUrl;
    renderTxReceiptPreview(rec.dataUrl);
  }
}

function openReceiptViewerModal() {
  if (!_pendingReceiptDataUrl) return;
  const imgUrl = _pendingReceiptDataUrl;
  showModal(`
    <div class="col" style="gap:10px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">📷 Fiş / Fatura Görüntüsü</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <img src="${imgUrl}" alt="Fiş" style="width:100%;max-height:72vh;object-fit:contain;border-radius:14px;background:#000;" />
    </div>`);
}

function appendTagToNote(tag) {
  const el = document.getElementById('tx-note');
  if (!el) return;
  const cur = el.value.trim();
  if (trLower(cur).includes(trLower(tag))) return;
  el.value = cur ? (cur + ' ' + tag) : tag;
}

function duplicateTx(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  const copy = Object.assign({}, tx, { id: uid('tx'), date: todayISO(), hasReceipt: false });
  state.transactions.unshift(copy);
  saveState(); closeModal(); render();
  toast(`"${tx.title}" bugüne kopyalandı.`);
}
function openTxModal(defaultType, editId) {
  const tx = editId ? state.transactions.find(t => t.id === editId) : null;
  _txCatTouchedManually = !!tx;
  _pendingReceiptDataUrl = null;
  _pendingReceiptRemoved = false;
  renderTxModalContent(tx ? tx.type : (defaultType || 'expense'), tx);
  if (tx && tx.hasReceipt) loadTxReceiptPreview(tx.id);
}
function accountDisplayName(a) {
  if (!a) return 'Hesap';
  const nm = String(a.name || '').trim();
  const bn = String(a.bankName || '').trim();
  if (bn && !trLower(nm).includes(trLower(bn))) return bn + ' — ' + nm;
  return nm || bn || 'Hesap';
}
function findInstallmentSiblings(tx) {
  if (!tx) return [];
  if (tx.installmentGroupId) {
    return state.transactions.filter(t => t.installmentGroupId === tx.installmentGroupId);
  }
  const m = String(tx.title || '').match(/^(.+?)\s*\((\d+)\/(\d+)\s*Taksit\)$/i);
  if (!m) return [];
  const base = trLower(m[1].trim());
  const total = m[3];
  return state.transactions.filter(t => {
    const tm = String(t.title || '').match(/^(.+?)\s*\((\d+)\/(\d+)\s*Taksit\)$/i);
    return tm && trLower(tm[1].trim()) === base && tm[3] === total && t.accountId === tx.accountId;
  });
}
function updateTxInstallmentPreview() {
  const el = document.getElementById('tx-inst-preview');
  const instEl = document.getElementById('tx-inst');
  const amtEl = document.getElementById('tx-amount');
  if (!el || !instEl || !amtEl) return;
  const n = Math.max(1, Number(instEl.value) || 1);
  const amt = parseAmount(amtEl.value);
  if (n > 1 && amt && amt > 0) {
    const per = Math.round((amt / n) * 100) / 100;
    el.textContent = `Aylık: ${fmtMoney(per, { forceShow: true })}`;
  } else {
    el.textContent = '';
  }
}
function renderTxModalContent(type, tx) {
  const cats = state.categories.filter(c => c.type === (type === 'income' ? 'income' : 'expense'));
  const fmtAccOpt = (a, sel) => `<option value="${a.id}" ${sel ? 'selected' : ''}>${esc(accountDisplayName(a))} (${fmtMoney(accountBalance(a.id), { forceShow: true })})</option>`;
  const accOpts = state.accounts.map(a => fmtAccOpt(a, (tx ? tx.accountId : (state.accounts[0] && state.accounts[0].id)) === a.id)).join('');
  const toAccOpts = state.accounts.map(a => fmtAccOpt(a, (tx ? tx.toAccountId : ((state.accounts[1] || state.accounts[0])?.id)) === a.id)).join('');
  const catOpts = cats.map(c => `<option value="${c.id}" ${(tx ? tx.categoryId : (cats[0] && cats[0].id)) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const txLookup = tx ? `state.transactions.find(t=>t.id==='${tx.id}')||null` : 'null';
  const existingTags = collectAllTags().slice(0, 6);
  const instSiblings = tx ? findInstallmentSiblings(tx) : [];
  const instChoices = [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,30,36,48,60];

  showModal(`
    <form onsubmit="submitTx(event,'${tx ? tx.id : ''}')" class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${tx ? 'İşlemi Düzenle' : 'Yeni İşlem'}</h3>
        <div class="row" style="gap:6px;">
          ${tx ? `<button type="button" class="chip" style="padding:5px 8px;font-size:11.5px;" onclick="duplicateTx('${tx.id}')" title="Bugüne Kopyala">📋 Kopyala</button>` : ''}
          ${tx ? `<button type="button" class="btn-danger-soft" onclick="deleteTx('${tx.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      ${instSiblings.length > 1 ? `
        <button type="button" class="btn-danger-soft" style="width:100%;padding:8px 10px;border-radius:12px;" onclick="deleteTxGroup('${tx.id}')">🗑️ Tüm Taksit Grubunu Sil (${instSiblings.length} taksit)</button>` : ''}
      <input type="hidden" id="tx-type" value="${type}" />
      <div class="seg">
        ${[['expense','Gider'],['income','Gelir'],['transfer','Transfer']].map(([k, l]) =>
          `<button type="button" class="${type === k ? 'active' : ''}" onclick="_txCatTouchedManually=false;renderTxModalContent('${k}',${txLookup})">${l}</button>`
        ).join('')}
      </div>
      <div>
        <div class="row-between"><label class="field-lbl" style="margin:0;">Toplam Tutar (${state.settings.currency})</label><span id="tx-math-preview" class="xs extrabold green tabular"></span></div>
        <input id="tx-amount" type="text" inputmode="text" required oninput="onTxAmountInput(this.value);updateTxInstallmentPreview()" value="${tx ? String(tx.amount).replace('.', ',') : ''}" placeholder="0,00 veya 450+320" style="font-size:20px;font-weight:800;margin-top:5px;" />
      </div>
      <div><label class="field-lbl">Açıklama / Başlık</label><input id="tx-title" type="text" oninput="onTxTitleInput(this.value)" value="${esc(tx ? tx.title : '')}" placeholder="Örn: Opet benzin, Migros, Elektrik faturası" /></div>
      <div>
        <div class="row-between">
          <label class="field-lbl" style="margin:0;">${type === 'transfer' ? 'Gönderen Hesap / Banka' : 'Hesap / Banka'}</label>
          <button type="button" class="btn-link" onclick="openAccountModal(null,'bank')">+ Yeni Banka</button>
        </div>
        <select id="tx-acc" style="margin-top:5px;">${accOpts}</select>
      </div>
      ${type === 'transfer'
        ? `<div><label class="field-lbl">Alan Hesap / Banka</label><select id="tx-to-acc">${toAccOpts}</select></div>`
        : `<div><div class="row-between"><label class="field-lbl" style="margin:0;">Kategori</label><span id="tx-cat-hint" class="xs indigo bold"></span></div><select id="tx-cat" style="margin-top:5px;" onchange="_txCatTouchedManually=true">${catOpts}</select></div>`}
      ${(!tx && type === 'expense') ? `
        <div>
          <div class="row-between">
            <label class="field-lbl" style="margin:0;">Taksit Sayısı (gelecek aylara böler)</label>
            <span id="tx-inst-preview" class="xs extrabold indigo tabular"></span>
          </div>
          <select id="tx-inst" style="margin-top:5px;" onchange="updateTxInstallmentPreview()">
            <option value="1" selected>Peşin (Tek Çekim)</option>
            ${instChoices.map(n => `<option value="${n}">${n} Taksit (aylık eşit bölünür)</option>`).join('')}
          </select>
        </div>` : ''}
      <div class="grid-2">
        <div><label class="field-lbl">Tarih</label><input id="tx-date" type="date" value="${tx ? tx.date.slice(0, 10) : todayISO()}" onchange="onTxDateChange(this.value)" /></div>
        <div><label class="field-lbl">Not / #Etiket</label><input id="tx-note" type="text" value="${esc(tx ? tx.note : '')}" placeholder="Örn: #tatil #araba" /></div>
      </div>
      ${type !== 'transfer' ? `
        <label class="row xs bold" style="padding:2px 2px;">
          <input id="tx-archive" type="checkbox" ${tx && tx.archiveOnly ? 'checked' : ''} onchange="this.dataset.touched='1'" />
          <span>🗂️ Geçmiş / Arşiv kaydı (bugünkü banka bakiyesini etkileme)</span>
        </label>` : ''}
      ${existingTags.length ? `<div class="wrap">${existingTags.map(t => `<button type="button" class="chip" style="padding:3px 7px;font-size:11px;" onclick="appendTagToNote('${esc(t.tag)}')">+ ${esc(t.tag)}</button>`).join('')}</div>` : ''}
      <div class="col" style="gap:6px;">
        <div class="row-between">
          <span class="field-lbl" style="margin:0;">📷 Fiş / Fatura Fotoğrafı (IndexedDB)</span>
          <button type="button" class="chip" style="padding:4px 9px;font-size:11.5px;" onclick="document.getElementById('tx-receipt-input').click()">📷 Fotoğraf Seç</button>
        </div>
        <input id="tx-receipt-input" type="file" accept="image/*" style="display:none;" onchange="onTxReceiptSelected(this)" />
        <div id="tx-receipt-preview"></div>
      </div>
      <button type="submit" class="btn-primary full">Kaydet</button>
    </form>`);
  if (_pendingReceiptDataUrl) renderTxReceiptPreview(_pendingReceiptDataUrl);
}
function onTxDateChange(val) {
  const chk = document.getElementById('tx-archive');
  if (!chk || chk.dataset.touched === '1') return;
  const curYearStart = new Date().getFullYear() + '-01-01';
  if (val && val < curYearStart) chk.checked = true;
}
function submitTx(e, editId) {
  e.preventDefault();
  const type = document.getElementById('tx-type').value;
  const amount = parseAmount(document.getElementById('tx-amount').value);
  if (!amount || amount <= 0) return toast('Geçerli bir tutar girin.');
  const accountId = document.getElementById('tx-acc').value;
  const toAccountId = type === 'transfer' ? document.getElementById('tx-to-acc').value : null;
  if (type === 'transfer' && toAccountId === accountId) return toast('Farklı bir hedef hesap seçin.');
  const categoryId = type === 'transfer' ? null : document.getElementById('tx-cat').value;
  let title = document.getElementById('tx-title').value.trim();
  if (!title) title = type === 'transfer' ? ((accById(accountId)?.name || 'Hesap') + ' → ' + (accById(toAccountId)?.name || 'Hesap')) : (catById(categoryId)?.name || 'İşlem');
  const date = document.getElementById('tx-date').value || todayISO();
  const note = document.getElementById('tx-note').value.trim();
  const archiveEl = document.getElementById('tx-archive');
  const archiveOnly = (type !== 'transfer') && !!(archiveEl && archiveEl.checked);
  const instEl = document.getElementById('tx-inst');
  const instCount = (!editId && type === 'expense' && instEl) ? Math.max(1, Number(instEl.value) || 1) : 1;

  let receiptTargetId = null;
  if (editId) {
    const i = state.transactions.findIndex(t => t.id === editId);
    if (i >= 0) {
      const hasReceipt = _pendingReceiptRemoved ? false : (_pendingReceiptDataUrl ? true : !!state.transactions[i].hasReceipt);
      state.transactions[i] = Object.assign({}, state.transactions[i], { type, amount, accountId, toAccountId, categoryId, title, date, note, archiveOnly, hasReceipt });
      receiptTargetId = editId;
    }
  } else if (instCount > 1) {
    const perInst = Math.round((amount / instCount) * 100) / 100;
    const groupId = uid('inst');
    for (let k = 0; k < instCount; k++) {
      const amt = (k === instCount - 1) ? Number((amount - perInst * (instCount - 1)).toFixed(2)) : perInst;
      const newId = uid('tx');
      if (k === 0 && _pendingReceiptDataUrl) receiptTargetId = newId;
      state.transactions.unshift({
        id: newId, type, amount: amt, accountId, toAccountId: null, categoryId,
        title: `${title} (${k + 1}/${instCount} Taksit)`,
        note: note || `Toplam ${fmtMoney(amount, { forceShow: true })} / ${instCount} taksit`,
        date: addMonthsISO(date, k),
        installmentGroupId: groupId,
        archiveOnly,
        hasReceipt: k === 0 && !!_pendingReceiptDataUrl
      });
    }
    toast(`${instCount} taksit (${fmtMoney(perInst, { forceShow: true })}/ay) oluşturuldu.`);
  } else {
    const newId = uid('tx');
    receiptTargetId = newId;
    state.transactions.unshift({ id: newId, type, amount, accountId, toAccountId, categoryId, title, date, note, archiveOnly, hasReceipt: !!_pendingReceiptDataUrl });
    toast(archiveOnly ? 'Geçmiş arşiv kaydı eklendi (bakiyeyi etkilemedi).' : 'İşlem kaydedildi.');
  }
  if (receiptTargetId) {
    if (_pendingReceiptRemoved) idbDeleteReceipt(receiptTargetId).catch(() => {});
    else if (_pendingReceiptDataUrl) idbPutReceipt(receiptTargetId, _pendingReceiptDataUrl, _pendingReceiptDataUrl.length).catch(() => {});
  }
  _pendingReceiptDataUrl = null;
  _pendingReceiptRemoved = false;
  saveState(); closeModal(); render();
}
function deleteTx(id, confirmed) {
  if (!confirmed) return openConfirmModal('İşlemi Sil', 'Bu gelir/gider kaydı kalıcı olarak silinecek. Emin misiniz?', () => deleteTx(id, true));
  state.transactions = state.transactions.filter(t => t.id !== id);
  idbDeleteReceipt(id).catch(() => {});
  saveState(); closeModal(); render(); toast('İşlem silindi.');
}
function deleteTxGroup(id, confirmed) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  const siblings = findInstallmentSiblings(tx);
  if (siblings.length <= 1) return deleteTx(id, confirmed);
  if (!confirmed) {
    return openConfirmModal('Tüm Taksitleri Sil', `Bu taksit grubundaki ${siblings.length} kaydın tamamı silinecek. Emin misiniz?`, () => deleteTxGroup(id, true));
  }
  const delIds = new Set(siblings.map(s => s.id));
  state.transactions = state.transactions.filter(t => !delIds.has(t.id));
  for (const did of delIds) idbDeleteReceipt(did).catch(() => {});
  saveState(); closeModal(); render(); toast(`${siblings.length} taksit kaydı silindi.`);
}

// ---- Account Modal (Multi-Bank Quick Picker, Credit Card Limit, Statement/Due Days & 1-Tap Pay!) ----
const QUICK_BANKS = [
  ['Yapı Kredi', '#2563eb'], ['Ziraat Bankası', '#dc2626'], ['VakıfBank', '#ea580c'],
  ['Garanti BBVA', '#16a34a'], ['İş Bankası', '#2563eb'], ['Akbank', '#dc2626'],
  ['Enpara', '#7c3aed'], ['Halkbank', '#2563eb'], ['QNB', '#7c3aed']
];
function toggleAccountCcFields(type) {
  const wrap = document.getElementById('acc-cc-fields');
  const bankWrap = document.getElementById('acc-bank-wrap');
  const bal = document.getElementById('acc-bal');
  const isCard = type === 'credit_card';
  if (wrap) wrap.style.display = isCard ? 'flex' : 'none';
  if (bankWrap) bankWrap.style.display = type === 'cash' ? 'none' : 'flex';
  if (bal) bal.placeholder = isCard ? 'Mevcut kart borcu varsa eksi (-) girin' : '0,00';
}
function pickAccountBank(bankName, color) {
  const bEl = document.getElementById('acc-bank');
  const nEl = document.getElementById('acc-name');
  const tEl = document.getElementById('acc-type');
  const cEl = document.getElementById('acc-color');
  if (bEl) bEl.value = bankName;
  const curType = tEl ? tEl.value : 'bank';
  if (nEl && (!nEl.value.trim() || nEl.dataset.auto === '1')) {
    nEl.value = curType === 'credit_card' ? (bankName + ' Kart') : (bankName + ' Vadesiz');
    nEl.dataset.auto = '1';
  }
  if (cEl && color) cEl.value = color;
}
function openAccountModal(editId, defaultType) {
  const acc = editId ? state.accounts.find(a => a.id === editId) : null;
  renderAccountModalContent(acc ? acc.type : (defaultType || 'bank'), acc);
}
function renderAccountModalContent(type, acc) {
  const isCard = type === 'credit_card';
  const isCash = type === 'cash';
  const curBal = acc ? accountBalance(acc.id) : 0;
  const bankList = (typeof BANK_SUGGESTIONS !== 'undefined' && Array.isArray(BANK_SUGGESTIONS)) ? BANK_SUGGESTIONS : QUICK_BANKS.map(b => b[0]);
  showModal(`
    <form onsubmit="submitAccount(event,'${acc ? acc.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${acc ? 'Hesabı / Bankayı Düzenle' : 'Yeni Banka / Kasa Hesabı'}</h3>
        <div class="row" style="gap:6px;">
          ${acc && state.accounts.length > 1 ? `<button type="button" class="btn-danger-soft" onclick="deleteAccount('${acc.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      ${acc && isCard && curBal < 0 ? `
        <button type="button" class="btn-primary full" style="background:#7c3aed;" onclick="openCardPayModal('${acc.id}')">💳 Kart Borcu Öde (${fmtMoney(Math.abs(curBal))})</button>` : ''}
      <div><label class="field-lbl">Hesap Türü</label><select id="acc-type" onchange="toggleAccountCcFields(this.value)">${Object.entries(ACCOUNT_TYPE_LABELS).map(([k, l]) => `<option value="${k}" ${type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div id="acc-bank-wrap" class="col" style="gap:6px;display:${isCash ? 'none' : 'flex'};">
        <div>
          <label class="field-lbl">Banka Adı</label>
          <input id="acc-bank" list="acc-bank-list" value="${esc(acc ? (acc.bankName || '') : '')}" placeholder="Örn: Yapı Kredi, Ziraat Bankası, VakıfBank" />
          <datalist id="acc-bank-list">${bankList.map(b => `<option value="${esc(b)}"></option>`).join('')}</datalist>
        </div>
        <div class="wrap" style="gap:5px;">
          ${QUICK_BANKS.map(([b, col]) => `<button type="button" class="chip" style="padding:4px 8px;font-size:11px;" onclick="pickAccountBank('${esc(b)}','${col}')">${esc(b)}</button>`).join('')}
        </div>
      </div>
      <div><label class="field-lbl">Hesap Adı</label><input id="acc-name" required value="${esc(acc ? acc.name : '')}" oninput="this.dataset.auto='0'" placeholder="Örn: Yapı Kredi Vadesiz, Ziraat Maaş, Nakit Kasa" /></div>
      <div>
        <label class="field-lbl">Açılış / Mevcut Nakit Bakiyesi (${state.settings.currency})</label>
        <input id="acc-bal" type="text" inputmode="decimal" autocomplete="off" value="${acc ? String(acc.initialBalance || 0).replace('.', ',') : ''}" placeholder="${isCard ? 'Mevcut kart borcu varsa eksi (-) girin' : 'Örn: 150.000,50'}" style="font-size:16px;font-weight:800;" />
        <div class="row-between" style="margin-top:5px;">
          <button type="button" class="chip" style="padding:3px 7px;font-size:11px;" onclick="if(typeof applyDecimalQuick==='function')applyDecimalQuick('acc-bal',',')">, (kuruş)</button>
          <span class="xs muted">Aylık gelir raporunu etkilemez</span>
        </div>
      </div>
      <div id="acc-cc-fields" class="col" style="gap:10px;display:${isCard ? 'flex' : 'none'};">
        <div><label class="field-lbl">Kredi Kartı Limiti (${state.settings.currency})</label><input id="acc-limit" type="text" inputmode="decimal" value="${acc && acc.creditLimit ? String(acc.creditLimit).replace('.', ',') : ''}" placeholder="Örn: 100.000" /></div>
        <div class="grid-2">
          <div><label class="field-lbl">Hesap Kesim Günü (1-31)</label><input id="acc-stmt" type="number" min="1" max="31" value="${acc && acc.statementDay ? acc.statementDay : ''}" placeholder="Örn: 15" /></div>
          <div><label class="field-lbl">Son Ödeme Günü (1-31)</label><input id="acc-due" type="number" min="1" max="31" value="${acc && acc.dueDay ? acc.dueDay : ''}" placeholder="Örn: 25" /></div>
        </div>
      </div>
      <div><label class="field-lbl">Renk</label><select id="acc-color">${[['#2563eb','Mavi'],['#dc2626','Kırmızı'],['#ea580c','Turuncu'],['#16a34a','Yeşil'],['#7c3aed','Mor'],['#0f6b5b','Zümrüt']].map(([h, l]) => `<option value="${h}" ${(acc ? acc.color : (isCash ? '#0f6b5b' : '#2563eb')) === h ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <button type="submit" class="btn-primary full">Kaydet</button>
    </form>`);
}
function submitAccount(e, editId) {
  e.preventDefault();
  const type = document.getElementById('acc-type').value;
  const bankEl = document.getElementById('acc-bank');
  const bankName = (type !== 'cash' && bankEl) ? bankEl.value.trim() : '';
  let name = document.getElementById('acc-name').value.trim();
  if (!name && bankName) name = type === 'credit_card' ? (bankName + ' Kart') : (bankName + ' Vadesiz');
  const initialBalance = parseAmount(document.getElementById('acc-bal').value) || 0;
  const color = document.getElementById('acc-color').value;
  const limitEl = document.getElementById('acc-limit');
  const stmtEl = document.getElementById('acc-stmt');
  const dueEl = document.getElementById('acc-due');
  const creditLimit = (type === 'credit_card' && limitEl) ? (parseAmount(limitEl.value) || 0) : 0;
  const statementDay = (type === 'credit_card' && stmtEl && stmtEl.value) ? Math.min(31, Math.max(1, Number(stmtEl.value))) : null;
  const dueDay = (type === 'credit_card' && dueEl && dueEl.value) ? Math.min(31, Math.max(1, Number(dueEl.value))) : null;
  if (!name) return;
  if (editId) {
    const i = state.accounts.findIndex(a => a.id === editId);
    if (i >= 0) state.accounts[i] = Object.assign({}, state.accounts[i], { name, bankName, type, initialBalance, color, creditLimit, statementDay, dueDay });
  } else state.accounts.push({ id: uid('acc'), name, bankName, type, initialBalance, color, creditLimit, statementDay, dueDay });
  saveState(); closeModal(); render(); toast('Banka / hesap kaydedildi.');
}
function openBankSummaryModal() {
  const bankMap = new Map();
  function normBankKey(raw) {
    const s = String(raw || '').trim();
    if (!s) return { key: '_diger', label: 'Diğer Banka Hesapları' };
    const low = trLower(s);
    if (low.includes('yapı kredi') || low.includes('yapi kredi')) return { key: 'yapikredi', label: 'Yapı Kredi' };
    if (low.includes('ziraat')) return { key: 'ziraat', label: 'Ziraat Bankası' };
    if (low.includes('vakıf') || low.includes('vakif')) return { key: 'vakifbank', label: 'VakıfBank' };
    if (low.includes('garanti')) return { key: 'garanti', label: 'Garanti BBVA' };
    if (low.includes('iş bank') || low.includes('is bank')) return { key: 'isbank', label: 'İş Bankası' };
    if (low.includes('akbank')) return { key: 'akbank', label: 'Akbank' };
    if (low.includes('enpara')) return { key: 'enpara', label: 'Enpara' };
    if (low.includes('halkbank')) return { key: 'halkbank', label: 'Halkbank' };
    if (low.includes('qnb') || low.includes('finansbank')) return { key: 'qnb', label: 'QNB' };
    if (low.includes('deniz')) return { key: 'denizbank', label: 'DenizBank' };
    if (low.includes('kuveyt')) return { key: 'kuveytturk', label: 'Kuveyt Türk' };
    return { key: low, label: s };
  }
  let totalCash = 0, totalBankVadesiz = 0, totalCardDebt = 0, totalDeposit = 0, totalDepositNet = 0;
  const cashAndCards = [];
  for (const a of state.accounts) {
    const bal = accountBalance(a.id);
    if (a.type === 'cash') { totalCash += bal; cashAndCards.push({ acc: a, bal }); continue; }
    if (a.type === 'credit_card') { if (bal < 0) totalCardDebt += Math.abs(bal); cashAndCards.push({ acc: a, bal }); continue; }
    totalBankVadesiz += bal;
    const bInfo = normBankKey(a.bankName || a.name);
    if (!bankMap.has(bInfo.key)) bankMap.set(bInfo.key, { label: bInfo.label, vadesiz: 0, vadeli: 0, netInt: 0, accounts: [], depCount: 0 });
    const g = bankMap.get(bInfo.key);
    g.vadesiz += bal;
    g.accounts.push({ acc: a, bal });
  }
  for (const dep of (state.deposits || [])) {
    if (dep.status === 'closed') continue;
    const m = typeof depositMetrics === 'function' ? depositMetrics(dep) : { principal: Number(dep.principal) || 0, netInterest: 0 };
    totalDeposit += m.principal;
    totalDepositNet += m.netInterest;
    const bInfo = normBankKey(dep.bankName);
    if (!bankMap.has(bInfo.key)) bankMap.set(bInfo.key, { label: bInfo.label, vadesiz: 0, vadeli: 0, netInt: 0, accounts: [], depCount: 0 });
    const g = bankMap.get(bInfo.key);
    g.vadeli += m.principal;
    g.netInt += m.netInterest;
    g.depCount++;
  }
  const banks = Array.from(bankMap.values()).sort((a, b) => (b.vadesiz + b.vadeli) - (a.vadesiz + a.vadeli));
  const grandTotal = totalCash + totalBankVadesiz + totalDeposit;

  showModal(`
    <div class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🏦 Hangi Bankada Ne Kadar Var?</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="calc-preview">
        <div class="row-between xs"><span class="muted">Bankalar Vadesiz Nakit:</span><span class="bold tabular">${fmtMoney(totalBankVadesiz, { forceShow: true })}</span></div>
        <div class="row-between xs"><span class="muted">Nakit Kasa (Elde):</span><span class="bold tabular">${fmtMoney(totalCash, { forceShow: true })}</span></div>
        <div class="row-between xs"><span class="muted">Aktif Vadeli Mevduat (Ana Para):</span><span class="bold indigo tabular">${fmtMoney(totalDeposit, { forceShow: true })}</span></div>
        ${totalDepositNet > 0 ? `<div class="row-between xs"><span class="muted">+ Beklenen Net Faiz Getirisi:</span><span class="bold green tabular">${fmtMoney(totalDepositNet, { forceShow: true, showPlus: true })}</span></div>` : ''}
        <div class="row-between" style="border-top:1px solid var(--card-bd);padding-top:6px;margin-top:2px;"><span class="bold">Toplam Nakit + Mevduat:</span><span class="extrabold tabular" style="font-size:15px;color:var(--primary);">${fmtMoney(grandTotal, { forceShow: true })}</span></div>
      </div>

      <div class="col" style="gap:8px;">
        <div class="xs bold muted">BANKA BAZLI DAĞILIM (VADESİZ + VADELİ)</div>
        ${banks.length ? banks.map(b => `
          <div class="card card-pad col" style="gap:6px;">
            <div class="row-between">
              <div class="bold">🏦 ${esc(b.label)}</div>
              <div class="extrabold tabular" style="color:var(--primary);">${fmtMoney(b.vadesiz + b.vadeli, { forceShow: true })}</div>
            </div>
            <div class="grid-2 xs" style="background:var(--soft);border-radius:10px;padding:7px 9px;">
              <div><span class="muted">Vadesiz Nakit:</span><div class="bold tabular">${fmtMoney(b.vadesiz, { forceShow: true })}</div></div>
              <div><span class="muted">Vadeli (${b.depCount}):</span><div class="bold indigo tabular">${fmtMoney(b.vadeli, { forceShow: true })}</div></div>
            </div>
            ${b.accounts.length ? `<div class="col" style="gap:4px;">${b.accounts.map(({ acc, bal }) => `
              <button type="button" class="row-between xs" style="padding:3px 2px;text-align:left;" onclick="openAccountModal('${acc.id}')">
                <span class="row" style="gap:6px;"><span class="dot" style="background:${acc.color};"></span><span>${esc(acc.name)}</span></span>
                <span class="bold tabular">${fmtMoney(bal, { forceShow: true })} ›</span>
              </button>`).join('')}</div>` : ''}
          </div>`).join('') : '<div class="xs muted">Henüz banka hesabı veya mevduat yok.</div>'}
      </div>

      ${cashAndCards.length ? `
        <div class="col" style="gap:6px;">
          <div class="xs bold muted">NAKİT KASA & KREDİ KARTLARI</div>
          <div class="card divide">
            ${cashAndCards.map(({ acc, bal }) => `
              <button type="button" class="list-btn" onclick="openAccountModal('${acc.id}')">
                <div class="row" style="gap:8px;"><span class="dot" style="background:${acc.color};"></span><div><div class="bold">${esc(accountDisplayName(acc))}</div><div class="xs muted">${ACCOUNT_TYPE_LABELS[acc.type] || 'Hesap'}</div></div></div>
                <span class="extrabold tabular ${bal < 0 ? 'red' : ''}">${fmtMoney(bal, { forceShow: true })}</span>
              </button>`).join('')}
          </div>
        </div>` : ''}

      <button type="button" class="btn-primary full" onclick="openAccountModal(null,'bank')">+ Yeni Banka Hesabı Ekle</button>
    </div>`);
}
function deleteAccount(id, confirmed) {
  if (state.accounts.length <= 1) return;
  if (!confirmed) return openConfirmModal('Hesabı Sil', 'Bu hesap ve bağlı işlemleri kalıcı olarak silinecek. Emin misiniz?', () => deleteAccount(id, true));
  state.accounts = state.accounts.filter(a => a.id !== id);
  const fallbackId = (state.accounts[0] && state.accounts[0].id) || '';
  state.transactions = state.transactions.filter(t => t.accountId !== id && t.toAccountId !== id);
  for (const dep of (state.deposits || [])) { if (dep.accountId === id) dep.accountId = fallbackId; }
  for (const r of (state.rentals || [])) { if (r.accountId === id) r.accountId = fallbackId; }
  for (const r of (state.recurring || [])) { if (r.accountId === id) r.accountId = fallbackId; }
  for (const g of (state.goals || [])) { if (g.accountId === id) g.accountId = ''; }
  for (const tp of (state.templates || [])) { if (tp.accountId === id) tp.accountId = fallbackId; }
  saveState(); closeModal(); render(); toast('Hesap silindi.');
}
function openCardPayModal(cardId) {
  const card = accById(cardId); if (!card) return;
  const debt = Math.max(0, -accountBalance(cardId));
  const payers = state.accounts.filter(a => a.id !== cardId && a.type !== 'credit_card');
  const fallbackPayers = payers.length ? payers : state.accounts.filter(a => a.id !== cardId);
  if (!fallbackPayers.length) return toast('Ödeme yapılacak başka bir kasa/banka hesabı ekleyin.');
  const defaultPayer = fallbackPayers.find(a => a.type === 'bank') || fallbackPayers[0];
  showModal(`
    <form onsubmit="submitCardPay(event,'${card.id}')" class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">💳 Kredi Kartı Borcu Öde</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="calc-preview">
        <div class="row-between xs"><span class="muted">Kart:</span><span class="bold">${esc(card.name)}</span></div>
        <div class="row-between xs"><span class="muted">Güncel Kart Borcu:</span><span class="extrabold red tabular">${fmtMoney(debt)}</span></div>
      </div>
      <div><label class="field-lbl">Ödenecek Tutar (${state.settings.currency})</label><input id="cp-amt" required type="text" inputmode="decimal" value="${debt > 0 ? String(debt).replace('.', ',') : ''}" placeholder="0,00" style="font-size:20px;font-weight:800;" /></div>
      <div><label class="field-lbl">Ödeme Yapılacak Hesap</label><select id="cp-from">${fallbackPayers.map(a => `<option value="${a.id}" ${a.id === defaultPayer.id ? 'selected' : ''}>${esc(a.name)} (${fmtMoney(accountBalance(a.id))})</option>`).join('')}</select></div>
      <div class="grid-2">
        <div><label class="field-lbl">Tarih</label><input id="cp-date" type="date" value="${todayISO()}" /></div>
        <div><label class="field-lbl">Not</label><input id="cp-note" type="text" placeholder="Örn: Ekstre ödemesi" /></div>
      </div>
      <button type="submit" class="btn-primary full" style="background:#7c3aed;">✓ Ödemeyi Kaydet</button>
    </form>`);
}
function submitCardPay(e, cardId) {
  e.preventDefault();
  const card = accById(cardId); if (!card) return;
  const amount = parseAmount(document.getElementById('cp-amt').value);
  if (!amount || amount <= 0) return toast('Geçerli bir tutar girin.');
  const fromId = document.getElementById('cp-from').value;
  if (!fromId || fromId === cardId) return toast('Geçerli bir kaynak hesap seçin.');
  const date = document.getElementById('cp-date').value || todayISO();
  const note = document.getElementById('cp-note').value.trim();
  state.transactions.unshift({
    id: uid('tx'),
    type: 'transfer',
    amount,
    accountId: fromId,
    toAccountId: cardId,
    categoryId: null,
    title: 'Kart Borcu Ödemesi: ' + card.name,
    note,
    date
  });
  saveState(); closeModal(); render();
  toast(`${card.name} kartına ${fmtMoney(amount, { forceShow: true })} ödeme yapıldı.`);
}

// ---- Debt Modals ----
function openDebtModal(defaultDir, editId) {
  const d = editId ? state.debts.find(x => x.id === editId) : null;
  const dir = d ? d.direction : (defaultDir || 'payable');
  showModal(`
    <form onsubmit="submitDebt(event,'${d ? d.id : ''}')" class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${d ? 'Borç/Alacak Düzenle' : 'Yeni Borç / Alacak'}</h3>
        <div class="row" style="gap:6px;">
          ${d ? `<button type="button" class="btn-danger-soft" onclick="deleteDebt('${d.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div><label class="field-lbl">Tür</label><select id="debt-dir"><option value="payable" ${dir === 'payable' ? 'selected' : ''}>Borcum (Ödeyeceğim)</option><option value="receivable" ${dir === 'receivable' ? 'selected' : ''}>Alacağım (Tahsil Edeceğim)</option></select></div>
      <div><label class="field-lbl">Kişi / Kurum Adı</label><input id="debt-person" required value="${esc(d ? d.personName : '')}" placeholder="Örn: Ahmet Yılmaz" /></div>
      <div class="grid-2">
        <div><label class="field-lbl">Toplam Tutar (${state.settings.currency})</label><input id="debt-total" required type="text" inputmode="decimal" value="${d ? String(d.totalAmount).replace('.', ',') : ''}" placeholder="0,00" /></div>
        <div><label class="field-lbl">Vade Tarihi</label><input id="debt-due" type="date" value="${d && d.dueDate ? d.dueDate : ''}" /></div>
      </div>
      ${typeof renderRemindDaysPicker === 'function' ? renderRemindDaysPicker('debt', d ? d.remindDays : defaultRemindDays()) : ''}
      <div><label class="field-lbl">Not / Telefon</label><input id="debt-note" value="${esc(d ? d.note : '')}" placeholder="İsteğe bağlı" /></div>
      <button type="submit" class="btn-primary full">Kaydet</button>
    </form>`);
}
function submitDebt(e, editId) {
  e.preventDefault();
  const direction = document.getElementById('debt-dir').value;
  const personName = document.getElementById('debt-person').value.trim();
  const totalAmount = parseAmount(document.getElementById('debt-total').value);
  const dueDate = document.getElementById('debt-due').value || null;
  const note = document.getElementById('debt-note').value.trim();
  const remindDays = typeof readRemindDaysPicker === 'function' ? readRemindDaysPicker('debt') : [3, 0];
  if (!personName || !totalAmount || totalAmount <= 0) return toast('Geçerli kişi ve tutar girin.');
  if (editId) {
    const i = state.debts.findIndex(x => x.id === editId);
    if (i >= 0) {
      const paid = state.debts[i].paidAmount || 0;
      state.debts[i] = Object.assign({}, state.debts[i], { direction, personName, totalAmount, dueDate, note, remindDays, isSettled: (totalAmount - paid) <= 0.005 });
    }
  } else state.debts.unshift({ id: uid('debt'), direction, personName, totalAmount, paidAmount: 0, dueDate, note, remindDays, isSettled: false, payments: [] });
  saveState(); closeModal(); render(); toast('Borç/Alacak kaydedildi.');
}
function deleteDebt(id, confirmed) {
  if (!confirmed) return openConfirmModal('Borç/Alacak Sil', 'Bu borç/alacak kaydı kalıcı olarak silinecek. Emin misiniz?', () => deleteDebt(id, true));
  state.debts = state.debts.filter(d => d.id !== id); saveState(); closeModal(); render(); toast('Kayıt silindi.');
}

function openDebtPayModal(debtId) {
  const d = state.debts.find(x => x.id === debtId); if (!d) return;
  const rem = debtRemaining(d), isPay = d.direction === 'payable';
  showModal(`
    <form onsubmit="submitDebtPay(event,'${d.id}')" class="col" style="gap:12px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${isPay ? 'Ödeme Ekle' : 'Tahsilat Ekle'} • ${esc(d.personName)}</h3><button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <div class="xs muted">Kalan: <strong>${fmtMoney(rem, { forceShow: true })}</strong></div>
      <div><label class="field-lbl">Tutar (kısmi veya tam)</label><input id="dp-amount" required type="text" inputmode="decimal" value="${rem.toFixed(2).replace('.', ',')}" style="font-size:18px;font-weight:800;" /></div>
      <label class="row xs bold"><input id="dp-reflect" type="checkbox" checked /> ${isPay ? 'Kasadan gider olarak düş' : 'Kasaya gelir olarak ekle'}</label>
      <div><label class="field-lbl">İlgili Hesap / Kasa</label><select id="dp-acc">${state.accounts.map(a => `<option value="${a.id}">${esc(accountDisplayName(a))} (${fmtMoney(accountBalance(a.id), { forceShow: true })})</option>`).join('')}</select></div>
      <div class="grid-2">
        <div><label class="field-lbl">Tarih</label><input id="dp-date" type="date" value="${todayISO()}" /></div>
        <div><label class="field-lbl">Not</label><input id="dp-note" placeholder="Örn: 1. taksit" /></div>
      </div>
      <button type="submit" class="btn-primary full">Kaydet</button>
    </form>`);
}
function submitDebtPay(e, debtId) {
  e.preventDefault();
  const d = state.debts.find(x => x.id === debtId); if (!d) return;
  const amount = parseAmount(document.getElementById('dp-amount').value);
  if (!amount || amount <= 0) return toast('Geçerli tutar girin.');
  const reflect = document.getElementById('dp-reflect').checked;
  const accountId = document.getElementById('dp-acc').value;
  const dateEl = document.getElementById('dp-date');
  const payDate = (dateEl && dateEl.value) ? dateEl.value : todayISO();
  const note = document.getElementById('dp-note').value.trim();
  const isPay = d.direction === 'payable';
  let txId = null;
  if (reflect && accountId) {
    txId = uid('tx');
    state.transactions.unshift({
      id: txId, type: isPay ? 'expense' : 'income', amount, accountId, toAccountId: null,
      categoryId: isPay ? 'c_debt_pay' : 'c_collect',
      title: (isPay ? 'Borç Ödemesi: ' : 'Alacak Tahsilatı: ') + d.personName,
      note: note || d.note || '', date: payDate
    });
  }
  d.payments = d.payments || [];
  d.payments.unshift({ id: uid('dp'), amount, date: payDate, accountId: reflect ? accountId : null, txId, note });
  d.paidAmount = (d.paidAmount || 0) + amount;
  d.isSettled = (d.totalAmount - d.paidAmount) <= 0.005;
  saveState(); closeModal(); render(); toast(isPay ? 'Ödeme işlendi.' : 'Tahsilat işlendi.');
}
function openDebtDetailModal(debtId) {
  const d = state.debts.find(x => x.id === debtId); if (!d) return;
  const pays = d.payments || [];
  showModal(`
    <div class="col" style="gap:12px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${esc(d.personName)}</h3><div class="row"><button class="btn-link" onclick="openDebtModal('${d.direction}','${d.id}')">Düzenle</button><button class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <div class="grid-3" style="text-align:center;background:var(--soft);border-radius:14px;padding:10px;">
        <div><div class="xs muted">Toplam</div><div class="xs bold">${fmtMoney(d.totalAmount)}</div></div>
        <div><div class="xs muted">Ödenen</div><div class="xs bold green">${fmtMoney(d.paidAmount || 0)}</div></div>
        <div><div class="xs muted">Kalan</div><div class="xs bold red">${fmtMoney(debtRemaining(d))}</div></div>
      </div>
      <div class="grid-2">
        <button class="chip" style="justify-content:center;padding:9px;" onclick="shareDebtSummary('${d.id}')">📤 WhatsApp / Paylaş</button>
        <button class="chip" style="justify-content:center;padding:9px;" onclick="exportDebtCalendar('${d.id}')">🔔 iPhone Hatırlatıcı</button>
      </div>
      ${!d.isSettled ? `<button class="btn-primary full" onclick="openDebtPayModal('${d.id}')">+ Kısmi / Tam Ödeme Ekle</button>` : ''}
      <div class="xs bold">Ödeme Geçmişi (${pays.length})</div>
      <div class="col">${pays.length ? pays.map(p => `
        <div class="row-between xs" style="background:var(--soft);border-radius:12px;padding:9px 12px;">
          <div><div class="bold">${fmtMoney(p.amount)}</div><div class="muted">${fmtDateShort(p.date)}${p.note ? ' • ' + esc(p.note) : ''}</div></div>
          <button class="red bold" onclick="revertDebtPayment('${d.id}','${p.id}')">Geri Al</button>
        </div>`).join('') : '<div class="xs muted">Henüz ödeme kaydı yok.</div>'}</div>
    </div>`);
}
function revertDebtPayment(debtId, payId) {
  const d = state.debts.find(x => x.id === debtId); if (!d) return;
  const p = (d.payments || []).find(x => x.id === payId); if (!p) return;
  d.payments = d.payments.filter(x => x.id !== payId);
  if (p.txId) state.transactions = state.transactions.filter(t => t.id !== p.txId);
  d.paidAmount = Math.max(0, (d.paidAmount || 0) - p.amount);
  d.isSettled = (d.totalAmount - d.paidAmount) <= 0.005;
  saveState(); openDebtDetailModal(debtId); render(); toast('Ödeme geri alındı.');
}

// ---- Recurring / Scheduled Payments & Loan Installments Modals ----
function openRecurringModal() {
  ui.planSubTab = 'payments';
  closeModal();
  switchTab('plan');
}
function openRecurringFormModal(editId) {
  const r = editId ? state.recurring.find(x => x.id === editId) : null;
  const kinds = typeof RECURRING_KINDS !== 'undefined' ? RECURRING_KINDS : { bill: { label: 'Fatura', icon: '🧾' } };
  showModal(`
    <form onsubmit="submitRecurring(event,'${r ? r.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${r ? 'Ödeme / Kredi Düzenle' : 'Yeni Ödeme, Fatura / Kredi'}</h3>
        <div class="row">
          ${r ? `<button type="button" class="btn-danger-soft" onclick="deleteRecurring('${r.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <label class="field-lbl">Yön</label>
          <select id="rec-type"><option value="expense" ${(!r || r.type === 'expense') ? 'selected' : ''}>Ödeme / Gider</option><option value="income" ${r && r.type === 'income' ? 'selected' : ''}>Düzenli Gelir</option></select>
        </div>
        <div>
          <label class="field-lbl">Ödeme Türü</label>
          <select id="rec-kind">
            ${Object.entries(kinds).map(([k, v]) => `<option value="${k}" ${(r ? (r.kind || 'bill') : 'bill') === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div><label class="field-lbl">Başlık</label><input id="rec-title" required value="${esc(r ? r.title : '')}" placeholder="Örn: İhtiyaç Kredisi, Elektrik Faturası, Aidat" /></div>
      <div class="grid-2">
        <div><label class="field-lbl">Tutar (${state.settings.currency})</label><input id="rec-amount" required type="text" inputmode="decimal" value="${r ? String(r.amount).replace('.', ',') : ''}" placeholder="0,00" /></div>
        <div><label class="field-lbl">Sıklık</label><select id="rec-freq"><option value="monthly" ${(!r || r.frequency === 'monthly') ? 'selected' : ''}>Aylık</option><option value="weekly" ${r && r.frequency === 'weekly' ? 'selected' : ''}>Haftalık</option><option value="yearly" ${r && r.frequency === 'yearly' ? 'selected' : ''}>Yıllık</option></select></div>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Sonraki Ödeme Tarihi</label><input id="rec-date" type="date" value="${r ? r.nextDueDate : todayISO()}" /></div>
        <div><label class="field-lbl">Hesap / Kasa</label><select id="rec-acc">${state.accounts.map(a => `<option value="${a.id}" ${(r ? r.accountId : state.accounts[0]?.id) === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Toplam Taksit (isteğe bağlı)</label><input id="rec-tot-inst" type="number" min="0" max="240" value="${r && r.totalInstallments ? r.totalInstallments : ''}" placeholder="Örn: 12 (süresizse boş)" /></div>
        <div><label class="field-lbl">Ödenen Taksit</label><input id="rec-paid-inst" type="number" min="0" max="240" value="${r && r.paidInstallments ? r.paidInstallments : ''}" placeholder="Örn: 3" /></div>
      </div>
      ${typeof renderRemindDaysPicker === 'function' ? renderRemindDaysPicker('rec', r ? r.remindDays : defaultRemindDays()) : ''}
      <label class="row xs bold"><input id="rec-auto" type="checkbox" ${r && r.autoPost ? 'checked' : ''} /> Günü gelince kasaya otomatik işle</label>
      <button type="submit" class="btn-primary full">Kaydet</button>
    </form>`);
}
function submitRecurring(e, editId) {
  e.preventDefault();
  const type = document.getElementById('rec-type').value;
  const kind = document.getElementById('rec-kind')?.value || 'bill';
  const title = document.getElementById('rec-title').value.trim();
  const amount = parseAmount(document.getElementById('rec-amount').value);
  const frequency = document.getElementById('rec-freq').value;
  const nextDueDate = document.getElementById('rec-date').value || todayISO();
  const accountId = document.getElementById('rec-acc').value;
  const totalInstallments = Math.max(0, parseInt(document.getElementById('rec-tot-inst')?.value || '0', 10) || 0);
  const paidInstallments = Math.max(0, parseInt(document.getElementById('rec-paid-inst')?.value || '0', 10) || 0);
  const remindDays = typeof readRemindDaysPicker === 'function' ? readRemindDaysPicker('rec') : [3, 0];
  const autoPost = document.getElementById('rec-auto').checked;
  if (!title || !amount || amount <= 0) return toast('Geçerli başlık ve tutar girin.');
  const cat = state.categories.find(c => c.type === type);
  const isActive = totalInstallments > 0 ? paidInstallments < totalInstallments : true;
  if (editId) {
    const i = state.recurring.findIndex(x => x.id === editId);
    if (i >= 0) state.recurring[i] = Object.assign({}, state.recurring[i], { type, kind, title, amount, frequency, nextDueDate, accountId, totalInstallments, paidInstallments, remindDays, autoPost, active: isActive });
  } else state.recurring.push({ id: uid('rec'), type, kind, title, amount, frequency, nextDueDate, accountId, categoryId: cat ? cat.id : null, totalInstallments, paidInstallments, remindDays, autoPost, active: isActive, note: '' });
  processAutoRecurring(); saveState(); closeModal(); render(); toast('Ödeme / Kredi kaydı kaydedildi.');
}
function executeRecurring(id) {
  const r = state.recurring.find(x => x.id === id); if (!r) return;
  const hasInst = Number(r.totalInstallments) > 0;
  const nextPaid = hasInst ? (Number(r.paidInstallments) || 0) + 1 : 0;
  const instLabel = hasInst ? ` (${nextPaid}/${r.totalInstallments})` : '';
  const safeAccId = accById(r.accountId) ? r.accountId : (state.accounts[0] && state.accounts[0].id);
  state.transactions.unshift({
    id: uid('tx'), type: r.type, amount: r.amount, accountId: safeAccId, toAccountId: null,
    categoryId: r.categoryId, title: r.title + instLabel,
    note: 'Planlı kayıt (' + FREQ_LABELS[r.frequency] + ')', date: todayISO()
  });
  if (hasInst) {
    r.paidInstallments = nextPaid;
    if (r.paidInstallments >= r.totalInstallments) r.active = false;
  }
  r.nextDueDate = advanceDate(r.nextDueDate, r.frequency);
  saveState(); render();
  toast('"' + r.title + instLabel + '" kasaya işlendi.');
}
function skipRecurring(id) { const r = state.recurring.find(x => x.id === id); if (!r) return; r.nextDueDate = advanceDate(r.nextDueDate, r.frequency); saveState(); closeModal(); render(); toast('Bu dönem atlandı.'); }
function deleteRecurring(id, confirmed) {
  if (!confirmed) return openConfirmModal('Ödeme / Kredi Sil', 'Bu planlı ödeme veya kredi kaydı silinecek. Emin misiniz?', () => deleteRecurring(id, true));
  state.recurring = state.recurring.filter(x => x.id !== id); saveState(); closeModal(); render(); toast('Ödeme / Kredi kaydı silindi.');
}

// ---- Budget Modal ----
function openBudgetModal(editId) {
  const b = editId ? state.budgets.find(x => x.id === editId) : null;
  const expCats = state.categories.filter(c => c.type === 'expense');
  showModal(`
    <form onsubmit="submitBudget(event,'${b ? b.id : ''}')" class="col" style="gap:12px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${b ? 'Bütçe Limitini Düzenle' : 'Aylık Bütçe Limiti Ekle'}</h3><div class="row">${b ? `<button type="button" class="btn-danger-soft" onclick="deleteBudget('${b.id}')">Sil</button>` : ''}<button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <div><label class="field-lbl">Kapsam</label><select id="bud-cat"><option value="" ${(!b || !b.categoryId) ? 'selected' : ''}>Genel Aylık Harcama (Tüm Kategoriler)</option>${expCats.map(c => `<option value="${c.id}" ${b && b.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div><label class="field-lbl">Aylık Limit (${state.settings.currency})</label><input id="bud-limit" required type="text" inputmode="decimal" value="${b ? String(b.limit).replace('.', ',') : ''}" placeholder="Örn: 15.000" style="font-size:18px;font-weight:800;" /></div>
      <div><label class="field-lbl">Uyarı Eşiği: <span id="bud-warn-lbl">${b ? b.warnPercent : 80}%</span></label><input id="bud-warn" type="range" min="50" max="95" step="5" value="${b ? b.warnPercent : 80}" oninput="document.getElementById('bud-warn-lbl').textContent=this.value+'%'" /></div>
      <button type="submit" class="btn-primary full">Limiti Kaydet</button>
    </form>`);
}
function submitBudget(e, editId) {
  e.preventDefault();
  const categoryId = document.getElementById('bud-cat').value || null;
  const limit = parseAmount(document.getElementById('bud-limit').value);
  const warnPercent = Number(document.getElementById('bud-warn').value) || 80;
  if (!limit || limit <= 0) return toast('Geçerli limit girin.');
  const existing = state.budgets.find(x => editId ? x.id === editId : x.categoryId === categoryId);
  if (existing) { existing.categoryId = categoryId; existing.limit = limit; existing.warnPercent = warnPercent; }
  else state.budgets.push({ id: uid('bud'), categoryId, limit, warnPercent });
  saveState(); closeModal(); render(); toast('Bütçe limiti kaydedildi.');
}
function deleteBudget(id, confirmed) {
  if (!confirmed) return openConfirmModal('Bütçe Limitini Sil', 'Bu aylık bütçe limiti kalıcı olarak silinecek. Emin misiniz?', () => deleteBudget(id, true));
  state.budgets = state.budgets.filter(x => x.id !== id); saveState(); closeModal(); render(); toast('Bütçe limiti silindi.');
}

// ---- Category Manager Modal ----
function openCategoryManagerModal() {
  showModal(`
    <div class="col" style="gap:12px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Kategoriler</h3><button class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <form onsubmit="submitNewCategory(event)" class="col" style="gap:8px;background:var(--soft);padding:12px;border-radius:16px;">
        <div class="xs bold">Yeni Özel Kategori Ekle</div>
        <div class="grid-2">
          <select id="cat-new-type"><option value="expense">Gider</option><option value="income">Gelir</option></select>
          <select id="cat-new-color">${[['#0f6b5b','Zümrüt'],['#ea580c','Turuncu'],['#2563eb','Mavi'],['#7c3aed','Mor'],['#db2777','Pembe'],['#16a34a','Yeşil'],['#d97706','Amber']].map(([h, l]) => `<option value="${h}">${l}</option>`).join('')}</select>
        </div>
        <div class="row">
          <input id="cat-new-name" required placeholder="Örn: Spor, Çocuk, Kripto" class="grow" />
          <button type="submit" class="btn-primary">Ekle</button>
        </div>
      </form>
      <div class="wrap">
        ${state.categories.map(c => `
          <span class="chip">
            <span class="dot" style="background:${c.color};"></span>
            <span>${esc(c.name)} (${c.type === 'income' ? 'Gelir' : 'Gider'})</span>
            ${!c.isDefault ? `<button class="red bold" onclick="deleteCustomCategory('${c.id}')">×</button>` : ''}
          </span>`).join('')}
      </div>
    </div>`);
}
function submitNewCategory(e) {
  e.preventDefault();
  const name = document.getElementById('cat-new-name').value.trim();
  const type = document.getElementById('cat-new-type').value;
  const color = document.getElementById('cat-new-color').value;
  if (!name) return;
  state.categories.push({ id: uid('cat'), name, type, color, isDefault: false });
  saveState(); openCategoryManagerModal(); render(); toast('Kategori eklendi.');
}
function deleteCustomCategory(id, confirmed) {
  if (!confirmed) return openConfirmModal('Özel Kategoriyi Sil', 'Bu özel kategori silinecek (geçmiş işlemleriniz korunur). Emin misiniz?', () => deleteCustomCategory(id, true));
  state.categories = state.categories.filter(c => c.id !== id);
  saveState(); openCategoryManagerModal(); render(); toast('Kategori silindi.');
}

// ---- Quick Favorite Templates ----
function openTemplateManagerModal() {
  showModal(`
    <div class="col" style="gap:12px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Hızlı Şablonlar</h3><div class="row"><button class="btn-primary" onclick="openTemplateModal()">+ Ekle</button><button class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <div class="col">${state.templates.length ? state.templates.map(tp => `
        <div class="row-between" style="background:var(--soft);border-radius:14px;padding:10px 12px;">
          <button style="text-align:left;" class="grow" onclick="openTemplateModal('${tp.id}')">
            <div class="bold">${esc(tp.title)}</div>
            <div class="xs muted">${fmtMoney(tp.amount)} • ${(accById(tp.accountId)?.name) || 'Hesap'}</div>
          </button>
          <button class="btn-primary" style="padding:5px 10px;font-size:12px;" onclick="runTemplate('${tp.id}')">İşle</button>
        </div>`).join('') : '<div class="xs muted empty">Sık yaptığınız harcamaları (ör. Kahve 120 ₺, Akaryakıt 1.000 ₺) tek dokunuşla eklemek için şablon oluşturun.</div>'}</div>
    </div>`);
}
function syncTemplateCategories() {
  const typeEl = document.getElementById('tp-type');
  const catEl = document.getElementById('tp-cat');
  if (!typeEl || !catEl) return;
  const cats = state.categories.filter(c => c.type === typeEl.value);
  catEl.innerHTML = cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
}
function openTemplateModal(editId) {
  const tp = editId ? state.templates.find(x => x.id === editId) : null;
  const cats = state.categories.filter(c => c.type === (tp ? tp.type : 'expense'));
  showModal(`
    <form onsubmit="submitTemplate(event,'${tp ? tp.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${tp ? 'Şablonu Düzenle' : 'Yeni Hızlı Şablon'}</h3><div class="row">${tp ? `<button type="button" class="btn-danger-soft" onclick="deleteTemplate('${tp.id}')">Sil</button>` : ''}<button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <select id="tp-type" onchange="syncTemplateCategories()"><option value="expense" ${(!tp || tp.type === 'expense') ? 'selected' : ''}>Gider</option><option value="income" ${tp && tp.type === 'income' ? 'selected' : ''}>Gelir</option></select>
      <input id="tp-title" required value="${esc(tp ? tp.title : '')}" placeholder="Örn: Kahve, Yakıt, Ekmek" />
      <input id="tp-amount" required type="text" inputmode="decimal" value="${tp ? String(tp.amount).replace('.', ',') : ''}" placeholder="Tutar (${state.settings.currency})" />
      <select id="tp-acc">${state.accounts.map(a => `<option value="${a.id}" ${(tp ? tp.accountId : state.accounts[0]?.id) === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
      <select id="tp-cat">${cats.map(c => `<option value="${c.id}" ${(tp ? tp.categoryId : cats[0]?.id) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      <button type="submit" class="btn-primary full">Şablonu Kaydet</button>
    </form>`);
}
function submitTemplate(e, editId) {
  e.preventDefault();
  const type = document.getElementById('tp-type').value;
  const title = document.getElementById('tp-title').value.trim();
  const amount = parseAmount(document.getElementById('tp-amount').value);
  const accountId = document.getElementById('tp-acc').value;
  const categoryId = document.getElementById('tp-cat').value;
  if (!title || !amount || amount <= 0) return toast('Geçerli başlık ve tutar girin.');
  const obj = { id: editId || uid('tp'), type, title, amount, accountId, categoryId };
  if (editId) { const i = state.templates.findIndex(x => x.id === editId); if (i >= 0) state.templates[i] = obj; }
  else state.templates.push(obj);
  saveState(); closeModal(); render(); toast('Hızlı şablon kaydedildi.');
}
function deleteTemplate(id, confirmed) {
  if (!confirmed) return openConfirmModal('Şablonu Sil', 'Bu hızlı şablon kalıcı olarak silinecek. Emin misiniz?', () => deleteTemplate(id, true));
  state.templates = state.templates.filter(x => x.id !== id); saveState(); closeModal(); render(); toast('Şablon silindi.');
}
function runTemplate(id) {
  const tp = state.templates.find(x => x.id === id); if (!tp) return;
  state.transactions.unshift({ id: uid('tx'), type: tp.type, amount: tp.amount, accountId: tp.accountId, toAccountId: null, categoryId: tp.categoryId, title: tp.title, note: 'Hızlı şablon', date: todayISO() });
  saveState(); render(); toast(`"${tp.title}" (${fmtMoney(tp.amount, { forceShow: true })}) işlendi.`);
}

// ---- Gold Modals ----
function openGoldPricesModal() {
  const gp = state.goldPrices;
  showModal(`
    <form onsubmit="submitGoldPrices(event)" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Güncel Altın Fiyatları (${state.settings.currency})</h3><button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <div class="xs muted">24 Ayar Gram fiyatını yazıp diğerlerini otomatik hesaplatabilir veya kuyumcu fiyatınızı tek tek girebilirsiniz.</div>
      <button type="button" class="chip active" style="width:100%;justify-content:center;padding:9px;" onclick="autoFillGoldPrices()">⚡ 24A Gramdan Diğerlerini Hesapla</button>
      <div class="col" style="gap:9px;">
        ${GOLD_TYPES.map(t => {
          const val = Number(gp[t.id] || 0);
          return `<div class="row-between" style="gap:10px;"><label class="xs bold" style="flex:1.2;">${t.label}<br><span class="muted" style="font-weight:500;">${t.unit === 'gr' ? '1 gram' : ('1 adet (' + t.gramsPerUnit + ' gr)')}</span></label><input id="gp-${t.id}" type="text" inputmode="decimal" value="${val > 0 ? val.toFixed(2).replace('.', ',') : ''}" placeholder="0,00" style="flex:1;text-align:right;font-weight:700;" /></div>`;
        }).join('')}
      </div>
      <button type="submit" class="btn-primary full" style="background:#b47312;">Fiyatları Kaydet</button>
    </form>`);
}
function autoFillGoldPrices() {
  const g24 = parseAmount(document.getElementById('gp-gram24').value);
  if (!g24 || g24 <= 0) return toast('Önce 24 Ayar Gram Altın fiyatını yazın.');
  for (const t of GOLD_TYPES) {
    if (t.id === 'gram24' || t.ratioFrom24 <= 0) continue;
    const el = document.getElementById('gp-' + t.id);
    if (el) el.value = (g24 * t.ratioFrom24).toFixed(2).replace('.', ',');
  }
  toast('Diğer altın fiyatları hesaplandı.');
}
function submitGoldPrices(e) {
  e.preventDefault();
  for (const t of GOLD_TYPES) {
    const v = parseAmount(document.getElementById('gp-' + t.id).value);
    state.goldPrices[t.id] = (v && v > 0) ? v : 0;
  }
  state.goldPrices.updatedAt = todayISO();
  state.goldPrices.source = 'Elle Girildi';
  saveState(); closeModal();
  if (typeof evaluatePriceAlerts === 'function') evaluatePriceAlerts({ notify: true });
  render(); toast('Güncel altın fiyatları kaydedildi.');
}

function openGoldItemModal(editId) {
  const item = editId ? state.goldItems.find(x => x.id === editId) : null;
  renderGoldItemForm(item ? item.typeId : 'gram24', item);
}
function updateGoldItemPreview() {
  const box = document.getElementById('gold-live-preview');
  const typeEl = document.getElementById('gold-type');
  if (!box || !typeEl) return;
  const t = goldTypeById(typeEl.value);
  const count = Math.max(0, parseAmount(document.getElementById('gold-count')?.value) || 0);
  const grams = t.unit === 'gr' ? Math.max(0, parseAmount(document.getElementById('gold-grams')?.value) || 0) : t.gramsPerUnit;
  const units = t.unit === 'gr' ? (grams * count) : count;
  const totalGr = grams * count;
  const pureGr = totalGr * (t.purity || 0);
  const unitPrice = goldUnitPrice(t.id);
  const estVal = units * unitPrice;
  if (totalGr <= 0) { box.style.display = 'none'; return; }
  box.style.display = 'flex';
  const multNote = (t.unit === 'gr' && count > 1) ? `${count.toLocaleString('tr-TR')} adet × ${fmtGrams(grams)} = ` : '';
  box.innerHTML = `
    <div class="row-between xs"><span class="muted">Toplam Ağırlık:</span><span class="bold tabular">${multNote}${fmtGrams(totalGr)}${pureGr > 0 ? ' (' + fmtGrams(pureGr) + ' has)' : ''}</span></div>
    <div class="row-between xs"><span class="muted">Güncel Piyasa Değeri:</span><span class="extrabold amber tabular">${unitPrice > 0 ? fmtMoney(estVal, { forceShow: true }) : 'Fiyat girilmedi'}</span></div>`;
}
function renderGoldItemForm(typeId, item) {
  const t = goldTypeById(typeId), isGram = t.unit === 'gr', curUnit = goldUnitPrice(typeId);
  const itemLookup = item ? `state.goldItems.find(x=>x.id==='${item.id}')||null` : 'null';
  showModal(`
    <form onsubmit="submitGoldItem(event,'${item ? item.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${item ? 'Altın Kaydını Düzenle' : 'Yeni Altın / Bilezik Ekle'}</h3><div class="row">${item ? `<button type="button" class="btn-danger-soft" onclick="deleteGoldItem('${item.id}')">Sil</button>` : ''}<button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <div><label class="field-lbl">Altın Türü</label><select id="gold-type" onchange="renderGoldItemForm(this.value,${itemLookup})">${GOLD_TYPES.map(g => `<option value="${g.id}" ${g.id === typeId ? 'selected' : ''}>${g.label}</option>`).join('')}</select></div>
      <div><label class="field-lbl">Açıklama</label><input id="gold-title" value="${esc(item ? item.title : '')}" placeholder="${isGram ? 'Örn: 22 ayar burma bilezik, Ajda' : 'Örn: Düğün çeyrekleri, Gremse'}" /></div>
      ${isGram ? `
        <div class="grid-2">
          <div><label class="field-lbl">1 Adedin Gramı (gr)</label><input id="gold-grams" required type="text" inputmode="decimal" oninput="updateGoldItemPreview()" value="${item ? String(item.grams || '').replace('.', ',') : ''}" placeholder="Örn: 10 (tanesi)" style="font-weight:800;" /></div>
          <div><label class="field-lbl">Adet (kaç parça)</label><input id="gold-count" required type="text" inputmode="decimal" oninput="updateGoldItemPreview()" value="${item ? String(item.count || 1).replace('.', ',') : '1'}" /></div>
        </div>` : `
        <div><label class="field-lbl">Adet (1 adet = ${t.gramsPerUnit} gr)</label><input id="gold-count" required type="text" inputmode="decimal" oninput="updateGoldItemPreview()" value="${item ? String(item.count || 1).replace('.', ',') : '1'}" style="font-size:18px;font-weight:800;" /><input id="gold-grams" type="hidden" value="${t.gramsPerUnit}" /></div>`}
      <div id="gold-live-preview" class="calc-preview" style="display:none;gap:4px;"></div>
      <div class="grid-2">
        <div><label class="field-lbl">Alış Birim Fiyatı</label><input id="gold-buy" type="text" inputmode="decimal" value="${item && item.buyUnitPrice ? String(item.buyUnitPrice).replace('.', ',') : (curUnit > 0 && !item ? curUnit.toFixed(2).replace('.', ',') : '')}" placeholder="${isGram ? '1 gr alış ₺' : '1 adet alış ₺'}" /></div>
        <div><label class="field-lbl">Tarih</label><input id="gold-date" type="date" value="${item && item.date ? item.date : todayISO()}" /></div>
      </div>
      ${!item ? `
        <label class="row xs bold"><input id="gold-deduct" type="checkbox" onchange="document.getElementById('gold-acc-wrap').style.display=this.checked?'block':'none'" /> Alış tutarını kasadan gider olarak düş</label>
        <div id="gold-acc-wrap" style="display:none;"><label class="field-lbl">Ödenen Hesap / Kasa</label><select id="gold-acc">${state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>` : ''}
      <div><label class="field-lbl">Not</label><input id="gold-note" value="${esc(item ? item.note : '')}" placeholder="Kuyumcu, saklama yeri vb." /></div>
      <button type="submit" class="btn-primary full" style="background:#b47312;">Kaydet</button>
    </form>`);
  updateGoldItemPreview();
}
function submitGoldItem(e, editId) {
  e.preventDefault();
  const typeId = document.getElementById('gold-type').value, t = goldTypeById(typeId);
  const count = parseAmount(document.getElementById('gold-count').value);
  const grams = t.unit === 'gr' ? parseAmount(document.getElementById('gold-grams').value) : t.gramsPerUnit;
  if (!count || count <= 0 || !grams || grams <= 0) return toast('Geçerli miktar / gram girin.');
  const title = document.getElementById('gold-title').value.trim() || t.label;
  const buyVal = parseAmount(document.getElementById('gold-buy').value);
  const buyUnitPrice = (buyVal && buyVal > 0) ? buyVal : 0;
  const date = document.getElementById('gold-date').value || todayISO();
  const note = document.getElementById('gold-note').value.trim();
  const obj = { id: editId || uid('gold'), typeId, title, grams, count, buyUnitPrice, date, note };
  if (editId) { const i = state.goldItems.findIndex(x => x.id === editId); if (i >= 0) state.goldItems[i] = obj; }
  else {
    state.goldItems.unshift(obj);
    const ded = document.getElementById('gold-deduct');
    if (ded && ded.checked) {
      const spend = goldItemUnits(obj) * (buyUnitPrice || goldUnitPrice(typeId));
      const accId = document.getElementById('gold-acc').value;
      if (spend > 0 && accId) state.transactions.unshift({ id: uid('tx'), type: 'expense', amount: spend, accountId: accId, toAccountId: null, categoryId: 'c_other_ex', title: 'Altın Alışı: ' + title, note: fmtGrams(goldItemTotalGrams(obj)), date });
    }
  }
  saveState(); closeModal(); render(); toast('Altın kaydı kaydedildi.');
}
function deleteGoldItem(id, confirmed) {
  if (!confirmed) return openConfirmModal('Altın Kaydını Sil', 'Bu altın/bilezik kaydı portföyden silinecek. Emin misiniz?', () => deleteGoldItem(id, true));
  state.goldItems = state.goldItems.filter(x => x.id !== id); saveState(); closeModal(); render(); toast('Altın kaydı silindi.');
}

function openGoldSellModal(itemId) {
  const item = state.goldItems.find(x => x.id === itemId); if (!item) return;
  const t = goldTypeById(item.typeId), units = goldItemUnits(item), curUnit = goldUnitPrice(item.typeId), totalVal = units * curUnit;
  showModal(`
    <form onsubmit="submitGoldSell(event,'${item.id}')" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Altın Bozdur / Sat</h3><button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <div class="xs muted"><strong>${esc(item.title)}</strong> • Mevcut: ${t.unit === 'gr' ? fmtGrams(units) : (units + ' adet')}</div>
      <div><label class="field-lbl">Bozdurulan Miktar (${t.unit === 'gr' ? 'Gram' : 'Adet'})</label><input id="gs-qty" required type="text" inputmode="decimal" value="${String(units).replace('.', ',')}" oninput="const q=parseAmount(this.value);if(q>0&&${curUnit}>0)document.getElementById('gs-total').value=(q*${curUnit}).toFixed(2).replace('.',',')" /></div>
      <div><label class="field-lbl">Toplam Satış Tutarı (${state.settings.currency})</label><input id="gs-total" required type="text" inputmode="decimal" value="${totalVal > 0 ? totalVal.toFixed(2).replace('.', ',') : ''}" style="font-size:18px;font-weight:800;" /></div>
      <label class="row xs bold"><input id="gs-credit" type="checkbox" checked /> Satış tutarını kasaya gelir olarak ekle</label>
      <div><label class="field-lbl">Aktarılacak Hesap / Kasa</label><select id="gs-acc">${state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>
      <button type="submit" class="btn-primary full" style="background:#16a34a;">Satışı Onayla</button>
    </form>`);
}
function submitGoldSell(e, itemId) {
  e.preventDefault();
  const item = state.goldItems.find(x => x.id === itemId); if (!item) return;
  const t = goldTypeById(item.typeId), sellQty = parseAmount(document.getElementById('gs-qty').value), totalAmount = parseAmount(document.getElementById('gs-total').value), maxUnits = goldItemUnits(item);
  if (!sellQty || sellQty <= 0 || sellQty > maxUnits + 0.001) return toast('Mevcut miktardan fazla bozdurulamaz.');
  if (!totalAmount || totalAmount <= 0) return toast('Geçerli satış tutarı girin.');
  if (document.getElementById('gs-credit').checked) {
    const accId = document.getElementById('gs-acc').value;
    if (accId) state.transactions.unshift({ id: uid('tx'), type: 'income', amount: totalAmount, accountId: accId, toAccountId: null, categoryId: 'c_other_in', title: 'Altın Bozdurma: ' + item.title, note: (t.unit === 'gr' ? fmtGrams(sellQty) : (sellQty + ' adet')) + ' satıldı', date: todayISO() });
  }
  const rem = maxUnits - sellQty;
  if (rem <= 0.005) state.goldItems = state.goldItems.filter(x => x.id !== itemId);
  else if (t.unit === 'gr') { item.grams = Number(rem.toFixed(4)); item.count = 1; }
  else item.count = Number(rem.toFixed(4));
  saveState(); closeModal(); render(); toast('Altın bozduruldu.');
}

// ---- FX Modals ----
function openFxRatesModal() {
  showModal(`
    <form onsubmit="submitFxRates(event)" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Güncel Döviz Kurları (${state.settings.currency})</h3><button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <div class="col" style="gap:9px;">
        ${FX_CURRENCIES.map(c => {
          const val = fxRate(c.code);
          return `<div class="row-between" style="gap:10px;"><label class="xs bold" style="flex:1.2;">${c.flag} ${c.label}</label><input id="fxr-${c.code}" type="text" inputmode="decimal" value="${val > 0 ? val.toFixed(2).replace('.', ',') : ''}" placeholder="0,00" style="flex:1;text-align:right;font-weight:700;" /></div>`;
        }).join('')}
      </div>
      <button type="submit" class="btn-primary full" style="background:#2563eb;">Kurları Kaydet</button>
    </form>`);
}
function submitFxRates(e) {
  e.preventDefault();
  for (const c of FX_CURRENCIES) {
    const v = parseAmount(document.getElementById('fxr-' + c.code).value);
    state.fxRates[c.code] = (v && v > 0) ? v : 0;
  }
  state.fxRates.updatedAt = todayISO();
  state.fxRates.source = 'Elle Girildi';
  saveState(); closeModal();
  if (typeof evaluatePriceAlerts === 'function') evaluatePriceAlerts({ notify: true });
  render(); toast('Döviz kurları kaydedildi.');
}

function onFxCodeChange(code) {
  const buyEl = document.getElementById('fx-buy');
  if (!buyEl || buyEl.dataset.touched) return;
  const r = fxRate(code);
  buyEl.value = r > 0 ? r.toFixed(2).replace('.', ',') : '';
}
function openFxItemModal(editId) {
  const item = editId ? state.fxItems.find(x => x.id === editId) : null;
  const code = item ? item.code : 'USD';
  const curRate = fxRate(code);
  showModal(`
    <form onsubmit="submitFxItem(event,'${item ? item.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">${item ? 'Döviz Kaydını Düzenle' : 'Yeni Döviz Ekle'}</h3><div class="row">${item ? `<button type="button" class="btn-danger-soft" onclick="deleteFxItem('${item.id}')">Sil</button>` : ''}<button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div></div>
      <div><label class="field-lbl">Döviz Türü</label><select id="fx-code" onchange="${item ? '' : 'onFxCodeChange(this.value)'}">${FX_CURRENCIES.map(c => `<option value="${c.code}" ${c.code === code ? 'selected' : ''}>${c.flag} ${c.label}</option>`).join('')}</select></div>
      <div><label class="field-lbl">Açıklama</label><input id="fx-title" value="${esc(item ? item.title : '')}" placeholder="Örn: Nakit Dolar, Banka Euro" /></div>
      <div class="grid-2">
        <div><label class="field-lbl">Miktar</label><input id="fx-amount" required type="text" inputmode="decimal" value="${item ? String(item.amount).replace('.', ',') : ''}" placeholder="Örn: 500" style="font-size:18px;font-weight:800;" /></div>
        <div><label class="field-lbl">Alış Kuru (isteğe bağlı)</label><input id="fx-buy" type="text" inputmode="decimal" value="${item && item.buyRate ? String(item.buyRate).replace('.', ',') : (curRate > 0 && !item ? curRate.toFixed(2).replace('.', ',') : '')}" placeholder="1 birim ₺" oninput="this.dataset.touched='1'" /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Tarih</label><input id="fx-date" type="date" value="${item && item.date ? item.date : todayISO()}" /></div>
        <div><label class="field-lbl">Not</label><input id="fx-note" value="${esc(item ? item.note : '')}" placeholder="İsteğe bağlı" /></div>
      </div>
      ${!item ? `
        <label class="row xs bold"><input id="fx-deduct" type="checkbox" onchange="document.getElementById('fx-acc-wrap').style.display=this.checked?'block':'none'" /> Alış tutarını kasadan gider olarak düş</label>
        <div id="fx-acc-wrap" style="display:none;"><label class="field-lbl">Ödenen Hesap / Kasa</label><select id="fx-acc">${state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>` : ''}
      <button type="submit" class="btn-primary full" style="background:#2563eb;">Kaydet</button>
    </form>`);
}
function submitFxItem(e, editId) {
  e.preventDefault();
  const code = document.getElementById('fx-code').value;
  const amount = parseAmount(document.getElementById('fx-amount').value);
  if (!amount || amount <= 0) return toast('Geçerli miktar girin.');
  const title = document.getElementById('fx-title').value.trim() || fxInfo(code).label;
  const buyVal = parseAmount(document.getElementById('fx-buy').value);
  const buyRate = (buyVal && buyVal > 0) ? buyVal : 0;
  const date = document.getElementById('fx-date').value || todayISO();
  const note = document.getElementById('fx-note').value.trim();
  const obj = { id: editId || uid('fx'), code, title, amount, buyRate, date, note };
  if (editId) { const i = state.fxItems.findIndex(x => x.id === editId); if (i >= 0) state.fxItems[i] = obj; }
  else {
    state.fxItems.unshift(obj);
    const ded = document.getElementById('fx-deduct');
    if (ded && ded.checked) {
      const spend = amount * (buyRate || fxRate(code));
      const accId = document.getElementById('fx-acc').value;
      if (spend > 0 && accId) state.transactions.unshift({ id: uid('tx'), type: 'expense', amount: spend, accountId: accId, toAccountId: null, categoryId: 'c_other_ex', title: 'Döviz Alışı: ' + title, note: amount + ' ' + code, date });
    }
  }
  saveState(); closeModal(); render(); toast('Döviz kaydı kaydedildi.');
}
function deleteFxItem(id, confirmed) {
  if (!confirmed) return openConfirmModal('Döviz Kaydını Sil', 'Bu döviz kaydı portföyden silinecek. Emin misiniz?', () => deleteFxItem(id, true));
  state.fxItems = state.fxItems.filter(x => x.id !== id); saveState(); closeModal(); render(); toast('Döviz kaydı silindi.');
}

function openFxSellModal(itemId) {
  const item = state.fxItems.find(x => x.id === itemId); if (!item) return;
  const rate = fxRate(item.code), totalVal = item.amount * rate;
  showModal(`
    <form onsubmit="submitFxSell(event,'${item.id}')" class="col" style="gap:11px;">
      <div class="row-between"><h3 style="margin:0;font-size:16px;font-weight:800;">Döviz Bozdur (${item.code})</h3><button type="button" class="btn-muted" onclick="closeModal()">Kapat</button></div>
      <div class="xs muted"><strong>${esc(item.title)}</strong> • Mevcut: ${item.amount} ${item.code}</div>
      <div><label class="field-lbl">Bozdurulan Miktar (${item.code})</label><input id="fxs-qty" required type="text" inputmode="decimal" value="${String(item.amount).replace('.', ',')}" oninput="const q=parseAmount(this.value);if(q>0&&${rate}>0)document.getElementById('fxs-total').value=(q*${rate}).toFixed(2).replace('.',',')" /></div>
      <div><label class="field-lbl">Toplam Tutar (${state.settings.currency})</label><input id="fxs-total" required type="text" inputmode="decimal" value="${totalVal > 0 ? totalVal.toFixed(2).replace('.', ',') : ''}" style="font-size:18px;font-weight:800;" /></div>
      <label class="row xs bold"><input id="fxs-credit" type="checkbox" checked /> Satış tutarını kasaya gelir olarak ekle</label>
      <div><label class="field-lbl">Aktarılacak Hesap / Kasa</label><select id="fxs-acc">${state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>
      <button type="submit" class="btn-primary full" style="background:#16a34a;">Bozdurmayı Onayla</button>
    </form>`);
}
function submitFxSell(e, itemId) {
  e.preventDefault();
  const item = state.fxItems.find(x => x.id === itemId); if (!item) return;
  const sellQty = parseAmount(document.getElementById('fxs-qty').value);
  const totalAmount = parseAmount(document.getElementById('fxs-total').value);
  if (!sellQty || sellQty <= 0 || sellQty > item.amount + 0.001) return toast('Mevcut miktardan fazla bozdurulamaz.');
  if (!totalAmount || totalAmount <= 0) return toast('Geçerli tutar girin.');
  if (document.getElementById('fxs-credit').checked) {
    const accId = document.getElementById('fxs-acc').value;
    if (accId) state.transactions.unshift({ id: uid('tx'), type: 'income', amount: totalAmount, accountId: accId, toAccountId: null, categoryId: 'c_other_in', title: 'Döviz Bozdurma: ' + item.title, note: sellQty + ' ' + item.code, date: todayISO() });
  }
  const rem = item.amount - sellQty;
  if (rem <= 0.005) state.fxItems = state.fxItems.filter(x => x.id !== itemId);
  else item.amount = Number(rem.toFixed(4));
  saveState(); closeModal(); render(); toast('Döviz bozduruldu.');
}

// ---- Live Gold + FX Fetch (Primary: Türkiye Piyasası Trunçgil Alış/Satış, Fallback: Global Spot) ----
async function fetchLiveGoldAndFx() {
  const b1 = document.getElementById('btn-fetch-gold'), b2 = document.getElementById('btn-fetch-fx');
  if (b1) { b1.disabled = true; b1.textContent = 'Güncelleniyor...'; }
  if (b2) { b2.disabled = true; b2.textContent = 'Güncelleniyor...'; }

  const mode = state.settings.priceMode === 'sell' ? 'sell' : 'buy';
  const primaryField = mode === 'sell' ? 'Satış' : 'Alış';
  const fallbackField = mode === 'sell' ? 'Alış' : 'Satış';
  const modeLabel = mode === 'sell' ? 'Satış' : 'Alış';

  function readTrPrice(obj, key) {
    const row = obj && obj[key];
    if (!row || typeof row !== 'object') return 0;
    const v1 = parseAmount(row[primaryField]);
    if (v1 && v1 > 0) return Number(v1.toFixed(2));
    const v2 = parseAmount(row[fallbackField]);
    return (v2 && v2 > 0) ? Number(v2.toFixed(2)) : 0;
  }

  // 1. Primary for TRY (₺): Real Turkish Market (Trunçgil JSON — Kapalıçarşı/Sarrafiye Alış/Satış)
  if ((state.settings.currency || '₺') === '₺') {
    try {
      const res = await fetch('https://finans.truncgil.com/today.json', { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        const gram24 = readTrPrice(d, 'gram-altin');
        if (gram24 > 0) {
          const mapGold = {
            gram24: 'gram-altin',
            bilezik22: '22-ayar-bilezik',
            ceyrek: 'ceyrek-altin',
            yarim: 'yarim-altin',
            tam: 'tam-altin',
            ata: 'ata-altin',
            gremse: 'gremse-altin',
            besli: 'besli-altin',
            resat: 'resat-altin',
            hamit: 'hamit-altin',
            hasAltin: 'gram-has-altin',
            ayar18: '18-ayar-altin',
            ayar14: '14-ayar-altin',
            gumus: 'gumus'
          };
          const ataLive = readTrPrice(d, 'ata-altin') || readTrPrice(d, 'cumhuriyet-altini');
          for (const t of GOLD_TYPES) {
            let p = mapGold[t.id] ? readTrPrice(d, mapGold[t.id]) : 0;
            if (!p && t.id === 'ata') p = ataLive;
            if (!p && t.id === 'gremse') p = readTrPrice(d, 'ikibucuk-altin');
            if (!p && t.id === 'ataBesli' && ataLive > 0) p = Number((ataLive * 5).toFixed(2));
            if (!p && t.ratioFrom24 > 0) p = Number((gram24 * t.ratioFrom24).toFixed(2));
            if (p > 0) state.goldPrices[t.id] = p;
          }
          const stamp = (d && d.Update_Date) || todayISO();
          const srcLabel = 'TR Piyasa (' + modeLabel + ')';
          state.goldPrices.updatedAt = stamp;
          state.goldPrices.source = srcLabel;

          for (const c of FX_CURRENCIES) {
            const r = readTrPrice(d, c.code);
            if (r > 0) state.fxRates[c.code] = r;
          }
          state.fxRates.updatedAt = stamp;
          state.fxRates.source = srcLabel;

          saveState();
          if (typeof evaluatePriceAlerts === 'function') evaluatePriceAlerts({ notify: true });
          render();
          toast(`Türkiye piyasası (${modeLabel}) fiyatları güncellendi!`);
          return;
        }
      }
    } catch (e) {}
  }

  // 2. Automatic Fallback (or non-TRY currency): International Spot currency-api
  async function fetchFirst(path) {
    const bases = ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/', 'https://latest.currency-api.pages.dev/v1/currencies/'];
    for (const base of bases) {
      try { const res = await fetch(base + path, { cache: 'no-store' }); if (res.ok) return await res.json(); } catch (e) {}
    }
    return null;
  }

  try {
    const curCode = state.settings.currency === '$' ? 'usd' : state.settings.currency === '€' ? 'eur' : state.settings.currency === '£' ? 'gbp' : 'try';
    const [xauData, xagData, usdData, eurData, gbpData, chfData] = await Promise.all([
      fetchFirst('xau.json'), fetchFirst('xag.json'), fetchFirst('usd.json'), fetchFirst('eur.json'), fetchFirst('gbp.json'), fetchFirst('chf.json')
    ]);
    const xauPerOz = Number(xauData && xauData.xau && xauData.xau[curCode]);
    if (!xauPerOz || xauPerOz <= 0) throw new Error('offline');

    const gram24 = xauPerOz / 31.1034768;
    const xagPerOz = Number(xagData && xagData.xag && xagData.xag[curCode]);
    const gramSilver = (xagPerOz && xagPerOz > 0) ? (xagPerOz / 31.1034768) : 0;

    state.goldPrices.gram24 = Number(gram24.toFixed(2));
    for (const t of GOLD_TYPES) {
      if (t.id === 'gram24') continue;
      if (t.id === 'gumus') { if (gramSilver > 0) state.goldPrices.gumus = Number(gramSilver.toFixed(2)); }
      else if (t.ratioFrom24 > 0) state.goldPrices[t.id] = Number((gram24 * t.ratioFrom24).toFixed(2));
    }
    const dateStamp = (xauData && xauData.date) || todayISO();
    state.goldPrices.updatedAt = dateStamp;
    state.goldPrices.source = 'Uluslararası Spot';

    if (usdData && usdData.usd && usdData.usd[curCode]) state.fxRates.USD = Number(usdData.usd[curCode].toFixed(2));
    if (eurData && eurData.eur && eurData.eur[curCode]) state.fxRates.EUR = Number(eurData.eur[curCode].toFixed(2));
    if (gbpData && gbpData.gbp && gbpData.gbp[curCode]) state.fxRates.GBP = Number(gbpData.gbp[curCode].toFixed(2));
    if (chfData && chfData.chf && chfData.chf[curCode]) state.fxRates.CHF = Number(chfData.chf[curCode].toFixed(2));
    state.fxRates.updatedAt = dateStamp;
    state.fxRates.source = 'Uluslararası Spot';

    saveState();
    if (typeof evaluatePriceAlerts === 'function') evaluatePriceAlerts({ notify: true });
    render();
    toast('Altın ve döviz kurları güncellendi!');
  } catch (e) {
    if (b1) { b1.disabled = false; b1.textContent = '↻ Fiyatları Güncelle'; }
    if (b2) { b2.disabled = false; b2.textContent = '↻ Kurları Güncelle'; }
    toast('İnternet bağlantısı yok — fiyatları elle girebilirsiniz.');
  }
}

// ---- Reset All Data Modal ----
function openResetConfirmModal() {
  showModal(`
    <div class="col" style="gap:12px;">
      <h3 style="margin:0;font-size:16px;font-weight:800;color:#dc2626;">Tüm Verileri Sıfırla</h3>
      <div class="xs muted">Cihazdaki tüm gelir, gider, mevduat, kira, borç, ödeme, bütçe, altın ve döviz kayıtları kalıcı olarak silinecek ve temiz başlangıç yapılacaktır. Öncesinde JSON yedek almanız önerilir.</div>
      <div class="grid-2">
        <button class="chip" style="justify-content:center;padding:11px;" onclick="closeModal()">Vazgeç</button>
        <button class="btn-primary full" style="background:#dc2626;" onclick="executeResetAllData()">Evet, Sıfırla</button>
      </div>
    </div>`);
}
function executeResetAllData() {
  const pinHash = state.settings.pinHash;
  const theme = state.settings.theme;
  state = normalizeState(null);
  state.settings.pinHash = pinHash;
  state.settings.theme = theme;
  idbClearAll().then(() => saveState()).catch(() => saveState());
  closeModal(); render(); toast('Tüm veriler sıfırlandı.');
}

// ---- Backups & CSV Exports ----
function downloadBlob(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportJsonBackup() {
  state.settings.lastBackupAt = todayISO();
  saveState();
  downloadBlob('kasa_defterim_yedek_' + todayISO() + '.json', JSON.stringify({ app: 'kasa_defterim_local', version: 4, exportedAt: new Date().toISOString(), state }, null, 2), 'application/json');
  render();
  toast('JSON yedeği indirildi.');
}
function setBackupInterval(days) {
  state.settings.backupIntervalDays = [7, 15, 30].includes(Number(days)) ? Number(days) : 30;
  saveState();
  render();
  const lbl = state.settings.backupIntervalDays === 7 ? 'Haftalık (7 gün)' : state.settings.backupIntervalDays === 15 ? '15 günde bir' : 'Aylık (30 gün)';
  toast('Yedekleme sıklığı: ' + lbl);
}
function saveBackupEmail(val) {
  state.settings.backupEmail = String(val || '').trim();
  saveState();
  toast(state.settings.backupEmail ? 'Yedek e-posta adresi kaydedildi.' : 'Yedek e-posta adresi temizlendi.');
}
async function shareBackupByEmail() {
  const emailEl = document.getElementById('set-bkp-email');
  if (emailEl && emailEl.value && emailEl.value.trim()) state.settings.backupEmail = emailEl.value.trim();
  const today = todayISO();
  const filename = 'kasa_defterim_yedek_' + today + '.json';
  state.settings.lastBackupAt = today;
  saveState();
  const payload = JSON.stringify({ app: 'kasa_defterim_local', version: 4, exportedAt: new Date().toISOString(), state }, null, 2);
  const snap = computeRealNetWorthSnapshot();
  const emailHint = state.settings.backupEmail ? ('\nHedef E-posta: ' + state.settings.backupEmail) : '';
  const summaryText = `Kasa Defterim Tam Yedek (${fmtDateShort(today)})\nGerçek Net Servet: ${fmtMoney(snap.realNetWorth, { forceShow: true })}\nHesap: ${state.accounts.length} • Mevduat: ${state.deposits.length} • İşlem: ${state.transactions.length}${emailHint}\n\nGeri yüklemek için: Kasa Defterim → Ayarlar → JSON Yedekten Geri Yükle`;

  try {
    if (typeof File !== 'undefined' && navigator.share) {
      const file = new File([payload], filename, { type: 'application/json' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kasa Defterim Yedeği (' + today + ')',
          text: summaryText,
          files: [file]
        });
        render();
        toast('Yedek paylaşım penceresinden gönderildi!');
        return;
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      render();
      return;
    }
  }

  // Fallback for browsers without native file sharing: download JSON + open Mail composer
  downloadBlob(filename, payload, 'application/json');
  render();
  const to = encodeURIComponent(state.settings.backupEmail || '');
  const subj = encodeURIComponent('Kasa Defterim Yedeği (' + today + ')');
  const body = encodeURIComponent(summaryText + '\n\n(İndirilen ' + filename + ' dosyasını bu e-postaya ekleyip kendinize gönderin.)');
  try { window.location.href = `mailto:${to}?subject=${subj}&body=${body}`; } catch (e) {}
  toast('JSON indirildi ve Mail uygulaması açıldı.');
}
function exportBackupReminderCalendar() {
  const emailEl = document.getElementById('set-bkp-email');
  if (emailEl && emailEl.value && emailEl.value.trim()) { state.settings.backupEmail = emailEl.value.trim(); saveState(); }
  const interval = Number(state.settings.backupIntervalDays) || 30;
  const rrule = interval === 7 ? 'FREQ=WEEKLY' : interval === 15 ? 'FREQ=WEEKLY;INTERVAL=2' : 'FREQ=MONTHLY';
  const startIso = interval === 30 ? addMonthsISO(todayISO(), 1) : addDaysISO(todayISO(), interval === 7 ? 7 : 14);
  const perLbl = interval === 7 ? 'Haftalık' : interval === 15 ? '15 Günlük' : 'Aylık';
  const toNote = state.settings.backupEmail ? (' Hedef mail: ' + state.settings.backupEmail + '.') : '';
  downloadIcs('kasa_yedekleme_alarmi.ics', [{
    date: startIso,
    title: `💾 Kasa Defterim ${perLbl} Yedek Zamanı (Mail / iCloud)`,
    description: `Kasa Defterim uygulamasını açıp Ayarlar → Mail / iCloud ile Yedekle butonuna basarak .json yedeğinizi gönderin.${toNote}`,
    rrule,
    remindDays: [0]
  }]);
}
function csvEsc(v) { const s = String(v == null ? '' : v).replace(/[\r\n]+/g, ' '); return /[;",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function exportTransactionsCsv() {
  const lines = ['\uFEFFTarih;Tür;Başlık;Kategori;Hesap;Hedef Hesap;Tutar;Para Birimi;Not'];
  for (const tx of state.transactions) {
    const sgn = tx.type === 'expense' ? -tx.amount : tx.amount;
    lines.push([tx.date, tx.type === 'income' ? 'Gelir' : tx.type === 'expense' ? 'Gider' : 'Transfer', csvEsc(tx.title), csvEsc(catById(tx.categoryId)?.name || ''), csvEsc(accById(tx.accountId)?.name || ''), csvEsc(accById(tx.toAccountId)?.name || ''), sgn.toFixed(2).replace('.', ','), state.settings.currency, csvEsc(tx.note || '')].join(';'));
  }
  downloadBlob('kasa_islemler_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('İşlemler CSV olarak indirildi.');
}
function exportDebtsCsv() {
  const lines = ['\uFEFFTür;Kişi;Toplam;Ödenen;Kalan;Para Birimi;Durum;Vade;Not'];
  for (const d of state.debts) {
    lines.push([d.direction === 'payable' ? 'Borcum' : 'Alacağım', csvEsc(d.personName), d.totalAmount.toFixed(2).replace('.', ','), (d.paidAmount || 0).toFixed(2).replace('.', ','), debtRemaining(d).toFixed(2).replace('.', ','), state.settings.currency, d.isSettled ? 'Kapandı' : 'Açık', d.dueDate || '', csvEsc(d.note || '')].join(';'));
  }
  downloadBlob('kasa_borc_alacak_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Borç/Alacak CSV olarak indirildi.');
}
function exportGoldCsv() {
  const lines = ['\uFEFFTarih;Tür;Başlık;Adet;Toplam Gram;Has Gram;Güncel Birim Fiyat;Güncel Toplam Değer;Alış Maliyeti;Kâr/Zarar;Not'];
  for (const item of state.goldItems) {
    const t = goldTypeById(item.typeId), cur = goldItemCurrentValue(item), cost = goldItemCost(item), prof = cost > 0 ? (cur - cost) : 0;
    lines.push([item.date || '', t.label, csvEsc(item.title), String(item.count || 1).replace('.', ','), goldItemTotalGrams(item).toFixed(2).replace('.', ','), goldItemPureGrams(item).toFixed(2).replace('.', ','), goldUnitPrice(item.typeId).toFixed(2).replace('.', ','), cur.toFixed(2).replace('.', ','), cost.toFixed(2).replace('.', ','), prof.toFixed(2).replace('.', ','), csvEsc(item.note || '')].join(';'));
  }
  downloadBlob('kasa_altin_portfoy_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Altın portföyü CSV olarak indirildi.');
}
function exportFxCsv() {
  const lines = ['\uFEFFTarih;Döviz;Başlık;Miktar;Güncel Kur;Güncel Değer;Alış Kuru;Kâr/Zarar;Not'];
  for (const item of state.fxItems) {
    const cur = fxItemValue(item), cost = fxItemCost(item), prof = cost > 0 ? (cur - cost) : 0;
    lines.push([item.date || '', item.code, csvEsc(item.title), String(item.amount).replace('.', ','), fxRate(item.code).toFixed(2).replace('.', ','), cur.toFixed(2).replace('.', ','), Number(item.buyRate || 0).toFixed(2).replace('.', ','), prof.toFixed(2).replace('.', ','), csvEsc(item.note || '')].join(';'));
  }
  downloadBlob('kasa_doviz_portfoy_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Döviz portföyü CSV olarak indirildi.');
}

// ---- Offline-Safe 1-Tap App Update ----
async function checkAppUpdate() {
  if (!navigator.onLine) return toast('İnternet yok — çevrimdışı önbelleğiniz korundu.');
  toast('Bağlantı kontrol ediliyor...');
  try {
    const probe = await fetch('./sw.js?ping=' + Date.now(), { cache: 'no-store' });
    if (!probe.ok) throw new Error('offline');
  } catch (e) {
    return toast('Sunucuya ulaşılamadı — çevrimdışı önbellek korundu.');
  }
  toast('En son sürüm yükleniyor (verileriniz korunur)...');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update().catch(() => {})));
    }
  } catch (e) {}
  setTimeout(() => {
    const u = new URL(window.location.href);
    u.searchParams.set('v', String(Date.now()));
    window.location.replace(u.toString());
  }, 450);
}

// ---- PIN Lock ----
let pinMode = 'unlock', pinEntered = '', pinFirst = null;
function simpleHash(pin) {
  let h = 2166136261, s = 'kd_salt_v1:' + pin;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function startPinFlow(mode) {
  pinMode = mode; pinEntered = ''; pinFirst = null;
  document.getElementById('pin-error').textContent = '';
  document.getElementById('pin-cancel-btn').style.visibility = mode === 'unlock' ? 'hidden' : 'visible';
  updatePinHeader(); renderPinDots();
  document.getElementById('pin-overlay').classList.add('open');
}
function updatePinHeader() {
  const t = document.getElementById('pin-title'), s = document.getElementById('pin-subtitle');
  if (pinMode === 'unlock') { t.textContent = 'Kasa Defterim'; s.textContent = 'Devam etmek için 4 haneli PIN kodunuzu girin'; }
  else if (pinMode === 'setup') { t.textContent = pinFirst ? "PIN'i Tekrar Girin" : 'Yeni PIN Oluştur'; s.textContent = pinFirst ? 'Onaylamak için aynı kodu girin' : '4 haneli bir güvenlik kodu belirleyin'; }
  else { t.textContent = "Mevcut PIN'i Girin"; s.textContent = 'PIN kilidini kapatmak için doğrulayın'; }
}
function renderPinDots() {
  document.getElementById('pin-dots').innerHTML = [0,1,2,3].map(i => `<span class="pin-dot ${i < pinEntered.length ? 'filled' : ''}"></span>`).join('');
}
function cancelPinModal() { if (pinMode !== 'unlock') document.getElementById('pin-overlay').classList.remove('open'); }
function pinBackspace() { pinEntered = pinEntered.slice(0, -1); renderPinDots(); }
function pinDigit(d) {
  if (pinEntered.length >= 4) return;
  pinEntered += d; document.getElementById('pin-error').textContent = ''; renderPinDots();
  if (pinEntered.length < 4) return;
  const code = pinEntered;
  setTimeout(() => {
    if (pinMode === 'unlock') {
      if (simpleHash(code) === state.settings.pinHash) document.getElementById('pin-overlay').classList.remove('open');
      else { pinEntered = ''; renderPinDots(); document.getElementById('pin-error').textContent = 'Hatalı PIN. Tekrar deneyin.'; }
    } else if (pinMode === 'setup') {
      if (!pinFirst) { pinFirst = code; pinEntered = ''; updatePinHeader(); renderPinDots(); }
      else if (pinFirst === code) { state.settings.pinHash = simpleHash(code); saveState(); cancelPinModal(); render(); toast('PIN kilidi etkinleştirildi.'); }
      else { pinFirst = null; pinEntered = ''; updatePinHeader(); renderPinDots(); document.getElementById('pin-error').textContent = 'Kodlar eşleşmedi. Baştan deneyin.'; }
    } else {
      if (simpleHash(code) === state.settings.pinHash) { state.settings.pinHash = null; saveState(); cancelPinModal(); render(); toast('PIN kilidi kapatıldı.'); }
      else { pinEntered = ''; renderPinDots(); document.getElementById('pin-error').textContent = 'Hatalı PIN.'; }
    }
  }, 120);
}

// ---- Boot ----
let _booted = false;
function bootApp() {
  if (_booted) return;
  _booted = true;
  document.getElementById('modal-root').addEventListener('click', e => { if (e.target.id === 'modal-root') closeModal(); });
  document.getElementById('json-file-input').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
    try {
      const p = JSON.parse(await file.text());
      if (p.app !== 'kasa_defterim_local' || !p.state || !p.state.accounts) throw new Error();
      state = normalizeState(p.state);
      saveState(); render(); toast('Yedek başarıyla geri yüklendi.');
    } catch (err) { toast('Yedek dosyası okunamadı.'); }
  });

  applyTheme();
  processAutoRecurring();
  render();
  initPersistentStorage();
  if (state.settings.pinHash) startPinFlow('unlock');

  if ('serviceWorker' in navigator) {
    let swRefreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swRefreshing) return;
      swRefreshing = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => reg.update().catch(() => {})).catch(() => {});
    });
  }
}
