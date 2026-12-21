const icons = {
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  folder:
    '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  'check-square': '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
  chart: '<path d="M4 20V4m0 16h16M8 16v-4m5 4V8m5 8V5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM9 21h6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  sparkles: '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M10 9v11"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  pen: '<path d="m4 20 4-1 12-12-3-3L5 16l-1 4ZM14 7l3 3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'
};

function icon(name) {
  return (
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (icons[name] || '') +
    '</svg>'
  );
}

function addIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const number = (value) => new Intl.NumberFormat('ar').format(value);
const storageKey = 'madar-dashboard-demo-v1';
const statusNames = { todo: 'قيد الانتظار', progress: 'قيد التنفيذ', done: 'مكتملة' };
const colors = ['#62d9b8', '#6ec9ed', '#f0d197', '#75d9b0'];
const projectIcons = ['layout', 'phone', 'pen', 'folder'];
const people = [
  { name: 'أحمد سالم', initial: 'أ', color: 'jade' },
  { name: 'سارة علي', initial: 'س', color: 'gold' },
  { name: 'عمر حسن', initial: 'ع', color: 'blue' },
  { name: 'ليان محمد', initial: 'ل', color: 'jade' },
  { name: 'يوسف خالد', initial: 'ي', color: 'gold' },
  { name: 'ريم ناصر', initial: 'ر', color: 'blue' }
];
const roles = [
  'مدير الفريق',
  'مصممة واجهات',
  'مطور تطبيقات',
  'مصممة تجربة المستخدم',
  'مطور ويب',
  'مختصة الهوية'
];

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

function initialData() {
  return {
    projects: [
      {
        id: 1,
        name: 'منصة إدارة المحتوى',
        description: 'تصميم وتطوير تجربة الويب',
        progress: 78,
        owner: 1,
        deadline: dateOffset(14)
      },
      {
        id: 2,
        name: 'تطبيق مدار للجوال',
        description: 'تطوير تجربة التطبيق للجوال',
        progress: 54,
        owner: 2,
        deadline: dateOffset(25)
      },
      {
        id: 3,
        name: 'الهوية البصرية',
        description: 'تصميم نظام الهوية للعلامة',
        progress: 32,
        owner: 5,
        deadline: dateOffset(35)
      }
    ],
    tasks: [
      {
        id: 1,
        name: 'مراجعة واجهات الصفحة الرئيسية',
        project: 1,
        person: 1,
        status: 'progress',
        date: dateOffset(2)
      },
      {
        id: 2,
        name: 'تصميم شاشة الإشعارات',
        project: 2,
        person: 0,
        status: 'todo',
        date: dateOffset(3)
      },
      {
        id: 3,
        name: 'تحديث دليل الألوان',
        project: 3,
        person: 2,
        status: 'done',
        date: dateOffset(-1)
      },
      {
        id: 4,
        name: 'تجهيز مكونات التصميم',
        project: 1,
        person: 0,
        status: 'progress',
        date: dateOffset(4)
      },
      {
        id: 5,
        name: 'اعتماد الشعار النهائي',
        project: 3,
        person: 1,
        status: 'done',
        date: dateOffset(-2)
      },
      {
        id: 6,
        name: 'اختبار تجربة النشر',
        project: 1,
        person: 4,
        status: 'todo',
        date: dateOffset(1)
      },
      {
        id: 7,
        name: 'مراجعة مسار المستخدم',
        project: 2,
        person: 3,
        status: 'progress',
        date: dateOffset(5)
      },
      {
        id: 8,
        name: 'تحضير ملفات الخطوط',
        project: 3,
        person: 5,
        status: 'todo',
        date: dateOffset(7)
      },
      {
        id: 9,
        name: 'تحديث صفحة التقارير',
        project: 1,
        person: 4,
        status: 'progress',
        date: dateOffset(6)
      },
      {
        id: 10,
        name: 'مراجعة شاشات الدخول',
        project: 2,
        person: 1,
        status: 'done',
        date: dateOffset(-3)
      },
      {
        id: 11,
        name: 'توثيق مكونات الهوية',
        project: 3,
        person: 5,
        status: 'todo',
        date: dateOffset(9)
      },
      {
        id: 12,
        name: 'اختبار عرض الهاتف',
        project: 2,
        person: 2,
        status: 'progress',
        date: dateOffset(11)
      }
    ],
    activity: [
      { text: 'تم تحديث تقدم منصة إدارة المحتوى', icon: 'chart', time: 'منذ ١٥ دقيقة' },
      { text: 'اكتملت مهمة تحديث دليل الألوان', icon: 'check', time: 'منذ ساعة' },
      { text: 'تمت إضافة مهمة تصميم شاشة الإشعارات', icon: 'plus', time: 'منذ ساعتين' }
    ],
    read: false
  };
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (
      saved &&
      Array.isArray(saved.projects) &&
      Array.isArray(saved.tasks) &&
      Array.isArray(saved.activity)
    ) {
      return saved;
    }
  } catch {
    // The demo still works when browser storage is unavailable.
  }
  return initialData();
}

let data = loadData();
let view = 'overview';
let selectedProject = null;
let selectedPerson = null;
let editingProject = null;
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDay = dateOffset(0);
let toastTimer;
const viewNames = {
  overview: 'نظرة عامة',
  projects: 'المشاريع',
  tasks: 'المهام',
  team: 'الفريق',
  calendar: 'التقويم',
  reports: 'التقارير'
};
const viewDescriptions = {
  projects: 'تابع تقدم مشاريع الفريق وأضف مشاريع جديدة.',
  tasks: 'راجع المهام وحدد ما اكتمل منها.',
  team: 'تابع توزيع المهام ومسؤوليات أعضاء الفريق.',
  calendar: 'استعرض مواعيد المهام على مدار الشهر.',
  reports: 'استعرض مؤشرات الأداء ونشاط الفريق عبر الفترات المختلفة.'
};

function saveData() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    showToast('تعذر حفظ التغييرات بعد إغلاق الصفحة');
  }
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function addActivity(text, iconName) {
  data.activity.unshift({ text, icon: iconName, time: 'الآن' });
  data.activity = data.activity.slice(0, 12);
}

function escapeText(value) {
  const element = document.createElement('span');
  element.textContent = String(value);
  return element.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function projectById(id) {
  return data.projects.find((project) => project.id === Number(id));
}

function projectOwner(project) {
  return people[project.owner ?? 0] || people[0];
}

function projectDeadline(project) {
  return project.deadline || dateOffset(14);
}

function formatDate(value) {
  const date = new Date(value + 'T12:00:00');
  return new Intl.DateTimeFormat('ar-u-ca-gregory', { day: 'numeric', month: 'short' }).format(
    date
  );
}

function sparkline(index) {
  const lines = [
    'M2 23 L12 19 22 21 32 12 42 15 52 8 62 10 70 3',
    'M2 22 L12 23 22 16 32 18 42 11 52 14 62 6 70 8',
    'M2 23 L12 17 22 19 32 13 42 15 52 8 62 10 70 4',
    'M2 20 L12 21 22 15 32 16 42 10 52 12 62 8 70 5'
  ];
  return (
    '<svg class="sparkline" viewBox="0 0 72 28" aria-hidden="true">' +
    '<path d="' +
    lines[index] +
    '" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>'
  );
}

function renderMetrics() {
  const openTasks = data.tasks.filter((task) => task.status !== 'done').length;
  const average = data.projects.length
    ? Math.round(
        data.projects.reduce((sum, project) => sum + project.progress, 0) /
          data.projects.length
      )
    : 0;
  const metrics = [
    {
      label: 'المشاريع النشطة',
      value: number(data.projects.length),
      icon: 'folder',
      note: 'ضمن مساحة العمل'
    },
    {
      label: 'المهام المفتوحة',
      value: number(openTasks),
      icon: 'check-square',
      note: 'تحتاج إلى متابعة'
    },
    {
      label: 'معدل الإنجاز',
      value: number(average) + '٪',
      icon: 'target',
      note: 'متوسط تقدم المشاريع'
    },
    { label: 'أعضاء الفريق', value: number(6), icon: 'users', note: 'أعضاء مساحة العمل' }
  ];
  $('#metric-grid').innerHTML = metrics
    .map(
      (metric, index) =>
        '<article class="metric" style="--accent:' +
        colors[index] +
        '">' +
        '<div class="metric-top"><span class="metric-icon">' +
        icon(metric.icon) +
        '</span></div>' +
        '<div class="metric-label">' +
        metric.label +
        '</div>' +
        '<div class="metric-bottom"><strong class="metric-value">' +
        metric.value +
        '</strong>' +
        sparkline(index) +
        '</div>' +
        '<div class="metric-foot">' +
        metric.note +
        '</div></article>'
    )
    .join('');
  $('#project-count').textContent = number(data.projects.length);
  $('#task-count').textContent = number(openTasks);
}

const chartData = {
  7: [14, 22, 18, 30, 26, 35, 41],
  30: [38, 55, 48, 69, 62, 84, 92],
  90: [80, 105, 96, 130, 121, 155, 172]
};

function renderChart() {
  const period = Number($('#period').value);
  const values = chartData[period];
  const max = Math.ceil(Math.max(...values) / 4) * 4;
  const points = values.map((value, index) => ({
    x: 42 + (index * 530) / (values.length - 1),
    y: 170 - (value / max) * 145
  }));
  let line = 'M' + points[0].x + ' ' + points[0].y;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];
    const middle = (previous.x + current.x) / 2;
    line +=
      ' C' +
      middle +
      ' ' +
      previous.y +
      ' ' +
      middle +
      ' ' +
      current.y +
      ' ' +
      current.x +
      ' ' +
      current.y;
  }
  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const y = 170 - (i * 145) / 4;
    grid +=
      '<line class="grid-line" x1="42" y1="' +
      y +
      '" x2="572" y2="' +
      y +
      '"/>' +
      '<text x="32" y="' +
      (y + 4) +
      '" text-anchor="end">' +
      number((max * i) / 4) +
      '</text>';
  }
  let labels = '';
  points.forEach((point, index) => {
    const daysAgo = Math.round(
      ((values.length - 1 - index) * (period - 1)) / (values.length - 1)
    );
    const label =
      period === 7
        ? new Intl.DateTimeFormat('ar', { weekday: 'short' }).format(
            new Date(dateOffset(-daysAgo) + 'T12:00:00')
          )
        : formatDate(dateOffset(-daysAgo));
    labels += '<text x="' + point.x + '" y="197" text-anchor="middle">' + label + '</text>';
  });
  const total = values.reduce((sum, value) => sum + value, 0);
  $('#activity-total').textContent = number(total);
  const change = Math.round(((values[6] - values[5]) / values[5]) * 100);
  $('#chart-trend').textContent = '↗ ' + number(change) + '٪';
  $('#chart-wrap').innerHTML =
    '<svg viewBox="0 0 600 210" role="img" aria-label="نشاط الفريق، ' +
    number(total) +
    ' مهمة">' +
    '<defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">' +
    '<stop stop-color="#8cf4e8" stop-opacity=".38"/><stop offset="1" stop-color="#8cf4e8" stop-opacity="0"/>' +
    '</linearGradient></defs>' +
    grid +
    '<path d="' +
    line +
    ' L572 170 L42 170 Z" fill="url(#chart-fill)"/>' +
    '<path d="' +
    line +
    '" fill="none" stroke="#a0f6ec" stroke-width="3" stroke-linecap="round"/>' +
    points
      .map(
        (point, index) =>
          '<circle cx="' +
          point.x +
          '" cy="' +
          point.y +
          '" r="7" fill="transparent" data-value="' +
          values[index] +
          '"/>'
      )
      .join('') +
    '<circle cx="' +
    points[6].x +
    '" cy="' +
    points[6].y +
    '" r="4" fill="#c9faf4"/>' +
    labels +
    '</svg>' +
    '<div class="chart-tip" hidden></div>';
}

function renderProjects() {
  $('#project-list').innerHTML = data.projects
    .map(
      (project, index) =>
        '<button class="project-card" data-project="' +
        project.id +
        '" style="--accent:' +
        colors[index % colors.length] +
        '">' +
        '<div class="project-top"><span class="project-icon">' +
        icon(projectIcons[index % projectIcons.length]) +
        '</span>' +
        '<div><div class="project-name">' +
        escapeText(project.name) +
        '</div>' +
        '<div class="project-meta">' +
        escapeText(project.description || 'مشروع جديد') +
        '</div></div></div>' +
        '<div class="progress-row"><span>التقدم</span><b>' +
        number(project.progress) +
        '٪</b></div>' +
        '<div class="progress-track"><span class="progress-fill" style="width:' +
        project.progress +
        '%"></span></div></button>'
    )
    .join('');
}

function renderTasks() {
  const search = $('#search').value.trim().toLowerCase();
  const filter = $('#task-filter').value;
  const matching = data.tasks.filter(
    (task) =>
      (!search || task.name.toLowerCase().includes(search)) &&
      (filter === 'all' || task.status === filter) &&
      (selectedProject === null || task.project === selectedProject) &&
      (selectedPerson === null || task.person === selectedPerson)
  );
  const tasks =
    view === 'overview' && !search && filter === 'all' ? matching.slice(0, 5) : matching;
  $('#task-list').innerHTML = tasks
    .map((task) => {
      const project = projectById(task.project);
      const person = people[task.person] || people[0];
      const done = task.status === 'done';
      return (
        '<tr><td>' +
        escapeText(task.name) +
        '</td><td>' +
        escapeText(project ? project.name : 'بدون مشروع') +
        '</td>' +
        '<td><div class="assignee"><span class="avatar avatar-' +
        person.color +
        '">' +
        person.initial +
        '</span>' +
        person.name +
        '</div></td>' +
        '<td><select class="badge ' +
        task.status +
        '" data-status="' +
        task.id +
        '" aria-label="حالة ' +
        escapeText(task.name) +
        '">' +
        Object.entries(statusNames)
          .map(
            ([key, label]) =>
              '<option value="' +
              key +
              '"' +
              (task.status === key ? ' selected' : '') +
              '>' +
              label +
              '</option>'
          )
          .join('') +
        '</select></td>' +
        '<td>' +
        formatDate(task.date) +
        '</td><td><button class="task-check ' +
        (done ? 'checked' : '') +
        '" data-task="' +
        task.id +
        '" aria-label="' +
        (done ? 'إعادة فتح المهمة' : 'إكمال المهمة') +
        '" aria-pressed="' +
        done +
        '">' +
        (done ? icon('check') : '') +
        '</button></td></tr>'
      );
    })
    .join('');
  $('#empty-tasks').hidden = tasks.length > 0;
  const project = projectById(selectedProject);
  const person = selectedPerson !== null ? people[selectedPerson] : null;
  $('#project-filter').hidden = !project && !person;
  $('#project-filter').textContent = project
    ? project.name + ' ×'
    : person
      ? person.name + ' ×'
      : '';
  renderProjectDetail(project);
}

function renderActivity() {
  $('#activity-list').innerHTML = data.activity
    .slice(0, 6)
    .map(
      (item) =>
        '<article class="activity-item"><span class="activity-icon">' +
        icon(item.icon) +
        '</span>' +
        '<div><p>' +
        escapeText(item.text) +
        '</p><small>' +
        escapeText(item.time) +
        '</small></div></article>'
    )
    .join('');
  $('#notification-list').innerHTML = data.activity
    .slice(0, 3)
    .map(
      (item) =>
        '<div class="notice ' +
        (data.read ? 'read' : '') +
        '">' +
        icon(item.icon) +
        '<div>' +
        escapeText(item.text) +
        '<small>' +
        escapeText(item.time) +
        '</small></div></div>'
    )
    .join('');
  $('#unread-dot').hidden = data.read;
}

function renderWorkload() {
  const states = [
    { key: 'done', color: '#69d8ac' },
    { key: 'progress', color: '#62d9b8' },
    { key: 'todo', color: '#657c9c' }
  ];
  const total = data.tasks.length;
  let start = 0;
  const segments = states.map((state) => {
    const count = data.tasks.filter((task) => task.status === state.key).length;
    const end = start + (total ? (count / total) * 100 : 0);
    const segment = state.color + ' ' + start + '% ' + end + '%';
    start = end;
    return { ...state, count, segment };
  });
  $('#workload-total').textContent = number(total);
  $('#workload-donut').style.background = total
    ? 'conic-gradient(' + segments.map((state) => state.segment).join(', ') + ')'
    : '#2b3542';
  $('#workload-legend').innerHTML = segments
    .map(
      (state) =>
        '<div><i style="background:' +
        state.color +
        '"></i><span>' +
        statusNames[state.key] +
        '</span><b>' +
        number(state.count) +
        '</b></div>'
    )
    .join('');
}

function render() {
  renderMetrics();
  renderProjects();
  renderTasks();
  renderActivity();
  renderWorkload();
  renderDetails();
}

function closeMenu() {
  $('#sidebar').classList.remove('is-open');
  $('.sidebar-overlay').hidden = true;
  $('.mobile-menu').setAttribute('aria-expanded', 'false');
}

function closePopovers() {
  $('#notification-panel').hidden = true;
  $('#profile-panel').hidden = true;
  $('#notifications').setAttribute('aria-expanded', 'false');
  $('#profile').setAttribute('aria-expanded', 'false');
}

function changeView(next) {
  view = next;
  document.body.dataset.view = next;
  $('#current-view').textContent = viewNames[next];
  $('#view-heading').hidden = next === 'overview';
  $('#view-title').textContent = viewNames[next];
  $('#view-description').textContent = viewDescriptions[next] || '';
  $$('.side-nav button').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === next);
    if (button.dataset.view === next) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  $('#welcome').hidden = next !== 'overview';
  $('#metrics-section').hidden = next !== 'overview' && next !== 'reports';
  $('#analytics-grid').hidden = !['overview', 'projects', 'reports'].includes(next);
  $('#chart-panel').hidden = next === 'projects';
  $('#projects-panel').hidden = next === 'reports';
  $('#tasks-panel').hidden = !['overview', 'tasks'].includes(next);
  $('#activity-panel').hidden = next !== 'overview';
  $('#insights-grid').hidden = !['overview', 'reports'].includes(next);
  $('#agenda-panel').hidden = next !== 'overview';
  $('#team-panel').hidden = next !== 'team';
  $('#calendar-panel').hidden = next !== 'calendar';
  $('#breakdown-panel').hidden = next !== 'reports';
  $('#all-tasks').hidden = next !== 'overview';
  $('#all-projects').hidden = next === 'projects';
  $('#add-project').hidden = next !== 'projects';
  $('.task-head h2').textContent = next === 'tasks' ? 'جميع المهام' : 'المهام الأخيرة';
  closeMenu();
  closePopovers();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('[data-view]')
  .filter((element) => element.tagName === 'BUTTON')
  .forEach((button) => {
    button.addEventListener('click', () => {
      selectedProject = null;
      selectedPerson = null;
      $('#search').value = '';
      $('#task-filter').value = 'all';
      changeView(button.dataset.view);
      renderTasks();
    });
  });
$('#all-projects').addEventListener('click', () => changeView('projects'));
$('#project-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-project]');
  if (!button) return;
  selectedProject = Number(button.dataset.project);
  selectedPerson = null;
  $('#search').value = '';
  $('#task-filter').value = 'all';
  changeView('tasks');
  renderTasks();
});
$('#project-filter').addEventListener('click', () => {
  selectedProject = null;
  selectedPerson = null;
  renderTasks();
});
$('#task-filter').addEventListener('change', renderTasks);
$('#all-tasks').addEventListener('click', () => {
  selectedProject = null;
  selectedPerson = null;
  $('#search').value = '';
  $('#task-filter').value = 'all';
  changeView('tasks');
  renderTasks();
});
$('#search').addEventListener('input', () => {
  if (view !== 'tasks') changeView('tasks');
  renderTasks();
});
document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName) &&
    !$('dialog[open]')
  ) {
    event.preventDefault();
    $('#search').focus();
  }
  if (event.key === 'Escape') {
    closeMenu();
    closePopovers();
  }
});
$('#task-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-task]');
  if (!button) return;
  const task = data.tasks.find((item) => item.id === Number(button.dataset.task));
  if (!task) return;
  task.status = task.status === 'done' ? 'progress' : 'done';
  addActivity(
    (task.status === 'done' ? 'اكتملت مهمة ' : 'أعيد فتح مهمة ') + task.name,
    'check'
  );
  saveData();
  render();
  showToast(task.status === 'done' ? 'تم إكمال المهمة' : 'تمت إعادة فتح المهمة');
});
$('#task-list').addEventListener('change', (event) => {
  const select = event.target.closest('[data-status]');
  if (!select) return;
  const task = data.tasks.find((item) => item.id === Number(select.dataset.status));
  if (!task) return;
  task.status = select.value;
  addActivity('تم تحديث حالة ' + task.name, 'check');
  saveData();
  render();
  showToast('تم تحديث حالة المهمة');
});

$('#period').addEventListener('change', renderChart);
$('#chart-wrap').addEventListener('pointermove', (event) => {
  const tip = $('#chart-wrap .chart-tip');
  if (!tip) return;
  const value = event.target.dataset.value;
  tip.hidden = !value;
  if (value) tip.textContent = number(Number(value)) + ' مهمة';
});
$('#chart-wrap').addEventListener('pointerleave', () => {
  const tip = $('#chart-wrap .chart-tip');
  if (tip) tip.hidden = true;
});

$('.mobile-menu').addEventListener('click', () => {
  $('#sidebar').classList.add('is-open');
  $('.sidebar-overlay').hidden = false;
  $('.mobile-menu').setAttribute('aria-expanded', 'true');
});
$('.sidebar-overlay').addEventListener('click', closeMenu);

function togglePopover(panelId, buttonId) {
  const wasOpen = !$(panelId).hidden;
  closePopovers();
  $(panelId).hidden = wasOpen;
  $(buttonId).setAttribute('aria-expanded', String(!wasOpen));
}
$('#notifications').addEventListener('click', () =>
  togglePopover('#notification-panel', '#notifications')
);
$('#profile').addEventListener('click', () => togglePopover('#profile-panel', '#profile'));
document.addEventListener('click', (event) => {
  if (!event.target.closest('.popover-wrap')) closePopovers();
});
$('#read-all').addEventListener('click', () => {
  data.read = true;
  saveData();
  renderActivity();
  showToast('تم تحديد الإشعارات كمقروءة');
});
$('#reset-demo').addEventListener('click', () => {
  if (!confirm('هل تريد إعادة ضبط جميع البيانات التجريبية؟')) return;
  data = initialData();
  saveData();
  render();
  selectedProject = null;
  selectedPerson = null;
  $('#search').value = '';
  $('#task-filter').value = 'all';
  changeView('overview');
  renderTasks();
  showToast('تمت إعادة ضبط البيانات');
});

$('#add-task').addEventListener('click', () => {
  $('#task-form').reset();
  $('#task-project').innerHTML = data.projects
    .map(
      (project) =>
        '<option value="' + project.id + '">' + escapeText(project.name) + '</option>'
    )
    .join('');
  if (selectedProject !== null) $('#task-project').value = String(selectedProject);
  $('#task-person').value = String(selectedPerson ?? 0);
  $('#task-date').value = dateOffset(1);
  $('#task-dialog').showModal();
});
$('#close-dialog').addEventListener('click', () => $('#task-dialog').close());
$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#task-title').value.trim();
  if (!name) return;
  data.tasks.unshift({
    id: Date.now(),
    name,
    project: Number($('#task-project').value),
    person: Number($('#task-person').value),
    status: $('#new-task-status').value,
    date: $('#task-date').value
  });
  addActivity('تمت إضافة مهمة ' + name, 'plus');
  data.read = false;
  saveData();
  $('#task-dialog').close();
  $('#search').value = '';
  $('#task-filter').value = 'all';
  render();
  showToast('تمت إضافة المهمة');
});
$('#add-project').addEventListener('click', () => {
  openProjectForm();
});
$('#close-project').addEventListener('click', () => $('#project-dialog').close());
$('#project-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#project-title').value.trim();
  if (!name) return;
  const values = {
    name,
    description: $('#project-description').value.trim(),
    owner: Number($('#project-owner').value),
    deadline: $('#project-deadline').value,
    progress: Number($('#project-progress').value)
  };
  const project = projectById(editingProject);
  if (project) Object.assign(project, values);
  else data.projects.push({ id: Date.now(), ...values });
  addActivity((project ? 'تم تحديث مشروع ' : 'تمت إضافة مشروع ') + name, 'folder');
  data.read = false;
  saveData();
  $('#project-dialog').close();
  render();
  showToast(project ? 'تم تحديث المشروع' : 'تمت إضافة المشروع');
});

addIcons();
setupDetails();
$('#today').textContent = new Intl.DateTimeFormat('ar-u-ca-gregory', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}).format(new Date());
$('#today').dateTime = dateOffset(0);
changeView('overview');
renderChart();
render();
