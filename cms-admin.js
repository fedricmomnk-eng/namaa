(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  let ready = false;

  const style = document.createElement('style');
  style.textContent = `
    .cms-panel{display:none}.cms-panel.active{display:block}
    .cms-toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}
    .cms-list{display:grid;gap:12px;margin-top:18px}
    .cms-item{background:#fff;border:1px solid #e5eaf0;border-radius:14px;padding:16px;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap}
    .cms-item-main{display:flex;gap:12px;align-items:center;min-width:0}
    .cms-thumb{width:76px;height:60px;object-fit:cover;border-radius:9px;background:#edf2f7}
    .cms-item h3{font-size:1rem;color:#0A2540;margin-bottom:3px}
    .cms-muted{color:#64748b;font-size:.84rem}
    .cms-actions{display:flex;gap:8px;flex-wrap:wrap}
    .cms-form{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .cms-form .full{grid-column:1/-1}
    .cms-form label{display:grid;gap:6px;font-size:.88rem;font-weight:700;color:#0A2540}
    .cms-form input,.cms-form textarea,.cms-form select{width:100%;padding:11px 13px;border:1px solid #dbe3ec;border-radius:9px;font:inherit;background:#fff;color:#1a2b3c}
    .cms-form textarea{min-height:100px;resize:vertical}
    .cms-check{display:flex!important;align-items:center;gap:8px}
    .cms-check input{width:auto}
    .cms-empty{padding:22px;text-align:center;color:#64748b;background:#fff;border:1px dashed #cbd5e1;border-radius:12px}
    .cms-status{font-size:.75rem;padding:3px 9px;border-radius:20px;background:#e8f7f4;color:#087f70}
    .cms-status.draft{background:#fff4df;color:#986300}
    @media(max-width:650px){.cms-form{grid-template-columns:1fr}.cms-form .full{grid-column:auto}.cms-item{align-items:flex-start}}
  `;
  document.head.appendChild(style);

  function toast(message, type='success') {
    const el=$('#toast');
    if(!el) return alert(message);
    el.textContent=message;el.className='toast show '+type;
    setTimeout(()=>el.classList.remove('show'),3200);
  }
  function field(label,id,type='text',value='',full=false,placeholder='') {
    const wrap=document.createElement('label');
    if(full) wrap.className='full';
    const caption=document.createElement('span');caption.textContent=label;wrap.append(caption);
    const input= type==='textarea' ? document.createElement('textarea') : document.createElement('input');
    if(type!=='textarea') input.type=type;
    input.id=id;input.value=value||'';input.placeholder=placeholder;
    wrap.append(input);return wrap;
  }
  function button(text, cls, action) {
    const b=document.createElement('button');b.type='button';b.className='btn '+cls;b.textContent=text;b.addEventListener('click',action);return b;
  }
  function itemCard(title, subtitle, status, actions, image='') {
    const card=document.createElement('article');card.className='cms-item';
    const main=document.createElement('div');main.className='cms-item-main';
    if(image){const img=document.createElement('img');img.className='cms-thumb';img.src=image;img.alt='';main.append(img);}
    const info=document.createElement('div');const h=document.createElement('h3');h.textContent=title;
    const p=document.createElement('p');p.className='cms-muted';p.textContent=subtitle||'';
    const badge=document.createElement('span');badge.className='cms-status '+(status==='draft'?'draft':'');badge.textContent=status==='published'?'منشور':'مسودة';
    info.append(h,p,badge);main.append(info);
    const tools=document.createElement('div');tools.className='cms-actions';actions.forEach(a=>tools.append(a));
    card.append(main,tools);return card;
  }
  function panelMarkup(id,title,desc,formId,listId) {
    const panel=document.createElement('section');panel.className='cms-panel';panel.id='cms-panel-'+id;
    const card=document.createElement('div');card.className='card';
    const h=document.createElement('h2');h.textContent=title;card.append(h);
    const p=document.createElement('p');p.className='cms-muted';p.style.marginBottom='18px';p.textContent=desc;card.append(p);
    const form=document.createElement('form');form.id=formId;form.className='cms-form';card.append(form);
    const list=document.createElement('div');list.id=listId;list.className='cms-list';card.append(list);
    panel.append(card);return panel;
  }
  function initPanels() {
    const nav=$('.sidebar-nav'), main=$('.main-content');
    if(!nav||!main)return;
    const configs=[
      ['projects','المشاريع','إضافة وتعديل ونشر وحذف مشاريع معرض الأعمال.','cmsProjectForm','cmsProjectsList'],
      ['pages','الصفحات','إنشاء صفحات مستقلة وإدارتها ونشرها.','cmsPageForm','cmsPagesList'],
      ['sections','ترتيب الأقسام','التحكم في ظهور أقسام الصفحة الرئيسية وترتيبها.','cmsSectionsForm','cmsSectionsList'],
      ['packages','إدارة الباقات','إضافة وتعديل وحذف الباقات التي تظهر في الموقع.','cmsPackagesForm','cmsPackagesList'],
      ['buttons','إدارة الأزرار','إضافة وتعديل وحذف الأزرار الجديدة التي تنشئها من لوحة الإدارة.','cmsButtonsForm','cmsButtonsList'],
      ['existing-buttons','أزرار المنصة','إدارة الأزرار الموجودة أصلًا في الموقع: تعديل النص والرابط والمظهر أو إخفاؤها وحذفها.','cmsExistingButtonsForm','cmsExistingButtonsList'],
      ['media','مكتبة الوسائط','رفع الصور إلى مكتبة نماء واستخدام روابطها في المشاريع.','cmsMediaForm','cmsMediaList']
    ];
    configs.forEach(([id,label,desc,formId,listId])=>{
      const li=document.createElement('li'),a=document.createElement('a');
      a.href='#';a.className='nav-item';a.dataset.panel='cms-'+id;a.textContent=label;
      a.addEventListener('click',e=>{e.preventDefault();showPanel('cms-'+id,label);});
      li.append(a);nav.append(li);
      main.append(panelMarkup(id,label,desc,formId,listId));
    });
  }
  function showPanel(id,label) {
    $$('.sidebar-nav .nav-item').forEach(x=>x.classList.toggle('active',x.dataset.panel===id));
    $$('.main-content .panel, .main-content .cms-panel').forEach(x=>x.classList.remove('active'));
    const cmsId=id.replace(/^cms-/, '');
    const old=$('#panel-'+id), fresh=$('#cms-panel-'+cmsId);
    if(old)old.classList.add('active');if(fresh)fresh.classList.add('active');
    $('#panelTitle').textContent=label;
    $('#sidebar')?.classList.remove('open');$('#overlay')?.classList.remove('open');
    if(id==='cms-projects')loadProjects();
    if(id==='cms-pages')loadPages();
    if(id==='cms-sections'){buildSectionForm();loadSections();}
    if(id==='cms-packages'){buildPackageForm();loadPackages();}
    if(id==='cms-buttons'){buildButtonForm();loadButtons();}
    if(id==='cms-existing-buttons'){buildExistingButtonForm();loadExistingButtons();}
    if(id==='cms-media')loadMedia();
  }
  function addInput(form,label,id,type='text',value='',full=false,placeholder='') {form.append(field(label,id,type,value,full,placeholder));}
  function addActions(form,saveLabel='حفظ') {
    const row=document.createElement('div');row.className='full cms-toolbar';
    const save=document.createElement('button');save.type='submit';save.className='btn btn-primary';save.textContent=saveLabel;
    const reset=button('تفريغ النموذج','btn-outline',()=>form.reset());
    row.append(save,reset);form.append(row);
  }
  let editingProject=null, editingPage=null;

  async function loadProjects() {
    const host=$('#cmsProjectsList');host.replaceChildren();
    const {data,error}=await namaaSupabase.from('projects').select('*').order('sort_order').order('created_at',{ascending:false});
    if(error){host.textContent='خطأ تحميل المشاريع: '+error.message;return;}
    if(!data.length){host.innerHTML='<div class="cms-empty">لا توجد مشاريع بعد. أضف أول مشروع من النموذج.</div>';return;}
    data.forEach(row=>host.append(itemCard(row.title,row.category+' · /'+row.slug,row.status,[
      button('تعديل','btn-outline',()=>fillProject(row)),
      button('حذف','btn-danger',()=>deleteProject(row))
    ],row.image_url)));
  }
  function buildProjectForm() {
    const form=$('#cmsProjectForm');form.replaceChildren();editingProject=null;
    addInput(form,'اسم المشروع','pTitle');addInput(form,'الرابط المختصر (slug)','pSlug');
    addInput(form,'التصنيف','pCategory');addInput(form,'رابط المشروع','pUrl','url');
    addInput(form,'رابط الصورة','pImage','url','',true,'الصق رابط الصورة من مكتبة الوسائط');
    addInput(form,'وصف المشروع','pDescription','textarea','',true);
    const status=document.createElement('label');status.innerHTML='<span>حالة المشروع</span><select id="pStatus"><option value="draft">مسودة</option><option value="published">منشور</option></select><small class="cms-muted">المشروع بحالة «مسودة» لن يظهر في معرض الأعمال. اختر «منشور» ليظهر للزوار.</small>';form.append(status);
    addInput(form,'ترتيب العرض','pOrder','number','0');
    const featured=document.createElement('label');featured.className='cms-check';featured.innerHTML='<input id="pFeatured" type="checkbox"> مشروع مميز';form.append(featured);
    addActions(form,'حفظ المشروع');
  }
  function fillProject(row) {
    editingProject=row.id;
    $('#pTitle').value=row.title;$('#pSlug').value=row.slug;$('#pCategory').value=row.category||'';
    $('#pUrl').value=row.project_url||'';$('#pImage').value=row.image_url||'';
    $('#pDescription').value=row.description||'';$('#pStatus').value=row.status;
    $('#pOrder').value=row.sort_order||0;$('#pFeatured').checked=!!row.featured;
    $('#pTitle').scrollIntoView({behavior:'smooth',block:'center'});
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsProjectForm')return;
    e.preventDefault();
    const record={title:$('#pTitle').value.trim(),slug:$('#pSlug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g,'-'),
      category:$('#pCategory').value.trim(),project_url:$('#pUrl').value.trim(),image_url:$('#pImage').value.trim(),
      description:$('#pDescription').value.trim(),status:$('#pStatus').value,sort_order:Number($('#pOrder').value)||0,
      featured:$('#pFeatured').checked,updated_at:new Date().toISOString()};
    if(!record.title||!record.slug){toast('اسم المشروع والرابط المختصر مطلوبان','error');return;}
    const q=editingProject?namaaSupabase.from('projects').update(record).eq('id',editingProject):namaaSupabase.from('projects').insert(record);
    const {error}=await q;if(error){toast('تعذر حفظ المشروع: '+error.message,'error');return;}
    toast('تم حفظ المشروع');buildProjectForm();loadProjects();
  });
  async function deleteProject(row) {
    if(!confirm('حذف المشروع «'+row.title+'» نهائيًا؟'))return;
    const {error}=await namaaSupabase.from('projects').delete().eq('id',row.id);
    if(error){toast('تعذر الحذف: '+error.message,'error');return;}toast('تم حذف المشروع');loadProjects();
  }

  function buildPageForm() {
    const form=$('#cmsPageForm');form.replaceChildren();editingPage=null;
    addInput(form,'عنوان الصفحة','pgTitle');addInput(form,'الرابط المختصر (slug)','pgSlug');
    addInput(form,'وصف الصفحة','pgDescription','textarea','',true);
    addInput(form,'محتوى الصفحة','pgBody','textarea','',true,'اكتب محتوى الصفحة هنا. يدعم الفقرات النصية.');
    addInput(form,'عنوان SEO','pgSeoTitle');addInput(form,'وصف SEO','pgSeoDescription','textarea','',true);
    const status=document.createElement('label');status.innerHTML='<span>حالة الصفحة</span><select id="pgStatus"><option value="draft">مسودة</option><option value="published">منشورة</option></select>';form.append(status);
    addActions(form,'حفظ الصفحة');
  }
  async function loadPages() {
    const host=$('#cmsPagesList');host.replaceChildren();
    const {data,error}=await namaaSupabase.from('cms_pages').select('*').order('created_at',{ascending:false});
    if(error){host.textContent='خطأ تحميل الصفحات: '+error.message;return;}
    if(!data.length){host.innerHTML='<div class="cms-empty">لا توجد صفحات مضافة بعد.</div>';return;}
    data.forEach(row=>host.append(itemCard(row.title,'/'+row.slug,row.status,[
      button('معاينة','btn-outline',()=>window.open('page.html?slug='+encodeURIComponent(row.slug),'_blank','noopener')),
      button('تعديل','btn-outline',()=>fillPage(row)),
      button('حذف','btn-danger',()=>deletePage(row))
    ])));
  }
  function fillPage(row) {
    editingPage=row.id;$('#pgTitle').value=row.title;$('#pgSlug').value=row.slug;
    $('#pgDescription').value=row.description||'';$('#pgBody').value=row.body||'';
    $('#pgSeoTitle').value=row.seo_title||'';$('#pgSeoDescription').value=row.seo_description||'';
    $('#pgStatus').value=row.status;$('#pgTitle').scrollIntoView({behavior:'smooth',block:'center'});
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsPageForm')return;
    e.preventDefault();
    const record={title:$('#pgTitle').value.trim(),slug:$('#pgSlug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g,'-'),
      description:$('#pgDescription').value.trim(),body:$('#pgBody').value.trim(),seo_title:$('#pgSeoTitle').value.trim(),
      seo_description:$('#pgSeoDescription').value.trim(),status:$('#pgStatus').value,updated_at:new Date().toISOString()};
    if(!record.title||!record.slug){toast('عنوان الصفحة والرابط المختصر مطلوبان','error');return;}
    const q=editingPage?namaaSupabase.from('cms_pages').update(record).eq('id',editingPage):namaaSupabase.from('cms_pages').insert(record);
    const {error}=await q;if(error){toast('تعذر حفظ الصفحة: '+error.message,'error');return;}
    toast('تم حفظ الصفحة');buildPageForm();loadPages();
  });
  async function deletePage(row) {
    if(!confirm('حذف الصفحة «'+row.title+'» نهائيًا؟'))return;
    const {error}=await namaaSupabase.from('cms_pages').delete().eq('id',row.id);
    if(error){toast('تعذر الحذف: '+error.message,'error');return;}toast('تم حذف الصفحة');loadPages();
  }

  let editingSection=null;
  function buildSectionForm(){
    const form=$('#cmsSectionsForm');form.replaceChildren();editingSection=null;
    const heading=document.createElement('h3');heading.className='full';heading.textContent='إضافة قسم جديد للموقع';form.append(heading);
    addInput(form,'اسم القسم','secLabel');
    addInput(form,'عنوان القسم','secTitle');
    addInput(form,'وصف القسم','secDescription','textarea','',true);
    addInput(form,'المحتوى الإضافي (اختياري)','secBody','textarea','',true,'اكتب نصًا يظهر داخل القسم');
    addInput(form,'ترتيب العرض','secOrder','number','8');
    const visible=document.createElement('label');visible.className='cms-check full';visible.innerHTML='<input id="secVisible" type="checkbox" checked> نشر القسم على الموقع';form.append(visible);
    addActions(form,'إضافة القسم');
  }
  function editSection(row){
    if(!row.is_custom){toast('الأقسام الأساسية يمكن ترتيبها وإظهارها وإخفاؤها فقط.','error');return;}
    editingSection=row.section_key;
    $('#secLabel').value=row.label||'';
    $('#secTitle').value=row.content?.title||row.label||'';
    $('#secDescription').value=row.content?.description||'';
    $('#secBody').value=row.content?.body||'';
    $('#secOrder').value=String(row.sort_order||1);
    $('#secVisible').checked=!!row.is_visible;
    $('#secLabel').scrollIntoView({behavior:'smooth',block:'center'});
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsSectionsForm')return;
    e.preventDefault();
    const label=$('#secLabel').value.trim(),title=$('#secTitle').value.trim();
    const order=Number($('#secOrder').value);
    if(!label||!title){toast('اسم القسم وعنوانه مطلوبان','error');return;}
    if(!Number.isInteger(order)||order<1||order>99){toast('الترتيب يجب أن يكون من 1 إلى 99','error');return;}
    const payload={label,sort_order:order,is_visible:$('#secVisible').checked,is_custom:true,
      content:{title,description:$('#secDescription').value.trim(),body:$('#secBody').value.trim()},
      updated_at:new Date().toISOString()};
    let query;
    if(editingSection) query=namaaSupabase.from('site_sections').update(payload).eq('section_key',editingSection);
    else {
      const key='custom-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36));
      query=namaaSupabase.from('site_sections').insert({...payload,section_key:key});
    }
    const {error}=await query;
    if(error){toast('تعذر حفظ القسم: '+error.message,'error');return;}
    toast(editingSection?'تم تحديث القسم':'تمت إضافة القسم');
    buildSectionForm();await loadSections();
  });
  async function deleteSection(row){
    if(!confirm('حذف القسم «'+row.label+'» من الموقع نهائيًا؟'))return;
    const {error}=await namaaSupabase.from('site_sections').delete().eq('section_key',row.section_key);
    if(error){toast('تعذر حذف القسم: '+error.message,'error');return;}
    toast('تم حذف القسم');await loadSections();
  }
  async function loadSections() {
    const host=$('#cmsSectionsList');host.replaceChildren();
    const {data,error}=await namaaSupabase.from('site_sections').select('*').order('sort_order').order('section_key');
    if(error){host.textContent='خطأ تحميل الأقسام: '+error.message;return;}
    if(!data?.length){host.innerHTML='<div class="cms-empty">لا توجد أقسام مسجلة. أضف قسمًا جديدًا من النموذج.</div>';return;}
    const hint=document.createElement('p');hint.className='cms-muted';
    hint.textContent='يمكنك تعديل الأقسام المضافة أو حذفها. الأقسام الأساسية تدعم الترتيب والإظهار والإخفاء.';
    host.append(hint);
    data.forEach(row=>{
      const card=document.createElement('div');card.className='cms-item';
      const info=document.createElement('div');info.className='cms-item-main';
      const title=document.createElement('strong');title.textContent=row.label+' ('+row.section_key+')';
      const meta=document.createElement('span');meta.className='cms-muted';meta.textContent=row.is_custom?'قسم مخصص':'قسم أساسي';
      info.append(title,meta);
      const order=document.createElement('input');order.type='number';order.min='1';order.max='99';order.step='1';order.value=String(row.sort_order||1);
      order.setAttribute('aria-label','ترتيب قسم '+row.label);
      order.style.cssText='width:88px;min-height:42px;padding:8px;border:1px solid #cbd5e1;border-radius:9px;text-align:center;direction:ltr';
      const visible=document.createElement('input');visible.type='checkbox';visible.checked=!!row.is_visible;
      const toggle=document.createElement('label');toggle.className='cms-check';toggle.append(visible,document.createTextNode('ظاهر'));
      const actions=document.createElement('div');actions.className='cms-actions';
      actions.append(order,toggle,button('حفظ الترتيب','btn-primary',async()=>{
        const n=Number(order.value);if(!Number.isInteger(n)||n<1||n>99){toast('اكتب رقمًا من 1 إلى 99','error');return;}
        const {error}=await namaaSupabase.from('site_sections').update({sort_order:n,is_visible:visible.checked,updated_at:new Date().toISOString()}).eq('section_key',row.section_key);
        if(error){toast('تعذر الحفظ: '+error.message,'error');return;}toast('تم حفظ '+row.label);await loadSections();
      }));
      if(row.is_custom)actions.append(button('تعديل','btn-outline',()=>editSection(row)));
      actions.append(button('حذف','btn-danger',()=>deleteSection(row)));
      card.append(info,actions);host.append(card);
    });
  }

  let editingPackage=null;
  async function readSiteContent(){
    const {data,error}=await namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
    if(error)throw error;
    return data?.content||{};
  }
  function legacyPackages(content){
    return [
      {id:'legacy-1',name:content.pkg1Name||DEFAULT_CONTENT.pkg1Name,price:content.pkg1Price||DEFAULT_CONTENT.pkg1Price,description:content.pkg1Desc||DEFAULT_CONTENT.pkg1Desc,features:(content.pkg1Features||DEFAULT_CONTENT.pkg1Features).split('|'),sort_order:1,featured:false,visible:true},
      {id:'legacy-2',name:content.pkg2Name||DEFAULT_CONTENT.pkg2Name,price:content.pkg2Price||DEFAULT_CONTENT.pkg2Price,description:content.pkg2Desc||DEFAULT_CONTENT.pkg2Desc,features:(content.pkg2Features||DEFAULT_CONTENT.pkg2Features).split('|'),sort_order:2,featured:true,visible:true},
      {id:'legacy-3',name:content.pkg3Name||DEFAULT_CONTENT.pkg3Name,price:content.pkg3Price||DEFAULT_CONTENT.pkg3Price,description:content.pkg3Desc||DEFAULT_CONTENT.pkg3Desc,features:(content.pkg3Features||DEFAULT_CONTENT.pkg3Features).split('|'),sort_order:3,featured:false,visible:true}
    ];
  }
  function buildPackageForm(){
    const form=$('#cmsPackagesForm');form.replaceChildren();editingPackage=null;
    const h=document.createElement('h3');h.className='full';h.textContent='إضافة باقة جديدة';form.append(h);
    addInput(form,'اسم الباقة','pkgName');
    addInput(form,'السعر بالريال','pkgPrice','number');
    addInput(form,'الوصف','pkgDescription','textarea','',true);
    addInput(form,'المميزات (كل ميزة في سطر)','pkgFeatures','textarea','',true,'ميزة أولى\nميزة ثانية');
    addInput(form,'ترتيب العرض','pkgOrder','number','1');
    const featured=document.createElement('label');featured.className='cms-check';featured.innerHTML='<input id="pkgFeatured" type="checkbox"> باقة مميزة (الأكثر طلبًا)';form.append(featured);
    const visible=document.createElement('label');visible.className='cms-check';visible.innerHTML='<input id="pkgVisible" type="checkbox" checked> إظهار الباقة على الموقع';form.append(visible);
    addActions(form,'إضافة الباقة');
  }
  function editPackage(row){
    editingPackage=row.id;
    $('#pkgName').value=row.name||'';$('#pkgPrice').value=row.price||'';
    $('#pkgDescription').value=row.description||'';
    $('#pkgFeatures').value=(row.features||[]).join('\n');
    $('#pkgOrder').value=String(row.sort_order||1);
    $('#pkgFeatured').checked=!!row.featured;$('#pkgVisible').checked=row.visible!==false;
    $('#pkgName').scrollIntoView({behavior:'smooth',block:'center'});
    const heading=$('#cmsPackagesForm h3');if(heading)heading.textContent='تعديل الباقة';
    const submit=$('#cmsPackagesForm button[type="submit"]');if(submit)submit.textContent='حفظ التعديلات';
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsPackagesForm')return;
    e.preventDefault();
    const name=$('#pkgName').value.trim(),price=$('#pkgPrice').value.trim();
    const sort_order=Number($('#pkgOrder').value);
    const features=$('#pkgFeatures').value.split('\n').map(x=>x.trim()).filter(Boolean);
    if(!name||!price||!Number.isFinite(Number(price))||Number(price)<0){toast('اكتب اسمًا وسعرًا صحيحًا للباقة','error');return;}
    if(!Number.isInteger(sort_order)||sort_order<1||sort_order>99){toast('الترتيب يجب أن يكون من 1 إلى 99','error');return;}
    if(!features.length){toast('أضف ميزة واحدة على الأقل','error');return;}
    try{
      const content=await readSiteContent(),packages=Array.isArray(content.packages)?content.packages:legacyPackages(content);
      const record={id:editingPackage||('pkg-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36))),
        name,price,description:$('#pkgDescription').value.trim(),features,sort_order,
        featured:$('#pkgFeatured').checked,visible:$('#pkgVisible').checked};
      const next=editingPackage?packages.map(x=>x.id===editingPackage?record:x):[...packages,record];
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,packages:next},updated_at:new Date().toISOString()});
      if(error)throw error;
      toast(editingPackage?'تم تحديث الباقة':'تمت إضافة الباقة');
      buildPackageForm();await loadPackages();
    }catch(error){toast('تعذر حفظ الباقة: '+error.message,'error');}
  });
  async function loadPackages(){
    const host=$('#cmsPackagesList');host.replaceChildren();
    try{
      const content=await readSiteContent();
      const legacy=!Array.isArray(content.packages);
      const rows=legacy?legacyPackages(content):content.packages;
      if(legacy)rows.forEach(row=>row.legacy=true);
      rows.sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
      if(!rows.length){host.innerHTML='<div class="cms-empty">لا توجد باقات. أضف أول باقة من النموذج.</div>';return;}
      rows.forEach(row=>{
        const actions=[button('تعديل','btn-outline',()=>editPackage(row))];
        actions.push(button('حذف','btn-danger',()=>deletePackage(row)));
        const card=itemCard(row.name,(row.price||'0')+' ر.س · '+(row.features||[]).length+' مميزات',row.visible===false?'draft':'published',actions);
        if(row.legacy){const note=document.createElement('p');note.className='cms-muted';note.textContent='باقة قديمة — عند أول تعديل أو حذف سيتم تحويل الباقات الحالية إلى نظام الإدارة الجديد.';card.append(note);}
        host.append(card);
      });
    }catch(error){host.textContent='تعذر تحميل الباقات: '+error.message;}
  }
  async function deletePackage(row){
    if(!confirm('حذف الباقة «'+row.name+'» من الموقع نهائيًا؟'))return;
    try{
      const content=await readSiteContent();
      const packages=Array.isArray(content.packages)?content.packages:legacyPackages(content);
      const next=packages.filter(x=>x.id!==row.id);
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,packages:next},updated_at:new Date().toISOString()});
      if(error)throw error;toast('تم حذف الباقة');await loadPackages();
    }catch(error){toast('تعذر حذف الباقة: '+error.message,'error');}
  }


  // Button manager: custom buttons are stored in the admin-protected site_content JSON.
  let editingButton=null;
  async function readButtonContent(){
    const {data,error}=await namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
    if(error)throw error;
    return data?.content||{};
  }
  function buildButtonForm(){
    const form=$('#cmsButtonsForm');if(!form)return;
    form.replaceChildren();editingButton=null;
    const heading=document.createElement('h3');heading.className='full';heading.textContent='إضافة زر جديد';form.append(heading);
    addInput(form,'نص الزر','btnLabel');
    addInput(form,'الرابط أو الوجهة','btnHref','text','',false,'مثال: #contact أو https://example.com أو tel:+966...');
    const place=document.createElement('label');place.innerHTML='<span>مكان ظهور الزر</span><select id="btnPlacement"><option value="header">شريط التنقل العلوي</option><option value="hero">قسم البداية (Hero)</option><option value="cta">قسم الدعوة للعمل</option><option value="footer">تذييل الموقع</option></select>';form.append(place);
    const style=document.createElement('label');style.innerHTML='<span>شكل الزر</span><select id="btnStyle"><option value="primary">أساسي</option><option value="outline">إطار</option><option value="mint">مميز</option></select>';form.append(style);
    const visible=document.createElement('label');visible.className='cms-check';visible.innerHTML='<input id="btnVisible" type="checkbox" checked> إظهار الزر على الموقع';form.append(visible);
    addInput(form,'ترتيب العرض','btnOrder','number','1');
    addActions(form,'إضافة الزر');
  }
  function editManagedButton(row){
    editingButton=row.id;
    $('#btnLabel').value=row.label||'';$('#btnHref').value=row.href||'';
    $('#btnPlacement').value=row.placement||'header';$('#btnStyle').value=row.style||'primary';
    $('#btnVisible').checked=row.visible!==false;$('#btnOrder').value=String(row.sort_order||1);
    const heading=$('#cmsButtonsForm h3');if(heading)heading.textContent='تعديل الزر';
    const submit=$('#cmsButtonsForm button[type="submit"]');if(submit)submit.textContent='حفظ التعديلات';
    $('#btnLabel').scrollIntoView({behavior:'smooth',block:'center'});
  }
  async function loadButtons(){
    const host=$('#cmsButtonsList');if(!host)return;host.replaceChildren();
    try{
      const content=await readButtonContent(),rows=Array.isArray(content.buttons)?content.buttons:[];
      if(!rows.length){host.innerHTML='<div class="cms-empty">لا توجد أزرار مضافة. استخدم النموذج لإضافة أول زر.</div>';return;}
      rows.sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
      const places={header:'شريط التنقل',hero:'قسم البداية',cta:'الدعوة للعمل',footer:'التذييل'};
      rows.forEach(row=>{
        const actions=[
          button('تعديل','btn-outline',()=>editManagedButton(row)),
          button(row.visible===false?'إظهار':'إخفاء','btn-outline',()=>toggleManagedButton(row)),
          button('حذف','btn-danger',()=>deleteManagedButton(row))
        ];
        host.append(itemCard(row.label||'زر بدون اسم',(places[row.placement]||row.placement)+' · '+(row.href||''),row.visible===false?'draft':'published',actions));
      });
    }catch(error){host.textContent='تعذر تحميل الأزرار: '+error.message;}
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsButtonsForm')return;
    e.preventDefault();
    const label=$('#btnLabel').value.trim(),href=$('#btnHref').value.trim(),sort_order=Number($('#btnOrder').value);
    if(!label||!href){toast('نص الزر والرابط مطلوبان','error');return;}
    if(!Number.isInteger(sort_order)||sort_order<1||sort_order>99){toast('الترتيب يجب أن يكون من 1 إلى 99','error');return;}
    if(/^(javascript|data|vbscript):/i.test(href)){toast('نوع الرابط غير مسموح','error');return;}
    try{
      const content=await readButtonContent(),rows=Array.isArray(content.buttons)?content.buttons:[];
      const record={id:editingButton||('btn-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36))),
        label,href,placement:$('#btnPlacement').value,style:$('#btnStyle').value,
        visible:$('#btnVisible').checked,sort_order};
      const next=editingButton?rows.map(x=>x.id===editingButton?record:x):[...rows,record];
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,buttons:next},updated_at:new Date().toISOString()});
      if(error)throw error;
      toast(editingButton?'تم تعديل الزر':'تمت إضافة الزر');buildButtonForm();await loadButtons();
    }catch(error){toast('تعذر حفظ الزر: '+error.message,'error');}
  });
  async function toggleManagedButton(row){
    try{
      const content=await readButtonContent(),rows=Array.isArray(content.buttons)?content.buttons:[];
      const next=rows.map(x=>x.id===row.id?{...x,visible:x.visible===false}:x);
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,buttons:next},updated_at:new Date().toISOString()});
      if(error)throw error;toast('تم تحديث ظهور الزر');await loadButtons();
    }catch(error){toast('تعذر تحديث الزر: '+error.message,'error');}
  }
  async function deleteManagedButton(row){
    if(!confirm('حذف الزر «'+row.label+'» نهائيًا؟'))return;
    try{
      const content=await readButtonContent(),rows=Array.isArray(content.buttons)?content.buttons:[];
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,buttons:rows.filter(x=>x.id!==row.id)},updated_at:new Date().toISOString()});
      if(error)throw error;toast('تم حذف الزر');await loadButtons();
    }catch(error){toast('تعذر حذف الزر: '+error.message,'error');}
  }


  // Existing website buttons are defined in index.html and identified by data-namaa-button.
  // Keep this registry in sync with those stable IDs; the contact submit button has no URL.
  const platformButtons=[
    {id:'header-order',label:'اطلب موقعك الآن',area:'الهيدر',href:'#contact',link:true},
    {id:'hero-packages',label:'تصفح الباقات',area:'قسم البداية',href:'#packages',link:true},
    {id:'hero-portfolio',label:'شاهد أعمالنا',area:'قسم البداية',href:'#portfolio',link:true},
    {id:'package-basic',label:'اطلب الآن — الباقة الأساسية',area:'الباقة الأساسية',href:'#contact',link:true},
    {id:'package-growth',label:'اطلب الآن — باقة النمو',area:'باقة النمو',href:'#contact',link:true},
    {id:'package-premium',label:'اطلب الآن — الباقة الاحترافية',area:'الباقة الاحترافية',href:'#contact',link:true},
    {id:'cta-start',label:'ابدأ الآن مجاناً',area:'الدعوة للعمل',href:'#contact',link:true},
    {id:'contact-submit',label:'إرسال الطلب',area:'نموذج التواصل',href:'',link:false}
  ];
  let editingExistingButton=null;
  function buildExistingButtonForm(){
    const form=$('#cmsExistingButtonsForm');if(!form)return;
    form.replaceChildren();editingExistingButton=null;
    const heading=document.createElement('h3');heading.className='full';heading.textContent='تعديل زر من أزرار الموقع';form.append(heading);
    const choose=document.createElement('label');choose.className='full';
    const caption=document.createElement('span');caption.textContent='الزر';choose.append(caption);
    const select=document.createElement('select');select.id='existingBtnId';
    platformButtons.forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.label+' — '+item.area;select.append(option);});
    choose.append(select);form.append(choose);
    addInput(form,'النص الظاهر','existingBtnLabel');
    addInput(form,'الرابط أو الوجهة','existingBtnHref','text');
    const style=document.createElement('label');style.innerHTML='<span>شكل الزر</span><select id="existingBtnStyle"><option value="default">الشكل الأصلي</option><option value="primary">أساسي</option><option value="outline">إطار</option><option value="mint">مميز</option></select>';form.append(style);
    const visible=document.createElement('label');visible.className='cms-check';visible.innerHTML='<input id="existingBtnVisible" type="checkbox" checked> إظهار الزر على الموقع';form.append(visible);
    const hint=document.createElement('p');hint.className='cms-muted full';hint.textContent='زر إرسال الطلب يرسل نموذج التواصل؛ لا يمكن تحويله إلى رابط. الحذف هنا إخفاء قابل للاسترجاع.';form.append(hint);
    addActions(form,'حفظ التعديلات');
    select.addEventListener('change',()=>fillExistingButton(select.value));
    fillExistingButton(platformButtons[0].id);
  }
  function fillExistingButton(id){
    const item=platformButtons.find(x=>x.id===id);if(!item)return;
    editingExistingButton=id;
    $('#existingBtnLabel').value=item.label;
    $('#existingBtnHref').value=item.href;
    $('#existingBtnHref').disabled=!item.link;
    const state=window.__namaaButtonOverrides?.[id]||{};
    $('#existingBtnLabel').value=state.label??item.label;
    $('#existingBtnHref').value=state.href??item.href;
    $('#existingBtnStyle').value=state.style||'default';
    $('#existingBtnVisible').checked=!(state.deleted||state.visible===false);
  }
  async function loadExistingButtons(){
    const host=$('#cmsExistingButtonsList');if(!host)return;
    host.replaceChildren();
    host.textContent='جارٍ تحميل أزرار الموقع...';
    try{
      const content=await readButtonContent();
      const overrides=content.button_overrides&&typeof content.button_overrides==='object'?content.button_overrides:{};
      window.__namaaButtonOverrides=overrides;
      host.replaceChildren();
      if(editingExistingButton)fillExistingButton(editingExistingButton);
      platformButtons.forEach(item=>{
        const state=overrides[item.id]||{};
        const hidden=!!(state.deleted||state.visible===false);
        const label=state.label||item.label;
        const href=item.link?(state.href||item.href):'زر تنفيذ النموذج';
        const actions=[
          button('تعديل','btn-outline',()=>{const select=$('#existingBtnId');if(select){select.value=item.id;fillExistingButton(item.id);$('#existingBtnLabel').scrollIntoView({behavior:'smooth',block:'center'});}}),
          button(hidden?'استرجاع':'إخفاء','btn-outline',()=>setExistingButtonVisibility(item.id,!hidden)),
        ];
        host.append(itemCard(label,item.area+' · '+href,hidden?'draft':'published',actions));
      });
    }catch(error){host.textContent='تعذر تحميل أزرار المنصة: '+(error?.message||String(error));}
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsExistingButtonsForm')return;
    e.preventDefault();
    const id=$('#existingBtnId').value,item=platformButtons.find(x=>x.id===id);
    if(!item)return;
    const label=$('#existingBtnLabel').value.trim(),href=$('#existingBtnHref').value.trim();
    if(!label){toast('نص الزر مطلوب','error');return;}
    if(item.link&&!href){toast('رابط الزر مطلوب','error');return;}
    if(item.link&&/^(javascript|data|vbscript):/i.test(href)){toast('نوع الرابط غير مسموح','error');return;}
    try{
      const content=await readButtonContent();
      const overrides=content.button_overrides&&typeof content.button_overrides==='object'?{...content.button_overrides}:{};
      overrides[id]={...(overrides[id]||{}),label,style:$('#existingBtnStyle').value,visible:$('#existingBtnVisible').checked,deleted:false};
      if(item.link)overrides[id].href=href;else delete overrides[id].href;
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,button_overrides:overrides},updated_at:new Date().toISOString()});
      if(error)throw error;
      toast('تم حفظ تعديلات الزر');
      await loadExistingButtons();
    }catch(error){toast('تعذر حفظ الزر: '+(error?.message||String(error)),'error');}
  });
  async function setExistingButtonVisibility(id,visible){
    try{
      const content=await readButtonContent();
      const overrides=content.button_overrides&&typeof content.button_overrides==='object'?{...content.button_overrides}:{};
      overrides[id]={...(overrides[id]||{}),visible,deleted:!visible};
      const {error}=await namaaSupabase.from('site_content').upsert({id:'main',content:{...content,button_overrides:overrides},updated_at:new Date().toISOString()});
      if(error)throw error;
      toast(visible?'تم استرجاع الزر':'تم إخفاء الزر');
      await loadExistingButtons();
      if(editingExistingButton===id)fillExistingButton(id);
    }catch(error){toast('تعذر تحديث الزر: '+(error?.message||String(error)),'error');}
  }

  async function loadMedia() {
    const host=$('#cmsMediaList');host.replaceChildren();
    const {data,error}=await namaaSupabase.storage.from('namaa-media').list('',{limit:100,sortBy:{column:'created_at',order:'desc'}});
    if(error){host.textContent='خطأ تحميل الوسائط: '+error.message+' — تأكد من تشغيل cms-upgrade.sql';return;}
    if(!data.length){host.innerHTML='<div class="cms-empty">مكتبة الوسائط فارغة.</div>';return;}
    data.filter(x=>x.name).forEach(file=>{
      const {data:pub}=namaaSupabase.storage.from('namaa-media').getPublicUrl(file.name);
      host.append(itemCard(file.name,'رابط الصورة: '+pub.publicUrl,'published',[
        button('نسخ الرابط','btn-outline',async()=>{try{await navigator.clipboard.writeText(pub.publicUrl);toast('تم نسخ الرابط');}catch(_){prompt('انسخ الرابط',pub.publicUrl);}}),
        button('حذف','btn-danger',async()=>{if(!confirm('حذف الملف؟'))return;const {error}=await namaaSupabase.storage.from('namaa-media').remove([file.name]);if(error)toast(error.message,'error');else{toast('تم حذف الملف');loadMedia();}})
      ],pub.publicUrl));
    });
  }
  function buildMediaForm() {
    const form=$('#cmsMediaForm');form.replaceChildren();
    const label=document.createElement('label');label.className='full';label.textContent='اختر صورة (PNG / JPG / WEBP / GIF — حتى 10MB)';
    const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.id='cmsMediaFile';label.append(input);form.append(label);
    const row=document.createElement('div');row.className='full cms-toolbar';const upload=document.createElement('button');upload.type='submit';upload.className='btn btn-primary';upload.textContent='رفع الصورة';row.append(upload);form.append(row);
  }
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='cmsMediaForm')return;
    e.preventDefault();const file=$('#cmsMediaFile').files[0];if(!file)return toast('اختر صورة أولاً','error');
    if(file.size>10*1024*1024)return toast('حجم الصورة أكبر من 10MB','error');
    const ext=(file.name.split('.').pop()||'jpg').toLowerCase();const path=Date.now()+'-'+crypto.randomUUID()+'.'+ext;
    const {error}=await namaaSupabase.storage.from('namaa-media').upload(path,file,{cacheControl:'3600',upsert:false});
    if(error){toast('فشل رفع الصورة: '+error.message,'error');return;}
    toast('تم رفع الصورة');buildMediaForm();loadMedia();
  });

  function init() {
    if(ready||!window.namaaSupabase)return;ready=true;initPanels();
    buildProjectForm();buildPageForm();buildMediaForm();
  }
  window.addEventListener('namaa:admin-ready',init);
  if(document.readyState==='complete'&&$('#adminLayout')?.classList.contains('active'))init();
})();