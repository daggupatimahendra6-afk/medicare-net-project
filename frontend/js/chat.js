// ═══════════════════════════════════════════════════════════════════
//  AI Medical Chat  –  Floating Widget + Full Panel
//  Renders both the AI Assistant page AND the floating chat widget
// ═══════════════════════════════════════════════════════════════════
import { api, auth } from './api.js';
import { toast }      from './utils.js';

// ── Markdown-lite renderer ─────────────────────────────────────────
function renderMd(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/^• /gm,          '&bull; ')
    .replace(/\n/g,            '<br>');
}

// ── Format time ───────────────────────────────────────────────────
function fmtTime(date = new Date()) {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ── Quick questions by role ───────────────────────────────────────
function getQuickQuestions(role) {
  const base = [
    { text: '🌡️ Fever symptoms',         q: 'Tell me about fever' },
    { text: '💊 What is Paracetamol?',    q: 'What is Paracetamol?' },
    { text: '📅 Book an appointment',     q: 'How do I book an appointment?' },
    { text: '👨‍⚕️ Find a doctor',          q: 'Show me available doctors' },
    { text: '😴 Sleep tips',              q: 'Give me sleep health tips' },
    { text: '🤒 Headache causes',         q: 'What causes headaches?' },
  ];
  const patientExtras = [
    { text: '📋 My prescriptions',       q: 'Show my prescriptions' },
    { text: '🩺 Common cold tips',       q: 'Tell me about common cold' },
  ];
  const doctorExtras = [
    { text: '💊 Ibuprofen dosage',        q: 'Tell me about Ibuprofen' },
    { text: '❤️ Blood pressure info',    q: 'Tell me about blood pressure' },
  ];
  if (role === 'Doctor') return [...base.slice(0, 4), ...doctorExtras];
  if (role === 'Admin')  return base.slice(0, 4);
  return [...base.slice(0, 4), ...patientExtras];
}

// ── Create chat session ───────────────────────────────────────────
let sessionId = `sess_${Date.now()}`;
let widgetMounted = false;

// ══════════════════════════════════════════════════════════════════
//  Full Page Chat (AI Assistant page)
// ══════════════════════════════════════════════════════════════════
export function renderChat(container) {
  const user = auth.getUser();
  const role = user?.role || 'Patient';
  sessionId  = `sess_${Date.now()}`;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1>🤖 AI Medical Assistant</h1>
        <p>Ask about symptoms, medicines, or your prescriptions — available 24/7.</p>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-secondary btn-sm" id="clear-chat-page">🗑 Clear Chat</button>
      </div>
    </div>

    <div class="chat-full-layout">
      <!-- Quick Questions Sidebar -->
      <div class="chat-sidebar">
        <div class="chat-sidebar-title">💡 Quick Questions</div>
        <div class="chat-quick-list" id="quick-list-page">
          ${getQuickQuestions(role).map(q => `
            <button class="chat-quick-btn" data-q="${q.q}">${q.text}</button>
          `).join('')}
        </div>
        <div class="chat-sidebar-disclaimer">
          <div class="chat-disclaimer-icon">⚕️</div>
          <div>This AI provides <strong>general health information only</strong>, not medical advice. Always consult a qualified doctor for personal health decisions.</div>
        </div>
      </div>

      <!-- Main Chat Panel -->
      <div class="chat-panel-full">
        <div class="chat-panel-header">
          <div style="display:flex;align-items:center;gap:10px">
            <div class="chat-bot-avatar">🤖</div>
            <div>
              <div class="chat-bot-name">Medicare AI Assistant</div>
              <div class="chat-bot-status"><span class="status-dot"></span> Online — Always available</div>
            </div>
          </div>
          <div class="chat-category-badge" id="chat-category-badge">General</div>
        </div>

        <div class="chat-messages" id="chat-messages-page"></div>

        <div class="chat-input-area">
          <div class="chat-input-row">
            <input type="text" id="chat-input-page" class="chat-input-field"
              placeholder="Ask about symptoms, medicines, or prescriptions…"
              autocomplete="off" maxlength="500" />
            <button class="chat-send-btn" id="chat-send-page" title="Send message">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
          <div class="chat-input-hint">Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for newline</div>
        </div>
      </div>
    </div>`;

  initChatSession('page', container);
}

// ══════════════════════════════════════════════════════════════════
//  Floating Chat Widget
// ══════════════════════════════════════════════════════════════════
export function mountFloatingChat() {
  if (widgetMounted) return;
  widgetMounted = true;

  const widget = document.createElement('div');
  widget.id = 'chat-widget';
  widget.innerHTML = `
    <!-- Toggle Button -->
    <button class="chat-fab" id="chat-fab" title="Open AI Medical Assistant" aria-label="Open chat">
      <span class="chat-fab-icon">🤖</span>
      <span class="chat-fab-badge" id="chat-fab-badge" style="display:none">1</span>
    </button>

    <!-- Chat Popup -->
    <div class="chat-popup" id="chat-popup" role="dialog" aria-label="AI Medical Assistant" style="display:none">
      <div class="chat-popup-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="chat-bot-avatar sm">🤖</div>
          <div>
            <div class="chat-bot-name">Medicare AI</div>
            <div class="chat-bot-status"><span class="status-dot"></span> Online</div>
          </div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="chat-icon-btn" id="chat-clear-widget" title="Clear chat">🗑</button>
          <button class="chat-icon-btn" id="chat-close-widget" title="Close chat">✕</button>
        </div>
      </div>

      <div class="chat-quick-pills" id="chat-quick-pills">
        <!-- filled by JS -->
      </div>

      <div class="chat-messages chat-messages-widget" id="chat-messages-widget"></div>

      <div class="chat-input-area widget-input">
        <div class="chat-input-row">
          <input type="text" id="chat-input-widget" class="chat-input-field"
            placeholder="Ask about symptoms or medicines…"
            autocomplete="off" maxlength="300" />
          <button class="chat-send-btn sm" id="chat-send-widget">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </div>`;

  document.body.appendChild(widget);
  initChatSession('widget', widget);

  // FAB toggle
  const fab   = document.getElementById('chat-fab');
  const popup = document.getElementById('chat-popup');
  const badge = document.getElementById('chat-fab-badge');

  fab.addEventListener('click', () => {
    const open = popup.style.display !== 'none';
    popup.style.display  = open ? 'none' : 'flex';
    fab.classList.toggle('active', !open);
    badge.style.display = 'none';
    if (!open) document.getElementById('chat-input-widget')?.focus();
  });

  document.getElementById('chat-close-widget').addEventListener('click', () => {
    popup.style.display = 'none';
    fab.classList.remove('active');
  });
}

// ══════════════════════════════════════════════════════════════════
//  Shared Chat Session Logic
// ══════════════════════════════════════════════════════════════════
function initChatSession(mode, root) {
  const isPage   = mode === 'page';
  const msgEl    = root.querySelector(isPage ? '#chat-messages-page' : '#chat-messages-widget');
  const inputEl  = root.querySelector(isPage ? '#chat-input-page'    : '#chat-input-widget');
  const sendBtn  = root.querySelector(isPage ? '#chat-send-page'     : '#chat-send-widget');
  const clearBtn = root.querySelector(isPage ? '#clear-chat-page'    : '#chat-clear-widget');
  const user     = auth.getUser();
  const role     = user?.role || 'Patient';

  // Quick question pills (widget only)
  if (!isPage) {
    const pillsEl = root.querySelector('#chat-quick-pills');
    if (pillsEl) {
      pillsEl.innerHTML = getQuickQuestions(role).slice(0, 4).map(q =>
        `<button class="chat-pill" data-q="${q.q}">${q.text}</button>`
      ).join('');
      pillsEl.addEventListener('click', e => {
        const btn = e.target.closest('.chat-pill');
        if (btn) { inputEl.value = btn.dataset.q; sendMsg(); }
      });
    }
  } else {
    // Full page quick question buttons
    root.querySelector('#quick-list-page')?.addEventListener('click', e => {
      const btn = e.target.closest('.chat-quick-btn');
      if (btn) { inputEl.value = btn.dataset.q; sendMsg(); }
    });
  }

  // Bounce keyframes
  if (!document.getElementById('chat-bounce-css')) {
    const s = document.createElement('style');
    s.id = 'chat-bounce-css';
    s.textContent = `@keyframes chatBounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}
    @keyframes chatSlideIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`;
    document.head.appendChild(s);
  }

  // Greeting message
  const greetName = user?.name?.split(' ')[0] || 'there';
  appendMsg('assistant', `👋 Hello, **${greetName}**! I'm your **Medicare AI Medical Assistant**.\n\nI can help you with:\n• 🤒 Symptoms & when to see a doctor\n• 💊 Medicine information & side effects\n• 📋 Your prescriptions\n• 📅 Booking appointments\n\n*⚠️ For serious medical concerns, please consult a qualified doctor.*`, new Date());

  async function sendMsg() {
    const text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = '';
    sendBtn.disabled = true;
    appendMsg('user', text, new Date());
    showTyping();

    try {
      const res = await api.chat.ask(text, sessionId, role);
      removeTyping();
      sessionId = res.sessionId || sessionId;

      // Update category badge (page mode)
      const badge = document.getElementById('chat-category-badge');
      if (badge && res.category) {
        const labels = { emergency:'🚨 Emergency', medicine:'💊 Medicine', symptom:'🤒 Symptom', prescription:'📋 Prescription', doctors:'👨‍⚕️ Doctors', appointment:'📅 Appointment', greeting:'👋 Greeting', wellness:'🥗 Wellness', ai:'✨ AI', general:'💬 General', info:'ℹ️ Info' };
        badge.textContent = labels[res.category] || '💬 General';
        badge.className = `chat-category-badge cat-${res.category}`;
      }

      appendMsg('assistant', res.reply || "Sorry, I couldn't process that.", new Date(res.timestamp));

      // Show badge on FAB if widget is closed
      if (mode === 'page') {
        const fabBadge = document.getElementById('chat-fab-badge');
        const popup    = document.getElementById('chat-popup');
        if (fabBadge && popup?.style.display === 'none') {
          fabBadge.style.display = 'flex';
        }
      }
    } catch (err) {
      removeTyping();
      appendMsg('assistant', `⚠️ I couldn't connect right now.\n\nPlease make sure the backend server is running.\n\n*(${err.message})*`, new Date());
    } finally {
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  function appendMsg(role, content, timestamp = new Date()) {
    const isUser = role === 'user';
    const div    = document.createElement('div');
    div.className = `chat-msg-row ${isUser ? 'user-row' : 'bot-row'}`;

    const timeStr = fmtTime(timestamp instanceof Date ? timestamp : new Date(timestamp));
    div.innerHTML = isUser ? `
      <div class="chat-bubble user-bubble">
        <div class="bubble-content">${renderMd(content)}</div>
        <div class="bubble-meta">${timeStr}
          <button class="copy-btn" title="Copy" onclick="navigator.clipboard.writeText(this.closest('.chat-bubble').querySelector('.bubble-content').innerText)">⎘</button>
        </div>
      </div>
      <div class="chat-avatar user-avatar">${(auth.getUser()?.name||'U').split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
    ` : `
      <div class="chat-avatar bot-avatar">🤖</div>
      <div class="chat-bubble bot-bubble">
        <div class="bubble-content">${renderMd(content)}</div>
        <div class="bubble-meta">${timeStr}
          <button class="copy-btn" title="Copy" onclick="navigator.clipboard.writeText(this.closest('.chat-bubble').querySelector('.bubble-content').innerText)">⎘</button>
        </div>
      </div>
    `;
    msgEl.appendChild(div);
    msgEl.scrollTop = msgEl.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.id        = `typing-${mode}`;
    div.className = 'chat-msg-row bot-row';
    div.innerHTML = `
      <div class="chat-avatar bot-avatar">🤖</div>
      <div class="chat-bubble bot-bubble typing-bubble">
        <span style="animation:chatBounce .6s infinite 0s">●</span>
        <span style="animation:chatBounce .6s infinite .2s">●</span>
        <span style="animation:chatBounce .6s infinite .4s">●</span>
        <span class="typing-label">AI is typing…</span>
      </div>`;
    msgEl.appendChild(div);
    msgEl.scrollTop = msgEl.scrollHeight;
  }

  function removeTyping() {
    document.getElementById(`typing-${mode}`)?.remove();
  }

  sendBtn.addEventListener('click', sendMsg);
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
  });

  clearBtn?.addEventListener('click', () => {
    msgEl.innerHTML = '';
    sessionId = `sess_${Date.now()}`;
    appendMsg('assistant', '🗑 Chat cleared. How can I help you? 😊', new Date());
  });

  inputEl.focus?.();
}
