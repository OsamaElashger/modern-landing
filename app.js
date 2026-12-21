const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  }
});

const steps = [
  ['ابدأ بمساحة لفريقك', 'أنشئ مساحة عمل باسم فريقك واجمع أعضاءه في مكان واحد.'],
  ['حوّل الأفكار إلى مهام', 'قسّم المشاريع إلى مهام وحدد المسؤوليات والمواعيد لكل عضو.'],
  ['راقب تقدم العمل', 'راجع تقارير النشاط ومؤشرات الإنجاز لتعرف الخطوة التالية.']
];
const tabs = [...document.querySelectorAll('[data-step]')];
function selectStep(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  const panel = document.querySelector('#step-panel');
  panel.setAttribute('aria-labelledby', tabs[index].id);
  const heading = document.createElement('h3');
  const description = document.createElement('p');
  heading.textContent = steps[index][0];
  description.textContent = steps[index][1];
  panel.replaceChildren(heading, description);
}
tabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener('click', () => selectStep(index));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next;
    if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = tabs.length - 1;
    } else {
      const direction = event.key === 'ArrowLeft' ? 1 : -1;
      next = (index + direction + tabs.length) % tabs.length;
    }
    selectStep(next);
    tabs[next].focus();
  });
});

const dialog = document.querySelector('#signup');
const form = document.querySelector('#signup-form');
const result = document.querySelector('#form-result');
let selectedPlan = '';
document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    selectedPlan = button.dataset.plan || '';
    form.reset();
    result.textContent = '';
    dialog.showModal();
  });
});
document.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  result.textContent = selectedPlan
    ? 'اكتملت معاينة باقة ' + selectedPlan + '.'
    : 'اكتملت معاينة التجربة بنجاح.';
});
document.querySelector('#year').textContent = new Date().getFullYear();
