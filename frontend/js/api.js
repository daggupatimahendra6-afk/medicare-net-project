// ═══════════════════════════════════════════════════════════════════
//  Medicare Intelligence – API Client
//  Connects to: http://localhost:5000/api
// ═══════════════════════════════════════════════════════════════════

export const API_BASE = 'http://localhost:5000/api';

// ── Token / session helpers ───────────────────────────────────────
export const auth = {
  getToken:   ()  => localStorage.getItem('hms_token'),
  setToken:   (t) => localStorage.setItem('hms_token', t),
  getUser:    ()  => JSON.parse(localStorage.getItem('hms_user') || 'null'),
  setUser:    (u) => localStorage.setItem('hms_user', JSON.stringify(u)),
  clear:      ()  => { localStorage.removeItem('hms_token'); localStorage.removeItem('hms_user'); },
  isLoggedIn: ()  => !!localStorage.getItem('hms_token'),
};

// ── Demo accounts (try real backend first, fallback to mock) ──────
export const DEMO_ACCOUNTS = {
  'demo@healthapp.com': {
    password: 'demo123',
    offlineToken: 'demo-token-patient-rahul-2026',
    user: { name: 'Rahul Sharma', email: 'demo@healthapp.com', role: 'Patient', userId: 8, isDemo: true },
  },
  'doctor@healthapp.com': {
    password: 'doctor123',
    offlineToken: 'demo-token-doctor-kaveri-2026',
    user: { name: 'Dr. Kaveri Nair', email: 'doctor@healthapp.com', role: 'Doctor', userId: 9, isDemo: true },
  },
  'admin@healthapp.com': {
    password: 'admin123',
    offlineToken: 'demo-token-admin-sanjay-2026',
    user: { name: 'Srushti', email: 'admin@healthapp.com', role: 'Admin', userId: 10, isDemo: true },
  },
};

export function isDemoUser() {
  const token = localStorage.getItem('hms_token') || '';
  // Use offline mock for demo tokens
  // Real JWTs from backend start with "eyJ" — don't intercept those
  return token.startsWith('demo-token-');
}

// ── Rich mock data for demo mode ──────────────────────────────────
const MOCK = {
  dashboard: {
    totalPatients: 128,
    totalDoctors: 24,
    totalAppointments: 342,
    pendingAppointments: 18,
    completedAppointments: 301,
    totalRevenue: 512400,
  },

  patientProfile: {
    patientId: 1,
    name: 'Rahul Sharma',
    dateOfBirth: '1992-04-15T00:00:00Z',
    bloodGroup: 'B+',
    contactNo: '9876543210',
    medicalHistory: 'No known allergies. Mild seasonal asthma.',
    userId: 'demo-p01',
  },

  prescriptions: [
    {
      prescriptionId: 1,
      medication: 'Paracetamol 500mg',
      dosage: '1 tablet',
      frequency: 'Twice daily',
      duration: '5 days',
      instructions: 'Take after meals with warm water.',
      doctorName: 'Mehta',
      diagnosis: 'Fever & Cold',
      date: '2026-02-12T00:00:00Z',
      medicines: ['Paracetamol', 'Cetirizine'],
    },
    {
      prescriptionId: 2,
      medication: 'Ibuprofen 400mg',
      dosage: '1 tablet',
      frequency: 'Three times daily',
      duration: '7 days',
      instructions: 'Do not take on empty stomach.',
      doctorName: 'Singh',
      diagnosis: 'Back Pain',
      date: '2026-01-05T00:00:00Z',
      medicines: ['Ibuprofen', 'Muscle Relaxant'],
    },
    {
      prescriptionId: 3,
      medication: 'Pantoprazole 40mg',
      dosage: '1 tablet',
      frequency: 'Once daily',
      duration: '10 days',
      instructions: 'Take 30 minutes before breakfast.',
      doctorName: 'Patel',
      diagnosis: 'Acidity',
      date: '2025-12-20T00:00:00Z',
      medicines: ['Pantoprazole'],
    },
  ],

  medicineHistory: [
    { name: 'Paracetamol',  duration: '5 days',  purpose: 'Fever',        icon: '🌡️' },
    { name: 'Cetirizine',   duration: '3 days',  purpose: 'Cold & Allergy', icon: '🤧' },
    { name: 'Ibuprofen',    duration: '7 days',  purpose: 'Pain Relief',  icon: '💊' },
    { name: 'Muscle Relaxant', duration: '5 days', purpose: 'Back Pain', icon: '🦴' },
    { name: 'Pantoprazole', duration: '10 days', purpose: 'Acidity',      icon: '🔥' },
  ],

  medicalRecords: [
    {
      recordId: 4,
      patientId: 4,
      patientName: 'Rahul Sharma',
      doctorName: 'Kaveri Nair',
      recordDate: '2025-12-20T00:00:00Z',
      diagnosis: 'Gastroesophageal Reflux Disease (GERD)',
      treatment: 'Pantoprazole 40mg before breakfast. Avoid spicy food, caffeine, late meals. Elevate head of bed.',
      labResults: 'Endoscopy: mild esophageal erythema. H. pylori: negative. Biopsy: no dysplasia.',
    },
    {
      recordId: 1,
      patientId: 1,
      patientName: 'Mahendra Patel',
      doctorName: 'Rajesh Kumar',
      recordDate: '2024-06-10T00:00:00Z',
      diagnosis: 'Hypertensive Heart Disease',
      treatment: 'Amlodipine 5mg once daily. Reduce sodium intake. Regular 30-min walks.',
      labResults: 'ECG: Normal sinus rhythm. BP: 150/90 mmHg. Lipid panel: LDL 140 mg/dL.',
    },
  ],

  patients: [
    { patientId: 1, name: 'Rahul Sharma',   bloodGroup: 'B+', contactNo: '9876543210', dateOfBirth: '1992-04-15T00:00:00Z', medicalHistory: 'Mild asthma' },
    { patientId: 2, name: 'Sunita Rao',     bloodGroup: 'O+', contactNo: '9123456789', dateOfBirth: '1985-08-22T00:00:00Z', medicalHistory: 'Diabetes Type 2' },
    { patientId: 3, name: 'Ravi Desai',     bloodGroup: 'A+', contactNo: '9988776655', dateOfBirth: '1978-03-10T00:00:00Z', medicalHistory: 'Asthma' },
    { patientId: 4, name: 'Meera Joshi',    bloodGroup: 'AB+', contactNo: '9765432100', dateOfBirth: '1995-11-30T00:00:00Z', medicalHistory: 'None' },
    { patientId: 5, name: 'Arjun Mehta',    bloodGroup: 'O-', contactNo: '9654321000', dateOfBirth: '1989-07-04T00:00:00Z', medicalHistory: 'Hypertension' },
  ],

  doctorConsultations: [
    { patientName: 'Rahul Sharma',  date: '2026-02-12', diagnosis: 'Fever & Cold',    status: 'Completed', medicines: ['Paracetamol', 'Cetirizine'] },
    { patientName: 'Sunita Rao',    date: '2026-02-10', diagnosis: 'Hypertension',     status: 'Completed', medicines: ['Amlodipine'] },
    { patientName: 'Ravi Desai',    date: '2026-02-08', diagnosis: 'Respiratory issue', status: 'Completed', medicines: ['Salbutamol', 'Montelukast'] },
    { patientName: 'Meera Joshi',   date: '2026-02-05', diagnosis: 'Migraine',         status: 'Completed', medicines: ['Sumatriptan'] },
    { patientName: 'Arjun Mehta',   date: '2026-01-28', diagnosis: 'Back Pain',        status: 'Completed', medicines: ['Ibuprofen', 'Muscle Relaxant'] },
  ],

  doctors: [
    { doctorId: 1, userId: 51, name: 'Dr. Rajesh Kumar', specialization: 'Cardiology',   qualification: 'MD Cardiology',    experienceYears: 15, consultantFee: 1500, isAvailable: true, bio: 'Expert in cardiac interventions.' },
    { doctorId: 2, userId: 52, name: 'Dr. Priya Sharma', specialization: 'Neurology',    qualification: 'MD Neurology',     experienceYears: 10, consultantFee: 1200, isAvailable: true, bio: 'Specialist in neurological disorders.' },
    { doctorId: 3, userId: 53, name: 'Dr. Anil Mehta',   specialization: 'Orthopedics',  qualification: 'MS Orthopedics',   experienceYears: 12, consultantFee: 1000, isAvailable: true, bio: 'Expert in bone and joint surgery.' },
    { doctorId: 4, userId: 54, name: 'Dr. Kavita Singh',  specialization: 'Dermatology',  qualification: 'MD Dermatology',   experienceYears: 8,  consultantFee: 800,  isAvailable: true, bio: 'Skin care and cosmetic specialist.' },
    { doctorId: 5, userId: 9,  name: 'Dr. Kaveri Nair',   specialization: 'General Medicine', qualification: 'MBBS, MD',    experienceYears: 9,  consultantFee: 700,  isAvailable: true, bio: 'Primary care and general medicine.' },
  ],

  appointments: [
    { appointmentId: 1, patientName: 'Rahul Sharma',  doctorName: 'Dr. Kaveri Nair', appointmentDate: '2026-03-30', appointmentTime: '10:00', status: 'Pending',   symptoms: 'Cough & Cold' },
    { appointmentId: 2, patientName: 'Sunita Rao',    doctorName: 'Dr. Kaveri Nair', appointmentDate: '2026-03-30', appointmentTime: '11:30', status: 'Confirmed', symptoms: 'Headache' },
    { appointmentId: 3, patientName: 'Meera Joshi',   doctorName: 'Dr. Kaveri Nair', appointmentDate: '2026-03-31', appointmentTime: '09:00', status: 'Pending',   symptoms: 'Fatigue' },
  ],

  users: [
    { userId: 'u1', name: 'Rahul Sharma',    email: 'demo@healthapp.com',   role: 'Patient', createdAt: '2026-01-10' },
    { userId: 'u2', name: 'Dr. Kaveri Nair', email: 'doctor@healthapp.com', role: 'Doctor',  createdAt: '2026-01-05' },
    { userId: 'u3', name: 'Srushti',    email: 'admin@healthapp.com',  role: 'Admin',   createdAt: '2025-12-01' },
    { userId: 'u4', name: 'Sunita Rao',      email: 'sunita@email.com',     role: 'Patient', createdAt: '2026-02-01' },
    { userId: 'u5', name: 'Ravi Desai',      email: 'ravi@email.com',       role: 'Patient', createdAt: '2026-02-15' },
  ],
};

// Demo API interceptor — returns MOCK data when user is demo
function demoFallback(key, ...args) {
  switch (key) {
    case 'dashboard':       return MOCK.dashboard;
    case 'patientProfile':  return MOCK.patientProfile;
    case 'prescriptions':   return MOCK.prescriptions;
    case 'medicineHistory': return MOCK.medicineHistory;
    case 'medicalRecords':  return MOCK.medicalRecords.filter(r => r.patientId === (args[0] || 4));
    case 'patients':        return MOCK.patients;
    case 'doctors':         return MOCK.doctors;
    case 'appointments':    return MOCK.appointments;
    case 'consultations':   return MOCK.doctorConsultations;
    case 'users':           return MOCK.users;
    default:                return [];
  }
}

// ── Core fetch wrapper ────────────────────────────────────────────
async function request(path, options = {}) {
  const token   = auth.getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error('Cannot connect to server. Make sure the backend is running on port 5000.');
  }

  if (res.status === 401) {
    auth.clear();
    window.location.href = '/login';
    return;
  }

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) throw new Error(data?.error || data?.title || `HTTP ${res.status}`);
  return data;
}

const get   = (path)       => request(path, { method: 'GET' });
const post  = (path, body) => request(path, { method: 'POST',   body: JSON.stringify(body) });
const put   = (path, body) => request(path, { method: 'PUT',    body: JSON.stringify(body) });
const patch = (path, body) => request(path, { method: 'PATCH',  body: JSON.stringify(body) });
const del   = (path)       => request(path, { method: 'DELETE' });

// ── API surface with demo-mode interception ───────────────────────
export const api = {
  register: (b) => post('/auth/register', b),
  login:    (b) => post('/auth/login', b),

  dashboard: () => isDemoUser()
    ? Promise.resolve(demoFallback('dashboard'))
    : get('/dashboard'),

  patients: {
    getAll: ()       => isDemoUser() ? Promise.resolve(demoFallback('patients')) : get('/patients'),
    all:    ()       => isDemoUser() ? Promise.resolve(demoFallback('patients')) : get('/patients'),
    get:    (id)     => isDemoUser() ? Promise.resolve(MOCK.patients.find(p => p.patientId === id) || null) : get(`/patients/${id}`),
    me:     ()       => {
      if (isDemoUser()) {
        // Demo patient — return mock profile
        return Promise.resolve(demoFallback('patientProfile'));
      }
      return get('/patients/me');
    },
    create: (b)      => post('/patients', b),
    update: (id, b)  => put(`/patients/${id}`, b),
    delete: (id)     => del(`/patients/${id}`),
  },

  doctors: {
    getAll: (spec) => isDemoUser() ? Promise.resolve(demoFallback('doctors')) : get(`/doctors${spec ? `?specialization=${encodeURIComponent(spec)}` : ''}`),
    all:    (spec) => isDemoUser() ? Promise.resolve(demoFallback('doctors')) : get(`/doctors${spec ? `?specialization=${encodeURIComponent(spec)}` : ''}`),
    get:    (id)   => isDemoUser() ? Promise.resolve(MOCK.doctors.find(d => d.doctorId === id) || null) : get(`/doctors/${id}`),
    create: (b)    => post('/doctors', b),
    update: (id, b) => put(`/doctors/${id}`, b),
    delete: (id)   => del(`/doctors/${id}`),
  },

  appointments: {
    getAll: (params) => {
      if (isDemoUser()) {
        let list = demoFallback('appointments');
        if (params?.doctorId) {
          const d = MOCK.doctors.find(x => x.doctorId === params.doctorId);
          if (d) list = list.filter(a => a.doctorName.includes(d.name) || d.name.includes(a.doctorName.replace('Dr. ', '')));
        }
        return Promise.resolve(list);
      }
      const q = new URLSearchParams();
      if (params?.patientId) q.set('patientId', params.patientId);
      if (params?.doctorId)  q.set('doctorId',  params.doctorId);
      if (params?.status)    q.set('status',    params.status);
      const qs = q.toString();
      return get(`/appointments${qs ? '?' + qs : ''}`);
    },
    all: (params) => {
      if (isDemoUser()) {
        let list = demoFallback('appointments');
        if (params?.doctorId) {
          const d = MOCK.doctors.find(x => x.doctorId === params.doctorId);
          if (d) list = list.filter(a => a.doctorName.includes(d.name) || d.name.includes(a.doctorName.replace('Dr. ', '')));
        }
        return Promise.resolve(list);
      }
      const q = new URLSearchParams();
      if (params?.patientId) q.set('patientId', params.patientId);
      if (params?.doctorId)  q.set('doctorId',  params.doctorId);
      if (params?.status)    q.set('status',    params.status);
      const qs = q.toString();
      return get(`/appointments${qs ? '?' + qs : ''}`);
    },
    get:    (id)     => get(`/appointments/${id}`),
    create: (b)      => post('/appointments', b),
    update: (id, b)  => put(`/appointments/${id}`, b),
    delete: (id)     => del(`/appointments/${id}`),
  },

  prescriptions: {
    getAll:        ()    => get('/prescriptions'),
    byPatient:     (pid) => isDemoUser() ? Promise.resolve(demoFallback('prescriptions')) : get(`/prescriptions/patient/${pid}`),
    byAppointment: (aid) => get(`/prescriptions/appointment/${aid}`),
    get:           (id)  => get(`/prescriptions/${id}`),
    create:        (b)   => isDemoUser() ? Promise.resolve({ ...b, prescriptionId: Date.now() }) : post('/prescriptions', b),
    update:        (id, b) => put(`/prescriptions/${id}`, b),
    delete:        (id)  => del(`/prescriptions/${id}`),
  },

  medicalRecords: {
    getAll:    ()          => get('/medicalrecords'),
    byPatient: (patientId) => {
      if (isDemoUser()) return Promise.resolve(demoFallback('medicalRecords', patientId));
      return get(`/medicalrecords/patient/${patientId}`);
    },
    get:       (id)  => get(`/medicalrecords/${id}`),
    create:    (b)   => post('/medicalrecords', b),
    update:    (id, b) => put(`/medicalrecords/${id}`, b),
    delete:    (id)  => del(`/medicalrecords/${id}`),
  },

  payments: {
    getAll:        ()     => get('/payments'),
    all:           ()     => get('/payments'),
    get:           (id)   => get(`/payments/${id}`),
    byAppointment: (aid)  => get(`/payments/appointment/${aid}`),
    byPatient:     (pid)  => get(`/payments/patient/${pid}`),
    create:        (b)    => post('/payments', b),
    update:        (id,b) => put(`/payments/${id}`, b),
    updateStatus:  (id, status) => patch(`/payments/${id}/status`, { status }),
    delete:        (id)   => del(`/payments/${id}`),
  },

  chat: {
    ask:     (message, sessionId, role) => post('/chat/ask', { message, sessionId, role }),
    history: ()                          => get('/chat/history'),
    clear:   ()                          => request('/chat/history', { method: 'DELETE' }),
  },

  // Expose mock data directly for dashboard composition
  _mock: MOCK,
};
