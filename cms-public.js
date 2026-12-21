(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const node = (tag, cls, text) => { const el=document.createElement(tag); if(cls)el.className=cls; if(text!==undefined)el.textContent=String(text??''); return el; };
  const customStyle=document.createElement('style');
  customStyle.textContent='.namaa-custom-section .namaa-custom-body{max-width:850px;margin:24px auto 0;text-align:center;line-height:1.9;color:var(--text-muted);white-space:pre-line}';
  document.head.append(customStyle);
  async function start() {
    const db=window.namaaSupabase;
    const grid=$('#portfolio .portfolio-grid');
    if(!db){
      console.error('NAMAA CMS: Supabase client is unavailable.');
      if(grid){grid.replaceChildren(node('p','portfolio-empty','تعذر تحميل المشاريع: اتصال قاعدة البيانات غير مهيأ.'));}
      return;
    }
    const jobs=[];

    jobs.push((async()=>{
      const {data,error}=await db.from('site_content').select('content').eq('id','main').maybeSingle();
      if(error){console.error('NAMAA buttons:',error.message);return;}
      const overrides=data?.content?.button_overrides||{};
      document.querySelectorAll('[data-namaa-button]').forEach(el=>{
        const state=overrides[el.dataset.namaaButton];if(!state)return;
        if(state.deleted||state.visible===false){el.hidden=true;return;}
        if(state.label){
          const textNodes=[...el.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE);
          if(textNodes.length){textNodes[0].textContent=state.label;textNodes.slice(1).forEach(n=>n.remove());}
          else el.insertBefore(document.createTextNode(state.label),el.firstChild);
        }
        if(state.href&&el.tagName==='A')el.href=state.href;
        if(state.style&&state.style!=='default'){
          el.classList.remove('btn-primary','btn-outline','btn-mint');
          el.classList.add('btn-'+state.style);
        }
      });
      const rows=Array.isArray(data?.content?.buttons)?data.content.buttons:[];
      const targets={header:$('#nav'),hero:$('.hero .container'),cta:$('.cta .cta-box'),footer:$('.footer .footer-grid')};
      rows.filter(x=>x.visible!==false&&targets[x.placement]&&x.label&&x.href&&!/^(javascript|data|vbscript):/i.test(x.href))
        .sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).forEach(row=>{
          const link=node('a','btn '+({primary:'btn-primary',outline:'btn-outline',mint:'btn-mint'}[row.style]||'btn-primary'),row.label);
          link.href=row.href;
          if(/^https?:\/\//i.test(row.href)){link.target='_blank';link.rel='noopener noreferrer';}
          link.dataset.namaaManagedButton=row.id||'';
          if(row.placement==='header'){
            const li=node('li');li.dataset.namaaManagedButtonItem=row.id||'';
            link.classList.add('nav-link');li.append(link);targets.header.append(li);
          }else{
            link.style.margin='8px';
            if(row.placement==='hero')link.classList.add('btn-lg');
            targets[row.placement].append(link);
          }
        });
    })());

    if(grid) jobs.push((async()=>{
      const {data,error}=await db.from('projects').select('title,category,description,image_url,project_url,featured').eq('status','published').order('sort_order').order('created_at',{ascending:false});
      if(error){console.error('NAMAA projects:',error.message);grid.replaceChildren(node('p','portfolio-empty','تعذر تحميل المشاريع حاليًا. راجع إعدادات قاعدة البيانات والصلاحيات.'));return;}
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
      const {data,error}=await db.from('site_sections').select('*').order('sort_order').order('section_key');
      if(error){console.error('NAMAA sections:',error.message);return;}
      if(!data?.length)return;
      const map={hero:$('.hero'),services:$('#services'),packages:$('#packages'),portfolio:$('#portfolio'),why:$('#why'),cta:$('.cta'),contact:$('#contact')};
      const present=new Set(data.map(row=>row.section_key));
      Object.entries(map).forEach(([key,el])=>{
        if(!el)return;
        const row=data.find(item=>item.section_key===key);
        const visible=!!row&&Boolean(row.is_visible);
        el.hidden=!visible;
        if(visible)el.style.removeProperty('display');else el.style.setProperty('display','none','important');
        if(el.id){
          document.querySelectorAll('a[href]').forEach(link=>{
            let target=null;try{target=new URL(link.getAttribute('href'),document.baseURI);}catch{}
            if(target&&target.hash==='#'+el.id&&target.origin===location.origin&&target.pathname===location.pathname){
              link.hidden=!visible;
              if(visible)link.style.removeProperty('display');else link.style.setProperty('display','none','important');
              link.setAttribute('aria-hidden',String(!visible));
              if(!visible)link.setAttribute('tabindex','-1');else link.removeAttribute('tabindex');
            }
          });
        }
      });
      const footer=$('footer');
      const custom=[];
      data.filter(row=>row.is_custom).forEach(row=>{
        const id='custom-section-'+row.section_key.replace(/[^a-zA-Z0-9_-]/g,'-');
        let el=document.getElementById(id);
        if(!el){
          el=node('section','section namaa-custom-section');el.id=id;el.dataset.namaaCustomSection='true';
          const container=node('div','container'),header=node('div','section-header');
          const tag=node('span','section-tag'),title=node('h2','section-title'),desc=node('p','section-desc'),body=node('p','namaa-custom-body');
          header.append(tag,title,desc);container.append(header,body);el.append(container);
        }
        const content=row.content||{};
        el.querySelector('.section-tag').textContent=row.label||'';
        el.querySelector('.section-title').textContent=content.title||row.label||'';
        el.querySelector('.section-desc').textContent=content.description||'';
        el.querySelector('.namaa-custom-body').textContent=content.body||'';
        el.hidden=!row.is_visible;
        if(row.is_visible)el.style.removeProperty('display');else el.style.setProperty('display','none','important');
        if(footer?.parentElement)footer.parentElement.insertBefore(el,footer);else document.body.append(el);
        custom.push({row,el});
      });
      const ordered=data.map(row=>({row,el:row.is_custom?custom.find(x=>x.row.section_key===row.section_key)?.el:map[row.section_key]})).filter(x=>x.el);
      if(ordered.length>1){
        const parent=ordered[0].el.parentElement;
        if(ordered.every(x=>x.el.parentElement===parent)){
          const anchor=footer&&footer.parentElement===parent?footer:null;
          ordered.forEach(x=>parent.insertBefore(x.el,anchor));
        }else console.warn('NAMAA CMS: section order skipped because sections are not siblings.');
      }
      const nav=$('#nav');
      if(nav){
        nav.querySelectorAll('[data-namaa-section-link]').forEach(el=>el.remove());
        custom.filter(x=>x.row.is_visible).forEach(({row,el})=>{
          const li=node('li');li.dataset.namaaSectionLink='true';
          const a=node('a','nav-link',row.label||row.content?.title||'قسم جديد');a.href='#'+el.id;
          li.append(a);nav.append(li);
        });
      }
      document.querySelectorAll('a[href^="#"]').forEach(link=>{
        const hash=link.getAttribute('href');
        const target=document.querySelector(hash);
        if(target&&target.hidden){link.hidden=true;link.setAttribute('aria-hidden','true');link.setAttribute('tabindex','-1');}
      });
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