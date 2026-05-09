// ═══════════════════════════════════════════════════════════════════
//  Patient Payment Module
//  Lets patients view their pending payments and pay for appointments
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast }      from './utils.js';

export async function renderPatientPayments(container) {
  const user    = auth.getUser();
  const userId  = user?.userId;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>💳 My Payments</h1>
        <p>View your billing history and pay pending dues.</p>
      </div>
    </div>

    <!-- Summary cards -->
    <div class="pay-summary-row" id="pay-summary-row">
      <div class="pay-summary-card pending">
        <div class="pay-sum-icon">⏳</div>
        <div class="pay-sum-info">
          <div class="pay-sum-num" id="sum-pending">–</div>
          <div class="pay-sum-label">Pending</div>
        </div>
      </div>
      <div class="pay-summary-card paid">
        <div class="pay-sum-icon">✅</div>
        <div class="pay-sum-info">
          <div class="pay-sum-num" id="sum-paid">–</div>
          <div class="pay-sum-label">Paid</div>
        </div>
      </div>
      <div class="pay-summary-card total">
        <div class="pay-sum-icon">💰</div>
        <div class="pay-sum-info">
          <div class="pay-sum-num" id="sum-total">–</div>
          <div class="pay-sum-label">Total Amount</div>
        </div>
      </div>
    </div>

    <!-- Payments list -->
    <div id="patient-pay-list"><div class="loading-spinner">Loading payments…</div></div>

    <!-- Payment Modal -->
    <div class="admin-modal-overlay" id="pay-modal-overlay" style="display:none">
      <div class="admin-modal" id="pay-modal" style="max-width:480px">
        <div class="admin-modal-header">
          <h3>💳 Make Payment</h3>
          <button class="admin-modal-close" id="pay-modal-close">✕</button>
        </div>
        <div class="admin-modal-body" id="pay-modal-body"></div>
        <div class="admin-modal-footer">
          <button class="btn btn-secondary btn-sm" id="pay-modal-cancel">Cancel</button>
          <button class="btn btn-primary btn-sm" id="pay-modal-confirm">💳 Pay Now</button>
        </div>
      </div>
    </div>`;

  // Close modal handlers
  ['pay-modal-close','pay-modal-cancel'].forEach(id =>
    document.getElementById(id).addEventListener('click', closePayModal));
  document.getElementById('pay-modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('pay-modal-overlay')) closePayModal();
  });

  await loadPayments(userId);
}

// ── Load payments for patient ────────────────────────────────────────

const CACHE_KEY = 'hms_patient_payments';

function getCache()   { try { return JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch { return null; } }
function setCache(d)  { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch {} }
function clearCache() { try { sessionStorage.removeItem(CACHE_KEY); } catch {} }

async function loadPayments(userId) {
  const list = document.getElementById('patient-pay-list');
  try {
    let payments = [];
    try {
      const profile = await api.get(`/patients/user/${userId}`).catch(() => null);
      if (profile?.patientId) {
        payments = await api.get(`/payments/patient/${profile.patientId}`).catch(() => []);
      }
    } catch (_) {
      payments = [];
    }

    if (!payments || payments.length === 0) {
      // Use sessionStorage cache if available (preserves paid updates)
      const cached = getCache();
      if (cached) {
        payments = cached;
      } else {
        // Build pending payments from locally booked appointments
        const booked = JSON.parse(sessionStorage.getItem('hms_booked_appointments') || '[]');
        if (booked.length) {
          payments = booked.map((a, i) => ({
            paymentId:     i + 1,
            appointmentId: a.appointmentId || i + 1,
            amount:        700,   // default consultation fee
            method:        null,
            status:        'Pending',
            transactionId: null,
            paymentDate:   null,
            doctorName:    a.doctorName || '—',
          }));
        } else {
          payments = getDemoPayments();
        }
        setCache(payments);
      }
    }

    renderSummary(payments);
    renderPaymentList(payments, list);
  } catch (err) {
    list.innerHTML = `<div class="empty-state"><div class="icon">💳</div><p>Could not load payments. ${err.message}</p></div>`;
  }
}


// ── Render summary cards ──────────────────────────────────────────
function renderSummary(payments) {
  const pending  = payments.filter(p => p.status === 'Pending');
  const paid     = payments.filter(p => p.status === 'Completed' || p.status === 'Paid');
  const totalAmt = payments.reduce((s, p) => s + (p.amount || 0), 0);
  document.getElementById('sum-pending').textContent = `${pending.length} bill${pending.length !== 1 ? 's' : ''}`;
  document.getElementById('sum-paid').textContent    = `${paid.length} paid`;
  document.getElementById('sum-total').textContent   = `₹${totalAmt.toLocaleString('en-IN')}`;
}

// ── Render payment list ───────────────────────────────────────────
function renderPaymentList(payments, list) {
  if (!payments.length) {
    list.innerHTML = `<div class="empty-state"><div class="icon">💳</div><p>No payment records found.</p></div>`;
    return;
  }

  list.innerHTML = `
    <div class="card" style="overflow:hidden">
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Appointment</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th>Transaction</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${payments.map(p => `
              <tr>
                <td>#${p.paymentId}</td>
                <td>Appt #${p.appointmentId}</td>
                <td><strong>₹${(p.amount || 0).toLocaleString('en-IN')}</strong></td>
                <td>${p.method ? `<span class="badge badge-blue">${p.method}</span>` : '—'}</td>
                <td>${payBadge(p.status)}</td>
                <td>${p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('en-IN') : '—'}</td>
                <td class="text-muted" style="font-size:12px">${p.transactionId || '—'}</td>
                <td>
                  ${p.status === 'Pending'
                    ? `<button class="btn btn-primary btn-sm pay-now-btn" data-id="${p.paymentId}" data-amount="${p.amount}" data-appt="${p.appointmentId}">Pay Now</button>`
                    : `<span style="color:var(--gray-400);font-size:12px">Paid ✅</span>`}
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  // Wire Pay Now buttons
  list.querySelectorAll('.pay-now-btn').forEach(btn => {
    btn.addEventListener('click', () => openPayModal({
      paymentId:     +btn.dataset.id,
      amount:        +btn.dataset.amount,
      appointmentId: +btn.dataset.appt,
    }));
  });
}

// ── Open payment modal ────────────────────────────────────────────
function openPayModal({ paymentId, amount, appointmentId }) {
  const body = document.getElementById('pay-modal-body');
  body.innerHTML = `
    <div class="pay-invoice">
      <div class="pay-invoice-row">
        <span>Appointment</span><strong>#${appointmentId}</strong>
      </div>
      <div class="pay-invoice-row">
        <span>Amount Due</span><strong class="pay-invoice-amount">₹${amount.toLocaleString('en-IN')}</strong>
      </div>
      <div class="pay-invoice-divider"></div>

      <div class="form-group" style="margin-top:16px">
        <label class="form-label">Payment Method</label>
        <div class="pay-method-grid" id="pay-method-grid">
          ${['UPI','Card','Cash','Net Banking','Insurance'].map((m,i) => `
            <button class="pay-method-btn ${i===0?'selected':''}" data-method="${m}">
              <span>${methodIcon(m)}</span>${m}
            </button>`).join('')}
        </div>
      </div>

      <!-- UPI QR Scanner -->
      <div id="upi-qr-section" style="text-align:center;margin:16px 0;">
        <div style="display:inline-block;background:#fff;padding:10px;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,0.1);">
          <img src="assets/qr.jpg" alt="UPI QR Code"
               onerror="this.src='https://via.placeholder.com/180?text=Scan+QR'"
               style="width:180px;height:180px;object-fit:cover;display:block;" />
        </div>
        <div style="font-size:12px;color:#059669;font-weight:600;margin-top:8px;">
          📱 Scan with any UPI app &middot; UPI ID: srushtishelke14-1@oksbi
        </div>
      </div>

      <div class="form-group" id="upi-row">
        <label class="form-label">UPI ID / Transaction reference</label>
        <input class="form-control" id="pay-txn-ref" placeholder="e.g. user@bank or card last 4 digits" />
      </div>
    </div>`;

  // Method toggle – show/hide QR based on method
  let selectedMethod = 'UPI';
  body.querySelectorAll('.pay-method-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      body.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedMethod = btn.dataset.method;
      const qrSection = document.getElementById('upi-qr-section');
      if (qrSection) qrSection.style.display = selectedMethod === 'UPI' ? 'block' : 'none';
    });
  });

  // Pay Now confirm
  document.getElementById('pay-modal-confirm').onclick = async () => {
    const btn = document.getElementById('pay-modal-confirm');
    btn.disabled = true; btn.textContent = '📡 Processing…';

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1200));

      try {
        await api.payments.updateStatus(paymentId, 'Completed');
        // Real backend updated — clear cache so fresh data loads next time
        clearCache();
      } catch (_) {
        // Demo/offline mode — update sessionStorage cache directly
        const cached = getCache() || getDemoPayments();
        const rec = cached.find(p => p.paymentId === paymentId);
        if (rec) {
          rec.status        = 'Completed';
          rec.method        = selectedMethod;
          rec.paymentDate   = new Date().toISOString().split('T')[0];
          rec.transactionId = 'TXN' + Date.now().toString().slice(-8);
        }
        setCache(cached);   // persist so re-render shows updated state
        toast(`₹${amount.toLocaleString('en-IN')} paid via ${selectedMethod} ✔`, 'success');
        closePayModal();
        // Re-render from updated sessionStorage cache
        const list = document.getElementById('patient-pay-list');
        if (list) {
          renderSummary(cached);
          renderPaymentList(cached, list);
        }
        btn.disabled = false; btn.textContent = '💳 Pay Now';
        return;
      }

      toast(`₹${amount.toLocaleString('en-IN')} paid via ${selectedMethod} ✔`, 'success');
      closePayModal();
      // Re-render from updated cache
      const list2 = document.getElementById('patient-pay-list');
      const fresh = getCache() || getDemoPayments();
      if (list2) { renderSummary(fresh); renderPaymentList(fresh, list2); }
      btn.disabled = false; btn.textContent = '💳 Pay Now';
  };

  document.getElementById('pay-modal-overlay').style.display = 'flex';
}

function closePayModal() {
  document.getElementById('pay-modal-overlay').style.display = 'none';
}

// ── Helpers ───────────────────────────────────────────────────────
function payBadge(status) {
  const m = { Completed: 'badge-green', Pending: 'badge-yellow', Failed: 'badge-red', Refunded: 'badge-purple' };
  return `<span class="badge ${m[status] || 'badge-gray'}">${status || '—'}</span>`;
}
function methodIcon(m) {
  return { UPI:'📱', Card:'💳', Cash:'💵', 'Net Banking':'🏦', Insurance:'🛡️' }[m] || '💳';
}
function getDemoPayments() {
  return [
    { paymentId: 1, appointmentId: 1, amount: 1500, method: 'Card',   status: 'Completed', transactionId: 'TXN20240610001', paymentDate: '2024-06-10' },
    { paymentId: 2, appointmentId: 2, amount: 1200, method: null,      status: 'Pending',  transactionId: null,             paymentDate: null },
    { paymentId: 3, appointmentId: 3, amount: 1000, method: null,      status: 'Pending',  transactionId: null,             paymentDate: null },
  ];
}
