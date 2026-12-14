
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const form = $('heroForm');
  if (!form) return;

  const fields = {
    location: $('heroLocation'),
    latitude: $('heroLatitude'),
    longitude: $('heroLongitude'),
    elevation: $('heroElevation'),
    image: $('heroImage'),
    heading: $('heroHeading'),
    highlight: $('heroHighlight'),
    subtitle: $('heroSubtitle'),
    description: $('heroDescription'),
    status: $('heroStatus'),
    enabled: $('heroEnabled')
  };

  const message = $('heroMessage');
  const saveButton = $('saveHeroBtn');
  const resetButton = $('resetHeroBtn');

  let client = null;
  let originalData = null;

  function showMessage(text, type = '') {
    if (!message) return;
    message.textContent = text;
    message.dataset.state = type;
  }

  function setFormDisabled(disabled) {
    Object.values(fields).forEach((field) => {
      if (field) field.disabled = disabled;
    });

    if (saveButton) saveButton.disabled = disabled;
    if (resetButton) resetButton.disabled = disabled;
  }

  function fillForm(data) {
    fields.location.value = data.location || '';
    fields.latitude.value = data.latitude || '';
    fields.longitude.value = data.longitude || '';
    fields.elevation.value = data.elevation || '';
    fields.image.value = data.background_image_url || '';
    fields.heading.value = data.heading || '';
    fields.highlight.value = data.highlight_word || '';
    fields.subtitle.value = data.subtitle || '';
    fields.description.value = data.description || '';
    fields.status.value = data.status_text || '';
    fields.enabled.checked = data.is_enabled !== false;
  }

  async function checkOwnerAccess() {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();

    const user = sessionData?.session?.user;

    if (sessionError || !user) {
      throw new Error('Owner login পাওয়া যায়নি। আবার Login করুন।');
    }

    const { data: admin, error: adminError } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminError || !admin) {
      throw new Error('আপনার Owner access যাচাই করা যায়নি।');
    }

    return user;
  }

  async function loadHero() {
    showMessage('Loading Hero Settings...');
    setFormDisabled(true);

    const { data, error } = await client
      .from('hero_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      throw new Error('Hero Settings-এর initial row পাওয়া যায়নি।');
    }

    originalData = data;
    fillForm(data);
    showMessage('Hero Settings সফলভাবে লোড হয়েছে।', 'success');
    setFormDisabled(false);
  }

  async function saveHero(event) {
    event.preventDefault();

    if (!client || !originalData) {
      showMessage('প্রথমে Hero Settings লোড করুন।', 'error');
      return;
    }

    const payload = {
      location: fields.location.value.trim(),
      latitude: fields.latitude.value.trim(),
      longitude: fields.longitude.value.trim(),
      elevation: fields.elevation.value.trim(),
      background_image_url: fields.image.value.trim() || null,
      heading: fields.heading.value.trim(),
      highlight_word: fields.highlight.value.trim(),
      subtitle: fields.subtitle.value.trim(),
      description: fields.description.value.trim(),
      status_text: fields.status.value.trim(),
      is_enabled: fields.enabled.checked,
      updated_at: new Date().toISOString()
    };

    if (!payload.location || !payload.heading) {
      showMessage('Location এবং Main Heading পূরণ করুন।', 'error');
      return;
    }

    setFormDisabled(true);
    showMessage('Saving Hero Settings...');

    try {
      const { data: sessionData } = await client.auth.getSession();
      const user = sessionData?.session?.user;

      if (!user) throw new Error('আপনার Login session পাওয়া যায়নি।');

      payload.updated_by = user.id;

      const { data, error } = await client
        .from('hero_settings')
        .update(payload)
        .eq('id', 1)
        .select()
        .single();

      if (error) throw error;

      originalData = data;
      fillForm(data);
      showMessage('Hero Settings সফলভাবে Save হয়েছে।', 'success');

    } catch (error) {
      console.error('Hero save error:', error);
      showMessage(error.message || 'Save করা যায়নি।', 'error');
    } finally {
      setFormDisabled(false);
    }
  }

  async function start() {
    try {
      const config = window.MDF_SUPABASE_CONFIG || {};

      if (!window.supabase?.createClient || !config.url || !config.anonKey) {
        throw new Error('Supabase configuration পাওয়া যায়নি।');
      }

      client = window.mdfSupabase || window.supabase.createClient(
        config.url,
        config.anonKey,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      );

      await checkOwnerAccess();
      await loadHero();

    } catch (error) {
      console.error('Hero Manager error:', error);
      showMessage(error.message || 'Hero Manager চালু করা যায়নি।', 'error');
      setFormDisabled(true);
    }
  }

  form.addEventListener('submit', saveHero);

  resetButton?.addEventListener('click', () => {
    if (originalData) {
      fillForm(originalData);
      showMessage('Form আগের তথ্য দিয়ে Reset হয়েছে।');
    }
  });

  if (window.mdfSupabase) {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
})();

