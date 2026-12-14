/* MY DIGITAL FOOTPRINT — My Journey Timeline admin manager.
 * Uses only the existing authenticated Supabase client; no service-role key.
 * Data is stored in namespaced mdf_* columns on public.journey_timeline.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const BUCKET = 'mdf-public-media';
  const TABLE = 'journey_timeline';
  let client = null;
  let currentUser = null;
  let cachedRows = [];
  let currentCoverPath = '';

  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  function setMessage(message, type = '') {
    const node = $('journeyMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }
  function setImportMessage(message, type = '') {
    const node = $('legacyJourneyImportMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }
  function publicUrl(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
    if (path.startsWith('img/')) return path;
    const { data } = client.storage.from(BUCKET).getPublicUrl(path);
    return data?.publicUrl || '';
  }
  function safeFileName(name) {
    return String(name || 'journey-cover').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-90) || 'journey-cover';
  }
  function slug(value) {
    return String(value || 'journey').toLowerCase().normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'journey';
  }
  function planToText(plan) {
    if (!Array.isArray(plan)) return String(plan || '');
    return plan.map((entry, index) => {
      if (Array.isArray(entry)) return `${entry[0] || `Day ${index + 1}`} | ${entry[1] || ''}`;
      if (entry && typeof entry === 'object') return `${entry.day || `Day ${index + 1}`} | ${entry.detail || entry.description || entry.title || ''}`;
      return String(entry || '');
    }).join('\n');
  }
  function textToPlan(value) {
    return String(value || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line, index) => {
      const parts = line.split('|');
      return { day: (parts.shift() || `Day ${index + 1}`).trim(), detail: parts.join('|').trim() };
    });
  }
  function resetForm() {
    $('journeyForm')?.reset();
    $('journeyLegacyKey').value = '';
    $('journeyYear').value = String(new Date().getFullYear());
    $('journeyPublished').checked = true;
    currentCoverPath = '';
    $('journeyCurrentCoverWrap')?.classList.add('hidden');
    $('journeyCurrentCover')?.removeAttribute('src');
    $('journeyFormHeading').textContent = 'Add a journey';
    $('saveJourneyBtn').textContent = 'Save journey';
    setMessage('');
  }
  function renderList(rows) {
    const list = $('journeyList');
    const hint = $('journeyListHint');
    const count = $('journeyCount');
    if (!list) return;
    cachedRows = Array.isArray(rows) ? rows : [];
    count.textContent = String(cachedRows.length);
    hint.textContent = cachedRows.length
      ? `${cachedRows.length} journey item(s). Select Edit to update one.`
      : 'No journeys have been added yet.';
    list.replaceChildren();
    if (!cachedRows.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No journey timeline entries yet. Import the original five journeys or add a new one.';
      list.append(empty);
      return;
    }
    for (const row of cachedRows) {
      const card = document.createElement('article');
      card.className = 'journey-item';
      const url = publicUrl(row.mdf_cover_path);
      const image = document.createElement('img');
      image.className = 'journey-item-preview';
      image.alt = row.mdf_title || 'Journey cover photo';
      image.loading = 'lazy';
      if (url) image.src = url;
      else image.src = 'img/sajek.jpg';
      image.addEventListener('error', () => { image.style.display = 'none'; }, { once: true });
      const body = document.createElement('div');
      body.className = 'journey-item-body';
      const top = document.createElement('div');
      top.className = 'content-item-top';
      const identity = document.createElement('div');
      identity.className = 'content-item-identity';
      const title = document.createElement('strong');
      title.className = 'journey-item-title';
      title.textContent = row.mdf_title || '(Untitled journey)';
      const key = document.createElement('code');
      key.className = 'content-item-key';
      key.textContent = [row.mdf_year, row.mdf_legacy_key].filter(Boolean).join(' · ');
      identity.append(title, key);
      const status = document.createElement('span');
      status.className = row.mdf_is_published ? 'pill pill-published' : 'pill pill-draft';
      status.textContent = row.mdf_is_published ? 'Published' : 'Draft';
      top.append(identity, status);
      const meta = document.createElement('div');
      meta.className = 'journey-item-meta';
      meta.textContent = [row.mdf_date_en, row.mdf_location].filter(Boolean).join(' · ');
      const story = document.createElement('p');
      story.className = 'content-item-body';
      story.textContent = row.mdf_story_en || 'No story description.';
      const facts = document.createElement('div');
      facts.className = 'journey-item-meta';
      facts.textContent = [row.mdf_days ? `${row.mdf_days} days` : '', row.mdf_districts_count ? `${row.mdf_districts_count} districts` : '', row.mdf_companions].filter(Boolean).join(' · ');
      const actions = document.createElement('div');
      actions.className = 'content-item-actions';
      const edit = document.createElement('button');
      edit.type = 'button'; edit.className = 'btn btn-secondary btn-small'; edit.textContent = 'Edit';
      edit.addEventListener('click', () => loadIntoForm(row));
      const publish = document.createElement('button');
      publish.type = 'button'; publish.className = 'btn btn-secondary btn-small';
      publish.textContent = row.mdf_is_published ? 'Unpublish' : 'Publish';
      publish.addEventListener('click', () => togglePublish(row, publish));
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'btn btn-danger btn-small'; remove.textContent = 'Delete';
      remove.addEventListener('click', () => deleteJourney(row, remove));
      actions.append(edit, publish, remove);
      body.append(top, meta, story, facts, actions);
      card.append(image, body);
      list.append(card);
    }
  }
  async function loadJourneys() {
    const list = $('journeyList');
    list?.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty-state', textContent: 'Loading journeys from Supabase…' }));
    const { data, error } = await client.from(TABLE)
      .select('mdf_legacy_key,mdf_title,mdf_title_bn,mdf_year,mdf_date_en,mdf_date_bn,mdf_location,mdf_story_en,mdf_story_bn,mdf_cover_path,mdf_days,mdf_districts_count,mdf_companions,mdf_itinerary,mdf_is_published,mdf_sort_order,mdf_created_at,mdf_updated_at')
      .not('mdf_legacy_key', 'is', null)
      .order('mdf_sort_order', { ascending: true })
      .order('mdf_year', { ascending: false })
      .limit(100);
    if (error) {
      renderList([]);
      $('journeyListHint').textContent = 'Journey timeline could not be loaded.';
      $('journeyList').replaceChildren(Object.assign(document.createElement('p'), { className: 'empty-state error-text', textContent: `Could not load My Journey: ${error.message}. Run the supplied journey SQL setup first.` }));
      $('journeyCount').textContent = '—';
      return;
    }
    renderList(data || []);
  }
  function loadIntoForm(row) {
    $('journeyLegacyKey').value = row.mdf_legacy_key || '';
    $('journeyYear').value = row.mdf_year || '';
    $('journeyTitle').value = row.mdf_title || '';
    $('journeyTitleBn').value = row.mdf_title_bn || '';
    $('journeyDateEn').value = row.mdf_date_en || '';
    $('journeyDateBn').value = row.mdf_date_bn || '';
    $('journeyLocation').value = row.mdf_location || '';
    $('journeyStory').value = row.mdf_story_en || '';
    $('journeyStoryBn').value = row.mdf_story_bn || '';
    $('journeyDays').value = row.mdf_days ?? '';
    $('journeyDistricts').value = row.mdf_districts_count ?? '';
    $('journeyCompanions').value = row.mdf_companions || '';
    $('journeyPlan').value = planToText(row.mdf_itinerary);
    $('journeyPublished').checked = !!row.mdf_is_published;
    currentCoverPath = row.mdf_cover_path || '';
    const url = publicUrl(currentCoverPath);
    if (url) {
      $('journeyCurrentCover').src = url;
      $('journeyCurrentCoverWrap').classList.remove('hidden');
    } else {
      $('journeyCurrentCoverWrap').classList.add('hidden');
    }
    $('journeyFormHeading').textContent = 'Edit journey';
    $('saveJourneyBtn').textContent = 'Update journey';
    setMessage(`Editing “${row.mdf_title || row.mdf_legacy_key}”.`, 'info');
    $('journey-manager').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('journeyTitle').focus({ preventScroll: true });
  }
  async function uploadCover(file, legacyKey) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `journey-covers/${currentUser.id}/${Date.now()}-${safeFileName(legacyKey)}.${ext}`;
    const { error } = await client.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600', contentType: file.type || 'image/jpeg', upsert: false
    });
    if (error) throw error;
    return path;
  }
  async function saveJourney(event) {
    event.preventDefault();
    const key = $('journeyLegacyKey').value.trim();
    const year = $('journeyYear').value.trim();
    const title = $('journeyTitle').value.trim();
    if (!year || !title) {
      setMessage('Please enter the year and journey title.', 'error');
      return;
    }
    const button = $('saveJourneyBtn');
    button.disabled = true;
    button.textContent = 'Saving…';
    let nextCover = currentCoverPath || null;
    const file = $('journeyCoverFile').files?.[0];
    let uploadedPath = '';
    try {
      const newKey = key || `manual-${year}-${slug(title)}`;
      if (file) {
        uploadedPath = await uploadCover(file, newKey);
        nextCover = uploadedPath;
      }
      const payload = {
        mdf_legacy_key: newKey,
        mdf_title: title,
        title: title,
trip_year: Number.parseInt(year, 10),
        mdf_title_bn: $('journeyTitleBn').value.trim(),
        mdf_year: year,
        mdf_date_en: $('journeyDateEn').value.trim(),
        mdf_date_bn: $('journeyDateBn').value.trim(),
        mdf_location: $('journeyLocation').value.trim(),
        mdf_story_en: $('journeyStory').value.trim(),
        mdf_story_bn: $('journeyStoryBn').value.trim(),
        mdf_cover_path: nextCover,
        mdf_days: $('journeyDays').value === '' ? null : Number($('journeyDays').value),
        mdf_districts_count: $('journeyDistricts').value === '' ? null : Number($('journeyDistricts').value),
        mdf_companions: $('journeyCompanions').value.trim(),
        mdf_itinerary: textToPlan($('journeyPlan').value),
        mdf_is_published: $('journeyPublished').checked,
        mdf_sort_order: key ? (cachedRows.find(row => row.mdf_legacy_key === key)?.mdf_sort_order ?? cachedRows.length) : cachedRows.length,
        mdf_updated_at: new Date().toISOString()
      };
      let result;
      if (key) {
        result = await client.from(TABLE).update(payload).eq('mdf_legacy_key', key).select('mdf_legacy_key').maybeSingle();
      } else {
        payload.mdf_created_by = currentUser.id;
        result = await client.from(TABLE).insert(payload).select('mdf_legacy_key').single();
      }
      if (result.error) throw result.error;
      if (uploadedPath && currentCoverPath && currentCoverPath !== uploadedPath && currentCoverPath.startsWith('journey-covers/')) {
        // Keep old cover files safely; they may be referenced elsewhere.
      }
      setMessage(key ? 'Journey updated successfully.' : 'Journey saved successfully.', 'success');
      resetForm();
      await loadJourneys();
    } catch (error) {
      if (uploadedPath) await client.storage.from(BUCKET).remove([uploadedPath]).catch(() => {});
      setMessage(`Could not save journey: ${error?.message || error}`, 'error');
    } finally {
      button.disabled = false;
      button.textContent = $('journeyLegacyKey').value ? 'Update journey' : 'Save journey';
    }
  }
  async function togglePublish(row, button) {
    button.disabled = true;
    const next = !row.mdf_is_published;
    const { error } = await client.from(TABLE).update({ mdf_is_published: next, mdf_updated_at: new Date().toISOString() })
      .eq('mdf_legacy_key', row.mdf_legacy_key);
    button.disabled = false;
    if (error) { setMessage(`Could not change publish status: ${error.message}`, 'error'); return; }
    setMessage(next ? 'Journey published.' : 'Journey moved to draft.', 'success');
    await loadJourneys();
  }
  async function deleteJourney(row, button) {
    if (!window.confirm(`Delete “${row.mdf_title || 'this journey'}” from My Journey? This removes the timeline record but keeps the Storage cover file.`)) return;
    button.disabled = true;
    const { error } = await client.from(TABLE).delete().eq('mdf_legacy_key', row.mdf_legacy_key);
    button.disabled = false;
    if (error) { setMessage(`Delete failed: ${error.message}`, 'error'); return; }
    if ($('journeyLegacyKey').value === row.mdf_legacy_key) resetForm();
    setMessage('Journey deleted. Its cover file was kept in Storage.', 'success');
    await loadJourneys();
  }
  async function importLegacyJourneys() {
    const trips = window.MDF?.trips;
    if (!Array.isArray(trips) || !trips.length) {
      setImportMessage('Original trip data was not found. Check that data.js is loaded in admin-dashboard.html.', 'error');
      return;
    }
    const button = $('importLegacyJourneysBtn');
    button.disabled = true;
    button.textContent = 'Importing…';
    let added = 0, skipped = 0, failed = 0;
    for (let index = 0; index < trips.length; index++) {
      const trip = trips[index];
      const enTitle = Array.isArray(trip.t) ? trip.t[0] : (trip.title || trip.name || 'Journey');
      const bnTitle = Array.isArray(trip.t) ? trip.t[1] : (trip.title_bn || '');
      const legacyKey = `original-${trip.yr || trip.year || 'trip'}-${slug(enTitle)}`;
      const { data: existing, error: checkError } = await client.from(TABLE)
        .select('mdf_legacy_key').eq('mdf_legacy_key', legacyKey).maybeSingle();
      if (checkError) { failed++; continue; }
      if (existing) { skipped++; continue; }
      let coverPath = '';
      if (trip.img) {
        try {
          const response = await fetch(trip.img);
          if (!response.ok) throw new Error(`Could not load ${trip.img} (${response.status})`);
          const blob = await response.blob();
          const originalName = safeFileName(trip.img.split('/').pop() || `journey-${index + 1}.jpg`);
          const path = `journey-covers/${currentUser.id}/legacy-${legacyKey}-${originalName}`;
          const { error: uploadError } = await client.storage.from(BUCKET).upload(path, blob, {
            cacheControl: '3600', contentType: blob.type || 'image/jpeg', upsert: true
          });
          if (uploadError) throw uploadError;
          coverPath = path;
        } catch (coverError) {
          // Preserve the old relative path as a fallback if the image upload fails.
          coverPath = trip.img;
          console.warn('[MDF My Journey] Original cover could not be copied to Storage:', coverError?.message || coverError);
        }
      }
      const dates = Array.isArray(trip.date) ? trip.date : [trip.date || ''];
      const stories = Array.isArray(trip.p) ? trip.p : [trip.p || ''];
      const journeyYear = Number.parseInt(String(trip.yr || trip.year || ''), 10);
      if (!Number.isFinite(journeyYear)) {
        failed++;
        console.error('[MDF My Journey] Skipped journey because its year is missing:', legacyKey);
        continue;
      }
      const payload = {
        // Preserve the two required legacy columns on the existing table.
        title: String(enTitle || 'Journey'),
        trip_year: journeyYear,
        mdf_legacy_key: legacyKey,
        mdf_title: String(enTitle || ''),
        mdf_title_bn: String(bnTitle || ''),
        mdf_year: String(trip.yr || trip.year || ''),
        mdf_date_en: String(dates[0] || ''),
        mdf_date_bn: String(dates[1] || ''),
        mdf_location: String(trip.loc || trip.location || ''),
        mdf_story_en: String(stories[0] || ''),
        mdf_story_bn: String(stories[1] || ''),
        mdf_cover_path: coverPath || null,
        mdf_days: Number.isFinite(Number(trip.days)) ? Number(trip.days) : null,
        mdf_districts_count: Number.isFinite(Number(trip.dists)) ? Number(trip.dists) : null,
        mdf_companions: String(trip.with || trip.companions || ''),
        mdf_itinerary: Array.isArray(trip.plan) ? trip.plan.map(entry => ({ day: entry[0], detail: entry[1] })) : [],
        mdf_is_published: true,
        mdf_sort_order: index,
        mdf_created_by: currentUser.id,
        mdf_updated_at: new Date().toISOString()
      };
      const { error: insertError } = await client.from(TABLE).insert(payload);
      if (insertError) {
        failed++;
        console.error('[MDF My Journey] Import failed for', legacyKey, insertError.message);
        if (coverPath.startsWith('journey-covers/')) await client.storage.from(BUCKET).remove([coverPath]).catch(() => {});
      } else added++;
    }
    button.disabled = false;
    button.textContent = 'Import original five journeys';
    const summary = `Import complete: ${added} original journeys added, ${skipped} already existed, ${failed} failed.`;
    setImportMessage(summary, failed ? 'error' : 'success');
    await loadJourneys();
  }

  async function waitForAdminClient() {
    for (let attempt = 0; attempt < 160; attempt++) {
      const dashboard = $('dashboard');
      if (window.mdfSupabase && typeof window.mdfSupabase.from === 'function' && dashboard && !dashboard.classList.contains('hidden')) {
        client = window.mdfSupabase;
        const { data, error } = await client.auth.getSession();
        currentUser = data?.session?.user || null;
        if (error || !currentUser) throw new Error('Owner sign-in is required before opening My Journey Manager.');
        const { data: grant, error: grantError } = await client.from('admin_users').select('user_id').eq('user_id', currentUser.id).maybeSingle();
        if (grantError || !grant) throw new Error('This account is not approved to manage My Journey.');
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error('The Supabase owner session was not ready. Please sign out, sign in again, and refresh the dashboard.');
  }

  async function start() {
    try {
      await waitForAdminClient();
      $('journeyForm')?.addEventListener('submit', saveJourney);
      $('resetJourneyBtn')?.addEventListener('click', resetForm);
      $('refreshJourneyBtn')?.addEventListener('click', loadJourneys);
      $('importLegacyJourneysBtn')?.addEventListener('click', importLegacyJourneys);
      resetForm();
      await loadJourneys();
    } catch (error) {
      const list = $('journeyList');
      if (list) list.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty-state error-text', textContent: error?.message || String(error) }));
      if ($('journeyListHint')) $('journeyListHint').textContent = 'My Journey could not be initialized.';
      console.error('[MDF My Journey] Initialization failed:', error);
    }
  }
  start();
})();
