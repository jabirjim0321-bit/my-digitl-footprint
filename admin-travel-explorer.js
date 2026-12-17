(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const config = window.MDF_SUPABASE_CONFIG || {};
  const TABLE = 'mdf_travel_destinations';
  const BUCKET = 'mdf-travel-explorer-media';
  let client, rows = [];

  const msg = (text, type='') => {
    const node = $('explorerDestinationMessage');
    if (node) { node.textContent = text; node.className = `form-message ${type}`.trim(); }
  };
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const safe = value => String(value || '');
  const reset = () => {
    $('explorerDestinationForm').reset();
    $('explorerDestinationId').value = '';
    $('explorerExistingImage').value = '';
    $('explorerExistingImagePath').value = '';
    $('explorerPublished').checked = true;
    $('explorerFormHeading').textContent = 'Add a destination';
    $('saveExplorerDestination').textContent = 'Save destination';
    $('explorerCurrentImageWrap').classList.add('hidden');
    $('explorerImageHint').textContent = 'Use a clear JPG, PNG or WebP image up to 8 MB. Leave blank while editing to keep the current image.';
    msg('');
  };
  const fillDistricts = () => {
    const select = $('explorerDistrict');
    const districts = window.MDF?.districts || {};
    Object.entries(districts).sort((a,b) => a[1][0].localeCompare(b[1][0])).forEach(([key,names]) => {
      const option = document.createElement('option');
      option.value = key; option.textContent = `${names[0]} · ${names[1]}`;
      select.append(option);
    });
  };
  const renderList = () => {
    const list = $('explorerDestinationList');
    $('explorerDestinationCount').textContent = String(rows.length);
    $('explorerDestinationHint').textContent = `${rows.length} saved destination(s). Drafts are visible only in this dashboard.`;
    list.replaceChildren();
    if (!rows.length) { list.append(el('p','empty-state','No destinations saved yet. Add the first one using the form.')); return; }
    rows.forEach(item => {
      const card = el('article','content-item');
      const top = el('div','content-item-top');
      const identity = el('div','content-item-identity');
      identity.append(el('strong','content-item-title',item.name_en));
      identity.append(el('code','content-item-key',`${item.district_key} · ${item.category}`));
      top.append(identity, el('span',item.is_published?'pill pill-published':'pill',item.is_published?'Published':'Draft'));
      const desc = el('p','content-item-body',item.description_en || 'No description');
      const actions = el('div','content-item-actions');
      const edit = el('button','btn btn-secondary btn-small','Edit');
      edit.type='button'; edit.addEventListener('click',()=>editItem(item));
      const toggle = el('button','btn btn-secondary btn-small',item.is_published?'Unpublish':'Publish');
      toggle.type='button'; toggle.addEventListener('click',()=>togglePublish(item,toggle));
      const del = el('button','btn btn-danger btn-small','Delete');
      del.type='button'; del.addEventListener('click',()=>deleteItem(item,del));
      actions.append(edit,toggle,del);
      card.append(top,desc,actions);
      if (item.image_url) {
        const image = el('img','explorer-admin-thumb');
        image.src=item.image_url; image.alt=item.name_en;
        card.insertBefore(image,desc);
      }
      list.append(card);
    });
  };
  const load = async () => {
    $('explorerDestinationList').replaceChildren(el('p','empty-state','Loading destinations…'));
    const {data,error}=await client.from(TABLE).select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:true});
    if(error) {
      $('explorerDestinationList').replaceChildren(el('p','empty-state error-text',`Could not load destinations: ${error.message}. Run the Travel Explorer SQL setup first.`));
      $('explorerDestinationHint').textContent='Database setup is required.';
      return;
    }
    rows=data||[]; renderList();
  };
  const editItem = item => {
    $('explorerDestinationId').value=item.id;
    $('explorerExistingImage').value=item.image_url||'';
    $('explorerExistingImagePath').value=item.image_path||'';
    $('explorerName').value=item.name_en||'';
    $('explorerNameBn').value=item.name_bn||'';
    $('explorerDistrict').value=item.district_key||'';
    $('explorerCategory').value=String(item.category||8);
    $('explorerDescription').value=item.description_en||'';
    $('explorerDescriptionBn').value=item.description_bn||'';
    $('explorerBest').value=item.best_time||'';
    $('explorerStay').value=item.ideal_stay||'';
    $('explorerReach').value=item.how_to_reach||'';
    $('explorerPublished').checked=!!item.is_published;
    $('explorerFormHeading').textContent='Edit destination';
    $('saveExplorerDestination').textContent='Update destination';
    if(item.image_url) {
      $('explorerCurrentImage').src=item.image_url;
      $('explorerCurrentImageWrap').classList.remove('hidden');
      $('explorerImageHint').textContent='Current image shown below. Choose a new image only if you want to replace it.';
    } else $('explorerCurrentImageWrap').classList.add('hidden');
    msg(`Editing “${item.name_en}”.`,'info');
    $('travel-explorer-manager').scrollIntoView({behavior:'smooth',block:'start'});
  };
  const togglePublish = async (item,button) => {
    button.disabled=true;
    const {error}=await client.from(TABLE).update({is_published:!item.is_published,updated_at:new Date().toISOString()}).eq('id',item.id);
    if(error) { alert('Could not update publication status: '+error.message); button.disabled=false; return; }
    await load();
  };
  const deleteItem = async (item,button) => {
    if(!confirm(`Delete “${item.name_en}”? This cannot be undone.`)) return;
    button.disabled=true;
    const {error}=await client.from(TABLE).delete().eq('id',item.id);
    if(error) { alert('Could not delete destination: '+error.message); button.disabled=false; return; }
    if(item.image_path) await client.storage.from(BUCKET).remove([item.image_path]);
    if($('explorerDestinationId').value===item.id) reset();
    await load();
  };
  const save = async event => {
    event.preventDefault();
    const button=$('saveExplorerDestination'); button.disabled=true; button.textContent='Saving…'; msg('Saving destination…');
    try {
      const id=$('explorerDestinationId').value;
      const file=$('explorerImage').files[0];
      if(file && (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size>8*1024*1024)) throw new Error('Choose a JPG, PNG or WebP image up to 8 MB.');
      let imageUrl=$('explorerExistingImage').value;
      let imagePath=$('explorerExistingImagePath').value;
      if(file) {
        const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
        const path=`destinations/${crypto.randomUUID()}.${ext}`;
        const {error:uploadError}=await client.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
        if(uploadError) throw uploadError;
        const {data}=client.storage.from(BUCKET).getPublicUrl(path);
        imageUrl=data.publicUrl; imagePath=path;
      }
      const payload={
        name_en:$('explorerName').value.trim(), name_bn:$('explorerNameBn').value.trim(),
        district_key:$('explorerDistrict').value, category:Number($('explorerCategory').value),
        description_en:$('explorerDescription').value.trim(), description_bn:$('explorerDescriptionBn').value.trim(),
        best_time:$('explorerBest').value.trim(), ideal_stay:$('explorerStay').value.trim(),
        how_to_reach:$('explorerReach').value.trim(), image_url:imageUrl, image_path:imagePath,
        is_published:$('explorerPublished').checked, updated_at:new Date().toISOString()
      };
      if(!payload.name_en || !payload.district_key || !payload.description_en) throw new Error('Please fill in the required fields.');
      if(id) {
        const {error}=await client.from(TABLE).update(payload).eq('id',id);
        if(error) throw error;
      } else {
        payload.sort_order=rows.length ? Math.max(...rows.map(x=>x.sort_order||0))+1 : 0;
        const {error}=await client.from(TABLE).insert(payload);
        if(error) throw error;
      }
      const oldPath=$('explorerExistingImagePath').value;
      if(file && oldPath && oldPath!==imagePath) await client.storage.from(BUCKET).remove([oldPath]);
      reset(); msg('Destination saved successfully.','success'); await load();
    } catch(error) { msg(`Could not save: ${error.message||error}`,'error'); }
    finally { button.disabled=false; button.textContent=$('explorerDestinationId').value?'Update destination':'Save destination'; }
  };
  async function init() {
    if(!window.supabase?.createClient || !config.url || !config.anonKey) return;
    client=window.supabase.createClient(config.url,config.anonKey);
    const {data:{session}}=await client.auth.getSession();
    if(!session) return;
    fillDistricts();
    $('explorerDestinationForm').addEventListener('submit',save);
    $('resetExplorerDestination').addEventListener('click',reset);
    $('refreshExplorerDestinations').addEventListener('click',load);
    await load();
  }
  const waitForDashboard=()=>{
    const dashboard=$('dashboard');
    if(!dashboard) return;
    if(!dashboard.classList.contains('hidden')) init().catch(e=>msg('Initialization failed: '+e.message,'error'));
    else setTimeout(waitForDashboard,400);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',waitForDashboard,{once:true});
  else waitForDashboard();
})();