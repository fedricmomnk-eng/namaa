// Apply saved content from admin panel
if (typeof loadPublishedContent === 'function') loadPublishedContent();

// Header scroll effect
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

menuToggle.addEventListener('click', () => {
  nav.classList.toggle('open');
  menuToggle.classList.toggle('active');
});

// Close menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.classList.remove('active');
  });
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) {
      if (scrollY >= top && scrollY < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
});

// Contact form: store real requests in Supabase
const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn=contactForm.querySelector('button[type="submit"]');
  const original=btn.textContent; btn.disabled=true; btn.textContent='جاري إرسال الطلب...';
  try {
    await submitLead({
      name:contactForm.querySelector('[name="name"]').value.trim(),
      phone:contactForm.querySelector('[name="phone"]').value.trim(),
      email:contactForm.querySelector('[name="email"]').value.trim(),
      package:contactForm.querySelector('[name="package"]').value,
      message:contactForm.querySelector('[name="message"]').value.trim()
    });
    btn.textContent='تم استلام طلبك بنجاح ✓'; contactForm.reset();
  } catch(err) {
    console.error(err); btn.textContent='تعذر الإرسال — حاول مرة أخرى';
    alert(err.message || 'تعذر إرسال الطلب. حاول مرة أخرى.');
  } finally { setTimeout(()=>{btn.textContent=original;btn.disabled=false;},3000); }
});

// Smooth reveal animations
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.service-card, .package-card, .portfolio-card, .why-card, .info-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

// Add revealed styles dynamically
const style = document.createElement('style');
style.textContent = `
  .revealed {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(style);
