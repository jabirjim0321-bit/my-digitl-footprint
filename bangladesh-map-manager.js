
(() => {
  'use strict';
  const ROOT_ID = 'bdMapManager';
  const BUCKET = 'mdf-bangladesh-media';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let db = null, places = [], albums = [], media = [], districts = [];
  let selectedPlaceId = '', selectedAlbumId = '';

  function setMessage(message, kind='') {
    const el = $('bdmmMessage');
    if (el) { el.textContent = message; el.className = `bdmm-message ${kind}`.trim(); }
  }
  function ownerCheck() {
    return db && window.mdfSupabase === db;
  }
  function divisionName(raw) {
    const map = {barisal:'Barishal', chittagong:'Chattogram', dhaka:'Dhaka', khulna:'Khulna', mymensingh:'Mymensingh', rajshahi:'Rajshahi', rangpur:'Rangpur', sylhet:'Sylhet'};
    return map[String(raw || '').toLowerCase()] || raw || 'Other';
  }
  function getDistricts() {
    const source = window.BD_MAP && Array.isArray(window.BD_MAP.districts) ? window.BD_MAP.districts : [];
    return source.map(d => ({name:d.n, division:divisionName(d.div)})).sort((a,b) => a.name.localeCompare(b.name));
  }
  function mount() {
    const host = $(ROOT_ID);
    if (!host) return;
    host.innerHTML = `
      <div class="bdmm-wrap">
        <p class="bdmm-help">Select a division and district, then add tourist places. New places, albums and media are saved as unpublished drafts. Only published items are intended for public display.</p>
       <div class="bdmm-toolbar">
  <div><label for="bdmmDivision">Division</label><select id="bdmmDivision"><option value="">All divisions</option></select></div>
  <div><label for="bdmmDistrict">District (64 districts)</label><select id="bdmmDistrict"><option value="">Choose district</option></select></div>
  <div class="bdmm-visited-control">
    <label>District Visit Status</label>
    <button class="btn btn-secondary" type="button" id="bdmmVisitedToggle" disabled>
      Choose a district first
    </button>
    <small id="bdmmVisitedStatus">No district selected</small>
  </div>
</div>
        <div class="bdmm-grid">
          <section class="bdmm-panel">
            <h3>Tourist places</h3>
            <form id="bdmmPlaceForm" class="bdmm-form">
              <div><label for="bdmmPlaceName">Place name *</label><input id="bdmmPlaceName" maxlength="180" required placeholder="e.g. Sajek Valley"></div>
              <div><label for="bdmmPlaceDescription">Description</label><textarea id="bdmmPlaceDescription" maxlength="5000" placeholder="Write a short description..."></textarea></div>
              <div><label for="bdmmPlaceLocation">Location / address</label><input id="bdmmPlaceLocation" maxlength="250" placeholder="Optional location details"></div>
              <button class="btn btn-primary" type="submit" id="bdmmSavePlace">Add tourist place (Draft)</button>
            </form>
            <div id="bdmmPlaceList" class="bdmm-list"><p class="empty-state">Choose a district to see places.</p></div>
          </section>
          <section class="bdmm-panel">
            <h3>Photo albums & video galleries</h3>
            <p class="bdmm-help">Choose a tourist place first. Create a new album or select an existing album to upload media.</p>
            <form id="bdmmAlbumForm" class="bdmm-form">
              <div><label for="bdmmAlbumName">New album / gallery title</label><input id="bdmmAlbumName" maxlength="180" placeholder="e.g. Winter visit 2026"></div>
              <div><label for="bdmmAlbumDescription">Album description</label><textarea id="bdmmAlbumDescription" maxlength="5000"></textarea></div>
              <div><label for="bdmmVisitDate">Visit date (optional)</label><input id="bdmmVisitDate" type="date"></div>
              <div><label for="bdmmVisitNotes">Visit notes / history</label><textarea id="bdmmVisitNotes" maxlength="5000" placeholder="Trip notes, memories or history..."></textarea></div>
              <button class="btn btn-secondary" type="submit" id="bdmmCreateAlbum">Create album (Draft)</button>
            </form>
            <div style="margin-top:12px"><label for="bdmmAlbumSelect">Or choose existing album</label><select id="bdmmAlbumSelect"><option value="">Select an album</option></select></div>
            <div id="bdmmAlbumList" class="bdmm-list"><p class="empty-state">Select a tourist place to manage albums.</p></div>
            <form id="bdmmMediaForm" class="bdmm-form" style="margin-top:14px" enctype="multipart/form-data">
              <div><label for="bdmmMediaTitle">Photo / video title *</label><input id="bdmmMediaTitle" maxlength="180" required placeholder="Media title"></div>
              <div><label for="bdmmMediaDescription">Description</label><textarea id="bdmmMediaDescription" maxlength="3000"></textarea></div>
              <div><label for="bdmmMediaFile">Choose photo or video *</label><input id="bdmmMediaFile" type="file" accept="image/*,video/*" required></div>
              <p class="bdmm-help">Maximum file size: 50 MB. Uploads start unpublished. Supported image and video formats depend on the browser and Supabase Storage settings.</p>
              <button class="btn btn-primary" type="submit" id="bdmmUploadMedia">Upload as Draft</button>
            </form>
            <div id="bdmmMediaList" class="bdmm-list"><p class="empty-state">Choose a place and album to see media.</p></div>
          </section>
        </div>
        <p id="bdmmMessage" class="bdmm-message" role="status" aria-live="polite">Waiting for owner dashboard connection…</p>
      </div>`;
    districts = getDistricts();
    const divisions = [...new Set(districts.map(d => d.division))].sort();
    const div = $('bdmmDivision');
    divisions.forEach(name => div.add(new Option(name, name)));
    const fillDistricts = () => {
      const chosenDivision = div.value;
      const select = $('bdmmDistrict');
      select.replaceChildren(new Option('Choose district', ''));
      districts.filter(d => !chosenDivision || d.division === chosenDivision)
        .forEach(d => select.add(new Option(d.name, d.name)));
      $('bdmmPlaceList').innerHTML = '<p class="empty-state">Choose a district to see places.</p>';
    };
div.addEventListener('change', () => {
  fillDistricts();
  loadDistrictVisited();
});    $('bdmmDistrict').addEventListener('change', loadPlaces);
    $('bdmmVisitedToggle').addEventListener('click', toggleDistrictVisited);
    $('bdmmDistrict').addEventListener('change', loadDistrictVisited);
    $('bdmmPlaceForm').addEventListener('submit', savePlace);
    $('bdmmAlbumForm').addEventListener('submit', createAlbum);
    $('bdmmAlbumSelect').addEventListener('change', () => {
      selectedAlbumId = $('bdmmAlbumSelect').value;
      loadMedia();
    });
    $('bdmmMediaForm').addEventListener('submit', uploadMedia);
    fillDistricts();
    setMessage('Connected to the admin dashboard. Run the SQL migration before saving data.', 'info');
  }
  async function loadPlaces() {
    const district = $('bdmmDistrict').value;
    selectedPlaceId = ''; selectedAlbumId = '';
    $('bdmmAlbumSelect').replaceChildren(new Option('Select an album', ''));
    $('bdmmMediaList').innerHTML = '<p class="empty-state">Choose a place and album to see media.</p>';
    if (!district) { $('bdmmPlaceList').innerHTML = '<p class="empty-state">Choose a district.</p>'; return; }
    const {data,error} = await db.from('mdf_tourist_places').select('*').eq('district_name',district).order('created_at',{ascending:false});
    if (error) { $('bdmmPlaceList').innerHTML = `<p class="empty-state error-text">${esc(error.message)}</p>`; setMessage(`Could not load tourist places: ${error.message}`,'error'); return; }
    places = data || [];
    renderPlaces();
  }
  function renderAlbums() {
    const list=$('bdmmAlbumList'); if(!list) return;
    list.replaceChildren();
    if(!albums.length){list.innerHTML='<p class="empty-state">No albums yet. Create one above.</p>';return;}
    albums.forEach(a=>{
      const row=document.createElement('div');row.className='bdmm-item';
      const main=document.createElement('div');main.className='bdmm-item-main';
      const title=document.createElement('strong');title.textContent=a.title;
      const meta=document.createElement('small');meta.textContent=a.visit_date?`Visit: ${a.visit_date}`:'Photo album / video gallery';
      const state=document.createElement('span');state.className=`bdmm-status ${a.is_published?'live':'draft'}`;state.textContent=a.is_published?'Published':'Draft';
      main.append(title,meta,state);
      const actions=document.createElement('div');actions.className='bdmm-actions';
      const choose=document.createElement('button');choose.type='button';choose.className='btn btn-secondary btn-small';choose.textContent='Open album';choose.addEventListener('click',()=>{ $('bdmmAlbumSelect').value=a.id; selectedAlbumId=a.id; loadMedia(); });
      const toggle=document.createElement('button');toggle.type='button';toggle.className='btn btn-secondary btn-small';toggle.textContent=a.is_published?'Unpublish':'Publish';toggle.addEventListener('click',()=>toggleStatus('mdf_tourist_albums',a.id,!a.is_published,()=>selectPlace(selectedPlaceId)));
      actions.append(choose,toggle);row.append(main,actions);list.append(row);
    });
  }
  function renderPlaces() {
    const list = $('bdmmPlaceList'); list.replaceChildren();
    if (!places.length) { list.innerHTML = '<p class="empty-state">No places in this district yet. Add the first one above.</p>'; return; }
    places.forEach(p => {
      const row = document.createElement('div'); row.className='bdmm-item';
      const main = document.createElement('div'); main.className='bdmm-item-main';
      const title = document.createElement('strong'); title.textContent=p.name;
      const meta = document.createElement('small'); meta.textContent=`${p.division_name} Division · ${p.district_name}`;
      const state = document.createElement('span'); state.className=`bdmm-status ${p.is_published?'live':'draft'}`; state.textContent=p.is_published?'Published':'Draft';
      main.append(title,meta,state);
      const actions = document.createElement('div'); actions.className='bdmm-actions';
      const select = document.createElement('button'); select.type='button'; select.className='btn btn-secondary btn-small'; select.textContent='Manage albums'; select.addEventListener('click',()=>selectPlace(p.id));
      const toggle = document.createElement('button'); toggle.type='button'; toggle.className='btn btn-secondary btn-small'; toggle.textContent=p.is_published?'Unpublish':'Publish'; toggle.addEventListener('click',()=>toggleStatus('mdf_tourist_places',p.id,!p.is_published,loadPlaces));
      actions.append(select,toggle); row.append(main,actions); list.append(row);
    });
  }
  async function savePlace(ev) {
    ev.preventDefault();
    const district=$('bdmmDistrict').value, name=$('bdmmPlaceName').value.trim();
    if (!district) { setMessage('Please choose a district first.','error'); return; }
    if (!name) return;
    const division=districts.find(d=>d.name===district)?.division || '';
    const btn=$('bdmmSavePlace'); btn.disabled=true; btn.textContent='Saving…';
    const {error}=await db.from('mdf_tourist_places').insert({name,description:$('bdmmPlaceDescription').value.trim(),location:$('bdmmPlaceLocation').value.trim(),division_name:division,district_name:district,is_published:false});
    btn.disabled=false; btn.textContent='Add tourist place (Draft)';
    if(error){setMessage(`Could not save place: ${error.message}`,'error');return;}
    $('bdmmPlaceForm').reset(); setMessage('Tourist place saved as Draft.','success'); await loadPlaces();
  }
  async function selectPlace(id) {
    selectedPlaceId=id; selectedAlbumId='';
    const {data,error}=await db.from('mdf_tourist_albums').select('*').eq('place_id',id).order('created_at',{ascending:false});
    if(error){setMessage(`Could not load albums: ${error.message}`,'error');return;}
    albums=data||[];
    renderAlbums();
    const select=$('bdmmAlbumSelect'); select.replaceChildren(new Option('Select an album',''));
    albums.forEach(a=>select.add(new Option(`${a.title}${a.is_published?' · Published':' · Draft'}`,a.id)));
    $('bdmmMediaList').innerHTML='<p class="empty-state">Select an album to view or upload media.</p>';
    setMessage('Place selected. Create an album or choose an existing album.','success');
    $('bdmmAlbumForm').scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  async function createAlbum(ev) {
    ev.preventDefault();
    if(!selectedPlaceId){setMessage('First click Manage albums on a tourist place.','error');return;}
    const title=$('bdmmAlbumName').value.trim();
    if(!title){setMessage('Enter an album title.','error');return;}
    const btn=$('bdmmCreateAlbum');btn.disabled=true;btn.textContent='Creating…';
    const {data,error}=await db.from('mdf_tourist_albums').insert({place_id:selectedPlaceId,title,description:$('bdmmAlbumDescription').value.trim(),visit_date:$('bdmmVisitDate').value || null,visit_notes:$('bdmmVisitNotes').value.trim(),is_published:false}).select('*').single();
    btn.disabled=false;btn.textContent='Create album (Draft)';
    if(error){setMessage(`Could not create album: ${error.message}`,'error');return;}
    $('bdmmAlbumForm').reset(); await selectPlace(selectedPlaceId);
    $('bdmmAlbumSelect').value=data.id; selectedAlbumId=data.id; await loadMedia();
    setMessage('Album created as Draft.','success');
  }
  async function loadMedia() {
    selectedAlbumId=$('bdmmAlbumSelect').value || selectedAlbumId;
    const list=$('bdmmMediaList');
    if(!selectedAlbumId){list.innerHTML='<p class="empty-state">Select an album to see media.</p>';return;}
    const {data,error}=await db.from('mdf_tourist_media').select('*').eq('album_id',selectedAlbumId).order('created_at',{ascending:false});
    if(error){list.innerHTML=`<p class="empty-state error-text">${esc(error.message)}</p>`;setMessage(`Could not load media: ${error.message}`,'error');return;}
    media=data||[]; list.replaceChildren();
    if(!media.length){list.innerHTML='<p class="empty-state">No media in this album yet.</p>';return;}
    for(const item of media){
      const row=document.createElement('div');row.className='bdmm-item';
      const main=document.createElement('div');main.className='bdmm-item-main';
      const title=document.createElement('strong');title.textContent=item.title;
      const meta=document.createElement('small');meta.textContent=item.media_type.toUpperCase();
      const state=document.createElement('span');state.className=`bdmm-status ${item.is_published?'live':'draft'}`;state.textContent=item.is_published?'Published':'Draft';
      main.append(title,meta,state);
      const actions=document.createElement('div');actions.className='bdmm-actions';
      const toggle=document.createElement('button');toggle.type='button';toggle.className='btn btn-secondary btn-small';toggle.textContent=item.is_published?'Unpublish':'Publish';toggle.addEventListener('click',()=>toggleStatus('mdf_tourist_media',item.id,!item.is_published,loadMedia));
      actions.append(toggle);
      if(item.media_type==='photo'){
        const cover=document.createElement('button');cover.type='button';cover.className='btn btn-secondary btn-small';cover.textContent=(albums.find(a=>a.id===selectedAlbumId)?.cover_media_id===item.id)?'Album cover ✓':'Set album cover';
        cover.addEventListener('click',async()=>{
          const {error:coverError}=await db.from('mdf_tourist_albums').update({cover_media_id:item.id,updated_at:new Date().toISOString()}).eq('id',selectedAlbumId);
          if(coverError){setMessage(`Could not set cover: ${coverError.message}`,'error');return;}
          setMessage('Album cover image updated.','success'); await loadMedia();
        });
        actions.append(cover);
      }
      row.append(main,actions);list.append(row);
    }
  }
  async function uploadMedia(ev) {
    ev.preventDefault();
    if(!selectedAlbumId){setMessage('Choose or create an album first.','error');return;}
    const file=$('bdmmMediaFile').files?.[0], title=$('bdmmMediaTitle').value.trim();
    if(!file||!title){setMessage('A title and media file are required.','error');return;}
    if(file.size>50*1024*1024){setMessage('File is larger than 50 MB.','error');return;}
    const type=file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'photo':'';
    if(!type){setMessage('Choose a valid image or video file.','error');return;}
    const btn=$('bdmmUploadMedia');btn.disabled=true;btn.textContent='Uploading…';
    const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'')||'bin';
    const path=`${selectedAlbumId}/${crypto.randomUUID()}.${ext}`;
    const upload=await db.storage.from(BUCKET).upload(path,file,{upsert:false,contentType:file.type||undefined});
    if(upload.error){btn.disabled=false;btn.textContent='Upload as Draft';setMessage(`Storage upload failed: ${upload.error.message}`,'error');return;}
    const insert=await db.from('mdf_tourist_media').insert({album_id:selectedAlbumId,title,description:$('bdmmMediaDescription').value.trim(),media_type:type,storage_path:path,mime_type:file.type||null,file_size:file.size,is_published:false}).select('id').single();
    if(insert.error){
      await db.storage.from(BUCKET).remove([path]);
      btn.disabled=false;btn.textContent='Upload as Draft';setMessage(`Media metadata could not be saved: ${insert.error.message}`,'error');return;
    }
    btn.disabled=false;btn.textContent='Upload as Draft';$('bdmmMediaForm').reset();
    setMessage('Media uploaded and saved as Draft. Publish it when ready.','success');await loadMedia();
  }
  async function toggleStatus(table,id,value,refresh) {
    const {error}=await db.from(table).update({is_published:value,updated_at:new Date().toISOString()}).eq('id',id);
    if(error){setMessage(`Status update failed: ${error.message}`,'error');return;}
    setMessage(value?'Published successfully.':'Unpublished. Public visibility is disabled.','success');
    await refresh();
  }

  async function loadDistrictVisited() {
  const district = $('bdmmDistrict').value;
  const btn = $('bdmmVisitedToggle');
  const status = $('bdmmVisitedStatus');

  btn.disabled = true;

  if (!district) {
    btn.textContent = 'Choose a district first';
    status.textContent = 'No district selected';
    return;
  }

  const { data, error } = await db
    .from('mdf_visited_districts')
    .select('district_name')
    .eq('district_name', district)
    .eq('is_visited', true)
    .maybeSingle();

  if (error) {
    setMessage('Could not load visit status: ' + error.message, 'error');
    btn.textContent = 'Status unavailable';
    status.textContent = 'Could not load status';
    return;
  }

  const isVisited = !!data;
  btn.dataset.visited = String(isVisited);
  btn.textContent = isVisited ? 'Mark as Unvisited' : 'Mark as Visited';
  status.textContent = isVisited ? 'This district is marked as visited.' : 'This district is not marked as visited.';
  btn.disabled = false;
}

async function toggleDistrictVisited() {
  const district = $('bdmmDistrict').value;
  const btn = $('bdmmVisitedToggle');

  if (!district) {
    setMessage('Please choose a district first.', 'error');
    return;
  }

  const wasVisited = btn.dataset.visited === 'true';
  btn.disabled = true;
  btn.textContent = 'Saving…';

  let result;

  if (wasVisited) {
    result = await db
      .from('mdf_visited_districts')
      .delete()
      .eq('district_name', district);
  } else {
    result = await db
      .from('mdf_visited_districts')
      .upsert({
        district_name: district,
        is_visited: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'district_name' });
  }

  if (result.error) {
    setMessage('Could not update visit status: ' + result.error.message, 'error');
    await loadDistrictVisited();
    return;
  }

  setMessage(
    wasVisited ? 'District marked as Unvisited.' : 'District marked as Visited.',
    'success'
  );

  await loadDistrictVisited();
}
  async function boot() {
    const host=$(ROOT_ID); if(!host) return;
    const start=Date.now();
    const timer=setInterval(async()=>{
      if(window.mdfSupabase && !db){
        clearInterval(timer); db=window.mdfSupabase; mount();
      } else if(Date.now()-start>30000){
        clearInterval(timer); mount(); setMessage('Dashboard connection not detected. Refresh after signing in as the approved owner.','error');
      }
    },250);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
})();
