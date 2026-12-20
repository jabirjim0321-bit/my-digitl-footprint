(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const loading = $('loading');
  const denied = $('denied');
  const dashboard = $('dashboard');
  const config = window.MDF_SUPABASE_CONFIG || {};
  let client = null;
  let currentUser = null;

  function showDenied(message) {
    if (loading) loading.classList.add('hidden');
    if (dashboard) dashboard.classList.add('hidden');
    if (denied) {
      denied.classList.remove('hidden');
      const p = denied.querySelector('p');
      if (p && message) p.textContent = message;
    }
  }

  function setMessage(message, type = '') {
    const node = $('contentMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }

  function resetContentForm() {
    $('contentForm')?.reset();
    $('contentId').value = '';
    $('contentPublished').checked = true;
    $('contentFormHeading').textContent = 'Add new content';
    $('saveContentBtn').textContent = 'Save content';
    $('contentKey').disabled = false;
    setMessage('');
  }

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  async function loadContent() {
    const list = $('contentList');
    const hint = $('contentListHint');
    const count = $('contentCount');
    if (!list) return;
    list.replaceChildren(makeElement('p', 'empty-state', 'Loading content…'));
    const { data, error } = await client
      .from('site_content')
      .select('id,content_key,title,body,is_published,updated_at,created_at')
      .order('updated_at', { ascending: false })
      .limit(100);
    if (error) {
      list.replaceChildren(makeElement('p', 'empty-state error-text', `Could not load content: ${error.message}`));
      if (hint) hint.textContent = 'Content list could not be loaded.';
      if (count) count.textContent = '—';
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    if (count) count.textContent = String(rows.length);
    if (hint) hint.textContent = rows.length ? `${rows.length} saved item(s). Select Edit to change one.` : 'No content has been saved yet.';
    list.replaceChildren();
    if (!rows.length) {
      list.append(makeElement('p', 'empty-state', 'No content yet. Add the first item using the form.'));
      return;
    }
    for (const item of rows) {
      const card = makeElement('article', 'content-item');
      const top = makeElement('div', 'content-item-top');
      const identity = makeElement('div', 'content-item-identity');
      identity.append(makeElement('strong', 'content-item-title', item.title || '(Untitled)'));
      identity.append(makeElement('code', 'content-item-key', item.content_key || ''));
      const state = makeElement('span', item.is_published ? 'pill pill-published' : 'pill', item.is_published ? 'Published' : 'Draft');
      top.append(identity, state);
      const body = makeElement('p', 'content-item-body', item.body || 'No description');
      const actions = makeElement('div', 'content-item-actions');
      const edit = makeElement('button', 'btn btn-secondary btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        $('contentId').value = item.id;
        $('contentKey').value = item.content_key || '';
        $('contentTitle').value = item.title || '';
        $('contentBody').value = item.body || '';
        $('contentPublished').checked = !!item.is_published;
        $('contentFormHeading').textContent = 'Edit content';
        $('saveContentBtn').textContent = 'Update content';
        $('contentKey').disabled = false;
        setMessage(`Editing “${item.content_key}”.`, 'info');
        $('content-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
        $('contentKey').focus({ preventScroll: true });
      });
      const remove = makeElement('button', 'btn btn-danger btn-small', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete “${item.title || item.content_key}”? This cannot be undone.`)) return;
        remove.disabled = true;
        remove.textContent = 'Deleting…';
        const { error: deleteError } = await client.from('site_content').delete().eq('id', item.id);
        if (deleteError) {
          remove.disabled = false;
          remove.textContent = 'Delete';
          setMessage(`Delete failed: ${deleteError.message}`, 'error');
          return;
        }
        if ($('contentId').value === item.id) resetContentForm();
        setMessage('Content deleted.', 'success');
        await loadContent();
      });
      actions.append(edit, remove);
      card.append(top, body, actions);
      list.append(card);
    }
  }

  async function saveContent(event) {
    event.preventDefault();
    const id = $('contentId').value.trim();
    const contentKey = $('contentKey').value.trim();
    const title = $('contentTitle').value.trim();
    const body = $('contentBody').value.trim();
    const isPublished = $('contentPublished').checked;
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(contentKey)) {
      setMessage('Content key must use only English letters, numbers, underscore or hyphen.', 'error');
      $('contentKey').focus();
      return;
    }
    if (!title) {
      setMessage('Please enter a title.', 'error');
      $('contentTitle').focus();
      return;
    }
    const button = $('saveContentBtn');
    const originalText = id ? 'Update content' : 'Save content';
    button.disabled = true;
    button.textContent = 'Saving…';
    setMessage('Saving to Supabase…', 'info');
    const payload = {
      content_key: contentKey,
      title,
      body,
      is_published: isPublished,
      updated_at: new Date().toISOString()
    };
    let result;
    if (id) {
      result = await client.from('site_content').update(payload).eq('id', id).select('id').maybeSingle();
    } else {
      result = await client.from('site_content').insert(payload).select('id').single();
    }
    button.disabled = false;
    button.textContent = originalText;
    if (result.error) {
      const message = result.error.code === '23505'
        ? 'That content key already exists. Choose a different key or edit the existing item.'
        : `Save failed: ${result.error.message}`;
      setMessage(message, 'error');
      return;
    }
    setMessage(id ? 'Content updated successfully.' : 'Content saved successfully.', 'success');
    resetContentForm();
    await loadContent();
  }


  const MEDIA_BUCKET = 'mdf-public-media';
  const PRIVATE_MEDIA_BUCKET = 'mdf-private-media';
  const MEDIA_MAX_BYTES = 50 * 1024 * 1024;

  function setMediaMessage(message, type = '') {
    const node = $('mediaMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }

  function resetMediaForm() {
    $('mediaForm')?.reset();
    if ($('mediaId')) $('mediaId').value = '';
    if ($('mediaExistingPath')) $('mediaExistingPath').value = '';
    if ($('mediaExistingType')) $('mediaExistingType').value = '';
    if ($('mediaExistingPosterOnly')) $('mediaExistingPosterOnly').value = 'false';
    if ($('mediaExistingPosterPath')) $('mediaExistingPosterPath').value = '';
    if ($('mediaLegacyKey')) $('mediaLegacyKey').value = '';
    for (const id of ['mediaTitleBn','mediaDescriptionBn','mediaCategory','mediaLocation','mediaDuration']) if ($(id)) $(id).value = '';
    if ($('mediaPublished')) $('mediaPublished').checked = true;
    if ($('mediaFormHeading')) $('mediaFormHeading').textContent = 'Upload new media';
    if ($('saveMediaBtn')) $('saveMediaBtn').textContent = 'Upload media';
    setMediaMessage('');
  }

  function publicMediaUrl(path) {
    const result = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return result?.data?.publicUrl || '';
  }

  async function loadMedia() {
    const list = $('mediaList');
    const hint = $('mediaListHint');
    const count = $('mediaCount');
    if (!list) return;
    list.replaceChildren(makeElement('p', 'empty-state', 'Loading gallery…'));
    const { data, error } = await client
      .from('media_gallery')
      .select('id,title,title_bn,description,description_bn,media_type,bucket_id,file_path,poster_path,poster_only,category,location,duration,legacy_key,is_published,created_at,updated_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      list.replaceChildren(makeElement('p', 'empty-state error-text', `Could not load gallery: ${error.message}`));
      if (hint) hint.textContent = 'Gallery could not be loaded.';
      if (count) count.textContent = '—';
      return;
    }

    const rows = Array.isArray(data) ? data : [];
    if (count) count.textContent = String(rows.length);
    if (hint) hint.textContent = rows.length ? `${rows.length} saved media item(s). Select Edit to change details.` : 'No photos or videos have been uploaded yet.';
    list.replaceChildren();
    if (!rows.length) {
      list.append(makeElement('p', 'empty-state', 'No media yet. Upload your first photo or video using the form.'));
      return;
    }

    for (const item of rows) {
      const card = makeElement('article', 'media-item');
      const url = publicMediaUrl(item.file_path);
      const posterUrl = item.poster_path ? publicMediaUrl(item.poster_path) : (item.poster_only ? url : '');
      if (item.media_type === 'video' && !item.poster_only) {
        const preview = document.createElement('video');
        preview.className = 'media-preview video';
        preview.src = url;
        if (posterUrl) preview.poster = posterUrl;
        preview.controls = true;
        preview.preload = 'metadata';
        preview.playsInline = true;
        preview.setAttribute('aria-label', item.title || 'Gallery video');
        card.append(preview);
      } else {
        const preview = document.createElement('img');
        preview.className = 'media-preview';
        preview.src = item.media_type === 'video' ? (posterUrl || url) : url;
        preview.alt = item.title || (item.media_type === 'video' ? 'Video poster' : 'Gallery image');
        preview.loading = 'lazy';
        card.append(preview);
      }

      const body = makeElement('div', 'media-item-body');
      const top = makeElement('div', 'media-item-top');
      const identity = document.createElement('div');
      identity.className = 'media-item-identity';
      identity.append(makeElement('strong', 'media-item-title', item.title || '(Untitled)'));
      identity.append(makeElement('div', 'media-item-meta', item.media_type === 'video' ? (item.poster_only ? 'Video poster · original video file not included' : 'Video') : 'Image'));
      if (item.category) identity.append(makeElement('div', 'legacy-tag', `${item.category}${item.duration ? ` · ${item.duration}` : ''}`));
      const state = makeElement('span', item.is_published ? 'pill pill-published' : 'pill pill-draft', item.is_published ? 'Published' : 'Draft');
      top.append(identity, state);
      const description = makeElement('p', 'media-item-description', item.description || 'No description');
      const open = makeElement('a', 'media-url', 'Open public file ↗');
      open.href = url;
      open.target = '_blank';
      open.rel = 'noopener noreferrer';
      const actions = makeElement('div', 'media-item-actions');
      const edit = makeElement('button', 'btn btn-secondary btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        $('mediaId').value = item.id;
        $('mediaExistingPath').value = item.file_path || '';
        $('mediaExistingType').value = item.media_type || 'image';
        $('mediaExistingPosterOnly').value = String(!!item.poster_only);
        $('mediaExistingPosterPath').value = item.poster_path || '';
        $('mediaLegacyKey').value = item.legacy_key || '';
        $('mediaTitle').value = item.title || '';
        $('mediaTitleBn').value = item.title_bn || '';
        $('mediaDescription').value = item.description || '';
        $('mediaDescriptionBn').value = item.description_bn || '';
        $('mediaCategory').value = item.category || '';
        $('mediaLocation').value = item.location || '';
        $('mediaDuration').value = item.duration || '';
        $('mediaPublished').checked = !!item.is_published;
        $('mediaFile').value = '';
        $('mediaFormHeading').textContent = 'Edit media details';
        $('saveMediaBtn').textContent = 'Save changes';
        setMediaMessage('Editing media details. Choose a new file only if you want to replace the current file.', 'info');
        $('media').scrollIntoView({ behavior: 'smooth', block: 'start' });
        $('mediaTitle').focus({ preventScroll: true });
      });
      
const togglePublish = makeElement(
  'button',
  'btn btn-secondary btn-small',
  item.is_published ? 'Unpublish' : 'Publish'
);
togglePublish.type = 'button';

togglePublish.addEventListener('click', async () => {
  togglePublish.disabled = true;
  togglePublish.textContent = 'Updating...';

  const nextStatus = !item.is_published;

  const { error } = await client
    .from('media_gallery')
    .update({
      is_published: nextStatus,
      updated_at: new Date().toISOString()
    })
    .eq('id', item.id);

  if (error) {
    togglePublish.disabled = false;
    togglePublish.textContent = item.is_published ? 'Unpublish' : 'Publish';
    setMediaMessage(`Status update failed: ${error.message}`, 'error');
    return;
  }

  setMediaMessage(
    nextStatus ? 'Media published successfully.' : 'Media unpublished successfully.',
    'success'
  );

  await loadMedia();
});

      const remove = makeElement('button', 'btn btn-danger btn-small', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', async () => {
        const name = item.title || item.file_path;
        if (!window.confirm(`Delete “${name}” from the gallery and Storage? This cannot be undone.`)) return;
        remove.disabled = true;
        remove.textContent = 'Deleting…';
        const { error: rowError } = await client.from('media_gallery').delete().eq('id', item.id);
        if (rowError) {
          remove.disabled = false;
          remove.textContent = 'Delete';
          setMediaMessage(`Could not delete gallery record: ${rowError.message}`, 'error');
          return;
        }
        const pathsToRemove = [...new Set([item.file_path, item.poster_path].filter(Boolean))];
        const { error: fileError } = pathsToRemove.length
          ? await client.storage.from(MEDIA_BUCKET).remove(pathsToRemove)
          : { error: null };
        if (fileError) {
          setMediaMessage(`Gallery record deleted, but one or more Storage files could not be removed: ${fileError.message}.`, 'error');
        } else {
          setMediaMessage('Media record and associated Storage file(s) deleted successfully.', 'success');
        }
        if ($('mediaId').value === item.id) resetMediaForm();
        await loadMedia();
      });
actions.append(edit, togglePublish, remove);
      body.append(top, description, open, actions);
      card.append(body);
      list.append(card);
    }
  }

  function buildStoragePath(file) {
    const cleanName = (file.name || 'media').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(-100) || 'media';
    const unique = (window.crypto && typeof window.crypto.randomUUID === 'function')
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const now = new Date();
    return `${currentUser.id}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${unique}-${cleanName}`;
  }

  async function saveMedia(event) {
    event.preventDefault();
    const id = $('mediaId').value.trim();
    const existingPath = $('mediaExistingPath').value.trim();
    const existingType = $('mediaExistingType').value || '';
    const existingPosterOnly = $('mediaExistingPosterOnly').value === 'true';
    const existingPosterPath = $('mediaExistingPosterPath').value.trim();
    const file = $('mediaFile').files?.[0] || null;
    const title = $('mediaTitle').value.trim();
    const description = $('mediaDescription').value.trim();
    const isPublished = $('mediaPublished').checked;
    const category = $('mediaCategory').value.trim();
    const location = $('mediaLocation').value.trim();
    const duration = $('mediaDuration').value.trim();
    const titleBn = $('mediaTitleBn').value.trim();
    const descriptionBn = $('mediaDescriptionBn').value.trim();

    if (!title) {
      setMediaMessage('Please enter a title.', 'error');
      $('mediaTitle').focus();
      return;
    }
    if (!id && !file) {
      setMediaMessage('Choose an image or video file to upload.', 'error');
      $('mediaFile').focus();
      return;
    }
    if (file) {
      if (!(file.type.startsWith('image/') || file.type.startsWith('video/'))) {
        setMediaMessage('Only image and video files are supported.', 'error');
        return;
      }
      if (file.size > MEDIA_MAX_BYTES) {
        setMediaMessage('The file is larger than 50 MB. Choose a smaller file.', 'error');
        return;
      }
    }

    let nextType = existingType || '';
    let nextPosterOnly = existingPosterOnly;
    let nextPath = existingPath;
    let nextPosterPath = existingPosterPath;
    let uploadedNewFile = false;
    const newPaths = [];
    const button = $('saveMediaBtn');
    button.disabled = true;
    button.textContent = file ? 'Uploading…' : 'Saving…';
    setMediaMessage(file ? 'Uploading file to Supabase Storage…' : 'Saving media details…', 'info');

    if (file) {
      nextPath = buildStoragePath(file);
      const fileIsVideo = file.type.startsWith('video/');
      if (fileIsVideo) {
        nextType = 'video';
        // If this is an old poster-only entry, keep its old image as the poster.
        nextPosterPath = existingPosterPath || (existingPosterOnly ? existingPath : nextPosterPath);
        nextPosterOnly = false;
      } else if (existingType === 'video' && existingPosterOnly) {
        // Replacing an old video poster with another image keeps it as a video showcase entry.
        nextType = 'video';
        nextPosterOnly = true;
        nextPosterPath = nextPath;
      } else {
        nextType = 'image';
        nextPosterOnly = false;
        nextPosterPath = null;
      }
      const { error: uploadError } = await client.storage.from(MEDIA_BUCKET).upload(nextPath, file, {
        cacheControl: '3600', contentType: file.type, upsert: false
      });
      if (uploadError) {
        button.disabled = false;
        button.textContent = id ? 'Save changes' : 'Upload media';
        setMediaMessage(`Upload failed: ${uploadError.message}`, 'error');
        return;
      }
      uploadedNewFile = true;
      newPaths.push(nextPath);
    }

    const payload = {
      title,
      title_bn: titleBn || null,
      description,
      description_bn: descriptionBn || null,
      category: category || null,
      location: location || null,
      duration: duration || null,
      file_path: nextPath,
      poster_path: nextPosterPath || null,
      poster_only: !!nextPosterOnly,
      bucket_id: MEDIA_BUCKET,
      is_published: isPublished,
      updated_at: new Date().toISOString()
    };
    if (nextType) payload.media_type = nextType;

    let result;
    if (id) {
      result = await client.from('media_gallery').update(payload).eq('id', id).select('id').maybeSingle();
    } else {
      payload.media_type = nextType;
      payload.created_by = currentUser.id;
      result = await client.from('media_gallery').insert(payload).select('id').single();
    }

    if (result.error) {
      if (newPaths.length) await client.storage.from(MEDIA_BUCKET).remove(newPaths);
      button.disabled = false;
      button.textContent = id ? 'Save changes' : 'Upload media';
      setMediaMessage(`Could not save gallery record: ${result.error.message}`, 'error');
      return;
    }

    // Remove superseded storage objects, but keep a legacy poster when a poster-only card becomes a real video.
    if (id) {
      const keep = new Set([nextPath, nextPosterPath].filter(Boolean));
      const old = [...new Set([existingPath, existingPosterPath].filter(Boolean))].filter(path => !keep.has(path));
      if (old.length) {
        const { error: cleanupError } = await client.storage.from(MEDIA_BUCKET).remove(old);
        if (cleanupError) setMediaMessage(`Media saved, but an old file could not be cleaned up: ${cleanupError.message}`, 'error');
      }
    }

    if (!document.getElementById('mediaMessage').classList.contains('error')) {
      setMediaMessage(id ? 'Media updated successfully.' : 'Media uploaded and saved successfully.', 'success');
    }
    button.disabled = false;
    button.textContent = id ? 'Save changes' : 'Upload media';
    resetMediaForm();
    await loadMedia();
  }

  function slugPart(value) {
    return String(value || 'media').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'media';
  }

  function getLegacyMediaItems() {
    const source = window.MDF;
    if (!source || !Array.isArray(source.photos) || !Array.isArray(source.videos)) return [];
    const photoCategories = source.i18n?.en?.gcats || [];
    const videoCategories = source.i18n?.en?.vcats || [];
    const photos = source.photos.map((photo, index) => ({
      legacy_key: `legacy-photo:${photo.src}`,
      source: photo.src,
      media_type: 'image',
      poster_only: false,
      title: photo.t || `Original photo ${index + 1}`,
      title_bn: null,
      description: '',
      description_bn: null,
      category: photoCategories[photo.c] || 'Memories',
      location: photo.l || 'Bangladesh',
      duration: null
    }));
    const videos = source.videos.map((video, index) => ({
      legacy_key: `legacy-video-poster:${video.img}:${index}`,
      source: video.img,
      media_type: 'video',
      poster_only: true,
      title: Array.isArray(video.t) ? video.t[0] : (video.t || `Original video ${index + 1}`),
      title_bn: Array.isArray(video.t) ? (video.t[1] || null) : null,
      description: Array.isArray(video.d) ? video.d[0] : (video.d || ''),
      description_bn: Array.isArray(video.d) ? (video.d[1] || null) : null,
      category: videoCategories[video.c] || 'Travel Videos',
      location: null,
      duration: video.dur || null
    }));
    return [...photos, ...videos];
  }

  async function importLegacyMedia() {
    const button = $('importLegacyMediaBtn');
    const message = $('legacyImportMessage');
    if (!button || !message) return;
    const items = getLegacyMediaItems();
    if (!items.length) {
      message.textContent = 'Original data.js was not found or contains no photo/video entries. Keep data.js in the website root folder.';
      message.className = 'form-message error';
      return;
    }
    button.disabled = true;
    button.textContent = 'Checking original gallery…';
    message.className = 'form-message info';
    message.textContent = `Checking ${items.length} original photo/video entries…`;
    let alreadyImported = new Set();
    const keys = items.map(item => item.legacy_key);
    const { data: existing, error: existingError } = await client
      .from('media_gallery').select('legacy_key').in('legacy_key', keys);
    if (existingError) {
      button.disabled = false;
      button.textContent = 'Import original photos & video posters';
      message.className = 'form-message error';
      message.textContent = `Could not check existing items: ${existingError.message}. Run the legacy migration SQL first.`;
      return;
    }
    alreadyImported = new Set((existing || []).map(row => row.legacy_key));
    const pending = items.filter(item => !alreadyImported.has(item.legacy_key));
    if (!pending.length) {
      button.disabled = false;
      button.textContent = 'Import original photos & video posters';
      message.className = 'form-message success';
      message.textContent = `All ${items.length} original entries are already imported. No duplicates were added.`;
      await loadMedia();
      return;
    }

    let importedPhotos = 0, importedVideoPosters = 0, skipped = alreadyImported.size;
    const failures = [];
    for (let i = 0; i < pending.length; i++) {
      const item = pending[i];
      button.textContent = `Importing ${i + 1}/${pending.length}…`;
      message.textContent = `Importing ${i + 1} of ${pending.length}: ${item.title}`;
      try {
        const response = await fetch(item.source, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`Could not read ${item.source} (${response.status})`);
        const blob = await response.blob();
        if (!blob.size) throw new Error(`The source file ${item.source} is empty.`);
        const name = item.source.split('/').pop() || 'legacy-media';
        const folder = item.media_type === 'video' ? 'legacy-video-posters' : 'legacy-photos';
        const storagePath = `legacy-import/${folder}/${slugPart(item.legacy_key)}-${slugPart(name)}`;
        const contentType = blob.type || (name.toLowerCase().endsWith('.png') ? 'image/png' : name.toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg');
        const { error: uploadError } = await client.storage.from(MEDIA_BUCKET).upload(storagePath, blob, {
          cacheControl: '3600', contentType, upsert: true
        });
        if (uploadError) throw new Error(`Storage upload failed: ${uploadError.message}`);
        const record = {
          legacy_key: item.legacy_key,
          title: item.title,
          title_bn: item.title_bn,
          description: item.description,
          description_bn: item.description_bn,
          media_type: item.media_type,
          bucket_id: MEDIA_BUCKET,
          file_path: storagePath,
          poster_path: item.media_type === 'video' ? storagePath : null,
          poster_only: item.poster_only,
          category: item.category,
          location: item.location,
          duration: item.duration,
          is_published: true,
          created_by: currentUser.id
        };
        const { error: insertError } = await client.from('media_gallery').insert(record);
        if (insertError) {
          await client.storage.from(MEDIA_BUCKET).remove([storagePath]);
          throw new Error(`Database save failed: ${insertError.message}`);
        }
        if (item.media_type === 'video') importedVideoPosters++;
        else importedPhotos++;
      } catch (error) {
        failures.push(`${item.source}: ${error?.message || 'Unknown error'}`);
      }
    }
    button.disabled = false;
    button.textContent = 'Import original photos & video posters';
    if (failures.length) {
      message.className = 'form-message error';
      message.textContent = `Imported ${importedPhotos} photos and ${importedVideoPosters} video posters; ${skipped} were already present; ${failures.length} failed. First issue: ${failures[0]}`;
    } else {
      message.className = 'form-message success';
      message.textContent = `Import complete: ${importedPhotos} original photos and ${importedVideoPosters} video posters added; ${skipped} existing items skipped. Total original entries: ${items.length}.`;
    }
    await loadMedia();
  }


  // Travel Diary manager — all database access is protected by the public.travel_diary RLS policies.
  function setTravelMessage(message, type = '') {
    const node = $('travelMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }

  // Travel Diary section heading — stored in the existing site_content table.
  const TRAVEL_HEADER_KEY = 'travel_diary_header';
  const TRAVEL_EYEBROW_KEY = 'travel_diary_eyebrow';

  function setTravelHeaderMessage(message, type = '') {
    const node = $('travelHeaderMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }

  async function loadTravelHeader() {
    const { data, error } = await client
      .from('site_content')
      .select('content_key,title,body,is_published')
      .in('content_key', [TRAVEL_HEADER_KEY, TRAVEL_EYEBROW_KEY]);
    if (error) {
      setTravelHeaderMessage(`Could not load heading settings: ${error.message}`, 'error');
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    const heading = rows.find(row => row.content_key === TRAVEL_HEADER_KEY);
    const eyebrow = rows.find(row => row.content_key === TRAVEL_EYEBROW_KEY);
    if (heading) {
      $('travelHeaderTitle').value = heading.title || 'My Travel Stories';
      $('travelHeaderDescription').value = heading.body || '';
    }
    if (eyebrow) $('travelHeaderEyebrow').value = eyebrow.title || 'OWNER JOURNAL';
  }

  async function saveTravelHeader(event) {
    event.preventDefault();
    const title = $('travelHeaderTitle').value.trim();
    if (!title) {
      setTravelHeaderMessage('Please enter the main heading.', 'error');
      $('travelHeaderTitle').focus();
      return;
    }
    const button = $('saveTravelHeaderBtn');
    button.disabled = true;
    button.textContent = 'Saving…';
    setTravelHeaderMessage('Saving heading settings…', 'info');
    const now = new Date().toISOString();
    const published = true;
    const rows = [
      { content_key: TRAVEL_HEADER_KEY, title, body: $('travelHeaderDescription').value.trim(), is_published: published, updated_at: now },
      { content_key: TRAVEL_EYEBROW_KEY, title: $('travelHeaderEyebrow').value.trim() || 'OWNER JOURNAL', body: '', is_published: published, updated_at: now }
    ];
    for (const row of rows) {
      const { error } = await client.from('site_content').upsert(row, { onConflict: 'content_key' });
      if (error) {
        button.disabled = false;
        button.textContent = 'Save heading';
        setTravelHeaderMessage(`Save failed: ${error.message}`, 'error');
        return;
      }
    }
    button.disabled = false;
    button.textContent = 'Save heading';
    setTravelHeaderMessage('Travel Diary heading saved successfully.', 'success');
  }

  function resetTravelForm() {
    $('travelForm')?.reset();
    if ($('travelId')) $('travelId').value = '';
    if ($('travelPublished')) $('travelPublished').checked = false;
    if ($('travelFormHeading')) $('travelFormHeading').textContent = 'Add travel entry';
    if ($('saveTravelBtn')) $('saveTravelBtn').textContent = 'Save travel entry';
    setTravelMessage('');
  }

  async function loadTravelCoverOptions(selectedPath = '') {
    const select = $('travelCoverImage');
    if (!select) return;
    const { data, error } = await client
      .from('media_gallery')
      .select('title,title_bn,media_type,file_path,is_published')
      .eq('media_type', 'image')
      .order('created_at', { ascending: false })
      .limit(250);
    select.replaceChildren(new Option('No cover photo selected', ''));
    if (error) {
      select.append(new Option('Could not load photos — upload/select later', ''));
      return;
    }
    for (const item of (data || [])) {
      const label = item.title_bn || item.title || item.file_path.split('/').pop();
      const visibility = item.is_published ? ' · Published' : ' · Draft';
      const option = new Option(`${label}${visibility}`, item.file_path);
      select.append(option);
    }
    if (selectedPath && !Array.from(select.options).some(option => option.value === selectedPath)) {
      select.append(new Option(`Existing travel cover · ${selectedPath.split('/').pop()}`, selectedPath));
    }
    select.value = selectedPath || '';
  }

  async function loadTravelDiary() {
    const list = $('travelList');
    const hint = $('travelListHint');
    const count = $('travelCount');
    if (!list) return;
    list.replaceChildren(makeElement('p', 'empty-state', 'Loading travel diary…'));
    const { data, error } = await client
      .from('travel_diary')
      .select('id,title,title_bn,district,location,visit_date,story,story_bn,cover_image_path,is_published,sort_order,legacy_key,created_at,updated_at')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) {
      list.replaceChildren(makeElement('p', 'empty-state error-text', `Could not load travel diary: ${error.message}`));
      if (hint) hint.textContent = 'Travel Diary could not be loaded.';
      if (count) count.textContent = '—';
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    if (count) count.textContent = String(rows.length);
    if (hint) hint.textContent = rows.length ? `${rows.length} saved travel entr${rows.length === 1 ? 'y' : 'ies'}. Select Edit to change one.` : 'No travel entries have been saved yet.';
    list.replaceChildren();
    if (!rows.length) {
      list.append(makeElement('p', 'empty-state', 'No travel entries yet. Add your first journey using the form.'));
      return;
    }
    for (const item of rows) {
      const card = makeElement('article', 'travel-item');
      if (item.cover_image_path) {
        const img = document.createElement('img');
        img.className = 'travel-item-preview';
        img.src = publicMediaUrl(item.cover_image_path);
        img.alt = item.title || 'Travel cover photo';
        img.loading = 'lazy';
        card.append(img);
      }
      const body = makeElement('div', 'travel-item-body');
      const top = makeElement('div', 'content-item-top');
      const identity = makeElement('div', 'content-item-identity');
      identity.append(makeElement('strong', 'content-item-title', item.title || '(Untitled journey)'));
      if (item.title_bn) identity.append(makeElement('div', 'travel-item-meta', item.title_bn));
      const metadata = [item.district, item.location, item.visit_date].filter(Boolean).join(' · ');
      identity.append(makeElement('div', 'travel-item-meta', metadata || 'No district, location or date added'));
      const status = makeElement('span', item.is_published ? 'pill pill-published' : 'pill pill-draft', item.is_published ? 'Published' : 'Draft');
      top.append(identity, status);
      const story = makeElement('p', 'content-item-body', item.story || 'No story added');
      const actions = makeElement('div', 'content-item-actions');
      const edit = makeElement('button', 'btn btn-secondary btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', async () => {
        $('travelId').value = item.id;
        $('travelTitle').value = item.title || '';
        $('travelTitleBn').value = item.title_bn || '';
        $('travelDistrict').value = item.district || '';
        $('travelLocation').value = item.location || '';
        $('travelDate').value = item.visit_date || '';
        $('travelStory').value = item.story || '';
        $('travelStoryBn').value = item.story_bn || '';
        $('travelPublished').checked = !!item.is_published;
        await loadTravelCoverOptions(item.cover_image_path || '');
        $('travelFormHeading').textContent = 'Edit travel entry';
        $('saveTravelBtn').textContent = 'Update travel entry';
        setTravelMessage(`Editing “${item.title}”.`, 'info');
        $('travel-manager').scrollIntoView({ behavior: 'smooth', block: 'start' });
        $('travelTitle').focus({ preventScroll: true });
      });
      const togglePublish = makeElement('button', 'btn btn-secondary btn-small', item.is_published ? 'Unpublish' : 'Publish');
      togglePublish.type = 'button';
      togglePublish.addEventListener('click', async () => {
        const nextStatus = !item.is_published;
        togglePublish.disabled = true;
        togglePublish.textContent = 'Updating…';
        const { error: publishError } = await client.from('travel_diary')
          .update({ is_published: nextStatus, updated_at: new Date().toISOString() })
          .eq('id', item.id);
        if (publishError) {
          togglePublish.disabled = false;
          togglePublish.textContent = item.is_published ? 'Unpublish' : 'Publish';
          setTravelMessage(`Could not change publish status: ${publishError.message}`, 'error');
          return;
        }
        setTravelMessage(nextStatus ? 'Travel story published.' : 'Travel story unpublished.', 'success');
        await loadTravelDiary();
      });
      const remove = makeElement('button', 'btn btn-danger btn-small', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete the travel entry “${item.title}”? This cannot be undone.`)) return;
        remove.disabled = true;
        remove.textContent = 'Deleting…';
        const { error: deleteError } = await client.from('travel_diary').delete().eq('id', item.id);
        if (deleteError) {
          remove.disabled = false;
          remove.textContent = 'Delete';
          setTravelMessage(`Delete failed: ${deleteError.message}`, 'error');
          return;
        }
        if ($('travelId').value === item.id) resetTravelForm();
        setTravelMessage('Travel entry deleted.', 'success');
        await loadTravelDiary();
      });
      actions.append(edit, togglePublish, remove);
      body.append(top, story, actions);
      card.append(body);
      list.append(card);
    }
  }

  function legacyDiaryEntries() {
    const entries = window.MDF?.diary;
    if (!Array.isArray(entries)) return [];
    const districtById = { 1: 'Sunamganj', 2: 'Bandarban', 3: '', 4: 'Sylhet', 5: 'Patuakhali' };
    const storyBn = {
      1: [
        'রাত নয়টার কিছু পরে বৃষ্টি থামল। আমাদের মাঝি কালাম ভাই ইঞ্জিন বন্ধ করতেই চারপাশে একসঙ্গে নেমে এল নীরবতা—এতটাই গভীর যে নৌকার গায়ে পানির মৃদু আঘাত আর দূরের দ্বীপের মতো দেখতে একটি গ্রাম থেকে কুকুরের ডাকও শুনতে পাচ্ছিলাম।',
        'এরপর মেঘ সরে গেল। জুলাইয়ের টাঙ্গুয়ার হাওর এত বিস্তৃত ও স্থির থাকে যে তারাগুলো শুধু আমাদের মাথার ওপরেই ছিল না, মনে হচ্ছিল পানির নিচেও জ্বলছে। আমরা হাউসবোটের ছাদে শুয়ে ছিলাম; অনেকক্ষণ কেউ কোনো কথা বলেনি। একটি ছবিও তুলিনি। কিছু রাত শুধু স্মৃতিতেই ধরে রাখতে হয়।',
        'ভোরে দিগন্তে মেঘালয়ের পাহাড় নীলের ওপর নীল হয়ে ভেসে উঠল, জেলেরা তখনই কাজে নেমে পড়েছে। কালাম ভাই মাটির চুলায় চা বানালেন। আমার জীবনের সেরা চায়ের কাপ ছিল সেটি—যদিও মনে হয় তার বেশির ভাগই ছিল চিনি।'
      ],
      2: [
        'সবাইকে বলেছিলাম একা ভ্রমণ করতে চাই, তারপর পুরো বাসযাত্রা জুড়ে ভাবছিলাম কেন এমন বলেছি। অন্ধকারে বান্দরবান পৌঁছালাম—কাঠের ধোঁয়ার গন্ধ, অপ্রত্যাশিত শীত, আর এক হোটেল মালিক, যিনি আগে কিছু খেতে জোর করলেন।',
        'নীলগিরির জিপ ভোর পাঁচটায় ছাড়ল। রাস্তা এত ঘন মেঘের ভেতর দিয়ে ওপরে উঠেছে যে চালক যেন স্মৃতি থেকেই পথ চিনছিলেন। তারপর হঠাৎ আমরা মেঘের ওপরে—নিচে সাদা সমুদ্রের মতো উপত্যকা, তার ফাঁকে ফাঁকে পিঠ তুলে থাকা তিমির মতো পাহাড়ের সারি।',
        'তখন বুঝলাম মানুষ কেন পাহাড়ে ওঠে। কারণ শুধু দৃশ্য নয়; সেই মুহূর্ত, যখন পৃথিবী নতুনভাবে সাজানো মনে হয় আর বিশাল আকাশের সামনে নিজের দুশ্চিন্তাগুলো খুব ছোট লাগে।'
      ],
      3: [
        'বনরক্ষী নিচু হয়ে কাদার দিকে ইশারা করে খুব নিচু স্বরে বললেন, “আজকের।” চারটি আঙুলের ছাপ, চওড়া পায়ের প্যাড—প্রতিটি ছাপ আমার হাতের তালুর মতো বড়। কয়েক ঘণ্টা আগেই বাঘটি এই পথ দিয়ে হেঁটে গেছে।',
        'এরপর সুন্দরবনে কেউ জোরে কথা বলে না। তখন চারপাশের সব শব্দ কানে আসে—কাঁকড়ার খোলসের টুকটুক শব্দ, গুইসাপের পাতার ভেতর নড়াচড়া, আর চিত্রা হরিণের সতর্ক ডাক, যাতে সবাই থমকে যায়।',
        'আমরা বাঘটিকে দেখিনি। প্রায় কেউই দেখে না। কিন্তু সেখানে আমি সবচেয়ে স্পষ্টভাবে অনুভব করেছি—আমি কেবল একজন অতিথি।'
      ],
      4: [
        'ইচ্ছে করেই জানালার পাশের আসন নিয়েছিলাম; এক চাচা সুন্দর করে অনুরোধ করলেও আসন ছাড়িনি। ক্ষমা করবেন, চাচা। ভৈরব সেতুর কাছে আলোটা দেখার মতো ছিল।',
        'বাংলাদেশকে দেখার সবচেয়ে সৎ উপায় হলো ট্রেনে ভ্রমণ। ধানক্ষেত, তারপর বাজার, তারপর হাত নাড়তে থাকা শিশু, তারপর চা—হঠাৎ, অবিরাম চা—শ্রীমঙ্গলের পাহাড়জুড়ে ছড়িয়ে পড়ে।',
        'আখাউড়ায় এক ঝালমুড়ি বিক্রেতা উঠলেন, শায়েস্তাগঞ্জে নেমে গেলেন। আমি তিন প্যাকেট কিনেছিলাম। কোনো আফসোস নেই।'
      ],
      5: [
        'কুয়াকাটা একই সৈকত থেকে সূর্যোদয় ও সূর্যাস্ত দেখার প্রতিশ্রুতি দেয়। তবু সকাল ছয়টায় পূর্বদিকে সমুদ্র থেকে সূর্য উঠতে না দেখা পর্যন্ত আমি বিশ্বাস করিনি।',
        'সন্ধ্যায় আমরা পশ্চিমে লেবুর চরে হাঁটলাম, আর সেখানে আবার সূর্য ডুবে গেল—প্রথমে কমলা, তারপর লাল, শেষে হারিয়ে গেল।',
        'বারো ঘণ্টা, একটি সৈকত, দুটি সূর্য। কিছু জায়গা এমনভাবেই উদার হয়।'
      ]
    };
    return entries.map((entry, index) => {
      const id = Number(entry.id || index + 1);
      const date = new Date(`${entry.date} 12:00:00`);
      const visitDate = Number.isNaN(date.getTime()) ? null : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const coverSource = Array.isArray(entry.img) ? entry.img[0] : entry.img;
      return {
        id,
        legacy_key: `original-diary:${id}`,
        title: Array.isArray(entry.t) ? (entry.t[0] || `Original diary ${id}`) : String(entry.t || `Original diary ${id}`),
        title_bn: Array.isArray(entry.t) ? (entry.t[1] || null) : null,
        district: districtById[id] || '',
        location: entry.loc || 'Bangladesh',
        visit_date: visitDate,
        story: Array.isArray(entry.body) ? entry.body.join('\n\n') : String(entry.body || ''),
        story_bn: (storyBn[id] || []).join('\n\n'),
        cover_source: coverSource,
        sort_order: id
      };
    });
  }

  async function importLegacyTravelDiary() {
    const button = $('importLegacyTravelBtn');
    const message = $('legacyTravelImportMessage');
    if (!button || !message) return;
    const entries = legacyDiaryEntries();
    if (!entries.length) {
      message.className = 'form-message error';
      message.textContent = 'Original data.js diary entries were not found. Keep data.js and the img/ folder in the website root.';
      return;
    }
    button.disabled = true;
    const originalText = 'Import original Travel Diary stories';
    button.textContent = 'Checking existing stories…';
    message.className = 'form-message info';
    message.textContent = `Checking ${entries.length} original stories…`;
    const keys = entries.map(item => item.legacy_key);
    const { data: existing, error: existingError } = await client
      .from('travel_diary').select('legacy_key').in('legacy_key', keys);
    if (existingError) {
      button.disabled = false;
      button.textContent = originalText;
      message.className = 'form-message error';
      message.textContent = `Could not check old stories: ${existingError.message}. Run travel_diary_legacy_import.sql first.`;
      return;
    }
    const existingKeys = new Set((existing || []).map(row => row.legacy_key));
    const pending = entries.filter(item => !existingKeys.has(item.legacy_key));
    if (!pending.length) {
      button.disabled = false;
      button.textContent = originalText;
      message.className = 'form-message success';
      message.textContent = `All ${entries.length} original Travel Diary stories are already imported. No duplicates added.`;
      await loadTravelDiary();
      await loadTravelCoverOptions();
      return;
    }

    let imported = 0;
    const failures = [];
    for (let index = 0; index < pending.length; index++) {
      const item = pending[index];
      button.textContent = `Importing ${index + 1}/${pending.length}…`;
      message.textContent = `Importing ${index + 1} of ${pending.length}: ${item.title}`;
      let storagePath = null;
      try {
        if (item.cover_source) {
          const response = await fetch(item.cover_source, { cache: 'no-cache' });
          if (!response.ok) throw new Error(`Could not read ${item.cover_source} (${response.status}). Check that the img/ folder is present.`);
          const blob = await response.blob();
          if (!blob.size) throw new Error(`The cover image ${item.cover_source} is empty.`);
          const filename = item.cover_source.split('/').pop() || `diary-${item.id}.jpg`;
          storagePath = `legacy-import/travel-diary/original-diary-${item.id}-${filename}`;
          const ext = filename.split('.').pop()?.toLowerCase();
          const contentType = blob.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');
          const { error: uploadError } = await client.storage.from(MEDIA_BUCKET).upload(storagePath, blob, {
            cacheControl: '3600', contentType, upsert: true
          });
          if (uploadError) throw new Error(`Cover upload failed: ${uploadError.message}`);
        }
        const record = {
          legacy_key: item.legacy_key,
          title: item.title,
          title_bn: item.title_bn,
          district: item.district,
          location: item.location,
          visit_date: item.visit_date,
          story: item.story,
          story_bn: item.story_bn,
          cover_image_path: storagePath,
          is_published: true,
          sort_order: item.sort_order,
          created_by: currentUser.id
        };
        const { error: insertError } = await client.from('travel_diary').insert(record);
        if (insertError) throw new Error(`Database save failed: ${insertError.message}`);
        imported++;
      } catch (error) {
        if (storagePath) {
          await client.storage.from(MEDIA_BUCKET).remove([storagePath]).catch(() => {});
        }
        failures.push(`${item.title}: ${error?.message || 'Unknown error'}`);
      }
    }
    button.disabled = false;
    button.textContent = originalText;
    if (failures.length) {
      message.className = 'form-message error';
      message.textContent = `Imported ${imported} of ${pending.length} remaining stories; ${existingKeys.size} already existed. First issue: ${failures[0]}`;
    } else {
      message.className = 'form-message success';
      message.textContent = `Import complete: ${imported} original Travel Diary stories added; ${existingKeys.size} existing items skipped. Total original stories: ${entries.length}.`;
    }
    await loadTravelCoverOptions();
    await loadTravelDiary();
  }

  async function saveTravelDiary(event) {
    event.preventDefault();
    const id = $('travelId').value.trim();
    const title = $('travelTitle').value.trim();
    if (!title) {
      setTravelMessage('Please enter a travel title.', 'error');
      $('travelTitle').focus();
      return;
    }
    const payload = {
      title,
      title_bn: $('travelTitleBn').value.trim() || null,
      district: $('travelDistrict').value.trim(),
      location: $('travelLocation').value.trim(),
      visit_date: $('travelDate').value || null,
      story: $('travelStory').value.trim(),
      story_bn: $('travelStoryBn').value.trim() || null,
      cover_image_path: $('travelCoverImage').value || null,
      is_published: $('travelPublished').checked,
      updated_at: new Date().toISOString()
    };
    const button = $('saveTravelBtn');
    const originalText = id ? 'Update travel entry' : 'Save travel entry';
    button.disabled = true;
    button.textContent = 'Saving…';
    setTravelMessage('Saving travel entry to Supabase…', 'info');
    const result = id
      ? await client.from('travel_diary').update(payload).eq('id', id).select('id').maybeSingle()
      : await client.from('travel_diary').insert(payload).select('id').single();
    button.disabled = false;
    button.textContent = originalText;
    if (result.error) {
      setTravelMessage(`Save failed: ${result.error.message}`, 'error');
      return;
    }
    setTravelMessage(id ? 'Travel entry updated successfully.' : 'Travel entry saved successfully.', 'success');
    resetTravelForm();
    await loadTravelDiary();
  }


  // One-time import of the six original MDF memories from data.js and img/.
  function originalMemoryEntries() {
    const entries = window.MDF?.memories;
    if (!Array.isArray(entries)) return [];
    return entries.map((entry, index) => {
      const id = index + 1;
      const title = Array.isArray(entry.t) ? (entry.t[0] || `Original memory ${id}`) : String(entry.t || `Original memory ${id}`);
      const titleBn = Array.isArray(entry.t) ? (entry.t[1] || '') : '';
      const descEn = Array.isArray(entry.d) ? (entry.d[0] || '') : String(entry.d || '');
      const descBn = Array.isArray(entry.d) ? (entry.d[1] || '') : '';
      const description = [descEn, descBn].filter(Boolean).join('\n\n');
      const imageSource = String(entry.img || '').trim();
      return {
        legacy_key: `original-memory:${id}:${imageSource}`,
        title,
        description,
        memory_date: parseOriginalMemoryDate(entry.date),
        category: entry.fav ? 'Favourite' : 'Personal',
        location: entry.loc || 'Bangladesh',
        image_source: imageSource,
        sort_order: id
      };
    });
  }

  function parseOriginalMemoryDate(value) {
    const match = String(value || '').trim().match(/^([A-Za-z]{3,})\s+(\d{4})$/);
    if (!match) return null;
    const months = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
    const month = months[match[1].slice(0, 3).toLowerCase()];
    return month ? `${match[2]}-${month}-01` : null;
  }

  function safeLegacyMemoryFilename(name) {
    return String(name || 'memory-photo').normalize('NFKD')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[-.]+|[-.]+$/g, '')
      .slice(-100) || 'memory-photo';
  }

  async function importLegacyMemories() {
    const button = $('importLegacyMemoriesBtn');
    const message = $('legacyMemoriesImportMessage');
    if (!button || !message) return;
    const entries = originalMemoryEntries();
    if (!entries.length) {
      message.className = 'form-message error';
      message.textContent = 'Original memories were not found. Keep data.js and the img/ folder in the website root.';
      return;
    }

    const originalText = 'Import original memories';
    button.disabled = true;
    button.textContent = 'Checking existing memories…';
    message.className = 'form-message info';
    message.textContent = `Checking ${entries.length} original memories…`;

    const keys = entries.map(item => item.legacy_key);
    const { data: existing, error: existingError } = await client
      .from('my_memories').select('legacy_key').in('legacy_key', keys);
    if (existingError) {
      button.disabled = false;
      button.textContent = originalText;
      message.className = 'form-message error';
      message.textContent = `Could not check existing memories: ${existingError.message}. Run my_memories_legacy_import.sql first.`;
      return;
    }

    const existingKeys = new Set((existing || []).map(row => row.legacy_key));
    const pending = entries.filter(item => !existingKeys.has(item.legacy_key));
    if (!pending.length) {
      button.disabled = false;
      button.textContent = originalText;
      message.className = 'form-message success';
      message.textContent = `All ${entries.length} original memories are already imported. No duplicates added.`;
      await loadMemories();
      return;
    }

    let imported = 0;
    const failures = [];
    for (let index = 0; index < pending.length; index++) {
      const item = pending[index];
      button.textContent = `Importing ${index + 1}/${pending.length}…`;
      message.textContent = `Importing ${index + 1} of ${pending.length}: ${item.title}`;
      let storagePath = null;
      try {
        if (!item.image_source) throw new Error('The original memory has no image path.');
        const response = await fetch(item.image_source, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`Could not read ${item.image_source} (${response.status}). Keep the img/ folder in the website root.`);
        const blob = await response.blob();
        if (!blob.size) throw new Error(`The source image ${item.image_source} is empty.`);
        const filename = item.image_source.split('/').pop() || `memory-${index + 1}.jpg`;
        storagePath = `legacy-import/memories/original-memory-${index + 1}-${safeLegacyMemoryFilename(filename)}`;
        const ext = filename.split('.').pop()?.toLowerCase();
        const contentType = blob.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/jpeg');
        const { error: uploadError } = await client.storage.from(PRIVATE_MEDIA_BUCKET).upload(storagePath, blob, {
          cacheControl: '3600', contentType, upsert: true
        });
        if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`);

        const record = {
          legacy_key: item.legacy_key,
          title: item.title,
          description: item.description,
          memory_date: item.memory_date,
          category: item.category,
          location: item.location,
          media_type: 'image',
          bucket_id: PRIVATE_MEDIA_BUCKET,
          file_path: storagePath,
          is_published: false,
          sort_order: item.sort_order,
          created_by: currentUser.id,
          updated_at: new Date().toISOString()
        };
        const { error: insertError } = await client.from('my_memories').insert(record);
        if (insertError) throw new Error(`Database save failed: ${insertError.message}`);
        imported++;
      } catch (error) {
        if (storagePath) await client.storage.from(PRIVATE_MEDIA_BUCKET).remove([storagePath]).catch(() => {});
        failures.push(`${item.title}: ${error?.message || 'Unknown error'}`);
      }
    }

    button.disabled = false;
    button.textContent = originalText;
    if (failures.length) {
      message.className = 'form-message error';
      message.textContent = `Imported ${imported} of ${pending.length} remaining memories; ${existingKeys.size} already existed. First issue: ${failures[0]}`;
    } else {
      message.className = 'form-message success';
      message.textContent = `Import complete: ${imported} original memories added; ${existingKeys.size} existing items skipped. Total original memories: ${entries.length}.`;
    }
    await loadMemories();
  }

  // My Memories manager — database permissions are enforced by public.my_memories RLS.
  function setMemoryMessage(message, type = '') {
    const node = $('memoryMessage');
    if (!node) return;
    node.textContent = message;
    node.className = `form-message ${type}`.trim();
  }

  function resetMemoryForm() {
    $('memoryForm')?.reset();
    if ($('memoryId')) $('memoryId').value = '';
    if ($('memoryExistingPath')) $('memoryExistingPath').value = '';
    const bucketField = memoryExistingBucketField();
    if (bucketField) bucketField.value = MEDIA_BUCKET;
    if ($('memoryMediaType')) $('memoryMediaType').value = 'text';
    if ($('memoryPublished')) $('memoryPublished').checked = false;
    if ($('memoryFavourite')) $('memoryFavourite').checked = false;
    if ($('memoryFormHeading')) $('memoryFormHeading').textContent = 'Add a memory';
    if ($('saveMemoryBtn')) $('saveMemoryBtn').textContent = 'Save memory';
    if ($('memoryFileHint')) $('memoryFileHint').textContent = 'For Photo or Video memories, select a file. On edit, leave this empty to keep the existing file.';
    setMemoryMessage('');
  }

  function safeMemoryFilename(name) {
    return String(name || 'memory-file').normalize('NFKD')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[-.]+|[-.]+$/g, '')
      .slice(-100) || 'memory-file';
  }

  function memoryExistingBucketField() {
    const form = $('memoryForm');
    if (!form) return null;
    let field = $('memoryExistingBucket');
    if (!field) {
      field = document.createElement('input');
      field.type = 'hidden';
      field.id = 'memoryExistingBucket';
      field.name = 'memoryExistingBucket';
      form.append(field);
    }
    return field;
  }

  async function memoryStorageUrl(bucket, path) {
    if (!path) return '';
    const bucketId = bucket || MEDIA_BUCKET;
    if (bucketId === PRIVATE_MEDIA_BUCKET) {
      const { data, error } = await client.storage.from(PRIVATE_MEDIA_BUCKET).createSignedUrl(path, 60 * 60);
      if (error) {
        console.warn('[MDF Memories] Could not create private preview URL:', error.message);
        return '';
      }
      return data?.signedUrl || '';
    }
    return publicMediaUrl(path);
  }

  function privateMemoryPath(filename) {
    const uniquePart = (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`);
    return `memories/${currentUser.id}/${uniquePart}-${safeMemoryFilename(filename)}`;
  }

  async function copyMemoryObject(sourceBucket, sourcePath, targetBucket, filename, title = 'Memory') {
    const { data: blob, error: downloadError } = await client.storage.from(sourceBucket).download(sourcePath);
    if (downloadError || !blob) {
      return { ok: false, message: `Could not download ${title}: ${downloadError?.message || 'Storage returned no file.'}` };
    }
    const nextPath = privateMemoryPath(filename || sourcePath.split('/').pop() || 'memory-file');
    const { error: uploadError } = await client.storage.from(targetBucket).upload(nextPath, blob, {
      cacheControl: '3600',
      contentType: blob.type || undefined,
      upsert: false
    });
    if (uploadError) return { ok: false, message: `Could not copy ${title} to ${targetBucket}: ${uploadError.message}` };

    // Verify the uploaded copy by downloading it again and comparing SHA-256.
    // The source object is never removed unless this verification and the DB update succeed.
    const { data: verifiedBlob, error: verifyError } = await client.storage.from(targetBucket).download(nextPath);
    if (verifyError || !verifiedBlob) {
      const { error: cleanupError } = await client.storage.from(targetBucket).remove([nextPath]);
      const cleanupNote = cleanupError ? ` The unverified target copy may remain: ${cleanupError.message}` : '';
      return { ok: false, message: `Could not verify copied file for ${title}: ${verifyError?.message || 'No file returned.'}.${cleanupNote}` };
    }

    if (blob.size !== verifiedBlob.size) {
      const { error: cleanupError } = await client.storage.from(targetBucket).remove([nextPath]);
      const cleanupNote = cleanupError ? ` The unverified target copy may remain: ${cleanupError.message}` : '';
      return { ok: false, message: `Verification failed for ${title}: file size does not match.${cleanupNote}` };
    }

    try {
      const digest = async (fileBlob) => {
        const bytes = await fileBlob.arrayBuffer();
        if (!window.crypto?.subtle?.digest) throw new Error('Secure SHA-256 verification is unavailable in this browser.');
        const hash = await window.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, '0')).join('');
      };
      const [sourceHash, copiedHash] = await Promise.all([digest(blob), digest(verifiedBlob)]);
      if (sourceHash !== copiedHash) {
        const { error: cleanupError } = await client.storage.from(targetBucket).remove([nextPath]);
        const cleanupNote = cleanupError ? ` The unverified target copy may remain: ${cleanupError.message}` : '';
        return { ok: false, message: `Verification failed for ${title}: SHA-256 does not match.${cleanupNote}` };
      }
    } catch (verificationException) {
      const { error: cleanupError } = await client.storage.from(targetBucket).remove([nextPath]);
      const cleanupNote = cleanupError ? ` The unverified target copy may remain: ${cleanupError.message}` : '';
      return { ok: false, message: `Could not verify copied file for ${title}: ${verificationException.message}.${cleanupNote}` };
    }

    return { ok: true, newPath: nextPath, verified: true };
  }

  async function migrateMemoryFile(item, targetBucket) {
    const sourceBucket = item.bucket_id || MEDIA_BUCKET;
    if (!item.file_path || sourceBucket === targetBucket) return { ok: true, unchanged: true };
    const copied = await copyMemoryObject(
      sourceBucket,
      item.file_path,
      targetBucket,
      item.file_path.split('/').pop(),
      item.title || 'Memory'
    );
    if (!copied.ok) return copied;

    const { data: updatedRow, error: updateError } = await client.from('my_memories')
      .update({ bucket_id: targetBucket, file_path: copied.newPath, updated_at: new Date().toISOString() })
      .eq('id', item.id)
      .select('id,bucket_id,file_path')
      .maybeSingle();
    if (updateError || !updatedRow || updatedRow.bucket_id !== targetBucket || updatedRow.file_path !== copied.newPath) {
      const { error: cleanupError } = await client.storage.from(targetBucket).remove([copied.newPath]);
      const reason = updateError?.message || 'Database did not confirm the new bucket and file path.';
      const cleanupNote = cleanupError ? ` The verified target copy may remain: ${cleanupError.message}` : '';
      return { ok: false, message: `Could not confirm the database update for ${item.title}: ${reason}.${cleanupNote}` };
    }

    const { error: removeError } = await client.storage.from(sourceBucket).remove([item.file_path]);
    if (removeError) {
      return { ok: true, warning: `Updated ${item.title}, but the old ${sourceBucket} copy remains: ${removeError.message}` };
    }
    return { ok: true, newPath: copied.newPath };
  }

  function installPrivateMemoryControls() {
    const refreshButton = $('refreshMemoriesBtn');
    if (refreshButton && !$('secureMemoryStorageBtn')) {
      const button = makeElement('button', 'btn btn-secondary', 'Secure private memory files');
      button.id = 'secureMemoryStorageBtn';
      button.type = 'button';
      button.addEventListener('click', securePrivateMemoryFiles);
      refreshButton.insertAdjacentElement('afterend', button);
    }
    const description = $('memoryForm')?.querySelector('.field-hint');
    if (description && !description.dataset.privateStorageHint) {
      description.dataset.privateStorageHint = 'true';
      description.textContent += ' Published media is kept in the public bucket; unpublished media is kept in the private bucket.';
    }
    memoryExistingBucketField();
  }

  async function securePrivateMemoryFiles() {
    const button = $('secureMemoryStorageBtn');
    if (!button) return;
    if (!window.confirm('Move media files to the correct bucket? Published memories will use mdf-public-media; unpublished memories will use mdf-private-media. Existing records and files are kept until each copy is verified.')) return;
    button.disabled = true;
    const oldText = button.textContent;
    button.textContent = 'Checking memory files…';
    setMemoryMessage('Checking the storage location of saved memories…', 'info');
    const { data, error } = await client.from('my_memories')
      .select('id,title,media_type,bucket_id,file_path,is_published')
      .not('file_path', 'is', null)
      .limit(500);
    if (error) {
      button.disabled = false;
      button.textContent = oldText;
      setMemoryMessage(`Could not check memory files: ${error.message}`, 'error');
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    const pending = rows.filter(item => (item.bucket_id || MEDIA_BUCKET) !== (item.is_published ? MEDIA_BUCKET : PRIVATE_MEDIA_BUCKET));
    if (!pending.length) {
      button.disabled = false;
      button.textContent = oldText;
      setMemoryMessage('All memory media files are already stored in the correct bucket.', 'success');
      await loadMemories();
      return;
    }
    let moved = 0;
    const failures = [];
    const warnings = [];
    for (let i = 0; i < pending.length; i++) {
      const item = pending[i];
      button.textContent = `Securing ${i + 1}/${pending.length}…`;
      setMemoryMessage(`Securing ${i + 1} of ${pending.length}: ${item.title || 'Memory'}…`, 'info');
      const target = item.is_published ? MEDIA_BUCKET : PRIVATE_MEDIA_BUCKET;
      const result = await migrateMemoryFile(item, target);
      if (result.ok) {
        moved++;
        if (result.warning) warnings.push(result.warning);
      } else {
        failures.push(result.message);
      }
    }
    button.disabled = false;
    button.textContent = oldText;
    if (failures.length) {
      setMemoryMessage(`Moved ${moved} file(s); ${failures.length} failed. First issue: ${failures[0]}`, 'error');
    } else if (warnings.length) {
      setMemoryMessage(`Moved ${moved} file(s). Check old-file cleanup: ${warnings[0]}`, 'info');
    } else {
      setMemoryMessage(`Storage check complete: ${moved} file(s) moved to the correct bucket.`, 'success');
    }
    await loadMemories();
  }

  async function loadMemories() {
    const list = $('memoryList');
    const hint = $('memoryListHint');
    const count = $('memoryCount');
    if (!list) return;
    list.replaceChildren(makeElement('p', 'empty-state', 'Loading memories…'));
    const { data, error } = await client
      .from('my_memories')
      .select('id,title,description,memory_date,category,location,media_type,bucket_id,file_path,is_published,is_favourite,sort_order,created_at,updated_at')
      .order('memory_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) {
      list.replaceChildren(makeElement('p', 'empty-state error-text', `Could not load memories: ${error.message}`));
      if (hint) hint.textContent = 'Memories could not be loaded. Check the Data API exposure and RLS policies.';
      if (count) count.textContent = '—';
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    if (count) count.textContent = String(rows.length);
    if (hint) hint.textContent = rows.length ? `${rows.length} saved memor${rows.length === 1 ? 'y' : 'ies'}. Select Edit to change one.` : 'No memories have been saved yet.';
    list.replaceChildren();
    if (!rows.length) {
      list.append(makeElement('p', 'empty-state', 'No memories yet. Add your first memory using the form.'));
      return;
    }
    for (const item of rows) {
      const card = makeElement('article', 'memory-item');
      const url = item.file_path ? await memoryStorageUrl(item.bucket_id, item.file_path) : '';
      if (url && item.media_type === 'image') {
        const preview = document.createElement('img');
        preview.className = 'memory-item-preview';
        preview.src = url;
        preview.alt = item.title || 'Memory photo';
        preview.loading = 'lazy';
        card.append(preview);
      } else if (url && item.media_type === 'video') {
        const preview = document.createElement('video');
        preview.className = 'memory-item-preview memory-video-preview';
        preview.src = url;
        preview.controls = true;
        preview.preload = 'metadata';
        preview.playsInline = true;
        card.append(preview);
      }
      const body = makeElement('div', 'memory-item-body');
      const top = makeElement('div', 'content-item-top');
      const identity = makeElement('div', 'content-item-identity');
      identity.append(makeElement('strong', 'content-item-title', item.title || '(Untitled memory)'));
      const meta = [item.category, item.location, item.memory_date].filter(Boolean).join(' · ');
      identity.append(makeElement('div', 'memory-item-meta', meta || (item.media_type === 'text' ? 'Text memory' : item.media_type)));
      if (item.file_path) identity.append(makeElement('div', 'memory-item-meta', item.bucket_id === PRIVATE_MEDIA_BUCKET ? 'Private Storage' : 'Public Storage'));
      const state = makeElement('span', item.is_published ? 'pill pill-published' : 'pill pill-draft', item.is_published ? 'Published' : 'Private');
      if (item.is_favourite) identity.append(makeElement('span', 'memory-item-meta', '★ Favourite'));
      top.append(identity, state);
      const description = makeElement('p', 'content-item-body', item.description || 'No description');
      const actions = makeElement('div', 'content-item-actions');
      const edit = makeElement('button', 'btn btn-secondary btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        $('memoryId').value = item.id;
        $('memoryExistingPath').value = item.file_path || '';
        const bucketField = memoryExistingBucketField();
        if (bucketField) bucketField.value = item.bucket_id || MEDIA_BUCKET;
        $('memoryTitle').value = item.title || '';
        $('memoryDescription').value = item.description || '';
        $('memoryDate').value = item.memory_date || '';
        $('memoryCategory').value = item.category || '';
        $('memoryLocation').value = item.location || '';
        $('memoryMediaType').value = item.media_type || 'text';
        $('memoryFile').value = '';
        $('memoryPublished').checked = !!item.is_published;
        $('memoryFavourite').checked = !!item.is_favourite;
        $('memoryFormHeading').textContent = 'Edit memory';
        $('saveMemoryBtn').textContent = 'Save changes';
        $('memoryFileHint').textContent = item.file_path
          ? `Current ${item.media_type} file is saved. Choose a new file only to replace it.`
          : 'No file is attached. Select one if this is a Photo or Video memory.';
        setMemoryMessage(`Editing “${item.title}”.`, 'info');
        $('memories-manager').scrollIntoView({ behavior: 'smooth', block: 'start' });
        $('memoryTitle').focus({ preventScroll: true });
      });
      const remove = makeElement('button', 'btn btn-danger btn-small', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete “${item.title || 'this memory'}”? This cannot be undone.`)) return;
        remove.disabled = true;
        remove.textContent = 'Deleting…';
        const { error: deleteError } = await client.from('my_memories').delete().eq('id', item.id);
        if (deleteError) {
          remove.disabled = false;
          remove.textContent = 'Delete';
          setMemoryMessage(`Delete failed: ${deleteError.message}`, 'error');
          return;
        }
        if (item.file_path) {
          const { error: fileError } = await client.storage.from(item.bucket_id || MEDIA_BUCKET).remove([item.file_path]);
          if (fileError) setMemoryMessage(`Memory deleted, but its Storage file could not be removed: ${fileError.message}`, 'error');
          else setMemoryMessage('Memory and attached file deleted.', 'success');
        } else {
          setMemoryMessage('Memory deleted.', 'success');
        }
        if ($('memoryId').value === item.id) resetMemoryForm();
        await loadMemories();
      });
      actions.append(edit, remove);
      body.append(top, description, actions);
      card.append(body);
      list.append(card);
    }
  }

  async function saveMemory(event) {
    event.preventDefault();
    const id = $('memoryId').value.trim();
    const existingPath = $('memoryExistingPath').value.trim();
    const existingBucket = memoryExistingBucketField()?.value || MEDIA_BUCKET;
    const isPublished = $('memoryPublished').checked;
    const targetBucket = isPublished ? MEDIA_BUCKET : PRIVATE_MEDIA_BUCKET;
    const title = $('memoryTitle').value.trim();
    const description = $('memoryDescription').value.trim();
    const mediaType = $('memoryMediaType').value;
    const file = $('memoryFile').files?.[0] || null;
    if (!title) {setMemoryMessage('Please enter a memory title.', 'error');
      $('memoryTitle').focus();
      return;
    }
    if (!['text', 'image', 'video'].includes(mediaType)) {
      setMemoryMessage('Choose Text, Photo or Video as the memory type.', 'error');
      return;
    }
    if (file) {
      const matchesType = mediaType === 'image' ? file.type.startsWith('image/') : mediaType === 'video' ? file.type.startsWith('video/') : false;
      if (!matchesType) {
        setMemoryMessage(`The selected file does not match the chosen ${mediaType} memory type.`, 'error');
        return;
      }
      if (file.size > MEDIA_MAX_BYTES) {
        setMemoryMessage('The selected file is larger than 50 MB. Choose a smaller file.', 'error');
        return;
      }
    }
    if (mediaType !== 'text' && !file && !existingPath) {
      setMemoryMessage(`Choose a ${mediaType} file for this memory.`, 'error');
      $('memoryFile').focus();
      return;
    }

    const button = $('saveMemoryBtn');
    const oldButtonText = button.textContent;
    button.disabled = true;
    button.textContent = file ? 'Uploading…' : 'Saving…';
    setMemoryMessage(file ? 'Uploading the memory file to Supabase Storage…' : 'Saving memory details…', 'info');

    let nextPath = mediaType === 'text' ? null : existingPath;
    let storedBucket = existingBucket;
    let newlyUploadedPath = null;
    let newlyUploadedBucket = null;

    if (file) {
      nextPath = privateMemoryPath(file.name);
      const { error: uploadError } = await client.storage.from(targetBucket).upload(nextPath, file, {
        cacheControl: '3600', contentType: file.type, upsert: false
      });
      if (uploadError) {
        button.disabled = false;
        button.textContent = oldButtonText;
        setMemoryMessage(`Upload failed: ${uploadError.message}`, 'error');
        return;
      }
      newlyUploadedPath = nextPath;
      newlyUploadedBucket = targetBucket;
      storedBucket = targetBucket;
    } else if (mediaType !== 'text' && existingPath && existingBucket !== targetBucket) {
      button.textContent = 'Copying to secure storage…';
      const copied = await copyMemoryObject(
        existingBucket,
        existingPath,
        targetBucket,
        existingPath.split('/').pop(),
        title
      );
      if (!copied.ok) {
        button.disabled = false;
        button.textContent = oldButtonText;
        setMemoryMessage(`Could not change memory privacy: ${copied.message}`, 'error');
        return;
      }
      nextPath = copied.newPath;
      storedBucket = targetBucket;
      newlyUploadedPath = nextPath;
      newlyUploadedBucket = targetBucket;
    } else if (mediaType === 'text') {
      storedBucket = targetBucket;
    }

    const payload = {
      title,
      description,
      memory_date: $('memoryDate').value || null,
      category: $('memoryCategory').value.trim() || 'Personal',
      location: $('memoryLocation').value.trim(),
      media_type: mediaType,
      bucket_id: storedBucket || targetBucket,
      file_path: nextPath,
      is_published: isPublished,
      is_favourite: $('memoryFavourite')?.checked || false,
      updated_at: new Date().toISOString()
    };
    let result;
    if (id) {
      result = await client.from('my_memories').update(payload).eq('id', id).select('id').maybeSingle();
    } else {
      payload.created_by = currentUser.id;
      result = await client.from('my_memories').insert(payload).select('id').single();
    }
    if (result.error) {
      if (newlyUploadedPath && newlyUploadedBucket) await client.storage.from(newlyUploadedBucket).remove([newlyUploadedPath]);
      button.disabled = false;
      button.textContent = oldButtonText;
      setMemoryMessage(`Could not save memory: ${result.error.message}`, 'error');
      return;
    }
    if (id && existingPath && (existingPath !== nextPath || mediaType === 'text')) {
      const { error: cleanupError } = await client.storage.from(existingBucket || MEDIA_BUCKET).remove([existingPath]);
      if (cleanupError) setMemoryMessage(`Memory saved, but the previous file could not be removed: ${cleanupError.message}`, 'error');
    }
    button.disabled = false;
    button.textContent = oldButtonText;
    setMemoryMessage(id ? 'Memory updated successfully.' : 'Memory saved successfully.', 'success');
    resetMemoryForm();
    await loadMemories();
  }


  async function start() {
    if (!window.supabase?.createClient || !config.url || !config.anonKey) {
      showDenied('Supabase is not configured. Return to the website and check supabase-config.js.');
      return;
    }
    client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    window.mdfSupabase = client;

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    currentUser = sessionData?.session?.user;
    if (sessionError || !currentUser) {
      showDenied('Please sign in with the approved owner account from the main website first.');
      return;
    }

    const { data: grant, error: grantError } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', currentUser.id)
      .maybeSingle();
    if (grantError || !grant) {
      showDenied('This account does not have verified owner access. Return to the website and sign in with the approved owner account.');
      return;
    }

    $('topEmail').textContent = currentUser.email || 'Owner account';
    $('accountValue').textContent = 'Active';

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('full_name,email')
      .eq('id', currentUser.id)
      .maybeSingle();
    if (profileError) {
      $('profileValue').textContent = 'Check needed';
      $('profileSummary').textContent = 'Could not read the private profile. Check the profiles SELECT policy.';
    } else if (profile) {
      $('profileValue').textContent = 'Connected';
      const label = profile.full_name || currentUser.user_metadata?.full_name || 'Owner';
      $('profileSummary').textContent = `Profile connected for ${label}. Update your name from the Admin Account panel on the main website.`;
    } else {
      $('profileValue').textContent = 'Not found';
      $('profileSummary').textContent = 'No profile row was found yet for this account.';
    }

    if (loading) loading.classList.add('hidden');
    dashboard.classList.remove('hidden');

    $('contentForm')?.addEventListener('submit', saveContent);
    $('resetContentBtn')?.addEventListener('click', resetContentForm);
    $('refreshContentBtn')?.addEventListener('click', loadContent);
    await loadContent();

    $('mediaForm')?.addEventListener('submit', saveMedia);
    $('resetMediaBtn')?.addEventListener('click', resetMediaForm);
    $('refreshMediaBtn')?.addEventListener('click', loadMedia);
    $('importLegacyMediaBtn')?.addEventListener('click', importLegacyMedia);
    await loadMedia();

    $('travelHeaderForm')?.addEventListener('submit', saveTravelHeader);
    await loadTravelHeader();

    $('importLegacyTravelBtn')?.addEventListener('click', importLegacyTravelDiary);
    $('travelForm')?.addEventListener('submit', saveTravelDiary);
    $('resetTravelBtn')?.addEventListener('click', resetTravelForm);
    $('refreshTravelBtn')?.addEventListener('click', async () => {
      await loadTravelCoverOptions($('travelCoverImage')?.value || '');
      await loadTravelDiary();
    });
    await loadTravelCoverOptions();
    await loadTravelDiary();

    $('importLegacyMemoriesBtn')?.addEventListener('click', importLegacyMemories);
    $('memoryForm')?.addEventListener('submit', saveMemory);
    $('resetMemoryBtn')?.addEventListener('click', resetMemoryForm);
    $('refreshMemoriesBtn')?.addEventListener('click', loadMemories);
    installPrivateMemoryControls();
    await loadMemories();

    $('logoutBtn')?.addEventListener('click', async () => {
      const button = $('logoutBtn');
      button.disabled = true;
      button.textContent = 'Signing out…';
      const { error } = await client.auth.signOut();
      if (error) {
        button.disabled = false;
        button.textContent = 'Sign out';
        window.alert('Could not sign out: ' + error.message);
        return;
      }
      window.location.replace('index.html');
    });
  }

  start().catch((error) => {
    console.error('Admin dashboard initialization failed:', error);
    showDenied('The dashboard could not be loaded. Check your connection and try again.');
  });
})();
