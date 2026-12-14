/* MY DIGITAL FOOTPRINT — public Social Media, About Me and Website Settings reader
 * Reads published site_content rows only. Uses the existing Supabase client.
 */
(() => {
  'use strict';
  const waitForClient = (tries = 0) => {
    const client = window.mdfSupabase;
    if (client && typeof client.from === 'function') return load(client);
    if (tries < 80) return window.setTimeout(() => waitForClient(tries + 1), 150);
    console.warn('[MDF Public Profile] Supabase client unavailable; keeping the original page.');
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const setText = (node, value) => { if (node && typeof value === 'string') node.textContent = value; };
  const safeUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    const v = value.trim();
    if (/^(\.?\/)?img\/[A-Za-z0-9_./-]+$/.test(v) && !v.split('/').includes('..')) return v;
    try { const u = new URL(v); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
  };

  async function load(client) {
    try {
      const keys = ['social_links', 'about_profile', 'site_preferences'];
      const { data, error } = await client.from('site_content').select('content_key,title,body,content,is_published').in('content_key', keys).eq('is_published', true);
      if (error) { console.warn('[MDF Public Profile] Could not load public profile data:', error.message); return; }
      const records = new Map((data || []).map(row => [row.content_key, row]));
      const settings = records.get('site_preferences')?.content || {};
      const socialRecord = records.get('social_links');
      const aboutRecord = records.get('about_profile');
      const showSocial = settings.show_social !== false;
      const showAbout = settings.show_about !== false;
      const showContact = settings.show_contact !== false;

      if (settings.site_title) document.title = settings.site_title;
      if (settings.meta_description) {
        let meta = $('meta[name="description"]');
        if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
        meta.content = settings.meta_description;
      }

      // Only show real social links entered and enabled by the owner; omit placeholder follower counts.
      const socialSection = $('#social');
      const socialGrid = $('#socG');
      const platforms = ['facebook','instagram','youtube','tiktok','linkedin'];
      const items = Array.isArray(socialRecord?.content?.items) ? socialRecord.content.items : [];
      const active = items.filter(item => item && platforms.includes(item.key) && item.enabled && safeUrl(item.url));
      if (socialSection) socialSection.style.display = showSocial && active.length ? '' : 'none';
      if (socialGrid && socialRecord) {
        socialGrid.replaceChildren();
        active.forEach((item) => {
          const anchor = document.createElement('a'); anchor.className = 'soc glass reveal'; anchor.href = safeUrl(item.url); anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
          anchor.style.setProperty('--c', item.color || '#10B981');
          const top = document.createElement('div'); const icon = document.createElement('span'); icon.className = 'si';
          const iconNode = document.createElement('i'); iconNode.className = 'ico'; iconNode.style.setProperty('--i', `url(icons/${item.key}.svg)`); icon.append(iconNode);
          const heading = document.createElement('h3'); heading.textContent = item.name || item.key;
          const handle = document.createElement('small'); handle.textContent = item.handle || new URL(item.url).hostname;
          top.append(icon, heading, handle);
          const go = document.createElement('div'); go.className = 'go'; const label = document.createElement('span'); label.textContent = 'Follow';
          const arrow = document.createElement('i'); arrow.className = 'ico'; arrow.style.setProperty('--i', 'url(icons/arrow-up-right.svg)'); arrow.style.width = '16px'; arrow.style.height = '16px';
          go.append(label, arrow); anchor.append(top, go); socialGrid.append(anchor);
        });
        if (window.IntersectionObserver) {
          const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); } }), { threshold: 0.08 });
          socialGrid.querySelectorAll('.reveal:not(.in)').forEach(node => observer.observe(node));
        }
      } else if (socialSection && !socialRecord) {
        // Hide template/demo handles until the owner adds verified profile links.
        socialSection.style.display = 'none';
      }
      const miniLinks = active.map(item => ({ item, url: safeUrl(item.url) }));
      ['#miniSoc1','#miniSoc2','#miniSoc3'].forEach(selector => {
        const host = $(selector); if (!host) return; host.replaceChildren();
        miniLinks.forEach(({item,url}) => {
          const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', item.name || item.key);
          const i = document.createElement('i'); i.className = 'ico'; i.style.setProperty('--i', `url(icons/${item.key}.svg)`); a.append(i); host.append(a);
        });
      });

      // About Me: hide fabricated template biography until the owner publishes their own profile.
      const aboutSection = $('#about');
      if (aboutSection) aboutSection.style.display = showAbout && aboutRecord ? '' : 'none';
      if (aboutRecord && aboutSection) {
        const p = aboutRecord.content || {};
        setText($('.about-hero blockquote span', aboutSection), p.quote || '');
        setText($('.about-hero cite', aboutSection), p.display_name ? `— ${p.display_name}` : '');
        setText($('.about-p h3', aboutSection), p.display_name || '');
        setText($('.about-p .intro-role', aboutSection), p.role || '');
        setText($('#intro .intro-name'), p.display_name || '');
        setText($('#intro .intro-role'), p.role || '');
        
        // Intro Section: independent profile photo
        const introPortraitUrl = safeUrl(p.intro_portrait_image_url);
        if (introPortraitUrl) {
          const introPortrait = $('#intro .portrait-w .portrait');
          if (introPortrait) {
            const img = document.createElement('img');
            img.src = introPortraitUrl;
            img.alt = p.display_name ? `${p.display_name} profile photo` : 'Profile photo';
            img.loading = 'lazy';
            img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit';
            introPortrait.replaceChildren(img);
          }
        }

        // Intro Section: location and latest frame
        const currentLocation = p.current_location || '';
        const latestLocation = p.latest_frame_location || '';
        const latestTime = p.latest_frame_time || '';

        if (currentLocation) {
          setText($('#intro [data-i18n="fc1b"]'), currentLocation);
        }

        const latestFrame = [latestLocation, latestTime].filter(Boolean).join(' · ');
        if (latestFrame) {
          setText($('#intro [data-i18n="fc2b"]'), latestFrame);
        }

        const introText = document.body.classList.contains('bn') ? (p.intro_bio_bn || p.biography || '') : (p.intro_bio_en || p.biography || '');
        setText($('#intro .intro-bio'), introText);
        const showChips = (selector, values) => {
          const host = $(selector); if (!host) return;
          const isBn = document.body.classList.contains('bn');
          const rows = Array.isArray(values) ? values : [];
          host.replaceChildren();
          rows.forEach((raw) => {
            const parts = String(raw).split('|').map(x => x.trim());
            const chip = document.createElement('span'); chip.className = 'chip';
            chip.textContent = parts.length > 1 ? (isBn ? parts[1] : parts[0]) : parts[0];
            if (chip.textContent) host.append(chip);
          });
        };
        showChips('#intT', p.travel_interests);
        showChips('#phT', p.photography_interests);
        const rerenderInterests = () => { showChips('#intT', p.travel_interests); showChips('#phT', p.photography_interests); };
        document.querySelectorAll('.lang button').forEach(btn => btn.addEventListener('click', () => window.setTimeout(rerenderInterests, 0)));
        const heroImage = safeUrl(p.hero_image_url);
        if (heroImage) { const img = $('.about-hero img', aboutSection); if (img) img.src = heroImage; }
        const portraitUrl = safeUrl(p.portrait_image_url);
        if (portraitUrl) {
          const portrait = $('.about-p .portrait', aboutSection);
          if (portrait) { portrait.replaceChildren(); const img = document.createElement('img'); img.src = portraitUrl; img.alt = p.display_name ? `${p.display_name} portrait` : 'Portrait'; img.loading = 'lazy'; img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit'; portrait.append(img); }
        }
        const kv = $('.about-p .kv', aboutSection);
        if (kv) {
          kv.replaceChildren();
          const showEmail = settings.show_email === true && !!p.email;
          const showPhone = settings.show_phone === true && !!p.phone;
          const rows = [['Based in', p.location], ['Email', showEmail ? p.email : ''], ['Phone', showPhone ? p.phone : '']].filter(row => row[1]);
          rows.forEach(([label,value]) => { const div = document.createElement('div'); const span = document.createElement('span'); span.textContent = label; const b = document.createElement('b'); b.textContent = value; div.append(span,b); kv.append(div); });
        }
        const blocks = $$('.about-g > .glass', aboutSection);
        if (blocks[1]) {
          const biographyBlock = blocks[1].querySelector('.blk');
          if (biographyBlock) { const h = biographyBlock.querySelector('h4'); if (h) h.textContent = 'Biography'; biographyBlock.querySelectorAll('p').forEach((node,i) => { node.textContent = i===0 ? (p.biography || '') : ''; }); if (!p.biography) biographyBlock.style.display='none'; }
          const philosophyBlock = blocks[1].querySelectorAll('.blk')[1];
          if (philosophyBlock) { const h = philosophyBlock.querySelector('h4'); if (h) h.textContent = 'Travel philosophy'; const para = philosophyBlock.querySelector('p'); if (para) para.textContent = p.philosophy || ''; if (!p.philosophy) philosophyBlock.style.display='none'; }
        }
        if (blocks[2]) {
          const interestsBlock = blocks[2].querySelector('.blk');
          if (interestsBlock) {
            const h = interestsBlock.querySelector('h4'); if (h) h.textContent = 'Interests & hobbies';
            const list = interestsBlock.querySelector('.ilist'); if (list) { list.replaceChildren(); (Array.isArray(p.interests)?p.interests:[]).forEach(raw => { const parts=String(raw).split('|').map(x=>x.trim()); const div=document.createElement('div'); const b=document.createElement('b'); b.textContent=parts[0]||''; div.append(b); if(parts[1]){const span=document.createElement('span');span.textContent=parts[1];div.append(span);} list.append(div); }); }
            if (!p.interests?.length) interestsBlock.style.display='none';
          }
          const photoBlock = blocks[2].querySelectorAll('.blk')[1];
          if (photoBlock) {
            const h=photoBlock.querySelector('h4'); if(h)h.textContent='Photography passion';
            const para=photoBlock.querySelector('p'); if(para)para.textContent=p.photography||'';
            const kit=photoBlock.querySelector('.kit');
            const gear=Array.isArray(p.gear)?p.gear:[];
            if(kit){
              kit.replaceChildren();
              if(gear.length){
                const heading=document.createElement('h4'); heading.textContent='In my bag'; kit.append(heading);
                gear.forEach((raw)=>{const parts=String(raw).split('|').map(x=>x.trim());const row=document.createElement('div');const label=document.createElement('span');label.textContent=parts[0]||'';const value=document.createElement('b');value.textContent=parts[1]||'';row.append(label,value);kit.append(row);});
                kit.style.display='';
              } else kit.remove();
            }
            if(!p.photography && !gear.length) photoBlock.style.display='none';
          }
        }
      }

      const contact = $('#contact');
      if (contact) {
        contact.style.display = showContact ? '' : 'none';
        if (aboutRecord) {
          const p = aboutRecord.content || {};
          const email = settings.show_email === true && p.email ? p.email : '';
          const emailLink = $('.contact-l .big a', contact);
          if (emailLink) { if (email) { emailLink.textContent=email; emailLink.href=`mailto:${email}`; emailLink.parentElement.style.display=''; } else emailLink.parentElement.style.display='none'; }
          const info = $$('.cinfo > div', contact);
          if (info[0] && p.location) info[0].lastElementChild.textContent = p.location;
          if (info[1]) { if(settings.show_phone === true && p.phone) info[1].lastElementChild.textContent=p.phone; else info[1].style.display='none'; }
        }
      }
    } catch (error) {
      console.warn('[MDF Public Profile] Unexpected error:', error);
    }
  }
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => waitForClient(), { once: true });
  else waitForClient();
})();
