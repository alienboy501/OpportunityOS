/**
 * Saved Opportunities Page
 * Manages display, filtering, sorting, and interaction with saved opportunities
 */

let currentView = 'grid'; // 'grid' or 'list'
let currentFilters = {
  search: '',
  category: 'all',
  country: 'all',
  sort: 'newest'
};

/**
 * Initialize page
 */
function initializeSavedOpportunitiesPage() {
  populateFilterOptions();
  renderSavedOpportunities();
  attachEventListeners();
  setupRealTimeSync();

  // Check auth
  const storedUser = window.OpportunityOSAuth?.getStoredUser?.() || JSON.parse(localStorage.getItem('currentUser') || 'null');
  const user = storedUser && typeof storedUser === 'object' ? storedUser : null;
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  setupDashboardNav();
  renderProfileButton();
}

/**
 * Setup real-time sync listener
 */
function setupRealTimeSync() {
  bookmarksManager.subscribe((action) => {
    if (action === 'added' || action === 'removed' || action === 'cleared' || action === 'synced') {
      populateFilterOptions();
      renderSavedOpportunities();
      updateBookmarkCount();
    }
  });
}

/**
 * Populate filter dropdowns
 */
function populateFilterOptions() {
  const bookmarks = bookmarksManager.getAllBookmarks();

  // Get unique categories
  const categories = [...new Set(bookmarks.map(b => b.category))].sort();
  const categorySelect = document.getElementById('saved-category-filter');
  categorySelect.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });

  // Get unique countries
  const countries = [...new Set(bookmarks.map(b => b.country))].sort();
  const countrySelect = document.getElementById('saved-country-filter');
  countrySelect.innerHTML = '<option value="all">All Countries</option>';
  countries.forEach(country => {
    const option = document.createElement('option');
    option.value = country;
    option.textContent = country;
    countrySelect.appendChild(option);
  });
}

/**
 * Render saved opportunities
 */
function renderSavedOpportunities() {
  const container = document.getElementById('saved-opportunities-container');
  const bookmarks = bookmarksManager.getFilteredBookmarks(currentFilters);

  populateFilterOptions();
  updateBookmarkCount();
  updateClearAllButton();

  // Empty state
  if (bookmarks.length === 0) {
    container.innerHTML = `
      <div class="empty-state-saved">
        <div class="empty-state-icon">★</div>
        <div class="empty-state-title">You haven't saved any opportunities yet.</div>
        <p class="empty-state-subtitle">
          Bookmark opportunities you're interested in to keep them in one place for easy access.
        </p>
        <div class="empty-state-action">
          <a href="opportunities.html" class="explore-btn">Explore Opportunities</a>
        </div>
      </div>
    `;
    return;
  }

  // Render opportunities
  const html = bookmarks.map((opp, index) => renderOpportunityCard(opp, index)).join('');
  container.innerHTML = html;

  // Re-apply view
  applyViewMode();

  // Add event listeners to remove buttons
  container.querySelectorAll('.remove-bookmark-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const oppId = parseInt(btn.dataset.opportunityId);
      bookmarksManager.removeBookmark(oppId);
      toastManager.success('Opportunity removed from saved list.');
    });
  });

  // Add event listeners to view/apply buttons
  container.querySelectorAll('.view-details-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const oppId = parseInt(btn.dataset.opportunityId);
      showOpportunityDetails(oppId);
    });
  });

  container.querySelectorAll('.apply-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      toastManager.info('Application feature coming soon!', { icon: '✦' });
    });
  });
}

/**
 * Render a single opportunity card
 */
function renderOpportunityCard(opp, index) {
  const deadline = opp.deadline || 'N/A';
  const skills = opp.skills ? opp.skills.join(', ') : 'No skills listed';

  return `
    <div class="saved-op-card" style="animation-delay: ${index * 50}ms;">
      <div class="saved-op-header">
        <div>
          <h3 class="saved-op-title">${escapeHtml(opp.title)}</h3>
          <p class="saved-op-org">${escapeHtml(opp.organization || 'Organization')}</p>
        </div>
        <span class="op-tag saved-status">★ Saved</span>
      </div>

      <div class="saved-op-meta">
        <span class="op-tag category">${escapeHtml(opp.category || 'Opportunity')}</span>
        <span class="op-tag">${escapeHtml(opp.country || 'Location')}</span>
        <span class="op-tag deadline">Deadline: ${escapeHtml(deadline)}</span>
        <span class="op-tag">${opp.type || 'Position'}</span>
      </div>

      <p style="margin: 8px 0 0 0; color: var(--text-muted, #8ab2cc); font-size: 14px; line-height: 1.5;">
        ${escapeHtml(opp.description || 'No description provided')}
      </p>

      <div style="font-size: 12px; color: var(--text-muted, #8ab2cc); margin-top: 4px;">
        <strong>Skills:</strong> ${escapeHtml(skills)}
      </div>

      <div class="saved-op-actions">
        <button class="op-action-btn primary view-details-btn" type="button" data-opportunity-id="${opp.id}">
          View Details
        </button>
        <button class="op-action-btn apply-btn" type="button" data-opportunity-id="${opp.id}">
          Apply
        </button>
        <button class="op-action-btn remove-bookmark-btn" type="button" data-opportunity-id="${opp.id}">
          Remove
        </button>
      </div>
    </div>
  `;
}

/**
 * Update bookmark count display
 */
function updateBookmarkCount() {
  const count = bookmarksManager.getAllBookmarks().length;
  const countEl = document.getElementById('bookmark-count');
  countEl.textContent = `${count} saved`;
}

/**
 * Update clear all button visibility
 */
function updateClearAllButton() {
  const count = bookmarksManager.getAllBookmarks().length;
  const btn = document.getElementById('clear-all-btn');
  btn.style.display = count > 0 ? 'inline-block' : 'none';
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
  // Search
  document.getElementById('saved-search-input').addEventListener('input', (e) => {
    currentFilters.search = e.target.value;
    renderSavedOpportunities();
  });

  // Category filter
  document.getElementById('saved-category-filter').addEventListener('change', (e) => {
    currentFilters.category = e.target.value;
    renderSavedOpportunities();
  });

  // Country filter
  document.getElementById('saved-country-filter').addEventListener('change', (e) => {
    currentFilters.country = e.target.value;
    renderSavedOpportunities();
  });

  // Sort
  document.getElementById('saved-sort').addEventListener('change', (e) => {
    currentFilters.sort = e.target.value;
    renderSavedOpportunities();
  });

  // View toggle
  document.getElementById('grid-view-btn').addEventListener('click', () => {
    currentView = 'grid';
    applyViewMode();
  });

  document.getElementById('list-view-btn').addEventListener('click', () => {
    currentView = 'list';
    applyViewMode();
  });

  // Clear all
  document.getElementById('clear-all-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to remove all saved opportunities? This cannot be undone.')) {
      bookmarksManager.clearAllBookmarks();
      toastManager.info('All saved opportunities cleared.');
    }
  });

  // Global search (from topbar)
  const globalSearch = document.getElementById('global-search');
  if (globalSearch) {
    globalSearch.addEventListener('input', (e) => {
      currentFilters.search = e.target.value;
      document.getElementById('saved-search-input').value = e.target.value;
      renderSavedOpportunities();
    });
  }

  // Sidebar toggle
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const mobileToggle = document.getElementById('mobile-toggle');
  const sidebar = document.getElementById('sidebar');

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      sidebar.style.transform = sidebar.style.transform === 'translateX(0)' ? 'translateX(-100%)' : 'translateX(0)';
    });
  }

  // Profile menu
  const profileMenuToggle = document.getElementById('profile-menu-toggle');
  const profileDropdown = document.getElementById('profile-dropdown');

  if (profileMenuToggle) {
    profileMenuToggle.addEventListener('click', () => {
      profileDropdown.hidden = !profileDropdown.hidden;
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logout-action');
  const logoutMenu = document.getElementById('logout-menu');

  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  if (logoutMenu) {
    logoutMenu.addEventListener('click', logout);
  }
}

/**
 * Apply view mode (grid vs list)
 */
function applyViewMode() {
  const container = document.getElementById('saved-opportunities-container');
  const gridBtn = document.getElementById('grid-view-btn');
  const listBtn = document.getElementById('list-view-btn');

  if (currentView === 'grid') {
    container.classList.remove('saved-op-list');
    container.classList.add('saved-op-grid');
    gridBtn.classList.add('active');
    listBtn.classList.remove('active');
  } else {
    container.classList.remove('saved-op-grid');
    container.classList.add('saved-op-list');
    gridBtn.classList.remove('active');
    listBtn.classList.add('active');

    // Add list-view class to cards
    container.querySelectorAll('.saved-op-card').forEach(card => {
      card.classList.add('list-view');
    });
  }
}

/**
 * Show opportunity details (placeholder for modal/detail view)
 */
function showOpportunityDetails(opportunityId) {
  const opp = bookmarksManager.getBookmark(opportunityId);
  if (!opp) return;

  toastManager.info(`Viewing: ${opp.title}`, { icon: '👁️' });
  // TODO: Implement full details view/modal
}

/**
 * Setup dashboard navigation
 */
function setupDashboardNav() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    if (item.href.includes('saved-opportunities')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

/**
 * Render profile button
 */
function renderProfileButton() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const profileBtn = document.querySelector('.profile-btn');
  if (profileBtn && user.name) {
    profileBtn.innerHTML = `<span class="avatar">${user.name.charAt(0)}</span><span>${user.name.split(' ')[0]}</span>`;
  }
}

/**
 * Logout function
 */
function logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('authToken');
  window.location.href = 'login.html';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSavedOpportunitiesPage);
} else {
  initializeSavedOpportunitiesPage();
}
