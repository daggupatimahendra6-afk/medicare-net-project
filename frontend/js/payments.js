// ═══════════════════════════════════════════════════════════════════
//  Payments module
// ═══════════════════════════════════════════════════════════════════
import { api } from './api.js';
import { toast, formatDate, formatCurrency, statusBadge, createModal, openModal } from './utils.js';

export async function renderPayments(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>Payments</h1>
        <p>Billing and payment processing</p>
      </div>
      <button class="btn btn-primary" id="pay-btn">💳  New Payment</button>
    </div>
    <div class="filter-bar">
      <label class="form-label" style="margin:0;white-space:nowrap">Appointment ID</label>
      <input type="number" id="pay-appt-id" class="form-control" placeholder="Enter appointment ID…" style="max-width:220px" />
      <button class="btn btn-secondary btn-sm" id="load-pay-btn">View Payments</button>
    </div>
    <div id="pay-container">
      <div class="empty-state"><div class="icon">💳</div><p>Enter an appointment ID to view payments.</p></div>
    </div>`;

  const renderPayments = (list) => {
    const c = document.getElementById('pay-container');
    if (!list.length) {
      c.innerHTML = `<div class="empty-state"><div class="icon">💳</div><p>No payments found for this appointment.</p></div>`;
      return;
    }
    c.innerHTML = `
      <div class="card">
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Payment ID</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Transaction ID</th></tr></thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td>#${p.paymentId}</td>
                  <td class="fw-bold">${formatCurrency(p.amount)}</td>
                  <td><span class="badge badge-info">${p.method}</span></td>
                  <td>${statusBadge(p.status)}</td>
                  <td>${formatDate(p.paymentDate)}</td>
                  <td class="text-sm text-muted">${p.transactionId || '–'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  };

  document.getElementById('load-pay-btn').addEventListener('click', async () => {
    const id = document.getElementById('pay-appt-id').value;
    if (!id) { toast('Enter an appointment ID', 'warning'); return; }
    try {
      const payments = await api.payments.byAppointment(parseInt(id));
      renderPayments(payments);
    } catch (err) { toast(err.message || 'Failed to load', 'error'); }
  });

  document.getElementById('pay-btn').addEventListener('click', () => {
    createModal({
      id: 'pay-modal',
      title: '💳  Process Payment',
      bodyHtml: `
        <form id="pay-form">
          <div class="form-group">
            <label class="form-label">Appointment ID</label>
            <input type="number" name="appointmentId" class="form-control" required placeholder="Appointment ID" />
          </div>
          <div class="form-group">
            <label class="form-label">Amount (₹)</label>
            <input type="number" name="amount" class="form-control" required placeholder="0.00" step="0.01" min="0" />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select name="method" class="form-control" required>
              <option value="">Select method…</option>
              <option>Cash</option>
              <option>Card</option>
              <option>UPI</option>
              <option>Net Banking</option>
              <option>Insurance</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Transaction ID (optional)</label>
            <input type="text" name="transactionId" class="form-control" placeholder="Auto-generated if empty" />
          </div>
        </form>`,
      footerHtml: `
        <button class="btn btn-secondary" onclick="document.getElementById('pay-modal').classList.remove('open')">Cancel</button>
        <button class="btn btn-success" id="pay-submit">Process Payment</button>`,
    });
    openModal('pay-modal');

    document.getElementById('pay-submit').addEventListener('click', async () => {
      const form = document.getElementById('pay-form');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd = new FormData(form);
      try {
        const result = await api.payments.create({
          appointmentId: parseInt(fd.get('appointmentId')),
          amount:        parseFloat(fd.get('amount')),
          method:        fd.get('method'),
          transactionId: fd.get('transactionId') || null,
        });
        toast(`Payment of ${formatCurrency(result.amount)} processed! ✅`, 'success');
        document.getElementById('pay-modal').classList.remove('open');
      } catch (err) { toast(err.message || 'Payment failed', 'error'); }
    });
  });
}
