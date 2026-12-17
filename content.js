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
  contactPhone: '+966 50 000 0000',
  contactEmail: 'info@namaa.sa',
  contactLocation: 'الرياض، المملكة العربية السعودية',
  contactHours: 'السبت - الخميس: 9 ص - 6 م',

  // Footer
  footerDesc: 'منصة متخصصة في تصميم وبيع المواقع الإلكترونية الجاهزة والمخصصة لأصحاب المشاريع والمتاجر في الوطن العربي.',
  footerCopyright: '© 2026 نماء. جميع الحقوق محفوظة.',

  // Header button
  headerBtn: 'اطلب موقعك الآن'
};

const STORAGE_KEY = 'namaa_content_v1';
const ADMIN_PASS_KEY = 'namaa_admin_pass';
const DEFAULT_PASS = 'namaa2026';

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
function applyContent() {
  const c = getContent();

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
    heroTitle.innerHTML = `${c.heroTitle}<br /><span class="highlight">${c.heroHighlight}</span>`;
  }
  setText('.hero-desc', c.heroDesc);

  const heroBtns = document.querySelectorAll('.hero-actions .btn');
  if (heroBtns[0]) {
    const svg = heroBtns[0].querySelector('svg');
    heroBtns[0].innerHTML = c.heroBtn1 + (svg ? svg.outerHTML : '');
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

  // Packages data
  const pkgCards = document.querySelectorAll('.package-card');
  applyPackage(pkgCards[0], c.pkg1Name, c.pkg1Desc, c.pkg1Price, c.pkg1Features);
  applyPackage(pkgCards[1], c.pkg2Name, c.pkg2Desc, c.pkg2Price, c.pkg2Features);
  applyPackage(pkgCards[2], c.pkg3Name, c.pkg3Desc, c.pkg3Price, c.pkg3Features);

  // Update select options in contact form
  const pkgSelect = document.getElementById('package');
  if (pkgSelect) {
    pkgSelect.innerHTML = `
      <option value="">اختر الباقة</option>
      <option value="basic">${c.pkg1Name} — ${c.pkg1Price} ر.س</option>
      <option value="growth">${c.pkg2Name} — ${c.pkg2Price} ر.س</option>
      <option value="premium">${c.pkg3Name} — ${c.pkg3Price} ر.س</option>
      <option value="custom">طلب مخصص</option>
    `;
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
  if (infoCards[0]) setTextIn(infoCards[0], 'p', c.contactPhone);
  if (infoCards[1]) setTextIn(infoCards[1], 'p', c.contactEmail);
  if (infoCards[2]) setTextIn(infoCards[2], 'p', c.contactLocation);
  if (infoCards[3]) setTextIn(infoCards[3], 'p', c.contactHours);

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
  if (list && features.length) {
    // Keep disabled items if any, update the rest
    const checkSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
    list.innerHTML = features.map(f =>
      `<li>${checkSvg}${f.trim()}</li>`
    ).join('');
  }
}

// Admin auth helpers
function checkAdminPass(pass) {
  const saved = localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_PASS;
  return pass === saved;
}

function setAdminPass(newPass) {
  localStorage.setItem(ADMIN_PASS_KEY, newPass);
}

function isLoggedIn() {
  return sessionStorage.getItem('namaa_admin_logged') === '1';
}

function setLoggedIn(val) {
  if (val) sessionStorage.setItem('namaa_admin_logged', '1');
  else sessionStorage.removeItem('namaa_admin_logged');
}


// Shared content from Supabase. Local storage is only a non-authoritative fallback.
async function loadPublishedContent() {
  if (!window.namaaSupabase) { applyContent(); return getContent(); }
  const { data, error } = await window.namaaSupabase.from('site_content').select('content').eq('id','main').maybeSingle();
  if (error) { console.error('NAMAA CMS:', error.message); applyContent(); return getContent(); }
  if (data?.content) {
    const merged={...DEFAULT_CONTENT,...data.content};
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(merged)); } catch (_) {}
    applyContent(); return merged;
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
