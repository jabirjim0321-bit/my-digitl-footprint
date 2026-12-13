/* MY DIGITAL FOOTPRINT — live Owner Dashboard overview statistics
 * Add this script only to admin-dashboard.html, after the existing dashboard scripts.
 * Uses the existing Supabase client and existing tables; creates/changes no database objects.
 */
(() => {
  'use strict';
  if (window.__mdfOverviewStatsLoaded) return;
  window.__mdfOverviewStatsLoaded = true;

  const waitForClient = (attempt = 0) => {
    const client = window.mdfSupabase;
    if (client && typeof client.from === 'function' && client.auth) {
      init(client);
      return;
    }
    if (attempt < 80) {
      window.setTimeout(() => waitForClient(attempt + 1), 150);
      return;
    }
    console.warn('[MDF Overview] Existing Supabase client was not found.');
  };

  const metrics = [
    { key: 'content', label: 'Content records', table: 'site_content', hint: 'Website text and settings' },
    { key: 'media', label: 'Photo & video items', table: 'media_gallery', hint: 'Gallery records' },
    { key: 'diary', label: 'Travel diary entries', table: 'travel_diary', hint: 'Travel stories' },
    { key: 'memories', label: 'Memories saved', table: 'my_memories', hint: 'Personal memory entries' },
    { key: 'journeys', label: 'My Journey trips', table: 'journey_timeline', hint: 'Timeline trips' }
  ];

  function makeSection() {
    const main = document.querySelector('main.main');
    const anchor = main?.querySelector('section.grid[aria-label="Dashboard summary"]');
    if (!main || !anchor || document.getElementById('mdf-overview-stats')) return null;

    const section = document.createElement('section');
    section.id = 'mdf-overview-stats';
    section.style.margin = '22px 0 28px';

    const heading = document.createElement('div');
    heading.className = 'section-title';
    heading.style.display = 'flex';
    heading.style.alignItems = 'center';
    heading.style.justifyContent = 'space-between';
    heading.style.gap = '12px';

    const headingCopy = document.createElement('div');
    const eyebrow = document.createElement('div');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = 'Live database overview';
    const title = document.createElement('h2');
    title.textContent = 'Your website at a glance';
    const desc = document.createElement('p');
    desc.textContent = 'Live totals from your existing Supabase tables.';
    headingCopy.append(eyebrow, title, desc);

    const refresh = document.createElement('button');
    refresh.type = 'button';
    refresh.className = 'btn btn-secondary';
    refresh.id = 'mdfRefreshOverview';
    refresh.textContent = '↻ Refresh statistics';
    heading.append(headingCopy, refresh);

    const grid = document.createElement('div');
    grid.className = 'grid';
    grid.id = 'mdfOverviewGrid';
    grid.setAttribute('aria-live', 'polite');

    metrics.forEach((metric) => {
      const card = document.createElement('article');
      card.className = 'card stat';
      card.dataset.metric = metric.key;
      const label = document.createElement('div');
      label.className = 'label';
      label.textContent = metric.label;
      const value = document.createElement('div');
      value.className = 'value';
      value.id = `mdfStat_${metric.key}`;
      value.textContent = '…';
      const hint = document.createElement('div');
      hint.className = 'hint';
      hint.textContent = metric.hint;
      card.append(label, value, hint);
      grid.append(card);
    });

    const status = document.createElement('p');
    status.id = 'mdfOverviewStatus';
    status.className = 'form-message';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    section.append(heading, grid, status);
    anchor.insertAdjacentElement('afterend', section);
    return section;
  }

  async function init(client) {
    const section = makeSection();
    if (!section) return;
    const status = section.querySelector('#mdfOverviewStatus');
    const refresh = section.querySelector('#mdfRefreshOverview');

    const getCount = async (table) => {
      const { count, error } = await client.from(table).select('*', { count: 'exact', head: true });
      if (error) throw error;
      return Number.isFinite(count) ? count : 0;
    };

    const update = async () => {
      refresh.disabled = true;
      refresh.textContent = '↻ Refreshing…';
      status.textContent = 'Loading live totals…';
      status.className = 'form-message';

      const results = await Promise.all(metrics.map(async (metric) => {
        try {
          const count = await getCount(metric.table);
          return { key: metric.key, count, error: null };
        } catch (error) {
          return { key: metric.key, count: null, error };
        }
      }));

      const failures = [];
      results.forEach((result) => {
        const node = section.querySelector(`#mdfStat_${result.key}`);
        if (!node) return;
        if (result.error) {
          node.textContent = '—';
          failures.push(`${result.key}: ${result.error.message || 'query failed'}`);
        } else {
          node.textContent = String(result.count);
        }
      });

      if (failures.length) {
        status.textContent = 'Some totals could not be read. Check Data API exposure and the table’s Admin SELECT policy. ' + failures.join(' · ');
        status.className = 'form-message';
      } else {
        status.textContent = 'All five totals loaded successfully.';
        status.className = 'form-message success';
      }
      refresh.disabled = false;
      refresh.textContent = '↻ Refresh statistics';
    };

    refresh.addEventListener('click', update);
    await update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => waitForClient(), { once: true });
  } else {
    waitForClient();
  }
})();
