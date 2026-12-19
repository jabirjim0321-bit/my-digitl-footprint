/* MY DIGITAL FOOTPRINT — public, published Memories feed.
 * Read access is restricted to published rows by Supabase RLS.
 */
(() => {
  'use strict';
  const client = window.mdfSupabase;
  const root = document.querySelector('#memories .wrap');
  if (!root) return;
  if (!client || typeof client.from !== 'function') {
    console.warn('[MDF Memories] Supabase client is unavailable; retaining the original memories grid.');
    return;
  }

  const style = document.createElement('style');
  style.id = 'mdf-public-memories-style';
  style.textContent = `
    #mdf-public-memories{margin-top:30px;padding-top:26px;border-top:1px solid rgba(148,163,184,.18)}
    #mdf-public-memories[hidden]{display:none!important}
    #mdf-public-memories .mdf-memory-head{display:flex;justify-content:space-between;align-items:end;gap:14px;margin-bottom:18px}
    #mdf-public-memories .mdf-memory-head h3{font-size:clamp(20px,2.3vw,28px);color:var(--text,#f8fafc);margin:0}
    #mdf-public-memories .mdf-memory-head p{font-size:12px;color:var(--muted,#94a3b8);margin:7px 0 0}
    #mdf-public-memories .mdf-memory-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
    #mdf-public-memories .mdf-memory-card{overflow:hidden;min-width:0;border:1px solid rgba(148,163,184,.18);border-radius:16px;background:rgba(16,24,39,.72)}
    #mdf-public-memories .mdf-memory-media{display:block;width:100%;height:210px;object-fit:cover;background:#080d17}
    #mdf-public-memories video.mdf-memory-media{object-fit:contain}
    #mdf-public-memories .mdf-memory-text-cover{height:130px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(16,185,129,.16),rgba(56,189,248,.12));color:#94a3b8;font-size:32px}
    #mdf-public-memories .mdf-memory-body{padding:16px}
    #mdf-public-memories .mdf-memory-meta{font-size:10px;color:#6ee7b7;margin-bottom:8px;line-height:1.5}
    #mdf-public-memories .mdf-memory-body h4{font-size:15px;line-height:1.45;color:var(--text,#f8fafc);margin:0 0 8px}
    #mdf-public-memories .mdf-memory-description{font-size:12px;line-height:1.8;color:var(--muted,#94a3b8);white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
    @media(max-width:900px){#mdf-public-memories .mdf-memory-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){#mdf-public-memories .mdf-memory-grid{grid-template-columns:1fr}#mdf-public-memories .mdf-memory-media{height:220px}}
  `;
  document.head.appendChild(style);

  const block = document.createElement('section');
  block.id = 'mdf-public-memories';
  block.hidden = true;
  block.innerHTML = '<div class="mdf-memory-head"><div><div class="eyebrow">PERSONAL COLLECTION</div><h3>Published Memories</h3><p>Selected moments and memories worth keeping.</p></div></div><div class="mdf-memory-grid" id="mdfPublicMemoryGrid"></div>';
  const oldGrid = root.querySelector('#memG');
  if (oldGrid) oldGrid.insertAdjacentElement('afterend', block);
  else root.append(block);
  const grid = block.querySelector('#mdfPublicMemoryGrid');

  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const publicUrl = (bucket, path) => {
    if (!path || bucket === 'mdf-private-media') return '';
    const { data } = client.storage.from(bucket || 'mdf-public-media').getPublicUrl(path);
    return data?.publicUrl || '';
  };

  function render(rows) {
    if (!rows.length) {
      block.hidden = true;
      return;
    }
    block.hidden = false;
    grid.innerHTML = rows.map(item => {
      const title = safe(item.title || 'Memory');
      const date = item.memory_date || '';
      const meta = [date, item.category, item.location].filter(Boolean).map(safe).join(' · ');
      const url = publicUrl(item.bucket_id, item.file_path);
      let media = '<div class="mdf-memory-text-cover" aria-hidden="true">♡</div>';
      if (url && item.media_type === 'image') {
        media = `<img class="mdf-memory-media" src="${safe(url)}" alt="${title}" loading="lazy" decoding="async">`;
      } else if (url && item.media_type === 'video') {
        media = `<video class="mdf-memory-media" src="${safe(url)}" controls preload="metadata" playsinline></video>`;
      }
      return `<article class="mdf-memory-card">${media}<div class="mdf-memory-body"><div class="mdf-memory-meta">${meta || 'Memory'}</div><h4>${title}</h4><p class="mdf-memory-description">${safe(item.description || '')}</p></div></article>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const fallback = document.createElement('div');
      fallback.className = 'mdf-memory-text-cover';
      fallback.textContent = '♡';
      img.replaceWith(fallback);
    }, { once: true }));
  }

  async function load() {
    try {
      const { data, error } = await client.from('my_memories')
        .select('id,title,description,memory_date,category,location,media_type,bucket_id,file_path,is_published,sort_order')
        .eq('is_published', true)
        .order('memory_date', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      if (oldGrid) oldGrid.hidden = true;
      render(Array.isArray(data) ? data : []);
    } catch (error) {
      console.warn('[MDF Memories] Could not load published memories:', error?.message || error);
      if (oldGrid) oldGrid.hidden = true;
      block.hidden = false;
      grid.innerHTML = '<div class="mdf-memory-empty">No published memories are available.</div>';
    }
  }
  load();
})();
