/* MY DIGITAL FOOTPRINT — public homepage content reader
 * Reads only published rows allowed by the Supabase RLS policy.
 * Uses the existing client created by auth.js; no second client or secret key.
 */
(() => {
  'use strict';

  const client = window.mdfSupabase;
  if (!client || typeof client.from !== 'function') {
    console.warn('[MDF Public Content] Supabase client is unavailable. Showing the original homepage text.');
    return;
  }

  const titleNode = document.querySelector('#intro .intro-name');
  const bodyNode = document.querySelector('#intro .intro-bio');
  if (!titleNode || !bodyNode) {
    console.warn('[MDF Public Content] Homepage introduction targets were not found.');
    return;
  }

  let publishedTitle = '';
  let publishedBody = '';

  function applyPublishedIntro() {
    if (publishedTitle) titleNode.textContent = publishedTitle;
    if (publishedBody) bodyNode.textContent = publishedBody;
  }

  async function loadPublishedIntro() {
    try {
      const { data, error } = await client
        .from('site_content')
        .select('title,body')
        .eq('content_key', 'home_intro')
        .eq('is_published', true)
        .maybeSingle();

      if (error) {
        console.warn('[MDF Public Content] Could not load home_intro:', error.message);
        return;
      }
      if (!data) return;

      publishedTitle = typeof data.title === 'string' ? data.title.trim() : '';
      publishedBody = typeof data.body === 'string' ? data.body.trim() : '';
      applyPublishedIntro();
    } catch (error) {
      console.warn('[MDF Public Content] Unexpected error:', error);
    }
  }

  // app.js re-renders translated static text when the language switch is used.
  // Re-apply the published owner text after that render completes.
  document.addEventListener('click', (event) => {
    if (event.target.closest('.lang button')) {
      Promise.resolve().then(applyPublishedIntro);
    }
  });

  loadPublishedIntro();
})();
