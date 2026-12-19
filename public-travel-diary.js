/* MY DIGITAL FOOTPRINT — Supabase-backed public Travel Diary.
 * Published rows only; RLS is the access-control boundary.
 */
(() => {
  'use strict';
  const client = window.mdfSupabase;
  if (!client || typeof client.from !== 'function') {
    console.warn('[MDF Travel Diary] Supabase client is unavailable; keeping the original diary visible.');
    return;
  }
  const section = document.querySelector('#diary .wrap');
  if (!section) return;

  const style = document.createElement('style');
  style.id = 'mdf-public-travel-diary-style';
  style.textContent = `
    #mdf-public-travel-diary{margin-top:36px;padding-top:26px;border-top:1px solid rgba(148,163,184,.2)}
    #mdf-public-travel-diary[hidden]{display:none!important}
    #mdf-public-travel-diary .mdf-travel-head{display:flex;align-items:end;justify-content:space-between;gap:16px;margin-bottom:20px}
    #mdf-public-travel-diary .mdf-travel-head h3{font-size:clamp(20px,2.3vw,29px);margin:0;color:var(--text,#f8fafc)}
    #mdf-public-travel-diary .mdf-travel-head p{font-size:12px;color:var(--muted,#94a3b8);margin:7px 0 0}
    #mdf-public-travel-diary .mdf-travel-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
    #mdf-public-travel-diary .mdf-travel-card{overflow:hidden;border:1px solid rgba(148,163,184,.2);border-radius:16px;background:rgba(16,24,39,.72);min-width:0}
    #mdf-public-travel-diary .mdf-travel-cover{display:block;width:100%;height:210px;object-fit:cover;background:#080d17}
    #mdf-public-travel-diary .mdf-travel-no-cover{height:130px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(16,185,129,.16),rgba(56,189,248,.12));color:#94a3b8;font-size:30px}
    #mdf-public-travel-diary .mdf-travel-body{padding:16px}
    #mdf-public-travel-diary .mdf-travel-meta{font-size:10px;letter-spacing:.03em;color:#6ee7b7;margin-bottom:8px}
    #mdf-public-travel-diary .mdf-travel-body h4{font-size:15px;line-height:1.45;margin:0 0 7px;color:var(--text,#f8fafc)}
    #mdf-public-travel-diary .mdf-travel-title-bn{font-size:13px;line-height:1.5;color:var(--muted,#94a3b8);margin:0 0 10px}
    #mdf-public-travel-diary .mdf-travel-story{font-size:12px;line-height:1.8;color:var(--muted,#94a3b8);white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
    #mdf-public-travel-diary .mdf-travel-empty{font-size:12px;color:var(--muted,#94a3b8);padding:16px;border:1px dashed rgba(148,163,184,.25);border-radius:12px}
    @media(max-width:900px){#mdf-public-travel-diary .mdf-travel-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){#mdf-public-travel-diary .mdf-travel-grid{grid-template-columns:1fr}#mdf-public-travel-diary .mdf-travel-cover{height:220px}}
  `;
  document.head.appendChild(style);

  const block = document.createElement('section');
  block.id = 'mdf-public-travel-diary';
  block.hidden = true;
  block.innerHTML = `
    <div class="mdf-travel-head"><div><div class="eyebrow">OWNER JOURNAL</div><h3>My Travel Stories</h3><p>Published journeys and memories from across Bangladesh.</p></div></div>
    <div class="mdf-travel-grid" id="mdfPublicTravelGrid"></div>`;
  const legacyDiaryGrid = section.querySelector('.diary-g');
  if (legacyDiaryGrid) legacyDiaryGrid.insertAdjacentElement('afterend', block);
  else section.append(block);
  const grid = block.querySelector('#mdfPublicTravelGrid');

  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isBangla = () => document.body.classList.contains('bn') || document.documentElement.lang === 'bn';
  const publicUrl = path => {
    if (!path) return '';
    const { data } = client.storage.from('mdf-public-media').getPublicUrl(path);
    return data?.publicUrl || '';
  };

  let cachedRows = [];
  function render() {
    const rows = cachedRows;
    const langBn = isBangla();
    if (!rows.length) {
      block.hidden = true;
      return;
    }
    block.hidden = false;
    const hasImportedLegacy = rows.some(item => String(item.legacy_key || '').startsWith('original-diary:'));
    if (legacyDiaryGrid && hasImportedLegacy) legacyDiaryGrid.hidden = true;
    grid.innerHTML = rows.map(item => {
      const title = langBn ? (item.title_bn || item.title || 'ভ্রমণের গল্প') : (item.title || 'Travel story');
      const story = langBn ? (item.story_bn || item.story || '') : (item.story || '');
      const meta = [item.visit_date, item.district, item.location].filter(Boolean).join(' · ');
      const image = publicUrl(item.cover_image_path);
      const cover = image
        ? `<img class="mdf-travel-cover" src="${safe(image)}" alt="${safe(title)}" loading="lazy" decoding="async">`
        : '<div class="mdf-travel-no-cover" aria-hidden="true">⌖</div>';
      const bnTitle = !langBn && item.title_bn ? `<p class="mdf-travel-title-bn">${safe(item.title_bn)}</p>` : '';
      return `<article class="mdf-travel-card">${cover}<div class="mdf-travel-body"><div class="mdf-travel-meta">${safe(meta || 'Bangladesh')}</div><h4>${safe(title)}</h4>${bnTitle}<p class="mdf-travel-story">${safe(story)}</p></div></article>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      img.replaceWith(Object.assign(document.createElement('div'), { className: 'mdf-travel-no-cover', textContent: '⌖' }));
    }, { once: true }));
  }

  async function load() {
    try {
      const { data, error } = await client.from('travel_diary')
        .select('id,title,title_bn,district,location,visit_date,story,story_bn,cover_image_path,is_published,legacy_key')
        .eq('is_published', true)
        .order('visit_date', { ascending: false, nullsFirst: false })
        .limit(100);
      if (error) throw error;
      cachedRows = Array.isArray(data) ? data : [];
      // Supabase is the source of truth, including when the published table is empty.
      if (legacyDiaryGrid) legacyDiaryGrid.hidden = true;
      render();
    } catch (error) {
      console.warn('[MDF Travel Diary] Could not load published entries:', error?.message || error);
      // Do not resurrect bundled demo/personal entries when the database read fails.
      if (legacyDiaryGrid) legacyDiaryGrid.hidden = true;
      block.hidden = false;
      grid.innerHTML = '<div class="mdf-travel-empty">No published travel stories yet.</div>';
    }
  }

  // The original app toggles the body class when visitors switch EN/BN.
  const languageObserver = new MutationObserver(() => { if (cachedRows.length) render(); });
  languageObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  load();
})();
