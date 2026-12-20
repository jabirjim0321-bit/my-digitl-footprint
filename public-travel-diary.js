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
    #diary .de-thumb{width:64px;height:64px;border-radius:10px;display:grid;place-items:center;background:rgba(16,185,129,.12);color:#10b981;font-size:22px}
    #diary .journal-bn-title{font-family:'Hind Siliguri',sans-serif;font-size:18px;color:#5f6878;margin:-10px 0 20px}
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
  const eyebrowNode = block.querySelector('.eyebrow');
  const headingNode = block.querySelector('.mdf-travel-head h3');
  const descriptionNode = block.querySelector('.mdf-travel-head p');

  async function loadPublicHeading() {
    try {
      const { data, error } = await client.from('site_content')
        .select('content_key,title,body,is_published')
        .in('content_key', ['travel_diary_header', 'travel_diary_eyebrow'])
        .eq('is_published', true);
      if (error) throw error;
      const rows = Array.isArray(data) ? data : [];
      const heading = rows.find(row => row.content_key === 'travel_diary_header');
      const eyebrow = rows.find(row => row.content_key === 'travel_diary_eyebrow');
      if (headingNode && heading?.title) headingNode.textContent = heading.title;
      if (descriptionNode && heading) descriptionNode.textContent = heading.body || '';
      if (eyebrowNode && eyebrow?.title) eyebrowNode.textContent = eyebrow.title;
    } catch (error) {
      console.warn('[MDF Travel Diary] Could not load section heading:', error?.message || error);
    }
  }
  loadPublicHeading();

  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isBangla = () => document.body.classList.contains('bn') || document.documentElement.lang === 'bn';
  const publicUrl = path => {
    if (!path) return '';
    const { data } = client.storage.from('mdf-public-media').getPublicUrl(path);
    return data?.publicUrl || '';
  };

  let cachedRows = [];
  let selectedId = null;
  let selectedYear = 'all';
  let searchTerm = '';

  const $ = id => document.getElementById(id);
  const escapeHtml = safe;
  const dateText = value => {
    if (!value) return '';
    const d = new Date(value + (String(value).length === 10 ? 'T00:00:00' : ''));
    return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(isBangla() ? 'bn-BD' : 'en-GB', {day:'2-digit',month:'long',year:'numeric'});
  };
  const rowTitle = row => isBangla() ? (row.title_bn || row.title || 'ভ্রমণের গল্প') : (row.title || 'Travel story');
  const rowStory = row => isBangla() ? (row.story_bn || row.story || '') : (row.story || '');
  function renderPaper() {
    const yearsEl = $('dYears'), entriesEl = $('dEntries'), paper = $('journal');
    if (!yearsEl || !entriesEl || !paper) return;
    const rows = cachedRows.filter(row => {
      const year = String(row.visit_date || '').slice(0,4);
      const haystack = [row.title,row.title_bn,row.story,row.story_bn,row.district,row.location].filter(Boolean).join(' ').toLocaleLowerCase();
      return (selectedYear === 'all' || year === selectedYear) && (!searchTerm || haystack.includes(searchTerm));
    });
    const years = [...new Set(cachedRows.map(row => String(row.visit_date || '').slice(0,4)).filter(Boolean))].sort().reverse();
    yearsEl.innerHTML = (years.length ? ['all', ...years] : []).map(year => `<button type="button" class="chip ${selectedYear===year?'on':''}" data-mdf-diary-year="${escapeHtml(year)}" style="height:32px;font-size:13px">${year==='all'?(isBangla()?'সব':'All'):escapeHtml(year)}</button>`).join('');
    entriesEl.innerHTML = rows.length ? rows.map(row => {
      const title = rowTitle(row), image = publicUrl(row.cover_image_path);
      const thumb = image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">` : '<span class="de-thumb">✦</span>';
      return `<button type="button" class="de ${String(row.id)===String(selectedId)?'on':''}" data-mdf-diary-id="${escapeHtml(row.id)}">${thumb}<span><b>${escapeHtml(title)}</b><small>${escapeHtml(dateText(row.visit_date))} · ${escapeHtml(row.district || row.location || 'Bangladesh')}</small></span></button>`;
    }).join('') : `<div class="dempty">${cachedRows.length ? (isBangla()?'কোনো গল্প পাওয়া যায়নি।':'No matching stories found.') : (isBangla()?'এখনো কোনো প্রকাশিত ভ্রমণ গল্প নেই।':'No published travel stories yet.')}</div>`;
    if (!rows.length) {
      paper.innerHTML = `<div class="j-meta"><span>${isBangla()?'ভ্রমণ ডায়েরি':'TRAVEL DIARY'}</span><span class="loc">MY DIGITAL FOOTPRINT</span></div><h3>${isBangla()?'আপনার গল্পের অপেক্ষায়':'Your next story awaits.'}</h3><div class="body"><p>${isBangla()?'প্রশাসনিক ড্যাশবোর্ড থেকে একটি ভ্রমণ গল্প প্রকাশ করলে সেটি এখানে দেখা যাবে।':'Publish a travel story from the Admin Dashboard and it will appear here.'}</p></div>`;
      return;
    }
    let active = rows.find(row => String(row.id) === String(selectedId));
    if (!active) { active = rows[0]; selectedId = active.id; }
    const image = publicUrl(active.cover_image_path);
    const story = rowStory(active);
    const paragraphs = String(story).split(/\n{2,}/).filter(Boolean);
    paper.innerHTML = `<div class="j-meta"><span>${escapeHtml(dateText(active.visit_date))}</span><span class="loc">◉ ${escapeHtml([active.district,active.location].filter(Boolean).join(' · ') || 'Bangladesh')}</span></div><h3>${escapeHtml(rowTitle(active))}</h3>${active.title_bn && !isBangla() ? `<p class="journal-bn-title">${escapeHtml(active.title_bn)}</p>` : ''}${image ? `<div class="j-photos"><img src="${escapeHtml(image)}" alt="${escapeHtml(rowTitle(active))}" loading="lazy"></div>` : ''}<div class="body">${paragraphs.length ? paragraphs.map(p=>`<p>${escapeHtml(p).replace(/\n/g,'<br>')}</p>`).join('') : `<p>${isBangla()?'এই গল্পে এখনো লেখা যোগ করা হয়নি।':'No story text has been added yet.'}</p>`}</div><div class="j-sign">— MY DIGITAL FOOTPRINT</div>`;
  }
  function bindPaperControls() {
    const years = $('dYears'), entries = $('dEntries'), search = $('diarySearch');
    if (years && !years.dataset.mdfBound) { years.dataset.mdfBound='1'; years.addEventListener('click', e => { const b=e.target.closest('[data-mdf-diary-year]'); if(!b)return; e.stopImmediatePropagation(); selectedYear=b.dataset.mdfDiaryYear; renderPaper(); }, true); }
    if (entries && !entries.dataset.mdfBound) { entries.dataset.mdfBound='1'; entries.addEventListener('click', e => { const b=e.target.closest('[data-mdf-diary-id]'); if(!b)return; e.stopImmediatePropagation(); selectedId=b.dataset.mdfDiaryId; renderPaper(); }, true); }
    if (search && !search.dataset.mdfPublicDiaryBound) { search.dataset.mdfPublicDiaryBound='1'; search.addEventListener('input', e => { e.stopImmediatePropagation(); searchTerm=String(e.target.value||'').trim().toLocaleLowerCase(); renderPaper(); }, true); }
  }

  function render() {
    const rows = cachedRows;
    const langBn = isBangla();
    if (!rows.length) {
      block.hidden = true;
      return;
    }
    block.hidden = false;
    const hasImportedLegacy = rows.some(item => String(item.legacy_key || '').startsWith('original-diary:'));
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
      // Supabase is the source of truth; populate the original diary list and paper.
      bindPaperControls();
      renderPaper();
      render();
    } catch (error) {
      console.warn('[MDF Travel Diary] Could not load published entries:', error?.message || error);
      // Do not resurrect bundled demo/personal entries when the database read fails.
      bindPaperControls();
      renderPaper();
      block.hidden = true;
    }
  }

  // The original app toggles the body class when visitors switch EN/BN.
  const languageObserver = new MutationObserver(() => { renderPaper(); if (cachedRows.length) render(); });
  languageObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  bindPaperControls();
  renderPaper();
  load();
})();
