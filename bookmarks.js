/**
 * Bookmarks System for OpportunityOS
 * Manages saving/removing opportunities with localStorage persistence
 * Designed for easy backend integration (Firebase, Supabase, etc.)
 */

class BookmarksManager {
  constructor() {
    this.storageKey = 'opportunityOS_bookmarks';
    this.listeners = [];
    this.customEventName = 'opportunityos:bookmarks-changed';
    this.broadcastChannel = null;
    this.initializeStorage();
    this.setupCrossTabSync();
  }

  setupCrossTabSync() {
    if (typeof window === 'undefined') return;

    if ('BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel('opportunityos-bookmarks');
      this.broadcastChannel.onmessage = (event) => {
        if (event.data?.type === 'change' && event.data?.storageKey === this.storageKey) {
          this.notifyListeners('synced', null);
        }
      };
    }

    window.addEventListener('storage', (event) => {
      if (event.key === this.storageKey) {
        this.notifyListeners('synced', null);
      }
    });

    window.addEventListener(this.customEventName, (event) => {
      if (event.detail?.storageKey === this.storageKey) {
        this.notifyListeners('synced', null);
      }
    });
  }

  dispatchSync() {
    if (typeof window === 'undefined') return;

    window.dispatchEvent(new CustomEvent(this.customEventName, {
      detail: { storageKey: this.storageKey, timestamp: Date.now() }
    }));

    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({ type: 'change', storageKey: this.storageKey });
    }
  }

  /**
   * Initialize storage with default structure if not exists
   */
  initializeStorage() {
    if (!localStorage.getItem(this.storageKey)) {
      localStorage.setItem(this.storageKey, JSON.stringify({
        bookmarks: [],
        lastUpdated: new Date().toISOString()
      }));
    }
  }

  /**
   * Get all bookmarked opportunities
   * @returns {Array} Array of bookmarked opportunity objects
   */
  getAllBookmarks() {
    const data = JSON.parse(localStorage.getItem(this.storageKey) || '{"bookmarks": []}');
    return data.bookmarks || [];
  }

  /**
   * Check if an opportunity is bookmarked
   * @param {number|string} opportunityId - The ID of the opportunity
   * @returns {boolean}
   */
  isBookmarked(opportunityId) {
    const bookmarks = this.getAllBookmarks();
    return bookmarks.some(b => b.id === opportunityId);
  }

  /**
   * Get a specific bookmark by ID
   * @param {number|string} opportunityId
   * @returns {Object|null}
   */
  getBookmark(opportunityId) {
    const bookmarks = this.getAllBookmarks();
    return bookmarks.find(b => b.id === opportunityId) || null;
  }

  /**
   * Add bookmark (or update if exists)
   * @param {Object} opportunity - The opportunity object to bookmark
   * @returns {Object} The saved bookmark
   */
  addBookmark(opportunity) {
    const bookmarks = this.getAllBookmarks();
    
    // Remove if already exists (in case of update)
    const filtered = bookmarks.filter(b => b.id !== opportunity.id);
    
    const bookmark = {
      ...opportunity,
      savedAt: new Date().toISOString()
    };
    
    filtered.unshift(bookmark); // Add to front for "most recent first"
    
    this.saveToStorage(filtered);
    this.notifyListeners('added', bookmark);
    this.dispatchSync();
    
    return bookmark;
  }

  /**
   * Remove bookmark by opportunity ID
   * @param {number|string} opportunityId
   * @returns {boolean} True if removed, false if not found
   */
  removeBookmark(opportunityId) {
    const bookmarks = this.getAllBookmarks();
    const bookmark = bookmarks.find(b => b.id === opportunityId);
    
    if (!bookmark) return false;
    
    const filtered = bookmarks.filter(b => b.id !== opportunityId);
    this.saveToStorage(filtered);
    this.notifyListeners('removed', bookmark);
    this.dispatchSync();
    
    return true;
  }

  /**
   * Toggle bookmark status
   * @param {Object} opportunity
   * @returns {Object} { isBookmarked: boolean, bookmark: Object|null }
   */
  toggleBookmark(opportunity) {
    if (this.isBookmarked(opportunity.id)) {
      this.removeBookmark(opportunity.id);
      return { isBookmarked: false, bookmark: null };
    } else {
      const bookmark = this.addBookmark(opportunity);
      return { isBookmarked: true, bookmark };
    }
  }

  /**
   * Get bookmarks with search and filters
   * @param {Object} options - { search, category, sort }
   * @returns {Array} Filtered bookmarks
   */
  getFilteredBookmarks(options = {}) {
    let bookmarks = this.getAllBookmarks();

    // Search filter
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      bookmarks = bookmarks.filter(b =>
        b.title?.toLowerCase().includes(searchLower) ||
        b.organization?.toLowerCase().includes(searchLower) ||
        b.country?.toLowerCase().includes(searchLower) ||
        b.skills?.some(s => s.toLowerCase().includes(searchLower))
      );
    }

    // Category filter
    if (options.category && options.category !== 'all') {
      bookmarks = bookmarks.filter(b => b.category === options.category);
    }

    // Country filter
    if (options.country && options.country !== 'all') {
      bookmarks = bookmarks.filter(b => b.country === options.country);
    }

    // Sort
    if (options.sort) {
      bookmarks = this.sortBookmarks(bookmarks, options.sort);
    } else {
      // Default: newest first
      bookmarks = this.sortBookmarks(bookmarks, 'newest');
    }

    return bookmarks;
  }

  /**
   * Sort bookmarks
   * @param {Array} bookmarks
   * @param {string} sortType - 'newest', 'oldest', 'deadline'
   * @returns {Array}
   */
  sortBookmarks(bookmarks, sortType) {
    const sorted = [...bookmarks];

    switch (sortType) {
      case 'oldest':
        return sorted.reverse();
      case 'deadline':
        return sorted.sort((a, b) => {
          const dateA = this.parseDeadline(a.deadline);
          const dateB = this.parseDeadline(b.deadline);
          return dateA - dateB;
        });
      case 'newest':
      default:
        return sorted.sort((a, b) => {
          const timeA = new Date(a.savedAt).getTime();
          const timeB = new Date(b.savedAt).getTime();
          return timeB - timeA;
        });
    }
  }

  /**
   * Parse deadline string to Date
   * @param {string} deadlineStr
   * @returns {Date}
   */
  parseDeadline(deadlineStr) {
    if (!deadlineStr) return new Date(9999, 12, 31);
    
    const date = new Date(deadlineStr);
    return isNaN(date.getTime()) ? new Date(9999, 12, 31) : date;
  }

  /**
   * Get recently saved opportunities (for dashboard)
   * @param {number} limit - Number of items to return
   * @returns {Array}
   */
  getRecentBookmarks(limit = 3) {
    return this.getAllBookmarks().slice(0, limit);
  }

  /**
   * Get bookmark statistics
   * @returns {Object}
   */
  getStats() {
    const bookmarks = this.getAllBookmarks();
    const categories = {};
    
    bookmarks.forEach(b => {
      categories[b.category] = (categories[b.category] || 0) + 1;
    });

    return {
      totalBookmarks: bookmarks.length,
      byCategory: categories,
      lastBookmarked: bookmarks[0]?.savedAt || null
    };
  }

  /**
   * Clear all bookmarks
   */
  clearAllBookmarks() {
    this.saveToStorage([]);
    this.notifyListeners('cleared', null);
    this.dispatchSync();
  }

  /**
   * Save to localStorage
   * @private
   */
  saveToStorage(bookmarks) {
    const data = {
      bookmarks,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  /**
   * Register listener for bookmark changes
   * @param {Function} callback - Called with (action, bookmark)
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Notify all listeners of changes
   * @private
   */
  notifyListeners(action, bookmark) {
    this.listeners.forEach(listener => {
      try {
        listener(action, bookmark);
      } catch (error) {
        console.error('Error in bookmark listener:', error);
      }
    });
  }

  /**
   * Export bookmarks as JSON
   * @returns {string}
   */
  exportBookmarks() {
    return JSON.stringify(this.getAllBookmarks(), null, 2);
  }

  /**
   * Import bookmarks from JSON
   * @param {string} jsonStr
   * @returns {boolean} Success status
   */
  importBookmarks(jsonStr) {
    try {
      const bookmarks = JSON.parse(jsonStr);
      if (!Array.isArray(bookmarks)) throw new Error('Invalid format');
      
      this.saveToStorage(bookmarks);
      this.notifyListeners('imported', null);
      return true;
    } catch (error) {
      console.error('Import failed:', error);
      return false;
    }
  }

  /**
   * Backend integration point - override for real backend
   * @returns {Promise}
   */
  async syncWithBackend() {
    // Placeholder for future backend integration
    console.log('Sync with backend would happen here');
    return Promise.resolve();
  }
}

// Create global singleton instance
const bookmarksManager = new BookmarksManager();
