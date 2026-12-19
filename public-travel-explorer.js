(() => {
  'use strict';
  const config = window.MDF_SUPABASE_CONFIG || {};
  const TABLE = 'mdf_travel_destinations';

  // Public Travel Explorer must use only records managed in Admin Dashboard.
  // Clear the legacy hard-coded destinations immediately so the old 12 cards
  // never flash or reappear if Supabase is unavailable.
  const clearLegacyDestinations = () => {
    if (!window.MDF) return;
    window.MDF.destinations = [];
    if (typeof window.renderExplorer === 'function') window.renderExplorer();
  };
  clearLegacyDestinations();

  const run = async () => {
    if (!window.supabase?.createClient || !config.url || !config.anonKey || !window.MDF) {
      console.warn('Travel Explorer: Supabase is not configured; showing no legacy destinations.');
      return;
    }
    const client = window.supabase.createClient(config.url, config.anonKey);
    const {data,error} = await client.from(TABLE)
      .select('id,legacy_key,name_en,name_bn,district_key,category,description_en,description_bn,best_time,how_to_reach,ideal_stay,image_url,sort_order')
      .eq('is_published',true).order('sort_order',{ascending:true}).order('created_at',{ascending:true});
    if (error) {
      console.error('Travel Explorer: could not load published dashboard destinations.', error.message);
      // Stay empty rather than restoring the 12 built-in legacy cards.
      window.MDF.destinations = [];
      if (typeof window.renderExplorer === 'function') window.renderExplorer();
      document.dispatchEvent(new CustomEvent('mdf:travel-explorer-loaded',{detail:{count:0,error:true}}));
      return;
    }
    if (!Array.isArray(data)) return;
    window.MDF.destinations = data.map(row => ({
      id: row.legacy_key || row.id,
      dbId: row.id,
      img: row.image_url || '',
      cat: Number(row.category) || 8,
      name: [row.name_en || '',row.name_bn || row.name_en || ''],
      d: row.district_key,
      desc: [row.description_en || '',row.description_bn || row.description_en || ''],
      best: row.best_time || '',
      reach: row.how_to_reach || '',
      stay: row.ideal_stay || ''
    }));
    if (typeof window.renderExplorer === 'function') window.renderExplorer();
    if (typeof window.decorateExplorerCards === 'function') window.decorateExplorerCards();
    document.dispatchEvent(new CustomEvent('mdf:travel-explorer-loaded',{detail:{count:data.length}}));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',()=>run().catch(console.error),{once:true});
  else run().catch(console.error);
})();
