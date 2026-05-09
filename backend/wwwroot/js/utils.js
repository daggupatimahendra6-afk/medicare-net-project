// ═══════════════════════════════════════════════════════════════════
//  Utility helpers – toasts, modals, formatting
// ═══════════════════════════════════════════════════════════════════

// ── Toast notifications ───────────────────────────────────────────
let toastContainer;
function ensureToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

export function toast(msg, type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type]}</span>
                  <span class="toast-msg">${msg}</span>`;
  ensureToastContainer().appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(100%)'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 300); }, duration);
}

// ── Modal helpers ─────────────────────────────────────────────────
export function openModal(id)  { document.getElementById(id)?.classList.add('open');    }
export function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

export function createModal({ id, title, bodyHtml, footerHtml, wide = false }) {
  closeModal(id); // remove if re-creating
  const existing = document.getElementById(id);
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.className = 'modal-overlay';
  el.id = id;
  el.innerHTML = `
    <div class="modal${wide ? ' modal-wide' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="modal-header">
        <span class="modal-title">${title}</span>
        <button class="modal-close" aria-label="Close">✕</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    </div>`;
  document.body.appendChild(el);

  // Close on backdrop click
  el.addEventListener('click', (e) => { if (e.target === el) el.classList.remove('open'); });

  // Expose simple close fn  
  el.querySelector('.modal-close').onclick = () => el.classList.remove('open');

  return el;
}

// ── Formatters ────────────────────────────────────────────────────
export function formatDate(d) {
  if (!d) return '–';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
export function formatTime(d) {
  if (!d) return '–';
  return new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}
export function formatCurrency(n) {
  if (n == null) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);
}
export function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// ── Status badge ──────────────────────────────────────────────────
const statusMap = {
  Pending:   'badge-warning',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
  Confirmed: 'badge-info',
  Active:    'badge-success',
};
export function statusBadge(s) {
  return `<span class="badge ${statusMap[s] || 'badge-gray'}">${s}</span>`;
}

// ── Loading ───────────────────────────────────────────────────────
export function showLoading(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `<div class="loading-overlay"><div class="spinner"></div></div>`;
}

// ── Form helpers ──────────────────────────────────────────────────
export function getFormData(formId) {
  const form = document.getElementById(formId);
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v || null; });
  return data;
}
export function setFormData(formId, data) {
  const form = document.getElementById(formId);
  if (!form) return;
  Object.entries(data).forEach(([k, v]) => {
    const el = form.elements[k];
    if (el && v != null) el.value = v;
  });
}
