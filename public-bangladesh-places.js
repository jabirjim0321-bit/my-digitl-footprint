/* Public Bangladesh Map integration for published tourist places, albums and media. */
(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lang = (en, bn) => document.body.classList.contains('bn') ? bn : en;
  const BUCKET = 'mdf-bangladesh-media';
  let client = null, lastDistrict = '', requestNo = 0;

  function styles() {
    if ($('#mdfPublicPlacesStyle')) return;
    const s = document.createElement('style'); s.id = 'mdfPublicPlacesStyle';
    s.textContent = `
      .mdf-public-places{margin-top:22px;padding-top:20px;border-top:1px solid var(--line)}
      .mdf-public-places h5{display:flex;align-items:center;gap:9px;margin:0 0 15px;font:700 11px var(--mono);letter-spacing:.15em;text-transform:uppercase;color:var(--em)}
      .mdf-public-places h5:before{content:"";width:22px;height:2px;background:var(--em);border-radius:3px}
      .mdf-place-card{position:relative;overflow:hidden;padding:18px;margin:13px 0;border:1px solid rgba(16,185,129,.22);border-radius:17px;background:linear-gradient(145deg,rgba(16,185,129,.075),rgba(255,255,255,.025) 55%);box-shadow:0 12px 30px rgba(0,0,0,.12)}
      .mdf-place-card h6{margin:0 0 8px;font-family:var(--serif,Georgia);font-size:clamp(20px,2.4vw,25px);font-weight:500;letter-spacing:-.02em;color:var(--tx)}
      .mdf-place-card>p{margin:7px 0;color:var(--mu);font-size:12px;line-height:1.75;white-space:pre-wrap}
      .mdf-place-location{display:inline-flex;align-items:center;gap:6px;padding:6px 9px;border:1px solid rgba(56,189,248,.18);border-radius:99px;background:rgba(56,189,248,.06);font-size:11px!important;color:var(--sky)!important}
      .mdf-album{margin-top:17px;padding-top:16px;border-top:1px solid rgba(148,163,184,.16)}
      .mdf-album-title{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:14px;font-weight:750;color:var(--tx)}
      .mdf-album-title:before{content:"▧";color:var(--em);font-size:17px}
      .mdf-album>p{margin:5px 0;color:var(--mu);font-size:11px;line-height:1.65}
      .mdf-media-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:13px}
      .mdf-media-grid>div{min-width:0;overflow:hidden;padding:5px;border:1px solid rgba(148,163,184,.15);border-radius:12px;background:rgba(255,255,255,.035);transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
      .mdf-media-grid>div:hover{transform:translateY(-3px);border-color:rgba(16,185,129,.45);box-shadow:0 10px 22px rgba(0,0,0,.18)}
      .mdf-media-grid img,.mdf-media-grid video{display:block;width:100%;height:220px;aspect-ratio:auto;object-fit:contain;object-position:center;border-radius:8px;background:#080d17}
      .mdf-media-grid img{cursor:zoom-in;pointer-events:auto;user-select:none;-webkit-user-drag:none}
      .mdf-media-caption{font-size:11px;font-weight:650;color:var(--tx);padding:8px 5px 5px;line-height:1.45;overflow-wrap:anywhere}
      .mdf-public-empty{font-size:12px;color:var(--mu);margin:8px 0;line-height:1.6}
      .mdf-photo-viewer{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(2,6,12,.92);backdrop-filter:blur(10px)}
      .mdf-photo-viewer.is-open{display:flex!important;visibility:visible!important;opacity:1!important}.mdf-photo-viewer img{display:block;width:auto;height:auto;max-width:96vw;max-height:92vh;object-fit:contain;object-position:center;border-radius:8px;box-shadow:0 25px 80px #0009}.mdf-photo-viewer button{position:absolute;top:18px;right:22px;width:42px;height:42px;border:1px solid #ffffff44;border-radius:50%;background:#ffffff18;color:white;font-size:25px;cursor:pointer}
      @media(min-width:560px){.mdf-media-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
      @media(min-width:900px){.mdf-media-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(prefers-reduced-motion:reduce){.mdf-media-grid>div{transition:none}}
    `; document.head.append(s);
    const viewer=document.createElement('div');viewer.className='mdf-photo-viewer';viewer.id='mdfPhotoViewer';viewer.innerHTML='<button type="button" aria-label="Close photo">×</button><img alt="Expanded gallery photo">';document.body.append(viewer);
    const closeViewer=()=>{viewer.classList.remove('is-open');viewer.style.display='none';viewer.setAttribute('aria-hidden','true');};
    viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.tagName==='BUTTON')closeViewer();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeViewer();});
    document.addEventListener('click',e=>{const photo=e.target.closest('.mdf-media-grid img');if(!photo)return;const big=$('img',viewer);big.src=photo.dataset.fullSrc||photo.src;big.alt=photo.alt||'Gallery photo';big.decoding='async';viewer.style.display='flex';viewer.style.visibility='visible';viewer.style.opacity='1';viewer.setAttribute('aria-hidden','false');viewer.classList.add('is-open');});
  }
  async function signedMedia(row) {
    const { data, error } = await client.storage.from(BUCKET).createSignedUrl(row.storage_path, 3600);
    if (error) { console.warn('[MDF public places] Media URL unavailable:', error.message); return null; }
    return data?.signedUrl || null;
  }
  async function loadDistrict(district, card, request) {
    const box = document.createElement('section'); box.className='mdf-public-places';
    box.innerHTML = `<h5>${lang('Tourist places','দর্শনীয় স্থান')}</h5><p class="mdf-public-empty">${lang('Loading published places…','প্রকাশিত স্থান লোড হচ্ছে…')}</p>`;
    card.append(box);
    const { data: places, error } = await client.from('mdf_tourist_places')
      .select('id,name,description,location').eq('district_name', district).eq('is_published', true).order('created_at',{ascending:false});
    if (request !== requestNo || !box.isConnected) return;
    if (error) { box.innerHTML = `<h5>${lang('Tourist places','দর্শনীয় স্থান')}</h5><p class="mdf-public-empty">${esc(lang('Could not load places: ','স্থান লোড করা যায়নি: ')+error.message)}</p>`; return; }
    if (!places?.length) { box.innerHTML = `<h5>${lang('Tourist places','দর্শনীয় স্থান')}</h5><p class="mdf-public-empty">${lang('No published tourist places in this district yet.','এই জেলায় এখনো কোনো প্রকাশিত দর্শনীয় স্থান নেই।')}</p>`; return; }
    box.innerHTML = `<h5>${lang('Tourist places','দর্শনীয় স্থান')} · ${places.length}</h5>`;
    for (const place of places) {
      if (request !== requestNo || !box.isConnected) return;
      const article = document.createElement('article'); article.className='mdf-place-card';
      article.innerHTML = `<h6>${esc(place.name)}</h6>${place.description?`<p>${esc(place.description)}</p>`:''}${place.location?`<p class="mdf-place-location">⌖ ${esc(place.location)}</p>`:''}<p class="mdf-public-empty">${lang('Loading albums…','অ্যালবাম লোড হচ্ছে…')}</p>`;
      box.append(article);
      const { data: albums, error: albumError } = await client.from('mdf_tourist_albums')
        .select('id,title,description,cover_media_id,visit_date,visit_notes').eq('place_id',place.id).eq('is_published',true).order('created_at',{ascending:false});
      if (request !== requestNo || !article.isConnected) return;
      if (albumError) { const p=$('p:last-child',article); if(p) p.textContent=lang('Albums could not be loaded.','অ্যালবাম লোড করা যায়নি।'); continue; }
      const loading=$('p:last-child',article); if(loading) loading.remove();
      if (!albums?.length) { const p=document.createElement('p');p.className='mdf-public-empty';p.textContent=lang('No published albums yet.','এখনো কোনো প্রকাশিত অ্যালবাম নেই।');article.append(p);continue; }
      for (const album of albums) {
        const { data: media, error: mediaError } = await client.from('mdf_tourist_media')
          .select('id,title,description,media_type,storage_path').eq('album_id',album.id).eq('is_published',true).order('created_at',{ascending:false});
        if (request !== requestNo || !article.isConnected) return;
        const section=document.createElement('div');section.className='mdf-album';
        section.innerHTML=`<div class="mdf-album-title">${esc(album.title)}</div>${album.description?`<p>${esc(album.description)}</p>`:''}${album.visit_date?`<p>${lang('Visit: ','ভ্রমণের তারিখ: ')}${esc(album.visit_date)}</p>`:''}${album.visit_notes?`<p>${esc(album.visit_notes)}</p>`:''}`;
        article.append(section);
        if(mediaError){const p=document.createElement('p');p.className='mdf-public-empty';p.textContent=lang('Media could not be loaded.','মিডিয়া লোড করা যায়নি।');section.append(p);continue;}
        const grid=document.createElement('div');grid.className='mdf-media-grid';section.append(grid);
        const ordered=[...(media||[])].sort((a,b)=>(a.id===album.cover_media_id?-1:0)-(b.id===album.cover_media_id?-1:0));
        for(const item of ordered){
          const url=await signedMedia(item); if(request!==requestNo||!section.isConnected)return; if(!url)continue;
          const wrap=document.createElement('div');
          const el=document.createElement(item.media_type==='video'?'video':'img');
          if(item.media_type==='video'){el.src=url;el.controls=true;el.preload='metadata';}else{el.src=url;el.dataset.fullSrc=url;el.alt=item.title||place.name;el.loading='lazy';el.decoding='async';el.fetchPriority='low';}
          if(item.media_type!=='video'){el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',lang('Open photo: ','ছবি বড় করে দেখুন: ')+(item.title||place.name));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});}
          wrap.append(el);const cap=document.createElement('div');cap.className='mdf-media-caption';cap.textContent=item.title||'';wrap.append(cap);grid.append(wrap);
        }
        if(!media?.length){const p=document.createElement('p');p.className='mdf-public-empty';p.textContent=lang('No published photos or videos in this album.','এই অ্যালবামে কোনো প্রকাশিত ছবি বা ভিডিও নেই।');section.append(p);}
      }
    }
  }
  function observeCard() {
    const card=$('#dCard'); if(!card)return;
    const observer=new MutationObserver(()=>{
      const key=$('#mapSvg path.sel')?.dataset.k || '';
      if(!key){lastDistrict='';requestNo++;$('.mdf-public-places',card)?.remove();return;}
      if(key===lastDistrict && $('.mdf-public-places',card))return;
      lastDistrict=key; const request=++requestNo;
      $('.mdf-public-places',card)?.remove();
      if(client) loadDistrict(key,card,request).catch(e=>console.warn('[MDF public places]',e));
    });
    observer.observe(card,{childList:true,subtree:true});
  }
  async function start(){
    styles();observeCard();
    for(let i=0;i<60;i++){client=window.mdfSupabase;if(client?.from)break;await new Promise(r=>setTimeout(r,200));}
    if(!client?.from){console.warn('[MDF public places] Supabase client not available.');return;}
    const key=$('#mapSvg path.sel')?.dataset.k;
    if(key){lastDistrict=key;loadDistrict(key,$('#dCard'),++requestNo).catch(e=>console.warn(e));}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
