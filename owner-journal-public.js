
/* MY DIGITAL FOOTPRINT — Public Owner Journal
 * Independent module. Does not modify Travel Diary.
 */
(() => {
  'use strict';

  const client = window.mdfSupabase;
  const list = document.getElementById('ownerJournalPublicList');
  const timeline = document.getElementById('ownerJournalTimeline');

  if (!client || !list) return;

  const escapeHTML = (value) =>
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

  function openDetails(entry, cover) {
    closeDetails();

    const overlay = document.createElement('div');
    overlay.className = 'oj-detail-overlay';

    overlay.innerHTML = `
      <div class="oj-detail-modal" role="dialog" aria-modal="true"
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

  function renderTimeline(entries) {
  if (!timeline) return;

  if (!entries.length) {
    timeline.innerHTML = '';
    return;
  }

  const ordered = [...entries].sort((a, b) =>
    new Date(a.entry_date || '1970-01-01') -
    new Date(b.entry_date || '1970-01-01')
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
                   data-oj-timeline-index="${index}"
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

  timeline.querySelectorAll('.oj-timeline-item').forEach(item => {
    const open = () => {
      const entry = ordered[Number(item.dataset.ojTimelineIndex)];
      if (entry) openDetails(entry, getCover(entry));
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

        renderTimeline(entries);

    if (!entries.length) {
      list.innerHTML = '<p>No public journal entries yet.</p>';
      return;
    }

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

    list.querySelectorAll('.oj-public-card').forEach(card => {
      const open = () => {
        const entry = entries[Number(card.dataset.ojIndex)];
        if (entry) openDetails(entry, getCover(entry));
      };

      card.addEventListener('click', open);

      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDetails();
  });

  loadPublicJournal();
})();
