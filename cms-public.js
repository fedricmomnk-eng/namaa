(() => {
  const supabase = window.namaaSupabase;
  const esc = value => String(value ?? '');
  function node(tag, cls, text) { const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el; }
  async function renderProjects() {
    if(!supabase)return;
    const grid=document.querySelector('#portfolio .portfolio-grid');if(!grid)return;
    const {data,error}=await supabase.from('projects').select('title,category,description,image_url,project_url,featured').eq('status','published').order('sort_order').order('created_at',{ascending:false});
    if(error){console.warn('NAMAA projects:',error.message);return;}
    grid.replaceChildren();
    if(!data?.length){const empty=node('p','portfolio-empty','نعمل حاليًا على إضافة مشاريعنا الجديدة.');grid.append(empty);return;}
    data.forEach(project=>{
      const card=node('article','portfolio-card');
      const media=node('div','portfolio-img');
      if(project.image_url){const img=node('img');img.src=project.image_url;img.alt=esc(project.title);img.loading='lazy';img.style.cssText='width:100%;height:100%;object-fit:cover';media.append(img);}
      else media.append(node('div','portfolio-placeholder','نماء'));
      const info=node('div','portfolio-info');
      info.append(node('span','portfolio-cat',project.category),node('h3','',project.title),node('p','',project.description));
      if(project.project_url){const link=node('a','btn btn-outline','مشاهدة المشروع');link.href=project.project_url;link.target='_blank';link.rel='noopener noreferrer';info.append(link);}
      card.append(media,info);grid.append(card);
    });
  }
  async function applySectionSettings() {
    if(!supabase)return;
    const {data,error}=await supabase.from('site_sections').select('section_key,sort_order,is_visible').order('sort_order');
    if(error||!data?.length)return;
    const map={hero:document.querySelector('.hero'),services:document.querySelector('#services'),packages:document.querySelector('#packages'),portfolio:document.querySelector('#portfolio'),why:document.querySelector('#why'),cta:document.querySelector('.cta'),contact:document.querySelector('#contact')};
    data.forEach(row=>{const el=map[row.section_key];if(el)el.hidden=!row.is_visible;});
    const ordered=data.map(row=>map[row.section_key]).filter(Boolean);
    if(ordered.length>1){
      const first=ordered[0],parent=first.parentNode,marker=document.createComment('cms-section-order');
      parent.insertBefore(marker,first);
      const fragment=document.createDocumentFragment();ordered.forEach(el=>fragment.append(el));
      parent.insertBefore(fragment,marker);marker.remove();
    }
  }
  function start(){renderProjects();applySectionSettings();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();