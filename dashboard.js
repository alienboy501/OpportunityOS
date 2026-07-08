const auth = window.OpportunityOSAuth;
const currentUser = auth?.getStoredUser?.();

if (!currentUser) {
  window.location.replace('login.html');
} else if (!currentUser.emailVerified) {
  window.location.replace('verify-email.html');
}

const state = {
  userName: currentUser?.fullName || currentUser?.email || 'Alex',
  stats: [
    { label: 'Saved Opportunities', value: 128, icon: '★', accent: 'good' },
    { label: 'Applications Submitted', value: 42, icon: '✦', accent: 'good' },
    { label: 'Jobs Viewed', value: 89, icon: '◌', accent: 'good' },
    { label: 'Scholarships Found', value: 17, icon: '✧', accent: 'good' },
    { label: 'AI Recommendations', value: 24, icon: '⚡', accent: 'good' },
    { label: 'Profile Completion', value: 82, icon: '◍', accent: 'good' }
  ],
  recommendations: [
    { title: 'AI Product Design Fellow', organization: 'OpenAI Studio', country: 'USA', deadline: 'Sep 18', category: 'Jobs', type: 'job' },
    { title: 'Global Innovation Internship', organization: 'World Bank', country: 'Canada', deadline: 'Aug 04', category: 'Internships', type: 'internship' },
    { title: 'Climate Tech Scholarship', organization: 'Green Futures', country: 'Netherlands', deadline: 'Jul 22', category: 'Scholarships', type: 'scholarship' },
    { title: 'Research Grant for AI Ethics', organization: 'DeepMind Labs', country: 'UK', deadline: 'Sep 28', category: 'Grants', type: 'grant' }
  ],
  saved: [
    { title: 'Sustainable Finance Fellowship', location: 'Singapore', status: 'Recommended' },
    { title: 'Autonomous Mobility Internship', location: 'Germany', status: 'Priority' }
  ],
  viewed: [
    { title: 'Quantum Computing Lab', detail: 'Remote • 3 days ago' },
    { title: 'Global Public Policy Track', detail: 'London • 2 days ago' }
  ],
  deadlines: [
    { title: 'AI Ethics Fellowship', due: 'Tomorrow', badge: 'Urgent', urgent: true },
    { title: 'Creative Tech Grant', due: 'In 4 days', badge: 'Watch', urgent: false },
    { title: 'Climate Research Prize', due: 'In 8 days', badge: 'Soon', urgent: false }
  ],
  notifications: [
    { title: 'New scholarship available', time: '10 min ago', unread: true },
    { title: 'Internship deadline tomorrow', time: '1 hour ago', unread: true },
    { title: 'New recommendation generated', time: '3 hours ago', unread: false },
    { title: 'Profile completion reminder', time: 'Today', unread: false }
  ],
  quickActions: ['Search Opportunities', 'Upload Resume', 'Complete Profile', 'Browse Scholarships', 'Explore Jobs', 'Ask AI Assistant']
};

function syncDashboardState() {
  const savedCount = bookmarksManager.getAllBookmarks().length;
  state.stats = state.stats.map((item) => item.label === 'Saved Opportunities' ? { ...item, value: savedCount } : item);
}

function renderSavedPreview() {
  const savedEl = document.getElementById('saved-list');
  if (!savedEl) return;

  const savedBookmarks = bookmarksManager.getRecentBookmarks(3);

  if (!savedBookmarks.length) {
    savedEl.innerHTML = `
      <div class="empty-state-inline">
        <strong>No bookmarked opportunities yet</strong>
        <span>Save a few opportunities to see them here.</span>
      </div>
    `;
    return;
  }

  savedEl.innerHTML = `
    <div class="saved-preview-actions" style="justify-content:flex-end; margin-bottom:8px;">
      <a class="inline-action" href="saved-opportunities.html">View All</a>
    </div>
    ${savedBookmarks.map((item) => `
      <article class="saved-preview-card">
        <div class="saved-preview-copy">
          <strong>${item.title}</strong>
          <span>${item.organization} • ${item.country}</span>
        </div>
        <div class="saved-preview-actions">
          <button class="inline-action" type="button" data-action="view-saved-preview" data-id="${item.id}">View</button>
          <button class="inline-action" type="button" data-action="remove-saved-preview" data-id="${item.id}">Remove</button>
        </div>
      </article>
    `).join('')}
  `;
}

function renderDashboard() {
  syncDashboardState();
  document.getElementById('welcome-name').textContent = `Welcome back, ${state.userName} 👋`;

  const dateEl = document.getElementById('today-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  const statsEl = document.getElementById('stats-grid');
  if (statsEl) {
    statsEl.innerHTML = state.stats.map((item) => `
      <article class="stat-card card reveal">
        <div class="stat-icon">${item.icon}</div>
        <strong class="counter" data-target="${item.value}">0</strong>
        <span>${item.label}</span>
      </article>
    `).join('');
  }

  const recommendationsEl = document.getElementById('recommendations-list');
  if (recommendationsEl) {
    recommendationsEl.innerHTML = state.recommendations.map((item) => `
      <article class="opportunity-card">
        <div class="section-head">
          <div>
            <h3>${item.title}</h3>
            <p>${item.organization}</p>
          </div>
          <span class="tag">${item.category}</span>
        </div>
        <div class="opportunity-meta">
          <span class="tag">${item.country}</span>
          <span class="tag">Deadline ${item.deadline}</span>
        </div>
        <div class="card-actions">
          <button class="inline-action">Save</button>
          <button class="inline-action">Apply</button>
        </div>
      </article>
    `).join('');
  }

  renderSavedPreview();

  const viewedEl = document.getElementById('viewed-list');
  if (viewedEl) {
    viewedEl.innerHTML = state.viewed.map((item) => `
      <div class="viewed-chip">
        <strong>${item.title}</strong>
        <p>${item.detail}</p>
      </div>
    `).join('');
  }

  const deadlinesEl = document.getElementById('deadlines-list');
  if (deadlinesEl) {
    deadlinesEl.innerHTML = state.deadlines.map((item) => `
      <article class="deadline-item">
        <div class="notify-top">
          <strong>${item.title}</strong>
          <span class="tag ${item.urgent ? 'urgent' : ''}">${item.badge}</span>
        </div>
        <p>${item.due}</p>
      </article>
    `).join('');
  }

  const notificationsEl = document.getElementById('notifications-list');
  if (notificationsEl) {
    notificationsEl.innerHTML = state.notifications.map((item) => `
      <article class="notification-item ${item.unread ? 'unread' : ''}">
        <div class="notify-top">
          <strong>${item.title}</strong>
          ${item.unread ? '<span class="dot"></span>' : ''}
        </div>
        <p>${item.time}</p>
      </article>
    `).join('');
  }

  const quickActionsEl = document.getElementById('quick-actions');
  if (quickActionsEl) {
    quickActionsEl.innerHTML = state.quickActions.map((item) => `<button type="button">${item}</button>`).join('');
  }

  initRevealItems();
  animateCounters();
}

function initRevealItems() {
  const nodes = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  nodes.forEach((node) => observer.observe(node));
}

function animateCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const duration = 900;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      counter.textContent = `${value}${target === 82 ? '%' : ''}`;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  });
}

function wireInteractions() {
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      const term = event.target.value.toLowerCase();
      const cards = document.querySelectorAll('.opportunity-card');
      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(term) ? '' : 'none';
      });
    });
  }

  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const mobileToggle = document.getElementById('mobile-toggle');

  sidebarToggle?.addEventListener('click', () => sidebar?.classList.toggle('collapsed'));
  mobileToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  document.querySelectorAll('.nav-item').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    });
  });

  const profileToggle = document.getElementById('profile-menu-toggle');
  const profileDropdown = document.getElementById('profile-dropdown');
  profileToggle?.addEventListener('click', () => {
    profileDropdown?.toggleAttribute('hidden');
  });

  document.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-action="view-saved-preview"]');
    if (viewButton) {
      window.location.href = 'saved-opportunities.html';
      return;
    }

    const removeButton = event.target.closest('[data-action="remove-saved-preview"]');
    if (removeButton) {
      const id = Number(removeButton.dataset.id);
      bookmarksManager.removeBookmark(id);
      toastManager.success('Opportunity removed from saved list.');
    }
  });

  const logoutButton = document.getElementById('logout-action');
  logoutButton?.addEventListener('click', (event) => {
    event.preventDefault();
    auth?.clearStoredUser?.();
    window.location.href = 'login.html';
  });

  const aiButton = document.getElementById('ai-fab');
  const aiPanel = document.getElementById('ai-panel');
  const aiForm = document.getElementById('ai-form');
  const aiInput = document.getElementById('ai-input');

  aiButton?.addEventListener('click', () => {
    aiPanel?.classList.toggle('open');
    aiButton.setAttribute('aria-expanded', aiPanel?.classList.contains('open') ? 'true' : 'false');
  });

  aiForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = aiInput?.value?.trim();
    const panelBody = document.getElementById('ai-panel-body');
    if (!panelBody || !value) return;

    const userBubble = document.createElement('div');
    userBubble.className = 'ai-bubble user';
    userBubble.textContent = value;
    panelBody.appendChild(userBubble);

    const assistantBubble = document.createElement('div');
    assistantBubble.className = 'ai-bubble assistant';
    assistantBubble.textContent = 'I can help shortlist relevant opportunities and surface the best next step for your profile.';
    panelBody.appendChild(assistantBubble);

    aiInput.value = '';
  });

  bookmarksManager.subscribe(() => {
    renderDashboard();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderDashboard();
  wireInteractions();
});
