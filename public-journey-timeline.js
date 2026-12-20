/* MY DIGITAL FOOTPRINT — Public My Journey timeline reader.
 * Replaces the static timeline only when published rows exist in Supabase.
 * Public access is protected by the journey_timeline RLS policies.
 */
(() => {
  'use strict';
  const BUCKET = 'mdf-public-media';
  const section = document.getElementById('tl');
  if (!section) return;
  // Hide old static timeline until Supabase data is loaded.
section.innerHTML = '<div class="mdf-journey-loading">Loading journeys...</div>';
  const client = window.mdfSupabase;
  if (!client || typeof client.from !== 'function') {
    console.warn('[MDF My Journey] Supabase client unavailable; keeping the original timeline.');
    return;
  }
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const bilingual = (en, bn) => document.body.classList.contains('bn') ? (bn || en || '') : (en || bn || '');
  function coverUrl(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
    if (path.startsWith('img/')) return path;
    return client.storage.from(BUCKET).getPublicUrl(path)?.data?.publicUrl || '';
  }
  function planHtml(plan) {
    if (!Array.isArray(plan)) return '';
    return plan.map((item, index) => {
      const day = item?.day || item?.[0] || `Day ${index + 1}`;
      const detail = item?.detail || item?.description || item?.[1] || '';
      return `<li><b>${esc(day)}</b>${esc(detail)}</li>`;
    }).join('');
  }
  function render(rows) {
    const languageIsBn = document.body.classList.contains('bn');
    const prog = '<div class="tl-prog" id="tlProg"></div>';
    section.innerHTML = prog + rows.map((row, index) => {
      const title = bilingual(row.mdf_title, row.mdf_title_bn);
      const date = bilingual(row.mdf_date_en, row.mdf_date_bn);
      const story = bilingual(row.mdf_story_en, row.mdf_story_bn);
      const image = coverUrl(row.mdf_cover_path);
      const imageHtml = image ? `<img src="${esc(image)}" alt="${esc(title)}" loading="lazy" decoding="async">` : '<div class="mdf-journey-no-cover">⌖</div>';
      const days = row.mdf_days ?? '';
      const districts = row.mdf_districts_count ?? '';
      const withText = row.mdf_companions || '';
      const labels = languageIsBn ? ['দিন','জেলা','সঙ্গে','দিনের পরিকল্পনা','দিনের পরিকল্পনা লুকান'] : ['Days','Districts','With','Show the days','Hide the days'];
      return `<div class="trip reveal in" data-i="${index}">
        <div class="trip-node"></div>
        <div class="trip-img">${imageHtml}<span class="yr">${esc(row.mdf_year || '')}</span></div>
        <div class="trip-t"><div class="date">${esc(date)}</div><h3>${esc(title)}</h3><div class="loc">${esc(row.mdf_location || '')}</div><p>${esc(story)}</p>
          <div class="trip-facts"><div><b>${esc(days)}</b><span>${labels[0]}</span></div><div><b>${esc(districts)}</b><span>${labels[1]}</span></div><div><b style="font-size:17px;font-family:var(--sans);font-weight:600;line-height:1.55">${esc(withText)}</b><span>${labels[2]}</span></div></div>
          <div class="trip-more"><ul>${planHtml(row.mdf_itinerary)}</ul></div>
          <button class="link" data-trip="${index}">${labels[3]} <span>↓</span></button></div>
      </div>`;
    }).join('');
    section.style.visibility = 'visible';
    section.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'mdf-journey-no-cover';
      placeholder.textContent = '⌖';
      img.replaceWith(placeholder);
    }, { once: true }));
  }
  let publishedRows = [];
  async function load() {
    try {
      const { data, error } = await client.from('journey_timeline')
        .select('mdf_legacy_key,mdf_title,mdf_title_bn,mdf_year,mdf_date_en,mdf_date_bn,mdf_location,mdf_story_en,mdf_story_bn,mdf_cover_path,mdf_days,mdf_districts_count,mdf_companions,mdf_itinerary,mdf_is_published,mdf_sort_order')
        .eq('mdf_is_published', true)
        .order('mdf_sort_order', { ascending: true })
        .order('mdf_year', { ascending: false })
        .limit(100);
      if (error) throw error;
      publishedRows = Array.isArray(data) ? data : [];
render(publishedRows);
    
    } catch (error) {
     console.error('[MDF My Journey] Could not load published timeline.', error?.message || error);
section.innerHTML = '<div class="mdf-journey-loading">Journey data could not be loaded.</div>';
      section.style.visibility = 'visible';
    }
  }
  document.addEventListener('click', (event) => {
    if (event.target.closest('.lang button') && publishedRows.length) {
      window.setTimeout(() => render(publishedRows), 0);
    }
  });
  window.addEventListener('load', () => {
  if (publishedRows.length === 0) {
    section.style.visibility = 'visible';
  }
});
  load();
})();
