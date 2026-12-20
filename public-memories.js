/* MY DIGITAL FOOTPRINT — Dashboard-managed Moments I'll carry cards. */
(() => {
  'use strict';
  // Claim the public Memories section before app.js performs its legacy render.
  window.mdfMemoriesManaged = true;
  const client = window.mdfSupabase;
  const root = document.querySelector('#memories .wrap');
  const grid = document.getElementById('memG');
  const chips = document.getElementById('mChips');
  if (!root || !grid || !chips || !client?.from) return;
  grid.innerHTML = '<p class="lede">Loading published memories…</p>';
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const urlFor = item => {
    if (!item.file_path || item.bucket_id === 'mdf-private-media') return '';
    return client.storage.from(item.bucket_id || 'mdf-public-media').getPublicUrl(item.file_path).data?.publicUrl || '';
  };
  let rows = [], showFavourites = false;
  const render = () => {
    const visible = showFavourites ? rows.filter(x => x.is_favourite) : rows;
    chips.innerHTML = `<button class="chip ${!showFavourites?'on':''}" data-db-memory-filter="all">All memories <span class="n">${rows.length}</span></button><button class="chip ${showFavourites?'on':''}" data-db-memory-filter="favourites">★ Favourites <span class="n">${rows.filter(x=>x.is_favourite).length}</span></button>`;
    grid.innerHTML = visible.map(item => {
      const url = urlFor(item);
      const title = safe(item.title || 'Memory');
      const media = url && item.media_type === 'image' ? `<img src="${safe(url)}" alt="${title}" loading="lazy" decoding="async">` : url && item.media_type === 'video' ? `<video src="${safe(url)}" controls preload="metadata" playsinline></video>` : '<div class="memory-text-placeholder">♡</div>';
      const date = item.memory_date ? new Date(`${item.memory_date}T00:00:00`).toLocaleDateString('en-US',{month:'short',year:'numeric'}) : '';
      return `<article class="mem reveal in"><span class="tape"></span>${media}<span class="star ${item.is_favourite?'on':''}" aria-label="${item.is_favourite?'Favourite':'Memory'}">★</span><h3>${title}</h3><p>${safe(item.description || '')}</p><div class="mm"><span>${safe(date)}</span><span>◉ ${safe(item.location || '')}</span></div></article>`;
    }).join('');
    if (!visible.length) grid.innerHTML = '<p class="lede">No favourite memories have been published yet.</p>';
  };
  chips.addEventListener('click', event => {
    const button = event.target.closest('[data-db-memory-filter]');
    if (!button) return;
    showFavourites = button.dataset.dbMemoryFilter === 'favourites';
    render();
  });
  async function load() {
    try {
      const {data,error} = await client.from('my_memories')
        .select('id,title,description,memory_date,category,location,media_type,bucket_id,file_path,is_published,is_favourite,sort_order,created_at')
        .eq('is_published',true)
        .order('sort_order',{ascending:true,nullsFirst:false})
        .order('memory_date',{ascending:false,nullsFirst:false})
        .limit(100);
      if (error) throw error;
      rows = Array.isArray(data) ? data : [];
      render();
    } catch (error) {
      console.warn('[MDF Memories] Could not load published memories:', error?.message || error);
      grid.innerHTML = '<p class="lede">Memories are temporarily unavailable. Please refresh the page.</p>';
    }
  }
  load();
})();
