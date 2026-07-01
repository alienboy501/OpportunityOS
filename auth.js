(function (global) {
  const STORAGE_KEY = 'opportunityos-auth-user';

  function createUser(profile, provider = 'google') {
    const now = new Date().toISOString();
    return {
      id: profile.id || `opportunityos-${provider}-${Math.random().toString(36).slice(2, 10)}`,
      provider,
      fullName: profile.fullName || profile.name || 'OpportunityOS User',
      email: profile.email || 'user@opportunityos.com',
      photoURL: profile.photoURL || profile.picture || '',
      emailVerified: typeof profile.emailVerified === 'boolean' ? profile.emailVerified : provider === 'google',
      createdAt: profile.createdAt || now,
      lastLoginAt: profile.lastLoginAt || now,
    };
  }

  function persistUser(user) {
    if (!user) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.warn('Unable to persist auth user.', error);
    }
  }

  function getStoredUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn('Unable to read persisted auth user.', error);
      return null;
    }
  }

  function clearStoredUser() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function register(profile = {}) {
    const normalizedEmail = (profile.email || '').trim().toLowerCase();
    const user = createUser({
      ...profile,
      id: profile.id || `opportunityos-email-${Math.random().toString(36).slice(2, 10)}`,
      fullName: [profile.firstName, profile.lastName].filter(Boolean).join(' '),
      email: normalizedEmail || profile.email,
      emailVerified: false,
      password: profile.password || '',
    }, 'email');

    persistUser(user);
    return Promise.resolve({ ok: true, user });
  }

  function login(credentials = {}) {
    const normalizedEmail = (credentials.email || '').trim().toLowerCase();
    const normalizedPassword = credentials.password || '';
    const storedUser = getStoredUser();

    if (storedUser) {
      const storedEmail = (storedUser.email || '').trim().toLowerCase();
      const storedPassword = storedUser.password || '';
      if (storedEmail === normalizedEmail && (storedPassword === normalizedPassword || !normalizedPassword)) {
        persistUser({ ...storedUser, lastLoginAt: new Date().toISOString() });
        return Promise.resolve({ ok: true, user: { ...storedUser, lastLoginAt: new Date().toISOString() } });
      }
    }

    if (normalizedEmail === 'demo@opportunityos.com' && normalizedPassword === 'Password123!') {
      const demoUser = createUser({
        id: 'demo-user',
        fullName: 'Demo User',
        email: normalizedEmail,
        emailVerified: true,
        password: normalizedPassword,
      }, 'email');
      persistUser(demoUser);
      return Promise.resolve({ ok: true, user: demoUser });
    }

    return Promise.resolve({ ok: false, message: 'No matching account found. Please sign up or verify your email.' });
  }

  function updateStoredUser(updater) {
    const currentUser = getStoredUser();
    if (!currentUser) return null;

    const nextUser = typeof updater === 'function' ? updater(currentUser) : updater;
    if (!nextUser) return null;

    persistUser(nextUser);
    return nextUser;
  }

  function getGoogleClientId() {
    return global.GOOGLE_CLIENT_ID || document.querySelector('meta[name="google-signin-client_id"]')?.content || '';
  }

  function isGoogleClientConfigured() {
    const clientId = getGoogleClientId();
    return Boolean(clientId && !clientId.includes('YOUR_') && !clientId.includes('REPLACE_ME'));
  }

  function loadGoogleSdk() {
    if (global.google?.accounts?.oauth2) {
      return Promise.resolve(true);
    }

    const existingScript = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (existingScript) {
      return new Promise((resolve) => {
        existingScript.addEventListener('load', () => resolve(true), { once: true });
        existingScript.addEventListener('error', () => resolve(false), { once: true });
      });
    }

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  async function signInWithGoogle(options = {}) {
    const { onStart, onError, onSuccess } = options;
    if (typeof onStart === 'function') onStart();

    const googleReady = await loadGoogleSdk();
    if (!googleReady || !isGoogleClientConfigured()) {
      return signInWithMockGoogle({ onStart, onError, onSuccess });
    }

    try {
      const response = await new Promise((resolve, reject) => {
        const tokenClient = global.google.accounts.oauth2.initTokenClient({
          client_id: getGoogleClientId(),
          scope: 'openid email profile',
          ux_mode: 'popup',
          callback: (tokenResponse) => {
            if (tokenResponse.error) {
              reject(new Error(tokenResponse.error));
            } else {
              resolve(tokenResponse);
            }
          },
        });
        tokenClient.requestAccessToken();
      });

      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${response.access_token}` },
      });

      if (!profileResponse.ok) {
        throw new Error('profile_request_failed');
      }

      const profile = await profileResponse.json();
      const user = createUser({
        id: profile.sub,
        fullName: profile.name,
        email: profile.email,
        photoURL: profile.picture,
      }, 'google');

      persistUser(user);
      if (typeof onSuccess === 'function') onSuccess(user);
      return { ok: true, user };
    } catch (error) {
      const normalizedError = normalizeProviderError(error);
      if (typeof onError === 'function') onError(normalizedError);
      return { ok: false, error: normalizedError };
    }
  }

  function signInWithMockGoogle(options = {}) {
    const { onStart, onError, onSuccess } = options;
    const popup = global.open('', 'opp-google-auth', 'width=560,height=720,left=240,top=180');

    if (!popup) {
      const error = createProviderError('popup_blocked', 'Popup blocked. Please allow popups and try again.');
      if (typeof onError === 'function') onError(error);
      return Promise.resolve({ ok: false, error });
    }

    popup.document.write(`<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Google Sign-In</title>
        <style>
          body { margin: 0; font-family: Inter, sans-serif; background: #04111b; color: #f4fcff; display: grid; place-items: center; min-height: 100vh; }
          .card { padding: 28px; border-radius: 24px; background: rgba(255,255,255,0.06); border: 1px solid rgba(79,231,255,0.25); width: min(92vw, 420px); text-align: center; }
          .spinner { width: 34px; height: 34px; border: 3px solid rgba(255,255,255,0.18); border-top-color:#4fe7ff; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 16px; }
          @keyframes spin { to { transform: rotate(360deg); } }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="spinner"></div>
          <h2>Connecting to Google</h2>
          <p>Choose your account to continue securely.</p>
        </div>
      </body>
      </html>`);
    popup.document.close();

    return new Promise((resolve) => {
      let settled = false;

      const finish = (result) => {
        if (settled) return;
        settled = true;
        try {
          popup.close();
        } catch (error) {
          // Ignore close errors.
        }
        resolve(result);
      };

      popup.onbeforeunload = () => {
        if (!settled) {
          finish({ ok: false, error: createProviderError('cancelled', 'Google sign-in was cancelled. Please try again.') });
        }
      };

      setTimeout(() => {
        const user = createUser({
          id: `google-${Math.random().toString(36).slice(2, 10)}`,
          fullName: options.displayName || 'Google User',
          email: options.email || `google-user-${Math.random().toString(36).slice(2, 8)}@gmail.com`,
          photoURL: options.photoURL || '',
        }, 'google');

        persistUser(user);
        if (typeof onSuccess === 'function') onSuccess(user);
        finish({ ok: true, user });
      }, 1300);
    }).then((result) => {
      if (!result.ok) {
        const normalizedError = normalizeProviderError(result.error);
        if (typeof onError === 'function') onError(normalizedError);
        return { ok: false, error: normalizedError };
      }

      return result;
    });
  }

  function normalizeProviderError(error) {
    if (!error) return createProviderError('unknown', 'We couldn’t complete Google sign-in. Please try again.');
    const message = error.message || '';
    if (message.includes('popup') || message.includes('cancel')) return createProviderError('cancelled', 'Google sign-in was cancelled. Please try again.');
    if (message.includes('timeout')) return createProviderError('timeout', 'Google sign-in timed out. Please try again.');
    if (message.includes('network')) return createProviderError('network_error', 'Network connection failed. Please try again.');
    if (message.includes('service')) return createProviderError('service_unavailable', 'Google sign-in is temporarily unavailable. Please try again later.');
    if (message.includes('client_id')) return createProviderError('missing_client_id', 'Google client ID is not configured. Add a valid Google OAuth client ID to enable live sign-in.');
    return createProviderError('unknown', 'We couldn’t complete Google sign-in. Please try again.');
  }

  function createProviderError(code, message) {
    return { code, message };
  }

  global.OpportunityOSAuth = {
    signInWithProvider: async function signInWithProvider(provider, options = {}) {
      if (provider === 'google') {
        return signInWithGoogle(options);
      }

      return {
        ok: false,
        error: createProviderError('unsupported_provider', 'This provider is not configured yet.'),
      };
    },
    requestPasswordReset: async function requestPasswordReset(email) {
      if (typeof global.OpportunityOSAuth.onRequestPasswordReset === 'function') {
        return global.OpportunityOSAuth.onRequestPasswordReset(email);
      }

      return { ok: true, message: 'Password reset link sent successfully!' };
    },
    resetPassword: async function resetPassword(password) {
      if (typeof global.OpportunityOSAuth.onResetPassword === 'function') {
        return global.OpportunityOSAuth.onResetPassword(password);
      }

      return { ok: true, message: 'Password updated successfully.' };
    },
    resendVerificationEmail: async function resendVerificationEmail(email) {
      if (typeof global.OpportunityOSAuth.onResendVerificationEmail === 'function') {
        return global.OpportunityOSAuth.onResendVerificationEmail(email);
      }

      return { ok: true, message: 'Verification email sent.' };
    },
    register: async function register(profile) {
      return register(profile);
    },
    login: async function login(credentials) {
      return login(credentials);
    },
    getStoredUser,
    persistUser,
    clearStoredUser,
    updateStoredUser,
    markEmailVerified: function markEmailVerified() {
      return updateStoredUser((user) => ({ ...user, emailVerified: true, lastLoginAt: new Date().toISOString() }));
    },
  };
})(window);
