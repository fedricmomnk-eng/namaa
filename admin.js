const loginScreen=document.getElementById('loginScreen');
const adminLayout=document.getElementById('adminLayout');
const loginEmail=document.getElementById('loginEmail');
const loginPass=document.getElementById('loginPass');
const loginBtn=document.getElementById('loginBtn');
const loginError=document.getElementById('loginError');

function toast(message,type='success'){
 const node=document.getElementById('toast');
 node.textContent=message; node.className='toast show '+type;
 setTimeout(()=>node.classList.remove('show'),3200);
}
function showAdmin(){loginScreen.style.display='none';adminLayout.classList.add('active');loadFormData();window.dispatchEvent(new Event('namaa:admin-ready'));}
function showLogin(){loginScreen.style.display='flex';adminLayout.classList.remove('active');}
let managedContactCards=null;
let editingContactCardId=null;

function legacyContactCards(values={}){
 return [
  {id:'contact-phone',title:values.contactPhoneTitle||'واتساب / اتصال',value:values.contactPhone||'',icon:'phone',visible:true,sort_order:1},
  {id:'contact-email',title:values.contactEmailTitle||'البريد الإلكتروني',value:values.contactEmail||'',icon:'mail',visible:true,sort_order:2},
  {id:'contact-location',title:values.contactLocationTitle||'الموقع',value:values.contactLocation||'',icon:'map-pin',visible:true,sort_order:3},
  {id:'contact-hours',title:values.contactHoursTitle||'ساعات العمل',value:values.contactHours||'',icon:'clock',visible:true,sort_order:4}
 ];
}
function loadContactCards(values={}){
 const saved=values.contact_cards;
 managedContactCards=Array.isArray(saved)
  ? saved.map((card,index)=>({...card,sort_order:Number(card.sort_order)||index+1}))
  : legacyContactCards(values);
 managedContactCards.sort((a,b)=>a.sort_order-b.sort_order);
 managedContactCards.forEach((card,index)=>card.sort_order=index+1);
 resetContactCardEditor();
 renderContactCards();
}
function makeContactAction(label,handler,variant='btn-outline'){
 const button=document.createElement('button');button.type='button';button.className='btn '+variant;
 button.textContent=label;button.style.cssText='padding:7px 11px;font-size:.82rem;min-height:36px';
 button.addEventListener('click',handler);return button;
}
function renderContactCards(){
 const host=document.getElementById('contactCardsList');if(!host||!Array.isArray(managedContactCards))return;
 host.replaceChildren();
 const deleteAll=document.getElementById('contactCardsDeleteAllBtn');
 if(deleteAll)deleteAll.disabled=managedContactCards.length===0;
 if(!managedContactCards.length){
  const empty=document.createElement('div');empty.textContent='لا توجد بطاقات تواصل. الموقع سيعرض هذا الجزء فارغًا حتى تضيف بطاقة جديدة.';
  empty.style.cssText='padding:22px;text-align:center;color:#64748b;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:12px';
  host.append(empty);return;
 }
 managedContactCards.forEach((card,index)=>{
  const row=document.createElement('article');
  row.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding:14px;border:1px solid #e2e8f0;border-radius:12px;background:#fff';
  const details=document.createElement('div');details.style.cssText='min-width:180px;flex:1';
  const title=document.createElement('strong');title.textContent=card.title||'بطاقة بدون عنوان';title.style.cssText='display:block;color:#0A2540;margin-bottom:4px';
  const value=document.createElement('div');value.textContent=card.value||'بدون محتوى';value.style.cssText='color:#64748b;font-size:.88rem;white-space:pre-wrap;overflow-wrap:anywhere';
  const meta=document.createElement('small');meta.textContent=(card.icon||'link')+' · '+(card.visible===false?'مخفية':'ظاهرة');
  meta.style.cssText='display:block;color:'+(card.visible===false?'#b45309':'#0f766e')+';margin-top:5px';
  details.append(title,value,meta);
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
  actions.append(
   makeContactAction('تعديل',()=>editContactCard(card.id)),
   makeContactAction(card.visible===false?'إظهار':'إخفاء',()=>toggleContactCard(card.id)),
   makeContactAction('↑',()=>moveContactCard(index,-1)),
   makeContactAction('↓',()=>moveContactCard(index,1)),
   makeContactAction('حذف نهائي',()=>deleteContactCard(card.id),'btn-danger')
  );
  row.append(details,actions);host.append(row);
 });
}
function resetContactCardEditor(){
 editingContactCardId=null;
 const title=document.getElementById('contactCardTitle');
 const value=document.getElementById('contactCardValue');
 const icon=document.getElementById('contactCardIcon');
 const href=document.getElementById('contactCardHref');
 const save=document.getElementById('contactCardSaveBtn');
 const cancel=document.getElementById('contactCardCancelBtn');
 if(title)title.value='';
 if(value)value.value='';
 if(icon)icon.value='phone';
 if(href)href.value='';
 if(save)save.textContent='إضافة البطاقة';
 if(cancel)cancel.style.display='none';
 const heading=document.getElementById('contactCardEditorTitle');
 if(heading)heading.textContent='إضافة بطاقة جديدة';
}
function editContactCard(id){
 const card=managedContactCards?.find(item=>item.id===id);if(!card)return;
 editingContactCardId=id;
 document.getElementById('contactCardTitle').value=card.title||'';
 document.getElementById('contactCardValue').value=card.value||'';
 document.getElementById('contactCardIcon').value=card.icon||'link';
 document.getElementById('contactCardHref').value=card.href||'';
 document.getElementById('contactCardSaveBtn').textContent='حفظ تعديلات البطاقة';
 document.getElementById('contactCardCancelBtn').style.display='inline-flex';
 document.getElementById('contactCardEditorTitle').textContent='تعديل بطاقة: '+(card.title||'');
 document.getElementById('contactCardTitle').scrollIntoView({behavior:'smooth',block:'center'});
}
function moveContactCard(index,direction){
 const target=index+direction;if(target<0||target>=managedContactCards.length)return;
 [managedContactCards[index],managedContactCards[target]]=[managedContactCards[target],managedContactCards[index]];
 managedContactCards.forEach((card,i)=>card.sort_order=i+1);renderContactCards();
}
function toggleContactCard(id){
 const card=managedContactCards.find(item=>item.id===id);if(!card)return;
 card.visible=card.visible===false;renderContactCards();
}
function deleteContactCard(id){
 const card=managedContactCards.find(item=>item.id===id);if(!card)return;
 if(!confirm('حذف بطاقة «'+(card.title||'بدون عنوان')+'» نهائيًا من الموقع؟'))return;
 managedContactCards=managedContactCards.filter(item=>item.id!==id);
 if(editingContactCardId===id)resetContactCardEditor();
 managedContactCards.forEach((item,index)=>item.sort_order=index+1);renderContactCards();
}
document.getElementById('contactCardSaveBtn')?.addEventListener('click',()=>{
 const title=document.getElementById('contactCardTitle').value.trim();
 const value=document.getElementById('contactCardValue').value.trim();
 const icon=document.getElementById('contactCardIcon').value;
 const href=document.getElementById('contactCardHref').value.trim();
 if(!title){toast('اكتب عنوان البطاقة أولاً','error');return;}
 if(!value){toast('اكتب المحتوى الذي سيظهر في البطاقة','error');return;}
 if(href&&!/^(https?:\/\/|mailto:|tel:|#)/i.test(href)){toast('الرابط يجب أن يبدأ بـ https:// أو mailto: أو tel: أو #','error');return;}
 if(editingContactCardId){
  const card=managedContactCards.find(item=>item.id===editingContactCardId);
  if(card)Object.assign(card,{title,value,icon,href});
  toast('تم تعديل البطاقة في القائمة');
 }else{
  const id='contact-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
  managedContactCards.push({id,title,value,icon,href,visible:true,sort_order:managedContactCards.length+1});
  toast('تمت إضافة البطاقة إلى القائمة');
 }
 resetContactCardEditor();renderContactCards();
});
document.getElementById('contactCardCancelBtn')?.addEventListener('click',resetContactCardEditor);
document.getElementById('contactCardsDeleteAllBtn')?.addEventListener('click',()=>{
 if(!Array.isArray(managedContactCards)||!managedContactCards.length)return;
 if(!confirm('حذف جميع بطاقات التواصل من الموقع نهائيًا؟'))return;
 managedContactCards=[];
 resetContactCardEditor();
 renderContactCards();
 toast('تم حذف جميع البطاقات من القائمة. اضغط حفظ التغييرات للنشر.');
});

async function loadFormData(){
 const values=await loadPublishedContent();
 document.querySelectorAll('[data-key]').forEach(input=>{
  if(values[input.dataset.key]!==undefined) input.value=values[input.dataset.key];
 });
 loadContactCards(values);
}
async function checkSession(){
 if(!window.namaaSupabase){
  loginError.textContent='أكمل إعداد Supabase داخل ملف supabase-config.js أولاً.';
  loginError.style.display='block'; loginBtn.disabled=true; return;
 }
 const {data:{session}}=await namaaSupabase.auth.getSession();
 if(session){
  const {data,error}=await namaaSupabase.rpc('is_namaa_admin');
  if(!error&&data===true) showAdmin(); else await namaaSupabase.auth.signOut();
 }
}
loginBtn.addEventListener('click',async()=>{
 if(!window.namaaSupabase)return;
 loginBtn.disabled=true; loginBtn.textContent='جارٍ التحقق...';
 const {error}=await namaaSupabase.auth.signInWithPassword({
  email:loginEmail.value.trim(),password:loginPass.value
 });
 if(error){
  loginError.textContent='بيانات الدخول غير صحيحة أو الحساب غير مفعّل.';
  loginError.style.display='block';
 }else{
  const {data,error:roleError}=await namaaSupabase.rpc('is_namaa_admin');
  if(roleError||data!==true){
   await namaaSupabase.auth.signOut();
   loginError.textContent='هذا الحساب لا يملك صلاحية إدارة نماء.';
   loginError.style.display='block';
  }else{loginError.style.display='none';showAdmin();}
 }
 loginBtn.disabled=false;loginBtn.textContent='دخول';
});
loginPass.addEventListener('keydown',e=>{if(e.key==='Enter')loginBtn.click();});
document.getElementById('logoutBtn').addEventListener('click',async()=>{
 await namaaSupabase.auth.signOut();showLogin();
});
const titles={hero:'الصفحة الرئيسية',sections:'عناوين الأقسام',contact:'بيانات التواصل',cta:'دعوة للعمل والفوتر',settings:'الإعدادات',leads:'طلبات العملاء','cms-projects':'المشاريع','cms-pages':'الصفحات','cms-sections':'ترتيب الأقسام','cms-media':'مكتبة الوسائط'};
document.querySelectorAll('.nav-item').forEach(item=>item.addEventListener('click',()=>{
 document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));
 item.classList.add('active');
 document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
 const panel=item.dataset.panel;
 document.getElementById('panel-'+panel)?.classList.add('active');
 document.getElementById('panelTitle').textContent=titles[panel]||'';
 if(panel==='leads') loadLeads();
 document.getElementById('sidebar').classList.remove('open');
 document.getElementById('overlay').classList.remove('open');
}));
document.getElementById('mobileToggle').addEventListener('click',()=>{
 document.getElementById('sidebar').classList.toggle('open');
 document.getElementById('overlay').classList.toggle('open');
});
document.getElementById('overlay').addEventListener('click',()=>{
 document.getElementById('sidebar').classList.remove('open');
 document.getElementById('overlay').classList.remove('open');
});
document.getElementById('saveBtn').addEventListener('click',async()=>{
 const content={...DEFAULT_CONTENT};
 document.querySelectorAll('[data-key]').forEach(input=>content[input.dataset.key]=input.value);
 const button=document.getElementById('saveBtn');button.disabled=true;
 try{
  // Preserve CMS-managed collections (especially dynamic packages) when saving legacy content fields.
  const {data:current,error:readError}=await namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
  if(readError)throw readError;
  const merged={...(current?.content||{}),...content};
  if(Array.isArray(current?.content?.packages))merged.packages=current.content.packages;
  if(Array.isArray(managedContactCards))merged.contact_cards=managedContactCards.map((card,index)=>({...card,sort_order:index+1}));
  const {error}=await namaaSupabase.from('site_content').upsert({
   id:'main',content:merged,updated_at:new Date().toISOString()
  });
  if(error)throw error;
  localStorage.setItem('namaa_content_v1',JSON.stringify(merged));
  toast('تم نشر التعديلات لجميع زوار الموقع');
 }catch(error){toast('فشل الحفظ: '+error.message,'error');}
 finally{button.disabled=false;}
});
document.getElementById('resetBtn').addEventListener('click',async()=>{
 if(!confirm('إعادة المحتوى الافتراضي ونشره؟'))return;
 const {data:current,error:readError}=await namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
 if(readError){toast('تعذر قراءة المحتوى: '+readError.message,'error');return;}
 const preserved={...(current?.content||{})};
 const next={...DEFAULT_CONTENT};
 if(Array.isArray(preserved.packages))next.packages=preserved.packages;
 if(Array.isArray(preserved.buttons))next.buttons=preserved.buttons;
 if(preserved.button_overrides&&typeof preserved.button_overrides==='object')next.button_overrides=preserved.button_overrides;
 if(Array.isArray(preserved.contact_cards))next.contact_cards=preserved.contact_cards;
 const {error}=await namaaSupabase.from('site_content').upsert({
  id:'main',content:next,updated_at:new Date().toISOString()
 });
 if(error){toast('تعذر إعادة التعيين: '+error.message,'error');return;}
 await loadFormData();toast('تمت إعادة المحتوى الافتراضي');
});
document.getElementById('changePassBtn').addEventListener('click',async()=>{
 const password=document.getElementById('newPass').value;
 if(password.length<8){toast('كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف','error');return;}
 const {error}=await namaaSupabase.auth.updateUser({password});
 if(error){toast(error.message,'error');return;}
 document.getElementById('currentPass').value='';
 document.getElementById('newPass').value='';
 toast('تم تحديث كلمة مرور حساب الإدارة');
});
// Keep the admin UI in sync with Supabase session changes.
window.namaaSupabase?.auth.onAuthStateChange((event, session) => {
 if(event==='SIGNED_OUT' || !session){
  if(adminLayout.classList.contains('active')) showLogin();
 }
});

checkSession();

async function loadLeads(){
 const host=document.getElementById('leadsList');
 host.textContent='جارٍ تحميل الطلبات...';
 const {data,error}=await namaaSupabase.from('leads').select('id,name,phone,email,package,message,status,created_at').order('created_at',{ascending:false}).limit(100);
 if(error){host.textContent='تعذر تحميل الطلبات: '+error.message;return;}
 if(!data.length){host.textContent='لا توجد طلبات حتى الآن.';return;}
 host.replaceChildren();
 data.forEach(lead=>{
  const card=document.createElement('article');
  card.style.cssText='border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin:12px 0;background:#fff';
  const heading=document.createElement('strong');heading.textContent=lead.name+' — '+lead.phone;card.appendChild(heading);
  const details=document.createElement('p');details.style.cssText='margin:8px 0;color:#526273;white-space:pre-wrap';
  details.textContent=[lead.email||'',lead.package?'الباقة: '+lead.package:'',lead.message||'',new Date(lead.created_at).toLocaleString('ar')].filter(Boolean).join('\n');
  card.appendChild(details);
  const status=document.createElement('select');
  [['new','جديد'],['contacted','تم التواصل'],['closed','مغلق']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;status.appendChild(option);});
  status.value=lead.status;status.addEventListener('change',async()=>{
   const {error}=await namaaSupabase.from('leads').update({status:status.value}).eq('id',lead.id);
   if(error){toast('تعذر تحديث الحالة: '+error.message,'error');status.value=lead.status;}
   else lead.status=status.value;
  });
  card.appendChild(status);host.appendChild(card);
 });
}
document.getElementById('refreshLeadsBtn')?.addEventListener('click',loadLeads);
