/**
 * Toast Notification System for OpportunityOS
 * Elegant, accessible toast notifications
 */

class ToastManager {
  constructor() {
    this.container = null;
    this.toasts = [];
    this.initializeContainer();
  }

  /**
   * Create and prepare the toast container
   * @private
   */
  initializeContainer() {
    if (document.getElementById('toast-container')) {
      this.container = document.getElementById('toast-container');
      return;
    }

    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    this.container.className = 'toast-container';
    this.container.setAttribute('aria-live', 'polite');
    this.container.setAttribute('aria-atomic', 'true');
    document.body.appendChild(this.container);
  }

  /**
   * Show a toast notification
   * @param {string} message - The message to display
   * @param {Object} options - { type, duration, icon, action }
   */
  show(message, options = {}) {
    const {
      type = 'info', // info, success, warning, error
      duration = 4000,
      icon = null,
      action = null
    } = options;

    const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    // Determine icon if not provided
    let displayIcon = icon;
    if (!displayIcon) {
      const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };
      displayIcon = icons[type] || '';
    }

    toast.innerHTML = `
      <div class="toast-content">
        ${displayIcon ? `<span class="toast-icon">${displayIcon}</span>` : ''}
        <span class="toast-message">${message}</span>
        ${action ? `<button class="toast-action" type="button">${action.label}</button>` : ''}
      </div>
      <button class="toast-close" type="button" aria-label="Close notification">✕</button>
    `;

    // Add close handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
      this.remove(toastId);
    });

    // Add action handler if provided
    if (action && action.callback) {
      toast.querySelector('.toast-action').addEventListener('click', () => {
        action.callback();
        this.remove(toastId);
      });
    }

    this.container.appendChild(toast);
    this.toasts.push(toastId);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('toast-enter');
    });

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        this.remove(toastId);
      }, duration);
    }

    return toastId;
  }

  /**
   * Show success toast
   */
  success(message, options = {}) {
    return this.show(message, { ...options, type: 'success' });
  }

  /**
   * Show error toast
   */
  error(message, options = {}) {
    return this.show(message, { ...options, type: 'error' });
  }

  /**
   * Show warning toast
   */
  warning(message, options = {}) {
    return this.show(message, { ...options, type: 'warning' });
  }

  /**
   * Show info toast
   */
  info(message, options = {}) {
    return this.show(message, { ...options, type: 'info' });
  }

  /**
   * Remove a toast by ID
   * @private
   */
  remove(toastId) {
    const toast = document.getElementById(toastId);
    if (!toast) return;

    toast.classList.remove('toast-enter');
    toast.classList.add('toast-exit');

    setTimeout(() => {
      toast.remove();
      this.toasts = this.toasts.filter(id => id !== toastId);
    }, 300);
  }

  /**
   * Clear all toasts
   */
  clearAll() {
    this.toasts.forEach(id => this.remove(id));
  }
}

// Create global singleton instance
const toastManager = new ToastManager();
