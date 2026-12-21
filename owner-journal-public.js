
/* MY DIGITAL FOOTPRINT — Public Owner Journal
 * Independent module. Travel Diary remains untouched.
 */
(() => {
  'use strict';

  const client = window.mdfSupabase;
  const list = document.getElementById('ownerJournalPublicList');
  const timeline = document.getElementById('ownerJournalTimeline');

  if (!client || !list) {
    console.error('[Owner Journal] Supabase client or list is missing.');
    return;
  }

  const escapeHTML = value =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  function getCover(entry) {
    if (!entry.cover_image) return '';

    const parts = entry.cover_image.split(':');
    const bucket = parts.shift();
    const path = parts.join(':');

    if (bucket !== 'mdf-owner-journal-public' || !path) return '';

    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl || '';
  }

  function closeDetails() {
    document.querySelector('.oj-detail-overlay')?.remove();
    document.body.style.overflow = '';
  }

  function openDetails(entry) {
    closeDetails();

    const cover = getCover(entry);
    const overlay = document.createElement('div');

    overlay.className = 'oj-detail-overlay';

    overlay.innerHTML = `
      <div class="oj-detail-modal" role="dialog"
           aria-modal="true"
           aria-label="${escapeHTML(entry.title)}">

        <button class="oj-detail-close" type="button"
                aria-label="Close journal details">&times;</button>

        ${cover ? `
          <img class="oj-detail-cover"
               src="${escapeHTML(cover)}"
               alt="${escapeHTML(entry.title)}">
        ` : ''}

        <div class="oj-detail-content">
          <div class="oj-detail-meta">
            ${escapeHTML(entry.category)} ·
            ${escapeHTML(entry.entry_date || '')}
          </div>

          ${entry.featured
            ? '<span class="oj-public-featured">FEATURED MEMORY</span>'
            : ''}

          <h2>${escapeHTML(entry.title)}</h2>

          <div class="oj-detail-text">${escapeHTML(entry.content)}</div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    overlay.querySelector('.oj-detail-close')
      .addEventListener('click', closeDetails);

    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeDetails();
    });
  }

  function attachOpenEvents(container, selector, entries) {
    container.querySelectorAll(selector).forEach(item => {
      const open = () => {
        const entry = entries[Number(item.dataset.ojIndex)];
        if (entry) openDetails(entry);
      };

      item.addEventListener('click', open);

      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });
  }

  function renderTimeline(entries) {
    if (!timeline) return;

    if (!entries.length) {
      timeline.innerHTML = '';
      return;
    }

    const ordered = [...entries].sort((a, b) =>
      String(a.entry_date || '').localeCompare(
        String(b.entry_date || '')
      )
    );

    let lastYear = '';

    timeline.innerHTML = `
      <div class="oj-timeline">
        ${ordered.map((entry, index) => {
          const year = (entry.entry_date || '').slice(0, 4) || 'Undated';

          const yearLabel = year !== lastYear
            ? `<div class="oj-timeline-year">${escapeHTML(year)}</div>`
            : '';

          lastYear = year;

          const excerpt = String(entry.content || '').slice(0, 160);

          return `
            ${yearLabel}
            <article class="oj-timeline-item"
                     data-oj-index="${index}"
                     tabindex="0"
                     role="button"
                     aria-label="Read ${escapeHTML(entry.title)}">

              <div class="oj-timeline-date">
                ${escapeHTML(entry.entry_date || '')}
              </div>

              <div class="oj-timeline-card">
                ${entry.featured
                  ? '<span class="oj-timeline-featured">FEATURED MEMORY</span>'
                  : ''}

                <h3 class="oj-timeline-title">
                  ${escapeHTML(entry.title)}
                </h3>

                <p class="oj-timeline-excerpt">
                  ${escapeHTML(excerpt)}
                </p>

                <span class="oj-read-more">READ JOURNAL →</span>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    attachOpenEvents(timeline, '.oj-timeline-item', ordered);
  }

  async function loadPublicJournal() {
    list.innerHTML = '<p>Loading journal...</p>';

    try {
      const { data, error } = await client
        .from('owner_journal_entries')
        .select('id,title,content,category,cover_image,entry_date,featured,unlock_date')
        .eq('visibility', 'public')
        .eq('status', 'published')
        .order('entry_date', { ascending: false });

      if (error) throw error;

      const now = Date.now();

      const entries = (data || []).filter(entry =>
        !entry.unlock_date ||
        new Date(entry.unlock_date).getTime() <= now
      );

      // Timeline: oldest to newest.
      renderTimeline(entries);

      if (!entries.length) {
        list.innerHTML = '<p>No public journal entries yet.</p>';
        return;
      }

      // Gallery: newest to oldest.
      list.innerHTML = entries.map((entry, index) => {
        const cover = getCover(entry);

        return `
          <article class="oj-public-card"
                   data-oj-index="${index}"
                   tabindex="0"
                   role="button"
                   aria-label="Read ${escapeHTML(entry.title)}">

            ${cover ? `
              <img class="oj-public-cover"
                   src="${escapeHTML(cover)}"
                   alt="${escapeHTML(entry.title)}"
                   loading="lazy">
            ` : ''}

            <div class="oj-public-body">
              ${entry.featured
                ? '<span class="oj-public-featured">FEATURED MEMORY</span>'
                : ''}

              <div class="oj-public-meta">
                ${escapeHTML(entry.category)}
                · ${escapeHTML(entry.entry_date || '')}
              </div>

              <h3>${escapeHTML(entry.title)}</h3>
              <p>${escapeHTML(entry.content).replace(/\n/g, '<br>')}</p>

              <span class="oj-read-more">READ JOURNAL →</span>
            </div>
          </article>
        `;
      }).join('');

      attachOpenEvents(list, '.oj-public-card', entries);

      console.log('[Owner Journal] Loaded:', entries.length, 'entries.');

    } catch (error) {
      console.error('[Owner Journal] Loading failed:', error);
      list.innerHTML = '<p>Journal is temporarily unavailable.</p>';
      if (timeline) timeline.innerHTML = '';
    }
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDetails();
  });

  loadPublicJournal();
})();
