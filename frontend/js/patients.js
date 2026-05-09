// ═══════════════════════════════════════════════════════════════════
//  Patients module
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast, formatDate, initials, createModal, openModal } from './utils.js';

export async function renderPatients(container) {
  const user = auth.getUser();
  const isAdmin = user?.role === 'Admin' || user?.role === 'Doctor';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>Patients</h1>
        <p>Manage patient profiles and medical history</p>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <span class="card-title">Patient Directory</span>
        <input type="search" placeholder="🔍  Search patients…" id="patient-search"
          class="form-control" style="width:220px" />
      </div>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Blood Group</th>
              <th>Contact</th>
              <th>Date of Birth</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="patients-tbody">
            <tr><td colspan="5" class="text-center"><div class="spinner" style="margin:20px auto"></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>`;

  let allPatients = [];

  const render = (list) => {
    const tbody = document.getElementById('patients-tbody');
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="icon">🧑‍🤝‍🧑</div><p>No patients found</p></div></td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(p => `
      <tr>
        <td>
          <div class="d-flex align-center gap-2">
            <div class="avatar sm">${initials(p.name)}</div>
            <div>
              <div class="fw-bold">${p.name}</div>
              <div class="text-muted text-sm">${p.email}</div>
            </div>
          </div>
        </td>
        <td><span class="badge badge-danger">${p.bloodGroup || '–'}</span></td>
        <td>${p.contactNo || '–'}</td>
        <td>${formatDate(p.dateOfBirth)}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-sm btn-outline" onclick="viewPatient(${p.patientId})">View</button>
          </div>
        </td>
      </tr>`).join('');
  };

  try {
    if (isAdmin) {
      allPatients = await api.patients.all();
    } else {
      const p = await api.patients.me();
      allPatients = p ? [p] : [];
    }
    render(allPatients);
  } catch (err) {
    toast(err.message || 'Failed to load patients', 'error');
    document.getElementById('patients-tbody').innerHTML = `<tr><td colspan="5" class="text-center text-danger">Failed to load patients.</td></tr>`;
  }

  document.getElementById('patient-search').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    render(allPatients.filter(p =>
      p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)));
  });

  // View modal
  window.viewPatient = async (id) => {
    try {
      const p = await api.patients.get(id);
      createModal({
        id: 'patient-modal',
        title: `Patient: ${p.name}`,
        bodyHtml: `
          <div class="d-flex align-center gap-2 mb-3">
            <div class="avatar lg">${initials(p.name)}</div>
            <div>
              <div class="fw-bold" style="font-size:17px">${p.name}</div>
              <div class="text-muted">${p.email}</div>
            </div>
          </div>
          <div class="form-row">
            <div><span class="form-label">Blood Group</span><div class="fw-bold">${p.bloodGroup || '–'}</div></div>
            <div><span class="form-label">Contact</span><div>${p.contactNo || '–'}</div></div>
            <div><span class="form-label">Date of Birth</span><div>${formatDate(p.dateOfBirth)}</div></div>
          </div>
          ${p.medicalHistory ? `<div class="mt-3"><span class="form-label">Medical History</span><p>${p.medicalHistory}</p></div>` : ''}`,
      });
      openModal('patient-modal');
    } catch { toast('Could not load patient', 'error'); }
  };
}
