
/* MY DIGITAL FOOTPRINT — Public Owner Journal
 * Independent module. Does not modify Travel Diary.
 */
(() => {
  'use strict';

  const client = window.mdfSupabase;
  const list = document.getElementById('ownerJournalPublicList');

  if (!client || !list) return;

  const escapeHTML = (value) =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  async function loadPublicJournal() {
    list.innerHTML = '<p>Loading journal...</p>';

    const { data, error } = await client
      .from('owner_journal_entries')
      .select('id,title,content,category,cover_image,entry_date,featured,unlock_date')
      .eq('visibility', 'public')
      .eq('status', 'published')
      .order('entry_date', { ascending: false });

    if (error) {
      console.error('Owner Journal:', error);
      list.innerHTML = '<p>Journal is temporarily unavailable.</p>';
      return;
    }

    const now = Date.now();

    const entries = (data || []).filter(entry =>
      !entry.unlock_date ||
      new Date(entry.unlock_date).getTime() <= now
    );

    if (!entries.length) {
      list.innerHTML = '<p>No public journal entries yet.</p>';
      return;
    }

    list.innerHTML = entries.map(entry => {
      let cover = '';

      if (entry.cover_image) {
        const parts = entry.cover_image.split(':');
        const bucket = parts.shift();
        const path = parts.join(':');

        if (bucket === 'mdf-owner-journal-public' && path) {
          const { data: imageData } = client.storage
            .from(bucket)
            .getPublicUrl(path);

          cover = imageData?.publicUrl || '';
        }
      }

      return `
        <article class="oj-public-card">
          ${cover ? `
            <img
              class="oj-public-cover"
              src="${escapeHTML(cover)}"
              alt="${escapeHTML(entry.title)}"
              loading="lazy">
          ` : ''}

          <div class="oj-public-body">
            ${entry.featured ? '<span class="oj-public-featured">FEATURED MEMORY</span>' : ''}
            <div class="oj-public-meta">
              ${escapeHTML(entry.category)}
              · ${escapeHTML(entry.entry_date || '')}
            </div>
            <h3>${escapeHTML(entry.title)}</h3>
            <p>${escapeHTML(entry.content).replace(/\n/g, '<br>')}</p>
          </div>
        </article>
      `;
    }).join('');
  }

  loadPublicJournal();
})();
