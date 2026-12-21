/**
 * نماء - نظام إدارة المحتوى
 * يحفظ التعديلات في localStorage ويطبّقها على الموقع
 */

const DEFAULT_CONTENT = {
  // عام
  siteName: 'نماء',
  siteTitle: 'نماء | مواقع احترافية لنمو أعمالك',

  // Hero
  heroBadge: 'منصة سعودية متخصصة',
  heroTitle: 'مواقع احترافية',
  heroHighlight: 'تنمّي أعمالك',
  heroDesc: 'نُصمم ونبيع مواقع إلكترونية جاهزة ومخصصة خصيصاً للمتاجر والمشاريع التجارية. سرعة في التسليم، تصميم عصري، وأداء عالي يضمن نمو مبيعاتك.',
  heroBtn1: 'تصفح الباقات',
  heroBtn2: 'شاهد أعمالنا',
  stat1Num: '+350',
  stat1Label: 'موقع تم تسليمه',
  stat2Num: '98%',
  stat2Label: 'رضا العملاء',
  stat3Num: '48 ساعة',
  stat3Label: 'متوسط التسليم',

  // Services section
  servicesTag: 'خدماتنا',
  servicesTitle: 'كل ما تحتاجه لموقع ينجح',
  servicesDesc: 'نقدم حلولاً متكاملة تناسب مختلف أحجام المشاريع',

  // Packages section
  packagesTag: 'الباقات',
  packagesTitle: 'اختر الباقة المناسبة لك',
  packagesDesc: 'أسعار واضحة وشفافة بدون رسوم مخفية',

  // Package 1 - Basic
  pkg1Name: 'الأساسية',
  pkg1Desc: 'مثالية للمشاريع الناشئة',
  pkg1Price: '1,499',
  pkg1Features: 'موقع من 5 صفحات|تصميم متجاوب|نموذج تواصل|ربط واتساب|تسليم خلال 5 أيام',

  // Package 2 - Growth
  pkg2Name: 'النمو',
  pkg2Desc: 'للمتاجر والمشاريع الجادة',
  pkg2Price: '3,499',
  pkg2Features: 'متجر إلكتروني كامل|بوابات دفع متعددة|لوحة تحكم متقدمة|تحسين SEO أساسي|دعم فني 3 أشهر|تسليم خلال 10 أيام',

  // Package 3 - Premium
  pkg3Name: 'الاحترافية',
  pkg3Desc: 'للشركات والعلامات التجارية',
  pkg3Price: '7,999',
  pkg3Features: 'تصميم مخصص 100%|متجر + نظام حجوزات|تطبيقات ويب متقدمة|SEO احترافي كامل|دعم فني سنة كاملة|تدريب على الإدارة',

  // Portfolio
  portfolioTag: 'أعمالنا',
  portfolioTitle: 'نماذج من مواقعنا',
  portfolioDesc: 'مشاريع حقيقية ساعدنا عملاءنا على النمو من خلالها',

  // Why
  whyTag: 'لماذا نماء؟',
  whyTitle: 'نساعدك تنمو بثقة',
  whyText: 'في نماء نؤمن أن الموقع الإلكتروني ليس مجرد واجهة، بل أداة نمو حقيقية لعملك. لذلك نركز على الجودة، السرعة، والتجربة التي تحول الزائر إلى عميل.',

  // CTA
  ctaTitle: 'جاهز تبدأ نمو مشروعك؟',
  ctaDesc: 'تواصل معنا الآن واحصل على استشارة مجانية لتحديد أفضل حل لموقعك',
  ctaBtn: 'ابدأ الآن مجاناً',

  // Contact
  contactTag: 'تواصل معنا',
  contactTitle: 'لنبدأ مشروعك معاً',
  contactDesc: 'أرسل طلبك وسنتواصل معك خلال ساعات',
  contactPhoneTitle: 'واتساب / اتصال',
  contactPhone: '+966 50 000 0000',
  contactEmailTitle: 'البريد الإلكتروني',
  contactEmail: 'info@namaa.sa',
  contactLocationTitle: 'الموقع',
  contactLocation: 'الرياض، المملكة العربية السعودية',
  contactHoursTitle: 'ساعات العمل',
  contactHours: 'السبت - الخميس: 9 ص - 6 م',

  // Footer
  footerDesc: 'منصة متخصصة في تصميم وبيع المواقع الإلكترونية الجاهزة والمخصصة لأصحاب المشاريع والمتاجر في الوطن العربي.',
  footerCopyright: '© 2026 نماء. جميع الحقوق محفوظة.',

  // Header button
  headerBtn: 'اطلب موقعك الآن'
};

const STORAGE_KEY = 'namaa_content_v1';

// Get content (from storage or defaults)
function getContent() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_CONTENT, ...JSON.parse(saved) };
    }
  } catch (e) {}
  return { ...DEFAULT_CONTENT };
}

// Save content
function saveContent(data) {
  const merged = { ...getContent(), ...data };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

// Reset to defaults
function resetContent() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_CONTENT };
}

// Apply content to the main page
function applyContent(content = getContent()) {
  const c = { ...DEFAULT_CONTENT, ...content };

  // Title
  document.title = c.siteTitle;

  // Logo
  document.querySelectorAll('.logo-text').forEach(el => el.textContent = c.siteName);

  // Header button
  const headerBtn = document.querySelector('.header-actions .btn-primary');
  if (headerBtn) headerBtn.textContent = c.headerBtn;

  // Hero
  setText('.hero-badge', c.heroBadge);
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    heroTitle.replaceChildren(document.createTextNode(c.heroTitle));
    heroTitle.appendChild(document.createElement('br'));
    const highlight = document.createElement('span');
    highlight.className = 'highlight';
    highlight.textContent = c.heroHighlight;
    heroTitle.appendChild(highlight);
  }
  setText('.hero-desc', c.heroDesc);

  const heroBtns = document.querySelectorAll('.hero-actions .btn');
  if (heroBtns[0]) {
    const svg = heroBtns[0].querySelector('svg');
    const icon = svg ? svg.cloneNode(true) : null;
    heroBtns[0].textContent = c.heroBtn1;
    if (icon) heroBtns[0].appendChild(icon);
  }
  if (heroBtns[1]) heroBtns[1].textContent = c.heroBtn2;

  // Stats
  const stats = document.querySelectorAll('.hero-stats .stat');
  if (stats[0]) { setTextIn(stats[0], '.stat-num', c.stat1Num); setTextIn(stats[0], '.stat-label', c.stat1Label); }
  if (stats[1]) { setTextIn(stats[1], '.stat-num', c.stat2Num); setTextIn(stats[1], '.stat-label', c.stat2Label); }
  if (stats[2]) { setTextIn(stats[2], '.stat-num', c.stat3Num); setTextIn(stats[2], '.stat-label', c.stat3Label); }

  // Services header
  setSectionHeader('#services', c.servicesTag, c.servicesTitle, c.servicesDesc);

  // Packages header
  setSectionHeader('#packages', c.packagesTag, c.packagesTitle, c.packagesDesc);

  // Packages data: supports the legacy three packages and an editable dynamic list.
  const pkgCards = document.querySelector('.packages-grid');
  const packages = Array.isArray(c.packages) ? c.packages.filter(p=>p&&p.visible!==false).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)) : null;
  if(pkgCards && packages){
    pkgCards.replaceChildren();
    packages.forEach((pkg,index)=>{
      const card=document.createElement('article');card.className='package-card'+(pkg.featured?' featured':'');
      if(pkg.featured){const badge=document.createElement('div');badge.className='package-badge';badge.textContent='الأكثر طلباً';card.append(badge);}
      const header=document.createElement('div');header.className='package-header';
      const title=document.createElement('h3');title.textContent=pkg.name||'باقة';
      const desc=document.createElement('p');desc.className='package-desc';desc.textContent=pkg.description||'';
      header.append(title,desc);
      const price=document.createElement('div');price.className='package-price';
      const currency=document.createElement('span');currency.className='currency';currency.textContent='ر.س';
      const amount=document.createElement('span');amount.className='amount';amount.textContent=String(pkg.price??'');
      price.append(currency,amount);
      const list=document.createElement('ul');list.className='package-features';
      (Array.isArray(pkg.features)?pkg.features:[]).forEach(feature=>{
        const li=document.createElement('li');li.textContent='✓ '+feature;list.append(li);
      });
      const link=document.createElement('a');link.href='#contact';link.className='btn '+(pkg.featured?'btn-primary':'btn-outline')+' btn-block';link.textContent='اطلب الآن';
      card.append(header,price,list,link);pkgCards.append(card);
    });
    pkgCards.style.setProperty('--package-count',String(Math.max(packages.length,1)));
  }else{
    applyPackage(document.querySelectorAll('.package-card')[0], c.pkg1Name, c.pkg1Desc, c.pkg1Price, c.pkg1Features);
    applyPackage(document.querySelectorAll('.package-card')[1], c.pkg2Name, c.pkg2Desc, c.pkg2Price, c.pkg2Features);
    applyPackage(document.querySelectorAll('.package-card')[2], c.pkg3Name, c.pkg3Desc, c.pkg3Price, c.pkg3Features);
  }

  // Update select options in contact form using the currently published package list.
  const pkgSelect = document.getElementById('package');
  if (pkgSelect) {
    pkgSelect.replaceChildren();
    const options=packages
      ? packages.map(pkg=>[pkg.id,(pkg.name||'باقة')+' — '+(pkg.price||'')+' ر.س'])
      : [['basic',c.pkg1Name+' — '+c.pkg1Price+' ر.س'],['growth',c.pkg2Name+' — '+c.pkg2Price+' ر.س'],['premium',c.pkg3Name+' — '+c.pkg3Price+' ر.س']];
    [['','اختر الباقة'],...options,['custom','طلب مخصص']].forEach(([value,label])=>{
      const option=document.createElement('option');option.value=value;option.textContent=label;pkgSelect.appendChild(option);
    });
  }

  // Portfolio header
  setSectionHeader('#portfolio', c.portfolioTag, c.portfolioTitle, c.portfolioDesc);

  // Why
  const whySection = document.querySelector('#why');
  if (whySection) {
    setTextIn(whySection, '.section-tag', c.whyTag);
    setTextIn(whySection, '.section-title', c.whyTitle);
    setTextIn(whySection, '.why-text', c.whyText);
  }

  // CTA
  setText('.cta-box h2', c.ctaTitle);
  setText('.cta-box p', c.ctaDesc);
  setText('.cta-box .btn', c.ctaBtn);

  // Contact header
  setSectionHeader('#contact', c.contactTag, c.contactTitle, c.contactDesc);

  // Contact info
  const infoCards = document.querySelectorAll('.info-card');
  if (infoCards[0]) {
    setTextIn(infoCards[0], 'h4', c.contactPhoneTitle);
    setTextIn(infoCards[0], 'p', c.contactPhone);
  }
  if (infoCards[1]) {
    setTextIn(infoCards[1], 'h4', c.contactEmailTitle);
    setTextIn(infoCards[1], 'p', c.contactEmail);
  }
  if (infoCards[2]) {
    setTextIn(infoCards[2], 'h4', c.contactLocationTitle);
    setTextIn(infoCards[2], 'p', c.contactLocation);
  }
  if (infoCards[3]) {
    setTextIn(infoCards[3], 'h4', c.contactHoursTitle);
    setTextIn(infoCards[3], 'p', c.contactHours);
  }

  // Footer
  const footerBrand = document.querySelector('.footer-brand p');
  if (footerBrand) footerBrand.textContent = c.footerDesc;
  setText('.footer-bottom p', c.footerCopyright);

  // Footer contact links
  const footerLinks = document.querySelectorAll('.footer-links');
  if (footerLinks[2]) {
    const links = footerLinks[2].querySelectorAll('a, p');
    if (links[0]) links[0].textContent = c.contactEmail;
    if (links[1]) links[1].textContent = c.contactPhone;
    if (links[2]) links[2].textContent = c.contactLocation.replace('، المملكة العربية السعودية', '').replace('المملكة العربية السعودية', 'السعودية');
  }
}

function setText(selector, text) {
  const el = document.querySelector(selector);
  if (el) el.textContent = text;
}

function setTextIn(parent, selector, text) {
  const el = parent.querySelector(selector);
  if (el) el.textContent = text;
}

function setSectionHeader(sectionId, tag, title, desc) {
  const section = document.querySelector(sectionId);
  if (!section) return;
  setTextIn(section, '.section-tag', tag);
  setTextIn(section, '.section-title', title);
  setTextIn(section, '.section-desc', desc);
}

function applyPackage(card, name, desc, price, featuresStr) {
  if (!card) return;
  setTextIn(card, '.package-header h3', name);
  setTextIn(card, '.package-desc', desc);
  setTextIn(card, '.package-price .amount', price);

  const features = featuresStr.split('|').filter(Boolean);
  const list = card.querySelector('.package-features');
  if (list) {
    list.replaceChildren();
    features.forEach(feature => {
      const item=document.createElement('li');
      item.textContent='✓ '+feature.trim();
      list.appendChild(item);
    });
  }
}

// Shared content from Supabase. Local storage is only a non-authoritative fallback.
async function loadPublishedContent() {
  if (!window.namaaSupabase) { applyContent(); return getContent(); }
  const { data, error } = await window.namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
  if (error) { console.error('NAMAA CMS:', error.message); applyContent(); return getContent(); }
  if (data?.content) {
    const merged={...DEFAULT_CONTENT,...data.content};
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(merged)); } catch (_) {}
    applyContent(merged); return merged;
  }
  applyContent(); return getContent();
}
async function submitLead(lead) {
  if (!window.namaaSupabase) throw new Error('نظام استقبال الطلبات غير مهيأ.');
  const {error}=await window.namaaSupabase.from('leads').insert([{
    name:lead.name, phone:lead.phone, email:lead.email||null,
    package:lead.package||null, message:lead.message||null
  }]);
  if(error) throw error;
  return true;
}

// Shared publishing integration is being configured through Supabase.
