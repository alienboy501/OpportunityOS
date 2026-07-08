const applicationData = {
  stats: [
    { label: 'Total Applications', value: 14, icon: '▣', trend: '+2 this month' },
    { label: 'Submitted', value: 8, icon: '✓', trend: '+1 this week' },
    { label: 'Under Review', value: 4, icon: '⏳', trend: '2 urgent' },
    { label: 'Interview Scheduled', value: 2, icon: '🎧', trend: '1 tomorrow' },
    { label: 'Accepted', value: 1, icon: '★', trend: 'New win' },
    { label: 'Rejected', value: 1, icon: '✕', trend: 'Keep iterating' },
    { label: 'Draft Applications', value: 2, icon: '✎', trend: 'Ready to send' }
  ],
  applications: [
    {
      id: 1,
      title: 'Senior Product Designer',
      organization: 'Northstar AI',
      country: 'United States',
      category: 'Jobs',
      dateApplied: '2026-06-14',
      deadline: '2026-08-20',
      status: 'Under Review',
      lastUpdated: '2026-07-01',
      progress: 72,
      logo: 'N',
      workStyle: 'Remote',
      description: 'Design AI-native productivity flows for a global product team with strong systems thinking and interaction design experience.',
      requiredDocuments: ['Resume', 'Portfolio', 'Design Case Study'],
      submittedDocuments: ['Resume', 'Portfolio'],
      notes: 'Prepare to discuss systems thinking and AI UX strategy.',
      contact: { name: 'Amelia Chen', email: 'amelia@northstar.ai', phone: '+1 555 0198' },
      link: 'https://example.com/apply/northstar',
      timeline: ['Opportunity Saved', 'Application Started', 'Application Submitted', 'Under Review', 'Interview', 'Final Decision'],
      completedSteps: [true, true, true, true, false, false],
      interviewDate: '2026-07-10'
    },
    {
      id: 2,
      title: 'Global Climate Research Internship',
      organization: 'EcoLab',
      country: 'Canada',
      category: 'Internships',
      dateApplied: '2026-06-27',
      deadline: '2026-07-14',
      status: 'Interview Scheduled',
      lastUpdated: '2026-07-02',
      progress: 86,
      logo: 'E',
      workStyle: 'On-site',
      description: 'Join a research lab focused on climate resilience and sustainability analytics with mentorship support.',
      requiredDocuments: ['CV', 'Transcript', 'Reference Letter'],
      submittedDocuments: ['CV', 'Transcript'],
      notes: 'Review climate dataset approach and mention Python experience.',
      contact: { name: 'Mina Patel', email: 'mina@ecolab.org', phone: '+1 555 0144' },
      link: 'https://example.com/apply/ecolab',
      timeline: ['Opportunity Saved', 'Application Started', 'Application Submitted', 'Under Review', 'Interview', 'Final Decision'],
      completedSteps: [true, true, true, true, true, false],
      interviewDate: '2026-07-08'
    },
    {
      id: 3,
      title: 'Impact Innovation Scholarship',
      organization: 'BrightPath Foundation',
      country: 'Germany',
      category: 'Scholarships',
      dateApplied: '2026-05-20',
      deadline: '2026-09-01',
      status: 'Submitted',
      lastUpdated: '2026-06-25',
      progress: 58,
      logo: 'B',
      workStyle: 'Remote',
      description: 'Funding for students building scalable solutions in social impact technology.',
      requiredDocuments: ['Application Form', 'Project Pitch', 'Transcript'],
      submittedDocuments: ['Application Form', 'Project Pitch'],
      notes: 'Send follow-up if no response by end of July.',
      contact: { name: 'Theo Brooks', email: 'theo@brightpath.org', phone: '+49 30 555 1234' },
      link: 'https://example.com/apply/brightpath',
      timeline: ['Opportunity Saved', 'Application Started', 'Application Submitted', 'Under Review', 'Interview', 'Final Decision'],
      completedSteps: [true, true, true, false, false, false],
      interviewDate: ''
    },
    {
      id: 4,
      title: 'Open Science Research Grant',
      organization: 'Future Labs',
      country: 'Netherlands',
      category: 'Grants',
      dateApplied: '2026-07-01',
      deadline: '2026-10-05',
      status: 'Draft',
      lastUpdated: '2026-07-03',
      progress: 26,
      logo: 'F',
      workStyle: 'Remote',
      description: 'Support for research teams exploring trustworthy AI in public services.',
      requiredDocuments: ['Research Summary', 'Budget Plan'],
      submittedDocuments: [],
      notes: 'Draft the proposal summary and budget outline.',
      contact: { name: 'Lina Park', email: 'lina@futurelabs.nl', phone: '+31 20 555 0188' },
      link: 'https://example.com/apply/futurelabs',
      timeline: ['Opportunity Saved', 'Application Started', 'Application Submitted', 'Under Review', 'Interview', 'Final Decision'],
      completedSteps: [true, true, false, false, false, false],
      interviewDate: ''
    }
  ]
};

let applications = [];
let filters = { search: '', status: 'all', category: 'all', country: 'all', sort: 'newest' };
let activeApplicationId = null;

const auth = window.OpportunityOSAuth;
const currentUser = auth?.getStoredUser?.();

if (!currentUser) {
  window.location.replace('login.html');
} else if (!currentUser.emailVerified) {
  window.location.replace('verify-email.html');
}

function initializeApplicationsTracker() {
  applications = loadApplications();
  renderStats();
  renderFilters();
  renderApplications();
  renderUpcomingDeadlines();
  renderCalendar();
  attachEvents();
  revealItems();
}

function loadApplications() {
  const saved = localStorage.getItem('opportunityOS_applications');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.warn('Unable to parse applications data', error);
    }
  }

  const normalized = applicationData.applications.map((item) => ({ ...item, localOnly: true }));
  localStorage.setItem('opportunityOS_applications', JSON.stringify(normalized));
  return normalized;
}

function saveApplications() {
  localStorage.setItem('opportunityOS_applications', JSON.stringify(applications));
}

function buildStats() {
  const counts = {
    total: applications.length,
    submitted: applications.filter((item) => item.status === 'Submitted').length,
    underReview: applications.filter((item) => item.status === 'Under Review').length,
    interview: applications.filter((item) => item.status === 'Interview Scheduled').length,
    accepted: applications.filter((item) => item.status === 'Accepted').length,
    rejected: applications.filter((item) => item.status === 'Rejected').length,
    draft: applications.filter((item) => item.status === 'Draft').length
  };

  return [
    { label: 'Total Applications', value: counts.total, icon: '▣', trend: `${counts.total} active items` },
    { label: 'Submitted', value: counts.submitted, icon: '✓', trend: `${counts.submitted} sent` },
    { label: 'Under Review', value: counts.underReview, icon: '⏳', trend: `${counts.underReview} pending` },
    { label: 'Interview Scheduled', value: counts.interview, icon: '🎧', trend: `${counts.interview} upcoming` },
    { label: 'Accepted', value: counts.accepted, icon: '★', trend: 'Keep momentum' },
    { label: 'Rejected', value: counts.rejected, icon: '✕', trend: 'Learn and iterate' },
    { label: 'Draft Applications', value: counts.draft, icon: '✎', trend: `${counts.draft} in progress` }
  ];
}

function renderStats() {
  const container = document.getElementById('stats-grid');
  if (!container) return;

  const stats = buildStats();
  container.innerHTML = stats.map((item) => `
    <article class="stat-card card reveal">
      <div class="stat-icon">${item.icon}</div>
      <strong class="counter" data-target="${item.value}">0</strong>
      <span>${item.label}</span>
      <small style="color: var(--text-muted); font-size: 0.76rem;">${item.trend}</small>
    </article>
  `).join('');

  animateCounters();
}

function renderFilters() {
  const statusFilter = document.getElementById('status-filter');
  const categoryFilter = document.getElementById('category-filter');
  const countryFilter = document.getElementById('country-filter');

  const statusValues = [...new Set(applications.map((item) => item.status))];
  const categoryValues = [...new Set(applications.map((item) => item.category))];
  const countryValues = [...new Set(applications.map((item) => item.country))];

  statusFilter.innerHTML = '<option value="all">All statuses</option>' + statusValues.map((value) => `<option value="${value}">${value}</option>`).join('');
  categoryFilter.innerHTML = '<option value="all">All categories</option>' + categoryValues.map((value) => `<option value="${value}">${value}</option>`).join('');
  countryFilter.innerHTML = '<option value="all">All countries</option>' + countryValues.map((value) => `<option value="${value}">${value}</option>`).join('');
}

function getFilteredApplications() {
  const query = filters.search.toLowerCase();
  const filtered = applications.filter((item) => {
    const matchesSearch = !query || [item.title, item.organization, item.country, item.category].join(' ').toLowerCase().includes(query);
    const matchesStatus = filters.status === 'all' || item.status === filters.status;
    const matchesCategory = filters.category === 'all' || item.category === filters.category;
    const matchesCountry = filters.country === 'all' || item.country === filters.country;
    return matchesSearch && matchesStatus && matchesCategory && matchesCountry;
  });

  return sortApplications(filtered);
}

function sortApplications(items) {
  const sorted = [...items];
  switch (filters.sort) {
    case 'oldest':
      return sorted.sort((a, b) => parseDateValue(a.dateApplied) - parseDateValue(b.dateApplied));
    case 'deadline':
      return sorted.sort((a, b) => parseDateValue(a.deadline) - parseDateValue(b.deadline));
    case 'alphabetical':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'status':
      return sorted.sort((a, b) => a.status.localeCompare(b.status));
    case 'newest':
    default:
      return sorted.sort((a, b) => parseDateValue(b.dateApplied) - parseDateValue(a.dateApplied));
  }
}

function renderApplications() {
  const list = document.getElementById('applications-list');
  if (!list) return;

  renderStats();
  renderUpcomingDeadlines();
  renderCalendar();

  const filtered = getFilteredApplications();

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-state-card">
        <h3>You haven't submitted any applications yet.</h3>
        <p>Start exploring opportunities and track your next move from here.</p>
        <a class="primary-btn" href="opportunities.html" style="margin-top:12px; display:inline-block;">Explore Opportunities</a>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map((item) => `
    <article class="app-card reveal">
      <div class="app-card-head">
        <div style="display:flex; gap:10px; align-items:flex-start;">
          <div class="app-logo">${item.logo}</div>
          <div>
            <h3 style="margin:0 0 4px; font-size:1rem;">${item.title}</h3>
            <p style="margin:0; color:var(--text-muted); font-size:0.92rem;">${item.organization}</p>
          </div>
        </div>
        <span class="app-status-badge ${getStatusClass(item.status)}">${getStatusIcon(item.status)} ${item.status}</span>
      </div>

      <div class="meta-row">
        <span class="tag">${item.country}</span>
        <span class="tag">${item.category}</span>
        <span class="tag">${item.workStyle}</span>
      </div>

      <div class="meta-row" style="color: var(--text-muted); font-size:0.84rem;">
        <span>Applied ${formatDate(item.dateApplied)}</span>
        <span>Deadline ${formatDate(item.deadline)}</span>
      </div>

      <div class="app-progress">
        <div class="progress-track"><span class="progress-fill" style="width:${item.progress}%"></span></div>
        <strong>${item.progress}%</strong>
      </div>

      <div class="meta-row" style="color: var(--text-muted); font-size:0.84rem;">
        <span>Last updated ${formatDate(item.lastUpdated)}</span>
      </div>

      <div class="app-actions">
        <button class="inline-action" type="button" data-action="details" data-id="${item.id}">View Details</button>
        <button class="inline-action" type="button" data-action="notes" data-id="${item.id}">Notes</button>
        <button class="inline-action" type="button" data-action="withdraw" data-id="${item.id}">Withdraw</button>
      </div>
    </article>
  `).join('');
}

function renderUpcomingDeadlines() {
  const container = document.getElementById('upcoming-list');
  if (!container) return;

  const upcoming = [...applications]
    .sort((a, b) => parseDateValue(a.deadline) - parseDateValue(b.deadline))
    .slice(0, 5);

  container.innerHTML = upcoming.map((item) => {
    const daysLeft = daysBetween(new Date(), parseDateValue(item.deadline));
    const urgent = daysLeft <= 14;
    return `
      <article class="upcoming-item ${urgent ? 'urgent' : ''}">
        <div>
          <strong>${item.title}</strong>
          <p style="margin:4px 0 0; color: var(--text-muted); font-size:0.86rem;">${item.organization} • ${item.deadline}</p>
        </div>
        <span class="tag ${urgent ? 'urgent' : ''}">${daysLeft}d</span>
      </article>
    `;
  }).join('');
}

function renderCalendar() {
  const container = document.getElementById('calendar-grid');
  if (!container) return;

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  container.innerHTML = days.map((day) => `<div class="section-head" style="grid-column: span 1;"><strong>${day}</strong></div>`).join('');

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const dayOfWeek = (start.getDay() + 6) % 7;
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  for (let index = 0; index < dayOfWeek; index += 1) {
    container.innerHTML += '<div class="calendar-cell"></div>';
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = toLocalDateInputValue(new Date(today.getFullYear(), today.getMonth(), day));
    const hasEvent = applications.some((item) => item.deadline === date || item.interviewDate === date);
    container.innerHTML += `<div class="calendar-cell ${hasEvent ? 'has-event' : ''}"><strong>${day}</strong>${hasEvent ? '<div style="font-size:0.72rem; margin-top:6px; color:var(--cyan);">●</div>' : ''}</div>`;
  }
}

function attachEvents() {
  const topbarSearch = document.getElementById('app-search');
  const toolbarSearch = document.getElementById('applications-search-input');

  const syncSearch = (value) => {
    filters.search = value;
    if (toolbarSearch) toolbarSearch.value = value;
    if (topbarSearch) topbarSearch.value = value;
    renderApplications();
  };

  topbarSearch?.addEventListener('input', (event) => {
    syncSearch(event.target.value);
  });

  toolbarSearch?.addEventListener('input', (event) => {
    syncSearch(event.target.value);
  });

  document.getElementById('status-filter')?.addEventListener('change', (event) => {
    filters.status = event.target.value;
    renderApplications();
  });

  document.getElementById('category-filter')?.addEventListener('change', (event) => {
    filters.category = event.target.value;
    renderApplications();
  });

  document.getElementById('country-filter')?.addEventListener('change', (event) => {
    filters.country = event.target.value;
    renderApplications();
  });

  document.getElementById('sort-filter')?.addEventListener('change', (event) => {
    filters.sort = event.target.value;
    renderApplications();
  });

  document.addEventListener('click', (event) => {
    const detailsButton = event.target.closest('[data-action="details"]');
    if (detailsButton) {
      showDetails(Number(detailsButton.dataset.id));
      return;
    }

    const notesButton = event.target.closest('[data-action="notes"]');
    if (notesButton) {
      showNotesPanel(Number(notesButton.dataset.id));
      return;
    }

    const withdrawButton = event.target.closest('[data-action="withdraw"]');
    if (withdrawButton) {
      const applicationId = Number(withdrawButton.dataset.id);
      withdrawApplication(applicationId);
    }
  });

  document.getElementById('filter-toggle')?.addEventListener('click', () => {
    document.getElementById('toolbar-filters')?.classList.toggle('is-open');
  });

  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const mobileToggle = document.getElementById('mobile-toggle');
  sidebarToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));
  mobileToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  const profileToggle = document.getElementById('profile-menu-toggle');
  const profileDropdown = document.getElementById('profile-dropdown');
  profileToggle?.addEventListener('click', () => profileDropdown?.toggleAttribute('hidden'));

  const logoutMenu = document.getElementById('logout-menu');
  logoutMenu?.addEventListener('click', () => {
    window.OpportunityOSAuth?.clearStoredUser?.();
    window.location.href = 'login.html';
  });
}

function showDetails(applicationId) {
  const item = applications.find((entry) => entry.id === applicationId);
  const panel = document.getElementById('details-panel');
  if (!item || !panel) return;

  panel.classList.add('open');
  panel.innerHTML = `
    <div class="section-head">
      <div>
        <h3>${item.title}</h3>
        <p>${item.organization}</p>
      </div>
    </div>
    <p>${item.description}</p>
    <div class="meta-row">
      <span class="tag">Applied ${formatDate(item.dateApplied)}</span>
      <span class="tag">Deadline ${formatDate(item.deadline)}</span>
      <span class="tag">${item.country}</span>
    </div>
    <div class="timeline">
      ${item.timeline.map((step, index) => `
        <div class="timeline-item ${item.completedSteps[index] ? 'completed' : ''}">
          <span class="timeline-dot"></span>
          <span>${step}</span>
        </div>
      `).join('')}
    </div>
    <h4>Required documents</h4>
    <ul>${item.requiredDocuments.map((doc) => `<li>${doc}</li>`).join('')}</ul>
    <h4>Submitted documents</h4>
    <ul>${item.submittedDocuments.length ? item.submittedDocuments.map((doc) => `<li>${doc}</li>`).join('') : '<li>No documents submitted yet.</li>'}</ul>
    <h4>Notes</h4>
    <p>${item.notes}</p>
    <h4>Contact</h4>
    <p>${item.contact.name} • ${item.contact.email} • ${item.contact.phone}</p>
    <a class="primary-btn" href="${item.link}" target="_blank" rel="noreferrer" style="display:inline-block; margin-top:8px;">Open official link</a>
  `;
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showNotesPanel(applicationId) {
  const item = applications.find((entry) => entry.id === applicationId);
  const panel = document.getElementById('details-panel');
  if (!item || !panel) return;

  panel.classList.add('open');
  panel.innerHTML = `
    <div class="section-head">
      <div>
        <h3>Notes for ${item.title}</h3>
        <p>Store follow-ups and interview prep details.</p>
      </div>
    </div>
    <div class="notes-editor">
      <label for="notes-input">Personal notes</label>
      <textarea id="notes-input">${item.notes}</textarea>
      <button class="primary-btn" type="button" id="save-notes-btn">Save Notes</button>
    </div>
  `;

  panel.querySelector('#save-notes-btn')?.addEventListener('click', () => {
    const noteValue = panel.querySelector('#notes-input').value.trim();
    item.notes = noteValue;
    item.lastUpdated = new Date().toISOString().slice(0, 10);
    saveApplications();
    toastManager.success('Notes updated successfully.');
    renderApplications();
  });

  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function withdrawApplication(applicationId) {
  const item = applications.find((entry) => entry.id === applicationId);
  if (!item) return;
  item.status = 'Draft';
  item.progress = 20;
  item.lastUpdated = new Date().toISOString().slice(0, 10);
  item.notes = `${item.notes}\nWithdrawn from the application flow.`;
  saveApplications();
  renderApplications();
  toastManager.info('Application moved to draft state.');
}

function getStatusClass(status) {
  const map = {
    Draft: 'draft',
    Submitted: 'submitted',
    'Under Review': 'under-review',
    Shortlisted: 'shortlisted',
    'Interview Scheduled': 'interview',
    Accepted: 'accepted',
    Rejected: 'rejected'
  };
  return map[status] || '';
}

function getStatusIcon(status) {
  const map = {
    Draft: '✎',
    Submitted: '✓',
    'Under Review': '⏳',
    Shortlisted: '★',
    'Interview Scheduled': '🎧',
    Accepted: '✓',
    Rejected: '✕'
  };
  return map[status] || '•';
}

function parseDateValue(value) {
  if (!value) return new Date(0);
  const normalized = typeof value === 'string' && value.includes('T') ? value : `${value}T00:00:00`;
  return new Date(normalized);
}

function toLocalDateInputValue(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysBetween(start, end) {
  const difference = end.getTime() - start.getTime();
  return Math.max(0, Math.ceil(difference / (1000 * 60 * 60 * 24)));
}

function formatDate(value) {
  if (!value) return 'TBD';
  const date = parseDateValue(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

function animateCounters() {
  document.querySelectorAll('.counter').forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const duration = 900;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

function revealItems() {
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

window.addEventListener('DOMContentLoaded', () => {
  initializeApplicationsTracker();
});
