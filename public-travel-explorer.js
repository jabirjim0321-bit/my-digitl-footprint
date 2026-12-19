
(() => {
  'use strict';

  const config = window.MDF_SUPABASE_CONFIG || {};
  const TABLE = 'mdf_travel_destinations';

  function clearExplorer() {
    if (!window.MDF) return;
    window.MDF.destinations = [];

    if (typeof window.renderExplorer === 'function') {
      window.renderExplorer();
    }

    document.dispatchEvent(
      new CustomEvent('mdf:travel-explorer-loaded', {
        detail: { count: 0 }
      })
    );
  }

  const run = async () => {
    if (!window.MDF) return;

    // পুরোনো ডিফল্ট তালিকা দেখানো বন্ধ
    window.MDF.destinations = [];

    if (!window.supabase?.createClient ||
        !config.url ||
        !config.anonKey) {
      clearExplorer();
      return;
    }

    const client = window.supabase.createClient(
      config.url,
      config.anonKey
    );

    const { data, error } = await client
      .from(TABLE)
      .select('id,legacy_key,name_en,name_bn,district_key,category,description_en,description_bn,best_time,how_to_reach,ideal_stay,image_url,sort_order')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !Array.isArray(data)) {
      console.warn('Travel Explorer data unavailable:', error);
      clearExplorer();
      return;
    }

    window.MDF.destinations = data.map(row => ({
      id: row.legacy_key || row.id,
      dbId: row.id,
      img: row.image_url || '',
      cat: Number(row.category) || 8,
      name: [
        row.name_en || '',
        row.name_bn || row.name_en || ''
      ],
      d: row.district_key,
      desc: [
        row.description_en || '',
        row.description_bn || row.description_en || ''
      ],
      best: row.best_time || '',
      reach: row.how_to_reach || '',
      stay: row.ideal_stay || ''
    }));

    if (typeof window.renderExplorer === 'function') {
      window.renderExplorer();
    }

    if (typeof window.decorateExplorerCards === 'function') {
      window.decorateExplorerCards();
    }

    document.dispatchEvent(
      new CustomEvent('mdf:travel-explorer-loaded', {
        detail: { count: data.length }
      })
    );
  };

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => run().catch(error => {
        console.error(error);
        clearExplorer();
      }),
      { once: true }
    );
  } else {
    run().catch(error => {
      console.error(error);
      clearExplorer();
    });
  }
})();
