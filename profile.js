(function () {
  const STORAGE_KEY = 'opportunityos-profile-state';
  const DEFAULT_INTERESTS = ['AI & Automation', 'Design Systems', 'Career Growth', 'Research', 'Remote Work', 'Startups'];

  const defaultAvatar = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4fe7ff" />
          <stop offset="100%" stop-color="#2b7cff" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="36" fill="url(#g)" />
      <circle cx="100" cy="86" r="38" fill="rgba(255,255,255,0.92)" />
      <path d="M48 172c8-34 38-48 52-48s44 14 52 48" fill="rgba(255,255,255,0.86)" />
    </svg>
  `);

  const defaultState = {
    profile: {
      firstName: 'Ava',
      lastName: 'Chen',
      username: 'avachen',
      email: 'ava@opportunityos.com',
      phone: '+1 (415) 555-0102',
      country: 'United States',
      city: 'San Francisco',
      dob: '1997-06-14',
      educationLevel: 'Master’s',
      fieldOfStudy: 'Human-Computer Interaction',
      occupation: 'Product Designer',
      bio: 'Designing AI-first experiences that make career growth feel effortless.',
      photo: '',
      photoPosition: { x: 50, y: 50 },
      photoZoom: 1,
      skills: ['UI Systems', 'AI Strategy', 'Research'],
      interests: ['AI & Automation', 'Design Systems', 'Remote Work'],
      notifications: {
        jobs: true,
        scholarships: true,
        internships: true,
        competitions: false,
        weeklyRecommendations: true,
        email: true,
      },
      savedOpportunities: [
        { id: 1, title: 'AI Product Design Fellowship', type: 'Internship', tag: 'Remote' },
        { id: 2, title: 'Global Climate Accelerator', type: 'Grant', tag: 'Open now' },
        { id: 3, title: 'Future of Health Hackathon', type: 'Hackathon', tag: 'Hybrid' },
      ],
      stats: {
        opportunitiesViewed: 182,
        opportunitiesSaved: 24,
        applicationsSubmitted: 11,
        completion: 87,
        memberSince: 'Apr 2024',
        lastLogin: 'Today',
      },
      providers: ['Google', 'GitHub'],
      tfaEnabled: false,
    },
    activeSection: 'profile',
  };

  const state = {
    profile: JSON.parse(JSON.stringify(defaultState.profile)),
    activeSection: defaultState.activeSection,
  };

  const fieldConfig = {
    firstName: {
      label: 'First name',
      validator: (value) => value.trim().length >= 2 || 'Please enter a first name with at least 2 characters.',
    },
    lastName: {
      label: 'Last name',
      validator: (value) => value.trim().length >= 2 || 'Please enter a last name with at least 2 characters.',
    },
    username: {
      label: 'Username',
      validator: (value) => /^[a-z0-9_]{3,16}$/i.test(value.trim()) || 'Use 3-16 letters, numbers, or underscores.',
    },
    email: {
      label: 'Email',
      validator: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || 'Enter a valid email address.',
    },
    phone: {
      label: 'Phone',
      validator: (value) => !value.trim() || /^[+()\- 0-9]{7,20}$/.test(value.trim()) || 'Enter a valid phone number.',
    },
    country: {
      label: 'Country',
      validator: (value) => value.trim().length >= 2 || 'Please enter your country.',
    },
    city: {
      label: 'City',
      validator: (value) => value.trim().length >= 2 || 'Please enter your city.',
    },
    occupation: {
      label: 'Occupation',
      validator: (value) => value.trim().length >= 2 || 'Please enter your current occupation.',
    },
  };

  const refs = {};

  function init() {
    const currentUser = window.OpportunityOSAuth?.getStoredUser?.();
    if (!currentUser) {
      window.location.replace('login.html');
      return;
    }

    if (!currentUser.emailVerified) {
      window.location.replace('verify-email.html');
      return;
    }

    cacheRefs();
    hydrateState();
    bindEvents();
    render();
  }

  function cacheRefs() {
    refs.form = document.getElementById('profile-form');
    refs.saveButton = document.getElementById('save-profile-btn');
    refs.sidebarName = document.getElementById('sidebar-name');
    refs.sidebarUsername = document.getElementById('sidebar-username');
    refs.sidebarMemberSince = document.getElementById('sidebar-member-since');
    refs.heroName = document.getElementById('hero-name');
    refs.heroSubtitle = document.getElementById('hero-subtitle');
    refs.heroProfession = document.getElementById('hero-profession');
    refs.heroCountry = document.getElementById('hero-country');
    refs.heroBio = document.getElementById('hero-bio');
    refs.sidebarAvatar = document.getElementById('sidebar-avatar');
    refs.heroAvatar = document.getElementById('hero-avatar');
    refs.photoPreview = document.getElementById('photo-preview');
    refs.photoUpload = document.getElementById('photoUpload');
    refs.photoZoom = document.getElementById('photoZoom');
    refs.removePhotoButton = document.getElementById('remove-photo');
    refs.bio = document.getElementById('bio');
    refs.bioCounter = document.getElementById('bio-counter');
    refs.skillsList = document.getElementById('skills-list');
    refs.skillInput = document.getElementById('skillInput');
    refs.customInterestInput = document.getElementById('custom-interest-input');
    refs.interestOptions = document.getElementById('interest-options');
    refs.customInterestsList = document.getElementById('custom-interests-list');
    refs.savedList = document.getElementById('saved-opportunities-list');
    refs.notificationList = document.getElementById('notification-list');
    refs.providerList = document.getElementById('provider-list');
    refs.tfaToggle = document.getElementById('tfa-toggle');
    refs.toast = document.getElementById('toast');
    refs.mobileToggle = document.getElementById('mobile-nav-toggle');
    refs.sidebar = document.getElementById('profile-sidebar');
    refs.navItems = Array.from(document.querySelectorAll('.nav-item'));
    refs.editTrigger = document.querySelector('.edit-profile-trigger');
    refs.logoutButton = document.getElementById('logout-btn');
  }

  function hydrateState() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        state.profile = { ...JSON.parse(JSON.stringify(defaultState.profile)), ...parsed };
        state.profile.notifications = { ...defaultState.profile.notifications, ...(parsed.notifications || {}) };
        state.profile.savedOpportunities = parsed.savedOpportunities || defaultState.profile.savedOpportunities;
        state.profile.stats = { ...defaultState.profile.stats, ...(parsed.stats || {}) };
      } catch (error) {
        console.warn('Unable to load stored profile.', error);
      }
    }

    const authUser = window.OpportunityOSAuth?.getStoredUser?.();
    if (authUser) {
      state.profile.firstName = state.profile.firstName || authUser.fullName?.split(' ')[0] || 'User';
      state.profile.lastName = state.profile.lastName || authUser.fullName?.split(' ').slice(1).join(' ') || '';
      state.profile.email = authUser.email || state.profile.email;
      state.profile.username = state.profile.username || authUser.fullName?.toLowerCase().replace(/\s+/g, '') || 'user';
      state.profile.tfaEnabled = typeof authUser.tfaEnabled === 'boolean' ? authUser.tfaEnabled : state.profile.tfaEnabled;
      if (authUser.emailVerified) {
        refs.verificationPill = document.getElementById('verification-pill');
      }
    }
  }

  function bindEvents() {
    refs.form.addEventListener('submit', handleSubmit);
    refs.form.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => validateField(field.name));
      field.addEventListener('blur', () => validateField(field.name));
    });

    refs.photoUpload.addEventListener('change', handlePhotoUpload);
    refs.photoZoom.addEventListener('input', (event) => {
      state.profile.photoZoom = Number(event.target.value);
      applyPhotoTransform();
    });
    refs.removePhotoButton.addEventListener('click', removePhoto);
    document.querySelectorAll('.crop-btn').forEach((button) => {
      button.addEventListener('click', () => movePhoto(button.dataset.move));
    });

    refs.skillInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addSkill();
      }
    });
    document.getElementById('add-skill-btn').addEventListener('click', addSkill);
    document.getElementById('add-interest-btn').addEventListener('click', addCustomInterest);
    refs.customInterestInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addCustomInterest();
      }
    });

    refs.tfaToggle.addEventListener('change', (event) => {
      state.profile.tfaEnabled = event.target.checked;
      persist();
      showToast('Two-factor authentication preference saved.');
    });

    refs.mobileToggle.addEventListener('click', () => {
      refs.sidebar.classList.toggle('open');
      refs.mobileToggle.setAttribute('aria-expanded', String(refs.sidebar.classList.contains('open')));
    });

    refs.navItems.forEach((item) => {
      item.addEventListener('click', () => {
        refs.navItems.forEach((button) => button.classList.remove('active'));
        item.classList.add('active');
        const target = item.dataset.target;
        if (target) {
          document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (window.innerWidth <= 920) {
          refs.sidebar.classList.remove('open');
          refs.mobileToggle.setAttribute('aria-expanded', 'false');
        }
        if (item.id === 'logout-btn') {
          window.OpportunityOSAuth?.clearStoredUser?.();
          window.location.href = 'login.html';
        }
      });
    });

    refs.editTrigger?.addEventListener('click', () => {
      document.getElementById('firstName')?.focus();
    });
  }

  function render() {
    populateForm();
    renderSidebar();
    renderHero();
    renderStats();
    renderSkills();
    renderInterests();
    renderSavedOpportunities();
    renderNotifications();
    renderProviders();
    refs.tfaToggle.checked = state.profile.tfaEnabled;
    updateBioCounter();
    applyPhotoTransform();
  }

  function populateForm() {
    Object.entries(state.profile).forEach(([key, value]) => {
      if (key === 'notifications' || key === 'savedOpportunities' || key === 'stats' || key === 'providers' || key === 'tfaEnabled' || key === 'photoPosition' || key === 'photoZoom' || key === 'photo') {
        return;
      }
      const input = document.getElementById(key);
      if (input) {
        input.value = value || '';
      }
    });

    refs.bio.value = state.profile.bio || '';
    refs.photoZoom.value = state.profile.photoZoom || 1;
  }

  function renderSidebar() {
    refs.sidebarName.textContent = `${state.profile.firstName} ${state.profile.lastName}`.trim();
    refs.sidebarUsername.textContent = `@${state.profile.username}`;
    refs.sidebarMemberSince.textContent = state.profile.stats.memberSince;
    refs.sidebarAvatar.src = state.profile.photo || defaultAvatar;
    refs.heroAvatar.src = state.profile.photo || defaultAvatar;
    refs.photoPreview.src = state.profile.photo || defaultAvatar;
    refs.photoPreview.alt = `${state.profile.firstName} ${state.profile.lastName}`;
    const authUser = window.OpportunityOSAuth?.getStoredUser?.();
    if (authUser?.emailVerified) {
      refs.verificationPill = refs.verificationPill || document.getElementById('verification-pill');
      refs.verificationPill?.classList.remove('is-hidden');
      refs.verificationPill.textContent = '✓ Verified';
    }
  }

  function renderHero() {
    refs.heroName.textContent = `${state.profile.firstName} ${state.profile.lastName}`.trim();
    refs.heroSubtitle.textContent = `@${state.profile.username} • ${state.profile.city}, ${state.profile.country}`;
    refs.heroProfession.textContent = state.profile.occupation || 'OpportunityOS explorer';
    refs.heroCountry.textContent = state.profile.country || 'Worldwide';
    refs.heroBio.textContent = state.profile.bio || 'Crafting a more intentional career journey.';
  }

  function renderStats() {
    document.getElementById('stat-viewed').textContent = state.profile.stats.opportunitiesViewed;
    document.getElementById('stat-saved').textContent = state.profile.stats.opportunitiesSaved;
    document.getElementById('stat-applications').textContent = state.profile.stats.applicationsSubmitted;
    document.getElementById('stat-completion').textContent = `${state.profile.stats.completion}%`;
    document.getElementById('stat-member-since').textContent = state.profile.stats.memberSince;
    document.getElementById('stat-last-login').textContent = state.profile.stats.lastLogin;
  }

  function renderSkills() {
    refs.skillsList.innerHTML = '';
    const fragment = document.createDocumentFragment();
    state.profile.skills.forEach((skill) => {
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.innerHTML = `${skill} <button type="button" aria-label="Remove ${skill}">×</button>`;
      chip.querySelector('button').addEventListener('click', () => removeSkill(skill));
      fragment.appendChild(chip);
    });
    refs.skillsList.appendChild(fragment);
  }

  function renderInterests() {
    refs.interestOptions.innerHTML = '';
    const fragment = document.createDocumentFragment();
    DEFAULT_INTERESTS.forEach((interest) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `interest-chip ${state.profile.interests.includes(interest) ? 'active' : ''}`;
      button.textContent = interest;
      button.addEventListener('click', () => toggleInterest(interest));
      fragment.appendChild(button);
    });
    refs.interestOptions.appendChild(fragment);

    refs.customInterestsList.innerHTML = '';
    const customFragment = document.createDocumentFragment();
    state.profile.interests.filter((interest) => !DEFAULT_INTERESTS.includes(interest)).forEach((interest) => {
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.innerHTML = `${interest} <button type="button" aria-label="Remove ${interest}">×</button>`;
      chip.querySelector('button').addEventListener('click', () => removeInterest(interest));
      customFragment.appendChild(chip);
    });
    refs.customInterestsList.appendChild(customFragment);
  }

  function renderSavedOpportunities() {
    refs.savedList.innerHTML = '';
    const fragment = document.createDocumentFragment();
    state.profile.savedOpportunities.forEach((opportunity) => {
      const item = document.createElement('div');
      item.className = 'opportunity-item';
      item.innerHTML = `
        <div>
          <strong>${opportunity.title}</strong>
          <span>${opportunity.type} • ${opportunity.tag}</span>
        </div>
        <div class="opportunity-actions">
          <button class="btn btn-secondary" type="button">Open</button>
          <button class="btn btn-ghost" type="button" data-remove="${opportunity.id}">Remove</button>
        </div>
      `;
      item.querySelector('[data-remove]').addEventListener('click', () => removeSavedOpportunity(opportunity.id));
      item.querySelector('.btn-secondary').addEventListener('click', () => showToast(`${opportunity.title} opened.`));
      fragment.appendChild(item);
    });
    refs.savedList.appendChild(fragment);
  }

  function renderNotifications() {
    refs.notificationList.innerHTML = '';
    const notifications = [
      { key: 'jobs', label: 'Jobs' },
      { key: 'scholarships', label: 'Scholarships' },
      { key: 'internships', label: 'Internships' },
      { key: 'competitions', label: 'Competitions' },
      { key: 'weeklyRecommendations', label: 'Weekly recommendations' },
      { key: 'email', label: 'Email notifications' },
    ];

    const fragment = document.createDocumentFragment();
    notifications.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'setting-row';
      row.innerHTML = `
        <div>
          <strong>${item.label}</strong>
        </div>
        <label class="switch">
          <input type="checkbox" data-notification="${item.key}" ${state.profile.notifications[item.key] ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      `;
      row.querySelector('input').addEventListener('change', (event) => {
        state.profile.notifications[item.key] = event.target.checked;
        persist();
      });
      fragment.appendChild(row);
    });
    refs.notificationList.appendChild(fragment);
  }

  function renderProviders() {
    refs.providerList.textContent = state.profile.providers.join(' • ');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) {
      showToast('Please correct the highlighted fields first.');
      return;
    }

    collectFormValues();
    refs.saveButton.disabled = true;
    refs.saveButton.classList.add('is-loading');

    window.setTimeout(async () => {
      persist();
      if (typeof window.OpportunityOSProfileAPI?.saveProfile === 'function') {
        await window.OpportunityOSProfileAPI.saveProfile(state.profile);
      }
      render();
      refs.saveButton.disabled = false;
      refs.saveButton.classList.remove('is-loading');
      showToast('Changes saved successfully.');
    }, 900);
  }

  function collectFormValues() {
    state.profile.firstName = document.getElementById('firstName').value.trim();
    state.profile.lastName = document.getElementById('lastName').value.trim();
    state.profile.username = document.getElementById('username').value.trim();
    state.profile.email = document.getElementById('email').value.trim();
    state.profile.phone = document.getElementById('phone').value.trim();
    state.profile.country = document.getElementById('country').value.trim();
    state.profile.city = document.getElementById('city').value.trim();
    state.profile.dob = document.getElementById('dob').value;
    state.profile.educationLevel = document.getElementById('educationLevel').value.trim();
    state.profile.fieldOfStudy = document.getElementById('fieldOfStudy').value.trim();
    state.profile.occupation = document.getElementById('occupation').value.trim();
    state.profile.bio = refs.bio.value.trim();
    state.profile.photoZoom = Number(refs.photoZoom.value);
  }

  function validateField(fieldName) {
    const field = document.getElementById(fieldName);
    const errorTarget = document.getElementById(`${fieldName}-error`);
    if (!field || !errorTarget) return true;

    const value = field.value || '';
    const config = fieldConfig[fieldName];
    let message = '';
    if (config?.validator) {
      message = config.validator(value) === true ? '' : config.validator(value);
    }

    field.classList.toggle('invalid', Boolean(message));
    errorTarget.textContent = message;
    return !message;
  }

  function validateForm() {
    let isValid = true;
    Object.keys(fieldConfig).forEach((name) => {
      if (!validateField(name)) {
        isValid = false;
      }
    });
    return isValid;
  }

  function updateBioCounter() {
    const length = refs.bio.value.length;
    refs.bioCounter.textContent = `${length} / 300`;
    refs.bio.classList.toggle('invalid', length > 300);
  }

  function addSkill() {
    const nextSkill = refs.skillInput.value.trim();
    if (!nextSkill) return;
    state.profile.skills = [...new Set([...state.profile.skills, nextSkill])];
    refs.skillInput.value = '';
    renderSkills();
    persist();
  }

  function removeSkill(skill) {
    state.profile.skills = state.profile.skills.filter((entry) => entry !== skill);
    renderSkills();
    persist();
  }

  function toggleInterest(interest) {
    if (state.profile.interests.includes(interest)) {
      state.profile.interests = state.profile.interests.filter((entry) => entry !== interest);
    } else {
      state.profile.interests = [...state.profile.interests, interest];
    }
    renderInterests();
    persist();
  }

  function addCustomInterest() {
    const interest = refs.customInterestInput.value.trim();
    if (!interest) return;
    state.profile.interests = [...new Set([...state.profile.interests, interest])];
    refs.customInterestInput.value = '';
    renderInterests();
    persist();
  }

  function removeInterest(interest) {
    state.profile.interests = state.profile.interests.filter((entry) => entry !== interest);
    renderInterests();
    persist();
  }

  function removeSavedOpportunity(id) {
    state.profile.savedOpportunities = state.profile.savedOpportunities.filter((entry) => entry.id !== id);
    renderSavedOpportunities();
    persist();
  }

  function handlePhotoUpload(event) {
    const [file] = event.target.files || [];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profile.photo = reader.result;
      state.profile.photoPosition = { x: 50, y: 50 };
      state.profile.photoZoom = 1;
      refs.photoZoom.value = '1';
      applyPhotoTransform();
      renderSidebar();
      persist();
    };
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    state.profile.photo = '';
    state.profile.photoPosition = { x: 50, y: 50 };
    state.profile.photoZoom = 1;
    refs.photoZoom.value = '1';
    applyPhotoTransform();
    renderSidebar();
    persist();
  }

  function movePhoto(direction) {
    const step = 8;
    const next = { ...state.profile.photoPosition };
    if (direction === 'left') next.x = Math.max(20, next.x - step);
    if (direction === 'right') next.x = Math.min(80, next.x + step);
    if (direction === 'up') next.y = Math.max(20, next.y - step);
    if (direction === 'down') next.y = Math.min(80, next.y + step);
    state.profile.photoPosition = next;
    applyPhotoTransform();
  }

  function applyPhotoTransform() {
    const photo = refs.photoPreview;
    if (!photo) return;
    photo.style.setProperty('--zoom', String(state.profile.photoZoom || 1));
    photo.style.setProperty('--x', String(state.profile.photoPosition?.x || 50));
    photo.style.setProperty('--y', String(state.profile.photoPosition?.y || 50));
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile));
    if (typeof window.OpportunityOSProfileAPI?.saveProfile === 'function') {
      window.OpportunityOSProfileAPI.saveProfile(state.profile);
    }
  }

  function showToast(message) {
    refs.toast.textContent = message;
    refs.toast.classList.add('show');
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => refs.toast.classList.remove('show'), 2200);
  }

  window.OpportunityOSProfileAPI = {
    loadProfile: () => JSON.parse(JSON.stringify(state.profile)),
    saveProfile: async (profile) => {
      Object.assign(state.profile, profile);
      persist();
      return { ok: true, profile: state.profile };
    },
  };

  document.addEventListener('DOMContentLoaded', init);
  refs.bio?.addEventListener('input', updateBioCounter);
})();
