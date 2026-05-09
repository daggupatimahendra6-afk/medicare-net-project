// ═══════════════════════════════════════════════════════════════════
//  App shell router & sidebar logic  (app.html)
// ═══════════════════════════════════════════════════════════════════
import { auth }                 from './api.js';
import { renderDashboard }      from './dashboard.js';
import { renderPatients }       from './patients.js';
import { renderDoctors }        from './doctors.js';
import { renderAppointments }   from './appointments.js';
import { renderMedicalRecords } from './records.js';
import { renderPrescriptions }  from './prescriptions.js';
import { renderPayments }       from './payments.js';
import { renderChat, mountFloatingChat } from './chat.js';
import { renderAdmin }           from './admin.js';
import { renderPatientPayments } from './patient-pay.js';

// Guard
if (!auth.isLoggedIn()) window.location.href = '/login';

const user = auth.getUser();

// Mount floating chat widget on every page
mountFloatingChat();

// ── Populate user info ─────────────────────────────────────────────
document.getElementById('sidebar-name').textContent  = user?.name || 'User';
document.getElementById('sidebar-role').textContent  = user?.role || '';
document.getElementById('sidebar-initials').textContent = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

// ── Role-based nav visibility ──────────────────────────────────────
const role = user?.role;
document.querySelectorAll('[data-roles]').forEach(el => {
  const allowed = el.dataset.roles.split(',').map(r => r.trim());
  if (!allowed.includes(role)) el.classList.add('hidden');
});

// ── Page routing ───────────────────────────────────────────────────
const pageContent = document.getElementById('page-content');
const pageTitles  = {
  dashboard:    'Dashboard',
  patients:     'Patients',
  doctors:      'Doctors',
  appointments: 'Appointments',
  records:      'Medical Records',
  prescriptions:'Prescriptions',
  payments:     'Payments',
  mypayments:   'My Payments',
  admin:        'Admin Panel',
  chat:         'AI Assistant',
};
const pageRenderers = {
  dashboard:    renderDashboard,
  patients:     renderPatients,
  doctors:      renderDoctors,
  appointments: renderAppointments,
  records:      renderMedicalRecords,
  prescriptions:renderPrescriptions,
  payments:     renderPayments,
  mypayments:   renderPatientPayments,
  admin:        renderAdmin,
  chat:         renderChat,
};

let currentPage = '';

function navigate(page) {
  if (page === currentPage) return;
  currentPage = page;

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Update topbar title
  document.getElementById('topbar-title').textContent = pageTitles[page] || page;

  // Render page
  pageContent.innerHTML = '';
  const renderer = pageRenderers[page];
  if (renderer) renderer(pageContent);
  else pageContent.innerHTML = `<div class="empty-state"><div class="icon">🔍</div><p>Page not found</p></div>`;
}

// ── Nav click events ───────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', () => navigate(el.dataset.page));
});

// ── Logout ────────────────────────────────────────────────────────
document.getElementById('logout-btn').addEventListener('click', () => {
  auth.clear();
  window.location.href = '/login';
});

// ── Mobile sidebar toggle ────────────────────────────────────────
document.getElementById('hamburger-btn')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
// Close sidebar when nav item clicked on mobile
document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar').classList.remove('open');
    }
  });
});

// ── Start on dashboard ────────────────────────────────────────────
navigate('dashboard');
