// ═══════════════════════════════════════════════════════════════════
//  Doctors module  –  Full doctor registration form (Admin only)
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast, formatCurrency, initials, createModal, openModal } from './utils.js';

export async function renderDoctors(container) {
  const user    = auth.getUser();
  const isAdmin = user?.role === 'Admin';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>Doctors</h1>
        <p>Find specialists and book consultations</p>
      </div>
      ${isAdmin ? `<button class="btn btn-primary" id="add-doctor-btn">➕ Add Doctor</button>` : ''}
    </div>
    <div class="filter-bar">
      <input type="search" id="doc-search" class="form-control"
        placeholder="🔍  Search name or specialization…" style="max-width:300px" />
      <select id="spec-filter" class="form-control" style="max-width:220px">
        <option value="">All Specializations</option>
      </select>
    </div>
    <div id="doctors-grid" class="doctor-grid">
      ${[1,2,3,4,5,6].map(() =>
        `<div class="doctor-card"><div class="spinner" style="margin:40px auto"></div></div>`
      ).join('')}
    </div>`;

  let allDoctors = [];

  // ── Render card grid ───────────────────────────────────────────
  const render = (list) => {
    const grid = document.getElementById('doctors-grid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="icon">👨‍⚕️</div><p>No doctors found</p></div>`;
      return;
    }
    grid.innerHTML = list.map(d => `
      <div class="doctor-card" data-id="${d.doctorId}" style="cursor:pointer">
        <div class="doctor-card-top">
          <div class="doctor-avatar">${initials(d.name)}</div>
          <div>
            <div class="doctor-name">${d.name}</div>
            <div class="doctor-spec">${d.specialization}</div>
          </div>
        </div>
        <div class="doctor-meta">
          <div class="doctor-meta-item">🎓 ${d.qualification}</div>
          <div class="doctor-meta-item">⏱ ${d.experienceYears}y exp</div>
        </div>
        <div class="d-flex align-center" style="justify-content:space-between">
          <div class="doctor-fee">${formatCurrency(d.consultantFee)} <span>/ visit</span></div>
          <span class="badge ${d.isAvailable ? 'badge-success' : 'badge-gray'}">${d.isAvailable ? 'Available' : 'Busy'}</span>
        </div>
        ${isAdmin ? `
        <div style="margin-top:.75rem;display:flex;gap:.5rem">
          <button class="btn btn-sm" style="flex:1;background:rgba(99,102,241,.1);color:#6366f1"
            data-view="${d.doctorId}">View</button>
          <button class="btn btn-sm btn-danger"
            data-delete="${d.doctorId}">Delete</button>
        </div>` : ''}
      </div>`).join('');

    // Card click → view
    grid.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); viewDoctor(parseInt(btn.dataset.view)); });
    });
    grid.querySelectorAll('.doctor-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = parseInt(card.dataset.id);
        if (id) viewDoctor(id);
      });
    });
    // Admin delete
    grid.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!confirm('Delete this doctor? This cannot be undone.')) return;
        try {
          await api.doctors.delete(parseInt(btn.dataset.delete));
          toast('Doctor removed', 'success');
          allDoctors = allDoctors.filter(d => d.doctorId !== parseInt(btn.dataset.delete));
          render(allDoctors);
        } catch (err) { toast(err.message || 'Delete failed', 'error'); }
      });
    });
  };

  try {
    allDoctors = await api.doctors.all();
    const specs = [...new Set(allDoctors.map(d => d.specialization))].sort();
    const filter = document.getElementById('spec-filter');
    specs.forEach(s => { const o = document.createElement('option'); o.value = o.textContent = s; filter.appendChild(o); });
    render(allDoctors);
  } catch (err) {
    toast(err.message || 'Failed to load doctors', 'error');
  }

  // ── Filter listeners ───────────────────────────────────────────
  const doFilter = () => {
    const q    = document.getElementById('doc-search').value.toLowerCase();
    const spec = document.getElementById('spec-filter').value;
    render(allDoctors.filter(d =>
      (!spec || d.specialization === spec) &&
      (d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q))));
  };
  document.getElementById('doc-search').addEventListener('input', doFilter);
  document.getElementById('spec-filter').addEventListener('change', doFilter);

  // ── View doctor detail modal ───────────────────────────────────
  async function viewDoctor(id) {
    try {
      const d = await api.doctors.get(id);
      createModal({
        id: 'doctor-view-modal',
        title: `👨‍⚕️ Dr. ${d.name}`,
        bodyHtml: `
          <div style="display:flex;align-items:center;gap:1.2rem;margin-bottom:1.4rem">
            <div style="
              width:64px;height:64px;border-radius:50%;flex-shrink:0;
              background:linear-gradient(135deg,#3b82f6,#6366f1);
              display:flex;align-items:center;justify-content:center;
              color:#fff;font-size:1.4rem;font-weight:700">${initials(d.name)}</div>
            <div>
              <div style="font-size:1.15rem;font-weight:700">Dr. ${d.name}</div>
              <div style="color:var(--text-muted);font-size:.88rem">${d.email || ''}</div>
              <span class="badge badge-primary" style="margin-top:.3rem">${d.specialization}</span>
            </div>
            <span class="badge ${d.isAvailable ? 'badge-success' : 'badge-gray'}" style="margin-left:auto">
              ${d.isAvailable ? '🟢 Available' : '🔴 Busy'}
            </span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:.75rem">
            ${infoTile('🎓 Qualification', d.qualification || '–')}
            ${infoTile('📋 Specialization', d.specialization || '–')}
            ${infoTile('⏱ Experience', (d.experienceYears || 0) + ' years')}
            ${infoTile('💰 Consultation Fee', formatCurrency(d.consultantFee))}
          </div>
          ${d.bio ? `<div style="padding:.85rem;background:var(--bg-secondary);border-radius:.7rem">
            <div style="font-size:.72rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;margin-bottom:.4rem">📝 About</div>
            <p style="margin:0;font-size:.9rem;line-height:1.6">${d.bio}</p>
          </div>` : ''}`,
        footerHtml: `<button class="btn btn-secondary"
          onclick="document.getElementById('doctor-view-modal').classList.remove('open')">Close</button>`,
      });
      openModal('doctor-view-modal');
    } catch { toast('Could not load doctor details', 'error'); }
  }

  // ── Add Doctor modal (Admin only) ─────────────────────────────
  document.getElementById('add-doctor-btn')?.addEventListener('click', () => {
    createModal({
      id: 'add-doctor-modal',
      title: '👨‍⚕️ Register New Doctor',
      wide: true,
      bodyHtml: `
        <form id="add-doctor-form" novalidate>

          <div class="form-section-label">👤 Personal Information</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <input type="text" name="name" class="form-control" required
                placeholder="e.g. Dr. Priya Sharma" />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address <span class="req">*</span></label>
              <input type="email" name="email" class="form-control" required
                placeholder="doctor@hospital.com" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="tel" name="phone" class="form-control"
                placeholder="10-digit mobile" maxlength="15" />
            </div>
            <div class="form-group">
              <label class="form-label">Gender</label>
              <select name="gender" class="form-control">
                <option value="">Select…</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div class="form-section-label" style="margin-top:1.2rem">🎓 Education & Qualifications</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Primary Degree <span class="req">*</span></label>
              <select name="degree" class="form-control" required>
                <option value="">Select degree…</option>
                <option>MBBS</option>
                <option>MD</option>
                <option>MS</option>
                <option>MCh</option>
                <option>DM</option>
                <option>BDS</option>
                <option>MDS</option>
                <option>BAMS</option>
                <option>BHMS</option>
                <option>DNB</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Post-Graduate Degree</label>
              <input type="text" name="pgDegree" class="form-control"
                placeholder="e.g. MD Cardiology, MS Ortho" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Medical College / University <span class="req">*</span></label>
              <input type="text" name="college" class="form-control" required
                placeholder="e.g. AIIMS Delhi" />
            </div>
            <div class="form-group">
              <label class="form-label">Graduation Year <span class="req">*</span></label>
              <input type="number" name="gradYear" class="form-control" required
                min="1970" max="2025" placeholder="e.g. 2010" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Additional Certifications</label>
            <input type="text" name="certifications" class="form-control"
              placeholder="e.g. FACC, FICS, DNB, Fellowship in Endoscopy…" />
          </div>

          <div class="form-section-label" style="margin-top:1.2rem">🏥 Professional Details</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Specialization <span class="req">*</span></label>
              <select name="specialization" class="form-control" required>
                <option value="">Select…</option>
                <option>Cardiology</option>
                <option>Neurology</option>
                <option>Orthopedics</option>
                <option>Pediatrics</option>
                <option>Dermatology</option>
                <option>Gynecology</option>
                <option>Oncology</option>
                <option>Psychiatry</option>
                <option>Radiology</option>
                <option>General Surgery</option>
                <option>General Medicine</option>
                <option>ENT</option>
                <option>Ophthalmology</option>
                <option>Urology</option>
                <option>Nephrology</option>
                <option>Endocrinology</option>
                <option>Pulmonology</option>
                <option>Gastroenterology</option>
                <option>Rheumatology</option>
                <option>Dentistry</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Years of Experience <span class="req">*</span></label>
              <input type="number" name="experienceYears" class="form-control" required
                min="0" max="50" placeholder="e.g. 12" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Medical Registration No. <span class="req">*</span></label>
              <input type="text" name="registrationNo" class="form-control" required
                placeholder="MCI / State council reg. no." />
            </div>
            <div class="form-group">
              <label class="form-label">Consultation Fee (₹) <span class="req">*</span></label>
              <input type="number" name="consultantFee" class="form-control" required
                min="0" placeholder="e.g. 1200" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Department / Ward</label>
              <input type="text" name="department" class="form-control"
                placeholder="e.g. Cardiac ICU, OPD Block A" />
            </div>
            <div class="form-group">
              <label class="form-label">Availability</label>
              <select name="isAvailable" class="form-control">
                <option value="true">✅ Available</option>
                <option value="false">🔴 Not Available</option>
              </select>
            </div>
          </div>

          <div class="form-section-label" style="margin-top:1.2rem">🔐 Account Credentials</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Password <span class="req">*</span></label>
              <input type="password" name="password" class="form-control" required
                placeholder="Min. 8 chars, 1 uppercase, 1 number" minlength="8" />
            </div>
            <div class="form-group">
              <label class="form-label">Confirm Password <span class="req">*</span></label>
              <input type="password" name="confirmPassword" class="form-control" required
                placeholder="Repeat password" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">About / Bio <span style="color:var(--text-muted);font-weight:400">(optional)</span></label>
            <textarea name="bio" class="form-control" rows="3"
              placeholder="Brief professional summary, areas of expertise, achievements…"></textarea>
          </div>

          <div style="font-size:.75rem;color:var(--text-muted);margin-top:.5rem">
            <span class="req">*</span> Required fields
          </div>
        </form>`,
      footerHtml: `
        <button class="btn btn-secondary"
          onclick="document.getElementById('add-doctor-modal').classList.remove('open')">Cancel</button>
        <button class="btn btn-primary" id="save-doctor-btn">✅ Register Doctor</button>`,
    });
    openModal('add-doctor-modal');

    // Inject the required-asterisk style if not already present
    if (!document.getElementById('req-style')) {
      const s = document.createElement('style');
      s.id = 'req-style';
      s.textContent = `
        .req { color:#ef4444; }
        .form-section-label {
          font-size:.7rem; font-weight:700; color:var(--text-muted);
          text-transform:uppercase; letter-spacing:.07em;
          padding:.35rem 0; border-bottom:1px solid var(--border-color);
          margin-bottom:.85rem;
        }`;
      document.head.appendChild(s);
    }

    document.getElementById('save-doctor-btn').addEventListener('click', async () => {
      const form = document.getElementById('add-doctor-form');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd = new FormData(form);

      // Password match check
      if (fd.get('password') !== fd.get('confirmPassword')) {
        toast('Passwords do not match', 'error');
        return;
      }

      const btn = document.getElementById('save-doctor-btn');
      btn.disabled = true;
      btn.textContent = 'Saving…';

      try {
        // 1. Create user account for the doctor
        const userResp = await api.register({
          name:     fd.get('name'),
          email:    fd.get('email'),
          password: fd.get('password'),
          role:     'Doctor',
        });

        // 2. Build qualification string from education fields
        const degree = fd.get('degree');
        const pg     = fd.get('pgDegree');
        const certs  = fd.get('certifications');
        const college = fd.get('college');
        const year   = fd.get('gradYear');
        const qualParts = [degree, pg].filter(Boolean);
        const qualification = qualParts.join(', ') + (college ? ` (${college}, ${year})` : '');

        // 3. Create doctor profile
        await api.doctors.create({
          name:             fd.get('name'),
          specialization:   fd.get('specialization'),
          qualification:    qualification,
          experienceYears:  parseInt(fd.get('experienceYears')) || 0,
          consultantFee:    parseFloat(fd.get('consultantFee')) || 0,
          isAvailable:      fd.get('isAvailable') === 'true',
          bio:              fd.get('bio') || null,
        });

        toast(`Dr. ${fd.get('name')} registered successfully! 🎉`, 'success');
        document.getElementById('add-doctor-modal').classList.remove('open');

        // Refresh doctor list
        allDoctors = await api.doctors.all();
        render(allDoctors);
      } catch (err) {
        toast(err.message || 'Could not register doctor', 'error');
        btn.disabled = false;
        btn.textContent = '✅ Register Doctor';
      }
    });
  });
}

// Utility for view modal info tiles
function infoTile(label, value) {
  return `
    <div style="padding:.75rem;background:var(--bg-secondary);border-radius:.65rem">
      <div style="font-size:.7rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;margin-bottom:.3rem">${label}</div>
      <div style="font-size:.95rem;font-weight:600;color:var(--text-primary)">${value}</div>
    </div>`;
}
