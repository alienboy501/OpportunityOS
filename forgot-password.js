const form = document.getElementById('forgot-password-form');
const emailInput = document.getElementById('resetEmail');
const feedback = document.getElementById('form-feedback');
const submitButton = form?.querySelector('.submit-btn');
const emailError = document.getElementById('resetEmail-error');

function setFeedback(message, type = 'info') {
  if (!feedback) return;
  feedback.className = `form-feedback ${type}`.trim();
  feedback.innerHTML = message;
}

function validateEmail(value) {
  if (!value.trim()) {
    emailError.textContent = 'Email is required.';
    return 'Email is required.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    emailError.textContent = 'Please enter a valid email address.';
    return 'Please enter a valid email address.';
  }
  emailError.textContent = '';
  return '';
}

async function requestResetLink(email) {
  if (window.OpportunityOSAuth?.requestPasswordReset) {
    return window.OpportunityOSAuth.requestPasswordReset(email);
  }

  await new Promise((resolve) => window.setTimeout(resolve, 1200));
  return { ok: true, message: 'Password reset link sent successfully!' };
}

function resetButtonState(isLoading) {
  if (!submitButton) return;
  submitButton.disabled = isLoading;
  submitButton.classList.toggle('is-loading', isLoading);
  submitButton.querySelector('.btn-label').textContent = isLoading ? 'Sending reset link...' : 'Send Reset Link';
}

async function handleSubmit(event) {
  event.preventDefault();
  const email = emailInput?.value?.trim() ?? '';
  const error = validateEmail(email);
  if (error) {
    setFeedback('Please enter a valid email address before continuing.', 'error');
    return;
  }

  resetButtonState(true);
  setFeedback('Sending reset link...', 'info');

  try {
    const result = await requestResetLink(email);
    if (!result.ok) {
      setFeedback(result.message || 'We could not send a reset link right now. Please try again.', 'error');
      resetButtonState(false);
      return;
    }

    setFeedback('<span aria-hidden="true">✓</span> Password reset link sent successfully!<br/>Please check your email and follow the instructions to create a new password.', 'success');
    resetButtonState(false);
  } catch (error) {
    setFeedback('We could not send a reset link right now. Please try again soon.', 'error');
    resetButtonState(false);
  }
}

function attachEvents() {
  emailInput?.addEventListener('input', () => {
    if (emailInput.value.trim()) {
      emailInput.classList.add('has-value');
    } else {
      emailInput.classList.remove('has-value');
    }
    validateEmail(emailInput.value);
    if (feedback?.textContent) {
      setFeedback('');
    }
  });

  form?.addEventListener('submit', handleSubmit);
}

window.addEventListener('DOMContentLoaded', () => {
  if (emailInput) {
    emailInput.classList.toggle('has-value', Boolean(emailInput.value));
  }
  attachEvents();
});
