/* MY DIGITAL FOOTPRINT — independent Social Media section renderer
   Keeps the social cards available even if another app.js feature fails. */
(() => {
  'use strict';
  const grid = document.getElementById('socG');
  if (!grid) return;

  const fallback = [
    {k:'facebook', n:'Facebook', h:'/mydigitalfootprint', c:'#1877F2', s:'12.4K'},
    {k:'instagram', n:'Instagram', h:'@my.digital.footprint', c:'#E1306C', s:'28.9K'},
    {k:'youtube', n:'YouTube', h:'@MDFtravels', c:'#FF0000', s:'9.1K'},
    {k:'tiktok', n:'TikTok', h:'@mdf.bd', c:'#25F4EE', s:'41.2K'},
    {k:'linkedin', n:'LinkedIn', h:'in/mydigitalfootprint', c:'#0A66C2', s:'3.2K'}
  ];
  const social = (window.MDF && Array.isArray(window.MDF.social) && window.MDF.social.length)
    ? window.MDF.social : fallback;
  const lang = document.documentElement.lang || 'en';
  const follow = lang.toLowerCase().startsWith('bn') ? 'ফলো করুন' : 'Follow';
  const digits = value => lang.toLowerCase().startsWith('bn')
    ? String(value).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)]) : String(value);

  grid.innerHTML = social.map((item, index) => {
    const name = String(item.n || item.k || 'Social');
    const key = String(item.k || '').replace(/[^a-z0-9-]/gi, '');
    const handle = String(item.h || '');
    const color = /^#[0-9a-f]{3,8}$/i.test(item.c || '') ? item.c : '#10B981';
    return `<a class="soc glass" href="#" aria-label="${name}" style="--c:${color};transition-delay:${index * 60}ms">
      <div><span class="si"><i class="ico" style="--i:url(icons/${key}.svg)"></i></span>
      <h3>${name}</h3><small>${handle}</small></div>
      <div class="go"><span>${digits(item.s || '')} · ${follow}</span>
      <i class="ico" style="--i:url(icons/arrow-up-right.svg);width:16px;height:16px"></i></div>
    </a>`;
  }).join('');

  grid.querySelectorAll('a').forEach(link => link.addEventListener('click', event => event.preventDefault()));

  const mini = social.map(item => {
    const name = String(item.n || item.k || 'Social');
    const key = String(item.k || '').replace(/[^a-z0-9-]/gi, '');
    return `<a href="#" aria-label="${name}"><i class="ico" style="--i:url(icons/${key}.svg)"></i></a>`;
  }).join('');
  ['miniSoc1','miniSoc2','miniSoc3'].forEach(id => {
    const node = document.getElementById(id);
    if (node) {
      node.innerHTML = mini;
      node.querySelectorAll('a').forEach(link => link.addEventListener('click', event => event.preventDefault()));
    }
  });
})();
