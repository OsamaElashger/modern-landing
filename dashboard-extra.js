function dateKey(date) {
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

function agendaRows(tasks) {
  if (!tasks.length) return '<p class="empty">لا توجد مهام في هذا الموعد.</p>';
  return tasks
    .map((task) => {
      const project = projectById(task.project);
      const date = new Date(task.date + 'T12:00:00');
      const day = new Intl.DateTimeFormat('ar', { day: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('ar-u-ca-gregory', { month: 'short' }).format(
        date
      );
      return (
        '<button class="agenda-row" data-open-task="' +
        task.id +
        '">' +
        '<span class="date-tile"><b>' +
        day +
        '</b><small>' +
        month +
        '</small></span>' +
        '<span class="agenda-copy"><strong>' +
        escapeText(task.name) +
        '</strong><small>' +
        escapeText(project ? project.name : 'بدون مشروع') +
        '</small></span>' +
        '<span class="badge ' +
        task.status +
        '">' +
        statusNames[task.status] +
        '</span></button>'
      );
    })
    .join('');
}

function renderAgenda() {
  const upcoming = data.tasks
    .filter((task) => task.status !== 'done')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  $('#agenda-list').innerHTML = agendaRows(upcoming);
}

function renderTeam() {
  $('#team-grid').innerHTML = people
    .map((person, index) => {
      const tasks = data.tasks.filter((task) => task.person === index);
      const done = tasks.filter((task) => task.status === 'done').length;
      const open = tasks.length - done;
      const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
      return (
        '<button class="team-card" data-person="' +
        index +
        '">' +
        '<div class="team-person"><span class="avatar avatar-' +
        person.color +
        '">' +
        person.initial +
        '</span><span><strong>' +
        person.name +
        '</strong><small>' +
        roles[index] +
        '</small></span></div>' +
        '<div class="team-stats"><span>مفتوحة <b>' +
        number(open) +
        '</b></span>' +
        '<span>مكتملة <b>' +
        number(done) +
        '</b></span></div>' +
        '<div class="progress-row"><span>نسبة الإكمال</span><b>' +
        number(percent) +
        '٪</b></div>' +
        '<div class="progress-track"><span class="progress-fill" style="width:' +
        percent +
        '%"></span></div>' +
        '<span class="team-link">عرض المهام ↖</span></button>'
      );
    })
    .join('');
}

function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  $('#month-title').textContent = new Intl.DateTimeFormat('ar-u-ca-gregory', {
    month: 'long',
    year: 'numeric'
  }).format(calendarMonth);
  const weekdays = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const offset = (calendarMonth.getDay() + 1) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  let cells = weekdays.map((day) => '<div class="weekday">' + day + '</div>').join('');
  for (let i = 0; i < offset; i++) cells += '<div class="calendar-blank"></div>';
  for (let day = 1; day <= days; day++) {
    const key = dateKey(new Date(year, month, day));
    const count = data.tasks.filter((task) => task.date === key).length;
    cells +=
      '<button class="calendar-day ' +
      (key === dateOffset(0) ? 'today' : '') +
      '" data-day="' +
      key +
      '" aria-pressed="' +
      (key === selectedDay) +
      '">' +
      '<b>' +
      number(day) +
      '</b>' +
      (count ? '<small>' + number(count) + ' مهام</small>' : '') +
      '</button>';
  }
  const trailing = (7 - ((offset + days) % 7)) % 7;
  for (let i = 0; i < trailing; i++) cells += '<div class="calendar-blank"></div>';
  $('#calendar-grid').innerHTML = cells;
  const selected = new Date(selectedDay + 'T12:00:00');
  $('#calendar-day-title').textContent =
    'مهام ' +
    new Intl.DateTimeFormat('ar-u-ca-gregory', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(selected);
  $('#day-list').innerHTML = agendaRows(
    data.tasks.filter((task) => task.date === selectedDay)
  );
}

function renderBreakdown() {
  $('#breakdown-list').innerHTML = data.projects
    .map((project, index) => {
      const tasks = data.tasks.filter((task) => task.project === project.id);
      const done = tasks.filter((task) => task.status === 'done').length;
      return (
        '<button class="breakdown-row" data-project-link="' +
        project.id +
        '" style="--accent-row:' +
        colors[index % colors.length] +
        '">' +
        '<span><strong>' +
        escapeText(project.name) +
        '</strong><small>' +
        projectOwner(project).name +
        ' · ' +
        formatDate(projectDeadline(project)) +
        '</small></span>' +
        '<span class="breakdown-bar"><i style="width:' +
        project.progress +
        '%"></i></span>' +
        '<b>' +
        number(project.progress) +
        '٪</b><small>' +
        number(done) +
        ' / ' +
        number(tasks.length) +
        ' مهام مكتملة</small></button>'
      );
    })
    .join('');
}

function renderProjectDetail(project) {
  const panel = $('#project-detail');
  panel.hidden = !project;
  if (!project) {
    panel.innerHTML = '';
    return;
  }
  panel.innerHTML =
    '<div><span class="overline">تفاصيل المشروع</span><strong>' +
    escapeText(project.name) +
    '</strong><small>' +
    escapeText(project.description || 'مشروع جديد') +
    '</small></div><div><small>المسؤول</small><b>' +
    projectOwner(project).name +
    '</b></div><div><small>الموعد المستهدف</small><b>' +
    formatDate(projectDeadline(project)) +
    '</b></div><div><small>التقدم</small><b>' +
    number(project.progress) +
    '٪</b></div><button class="text-button" data-edit-project="' +
    project.id +
    '">تعديل المشروع</button>';
}

function openProjectForm(project = null) {
  editingProject = project ? project.id : null;
  $('#project-form').reset();
  $('#project-form .dialog-head h2').textContent = project ? 'تعديل المشروع' : 'إضافة مشروع';
  $('#project-form button[type="submit"]').textContent = project
    ? 'حفظ المشروع'
    : 'إضافة المشروع';
  $('#project-title').value = project ? project.name : '';
  $('#project-description').value = project ? project.description : '';
  $('#project-owner').value = String(project ? (project.owner ?? 0) : 0);
  $('#project-deadline').value = project ? projectDeadline(project) : dateOffset(30);
  $('#project-progress').value = project ? project.progress : 0;
  $('#project-dialog').showModal();
}

function showProjectTasks(id) {
  selectedProject = id;
  selectedPerson = null;
  $('#search').value = '';
  $('#task-filter').value = 'all';
  changeView('tasks');
  renderTasks();
}

function renderDetails() {
  renderAgenda();
  renderTeam();
  renderCalendar();
  renderBreakdown();
}

function setupDetails() {
  const options = people
    .map((person, index) => '<option value="' + index + '">' + person.name + '</option>')
    .join('');
  $('#task-person').innerHTML = options;
  $('#project-owner').innerHTML = options;

  $('#open-calendar').addEventListener('click', () => changeView('calendar'));
  $('#team-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-person]');
    if (!button) return;
    selectedPerson = Number(button.dataset.person);
    selectedProject = null;
    $('#search').value = '';
    $('#task-filter').value = 'all';
    changeView('tasks');
    renderTasks();
  });
  $('#breakdown-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-project-link]');
    if (button) showProjectTasks(Number(button.dataset.projectLink));
  });
  $('#project-detail').addEventListener('click', (event) => {
    const button = event.target.closest('[data-edit-project]');
    if (button) openProjectForm(projectById(button.dataset.editProject));
  });
  ['#agenda-list', '#day-list'].forEach((selector) => {
    $(selector).addEventListener('click', (event) => {
      const button = event.target.closest('[data-open-task]');
      if (!button) return;
      const task = data.tasks.find((item) => item.id === Number(button.dataset.openTask));
      if (!task) return;
      selectedProject = null;
      selectedPerson = null;
      $('#search').value = task.name;
      $('#task-filter').value = 'all';
      changeView('tasks');
      renderTasks();
    });
  });
  function moveMonth(amount) {
    calendarMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + amount,
      1
    );
    selectedDay = dateKey(calendarMonth);
    renderCalendar();
  }
  $('#previous-month').addEventListener('click', () => moveMonth(-1));
  $('#next-month').addEventListener('click', () => moveMonth(1));
  $('#current-month').addEventListener('click', () => {
    const today = new Date();
    calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedDay = dateKey(today);
    renderCalendar();
  });
  $('#calendar-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-day]');
    if (!button) return;
    selectedDay = button.dataset.day;
    renderCalendar();
  });
}
