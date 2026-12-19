
(() => {
  'use strict';

  async function loadPublicHero() {
    const hero = document.getElementById('home');
    if (!hero) return;

    try {
      const config = window.MDF_SUPABASE_CONFIG || {};

      if (!window.supabase?.createClient || !config.url || !config.anonKey) {
        throw new Error('Supabase configuration unavailable.');
      }

      const client = window.mdfSupabase ||
        window.supabase.createClient(config.url, config.anonKey);

      const { data, error } = await client
        .from('hero_settings')
        .select('*')
        .eq('id', 1)
        .eq('is_enabled', true)
        .maybeSingle();

      if (error) throw error;

      // Keep the original homepage hero and its CSS background image visible
      // when no enabled database row is available. Database settings are optional.
      if (!data) {
        hero.hidden = false;
        return;
      }

      hero.hidden = false;

      // Hero location
      const meta = hero.querySelector('.hero-meta');
      if (meta) {
        const items = meta.children;

        if (items[0]) {
          const live = document.createElement('span');
          live.className = 'live';
          live.textContent = '●';

          items[0].replaceChildren(
            live,
            document.createTextNode(' ' + (data.location || ''))
          );
        }

        if (items[1]) {
          items[1].textContent =
            [data.latitude, data.longitude].filter(Boolean).join('  ');
        }

        if (items[2]) {
          items[2].textContent = data.elevation
            ? 'ELEV. ' + data.elevation
            : '';
        }
      }






      
      // Main heading




      
    const heading = document.getElementById('heroH');

if (heading && data.heading) {
  const text = String(data.heading).trim();
  const highlight = String(data.highlight_word || '').trim();

  heading.replaceChildren();

  const index = highlight
    ? text.toLowerCase().indexOf(highlight.toLowerCase())
    : -1;

  const parts = index >= 0
    ? [
        text.slice(0, index),
        text.slice(index, index + highlight.length),
        text.slice(index + highlight.length)
      ]
    : [text];

  parts.forEach((part, partIndex) => {
    if (!part) return;

    const element = document.createElement(
      index >= 0 && partIndex === 1 ? 'em' : 'span'
    );

    element.className = 'w';
    element.textContent = part;
    element.style.animationDelay = `${partIndex * 0.12}s`;

    heading.appendChild(element);
  });
}



    


    
 
  
 

      // Subtitle
      const subtitle = hero.querySelector('.hero-in .sub');
      if (subtitle && data.subtitle) {
        subtitle.textContent = data.subtitle;
      }

      // Short description
      if (data.description) {
        const heroContent = hero.querySelector('.hero-in');

        if (heroContent) {
          let description = heroContent.querySelector('.hero-description');

          if (!description) {
            description = document.createElement('p');
            description.className = 'hero-description sub';
            description.style.maxWidth = '650px';
            description.style.marginTop = '12px';
            heroContent.appendChild(description);
          }

          description.textContent = data.description;
        }
      }

      // Background image
      const background = hero.querySelector('.hero-bg');

      if (background && data.background_image_url) {
        try {
          const imageUrl = new URL(data.background_image_url);

          if (['http:', 'https:'].includes(imageUrl.protocol)) {
            background.style.backgroundImage =
              `url("${imageUrl.href.replace(/["\\]/g, '\\$&')}")`;
          }
        } catch {
          console.warn('Invalid Hero background image URL.');
        }
      }

      // Live status text
      const liveIndicator = meta?.querySelector('.live');

      if (liveIndicator && data.status_text) {
        liveIndicator.textContent = data.status_text;
      }

    } catch (error) {
      console.error('Public Hero loading error:', error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadPublicHero, { once: true });
  } else {
    loadPublicHero();
  }
})();
