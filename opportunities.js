const sampleData = {
  categories: [
    { name: 'Jobs', icon: '💼', count: 128 },
    { name: 'Internships', icon: '🧠', count: 74 },
    { name: 'Scholarships', icon: '🎓', count: 56 },
    { name: 'Grants', icon: '💰', count: 38 },
    { name: 'Competitions', icon: '🏅', count: 21 },
    { name: 'Hackathons', icon: '⚡', count: 18 },
    { name: 'Startup Funding', icon: '🚀', count: 12 },
    { name: 'Volunteer Opportunities', icon: '🤝', count: 29 }
  ],
  opportunities: [
    {
      id: 1,
      title: 'Senior Product Designer',
      organization: 'Northstar AI',
      country: 'United States',
      category: 'Jobs',
      deadline: 'Aug 20',
      description: 'Design AI-native productivity experiences for a global product team.',
      skills: ['UX Design', 'Figma', 'Research'],
      location: 'Remote',
      type: 'Full-time',
      pay: 'Paid',
      education: 'Bachelor',
      experience: 'Senior',
      responsibilities: ['Shape user journeys', 'Lead design reviews', 'Collaborate with engineers'],
      eligibility: ['3+ years product design experience', 'Portfolio of AI products'],
      benefits: ['Flexible schedule', 'Remote-first team', 'Learning budget'],
      process: 'Submit resume and portfolio through the apply flow.'
    },
    {
      id: 2,
      title: 'Global Climate Research Internship',
      organization: 'EcoLab',
      country: 'Canada',
      category: 'Internships',
      deadline: 'Jul 14',
      description: 'Join a research lab focused on climate resilience and sustainability analytics.',
      skills: ['Python', 'Data Analysis', 'Research'],
      location: 'On-site',
      type: 'Part-time',
      pay: 'Paid',
      education: 'Master',
      experience: 'Entry',
      responsibilities: ['Analyze datasets', 'Support field research', 'Write reports'],
      eligibility: ['Strong Python skills', 'Current graduate student'],
      benefits: ['Mentorship', 'Travel allowance', 'Certificate'],
      process: 'Apply with your CV and a short statement.'
    },
    {
      id: 3,
      title: 'Impact Innovation Scholarship',
      organization: 'BrightPath Foundation',
      country: 'Germany',
      category: 'Scholarships',
      deadline: 'Sep 01',
      description: 'Funding for students building scalable solutions in social impact technology.',
      skills: ['Leadership', 'Innovation', 'Communication'],
      location: 'Remote',
      type: 'Part-time',
      pay: 'Unpaid',
      education: 'Bachelor',
      experience: 'Entry',
      responsibilities: ['Submit proposal', 'Attend workshops', 'Present impact plan'],
      eligibility: ['Undergraduate or recent graduate', 'Motivated social impact project'],
      benefits: ['Tuition support', 'Mentorship', 'Community network'],
      process: 'Complete the scholarship form and upload your project pitch.'
    },
    {
      id: 4,
      title: 'Open Science Research Grant',
      organization: 'Future Labs',
      country: 'Netherlands',
      category: 'Grants',
      deadline: 'Oct 05',
      description: 'Support for research teams exploring trustworthy AI in public services.',
      skills: ['Research', 'Publishing', 'AI Ethics'],
      location: 'Remote',
      type: 'Full-time',
      pay: 'Paid',
      education: 'PhD',
      experience: 'Mid',
      responsibilities: ['Draft proposal', 'Coordinate pilot', 'Publish findings'],
      eligibility: ['Advanced research background', 'Open science commitment'],
      benefits: ['Project funding', 'Collaborative network', 'Conference support'],
      process: 'Submit your research summary and team details.'
    }
  ],
  recommendations: [
    { id: 101, title: 'AI Product Researcher', organization: 'OpenAI Studio', country: 'United Kingdom', category: 'Jobs', deadline: 'Aug 10', description: 'Work on user-centric AI product research for global markets.' },
    { id: 102, title: 'Data Science Fellowship', organization: 'Global Policy Lab', country: 'Singapore', category: 'Internships', deadline: 'Jul 27', description: 'Explore responsible AI and social impact analytics.' }
  ]
};

let opportunities = [];
let activeFilters = {};
let selectedOpportunity = null;

const assistantPrompts = [
  { label: 'Find scholarships in Canada.', prompt: 'Find scholarships in Canada.' },
  { label: 'Show remote software engineering jobs.', prompt: 'Show remote software engineering jobs.' },
  { label: 'Recommend internships for computer science students.', prompt: 'Recommend internships for computer science students.' },
  { label: 'Help improve my resume.', prompt: 'Help improve my resume.' },
  { label: 'Suggest career paths in Artificial Intelligence.', prompt: 'Suggest career paths in Artificial Intelligence.' },
  { label: 'Find startup funding opportunities.', prompt: 'Find startup funding opportunities.' }
];

const assistantQuickActions = [
  { label: 'Find Jobs', prompt: 'Find jobs that fit my background and remote work preferences.' },
  { label: 'Search Scholarships', prompt: 'Find scholarships for international students in tech.' },
  { label: 'Explore Internships', prompt: 'Recommend internships for computer science students.' },
  { label: 'Discover Grants', prompt: 'Suggest research grants for AI and climate projects.' },
  { label: 'Career Advice', prompt: 'Help me decide the next step in my career.' },
  { label: 'Resume Tips', prompt: 'Help improve my resume for product and AI roles.' }
];

const assistantFeatureCards = [
  { title: 'Resume Analysis', description: 'AI-powered resume scoring and improvement guidance.', meta: 'Coming soon' },
  { title: 'Career Path Recommendations', description: 'Tailored pathways based on skills and ambitions.', meta: 'Coming soon' },
  { title: 'Skills Gap Analysis', description: 'Identify gaps and map learning resources.', meta: 'Coming soon' },
  { title: 'Opportunity Matching Score', description: 'Measure fit across jobs, internships, and funding.', meta: 'Coming soon' },
  { title: 'Learning Roadmap', description: 'Turn goals into a milestone-based roadmap.', meta: 'Coming soon' },
  { title: 'Interview Preparation', description: 'Generate mock questions and coaching prompts.', meta: 'Coming soon' }
];

const assistantState = {
  conversations: [],
  activeConversationId: null
};

function initialize() {
  opportunities = sampleData.opportunities;
  renderCategories();
  renderRecommendations();
  renderOpportunities();
  populateFilters();
  attachEvents();
  initializeAssistant();
  revealItems();
}

function createConversationId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `conversation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimestamp(date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initializeAssistant() {
  const historyList = document.getElementById('assistant-history-list');
  if (!historyList) return;

  if (!assistantState.conversations.length) {
    assistantState.conversations = [
      {
        id: createConversationId(),
        title: 'Career launch',
        messages: [
          {
            role: 'assistant',
            content: 'I can help you discover jobs, internships, scholarships, grants, and learning resources. Tell me what you are aiming for.',
            timestamp: formatTimestamp(new Date())
          }
        ]
      }
    ];
    assistantState.activeConversationId = assistantState.conversations[0].id;
  }

  renderAssistantHistory();
  renderAssistantQuickActions();
  renderAssistantSuggestions();
  renderAssistantRecommendations();
  renderAssistantFeatures();
  renderAssistantMessages();
  attachAssistantEvents();
  updateAssistantWelcomeVisibility();
}

function getActiveConversation() {
  return assistantState.conversations.find((conversation) => conversation.id === assistantState.activeConversationId) || assistantState.conversations[0];
}

function renderAssistantHistory() {
  const historyList = document.getElementById('assistant-history-list');
  const conversation = getActiveConversation();
  if (!historyList || !assistantState.conversations.length) return;

  historyList.innerHTML = assistantState.conversations.map((item) => {
    const isActive = item.id === conversation?.id;
    const preview = item.messages.filter((message) => message.role === 'user').slice(-1)[0]?.content || item.messages[0]?.content || 'New conversation';
    const safePreview = escapeHtml(preview);
    return `
      <div class="assistant-history-item ${isActive ? 'active' : ''}">
        <button class="assistant-history-main" type="button" data-action="open" data-conversation-id="${item.id}">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${safePreview}</span>
        </button>
        <div class="assistant-history-controls">
          <button class="assistant-history-action" type="button" data-action="rename" data-conversation-id="${item.id}" aria-label="Rename conversation">✎</button>
          <button class="assistant-history-action" type="button" data-action="delete" data-conversation-id="${item.id}" aria-label="Delete conversation">🗑</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderAssistantQuickActions() {
  const container = document.getElementById('assistant-quick-actions');
  if (!container) return;
  container.innerHTML = assistantQuickActions.map((action) => `
    <button class="quick-action-btn" type="button" data-quick-action="${escapeHtml(action.prompt)}">${escapeHtml(action.label)}</button>
  `).join('');
}

function renderAssistantSuggestions() {
  const container = document.getElementById('assistant-suggestion-chips');
  if (!container) return;
  container.innerHTML = assistantPrompts.map((prompt) => `
    <button class="suggestion-chip" type="button" data-suggestion="${escapeHtml(prompt.prompt)}">${escapeHtml(prompt.label)}</button>
  `).join('');
}

function renderAssistantRecommendations(items = null) {
  const container = document.getElementById('assistant-side-list');
  if (!container) return;
  const recommendations = items || [
    { title: 'AI Product Researcher', subtitle: 'OpenAI Studio • United Kingdom', description: 'Research experiences for global AI products.' },
    { title: 'Climate Data Fellowship', subtitle: 'EcoLab • Canada', description: 'Build data skills for sustainability impact.' },
    { title: 'Impact Innovation Scholarship', subtitle: 'BrightPath Foundation • Germany', description: 'Funding for ambitious student-led ideas.' }
  ];

  container.innerHTML = recommendations.map((item) => `
    <div class="assistant-side-item">
      <strong>${escapeHtml(item.title)}</strong>
      <p>${escapeHtml(item.subtitle || item.category || 'Recommended for you')}</p>
      <p>${escapeHtml(item.description)}</p>
    </div>
  `).join('');
}

function renderAssistantFeatures() {
  const container = document.getElementById('assistant-feature-list');
  if (!container) return;
  container.innerHTML = assistantFeatureCards.map((item) => `
    <div class="assistant-feature-item">
      <strong>${escapeHtml(item.title)}</strong>
      <p>${escapeHtml(item.description)}</p>
      <p style="margin-top:4px; color: var(--cyan);">${escapeHtml(item.meta)}</p>
    </div>
  `).join('');
}

function renderAssistantMessages() {
  const chat = document.getElementById('assistant-chat');
  const conversation = getActiveConversation();
  if (!chat || !conversation) return;

  chat.innerHTML = conversation.messages.map((message) => {
    const isUser = message.role === 'user';
    return `
      <article class="assistant-message ${isUser ? 'user' : ''}">
        <div class="assistant-avatar">${isUser ? 'You' : 'AI'}</div>
        <div>
          <div class="assistant-bubble">${escapeHtml(message.content)}</div>
          <div class="assistant-timestamp">${escapeHtml(message.timestamp)}</div>
        </div>
      </article>
    `;
  }).join('');

  requestAnimationFrame(() => {
    chat.scrollTop = chat.scrollHeight;
  });
}

function updateAssistantWelcomeVisibility() {
  const welcome = document.getElementById('assistant-welcome');
  const conversation = getActiveConversation();
  if (!welcome || !conversation) return;
  const hasUserMessage = conversation.messages.some((message) => message.role === 'user');
  welcome.classList.toggle('is-hidden', hasUserMessage);
}

function showAssistantTyping() {
  const chat = document.getElementById('assistant-chat');
  if (!chat) return;
  chat.insertAdjacentHTML('beforeend', `
    <div class="assistant-typing" id="assistant-typing-indicator" aria-live="polite">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>
  `);
  chat.scrollTop = chat.scrollHeight;
}

function hideAssistantTyping() {
  const indicator = document.getElementById('assistant-typing-indicator');
  if (indicator) indicator.remove();
}

function buildRecommendationCards(query) {
  const normalized = query.toLowerCase();
  if (normalized.includes('scholarship')) {
    return [
      { title: 'Canada STEM Excellence Scholarship', subtitle: 'Scholarships • Canada', description: 'Funding for students building solutions in climate and health tech.' },
      { title: 'Global Impact Fellowship', subtitle: 'Scholarships • Remote', description: 'Leadership support for social impact projects.' }
    ];
  }
  if (normalized.includes('job') || normalized.includes('remote')) {
    return [
      { title: 'Senior Frontend Engineer', subtitle: 'Jobs • Remote', description: 'Build immersive AI-powered products with a global team.' },
      { title: 'Product Analyst', subtitle: 'Jobs • Hybrid', description: 'Shape product decision-making with experimental insights.' }
    ];
  }
  if (normalized.includes('intern')) {
    return [
      { title: 'Global Climate Research Internship', subtitle: 'Internships • Canada', description: 'Work with a research lab on sustainability analytics.' },
      { title: 'AI Product Internship', subtitle: 'Internships • Remote', description: 'Contribute to user research and prototyping.' }
    ];
  }
  if (normalized.includes('grant')) {
    return [
      { title: 'Open Science Research Grant', subtitle: 'Grants • Europe', description: 'Support for public-interest AI experimentation.' },
      { title: 'Climate Innovation Grant', subtitle: 'Grants • Global', description: 'Funding to bring climate tools to market.' }
    ];
  }
  return [
    { title: 'Career Growth Sprint', subtitle: 'Learning • Adaptive', description: 'Follow a personalized route for your next milestone.' },
    { title: 'AI Career Coaching', subtitle: 'Advice • Future-ready', description: 'Turn your interests into a practical professional plan.' }
  ];
}

function buildAssistantReply(query) {
  const normalized = query.toLowerCase();
  if (normalized.includes('scholarship')) {
    return 'I would shortlist scholarships focused on STEM leadership, globally mobile students, and high-impact projects. I can also refine the list by your country, field, and budget.';
  }
  if (normalized.includes('job') || normalized.includes('remote')) {
    return 'I am mapping roles that fit your profile and remote-work preferences. I would focus on product, software engineering, data, and AI-adjacent roles with strong growth potential.';
  }
  if (normalized.includes('intern')) {
    return 'For internships, I would prioritize programs that blend hands-on work, mentorship, and portfolio impact. That gives you strong experience while keeping the path realistic.';
  }
  if (normalized.includes('grant')) {
    return 'For funding opportunities, I would compare fit around mission, stage, and eligibility. The best results usually come from clear outcomes and a strong narrative.';
  }
  if (normalized.includes('resume')) {
    return 'A strong resume should emphasize measurable outcomes, relevant tools, and a clear story. I can help you improve structure, phrasing, and impact statements.';
  }
  if (normalized.includes('career path') || normalized.includes('artificial intelligence')) {
    return 'A strong AI career path usually combines technical depth with domain understanding. I would recommend building foundations in data, systems, and communication while keeping one specialization in view.';
  }
  return 'I can help you narrow this down into concrete next steps. Share your target role, interest area, or location and I will tailor the guidance.';
}

function sendAssistantMessage(messageText) {
  const input = document.getElementById('assistant-input');
  const text = (messageText || input?.value || '').trim();
  if (!text) return;

  const conversation = getActiveConversation();
  conversation.messages.push({ role: 'user', content: text, timestamp: formatTimestamp(new Date()) });
  conversation.title = text.length > 24 ? `${text.slice(0, 24)}…` : text;
  renderAssistantMessages();
  renderAssistantHistory();
  updateAssistantWelcomeVisibility();
  if (input) input.value = '';

  showAssistantTyping();
  window.setTimeout(() => {
    hideAssistantTyping();
    const reply = buildAssistantReply(text);
    conversation.messages.push({ role: 'assistant', content: reply, timestamp: formatTimestamp(new Date()) });
    renderAssistantMessages();
    renderAssistantRecommendations(buildRecommendationCards(text));
    updateAssistantWelcomeVisibility();
    toastManager.info('AI finished analyzing.', { icon: '🧠' });
    toastManager.success('Conversation saved.', { icon: '✓' });
    if (text.toLowerCase().includes('scholarship') || text.toLowerCase().includes('job') || text.toLowerCase().includes('grant')) {
      toastManager.info('New recommendation available.', { icon: '✨' });
    }
  }, 900);
}

function startNewConversation() {
  const newConversation = {
    id: createConversationId(),
    title: 'New conversation',
    messages: [
      {
        role: 'assistant',
        content: 'I am ready when you are. Ask me about a role, scholarship, internship, grant, or career plan.',
        timestamp: formatTimestamp(new Date())
      }
    ]
  };
  assistantState.conversations.unshift(newConversation);
  assistantState.activeConversationId = newConversation.id;
  renderAssistantHistory();
  renderAssistantMessages();
  updateAssistantWelcomeVisibility();
  toastManager.info('Conversation started.', { icon: '✨' });
}

function renameConversation(conversationId) {
  const conversation = assistantState.conversations.find((item) => item.id === conversationId);
  if (!conversation) return;
  const nextTitle = window.prompt('Rename conversation', conversation.title);
  if (nextTitle && nextTitle.trim()) {
    conversation.title = nextTitle.trim();
    renderAssistantHistory();
  }
}

function deleteConversation(conversationId) {
  const index = assistantState.conversations.findIndex((item) => item.id === conversationId);
  if (index === -1) return;
  const confirmed = window.confirm('Delete this conversation?');
  if (!confirmed) return;
  assistantState.conversations.splice(index, 1);
  if (assistantState.activeConversationId === conversationId) {
    assistantState.activeConversationId = assistantState.conversations[0]?.id || null;
  }
  renderAssistantHistory();
  renderAssistantMessages();
  updateAssistantWelcomeVisibility();
  toastManager.info('Conversation deleted.', { icon: '🗑️' });
}

function attachAssistantEvents() {
  const form = document.getElementById('assistant-form');
  const input = document.getElementById('assistant-input');
  const historyList = document.getElementById('assistant-history-list');
  const quickActions = document.getElementById('assistant-quick-actions');
  const suggestions = document.getElementById('assistant-suggestion-chips');
  const newChatButton = document.getElementById('assistant-new-chat');

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      sendAssistantMessage();
    });
  }

  if (input) {
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendAssistantMessage();
      }
    });
  }

  if (historyList) {
    historyList.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-action]');
      if (!actionButton) return;
      const action = actionButton.dataset.action;
      const conversationId = actionButton.dataset.conversationId;
      if (action === 'open') {
        assistantState.activeConversationId = conversationId;
        renderAssistantHistory();
        renderAssistantMessages();
        updateAssistantWelcomeVisibility();
        return;
      }
      if (action === 'rename') {
        renameConversation(conversationId);
        return;
      }
      if (action === 'delete') {
        deleteConversation(conversationId);
      }
    });
  }

  if (quickActions) {
    quickActions.addEventListener('click', (event) => {
      const button = event.target.closest('[data-quick-action]');
      if (!button) return;
      sendAssistantMessage(button.dataset.quickAction);
    });
  }

  if (suggestions) {
    suggestions.addEventListener('click', (event) => {
      const button = event.target.closest('[data-suggestion]');
      if (!button) return;
      sendAssistantMessage(button.dataset.suggestion);
    });
  }

  if (newChatButton) {
    newChatButton.addEventListener('click', startNewConversation);
  }

  document.querySelectorAll('[data-utility-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.utilityAction;
      if (action === 'voice') {
        toastManager.info('Voice input is coming soon.', { icon: '🎙️' });
      } else if (action === 'attach') {
        toastManager.info('File attachments will be enabled soon.', { icon: '📎' });
      }
    });
  });
}

function getOpportunityById(opportunityId) {
  return [...sampleData.opportunities, ...sampleData.recommendations].find((item) => item.id === opportunityId)
    || opportunities.find((item) => item.id === opportunityId)
    || null;
}

function renderCategories() {
  const container = document.getElementById('category-grid');
  container.innerHTML = sampleData.categories.map((category) => `
    <button class="category-card" type="button" data-category="${category.name}">
      <div>${category.icon}</div>
      <strong>${category.name}</strong>
      <span>${category.count} opportunities</span>
    </button>
  `).join('');
}

function renderRecommendations() {
  const container = document.getElementById('recommendations-list');
  container.innerHTML = sampleData.recommendations.map((item) => {
    const isBookmarked = bookmarksManager.isBookmarked(item.id);
    const bookmarkClass = isBookmarked ? 'bookmarked' : '';
    const pressed = isBookmarked ? 'true' : 'false';
    
    return `
      <article class="opportunity-card card op-card">
        <div class="top-row">
          <div>
            <h4>${item.title}</h4>
            <p>${item.organization}</p>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag">${item.category}</span>
            <button class="bookmark-btn ${bookmarkClass}" type="button" data-action="bookmark" data-id="${item.id}" aria-label="${isBookmarked ? 'Remove saved opportunity' : 'Save opportunity'}" aria-pressed="${pressed}" title="${isBookmarked ? 'Saved' : 'Save'}">
              <span class="icon-outline">☆</span>
              <span class="icon-fill">★</span>
            </button>
          </div>
        </div>
        <p>${item.description}</p>
        <div class="opportunity-meta">
          <span class="tag">${item.country}</span>
          <span class="tag">Deadline ${item.deadline}</span>
        </div>
        <div class="actions">
          <button class="inline-action" type="button">Share</button>
          <button class="inline-action" type="button">View</button>
        </div>
      </article>
    `;
  }).join('');
}

function populateFilters() {
  const countryFilter = document.getElementById('country-filter');
  const countries = [...new Set(opportunities.map((item) => item.country))];
  countryFilter.innerHTML = ['<option value="">All countries</option>', ...countries.map((country) => `<option value="${country}">${country}</option>`)].join('');

  const categoryFilters = document.getElementById('category-filters');
  const categories = [...new Set(opportunities.map((item) => item.category))];
  categoryFilters.innerHTML = categories.map((category) => `
    <label><input type="checkbox" class="category-checkbox" value="${category}" /> ${category}</label>
  `).join('');
}

function renderOpportunities() {
  const list = document.getElementById('opportunity-list');
  const filtered = getFilteredOpportunities();

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h4>No opportunities match your filters</h4>
        <p>Try broadening your search or adjusting the filters to uncover more matches.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map((item) => {
    const isBookmarked = bookmarksManager.isBookmarked(item.id);
    const bookmarkClass = isBookmarked ? 'bookmarked' : '';
    const pressed = isBookmarked ? 'true' : 'false';
    
    return `
      <article class="opportunity-card card op-card">
        <div class="top-row">
          <div>
            <h4>${item.title}</h4>
            <p>${item.organization}</p>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag">${item.category}</span>
            <button class="bookmark-btn ${bookmarkClass}" type="button" data-action="bookmark" data-id="${item.id}" aria-label="${isBookmarked ? 'Remove saved opportunity' : 'Save opportunity'}" aria-pressed="${pressed}" title="${isBookmarked ? 'Saved' : 'Save'}">
              <span class="icon-outline">☆</span>
              <span class="icon-fill">★</span>
            </button>
          </div>
        </div>
        <p>${item.description}</p>
        <div class="opportunity-meta">
          <span class="tag">${item.country}</span>
          <span class="tag">Deadline ${item.deadline}</span>
          <span class="tag">${item.location}</span>
          <span class="tag">${item.type}</span>
        </div>
        <div class="secondary-meta">
          ${item.skills.map((skill) => `<span class="tag">${skill}</span>`).join('')}
        </div>
        <div class="actions">
          <button class="inline-action" type="button" data-action="share" data-id="${item.id}">Share</button>
          <button class="inline-action" type="button" data-action="details" data-id="${item.id}">View Details</button>
          <button class="primary-btn" type="button" data-action="apply" data-id="${item.id}">Apply</button>
        </div>
      </article>
    `;
  }).join('');
}

function getFilteredOpportunities() {
  const searchTerm = (document.getElementById('search-input').value || '').trim().toLowerCase();
  const countryFilter = document.getElementById('country-filter').value;
  const deadlineFilter = document.getElementById('deadline-filter').value;
  const educationFilter = document.getElementById('education-filter').value;
  const experienceFilter = document.getElementById('experience-filter').value;
  const locationFilters = [...document.querySelectorAll('.filter-checkbox:checked')].map((input) => input.value);
  const categoryFilters = [...document.querySelectorAll('.category-checkbox:checked')].map((input) => input.value);

  return opportunities.filter((item) => {
    const matchesSearch = !searchTerm || [item.title, item.organization, item.country, item.category, ...item.skills].join(' ').toLowerCase().includes(searchTerm);
    const matchesCountry = !countryFilter || item.country === countryFilter;
    const matchesCategory = !categoryFilters.length || categoryFilters.includes(item.category);
    const matchesDeadline = !deadlineFilter || matchesDeadlineRange(item.deadline, deadlineFilter);
    const matchesEducation = !educationFilter || item.education === educationFilter;
    const matchesExperience = !experienceFilter || item.experience === experienceFilter;
    const matchesLocation = !locationFilters.length || locationFilters.includes(item.location);

    return matchesSearch && matchesCountry && matchesCategory && matchesDeadline && matchesEducation && matchesExperience && matchesLocation;
  });
}

function matchesDeadlineRange(deadline, range) {
  const normalized = deadline.toLowerCase();
  if (range === 'soon') return normalized.includes('jul') || normalized.includes('aug');
  if (range === 'month') return normalized.includes('sep') || normalized.includes('oct');
  return true;
}

function attachEvents() {
  document.getElementById('search-input').addEventListener('input', renderOpportunities);
  document.getElementById('country-filter').addEventListener('change', renderOpportunities);
  document.getElementById('deadline-filter').addEventListener('change', renderOpportunities);
  document.getElementById('education-filter').addEventListener('change', renderOpportunities);
  document.getElementById('experience-filter').addEventListener('change', renderOpportunities);
  document.querySelectorAll('.filter-checkbox').forEach((box) => box.addEventListener('change', renderOpportunities));
  document.querySelectorAll('.category-checkbox').forEach((box) => box.addEventListener('change', renderOpportunities));

  // Listen for bookmark changes and refresh the relevant views
  bookmarksManager.subscribe(() => {
    renderRecommendations();
    renderOpportunities();
  });

  document.addEventListener('click', (event) => {
    const target = event.target.closest('button[data-action]');
    if (!target) return;

    const action = target.dataset.action;
    const id = Number(target.dataset.id);
    if (!action || !id) return;

    if (action === 'details') {
      showDetails(id);
    } else if (action === 'apply') {
      showApplyConfirmation(id);
    } else if (action === 'bookmark') {
      handleBookmarkClick(target, id);
    } else if (action === 'share') {
      window.alert('Share link copied for future integration.');
    }
  });

  document.querySelectorAll('.category-card').forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      document.getElementById('search-input').value = category;
      renderOpportunities();
    });
  });

  const aiMatchButton = document.querySelector('.hero-actions .ghost-btn');
  if (aiMatchButton) {
    aiMatchButton.addEventListener('click', () => {
      const assistantInput = document.getElementById('assistant-input');
      if (assistantInput) {
        assistantInput.focus();
        assistantInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      toastManager.info('AI assistant ready. Ask for your next opportunity.', { icon: '✦' });
    });
  }
}

/**
 * Handle bookmark button click
 */
function handleBookmarkClick(button, opportunityId) {
  const opportunity = getOpportunityById(opportunityId);
  if (!opportunity) return;

  const wasBookmarked = bookmarksManager.isBookmarked(opportunityId);
  
  // Animate button
  button.classList.add('animating');
  setTimeout(() => {
    button.classList.remove('animating');
  }, 600);

  // Toggle bookmark
  const result = bookmarksManager.toggleBookmark(opportunity);

  // Show toast notification
  if (result.isBookmarked) {
    toastManager.success('Opportunity saved successfully.', {
      icon: '★',
      action: {
        label: 'View',
        callback: () => {
          window.location.href = 'saved-opportunities.html';
        }
      }
    });
  } else {
    toastManager.info('Opportunity removed from saved list.', { icon: '☆' });
  }
}

function showDetails(id) {
  const item = getOpportunityById(id);
  const sheet = document.getElementById('details-sheet');
  if (!item) return;
  sheet.classList.add('open');
  sheet.innerHTML = `
    <h3>${item.title}</h3>
    <p>${item.description}</p>
    <div class="opportunity-meta">
      <span class="tag">${item.organization}</span>
      <span class="tag">${item.country}</span>
      <span class="tag">Deadline ${item.deadline}</span>
      <span class="tag">${item.location}</span>
    </div>
    <h4>Responsibilities</h4>
    <ul>${item.responsibilities.map((entry) => `<li>${entry}</li>`).join('')}</ul>
    <h4>Eligibility</h4>
    <ul>${item.eligibility.map((entry) => `<li>${entry}</li>`).join('')}</ul>
    <h4>Benefits</h4>
    <ul>${item.benefits.map((entry) => `<li>${entry}</li>`).join('')}</ul>
    <p><strong>Application process:</strong> ${item.process}</p>
  `;
  sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showApplyConfirmation(id) {
  const item = getOpportunityById(id);
  if (!item) return;
  window.alert(`Application prepared for ${item.title}. Backend integration can be connected here.`);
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

window.addEventListener('DOMContentLoaded', initialize);
