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
async function loadFormData(){
 const values=await loadPublishedContent();
 document.querySelectorAll('[data-key]').forEach(input=>{
  if(values[input.dataset.key]!==undefined) input.value=values[input.dataset.key];
 });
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
