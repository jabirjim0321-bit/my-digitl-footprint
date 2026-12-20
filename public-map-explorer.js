/* MY DIGITAL FOOTPRINT — Bangladesh Map + Travel Explorer upgrade.
 * Add this file after app.js, Supabase config/auth scripts and existing public modules.
 * Uses the existing 64-district SVG/data.js and published journey_timeline rows.
 * No database migration or service-role key is required.
 */
(() => {
  'use strict';
  const MDF = window.MDF;
  const MAP = window.BD_MAP;
  if (!MDF || !MAP || !Array.isArray(MAP.districts)) {
    console.warn('[MDF Map & Explorer] Existing map data was not found. The original page remains unchanged.');
    return;
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clean = (value) => String(value ?? '').toLocaleLowerCase()
    .normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9\u0980-\u09ff]/g, '');
  const safeText = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const bn = () => document.body.classList.contains('bn');
  const language = (en, bangla) => bn() ? bangla : en;

  const DISTRICT_ALIASES = {
    "Cox'SBazar": ["Cox's Bazar", 'Cox Bazar', 'Coxs Bazar'],
    Chittagong: ['Chattogram', 'Chittagong'],
    Barisal: ['Barishal', 'Barisal'],
    Jessore: ['Jashore', 'Jessore'],
    Bogra: ['Bogura', 'Bogra'],
    Maulvibazar: ['Moulvibazar', 'Maulvibazar'],
    Brahamanbaria: ['Brahmanbaria', 'Brahamanbaria']
  };

    const districtByKey = new Map(MAP.districts.map(d => [d.n, d]));

  let manualVisitedSet = new Set();
  let journeyVisited = new Set();
  let publishedJourneys = [];
  let mapReady = false;
  let mapSyncQueued = false;

  function getVisitedSet() {
    return new Set([...manualVisitedSet, ...journeyVisited]);
  }
  

  function journeyDistrictsFromRows(rows) {
    const haystack = rows.map(row => [row.mdf_location, row.mdf_title, row.mdf_story_en]
      .filter(Boolean).join(' ')).join(' ');
    const compact = clean(haystack);
    const found = new Set();
    for (const district of MAP.districts) {
      const names = [district.n, MDF.districts?.[district.n]?.[0], MDF.districts?.[district.n]?.[1], ...(DISTRICT_ALIASES[district.n] || [])].filter(Boolean);
      if (names.some(name => {
        const alias = clean(name);
        return alias.length >= 5 && compact.includes(alias);
      })) found.add(district.n);
    }
    return found;
  }

  function updateMapStats(visited) {
    const total = MAP.districts.length;
    const count = [...visited].filter(key => districtByKey.has(key)).length;
    const ringN = $('#ringN');
    const ringC = $('#ringC');
    const sPct = $('#sPct');
    const sRem = $('#sRem');
    const sDiv = $('#sDiv');
    const stD = $('#stD');
    if (ringN) ringN.textContent = String(count);
    if (ringC) ringC.style.strokeDashoffset = String(351.9 * (1 - count / total));
    if (sPct) sPct.textContent = `${Math.round(count / total * 100)}%`;
    if (sRem) sRem.textContent = String(total - count);
    if (stD) stD.textContent = String(count);

    const divisions = new Set(MAP.districts.filter(d => visited.has(d.n)).map(d => d.div));
    if (sDiv) sDiv.textContent = `${divisions.size}/8`;

    $$('.prow').forEach(row => {
      const key = row.dataset.div;
      const districts = MAP.districts.filter(d => d.div === key);
      if (!districts.length) return;
      const done = districts.filter(d => visited.has(d.n)).length;
      const small = $('.pn small', row);
      const bar = $('.bar i', row);
      const percent = $('.pv', row);
      if (small) small.textContent = `${done}/${districts.length}`;
      if (bar) bar.style.width = `${done / districts.length * 100}%`;
      if (percent) percent.textContent = `${Math.round(done / districts.length * 100)}%`;
    });
  }

  function syncMap() {
    const svg = $('#mapSvg');
    if (!svg) return;
    const visited = getVisitedSet();
    const fromJourney = journeyVisited;
    $$('path[data-k]', svg).forEach(path => {
      const key = path.dataset.k;
      const isVisited = visited.has(key);
      path.classList.toggle('v', isVisited);
      path.classList.toggle('u', !isVisited);
      path.classList.toggle('mdf-from-journey', fromJourney.has(key));
      const title = fromJourney.has(key) ? `Visited from a published My Journey entry: ${key}` : key;
      path.setAttribute('aria-label', title);
    });
    updateMapStats(visited);
    updateSelectedDistrictCard(visited);
    mapReady = true;
  }

  function updateSelectedDistrictCard(visited) {
    const card = $('#dCard');
    if (!card) return;
    const selectedPath = $('#mapSvg path.sel');
    const key = selectedPath?.dataset.k;
    if (!key) return;
    const statusPill = $('.meta .pill:nth-child(2)', card);
    if (statusPill) {
      const isVisited = visited.has(key);
      statusPill.classList.toggle('v', isVisited);
      const nextStatus = isVisited
        ? (journeyVisited.has(key) ? language('● Visited · My Journey', '● ভ্রমণকৃত · My Journey') : language('● Visited', '● ভ্রমণকৃত'))
        : language('○ Not visited', '○ এখনো ভ্রমণ করা হয়নি');
      if (statusPill.textContent !== nextStatus) statusPill.textContent = nextStatus;
    }
    let context = $('.mdf-journey-context', card);
    const journeys = publishedJourneys.filter(row => journeyVisited.has(key) && clean(row.mdf_location).includes(clean(MDF.districts?.[key]?.[0] || key)));
    if (journeys.length) {
      if (!context) {
        context = document.createElement('div');
        context.className = 'mdf-journey-context';
        $('.rel', card)?.append(context);
      }
      const nextContext = language(
        `Published My Journey: ${journeys.map(row => row.mdf_title).filter(Boolean).join(', ') || 'Journey history'}`,
        `প্রকাশিত My Journey: ${journeys.map(row => row.mdf_title_bn || row.mdf_title).filter(Boolean).join(', ') || 'ভ্রমণের ইতিহাস'}`
      );
      if (context.textContent !== nextContext) context.textContent = nextContext;
    } else if (context) context.remove();
  }

  function addMapLegend() {
    const legend = $('.map-top .legend');
    if (!legend || $('.mdf-journey-legend', legend)) return;
    const item = document.createElement('span');
    item.className = 'mdf-journey-legend';
    item.innerHTML = '<i></i><span></span>';
    $('i', item).style.background = '#38BDF8';
    $('span', item).textContent = language('From My Journey', 'My Journey থেকে');
    legend.append(item);
    const source = $('.map-src');
    if (source && !source.dataset.mdfEnhanced) {
      source.textContent += language(' · Visited status also syncs from published My Journey trips', ' · Published My Journey ভ্রমণ থেকেও ভ্রমণকৃত জেলা আপডেট হয়');
      source.dataset.mdfEnhanced = '1';
    }
  }

  function installMapStyles() {
    if ($('#mdfMapExplorerStyles')) return;
    const style = document.createElement('style');
    style.id = 'mdfMapExplorerStyles';
    style.textContent = `
      .map-svg path.mdf-from-journey{stroke:#38BDF8;stroke-width:1.6;filter:drop-shadow(0 0 3px rgba(56,189,248,.32))}
      .mdf-journey-legend{display:inline-flex;align-items:center;gap:7px;color:var(--mu);font-size:12px}
      .mdf-journey-legend i{width:9px;height:9px;border-radius:50%;display:inline-block;box-shadow:0 0 0 2px rgba(56,189,248,.16)}
      .mdf-journey-context{margin-top:10px;padding:9px 11px;border-left:2px solid #38BDF8;background:rgba(56,189,248,.08);border-radius:0 9px 9px 0;color:var(--tx);font-size:12px;line-height:1.55}
      .mdf-explorer-tools{display:grid;grid-template-columns:minmax(220px,1.5fr) minmax(150px,.8fr) minmax(180px,1fr) auto;gap:10px;align-items:center;margin:0 0 22px;padding:14px;border:1px solid var(--line);border-radius:16px;background:rgba(16,24,39,.58);backdrop-filter:blur(14px)}
      .mdf-explorer-tools input,.mdf-explorer-tools select{width:100%;min-width:0;height:42px;border:1px solid var(--line);border-radius:10px;background:rgba(8,13,23,.72);color:var(--tx);padding:0 12px;font:inherit;font-size:13px;outline:none}
      .mdf-explorer-tools input:focus,.mdf-explorer-tools select:focus{border-color:var(--em);box-shadow:0 0 0 3px rgba(16,185,129,.12)}
      .mdf-explorer-tools .mdf-count{font:12px var(--mono);color:var(--mu);white-space:nowrap;text-align:right}
      .dest-img{position:relative}
      .mdf-dest-status{position:absolute;right:14px;bottom:14px;z-index:3;padding:6px 10px;border-radius:999px;background:rgba(8,13,23,.78);border:1px solid rgba(56,189,248,.5);color:#BAE6FD;font-size:11px;font-weight:700;letter-spacing:.02em;backdrop-filter:blur(8px)}
      .mdf-dest-status.mdf-manual{border-color:rgba(16,185,129,.45);color:#A7F3D0}
      .mdf-dest-hidden{display:none!important}
      .mdf-explorer-empty{grid-column:1/-1;padding:28px;border:1px dashed var(--line);border-radius:14px;text-align:center;color:var(--mu);display:none}
      @media(max-width:760px){.mdf-explorer-tools{grid-template-columns:1fr 1fr}.mdf-explorer-tools .mdf-count{grid-column:1/-1;text-align:left}}
      @media(max-width:460px){.mdf-explorer-tools{grid-template-columns:1fr}}
    `;
    document.head.append(style);
  }

  function makeExplorerControls() {
    const section = $('#explorer');
    const grid = $('#destG');
    if (!section || !grid || $('#mdfExplorerTools')) return;
    const controls = document.createElement('div');
    controls.className = 'mdf-explorer-tools reveal in';
    controls.id = 'mdfExplorerTools';
    controls.innerHTML = `
      <input id="mdfDestSearch" type="search" autocomplete="off" aria-label="Search travel destinations">
      <select id="mdfDestStatus" aria-label="Filter by visited status">
        <option value="all">All destinations</option><option value="visited">Visited districts</option><option value="unvisited">Not visited yet</option>
      </select>
      <select id="mdfDestDistrict" aria-label="Filter by district"><option value="all">All districts</option></select>
      <span class="mdf-count" id="mdfExplorerCount"></span>`;
    const chips = $('#catChips');
    if (chips) chips.insertAdjacentElement('afterend', controls);
    else grid.insertAdjacentElement('beforebegin', controls);

    const districtSelect = $('#mdfDestDistrict');
    const districtOptions = MAP.districts.map(d => {
      const names = MDF.districts?.[d.n] || [d.n, d.n];
      return `<option value="${safeText(d.n)}">${safeText(names[0])} · ${safeText(names[1])}</option>`;
    }).sort((a, b) => a.localeCompare(b));
    districtSelect.insertAdjacentHTML('beforeend', districtOptions.join(''));

    const empty = document.createElement('div');
    empty.className = 'mdf-explorer-empty';
    empty.id = 'mdfExplorerEmpty';
    empty.textContent = language('No destinations match these filters.', 'এই ফিল্টারে কোনো ভ্রমণস্থান পাওয়া যায়নি।');
    grid.insertAdjacentElement('afterend', empty);

    const refresh = () => {
      updateExplorerLabels();
      filterExplorerCards();
    };
    $('#mdfDestSearch').addEventListener('input', refresh);
    $('#mdfDestStatus').addEventListener('change', refresh);
    districtSelect.addEventListener('change', refresh);
  }

  function updateExplorerLabels() {
    const search = $('#mdfDestSearch');
    const status = $('#mdfDestStatus');
    const district = $('#mdfDestDistrict');
    if (!search || !status || !district) return;
    search.placeholder = language('Search place, attraction or district…', 'স্থান, দর্শনীয় স্থান বা জেলা খুঁজুন…');
    status.options[0].textContent = language('All destinations', 'সব ভ্রমণস্থান');
    status.options[1].textContent = language('Visited districts', 'ভ্রমণকৃত জেলা');
    status.options[2].textContent = language('Not visited yet', 'এখনো ভ্রমণ করা হয়নি');
    district.options[0].textContent = language('All districts', 'সব জেলা');
    const count = $('#mdfExplorerCount');
    if (count) count.textContent = language(`${$$( '.dest', $('#destG')).filter(x => !x.classList.contains('mdf-dest-hidden')).length} places`, `${$$( '.dest', $('#destG')).filter(x => !x.classList.contains('mdf-dest-hidden')).length}টি স্থান`);
    const empty = $('#mdfExplorerEmpty');
    if (empty) empty.textContent = language('No destinations match these filters.', 'এই ফিল্টারে কোনো ভ্রমণস্থান পাওয়া যায়নি।');
  }

  function destinationDataFor(card) {
    const id = $('[data-det]', card)?.dataset.det;
    if (id) return (MDF.destinations || []).find(dest => dest.id === id) || null;
    const title = clean($('h3', card)?.textContent);
    return (MDF.destinations || []).find(dest => [dest.name?.[0], dest.name?.[1]].some(n => clean(n) === title)) || null;
  }

  function decorateExplorerCards() {
    const grid = $('#destG');
    if (!grid) return;
    const visited = getVisitedSet();
    $$('.dest', grid).forEach(card => {
      const data = destinationDataFor(card);
      if (!data) return;
      card.dataset.mdfDistrict = data.d;
      card.dataset.mdfSearch = clean([
        ...(data.name || []), ...(data.desc || []), data.d,
        ...(MDF.districts?.[data.d] || []), data.best, data.reach
      ].join(' '));
      const fromJourney = journeyVisited.has(data.d);
      const isVisited = visited.has(data.d);
      let badge = $('.mdf-dest-status', card);
      if (isVisited) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'mdf-dest-status';
          $('.dest-img', card)?.append(badge);
        }
        badge.classList.toggle('mdf-manual', !fromJourney);
        badge.textContent = fromJourney ? language('My Journey', 'My Journey') : language('Visited', 'ভ্রমণকৃত');
      } else if (badge) badge.remove();
    });
    filterExplorerCards();
  }

  function filterExplorerCards() {
    const grid = $('#destG');
    if (!grid) return;
    const query = clean($('#mdfDestSearch')?.value || '');
    const status = $('#mdfDestStatus')?.value || 'all';
    const district = $('#mdfDestDistrict')?.value || 'all';
    const visited = getVisitedSet();
    let shown = 0;
    const cards = $$('.dest', grid);
    cards.forEach(card => {
      const key = card.dataset.mdfDistrict || '';
      const isVisited = visited.has(key);
      const matches = (!query || (card.dataset.mdfSearch || clean(card.textContent)).includes(query))
        && (district === 'all' || key === district)
        && (status === 'all' || (status === 'visited' ? isVisited : !isVisited));
      card.classList.toggle('mdf-dest-hidden', !matches);
      if (matches) shown++;
    });
    const count = $('#mdfExplorerCount');
    if (count) count.textContent = language(`${shown} place${shown === 1 ? '' : 's'}`, `${shown}টি স্থান`);
    const empty = $('#mdfExplorerEmpty');
    if (empty) empty.style.display = cards.length && shown === 0 ? 'block' : 'none';
  }

  function observeExplorer() {
    const grid = $('#destG');
    if (!grid || grid.dataset.mdfObserver) return;
    grid.dataset.mdfObserver = '1';
    const observer = new MutationObserver(() => {
      // app.js re-renders cards after category changes; decorate them without replacing its handlers.
      if (observeExplorer._queued) return;
      observeExplorer._queued = true;
      requestAnimationFrame(() => {
        observeExplorer._queued = false;
        decorateExplorerCards();
      });
    });
    observer.observe(grid, { childList: true, subtree: true });
  }

  function installInteractions() {
    document.addEventListener('click', event => {
      const toggle = event.target.closest('#tglV');
      if (toggle) {
        const selected = $('#mapSvg path.sel')?.dataset.k;
        if (selected && journeyVisited.has(selected)) {
          event.preventDefault();
          event.stopImmediatePropagation();
          const toast = $('#toast');
          if (toast) {
            toast.textContent = language('This district is tied to a published My Journey. Unpublish or edit that journey to change its visited status.', 'এই জেলা একটি Published My Journey-তে আছে। অবস্থা বদলাতে সেই Journey Unpublish বা Edit করুন।');
            toast.classList.add('show');
            window.setTimeout(() => toast.classList.remove('show'), 3000);
          }
          return;
        }
        requestAnimationFrame(() => requestAnimationFrame(syncMap));
      }
      if (event.target.closest('.lang button')) {
        window.setTimeout(() => {
          addMapLegend();
          updateExplorerLabels();
          decorateExplorerCards();
          syncMap();
        }, 80);
      }
    }, true);

    const card = $('#dCard');
    if (card) {
      const observer = new MutationObserver(() => requestAnimationFrame(() => updateSelectedDistrictCard(getVisitedSet())));
      observer.observe(card, { childList: true, subtree: true });
    }
    const svg = $('#mapSvg');
    if (svg) {
      const observer = new MutationObserver(() => {
        if (mapSyncQueued) return;
        mapSyncQueued = true;
        requestAnimationFrame(() => { mapSyncQueued = false; syncMap(); });
      });
      observer.observe(svg, { attributes: true, subtree: true, attributeFilter: ['class'] });
    }
  }

  async function loadPublishedJourneys() {
    // Wait briefly for the existing Supabase public client initialized by the site's auth setup.
    let client = window.mdfSupabase;
    for (let attempt = 0; (!client || typeof client.from !== 'function') && attempt < 40; attempt++) {
      await new Promise(resolve => window.setTimeout(resolve, 150));
      client = window.mdfSupabase;
    }
    if (!client || typeof client.from !== 'function') {
      console.warn('[MDF Map & Explorer] Supabase client unavailable; the original map remains usable.');
      return;
    }
      // Load manually visited districts from Supabase.
    const { data: visitedData, error: visitedError } = await client
      .from('mdf_visited_districts')
      .select('district_name')
      .eq('is_visited', true);

    if (visitedError) {
      console.warn('[MDF Map & Explorer] Could not load visited districts:', visitedError.message);
    } else {
      manualVisitedSet = new Set(
        (visitedData || []).map(row => row.district_name)
      );
    }

    // Load published My Journey entries.
    const { data, error } = await client.from('journey_timeline')
      .select('mdf_title,mdf_title_bn,mdf_year,mdf_location,mdf_story_en,mdf_is_published')
      .eq('mdf_is_published', true)
      .limit(100);

    if (error) {
      console.warn('[MDF Map & Explorer] Could not sync journey districts:', error.message);
    } else {
      publishedJourneys = Array.isArray(data) ? data : [];
      journeyVisited = journeyDistrictsFromRows(publishedJourneys);
    }

    syncMap();
    decorateExplorerCards();
  }

  function start() {
    installMapStyles();
    makeExplorerControls();
    addMapLegend();
    observeExplorer();
    decorateExplorerCards();
    updateExplorerLabels();
    installInteractions();
    loadPublishedJourneys().catch(error => console.warn('[MDF Map & Explorer] Initialization issue:', error));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
