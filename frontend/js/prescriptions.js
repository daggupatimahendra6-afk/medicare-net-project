// ═══════════════════════════════════════════════════════════════════
//  Prescriptions module – Card layout + medicine pills + empty states
// ═══════════════════════════════════════════════════════════════════
import { api, auth, isDemoUser } from './api.js';
import { toast, createModal, openModal, formatDate } from './utils.js';

export async function renderPrescriptions(container) {
  const user     = auth.getUser();
  const isDoctor = user?.role === 'Doctor';
  const isAdmin  = user?.role === 'Admin';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>💊 Prescriptions</h1>
        <p>Medication orders and dosage information</p>
      </div>
      ${isDoctor ? `<button class="btn btn-primary" id="add-rx-btn">➕ New Prescription</button>` : ''}
    </div>

    ${(isDoctor || isAdmin) ? `
    <div class="filter-bar">
      <label class="form-label" style="margin:0;white-space:nowrap">Patient ID</label>
      <input type="number" id="rx-patient-id" class="form-control" placeholder="Enter patient ID…" style="max-width:200px" />
      <button class="btn btn-primary btn-sm" id="load-rx-btn">🔍 Load</button>
    </div>` : ''}

    <div id="rx-container">
      <div class="loading-overlay"><div class="spinner"></div></div>
    </div>`;

  // ── Render helpers ─────────────────────────────────────────────
  const renderRxCards = (list) => {
    const c = document.getElementById('rx-container');
    if (!list || !list.length) {
      c.innerHTML = `
        <div class="empty-state">
          <div class="icon">💊</div>
          <p>No prescriptions found.</p>
          ${isDoctor ? `<button class="btn btn-primary btn-sm" id="empty-add-rx-btn">➕ Write First Prescription</button>` : ''}
        </div>`;
      document.getElementById('empty-add-rx-btn')?.addEventListener('click', openAddRxModal);
      return;
    }

    const colors = ['rx-blue', 'rx-teal', 'rx-green'];
    c.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px">
        ${list.map((rx, i) => {
          const color    = colors[i % colors.length];
          const initials = (rx.doctorName || 'D').charAt(0).toUpperCase();
          const meds     = rx.medicines || (rx.medication ? [rx.medication] : ['—']);
          return `
            <div class="rx-card ${color}">
              <div class="rx-card-top">
                <div class="rx-doctor-row">
                  <div class="rx-doc-avatar ${color}-avatar">${initials}</div>
                  <div>
                    <div class="rx-doctor-name">Dr. ${rx.doctorName || '—'}</div>
                    <div class="rx-date">📅 ${formatDate(rx.date) || formatDate(rx.createdAt) || '—'}</div>
                  </div>
                </div>
                <span class="rx-date-pill">${i === 0 ? 'Latest' : '—'}</span>
              </div>
              <div class="rx-diagnosis-row">
                <span class="rx-diag-label">DIAGNOSIS</span>
                ${rx.diagnosis || rx.medication || '—'}
              </div>
              <div class="rx-meds-label">MEDICINES PRESCRIBED</div>
              <div class="rx-meds-list">
                ${meds.map(m => `<span class="rx-med-pill">💊 ${m}</span>`).join('')}
              </div>
              ${rx.dosage ? `<div style="margin-top:10px;font-size:12px;color:var(--gray-500)">
                <strong>Dosage:</strong> ${rx.dosage} &nbsp;·&nbsp;
                <strong>Freq:</strong> ${rx.frequency || '—'} &nbsp;·&nbsp;
                <strong>Duration:</strong> ${rx.duration || '—'}
              </div>` : ''}
              ${rx.instructions ? `<div style="margin-top:6px;font-size:12px;color:var(--gray-400);font-style:italic">📋 ${rx.instructions}</div>` : ''}
            </div>`;
        }).join('')}
      </div>`;
  };

  // ── Auto-load for patients ─────────────────────────────────────
  if (user?.role === 'Patient') {
    try {
      const rx = await api.prescriptions.byPatient(1);
      renderRxCards(rx);
    } catch (err) {
      toast(err.message || 'Failed to load prescriptions', 'error');
      document.getElementById('rx-container').innerHTML =
        `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
    }
  } else {
    document.getElementById('rx-container').innerHTML =
      `<div class="empty-state"><div class="icon">💊</div><p>Enter a patient ID above to view prescriptions.</p></div>`;
  }

  // ── Load by Patient ID (Admin/Doctor) ─────────────────────────
  document.getElementById('load-rx-btn')?.addEventListener('click', async () => {
    const pid = document.getElementById('rx-patient-id').value;
    if (!pid) { toast('Enter a patient ID', 'warning'); return; }
    document.getElementById('rx-container').innerHTML = `<div class="loading-overlay"><div class="spinner"></div></div>`;
    try {
      const rx = await api.prescriptions.byPatient(parseInt(pid));
      renderRxCards(rx);
    } catch (err) {
      toast(err.message || 'Failed to load', 'error');
      document.getElementById('rx-container').innerHTML =
        `<div class="empty-state"><div class="icon">⚠️</div><p>${err.message}</p></div>`;
    }
  });

  // ── New Prescription modal ─────────────────────────────────────
  document.getElementById('add-rx-btn')?.addEventListener('click', openAddRxModal);
}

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
          <label class="form-label">Patient</label>
          <select name="patientId" class="form-control" required>
            <option value="">Select patient…</option>
            ${patients.map(p => `<option value="${p.patientId}">${p.name}</option>`).join('')}
            <option value="manual">Enter ID manually</option>
          </select>
        </div>
        <div class="form-group" id="manual-id-wrap" style="display:none">
          <label class="form-label">Appointment ID</label>
          <input type="number" name="appointmentId" class="form-control" placeholder="e.g. 1" />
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
          <label class="form-label">Instructions <span style="color:var(--text-muted);font-weight:400">(optional)</span></label>
          <textarea name="instructions" class="form-control" rows="2" placeholder="Take with food after meals…"></textarea>
        </div>
      </form>`,
    footerHtml: `
      <button class="btn btn-secondary" onclick="document.getElementById('rx-modal').classList.remove('open')">Cancel</button>
      <button class="btn btn-primary" id="rx-submit">💾 Save Prescription</button>`,
  });
  openModal('rx-modal');

  // Show manual ID field if "Enter ID manually" selected
  document.querySelector('[name="patientId"]')?.addEventListener('change', (e) => {
    document.getElementById('manual-id-wrap').style.display = e.target.value === 'manual' ? 'block' : 'none';
  });

  document.getElementById('rx-submit')?.addEventListener('click', async () => {
    const form = document.getElementById('rx-form');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const fd = new FormData(form);
    try {
      await api.prescriptions.create({
        appointmentId: parseInt(fd.get('appointmentId')) || 1,
        medication:    fd.get('medication'),
        dosage:        fd.get('dosage'),
        frequency:     fd.get('frequency'),
        duration:      fd.get('duration'),
        instructions:  fd.get('instructions') || null,
      });
      toast('Prescription saved! 💊', 'success');
      document.getElementById('rx-modal')?.classList.remove('open');
    } catch (err) {
      toast(err.message || 'Failed to save', 'error');
    }
  });
}
