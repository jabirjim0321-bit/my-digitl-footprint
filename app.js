(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LS = (k, v) => v === undefined ? JSON.parse(localStorage.getItem('mdf_' + k) || 'null') : localStorage.setItem('mdf_' + k, JSON.stringify(v));
let lang = LS('lang') || 'en';
const T = () => MDF.i18n[lang];
const L = a => Array.isArray(a) ? (lang === 'bn' ? a[1] : a[0]) : a;
const bnD = s => lang === 'bn' ? String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(s);
const IDS = ['home','map','explorer','journey','gallery','videos','diary','memories','social','about','contact'];
const DIVKEYS = Object.keys(MDF.divisions);

let visited = new Set();
let bucket = new Set(LS('bucket') || ['stmartin','sundarbans']);
let favs = new Set(LS('favs') || MDF.memories.map((m,i)=>m.fav?i:null).filter(x=>x!==null));
let st = { div:'all', sel:null, cat:0, gcat:0, vcat:0, vid:0, diary:1, dyear:'all', dq:'', mfav:false };

function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),2200); }

/* ---------------- i18n static ---------------- */
function applyStatic(){
  document.documentElement.lang = lang;
  document.body.classList.toggle('bn', lang==='bn');
$$('.lang button').forEach(b=>{
  const active = b.dataset.lang === lang;

  b.classList.toggle('on',active);
  b.setAttribute('aria-pressed',String(active));
});  $$('[data-i18n]').forEach(el=>{ const k=el.dataset.i18n.split('.'); let v=T()[k[0]]; if(k[1]!==undefined) v=v[+k[1]]; el.textContent=v; });
  $$('[data-i18n-html]').forEach(el=> el.innerHTML = T()[el.dataset.i18nHtml]);
  $$('[data-i18n-ph]').forEach(el=> el.placeholder = T()[el.dataset.i18nPh]);
  // hero headline split into words
  const h = T().heroH; const tmp=document.createElement('div'); tmp.innerHTML=h; let i=0;
  $('#heroH').innerHTML = [...tmp.childNodes].map(n=>{
    if(n.nodeType===3) return n.textContent.split(/(\s+)/).map(w=>w.trim()?`<span class="w" style="animation-delay:${.2+(i++)*.09}s">${w}</span>`:w).join('');
    return `<span class="w" style="animation-delay:${.2+(i++)*.09}s"><em>${n.textContent}</em></span>`;
  }).join('');
  // nav
  const links = T().nav.map((n,i)=>`<a href="#${IDS[i]}" data-id="${IDS[i]}">${n}</a>`).join('');
  $('#navLinks').innerHTML = links;
  $('#drawerLinks').innerHTML = T().nav.map((n,i)=>`<a href="#${IDS[i]}"><small>${String(i+1).padStart(2,'0')}</small>${n}</a>`).join('');
  $('#intT').innerHTML = T().intT.map(x=>`<span class="chip">${x}</span>`).join('');
  $('#phT').innerHTML = T().phT.map(x=>`<span class="chip">${x}</span>`).join('');
  const names = MDF.destinations.map(d=>L(d.name)); $('#marq').innerHTML = [...names,...names].map(n=>`<span>${n}</span>`).join('');
  // footer
  const ft=(arr)=>arr.map(i=>`<li><a href="#${IDS[i]}">${T().nav[i]}</a></li>`).join('');
  $('#fq1').innerHTML=ft([0,1,2,3]); $('#fq2').innerHTML=ft([4,5,6,7]); $('#fq3').innerHTML=ft([8,9,10]);
}

/* ---------------- social ---------------- */
function renderSocial(){
  $('#socG').innerHTML = MDF.social.map((s,i)=>`
    <a class="soc glass reveal" href="#" style="--c:${s.c};transition-delay:${i*60}ms" onclick="return false">
      <div><span class="si"><i class="ico" style="--i:url(icons/${s.k}.svg)"></i></span><h3>${s.n}</h3><small>${s.h}</small></div>
      <div class="go"><span>${bnD(s.s)} · ${T().follow}</span><i class="ico" style="--i:url(icons/arrow-up-right.svg);width:16px;height:16px"></i></div>
    </a>`).join('');
  const mini = MDF.social.map(s=>`<a href="#" onclick="return false" aria-label="${s.n}"><i class="ico" style="--i:url(icons/${s.k}.svg)"></i></a>`).join('');
  ['#miniSoc1','#miniSoc2','#miniSoc3'].forEach(id=>$(id).innerHTML=mini);
}

/* ---------------- MAP ---------------- */
const M = window.BD_MAP; const NS='http://www.w3.org/2000/svg';
function buildMap(){
  const svg=$('#mapSvg'); svg.setAttribute('viewBox',`0 0 ${M.w} ${M.h}`);
  const g=document.createElementNS(NS,'g'), lg=document.createElementNS(NS,'g'); lg.id='lblG'; lg.style.display='none';
  M.districts.forEach(d=>{
    const p=document.createElementNS(NS,'path'); p.setAttribute('d',d.d); p.dataset.k=d.n;
p.dataset.div=d.div;
p.setAttribute('role','button');
p.setAttribute('tabindex','0');
p.setAttribute('aria-label',`${dn(d.n)[0]} district`);
p.setAttribute('aria-pressed','false');
d.el=p;
g.appendChild(p);

p.addEventListener('keydown',e=>{
  if(e.key==='Enter' || e.key===' '){
    e.preventDefault();
    selectD(d.n);
  }
});
    const t=document.createElementNS(NS,'text'); t.setAttribute('x',d.c[0]); t.setAttribute('y',d.c[1]); t.dataset.k=d.n; d.tl=t; lg.appendChild(t);
    p.addEventListener('mousemove',e=>showTip(e,d)); p.addEventListener('mouseleave',()=>$('#mapTip').classList.remove('show'));
    p.addEventListener('click',()=>selectD(d.n));
  });
  svg.append(g,lg);
  $('#lblT').addEventListener('change',e=>lg.style.display=e.target.checked?'':'none');
}
const dn = k => MDF.districts[k] || [k,k];
function showTip(e,d){
  const tip=$('#mapTip'), card=tip.parentElement.getBoundingClientRect();
  tip.innerHTML=`<b>${L(dn(d.n))} · <span style="font-family:'Hind Siliguri'">${lang==='bn'?dn(d.n)[0]:dn(d.n)[1]}</span></b><small>${L([MDF.divisions[d.div].en,MDF.divisions[d.div].bn])} · ${visited.has(d.n)?T().visited:T().unvisited}</small>`;
  let x=e.clientX-card.left+14, y=e.clientY-card.top+14; if(x>card.width-200) x-=220;
  tip.style.left=x+'px'; tip.style.top=y+'px'; tip.classList.add('show');
}
function paintMap(){
  M.districts.forEach(d=>{
    const c=d.el.classList; c.toggle('v',visited.has(d.n)); c.toggle('u',!visited.has(d.n));
    c.toggle('sel',st.sel===d.n); d.el.setAttribute('aria-pressed',String(st.sel===d.n)); c.toggle('dim',st.div!=='all'&&d.div!==st.div);
    d.tl.textContent = L(dn(d.n)); d.tl.style.fontFamily = lang==='bn'?"'Hind Siliguri'":'';
  });
  // chips
  const cnt = k => M.districts.filter(d=>k==='all'||d.div===k).length;
  $('#divChips').innerHTML = [['all',T().all],...DIVKEYS.map(k=>[k,L([MDF.divisions[k].en,MDF.divisions[k].bn])])]
    .map(([k,n])=>`<button class="chip ${st.div===k?'on':''}" data-div="${k}">${n} <span class="n">${bnD(cnt(k))}</span></button>`).join('');
  // stats
  const n=visited.size; $('#ringN').textContent=bnD(n); $('#ringC').style.strokeDashoffset = 351.9*(1-n/64);
  $('#sPct').textContent=bnD(Math.round(n/64*100))+'%'; $('#sRem').textContent=bnD(64-n);
  const touched=new Set(M.districts.filter(d=>visited.has(d.n)).map(d=>d.div)).size; $('#sDiv').textContent=bnD(touched+'/8');
  $('#sBk').textContent=bnD(bucket.size); $('#stD').textContent=n;
  $('#progRows').innerHTML = DIVKEYS.map(k=>{
    const all=M.districts.filter(d=>d.div===k), v=all.filter(d=>visited.has(d.n)).length;
    return `<div class="prow" data-div="${k}"><div class="pn">${L([MDF.divisions[k].en,MDF.divisions[k].bn])}<small>${bnD(v)}/${bnD(all.length)}</small></div><div class="bar"><i style="width:${v/all.length*100}%"></i></div><div class="pv">${bnD(Math.round(v/all.length*100))}%</div></div>`;
  }).join('');
  renderDCard();
}
function renderDCard(){
  const c=$('#dCard');
  if(!st.sel){ c.innerHTML=`<h4>${L(['District details','জেলার বিবরণ'])}</h4><div class="empty"><i class="ico" style="--i:url(icons/compass.svg);width:22px;height:22px;color:var(--sky)"></i>${T().pickD}</div>`; return; }
  const k=st.sel, d=M.districts.find(x=>x.n===k), v=visited.has(k), nm=dn(k), dv=MDF.divisions[d.div];
  const rel = MDF.destinations.filter(x=>x.d===k).map(x=>L(x.name));
  c.innerHTML=`<h4>${L(['District details','জেলার বিবরণ'])}</h4>
    <div class="nm">${nm[0]}</div><div class="bn">${nm[1]}</div>
    <div class="meta"><span class="pill">${T().division}: ${L([dv.en,dv.bn])}</span><span class="pill ${v?'v':''}">${v?'● '+T().visited:'○ '+T().unvisited}</span></div>
    <div class="rel">${v&&MDF.visited[k]?`“${MDF.visited[k]}”`:''}${rel.length?`<div style="margin-top:6px">${L(['Highlights','আকর্ষণ'])}: <b>${rel.join(', ')}</b></div>`:''}</div>
    <div class="acts"><button class="btn ${v?'btn-ghost':'btn-pri'}" id="tglV">${v?T().markU:T().markV}</button>${v?`<a href="#journey" class="btn btn-ghost">${T().viewTrips}</a>`:''}</div>`;
$('#tglV').onclick = async () => {
  const next = !visited.has(k);
  const client = window.mdfSupabase;

  if (!client) {
    toast('Please sign in as the website owner first.');
    return;
  }

  const { data: { user } } = await client.auth.getUser();

  if (!user) {
    toast('Please sign in as the website owner first.');
    return;
  }

  const { error } = await client
    .from('mdf_visited_districts')
    .upsert({
      district_name: k,
      is_visited: next,
      updated_at: new Date().toISOString()
    }, { onConflict: 'district_name' });

  if (error) {
    console.error('Visited district update failed:', error);
    toast('Could not update visited status.');
    return;
  }

  next ? visited.add(k) : visited.delete(k);
  LS('visited', [...visited]);
  paintMap();
  toast(`${L(nm)} — ${next ? T().visited : T().unvisited}`);
};}
function selectD(k){ st.sel = st.sel===k?null:k; paintMap(); }

function mapEvents(){
  const divChips = $('#divChips');
  const progRows = $('#progRows');
  const inp = $('#dSearch');
  const sg = $('#sugg');

  if(divChips){
    divChips.addEventListener('click',e=>{
      const b=e.target.closest('[data-div]');
      if(b){
        st.div=b.dataset.div;
        paintMap();
      }
    });
  }

  if(progRows){
    progRows.addEventListener('click',e=>{
      const b=e.target.closest('[data-div]');
      if(b){
        st.div=st.div===b.dataset.div?'all':b.dataset.div;
        paintMap();
      }
    });
  }

  if(inp && sg){
    inp.addEventListener('input',()=>{
      const q=inp.value.trim().toLowerCase();

      M.districts.forEach(d=>d.el.classList.remove('hit'));

      if(!q){
        sg.classList.remove('show');
        return;
      }

      const res=M.districts.filter(d=>{
        const n=dn(d.n);
        return n[0].toLowerCase().includes(q)||
          n[1].includes(q)||
          d.n.toLowerCase().includes(q);
      });

      res.forEach(d=>d.el.classList.add('hit'));

      sg.innerHTML = res.length
        ? res.slice(0,10).map(d=>
          `<button data-k="${d.n}">
            <span>${dn(d.n)[0]} · <span style="font-family:'Hind Siliguri'">${dn(d.n)[1]}</span></span>
            <small>${MDF.divisions[d.div].en}</small>
          </button>`
        ).join('')
        : `<div class="dempty">—</div>`;

      sg.classList.add('show');
    });

    sg.addEventListener('click',e=>{
      const b=e.target.closest('[data-k]');
      if(!b)return;

      st.sel=b.dataset.k;
      st.div='all';
      inp.value=dn(b.dataset.k)[lang==='bn'?1:0];
      sg.classList.remove('show');

      M.districts.forEach(d=>d.el.classList.remove('hit'));
      paintMap();
    });

    document.addEventListener('click',e=>{
      if(!e.target.closest('.search')){
        sg.classList.remove('show');
      }
    });
  }
}


  
/* ---------------- EXPLORER ---------------- */
function renderExplorer(){
  $('#catChips').innerHTML = T().cats.map((c,i)=>{ const n=i===0?MDF.destinations.length:MDF.destinations.filter(d=>d.cat===i).length; return `<button class="chip ${st.cat===i?'on':''}" data-cat="${i}">${c} <span class="n">${bnD(n)}</span></button>`; }).join('');
  const list = MDF.destinations.filter(d=>st.cat===0||d.cat===st.cat);
  $('#destG').innerHTML = list.length ? list.map((d,i)=>{
    const dv=M.districts.find(x=>x.n===d.d).div;
    return `<article class="dest reveal" style="transition-delay:${(i%3)*80}ms">
      <div class="dest-img"><img src="${d.img}" alt="${d.name[0]}" loading="lazy"><span class="dest-cat">${T().cats[d.cat]}</span>
        <button class="heart ${bucket.has(d.id)?'on':''}" data-bk="${d.id}" aria-label="${T().bucket}"><i class="ico" style="--i:url(icons/heart.svg)"></i></button></div>
      <div class="dest-b"><span class="loc">${L(dn(d.d))} · ${L([MDF.divisions[dv].en,MDF.divisions[dv].bn])}</span><h3>${L(d.name)}</h3><p>${L(d.desc)}</p>
        <div class="row"><button class="link" data-det="${d.id}">${T().details} <span>→</span></button><span class="tag">${d.best}</span></div></div>
    </article>`;}).join('') : `<div class="dempty glass" style="grid-column:1/-1;padding:60px">${L(['Nothing here yet — this category is on the bucket list.','এখনো কিছু নেই — এই ক্যাটাগরি বাকেট লিস্টে আছে।'])}</div>`;
  $('#bkN').textContent=bnD(bucket.size);
  observe();
}
  window.renderExplorer = renderExplorer;
function toggleBucket(id){ const d=MDF.destinations.find(x=>x.id===id); if(bucket.has(id)){bucket.delete(id);toast(T().removed)}else{bucket.add(id);toast(T().added+' — '+L(d.name))} LS('bucket',[...bucket]); renderExplorer(); paintMap(); if($('#modal').classList.contains('open')) openDest(id); }
function openDest(id){
  const d=MDF.destinations.find(x=>x.id===id), dv=M.districts.find(x=>x.n===d.d).div;
  $('#modalC').innerHTML=`<div class="modal-img"><img src="${d.img}" alt=""><button class="iconbtn modal-x" data-close>✕</button></div>
    <div class="modal-b"><span class="tag" style="color:var(--sky)">${T().cats[d.cat]} · ${L(dn(d.d))}, ${L([MDF.divisions[dv].en,MDF.divisions[dv].bn])}</span>
      <h3>${d.name[0]}</h3><div class="bn">${d.name[1]}</div><p>${L(d.desc)}</p>
      <div class="mfacts"><div><span>${T().best}</span><b>${d.best}</b></div><div><span>${T().reach}</span><b>${d.reach}</b></div><div><span>${T().stay}</span><b>${d.stay}</b></div></div>
      <div class="modal-acts"><button class="btn ${bucket.has(id)?'btn-ghost':'btn-pri'}" data-bk="${id}">${bucket.has(id)?'✓ ':'+ '}${T().bucket}</button><button class="btn btn-ghost" data-mapgo="${d.d}">${L(['Show on map','মানচিত্রে দেখুন'])}</button></div></div>`;
  $('#modal').classList.add('open');
}

/* ---------------- JOURNEY ---------------- */
function renderJourney(){
  const prog='<div class="tl-prog" id="tlProg"></div>';
  $('#tl').innerHTML = prog + MDF.trips.map((t,i)=>`
    <div class="trip reveal" data-i="${i}">
      <div class="trip-node"></div>
      <div class="trip-img"><img src="${t.img}" alt="" loading="lazy"><span class="yr">${bnD(t.yr)}</span></div>
      <div class="trip-t"><div class="date">${L(t.date)}</div><h3>${L(t.t)}</h3><div class="loc">${t.loc}</div><p>${L(t.p)}</p>
        <div class="trip-facts"><div><b>${bnD(t.days)}</b><span>${T().days}</span></div><div><b>${bnD(t.dists)}</b><span>${T().dists}</span></div><div><b style="font-size:17px;font-family:var(--sans);font-weight:600;line-height:1.55">${t.with}</b><span>${T().with}</span></div></div>
        <div class="trip-more"><ul>${t.plan.map(p=>`<li><b>${p[0]}</b>${p[1]}</li>`).join('')}</ul></div>
        <button class="link" data-trip="${i}">${T().showDays} <span>↓</span></button></div>
    </div>`).join('');
  observe();
}

/* ---------------- GALLERY ---------------- */
let lbIdx=0, lbList=[];
function renderGallery(){
  $('#gChips').innerHTML = T().gcats.map((c,i)=>`<button class="chip ${st.gcat===i?'on':''}" data-g="${i}">${c}</button>`).join('');
  $('#mason').innerHTML = MDF.photos.map((p,i)=>`<figure class="ph-item reveal ${st.gcat&&p.c!==st.gcat?'hide':''}" data-p="${i}"><img src="${p.src}" alt="${p.t}" loading="lazy"><figcaption class="ph-cap"><b>${p.t}</b><small>${p.l.toUpperCase()}</small></figcaption></figure>`).join('');
  observe();
}
function openLb(i){ lbList = MDF.photos.map((p,j)=>j).filter(j=>!st.gcat||MDF.photos[j].c===st.gcat); lbIdx=lbList.indexOf(i); drawLb(); $('#lb').classList.add('open'); document.body.style.overflow='hidden'; }
function drawLb(){ const p=MDF.photos[lbList[lbIdx]]; const im=$('#lbImg'); im.style.animation='none'; im.offsetHeight; im.style.animation=''; im.src=p.src; $('#lbT').textContent=p.t; $('#lbL').textContent=p.l+' · '+T().gcats[p.c]; $('#lbN').textContent=`${String(lbIdx+1).padStart(2,'0')} / ${String(lbList.length).padStart(2,'0')}`;
  $('#lbTh').innerHTML=lbList.map((j,k)=>`<img src="${MDF.photos[j].src}" data-k="${k}" class="${k===lbIdx?'on':''}">`).join(''); }
function closeLb(){ $('#lb').classList.remove('open'); document.body.style.overflow=''; }

/* ---------------- VIDEO ---------------- */
let vTimer=null, vPos=0;
const toSec = s=>{const [m,x]=s.split(':').map(Number);return m*60+x;}, fmt = n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`;
function renderVideos(){
  $('#vChips').innerHTML = T().vcats.map((c,i)=>`<button class="chip ${st.vcat===i?'on':''}" data-v="${i}">${c}</button>`).join('');
  const list = MDF.videos.map((v,i)=>i).filter(i=>!st.vcat||MDF.videos[i].c===st.vcat);
  if(!list.includes(st.vid) && list.length) st.vid=list[0];
  $('#vlist').innerHTML = list.map(i=>{const v=MDF.videos[i]; return `<button class="vi ${i===st.vid?'on':''}" data-vi="${i}"><div class="vi-th"><img src="${v.img}" alt=""><span>${v.dur}</span></div><div><span class="tag">${T().vcats[v.c]}</span><b>${L(v.t)}</b><small>${L(v.d)}</small></div></button>`;}).join('') || `<div class="dempty">—</div>`;
  loadVideo(st.vid,false);
}
function loadVideo(i,play){ const v=MDF.videos[i]; st.vid=i; $('#pImg').src=v.img; $('#pT').textContent=L(v.t); $('#pD').textContent=L(v.d); $('#pCat').textContent=T().vcats[v.c].toUpperCase(); $('#pDur').textContent=v.dur; vPos=0; stopV(); drawV(); $$('.vi').forEach(b=>b.classList.toggle('on',+b.dataset.vi===i)); if(play) playV(); }
function drawV(){ const d=toSec(MDF.videos[st.vid].dur); $('#pFill').style.width=(vPos/d*100)+'%'; $('#pCur').textContent=fmt(vPos); const playing = $('#player').classList.contains('playing');

$('#pPlay').setAttribute('aria-pressed',String(playing));
$('#pPlay').setAttribute(
  'aria-label',
  playing ? 'Pause video' : 'Play video'
);

$('#pBig').setAttribute(
  'aria-label',
  playing ? 'Pause video' : 'Play video'
); }
function playV(){ $('#player').classList.add('playing'); clearInterval(vTimer); vTimer=setInterval(()=>{ vPos+=1; if(vPos>=toSec(MDF.videos[st.vid].dur)){vPos=0;stopV();} drawV(); },250); }
function stopV(){ $('#player').classList.remove('playing'); clearInterval(vTimer); }

/* ---------------- DIARY ---------------- */
function renderDiary(){
  const years=['all',...new Set(MDF.diary.map(d=>d.date.slice(-4)))].sort().reverse();
  $('#dYears').innerHTML = years.map(y=>`<button class="chip ${st.dyear===y?'on':''}" data-y="${y}" style="height:32px;font-size:13px">${y==='all'?T().all:bnD(y)}</button>`).join('');
  const q=st.dq.toLowerCase();
  const list = MDF.diary.filter(d=>(st.dyear==='all'||d.date.endsWith(st.dyear)) && (!q || (d.t.join(' ')+d.loc+d.body.join(' ')).toLowerCase().includes(q)));
  $('#dEntries').innerHTML = list.length ? list.map(d=>`<button class="de ${d.id===st.diary?'on':''}" data-d="${d.id}"><img src="${d.img[0]}" alt=""><div><b>${L(d.t)}</b><small>${d.date} · ${d.loc.split(',')[0]}</small></div></button>`).join('') : `<div class="dempty">${T().noRes}</div>`;
  if(list.length && !list.find(d=>d.id===st.diary)) st.diary=list[0].id;
  const d=MDF.diary.find(x=>x.id===st.diary);
  $('#journal').innerHTML = `<div class="j-meta"><span>${d.date}</span><span class="loc">◉ ${d.loc}</span></div><h3>${L(d.t)}</h3>
    <div class="body"><p>${d.body[0]}</p></div><div class="j-photos"><img src="${d.img[0]}" alt=""><img src="${d.img[1]}" alt=""></div>
    <div class="body">${d.body.slice(1).map(p=>`<p>${p}</p>`).join('')}</div><div class="j-sign">— T.A.</div>`;
}

/* ---------------- MEMORIES ---------------- */
function renderMemories(){
  $('#mChips').innerHTML = `<button class="chip ${!st.mfav?'on':''}" data-mf="0">${T().mAll} <span class="n">${bnD(MDF.memories.length)}</span></button><button class="chip ${st.mfav?'on':''}" data-mf="1">★ ${T().mFav} <span class="n">${bnD(favs.size)}</span></button>`;
  $('#memG').innerHTML = MDF.memories.map((m,i)=>`<div class="mem reveal ${st.mfav&&!favs.has(i)?'hide':''}"><span class="tape"></span><img src="${m.img}" alt="" loading="lazy"><button class="star ${favs.has(i)?'on':''}" data-fav="${i}" aria-label="Favourite">★</button><h3>${L(m.t)}</h3><p>${L(m.d)}</p><div class="mm"><span>${m.date}</span><span>◉ ${m.loc}</span></div></div>`).join('');
  observe();
}

/* ---------------- reveal + scroll ---------------- */
let io;
function observe(){ if(!io) io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08,rootMargin:'0px 0px -40px 0px'}); $$('.reveal:not(.in)').forEach(el=>io.observe(el)); }
function onScroll(){
  const y=scrollY; $('#nav').classList.toggle('scrolled',y>40); $('#totop').classList.toggle('show',y>900);
  let cur='home'; IDS.forEach(id=>{const el=document.getElementById(id); if(el&&el.getBoundingClientRect().top<160) cur=id;});
  if(cur==='intro') cur='home';
  $$('#navLinks a').forEach(a=>a.classList.toggle('act',a.dataset.id===cur));
  const tl=$('#tl'), p=$('#tlProg'); if(tl&&p){ const r=tl.getBoundingClientRect(); const v=Math.min(Math.max((innerHeight*.6-r.top)/r.height,0),1); p.style.height=(v*100)+'%'; }
  const hb=$('.hero-bg'); if(y<innerHeight) hb.style.translate=`0 ${y*.25}px`;
}

/* ---------------- render all ---------------- */
function renderAll(){ applyStatic(); renderSocial(); paintMap(); renderExplorer(); renderJourney(); renderGallery(); renderVideos(); renderDiary(); renderMemories(); observe(); onScroll(); }
async function loadVisitedFromSupabase() {
  let attempts = 0;

  const timer = setInterval(async () => {
    attempts++;

    const client = window.mdfSupabase;

    if (client) {
      clearInterval(timer);

      const { data, error } = await client
        .from('mdf_visited_districts')
        .select('district_name')
        .eq('is_visited', true);

      if (error) {
        console.error('Could not load visited districts:', error);
        return;
      }

      visited = new Set((data || []).map(row => row.district_name));
      LS('visited', [...visited]);
      paintMap();
    } else if (attempts >= 120) {
      clearInterval(timer);
    }
  }, 250);
}
/* ---------------- events ---------------- */
document.addEventListener('click',e=>{
  const t=e.target;
  let b;
  if(b=t.closest('.lang button')){ lang=b.dataset.lang; LS('lang',lang); renderAll(); return; }
  if(b=t.closest('[data-cat]')){ st.cat=+b.dataset.cat; renderExplorer(); return; }
  if(b=t.closest('[data-bk]')){ toggleBucket(b.dataset.bk); return; }
  if(b=t.closest('[data-det]')){ openDest(b.dataset.det); return; }
  if(b=t.closest('[data-close]')||t.id==='modal'){ $('#modal').classList.remove('open'); return; }
  if(b=t.closest('[data-mapgo]')){ $('#modal').classList.remove('open'); st.sel=b.dataset.mapgo; st.div='all'; paintMap(); window.scrollTo({top:document.getElementById('map').offsetTop-60,behavior:'smooth'}); return; }
  if(b=t.closest('[data-trip]')){ const tr=b.closest('.trip'); tr.classList.toggle('open'); b.innerHTML = (tr.classList.contains('open')?T().hideDays+' <span>↑</span>':T().showDays+' <span>↓</span>'); return; }
  if(b=t.closest('[data-g]')){ st.gcat=+b.dataset.g; renderGallery(); return; }
  if(b=t.closest('[data-p]')){ openLb(+b.dataset.p); return; }
  if(b=t.closest('#lbTh img')){ lbIdx=+b.dataset.k; drawLb(); return; }
  if(b=t.closest('[data-v]')){ st.vcat=+b.dataset.v; renderVideos(); return; }
  if(b=t.closest('[data-vi]')){ loadVideo(+b.dataset.vi,true); return; }
  if(b=t.closest('[data-y]')){ st.dyear=b.dataset.y; renderDiary(); return; }
  if(b=t.closest('[data-d]')){ st.diary=+b.dataset.d; renderDiary(); if(innerWidth<900) window.scrollTo({top:$('#journal').getBoundingClientRect().top+scrollY-90,behavior:'smooth'}); return; }
  if(b=t.closest('[data-mf]')){ st.mfav=b.dataset.mf==='1'; renderMemories(); return; }
  if(b=t.closest('[data-fav]')){ const i=+b.dataset.fav; favs.has(i)?favs.delete(i):favs.add(i); LS('favs',[...favs]); renderMemories(); return; }
if(t.closest('#drawer a')){
  closeDrawer();
}});
/* Accessible mobile navigation */
function openDrawer(){
  $('#drawer').classList.add('open');
  $('#burger').setAttribute('aria-expanded','true');
  $('#burger').setAttribute('aria-label','Close navigation menu');
}

function closeDrawer(){
  $('#drawer').classList.remove('open');
  $('#burger').setAttribute('aria-expanded','false');
  $('#burger').setAttribute('aria-label','Open navigation menu');
}

$('#burger').onclick=()=>{
  $('#drawer').classList.contains('open')
    ? closeDrawer()
    : openDrawer();
};

$('#drawerX').onclick=closeDrawer;
$('#lbX').onclick=closeLb; $('#lbP').onclick=()=>{lbIdx=(lbIdx-1+lbList.length)%lbList.length;drawLb();}; $('#lbNx').onclick=()=>{lbIdx=(lbIdx+1)%lbList.length;drawLb();};
document.addEventListener('keydown',e=>{ if($('#lb').classList.contains('open')){ if(e.key==='Escape')closeLb(); if(e.key==='ArrowLeft')$('#lbP').click(); if(e.key==='ArrowRight')$('#lbNx').click(); } else if(e.key==='Escape'){ $('#modal').classList.remove('open'); $('#drawer').classList.remove('open'); } });
$('#pBig').onclick=playV; $('#pPlay').onclick=()=>$('#player').classList.contains('playing')?stopV():playV();
$('#pBar').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(); vPos=Math.round((e.clientX-r.left)/r.width*toSec(MDF.videos[st.vid].dur)); drawV();};
$('#diarySearch').addEventListener('input',e=>{st.dq=e.target.value; renderDiary();});
$('#cf').addEventListener('submit',e=>{e.preventDefault(); const n=$('#cfNote'); n.textContent=T().fOk; n.classList.add('ok'); e.target.reset(); toast(T().fOk); setTimeout(()=>{n.textContent=T().fNote;n.classList.remove('ok')},5000);});
$('#totop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',onScroll,{passive:true});
MDF.destinations = [];
buildMap();
mapEvents();
renderAll();
loadVisitedFromSupabase();})();
