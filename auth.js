/* MY DIGITAL FOOTPRINT - Supabase Auth + private profile UI */
(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const config = window.MDF_SUPABASE_CONFIG || {};
  const modal = $('#authModal');
  const openButton = $('#authOpenBtn');
  const closeButton = $('#authCloseBtn');
  const loginForm = $('#mdfLoginForm');
  const resetRequestForm = $('#mdfResetRequestForm');
  const recoveryForm = $('#mdfRecoveryForm');
  const forgotPasswordButton = $('#mdfForgotPasswordBtn');
  const backToLoginButton = $('#mdfBackToLoginBtn');
  const profileForm = $('#mdfProfileForm');
  const message = $('#mdfAuthMessage');
  const loginTab = $('#mdfLoginTab');
  const formsPanel = $('#mdfFormsPanel');
  const accountPanel = $('#mdfAccountPanel');
  const accountName = $('#mdfAccountName');
  const accountEmail = $('#mdfAccountEmail');
  const profileName = $('#mdfProfileName');
  const signOutButton = $('#mdfSignOutBtn');

  let client = null;
  let currentUser = null;
  let busy = false;
  let isRecoveringPassword = false;

  // Capture recovery markers before Supabase processes (and cleans) the URL.
  // Supports both implicit links (hash tokens) and PKCE links (query code).
  const recoveryUrl = (() => {
    try {
      const url = new URL(window.location.href);
      const query = url.searchParams;
      const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
      return {
        isRecovery: query.get('type') === 'recovery' || hash.get('type') === 'recovery' ||
          query.has('code') || (query.has('token_hash') && query.get('type') === 'recovery'),
        error: query.get('error_description') || hash.get('error_description') ||
          query.get('error') || hash.get('error') || ''
      };
    } catch (_) {
      return { isRecovery: false, error: '' };
    }
  })();

  function setMessage(text, kind = '') {
    if (!message) return;
    message.textContent = text || '';
    message.className = 'auth-message' + (kind ? ` ${kind}` : '');
  }

  function setBusy(value) {
    busy = value;
    document.querySelectorAll('#authModal button[type="submit"]').forEach((button) => {
      button.disabled = value;
      button.classList.toggle('is-loading', value);
    });
  }

  function showModal() {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (currentUser) showAccount();
    else showForms('login');
  }

  function hideModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setMessage('');
  }

  function showForms(mode) {
    if (formsPanel) formsPanel.hidden = false;
    if (accountPanel) accountPanel.hidden = true;
    const isLogin = mode === 'login';
    if (loginForm) loginForm.hidden = !(isLogin);
    if (resetRequestForm) resetRequestForm.hidden = mode !== 'reset';
    if (recoveryForm) recoveryForm.hidden = mode !== 'recovery';
    if (loginTab) loginTab.classList.toggle('active', isLogin);
    if (loginTab) loginTab.hidden = mode === 'reset' || mode === 'recovery';
    setMessage('');
  }

  function showRecoveryScreen(session) {
    if (!session?.user) return false;
    isRecoveringPassword = true;
    currentUser = session.user;
    refreshHeader();
    showModal();
    showForms('recovery');
    setMessage('Your reset link is verified. Choose a new password.', 'success');
    return true;
  }

  function showAccount() {
    if (formsPanel) formsPanel.hidden = true;
    if (accountPanel) accountPanel.hidden = false;
    if (currentUser) {
      const displayName = currentUser.user_metadata?.full_name || currentUser.email || 'Admin Account';
      if (accountName) accountName.textContent = displayName;
      if (accountEmail) accountEmail.textContent = currentUser.email || '';
      if (profileName) profileName.value = currentUser.user_metadata?.full_name || '';
    }
    setMessage('');
  }

  function refreshHeader() {
    if (!openButton) return;
    if (currentUser) {
      openButton.textContent = 'Admin Account';
      openButton.classList.add('signed-in');
      openButton.setAttribute('aria-label', 'Open my account');
    } else {
      openButton.textContent = 'Admin Login';
      openButton.classList.remove('signed-in');
      openButton.setAttribute('aria-label', 'Administrator sign in');
    }
  }

  async function syncProfile(user) {
    if (!client || !user) return { ok: false, error: new Error('No signed-in user.') };

    const { data, error } = await client
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', user.id)
      .maybeSingle();

    if (error) return { ok: false, error };
    if (data) return { ok: true, profile: data };

    const fullName = user.user_metadata?.full_name || '';
    const { data: inserted, error: insertError } = await client
      .from('profiles')
      .insert({ id: user.id, full_name: fullName, email: user.email || '' })
      .select('id, full_name, email')
      .single();

    if (insertError) {
      // Another auth event may have created this row at the same time.
      if (insertError.code === '23505') {
        const retry = await client.from('profiles')
          .select('id, full_name, email')
          .eq('id', user.id)
          .maybeSingle();
        if (!retry.error && retry.data) return { ok: true, profile: retry.data };
      }
      return { ok: false, error: insertError };
    }
    return { ok: true, profile: inserted };
  }

  async function applySession(user) {
    if (!user) {
      currentUser = null;
      refreshHeader();
      if (accountPanel) accountPanel.hidden = true;
      return false;
    }

    // Only an account explicitly listed in public.admin_users may access owner controls.
    // The table is readable only by its own authenticated user through RLS.
    const { data: adminGrant, error: adminError } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminError || !adminGrant) {
      currentUser = null;
      refreshHeader();
      await client.auth.signOut({ scope: 'local' });
      showModal();
      showForms('login');
      setMessage(
        adminError
          ? 'Admin access could not be verified. Please check the admin_users table, Data API exposure, and RLS policy.'
          : 'This account is not authorized as the website owner.',
        'error'
      );
      return false;
    }

    currentUser = user;
    refreshHeader();
    const result = await syncProfile(currentUser);
    if (result.ok) {
      const profile = result.profile || {};
      const name = profile.full_name || currentUser.user_metadata?.full_name || '';
      if (accountName) accountName.textContent = name || currentUser.email || 'My Account';
      if (accountEmail) accountEmail.textContent = currentUser.email || '';
      if (profileName) profileName.value = name;
    } else {
      console.error('Profile sync failed:', result.error);
      setMessage('You are signed in, but the profile could not be loaded. Check the profiles table policies.', 'error');
    }
    if (modal?.classList.contains('open')) showAccount();
    return true;
  }

  if (openButton) openButton.addEventListener('click', showModal);
  if (closeButton) closeButton.addEventListener('click', hideModal);
  if (modal) modal.addEventListener('click', (event) => {
    if (event.target === modal) hideModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal?.classList.contains('open')) hideModal();
  });
  if (loginTab) loginTab.addEventListener('click', () => showForms('login'));
  if (forgotPasswordButton) forgotPasswordButton.addEventListener('click', () => showForms('reset'));
  if (backToLoginButton) backToLoginButton.addEventListener('click', () => showForms('login'));

  if (!window.supabase?.createClient) {
    if (openButton) openButton.addEventListener('click', () => setMessage('Supabase library did not load. Check your internet connection and refresh the page.', 'error'));
    console.error('Supabase JS library is unavailable.');
    return;
  }

  const isConfigured = config.url && config.anonKey &&
    !config.url.includes('PASTE_YOUR_') && !config.anonKey.includes('PASTE_YOUR_');

  if (!isConfigured) {
    if (openButton) openButton.addEventListener('click', () => {
      showModal();
      showForms('login');
      setMessage('Supabase is not connected yet. Add the Project URL and anon/public key to supabase-config.js.', 'error');
    });
    console.warn('Add your Supabase Project URL and anon/public key in supabase-config.js.');
    return;
  }

  client = window.supabase.createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.mdfSupabase = client;

  loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;
    setBusy(true);
    setMessage('Signing in…');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMessage(error.message, 'error');
    const authorized = await applySession(data.user);
    if (!authorized) return;
    setMessage('Admin access verified. Signed in successfully.', 'success');
    window.setTimeout(hideModal, 800);
  });

  resetRequestForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const email = resetRequestForm.elements.email.value.trim();
    if (!email) return setMessage('Please enter your account email.', 'error');

    setBusy(true);
    setMessage('Sending password reset email…');
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    setBusy(false);
    if (error) return setMessage(error.message, 'error');
    setMessage('If this email belongs to an account, a password reset link has been sent. Check your inbox and spam folder.', 'success');
  });

  recoveryForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const password = recoveryForm.elements.password.value;
    const confirmPassword = recoveryForm.elements.confirm_password.value;
    if (password.length < 6) return setMessage('Password must be at least 6 characters.', 'error');
    if (password !== confirmPassword) return setMessage('The passwords do not match.', 'error');

    setBusy(true);
    setMessage('Updating your password…');
    const { error } = await client.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage(error.message, 'error');

    isRecoveringPassword = false;
    await client.auth.signOut();
    currentUser = null;
    refreshHeader();
    recoveryForm.reset();
    showForms('login');
    setMessage('Password updated successfully. Log in with your new password.', 'success');
  });


  profileForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!currentUser || busy) return;
    const fullName = profileForm.elements.full_name.value.trim();
    if (!fullName) return setMessage('Please enter your name.', 'error');
    setBusy(true);
    setMessage('Saving profile…');
    const { error } = await client
      .from('profiles')
      .update({ full_name: fullName, email: currentUser.email || '' })
      .eq('id', currentUser.id);
    setBusy(false);
    if (error) return setMessage(error.message, 'error');
    const { error: authError } = await client.auth.updateUser({ data: { full_name: fullName } });
    if (authError) console.warn('Profile metadata update warning:', authError.message);
    currentUser = { ...currentUser, user_metadata: { ...(currentUser.user_metadata || {}), full_name: fullName } };
    if (accountName) accountName.textContent = fullName;
    setMessage('Profile saved.', 'success');
  });

  signOutButton?.addEventListener('click', async () => {
    if (busy) return;
    setBusy(true);
    const { error } = await client.auth.signOut();
    setBusy(false);
    if (error) return setMessage(error.message, 'error');
    currentUser = null;
    refreshHeader();
    showForms('login');
    setMessage('You have signed out.', 'success');
    window.setTimeout(hideModal, 700);
  });

  client.auth.onAuthStateChange((event, session) => {
    // PASSWORD_RECOVERY is the normal Supabase signal. The URL marker is a
    // fallback for cases where the redirect event arrives before the UI is ready.
    if (event === 'PASSWORD_RECOVERY' || (recoveryUrl.isRecovery && session?.user)) {
      showRecoveryScreen(session);
      return;
    }
    // Defer profile calls to avoid doing additional Supabase requests inside the auth callback.
    Promise.resolve().then(() => {
      if (!isRecoveringPassword) applySession(session?.user || null);
    });
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) console.error('Session check failed:', error);
    const session = data?.session || null;

    // Some browser/version combinations restore the recovery session without
    // surfacing PASSWORD_RECOVERY to a listener registered during page startup.
    if (recoveryUrl.isRecovery && session?.user) {
      showRecoveryScreen(session);
      return;
    }

    if (recoveryUrl.error) {
      showModal();
      showForms('reset');
      setMessage('This password reset link could not be verified or has expired. Request a new reset email and open its newest link.', 'error');
      return;
    }

    if (!isRecoveringPassword) applySession(session?.user || null);
  });
})();
