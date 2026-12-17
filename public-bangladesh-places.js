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
      .mdf-public-places{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
      .mdf-public-places h5{margin:0 0 12px;font:600 11px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--em)}
      .mdf-place-card{padding:12px;margin:10px 0;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.025)}
      .mdf-place-card h6{margin:0 0 6px;font-size:16px;color:var(--tx)}
      .mdf-place-card p{margin:5px 0;color:var(--mu);font-size:12px;line-height:1.6;white-space:pre-wrap}
      .mdf-place-location{font-size:11px!important;color:var(--sky)!important}
      .mdf-album{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
      .mdf-album-title{font-size:13px;font-weight:650;margin-bottom:8px}
      .mdf-media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:8px}
      .mdf-media-grid img,.mdf-media-grid video{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;background:#080d17}
      .mdf-media-caption{font-size:11px;color:var(--mu);margin-top:4px;line-height:1.4}
      .mdf-public-empty{font-size:12px;color:var(--mu);margin:8px 0}
    `; document.head.append(s);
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
          if(item.media_type==='video'){el.src=url;el.controls=true;el.preload='metadata';}else{el.src=url;el.alt=item.title||place.name;el.loading='lazy';}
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
