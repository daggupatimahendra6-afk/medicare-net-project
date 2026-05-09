// ═══════════════════════════════════════════════════════════════════
//  Admin Panel  –  Full CRUD Dashboard
//  Manages: Patients, Doctors, Appointments, Payments, Medical Records, Prescriptions
// ═══════════════════════════════════════════════════════════════════
import { api } from './api.js';
import { toast } from './utils.js';

// ── Active section tracker ────────────────────────────────────────
let activeSection = 'patients';

export function renderAdmin(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>⚙️ Admin Panel</h1>
        <p>Full CRUD management for all entities in the system.</p>
      </div>
    </div>

    <!-- Section Tabs -->
    <div class="admin-tabs" id="admin-tabs">
      <button class="admin-tab active" data-section="patients">🧑‍🤝‍🧑 Patients</button>
      <button class="admin-tab" data-section="doctors">👨‍⚕️ Doctors</button>
      <button class="admin-tab" data-section="appointments">📅 Appointments</button>
      <button class="admin-tab" data-section="payments">💳 Payments</button>
      <button class="admin-tab" data-section="records">📄 Medical Records</button>
      <button class="admin-tab" data-section="prescriptions">💊 Prescriptions</button>
    </div>

    <!-- Dynamic Table Section -->
    <div class="admin-section-box" id="admin-section-box">
      <div class="loading-spinner">Loading…</div>
    </div>

    <!-- Modal Overlay -->
    <div class="admin-modal-overlay" id="admin-modal-overlay" style="display:none">
      <div class="admin-modal" id="admin-modal">
        <div class="admin-modal-header">
          <h3 id="admin-modal-title">Edit Record</h3>
          <button class="admin-modal-close" id="admin-modal-close">✕</button>
        </div>
        <div class="admin-modal-body" id="admin-modal-body"></div>
        <div class="admin-modal-footer">
          <button class="btn btn-secondary btn-sm" id="admin-modal-cancel">Cancel</button>
          <button class="btn btn-primary btn-sm" id="admin-modal-save">Save Changes</button>
        </div>
      </div>
    </div>`;

  // Tab switching
  document.getElementById('admin-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.admin-tab');
    if (!btn) return;
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    activeSection = btn.dataset.section;
    loadSection(activeSection);
  });

  // Modal close
  document.getElementById('admin-modal-close').addEventListener('click', closeModal);
  document.getElementById('admin-modal-cancel').addEventListener('click', closeModal);
  document.getElementById('admin-modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('admin-modal-overlay')) closeModal();
  });

  loadSection(activeSection);
}

// ══════════════════════════════════════════════════════════════════
//  Section Loaders
// ══════════════════════════════════════════════════════════════════
async function loadSection(section) {
  const box = document.getElementById('admin-section-box');
  box.innerHTML = '<div class="loading-spinner">Loading…</div>';
  try {
    switch (section) {
      case 'patients':      await loadPatients(box);      break;
      case 'doctors':       await loadDoctors(box);       break;
      case 'appointments':  await loadAppointments(box);  break;
      case 'payments':      await loadPayments(box);      break;
      case 'records':       await loadRecords(box);       break;
      case 'prescriptions': await loadPrescriptions(box); break;
    }
  } catch (err) {
    box.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><div>${err.message}</div></div>`;
  }
}

// ── Patients ──────────────────────────────────────────────────────
async function loadPatients(box) {
  const data = await api.patients.getAll();
  renderTable(box, {
    title: '🧑‍🤝‍🧑 Patients',
    addLabel: '+ Add Patient',
    headers: ['ID', 'Name', 'Date of Birth', 'Blood Group', 'Contact', 'Medical History', 'Actions'],
    rows: data.map(p => ({
      id: p.patientId,
      cells: [
        `#${p.patientId}`,
        `<strong>${p.name}</strong>`,
        p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString('en-IN') : '—',
        `<span class="badge badge-blue">${p.bloodGroup || '—'}</span>`,
        p.contactNo || '—',
        p.medicalHistory || '—',
      ]
    })),
    onAdd:    () => openPatientForm(),
    onEdit:   (id) => openPatientForm(data.find(p => p.patientId === id)),
    onDelete: async (id) => { if (confirm('Delete this patient?')) { await api.patients.delete(id); toast('Patient deleted', 'success'); await loadSection('patients'); } }
  });
}

// ── Doctors ───────────────────────────────────────────────────────
async function loadDoctors(box) {
  const data = await api.doctors.getAll();
  renderTable(box, {
    title: '👨‍⚕️ Doctors',
    addLabel: '+ Add Doctor',
    headers: ['ID', 'Name', 'Specialization', 'Qualification', 'Experience', 'Fee', 'Available', 'Actions'],
    rows: data.map(d => ({
      id: d.doctorId,
      cells: [
        `#${d.doctorId}`,
        `<strong>Dr. ${d.name}</strong>`,
        d.specialization,
        d.qualification || '—',
        `${d.experienceYears} yrs`,
        `₹${d.consultantFee}`,
        d.isAvailable
          ? '<span class="badge badge-green">Available</span>'
          : '<span class="badge badge-red">Unavailable</span>',
      ]
    })),
    onAdd:    () => openDoctorForm(),
    onEdit:   (id) => openDoctorForm(data.find(d => d.doctorId === id)),
    onDelete: async (id) => { if (confirm('Delete this doctor?')) { await api.doctors.delete(id); toast('Doctor deleted', 'success'); await loadSection('doctors'); } }
  });
}

// ── Appointments ──────────────────────────────────────────────────
async function loadAppointments(box) {
  const data = await api.appointments.getAll();
  renderTable(box, {
    title: '📅 Appointments',
    addLabel: '+ Add Appointment',
    headers: ['ID', 'Patient', 'Doctor', 'Date', 'Time', 'Status', 'Symptoms', 'Actions'],
    rows: data.map(a => ({
      id: a.appointmentId,
      cells: [
        `#${a.appointmentId}`,
        a.patientName || a.patientId,
        a.doctorName  || `Dr. #${a.doctorId}`,
        a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString('en-IN') : '—',
        a.appointmentTime || '—',
        statusBadge(a.status),
        a.symptoms || '—',
      ]
    })),
    onAdd:    () => openAppointmentForm(),
    onEdit:   (id) => openAppointmentForm(data.find(a => a.appointmentId === id)),
    onDelete: async (id) => { if (confirm('Delete this appointment?')) { await api.appointments.delete(id); toast('Appointment deleted', 'success'); await loadSection('appointments'); } }
  });
}

// ── Payments ──────────────────────────────────────────────────────
async function loadPayments(box) {
  const data = await api.payments.getAll();
  renderTable(box, {
    title: '💳 Payments',
    addLabel: '+ Add Payment',
    headers: ['ID', 'Appointment', 'Patient', 'Amount', 'Method', 'Status', 'Transaction ID', 'Date', 'Actions'],
    rows: data.map(p => ({
      id: p.paymentId,
      cells: [
        `#${p.paymentId}`,
        `Appt #${p.appointmentId}`,
        p.patientName || `Patient #${p.patientId}`,
        `<strong>₹${p.amount}</strong>`,
        p.method,
        paymentStatusBadge(p.status),
        p.transactionId || '—',
        p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('en-IN') : 'Pending',
      ]
    })),
    onAdd:    () => openPaymentForm(),
    onEdit:   (id) => openPaymentForm(data.find(p => p.paymentId === id)),
    onDelete: async (id) => { if (confirm('Delete this payment?')) { await api.payments.delete(id); toast('Payment deleted', 'success'); await loadSection('payments'); } }
  });
}

// ── Medical Records ───────────────────────────────────────────────
async function loadRecords(box) {
  const data = await api.medicalRecords.getAll();
  renderTable(box, {
    title: '📄 Medical Records',
    addLabel: '+ Add Record',
    headers: ['ID', 'Patient', 'Doctor', 'Date', 'Diagnosis', 'Treatment', 'Actions'],
    rows: data.map(r => ({
      id: r.recordId,
      cells: [
        `#${r.recordId}`,
        r.patientName || `Patient #${r.patientId}`,
        r.doctorName  || `Dr. #${r.doctorId}`,
        r.recordDate ? new Date(r.recordDate).toLocaleDateString('en-IN') : '—',
        r.diagnosis   || '—',
        r.treatment   ? r.treatment.slice(0, 60) + (r.treatment.length > 60 ? '…' : '') : '—',
      ]
    })),
    onAdd:    () => openRecordForm(),
    onEdit:   (id) => openRecordForm(data.find(r => r.recordId === id)),
    onDelete: async (id) => { if (confirm('Delete this record?')) { await api.medicalRecords.delete(id); toast('Record deleted', 'success'); await loadSection('records'); } }
  });
}

// ── Prescriptions ─────────────────────────────────────────────────
async function loadPrescriptions(box) {
  const data = await api.prescriptions.getAll();
  renderTable(box, {
    title: '💊 Prescriptions',
    addLabel: '+ Add Prescription',
    headers: ['ID', 'Appointment', 'Medication', 'Dosage', 'Frequency', 'Duration', 'Actions'],
    rows: data.map(p => ({
      id: p.prescriptionId,
      cells: [
        `#${p.prescriptionId}`,
        `Appt #${p.appointmentId}`,
        `<strong>${p.medication}</strong>`,
        p.dosage    || '—',
        p.frequency || '—',
        p.duration  || '—',
      ]
    })),
    onAdd:    () => openPrescriptionForm(),
    onEdit:   (id) => openPrescriptionForm(data.find(p => p.prescriptionId === id)),
    onDelete: async (id) => { if (confirm('Delete this prescription?')) { await api.prescriptions.delete(id); toast('Prescription deleted', 'success'); await loadSection('prescriptions'); } }
  });
}

// ══════════════════════════════════════════════════════════════════
//  Generic Table Renderer
// ══════════════════════════════════════════════════════════════════
function renderTable(box, { title, addLabel, headers, rows, onAdd, onEdit, onDelete }) {
  box.innerHTML = `
    <div class="admin-table-header">
      <div>
        <h3 class="admin-table-title">${title}</h3>
        <span class="admin-record-count">${rows.length} record${rows.length !== 1 ? 's' : ''}</span>
      </div>
      <button class="btn btn-primary btn-sm" id="admin-add-btn">${addLabel}</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table admin-data-table">
        <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.length === 0
            ? `<tr><td colspan="${headers.length}" class="empty-cell">No records found.</td></tr>`
            : rows.map(r => `
              <tr>
                ${r.cells.map(c => `<td>${c}</td>`).join('')}
                <td>
                  <div class="admin-action-btns">
                    <button class="btn-icon-edit"  data-id="${r.id}" title="Edit">✏️</button>
                    <button class="btn-icon-delete" data-id="${r.id}" title="Delete">🗑️</button>
                  </div>
                </td>
              </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  document.getElementById('admin-add-btn').addEventListener('click', onAdd);
  box.querySelectorAll('.btn-icon-edit').forEach(btn =>
    btn.addEventListener('click', () => onEdit(+btn.dataset.id)));
  box.querySelectorAll('.btn-icon-delete').forEach(btn =>
    btn.addEventListener('click', () => onDelete(+btn.dataset.id)));
}

// ══════════════════════════════════════════════════════════════════
//  Modal Forms
// ══════════════════════════════════════════════════════════════════
function openModal(title, bodyHtml, onSave) {
  document.getElementById('admin-modal-title').textContent = title;
  document.getElementById('admin-modal-body').innerHTML = bodyHtml;
  document.getElementById('admin-modal-save').onclick = onSave;
  document.getElementById('admin-modal-overlay').style.display = 'flex';
}
function closeModal() {
  document.getElementById('admin-modal-overlay').style.display = 'none';
}
function fv(id) { return document.getElementById(id)?.value?.trim() || ''; }

// ── Patient Form ──────────────────────────────────────────────────
function openPatientForm(p = null) {
  const isEdit = !!p;
  openModal(isEdit ? '✏️ Edit Patient' : '➕ Add Patient', `
    <div class="form-grid-2">
      <div class="form-group"><label>Full Name *</label><input class="form-control" id="pf-name" value="${p?.name || ''}" required /></div>
      <div class="form-group"><label>Date of Birth</label><input class="form-control" id="pf-dob" type="date" value="${p?.dateOfBirth ? p.dateOfBirth.split('T')[0] : ''}" /></div>
      <div class="form-group"><label>Blood Group</label>
        <select class="form-control" id="pf-blood">
          ${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => `<option ${p?.bloodGroup===b?'selected':''}>${b}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Contact No</label><input class="form-control" id="pf-contact" value="${p?.contactNo || ''}" /></div>
      <div class="form-group" style="grid-column:1/-1"><label>Medical History</label><textarea class="form-control" id="pf-history" rows="3">${p?.medicalHistory || ''}</textarea></div>
    </div>`, async () => {
    const payload = { name: fv('pf-name'), dateOfBirth: fv('pf-dob') || null, bloodGroup: fv('pf-blood'), contactNo: fv('pf-contact'), medicalHistory: fv('pf-history') };
    try {
      if (isEdit) await api.patients.update(p.patientId, payload);
      else        await api.patients.create(payload);
      toast(isEdit ? 'Patient updated ✅' : 'Patient added ✅', 'success');
      closeModal(); loadSection('patients');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Doctor Form ───────────────────────────────────────────────────
function openDoctorForm(d = null) {
  const isEdit = !!d;
  openModal(isEdit ? '✏️ Edit Doctor' : '➕ Add Doctor', `
    <div class="form-grid-2">
      <div class="form-group"><label>Full Name *</label><input class="form-control" id="df-name" value="${d?.name || ''}" required /></div>
      <div class="form-group"><label>Specialization</label><input class="form-control" id="df-spec" value="${d?.specialization || ''}" /></div>
      <div class="form-group"><label>Qualification</label><input class="form-control" id="df-qual" value="${d?.qualification || ''}" /></div>
      <div class="form-group"><label>Experience (years)</label><input class="form-control" id="df-exp" type="number" value="${d?.experienceYears || 0}" min="0" /></div>
      <div class="form-group"><label>Consultant Fee (₹)</label><input class="form-control" id="df-fee" type="number" value="${d?.consultantFee || 0}" min="0" /></div>
      <div class="form-group"><label>Available</label>
        <select class="form-control" id="df-avail">
          <option value="true"  ${d?.isAvailable !== false ? 'selected' : ''}>Yes</option>
          <option value="false" ${d?.isAvailable === false  ? 'selected' : ''}>No</option>
        </select>
      </div>
      <div class="form-group" style="grid-column:1/-1"><label>Bio</label><textarea class="form-control" id="df-bio" rows="3">${d?.bio || ''}</textarea></div>
    </div>`, async () => {
    const payload = { name: fv('df-name'), specialization: fv('df-spec'), qualification: fv('df-qual'), experienceYears: +fv('df-exp'), consultantFee: +fv('df-fee'), isAvailable: fv('df-avail') === 'true', bio: fv('df-bio') };
    try {
      if (isEdit) await api.doctors.update(d.doctorId, payload);
      else        await api.doctors.create(payload);
      toast(isEdit ? 'Doctor updated ✅' : 'Doctor added ✅', 'success');
      closeModal(); loadSection('doctors');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Appointment Form ──────────────────────────────────────────────
function openAppointmentForm(a = null) {
  const isEdit = !!a;
  openModal(isEdit ? '✏️ Edit Appointment' : '➕ Add Appointment', `
    <div class="form-grid-2">
      <div class="form-group"><label>Patient ID *</label><input class="form-control" id="af-patient" type="number" value="${a?.patientId || ''}" /></div>
      <div class="form-group"><label>Doctor ID *</label><input class="form-control" id="af-doctor" type="number" value="${a?.doctorId || ''}" /></div>
      <div class="form-group"><label>Date *</label><input class="form-control" id="af-date" type="date" value="${a?.appointmentDate ? a.appointmentDate.split('T')[0] : ''}" /></div>
      <div class="form-group"><label>Time</label><input class="form-control" id="af-time" type="time" value="${a?.appointmentTime?.slice(0,5) || ''}" /></div>
      <div class="form-group"><label>Status</label>
        <select class="form-control" id="af-status">
          ${['Pending','Confirmed','Completed','Cancelled'].map(s => `<option ${a?.status===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Symptoms</label><input class="form-control" id="af-symptoms" value="${a?.symptoms || ''}" /></div>
      <div class="form-group" style="grid-column:1/-1"><label>Notes</label><textarea class="form-control" id="af-notes" rows="2">${a?.notes || ''}</textarea></div>
    </div>`, async () => {
    const payload = { patientId: +fv('af-patient'), doctorId: +fv('af-doctor'), appointmentDate: fv('af-date'), appointmentTime: fv('af-time') || '00:00:00', status: fv('af-status'), symptoms: fv('af-symptoms'), notes: fv('af-notes') };
    try {
      if (isEdit) await api.appointments.update(a.appointmentId, payload);
      else        await api.appointments.create(payload);
      toast(isEdit ? 'Appointment updated ✅' : 'Appointment added ✅', 'success');
      closeModal(); loadSection('appointments');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Payment Form ──────────────────────────────────────────────────
function openPaymentForm(p = null) {
  const isEdit = !!p;
  openModal(isEdit ? '✏️ Edit Payment' : '➕ Add Payment', `
    <div class="form-grid-2">
      <div class="form-group"><label>Appointment ID *</label><input class="form-control" id="pymf-appt" type="number" value="${p?.appointmentId || ''}" /></div>
      <div class="form-group"><label>Patient ID *</label><input class="form-control" id="pymf-patient" type="number" value="${p?.patientId || ''}" /></div>
      <div class="form-group"><label>Amount (₹) *</label><input class="form-control" id="pymf-amount" type="number" value="${p?.amount || ''}" step="0.01" /></div>
      <div class="form-group"><label>Method</label>
        <select class="form-control" id="pymf-method">
          ${['Cash','Card','UPI','Net Banking','Insurance'].map(m => `<option ${p?.method===m?'selected':''}>${m}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Status</label>
        <select class="form-control" id="pymf-status">
          ${['Pending','Completed','Failed','Refunded'].map(s => `<option ${p?.status===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Transaction ID</label><input class="form-control" id="pymf-txn" value="${p?.transactionId || ''}" /></div>
      <div class="form-group"><label>Payment Date</label><input class="form-control" id="pymf-date" type="date" value="${p?.paymentDate ? p.paymentDate.split('T')[0] : ''}" /></div>
    </div>`, async () => {
    const payload = { appointmentId: +fv('pymf-appt'), patientId: +fv('pymf-patient'), amount: +fv('pymf-amount'), method: fv('pymf-method'), status: fv('pymf-status'), transactionId: fv('pymf-txn') || null, paymentDate: fv('pymf-date') || null };
    try {
      if (isEdit) await api.payments.update(p.paymentId, payload);
      else        await api.payments.create(payload);
      toast(isEdit ? 'Payment updated ✅' : 'Payment added ✅', 'success');
      closeModal(); loadSection('payments');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Medical Record Form ───────────────────────────────────────────
function openRecordForm(r = null) {
  const isEdit = !!r;
  openModal(isEdit ? '✏️ Edit Record' : '➕ Add Medical Record', `
    <div class="form-grid-2">
      <div class="form-group"><label>Patient ID *</label><input class="form-control" id="rf-patient" type="number" value="${r?.patientId || ''}" /></div>
      <div class="form-group"><label>Doctor ID *</label><input class="form-control" id="rf-doctor" type="number" value="${r?.doctorId || ''}" /></div>
      <div class="form-group"><label>Appointment ID (optional)</label><input class="form-control" id="rf-appt" type="number" value="${r?.appointmentId || ''}" /></div>
      <div class="form-group"><label>Record Date</label><input class="form-control" id="rf-date" type="date" value="${r?.recordDate ? r.recordDate.split('T')[0] : new Date().toISOString().split('T')[0]}" /></div>
      <div class="form-group" style="grid-column:1/-1"><label>Diagnosis</label><input class="form-control" id="rf-diag" value="${r?.diagnosis || ''}" /></div>
      <div class="form-group" style="grid-column:1/-1"><label>Treatment</label><textarea class="form-control" id="rf-treat" rows="3">${r?.treatment || ''}</textarea></div>
      <div class="form-group" style="grid-column:1/-1"><label>Lab Results</label><textarea class="form-control" id="rf-lab" rows="3">${r?.labResults || ''}</textarea></div>
    </div>`, async () => {
    const payload = { patientId: +fv('rf-patient'), doctorId: +fv('rf-doctor'), appointmentId: fv('rf-appt') ? +fv('rf-appt') : null, recordDate: fv('rf-date'), diagnosis: fv('rf-diag'), treatment: fv('rf-treat'), labResults: fv('rf-lab') };
    try {
      if (isEdit) await api.medicalRecords.update(r.recordId, payload);
      else        await api.medicalRecords.create(payload);
      toast(isEdit ? 'Record updated ✅' : 'Record added ✅', 'success');
      closeModal(); loadSection('records');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Prescription Form ─────────────────────────────────────────────
function openPrescriptionForm(p = null) {
  const isEdit = !!p;
  openModal(isEdit ? '✏️ Edit Prescription' : '➕ Add Prescription', `
    <div class="form-grid-2">
      <div class="form-group"><label>Appointment ID *</label><input class="form-control" id="prxf-appt" type="number" value="${p?.appointmentId || ''}" /></div>
      <div class="form-group"><label>Medication *</label><input class="form-control" id="prxf-med" value="${p?.medication || ''}" /></div>
      <div class="form-group"><label>Dosage</label><input class="form-control" id="prxf-dose" value="${p?.dosage || ''}" /></div>
      <div class="form-group"><label>Frequency</label><input class="form-control" id="prxf-freq" value="${p?.frequency || ''}" /></div>
      <div class="form-group"><label>Duration</label><input class="form-control" id="prxf-dur" value="${p?.duration || ''}" /></div>
      <div class="form-group" style="grid-column:1/-1"><label>Instructions</label><textarea class="form-control" id="prxf-instr" rows="3">${p?.instructions || ''}</textarea></div>
    </div>`, async () => {
    const payload = { appointmentId: +fv('prxf-appt'), medication: fv('prxf-med'), dosage: fv('prxf-dose'), frequency: fv('prxf-freq'), duration: fv('prxf-dur'), instructions: fv('prxf-instr') };
    try {
      if (isEdit) await api.prescriptions.update(p.prescriptionId, payload);
      else        await api.prescriptions.create(payload);
      toast(isEdit ? 'Prescription updated ✅' : 'Prescription added ✅', 'success');
      closeModal(); loadSection('prescriptions');
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ── Badge helpers ─────────────────────────────────────────────────
function statusBadge(status) {
  const map = { Completed: 'badge-green', Confirmed: 'badge-blue', Pending: 'badge-yellow', Cancelled: 'badge-red' };
  return `<span class="badge ${map[status] || 'badge-gray'}">${status || '—'}</span>`;
}
function paymentStatusBadge(status) {
  const map = { Completed: 'badge-green', Pending: 'badge-yellow', Failed: 'badge-red', Refunded: 'badge-purple' };
  return `<span class="badge ${map[status] || 'badge-gray'}">${status || '—'}</span>`;
}
