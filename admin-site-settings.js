/* MY DIGITAL FOOTPRINT — Social, About and Website Settings manager
 * Uses existing public.site_content + its RLS policies. No new table or secret key.
 * Load AFTER admin-dashboard.js.
 */
(() => {
  'use strict';
  const waitForClient = (tries = 0) => {
    const client = window.mdfSupabase;
    if (client && typeof client.from === 'function') return init(client);
    if (tries < 80) return window.setTimeout(() => waitForClient(tries + 1), 150);
    console.warn('[MDF Site Settings] Supabase client was not available.');
  };

  const platforms = [
    { key: 'facebook', name: 'Facebook', color: '#1877F2' },
    { key: 'instagram', name: 'Instagram', color: '#E1306C' },
    { key: 'youtube', name: 'YouTube', color: '#FF0000' },
    { key: 'tiktok', name: 'TikTok', color: '#25F4EE' },
    { key: 'linkedin', name: 'LinkedIn', color: '#0A66C2' }
  ];
  // Recoverable, non-sensitive legacy website content. Existing owner-written values always win.
  const legacyDefaults = {
    role: 'Traveller · Photographer · Storyteller',
    hero: 'img/bandarban2.jpg',
    introEn: 'I collect places the way some people collect books — slowly, carefully, and with a few dog-eared pages. This is my digital footprint: every river crossed, every hill climbed, every frame worth keeping, mapped across the country I call home.',
    introBn: 'কেউ কেউ বই জমায়, আমি জমাই জায়গা — ধীরে, যত্নে। এটাই আমার ডিজিটাল পদচিহ্ন: প্রতিটি নদী পার হওয়া, প্রতিটি পাহাড়ে ওঠা, প্রতিটি রাখার মতো ফ্রেম — আমার প্রিয় দেশের মানচিত্রে আঁকা।',
    hobbies: [
      'Trekking | Hill Tracts, every winter',
      'Rail travel | Every intercity route',
      'Local food | Street stalls first',
      'Writing | A diary for every trip'
    ],
    travel: [
      'Hill tracks | পাহাড়ি ট্রেক',
      'River launches | লঞ্চ ভ্রমণ',
      'Coastal towns | উপকূলীয় শহর',
      'Heritage sites | ঐতিহাসিক স্থান',
      'Train routes | ট্রেন রুট',
      'Tea country | চা বাগান'
    ],
    photo: [
      'Landscape | ল্যান্ডস্কেপ',
      'Aerial | এরিয়াল',
      'Street | স্ট্রিট',
      'Golden hour | গোল্ডেন আওয়ার',
      'Portraits | পোর্ট্রেট',
      'Monsoon | বর্ষা'
    ]
  };

  function init(client) {
    if (document.getElementById('mdf-site-settings-root')) return;
    const $ = (id) => document.getElementById(id);
    const main = document.querySelector('#dashboard main.main');
    const nav = document.querySelector('.side-nav');
    if (!main || !nav) return;

    const style = document.createElement('style');
    style.textContent = `
      #mdf-site-settings-root{display:grid;gap:22px;margin:34px 0}
      #mdf-site-settings-root .mdf-admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
      #mdf-site-settings-root .mdf-wide{grid-column:1/-1}
      #mdf-site-settings-root .mdf-field{display:grid;gap:7px;margin:13px 0}
      #mdf-site-settings-root .mdf-field label{font-weight:700;font-size:13px;color:var(--text,#e8edf5)}
      #mdf-site-settings-root input[type=text],#mdf-site-settings-root input[type=email],#mdf-site-settings-root input[type=url],#mdf-site-settings-root textarea{width:100%;box-sizing:border-box;background:rgba(8,13,23,.58);border:1px solid var(--line,rgba(255,255,255,.12));border-radius:11px;padding:11px 12px;color:inherit;font:inherit;min-height:42px}
      #mdf-site-settings-root textarea{min-height:110px;resize:vertical}
      #mdf-site-settings-root .mdf-hint{font-size:12px;color:var(--muted,#94a3b8);line-height:1.5}
      #mdf-site-settings-root .mdf-social-row{display:grid;grid-template-columns:140px minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:13px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.12))}
      #mdf-site-settings-root .mdf-social-row strong{font-size:14px}
      #mdf-site-settings-root .mdf-check{display:flex;align-items:center;gap:9px;font-size:13px}
      #mdf-site-settings-root .mdf-msg{min-height:20px;font-size:13px;margin:10px 0 0}
      #mdf-site-settings-root .mdf-msg.ok{color:#34d399}#mdf-site-settings-root .mdf-msg.err{color:#f87171}
      #mdf-site-settings-root .mdf-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:17px}
      #mdf-site-settings-root .mdf-toggle-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      #mdf-site-settings-root .mdf-toggle{background:rgba(8,13,23,.34);border:1px solid var(--line,rgba(255,255,255,.12));border-radius:12px;padding:12px}
      @media(max-width:760px){#mdf-site-settings-root .mdf-admin-grid{grid-template-columns:1fr}#mdf-site-settings-root .mdf-social-row{grid-template-columns:1fr 1fr}#mdf-site-settings-root .mdf-social-row strong{grid-column:1/-1}#mdf-site-settings-root .mdf-toggle-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);

    // Add navigation shortcuts without replacing the active dashboard files.
    const socialNav = document.createElement('a'); socialNav.href = '#mdf-social-manager'; socialNav.innerHTML = '<span class="ico">◎</span>Social Media';
    const aboutNav = document.createElement('a'); aboutNav.href = '#mdf-about-manager'; aboutNav.innerHTML = '<span class="ico">◉</span>About Me';
    const memoriesNav = nav.querySelector('a[href="#memories-manager"]');
    if (memoriesNav) { memoriesNav.after(socialNav, aboutNav); } else { nav.append(socialNav, aboutNav); }
    const settingsNav = nav.querySelector('a[href="#settings"]');
    if (settingsNav) settingsNav.href = '#mdf-website-settings';

    const root = document.createElement('section');
    root.id = 'mdf-site-settings-root';
    root.innerHTML = `
      <div class="section-title"><div><div class="eyebrow">Public website profile</div><h2>Social Media, About Me &amp; Settings</h2><p>Manage the public links and profile details shown on your website. Only approved owner accounts can save changes.</p></div></div>
      <section class="card content-manager" id="mdf-social-manager">
        <div class="editor-heading"><div><h3>Social Media Links</h3><p>Add your real profile URLs. Empty or disabled accounts will not appear on the public website.</p></div><span class="pill pill-connected">Admin only</span></div>
        <form id="mdfSocialForm">
          <div id="mdfSocialRows"></div>
          <div class="mdf-actions"><button class="btn btn-primary" type="submit">Save social links</button><button class="btn btn-secondary" id="mdfSocialRefresh" type="button">Reload saved links</button></div>
          <p id="mdfSocialMsg" class="mdf-msg" role="status" aria-live="polite"></p>
        </form>
      </section>
      <section class="card content-manager" id="mdf-about-manager">
        <div class="editor-heading"><div><h3>About Me Profile</h3><p>Enter your own details. Leave optional fields empty if you do not want them displayed publicly.</p></div><span class="pill pill-connected">Admin only</span></div>
        <form id="mdfAboutForm" class="editor-form">
          <div class="mdf-admin-grid">
            <div class="mdf-field"><label for="mdfAboutName">Display name *</label><input id="mdfAboutName" type="text" maxlength="120" required></div>
            <div class="mdf-field"><label for="mdfAboutRole">Role / short introduction</label><input id="mdfAboutRole" type="text" maxlength="180" placeholder="Traveller · Photographer · Storyteller"></div>
            <div class="mdf-field"><label for="mdfAboutLocation">Based in</label><input id="mdfAboutLocation" type="text" maxlength="140" placeholder="City, Bangladesh"></div>
            <div class="mdf-field"><label for="mdfAboutEmail">Public email (optional)</label><input id="mdfAboutEmail" type="email" maxlength="180"></div>
            <div class="mdf-field"><label for="mdfAboutPhone">Public phone (optional)</label><input id="mdfAboutPhone" type="text" maxlength="60"></div>
            <div class="mdf-field"><label for="mdfAboutHeroImage">Hero image URL (optional)</label><input id="mdfAboutHeroImage" type="text" placeholder="img/bandarban2.jpg or https://…"><small class="mdf-hint">পুরোনো সাইটের Hero image: img/bandarban2.jpg (ইচ্ছা হলে নিজের ছবি দিয়ে বদলান)।</small></div>

<div class="mdf-field">
  <label for="mdfAboutIntroPortrait">Intro Section Profile Photo URL</label>
  <input id="mdfAboutIntroPortrait" type="text" placeholder="img/intro-profile.jpg or https://…">
  <small class="mdf-hint">শুধু Homepage Intro Section-এর Profile Photo পরিবর্তন করবে।</small>
</div>

<div class="mdf-field">
  <label for="mdfAboutPortrait">About Me Portrait Photo URL</label>
  <input id="mdfAboutPortrait" type="text" placeholder="img/about-portrait.jpg or https://…">
  <small class="mdf-hint">শুধু About Me পেজের Portrait Photo পরিবর্তন করবে।</small>
</div>

<div class="mdf-field">
  <label for="mdfCurrentLocation">Currently In</label>
  <input id="mdfCurrentLocation" type="text" maxlength="140" placeholder="Sylhet, Bangladesh">
</div>

<div class="mdf-field">
  <label for="mdfLatestFrameLocation">Latest Frame Location</label>
  <input id="mdfLatestFrameLocation" type="text" maxlength="140" placeholder="Sajek Valley">
</div>

<div class="mdf-field">
  <label for="mdfLatestFrameTime">Latest Frame Time</label>
  <input id="mdfLatestFrameTime" type="text" maxlength="80" placeholder="5:42 AM">
</div>
            <div class="mdf-field"><label for="mdfAboutQuote">Quote / headline</label><input id="mdfAboutQuote" type="text" maxlength="260"></div>
            <div class="mdf-field mdf-wide"><label for="mdfAboutBio">Biography</label><textarea id="mdfAboutBio" maxlength="5000" placeholder="Write your own biography…"></textarea></div>
            <div class="mdf-field mdf-wide"><label for="mdfAboutPhilosophy">Travel philosophy</label><textarea id="mdfAboutPhilosophy" maxlength="2500"></textarea></div>
            <div class="mdf-field"><label for="mdfAboutInterests">Interests &amp; hobbies (one per line)</label><textarea id="mdfAboutInterests" maxlength="1500" placeholder="Trekking | Hill Tracts, every winter"></textarea><small class="mdf-hint">পুরোনো সাইটের চারটি hobby suggestion ফিরিয়ে আনা হয়েছে। যেটি আপনার সঙ্গে মেলে না, সেটি মুছে দিন।</small></div>
            <div class="mdf-field"><label for="mdfAboutPhotography">Photography passion</label><textarea id="mdfAboutPhotography" maxlength="1500"></textarea></div>
            <div class="mdf-field"><label for="mdfAboutIntroBioEn">Homepage short introduction (English)</label><textarea id="mdfAboutIntroBioEn" maxlength="1500"></textarea></div>
            <div class="mdf-field"><label for="mdfAboutIntroBioBn">Homepage short introduction (বাংলা)</label><textarea id="mdfAboutIntroBioBn" maxlength="1500"></textarea></div>
            <div class="mdf-field"><label for="mdfAboutTravelInterests">Travel interests (English | বাংলা, one per line)</label><textarea id="mdfAboutTravelInterests" maxlength="1200"></textarea><small class="mdf-hint">পুরোনো সাইটের ৬টি Travel Interest এখানে ফিরিয়ে আনা হয়েছে। প্রয়োজনমতো সম্পাদনা করুন।</small></div>
            <div class="mdf-field"><label for="mdfAboutPhotoInterests">Photography interests (English | বাংলা, one per line)</label><textarea id="mdfAboutPhotoInterests" maxlength="1200"></textarea><small class="mdf-hint">পুরোনো সাইটের ৬টি Photography Interest এখানে ফিরিয়ে আনা হয়েছে। প্রয়োজনমতো সম্পাদনা করুন।</small></div>
            <div class="mdf-field mdf-wide"><label for="mdfAboutGear">In my bag / camera gear (one per line)</label><textarea id="mdfAboutGear" maxlength="1200" placeholder="Only list camera gear you personally own."></textarea><small class="mdf-hint">পুরোনো সাইটে নমুনা camera gear ছিল, বাস্তব মালিকানা নিশ্চিত নয়—তাই এই অংশ খালি রাখা হয়েছে। নিজের সরঞ্জাম থাকলে লিখুন।</small></div>
          </div>
          <label class="publish-toggle"><input id="mdfAboutPublished" type="checkbox" checked><span><strong>Publish About Me</strong><small>When unpublished, the public About Me section will be hidden.</small></span></label>
          <div class="mdf-actions"><button class="btn btn-primary" type="submit">Save About Me</button><button class="btn btn-secondary" id="mdfAboutRefresh" type="button">Reload saved profile</button></div>
          <p id="mdfAboutMsg" class="mdf-msg" role="status" aria-live="polite"></p>
        </form>
      </section>
      <section class="card content-manager" id="mdf-website-settings">
        <div class="editor-heading"><div><h3>Website Settings</h3><p>Choose which profile sections and contact details are visible publicly. This does not change owner login or database security.</p></div><span class="pill pill-connected">Admin only</span></div>
        <form id="mdfSettingsForm" class="editor-form">
          <div class="mdf-admin-grid">
            <div class="mdf-field"><label for="mdfSiteTitle">Browser / SEO title</label><input id="mdfSiteTitle" type="text" maxlength="160" value="MY DIGITAL FOOTPRINT — Explore. Travel. Capture. Remember."></div>
            <div class="mdf-field"><label for="mdfSiteDescription">Search description</label><textarea id="mdfSiteDescription" maxlength="320"></textarea></div>
          </div>
          <div class="mdf-toggle-grid">
            <label class="mdf-check mdf-toggle"><input id="mdfShowSocial" type="checkbox" checked> Show Social Media section</label>
            <label class="mdf-check mdf-toggle"><input id="mdfShowAbout" type="checkbox" checked> Show About Me section</label>
            <label class="mdf-check mdf-toggle"><input id="mdfShowContact" type="checkbox" checked> Show Contact section</label>
            <label class="mdf-check mdf-toggle"><input id="mdfShowEmail" type="checkbox"> Show email publicly</label>
            <label class="mdf-check mdf-toggle"><input id="mdfShowPhone" type="checkbox"> Show phone publicly</label>
          </div>
          <p class="mdf-hint">Email and phone are hidden publicly by default. Do not publish private contact details unless you are comfortable making them visible to all visitors.</p>
          <div class="mdf-actions"><button class="btn btn-primary" type="submit">Save website settings</button><button class="btn btn-secondary" id="mdfSettingsRefresh" type="button">Reload saved settings</button></div>
          <p id="mdfSettingsMsg" class="mdf-msg" role="status" aria-live="polite"></p>
        </form>
      </section>`;

    const footer = main.querySelector('.footer-note');
    if (footer) main.insertBefore(root, footer); else main.append(root);

    const socialRows = $('mdfSocialRows');
    socialRows.replaceChildren();
    platforms.forEach((platform) => {
      const row = document.createElement('div'); row.className = 'mdf-social-row'; row.dataset.platform = platform.key;
      const name = document.createElement('strong'); name.textContent = platform.name;
      const url = document.createElement('input'); url.type = 'url'; url.id = `mdfSocialUrl_${platform.key}`; url.placeholder = `https://${platform.key}.com/your-profile`; url.setAttribute('aria-label', `${platform.name} profile URL`);
      const handle = document.createElement('input'); handle.type = 'text'; handle.id = `mdfSocialHandle_${platform.key}`; handle.maxLength = 100; handle.placeholder = 'Username / display text'; handle.setAttribute('aria-label', `${platform.name} display name`);
      const enabledLabel = document.createElement('label'); enabledLabel.className = 'mdf-check';
      const enabled = document.createElement('input'); enabled.type = 'checkbox'; enabled.id = `mdfSocialEnabled_${platform.key}`;
      enabledLabel.append(enabled, document.createTextNode('Show'));
      row.append(name, url, handle, enabledLabel); socialRows.append(row);
    });

    function setMsg(id, text, type) { const node = $(id); if (node) { node.textContent = text; node.className = `mdf-msg ${type || ''}`.trim(); } }
    function val(id) { return ($(id)?.value || '').trim(); }
    function checked(id) { return !!$(id)?.checked; }
    function put(id, value) { if ($(id)) $(id).value = value == null ? '' : String(value); }
    function putCheck(id, value) { if ($(id)) $(id).checked = !!value; }

    async function getRecord(key) {
      const { data, error } = await client.from('site_content').select('content_key,title,body,content,is_published').eq('content_key', key).maybeSingle();
      if (error) throw error;
      return data;
    }
    async function saveRecord(key, title, body, content, published = true) {
      const payload = { content_key: key, title, body: body || '', content: content || {}, is_published: !!published, updated_at: new Date().toISOString() };
      const { error } = await client.from('site_content').upsert(payload, { onConflict: 'content_key' });
      if (error) throw error;
    }

    async function loadSocial() {
      setMsg('mdfSocialMsg', 'Loading saved links…');
      try {
        const record = await getRecord('social_links');
        const items = Array.isArray(record?.content?.items) ? record.content.items : [];
        platforms.forEach((platform) => {
          const item = items.find((x) => x.key === platform.key);
          put(`mdfSocialUrl_${platform.key}`, item?.url || '');
          put(`mdfSocialHandle_${platform.key}`, item?.handle || '');
          putCheck(`mdfSocialEnabled_${platform.key}`, !!item?.enabled);
        });
        setMsg('mdfSocialMsg', record ? 'Saved social links loaded.' : 'No social links saved yet. Add only your real profile URLs.', 'ok');
      } catch (error) { setMsg('mdfSocialMsg', `Could not load social links: ${error.message}`, 'err'); }
    }
    async function loadAbout() {
      setMsg('mdfAboutMsg', 'Loading saved profile…');
      try {
        const record = await getRecord('about_profile');
        const p = record?.content || {};
        put('mdfAboutName', p.display_name);
        put('mdfAboutRole', p.role || legacyDefaults.role);
        put('mdfAboutLocation', p.location);
        put('mdfAboutEmail', p.email); put('mdfAboutPhone', p.phone);
        put('mdfAboutHeroImage', p.hero_image_url || legacyDefaults.hero);
        put('mdfAboutPortrait', p.portrait_image_url);
        
put('mdfAboutIntroPortrait', p.intro_portrait_image_url);
put('mdfCurrentLocation', p.current_location);
put('mdfLatestFrameLocation', p.latest_frame_location);
put('mdfLatestFrameTime', p.latest_frame_time);

        put('mdfAboutQuote', p.quote); put('mdfAboutBio', p.biography);
        put('mdfAboutPhilosophy', p.philosophy);
        const asLines = (value) => Array.isArray(value) ? value.map(item => typeof item === 'string' ? item : (item?.en && item?.bn ? `${item.en} | ${item.bn}` : '')).filter(Boolean).join('\n') : (value || '');
        put('mdfAboutInterests', asLines(p.interests) || legacyDefaults.hobbies.join('\n'));
        put('mdfAboutPhotography', p.photography);
        put('mdfAboutIntroBioEn', p.intro_bio_en || legacyDefaults.introEn);
        put('mdfAboutIntroBioBn', p.intro_bio_bn || legacyDefaults.introBn);
        put('mdfAboutTravelInterests', asLines(p.travel_interests) || legacyDefaults.travel.join('\n'));
        put('mdfAboutPhotoInterests', asLines(p.photography_interests) || legacyDefaults.photo.join('\n'));
        put('mdfAboutGear', asLines(p.gear));
        putCheck('mdfAboutPublished', record ? record.is_published : true);
        setMsg('mdfAboutMsg', record ? 'Saved About Me profile loaded. পুরোনো Travel/Photography interests ও Homepage intro editable suggestion হিসেবে ফিরেছে। নিজের নয় এমন তথ্য মুছে Save করুন।' : 'Legacy About Me sections loaded as editable suggestions. Add your display name, review, then save.', 'ok');
      } catch (error) { setMsg('mdfAboutMsg', `Could not load About Me: ${error.message}`, 'err'); }
    }
    async function loadSettings() {
      setMsg('mdfSettingsMsg', 'Loading settings…');
      try {
        const record = await getRecord('site_preferences');
        const s = record?.content || {};
        put('mdfSiteTitle', s.site_title || 'MY DIGITAL FOOTPRINT — Explore. Travel. Capture. Remember.');
        put('mdfSiteDescription', s.meta_description || 'Explore my journeys, photographs and memories across Bangladesh.');
        putCheck('mdfShowSocial', s.show_social !== false); putCheck('mdfShowAbout', s.show_about !== false); putCheck('mdfShowContact', s.show_contact !== false);
        putCheck('mdfShowEmail', !!s.show_email); putCheck('mdfShowPhone', !!s.show_phone);
        setMsg('mdfSettingsMsg', record ? 'Saved website settings loaded.' : 'Default settings loaded. Email and phone remain hidden publicly.', 'ok');
      } catch (error) { setMsg('mdfSettingsMsg', `Could not load settings: ${error.message}`, 'err'); }
    }

    $('mdfSocialForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const items = [];
      for (const platform of platforms) {
        const url = val(`mdfSocialUrl_${platform.key}`);
        const handle = val(`mdfSocialHandle_${platform.key}`);
        const enabled = checked(`mdfSocialEnabled_${platform.key}`);
        if (enabled && !url) { setMsg('mdfSocialMsg', `${platform.name}: enter a profile URL or turn off Show.`, 'err'); return; }
        if (enabled) {
          try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(); }
          catch { setMsg('mdfSocialMsg', `${platform.name}: enter a valid https:// or http:// URL.`, 'err'); return; }
        }
        items.push({ key: platform.key, name: platform.name, url, handle, enabled, color: platform.color });
      }
      const button = $('mdfSocialForm').querySelector('[type="submit"]'); button.disabled = true;
      try { await saveRecord('social_links', 'Social Media Links', '', { items }, true); setMsg('mdfSocialMsg', 'Social links saved. Refresh the public website to see changes.', 'ok'); }
      catch (error) { setMsg('mdfSocialMsg', `Save failed: ${error.message}`, 'err'); }
      finally { button.disabled = false; }
    });

    $('mdfAboutForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const display_name = val('mdfAboutName');
      if (!display_name) { setMsg('mdfAboutMsg', 'Display name is required.', 'err'); return; }
      const email = val('mdfAboutEmail');
      const payload = {
        display_name, role: val('mdfAboutRole'), location: val('mdfAboutLocation'), email, phone: val('mdfAboutPhone'),

hero_image_url: val('mdfAboutHeroImage'),
portrait_image_url: val('mdfAboutPortrait'),
intro_portrait_image_url: val('mdfAboutIntroPortrait'),
current_location: val('mdfCurrentLocation'),
latest_frame_location: val('mdfLatestFrameLocation'),
latest_frame_time: val('mdfLatestFrameTime'),
quote: val('mdfAboutQuote'),

        biography: val('mdfAboutBio'), philosophy: val('mdfAboutPhilosophy'),
        interests: val('mdfAboutInterests').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20),
        photography: val('mdfAboutPhotography'),
        intro_bio_en: val('mdfAboutIntroBioEn'), intro_bio_bn: val('mdfAboutIntroBioBn'),
        travel_interests: val('mdfAboutTravelInterests').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20),
        photography_interests: val('mdfAboutPhotoInterests').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20),
        gear: val('mdfAboutGear').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20)
      };
for (const field of ['hero_image_url','portrait_image_url','intro_portrait_image_url']) {
  if (payload[field]) {
          const value = payload[field].trim();
          const localImage = /^(\.?\/)?img\/[A-Za-z0-9_./-]+$/.test(value) && !value.split('/').includes('..');
          if (!localImage) { try { const u = new URL(value); if (!['http:','https:'].includes(u.protocol)) throw new Error(); } catch { setMsg('mdfAboutMsg', `${field.replaceAll('_',' ')} must be a safe img/ path or valid http(s) URL.`, 'err'); return; } }
        }
      }
      const button = $('mdfAboutForm').querySelector('[type="submit"]'); button.disabled = true;
      try { await saveRecord('about_profile', display_name, payload.biography, payload, checked('mdfAboutPublished')); setMsg('mdfAboutMsg', 'About Me profile saved. Refresh the public website to see changes.', 'ok'); }
      catch (error) { setMsg('mdfAboutMsg', `Save failed: ${error.message}`, 'err'); }
      finally { button.disabled = false; }
    });

    $('mdfSettingsForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const payload = { site_title: val('mdfSiteTitle'), meta_description: val('mdfSiteDescription'), show_social: checked('mdfShowSocial'), show_about: checked('mdfShowAbout'), show_contact: checked('mdfShowContact'), show_email: checked('mdfShowEmail'), show_phone: checked('mdfShowPhone') };
      const button = $('mdfSettingsForm').querySelector('[type="submit"]'); button.disabled = true;
      try { await saveRecord('site_preferences', 'Website Settings', payload.meta_description, payload, true); setMsg('mdfSettingsMsg', 'Website settings saved. Refresh the public website to apply them.', 'ok'); }
      catch (error) { setMsg('mdfSettingsMsg', `Save failed: ${error.message}`, 'err'); }
      finally { button.disabled = false; }
    });
    $('mdfSocialRefresh').addEventListener('click', loadSocial);
    $('mdfAboutRefresh').addEventListener('click', loadAbout);
    $('mdfSettingsRefresh').addEventListener('click', loadSettings);

    loadSocial(); loadAbout(); loadSettings();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => waitForClient(), { once: true });
  else waitForClient();
})();
