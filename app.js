/**
 * Prayer Works - Application Logic & Shared Database Engine
 */

// --- 1. MOCK DATABASE & STATE CONFIGURATION ---
const DB_REQUESTS_KEY = 'pw_requests';
const DB_USER_REQUESTS_KEY = 'pw_user_request_ids';
const DB_NOTIFICATIONS_KEY = 'pw_notifications';
const DB_PRAYED_KEY = 'pw_user_prayed_ids';
const DB_SETTINGS_KEY = 'pw_settings';

// Default Seed Data - More Inclusive Categories
const SEED_REQUESTS = [
  {
    id: 'seed-1',
    text: 'Please pray for my mother who is undergoing heart surgery tomorrow morning. We are anxious but keeping our faith strong.',
    category: 'Comfort & Healing',
    timestamp: Date.now() - 4 * 3600 * 1000, // 4 hours ago
    prayersCount: 24,
    status: 'active',
    answeredText: '',
    answeredTimestamp: 0
  },
  {
    id: 'seed-2',
    text: 'I am facing a major career transition this week and feeling very overwhelmed about the future. Praying for clear guidance and wisdom in making decisions.',
    category: 'Wisdom & Guidance',
    timestamp: Date.now() - 10 * 3600 * 1000, // 10 hours ago
    prayersCount: 15,
    status: 'active',
    answeredText: '',
    answeredTimestamp: 0
  },
  {
    id: 'seed-3',
    text: 'Struggling with deep anxiety and feeling isolated lately. Asking for prayers of peace that surpasses all understanding, and for the strength to reach out for help.',
    category: 'Inner Peace',
    timestamp: Date.now() - 24 * 3600 * 1000, // 1 day ago
    prayersCount: 38,
    status: 'active',
    answeredText: '',
    answeredTimestamp: 0
  },
  {
    id: 'seed-4',
    text: 'Struggling with physical pain and fatigue every single day. Some days it is hard to find the motivation to keep going. Praying for daily energy and strength.',
    category: 'Hope & Strength',
    timestamp: Date.now() - 36 * 3600 * 1000, // 1.5 days ago
    prayersCount: 19,
    status: 'active',
    answeredText: '',
    answeredTimestamp: 0
  },
  {
    id: 'seed-5',
    text: 'My daughter has been struggling with mental health issues for the past year. We had a breakthrough conversation today, and she agreed to start therapy. Thank you all for praying!',
    category: 'Gratitude & Thanksgiving',
    timestamp: Date.now() - 48 * 3600 * 1000, // 2 days ago
    prayersCount: 52,
    status: 'answered',
    answeredText: 'Praising God! My daughter took her first steps towards healing and therapy today. The prayers and support of this community gave us strength.',
    answeredTimestamp: Date.now() - 6 * 3600 * 1000 // Answered 6 hours ago
  }
];

const DEFAULT_SETTINGS = {
  simulationEnabled: true,
  simulationSpeed: 'medium', // 'slow' | 'medium' | 'fast'
  browserNotificationsEnabled: false
};

// Initialize Mock Database
function initDatabase() {
  if (!localStorage.getItem(DB_REQUESTS_KEY)) {
    localStorage.setItem(DB_REQUESTS_KEY, JSON.stringify(SEED_REQUESTS));
  }
  if (!localStorage.getItem(DB_USER_REQUESTS_KEY)) {
    localStorage.setItem(DB_USER_REQUESTS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_NOTIFICATIONS_KEY)) {
    localStorage.setItem(DB_NOTIFICATIONS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_PRAYED_KEY)) {
    localStorage.setItem(DB_PRAYED_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_SETTINGS_KEY)) {
    localStorage.setItem(DB_SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  }
}

// Get all requests
function getRequests() {
  initDatabase();
  return JSON.parse(localStorage.getItem(DB_REQUESTS_KEY));
}

// Get requests submitted by this user
function getUserRequestIds() {
  initDatabase();
  return JSON.parse(localStorage.getItem(DB_USER_REQUESTS_KEY));
}

// HTML input sanitization for XSS prevention and database integrity (POPIA compliant)
function sanitizeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Add a new prayer request
function addRequest(text, category) {
  initDatabase();
  const requests = getRequests();
  const userRequestIds = getUserRequestIds();

  const sanitizedText = sanitizeHTML(text.trim());
  const newId = 'req-' + Math.random().toString(36).substr(2, 9);
  const newRequest = {
    id: newId,
    text: sanitizedText,
    category: category,
    timestamp: Date.now(),
    prayersCount: 0,
    status: 'active',
    answeredText: '',
    answeredTimestamp: 0
  };

  requests.unshift(newRequest);
  userRequestIds.push(newId);

  localStorage.setItem(DB_REQUESTS_KEY, JSON.stringify(requests));
  localStorage.setItem(DB_USER_REQUESTS_KEY, JSON.stringify(userRequestIds));

  // Trigger custom event for reactivity across components
  window.dispatchEvent(new CustomEvent('pw-data-updated'));
  return newRequest;
}

// Pray for a request (user interaction)
function prayForRequest(requestId) {
  initDatabase();
  const requests = getRequests();
  const prayedIds = JSON.parse(localStorage.getItem(DB_PRAYED_KEY));

  // Check if already prayed in this session
  if (prayedIds.includes(requestId)) {
    return false;
  }

  const reqIndex = requests.findIndex(r => r.id === requestId);
  if (reqIndex === -1) return false;

  requests[reqIndex].prayersCount += 1;
  prayedIds.push(requestId);

  localStorage.setItem(DB_REQUESTS_KEY, JSON.stringify(requests));
  localStorage.setItem(DB_PRAYED_KEY, JSON.stringify(prayedIds));

  // Add notification if it's the user's own request
  const userRequestIds = getUserRequestIds();
  if (userRequestIds.includes(requestId)) {
    addNotification(requestId, `Someone stood in agreement with your "${requests[reqIndex].category}" request.`, requests[reqIndex].category);
  }

  window.dispatchEvent(new CustomEvent('pw-data-updated'));
  return true;
}

// Check if user already prayed for this request
function hasUserPrayed(requestId) {
  initDatabase();
  const prayedIds = JSON.parse(localStorage.getItem(DB_PRAYED_KEY)) || [];
  return prayedIds.includes(requestId);
}

// Mark request as answered (creates Praise Report)
function markRequestAsAnswered(requestId, praiseText) {
  initDatabase();
  const requests = getRequests();
  const reqIndex = requests.findIndex(r => r.id === requestId);

  if (reqIndex === -1) return false;

  requests[reqIndex].status = 'answered';
  requests[reqIndex].answeredText = sanitizeHTML(praiseText.trim());
  requests[reqIndex].answeredTimestamp = Date.now();

  localStorage.setItem(DB_REQUESTS_KEY, JSON.stringify(requests));

  window.dispatchEvent(new CustomEvent('pw-data-updated'));
  return true;
}

// Notifications management
function getNotifications() {
  initDatabase();
  return JSON.parse(localStorage.getItem(DB_NOTIFICATIONS_KEY)) || [];
}

function addNotification(requestId, text, category) {
  const notifications = getNotifications();
  const newNoti = {
    id: 'noti-' + Math.random().toString(36).substr(2, 9),
    requestId: requestId,
    text: text,
    category: category,
    timestamp: Date.now(),
    read: false
  };

  notifications.unshift(newNoti);
  localStorage.setItem(DB_NOTIFICATIONS_KEY, JSON.stringify(notifications));
  
  // Dispatch notification events
  window.dispatchEvent(new CustomEvent('pw-notification-received', { detail: newNoti }));
  window.dispatchEvent(new CustomEvent('pw-data-updated'));
  
  // Show system notification
  triggerSystemNotification(newNoti);
  
  // Show toast notification in UI
  showToast(newNoti);
}

function getUnreadNotificationsCount() {
  return getNotifications().filter(n => !n.read).length;
}

function markAllNotificationsAsRead() {
  const notifications = getNotifications();
  notifications.forEach(n => n.read = true);
  localStorage.setItem(DB_NOTIFICATIONS_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new CustomEvent('pw-data-updated'));
}

function clearNotifications() {
  localStorage.setItem(DB_NOTIFICATIONS_KEY, JSON.stringify([]));
  window.dispatchEvent(new CustomEvent('pw-data-updated'));
}

// Settings management
function getSettings() {
  initDatabase();
  return JSON.parse(localStorage.getItem(DB_SETTINGS_KEY)) || DEFAULT_SETTINGS;
}

function saveSettings(settings) {
  localStorage.setItem(DB_SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent('pw-settings-changed'));
  setupSimulationTimer();
}


// --- 2. LIVE SIMULATION ENGINE ---
let simulationIntervalId = null;

function setupSimulationTimer() {
  if (simulationIntervalId) {
    clearInterval(simulationIntervalId);
    simulationIntervalId = null;
  }

  const settings = getSettings();
  if (!settings.simulationEnabled) return;

  let speedMs = 20000; // Medium: 20s
  if (settings.simulationSpeed === 'slow') speedMs = 45000;
  if (settings.simulationSpeed === 'fast') speedMs = 8000; // Fast: 8s for quick testing

  simulationIntervalId = setInterval(runSimulationStep, speedMs);
}

function runSimulationStep() {
  const requests = getRequests();
  if (requests.length === 0) return;

  // Filter active requests
  const activeRequests = requests.filter(r => r.status === 'active');
  if (activeRequests.length === 0) return;

  // Choose a random active request to be "prayed for" by an anonymous community member
  const randomRequest = activeRequests[Math.floor(Math.random() * activeRequests.length)];
  
  // Update its count in local storage
  const allRequests = getRequests();
  const idx = allRequests.findIndex(r => r.id === randomRequest.id);
  if (idx === -1) return;
  
  allRequests[idx].prayersCount += 1;
  localStorage.setItem(DB_REQUESTS_KEY, JSON.stringify(allRequests));

  // Determine if this request belongs to the current browser user
  const userRequestIds = getUserRequestIds();
  const isUserRequest = userRequestIds.includes(randomRequest.id);

  if (isUserRequest) {
    // Generate notification for current user
    addNotification(
      randomRequest.id,
      `Someone stood in agreement with your "${randomRequest.category}" request.`,
      randomRequest.category
    );
  } else {
    // Just dispatch general update so the feed live-updates
    window.dispatchEvent(new CustomEvent('pw-data-updated'));
  }
}


// --- 3. BROWSER NOTIFICATIONS CONTROLLER ---
function checkNotificationPermission() {
  if (!('Notification' in window)) return false;
  return Notification.permission === 'granted';
}

function requestNotificationPermission(callback) {
  if (!('Notification' in window)) return;
  Notification.requestPermission().then(permission => {
    const settings = getSettings();
    if (permission === 'granted') {
      settings.browserNotificationsEnabled = true;
    } else {
      settings.browserNotificationsEnabled = false;
    }
    saveSettings(settings);
    if (callback) callback(permission === 'granted');
  });
}

function triggerSystemNotification(noti) {
  const settings = getSettings();
  if (!settings.browserNotificationsEnabled || !checkNotificationPermission()) return;

  // Triggers desktop browser notification
  try {
    const systemNoti = new Notification('Prayer Works', {
      body: noti.text,
      icon: './logo.png' // Fallback or branding icon if available
    });
    
    systemNoti.onclick = () => {
      window.focus();
      // Redirect to requester page to view dashboard
      if (!window.location.pathname.includes('requester.html')) {
        window.location.href = 'requester.html';
      }
    };
  } catch (err) {
    console.error('Failed to trigger browser notification:', err);
  }
}


// --- 4. TOAST NOTIFICATION IN UI ---
function showToast(noti) {
  // Create toast container if not exists
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  
  // Category emoji lookup
  const categoryEmojis = {
    'Comfort & Healing': '🩹',
    'Hope & Strength': '💪',
    'Wisdom & Guidance': '⚓',
    'Relationships & Family': '🏡',
    'Inner Peace': '🕊️',
    'Gratitude & Thanksgiving': '✨',
    'Grief & Loss': '🥀',
    'General Support': '🕯️'
  };
  const emoji = categoryEmojis[noti.category] || '🙏';

  toast.innerHTML = `
    <div class="toast-avatar">${emoji}</div>
    <div class="toast-body">
      <div class="toast-title">Support Received</div>
      <div class="toast-text">${noti.text}</div>
    </div>
    <button class="toast-close">&times;</button>
  `;

  toastContainer.appendChild(toast);

  // Close button action
  toast.querySelector('.toast-close').addEventListener('click', () => {
    dismissToast(toast);
  });

  // Auto dismiss after 6 seconds
  setTimeout(() => {
    dismissToast(toast);
  }, 6000);
}

function dismissToast(toast) {
  toast.classList.add('toast-fadeout');
  toast.addEventListener('animationend', () => {
    toast.remove();
  });
}


// --- 5. RISING GOLDEN SPARKS CANVAS ANIMATION ---
function triggerPrayerSparks(cardElement, buttonElement) {
  // Find or create canvas on this card
  let canvas = cardElement.querySelector('.spark-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'spark-canvas';
    cardElement.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d');
  const rect = cardElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;

  // Get button coordinates relative to the card container
  const btnRect = buttonElement.getBoundingClientRect();
  const startX = btnRect.left - rect.left + btnRect.width / 2;
  const startY = btnRect.top - rect.top + btnRect.height / 2;

  // Setup particles
  const particles = [];
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: startX + (Math.random() - 0.5) * 20,
      y: startY + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 3,
      vy: -1.5 - Math.random() * 2.5,
      radius: 2 + Math.random() * 3,
      color: Math.random() > 0.3 ? '#b38e2d' : '#e6a922', // Gold shades for light background
      alpha: 1,
      decay: 0.015 + Math.random() * 0.02
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeParticles = 0;

    particles.forEach(p => {
      if (p.alpha > 0) {
        activeParticles++;
        
        // Update particle
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        
        // Apply slight float upwards float
        p.vx += (Math.random() - 0.5) * 0.1;

        // Draw particle
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        
        // Glow effect
        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        
        ctx.fill();
        ctx.restore();
      }
    });

    if (activeParticles > 0) {
      requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  }

  animate();
}


// --- 6. SHARED NAVIGATION HEADER INJECTION ---
function injectSharedHeader(currentPage) {
  const header = document.querySelector('header');
  if (!header) return;

  const count = getUnreadNotificationsCount();
  const hasNewClass = count > 0 ? 'has-new' : '';
  const badgeHTML = count > 0 ? `<span class="badge" id="noti-badge-count">${count}</span>` : '';

  header.innerHTML = `
    <div class="header-container">
      <a href="reader.html" class="logo">
        <span class="logo-text">Prayer Works</span>
      </a>
      
      <nav>
        <ul class="nav-links">
          <li>
            <a href="reader.html" class="nav-link ${currentPage === 'reader' ? 'active' : ''}">Read Prayers</a>
          </li>
          <li>
            <a href="requester.html" class="nav-link ${currentPage === 'requester' ? 'active' : ''}">Share Request & Dashboard</a>
          </li>
        </ul>
      </nav>

      <div class="nav-actions">
        <div class="notification-container">
          <button class="bell-btn ${hasNewClass}" id="bell-toggle-btn" title="Notifications">
            <svg class="bell-icon" viewBox="0 0 24 24">
              <path d="M12 22C13.1 22 14 21.1 14 20H10C10 21.1 10.9 22 12 22ZM18 16V11C18 7.9 16.4 5.4 13.5 4.7V4C13.5 3.2 12.8 2.5 12 2.5C11.2 2.5 10.5 3.2 10.5 4V4.7C7.6 5.4 6 7.9 6 11V16L4 18V19H20V18L18 16ZM16 17H8V11C8 8.5 9.5 6.5 12 6.5C14.5 6.5 16 8.5 16 11V17Z" />
            </svg>
            ${badgeHTML}
          </button>

          <div class="notification-dropdown" id="noti-dropdown">
            <div class="noti-header">
              <h3>Notifications</h3>
              <button class="clear-noti-btn" id="clear-noti-btn">Clear All</button>
            </div>
            <div class="noti-list" id="noti-list-container">
              <!-- Dynamically populated -->
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind Header Events
  setupHeaderEvents();
}

function setupHeaderEvents() {
  const bellBtn = document.getElementById('bell-toggle-btn');
  const dropdown = document.getElementById('noti-dropdown');
  const clearBtn = document.getElementById('clear-noti-btn');

  if (!bellBtn || !dropdown) return;

  // Toggle dropdown
  bellBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.contains('open');
    if (!isOpen) {
      markAllNotificationsAsRead();
      renderNotificationsList();
      dropdown.classList.add('open');
    } else {
      dropdown.classList.remove('open');
    }
  });

  // Close dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && !bellBtn.contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });

  // Clear notifications
  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearNotifications();
      renderNotificationsList();
    });
  }

  renderNotificationsList();
}

function renderNotificationsList() {
  const notiContainer = document.getElementById('noti-list-container');
  if (!notiContainer) return;

  const notifications = getNotifications();
  if (notifications.length === 0) {
    notiContainer.innerHTML = `<div class="noti-empty">No notifications yet</div>`;
    return;
  }

  // Category emoji lookup
  const categoryEmojis = {
    'Comfort & Healing': '🩹',
    'Hope & Strength': '💪',
    'Wisdom & Guidance': '⚓',
    'Relationships & Family': '🏡',
    'Inner Peace': '🕊️',
    'Gratitude & Thanksgiving': '✨',
    'Grief & Loss': '🥀',
    'General Support': '🕯️'
  };

  notiContainer.innerHTML = notifications.map(n => {
    const dateStr = formatRelativeTime(n.timestamp);
    const emoji = categoryEmojis[n.category] || '🙏';
    const unreadClass = n.read ? '' : 'unread';
    return `
      <div class="noti-item ${unreadClass}" data-req-id="${n.requestId}">
        <div class="noti-avatar">${emoji}</div>
        <div class="noti-content">
          <div class="noti-text">${n.text}</div>
          <div class="noti-time">${dateStr}</div>
        </div>
      </div>
    `;
  }).join('');

  // Bind click on notification item
  notiContainer.querySelectorAll('.noti-item').forEach(item => {
    item.addEventListener('click', () => {
      const reqId = item.getAttribute('data-req-id');
      document.getElementById('noti-dropdown').classList.remove('open');
      
      // Navigate to requester dashboard or highlight if on reader page
      if (window.location.pathname.includes('reader.html')) {
        highlightRequestOnFeed(reqId);
      } else {
        window.location.href = `reader.html?highlight=${reqId}`;
      }
    });
  });
}

function highlightRequestOnFeed(requestId) {
  const card = document.querySelector(`[data-id="${requestId}"]`);
  if (!card) return;

  // Scroll to card
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  // Flash gold border
  card.style.borderColor = '#b38e2d';
  card.style.boxShadow = '0 0 25px rgba(179, 142, 45, 0.3)';
  
  setTimeout(() => {
    card.style.borderColor = '';
    card.style.boxShadow = '';
  }, 3000);
}

// Utility to format relative time (e.g. "5m ago", "2 hours ago")
function formatRelativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

// Dynamic Floating Background Particles Generator
function generateBackgroundParticles() {
  let container = document.querySelector('.bg-particles');
  if (!container) {
    container = document.createElement('div');
    container.className = 'bg-particles';
    document.body.prepend(container);
  }

  // Create 15 floating particles
  const particleCount = 15;
  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('div');
    p.className = 'bg-particle';
    
    // Random sizes and speeds
    const size = Math.random() * 80 + 40; // 40px to 120px
    const left = Math.random() * 100; // 0% to 100%
    const delay = Math.random() * -25; // Neg delay to make them start at diff phases
    const duration = Math.random() * 15 + 15; // 15s to 30s
    
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${left}%`;
    p.style.animationDelay = `${delay}s`;
    p.style.animationDuration = `${duration}s`;
    
    container.appendChild(p);
  }
}


// --- 7. AUTO RUN ENGINE ON DOM LOAD ---
function checkAndShowDisclaimer() {
  if (sessionStorage.getItem('pw_disclaimer_accepted')) {
    return; // Already accepted this session
  }

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'disclaimer-modal';
  overlay.style.zIndex = '99999';

  // Inject content
  overlay.innerHTML = `
    <div class="modal-content" style="max-width: 520px; text-align: center;">
      <div style="font-size: 2.5rem; margin-bottom: 1rem; filter: drop-shadow(0 0 5px var(--accent-gold-glow));">🕊️</div>
      <h3 class="modal-title" style="margin-bottom: 1rem; font-size: 1.6rem; color: var(--accent-gold);">Welcome to Prayer Works</h3>
      <p class="modal-descr" style="font-size: 0.95rem; line-height: 1.6; margin-bottom: 1.5rem; text-align: left; color: var(--text-primary);">
        <strong>Integrity Disclaimer:</strong><br><br>
        Out of respect for this supportive community, we kindly ask that you <strong>only</strong> click the "I Prayed" button if you have sincerely offered a prayer, meditation, or positive thoughts for that request.
      </p>
      <button class="btn-primary" id="disclaimer-accept-btn" style="padding: 0.8rem 2rem; width: auto; min-width: 180px; margin: 0 auto; display: block;">I Understand & Agree</button>
    </div>
  `;

  document.body.appendChild(overlay);

  // Trigger browser layout draw then open (for CSS transitions)
  setTimeout(() => {
    overlay.classList.add('open');
  }, 10);

  // Bind close event
  const acceptBtn = overlay.querySelector('#disclaimer-accept-btn');
  acceptBtn.addEventListener('click', () => {
    sessionStorage.setItem('pw_disclaimer_accepted', 'true');
    overlay.classList.remove('open');
    setTimeout(() => {
      overlay.remove();
    }, 300);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  setupSimulationTimer();
  generateBackgroundParticles();
  checkAndShowDisclaimer();

  // Listen to updates to keep headers and dropdowns synced
  window.addEventListener('pw-data-updated', () => {
    const activePage = window.location.pathname.includes('requester.html') ? 'requester' : 'reader';
    injectSharedHeader(activePage);
  });
});
