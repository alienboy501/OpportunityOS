const form = document.getElementById('reset-password-form');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmNewPassword');
const feedback = document.getElementById('form-feedback');
const submitButton = form?.querySelector('.submit-btn');
const passwordRequirements = Array.from(document.querySelectorAll('#password-requirements li'));
const passwordToggles = Array.from(document.querySelectorAll('.password-toggle'));
const newPasswordError = document.getElementById('newPassword-error');
const confirmPasswordError = document.getElementById('confirmNewPassword-error');

function setFeedback(message, type = 'info') {
  if (!feedback) return;
  feedback.className = `form-feedback ${type}`.trim();
  feedback.innerHTML = message;
}

function applyValueClass(input) {
  input.classList.toggle('has-value', input.value.trim().length > 0);
}

function checkPasswordStrength(value) {
  return [
    { id: 'length', passed: value.length >= 8 },
    { id: 'uppercase', passed: /[A-Z]/.test(value) },
    { id: 'lowercase', passed: /[a-z]/.test(value) },
    { id: 'number', passed: /\d/.test(value) },
    { id: 'special', passed: /[^A-Za-z0-9]/.test(value) },
  ];
}

function updatePasswordRequirements(value) {
  const checks = checkPasswordStrength(value);
  passwordRequirements.forEach((item) => {
    const rule = checks.find((entry) => entry.id === item.dataset.rule);
    item.classList.toggle('is-valid', Boolean(rule?.passed));
    const icon = item.querySelector('.requirement-icon');
    if (icon) {
      icon.textContent = rule?.passed ? '✓' : '•';
    }
  });
}

function validatePassword(value) {
  if (!value.trim()) {
    newPasswordError.textContent = 'New password is required.';
    return 'New password is required.';
  }
  const checks = checkPasswordStrength(value);
  if (checks.some((item) => !item.passed)) {
    newPasswordError.textContent = 'Password is too weak.';
    return 'Password is too weak.';
  }
  newPasswordError.textContent = '';
  return '';
}

function validateConfirmPassword(value) {
  if (!value.trim()) {
    confirmPasswordError.textContent = 'Please confirm your new password.';
    return 'Please confirm your new password.';
  }
  if (value !== newPasswordInput?.value) {
    confirmPasswordError.textContent = 'Passwords do not match.';
    return 'Passwords do not match.';
  }
  confirmPasswordError.textContent = '';
  return '';
}

async function updatePassword(password) {
  if (window.OpportunityOSAuth?.resetPassword) {
    return window.OpportunityOSAuth.resetPassword(password);
  }

  await new Promise((resolve) => window.setTimeout(resolve, 1000));
  return { ok: true };
}

function resetButtonState(isLoading) {
  if (!submitButton) return;
  submitButton.disabled = isLoading;
  submitButton.classList.toggle('is-loading', isLoading);
  submitButton.querySelector('.btn-label').textContent = isLoading ? 'Updating password...' : 'Update Password';
}

async function handleSubmit(event) {
  event.preventDefault();
  const passwordError = validatePassword(newPasswordInput?.value ?? '');
  const confirmError = validateConfirmPassword(confirmPasswordInput?.value ?? '');
  if (passwordError || confirmError) {
    setFeedback('Please fix the highlighted password issues before continuing.', 'error');
    return;
  }

  resetButtonState(true);
  setFeedback('Updating your password...', 'info');

  try {
    const result = await updatePassword(newPasswordInput?.value ?? '');
    if (!result.ok) {
      setFeedback(result.message || 'We could not update your password right now.', 'error');
      resetButtonState(false);
      return;
    }

    setFeedback('<span aria-hidden="true">✓</span> Your password has been updated successfully.', 'success');
    resetButtonState(false);
    window.setTimeout(() => {
      window.location.href = 'login.html';
    }, 1400);
  } catch (error) {
    setFeedback('We could not update your password right now. Please try again shortly.', 'error');
    resetButtonState(false);
  }
}

function attachEvents() {
  [newPasswordInput, confirmPasswordInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      applyValueClass(input);
      if (input === newPasswordInput) {
        updatePasswordRequirements(input.value);
        validatePassword(input.value);
      }
      if (input === confirmPasswordInput) {
        validateConfirmPassword(input.value);
      }
      if (feedback?.textContent) {
        setFeedback('');
      }
    });
  });

  passwordToggles.forEach((button) => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-target');
      const target = document.getElementById(targetId);
      if (!target) return;
      const isPassword = target.type === 'password';
      target.type = isPassword ? 'text' : 'password';
      button.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  });

  form?.addEventListener('submit', handleSubmit);
}

window.addEventListener('DOMContentLoaded', () => {
  applyValueClass(newPasswordInput);
  applyValueClass(confirmPasswordInput);
  updatePasswordRequirements(newPasswordInput?.value ?? '');
  attachEvents();
});
