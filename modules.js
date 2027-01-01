'use strict';

// ============================================================================
// Kasa Defterim v4.0 Modules:
// - Vadeli Mevduat / Faiz Takibi (Banka, Ana Para, Faiz %, Stopaj, Net Getiri)
// - Kira Geliri Takibi (Mülk/Kiracı, Tahsilat Günü, Ödendi/Gecikti)
// - Gelişmiş Ödeme, Fatura & Kredi Taksiti Takibi
// - Altın & Döviz Hedef Fiyat Alarmları
// - Özel Hatırlatma Günleri (7g / 3g / 1g / Tam Günü) & Çevrimdışı iOS .ics
// ============================================================================

const BANK_SUGGESTIONS = [
  'Ziraat Bankası', 'Garanti BBVA', 'İş Bankası', 'VakıfBank', 'Halkbank',
  'Akbank', 'Yapı Kredi', 'Enpara', 'QNB', 'DenizBank', 'ING', 'Fibabanka', 'Kuveyt Türk'
];

const RECURRING_KINDS = {
  bill: { label: 'Fatura', icon: '🧾', color: '#d97706' },
  loan: { label: 'Kredi Taksiti', icon: '🏦', color: '#dc2626' },
  dues: { label: 'Aidat', icon: '🏢', color: '#7c3aed' },
  tax: { label: 'Sigorta / Vergi', icon: '🛡️', color: '#2563eb' },
  subscription: { label: 'Abonelik', icon: '📱', color: '#0891b2' },
  other: { label: 'Diğer', icon: '📌', color: '#64748b' }
};

const REMIND_OPTIONS = [
  { days: 7, label: '7 gün önce' },
  { days: 3, label: '3 gün önce' },
  { days: 1, label: '1 gün önce' },
  { days: 0, label: 'Tam gününde' }
];

function normalizeRemindDays(arr, fallback) {
  const fb = Array.isArray(fallback) && fallback.length ? fallback : [3, 0];
  if (!Array.isArray(arr) || !arr.length) return fb.slice();
  const clean = [...new Set(arr.map(Number).filter(n => !isNaN(n) && n >= 0 && n <= 30))].sort((a, b) => b - a);
  return clean.length ? clean : fb.slice();
}

function defaultRemindDays() {
  return normalizeRemindDays(state.settings && state.settings.defaultRemindDays, [3, 0]);
}

function formatRemindSummary(days) {
  const list = normalizeRemindDays(days, defaultRemindDays());
  return list.map(d => (d === 0 ? 'Tam günü' : d + ' gün kala')).join(' + ');
}

function renderRemindDaysPicker(prefix, selectedDays) {
  const sel = new Set(normalizeRemindDays(selectedDays, defaultRemindDays()));
  return `
    <div>
      <label class="field-lbl">Hatırlatma Günleri (iPhone Alarm & Uygulama)</label>
      <div class="remind-grid">
        ${REMIND_OPTIONS.map(o => `
          <label class="remind-opt">
            <input type="checkbox" id="${prefix}-rd-${o.days}" ${sel.has(o.days) ? 'checked' : ''} />
            <span>${o.label}</span>
          </label>`).join('')}
      </div>
    </div>`;
}

function readRemindDaysPicker(prefix) {
  const out = [];
  for (const o of REMIND_OPTIONS) {
    const el = document.getElementById(prefix + '-rd-' + o.days);
    if (el && el.checked) out.push(o.days);
  }
  return out.length ? out.sort((a, b) => b - a) : [0];
}

function addDaysISO(iso, days) {
  const p = String(iso || todayISO()).slice(0, 10).split('-').map(Number);
  const d = new Date(p[0], p[1] - 1, p[2] + Number(days || 0));
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function daysBetweenISO(startIso, endIso) {
  if (!startIso || !endIso) return 0;
  const a = startIso.slice(0, 10).split('-').map(Number);
  const b = endIso.slice(0, 10).split('-').map(Number);
  const d1 = new Date(a[0], a[1] - 1, a[2]);
  const d2 = new Date(b[0], b[1] - 1, b[2]);
  return Math.max(1, Math.round((d2 - d1) / 86400000));
}

// TL Vadeli Mevduat Resmi Stopaj Oranları (9 Temmuz 2025 RG 32951 — 10041 sayılı CB Kararı)
// 6 aya kadar (6 ay dahil): %17,5 | 1 yıla kadar (1 yıl dahil): %15 | 1 yıldan uzun: %10
function suggestStopajRate(termDays) {
  const d = Number(termDays) || 32;
  if (d <= 183) return 17.5;
  if (d <= 365) return 15;
  return 10;
}

// ============================================================================
// 1. VADELİ MEVDUAT / FAİZ TAKİBİ
// ============================================================================
function depositMetrics(dep) {
  const principal = Math.max(0, Number(dep.principal) || 0);
  const annualRate = Math.max(0, Number(dep.annualRate) || 0);
  const taxRate = Math.max(0, Number(dep.taxRate) || 0);
  const termDays = Math.max(1, Number(dep.termDays) || daysBetweenISO(dep.startDate, dep.maturityDate));
  const maturityDate = dep.maturityDate || addDaysISO(dep.startDate || todayISO(), termDays);
  const grossInterest = Math.round(principal * (annualRate / 100) * (termDays / 365) * 100) / 100;
  const taxAmount = Math.round(grossInterest * (taxRate / 100) * 100) / 100;
  const netInterest = Math.round((grossInterest - taxAmount) * 100) / 100;
  const maturityTotal = Math.round((principal + netInterest) * 100) / 100;
  const daysLeft = daysUntil(maturityDate);
  const elapsed = Math.max(0, termDays - Math.max(0, daysLeft || 0));
  const progressPct = Math.min(100, Math.max(0, Math.round((elapsed / termDays) * 100)));
  return { principal, annualRate, taxRate, termDays, maturityDate, grossInterest, taxAmount, netInterest, maturityTotal, daysLeft, progressPct };
}

function depositPortfolioSummary() {
  let count = 0, totalPrincipal = 0, totalNetInterest = 0, totalMaturity = 0;
  let soonest = null;
  for (const dep of state.deposits) {
    if (dep.status === 'closed') continue;
    const m = depositMetrics(dep);
    count++;
    totalPrincipal += m.principal;
    totalNetInterest += m.netInterest;
    totalMaturity += m.maturityTotal;
    if (!soonest || (m.daysLeft !== null && m.daysLeft < soonest.daysLeft)) {
      soonest = { dep, daysLeft: m.daysLeft, maturityDate: m.maturityDate };
    }
  }
  return { count, totalPrincipal, totalNetInterest, totalMaturity, soonest };
}

function renderDepositsSection() {
  const sum = depositPortfolioSummary();
  const activeList = state.deposits.filter(d => d.status !== 'closed').sort((a, b) => (a.maturityDate || '').localeCompare(b.maturityDate || ''));
  const closedList = state.deposits.filter(d => d.status === 'closed');

  return `
    <section class="hero-deposit">
      <div class="hero-top">
        <span style="opacity:.92;font-weight:700;">Vadeli Mevduat — Vade Sonu Toplam</span>
        <span class="hero-pill">${sum.count} aktif mevduat</span>
      </div>
      <div class="hero-amount">${fmtMoney(sum.totalMaturity)}</div>
      <div class="hero-stats">
        <div class="hero-stat">
          <div class="hero-stat-lbl">Toplam Ana Para</div>
          <div class="hero-stat-val">${fmtMoney(sum.totalPrincipal)}</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-lbl">Net Faiz Getirisi</div>
          <div class="hero-stat-val" style="color:#bbf7d0;">${fmtMoney(sum.totalNetInterest, { showPlus: true })}</div>
        </div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" style="background:#4338ca;" onclick="openDepositModal()">+ Vadeli Mevduat Ekle</button>
      <button class="btn-primary full" onclick="exportAllDepositsCalendar()">🔔 Tümünü iPhone'a Aktar</button>
    </div>

    ${(() => {
      const iSum = computeInterestIncomeSummary(new Date().getFullYear() + '-01-01', new Date().getFullYear() + '-12-31');
      return `
        <button class="card card-pad row-between" style="text-align:left;width:100%;border-color:rgba(22,163,74,0.34);" onclick="openAnalyticsQueryModal({preset:'this_year',type:'income',catId:'c_interest_in',keyword:''})">
          <div class="grow">
            <div class="xs bold green">💰 ${new Date().getFullYear()} Faiz Geliri Özeti</div>
            <div class="xs muted" style="margin-top:2px;">Gerçekleşen: <strong class="green">${fmtMoney(iSum.realizedTotal)}</strong>${iSum.compoundInterest > 0 ? ' (Bileşik: ' + fmtMoney(iSum.compoundInterest) + ')' : ''} • Aktif Beklenen: <strong>${fmtMoney(iSum.pendingActiveInterest)}</strong></div>
          </div>
          <span class="xs bold green" style="flex-shrink:0;">Rapor ›</span>
        </button>`;
    })()}

    <button class="card card-pad row-between" style="text-align:left;width:100%;border-color:rgba(67,56,202,0.32);" onclick="openDepositCompareModal()">
      <div>
        <div class="xs bold indigo">⚖️ Bileşik Faiz & Vade Kıyaslama Aracı</div>
        <div class="xs muted" style="margin-top:2px;">32 gün %45 bileşik mi, 92 gün %43 mü daha kârlı? Anında kıyasla</div>
      </div>
      <span class="bold indigo">›</span>
    </button>

    <div class="col" style="gap:9px;">
      <div class="row-between">
        <h2 class="sec-title">Aktif Vadeli Mevduatlar</h2>
        ${state.deposits.length ? '<button class="btn-link" onclick="exportDepositsCsv()">CSV İndir</button>' : ''}
      </div>
      ${activeList.length ? activeList.map(dep => {
        const m = depositMetrics(dep);
        const dl = m.daysLeft;
        let badgeHtml = `<span class="badge-pill" style="background:rgba(79,70,229,0.14);color:#4f46e5;">${dl} gün kaldı</span>`;
        if (dl !== null && dl < 0) badgeHtml = `<span class="badge-pill" style="background:rgba(220,38,38,0.16);color:#dc2626;">Vade ${Math.abs(dl)} gün geçti!</span>`;
        else if (dl === 0) badgeHtml = `<span class="badge-pill" style="background:rgba(220,38,38,0.16);color:#dc2626;">Bugün vade sonu!</span>`;
        else if (dl !== null && dl <= 3) badgeHtml = `<span class="badge-pill" style="background:rgba(217,119,6,0.18);color:#b45309;">${dl} gün kaldı!</span>`;

        return `
          <div class="card card-pad col" style="gap:10px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openDepositModal('${dep.id}')">
                <div class="tx-badge" style="background:rgba(67,56,202,0.14);color:#4338ca;font-size:18px;">🏦</div>
                <div class="grow">
                  <div class="bold truncate">${esc(dep.bankName)}${dep.title ? ' • ' + esc(dep.title) : ''}</div>
                  <div class="xs muted">%${m.annualRate.toLocaleString('tr-TR')} • ${m.termDays} gün • Stopaj %${m.taxRate.toLocaleString('tr-TR')}</div>
                </div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                ${badgeHtml}
                <div class="xs muted" style="margin-top:3px;">${fmtDateShort(m.maturityDate)}</div>
              </div>
            </div>

            <div class="grid-3" style="background:var(--soft);border-radius:14px;padding:10px;text-align:center;">
              <div>
                <div class="xs muted">Ana Para</div>
                <div class="xs extrabold tabular" style="margin-top:2px;">${fmtMoney(m.principal)}</div>
              </div>
              <div>
                <div class="xs muted">Net Faiz</div>
                <div class="xs extrabold green tabular" style="margin-top:2px;">${fmtMoney(m.netInterest, { showPlus: true })}</div>
              </div>
              <div>
                <div class="xs muted">Vade Toplamı</div>
                <div class="xs extrabold indigo tabular" style="margin-top:2px;">${fmtMoney(m.maturityTotal)}</div>
              </div>
            </div>

            <div class="progress"><div class="progress-fill" style="width:${m.progressPct}%;background:#4338ca;"></div></div>

            <div class="row-between xs">
              <span class="muted">🔔 ${formatRemindSummary(dep.remindDays)}</span>
              <div class="row" style="gap:6px;">
                <button class="chip" style="padding:4px 8px;" onclick="exportDepositCalendar('${dep.id}')" title="iPhone Kilit Ekranı Alarmı">🔔 Alarm</button>
                <button onclick="openDepositSettleModal('${dep.id}')" style="background:rgba(22,163,74,0.15);color:#16a34a;padding:5px 10px;border-radius:10px;font-weight:700;">Vade İşlemi</button>
              </div>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz vadeli mevduat kaydı yok</div>
          <div class="xs muted" style="margin-top:4px;">Banka, ana para, faiz oranı ve vade gününü girin; net faiz getirinizi hesaplayıp vade sonuna 3 gün kala ve tam gününde iPhone'unuzda alarm çalsın.</div>
        </div>`}
    </div>

    ${closedList.length ? `
      <div class="col" style="gap:8px;">
        <h2 class="sec-title muted">Tamamlanan Mevduatlar (${closedList.length})</h2>
        <div class="card divide">
          ${closedList.slice(0, 6).map(dep => {
            const m = depositMetrics(dep);
            return `
              <button class="list-btn" onclick="openDepositModal('${dep.id}')">
                <div>
                  <div class="bold">${esc(dep.bankName)}${dep.title ? ' • ' + esc(dep.title) : ''}</div>
                  <div class="xs muted">✓ Kapandı • ${fmtDateShort(m.maturityDate)} • Ana: ${fmtMoney(m.principal)}</div>
                </div>
                <div style="text-align:right;">
                  <div class="xs extrabold green tabular">${fmtMoney(m.netInterest, { showPlus: true })}</div>
                  <div class="xs muted tabular">${fmtMoney(m.maturityTotal)}</div>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>` : ''}`;
}

function updateDepositPreview() {
  const box = document.getElementById('dep-preview');
  if (!box) return;
  const principal = parseAmount(document.getElementById('dep-principal')?.value) || 0;
  const annualRate = parseAmount(document.getElementById('dep-rate')?.value) || 0;
  const termDays = Math.max(1, parseInt(document.getElementById('dep-days')?.value || '32', 10) || 32);
  const taxRate = parseAmount(document.getElementById('dep-tax')?.value);
  const safeTax = isNaN(taxRate) ? suggestStopajRate(termDays) : Math.max(0, taxRate);
  const gross = Math.round(principal * (annualRate / 100) * (termDays / 365) * 100) / 100;
  const tax = Math.round(gross * (safeTax / 100) * 100) / 100;
  const net = Math.round((gross - tax) * 100) / 100;
  const total = Math.round((principal + net) * 100) / 100;
  box.innerHTML = `
    <div class="row-between xs"><span class="muted">Brüt Faiz (${termDays} gün):</span><span class="bold tabular">${fmtMoney(gross, { forceShow: true })}</span></div>
    <div class="row-between xs"><span class="muted">Stopaj Kesintisi (%${safeTax.toLocaleString('tr-TR')}):</span><span class="bold red tabular">−${fmtMoney(tax, { forceShow: true })}</span></div>
    <div class="row-between xs"><span class="bold green">Net Faiz Getirisi:</span><span class="extrabold green tabular">${fmtMoney(net, { forceShow: true, showPlus: true })}</span></div>
    <div class="row-between" style="border-top:1px solid var(--card-bd);padding-top:6px;margin-top:2px;"><span class="bold">Vade Sonu Toplam:</span><span class="extrabold indigo tabular" style="font-size:15px;">${fmtMoney(total, { forceShow: true })}</span></div>`;
}

function syncDepositDates(source) {
  const startEl = document.getElementById('dep-start');
  const daysEl = document.getElementById('dep-days');
  const endEl = document.getElementById('dep-end');
  const taxEl = document.getElementById('dep-tax');
  if (!startEl || !daysEl || !endEl) return;
  if (source === 'end' && endEl.value && startEl.value) {
    const d = daysBetweenISO(startEl.value, endEl.value);
    daysEl.value = String(d);
    if (taxEl && !taxEl.dataset.touched) taxEl.value = String(suggestStopajRate(d)).replace('.', ',');
  } else {
    const d = Math.max(1, parseInt(daysEl.value || '32', 10) || 32);
    endEl.value = addDaysISO(startEl.value || todayISO(), d);
    if (source === 'days' && taxEl && !taxEl.dataset.touched) taxEl.value = String(suggestStopajRate(d)).replace('.', ',');
  }
  updateDepositPreview();
}

function applyDecimalQuick(inputId, suffix, onUpdateFn) {
  const el = document.getElementById(inputId);
  if (!el) return;
  let v = String(el.value || '').trim().replace('.', ',');
  if (!v) v = '0';
  const base = v.split(',')[0].replace(/[^\d]/g, '') || '0';
  el.value = suffix === ',' ? (v.includes(',') ? v : (base + ',')) : (base + suffix);
  el.focus();
  if (typeof el.setSelectionRange === 'function') {
    const pos = el.value.length;
    try { el.setSelectionRange(pos, pos); } catch (e) {}
  }
  if (typeof onUpdateFn === 'function') onUpdateFn();
}

function openDepositModal(editId) {
  const dep = editId ? state.deposits.find(x => x.id === editId) : null;
  const start = dep ? dep.startDate : todayISO();
  const days = dep ? dep.termDays : 32;
  const end = dep ? dep.maturityDate : addDaysISO(start, days);
  const tax = dep ? dep.taxRate : suggestStopajRate(days);
  const defaultBank = state.accounts.find(a => a.type === 'bank') || state.accounts[0];
  const selectedAccId = dep ? dep.accountId : (defaultBank ? defaultBank.id : '');
  showModal(`
    <form onsubmit="submitDeposit(event,'${dep ? dep.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${dep ? 'Vadeli Mevduatı Düzenle' : 'Yeni Vadeli Mevduat / Faiz'}</h3>
        <div class="row">
          ${dep ? `<button type="button" class="btn-danger-soft" onclick="deleteDeposit('${dep.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>

      <div>
        <label class="field-lbl">Banka Adı</label>
        <input id="dep-bank" list="bank-list" required value="${esc(dep ? dep.bankName : '')}" placeholder="Örn: Yapı Kredi, Ziraat, Garanti BBVA" />
        <datalist id="bank-list">${BANK_SUGGESTIONS.map(b => `<option value="${b}"></option>`).join('')}</datalist>
      </div>

      <div>
        <label class="field-lbl">Hesap / Not Başlığı (isteğe bağlı)</label>
        <input id="dep-title" value="${esc(dep ? dep.title : '')}" placeholder="Örn: 35 Günlük E-Mevduat, Hoş Geldin Faizi" />
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Ana Para (${state.settings.currency})</label>
          <input id="dep-principal" required type="text" inputmode="decimal" autocomplete="off" value="${dep ? String(dep.principal).replace('.', ',') : ''}" placeholder="Örn: 250.000" style="font-size:16px;font-weight:800;" oninput="updateDepositPreview()" />
          <div class="row" style="gap:4px;margin-top:5px;">
            <button type="button" class="chip" style="padding:3px 7px;font-size:11px;" onclick="applyDecimalQuick('dep-principal',',',updateDepositPreview)">, (kuruş)</button>
          </div>
        </div>
        <div>
          <label class="field-lbl">Yıllık Faiz Oranı (%)</label>
          <input id="dep-rate" required type="text" inputmode="decimal" autocomplete="off" value="${dep ? String(dep.annualRate).replace('.', ',') : ''}" placeholder="Örn: 37,50" style="font-size:16px;font-weight:800;" oninput="updateDepositPreview()" />
          <div class="row" style="gap:4px;margin-top:5px;">
            <button type="button" class="chip" style="padding:3px 7px;font-size:11px;" onclick="applyDecimalQuick('dep-rate',',',updateDepositPreview)">,</button>
            <button type="button" class="chip" style="padding:3px 6px;font-size:11px;" onclick="applyDecimalQuick('dep-rate',',25',updateDepositPreview)">,25</button>
            <button type="button" class="chip" style="padding:3px 6px;font-size:11px;" onclick="applyDecimalQuick('dep-rate',',50',updateDepositPreview)">,50</button>
            <button type="button" class="chip" style="padding:3px 6px;font-size:11px;" onclick="applyDecimalQuick('dep-rate',',75',updateDepositPreview)">,75</button>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Vade Başlangıç Tarihi</label>
          <input id="dep-start" type="date" value="${start}" onchange="syncDepositDates('start')" />
        </div>
        <div>
          <label class="field-lbl">Vade Bitiş Tarihi</label>
          <input id="dep-end" type="date" value="${end}" onchange="syncDepositDates('end')" />
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Vade (Gün)</label>
          <input id="dep-days" type="number" min="1" max="3650" value="${days}" oninput="syncDepositDates('days')" />
        </div>
        <div>
          <label class="field-lbl">Stopaj (%)</label>
          <input id="dep-tax" type="text" inputmode="decimal" autocomplete="off" value="${String(tax).replace('.', ',')}" oninput="this.dataset.touched='1';updateDepositPreview()" />
        </div>
      </div>
      <div class="xs muted" style="margin-top:-6px;">Resmi TL Stopaj (10041 CB Kararı): ≤6 ay %17,5 • ≤1 yıl %15 • &gt;1 yıl %10 (DTH %25 • Altın %15)</div>

      <div>
        <label class="field-lbl">Bağlı Hesap</label>
        <select id="dep-acc">${state.accounts.map(a => `<option value="${a.id}" ${selectedAccId === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
      </div>

      <div id="dep-preview" class="calc-preview"></div>

      ${!dep ? `
        <label class="row xs bold"><input id="dep-deduct" type="checkbox" /> Ana parayı bağlı hesaptan çıkış olarak düş (çift sayımı önler)</label>` : ''}

      ${renderRemindDaysPicker('dep', dep ? dep.remindDays : defaultRemindDays())}

      <div>
        <label class="field-lbl">Ek Not</label>
        <input id="dep-note" value="${esc(dep ? dep.note : '')}" placeholder="İsteğe bağlı not" />
      </div>

      <button type="submit" class="btn-primary full" style="background:#4338ca;">Vadeli Mevduatı Kaydet</button>
    </form>`);
  updateDepositPreview();
}

function submitDeposit(e, editId) {
  e.preventDefault();
  const bankName = document.getElementById('dep-bank').value.trim();
  const title = document.getElementById('dep-title').value.trim();
  const principal = parseAmount(document.getElementById('dep-principal').value);
  const annualRate = parseAmount(document.getElementById('dep-rate').value);
  const startDate = document.getElementById('dep-start').value || todayISO();
  const termDays = Math.max(1, parseInt(document.getElementById('dep-days').value || '32', 10) || 32);
  const maturityDate = document.getElementById('dep-end').value || addDaysISO(startDate, termDays);
  const taxVal = parseAmount(document.getElementById('dep-tax').value);
  const taxRate = isNaN(taxVal) ? suggestStopajRate(termDays) : Math.max(0, taxVal);
  const accountId = document.getElementById('dep-acc').value;
  const remindDays = readRemindDaysPicker('dep');
  const note = document.getElementById('dep-note').value.trim();

  if (!bankName || !principal || principal <= 0 || isNaN(annualRate) || annualRate < 0) {
    return toast('Geçerli banka adı, ana para ve faiz oranı girin.');
  }

  const prev = editId ? state.deposits.find(x => x.id === editId) : null;
  const obj = Object.assign({}, prev || {}, {
    id: editId || uid('dep'),
    bankName, title, principal, annualRate, taxRate,
    startDate, termDays, maturityDate, accountId,
    status: prev ? prev.status : 'active',
    remindDays, note
  });

  if (editId) {
    const i = state.deposits.findIndex(x => x.id === editId);
    if (i >= 0) state.deposits[i] = obj;
  } else {
    state.deposits.unshift(obj);
    const ded = document.getElementById('dep-deduct');
    if (ded && ded.checked && accountId) {
      state.transactions.unshift({
        id: uid('tx'), type: 'expense', amount: principal, accountId, toAccountId: null,
        categoryId: 'c_other_ex', title: 'Vadeli Mevduat Açılışı: ' + bankName,
        note: termDays + ' gün • %' + annualRate, date: startDate
      });
    }
  }
  saveState(); closeModal(); render();
  toast('Vadeli mevduat kaydedildi! 🔔 Alarm butonuyla iPhone\'a ekleyebilirsiniz.');
}

function deleteDeposit(id, confirmed) {
  if (!confirmed) return openConfirmModal('Vadeli Mevduatı Sil', 'Bu vadeli mevduat kaydı silinecek. Emin misiniz?', () => deleteDeposit(id, true));
  state.deposits = state.deposits.filter(x => x.id !== id);
  saveState(); closeModal(); render(); toast('Vadeli mevduat silindi.');
}

function openDepositSettleModal(depId) {
  const dep = state.deposits.find(x => x.id === depId); if (!dep) return;
  const m = depositMetrics(dep);
  showModal(`
    <form onsubmit="submitDepositSettle(event,'${dep.id}')" class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">Vade Sonu İşlemi</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="calc-preview">
        <div class="bold">${esc(dep.bankName)}${dep.title ? ' • ' + esc(dep.title) : ''}</div>
        <div class="row-between xs"><span class="muted">Ana Para:</span><span class="bold tabular">${fmtMoney(m.principal, { forceShow: true })}</span></div>
        <div class="row-between xs"><span class="muted">Net Faiz Getirisi:</span><span class="bold green tabular">${fmtMoney(m.netInterest, { forceShow: true, showPlus: true })}</span></div>
        <div class="row-between xs"><span class="bold">Vade Sonu Toplam:</span><span class="extrabold indigo tabular">${fmtMoney(m.maturityTotal, { forceShow: true })}</span></div>
      </div>
      <div>
        <label class="field-lbl">Ne Yapmak İstiyorsunuz?</label>
        <select id="ds-action">
          <option value="renew_compound">Vadeyi Yenile (Bileşik: Ana Para + Net Faiz ile)</option>
          <option value="renew_principal">Vadeyi Yenile (Ana Para kalsın, Net Faizi kasaya yatır)</option>
          <option value="close_interest">Kapat — Sadece Net Faizi kasaya gelir işle</option>
          <option value="close_total">Kapat — Ana Para + Net Faizi kasaya gelir işle</option>
        </select>
      </div>
      <div>
        <label class="field-lbl">Faiz / Tutar Aktarılacak Hesap</label>
        <select id="ds-acc">${state.accounts.map(a => `<option value="${a.id}" ${dep.accountId === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
      </div>
      <button type="submit" class="btn-primary full" style="background:#16a34a;">İşlemi Onayla</button>
    </form>`);
}

function submitDepositSettle(e, depId) {
  e.preventDefault();
  const dep = state.deposits.find(x => x.id === depId); if (!dep) return;
  const m = depositMetrics(dep);
  const action = document.getElementById('ds-action').value;
  const accId = document.getElementById('ds-acc').value;
  const today = todayISO();
  const netInt = Number(m.netInterest.toFixed(2));
  const princ = Number(m.principal.toFixed(2));

  if (action === 'renew_compound' || action === 'renew_principal') {
    dep.status = 'closed';
    dep.closedAt = today;
    dep.earnedInterest = netInt;
    dep.settleMode = action;
    const newStart = m.maturityDate >= today ? m.maturityDate : today;
    const newEnd = addDaysISO(newStart, m.termDays);
    const nextPrincipal = action === 'renew_compound' ? Number(m.maturityTotal.toFixed(2)) : princ;
    if (action === 'renew_principal' && accId && netInt > 0) {
      state.transactions.unshift({
        id: uid('tx'), type: 'income', amount: netInt,
        accountId: accId, toAccountId: null, categoryId: 'c_interest_in',
        title: 'Faiz Getirisi: ' + dep.bankName, note: m.termDays + ' günlük net faiz (%' + m.annualRate + ')', date: today
      });
    }
    state.deposits.unshift({
      id: uid('dep'), bankName: dep.bankName, title: dep.title,
      principal: nextPrincipal, annualRate: dep.annualRate, taxRate: dep.taxRate,
      startDate: newStart, termDays: m.termDays, maturityDate: newEnd,
      accountId: accId || dep.accountId, status: 'active',
      remindDays: normalizeRemindDays(dep.remindDays), note: dep.note
    });
    saveState(); closeModal(); render();
    toast('Vade yenilendi! Yeni vade sonu: ' + fmtDateShort(newEnd));
    return;
  }

  dep.status = 'closed';
  dep.closedAt = today;
  dep.earnedInterest = netInt;
  dep.settleMode = action;
  if (accId) {
    if (action === 'close_total' && princ > 0) {
      state.transactions.unshift({
        id: uid('tx'), type: 'income', amount: princ,
        accountId: accId, toAccountId: null, categoryId: 'c_other_in',
        title: 'Vadeli Ana Para Dönüşü: ' + dep.bankName,
        note: 'Ana para iadesi • ' + m.termDays + ' gün',
        date: today
      });
    }
    if (netInt > 0) {
      state.transactions.unshift({
        id: uid('tx'), type: 'income', amount: netInt,
        accountId: accId, toAccountId: null, categoryId: 'c_interest_in',
        title: 'Faiz Getirisi: ' + dep.bankName,
        note: `Ana: ${fmtMoney(princ, { forceShow: true })} • %${m.annualRate} (${m.termDays} gün)`,
        date: today
      });
    }
  }
  saveState(); closeModal(); render(); toast('Vadeli mevduat kapatıldı ve faiz geliri işlendi.');
}

// ============================================================================
// 2. KİRA GELİRİ TAKİBİ
// ============================================================================
function currentMonthKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function rentalDueISOForMonth(dueDay, year, monthIdx) {
  const maxD = new Date(year, monthIdx + 1, 0).getDate();
  const day = Math.min(Math.max(1, Number(dueDay) || 1), maxD);
  return year + '-' + String(monthIdx + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function rentalCurrentDueISO(r) {
  const now = new Date();
  return rentalDueISOForMonth(r.dueDay, now.getFullYear(), now.getMonth());
}

function isRentalPaidThisMonth(r) {
  return Array.isArray(r.paidMonths) && r.paidMonths.includes(currentMonthKey());
}

function rentalSummary() {
  const active = state.rentals.filter(r => r.active !== false);
  let monthlyTotal = 0, collected = 0, pendingCount = 0;
  for (const r of active) {
    const amt = Number(r.amount) || 0;
    monthlyTotal += amt;
    if (isRentalPaidThisMonth(r)) collected += amt;
    else pendingCount++;
  }
  return { count: active.length, monthlyTotal, collected, remaining: Math.max(0, monthlyTotal - collected), pendingCount };
}

function shiftRentalYear(delta) {
  ui.rentalYear = (ui.rentalYear || new Date().getFullYear()) + delta;
  render();
}

function renderRentalsSection() {
  const sum = rentalSummary();
  const list = state.rentals;
  const now = new Date();
  const rYear = ui.rentalYear || now.getFullYear();

  return `
    <section class="hero-rent">
      <div class="hero-top">
        <span style="opacity:.92;font-weight:700;">Aylık Kira Geliri (${fmtMonthYear(now)})</span>
        <span class="hero-pill">${sum.count} mülk</span>
      </div>
      <div class="hero-amount">${fmtMoney(sum.monthlyTotal)}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">Bu Ay Tahsil Edilen</div><div class="hero-stat-val" style="color:#bbf7d0;">${fmtMoney(sum.collected)}</div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">Bekleyen Kira</div><div class="hero-stat-val" style="color:${sum.remaining > 0 ? '#fde68a' : '#bbf7d0'};">${fmtMoney(sum.remaining)}</div></div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" onclick="openRentalModal()">+ Kira Geliri Ekle</button>
      <button class="btn-primary full" style="background:#059669;" onclick="exportAllRentalsCalendar()">🔔 Kiraları iPhone'a Aktar</button>
    </div>

    <div class="grid-2">
      <button class="card card-pad" style="text-align:left;border-color:rgba(79,70,229,0.32);" onclick="openGibRentalTaxModal()">
        <div class="xs bold indigo">🏛️ GİB Kira Beyanı & Vergi</div>
        <div class="xs muted" style="margin-top:3px;">Mart & Temmuz taksit hesapla ›</div>
      </button>
      <button class="card card-pad" style="text-align:left;border-color:rgba(217,119,6,0.34);" onclick="openRentIncreaseModal()">
        <div class="xs bold amber">📈 TÜFE Kira Artış</div>
        <div class="xs muted" style="margin-top:3px;">Yeni kira hesapla & uygula ›</div>
      </button>
    </div>

    <div class="col" style="gap:9px;">
      <div class="row-between">
        <h2 class="sec-title">Mülkler & Kira Günleri</h2>
        <div class="row" style="gap:6px;">
          <div class="row" style="gap:2px;background:var(--soft);border-radius:10px;padding:2px 4px;">
            <button type="button" class="icon-btn bold" style="width:24px;height:24px;font-size:15px;" onclick="shiftRentalYear(-1)" title="Önceki Yıl">‹</button>
            <span class="xs extrabold tabular" style="padding:0 3px;">${rYear}</span>
            <button type="button" class="icon-btn bold" style="width:24px;height:24px;font-size:15px;" onclick="shiftRentalYear(1)" title="Sonraki Yıl">›</button>
          </div>
          ${list.length ? '<button class="btn-link" onclick="exportRentalsCsv()">CSV</button>' : ''}
        </div>
      </div>
      ${rYear < now.getFullYear() ? `
        <div class="alert-box alert-blue xs">
          <strong>🗂️ ${rYear} Geçmiş Yıl Arşiv Modu:</strong> İşaretlediğiniz aylar <strong>bugünkü banka/kasa bakiyenizi değiştirmez</strong>; sadece ${rYear} raporlarına ve <strong>🏛️ GİB Kira Beyanı ("Tahsil Edilenleri Çek")</strong> hesabına eklenir.
        </div>` : ''}
      ${list.length ? list.map(r => {
        const paid = isRentalPaidThisMonth(r);
        const dueIso = rentalCurrentDueISO(r);
        const diff = daysUntil(dueIso);
        const isCom = r.propertyType === 'commercial';
        let statusHtml = `<span class="badge-pill" style="background:rgba(15,107,91,0.14);color:#0f6b5b;">Her ayın ${r.dueDay}'i</span>`;
        if (paid) statusHtml = `<span class="badge-pill" style="background:rgba(22,163,74,0.16);color:#16a34a;">✓ Bu ay tahsil edildi</span>`;
        else if (diff !== null && diff < 0) statusHtml = `<span class="badge-pill" style="background:rgba(220,38,38,0.16);color:#dc2626;">${Math.abs(diff)} gün gecikti!</span>`;
        else if (diff === 0) statusHtml = `<span class="badge-pill" style="background:rgba(217,119,6,0.18);color:#b45309;">Bugün kira günü!</span>`;
        else if (diff !== null && diff <= 3) statusHtml = `<span class="badge-pill" style="background:rgba(217,119,6,0.16);color:#b45309;">${diff} gün kaldı</span>`;

        return `
          <div class="card card-pad col" style="gap:9px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openRentalModal('${r.id}')">
                <div class="tx-badge" style="background:rgba(5,150,105,0.14);color:#059669;font-size:18px;">${isCom ? '🏢' : '🏠'}</div>
                <div class="grow">
                  <div class="bold truncate">${esc(r.propertyName)}</div>
                  <div class="xs muted truncate">${isCom ? 'İşyeri (%20 Stopaj)' : 'Konut (Mesken)'}${r.tenantName ? ' • ' + esc(r.tenantName) : ''} • Ayın ${r.dueDay}'i</div>
                </div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold green tabular">${fmtMoney(r.amount)}</div>
                <div style="margin-top:2px;">${statusHtml}</div>
              </div>
            </div>
            ${r.increaseMonth ? `<div class="xs muted">📈 Yıllık artış ayı: <strong>${MONTHS_TR[r.increaseMonth - 1]}</strong></div>` : ''}
            <div class="col" style="gap:4px;">
              <div class="row-between" style="font-size:11px;"><span class="muted">${rYear} Ödeme Takvimi (dokun → işaretle)</span><span class="bold green">${SHORT_MONTHS_TR.filter((_, i) => (r.paidMonths || []).includes(rYear + '-' + String(i + 1).padStart(2, '0'))).length}/12 ay</span></div>
              <div class="month-grid">
                ${SHORT_MONTHS_TR.map((lbl, idx) => {
                  const mKey = rYear + '-' + String(idx + 1).padStart(2, '0');
                  const isPaidM = Array.isArray(r.paidMonths) && r.paidMonths.includes(mKey);
                  const isCurM = rYear === now.getFullYear() && idx === now.getMonth();
                  return `<button type="button" class="month-pill ${isPaidM ? 'paid' : ''} ${isCurM ? 'cur' : ''}" onclick="toggleRentalMonth('${r.id}','${mKey}')" title="${MONTHS_TR[idx]} ${rYear}">${isPaidM ? '✓ ' : ''}${lbl}</button>`;
                }).join('')}
              </div>
            </div>
            <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:8px;">
              <span class="muted">🔔 ${formatRemindSummary(r.remindDays)}</span>
              <div class="row" style="gap:5px;">
                <button class="chip" style="padding:4px 7px;" onclick="openRentIncreaseModal('${r.id}')" title="TÜFE Kira Artışı">📈</button>
                <button class="chip" style="padding:4px 7px;" onclick="exportRentalCalendar('${r.id}')" title="iPhone Alarmı">🔔</button>
                ${paid
                  ? `<button class="btn-danger-soft" style="padding:4px 9px;" onclick="undoRentalThisMonth('${r.id}')">Geri Al</button>`
                  : `<button class="btn-primary" style="padding:5px 10px;font-size:12px;background:#16a34a;" onclick="collectRentalThisMonth('${r.id}')">✓ Tahsil Et</button>`}
              </div>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz kira geliri eklenmedi</div>
          <div class="xs muted" style="margin-top:4px;">Ev, dükkan veya kiracı bilgilerinizi ekleyin; her ay tahsilat gününden önce iPhone'unuzda otomatik hatırlatma çalsın ve Mart beyan verginiz otomatik hesaplansın.</div>
        </div>`}
    </div>`;
}

function openRentalModal(editId) {
  const r = editId ? state.rentals.find(x => x.id === editId) : null;
  const pType = r && r.propertyType === 'commercial' ? 'commercial' : 'residential';
  showModal(`
    <form onsubmit="submitRental(event,'${r ? r.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${r ? 'Kira Gelirini Düzenle' : 'Yeni Kira Geliri Ekle'}</h3>
        <div class="row">
          ${r ? `<button type="button" class="btn-danger-soft" onclick="deleteRental('${r.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <label class="field-lbl">Mülk Türü (GİB Vergi)</label>
          <select id="rn-type">
            <option value="residential" ${pType === 'residential' ? 'selected' : ''}>🏠 Konut (Mesken)</option>
            <option value="commercial" ${pType === 'commercial' ? 'selected' : ''}>🏢 İşyeri (%20 Stopajlı)</option>
          </select>
        </div>
        <div><label class="field-lbl">Tahsilat Günü (1-31)</label><input id="rn-day" required type="number" min="1" max="31" value="${r ? r.dueDay : 5}" /></div>
      </div>
      <div><label class="field-lbl">Mülk Adı</label><input id="rn-prop" required value="${esc(r ? r.propertyName : '')}" placeholder="Örn: Kadıköy 2+1 Daire, Dükkan" /></div>
      <div><label class="field-lbl">Kiracı Adı (isteğe bağlı)</label><input id="rn-tenant" value="${esc(r ? r.tenantName : '')}" placeholder="Örn: Mehmet Bey" /></div>
      <div class="grid-2">
        <div><label class="field-lbl">Aylık Net Kira (${state.settings.currency})</label><input id="rn-amt" required type="text" inputmode="decimal" value="${r ? String(r.amount).replace('.', ',') : ''}" placeholder="Örn: 25.000" style="font-size:17px;font-weight:800;" /></div>
        <div><label class="field-lbl">Yatırılacak Hesap</label><select id="rn-acc">${state.accounts.map(a => `<option value="${a.id}" ${(r ? r.accountId : state.accounts[0]?.id) === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      </div>
      <div>
        <label class="field-lbl">Yıllık Artış Ayı (isteğe bağlı)</label>
        <select id="rn-inc">
          <option value="">Yok</option>
          ${MONTHS_TR.map((m, i) => `<option value="${i + 1}" ${r && r.increaseMonth === (i + 1) ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>
      ${renderRemindDaysPicker('rn', r ? r.remindDays : defaultRemindDays())}
      <div><label class="field-lbl">Not</label><input id="rn-note" value="${esc(r ? r.note : '')}" placeholder="İsteğe bağlı" /></div>
      <button type="submit" class="btn-primary full" style="background:#059669;">Kira Gelirini Kaydet</button>
    </form>`);
}

function submitRental(e, editId) {
  e.preventDefault();
  const propertyType = document.getElementById('rn-type')?.value === 'commercial' ? 'commercial' : 'residential';
  const propertyName = document.getElementById('rn-prop').value.trim();
  const tenantName = document.getElementById('rn-tenant').value.trim();
  const amount = parseAmount(document.getElementById('rn-amt').value);
  const dueDay = Math.min(31, Math.max(1, parseInt(document.getElementById('rn-day').value || '1', 10) || 1));
  const accountId = document.getElementById('rn-acc').value;
  const incVal = parseInt(document.getElementById('rn-inc').value || '0', 10);
  const increaseMonth = incVal >= 1 && incVal <= 12 ? incVal : null;
  const remindDays = readRemindDaysPicker('rn');
  const note = document.getElementById('rn-note').value.trim();
  if (!propertyName || !amount || amount <= 0) return toast('Geçerli mülk adı ve kira tutarı girin.');

  const prev = editId ? state.rentals.find(x => x.id === editId) : null;
  const obj = {
    id: editId || uid('rent'), propertyType, propertyName, tenantName, amount, dueDay, accountId, increaseMonth,
    paidMonths: prev && Array.isArray(prev.paidMonths) ? prev.paidMonths : [],
    lastTxByMonth: prev && prev.lastTxByMonth ? Object.assign({}, prev.lastTxByMonth) : {},
    remindDays, active: prev ? (prev.active !== false) : true, note
  };
  if (editId) { const i = state.rentals.findIndex(x => x.id === editId); if (i >= 0) state.rentals[i] = obj; }
  else state.rentals.unshift(obj);
  saveState(); closeModal(); render(); toast('Kira geliri kaydedildi.');
}

function deleteRental(id, confirmed) {
  if (!confirmed) return openConfirmModal('Kira Kaydını Sil', 'Bu mülk / kira kaydı silinecek. Emin misiniz?', () => deleteRental(id, true));
  state.rentals = state.rentals.filter(x => x.id !== id);
  saveState(); closeModal(); render(); toast('Kira kaydı silindi.');
}

function collectRentalThisMonth(id) {
  const r = state.rentals.find(x => x.id === id); if (!r) return;
  const key = currentMonthKey();
  if (!Array.isArray(r.paidMonths)) r.paidMonths = [];
  if (r.paidMonths.includes(key)) return toast('Bu ayın kirası zaten tahsil edildi.');
  r.paidMonths.push(key);
  const txId = uid('tx');
  r.lastTxByMonth = r.lastTxByMonth || {};
  r.lastTxByMonth[key] = txId;
  const safeAccId = accById(r.accountId) ? r.accountId : (state.accounts[0] && state.accounts[0].id);
  state.transactions.unshift({
    id: txId, type: 'income', amount: r.amount, accountId: safeAccId,
    toAccountId: null, categoryId: 'c_rent_in',
    title: 'Kira Geliri: ' + r.propertyName,
    note: r.tenantName ? ('Kiracı: ' + r.tenantName) : '',
    date: todayISO()
  });
  saveState(); render(); toast('Kira kasaya gelir olarak işlendi!');
}

function undoRentalThisMonth(id) {
  const r = state.rentals.find(x => x.id === id); if (!r) return;
  const key = currentMonthKey();
  r.paidMonths = (r.paidMonths || []).filter(m => m !== key);
  if (r.lastTxByMonth && r.lastTxByMonth[key]) {
    const txId = r.lastTxByMonth[key];
    state.transactions = state.transactions.filter(t => t.id !== txId);
    delete r.lastTxByMonth[key];
  }
  saveState(); render(); toast('Bu ayın kira tahsilatı geri alındı.');
}

// ============================================================================
// 3. GELİŞMİŞ ÖDEME, FATURA & KREDİ TAKSİTİ EKRANI
// ============================================================================
function renderPaymentsSection() {
  const active = state.recurring.filter(r => r.active);
  const done = state.recurring.filter(r => !r.active);
  let annualOut = 0, annualLoans = 0, annualSubs = 0, annualBills = 0;
  for (const r of active) {
    if (r.type !== 'expense') continue;
    const mult = r.frequency === 'weekly' ? 52 : r.frequency === 'yearly' ? 1 : 12;
    const yr = (Number(r.amount) || 0) * mult;
    annualOut += yr;
    if (r.kind === 'loan') annualLoans += yr;
    else if (r.kind === 'subscription') annualSubs += yr;
    else annualBills += yr;
  }
  const monthlyEq = annualOut / 12;

  return `
    <div class="grid-2">
      <div class="card card-pad">
        <div class="xs muted">Aylık Sabit Çıkış (Ort.)</div>
        <div class="extrabold red tabular" style="font-size:16px;margin-top:4px;">${fmtMoney(monthlyEq)}</div>
        <div class="xs muted" style="margin-top:2px;">${active.length} aktif plan</div>
      </div>
      <div class="card card-pad">
        <div class="xs muted">Yıllık Sabit Yük (12 Ay)</div>
        <div class="extrabold amber tabular" style="font-size:16px;margin-top:4px;">${fmtMoney(annualOut)}</div>
        <div class="xs muted truncate" style="margin-top:2px;">${annualSubs > 0 ? 'Abonelik: ' + fmtMoney(annualSubs) : (annualLoans > 0 ? 'Kredi: ' + fmtMoney(annualLoans) : 'Fatura & Aidat')}</div>
      </div>
    </div>

    ${annualOut > 0 ? `
      <div class="card card-pad col" style="gap:6px;">
        <div class="row-between xs"><span class="bold">💳 Sabit Gider & Abonelik Radarı (Yıllık)</span><span class="muted">Aylık / Yıllık</span></div>
        ${annualLoans > 0 ? `<div class="row-between xs"><span class="muted">🏦 Kredi & Taksitler</span><span class="bold tabular">${fmtMoney(annualLoans / 12)}/ay • <strong>${fmtMoney(annualLoans)}/yıl</strong></span></div>` : ''}
        ${annualBills > 0 ? `<div class="row-between xs"><span class="muted">🧾 Fatura, Aidat & Sigorta</span><span class="bold tabular">${fmtMoney(annualBills / 12)}/ay • <strong>${fmtMoney(annualBills)}/yıl</strong></span></div>` : ''}
        ${annualSubs > 0 ? `<div class="row-between xs"><span class="muted">📱 Abonelikler</span><span class="bold tabular">${fmtMoney(annualSubs / 12)}/ay • <strong>${fmtMoney(annualSubs)}/yıl</strong></span></div>` : ''}
      </div>` : ''}

    <div class="grid-2">
      <button class="btn-primary full" onclick="openRecurringFormModal()">+ Ödeme / Kredi Ekle</button>
      <button class="btn-primary full" style="background:#2563eb;" onclick="exportAllRecurringCalendar()">🔔 Tümünü iPhone'a Aktar</button>
    </div>

    <div class="grid-2">
      <button class="card card-pad" style="text-align:left;border-color:rgba(79,70,229,0.32);" onclick="openTaxCalendarModal()">
        <div class="xs bold indigo">📆 Yıllık Vergi Takvimi</div>
        <div class="xs muted" style="margin-top:2px;">MTV, Emlak, Kira alarmı ›</div>
      </button>
      <button class="card card-pad" style="text-align:left;border-color:rgba(15,107,91,0.32);" onclick="openFinanceCalendarModal()">
        <div class="xs bold" style="color:var(--primary);">🗓️ Aylık Finans Takvimi</div>
        <div class="xs muted" style="margin-top:2px;">Gün gün gelir/gider gör ›</div>
      </button>
    </div>

    <div class="col" style="gap:9px;">
      ${active.length ? active.map(r => {
        const k = RECURRING_KINDS[r.kind || 'bill'] || RECURRING_KINDS.other;
        const diff = daysUntil(r.nextDueDate);
        const hasInst = Number(r.totalInstallments) > 0;
        const paidInst = Number(r.paidInstallments) || 0;
        const remInst = hasInst ? Math.max(0, r.totalInstallments - paidInst) : 0;
        const instPct = hasInst ? Math.min(100, Math.round((paidInst / r.totalInstallments) * 100)) : 0;

        let dueBadge = `<span class="xs muted">Sonraki: ${fmtDateShort(r.nextDueDate)}</span>`;
        if (diff !== null && diff < 0) dueBadge = `<span class="xs red bold">${Math.abs(diff)} gün gecikti! (${fmtDateShort(r.nextDueDate)})</span>`;
        else if (diff === 0) dueBadge = `<span class="xs amber bold">Bugün ödeme günü!</span>`;
        else if (diff !== null && diff <= 3) dueBadge = `<span class="xs amber bold">${diff} gün kaldı (${fmtDateShort(r.nextDueDate)})</span>`;

        return `
          <div class="card card-pad col" style="gap:9px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openRecurringFormModal('${r.id}')">
                <div class="tx-badge" style="background:${k.color}20;color:${k.color};font-size:17px;">${k.icon}</div>
                <div class="grow">
                  <div class="bold truncate">${esc(r.title)}</div>
                  <div class="xs muted">${k.label} • ${FREQ_LABELS[r.frequency]} • ${(accById(r.accountId)?.name) || 'Hesap'}${r.autoPost ? ' • Otomatik' : ''}</div>
                </div>
              </button>
              <div class="extrabold tabular ${r.type === 'income' ? 'green' : 'red'}">${fmtMoney(r.type === 'income' ? r.amount : -r.amount, { showPlus: r.type === 'income' })}</div>
            </div>

            ${hasInst ? `
              <div class="col" style="gap:4px;">
                <div class="row-between xs"><span class="muted">Kredi / Taksit İlerlemesi</span><span class="bold">${paidInst} / ${r.totalInstallments} (${remInst} kaldı)</span></div>
                <div class="progress"><div class="progress-fill" style="width:${instPct}%;background:${k.color};"></div></div>
              </div>` : ''}

            <div class="row-between xs">
              <div>${dueBadge}<div class="muted" style="font-size:11px;margin-top:2px;">🔔 ${formatRemindSummary(r.remindDays)}</div></div>
              <div class="row" style="gap:5px;">
                <button class="chip" style="padding:4px 8px;" onclick="exportRecurringCalendar('${r.id}')">🔔</button>
                <button class="chip" onclick="skipRecurring('${r.id}')">Atla</button>
                <button class="btn-primary" style="padding:5px 10px;font-size:12px;" onclick="executeRecurring('${r.id}')">İşle</button>
              </div>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz planlı ödeme veya kredi taksiti yok</div>
          <div class="xs muted" style="margin-top:4px;">Elektrik/su faturası, aidat, banka kredisi taksiti, sigorta veya aboneliklerinizi ekleyip 3 gün kala ve tam gününde bildirim alabilirsiniz.</div>
        </div>`}
    </div>

    ${done.length ? `
      <div class="col" style="gap:8px;">
        <h2 class="sec-title muted">Tamamlanan Kredi / Ödemeler (${done.length})</h2>
        <div class="card divide">
          ${done.map(r => `<button class="list-btn" onclick="openRecurringFormModal('${r.id}')"><div><div class="bold">${esc(r.title)}</div><div class="xs muted">✓ Tüm taksitler tamamlandı</div></div><span class="xs green bold">${fmtMoney(r.amount)}</span></button>`).join('')}
        </div>
      </div>` : ''}`;
}

// ============================================================================
// 4. ALTIN & DÖVİZ HEDEF FİYAT ALARMLARI
// ============================================================================
function getAlertAssetLabel(al) {
  if (al.assetKind === 'fx') {
    const info = fxInfo(al.assetKey);
    return info.flag + ' 1 ' + info.code;
  }
  return '🪙 ' + goldTypeById(al.assetKey).shortLabel;
}

function getAlertCurrentPrice(al) {
  return al.assetKind === 'fx' ? fxRate(al.assetKey) : goldUnitPrice(al.assetKey);
}

function evaluatePriceAlerts(opts) {
  opts = opts || {};
  const hit = [];
  let changed = false;
  for (const al of state.priceAlerts) {
    if (!al.active) continue;
    const cur = getAlertCurrentPrice(al);
    if (!cur || cur <= 0) continue;
    const matched = al.condition === 'lte' ? (cur <= al.targetPrice) : (cur >= al.targetPrice);
    if (matched) {
      if (!al.triggeredAt) { al.triggeredAt = todayISO(); changed = true; }
      hit.push({ alert: al, current: cur });
    } else if (al.triggeredAt) {
      al.triggeredAt = null; changed = true;
    }
  }
  if (changed) saveState();
  if (hit.length && opts.notify) {
    const first = hit[0];
    const msg = `🎯 Fiyat Alarmı: ${getAlertAssetLabel(first.alert)} şu an ${fmtMoney(first.current, { forceShow: true })} (Hedef: ${first.alert.condition === 'lte' ? '≤' : '≥'} ${fmtMoney(first.alert.targetPrice, { forceShow: true })})`;
    toast(msg);
  }
  return hit;
}

function renderPriceAlertsSection() {
  const hits = evaluatePriceAlerts();
  const list = state.priceAlerts;

  return `
    <div class="grid-2">
      <button class="btn-primary full" style="background:#b47312;" onclick="openPriceAlertModal()">+ Fiyat Alarmı Kur</button>
      <button class="btn-primary full" onclick="fetchLiveGoldAndFx()">↻ Kurları Kontrol Et</button>
    </div>

    ${hits.length ? `
      <div class="alert-box alert-amber col">
        <div class="xs extrabold amber">🎯 Hedefine Ulaşan Alarmlar (${hits.length})</div>
        ${hits.map(h => `
          <div class="row-between xs">
            <span class="bold">${getAlertAssetLabel(h.alert)}: ${fmtMoney(h.current, { forceShow: true })} (Hedef ${h.alert.condition === 'lte' ? '≤' : '≥'} ${fmtMoney(h.alert.targetPrice, { forceShow: true })})</span>
            <button class="chip" style="padding:3px 8px;" onclick="mutePriceAlert('${h.alert.id}')">Sustur</button>
          </div>`).join('')}
      </div>` : ''}

    <div class="col" style="gap:9px;">
      ${list.length ? list.map(al => {
        const cur = getAlertCurrentPrice(al);
        const isHit = al.active && cur > 0 && (al.condition === 'lte' ? cur <= al.targetPrice : cur >= al.targetPrice);
        return `
          <div class="card card-pad col" style="gap:8px;${isHit ? 'border-color:#d97706;' : ''}">
            <div class="row-between">
              <button class="grow" style="text-align:left;" onclick="openPriceAlertModal('${al.id}')">
                <div class="bold">${getAlertAssetLabel(al)} ${al.condition === 'lte' ? '≤ (Altına Düşünce)' : '≥ (Üstüne Çıkınca)'}</div>
                <div class="xs muted">Güncel: ${cur > 0 ? fmtMoney(cur, { forceShow: true }) : 'Fiyat çekilmedi'}${al.note ? ' • ' + esc(al.note) : ''}</div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold tabular ${isHit ? 'amber' : ''}">${fmtMoney(al.targetPrice, { forceShow: true })}</div>
                <div class="xs ${isHit ? 'amber bold' : (al.active ? 'green' : 'muted')}">${isHit ? '🎯 Hedef Tuttu!' : (al.active ? 'Aktif' : 'Susturuldu')}</div>
              </div>
            </div>
            <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:7px;">
              <span class="muted">Fiyat güncellemesinde otomatik kontrol edilir</span>
              <div class="row" style="gap:6px;">
                <button class="chip" onclick="togglePriceAlert('${al.id}')">${al.active ? 'Sustur' : 'Aktifleştir'}</button>
                <button class="btn-danger-soft" onclick="deletePriceAlert('${al.id}')">Sil</button>
              </div>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz hedef fiyat alarmı yok</div>
          <div class="xs muted" style="margin-top:4px;">Örn: "24A Gram Altın 4.200 ₺ altına düşerse" veya "USD 38 ₺ üstüne çıkarsa" şeklinde alarmlar kurun; kurları her güncellediğinizde anında uyarsın.</div>
        </div>`}
    </div>`;
}

function syncPriceAlertAssets() {
  const kindEl = document.getElementById('pa-kind');
  const keyEl = document.getElementById('pa-key');
  if (!kindEl || !keyEl) return;
  if (kindEl.value === 'fx') {
    keyEl.innerHTML = FX_CURRENCIES.map(c => `<option value="${c.code}">${c.flag} ${c.label}</option>`).join('');
  } else {
    keyEl.innerHTML = GOLD_TYPES.map(t => `<option value="${t.id}">🪙 ${t.label}</option>`).join('');
  }
}

function openPriceAlertModal(editId, defaultKind) {
  const al = editId ? state.priceAlerts.find(x => x.id === editId) : null;
  const kind = al ? al.assetKind : (defaultKind || 'gold');
  const opts = kind === 'fx'
    ? FX_CURRENCIES.map(c => `<option value="${c.code}" ${(al && al.assetKey === c.code) ? 'selected' : ''}>${c.flag} ${c.label}</option>`).join('')
    : GOLD_TYPES.map(t => `<option value="${t.id}" ${(al && al.assetKey === t.id) ? 'selected' : ''}>🪙 ${t.label}</option>`).join('');

  showModal(`
    <form onsubmit="submitPriceAlert(event,'${al ? al.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${al ? 'Fiyat Alarmını Düzenle' : 'Yeni Altın / Döviz Fiyat Alarmı'}</h3>
        <div class="row">
          ${al ? `<button type="button" class="btn-danger-soft" onclick="deletePriceAlert('${al.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <label class="field-lbl">Varlık Grubu</label>
          <select id="pa-kind" onchange="syncPriceAlertAssets()">
            <option value="gold" ${kind === 'gold' ? 'selected' : ''}>🪙 Altın & Gümüş</option>
            <option value="fx" ${kind === 'fx' ? 'selected' : ''}>💱 Döviz</option>
          </select>
        </div>
        <div>
          <label class="field-lbl">Tür</label>
          <select id="pa-key">${opts}</select>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <label class="field-lbl">Koşul</label>
          <select id="pa-cond">
            <option value="lte" ${(!al || al.condition === 'lte') ? 'selected' : ''}>Altına düşünce (≤)</option>
            <option value="gte" ${al && al.condition === 'gte' ? 'selected' : ''}>Üstüne çıkınca (≥)</option>
          </select>
        </div>
        <div>
          <label class="field-lbl">Hedef Fiyat (${state.settings.currency})</label>
          <input id="pa-target" required type="text" inputmode="decimal" value="${al ? String(al.targetPrice).replace('.', ',') : ''}" placeholder="Örn: 4.200" style="font-size:17px;font-weight:800;" />
        </div>
      </div>
      <div><label class="field-lbl">Not (isteğe bağlı)</label><input id="pa-note" value="${esc(al ? al.note : '')}" placeholder="Örn: Alım fırsatı" /></div>
      <button type="submit" class="btn-primary full" style="background:#b47312;">Alarmı Kaydet</button>
    </form>`);
}

function submitPriceAlert(e, editId) {
  e.preventDefault();
  const assetKind = document.getElementById('pa-kind').value;
  const assetKey = document.getElementById('pa-key').value;
  const condition = document.getElementById('pa-cond').value;
  const targetPrice = parseAmount(document.getElementById('pa-target').value);
  const note = document.getElementById('pa-note').value.trim();
  if (!targetPrice || targetPrice <= 0) return toast('Geçerli hedef fiyat girin.');
  const obj = { id: editId || uid('pa'), assetKind, assetKey, condition, targetPrice, active: true, triggeredAt: null, note };
  if (editId) { const i = state.priceAlerts.findIndex(x => x.id === editId); if (i >= 0) state.priceAlerts[i] = obj; }
  else state.priceAlerts.unshift(obj);
  evaluatePriceAlerts({ notify: true });
  saveState(); closeModal(); render(); toast('Fiyat alarmı kaydedildi.');
}

function togglePriceAlert(id) {
  const al = state.priceAlerts.find(x => x.id === id); if (!al) return;
  al.active = !al.active;
  if (!al.active) al.triggeredAt = null;
  saveState(); render(); toast(al.active ? 'Alarm aktifleştirildi.' : 'Alarm susturuldu.');
}

function mutePriceAlert(id) {
  const al = state.priceAlerts.find(x => x.id === id); if (!al) return;
  al.active = false; al.triggeredAt = null;
  saveState(); render(); toast('Alarm susturuldu.');
}

function deletePriceAlert(id, confirmed) {
  if (!confirmed) return openConfirmModal('Fiyat Alarmını Sil', 'Bu hedef fiyat alarmı kalıcı olarak silinecek. Emin misiniz?', () => deletePriceAlert(id, true));
  state.priceAlerts = state.priceAlerts.filter(x => x.id !== id);
  saveState(); closeModal(); render(); toast('Fiyat alarmı silindi.');
}

// ============================================================================
// 5. PLANLAMA & HATIRLATMALAR EKRANI (Kiralar + Ödeme/Kredi + Alarmlar + Hedefler)
// ============================================================================
function renderPlanScreen() {
  const sub = ui.planSubTab || 'rentals';
  return `
    <div class="seg seg-4">
      <button class="${sub === 'rentals' ? 'active' : 'muted'}" onclick="ui.planSubTab='rentals';render()">🏠 Kira</button>
      <button class="${sub === 'payments' ? 'active' : 'muted'}" onclick="ui.planSubTab='payments';render()">📅 Ödeme</button>
      <button class="${sub === 'alerts' ? 'active' : 'muted'}" onclick="ui.planSubTab='alerts';render()">🎯 Alarm</button>
      <button class="${sub === 'goals' ? 'active' : 'muted'}" onclick="ui.planSubTab='goals';render()">🏺 Hedef</button>
    </div>
    ${sub === 'rentals' ? renderRentalsSection() : sub === 'payments' ? renderPaymentsSection() : sub === 'goals' ? renderGoalsSection() : renderPriceAlertsSection()}`;
}

// ============================================================================
// 6. ÇOKLU ALARMLI ÇEVRİMDIŞI iOS .ics TAKVİM MOTORU & CSV DIŞA AKTARIM
// ============================================================================
function buildIcsEventsForDeposit(dep) {
  const m = depositMetrics(dep);
  return {
    date: m.maturityDate,
    title: `🏦 Vade Sonu: ${dep.bankName} (${fmtMoney(m.maturityTotal, { forceShow: true })})`,
    description: `Ana Para: ${fmtMoney(m.principal, { forceShow: true })} | Net Faiz (%${m.annualRate}, ${m.termDays} gün): ${fmtMoney(m.netInterest, { forceShow: true, showPlus: true })} | Toplam: ${fmtMoney(m.maturityTotal, { forceShow: true })}${dep.note ? ' | Not: ' + dep.note : ''}`,
    remindDays: normalizeRemindDays(dep.remindDays)
  };
}

function buildIcsEventsForRental(r) {
  const due = rentalCurrentDueISO(r);
  const startDue = isRentalPaidThisMonth(r) ? addMonthsISO(due, 1) : due;
  return {
    date: startDue,
    title: `🏠 Kira Geliri: ${r.propertyName} (${fmtMoney(r.amount, { forceShow: true })})`,
    description: `${r.tenantName ? 'Kiracı: ' + r.tenantName + ' | ' : ''}Aylık Kira: ${fmtMoney(r.amount, { forceShow: true })}${r.note ? ' | Not: ' + r.note : ''}`,
    rrule: 'FREQ=MONTHLY',
    remindDays: normalizeRemindDays(r.remindDays)
  };
}

function buildIcsEventsForRecurring(r) {
  const k = RECURRING_KINDS[r.kind || 'bill'] || RECURRING_KINDS.other;
  const freq = r.frequency === 'weekly' ? 'WEEKLY' : r.frequency === 'yearly' ? 'YEARLY' : 'MONTHLY';
  const remInst = Number(r.totalInstallments) > 0 ? Math.max(1, r.totalInstallments - (Number(r.paidInstallments) || 0)) : 0;
  const rrule = 'FREQ=' + freq + (remInst > 0 ? ';COUNT=' + remInst : '');
  return {
    date: r.nextDueDate,
    title: `${k.icon} ${k.label}: ${r.title} (${fmtMoney(r.amount, { forceShow: true })})`,
    description: `${r.type === 'income' ? 'Sabit Gelir' : 'Planlı Ödeme'}${remInst > 0 ? ' | Kalan Taksit: ' + remInst : ''}${r.note ? ' | Not: ' + r.note : ''}`,
    rrule,
    remindDays: normalizeRemindDays(r.remindDays)
  };
}

function exportDepositCalendar(depId) {
  const dep = state.deposits.find(x => x.id === depId);
  if (!dep) return;
  downloadIcs('kasa_vadeli_' + dep.maturityDate + '.ics', [buildIcsEventsForDeposit(dep)]);
}

function exportAllDepositsCalendar() {
  const evs = state.deposits.filter(d => d.status !== 'closed').map(buildIcsEventsForDeposit);
  downloadIcs('kasa_vadeli_mevduatlar.ics', evs);
}

function exportRentalCalendar(rentId) {
  const r = state.rentals.find(x => x.id === rentId);
  if (!r) return;
  downloadIcs('kasa_kira_' + r.dueDay + '.ics', [buildIcsEventsForRental(r)]);
}

function exportAllRentalsCalendar() {
  const evs = state.rentals.filter(r => r.active !== false).map(buildIcsEventsForRental);
  downloadIcs('kasa_kira_gelirleri.ics', evs);
}

function exportAllRecurringCalendar() {
  const evs = state.recurring.filter(r => r.active).map(buildIcsEventsForRecurring);
  downloadIcs('kasa_odeme_ve_krediler.ics', evs);
}

function exportDepositsCsv() {
  const lines = ['\uFEFFBanka;Başlık;Ana Para;Faiz %;Vade Gün;Stopaj %;Net Faiz;Vade Toplamı;Başlangıç;Vade Bitiş;Durum;Not'];
  for (const dep of state.deposits) {
    const m = depositMetrics(dep);
    lines.push([
      csvEsc(dep.bankName), csvEsc(dep.title || ''), m.principal.toFixed(2).replace('.', ','),
      String(m.annualRate).replace('.', ','), m.termDays, String(m.taxRate).replace('.', ','),
      m.netInterest.toFixed(2).replace('.', ','), m.maturityTotal.toFixed(2).replace('.', ','),
      dep.startDate || '', m.maturityDate || '', dep.status === 'closed' ? 'Kapandı' : 'Aktif', csvEsc(dep.note || '')
    ].join(';'));
  }
  downloadBlob('kasa_vadeli_mevduat_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Vadeli mevduatlar CSV olarak indirildi.');
}

function exportRentalsCsv() {
  const lines = ['\uFEFFMülk;Kiracı;Aylık Kira;Tahsilat Günü;Hesap;Artış Ayı;Bu Ay Durum;Not'];
  for (const r of state.rentals) {
    lines.push([
      csvEsc(r.propertyName), csvEsc(r.tenantName || ''), Number(r.amount || 0).toFixed(2).replace('.', ','),
      r.dueDay, csvEsc(accById(r.accountId)?.name || ''), r.increaseMonth ? MONTHS_TR[r.increaseMonth - 1] : '',
      isRentalPaidThisMonth(r) ? 'Tahsil Edildi' : 'Bekliyor', csvEsc(r.note || '')
    ].join(';'));
  }
  downloadBlob('kasa_kira_gelirleri_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Kira gelirleri CSV olarak indirildi.');
}

// ============================================================================
// 7. GİB KİRA GELİRİ BEYAN & VERGİ HESAPLAYICI (GMSİ — MART & TEMMUZ)
// ============================================================================
const GIB_TAX_TABLES = {
  2026: {
    label: '2026 Gelirleri (Mart 2027 Beyanı • 332 No.lu Tebliğ)',
    declarationYear: 2027,
    exemption: 58000,
    commercialThreshold: 400000,
    stampTax: 1520.50, // 2027 Damga Vergisi (72 No.lu Tebliğ, 31.12.2026 RG 33477) — Mart 2027 beyanı
    brackets: [
      { limit: 190000, rate: 0.15 },
      { limit: 400000, rate: 0.20 },
      { limit: 1000000, rate: 0.27 },
      { limit: 5300000, rate: 0.35 },
      { limit: Infinity, rate: 0.40 }
    ]
  },
  2025: {
    label: '2025 Gelirleri (Mart 2026 Beyanı • 329 No.lu Tebliğ)',
    declarationYear: 2026,
    exemption: 47000,
    commercialThreshold: 330000,
    stampTax: 1189.50, // 2026 Damga Vergisi (71 No.lu Tebliğ) — Mart 2026 beyanı
    brackets: [
      { limit: 158000, rate: 0.15 },
      { limit: 330000, rate: 0.20 },
      { limit: 800000, rate: 0.27 },
      { limit: 4300000, rate: 0.35 },
      { limit: Infinity, rate: 0.40 }
    ]
  },
  2027: {
    label: '2027 Gelirleri (Mart 2028 Beyanı • 337 No.lu Tebliğ)',
    declarationYear: 2028,
    exemption: 74000,
    commercialThreshold: 500000,
    stampTax: 1520.50, // 2027 baz (2028 damga vergisi Aralık 2027'de açıklanınca düzenlenebilir)
    brackets: [
      { limit: 240000, rate: 0.15 },
      { limit: 500000, rate: 0.20 },
      { limit: 1270000, rate: 0.27 },
      { limit: 6700000, rate: 0.35 },
      { limit: Infinity, rate: 0.40 }
    ]
  }
};

function calcProgressiveTax(matrah, brackets) {
  let rem = Math.max(0, Number(matrah) || 0);
  let prev = 0, tax = 0, topRate = 0.15;
  for (const b of brackets) {
    if (rem <= 0) break;
    const slice = b.limit === Infinity ? rem : Math.min(rem, b.limit - prev);
    if (slice > 0) {
      tax += slice * b.rate;
      topRate = b.rate;
      rem -= slice;
    }
    prev = b.limit;
  }
  return { tax, topRate, effectiveRate: matrah > 0 ? (tax / matrah) * 100 : 0 };
}

function estimateAnnualRentalsByType(year, mode) {
  let res = 0, comNet = 0;
  if (mode === 'actual') {
    const yPref = String(year) + '-';
    const comNames = new Set(state.rentals.filter(r => r.propertyType === 'commercial').map(r => trLower('Kira Geliri: ' + r.propertyName)));
    for (const tx of state.transactions) {
      if (tx.type === 'income' && tx.categoryId === 'c_rent_in' && tx.date.startsWith(yPref)) {
        if (comNames.has(trLower(tx.title || ''))) comNet += tx.amount;
        else res += tx.amount;
      }
    }
  } else {
    for (const r of state.rentals) {
      if (r.active === false) continue;
      if (r.propertyType === 'commercial') comNet += (Number(r.amount) || 0) * 12;
      else res += (Number(r.amount) || 0) * 12;
    }
  }
  return { res, comNet };
}

function calculateGibRentalTax(params) {
  const table = GIB_TAX_TABLES[params.year] || GIB_TAX_TABLES[2026];
  const resAnnual = Math.max(0, Number(params.resAnnual) || 0);
  const comNetAnnual = Math.max(0, Number(params.comNetAnnual) || 0);
  const realExpense = Math.max(0, Number(params.realExpense) || 0);
  const exemption = params.customExemption != null && !isNaN(params.customExemption) ? Math.max(0, params.customExemption) : table.exemption;
  const stampTax = params.customStamp != null && !isNaN(params.customStamp) ? Math.max(0, params.customStamp) : table.stampTax;
  const useExemption = params.useExemption !== false;
  const method = params.method === 'gercek' ? 'gercek' : 'goturu';

  const resTaxableBase = useExemption ? Math.max(0, resAnnual - exemption) : resAnnual;
  const comGross = comNetAnnual > 0 ? (comNetAnnual / 0.80) : 0;
  const comStopaj = comGross * 0.20;

  const resMustDeclare = resAnnual > (useExemption ? exemption : 0);
  const comMustDeclare = comGross > 0 && ((resTaxableBase + comGross) > table.commercialThreshold);
  const mustDeclare = resMustDeclare || comMustDeclare;

  const taxableGrossTotal = (resMustDeclare ? resTaxableBase : 0) + (comMustDeclare ? comGross : 0);
  const totalGrossForRatio = (resMustDeclare ? resAnnual : 0) + (comMustDeclare ? comGross : 0);

  // Götürü Gider (%15)
  const goturuExpense = taxableGrossTotal * 0.15;
  const matrahGoturu = Math.max(0, taxableGrossTotal - goturuExpense);
  const taxGoturuObj = calcProgressiveTax(matrahGoturu, table.brackets);

  // Gerçek Gider (GİB istisna oranı düşüldükten sonra indirilebilir kısım)
  const ratio = totalGrossForRatio > 0 ? (taxableGrossTotal / totalGrossForRatio) : 0;
  const deductibleReal = realExpense * ratio;
  const matrahGercek = Math.max(0, taxableGrossTotal - deductibleReal);
  const taxGercekObj = calcProgressiveTax(matrahGercek, table.brackets);

  const selectedMatrah = method === 'gercek' ? matrahGercek : matrahGoturu;
  const selectedExpense = method === 'gercek' ? deductibleReal : goturuExpense;
  const selectedTaxObj = method === 'gercek' ? taxGercekObj : taxGoturuObj;

  const creditedStopaj = comMustDeclare ? comStopaj : 0;
  const payableIncomeTax = mustDeclare ? Math.max(0, selectedTaxObj.tax - creditedStopaj) : 0;
  const refundAmount = mustDeclare ? Math.max(0, creditedStopaj - selectedTaxObj.tax) : 0;
  const appliedStamp = mustDeclare ? stampTax : 0;
  const installment1 = (payableIncomeTax / 2) + appliedStamp;
  const installment2 = payableIncomeTax / 2;
  const totalPayable = payableIncomeTax + appliedStamp;

  const betterMethod = taxGercekObj.tax < taxGoturuObj.tax ? 'gercek' : 'goturu';
  const methodSavings = Math.abs(taxGoturuObj.tax - taxGercekObj.tax);

  return {
    table, declarationYear: table.declarationYear, resAnnual, comNetAnnual, comGross, comStopaj,
    exemption, stampTax: appliedStamp, mustDeclare, resMustDeclare, comMustDeclare,
    taxableGrossTotal, goturuExpense, deductibleReal, selectedExpense,
    matrahGoturu, matrahGercek, selectedMatrah,
    calcTax: selectedTaxObj.tax, topRate: selectedTaxObj.topRate, effectiveRate: selectedTaxObj.effectiveRate,
    creditedStopaj, payableIncomeTax, refundAmount, installment1, installment2, totalPayable,
    betterMethod, methodSavings
  };
}

let _lastGibResult = null;

function readGibFormParams() {
  const year = parseInt(document.getElementById('gib-year')?.value || '2026', 10) || 2026;
  const resAnnual = parseAmount(document.getElementById('gib-res')?.value) || 0;
  const comNetAnnual = parseAmount(document.getElementById('gib-com')?.value) || 0;
  const method = document.getElementById('gib-method')?.value || 'goturu';
  const realExpense = parseAmount(document.getElementById('gib-real')?.value) || 0;
  const useExemption = !!document.getElementById('gib-exempt-chk')?.checked;
  const customExemption = parseAmount(document.getElementById('gib-exempt-val')?.value);
  const customStamp = parseAmount(document.getElementById('gib-stamp')?.value);
  return { year, resAnnual, comNetAnnual, method, realExpense, useExemption, customExemption, customStamp };
}

function syncGibYearDefaults() {
  const year = parseInt(document.getElementById('gib-year')?.value || '2026', 10) || 2026;
  const t = GIB_TAX_TABLES[year] || GIB_TAX_TABLES[2026];
  const exEl = document.getElementById('gib-exempt-val');
  const stEl = document.getElementById('gib-stamp');
  if (exEl) exEl.value = String(t.exemption);
  if (stEl) stEl.value = String(t.stampTax).replace('.', ',');
  updateGibTaxPreview();
}

function fillGibFromRentals(mode) {
  const year = parseInt(document.getElementById('gib-year')?.value || '2026', 10) || 2026;
  const est = estimateAnnualRentalsByType(year, mode);
  const rEl = document.getElementById('gib-res');
  const cEl = document.getElementById('gib-com');
  if (rEl) rEl.value = est.res > 0 ? String(est.res).replace('.', ',') : '0';
  if (cEl) cEl.value = est.comNet > 0 ? String(est.comNet).replace('.', ',') : '0';
  updateGibTaxPreview();
  toast(mode === 'actual' ? (year + ' yılı tahsil edilen kiralar aktarıldı.') : 'Kayıtlı mülklerin 12 aylık tahmini aktarıldı.');
}

function updateGibTaxPreview() {
  const box = document.getElementById('gib-preview');
  const realWrap = document.getElementById('gib-real-wrap');
  const p = readGibFormParams();
  if (realWrap) realWrap.style.display = p.method === 'gercek' ? 'block' : 'none';
  if (!box) return;
  const r = calculateGibRentalTax(p);
  _lastGibResult = r;

  if (!r.mustDeclare) {
    box.innerHTML = `
      <div class="alert-box alert-green">
        <div class="bold green">✓ Beyanname Vermeniz Gerekmiyor</div>
        <div class="xs muted" style="margin-top:3px;">Yıllık konut kira geliriniz ${fmtMoney(r.exemption, { forceShow: true })} istisna sınırının (ve varsa işyeri beyan sınırının) altında kaldığı için gelir vergisi çıkmaz.</div>
      </div>`;
    return;
  }

  box.innerHTML = `
    <div class="calc-preview">
      <div class="xs bold indigo">${r.table.label}</div>
      <div class="row-between xs"><span class="muted">İstisna Sonrası Gelir:</span><span class="bold tabular">${fmtMoney(r.taxableGrossTotal, { forceShow: true })}</span></div>
      <div class="row-between xs"><span class="muted">${p.method === 'gercek' ? 'İndirilebilir Gerçek Gider' : 'Götürü Gider (%15)'}:</span><span class="bold green tabular">−${fmtMoney(r.selectedExpense, { forceShow: true })}</span></div>
      <div class="row-between xs"><span class="muted">Vergi Matrahı (Dilim %${Math.round(r.topRate * 100)}):</span><span class="bold tabular">${fmtMoney(r.selectedMatrah, { forceShow: true })}</span></div>
      <div class="row-between xs"><span class="muted">Hesaplanan Gelir Vergisi:</span><span class="bold tabular">${fmtMoney(r.calcTax, { forceShow: true })}</span></div>
      ${r.creditedStopaj > 0 ? `<div class="row-between xs"><span class="muted">− İşyeri %20 Stopaj Mahsubu:</span><span class="bold green tabular">−${fmtMoney(r.creditedStopaj, { forceShow: true })}</span></div>` : ''}
      <div class="row-between xs"><span class="muted">+ Beyanname Damga Vergisi:</span><span class="bold tabular">${fmtMoney(r.stampTax, { forceShow: true })}</span></div>
      ${r.refundAmount > 0 ? `<div class="row-between xs"><span class="bold green">Vergi İadesi Alacağınız:</span><span class="extrabold green tabular">${fmtMoney(r.refundAmount, { forceShow: true })}</span></div>` : ''}
      <div class="grid-2" style="border-top:1px solid var(--card-bd);padding-top:8px;margin-top:4px;">
        <div style="background:var(--card-bg);border:1px solid var(--card-bd);border-radius:12px;padding:8px;text-align:center;">
          <div class="xs muted">1. Taksit + Damga</div>
          <div class="extrabold red tabular" style="font-size:14px;">${fmtMoney(r.installment1, { forceShow: true })}</div>
          <div class="xs muted">Son: 31 Mart ${r.declarationYear}</div>
        </div>
        <div style="background:var(--card-bg);border:1px solid var(--card-bd);border-radius:12px;padding:8px;text-align:center;">
          <div class="xs muted">2. Taksit</div>
          <div class="extrabold amber tabular" style="font-size:14px;">${fmtMoney(r.installment2, { forceShow: true })}</div>
          <div class="xs muted">Son: 31 Temmuz ${r.declarationYear}</div>
        </div>
      </div>
      <div class="row-between xs" style="padding-top:4px;"><span class="bold">Toplam Ödenecek (Mart + Temmuz):</span><span class="extrabold red tabular">${fmtMoney(r.totalPayable, { forceShow: true })}</span></div>
      ${p.realExpense > 0 && r.methodSavings > 1 ? `<div class="xs green bold">💡 ${r.betterMethod === 'gercek' ? 'Gerçek Gider' : 'Götürü Gider (%15)'} yöntemi size ${fmtMoney(r.methodSavings, { forceShow: true })} daha az vergi çıkarıyor!</div>` : ''}
    </div>`;
}

function exportGibTaxAlarms() {
  const r = _lastGibResult || calculateGibRentalTax(readGibFormParams());
  const y = r.declarationYear;
  const evs = [
    {
      date: y + '-03-01',
      title: `🏛️ GİB Kira Beyannamesi Dönemi Başladı (${r.table.label.slice(0, 4)})`,
      description: `hazirbeyan.gib.gov.tr üzerinden beyanname verilecek. Tahmini toplam ödeme: ${fmtMoney(r.totalPayable, { forceShow: true })}`,
      remindDays: [3, 0]
    },
    {
      date: y + '-03-31',
      title: `🏛️ Kira Vergisi 1. Taksit + Damga (${fmtMoney(r.installment1, { forceShow: true })})`,
      description: `Son beyan ve 1. taksit ödeme günü. Damga vergisi dahil: ${fmtMoney(r.installment1, { forceShow: true })}`,
      remindDays: [7, 3, 1, 0]
    },
    {
      date: y + '-07-31',
      title: `🏛️ Kira Vergisi 2. Taksit (${fmtMoney(r.installment2, { forceShow: true })})`,
      description: `Kira gelir vergisi 2. taksit son ödeme günü: ${fmtMoney(r.installment2, { forceShow: true })}`,
      remindDays: [7, 3, 1, 0]
    }
  ];
  downloadIcs('kasa_gib_kira_vergisi_' + y + '.ics', evs);
}

function openGibRentalTaxModal() {
  const defaultYear = 2026;
  const t = GIB_TAX_TABLES[defaultYear];
  const est = estimateAnnualRentalsByType(defaultYear, 'estimate');
  showModal(`
    <div class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🏛️ GİB Kira Beyanı & Vergi</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>

      <div>
        <label class="field-lbl">Gelir Yılı (Resmi GİB Tarifesi)</label>
        <select id="gib-year" onchange="syncGibYearDefaults()">
          <option value="2026" selected>2026 Gelirleri → Mart 2027 Beyanı (Resmi 332 Tebliğ)</option>
          <option value="2025">2025 Gelirleri → Mart 2026 Beyanı (Resmi 329 Tebliğ)</option>
          <option value="2027">2027 Gelirleri → Mart 2028 Beyanı (Resmi 337 Tebliğ)</option>
        </select>
      </div>

      <div class="row" style="gap:6px;">
        <button type="button" class="chip grow" style="justify-content:center;" onclick="fillGibFromRentals('estimate')">📊 12 Aylık Tahmini Çek</button>
        <button type="button" class="chip grow" style="justify-content:center;" onclick="fillGibFromRentals('actual')">✓ Tahsil Edilenleri Çek</button>
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Yıllık Konut Kirası (₺)</label>
          <input id="gib-res" type="text" inputmode="decimal" value="${est.res > 0 ? String(est.res).replace('.', ',') : ''}" placeholder="Örn: 360.000" oninput="updateGibTaxPreview()" />
        </div>
        <div>
          <label class="field-lbl">Yıllık İşyeri Net Kirası (₺)</label>
          <input id="gib-com" type="text" inputmode="decimal" value="${est.comNet > 0 ? String(est.comNet).replace('.', ',') : ''}" placeholder="Varsa (%20 stopajlı)" oninput="updateGibTaxPreview()" />
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Gider Yöntemi</label>
          <select id="gib-method" onchange="updateGibTaxPreview()">
            <option value="goturu">Götürü Gider (%15)</option>
            <option value="gercek">Gerçek Gider (Belgeliler)</option>
          </select>
        </div>
        <div>
          <label class="field-lbl">Damga Vergisi (₺)</label>
          <input id="gib-stamp" type="text" inputmode="decimal" value="${String(t.stampTax).replace('.', ',')}" oninput="updateGibTaxPreview()" />
        </div>
      </div>

      <div id="gib-real-wrap" style="display:none;">
        <label class="field-lbl">Yıllık Belgeli Gerçek Gider (Sigorta, Bakım, Kredi Faizi, Kendi Kiranız)</label>
        <input id="gib-real" type="text" inputmode="decimal" value="" placeholder="Örn: 95.000" oninput="updateGibTaxPreview()" />
      </div>

      <div class="grid-2" style="align-items:center;">
        <label class="row xs bold"><input id="gib-exempt-chk" type="checkbox" checked onchange="updateGibTaxPreview()" /> Konut İstisnası Uygula</label>
        <input id="gib-exempt-val" type="text" inputmode="decimal" value="${t.exemption}" oninput="updateGibTaxPreview()" title="Mesken istisna tutarı" />
      </div>

      <div id="gib-preview"></div>

      <div class="grid-2">
        <button type="button" class="btn-primary full" style="background:#4338ca;" onclick="exportGibTaxAlarms()">🔔 Mart & Temmuz Alarmı</button>
        <a href="https://hazirbeyan.gib.gov.tr" target="_blank" rel="noopener" class="btn-primary full" style="text-decoration:none;">🌐 GİB Hazır Beyan</a>
      </div>
      <div class="xs muted" style="text-align:center;">329/332/337 No.lu GVK Tebliğleri ve 72 No.lu Damga Vergisi Tebliğine (31.12.2026 RG) göredir; kesin tahakkuk GİB Hazır Beyan sisteminde oluşur.</div>
    </div>`);
  updateGibTaxPreview();
}

// ============================================================================
// 8. YILLIK KİRA ARTIŞ (TÜFE) HESAPLAYICI
// ============================================================================
function updateRentIncreasePreview() {
  const box = document.getElementById('ri-preview');
  if (!box) return;
  const cur = parseAmount(document.getElementById('ri-cur')?.value) || 0;
  const pct = parseAmount(document.getElementById('ri-pct')?.value) || 0;
  const inc = cur * (pct / 100);
  const next = cur + inc;
  box.innerHTML = `
    <div class="row-between xs"><span class="muted">Mevcut Aylık Kira:</span><span class="bold tabular">${fmtMoney(cur, { forceShow: true })}</span></div>
    <div class="row-between xs"><span class="muted">Artış Tutarı (%${pct.toLocaleString('tr-TR')}):</span><span class="bold green tabular">${fmtMoney(inc, { forceShow: true, showPlus: true })}</span></div>
    <div class="row-between" style="border-top:1px solid var(--card-bd);padding-top:6px;"><span class="bold">Yeni Aylık Kira:</span><span class="extrabold green tabular" style="font-size:16px;">${fmtMoney(next, { forceShow: true })}</span></div>
    <div class="row-between xs"><span class="muted">Yıllık Toplam Yeni Kira (12 Ay):</span><span class="bold tabular">${fmtMoney(next * 12, { forceShow: true })}</span></div>`;
}

function onRentIncreaseSelect(rentId) {
  const r = state.rentals.find(x => x.id === rentId);
  const curEl = document.getElementById('ri-cur');
  if (r && curEl) curEl.value = String(r.amount).replace('.', ',');
  updateRentIncreasePreview();
}

function openRentIncreaseModal(preselectId) {
  const sel = preselectId ? state.rentals.find(x => x.id === preselectId) : state.rentals[0];
  showModal(`
    <form onsubmit="applyRentIncrease(event)" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">📈 TÜFE Kira Artış Hesaplayıcı</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      ${state.rentals.length ? `
        <div>
          <label class="field-lbl">Mülk Seç (isteğe bağlı)</label>
          <select id="ri-rent" onchange="onRentIncreaseSelect(this.value)">
            <option value="">Sadece Hesapla</option>
            ${state.rentals.map(r => `<option value="${r.id}" ${sel && sel.id === r.id ? 'selected' : ''}>${esc(r.propertyName)} (${fmtMoney(r.amount, { forceShow: true })})</option>`).join('')}
          </select>
        </div>` : ''}
      <div class="grid-2">
        <div>
          <label class="field-lbl">Mevcut Kira (${state.settings.currency})</label>
          <input id="ri-cur" required type="text" inputmode="decimal" value="${sel ? String(sel.amount).replace('.', ',') : ''}" placeholder="Örn: 25.000" oninput="updateRentIncreasePreview()" />
        </div>
        <div>
          <label class="field-lbl">TÜFE 12 Aylık Ort. (%)</label>
          <input id="ri-pct" required type="text" inputmode="decimal" value="40" placeholder="Örn: 44,38" oninput="updateRentIncreasePreview()" />
        </div>
      </div>
      <div id="ri-preview" class="calc-preview"></div>
      ${state.rentals.length ? '<button type="submit" class="btn-primary full" style="background:#059669;">Yeni Kirayı Seçili Mülke Uygula</button>' : ''}
    </form>`);
  updateRentIncreasePreview();
}

function applyRentIncrease(e) {
  e.preventDefault();
  const rentId = document.getElementById('ri-rent')?.value;
  const cur = parseAmount(document.getElementById('ri-cur').value);
  const pct = parseAmount(document.getElementById('ri-pct').value);
  if (!cur || cur <= 0 || isNaN(pct)) return toast('Geçerli tutar ve oran girin.');
  const next = Number((cur * (1 + pct / 100)).toFixed(2));
  if (!rentId) return toast('Yeni kira: ' + fmtMoney(next, { forceShow: true }));
  const r = state.rentals.find(x => x.id === rentId);
  if (!r) return;
  r.amount = next;
  saveState(); closeModal(); render();
  toast(`${r.propertyName} kirası ${fmtMoney(next, { forceShow: true })} olarak güncellendi!`);
}

// ============================================================================
// 9. YILLIK VERGİ TAKVİMİ ŞABLONLARI (MTV • EMLAK • KİRA BEYANI)
// ============================================================================
const ANNUAL_TAX_TEMPLATES = [
  { id: 'mtv1', month: 1, day: 31, title: '🚗 MTV 1. Taksit Son Ödeme Günü', desc: 'Motorlu Taşıtlar Vergisi 1. taksit (dijital.gib.gov.tr)' },
  { id: 'kira1', month: 3, day: 31, title: '🏛️ Kira Geliri Beyanı & 1. Taksit Son Günü', desc: 'GİB Hazır Beyan + 1. Taksit & Damga Vergisi (hazirbeyan.gib.gov.tr)' },
  { id: 'emlak1', month: 5, day: 31, title: '🏠 Emlak Vergisi 1. Taksit Son Günü', desc: 'Belediye / e-Devlet Emlak Vergisi 1. taksit' },
  { id: 'mtv2', month: 7, day: 31, title: '🚗 MTV 2. Taksit Son Ödeme Günü', desc: 'Motorlu Taşıtlar Vergisi 2. taksit (dijital.gib.gov.tr)' },
  { id: 'kira2', month: 7, day: 31, title: '🏛️ Kira Geliri Vergisi 2. Taksit Son Günü', desc: 'Kira gelir vergisi 2. taksit ödemesi' },
  { id: 'emlak2', month: 11, day: 30, title: '🏠 Emlak Vergisi 2. Taksit Son Günü', desc: 'Belediye / e-Devlet Emlak Vergisi 2. taksit' }
];

function nextAnnualDateISO(month, day) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let y = now.getFullYear();
  let d = new Date(y, month - 1, day);
  if (d < today) y++;
  return y + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function openTaxCalendarModal() {
  showModal(`
    <form onsubmit="exportSelectedTaxCalendar(event)" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">📆 Yıllık Vergi Takvimi</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="xs muted">Size uygun vergi tarihlerini seçin; iPhone Takvim'e her yıl otomatik tekrarlayan çevrimdışı alarm olarak eklensin.</div>
      <div class="col" style="gap:7px;">
        ${ANNUAL_TAX_TEMPLATES.map(t => `
          <label class="remind-opt" style="justify-content:space-between;">
            <span class="row" style="gap:8px;">
              <input type="checkbox" id="tc-${t.id}" checked />
              <span>${t.title.replace(' Son Ödeme Günü', '').replace(' Son Günü', '')}</span>
            </span>
            <span class="xs muted">${t.day} ${SHORT_MONTHS_TR[t.month - 1]}</span>
          </label>`).join('')}
      </div>
      ${renderRemindDaysPicker('tc', [7, 3, 0])}
      <button type="submit" class="btn-primary full" style="background:#4338ca;">🔔 Seçilenleri iPhone'a Aktar (.ics)</button>
    </form>`);
}

function exportSelectedTaxCalendar(e) {
  e.preventDefault();
  const remindDays = readRemindDaysPicker('tc');
  const events = [];
  for (const t of ANNUAL_TAX_TEMPLATES) {
    const el = document.getElementById('tc-' + t.id);
    if (el && el.checked) {
      events.push({
        date: nextAnnualDateISO(t.month, t.day),
        title: t.title,
        description: t.desc,
        rrule: 'FREQ=YEARLY',
        remindDays
      });
    }
  }
  if (!events.length) return toast('En az bir vergi dönemi seçin.');
  closeModal();
  downloadIcs('kasa_yillik_vergi_takvimi.ics', events);
}

// ============================================================================
// 10. 12 AYLIK KİRA ÖDEME TAKVİMİ (GEÇMİŞ / GELECEK AY İŞARETLEME)
// ============================================================================
function toggleRentalMonth(rentId, monthKey) {
  const r = state.rentals.find(x => x.id === rentId); if (!r) return;
  if (!Array.isArray(r.paidMonths)) r.paidMonths = [];
  const exists = r.paidMonths.includes(monthKey);
  const [yy, mm] = monthKey.split('-').map(Number);
  const monthLabel = MONTHS_TR[(mm || 1) - 1] + ' ' + yy;

  if (exists) {
    r.paidMonths = r.paidMonths.filter(m => m !== monthKey);
    if (r.lastTxByMonth && r.lastTxByMonth[monthKey]) {
      const txId = r.lastTxByMonth[monthKey];
      state.transactions = state.transactions.filter(t => t.id !== txId);
      delete r.lastTxByMonth[monthKey];
    }
    saveState(); render();
    toast(`${r.propertyName} — ${monthLabel} ödenmedi olarak işaretlendi.`);
    return;
  }

  r.paidMonths.push(monthKey);
  const txId = uid('tx');
  r.lastTxByMonth = r.lastTxByMonth || {};
  r.lastTxByMonth[monthKey] = txId;
  const txDate = monthKey === currentMonthKey() ? todayISO() : rentalDueISOForMonth(r.dueDay, yy, (mm || 1) - 1);
  const safeAccId = accById(r.accountId) ? r.accountId : (state.accounts[0] && state.accounts[0].id);
  const isPastYear = yy < new Date().getFullYear();
  state.transactions.unshift({
    id: txId, type: 'income', amount: r.amount, accountId: safeAccId,
    toAccountId: null, categoryId: 'c_rent_in',
    title: 'Kira Geliri: ' + r.propertyName,
    note: (isPastYear ? '[Geçmiş Arşiv] ' : '') + monthLabel + (r.tenantName ? (' • Kiracı: ' + r.tenantName) : ''),
    date: txDate,
    archiveOnly: isPastYear
  });
  saveState(); render();
  toast(isPastYear
    ? `${r.propertyName} — ${monthLabel} geçmiş arşiv olarak işlendi (bakiyeyi etkilemez, GİB raporuna eklendi).`
    : `${r.propertyName} — ${monthLabel} tahsil edildi ve kasaya işlendi!`);
}

// ============================================================================
// 11. ÖNÜMÜZDEKİ 30 GÜN NAKİT AKIŞI PROJEKSİYONU
// ============================================================================
function compute30DayCashflow() {
  const now = new Date();
  const curCash = totalNetBalance();
  const inflows = [];
  const outflows = [];

  // 1. Unpaid rentals due within next 30 days (including overdue this month)
  for (const r of state.rentals) {
    if (r.active === false) continue;
    const dueThis = rentalCurrentDueISO(r);
    const diffThis = daysUntil(dueThis);
    if (!isRentalPaidThisMonth(r) && diffThis !== null && diffThis <= 30) {
      inflows.push({ label: '🏠 Kira: ' + r.propertyName, amount: Number(r.amount) || 0, date: dueThis });
    } else {
      const nextDue = addMonthsISO(dueThis, 1);
      const diffNext = daysUntil(nextDue);
      if (diffNext !== null && diffNext >= 0 && diffNext <= 30) {
        inflows.push({ label: '🏠 Kira: ' + r.propertyName, amount: Number(r.amount) || 0, date: nextDue });
      }
    }
  }

  // 2. Active deposits maturing within next 30 days (net interest inflow)
  for (const dep of state.deposits) {
    if (dep.status === 'closed') continue;
    const m = depositMetrics(dep);
    if (m.daysLeft !== null && m.daysLeft >= -7 && m.daysLeft <= 30 && m.netInterest > 0) {
      inflows.push({ label: '🏦 Mevduat Faizi: ' + dep.bankName, amount: m.netInterest, date: m.maturityDate });
    }
  }

  // 3. Open debts & receivables due within next 30 days (including overdue)
  for (const d of state.debts) {
    if (d.isSettled || !d.dueDate) continue;
    const diff = daysUntil(d.dueDate);
    if (diff !== null && diff <= 30) {
      const rem = debtRemaining(d);
      if (rem <= 0) continue;
      if (d.direction === 'receivable') inflows.push({ label: 'Alacak: ' + d.personName, amount: rem, date: d.dueDate });
      else outflows.push({ label: 'Borç: ' + d.personName, amount: rem, date: d.dueDate });
    }
  }

  // 4. Active recurring income / bills / loans within next 30 days
  for (const r of state.recurring) {
    if (!r.active) continue;
    const diff = daysUntil(r.nextDueDate);
    if (diff !== null && diff <= 30) {
      const k = RECURRING_KINDS[r.kind || 'bill'] || RECURRING_KINDS.other;
      if (r.type === 'income') inflows.push({ label: k.icon + ' ' + r.title, amount: Number(r.amount) || 0, date: r.nextDueDate });
      else outflows.push({ label: k.icon + ' ' + r.title, amount: Number(r.amount) || 0, date: r.nextDueDate });
    }
  }

  // 5. Credit card debt with due day within 30 days
  for (const a of state.accounts) {
    if (a.type !== 'credit_card') continue;
    const bal = accountBalance(a.id);
    if (bal < 0 && a.dueDay) {
      const due = nextDayOfMonthISO(a.dueDay);
      const diff = daysUntil(due);
      if (diff !== null && diff <= 30) {
        outflows.push({ label: '💳 Kart Ekstresi: ' + a.name, amount: Math.abs(bal), date: due });
      }
    }
  }

  // 6. Future-dated bank/cash transactions (e.g. installments) within next 30 days
  for (const tx of state.transactions) {
    if (!tx.date || tx.type === 'transfer' || tx.archiveOnly) continue;
    const acc = accById(tx.accountId);
    if (!acc || acc.type === 'credit_card') continue;
    const diff = daysUntil(tx.date);
    if (diff !== null && diff > 0 && diff <= 30) {
      const amt = Number(tx.amount) || 0;
      if (amt <= 0) continue;
      if (tx.type === 'income') inflows.push({ label: '🗓️ ' + tx.title, amount: amt, date: tx.date.slice(0, 10) });
      else if (tx.type === 'expense') outflows.push({ label: '🗓️ ' + tx.title, amount: amt, date: tx.date.slice(0, 10) });
    }
  }

  const inflow = inflows.reduce((s, x) => s + x.amount, 0);
  const outflow = outflows.reduce((s, x) => s + x.amount, 0);
  const projected = curCash + inflow - outflow;
  return { curCash, inflow, outflow, netDelta: inflow - outflow, projected, inflows, outflows };
}

function renderCashflow30Card() {
  const cf = compute30DayCashflow();
  return `
    <div class="card card-pad col" style="gap:10px;">
      <div class="row-between">
        <h2 class="sec-title">🔮 Önümüzdeki 30 Gün Nakit Akışı</h2>
        <span class="xs bold ${cf.netDelta >= 0 ? 'green' : 'red'}">${fmtMoney(cf.netDelta, { showPlus: true })}</span>
      </div>
      <div class="grid-3" style="text-align:center;background:var(--soft);border-radius:14px;padding:10px;">
        <div><div class="xs muted">Girecek</div><div class="xs extrabold green tabular">+${fmtMoney(cf.inflow)}</div></div>
        <div><div class="xs muted">Çıkacak</div><div class="xs extrabold red tabular">−${fmtMoney(cf.outflow)}</div></div>
        <div><div class="xs muted">30g Tahmini</div><div class="xs extrabold tabular ${cf.projected >= 0 ? 'green' : 'red'}">${fmtMoney(cf.projected)}</div></div>
      </div>
      ${(cf.inflows.length || cf.outflows.length) ? `
        <div class="col" style="gap:4px;">
          ${cf.inflows.slice(0, 4).map(x => `<div class="row-between xs"><span class="truncate">${esc(x.label)} <span class="muted">(${fmtDateShort(x.date)})</span></span><span class="bold green tabular">+${fmtMoney(x.amount)}</span></div>`).join('')}
          ${cf.outflows.slice(0, 4).map(x => `<div class="row-between xs"><span class="truncate">${esc(x.label)} <span class="muted">(${fmtDateShort(x.date)})</span></span><span class="bold red tabular">−${fmtMoney(x.amount)}</span></div>`).join('')}
        </div>` : '<div class="xs muted">Kira, mevduat, kredi veya vade ekledikçe 30 günlük nakit akışı burada otomatik hesaplanır.</div>'}
    </div>`;
}

// ============================================================================
// 12. SABİT VARLIKLAR & BORSA / YATIRIM FONU PORTFÖYÜ (otherAssets)
// ============================================================================
const OTHER_ASSET_KINDS = {
  real_estate: { label: 'Gayrimenkul (Ev/Arsa)', icon: '🏠', color: '#0f766e', isLiquid: false },
  vehicle: { label: 'Araç', icon: '🚗', color: '#475569', isLiquid: false },
  item: { label: 'Eşya / Değerli', icon: '🛋️', color: '#64748b', isLiquid: false },
  stock: { label: 'Borsa / Hisse', icon: '📈', color: '#16a34a', isLiquid: true },
  fund: { label: 'Yatırım Fonu / BES', icon: '📊', color: '#2563eb', isLiquid: true },
  other: { label: 'Diğer Sabit Varlık', icon: '💎', color: '#7c3aed', isLiquid: false }
};

function otherAssetValue(item) {
  return (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
}
function otherAssetCost(item) {
  const b = Number(item.buyUnitPrice) || 0;
  return b > 0 ? (Number(item.quantity) || 1) * b : 0;
}
function otherAssetsSummary() {
  let totalValue = 0, liquidValue = 0, fixedValue = 0, liquidCount = 0, fixedCount = 0, totalCost = 0, costedValue = 0;
  for (const it of state.otherAssets) {
    const v = otherAssetValue(it), c = otherAssetCost(it);
    const kind = OTHER_ASSET_KINDS[it.category] || OTHER_ASSET_KINDS.other;
    totalValue += v;
    if (kind.isLiquid) { liquidValue += v; liquidCount++; }
    else { fixedValue += v; fixedCount++; }
    if (c > 0) { totalCost += c; costedValue += v; }
  }
  const profit = totalCost > 0 ? (costedValue - totalCost) : null;
  const profitPct = totalCost > 0 ? ((costedValue - totalCost) / totalCost) * 100 : null;
  return { count: state.otherAssets.length, totalValue, liquidValue, fixedValue, liquidCount, fixedCount, totalCost, profit, profitPct };
}

function renderOtherAssetsSection() {
  const sum = otherAssetsSummary();
  const list = state.otherAssets;
  return `
    <section class="hero-other">
      <div class="hero-top">
        <span style="opacity:.92;font-weight:700;">Ev / Araç / Eşya & Borsa (Ayrı Takip)</span>
        <span class="hero-pill">${sum.count} kayıt</span>
      </div>
      <div class="hero-amount">${fmtMoney(sum.totalValue)}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">🏠 Ev / Araç / Eşya (${sum.fixedCount})</div><div class="hero-stat-val">${fmtMoney(sum.fixedValue)}</div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">📈 Borsa / Fon (${sum.liquidCount})</div><div class="hero-stat-val">${fmtMoney(sum.liquidValue)}</div></div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" style="background:#0f766e;" onclick="openOtherAssetModal()">+ Ev / Araç / Eşya / Hisse</button>
      <button class="btn-primary full" onclick="exportOtherAssetsCsv()">CSV Dışa Aktar</button>
    </div>

    <div class="col" style="gap:9px;">
      ${list.length ? list.map(it => {
        const k = OTHER_ASSET_KINDS[it.category] || OTHER_ASSET_KINDS.other;
        const val = otherAssetValue(it), cost = otherAssetCost(it), prof = cost > 0 ? (val - cost) : null;
        return `
          <div class="card card-pad col" style="gap:8px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openOtherAssetModal('${it.id}')">
                <div class="tx-badge" style="background:${k.color}20;color:${k.color};font-size:18px;">${k.icon}</div>
                <div class="grow">
                  <div class="bold truncate">${esc(it.title)}</div>
                  <div class="xs muted truncate">${k.label}${Number(it.quantity) !== 1 ? (' • ' + Number(it.quantity).toLocaleString('tr-TR') + ' adet/lot') : ''}${it.note ? ' • ' + esc(it.note) : ''}</div>
                </div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold tabular">${fmtMoney(val)}</div>
                ${prof !== null ? `<div class="xs bold tabular ${prof >= 0 ? 'green' : 'red'}">${fmtMoney(prof, { showPlus: true })}</div>` : `<div class="xs muted">${fmtDateShort(it.date)}</div>`}
              </div>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz sabit varlık veya hisse/fon kaydı yok</div>
          <div class="xs muted" style="margin-top:4px;">Ev, arsa, araç tahmini değerinizi veya BIST hisse / TEFAS fon portföyünüzü ekleyip Gerçek Net Servet grafiğinizde görebilirsiniz.</div>
        </div>`}
    </div>`;
}

function openOtherAssetModal(editId) {
  const it = editId ? state.otherAssets.find(x => x.id === editId) : null;
  showModal(`
    <form onsubmit="submitOtherAsset(event,'${it ? it.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${it ? 'Varlığı Düzenle' : 'Yeni Varlık / Hisse / Fon'}</h3>
        <div class="row">
          ${it ? `<button type="button" class="btn-danger-soft" onclick="deleteOtherAsset('${it.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div>
        <label class="field-lbl">Varlık Kategorisi</label>
        <select id="oa-cat">
          ${Object.entries(OTHER_ASSET_KINDS).map(([k, v]) => `<option value="${k}" ${(it ? it.category : 'real_estate') === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`).join('')}
        </select>
      </div>
      <div><label class="field-lbl">Ad / Açıklama</label><input id="oa-title" required value="${esc(it ? it.title : '')}" placeholder="Örn: Kadıköy Daire, 2023 Corolla, THYAO, BES Fon" /></div>
      <div class="grid-3">
        <div><label class="field-lbl">Adet / Lot</label><input id="oa-qty" required type="text" inputmode="decimal" value="${it ? String(it.quantity).replace('.', ',') : '1'}" /></div>
        <div><label class="field-lbl">Güncel Birim (${state.settings.currency})</label><input id="oa-price" required type="text" inputmode="decimal" value="${it ? String(it.unitPrice).replace('.', ',') : ''}" placeholder="Örn: 4.500.000" /></div>
        <div><label class="field-lbl">Alış Birim</label><input id="oa-buy" type="text" inputmode="decimal" value="${it && it.buyUnitPrice ? String(it.buyUnitPrice).replace('.', ',') : ''}" placeholder="İsteğe bağlı" /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Tarih</label><input id="oa-date" type="date" value="${it && it.date ? it.date : todayISO()}" /></div>
        <div><label class="field-lbl">Not</label><input id="oa-note" value="${esc(it ? it.note : '')}" placeholder="İsteğe bağlı" /></div>
      </div>
      <button type="submit" class="btn-primary full" style="background:#0f766e;">Kaydet</button>
    </form>`);
}

function submitOtherAsset(e, editId) {
  e.preventDefault();
  const category = document.getElementById('oa-cat').value;
  const title = document.getElementById('oa-title').value.trim();
  const quantity = parseAmount(document.getElementById('oa-qty').value);
  const unitPrice = parseAmount(document.getElementById('oa-price').value);
  const buyVal = parseAmount(document.getElementById('oa-buy').value);
  const buyUnitPrice = (buyVal && buyVal > 0) ? buyVal : 0;
  const date = document.getElementById('oa-date').value || todayISO();
  const note = document.getElementById('oa-note').value.trim();
  if (!title || !quantity || quantity <= 0 || !unitPrice || unitPrice <= 0) return toast('Geçerli ad, adet ve güncel değer girin.');
  const obj = { id: editId || uid('oa'), category, title, quantity, unitPrice, buyUnitPrice, date, note };
  if (editId) { const i = state.otherAssets.findIndex(x => x.id === editId); if (i >= 0) state.otherAssets[i] = obj; }
  else state.otherAssets.unshift(obj);
  saveState(); closeModal(); render(); toast('Varlık kaydedildi.');
}

function deleteOtherAsset(id, confirmed) {
  if (!confirmed) return openConfirmModal('Varlığı Sil', 'Bu varlık kaydı portföyden silinecek. Emin misiniz?', () => deleteOtherAsset(id, true));
  state.otherAssets = state.otherAssets.filter(x => x.id !== id);
  saveState(); closeModal(); render(); toast('Varlık silindi.');
}

function exportOtherAssetsCsv() {
  if (!state.otherAssets.length) return toast('Dışa aktarılacak varlık kaydı yok.');
  const lines = ['\uFEFFKategori;Başlık;Adet/Lot;Güncel Birim;Toplam Değer;Alış Maliyeti;Kâr/Zarar;Tarih;Not'];
  for (const it of state.otherAssets) {
    const k = OTHER_ASSET_KINDS[it.category] || OTHER_ASSET_KINDS.other;
    const val = otherAssetValue(it), cost = otherAssetCost(it), prof = cost > 0 ? (val - cost) : 0;
    lines.push([k.label, csvEsc(it.title), String(it.quantity).replace('.', ','), Number(it.unitPrice).toFixed(2).replace('.', ','), val.toFixed(2).replace('.', ','), cost.toFixed(2).replace('.', ','), prof.toFixed(2).replace('.', ','), it.date || '', csvEsc(it.note || '')].join(';'));
  }
  downloadBlob('kasa_sabit_varlik_borsa_' + todayISO() + '.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('Sabit varlık / borsa portföyü CSV olarak indirildi.');
}

// ============================================================================
// 13. VADELİ MEVDUAT BİLEŞİK FAİZ & VADE KIYASLAMA ARACI
// ============================================================================
function computeCompoundPlan(principal, totalDays, termDays, annualRate, taxRate) {
  const safeTerm = Math.max(1, Number(termDays) || 32);
  const fullCycles = Math.floor(totalDays / safeTerm);
  const remDays = totalDays % safeTerm;
  let bal = Math.max(0, Number(principal) || 0);
  const netRateFactor = (Number(annualRate) / 100) * (1 - (Number(taxRate) / 100));
  for (let i = 0; i < fullCycles; i++) {
    bal += bal * netRateFactor * (safeTerm / 365);
  }
  if (remDays > 0) {
    bal += bal * netRateFactor * (remDays / 365);
  }
  const profit = bal - principal;
  const effAnnualPct = principal > 0 && totalDays > 0 ? (profit / principal) * (365 / totalDays) * 100 : 0;
  return { finalBalance: bal, profit, cycles: fullCycles, effAnnualPct };
}

function updateDepositComparePreview() {
  const box = document.getElementById('dc-preview');
  if (!box) return;
  const principal = parseAmount(document.getElementById('dc-principal')?.value) || 0;
  const months = Math.max(1, parseInt(document.getElementById('dc-months')?.value || '6', 10) || 6);
  const totalDays = Math.round(months * 30.4167);
  const dA = Math.max(1, parseInt(document.getElementById('dc-days-a')?.value || '32', 10) || 32);
  const rA = parseAmount(document.getElementById('dc-rate-a')?.value) || 0;
  const tA = parseAmount(document.getElementById('dc-tax-a')?.value) || 0;
  const dB = Math.max(1, parseInt(document.getElementById('dc-days-b')?.value || '92', 10) || 92);
  const rB = parseAmount(document.getElementById('dc-rate-b')?.value) || 0;
  const tB = parseAmount(document.getElementById('dc-tax-b')?.value) || 0;

  const resA = computeCompoundPlan(principal, totalDays, dA, rA, tA);
  const resB = computeCompoundPlan(principal, totalDays, dB, rB, tB);
  const diff = resA.finalBalance - resB.finalBalance;
  const winner = Math.abs(diff) < 1 ? 'Eşit' : (diff > 0 ? `Seçenek A (+${fmtMoney(diff, { forceShow: true })} daha kârlı)` : `Seçenek B (+${fmtMoney(Math.abs(diff), { forceShow: true })} daha kârlı)`);

  box.innerHTML = `
    <div class="grid-2">
      <div style="background:var(--card-bg);border:1px solid ${diff >= 0 ? '#4338ca' : 'var(--card-bd)'};border-radius:12px;padding:9px;">
        <div class="xs bold indigo">Seçenek A (${dA}g • %${rA.toLocaleString('tr-TR')} • Stp %${tA.toLocaleString('tr-TR')})</div>
        <div class="extrabold tabular" style="margin-top:4px;">${fmtMoney(resA.finalBalance, { forceShow: true })}</div>
        <div class="xs green bold">+${fmtMoney(resA.profit, { forceShow: true })}</div>
        <div class="xs muted">Efektif yıllık: %${resA.effAnnualPct.toFixed(1)}</div>
      </div>
      <div style="background:var(--card-bg);border:1px solid ${diff < 0 ? '#16a34a' : 'var(--card-bd)'};border-radius:12px;padding:9px;">
        <div class="xs bold green">Seçenek B (${dB}g • %${rB.toLocaleString('tr-TR')} • Stp %${tB.toLocaleString('tr-TR')})</div>
        <div class="extrabold tabular" style="margin-top:4px;">${fmtMoney(resB.finalBalance, { forceShow: true })}</div>
        <div class="xs green bold">+${fmtMoney(resB.profit, { forceShow: true })}</div>
        <div class="xs muted">Efektif yıllık: %${resB.effAnnualPct.toFixed(1)}</div>
      </div>
    </div>
    <div class="xs bold" style="text-align:center;padding-top:4px;">🏆 ${months} Ay Sonunda Kazanan: <span class="green">${winner}</span></div>`;
}

function syncCompareStopaj(slot) {
  const daysEl = document.getElementById('dc-days-' + slot);
  const taxEl = document.getElementById('dc-tax-' + slot);
  if (daysEl && taxEl && !taxEl.dataset.touched) {
    const d = Math.max(1, parseInt(daysEl.value || '32', 10) || 32);
    taxEl.value = String(suggestStopajRate(d)).replace('.', ',');
  }
  updateDepositComparePreview();
}

function openDepositCompareModal() {
  const defTaxA = String(suggestStopajRate(32)).replace('.', ',');
  const defTaxB = String(suggestStopajRate(92)).replace('.', ',');
  showModal(`
    <div class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">⚖️ Bileşik Faiz & Vade Kıyasla</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Ana Para (${state.settings.currency})</label><input id="dc-principal" type="text" inputmode="decimal" value="500.000" oninput="updateDepositComparePreview()" /></div>
        <div><label class="field-lbl">Toplam Süre (Ay)</label><input id="dc-months" type="number" min="1" max="60" value="6" oninput="updateDepositComparePreview()" /></div>
      </div>
      <div class="calc-preview">
        <div class="xs bold indigo">Seçenek A (Örn: Kısa Vade Bileşik)</div>
        <div class="grid-3">
          <div><label class="field-lbl">Vade (Gün)</label><input id="dc-days-a" type="number" min="1" value="32" oninput="syncCompareStopaj('a')" /></div>
          <div><label class="field-lbl">Faiz (%)</label><input id="dc-rate-a" type="text" inputmode="decimal" value="45" oninput="updateDepositComparePreview()" /></div>
          <div><label class="field-lbl">Stopaj (%)</label><input id="dc-tax-a" type="text" inputmode="decimal" value="${defTaxA}" oninput="this.dataset.touched='1';updateDepositComparePreview()" /></div>
        </div>
      </div>
      <div class="calc-preview">
        <div class="xs bold green">Seçenek B (Örn: Uzun Vade)</div>
        <div class="grid-3">
          <div><label class="field-lbl">Vade (Gün)</label><input id="dc-days-b" type="number" min="1" value="92" oninput="syncCompareStopaj('b')" /></div>
          <div><label class="field-lbl">Faiz (%)</label><input id="dc-rate-b" type="text" inputmode="decimal" value="43" oninput="updateDepositComparePreview()" /></div>
          <div><label class="field-lbl">Stopaj (%)</label><input id="dc-tax-b" type="text" inputmode="decimal" value="${defTaxB}" oninput="this.dataset.touched='1';updateDepositComparePreview()" /></div>
        </div>
      </div>
      <div class="xs muted" style="margin-top:-4px;">Resmi TL Stopaj otomatik gelir: ≤6 ay %17,5 • ≤1 yıl %15 • &gt;1 yıl %10</div>
      <div id="dc-preview" class="calc-preview"></div>
    </div>`);
  updateDepositComparePreview();
}

// ============================================================================
// 14. AYLIK ÖZET PDF / YAZDIRILABİLİR FİNANS RAPORU
// ============================================================================
function buildPrintableReportBody() {
  const now = new Date();
  const tot = monthlyTotals(ui.reportMonth || now);
  const snap = computeRealNetWorthSnapshot();
  const { cashPos, depPrincipal, goldVal, fxVal, investVal, fixedVal, liquidAssets, liquidNet, openRec, totalDebts, realNetWorth } = snap;
  const cf = compute30DayCashflow();
  const nwHist = (state.netWorthHistory || []).slice(-6);
  const goals = state.goals || [];
  const fm = v => fmtMoney(v, { forceShow: true });

  const goldSum = goldPortfolioSummary();
  const fxSum = fxPortfolioSummary();
  const usdR = fxRate('USD'), eurR = fxRate('EUR'), hasR = goldUnitPrice('hasAltin') || goldUnitPrice('gram24');
  const eqLine = (val) => {
    const parts = [];
    if (usdR > 0) parts.push(Math.round(val / usdR).toLocaleString('tr-TR') + ' $');
    if (eurR > 0) parts.push(Math.round(val / eurR).toLocaleString('tr-TR') + ' €');
    if (hasR > 0) {
      const gr = val / hasR;
      parts.push(gr >= 1000 ? ((gr / 1000).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg Has') : (gr.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' gr Has'));
    }
    return parts.join(' • ');
  };

  return `
  <h1>Kasa Defterim — Kişisel Finans Raporu</h1>
  <div class="pr-sub">Rapor Tarihi: ${fmtDateShort(todayISO())} • Dönem: ${fmtMonthYear(ui.reportMonth || now)}</div>

  <div class="pr-grid">
    <div class="pr-box"><div class="pr-lbl">Likit / Finansal Varlık</div><div class="pr-val">${fm(liquidAssets)}</div>${eqLine(liquidAssets) ? `<div class="pr-lbl" style="margin-top:2px;">${eqLine(liquidAssets)}</div>` : ''}</div>
    <div class="pr-box"><div class="pr-lbl">Toplam Borçlar</div><div class="pr-val red">${fm(totalDebts)}</div></div>
    <div class="pr-box"><div class="pr-lbl">Net Finansal (Borç Sonrası)</div><div class="pr-val ${liquidNet >= 0 ? 'g' : 'red'}">${fm(liquidNet)}</div></div>
  </div>
  ${fixedVal > 0 ? `
  <div class="pr-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:0;">
    <div class="pr-box"><div class="pr-lbl">🏠 Ev / Araç / Eşya (Ayrı Hesaplanır)</div><div class="pr-val">${fm(fixedVal)}</div></div>
    <div class="pr-box"><div class="pr-lbl">Genel Net Servet (Mülk Dahil)</div><div class="pr-val ${realNetWorth >= 0 ? 'g' : 'red'}">${fm(realNetWorth)}</div>${eqLine(realNetWorth) ? `<div class="pr-lbl" style="margin-top:2px;">${eqLine(realNetWorth)}</div>` : ''}</div>
  </div>` : ''}

  <h2>1. Finansal (Likit) Varlıklar & Mülk Ayrımı</h2>
  <div class="pr-tbl-wrap"><table><tr><th>Kalem</th><th class="r">Tutar</th></tr>
    <tr><td>Kasa & Banka Hesapları (Vadesiz)</td><td class="r">${fm(cashPos)}</td></tr>
    <tr><td>Vadeli Mevduat (Ana Para)</td><td class="r">${fm(depPrincipal)}</td></tr>
    <tr><td>Altın & Bilezik Portföyü</td><td class="r">${fm(goldVal)}</td></tr>
    <tr><td>Döviz Portföyü</td><td class="r">${fm(fxVal)}</td></tr>
    ${investVal > 0 ? `<tr><td>Borsa / Yatırım Fonu / BES</td><td class="r">${fm(investVal)}</td></tr>` : ''}
    <tr><td><strong>Likit / Finansal Toplam</strong></td><td class="r"><strong>${fm(liquidAssets)}</strong></td></tr>
    ${openRec > 0 ? `<tr><td>+ Açık Alacaklarım</td><td class="r g">${fm(openRec)}</td></tr>` : ''}
    <tr><td>− Kredi Kartı & Borçlarım</td><td class="r red">−${fm(totalDebts)}</td></tr>
    <tr><td><strong>Borç Sonrası Net Finansal</strong></td><td class="r ${liquidNet >= 0 ? 'g' : 'red'}"><strong>${fm(liquidNet)}</strong></td></tr>
    ${fixedVal > 0 ? `
    <tr><td>🏠 Ev / Araç / Eşya (Ayrı Takip)</td><td class="r">${fm(fixedVal)}</td></tr>
    <tr><td><strong>Genel Net Servet (Mülk Dahil)</strong></td><td class="r ${realNetWorth >= 0 ? 'g' : 'red'}"><strong>${fm(realNetWorth)}</strong></td></tr>` : ''}
  </table></div>

  <h2>2. ${fmtMonthYear(ui.reportMonth || now)} Gelir / Gider & 30 Günlük Nakit Akışı</h2>
  <div class="pr-tbl-wrap"><table><tr><th>Özet</th><th class="r">Tutar</th></tr>
    <tr><td>Seçili Ay Gelir</td><td class="r g">${fm(tot.income)}</td></tr>
    <tr><td>Seçili Ay Gider</td><td class="r red">${fm(tot.expense)}</td></tr>
    <tr><td>Seçili Ay Net Tasarruf</td><td class="r">${fm(tot.net)}</td></tr>
    <tr><td>Önümüzdeki 30 Gün Tahmini Kasa (Girecek ${fm(cf.inflow)} / Çıkacak ${fm(cf.outflow)})</td><td class="r"><strong>${fm(cf.projected)}</strong></td></tr>
  </table></div>

  ${nwHist.length >= 2 ? `
    <h2>Aylık Servet Gelişimi</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Ay</th><th class="r">Brüt Varlık</th><th class="r">Borçlar</th><th class="r">Net Servet</th></tr>
    ${nwHist.map(h => `<tr><td>${esc(h.month)}</td><td class="r">${fm(h.grossAssets)}</td><td class="r red">${fm(h.totalDebts)}</td><td class="r"><strong>${fm(h.netWorth)}</strong></td></tr>`).join('')}
    </table></div>` : ''}

  ${state.accounts.length ? `
    <h2>Banka & Kasa Hesapları</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Hesap / Banka</th><th>Tür</th><th class="r">Bakiye</th></tr>
    ${state.accounts.map(a => { const bal = accountBalance(a.id); return `<tr><td>${esc(accountDisplayName(a))}</td><td>${esc(ACCOUNT_TYPE_LABELS[a.type] || 'Hesap')}</td><td class="r ${bal < 0 ? 'red' : ''}"><strong>${fm(bal)}</strong></td></tr>`; }).join('')}
    </table></div>` : ''}

  ${state.deposits.filter(d => d.status !== 'closed').length ? `
    <h2>3. Aktif Vadeli Mevduatlar</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Banka</th><th>Vade</th><th class="r">Ana Para</th><th class="r">Net Faiz</th><th class="r">Toplam</th></tr>
    ${state.deposits.filter(d => d.status !== 'closed').map(dep => { const m = depositMetrics(dep); return `<tr><td>${esc(dep.bankName)}</td><td>${fmtDateShort(m.maturityDate)} (%${m.annualRate.toLocaleString('tr-TR')})</td><td class="r">${fm(m.principal)}</td><td class="r g">+${fm(m.netInterest)}</td><td class="r"><strong>${fm(m.maturityTotal)}</strong></td></tr>`; }).join('')}
    </table></div>` : ''}

  ${state.goldItems.length ? `
    <h2>Altın & Bilezik Portföyü (${fmtGrams(goldSum.totalGrams)} brüt • ${fmtGrams(goldSum.pureGrams)} has)</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Açıklama</th><th>Tür</th><th class="r">Miktar</th><th class="r">Güncel Değer</th></tr>
    ${state.goldItems.map(it => {
      const t = goldTypeById(it.typeId);
      const qTxt = t.unit === 'gr' ? (fmtGrams(goldItemTotalGrams(it)) + (Number(it.count || 1) > 1 ? ` (${it.count} ad.)` : '')) : (it.count + ' adet (' + fmtGrams(goldItemTotalGrams(it)) + ')');
      return `<tr><td>${esc(it.title || t.label)}</td><td>${esc(t.shortLabel)}</td><td class="r">${qTxt}</td><td class="r"><strong>${fm(goldItemCurrentValue(it))}</strong></td></tr>`;
    }).join('')}
    <tr><td colspan="3"><strong>Altın Toplamı</strong></td><td class="r"><strong>${fm(goldSum.totalValue)}</strong></td></tr>
    </table></div>` : ''}

  ${state.fxItems.length ? `
    <h2>Döviz Portföyü</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Döviz</th><th>Açıklama</th><th class="r">Miktar</th><th class="r">Kur</th><th class="r">Güncel Değer</th></tr>
    ${state.fxItems.map(it => `<tr><td>${esc(it.code)}</td><td>${esc(it.title || it.code)}</td><td class="r">${Number(it.amount).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${esc(it.code)}</td><td class="r">${fm(fxRate(it.code))}</td><td class="r"><strong>${fm(fxItemValue(it))}</strong></td></tr>`).join('')}
    <tr><td colspan="4"><strong>Döviz Toplamı</strong></td><td class="r"><strong>${fm(fxSum.totalValue)}</strong></td></tr>
    </table></div>` : ''}

  ${state.otherAssets.length ? `
    <h2>Ev / Araç / Eşya & Borsa / Fon</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Varlık</th><th>Kategori</th><th class="r">Güncel Değer</th></tr>
    ${state.otherAssets.map(it => { const k = OTHER_ASSET_KINDS[it.category] || OTHER_ASSET_KINDS.other; return `<tr><td>${esc(it.title)}</td><td>${esc(k.label)}</td><td class="r"><strong>${fm(otherAssetValue(it))}</strong></td></tr>`; }).join('')}
    </table></div>` : ''}

  ${state.rentals.length ? `
    <h2>4. Kira Gelirleri</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Mülk</th><th>Tür / Gün</th><th class="r">Aylık Kira</th><th>Bu Ay</th></tr>
    ${state.rentals.map(r => `<tr><td>${esc(r.propertyName)}</td><td>${r.propertyType === 'commercial' ? 'İşyeri' : 'Konut'} • Ayın ${r.dueDay}'i</td><td class="r">${fm(r.amount)}</td><td>${isRentalPaidThisMonth(r) ? '✓ Tahsil Edildi' : 'Bekliyor'}</td></tr>`).join('')}
    </table></div>` : ''}

  ${state.debts.filter(d => !d.isSettled).length ? `
    <h2>5. Açık Borç & Alacaklar</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Kişi</th><th>Tür</th><th>Vade</th><th class="r">Kalan</th></tr>
    ${state.debts.filter(d => !d.isSettled).map(d => `<tr><td>${esc(d.personName)}</td><td>${d.direction === 'payable' ? 'Borcum' : 'Alacağım'}</td><td>${d.dueDate ? fmtDateShort(d.dueDate) : '—'}</td><td class="r">${fm(debtRemaining(d))}</td></tr>`).join('')}
    </table></div>` : ''}

  ${goals.length ? `
    <h2>6. Birikim Hedefleri (Kumbara)</h2>
    <div class="pr-tbl-wrap"><table><tr><th>Hedef</th><th>Tarih</th><th class="r">Biriken</th><th class="r">Hedef</th><th class="r">İlerleme</th></tr>
    ${goals.map(g => { const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100)) : 100; return `<tr><td>${esc(g.icon || '🏺')} ${esc(g.title)}</td><td>${g.deadline ? fmtDateShort(g.deadline) : '—'}</td><td class="r g">${fm(g.savedAmount)}</td><td class="r">${fm(g.targetAmount)}</td><td class="r"><strong>%${pct}</strong></td></tr>`; }).join('')}
    </table></div>` : ''}`;
}

function buildPrintableReportHtml() {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Kasa Defterim — Finansal Özet (${todayISO()})</title>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#111827;max-width:760px;margin:18px auto;padding:0 14px;font-size:13px;line-height:1.45;}
    h1{margin:0 0 4px;font-size:20px;color:#0f6b5b;} h2{margin:18px 0 8px;font-size:14px;border-bottom:2px solid #e5eae8;padding-bottom:4px;color:#0f6b5b;}
    .pr-sub{color:#6b7280;font-size:12px;margin-bottom:14px;} .pr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0;}
    @media(max-width:440px){.pr-grid{grid-template-columns:1fr;}}
    .pr-box{border:1px solid #d1d5db;border-radius:10px;padding:9px 11px;background:#fafafa;} .pr-lbl{font-size:11px;color:#6b7280;} .pr-val{font-size:15px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums;white-space:nowrap;}
    .pr-tbl-wrap{width:100%;overflow-x:auto;} table{width:100%;border-collapse:collapse;margin-top:4px;font-size:12px;} th,td{border-bottom:1px solid #e5e7eb;padding:7px 6px;text-align:left;} th{background:#f3f4f6;font-size:11.5px;white-space:nowrap;}
    .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;} .g{color:#16a34a;} .red{color:#dc2626;}
    .print-bar{display:flex;gap:8px;margin-bottom:14px;} .print-btn{background:#0f6b5b;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:700;cursor:pointer;}
    @media print{.print-bar{display:none;} body{margin:0;}}
  </style></head><body>
  <div class="print-bar"><button class="print-btn" onclick="window.print()">🖨️ PDF Olarak Kaydet / Yazdır</button></div>
  ${buildPrintableReportBody()}
  </body></html>`;
}

function closePrintableReport() {
  const ov = document.getElementById('print-report-overlay');
  if (ov) ov.classList.remove('open');
  document.body.classList.remove('printing-report');
}

async function sharePrintableReport() {
  const htmlDoc = buildPrintableReportHtml();
  const filename = 'kasa_defterim_rapor_' + todayISO() + '.html';
  try {
    if (typeof File !== 'undefined' && navigator.share) {
      const file = new File([htmlDoc], filename, { type: 'text/html' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Kasa Defterim Raporu (' + todayISO() + ')', files: [file] });
        return;
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
  }
  downloadBlob(filename, htmlDoc, 'text/html;charset=utf-8');
  toast('Rapor dosyası indirildi.');
}

function exportPrintableReport() {
  if (typeof closeModal === 'function') closeModal();
  let ov = document.getElementById('print-report-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'print-report-overlay';
    ov.className = 'print-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div class="print-toolbar">
      <button type="button" class="print-back-btn" onclick="closePrintableReport()">← Ana Sayfaya Dön</button>
      <div class="row" style="gap:6px;">
        <button type="button" class="chip" style="padding:7px 10px;" onclick="sharePrintableReport()">📤 Paylaş</button>
        <button type="button" class="btn-primary" style="padding:8px 12px;" onclick="window.print()">🖨️ PDF / Yazdır</button>
      </div>
    </div>
    <div class="print-body">${buildPrintableReportBody()}</div>`;
  document.body.classList.add('printing-report');
  ov.classList.add('open');
  ov.scrollTop = 0;
}

// ============================================================================
// 15. BİRİKİM HEDEFLERİ / KUMBARA MODÜLÜ
// ============================================================================
const GOAL_ICONS = ['🏺', '🏠', '🚗', '✈️', '🛡️', '🎓', '💍', '💻', '🏖️', '📈'];

function goalsSummary() {
  const list = state.goals || [];
  let totalSaved = 0, totalTarget = 0, completedCount = 0;
  for (const g of list) {
    const s = Math.max(0, Number(g.savedAmount) || 0);
    const t = Math.max(0, Number(g.targetAmount) || 0);
    totalSaved += s;
    totalTarget += t;
    if (t > 0 && s >= t) completedCount++;
  }
  const remaining = Math.max(0, totalTarget - totalSaved);
  const pct = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;
  return { count: list.length, totalSaved, totalTarget, remaining, pct, completedCount };
}

function goalMonthlyNeeded(g) {
  const rem = Math.max(0, (Number(g.targetAmount) || 0) - (Number(g.savedAmount) || 0));
  if (!g.deadline || rem <= 0) return null;
  const diffDays = daysUntil(g.deadline);
  if (diffDays === null || diffDays <= 0) return null;
  const monthsLeft = Math.max(1, Math.ceil(diffDays / 30));
  return { monthsLeft, perMonth: rem / monthsLeft };
}

function renderGoalsSection() {
  const sum = goalsSummary();
  const list = state.goals || [];
  return `
    <section class="hero-goal">
      <div class="hero-top">
        <span style="opacity:.92;font-weight:700;">Birikim Hedefleri (Kumbara)</span>
        <span class="hero-pill">${sum.count} hedef${sum.completedCount ? ' • ' + sum.completedCount + ' tamam' : ''}</span>
      </div>
      <div class="hero-amount">${fmtMoney(sum.totalSaved)}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-lbl">Toplam Hedef</div><div class="hero-stat-val">${fmtMoney(sum.totalTarget)}</div></div>
        <div class="hero-stat"><div class="hero-stat-lbl">Kalan Tutar (%${Math.round(sum.pct)})</div><div class="hero-stat-val" style="color:${sum.remaining === 0 && sum.count > 0 ? '#bbf7d0' : '#fde68a'};">${fmtMoney(sum.remaining)}</div></div>
      </div>
    </section>

    <div class="grid-2">
      <button class="btn-primary full" style="background:#7c3aed;" onclick="openGoalModal()">+ Yeni Hedef Ekle</button>
      <button class="btn-primary full" style="background:#4f46e5;" onclick="exportGoalsCsv()">📄 CSV İndir</button>
    </div>

    <div class="col" style="gap:9px;">
      <div class="row-between">
        <h2 class="sec-title">Kumbaralarım</h2>
        <span class="xs muted">İlerlemeyi adım adım takip et</span>
      </div>
      ${list.length ? list.map(g => {
        const target = Math.max(0, Number(g.targetAmount) || 0);
        const saved = Math.max(0, Number(g.savedAmount) || 0);
        const rem = Math.max(0, target - saved);
        const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 100;
        const done = target > 0 && saved >= target;
        const monthly = goalMonthlyNeeded(g);
        const linkedAcc = g.accountId ? accById(g.accountId) : null;
        return `
          <div class="card card-pad col" style="gap:9px;">
            <div class="row-between">
              <button class="row grow" style="text-align:left;" onclick="openGoalModal('${g.id}')">
                <div class="tx-badge" style="background:${done ? 'rgba(22,163,74,0.16)' : 'rgba(124,58,237,0.14)'};color:${done ? '#16a34a' : '#7c3aed'};font-size:19px;">${esc(g.icon || '🏺')}</div>
                <div class="grow">
                  <div class="bold truncate">${esc(g.title)}</div>
                  <div class="xs muted truncate">
                    ${done ? '✓ Hedefe ulaşıldı!' : ('Kalan: ' + fmtMoney(rem))}
                    ${g.deadline ? (' • ' + fmtDateShort(g.deadline)) : ''}
                    ${linkedAcc ? (' • ' + esc(linkedAcc.name)) : ''}
                  </div>
                </div>
              </button>
              <div style="text-align:right;flex-shrink:0;">
                <div class="extrabold tabular ${done ? 'green' : ''}" style="${done ? '' : 'color:#7c3aed;'}">%${pct}</div>
                <div class="xs muted tabular">${fmtMoney(saved)}</div>
              </div>
            </div>
            <div class="progress" style="height:8px;"><div class="progress-fill" style="width:${pct}%;background:${done ? '#16a34a' : '#7c3aed'};"></div></div>
            <div class="row-between xs muted">
              <span>Biriken: <strong style="color:var(--fg);">${fmtMoney(saved)}</strong> / ${fmtMoney(target)}</span>
              ${monthly ? `<span>Aylık ~<strong>${fmtMoney(monthly.perMonth)}</strong> (${monthly.monthsLeft} ay)</span>` : ''}
            </div>
            ${g.note ? `<div class="xs muted" style="font-style:italic;">${esc(g.note)}</div>` : ''}
            <div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:8px;">
              <button class="chip" onclick="openGoalModal('${g.id}')">Düzenle</button>
              <button class="btn-primary" style="padding:5px 12px;font-size:12px;background:#7c3aed;" onclick="openGoalDepositModal('${g.id}')">+ Para Ekle / Çek</button>
            </div>
          </div>`;
      }).join('') : `
        <div class="card empty">
          <div class="bold">Henüz birikim hedefi eklenmedi</div>
          <div class="xs muted" style="margin-top:4px;">Ev/araba peşinatı, tatil fonu veya acil durum kumbarası oluşturup her ay hedefinize ne kadar yaklaştığınızı takip edebilirsiniz.</div>
        </div>`}
    </div>`;
}

function openGoalModal(editId) {
  const g = editId ? (state.goals || []).find(x => x.id === editId) : null;
  const selIcon = g ? (g.icon || '🏺') : '🏺';
  showModal(`
    <form onsubmit="submitGoal(event,'${g ? g.id : ''}')" class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${g ? 'Hedefi Düzenle' : '🏺 Yeni Birikim Hedefi'}</h3>
        <div class="row" style="gap:6px;">
          ${g ? `<button type="button" class="btn-danger-soft" onclick="deleteGoal('${g.id}')">Sil</button>` : ''}
          <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
        </div>
      </div>
      <div>
        <label class="field-lbl">Simge</label>
        <input type="hidden" id="goal-icon" value="${esc(selIcon)}" />
        <div class="wrap" id="goal-icon-picker">
          ${GOAL_ICONS.map(ic => `<button type="button" class="chip ${ic === selIcon ? 'active' : ''}" style="font-size:16px;padding:5px 9px;" onclick="selectGoalIcon(this,'${ic}')">${ic}</button>`).join('')}
        </div>
      </div>
      <div><label class="field-lbl">Hedef Adı</label><input id="goal-title" required value="${esc(g ? g.title : '')}" placeholder="Örn: Araba Peşinatı, Tatil Fonu, Acil Fon" /></div>
      <div class="grid-2">
        <div><label class="field-lbl">Hedef Tutar (${state.settings.currency})</label><input id="goal-target" required type="text" inputmode="decimal" value="${g ? String(g.targetAmount).replace('.', ',') : ''}" placeholder="Örn: 250.000" /></div>
        <div><label class="field-lbl">Mevcut Biriken (${state.settings.currency})</label><input id="goal-saved" type="text" inputmode="decimal" value="${g ? String(g.savedAmount || 0).replace('.', ',') : '0'}" placeholder="0" /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-lbl">Hedef Tarihi (isteğe bağlı)</label><input id="goal-deadline" type="date" value="${g && g.deadline ? g.deadline : ''}" /></div>
        <div><label class="field-lbl">Varsayılan Kasa/Hesap</label><select id="goal-acc"><option value="">Seçilmedi</option>${state.accounts.map(a => `<option value="${a.id}" ${g && g.accountId === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      </div>
      <div><label class="field-lbl">Not</label><input id="goal-note" value="${esc(g ? g.note : '')}" placeholder="İsteğe bağlı açıklama" /></div>
      <button type="submit" class="btn-primary full" style="background:#7c3aed;">Kaydet</button>
    </form>`);
}

function selectGoalIcon(btn, icon) {
  const inp = document.getElementById('goal-icon');
  if (inp) inp.value = icon;
  const wrap = document.getElementById('goal-icon-picker');
  if (wrap) wrap.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
}

function submitGoal(e, editId) {
  e.preventDefault();
  const title = document.getElementById('goal-title').value.trim();
  const icon = (document.getElementById('goal-icon') && document.getElementById('goal-icon').value) || '🏺';
  const targetAmount = parseAmount(document.getElementById('goal-target').value);
  const savedAmount = Math.max(0, parseAmount(document.getElementById('goal-saved').value) || 0);
  const deadline = document.getElementById('goal-deadline').value || '';
  const accountId = document.getElementById('goal-acc').value || '';
  const note = document.getElementById('goal-note').value.trim();
  if (!title || !targetAmount || targetAmount <= 0) return toast('Hedef adı ve geçerli hedef tutarı girin.');
  if (!Array.isArray(state.goals)) state.goals = [];
  if (editId) {
    const i = state.goals.findIndex(x => x.id === editId);
    if (i >= 0) state.goals[i] = Object.assign({}, state.goals[i], { title, icon, targetAmount, savedAmount, deadline, accountId, note });
  } else {
    state.goals.unshift({ id: uid('goal'), title, icon, targetAmount, savedAmount, deadline, accountId, note });
  }
  saveState(); closeModal(); render(); toast('Birikim hedefi kaydedildi.');
}

function deleteGoal(id, confirmed) {
  if (!confirmed) return openConfirmModal('Birikim Hedefini Sil', 'Bu birikim hedefi kalıcı olarak silinecek. Emin misiniz?', () => deleteGoal(id, true));
  state.goals = (state.goals || []).filter(x => x.id !== id);
  saveState(); closeModal(); render(); toast('Birikim hedefi silindi.');
}

function openGoalDepositModal(goalId) {
  const g = (state.goals || []).find(x => x.id === goalId); if (!g) return;
  const rem = Math.max(0, (Number(g.targetAmount) || 0) - (Number(g.savedAmount) || 0));
  const defAccId = g.accountId || (state.accounts[0] && state.accounts[0].id) || '';
  showModal(`
    <form onsubmit="submitGoalDeposit(event,'${g.id}')" class="col" style="gap:12px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">${esc(g.icon || '🏺')} ${esc(g.title)}</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="calc-preview">
        <div class="row-between xs"><span class="muted">Mevcut Biriken:</span><span class="bold tabular">${fmtMoney(g.savedAmount)} / ${fmtMoney(g.targetAmount)}</span></div>
        <div class="row-between xs"><span class="muted">Hedefe Kalan:</span><span class="bold tabular" style="color:#7c3aed;">${fmtMoney(rem)}</span></div>
      </div>
      <div>
        <label class="field-lbl">İşlem Yönü</label>
        <select id="gd-mode">
          <option value="add">+ Kumbaraya Para Ekle</option>
          <option value="withdraw">− Kumbaradan Para Çek</option>
        </select>
      </div>
      <div><label class="field-lbl">Tutar (${state.settings.currency})</label><input id="gd-amt" required type="text" inputmode="decimal" placeholder="Örn: 5.000" style="font-size:20px;font-weight:800;" /></div>
      <label class="row xs" style="gap:8px;padding:4px 2px;"><input id="gd-reflect" type="checkbox" ${g.accountId ? 'checked' : ''} /><span>Bağlı hesaba gider / gelir işlemi olarak yansıt</span></label>
      <div class="grid-2">
        <div><label class="field-lbl">Hesap</label><select id="gd-acc">${state.accounts.map(a => `<option value="${a.id}" ${a.id === defAccId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
        <div><label class="field-lbl">Tarih</label><input id="gd-date" type="date" value="${todayISO()}" /></div>
      </div>
      <div><label class="field-lbl">Not</label><input id="gd-note" type="text" placeholder="İsteğe bağlı" /></div>
      <button type="submit" class="btn-primary full" style="background:#7c3aed;">✓ Uygula</button>
    </form>`);
}

function submitGoalDeposit(e, goalId) {
  e.preventDefault();
  const g = (state.goals || []).find(x => x.id === goalId); if (!g) return;
  const mode = document.getElementById('gd-mode').value;
  const amount = parseAmount(document.getElementById('gd-amt').value);
  if (!amount || amount <= 0) return toast('Geçerli bir tutar girin.');
  if (mode === 'withdraw' && amount > (Number(g.savedAmount) || 0)) {
    return toast('Kumbaradaki mevcut birikimden fazla tutar çekilemez.');
  }
  const reflect = document.getElementById('gd-reflect').checked;
  const accountId = document.getElementById('gd-acc').value;
  const date = document.getElementById('gd-date').value || todayISO();
  const note = document.getElementById('gd-note').value.trim();

  if (mode === 'add') {
    g.savedAmount = Number(((Number(g.savedAmount) || 0) + amount).toFixed(2));
    if (reflect && accountId) {
      state.transactions.unshift({
        id: uid('tx'), type: 'expense', amount, accountId, toAccountId: null,
        categoryId: 'c_other_ex', title: 'Birikim Hedefi: ' + g.title, note, date
      });
    }
    const reached = g.targetAmount > 0 && g.savedAmount >= g.targetAmount;
    saveState(); closeModal(); render();
    toast(reached ? `🎉 Tebrikler! "${g.title}" hedefine ulaşıldı!` : `${fmtMoney(amount, { forceShow: true })} kumbaraya eklendi.`);
  } else {
    g.savedAmount = Math.max(0, Number(((Number(g.savedAmount) || 0) - amount).toFixed(2)));
    if (reflect && accountId) {
      state.transactions.unshift({
        id: uid('tx'), type: 'income', amount, accountId, toAccountId: null,
        categoryId: 'c_other_in', title: 'Birikim Çekimi: ' + g.title, note, date
      });
    }
    saveState(); closeModal(); render();
    toast(`${fmtMoney(amount, { forceShow: true })} kumbaradan çekildi.`);
  }
}

function exportGoalsCsv() {
  const list = state.goals || [];
  if (!list.length) return toast('Dışa aktarılacak birikim hedefi yok.');
  const rows = [['Hedef', 'Hedef Tutar', 'Biriken', 'Kalan', 'İlerleme (%)', 'Hedef Tarih', 'Not']];
  for (const g of list) {
    const rem = Math.max(0, (Number(g.targetAmount) || 0) - (Number(g.savedAmount) || 0));
    const pct = g.targetAmount > 0 ? Math.min(100, (g.savedAmount / g.targetAmount) * 100) : 100;
    rows.push([g.title, g.targetAmount.toFixed(2), g.savedAmount.toFixed(2), rem.toFixed(2), pct.toFixed(1), g.deadline || '', g.note || '']);
  }
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  downloadBlob('kasa_defterim_hedefler_' + todayISO() + '.csv', csv, 'text/csv;charset=utf-8');
  toast('Birikim hedefleri CSV olarak indirildi.');
}

// ============================================================================
// 16. DETAYLI KATEGORİ, KELİME, TARİH ARALIĞI & FAİZ GELİRİ RAPOR MOTORU
// ============================================================================
function getQueryDateBounds(preset, customFrom, customTo) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const pad = n => String(n).padStart(2, '0');
  const today = todayISO();
  if (preset === 'this_month') {
    const lastDay = new Date(y, m + 1, 0).getDate();
    return { from: `${y}-${pad(m + 1)}-01`, to: `${y}-${pad(m + 1)}-${pad(lastDay)}` };
  }
  if (preset === 'last_3m') {
    const s = new Date(y, m - 2, 1);
    return { from: `${s.getFullYear()}-${pad(s.getMonth() + 1)}-01`, to: today };
  }
  if (preset === 'last_6m') {
    const s = new Date(y, m - 5, 1);
    return { from: `${s.getFullYear()}-${pad(s.getMonth() + 1)}-01`, to: today };
  }
  if (preset === 'this_year') return { from: `${y}-01-01`, to: `${y}-12-31` };
  if (preset === 'last_year') return { from: `${y - 1}-01-01`, to: `${y - 1}-12-31` };
  if (preset === 'all') return { from: '', to: '' };
  return { from: customFrom || '', to: customTo || '' };
}

function isInterestIncomeTx(tx) {
  if (!tx || tx.type !== 'income') return false;
  if (tx.categoryId === 'c_interest_in') return true;
  const t = trLower(tx.title || '');
  return t.includes('faiz getirisi') || t.includes('faiz geliri');
}

function computeInterestIncomeSummary(fromISO, toISO) {
  let cashInterest = 0, cashCount = 0;
  for (const tx of state.transactions) {
    if (!isInterestIncomeTx(tx)) continue;
    const d = (tx.date || '').slice(0, 10);
    if (fromISO && d < fromISO) continue;
    if (toISO && d > toISO) continue;
    cashInterest += Number(tx.amount) || 0;
    cashCount++;
  }
  let compoundInterest = 0, compoundCount = 0;
  let pendingActiveInterest = 0, activeCount = 0;
  for (const dep of (state.deposits || [])) {
    const m = depositMetrics(dep);
    if (dep.status === 'closed') {
      if (dep.settleMode === 'renew_compound') {
        const d = (dep.closedAt || m.maturityDate || '').slice(0, 10);
        if (fromISO && d && d < fromISO) continue;
        if (toISO && d && d > toISO) continue;
        compoundInterest += Number(dep.earnedInterest != null ? dep.earnedInterest : m.netInterest) || 0;
        compoundCount++;
      }
    } else {
      pendingActiveInterest += m.netInterest;
      activeCount++;
    }
  }
  return {
    cashInterest, cashCount,
    compoundInterest, compoundCount,
    realizedTotal: cashInterest + compoundInterest,
    pendingActiveInterest, activeCount
  };
}

function runAnalyticsQuery() {
  const from = ui.queryFrom || '';
  const to = ui.queryTo || '';
  const type = ui.queryType || 'all';
  const catId = ui.queryCatId || 'all';
  const accId = ui.queryAccId || 'all';
  const kw = trLower((ui.queryKeyword || '').trim());
  const isInterestQuery = catId === 'c_interest_in' || (kw && kw.includes('faiz'));

  const items = state.transactions.filter(tx => {
    const d = (tx.date || '').slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    if (type !== 'all' && tx.type !== type) return false;
    if (catId !== 'all') {
      if (catId === 'c_interest_in') {
        if (!isInterestIncomeTx(tx)) return false;
      } else if (tx.categoryId !== catId) return false;
    }
    if (accId !== 'all' && tx.accountId !== accId && tx.toAccountId !== accId) return false;
    if (kw) {
      const catName = trLower(catById(tx.categoryId)?.name || '');
      const accName = trLower(accById(tx.accountId)?.name || '');
      const toAccName = trLower(accById(tx.toAccountId)?.name || '');
      return trLower(tx.title).includes(kw) || trLower(tx.note || '').includes(kw) || catName.includes(kw) || accName.includes(kw) || toAccName.includes(kw);
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  let income = 0, expense = 0, transfer = 0, totalAbs = 0;
  let maxTx = null;
  const monthMap = {};
  for (const tx of items) {
    const amt = Number(tx.amount) || 0;
    totalAbs += amt;
    if (tx.type === 'income') income += amt;
    else if (tx.type === 'expense') expense += amt;
    else transfer += amt;
    if (!maxTx || amt > maxTx.amount) maxTx = tx;
    const mk = (tx.date || '').slice(0, 7);
    if (!monthMap[mk]) monthMap[mk] = { month: mk, amount: 0, income: 0, expense: 0, count: 0 };
    monthMap[mk].amount += amt;
    if (tx.type === 'income') monthMap[mk].income += amt;
    else if (tx.type === 'expense') monthMap[mk].expense += amt;
    monthMap[mk].count++;
  }
  const byMonth = Object.values(monthMap).sort((a, b) => b.month.localeCompare(a.month));
  const count = items.length;
  const avgPerTx = count > 0 ? totalAbs / count : 0;
  const avgPerMonth = byMonth.length > 0 ? totalAbs / byMonth.length : 0;
  const interestSummary = isInterestQuery ? computeInterestIncomeSummary(from, to) : null;

  return { items, income, expense, transfer, net: income - expense, totalAbs, count, avgPerTx, avgPerMonth, maxTx, byMonth, interestSummary, isInterestQuery };
}

function buildAnalyticsResultsHtml() {
  const res = runAnalyticsQuery();
  const maxMonthAmt = res.byMonth.reduce((m, x) => Math.max(m, x.amount), 0) || 1;
  const primaryTotal = ui.queryType === 'income' ? res.income : ui.queryType === 'expense' ? res.expense : ui.queryType === 'transfer' ? res.transfer : (res.expense > 0 && res.income === 0 ? res.expense : res.income > 0 && res.expense === 0 ? res.income : res.totalAbs);
  const primaryColor = ui.queryType === 'income' || (res.income > 0 && res.expense === 0) ? '#16a34a' : (ui.queryType === 'expense' || (res.expense > 0 && res.income === 0) ? '#dc2626' : '#0f6b5b');

  return `
    ${res.interestSummary ? `
      <div class="alert-box alert-blue col" style="gap:5px;">
        <div class="xs extrabold indigo">🏦 Vadeli Mevduat & Faiz Geliri Toplamı</div>
        <div class="row-between xs"><span class="muted">Kasaya Yatan Faiz (${res.interestSummary.cashCount} kayıt):</span><span class="bold green tabular">${fmtMoney(res.interestSummary.cashInterest)}</span></div>
        <div class="row-between xs"><span class="muted">Bileşik Yenilenen Faiz (${res.interestSummary.compoundCount} vade):</span><span class="bold indigo tabular">${fmtMoney(res.interestSummary.compoundInterest)}</span></div>
        <div class="row-between xs" style="border-top:1px solid rgba(37,99,235,0.22);padding-top:5px;"><span class="bold">Toplam Gerçekleşen Faiz:</span><span class="extrabold green tabular">${fmtMoney(res.interestSummary.realizedTotal)}</span></div>
        ${res.interestSummary.pendingActiveInterest > 0 ? `<div class="row-between xs"><span class="muted">Aktif Mevduattan Beklenen (${res.interestSummary.activeCount} aktif):</span><span class="bold tabular">${fmtMoney(res.interestSummary.pendingActiveInterest)}</span></div>` : ''}
      </div>` : ''}

    <div class="calc-preview col" style="gap:8px;">
      <div class="row-between">
        <span class="xs muted bold">Sorgu Sonucu (${res.count} işlem)</span>
        <span class="extrabold tabular" style="font-size:18px;color:${primaryColor};">${fmtMoney(primaryTotal)}</span>
      </div>
      ${(res.income > 0 && res.expense > 0) ? `
        <div class="grid-3 xs" style="text-align:center;border-top:1px solid var(--card-bd);padding-top:7px;">
          <div><div class="muted">Gelir</div><div class="bold green tabular">${fmtMoney(res.income)}</div></div>
          <div><div class="muted">Gider</div><div class="bold red tabular">${fmtMoney(res.expense)}</div></div>
          <div><div class="muted">Net</div><div class="bold tabular ${res.net >= 0 ? 'green' : 'red'}">${fmtMoney(res.net, { showPlus: true })}</div></div>
        </div>` : ''}
      ${res.count > 0 ? `
        <div class="grid-2 xs" style="border-top:1px solid var(--card-bd);padding-top:7px;">
          <div><span class="muted">İşlem Ort.:</span> <strong class="tabular">${fmtMoney(res.avgPerTx)}</strong></div>
          <div style="text-align:right;"><span class="muted">Aylık Ort.:</span> <strong class="tabular">${fmtMoney(res.avgPerMonth)}</strong></div>
        </div>
        ${res.maxTx ? `<div class="xs muted">En yüksek: <strong style="color:var(--fg);">${esc(res.maxTx.title)}</strong> (${fmtMoney(res.maxTx.amount)} • ${fmtDateShort(res.maxTx.date)})</div>` : ''}` : ''}
    </div>

    ${res.byMonth.length ? `
      <div class="col" style="gap:6px;">
        <div class="row-between">
          <span class="xs bold">Aylık Dağılım (${res.byMonth.length} ay)</span>
          <button type="button" class="btn-link" onclick="exportFilteredQueryCsv()">📄 CSV İndir</button>
        </div>
        <div class="col" style="gap:6px;max-height:190px;overflow-y:auto;">
          ${res.byMonth.map(row => {
            const p = row.month.split('-');
            const mLbl = (SHORT_MONTHS_TR[Number(p[1]) - 1] || p[1]) + ' ' + p[0];
            const pct = Math.max(4, Math.round((row.amount / maxMonthAmt) * 100));
            return `
              <div class="col" style="gap:3px;">
                <div class="row-between xs">
                  <span class="bold">${mLbl} <span class="muted">(${row.count}x)</span></span>
                  <span class="bold tabular">${fmtMoney(row.amount)}</span>
                </div>
                <div class="progress" style="height:6px;"><div class="progress-fill" style="width:${pct}%;background:${primaryColor};"></div></div>
              </div>`;
          }).join('')}
        </div>
      </div>` : ''}

    <div class="col" style="gap:6px;">
      <div class="row-between">
        <span class="xs bold">Eşleşen İşlemler${res.count > 40 ? ' (son 40)' : ''}</span>
        ${res.count > 0 ? `<span class="xs muted">Düzenlemek için dokunun</span>` : ''}
      </div>
      <div class="card divide" style="max-height:240px;overflow-y:auto;">
        ${res.items.length ? res.items.slice(0, 40).map(tx => renderTxRow(tx, true)).join('') : '<div class="empty xs muted">Bu tarih aralığı ve kriterlerde işlem bulunamadı.</div>'}
      </div>
    </div>`;
}

function updateAnalyticsQueryResults() {
  const el = document.getElementById('aq-results');
  if (el) el.innerHTML = buildAnalyticsResultsHtml();
}

function applyAnalyticsPreset(preset) {
  ui.queryPreset = preset;
  const b = getQueryDateBounds(preset, ui.queryFrom, ui.queryTo);
  ui.queryFrom = b.from;
  ui.queryTo = b.to;
  openAnalyticsQueryModal();
}

function onAnalyticsFilterChange() {
  const f = document.getElementById('aq-from');
  const t = document.getElementById('aq-to');
  const ty = document.getElementById('aq-type');
  const ca = document.getElementById('aq-cat');
  const ac = document.getElementById('aq-acc');
  const kw = document.getElementById('aq-kw');
  if (f && (f.value !== ui.queryFrom)) { ui.queryFrom = f.value; ui.queryPreset = 'custom'; }
  if (t && (t.value !== ui.queryTo)) { ui.queryTo = t.value; ui.queryPreset = 'custom'; }
  if (ty) ui.queryType = ty.value;
  if (ca) ui.queryCatId = ca.value;
  if (ac) ui.queryAccId = ac.value;
  if (kw) ui.queryKeyword = kw.value;
  updateAnalyticsQueryResults();
}

function openAnalyticsQueryModal(opts) {
  if (opts && typeof opts === 'object') {
    if (opts.preset) {
      ui.queryPreset = opts.preset;
      const b = getQueryDateBounds(opts.preset, opts.from, opts.to);
      ui.queryFrom = b.from;
      ui.queryTo = b.to;
    } else if (!ui.queryFrom && !ui.queryTo && ui.queryPreset !== 'all') {
      const b = getQueryDateBounds(ui.queryPreset || 'this_year');
      ui.queryFrom = b.from;
      ui.queryTo = b.to;
    }
    if (opts.type !== undefined) ui.queryType = opts.type;
    if (opts.catId !== undefined) ui.queryCatId = opts.catId;
    if (opts.accId !== undefined) ui.queryAccId = opts.accId;
    if (opts.keyword !== undefined) ui.queryKeyword = opts.keyword;
  } else if (!ui.queryFrom && !ui.queryTo && ui.queryPreset !== 'all') {
    const b = getQueryDateBounds(ui.queryPreset || 'this_year');
    ui.queryFrom = b.from;
    ui.queryTo = b.to;
  }

  const expCats = state.categories.filter(c => c.type === 'expense');
  const incCats = state.categories.filter(c => c.type === 'income');

  showModal(`
    <div class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🔍 Detaylı Kategori & Kelime Raporu</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>

      <div class="wrap">
        ${[
          ['this_month', 'Bu Ay'],
          ['last_3m', '3 Ay'],
          ['last_6m', '6 Ay'],
          ['this_year', 'Bu Yıl'],
          ['last_year', 'Geçen Yıl'],
          ['all', 'Tümü']
        ].map(([k, l]) => `<button type="button" class="chip ${ui.queryPreset === k ? 'active' : ''}" style="padding:4px 9px;font-size:11.5px;" onclick="applyAnalyticsPreset('${k}')">${l}</button>`).join('')}
      </div>

      <div class="grid-2">
        <div><label class="field-lbl">Başlangıç Tarihi</label><input id="aq-from" type="date" value="${esc(ui.queryFrom)}" onchange="onAnalyticsFilterChange()" /></div>
        <div><label class="field-lbl">Bitiş Tarihi</label><input id="aq-to" type="date" value="${esc(ui.queryTo)}" onchange="onAnalyticsFilterChange()" /></div>
      </div>

      <div>
        <label class="field-lbl">Kelime / #Etiket Ara (örn: benzin, #tatil, #araba, faiz)</label>
        <input id="aq-kw" type="search" value="${esc(ui.queryKeyword)}" oninput="onAnalyticsFilterChange()" placeholder="İsteğe bağlı kelime veya #etiket yazın..." />
        ${(() => {
          const tags = typeof collectAllTags === 'function' ? collectAllTags().slice(0, 8) : [];
          return tags.length ? `<div class="wrap" style="margin-top:6px;">${tags.map(t => `<button type="button" class="chip ${trLower(ui.queryKeyword) === t.tag ? 'active' : ''}" style="padding:3px 8px;font-size:11px;" onclick="ui.queryKeyword='${esc(t.tag)}';openAnalyticsQueryModal()">🏷️ ${esc(t.tag)} (${t.count})</button>`).join('')}</div>` : '';
        })()}
      </div>

      <div class="grid-2">
        <div>
          <label class="field-lbl">Kategori</label>
          <select id="aq-cat" onchange="onAnalyticsFilterChange()">
            <option value="all" ${ui.queryCatId === 'all' ? 'selected' : ''}>Tüm Kategoriler</option>
            <optgroup label="Giderler">
              ${expCats.map(c => `<option value="${c.id}" ${ui.queryCatId === c.id ? 'selected' : ''}>↓ ${esc(c.name)}</option>`).join('')}
            </optgroup>
            <optgroup label="Gelirler">
              ${incCats.map(c => `<option value="${c.id}" ${ui.queryCatId === c.id ? 'selected' : ''}>↑ ${esc(c.name)}</option>`).join('')}
            </optgroup>
          </select>
        </div>
        <div>
          <label class="field-lbl">Tür</label>
          <select id="aq-type" onchange="onAnalyticsFilterChange()">
            <option value="all" ${ui.queryType === 'all' ? 'selected' : ''}>Tümü</option>
            <option value="expense" ${ui.queryType === 'expense' ? 'selected' : ''}>Sadece Gider</option>
            <option value="income" ${ui.queryType === 'income' ? 'selected' : ''}>Sadece Gelir</option>
            <option value="transfer" ${ui.queryType === 'transfer' ? 'selected' : ''}>Transfer</option>
          </select>
        </div>
      </div>

      <div>
        <label class="field-lbl">Hesap / Kart</label>
        <select id="aq-acc" onchange="onAnalyticsFilterChange()">
          <option value="all" ${ui.queryAccId === 'all' ? 'selected' : ''}>Tüm Hesaplar</option>
          ${state.accounts.map(a => `<option value="${a.id}" ${ui.queryAccId === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
      </div>

      <div id="aq-results" class="col" style="gap:10px;">${buildAnalyticsResultsHtml()}</div>
    </div>`);
}

function exportFilteredQueryCsv() {
  const res = runAnalyticsQuery();
  if (!res.items.length) return toast('Dışa aktarılacak eşleşen işlem yok.');
  const rows = [['Tarih', 'Tür', 'Başlık', 'Kategori', 'Hesap', 'Tutar', 'Not']];
  for (const tx of res.items) {
    const tLbl = tx.type === 'income' ? 'Gelir' : tx.type === 'expense' ? 'Gider' : 'Transfer';
    const cat = catById(tx.categoryId)?.name || '';
    const acc = accById(tx.accountId)?.name || '';
    rows.push([tx.date.slice(0, 10), tLbl, tx.title, cat, acc, (tx.type === 'expense' ? -tx.amount : tx.amount).toFixed(2), tx.note || '']);
  }
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  downloadBlob('kasa_defterim_sorgu_' + todayISO() + '.csv', csv, 'text/csv;charset=utf-8');
  toast(`Sorgu sonucu (${res.items.length} işlem) CSV olarak indirildi.`);
}

// ============================================================================
// 17. GÜVENLE HARCANABİLİR BÜTÇE (SAFE-TO-SPEND) & FİNANSAL SAĞLIK ÖZETİ
// ============================================================================
function computeFinancialHealth() {
  const now = new Date();
  const today = todayISO();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthEndISO = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(lastDay).padStart(2, '0');
  const daysLeftInMonth = Math.max(1, lastDay - now.getDate() + 1);

  const snap = computeRealNetWorthSnapshot();
  // Upcoming bills/loans due before month end
  let remainingMonthBills = 0;
  for (const r of state.recurring) {
    if (!r.active || r.type !== 'expense' || !r.nextDueDate) continue;
    if (r.nextDueDate >= today && r.nextDueDate <= monthEndISO) {
      remainingMonthBills += Number(r.amount) || 0;
    }
  }
  // Open payable debts due before month end (including overdue)
  let remainingMonthDebts = 0;
  for (const d of state.debts) {
    if (d.isSettled || d.direction !== 'payable' || !d.dueDate) continue;
    if (d.dueDate <= monthEndISO) {
      remainingMonthDebts += debtRemaining(d);
    }
  }
  const safeToSpend = snap.cashPos - snap.cardDebt - remainingMonthBills - remainingMonthDebts;
  const dailySafe = safeToSpend / daysLeftInMonth;

  // Average monthly income & expense over up to last 3 active months
  let inc3 = 0, exp3 = 0, activeM = 0;
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const t = monthlyTotals(d);
    if (t.income > 0 || t.expense > 0) {
      inc3 += t.income;
      exp3 += t.expense;
      activeM++;
    }
  }
  const avgMonthlyInc = activeM > 0 ? inc3 / activeM : 0;
  const avgMonthlyExp = activeM > 0 ? exp3 / activeM : 0;
  const savingsRate = inc3 > 0 ? ((inc3 - exp3) / inc3) * 100 : null;
  const liquidWealth = snap.liquidAssets;
  const runwayMonths = avgMonthlyExp > 0 ? (liquidWealth / avgMonthlyExp) : null;
  const debtRatio = snap.liquidAssets > 0 ? (snap.totalDebts / snap.liquidAssets) * 100 : (snap.grossAssets > 0 ? (snap.totalDebts / snap.grossAssets) * 100 : 0);

  return {
    daysLeftInMonth, remainingMonthBills, remainingMonthDebts, cardDebt: snap.cardDebt, cashPos: snap.cashPos,
    safeToSpend, dailySafe, avgMonthlyInc, avgMonthlyExp, savingsRate,
    liquidWealth, runwayMonths, debtRatio
  };
}

function renderFinancialHealthCard() {
  const h = computeFinancialHealth();
  const safeColor = h.safeToSpend >= 0 ? '#16a34a' : '#dc2626';
  const runwayColor = h.runwayMonths === null ? 'var(--muted)' : (h.runwayMonths >= 6 ? '#16a34a' : h.runwayMonths >= 3 ? '#d97706' : '#dc2626');
  const saveColor = h.savingsRate === null ? 'var(--muted)' : (h.savingsRate >= 20 ? '#16a34a' : h.savingsRate >= 0 ? '#d97706' : '#dc2626');
  const runwayTxt = h.runwayMonths === null ? '—' : (h.runwayMonths > 99 ? '99+ ay' : (h.runwayMonths.toFixed(1) + ' ay'));

  return `
    <div class="card card-pad col" style="gap:10px;border-color:rgba(15,107,91,0.3);">
      <div class="row-between">
        <h2 class="sec-title">🛡️ Güvenle Harcanabilir & Sağlık</h2>
        <span class="xs muted">Ay sonuna ${h.daysLeftInMonth} gün</span>
      </div>
      <div class="calc-preview col" style="gap:6px;">
        <div class="row-between">
          <span class="xs bold">Ay Sonuna Kadar Serbest Nakit</span>
          <span class="extrabold tabular" style="font-size:17px;color:${safeColor};">${fmtMoney(h.safeToSpend)}</span>
        </div>
        <div class="row-between xs">
          <span class="muted">Günlük Harcanabilir Limit:</span>
          <span class="bold tabular" style="color:${safeColor};">${fmtMoney(h.dailySafe)} / gün</span>
        </div>
        <div class="xs muted" style="font-size:11px;">Hesap: Pozitif Kasa (${fmtMoney(h.cashPos)}) − Kart (${fmtMoney(h.cardDebt)}) − Planlı (${fmtMoney(h.remainingMonthBills)})${h.remainingMonthDebts > 0 ? ' − Ay İçi Borç (' + fmtMoney(h.remainingMonthDebts) + ')' : ''}</div>
      </div>
      <div class="grid-3" style="text-align:center;">
        <div style="background:var(--soft);border-radius:12px;padding:8px 4px;">
          <div class="xs muted" style="font-size:11px;">Acil Güvence</div>
          <div class="xs extrabold tabular" style="margin-top:2px;color:${runwayColor};">${runwayTxt}</div>
        </div>
        <div style="background:var(--soft);border-radius:12px;padding:8px 4px;">
          <div class="xs muted" style="font-size:11px;">Tasarruf Oranı</div>
          <div class="xs extrabold tabular" style="margin-top:2px;color:${saveColor};">${h.savingsRate === null ? '—' : ('%' + h.savingsRate.toFixed(0))}</div>
        </div>
        <div style="background:var(--soft);border-radius:12px;padding:8px 4px;">
          <div class="xs muted" style="font-size:11px;">Borç / Likit</div>
          <div class="xs extrabold tabular" style="margin-top:2px;color:${h.debtRatio > 40 ? '#dc2626' : '#0f6b5b'};">%${h.debtRatio.toFixed(1)}</div>
        </div>
      </div>
    </div>`;
}

function computePassiveIncomeSummary() {
  let monthlyDepositNet = 0, annualDepositNet = 0, activeDepCount = 0;
  for (const dep of (state.deposits || [])) {
    if (dep.status === 'closed') continue;
    const m = depositMetrics(dep);
    if (m.termDays > 0 && m.netInterest > 0) {
      monthlyDepositNet += m.netInterest * (30.4375 / m.termDays);
      annualDepositNet += m.netInterest * (365 / m.termDays);
      activeDepCount++;
    }
  }
  const rSum = rentalSummary();
  const monthlyRental = rSum.monthlyTotal || 0;
  const annualRental = monthlyRental * 12;
  const monthlyPassive = monthlyDepositNet + monthlyRental;
  const annualPassive = annualDepositNet + annualRental;

  let annualFixedOut = 0;
  for (const r of (state.recurring || [])) {
    if (!r.active || r.type !== 'expense') continue;
    const mult = r.frequency === 'weekly' ? 52 : r.frequency === 'yearly' ? 1 : 12;
    annualFixedOut += (Number(r.amount) || 0) * mult;
  }
  const monthlyFixedOut = annualFixedOut / 12;
  const monthlySurplus = monthlyPassive - monthlyFixedOut;
  const coveragePct = monthlyFixedOut > 0 ? (monthlyPassive / monthlyFixedOut) * 100 : null;
  return {
    activeDepCount, rentalCount: rSum.count,
    monthlyDepositNet, annualDepositNet,
    monthlyRental, annualRental,
    monthlyPassive, annualPassive,
    monthlyFixedOut, annualFixedOut,
    monthlySurplus, coveragePct
  };
}

function renderPassiveIncomeCard() {
  const p = computePassiveIncomeSummary();
  if (p.monthlyPassive <= 0 && p.monthlyFixedOut <= 0) return '';
  const surColor = p.monthlySurplus >= 0 ? '#16a34a' : '#dc2626';
  return `
    <div class="card card-pad col" style="gap:9px;border-color:rgba(67,56,202,0.3);">
      <div class="row-between">
        <h2 class="sec-title">💰 Tahmini Pasif Gelir (Mevduat + Kira)</h2>
        ${p.coveragePct !== null ? `<span class="badge-pill" style="background:${p.coveragePct >= 100 ? 'rgba(22,163,74,0.16)' : 'rgba(217,119,6,0.16)'};color:${p.coveragePct >= 100 ? '#16a34a' : '#b45309'};">Karşılama %${Math.round(p.coveragePct)}</span>` : ''}
      </div>
      <div class="grid-2" style="text-align:center;">
        <div style="background:var(--soft);border-radius:12px;padding:9px 6px;">
          <div class="xs muted">Aylık Pasif Gelir</div>
          <div class="extrabold green tabular" style="font-size:15px;margin-top:2px;">+${fmtMoney(p.monthlyPassive)}</div>
        </div>
        <div style="background:var(--soft);border-radius:12px;padding:9px 6px;">
          <div class="xs muted">Yıllık Projeksiyon</div>
          <div class="extrabold indigo tabular" style="font-size:15px;margin-top:2px;">+${fmtMoney(p.annualPassive)}</div>
        </div>
      </div>
      <div class="calc-preview" style="gap:5px;">
        ${p.monthlyDepositNet > 0 ? `<div class="row-between xs"><span class="muted">🏦 Mevduat Net Faiz (${p.activeDepCount} aktif / ay ort.):</span><span class="bold green tabular">+${fmtMoney(p.monthlyDepositNet)}</span></div>` : ''}
        ${p.monthlyRental > 0 ? `<div class="row-between xs"><span class="muted">🏠 Aylık Kira Geliri (${p.rentalCount} mülk):</span><span class="bold green tabular">+${fmtMoney(p.monthlyRental)}</span></div>` : ''}
        ${p.monthlyFixedOut > 0 ? `<div class="row-between xs"><span class="muted">− Aylık Planlı Ödeme / Taksit (ort.):</span><span class="bold red tabular">−${fmtMoney(p.monthlyFixedOut)}</span></div>` : ''}
        ${p.monthlyFixedOut > 0 ? `<div class="row-between xs" style="border-top:1px solid var(--card-bd);padding-top:5px;"><span class="bold">Aylık Pasif Gelir Dengesi:</span><span class="extrabold tabular" style="color:${surColor};">${fmtMoney(p.monthlySurplus, { showPlus: true })}</span></div>` : ''}
      </div>
    </div>`;
}

// ============================================================================
// 18. AYLIK FİNANS TAKVİMİ (GELİR / GİDER / VADE / KİRA / ÖDEME GÜN GÜN)
// ============================================================================
function collectCalendarEventsForMonth(year, monthIdx) {
  const pad = n => String(n).padStart(2, '0');
  const pref = `${year}-${pad(monthIdx + 1)}`;
  const lastDay = new Date(year, monthIdx + 1, 0).getDate();
  const byDay = {};
  const addEv = (iso, ev) => {
    if (!iso || !iso.startsWith(pref)) return;
    const dKey = iso.slice(0, 10);
    if (!byDay[dKey]) byDay[dKey] = { inc: 0, exp: 0, planned: 0, items: [] };
    byDay[dKey].items.push(ev);
    if (ev.kind === 'income') byDay[dKey].inc += ev.amount;
    else if (ev.kind === 'expense') byDay[dKey].exp += ev.amount;
    else byDay[dKey].planned++;
  };

  // 1. Actual recorded transactions
  for (const tx of state.transactions) {
    if (!tx.date || !tx.date.startsWith(pref)) continue;
    addEv(tx.date, {
      kind: tx.type,
      planned: false,
      title: tx.title,
      sub: tx.type === 'transfer' ? 'Transfer' : ((catById(tx.categoryId)?.name) || ''),
      amount: Number(tx.amount) || 0,
      txId: tx.id
    });
  }

  // 2. Active deposits maturing in this month
  for (const dep of state.deposits) {
    if (dep.status === 'closed') continue;
    const m = depositMetrics(dep);
    if (m.maturityDate && m.maturityDate.startsWith(pref)) {
      addEv(m.maturityDate, {
        kind: 'income',
        planned: true,
        title: '🏦 Vade Sonu: ' + dep.bankName,
        sub: 'Net faiz: +' + fmtMoney(m.netInterest),
        amount: m.netInterest
      });
    }
  }

  // 3. Active rentals expected on dueDay
  for (const r of state.rentals) {
    if (r.active === false) continue;
    const d = Math.min(lastDay, Math.max(1, Number(r.dueDay) || 1));
    const iso = `${pref}-${pad(d)}`;
    const isPaid = Array.isArray(r.paidMonths) && r.paidMonths.includes(pref);
    if (!isPaid) {
      addEv(iso, {
        kind: 'income',
        planned: true,
        title: '🏠 Beklenen Kira: ' + r.propertyName,
        sub: r.tenantName || 'Planlı kira',
        amount: Number(r.amount) || 0
      });
    }
  }

  // 4. Active recurring bills/loans
  for (const r of state.recurring) {
    if (!r.active || !r.nextDueDate) continue;
    if (r.nextDueDate.startsWith(pref)) {
      addEv(r.nextDueDate, {
        kind: r.type === 'income' ? 'income' : 'expense',
        planned: true,
        title: '📅 Planlı: ' + r.title,
        sub: FREQ_LABELS[r.frequency] || 'Planlı',
        amount: Number(r.amount) || 0
      });
    }
  }

  // 5. Credit card payment due days
  for (const a of state.accounts) {
    if (a.type !== 'credit_card' || !a.dueDay) continue;
    const debt = Math.max(0, -accountBalance(a.id));
    if (debt <= 0) continue;
    const d = Math.min(lastDay, Math.max(1, Number(a.dueDay)));
    addEv(`${pref}-${pad(d)}`, {
      kind: 'expense',
      planned: true,
      title: '💳 Kart Son Ödeme: ' + a.name,
      sub: 'Güncel kart borcu',
      amount: debt
    });
  }

  // 6. Open debts with dueDate in this month
  for (const d of state.debts) {
    if (d.isSettled || !d.dueDate || !d.dueDate.startsWith(pref)) continue;
    addEv(d.dueDate, {
      kind: d.direction === 'receivable' ? 'income' : 'expense',
      planned: true,
      title: (d.direction === 'receivable' ? '🤝 Alacak Vadesi: ' : '🤝 Borç Vadesi: ') + d.personName,
      sub: 'Kalan tutar',
      amount: debtRemaining(d)
    });
  }

  return byDay;
}

function shiftCalendarMonth(delta) {
  const cur = ui.calMonth || new Date();
  ui.calMonth = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);
  const pad = n => String(n).padStart(2, '0');
  ui.calSelectedDay = `${ui.calMonth.getFullYear()}-${pad(ui.calMonth.getMonth() + 1)}-01`;
  openFinanceCalendarModal();
}

function selectCalendarDay(iso) {
  ui.calSelectedDay = iso;
  openFinanceCalendarModal();
}

function openFinanceCalendarModal() {
  const cm = ui.calMonth || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const year = cm.getFullYear(), mIdx = cm.getMonth();
  const pad = n => String(n).padStart(2, '0');
  const pref = `${year}-${pad(mIdx + 1)}`;
  const today = todayISO();
  if (!ui.calSelectedDay || !ui.calSelectedDay.startsWith(pref)) {
    ui.calSelectedDay = today.startsWith(pref) ? today : `${pref}-01`;
  }

  const byDay = collectCalendarEventsForMonth(year, mIdx);
  const firstDow = (new Date(year, mIdx, 1).getDay() + 6) % 7; // Monday = 0
  const lastDay = new Date(year, mIdx + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<div class="cal-cell empty-cell"></div>');
  for (let d = 1; d <= lastDay; d++) {
    const iso = `${pref}-${pad(d)}`;
    const info = byDay[iso];
    const isSel = ui.calSelectedDay === iso;
    const isToday = today === iso;
    const hasInc = info && info.inc > 0;
    const hasExp = info && info.exp > 0;
    const hasPlan = info && info.items.some(x => x.planned);
    cells.push(`
      <button type="button" class="cal-cell ${isSel ? 'selected' : ''} ${isToday ? 'today' : ''}" onclick="selectCalendarDay('${iso}')">
        <span>${d}</span>
        <div class="cal-dots">
          ${hasInc ? '<span class="cal-dot" style="background:#16a34a;"></span>' : ''}
          ${hasExp ? '<span class="cal-dot" style="background:#dc2626;"></span>' : ''}
          ${hasPlan && !hasInc && !hasExp ? '<span class="cal-dot" style="background:#2563eb;"></span>' : ''}
        </div>
      </button>`);
  }

  const selInfo = byDay[ui.calSelectedDay] || { inc: 0, exp: 0, items: [] };

  showModal(`
    <div class="col" style="gap:11px;">
      <div class="row-between">
        <h3 style="margin:0;font-size:16px;font-weight:800;">🗓️ Aylık Finans Takvimi</h3>
        <button type="button" class="btn-muted" onclick="closeModal()">Kapat</button>
      </div>
      <div class="row-between">
        <button type="button" class="icon-btn bold" style="font-size:18px;" onclick="shiftCalendarMonth(-1)">‹</button>
        <span class="bold">${MONTHS_TR[mIdx]} ${year}</span>
        <button type="button" class="icon-btn bold" style="font-size:18px;" onclick="shiftCalendarMonth(1)">›</button>
      </div>
      <div class="cal-grid">
        ${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(w => `<div class="cal-dow">${w}</div>`).join('')}
        ${cells.join('')}
      </div>
      <div class="row xs muted" style="justify-content:center;gap:12px;">
        <span class="row" style="gap:4px;"><span class="dot" style="width:7px;height:7px;background:#16a34a;"></span>Gelir / Vade</span>
        <span class="row" style="gap:4px;"><span class="dot" style="width:7px;height:7px;background:#dc2626;"></span>Gider / Ödeme</span>
      </div>
      <div class="col" style="gap:6px;border-top:1px solid var(--card-bd);padding-top:10px;">
        <div class="row-between">
          <span class="xs extrabold">${fmtDateShort(ui.calSelectedDay)}</span>
          <span class="xs muted">${selInfo.items.length} kayıt</span>
        </div>
        <div class="card divide" style="max-height:210px;overflow-y:auto;">
          ${selInfo.items.length ? selInfo.items.map(ev => {
            const col = ev.kind === 'income' ? '#16a34a' : ev.kind === 'expense' ? '#dc2626' : '#2563eb';
            const inner = `
              <div class="grow">
                <div class="bold xs truncate">${esc(ev.title)}</div>
                <div class="muted" style="font-size:11px;">${ev.planned ? 'Planlı • ' : ''}${esc(ev.sub)}</div>
              </div>
              <div class="xs extrabold tabular" style="color:${col};flex-shrink:0;">${fmtMoney(ev.kind === 'expense' ? -ev.amount : ev.amount, { showPlus: ev.kind === 'income' })}</div>`;
            return ev.txId
              ? `<button class="list-btn" style="padding:9px 12px;" onclick="openTxModal('${ev.kind}','${ev.txId}')">${inner}</button>`
              : `<div class="list-btn" style="padding:9px 12px;">${inner}</div>`;
          }).join('') : '<div class="empty xs muted" style="padding:14px;">Bu gün için kayıt veya planlı vade bulunmuyor.</div>'}
        </div>
      </div>
    </div>`);
}

// Boot app once both app.js and modules.js have loaded
if (typeof bootApp === 'function') bootApp();
