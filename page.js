(() => {
  const params=new URLSearchParams(location.search),slug=params.get('slug');
  const title=document.getElementById('pageTitle'),desc=document.getElementById('pageDescription'),body=document.getElementById('pageBody');
  async function load(){
    if(!slug||!window.namaaSupabase){title.textContent='الصفحة غير متاحة';return;}
    const {data,error}=await namaaSupabase.from('cms_pages').select('title,description,body,seo_title,seo_description').eq('slug',slug).eq('status','published').maybeSingle();
    if(error||!data){title.textContent='الصفحة غير متاحة';desc.textContent='قد تكون الصفحة غير منشورة أو تم حذفها.';return;}
    document.title=data.seo_title||data.title+' | نماء';
    const meta=document.querySelector('meta[name="description"]');if(meta&&data.seo_description)meta.content=data.seo_description;
    title.textContent=data.title;desc.textContent=data.description||'';
    body.replaceChildren();
    String(data.body||'').split(/\n{2,}/).filter(Boolean).forEach(part=>{const p=document.createElement('p');p.textContent=part;body.append(p);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load();
})();