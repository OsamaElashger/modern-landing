const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#site-nav');
const projectDialog = document.querySelector('#project-dialog');
const contactDialog = document.querySelector('#contact-dialog');
const contactForm = document.querySelector('#contact-form');

const projects = {
  noor: {
    name: 'نور للعناية',
    type: 'هوية وتغليف',
    description:
      'هوية دافئة لمنتجات العناية اليومية. جمعنا بين ألوان مستوحاة من الشمس وتغليف بسيط يبرز اسم العلامة على الرف.',
    image: 'assets/noor.svg'
  },
  safr: {
    name: 'منصة سفر',
    type: 'تصميم رقمي',
    description:
      'نظام بصري لواجهة تخطيط الرحلات، يضع الوجهات والمعلومات الأساسية في مسار واضح يسهل استكشافه.',
    image: 'assets/safr.svg'
  },
  mawj: {
    name: 'موج الثقافية',
    type: 'توجيه إبداعي',
    description:
      'اتجاه بصري لبرنامج ثقافي يعتمد على إيقاع الخطوط المتحركة وتطبيقات مرنة للمطبوعات والمحتوى الرقمي.',
    image: 'assets/mawj.svg'
  }
};

function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    if (!project) return;
    document.querySelector('#project-name').textContent = project.name;
    document.querySelector('#project-type').textContent = project.type;
    document.querySelector('#project-description').textContent = project.description;
    document.querySelector('#project-image').src = project.image;
    projectDialog.showModal();
  });
});

document.querySelectorAll('[data-contact]').forEach((button) => {
  button.addEventListener('click', () => {
    closeMenu();
    document.querySelector('#form-status').textContent = '';
    contactDialog.showModal();
  });
});
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
[projectDialog, contactDialog].forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  const brief = [
    'موجز مشروع — أثر',
    '',
    'الاسم: ' + fields.get('name'),
    'البريد الإلكتروني: ' + fields.get('email'),
    'نوع المشروع: ' + fields.get('type'),
    '',
    'التفاصيل',
    fields.get('brief')
  ].join('\n');
  const file = new Blob([brief], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'athar-project-brief.txt';
  link.click();
  URL.revokeObjectURL(url);
  document.querySelector('#form-status').textContent = 'تم تجهيز الموجز للتنزيل.';
});

const services = [...document.querySelectorAll('.service-list details')];
services.forEach((service) => {
  service.addEventListener('toggle', () => {
    if (!service.open) return;
    services.forEach((other) => {
      if (other !== service) other.open = false;
    });
  });
});

if (
  'IntersectionObserver' in window &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  document
    .querySelectorAll('.work-card, .services-intro, .about-layout')
    .forEach((element) => {
      observer.observe(element);
    });
}

document.querySelector('#year').textContent = new Date().getFullYear();
