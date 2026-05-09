// ═══════════════════════════════════════════════════════════════════
//  Medical Records module
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast, formatDate, createModal, openModal } from './utils.js';

export async function renderMedicalRecords(container) {
  const user = auth.getUser();
  const isDoctor = user?.role === 'Doctor' || user?.role === 'Admin';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>Medical Records</h1>
        <p>Patient diagnoses, treatments and lab results</p>
      </div>
      ${isDoctor ? `<button class="btn btn-primary" id="add-record-btn">➕  Add Record</button>` : ''}
    </div>
    ${isDoctor ? `
    <div class="filter-bar">
      <label class="form-label" style="margin:0;white-space:nowrap">Patient ID</label>
      <input type="number" id="patient-id-input" class="form-control" placeholder="Enter patient ID…" style="max-width:200px" />
      <button class="btn btn-primary btn-sm" id="load-records-btn">Load Records</button>
    </div>` : ''}
    <div id="records-container">
      <div class="empty-state"><div class="icon">📄</div><p>${isDoctor ? 'Enter a patient ID to view records.' : 'Loading your records…'}</p></div>
    </div>`;

  const renderRecords = (records) => {
    const c = document.getElementById('records-container');
    if (!records.length) {
      c.innerHTML = `<div class="empty-state"><div class="icon">📄</div><p>No medical records found</p></div>`;
      return;
    }
    c.innerHTML = `
      <div class="card">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr><th>Date</th><th>Patient</th><th>Doctor</th><th>Diagnosis</th><th>Treatment</th><th>Lab Results</th></tr>
            </thead>
            <tbody>
              ${records.map(r => `
                <tr>
                  <td>${formatDate(r.recordDate)}</td>
                  <td>${r.patientName}</td>
                  <td>Dr. ${r.doctorName}</td>
                  <td>${r.diagnosis || '–'}</td>
                  <td>${r.treatment || '–'}</td>
                  <td>${r.labResults || '–'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  };

  // For patients, auto-load their own records
  if (!isDoctor) {
    try {
      const me = await api.patients.me();
      if (me) {
        const records = await api.medicalRecords.byPatient(me.patientId);
        renderRecords(records);
      }
    } catch (err) { toast(err.message || 'Failed to load records', 'error'); }
  }

  // Doctor: load by patient ID
  document.getElementById('load-records-btn')?.addEventListener('click', async () => {
    const pid = document.getElementById('patient-id-input').value;
    if (!pid) { toast('Enter a patient ID', 'warning'); return; }
    try {
      const records = await api.medicalRecords.byPatient(parseInt(pid));
      renderRecords(records);
    } catch (err) { toast(err.message || 'Failed to load records', 'error'); }
  });

  // Add record modal
  document.getElementById('add-record-btn')?.addEventListener('click', () => {
    createModal({
      id: 'record-modal',
      title: '📄  Add Medical Record',
      bodyHtml: `
        <form id="record-form">
          <div class="form-group">
            <label class="form-label">Patient ID</label>
            <input type="number" name="patientId" class="form-control" required placeholder="Patient ID" />
          </div>
          <div class="form-group">
            <label class="form-label">Appointment ID (optional)</label>
            <input type="number" name="appointmentId" class="form-control" placeholder="Appointment ID" />
          </div>
          <div class="form-group">
            <label class="form-label">Diagnosis</label>
            <textarea name="diagnosis" class="form-control" placeholder="Diagnosis…"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Treatment</label>
            <textarea name="treatment" class="form-control" placeholder="Treatment plan…"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Lab Results</label>
            <textarea name="labResults" class="form-control" placeholder="Lab results…"></textarea>
          </div>
        </form>`,
      footerHtml: `
        <button class="btn btn-secondary" onclick="document.getElementById('record-modal').classList.remove('open')">Cancel</button>
        <button class="btn btn-primary" id="record-submit-btn">Save Record</button>`,
    });
    openModal('record-modal');

    document.getElementById('record-submit-btn').addEventListener('click', async () => {
      const form = document.getElementById('record-form');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd = new FormData(form);
      try {
        await api.medicalRecords.create({
          patientId:     parseInt(fd.get('patientId')),
          appointmentId: fd.get('appointmentId') ? parseInt(fd.get('appointmentId')) : null,
          diagnosis:     fd.get('diagnosis') || null,
          treatment:     fd.get('treatment') || null,
          labResults:    fd.get('labResults') || null,
        });
        toast('Medical record saved!', 'success');
        document.getElementById('record-modal').classList.remove('open');
      } catch (err) { toast(err.message || 'Failed to save', 'error'); }
    });
  });
}
