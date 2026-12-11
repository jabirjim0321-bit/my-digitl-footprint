/* MY DIGITAL FOOTPRINT - Supabase Auth + private profile UI */
(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const config = window.MDF_SUPABASE_CONFIG || {};
  const modal = $('#authModal');
  const openButton = $('#authOpenBtn');
  const closeButton = $('#authCloseBtn');
  const loginForm = $('#mdfLoginForm');
  const signupForm = $('#mdfSignupForm');
  const profileForm = $('#mdfProfileForm');
  const message = $('#mdfAuthMessage');
  const loginTab = $('#mdfLoginTab');
  const signupTab = $('#mdfSignupTab');
  const formsPanel = $('#mdfFormsPanel');
  const accountPanel = $('#mdfAccountPanel');
  const accountName = $('#mdfAccountName');
  const accountEmail = $('#mdfAccountEmail');
  const profileName = $('#mdfProfileName');
  const signOutButton = $('#mdfSignOutBtn');

  let client = null;
  let currentUser = null;
  let busy = false;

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
    if (loginForm) loginForm.hidden = !isLogin;
    if (signupForm) signupForm.hidden = isLogin;
    if (loginTab) loginTab.classList.toggle('active', isLogin);
    if (signupTab) signupTab.classList.toggle('active', !isLogin);
    setMessage('');
  }

  function showAccount() {
    if (formsPanel) formsPanel.hidden = true;
    if (accountPanel) accountPanel.hidden = false;
    if (currentUser) {
      const displayName = currentUser.user_metadata?.full_name || currentUser.email || 'My Account';
      if (accountName) accountName.textContent = displayName;
      if (accountEmail) accountEmail.textContent = currentUser.email || '';
      if (profileName) profileName.value = currentUser.user_metadata?.full_name || '';
    }
    setMessage('');
  }

  function refreshHeader() {
    if (!openButton) return;
    if (currentUser) {
      openButton.textContent = 'My Account';
      openButton.classList.add('signed-in');
      openButton.setAttribute('aria-label', 'Open my account');
    } else {
      openButton.textContent = 'Log in';
      openButton.classList.remove('signed-in');
      openButton.setAttribute('aria-label', 'Log in or create an account');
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
    currentUser = user || null;
    refreshHeader();
    if (!currentUser) {
      if (accountPanel) accountPanel.hidden = true;
      return;
    }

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
  if (signupTab) signupTab.addEventListener('click', () => showForms('signup'));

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
    await applySession(data.user);
    setMessage('Signed in successfully.', 'success');
    window.setTimeout(hideModal, 800);
  });

  signupForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const fullName = signupForm.elements.full_name.value.trim();
    const email = signupForm.elements.email.value.trim();
    const password = signupForm.elements.password.value;
    const confirmPassword = signupForm.elements.confirm_password.value;
    if (password.length < 6) return setMessage('Password must be at least 6 characters.', 'error');
    if (password !== confirmPassword) return setMessage('The passwords do not match.', 'error');

    setBusy(true);
    setMessage('Creating your account…');
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    setBusy(false);
    if (error) return setMessage(error.message, 'error');

    if (data.session && data.user) {
      await applySession(data.user);
      setMessage('Account created successfully.', 'success');
      window.setTimeout(hideModal, 1000);
    } else {
      setMessage('Account created. Check your email and confirm the address, then log in.', 'success');
      signupForm.reset();
    }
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

  client.auth.getSession().then(({ data, error }) => {
    if (error) console.error('Session check failed:', error);
    applySession(data?.session?.user || null);
  });

  client.auth.onAuthStateChange((_event, session) => {
    // Defer profile calls to avoid doing additional Supabase requests inside the auth callback.
    Promise.resolve().then(() => applySession(session?.user || null));
  });
})();
