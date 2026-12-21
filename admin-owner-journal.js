
/* MY DIGITAL FOOTPRINT — Separate Owner Journal Manager */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
 const root = $('owner-journal-manager');
if (!root) return;

  const TABLE = 'owner_journal_entries';
  const PUBLIC_BUCKET = 'mdf-owner-journal-public';
  const PRIVATE_BUCKET = 'mdf-owner-journal-private';
  const MAX_FILE = 15 * 1024 * 1024;

  let client = null;
  let currentUser = null;
  let entries = [];
  let editingId = '';

  const categories = [
    'My Thoughts',
    'Life Lessons',
    'Memories',
    'Personal Notes'
  ];

  function message(text, type = '') {
    const node = $('ojMessage');
    if (!node) return;
    node.textContent = text;
    node.className = `form-message ${type}`.trim();
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function safeDate(value) {
    if (!value) return 'No date';
    const date = new Date(value + (value.length === 10 ? 'T00:00:00' : ''));
    return Number.isNaN(date.getTime())
      ? 'No date'
      : date.toLocaleDateString();
  }

  function parseCover(value) {
    if (!value || !value.includes(':')) return null;
    const index = value.indexOf(':');
    return {
      bucket: value.slice(0, index),
      path: value.slice(index + 1)
    };
  }

  function coverUrl(value) {
    const cover = parseCover(value);
    if (!cover) return '';
    if (cover.bucket === PUBLIC_BUCKET) {
      return client.storage.from(cover.bucket).getPublicUrl(cover.path).data.publicUrl;
    }
    return '';
  }

  async function ownerCoverUrl(value) {
    const cover = parseCover(value);
    if (!cover) return '';
    if (cover.bucket === PUBLIC_BUCKET) return coverUrl(value);

    const { data, error } = await client.storage
      .from(cover.bucket)
      .createSignedUrl(cover.path, 3600);

    return error ? '' : data.signedUrl;
  }

  function resetForm() {
  const form = $('ojForm');
  if (!form) return;

  form.reset();

  const setValue = (id, value) => {
    const node = $(id);
    if (node) node.value = value;
  };

  setValue('ojId', '');
  setValue('ojVisibility', 'private');
  setValue('ojStatus', 'draft');
  setValue('ojCategory', categories[0]);
  setValue('ojUnlockDate', '');
  setValue('ojFormHeading', 'Create a Journal Entry');

  const featured = $('ojFeatured');
  if (featured) featured.checked = false;

  const cover = $('ojCoverFile');
  if (cover) cover.value = '';

  editingId = '';
  const button = $('ojSaveBtn');
  if (button) button.textContent = 'Save Entry';

  message('');
}

  async function loadEntries() {
    const list = $('ojList');
    list.replaceChildren(el('p', 'empty-state', 'Loading journal entries…'));

    const { data, error } = await client
      .from(TABLE)
      .select('*')
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      list.replaceChildren(el('p', 'empty-state error-text',
        `Could not load entries: ${error.message}`));
      $('ojCount').textContent = '—';
      return;
    }

    entries = Array.isArray(data) ? data : [];
    $('ojCount').textContent = String(entries.length);
    renderEntries();
  }

  async function renderEntries() {
    const list = $('ojList');
    const query = $('ojSearch').value.trim().toLowerCase();
    const category = $('ojFilterCategory').value;
    const visibility = $('ojFilterVisibility').value;

    const filtered = entries.filter(item => {
      const matchesText = !query ||
        `${item.title} ${item.content} ${item.category}`.toLowerCase().includes(query);
      return matchesText &&
        (!category || item.category === category) &&
        (!visibility || item.visibility === visibility);
    });

    list.replaceChildren();

    if (!filtered.length) {
      list.append(el('p', 'empty-state', 'No matching journal entries.'));
      return;
    }

    for (const item of filtered) {
      const card = el('article', 'oj-entry-card');
      const cover = await ownerCoverUrl(item.cover_image);

      if (cover) {
        const image = el('img', 'oj-entry-cover');
        image.src = cover;
        image.alt = item.title || 'Journal cover';
        image.loading = 'lazy';
        card.append(image);
      }

      const body = el('div', 'oj-entry-body');
      const heading = el('h3', '', item.title || 'Untitled');
      const meta = el('p', 'oj-entry-meta',
        `${item.category} · ${safeDate(item.entry_date)}`);

      const badges = el('div', 'oj-entry-badges');
      badges.append(
        el('span', 'oj-tag', item.visibility),
        el('span', 'oj-tag', item.status),
        ...(item.featured ? [el('span', 'oj-tag oj-featured', 'Featured')] : [])
      );

      const preview = el('p', 'oj-entry-preview',
        (item.content || '').slice(0, 180));

      const actions = el('div', 'oj-entry-actions');

      const edit = el('button', 'btn btn-secondary btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => editEntry(item));

      const remove = el('button', 'btn btn-danger btn-small', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', () => deleteEntry(item, remove));

      actions.append(edit, remove);
      body.append(heading, meta, badges, preview, actions);
      card.append(body);
      list.append(card);
    }
  }

  function editEntry(item) {
    editingId = item.id;
    $('ojId').value = item.id;
    $('ojTitle').value = item.title || '';
    $('ojContent').value = item.content || '';
    $('ojCategory').value = item.category || categories[0];
    $('ojEntryDate').value = item.entry_date || '';
    $('ojVisibility').value = item.visibility || 'private';
    $('ojStatus').value = item.status || 'draft';
    $('ojFeatured').checked = !!item.featured;

    $('ojUnlockDate').value = item.unlock_date
      ? new Date(item.unlock_date).toISOString().slice(0, 16)
      : '';

    $('ojCoverFile').value = '';
    $('ojFormHeading').textContent = 'Edit Journal Entry';
    $('ojSaveBtn').textContent = 'Update Entry';
    message('Editing selected entry.', 'info');
    $('ojForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function uploadCover(file, visibility) {
    if (!file) return null;

    if (!file.type.startsWith('image/')) {
      throw new Error('Please select an image file.');
    }

    if (file.size > MAX_FILE) {
      throw new Error('Cover image must be 15 MB or smaller.');
    }

    const bucket = visibility === 'public' ? PUBLIC_BUCKET : PRIVATE_BUCKET;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${currentUser.id}/${Date.now()}-${safeName}`;

    const { error } = await client.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    });

    if (error) throw error;
    return `${bucket}:${path}`;
  }

  async function removeCover(value) {
    const cover = parseCover(value);
    if (!cover) return;
    await client.storage.from(cover.bucket).remove([cover.path]);
  }

  async function saveEntry(event) {
    event.preventDefault();

    const title = $('ojTitle').value.trim();
    const content = $('ojContent').value.trim();

    if (!title) return message('Please enter a title.', 'error');
    if (!content) return message('Please write your journal entry.', 'error');

    const button = $('ojSaveBtn');
    button.disabled = true;
    button.textContent = 'Saving…';

    const visibility = $('ojVisibility').value;
    const file = $('ojCoverFile').files?.[0] || null;
    const oldEntry = entries.find(item => item.id === editingId);
    let newCover = null;

    try {
      if (file) {
        newCover = await uploadCover(file, visibility);
      } else if (oldEntry?.cover_image) {
        const oldCover = parseCover(oldEntry.cover_image);
        const expectedBucket = visibility === 'public' ? PUBLIC_BUCKET : PRIVATE_BUCKET;

        if (oldCover && oldCover.bucket !== expectedBucket) {
          const { data: blob, error: downloadError } = await client.storage
            .from(oldCover.bucket).download(oldCover.path);

          if (downloadError) throw downloadError;

          const newFile = new File([blob], 'journal-cover', {
            type: blob.type || 'image/jpeg'
          });
          newCover = await uploadCover(newFile, visibility);
        } else {
          newCover = oldEntry.cover_image;
        }
      }

      const unlockValue = $('ojUnlockDate').value;
      const payload = {
        title,
        content,
        category: $('ojCategory').value,
        entry_date: $('ojEntryDate').value || new Date().toISOString().slice(0, 10),
        visibility,
        status: $('ojStatus').value,
        featured: $('ojFeatured').checked,
        cover_image: newCover,
        unlock_date: unlockValue ? new Date(unlockValue).toISOString() : null,
        updated_at: new Date().toISOString()
      };

      let result;
      if (editingId) {
        result = await client.from(TABLE).update(payload)
          .eq('id', editingId).select('id').maybeSingle();
      } else {
        result = await client.from(TABLE).insert(payload)
          .select('id').single();
      }

      if (result.error) throw result.error;

      if (oldEntry?.cover_image && oldEntry.cover_image !== newCover) {
        await removeCover(oldEntry.cover_image);
      }

      message(editingId ? 'Journal entry updated.' : 'Journal entry created.', 'success');
      resetForm();
      await loadEntries();
    } catch (error) {
      if (newCover && newCover !== oldEntry?.cover_image) {
        await removeCover(newCover);
      }
      message(`Save failed: ${error.message}`, 'error');
    } finally {
      button.disabled = false;
      button.textContent = editingId ? 'Update Entry' : 'Save Entry';
    }
  }

  async function deleteEntry(item, button) {
    if (!confirm(`Delete "${item.title}" permanently?`)) return;

    button.disabled = true;
    const { error } = await client.from(TABLE).delete().eq('id', item.id);

    if (error) {
      button.disabled = false;
      message(`Delete failed: ${error.message}`, 'error');
      return;
    }

    await removeCover(item.cover_image);
    message('Journal entry deleted.', 'success');
    await loadEntries();
  }

  async function start() {
    client = window.mdfSupabase;

    if (!client) {
      message('Supabase connection is not ready. Refresh the dashboard.', 'error');
      return;
    }

    const { data, error } = await client.auth.getSession();
    currentUser = data?.session?.user || null;

    if (error || !currentUser) {
      message('Owner login is required.', 'error');
      return;
    }

    const { data: grant, error: grantError } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (grantError || !grant) {
      message('Owner permission could not be verified.', 'error');
      return;
    }

    $('ojForm').addEventListener('submit', saveEntry);
    $('ojResetBtn').addEventListener('click', resetForm);
    $('ojRefreshBtn').addEventListener('click', loadEntries);
    $('ojSearch').addEventListener('input', renderEntries);
    $('ojFilterCategory').addEventListener('change', renderEntries);
    $('ojFilterVisibility').addEventListener('change', renderEntries);

    await loadEntries();
  }

  start().catch(error => message(error.message, 'error'));
})();
