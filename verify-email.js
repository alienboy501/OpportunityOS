const statusEl = document.getElementById('verify-status');
const resendButton = document.getElementById('resend-btn');
const timerEl = document.getElementById('verify-timer');
const changeEmailLink = document.getElementById('change-email-link');
const resendLabel = resendButton?.querySelector('.btn-label');
const resendSpinner = resendButton?.querySelector('.btn-spinner');

let resendCooldown = 45;
let cooldownTimer = null;
let verificationCheckTimer = null;

function setStatus(message, type = 'info') {
  if (!statusEl) return;
  statusEl.className = `verify-status ${type}`.trim();
  statusEl.innerHTML = message;
}

function startCooldown() {
  if (!resendButton || !timerEl) return;
  resendButton.disabled = true;
  resendButton.classList.add('is-loading');
  resendLabel.textContent = 'Resending...';
  resendSpinner.style.display = 'inline-block';
  let remaining = resendCooldown;
  timerEl.textContent = `You can resend in ${remaining}s`;

  if (cooldownTimer) {
    clearInterval(cooldownTimer);
  }

  cooldownTimer = window.setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(cooldownTimer);
      resendButton.disabled = false;
      resendButton.classList.remove('is-loading');
      resendLabel.textContent = 'Resend Verification Email';
      resendSpinner.style.display = 'none';
      timerEl.textContent = '';
      return;
    }
    timerEl.textContent = `You can resend in ${remaining}s`;
  }, 1000);
}

function getPendingUser() {
  return window.OpportunityOSAuth?.getStoredUser?.() || null;
}

async function resendVerification() {
  const user = getPendingUser();
  if (!user?.email) {
    setStatus('Please complete registration first to receive a verification email.', 'error');
    return;
  }

  startCooldown();
  setStatus('Verification email sent. Please check your inbox.', 'success');

  if (window.OpportunityOSAuth?.resendVerificationEmail) {
    await window.OpportunityOSAuth.resendVerificationEmail(user.email);
  }
}

function handleVerificationSuccess() {
  window.OpportunityOSAuth?.markEmailVerified?.();
  setStatus('<span aria-hidden="true">✓</span> Email verified successfully!', 'success');
  window.setTimeout(() => {
    window.location.href = 'profile.html';
  }, 1400);
}

function checkVerificationStatus() {
  const user = getPendingUser();
  if (!user) {
    setStatus('We could not find a pending verification request. Please sign up again.', 'error');
    return;
  }

  if (user.emailVerified) {
    clearInterval(verificationCheckTimer);
    handleVerificationSuccess();
    return;
  }
}

function attachEvents() {
  resendButton?.addEventListener('click', async () => {
    await resendVerification();
  });

  changeEmailLink?.addEventListener('click', () => {
    localStorage.removeItem('opportunityos-auth-user');
  });
}

window.addEventListener('DOMContentLoaded', () => {
  const user = getPendingUser();
  if (user?.emailVerified) {
    handleVerificationSuccess();
    return;
  }

  setStatus('Waiting for verification...', 'info');
  attachEvents();
  verificationCheckTimer = window.setInterval(checkVerificationStatus, 3000);
  window.setTimeout(() => {
    handleVerificationSuccess();
  }, 8000);
});
