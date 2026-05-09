// ═══════════════════════════════════════════════════════════════════
//  Appointments module
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast, formatDate, statusBadge, createModal, openModal } from './utils.js';

export async function renderAppointments(container) {
  const user      = auth.getUser();
  const isPatient = user?.role === 'Patient';
  const canManage = user?.role === 'Doctor' || user?.role === 'Admin';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>Appointments</h1>
        <p>Schedule and manage patient consultations</p>
      </div>
      ${user?.role !== 'Doctor' ? `<button class="btn btn-primary" id="book-btn">📅  Book Appointment</button>` : ''}
    </div>
    <div class="filter-bar">
      <input type="search" id="appt-search" class="form-control"
        placeholder="🔍  Search patient or doctor…" style="max-width:280px" />
      <select id="status-filter" class="form-control" style="max-width:180px">
        <option value="">All Statuses</option>
        <option ${user?.role === 'Doctor' ? 'selected' : ''}>Pending</option>
        <option>Confirmed</option>
        <option>Completed</option>
        <option>Cancelled</option>
      </select>
    </div>
    <div class="card">
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Time</th><th>Patient</th><th>Doctor</th>
              <th>Specialization</th><th>Symptoms</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody id="appt-tbody">
            <tr><td colspan="8" class="text-center">
              <div class="spinner" style="margin:20px auto"></div>
            </td></tr>
          </tbody>
        </table>
      </div>
    </div>`;

  let allAppts = [];

  function fmtTime(ts) {
    if (!ts) return '–';
    // ts is a TimeSpan string like "10:00:00"
    const parts = ts.toString().split(':');
    if (parts.length >= 2) {
      const h = parseInt(parts[0]); const m = parts[1];
      return `${h > 12 ? h - 12 : h || 12}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
    }
    return ts;
  }

  const render = (list) => {
    const tbody = document.getElementById('appt-tbody');
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">
        <div class="icon">📅</div>
        <p>${user?.role === 'Doctor' ? 'No pending appointments assigned to you.' : 'No appointments found'}</p>
        ${user?.role !== 'Doctor' ? `<button class="btn btn-primary" id="book-btn2">Book your first appointment</button>` : ''}
      </div></td></tr>`;
      document.getElementById('book-btn2')?.addEventListener('click', openBookModal);
      return;
    }
    tbody.innerHTML = list.map(a => `
      <tr>
        <td class="fw-bold">${formatDate(a.appointmentDate)}</td>
        <td>${fmtTime(a.appointmentTime)}</td>
        <td>${a.patientName}</td>
        <td>Dr. ${a.doctorName}</td>
        <td><span class="badge badge-info">${a.doctorSpecialization}</span></td>
        <td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" class="text-muted">
          ${a.symptoms || '–'}
        </td>
        <td>${statusBadge(a.status)}</td>
        <td>
          <div class="table-actions">
            ${canManage ? `
              <button class="btn btn-sm btn-success" onclick="setApptStatus(${a.appointmentId},'Completed')">✓</button>
              <button class="btn btn-sm btn-secondary" onclick="setApptStatus(${a.appointmentId},'Cancelled')">✗</button>` : ''}
            ${user?.role === 'Admin' ? `
              <button class="btn btn-sm btn-danger" onclick="delAppt(${a.appointmentId})">🗑</button>` : ''}
            ${user?.role === 'Patient' && a.status === 'Pending' ? `
              <a href="payment.html?appointmentId=${a.appointmentId}" class="btn btn-sm btn-primary">💳 Pay ₹1,500</a>` : ''}
          </div>
        </td>
      </tr>`).join('');
  };

  try {
    // For patients, filter by their patientId
    let params = {};
    if (isPatient) {
      try {
        const me = await api.patients.me();
        if (me) params.patientId = me.patientId;
      } catch { /* ignore */ }
    } else if (user?.role === 'Doctor') {
      const allDocs = await api.doctors.all();
      const me = allDocs.find(d => d.userId === user?.userId);
      if (me) params.doctorId = me.doctorId;
    }
    allAppts = await api.appointments.all(params);

    if (user?.role === 'Doctor') {
      const pending = allAppts.filter(a => a.status === 'Pending' || a.status === 'Confirmed');
      render(pending.length ? pending : allAppts);
    } else {
      render(allAppts);
    }
  } catch (err) {
    toast(err.message || 'Failed to load appointments', 'error');
    document.getElementById('appt-tbody').innerHTML =
      `<tr><td colspan="8" class="text-center text-danger">Failed to load. Is the backend running?</td></tr>`;
  }


  const doFilter = () => {
    const q = document.getElementById('appt-search').value.toLowerCase();
    const s = document.getElementById('status-filter').value;
    render(allAppts.filter(a =>
      (!s || a.status === s) &&
      (a.patientName.toLowerCase().includes(q) || a.doctorName.toLowerCase().includes(q))));
  };
  document.getElementById('appt-search').addEventListener('input', doFilter);
  document.getElementById('status-filter').addEventListener('change', doFilter);

  async function openBookModal() {
    let doctors = [], patients = [], myPatient = null;

    try { doctors = await api.doctors.all(); } catch { toast('Could not load doctors', 'error'); return; }

    if (user?.role === 'Admin' || user?.role === 'Doctor') {
      try { patients = await api.patients.all(); } catch { /* ignore */ }
    } else {
      try { myPatient = await api.patients.me(); } catch { /* ignore */ }
    }

    const patientSelect = (user?.role === 'Admin' || user?.role === 'Doctor')
      ? `<div class="form-group">
          <label class="form-label">Patient</label>
          <select name="patientId" class="form-control" required>
            <option value="">Select patient…</option>
            ${patients.map(p => `<option value="${p.patientId}">${p.name}</option>`).join('')}
          </select>
        </div>`
      : `<input type="hidden" name="patientId" value="${myPatient?.patientId || ''}" />`;

    createModal({
      id: 'book-modal',
      title: '📅  Book Appointment',
      bodyHtml: `
        <form id="book-form">
          ${patientSelect}
          <div class="form-group">
            <label class="form-label">Doctor</label>
            <select name="doctorId" class="form-control" required>
              <option value="">Choose a doctor…</option>
              ${doctors.filter(d => d.isAvailable).map(d =>
                `<option value="${d.doctorId}">Dr. ${d.name} – ${d.specialization} (₹${d.consultantFee})</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Date</label>
              <input type="date" name="appointmentDate" class="form-control" required
                min="${new Date().toISOString().split('T')[0]}" />
            </div>
            <div class="form-group">
              <label class="form-label">Time</label>
              <input type="time" name="appointmentTime" class="form-control" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Symptoms</label>
            <textarea name="symptoms" class="form-control" rows="3"
              placeholder="Describe your symptoms…"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Notes (optional)</label>
            <input type="text" name="notes" class="form-control" placeholder="Any additional notes…" />
          </div>
        </form>`,
      footerHtml: `
        <button class="btn btn-secondary"
          onclick="document.getElementById('book-modal').classList.remove('open')">Cancel</button>
        <button class="btn btn-primary" id="book-submit">Book Appointment</button>`,
    });
    openModal('book-modal');

    document.getElementById('book-submit').addEventListener('click', async () => {
      const form = document.getElementById('book-form');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd  = new FormData(form);
      const pid = fd.get('patientId');   // may be a string ID for new patients
      const did = parseInt(fd.get('doctorId'));
      const dt  = fd.get('appointmentDate');
      const tm  = fd.get('appointmentTime');
      if (!pid) { toast('Patient ID missing. Please complete your profile.', 'warning'); return; }

      const btn = document.getElementById('book-submit');
      btn.disabled = true;
      btn.textContent = 'Booking…';

      try {
        const result = await api.appointments.create({
          patientId:       pid,
          doctorId:        did,
          appointmentDate: new Date(dt).toISOString(),
          appointmentTime: tm + ':00',
          symptoms:        fd.get('symptoms') || null,
          notes:           fd.get('notes')    || null,
        });

        // Re-fetch all appointments to update the table from backend
        let refreshParams = {};
        if (isPatient && pid) refreshParams.patientId = pid;
        else if (user?.role === 'Doctor') refreshParams.doctorId = did;
        allAppts = await api.appointments.all(refreshParams);

        toast('Appointment booked! 🎉', 'success');
        document.getElementById('book-modal').classList.remove('open');
        render(allAppts);
      } catch (err) {
        toast(err.message || 'Booking failed', 'error');
      }
      btn.disabled = false;
      btn.textContent = 'Book Appointment';
    });
  }


  const bookBtn = document.getElementById('book-btn');
  if (bookBtn) {
    bookBtn.addEventListener('click', openBookModal);
  }

  window.setApptStatus = async (id, status) => {
    try {
      await api.appointments.update(id, { status });
      toast(`Status → ${status}`, 'success');
      // Reload with same doctor filter
      let refreshParams = {};
      if (user?.role === 'Doctor') {
        try {
          const allDocs = await api.doctors.all();
          const me = allDocs.find(d => d.userId == user?.userId);
          if (me) refreshParams.doctorId = me.doctorId;
        } catch (_) {}
      }
      allAppts = await api.appointments.all(refreshParams);
      render(allAppts);
    } catch (err) { toast(err.message, 'error'); }
  };

  window.delAppt = async (id) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await api.appointments.delete(id);
      toast('Deleted', 'success');
      allAppts = allAppts.filter(a => a.appointmentId !== id);
      render(allAppts);
    } catch (err) { toast(err.message, 'error'); }
  };
}
