// ═══════════════════════════════════════════════════════════════════
//  Dashboard module  –  Role-specific views with rich demo data
//  Patient : prescriptions + medicine history + profile
//  Doctor  : stats + consultation table + add Rx modal
//  Admin   : full stats + user summary table + quick actions
// ═══════════════════════════════════════════════════════════════════
import { api, auth, isDemoUser } from './api.js';
import { toast, formatDate, formatCurrency, createModal, openModal } from './utils.js';

export async function renderDashboard(container) {
  const user      = auth.getUser();
  const role      = user?.role;
  let displayName = user?.name || 'User';
  
  if (role === 'Doctor') {
    if (!displayName.toLowerCase().startsWith('dr.') && !displayName.toLowerCase().startsWith('dr ')) {
      displayName = 'Dr. ' + displayName;
    }
  } else if (role === 'Patient' || role === 'Admin') {
    displayName = displayName.split(' ')[0] || 'User';
  }

  if (role === 'Patient')      await renderPatientDashboard(container, user, displayName);
  else if (role === 'Doctor')  await renderDoctorDashboard(container, user, displayName);
  else                         await renderAdminDashboard(container, user, displayName);

  // Wire quick-action nav links
  container.querySelectorAll('.quick-action[data-page]').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelector(`.nav-item[data-page="${el.dataset.page}"]`)?.click();
    });
  });
}

// ─────────────────────────────────────────────────────────────────
//  PATIENT DASHBOARD
// ─────────────────────────────────────────────────────────────────
async function renderPatientDashboard(container, user, firstName) {
  container.innerHTML = `
    <div class="welcome-banner">
      <div class="welcome-banner-inner">
        <div>
          <div class="welcome-eyebrow">👋 Good to see you back!</div>
          <h1 class="welcome-title">Welcome, <span class="welcome-name">${user?.name || firstName}</span></h1>
          <p class="welcome-sub">Here's a summary of your health records and prescriptions.</p>
        </div>
        <div class="welcome-health-chip">💚 Health Status: Good</div>
      </div>
    </div>

    <div id="patient-profile-area">
      <div class="loading-overlay"><div class="spinner"></div></div>
    </div>

    <div class="dash-grid" id="patient-content-grid" style="display:none">
      <!-- Left: Prescriptions -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-blue">📋</div>
            <div>
              <div class="section-title">Prescription History</div>
              <div class="section-sub">Your recent medication orders</div>
            </div>
          </div>
          <span class="section-count" id="rx-count">—</span>
        </div>
        <div id="rx-list-area">
          <div class="loading-overlay"><div class="spinner"></div></div>
        </div>
      </div>

      <!-- Right: Medicine History -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-green">💊</div>
            <div>
              <div class="section-title">Medicine History</div>
              <div class="section-sub">Previously taken medicines</div>
            </div>
          </div>
          <span class="section-count" id="med-count">—</span>
        </div>
        <div id="med-timeline-area">
          <div class="loading-overlay"><div class="spinner"></div></div>
        </div>
      </div>
    </div>

    <div class="quick-actions" style="margin-top:2rem" id="patient-qa">
      <div class="quick-action" data-page="appointments"><div class="icon">📅</div><span>Book Appointment</span></div>
      <div class="quick-action" data-page="doctors"><div class="icon">👨‍⚕️</div><span>Find a Doctor</span></div>
      <div class="quick-action" data-page="prescriptions"><div class="icon">💊</div><span>Prescriptions</span></div>
      <div class="quick-action" data-page="records"><div class="icon">📄</div><span>Medical Records</span></div>
      <div class="quick-action" data-page="chat"><div class="icon">🤖</div><span>AI Assistant</span></div>
    </div>`;

  const profileArea = document.getElementById('patient-profile-area');
  const grid        = document.getElementById('patient-content-grid');
  const rxArea      = document.getElementById('rx-list-area');
  const medArea     = document.getElementById('med-timeline-area');

  try {
    // Load profile
    const p = await api.patients.me();
    if (!p) {
      profileArea.innerHTML = `<div class="empty-state"><div class="icon">👤</div><p>No patient profile found.</p></div>`;
    } else {
      const initials = (p.name || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
      profileArea.innerHTML = `
        <div class="profile-card">
          <div class="profile-card-banner"></div>
          <div class="profile-card-body">
            <div class="profile-avatar-wrap">
              <div class="profile-avatar-circle">${initials}</div>
              <div class="profile-online-dot"></div>
            </div>
            <div class="profile-info">
              <div class="profile-name">${p.name}</div>
              <div class="profile-pid">Patient ID: #PAT-${String(p.patientId || '001').padStart(5,'0')}</div>
              <div class="profile-chips">
                ${p.dateOfBirth ? `<span class="chip chip-blue">🎂 Age: ${calcAge(p.dateOfBirth)}</span>` : ''}
                ${p.bloodGroup  ? `<span class="chip chip-red">🩸 ${p.bloodGroup}</span>` : ''}
                ${p.contactNo   ? `<span class="chip chip-teal">📞 ${p.contactNo}</span>` : ''}
              </div>
              ${p.medicalHistory ? `<div class="profile-history-note">📋 ${p.medicalHistory}</div>` : ''}
            </div>
            <div class="profile-stats">
              <div class="profile-stat"><div class="pstat-val" id="rxStatVal">—</div><div class="pstat-label">Prescriptions</div></div>
              <div class="profile-stat-divider"></div>
              <div class="profile-stat"><div class="pstat-val">3</div><div class="pstat-label">Doctors Seen</div></div>
              <div class="profile-stat-divider"></div>
              <div class="profile-stat"><div class="pstat-val">Active</div><div class="pstat-label">Status</div></div>
            </div>
          </div>
        </div>`;
    }
  } catch (err) {
    profileArea.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
  }

  // Load prescriptions using actual patient ID from profile
  let patientId = 1; // default fallback
  try {
    const p = await api.patients.me();
    if (p?.patientId) patientId = p.patientId;
  } catch { /* already handled above */ }

  try {
    const rxList = await api.prescriptions.byPatient(patientId);
    document.getElementById('rx-count').textContent = rxList.length;
    const rxStatValEl = document.getElementById('rxStatVal');
    if (rxStatValEl) rxStatValEl.textContent = rxList.length;
    grid.style.display = 'grid';

    if (!rxList.length) {
      rxArea.innerHTML = `<div class="empty-state"><div class="icon">📋</div><p>No prescriptions yet.</p></div>`;
    } else {
      rxArea.innerHTML = rxList.map((rx, i) => {
        const meds = rx.medicines || [rx.medication];
        const colors = ['rx-blue', 'rx-teal', 'rx-green'];
        const color  = colors[i % colors.length];
        const initials = (rx.doctorName || 'D').charAt(0).toUpperCase();
        return `
          <div class="rx-card ${color}">
            <div class="rx-card-top">
              <div class="rx-doctor-row">
                <div class="rx-doc-avatar ${color}-avatar">${initials}</div>
                <div>
                  <div class="rx-doctor-name">Dr. ${rx.doctorName || '—'}</div>
                  <div class="rx-date">📅 ${formatDate(rx.date) || '—'}</div>
                </div>
              </div>
              <span class="rx-date-pill">${i === 0 ? 'Latest' : formatDate(rx.date)?.split(' ').slice(1).join(' ') || '—'}</span>
            </div>
            <div class="rx-diagnosis-row">
              <span class="rx-diag-label">DIAGNOSIS</span>
              ${rx.diagnosis || rx.medication || '—'}
            </div>
            <div class="rx-meds-label">MEDICINES PRESCRIBED</div>
            <div class="rx-meds-list">
              ${meds.map(m => `<span class="rx-med-pill">💊 ${m}</span>`).join('')}
            </div>
          </div>`;
      }).join('');
    }
  } catch (err) {
    grid.style.display = 'grid';
    rxArea.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
  }

  // Load medicine history dynamically from actual prescriptions
  try {
    const meds = [];
    if (typeof rxList !== 'undefined' && rxList.length) {
      rxList.forEach(rx => {
        if (rx.medication) {
          meds.push({
            name: rx.medication,
            duration: rx.duration || 'As directed',
            purpose: rx.frequency || 'Daily'
          });
        }
      });
    }

    if (!meds.length) {
      medArea.innerHTML = `<div class="empty-state"><div class="icon">💊</div><p>No medicine history.</p></div>`;
    } else {
      document.getElementById('med-count').textContent = meds.length;
      const medColors = ['med-red', 'med-amber', 'med-teal', 'med-purple', 'med-blue'];
      medArea.innerHTML = meds.map((m, i) => `
        <div class="med-timeline-item">
          <div class="med-timeline-left">
            <div class="med-dot ${medColors[i % medColors.length]}">💊</div>
            ${i < meds.length - 1 ? '<div class="med-line"></div>' : ''}
          </div>
          <div class="med-card">
            <div class="med-name">${m.name}</div>
            <div class="med-tags">
              <span class="med-tag med-tag-duration">⏱ ${m.duration}</span>
              <span class="med-tag med-tag-purpose">🩺 ${m.purpose}</span>
            </div>
          </div>
        </div>`).join('');
    }
  } catch (err) {
    medArea.innerHTML = `<div class="empty-state"><div class="icon">💊</div><p>Error loading medicine history.</p></div>`;
  }
}

// ─────────────────────────────────────────────────────────────────
//  DOCTOR DASHBOARD
// ─────────────────────────────────────────────────────────────────
async function renderDoctorDashboard(container, user, firstName) {
  const hour = new Date().getHours();
  let greeting = 'Good morning';
  if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
  else if (hour >= 17) greeting = 'Good evening';

  container.innerHTML = `
    <div class="welcome-banner welcome-banner-green">
      <div class="welcome-banner-inner">
        <div>
          <div class="welcome-eyebrow">🩺 Clinical Dashboard</div>
          <h1 class="welcome-title">${greeting}, <span class="welcome-name">${firstName}</span></h1>
          <p class="welcome-sub">Here's your schedule and patient overview for today.</p>
        </div>
        <div class="welcome-health-chip">📅 Today: ${new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'short' })}</div>
      </div>
    </div>

    <div id="doc-stats-grid" class="stats-grid">${skeletonCards(4)}</div>

    <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:24px;margin-bottom:28px" id="doc-main-grid">
      <!-- Consultations table -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-blue">🗂️</div>
            <div>
              <div class="section-title">Recent Consultations</div>
              <div class="section-sub">Last 5 patient visits</div>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" id="add-rx-quick-btn">➕ Add Rx</button>
        </div>
        <div class="card" id="consultation-table-wrap">
          <div class="loading-overlay"><div class="spinner"></div></div>
        </div>
      </div>

      <!-- Today's appointments -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-amber">📅</div>
            <div>
              <div class="section-title">Today's Schedule</div>
              <div class="section-sub">Upcoming appointments</div>
            </div>
          </div>
        </div>
        <div id="today-apts-area">
          <div class="loading-overlay"><div class="spinner"></div></div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <div class="quick-action" data-page="appointments"><div class="icon">📅</div><span>My Appointments</span></div>
      <div class="quick-action" data-page="patients"><div class="icon">🧑‍🤝‍🧑</div><span>Patients</span></div>
      <div class="quick-action" data-page="prescriptions"><div class="icon">💊</div><span>Prescriptions</span></div>
      <div class="quick-action" data-page="records"><div class="icon">📄</div><span>Medical Records</span></div>
      <div class="quick-action" data-page="chat"><div class="icon">🤖</div><span>AI Assistant</span></div>
    </div>`;

  // Stats
  try {
    const s = await api.dashboard();
    document.getElementById('doc-stats-grid').innerHTML = `
      <div class="stat-card stat-card-blue">
        <div class="stat-icon blue">🧑‍🤝‍🧑</div>
        <div class="stat-info"><div class="stat-value">${s.totalPatients}</div><div class="stat-label">Total Patients</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">📅</div>
        <div class="stat-info"><div class="stat-value">${s.totalAppointments}</div><div class="stat-label">Appointments</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">⏳</div>
        <div class="stat-info"><div class="stat-value">${s.pendingAppointments}</div><div class="stat-label">Pending</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">✅</div>
        <div class="stat-info"><div class="stat-value">${s.completedAppointments}</div><div class="stat-label">Completed</div></div>
      </div>`;
  } catch {
    document.getElementById('doc-stats-grid').innerHTML = `<div class="empty-state"><div class="icon">📊</div><p>Stats unavailable</p></div>`;
  }

  // Consultation table
  try {
    let consParams = {};
    if (user?.role === 'Doctor') {
      try {
        const allDocs = await api.doctors.all();
        const me = allDocs.find(d => d.userId == user?.userId);
        if (me) consParams.doctorId = me.doctorId;
      } catch(e) {}
    }
    const consultationsRaw = await api.appointments.all(consParams);
    const consultations = consultationsRaw.filter(a => a.status === 'Completed').slice(0, 5);
    const tableWrap = document.getElementById('consultation-table-wrap');
    if (!consultations.length) {
      tableWrap.innerHTML = `<div class="empty-state"><div class="icon">🗂️</div><p>No completed consultations yet.</p></div>`;
    } else {
      tableWrap.innerHTML = `
        <div class="table-wrapper">
          <table>
            <thead><tr>
              <th>Patient</th><th>Date</th><th>Symptoms</th><th>Prescriptions</th><th>Status</th>
            </tr></thead>
            <tbody>
              ${consultations.map(c => `
                <tr>
                  <td><strong>${c.patientName || '—'}</strong></td>
                  <td>${formatDate(c.appointmentDate) || '—'}</td>
                  <td>${c.symptoms || '—'}</td>
                  <td>📄 View Records</td>
                  <td><span class="badge badge-success">${c.status || 'Completed'}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
  } catch (err) {
    document.getElementById('consultation-table-wrap').innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
  }

  // Today's appointments
  try {
    let params = {};
    if (user?.role === 'Doctor') {
      try {
        const allDocs = await api.doctors.all();
        const me = allDocs.find(d => d.userId == user?.userId);
        if (me) params.doctorId = me.doctorId;
      } catch(e) {}
    }
    const apts = await api.appointments.all(params);
    const aptArea = document.getElementById('today-apts-area');
    if (!apts.length) {
      aptArea.innerHTML = `<div class="empty-state"><div class="icon">📅</div><p>No appointments scheduled.</p></div>`;
    } else {
      aptArea.innerHTML = apts.map(a => `
        <div class="appt-item">
          <div class="appt-date">
            <div class="day">${new Date(a.appointmentDate || Date.now()).getDate()}</div>
            <div class="month">${new Date(a.appointmentDate || Date.now()).toLocaleDateString('en',{month:'short'})}</div>
          </div>
          <div class="appt-info">
            <div class="appt-title">${a.patientName || 'Patient'}</div>
            <div class="appt-meta">${a.appointmentTime || ''} · ${a.symptoms || ''}</div>
          </div>
          <span class="badge ${a.status === 'Completed' ? 'badge-success' : a.status === 'Confirmed' ? 'badge-info' : 'badge-warning'}">${a.status}</span>
        </div>`).join('');
    }
  } catch {
    document.getElementById('today-apts-area').innerHTML = `<div class="empty-state"><div class="icon">📅</div><p>Could not load.</p></div>`;
  }

  // Add Prescription quick modal
  document.getElementById('add-rx-quick-btn')?.addEventListener('click', () => {
    openAddRxModal();
  });
}

// ─────────────────────────────────────────────────────────────────
//  ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────
async function renderAdminDashboard(container, user, firstName) {
  container.innerHTML = `
    <div class="welcome-banner welcome-banner-purple">
      <div class="welcome-banner-inner">
        <div>
          <div class="welcome-eyebrow">🛠️ Admin Control Panel</div>
          <h1 class="welcome-title">Welcome back, <span class="welcome-name">${firstName}</span></h1>
          <p class="welcome-sub">Here's what's happening in your hospital today.</p>
        </div>
        <div class="welcome-health-chip">🏥 System: Online</div>
      </div>
    </div>

    <div id="stats-grid" class="stats-grid">${skeletonCards(6)}</div>

    <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:24px;margin-bottom:28px">
      <!-- User summary -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-blue">👥</div>
            <div>
              <div class="section-title">Recent Users</div>
              <div class="section-sub">Latest registrations</div>
            </div>
          </div>
        </div>
        <div class="card" id="users-table-wrap">
          <div class="loading-overlay"><div class="spinner"></div></div>
        </div>
      </div>

      <!-- Quick actions grid -->
      <div>
        <div class="section-header-row">
          <div class="section-title-group">
            <div class="section-icon-wrap icon-amber">⚡</div>
            <div>
              <div class="section-title">Quick Actions</div>
              <div class="section-sub">Common admin tasks</div>
            </div>
          </div>
        </div>
        <div class="quick-actions" style="margin-bottom:0">
          <div class="quick-action" data-page="appointments"><div class="icon">📅</div><span>Appointments</span></div>
          <div class="quick-action" data-page="doctors"><div class="icon">👨‍⚕️</div><span>Doctors</span></div>
          <div class="quick-action" data-page="patients"><div class="icon">🧑‍🤝‍🧑</div><span>Patients</span></div>
          <div class="quick-action" data-page="records"><div class="icon">📄</div><span>Records</span></div>
          <div class="quick-action" data-page="prescriptions"><div class="icon">💊</div><span>Prescriptions</span></div>
          <div class="quick-action" data-page="payments"><div class="icon">💳</div><span>Payments</span></div>
          <div class="quick-action" data-page="chat"><div class="icon">🤖</div><span>AI Assistant</span></div>
        </div>
      </div>
    </div>`;

  // Stats
  try {
    const s = await api.dashboard();
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card stat-card-blue">
        <div class="stat-icon blue">🧑‍🤝‍🧑</div>
        <div class="stat-info"><div class="stat-value">${s.totalPatients}</div><div class="stat-label">Total Patients</div><div class="stat-change up">↑ Active</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">👨‍⚕️</div>
        <div class="stat-info"><div class="stat-value">${s.totalDoctors}</div><div class="stat-label">Total Doctors</div><div class="stat-change up">↑ On Duty</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">📅</div>
        <div class="stat-info"><div class="stat-value">${s.totalAppointments}</div><div class="stat-label">Appointments</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">⏳</div>
        <div class="stat-info"><div class="stat-value">${s.pendingAppointments}</div><div class="stat-label">Pending</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">✅</div>
        <div class="stat-info"><div class="stat-value">${s.completedAppointments}</div><div class="stat-label">Completed</div></div>
      </div>
      <div class="stat-card ">
        <div class="stat-icon blue">💰</div>
        <div class="stat-info"><div class="stat-value">${formatCurrency(s.totalRevenue)}</div><div class="stat-label">Total Revenue</div><div class="stat-change up">↑ This month</div></div>
      </div>`;
  } catch {
    document.getElementById('stats-grid').innerHTML = `<div class="empty-state"><div class="icon">📊</div><p>Stats unavailable</p></div>`;
  }

  // Users table
  try {
    const users = isDemoUser() ? api._mock.users : [];
    const wrap = document.getElementById('users-table-wrap');
    if (!users.length) {
      wrap.innerHTML = `<div class="empty-state"><div class="icon">👥</div><p>No users yet.</p></div>`;
    } else {
      const roleColors = { Patient: 'badge-primary', Doctor: 'badge-success', Admin: 'badge-purple' };
      wrap.innerHTML = `
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><strong>${u.name}</strong></td>
                  <td class="text-muted">${u.email}</td>
                  <td><span class="badge ${roleColors[u.role] || 'badge-gray'}">${u.role}</span></td>
                  <td class="text-muted">${u.createdAt || '—'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
  } catch (err) {
    document.getElementById('users-table-wrap').innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
  }
}

// ─────────────────────────────────────────────────────────────────
//  ADD PRESCRIPTION MODAL (shared)
// ─────────────────────────────────────────────────────────────────
async function openAddRxModal() {
  let patients = [];
  try {
    patients = await api.patients.all();
  } catch(e) {
    toast('Could not load patients from database.', 'error');
  }

  createModal({
    id: 'rx-modal',
    title: '💊 New Prescription',
    bodyHtml: `
      <form id="rx-form">
        <div class="form-group">
          <label class="form-label">Patient Name</label>
          <select name="patientId" class="form-control" required>
            <option value="">Select patient…</option>
            ${patients.map(p => `<option value="${p.patientId}">${p.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Diagnosis</label>
          <input type="text" name="diagnosis" class="form-control" required placeholder="e.g. Fever & Cold" />
        </div>
        <div class="form-group">
          <label class="form-label">Medication Name</label>
          <input type="text" name="medication" class="form-control" required placeholder="e.g. Paracetamol 500mg" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Dosage</label>
            <input type="text" name="dosage" class="form-control" required placeholder="e.g. 1 tablet" />
          </div>
          <div class="form-group">
            <label class="form-label">Frequency</label>
            <select name="frequency" class="form-control" required>
              <option value="">Select…</option>
              <option>Once daily</option>
              <option>Twice daily</option>
              <option>Three times daily</option>
              <option>Every 8 hours</option>
              <option>As needed</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Duration</label>
          <input type="text" name="duration" class="form-control" required placeholder="e.g. 7 days" />
        </div>
        <div class="form-group">
          <label class="form-label">Instructions</label>
          <textarea name="instructions" class="form-control" rows="2" placeholder="Take with food…"></textarea>
        </div>
      </form>`,
    footerHtml: `
      <button class="btn btn-secondary" onclick="document.getElementById('rx-modal').classList.remove('open')">Cancel</button>
      <button class="btn btn-primary" id="rx-submit">💾 Save Prescription</button>`,
  });
  openModal('rx-modal');

  document.getElementById('rx-submit')?.addEventListener('click', async () => {
    const form = document.getElementById('rx-form');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    try {
      await api.prescriptions.create({ medication: form.elements.medication.value, dosage: form.elements.dosage.value, frequency: form.elements.frequency.value, duration: form.elements.duration.value, instructions: form.elements.instructions.value || null });
      toast('Prescription saved! 💊', 'success');
      document.getElementById('rx-modal')?.classList.remove('open');
    } catch (err) {
      toast(err.message || 'Failed to save', 'error');
    }
  });
}

// ─────────────────────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────────────────────
function calcAge(dob) {
  if (!dob) return '—';
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function skeletonCards(n) {
  return Array(n).fill(0).map(() =>
    `<div class="stat-card skeleton-card">
      <div class="stat-icon blue"><div class="spinner"></div></div>
      <div class="stat-info"><div class="stat-value skeleton-text" style="width:60px;height:28px;border-radius:6px;background:var(--gray-200);animation:pulse 1.5s ease infinite"></div><div class="stat-label">Loading…</div></div>
    </div>`
  ).join('');
}
