// ═══════════════════════════════════════════════════════════════════
//  Authentication page logic  –  login.html
//  Handles: demo roles, show/hide password, remember me,
//            field validation, registered patient re-login
// ═══════════════════════════════════════════════════════════════════
import { api, auth, DEMO_ACCOUNTS } from './api.js';
import { toast } from './utils.js';

// ── Handle newly registered patient BEFORE any session guard ──────
// This must run first so a fresh registration always auto-logs in
const _pendingReg = sessionStorage.getItem('newPatient');
if (_pendingReg) {
  // Clear any old session so we don't bounce to dashboard as old user
  auth.clear();
}

// If already logged in, go straight to dashboard
if (!_pendingReg && auth.isLoggedIn()) window.location.href = '/dashboard';

// ── Auto-fill from registration ────────────────────────────────────
if (_pendingReg) {
  try {
    const p = JSON.parse(_pendingReg);
    sessionStorage.removeItem('newPatient');
    
    // We run immediate auto-fill because this is a module script 
    // and elements are already parsed blockingly.
    const fillAndSubmit = () => {
      const emailEl = document.getElementById('login-email');
      const pwdEl   = document.getElementById('login-password');
      const form    = document.getElementById('login-form');
      if (!emailEl || !pwdEl || !form) return;

      emailEl.value = p.email    || p.username || '';
      pwdEl.value   = p.password || '';

      // Glow animation so the user sees credentials being filled
      [emailEl, pwdEl].forEach(el => {
        el.classList.add('demo-filled');
        setTimeout(() => el.classList.remove('demo-filled'), 900);
      });

      // Auto-submit after user can see the filled fields
      setTimeout(() => {
        const btn = document.getElementById('login-submit-btn');
        if (btn) btn.click();
        else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }, 750);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fillAndSubmit);
    } else {
      fillAndSubmit();
    }
  } catch (_) { /* ignore */ }
}

// ── Demo fill buttons ────────────────────────────────────────────
document.querySelectorAll('[data-demo-role]').forEach(btn => {
  btn.addEventListener('click', () => {
    const role    = btn.dataset.demoRole;
    const account = Object.values(DEMO_ACCOUNTS).find(a => a.user.role === role);
    if (!account) return;
    const emailEl = document.getElementById('login-email');
    const pwdEl   = document.getElementById('login-password');
    if (emailEl) emailEl.value = account.user.email;
    if (pwdEl)   pwdEl.value   = account.password;
    // Trigger submit after brief highlight
    [emailEl, pwdEl].forEach(el => {
      if (!el) return;
      el.classList.add('demo-filled');
      setTimeout(() => el.classList.remove('demo-filled'), 800);
    });
    loginForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
});

// ── Tab switching ────────────────────────────────────────────────
const loginTab    = document.getElementById('tab-login');
const registerTab = document.getElementById('tab-register');
const loginForm   = document.getElementById('login-form');
const regForm     = document.getElementById('register-form');

loginTab?.addEventListener('click', () => {
  loginTab.classList.add('active');
  registerTab.classList.remove('active');
  loginForm.classList.remove('hidden');
  regForm.classList.add('hidden');
  clearErrors();
});
registerTab?.addEventListener('click', () => {
  registerTab.classList.add('active');
  loginTab.classList.remove('active');
  regForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
  clearErrors();
  updateRegisterForm();
});

// ── Show/Hide password toggle ─────────────────────────────────────
document.querySelectorAll('[data-pwd-toggle]').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.pwdToggle;
    const input    = document.getElementById(targetId);
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type     = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'Hide' : 'Show';
  });
});

// ── Show/hide patient-specific fields on register ─────────────────
// Registration is Patient-only, so always show the health profile section
function updateRegisterForm() {
  const patientSection = document.getElementById('patient-extra-fields');
  if (patientSection) patientSection.style.display = 'block';
}

// ── Validation helpers ────────────────────────────────────────────
function fieldError(inputId, msg) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.classList.add('input-error', 'shake');
  el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  const existing = el.parentElement.querySelector('.field-error-msg');
  if (existing) existing.remove();
  const errEl = document.createElement('div');
  errEl.className  = 'field-error-msg';
  errEl.textContent = msg;
  el.parentElement.appendChild(errEl);
}

function clearErrors() {
  document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  document.querySelectorAll('.field-error-msg').forEach(el => el.remove());
}

function parseLoginError(errMsg, email, password) {
  const msg = (errMsg || '').toLowerCase();
  if (!email)    return { field: 'login-email',    msg: 'Email is required' };
  if (!password) return { field: 'login-password', msg: 'Password is required' };
  if (msg.includes('email') || msg.includes('user') || msg.includes('not found'))
    return { field: 'login-email', msg: 'No account found with this email address' };
  if (msg.includes('password') || msg.includes('credential') || msg.includes('invalid') || msg.includes('401') || msg.includes('unauthorized'))
    return { field: 'login-password', msg: 'Incorrect password. Please try again.' };
  return { field: 'login-email', msg: errMsg || 'Login failed. Please check your credentials.' };
}

// ── Login ─────────────────────────────────────────────────────────
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const remember = document.getElementById('remember-me')?.checked ?? true;
  const btn      = e.target.querySelector('button[type=submit]');

  // Client-side validation
  let hasError = false;
  if (!email) {
    fieldError('login-email', 'Please enter your email address');
    hasError = true;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldError('login-email', 'Please enter a valid email address');
    hasError = true;
  }
  if (!password) {
    fieldError('login-password', 'Please enter your password');
    hasError = true;
  } else if (password.length < 6) {
    fieldError('login-password', 'Password must be at least 6 characters');
    hasError = true;
  }
  if (hasError) return;

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-sm"></span> Signing in…';

  try {
    // ── Demo shortcut: try real backend, fallback to offline mode ──
    const demo = DEMO_ACCOUNTS[email.toLowerCase()];
    if (demo && password === demo.password) {
      try {
        // Attempt real backend login (demo users exist in the DB)
        const data = await api.login({ email, password });
        auth.setToken(data.token);
        auth.setUser({ name: data.name, email: data.email, role: data.role, userId: data.userId, isDemo: true });
        const firstName = data.name.split(' ')[0].replace('Dr.', '').trim();
        toast(`Welcome back, ${firstName}! 👋`, 'success');
        setTimeout(() => window.location.href = 'app.html', 600);
        return;
      } catch (backendErr) {
        // Backend unavailable — fall back to offline demo mode
        if (backendErr.message.includes('Cannot connect')) {
          auth.setToken(demo.offlineToken);
          auth.setUser(demo.user);
          const firstName = demo.user.name.split(' ')[0].replace('Dr.', '').trim();
          toast(`Welcome back, ${firstName}! 👋 (Offline mode)`, 'success');
          setTimeout(() => window.location.href = '/dashboard', 600);
          return;
        }
        throw backendErr; // Rethrow non-connectivity errors (wrong password etc.)
      }
    }

    // ── Real backend login for non-demo accounts ────────────────
    const data = await api.login({ email, password });
    auth.setToken(data.token);
    auth.setUser({ name: data.name, email: data.email, role: data.role, userId: data.userId });
    toast(`Welcome back, ${data.name.split(' ')[0]}! 👋`, 'success');
    setTimeout(() => window.location.href = '/dashboard', 600);
  } catch (err) {
    const { field, msg } = parseLoginError(err.message, email, password);
    fieldError(field, msg);
    toast(msg, 'error');
    btn.disabled = false;
    btn.innerHTML = 'Sign In →';
  }
});


// ── Register ──────────────────────────────────────────────────────
regForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm  = document.getElementById('reg-confirm').value;
  const role     = 'Patient';   // Registration is Patient-only; Doctors/Admins are added by Admin
  const btn      = e.target.querySelector('button[type=submit]');

  let hasError = false;
  if (!name || name.length < 2) {
    fieldError('reg-name', 'Please enter your full name (min. 2 characters)');
    hasError = true;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldError('reg-email', 'Please enter a valid email address');
    hasError = true;
  }
  if (!password || password.length < 8) {
    fieldError('reg-password', 'Password must be at least 8 characters');
    hasError = true;
  } else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(password)) {
    fieldError('reg-password', 'Password must contain at least one uppercase letter and one number');
    hasError = true;
  }
  if (password !== confirm) {
    fieldError('reg-confirm', 'Passwords do not match');
    hasError = true;
  }
  if (hasError) return;

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-sm"></span> Creating account…';

  try {
    const data = await api.register({ name, email, password, role });
    auth.setToken(data.token);
    auth.setUser({ name: data.name, email: data.email, role: data.role, userId: data.userId });

    if (role === 'Patient') {
      try {
        const dob        = document.getElementById('pat-dob').value;
        const bloodGroup = document.getElementById('pat-blood').value;
        const contactNo  = document.getElementById('pat-contact').value.trim();
        const medHistory = document.getElementById('pat-history').value.trim();
        await api.patients.create({ name, dateOfBirth: dob || null, bloodGroup: bloodGroup || null, contactNo: contactNo || null, medicalHistory: medHistory || null, userId: data.userId });
      } catch (pe) {
        console.warn('Patient profile creation failed:', pe.message);
      }
    }

    toast(`Account created! Welcome, ${data.name.split(' ')[0]}! 🎉`, 'success');
    setTimeout(() => window.location.href = '/dashboard', 700);
  } catch (err) {
    const msg = err.message || 'Registration failed';
    if (msg.toLowerCase().includes('email') || msg.toLowerCase().includes('already')) {
      fieldError('reg-email', 'This email is already registered. Try signing in.');
    } else {
      toast(msg, 'error');
    }
    btn.disabled = false;
    btn.innerHTML = 'Create Account →';
  }
});

// ── Password strength meter ───────────────────────────────────────
const regPwd = document.getElementById('reg-password');
const fill   = document.getElementById('pwd-strength-fill');
const lbl    = document.getElementById('pwd-strength-label');
if (regPwd && fill && lbl) {
  regPwd.addEventListener('input', () => {
    const v = regPwd.value;
    const s = [v.length >= 8, /[A-Z]/.test(v), /[0-9]/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
    const map = [
      { pct: '20%', color: '#ef4444', text: 'Very weak' },
      { pct: '40%', color: '#f97316', text: 'Weak' },
      { pct: '60%', color: '#eab308', text: 'Fair' },
      { pct: '80%', color: '#22c55e', text: 'Strong' },
      { pct: '100%', color: '#16a34a', text: 'Very strong ✓' },
    ];
    const m = map[s] || map[0];
    fill.style.width      = m.pct;
    fill.style.background = m.color;
    lbl.textContent       = m.text;
    lbl.style.color       = m.color;
  });
}
