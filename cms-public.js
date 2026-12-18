(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const node = (tag, cls, text) => { const el=document.createElement(tag); if(cls)el.className=cls; if(text!==undefined)el.textContent=String(text??''); return el; };
  async function start() {
    const db=window.namaaSupabase;
    if(!db){console.error('NAMAA CMS: Supabase client is unavailable.');return;}
    const jobs=[];
    const grid=$('#portfolio .portfolio-grid');
    if(grid) jobs.push((async()=>{
      const {data,error}=await db.from('projects').select('title,category,description,image_url,project_url,featured').eq('status','published').order('sort_order').order('created_at',{ascending:false});
      if(error){console.error('NAMAA projects:',error.message);return;}
      grid.replaceChildren();
      if(!data?.length){grid.append(node('p','portfolio-empty','نعمل حاليًا على إضافة مشاريعنا الجديدة.'));return;}
      data.forEach(project=>{
        const card=node('article','portfolio-card'),media=node('div','portfolio-img');
        if(project.image_url){const img=node('img');img.src=project.image_url;img.alt=project.title||'مشروع من نماء';img.loading='lazy';img.style.cssText='width:100%;height:100%;object-fit:cover';media.append(img);}
        else media.append(node('div','portfolio-placeholder','نماء'));
        const info=node('div','portfolio-info');
        info.append(node('span','portfolio-cat',project.category),node('h3','',project.title),node('p','',project.description));
        if(project.project_url){const link=node('a','btn btn-outline','مشاهدة المشروع');link.href=project.project_url;link.target='_blank';link.rel='noopener noreferrer';info.append(link);}
        card.append(media,info);grid.append(card);
      });
    })());
    jobs.push((async()=>{
      const {data,error}=await db.from('site_sections').select('section_key,sort_order,is_visible').order('sort_order');
      if(error){console.error('NAMAA sections:',error.message);return;}
      if(!data?.length)return;
      const map={hero:$('.hero'),services:$('#services'),packages:$('#packages'),portfolio:$('#portfolio'),why:$('#why'),cta:$('.cta'),contact:$('#contact')};
      data.forEach(row=>{
        const el=map[row.section_key];
        if(el){
          const visible=Boolean(row.is_visible);
          el.hidden=!visible;
          // Some site styles define display on sections and can override the browser's [hidden] rule.
          el.style.display=visible?'':'none';
          // Keep every in-page navigation link consistent with the section visibility.
          document.querySelectorAll('a[href="#'+row.section_key+'"]').forEach(link=>{
            link.hidden=!visible;
            link.style.display=visible?'':'none';
            link.setAttribute('aria-hidden',String(!visible));
            if(!visible) link.setAttribute('tabindex','-1');
            else link.removeAttribute('tabindex');
          });
        }
      });
      const ordered=data.map(row=>map[row.section_key]).filter(Boolean);
      if(ordered.length>1){
        const parent=ordered[0].parentElement;
        if(ordered.every(el=>el.parentElement===parent)){
          const marker=document.createComment('namaa-cms-order');
          parent.insertBefore(marker,ordered.reduce((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?a:b));
          const fragment=document.createDocumentFragment();ordered.forEach(el=>fragment.append(el));
          parent.insertBefore(fragment,marker);marker.remove();
        } else console.warn('NAMAA CMS: section order skipped because sections are not siblings.');
      }
    })());
    jobs.push((async()=>{
      const {data,error}=await db.from('cms_pages').select('title,slug').eq('status','published').order('created_at',{ascending:true});
      if(error){console.error('NAMAA pages:',error.message);return;}
      const nav=$('#nav');if(!nav)return;
      nav.querySelectorAll('[data-cms-page-link]').forEach(el=>el.remove());
      (data||[]).forEach(page=>{
        const li=node('li');li.dataset.cmsPageLink='true';
        const a=node('a','nav-link',page.title);a.href='page.html?slug='+encodeURIComponent(page.slug);
        li.append(a);nav.append(li);
      });
    })());
    await Promise.all(jobs);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();