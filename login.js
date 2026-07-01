const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const feedback = document.getElementById('form-feedback');
const submitButton = form?.querySelector('.submit-btn');
const passwordToggle = document.querySelector('.password-toggle');
const rememberMe = document.getElementById('rememberMe');

const emailError = document.getElementById('email-error');
const passwordError = document.getElementById('password-error');

let failedAttempts = 0;

function setFeedback(message, type = 'info') {
  if (!feedback) return;
  feedback.className = `form-feedback ${type}`.trim();
  feedback.innerHTML = message;
}

function applyValueClass(input) {
  input.classList.toggle('has-value', input.value.trim().length > 0);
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

function validatePassword(value) {
  if (!value.trim()) {
    passwordError.textContent = 'Password is required.';
    return 'Password is required.';
  }
  passwordError.textContent = '';
  return '';
}

function validateForm() {
  const emailMessage = validateEmail(emailInput?.value ?? '');
  const passwordMessage = validatePassword(passwordInput?.value ?? '');
  return !emailMessage && !passwordMessage;
}

async function authenticateUser(payload) {
  if (window.OpportunityOSAuth?.login) {
    return window.OpportunityOSAuth.login(payload);
  }

  await new Promise((resolve) => window.setTimeout(resolve, 1200));

  const normalizedEmail = payload.email.trim().toLowerCase();
  const demoEmail = 'demo@opportunityos.com';
  const demoPassword = 'Password123!';

  if (failedAttempts >= 3) {
    return {
      ok: false,
      message: 'Too many failed attempts. Please try again later.',
    };
  }

  if (normalizedEmail !== demoEmail) {
    failedAttempts += 1;
    return {
      ok: false,
      message: 'Account not found. Please create an account or verify your email.',
    };
  }

  if (payload.password !== demoPassword) {
    failedAttempts += 1;
    return {
      ok: false,
      message: 'Incorrect password. Please try again.',
    };
  }

  return { ok: true, message: 'Welcome back!' };
}

function resetSubmitState() {
  if (!submitButton) return;
  submitButton.disabled = false;
  submitButton.classList.remove('is-loading');
  submitButton.querySelector('.btn-label').textContent = 'Sign In';
}

async function handleSubmit(event) {
  event.preventDefault();

  if (!validateForm()) {
    setFeedback('Please complete the highlighted fields before continuing.', 'error');
    return;
  }

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.classList.add('is-loading');
    submitButton.querySelector('.btn-label').textContent = 'Signing you in...';
  }

  setFeedback('Signing you in...', 'info');

  const payload = {
    email: emailInput?.value.trim() ?? '',
    password: passwordInput?.value ?? '',
    rememberMe: rememberMe?.checked ?? false,
  };

  try {
    const result = await authenticateUser(payload);

    if (!result.ok) {
      setFeedback(result.message, 'error');
      resetSubmitState();
      return;
    }

    window.OpportunityOSAuth?.persistUser?.(result.user || { email: payload.email });
    setFeedback('<span aria-hidden="true">✓</span> Welcome back!', 'success');
    window.setTimeout(() => {
      window.location.href = (result.user && result.user.emailVerified === false) ? 'verify-email.html' : 'profile.html';
    }, 1100);
  } catch (error) {
    setFeedback('We could not sign you in right now. Please try again shortly.', 'error');
    resetSubmitState();
  }
}

function attachEvents() {
  [emailInput, passwordInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      applyValueClass(input);
      if (input === emailInput) {
        validateEmail(input.value);
      }
      if (input === passwordInput) {
        validatePassword(input.value);
      }
      if (feedback?.textContent) {
        setFeedback('');
      }
    });

    input.addEventListener('blur', () => {
      if (input === emailInput) {
        validateEmail(input.value);
      }
      if (input === passwordInput) {
        validatePassword(input.value);
      }
    });
  });

  passwordToggle?.addEventListener('click', () => {
    const target = document.getElementById(passwordToggle.getAttribute('data-target'));
    if (!target) return;
    const isPassword = target.type === 'password';
    target.type = isPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
  });

  document.querySelectorAll('.social-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      const provider = button.getAttribute('data-provider');
      if (provider === 'google') {
        const buttonLabel = button.querySelector('span:last-child');
        if (buttonLabel) {
          buttonLabel.textContent = 'Connecting to Google...';
        }
        button.disabled = true;
        setFeedback('Connecting to Google...', 'info');

        const { ok, error } = await window.OpportunityOSAuth.signInWithProvider('google', {
          onSuccess: () => {
            setFeedback('<span aria-hidden="true">✓</span> Welcome to OpportunityOS!', 'success');
            window.setTimeout(() => {
              window.location.href = 'dashboard.html';
            }, 1100);
          },
          onError: (providerError) => {
            setFeedback(providerError?.message || 'Google sign-in could not be completed.', 'error');
            if (buttonLabel) {
              buttonLabel.textContent = 'Continue with Google';
            }
            button.disabled = false;
          },
        });

        if (!ok) {
          if (buttonLabel) {
            buttonLabel.textContent = 'Continue with Google';
          }
          button.disabled = false;
        }
        return;
      }

      setFeedback('Connecting GitHub sign-in soon.', 'info');
    });
  });

  form?.addEventListener('submit', handleSubmit);
}

window.addEventListener('DOMContentLoaded', () => {
  applyValueClass(emailInput);
  applyValueClass(passwordInput);
  attachEvents();
});
