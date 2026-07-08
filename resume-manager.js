const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const STORAGE_KEY = 'opportunityOS_resumes';

let resumes = [];
let uploadInProgress = false;

function initializeResumeManager() {
  resumes = loadResumes();
  renderAll();
  attachEvents();
  revealItems();
}

function loadResumes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.warn('Unable to parse resumes', error);
    }
  }

  const initialResume = {
    id: crypto.randomUUID(),
    name: 'Alex_Resume_2026.pdf',
    type: 'PDF',
    size: '1.2 MB',
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDefault: true,
    previewText: 'Professional resume ready for future applications.',
    storage: 'Local placeholder',
    status: 'ready',
  };

  const normalized = [initialResume];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

function saveResumes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
}

function renderAll() {
  renderActiveResume();
  renderHistory();
  renderMatches();
}

function renderActiveResume() {
  const panel = document.getElementById('active-resume-panel');
  const actions = document.getElementById('active-actions');
  if (!panel || !actions) return;

  const activeResume = resumes.find((item) => item.isDefault) || resumes[0];

  if (!activeResume) {
    panel.innerHTML = `
      <div class="empty-state">
        <h3>You haven't uploaded a resume yet.</h3>
        <p style="color:var(--text-muted);">Upload your first resume to power future applications and AI insights.</p>
        <button class="primary-btn" id="upload-first" type="button" style="margin-top:12px;">Upload Your First Resume</button>
      </div>
    `;
    actions.innerHTML = '';
    return;
  }

  panel.innerHTML = `
    <div class="overview-item"><span>Active Resume</span><strong>${activeResume.name}</strong></div>
    <div class="overview-item"><span>File Type</span><strong>${activeResume.type}</strong></div>
    <div class="overview-item"><span>File Size</span><strong>${activeResume.size}</strong></div>
    <div class="overview-item"><span>Uploaded</span><strong>${formatDate(activeResume.uploadedAt)}</strong></div>
    <div class="overview-item"><span>Last Updated</span><strong>${formatDate(activeResume.updatedAt)}</strong></div>
    <div class="overview-item"><span>Status</span><strong>${activeResume.isDefault ? 'Default Resume' : 'Secondary Resume'}</strong></div>
  `;

  actions.innerHTML = `
    <button class="primary-btn" type="button" data-action="preview" data-id="${activeResume.id}">Preview</button>
    <button class="ghost-btn" type="button" data-action="download" data-id="${activeResume.id}">Download</button>
    <button class="ghost-btn" type="button" data-action="replace" data-id="${activeResume.id}">Replace</button>
    <button class="ghost-btn" type="button" data-action="delete" data-id="${activeResume.id}">Delete</button>
  `;
}

function renderHistory() {
  const list = document.getElementById('history-list');
  if (!list) return;

  if (!resumes.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h3>No resumes saved yet.</h3>
        <p style="color:var(--text-muted);">Your history will appear here as soon as you upload a document.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = resumes.map((resume) => `
    <article class="history-card reveal">
      <div>
        <strong>${resume.name}</strong>
        <div class="history-meta">${resume.type} • ${resume.size} • ${formatDate(resume.uploadedAt)}</div>
      </div>
      <div class="history-actions">
        <button class="inline-action" type="button" data-action="preview" data-id="${resume.id}">Preview</button>
        <button class="inline-action" type="button" data-action="download" data-id="${resume.id}">Download</button>
        <button class="inline-action" type="button" data-action="default" data-id="${resume.id}">Set Default</button>
        <button class="inline-action" type="button" data-action="delete" data-id="${resume.id}">Delete</button>
      </div>
    </article>
  `).join('');
}

function renderMatches() {
  const container = document.getElementById('best-matches');
  if (!container) return;

  const matches = [
    { title: 'Senior Product Designer', organization: 'Northstar AI', match: '94%' },
    { title: 'Climate Research Internship', organization: 'EcoLab', match: '88%' },
    { title: 'Global Policy Fellowship', organization: 'Civic Futures', match: '82%' },
  ];

  container.innerHTML = matches.map((item) => `
    <article class="match-card">
      <div>
        <strong>${item.title}</strong>
        <div style="color:var(--text-muted); margin-top:4px;">${item.organization}</div>
      </div>
      <div class="action-row">
        <span class="tag good">${item.match} match</span>
        <button class="primary-btn" type="button">Apply</button>
      </div>
    </article>
  `).join('');
}

function attachEvents() {
  document.getElementById('upload-trigger')?.addEventListener('click', () => {
    document.getElementById('resume-file-input')?.click();
  });

  document.getElementById('replace-trigger')?.addEventListener('click', () => {
    document.getElementById('resume-file-input')?.click();
  });

  document.getElementById('upload-dropzone')?.addEventListener('click', () => {
    if (!uploadInProgress) {
      document.getElementById('resume-file-input')?.click();
    }
  });

  document.getElementById('resume-file-input')?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
    event.target.value = '';
  });

  document.getElementById('upload-dropzone')?.addEventListener('dragover', (event) => {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
  });

  document.getElementById('upload-dropzone')?.addEventListener('dragleave', (event) => {
    event.currentTarget.classList.remove('drag-over');
  });

  document.getElementById('upload-dropzone')?.addEventListener('drop', (event) => {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  });

  document.getElementById('upload-dropzone')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      document.getElementById('resume-file-input')?.click();
    }
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const resumeId = button.dataset.id;

    if (action === 'preview') {
      openPreview(resumeId);
    } else if (action === 'download') {
      downloadResume(resumeId);
    } else if (action === 'delete') {
      deleteResume(resumeId);
    } else if (action === 'default') {
      setDefaultResume(resumeId);
    } else if (action === 'replace') {
      document.getElementById('resume-file-input')?.click();
    }
  });

  document.getElementById('close-preview')?.addEventListener('click', closePreview);
  document.getElementById('resume-preview-modal')?.addEventListener('click', (event) => {
    if (event.target.id === 'resume-preview-modal') {
      closePreview();
    }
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

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closePreview();
    }
  });
}

function handleFileSelection(file) {
  if (uploadInProgress) {
    toastManager.info('A resume upload is already in progress.');
    return;
  }

  if (!validateFile(file)) {
    return;
  }

  uploadInProgress = true;
  const progressBar = document.querySelector('#upload-progress span');
  const progressContainer = document.getElementById('upload-progress');
  const status = document.getElementById('upload-status');
  const uploadButton = document.getElementById('upload-trigger');
  const replaceButton = document.getElementById('replace-trigger');

  if (progressContainer) progressContainer.style.display = 'block';
  if (uploadButton) uploadButton.disabled = true;
  if (replaceButton) replaceButton.disabled = true;

  let percent = 0;
  const intervalId = window.setInterval(() => {
    percent = Math.min(100, percent + 12);
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (status) {
      status.textContent = `Uploading ${file.name} — ${percent}% complete`;
    }

    if (percent >= 100) {
      window.clearInterval(intervalId);
      finalizeUpload(file);
    }
  }, 180);
}

function finalizeUpload(file) {
  const status = document.getElementById('upload-status');
  const progressContainer = document.getElementById('upload-progress');
  const progressBar = document.querySelector('#upload-progress span');
  const uploadButton = document.getElementById('upload-trigger');
  const replaceButton = document.getElementById('replace-trigger');

  const newResume = {
    id: crypto.randomUUID(),
    name: file.name,
    type: getFileTypeLabel(file.type),
    size: formatBytes(file.size),
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDefault: resumes.length === 0,
    previewText: `Uploaded securely and prepared for future matching and AI analysis.`,
    storage: 'Planned cloud storage',
    status: 'ready',
  };

  resumes = [newResume, ...resumes.filter((resume) => resume.id !== newResume.id)];
  if (!resumes.some((resume) => resume.isDefault)) {
    resumes[0].isDefault = true;
  }
  resumes.forEach((resume, index) => {
    if (index !== 0) {
      resume.isDefault = false;
    }
  });

  saveResumes();
  renderAll();

  if (progressBar) progressBar.style.width = '100%';
  if (progressContainer) progressContainer.style.display = 'none';
  if (status) status.textContent = 'Resume uploaded successfully.';
  if (uploadButton) uploadButton.disabled = false;
  if (replaceButton) replaceButton.disabled = false;
  uploadInProgress = false;
  toastManager.success('Resume uploaded successfully.');
}

function validateFile(file) {
  const fileName = file.name.toLowerCase();
  const extension = fileName.split('.').pop() || '';
  const isAllowedExtension = ['pdf', 'doc', 'docx'].includes(extension);
  const isAllowedType = ALLOWED_TYPES.includes(file.type);

  if (!isAllowedExtension && !isAllowedType) {
    toastManager.error('Unsupported file type. Please upload a PDF, DOC, or DOCX file.');
    return false;
  }

  if (file.size > MAX_FILE_SIZE) {
    toastManager.error('File is too large. Maximum size is 8MB.');
    return false;
  }

  return true;
}

function openPreview(resumeId) {
  const resume = resumes.find((item) => item.id === resumeId);
  const modal = document.getElementById('resume-preview-modal');
  const title = document.getElementById('preview-title');
  const subtitle = document.getElementById('preview-subtitle');
  const content = document.getElementById('preview-content');
  if (!resume || !modal || !title || !subtitle || !content) return;

  title.textContent = resume.name;
  subtitle.textContent = `${resume.type} • ${resume.size}`;
  content.innerHTML = `
    <div style="text-align:left; width:100%;">
      <h4 style="margin-top:0;">Document preview</h4>
      <p>${resume.previewText}</p>
      <div class="overview-item"><span>File</span><strong>${resume.name}</strong></div>
      <div class="overview-item"><span>Storage</span><strong>${resume.storage}</strong></div>
      <div class="overview-item"><span>Last updated</span><strong>${formatDate(resume.updatedAt)}</strong></div>
    </div>
  `;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closePreview() {
  const modal = document.getElementById('resume-preview-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function downloadResume(resumeId) {
  const resume = resumes.find((item) => item.id === resumeId);
  if (!resume) return;
  toastManager.info(`Preparing ${resume.name} for download.`);
}

function deleteResume(resumeId) {
  const resume = resumes.find((item) => item.id === resumeId);
  if (!resume) return;

  resumes = resumes.filter((item) => item.id !== resumeId);
  if (!resumes.length) {
    saveResumes();
    renderAll();
    toastManager.success('Resume deleted.');
    return;
  }

  if (resume.isDefault && resumes.length) {
    resumes[0].isDefault = true;
  }

  saveResumes();
  renderAll();
  toastManager.success('Resume deleted.');
}

function setDefaultResume(resumeId) {
  resumes = resumes.map((resume) => ({ ...resume, isDefault: resume.id === resumeId }));
  saveResumes();
  renderAll();
  toastManager.success('Default resume updated.');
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

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeLabel(type) {
  if (type.includes('pdf')) return 'PDF';
  if (type.includes('wordprocessingml')) return 'DOCX';
  if (type.includes('msword')) return 'DOC';
  return 'Document';
}

initializeResumeManager();
