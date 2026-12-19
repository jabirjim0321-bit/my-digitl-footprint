/* MY DIGITAL FOOTPRINT — Database-managed legacy and new Photo/Video Gallery.
 * Photos and video catalogue are read from Supabase. No secret/service-role key is used.
 */
(() => {
  'use strict';
  const client = window.mdfSupabase;
  const BUCKET_FALLBACK = 'mdf-public-media';
  const $ = (selector) => document.querySelector(selector);
  let videoFilter = 0;
  let activeVideoIndex = 0;
  let videos = [];

  function safeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function publicUrl(item, path) {
    const bucket = item.bucket_id || BUCKET_FALLBACK;
    const result = client.storage.from(bucket).getPublicUrl(path);
    return result?.data?.publicUrl || '';
  }
  function categoryIndex(category, video = false) {
    const values = video ? (window.MDF?.i18n?.en?.vcats || []) : (window.MDF?.i18n?.en?.gcats || []);
    const index = values.findIndex((value, i) => i > 0 && value.toLowerCase() === String(category || '').toLowerCase());
    return index > 0 ? index : (video ? 1 : 5);
  }
  function englishOrBengali(item, enKey, bnKey) {
    const en = item[enKey] || '';
    const bn = item[bnKey] || en;
    return [en, bn];
  }
  function renderDbPhotos(photoRows) {
    if (!window.MDF || !Array.isArray(window.MDF.photos)) return;
    window.MDF.photos = photoRows.map(item => ({
      src: publicUrl(item, item.file_path),
      c: categoryIndex(item.category, false),
      t: safeText(item.title || 'Photo'),
      l: safeText(item.location || item.category || 'Bangladesh')
    }));
    const grid = $('#mason');
    if (!grid) return;
    const langBn = document.body.classList.contains('bn');
    grid.innerHTML = window.MDF.photos.map((photo, index) => `
      <!-- Mark database-rendered cards visible because app.js observer only sees initial cards. -->
      <figure class="ph-item reveal in" data-p="${index}">
        <img src="${photo.src}" alt="${photo.t}" loading="lazy" decoding="async">
        <figcaption class="ph-cap"><b>${photo.t}</b><small>${photo.l.toUpperCase()}</small></figcaption>
      </figure>`).join('');
    grid.querySelectorAll('img').forEach(img => img.addEventListener('error', () => { img.closest('figure')?.classList.add('media-load-error'); }, { once: true }));
  }
  function injectVideoStyles() {
    if ($('#mdf-db-video-style')) return;
    const style = document.createElement('style');
    style.id = 'mdf-db-video-style';
    style.textContent = `
      #player .mdf-real-video{display:block;position:relative;width:100%;height:100%;min-height:240px;max-height:620px;object-fit:contain;background:#05080f;z-index:1}
      #player .mdf-poster-note{position:absolute;left:16px;right:16px;bottom:68px;z-index:4;padding:10px 13px;border:1px solid rgba(148,163,184,.25);border-radius:10px;background:rgba(8,13,23,.82);color:#e2e8f0;font-size:12px;line-height:1.5;backdrop-filter:blur(8px)}
      #player .p-big.mdf-disabled{display:none!important}
      #player .p-ctrl.mdf-disabled{display:none!important}
      #vlist .vi img{object-fit:cover}
    `;
    document.head.appendChild(style);
  }
  function currentLanguage() { return document.body.classList.contains('bn') ? 'bn' : 'en'; }
  function getPlayerParts() {
    const player = $('#player');
    if (!player) return null;
    const pImg = $('#pImg'), pBig = $('#pBig'), pCtrl = player.querySelector('.p-ctrl');
    let realVideo = $('#mdfRealVideo');
    if (!realVideo) {
      realVideo = document.createElement('video');
      realVideo.id = 'mdfRealVideo';
      realVideo.className = 'mdf-real-video';
      realVideo.controls = true;
      realVideo.playsInline = true;
      realVideo.preload = 'metadata';
      const info = player.querySelector('.p-info');
      player.insertBefore(realVideo, info || null);
    }
    let posterNote = $('#mdfPosterOnlyNote');
    if (!posterNote) {
      posterNote = document.createElement('div');
      posterNote.id = 'mdfPosterOnlyNote';
      posterNote.className = 'mdf-poster-note';
      player.appendChild(posterNote);
    }
    return { player, pImg, pBig, pCtrl, realVideo, posterNote };
  }
  function renderVideoList() {
    if (!videos.length || !window.MDF) return;
    const chips = $('#vChips');
    const list = $('#vlist');
    if (!chips || !list) return;
    const namesEn = window.MDF.i18n?.en?.vcats || ['All'];
    const namesBn = window.MDF.i18n?.bn?.vcats || namesEn;
    const names = currentLanguage() === 'bn' ? namesBn : namesEn;
    chips.innerHTML = names.map((name, index) => `<button class="chip ${videoFilter === index ? 'on' : ''}" data-v="${index}">${safeText(name)}</button>`).join('');
    const filtered = videos.map((item, index) => ({ item, index })).filter(({item}) => !videoFilter || item.c === videoFilter);
    if (!filtered.some(({index}) => index === activeVideoIndex) && filtered.length) activeVideoIndex = filtered[0].index;
    list.innerHTML = filtered.map(({item,index}) => {
      const title = Array.isArray(item.t) ? item.t[currentLanguage() === 'bn' ? 1 : 0] : item.t;
      const description = Array.isArray(item.d) ? item.d[currentLanguage() === 'bn' ? 1 : 0] : item.d;
      return `<button class="vi ${index === activeVideoIndex ? 'on' : ''}" data-vi="${index}" type="button"><div class="vi-th"><img src="${item.img || ''}" alt=""><span>${safeText(item.dur || 'Poster')}</span></div><div><span class="tag">${safeText(names[item.c] || 'Video')}</span><b>${safeText(title || 'Video')}</b><small>${safeText(description || '')}</small></div></button>`;
    }).join('') || '<div class="dempty">—</div>';
    updateVideoPlayer();
  }
  function updateVideoPlayer() {
    const parts = getPlayerParts();
    if (!parts || !videos.length) return;
    const item = videos[activeVideoIndex] || videos[0];
    const langIndex = currentLanguage() === 'bn' ? 1 : 0;
    const title = Array.isArray(item.t) ? item.t[langIndex] : item.t;
    const description = Array.isArray(item.d) ? item.d[langIndex] : item.d;
    const catNames = (currentLanguage() === 'bn' ? window.MDF.i18n?.bn?.vcats : window.MDF.i18n?.en?.vcats) || [];
    $('#pT') && ($('#pT').textContent = title || 'Video');
    $('#pD') && ($('#pD').textContent = description || '');
    $('#pCat') && ($('#pCat').textContent = String(catNames[item.c] || 'Video').toUpperCase());
    $('#pDur') && ($('#pDur').textContent = item.dur || '');
    const thumb = item.img || '';
    parts.realVideo.pause();
    parts.realVideo.removeAttribute('src');
    parts.realVideo.load();
    parts.posterNote.hidden = true;
    if (item.posterOnly || !item.videoUrl) {
      parts.realVideo.hidden = true;
      parts.pImg.hidden = false;
      parts.pImg.src = thumb;
      parts.pBig?.classList.add('mdf-disabled');
      parts.pCtrl?.classList.add('mdf-disabled');
      parts.posterNote.textContent = currentLanguage() === 'bn'
        ? 'এটি পুরোনো Video Gallery-এর Poster। মূল প্রজেক্টে আসল ভিডিও ফাইল ছিল না। Admin Dashboard থেকে আসল ভিডিও Upload করলে এখানে চালানো যাবে।'
        : 'This is a legacy video poster. The original project did not include a playable video file. Upload the real video from the Owner Dashboard to enable playback.';
      parts.posterNote.hidden = false;
    } else {
      parts.pImg.hidden = true;
      parts.pBig?.classList.add('mdf-disabled');
      parts.pCtrl?.classList.add('mdf-disabled');
      parts.realVideo.hidden = false;
      parts.realVideo.poster = item.posterUrl || thumb || '';
      parts.realVideo.src = item.videoUrl;
      parts.realVideo.load();
    }
  }
  function renderDbVideos(videoRows) {
    if (!window.MDF || !Array.isArray(window.MDF.videos)) return;
    videos = videoRows.map(item => {
      const mainUrl = publicUrl(item, item.file_path);
      const posterPath = item.poster_path || (item.poster_only ? item.file_path : '');
      const posterUrl = posterPath ? publicUrl(item, posterPath) : '';
      const isPosterOnly = !!item.poster_only;
      const videoUrl = item.media_type === 'video' && !isPosterOnly ? mainUrl : '';
      return {
        img: posterUrl || (isPosterOnly ? mainUrl : ''),
        c: categoryIndex(item.category, true),
        dur: item.duration || (isPosterOnly ? 'Poster' : '00:00'),
        t: englishOrBengali(item, 'title', 'title_bn'),
        d: englishOrBengali(item, 'description', 'description_bn'),
        posterOnly: isPosterOnly,
        posterUrl,
        videoUrl
      };
    });
    window.MDF.videos = videos;
    videoFilter = 0;
    activeVideoIndex = 0;
    injectVideoStyles();
    renderVideoList();
  }
  async function load() {
    if (!client || typeof client.from !== 'function' || !window.MDF) {
      console.warn('[MDF Gallery] Supabase client or original website data is unavailable; static gallery remains visible.');
      return;
    }
    const { data, error } = await client.from('media_gallery')
      .select('title,title_bn,description,description_bn,media_type,bucket_id,file_path,poster_path,poster_only,category,location,duration,is_published,created_at')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(250);
    if (error) {
      console.error('[MDF Gallery] Database gallery could not be loaded. Static gallery remains visible:', error.message);
      return;
    }
    const rows = Array.isArray(data) ? data : [];
    const photos = rows.filter(item => item.media_type === 'image');
    const videoRows = rows.filter(item => item.media_type === 'video');
    // An empty published table means an intentionally empty public gallery; never fall back to bundled demo media.
    renderDbPhotos(photos);
    renderDbVideos(videoRows);
    if (!videoRows.length) {
      videos = [];
      window.MDF.videos = [];
      $('#vlist') && ($('#vlist').innerHTML = '<div class="dempty">No videos have been published yet.</div>');
      $('#vChips') && ($('#vChips').innerHTML = '');
      const parts = getPlayerParts();
      if (parts) { parts.realVideo.pause(); parts.realVideo.removeAttribute('src'); parts.realVideo.load(); parts.realVideo.hidden = true; parts.pImg.hidden = true; parts.pBig?.classList.add('mdf-disabled'); parts.pCtrl?.classList.add('mdf-disabled'); }
    }
  }

  // The existing app handles language/filter selection. Re-sync the native DB-backed video player afterward.
  document.addEventListener('click', event => {
    if (event.target.closest('[data-vi]')) {
      const index = Number(event.target.closest('[data-vi]').dataset.vi);
      if (Number.isInteger(index)) activeVideoIndex = index;
      setTimeout(updateVideoPlayer, 0);
    } else if (event.target.closest('[data-v]')) {
      videoFilter = Number(event.target.closest('[data-v]').dataset.v) || 0;
      setTimeout(() => {
        const selected = $('#vlist .vi.on');
        if (selected) activeVideoIndex = Number(selected.dataset.vi) || 0;
        renderVideoList();
      }, 0);
    } else if (event.target.closest('.lang button')) {
      setTimeout(renderVideoList, 0);
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => load().catch(err => console.error('[MDF Gallery] Load failed:', err)), { once: true });
  else load().catch(err => console.error('[MDF Gallery] Load failed:', err));
})();
