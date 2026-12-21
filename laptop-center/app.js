const $ = selector => document.querySelector(selector);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const pages = [
  ['overview', 'نظرة عامة', 'grid'],
  ['performance', 'أداء الجهاز', 'pulse'],
  ['files', 'الملفات والمجلدات', 'folder'],
  ['mail', 'مركز Gmail', 'mail'],
  ['notifications', 'الإشعارات', 'bell'],
  ['applications', 'التطبيقات', 'apps'],
  ['preferences', 'التفضيلات', 'sliders']
];
const apps = [
  ['files', 'مستكشف الملفات', 'folder', 'استعرض ملفات ويندوز'],
  ['notepad', 'المفكرة', 'file', 'اكتب ملاحظات نصية'],
  ['calculator', 'الآلة الحاسبة', 'grid', 'إجراء العمليات الحسابية'],
  ['paint', 'الرسام', 'monitor', 'الرسم وتحرير الصور']
];
const tones = ['#eab07b', '#c88cb5', '#87c7bd', '#a6a7e6'];
let page = 'overview';
let stats = null;
let samples = [];
let online = false;
let directory = null;
let folderStack = [];
let fileEntries = [];
let mailItems = [];
let activity = readStore('md-activity', []);
let reminders = readStore('md-reminders', []);
let preferences = readStore('md-prefs', { accent: 'amber', compact: false, desktop: false });

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be disabled. */ }
}
function toast(message) {
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = message;
  $('#toasts').append(item);
  setTimeout(() => item.remove(), 4200);
}
function log(message, type = 'bell') {
  activity.unshift({ message, type, time: Date.now() });
  activity = activity.slice(0, 80);
  save('md-activity', activity);
  $('#bell-dot').hidden = false;
}
function timeLabel(time) {
  return new Intl.DateTimeFormat('ar', { hour: 'numeric', minute: '2-digit' }).format(new Date(time));
}
function bytes(value) {
  if (!Number.isFinite(value)) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let n = Math.max(0, value), unit = 0;
  while (n >= 1024 && unit < units.length - 1) { n /= 1024; unit++; }
  return n.toFixed(unit >= 3 ? 1 : 0) + ' ' + units[unit];
}
function duration(seconds) {
  const minutes = Math.floor(seconds / 60);
  return Math.floor(minutes / 60) + ' س ' + (minutes % 60) + ' د';
}
function tile(name, color = '') {
  return '<span class="tile-icon" style="' + (color ? '--tone:' + color : '') + '">' + icon(name) + '</span>';
}
function heading(title, description) {
  return '<div class="page-heading"><h1>' + title + '</h1><p>' + description + '</p></div>';
}
function dialog(title, html, setup) {
  $('#dialog-title').textContent = title;
  $('#dialog-body').innerHTML = html;
  if (!$('#dialog').open) $('#dialog').showModal();
  if (setup) setup($('#dialog-body'));
}
function closeDialog() { $('#dialog').close(); }
$('#dialog-close').onclick = closeDialog;
$('#dialog').addEventListener('click', event => {
  if (event.target === $('#dialog')) closeDialog();
});
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

function navigate(next) {
  if (!pages.some(item => item[0] === next)) return;
  page = next;
  $('.sidebar').classList.remove('open');
  $('#mobile-menu').setAttribute('aria-expanded', 'false');
  location.hash = next;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function renderNav() {
  $('#navigation').innerHTML = pages.map(([id, label, symbol]) =>
    '<button class="nav-item ' + (page === id ? 'active' : '') + '" data-page="' + id + '" ' +
    (page === id ? 'aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + label + '</span></button>').join('');
  $('#crumb').textContent = pages.find(item => item[0] === page)[1];
}
function orbitArt() {
  return '<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 340 220">' +
    '<defs><radialGradient id="orb"><stop stop-color="#f6c894"/><stop offset=".55" stop-color="#c38876"/><stop offset="1" stop-color="#754d61"/></radialGradient>' +
    '<linearGradient id="ring" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f8cf9c"/><stop offset=".5" stop-color="#c18ba6"/><stop offset="1" stop-color="#8a627e"/></linearGradient></defs>' +
    '<g opacity=".2" stroke="#e3a99e" fill="none"><circle cx="170" cy="110" r="91"/><circle cx="170" cy="110" r="103"/><path d="M33 110h274M170 4v212" stroke-dasharray="3 7"/></g>' +
    '<g class="orbit"><circle cx="170" cy="110" r="48" fill="url(#orb)"/>' +
    '<g fill="none" stroke="#f5c6a8" opacity=".38">' +
    Array.from({ length: 9 }, (_, i) => '<ellipse cx="170" cy="110" rx="' + (7 + i * 4.7) + '" ry="48"/>').join('') +
    '<path d="M122 110h96M127 92q43 14 86 0M127 128q43-14 86 0"/></g>' +
    '<g transform="rotate(-28 170 110)" fill="none" stroke="url(#ring)">' +
    Array.from({ length: 5 }, (_, i) => '<ellipse cx="170" cy="110" rx="' + (76 + i * 9) + '" ry="' + (19 + i * 3.5) + '" stroke-width="' + (i === 2 ? 3 : 1.5) + '"/>').join('') +
    '</g><circle cx="252" cy="65" r="4" fill="#f6c58f"/><circle cx="91" cy="145" r="3" fill="#eab07b"/></g></svg></div>';
}
function metric(id, label, symbol, color) {
  return '<article class="metric" style="--tone:' + color + '"><div class="metric-head"><span>' + label + '</span>' + tile(symbol, color) +
    '</div><div class="metric-value" id="val-' + id + '">—</div><div class="metric-note" id="note-' + id + '">جارٍ القراءة</div>' +
    (id !== 'uptime' ? '<div class="track"><i id="bar-' + id + '"></i></div>' : '<div class="track"><i id="bar-uptime" style="width:100%;opacity:.3"></i></div>') + '</article>';
}
function metricsGrid() {
  return '<div class="metrics">' + metric('cpu', 'المعالج', 'cpu', tones[0]) +
    metric('memory', 'الذاكرة', 'ram', tones[1]) + metric('disk', 'التخزين', 'disk', tones[2]) +
    metric('uptime', 'مدة التشغيل', 'clock', tones[3]) + '</div>';
}
function chart() {
  return '<svg class="chart" viewBox="0 0 500 165" preserveAspectRatio="none" aria-label="رسم استخدام المعالج والذاكرة">' +
    '<defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#eab07b" stop-opacity=".34"/><stop offset="1" stop-color="#eab07b" stop-opacity="0"/></linearGradient></defs>' +
    [15, 60, 105, 150].map(y => '<path d="M0 ' + y + 'H500" stroke="#514657" stroke-dasharray="4 5" opacity=".65"/>').join('') +
    '<path id="chart-area" fill="url(#chart-fill)"/><path id="chart-cpu" fill="none" stroke="#eab07b" stroke-width="2.5" vector-effect="non-scaling-stroke"/>' +
    '<path id="chart-memory" fill="none" stroke="#c88cb5" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>' +
    '<div class="chart-labels"><span>البداية</span><span>الآن</span></div>';
}
function chartCard() {
  return '<section class="card"><div class="card-head"><h2>اتجاه الأداء</h2><span class="muted">● المعالج <span style="color:#c88cb5">● الذاكرة</span></span></div>' + chart() + '</section>';
}
function quickCard() {
  const actions = [['files', 'استعراض الملفات', 'folder'], ['mail', 'فتح البريد', 'mail'], ['notifications', 'إضافة تذكير', 'bell'], ['applications', 'فتح تطبيق', 'apps']];
  return '<section class="card"><div class="card-head"><h2>إجراءات سريعة</h2></div><div class="actions-grid">' +
    actions.map(([id, label, symbol]) => '<button class="action-card" data-page="' + id + '">' + icon(symbol) + '<span>' + label + '</span></button>').join('') + '</div></section>';
}
function activityList(limit = 10) {
  if (!activity.length) return '<div class="empty">ستظهر هنا أحداث اللوحة عند استخدام وظائفها.</div>';
  return '<div class="row-list">' + activity.slice(0, limit).map(item =>
    '<div class="list-row">' + tile(item.type) + '<div class="row-copy"><b>' + esc(item.message) + '</b><small>نشاط محلي</small></div><span class="row-end">' + timeLabel(item.time) + '</span></div>').join('') + '</div>';
}
function overview() {
  const date = new Intl.DateTimeFormat('ar', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return '<section class="hero">' + orbitArt() + '<div class="hero-copy"><span class="eyebrow"><i class="live-dot"></i> ' + date +
    '</span><h1>مساحة جهازك، في مكان واحد</h1><p>تابع الأداء ونظّم ملفاتك وبريدك وافتح تطبيقاتك من لوحة واحدة.</p></div></section>' +
    '<div class="section-head"><h2>مؤشرات الجهاز</h2><span class="live"><i class="live-dot"></i><span id="connection">تحديث مباشر</span></span></div>' +
    metricsGrid() + '<div class="dashboard-grid">' + chartCard() + quickCard() + '</div>' +
    '<section class="card wide-card"><div class="card-head"><h2>آخر نشاط</h2><button class="chip" data-page="notifications">عرض الإشعارات ' + icon('arrow') + '</button></div>' + activityList(3) + '</section>';
}
function performance() {
  return heading('أداء الجهاز', 'قراءات مباشرة من ويندوز مع تفاصيل الموارد والعمليات.') +
    metricsGrid() + '<div class="dashboard-grid">' + chartCard() + '<section class="card"><div class="card-head"><h2>معلومات النظام</h2></div><div id="system-info"></div></section></div>' +
    '<section class="card wide-card"><div class="card-head"><h2>العمليات الأعلى استهلاكاً للذاكرة</h2><span class="muted">حتى 25 عملية</span></div><div id="process-list"></div></section>';
}
function updateMetrics() {
  if (!stats) return;
  const memory = Math.round((1 - stats.memory.free / stats.memory.total) * 100);
  const disk = stats.disk ? Math.round((1 - stats.disk.free / stats.disk.total) * 100) : 0;
  const values = {
    cpu: [stats.cpu + '%', stats.cores + ' نواة منطقية', stats.cpu],
    memory: [memory + '%', bytes(stats.memory.total - stats.memory.free) + ' / ' + bytes(stats.memory.total), memory],
    disk: [stats.disk ? disk + '%' : '—', stats.disk ? bytes(stats.disk.free) + ' متاح' : 'غير متاح', disk],
    uptime: [duration(stats.uptime), 'منذ تشغيل النظام', 100]
  };
  for (const [key, [value, note, percent]] of Object.entries(values)) {
    if ($('#val-' + key)) $('#val-' + key).textContent = value;
    if ($('#note-' + key)) $('#note-' + key).textContent = note;
    if ($('#bar-' + key)) $('#bar-' + key).style.width = percent + '%';
  }
  if ($('#connection')) $('#connection').textContent = online ? 'تحديث مباشر' : 'غير متصل';
  if ($('#system-info')) {
    const info = [['النظام', stats.platform + ' ' + stats.release], ['المعمارية', stats.architecture], ['المعالج', stats.processor], ['الأنوية المنطقية', stats.cores]];
    $('#system-info').innerHTML = info.map(([label, value]) => '<div class="list-row"><div class="row-copy"><small>' + esc(label) + '</small><b>' + esc(value) + '</b></div></div>').join('');
  }
  if ($('#process-list')) {
    $('#process-list').innerHTML = stats.processes.length ? stats.processes.map(p =>
      '<div class="list-row">' + tile('apps') + '<div class="row-copy"><b dir="ltr">' + esc(p.name) +
      '</b><small>PID ' + esc(p.pid) + '</small></div><span class="row-end">' + bytes(p.memory) + '</span></div>').join('') :
      '<div class="empty">قائمة العمليات غير متاحة حالياً.</div>';
  }
  drawChart();
}
function drawChart() {
  if (!$('#chart-cpu') || !samples.length) return;
  const line = key => samples.map((s, i) => (i ? 'L' : 'M') + (i * 500 / Math.max(1, samples.length - 1)).toFixed(1) + ' ' + (150 - s[key] * 1.35).toFixed(1)).join(' ');
  const cpu = line('cpu');
  $('#chart-cpu').setAttribute('d', cpu);
  $('#chart-memory').setAttribute('d', line('memory'));
  $('#chart-area').setAttribute('d', cpu + ' L500 165 L0 165 Z');
}
async function refresh() {
  try {
    const response = await fetch('/api/metrics', { cache: 'no-store' });
    if (!response.ok) throw new Error('Unavailable');
    stats = await response.json();
    online = true;
    samples.push({ cpu: stats.cpu, memory: Math.round((1 - stats.memory.free / stats.memory.total) * 100) });
    if (samples.length > 60) samples.shift();
    updateMetrics();
  } catch {
    online = false;
    if ($('#connection')) $('#connection').textContent = 'غير متصل';
  }
}

function filesPage() {
  return heading('الملفات والمجلدات', 'اختر مجلداً من جهازك لتصفحه وإنشاء ملفات نصية ومجلدات داخله.') +
    '<section class="card"><div class="button-row"><button class="primary" data-action="pick-folder">' + icon('folder') + ' اختيار مجلد</button>' +
    (directory ? '<button class="secondary" data-action="new-folder">' + icon('plus') + ' مجلد جديد</button><button class="secondary" data-action="new-file">' + icon('file') + ' ملف نصي</button>' : '') +
    '</div><div id="file-browser"></div></section>';
}
async function readFolder() {
  const host = $('#file-browser');
  if (!host) return;
  if (!directory) {
    host.innerHTML = '<div class="empty" style="margin-top:15px">لم يتم اختيار مجلد بعد. ستطلب اللوحة إذنك عند الاختيار.</div>';
    return;
  }
  const current = folderStack.at(-1);
  host.innerHTML = '<div class="path">' + folderStack.map(f => esc(f.name)).join(' / ') + '</div>' +
    (folderStack.length > 1 ? '<button class="secondary" data-action="folder-back">العودة للمجلد السابق</button>' : '') +
    '<div class="field" style="margin-top:12px"><input id="file-filter" placeholder="ابحث في هذا المجلد"></div><div id="file-list"></div>';
  fileEntries = [];
  try {
    for await (const [, handle] of current.entries()) fileEntries.push(handle);
    fileEntries.sort((a, b) => a.kind === b.kind ? a.name.localeCompare(b.name, 'ar') : a.kind === 'directory' ? -1 : 1);
    showFiles('');
    $('#file-filter').oninput = event => showFiles(event.target.value);
  } catch {
    host.innerHTML = '<div class="notice">تعذر الوصول إلى المجلد. اختره من جديد.</div>';
  }
}
function showFiles(query) {
  const list = $('#file-list');
  if (!list) return;
  const matches = fileEntries.map((handle, index) => ({ handle, index })).filter(item => item.handle.name.toLowerCase().includes(query.toLowerCase()));
  list.innerHTML = matches.length ? matches.map(({ handle, index }) =>
    '<button class="file-row" data-file="' + index + '">' + tile(handle.kind === 'directory' ? 'folder' : 'file') +
    '<div class="row-copy"><b>' + esc(handle.name) + '</b><small>' + (handle.kind === 'directory' ? 'مجلد' : 'ملف') +
    '</small></div>' + icon('arrow') + '</button>').join('') : '<div class="empty">لا توجد نتائج.</div>';
}
async function openFile(index) {
  const handle = fileEntries[index];
  if (!handle) return;
  if (handle.kind === 'directory') {
    folderStack.push(handle);
    await readFolder();
    return;
  }
  const file = await handle.getFile();
  const text = /\.(txt|md|csv|json|log|eml)$/i.test(file.name);
  const editable = /\.(txt|md|csv|json)$/i.test(file.name) && file.size <= 1000000;
  dialog(file.name, '<p class="muted">' + bytes(file.size) + '</p><div id="preview"></div><div class="button-row"><button class="secondary" id="download-file">تنزيل نسخة</button>' +
    (editable ? '<button class="secondary" id="edit-file">تعديل النص</button>' : '') + '</div>', body => {
    const url = URL.createObjectURL(file);
    const preview = body.querySelector('#preview');
    if (text) {
      const pre = document.createElement('pre');
      pre.style.cssText = 'white-space:pre-wrap;max-height:240px;overflow:auto;overflow-wrap:anywhere';
      pre.textContent = 'جارٍ القراءة';
      preview.append(pre);
      file.slice(0, 100000).text().then(value => { pre.textContent = value; });
    } else if (file.type.startsWith('image/')) {
      const image = document.createElement('img');
      image.src = url;
      image.alt = file.name;
      image.style.cssText = 'max-width:100%;max-height:240px;object-fit:contain';
      preview.append(image);
    } else {
      preview.innerHTML = '<p class="muted">المعاينة غير متاحة لهذا النوع من الملفات.</p>';
    }
    body.querySelector('#download-file').onclick = () => {
      const a = document.createElement('a');
      a.href = url; a.download = file.name; a.click();
    };
    if (editable) body.querySelector('#edit-file').onclick = async () => {
      const value = await file.text();
      dialog('تعديل ' + file.name, '<form id="edit-form"><div class="field"><label for="edit-text">المحتوى</label><textarea id="edit-text" rows="10"></textarea></div>' +
        '<button class="primary" type="submit">حفظ التغييرات</button><p class="muted" id="edit-error"></p></form>', form => {
        form.querySelector('textarea').value = value;
        form.querySelector('form').onsubmit = async event => {
          event.preventDefault();
          try {
            const writer = await handle.createWritable();
            await writer.write(form.querySelector('textarea').value);
            await writer.close();
            closeDialog(); log('تم تعديل ' + file.name, 'file'); toast('تم حفظ الملف');
          } catch { form.querySelector('#edit-error').textContent = 'تعذر حفظ الملف. تحقق من إذن الكتابة.'; }
        };
      });
    };
    $('#dialog').addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
  });
}
function createEntry(kind) {
  const folder = kind === 'directory';
  dialog(folder ? 'إنشاء مجلد' : 'إنشاء ملف نصي', '<form id="entry-form"><div class="field"><label for="entry-name">الاسم</label><input id="entry-name" required maxlength="100" placeholder="' +
    (folder ? 'اسم المجلد' : 'notes.txt') + '"></div>' +
    (folder ? '' : '<div class="field"><label for="entry-text">المحتوى</label><textarea id="entry-text" rows="5"></textarea></div>') +
    '<button class="primary" type="submit">إنشاء</button><p id="entry-error" class="muted"></p></form>', body => {
    body.querySelector('form').onsubmit = async event => {
      event.preventDefault();
      let name = body.querySelector('#entry-name').value.trim();
      if (!name || /[\\/:*?"<>|]/.test(name) || name === '.' || name === '..') {
        body.querySelector('#entry-error').textContent = 'أدخل اسماً صالحاً.';
        return;
      }
      if (!folder && !name.endsWith('.txt')) name += '.txt';
      try {
        const current = folderStack.at(-1);
        for await (const [existing] of current.entries()) {
          if (existing.toLowerCase() === name.toLowerCase()) throw new Error('exists');
        }
        if (folder) await current.getDirectoryHandle(name, { create: true });
        else {
          const handle = await current.getFileHandle(name, { create: true });
          const writer = await handle.createWritable();
          await writer.write(body.querySelector('#entry-text').value);
          await writer.close();
        }
        closeDialog(); log('تم إنشاء ' + name, folder ? 'folder' : 'file'); toast('تم الإنشاء'); await readFolder();
      } catch {
        body.querySelector('#entry-error').textContent = 'تعذر الإنشاء. تحقق من إذن الكتابة وأن الاسم غير مستخدم.';
      }
    };
  });
}
async function pickFolder() {
  if (!window.showDirectoryPicker) {
    toast('اختيار المجلد يحتاج متصفح Edge أو Chrome على الكمبيوتر.');
    return;
  }
  try {
    directory = await window.showDirectoryPicker({ mode: 'readwrite' });
    folderStack = [directory];
    log('تم اختيار مجلد ' + directory.name, 'folder');
    render();
  } catch (error) {
    if (error.name !== 'AbortError') toast('تعذر اختيار المجلد أو منح إذن الكتابة.');
  }
}

function mailPage() {
  return heading('مركز Gmail', 'افتح صندوقك وابحث عن الرسائل وجهّز رسالة جديدة في Gmail.') +
    '<div class="panel-grid"><section class="card"><div class="card-head"><h2>صندوق البريد</h2>' + tile('mail') + '</div>' +
    '<p class="muted">يفتح Gmail في تبويب مستقل باستخدام حسابك المعتاد.</p><div class="button-row">' +
    '<a class="primary" href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noopener noreferrer">فتح الوارد ' + icon('external') + '</a>' +
    '<button class="secondary" data-action="compose">رسالة جديدة</button></div></section>' +
    '<section class="card"><div class="card-head"><h2>البحث في Gmail</h2>' + tile('search') + '</div>' +
    '<form id="gmail-search"><div class="field"><label for="gmail-query">كلمات البحث</label><input id="gmail-query" required placeholder="اسم المرسل أو الموضوع"></div>' +
    '<button class="secondary" type="submit">بحث في Gmail ' + icon('external') + '</button></form></section></div>' +
    '<section class="card wide-card"><div class="card-head"><h2>قارئ ملفات البريد</h2><button class="secondary" data-action="import-mail">استيراد EML</button></div>' +
    '<p class="muted">اعرض ملفات الرسائل المحفوظة محلياً خلال هذه الجلسة.</p><div id="mail-list">' + mailList() + '</div>' +
    '<input type="file" id="mail-input" accept=".eml,message/rfc822" multiple hidden></section>' +
    '<div class="notice wide-card">لا تعرض اللوحة صندوق Gmail مباشرة. قراءة الرسائل وإرسالها تتم داخل Gmail، والملفات المستوردة تبقى في المتصفح.</div>';
}
function mailList() {
  if (!mailItems.length) return '<div class="empty">لا توجد رسائل مستوردة في هذه الجلسة.</div>';
  return mailItems.map((mail, i) => '<button class="list-button" data-mail="' + i + '">' + tile('mail') +
    '<div class="row-copy"><b>' + esc(mail.subject) + '</b><small>' + esc(mail.from) + '</small></div></button>').join('');
}
async function importMail(files) {
  for (const file of files) {
    if (file.size > 10000000) { toast('ملف البريد كبير جداً.'); continue; }
    const raw = await file.text();
    const split = raw.search(/\r?\n\r?\n/);
    const headers = (split < 0 ? raw : raw.slice(0, split)).replace(/\r?\n[ \t]+/g, ' ');
    const get = name => headers.match(new RegExp('^' + name + ':\\s*(.*)$', 'im'))?.[1]?.trim() || '';
    const body = split < 0 ? '' : raw.slice(split).replace(/^\r?\n\r?\n/, '');
    mailItems.unshift({ subject: get('Subject') || file.name, from: get('From') || 'مرسل غير معروف', body });
  }
  if ($('#mail-list')) $('#mail-list').innerHTML = mailList();
  log('تم استيراد ملفات بريد محلية', 'mail');
}
function compose() {
  dialog('رسالة Gmail جديدة', '<form id="compose-form"><div class="field"><label>إلى</label><input id="to" type="email" dir="ltr"></div>' +
    '<div class="field"><label>الموضوع</label><input id="subject"></div><div class="field"><label>الرسالة</label><textarea id="message" rows="5"></textarea></div>' +
    '<button class="primary" type="submit">فتح مسودة في Gmail</button></form>', body => {
    body.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const params = new URLSearchParams({ view: 'cm', fs: '1', to: $('#to').value, su: $('#subject').value, body: $('#message').value });
      window.open('https://mail.google.com/mail/u/0/?' + params, '_blank', 'noopener,noreferrer');
      closeDialog(); log('تم فتح مسودة Gmail', 'mail');
    };
  });
}

function notificationsPage() {
  const pending = reminders.filter(r => !r.done);
  return heading('الإشعارات', 'نظّم تذكيرات اللوحة وراجع سجل النشاط المحلي.') +
    '<div class="panel-grid"><section class="card"><div class="card-head"><h2>التذكيرات القادمة</h2>' +
    '<button class="primary" data-action="reminder">' + icon('plus') + ' تذكير</button></div>' +
    (pending.length ? pending.map(r => '<div class="list-row">' + tile('clock') + '<div class="row-copy"><b>' + esc(r.text) +
      '</b><small>' + esc(new Date(r.time).toLocaleString('ar')) + '</small></div><button class="chip" data-cancel="' + esc(r.id) + '">إلغاء</button></div>').join('') :
      '<div class="empty">لا توجد تذكيرات مجدولة.</div>') + '</section>' +
    '<section class="card"><div class="card-head"><h2>إشعارات المتصفح</h2>' + tile('bell') + '</div>' +
    '<p class="muted">تظهر تذكيرات اللوحة على سطح المكتب عندما تكون الصفحة مفتوحة، بعد منح الإذن.</p>' +
    '<button class="secondary" data-action="notify-enable">تفعيل الإشعارات</button></section></div>' +
    '<section class="card wide-card"><div class="card-head"><h2>سجل النشاط</h2><button class="chip" data-action="read-activity">تحديد كمقروء</button></div>' +
    activityList(30) + '</section><div class="notice wide-card">هذه إشعارات اللوحة نفسها. لا تقرأ اللوحة مركز إشعارات ويندوز أو إشعارات التطبيقات الأخرى.</div>';
}
function addReminder() {
  const later = new Date(Date.now() + 600000);
  later.setMinutes(later.getMinutes() - later.getTimezoneOffset());
  dialog('تذكير جديد', '<form id="reminder-form"><div class="field"><label for="reminder-text">نص التذكير</label>' +
    '<input id="reminder-text" required maxlength="120"></div><div class="field"><label for="reminder-time">الموعد</label>' +
    '<input id="reminder-time" type="datetime-local" required value="' + later.toISOString().slice(0, 16) + '"></div>' +
    '<button class="primary" type="submit">حفظ التذكير</button><p class="muted" id="reminder-error"></p></form>', body => {
    body.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const time = new Date($('#reminder-time').value).getTime();
      const text = $('#reminder-text').value.trim();
      if (!text || !Number.isFinite(time) || time <= Date.now()) {
        $('#reminder-error').textContent = 'اختر نصاً وموعداً في المستقبل.'; return;
      }
      reminders.push({ id: String(Date.now()), text, time, done: false });
      save('md-reminders', reminders);
      log('تمت إضافة تذكير', 'clock'); closeDialog(); toast('تم حفظ التذكير'); render();
    };
  });
}
async function enableNotifications() {
  if (!('Notification' in window)) { toast('المتصفح لا يدعم إشعارات سطح المكتب.'); return; }
  const permission = await Notification.requestPermission();
  preferences.desktop = permission === 'granted';
  save('md-prefs', preferences);
  toast(preferences.desktop ? 'تم تفعيل إشعارات سطح المكتب' : 'لم يُمنح إذن الإشعارات');
}
function checkReminders() {
  let changed = false;
  for (const r of reminders) {
    if (r.done || r.time > Date.now()) continue;
    r.done = true; changed = true;
    log('تذكير: ' + r.text, 'bell'); toast(r.text);
    if (preferences.desktop && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('مدار الجهاز', { body: r.text }); } catch { /* Browser may require a service worker. */ }
    }
  }
  if (changed) {
    save('md-reminders', reminders);
    if (page === 'notifications' || page === 'overview') render();
  }
}
function applicationsPage() {
  return heading('التطبيقات', 'افتح تطبيقات ويندوز الشائعة مباشرة من اللوحة.') +
    '<div class="app-grid">' + apps.map(([id, label, symbol, description], i) =>
      '<button class="app-tile" data-launch="' + id + '">' + tile(symbol, tones[i]) + '<b>' + label +
      '</b><span class="muted">' + description + '</span><span style="color:var(--accent)">' + icon('external') + '</span></button>').join('') +
    '</div><div class="notice wide-card">تُفتح التطبيقات على الجهاز الذي يشغّل الخادم المحلي.</div>';
}
async function launchApp(id) {
  try {
    const response = await fetch('/api/launch/' + id, { method: 'POST' });
    if (!response.ok) throw new Error('Unavailable');
    const name = apps.find(app => app[0] === id)[1];
    log('تم طلب فتح ' + name, 'apps'); toast('تم فتح ' + name);
  } catch { toast('تعذر فتح التطبيق على هذا الجهاز.'); }
}
const accents = {
  amber: ['#eab07b', '234,176,123'],
  rose: ['#c88cb5', '200,140,181'],
  mint: ['#87c7bd', '135,199,189'],
  lilac: ['#a6a7e6', '166,167,230']
};
function applyPreferences() {
  const [color, rgb] = accents[preferences.accent] || accents.amber;
  document.documentElement.style.setProperty('--accent', color);
  document.documentElement.style.setProperty('--accent-rgb', rgb);
  document.body.classList.toggle('compact', !!preferences.compact);
}
function preferencesPage() {
  return heading('التفضيلات', 'خصص ألوان اللوحة وكثافة العرض لتناسب طريقة عملك.') +
    '<div class="panel-grid"><section class="card"><div class="card-head"><h2>لون التمييز</h2>' + tile('sliders') + '</div>' +
    '<div class="swatches">' + Object.entries(accents).map(([key, [color]]) =>
      '<button class="swatch ' + (preferences.accent === key ? 'selected' : '') + '" data-accent="' + key +
      '" style="background:' + color + '" aria-label="' + ({ amber: 'كهرماني', rose: 'وردي', mint: 'نعناعي', lilac: 'بنفسجي' })[key] + '"></button>').join('') +
    '</div></section><section class="card"><div class="card-head"><h2>العرض والإشعارات</h2></div>' +
    '<label class="toggle-line">عرض مضغوط <input type="checkbox" id="compact-toggle" ' + (preferences.compact ? 'checked' : '') + '></label>' +
    '<label class="toggle-line">إشعارات سطح المكتب <input type="checkbox" id="desktop-toggle" ' + (preferences.desktop ? 'checked' : '') + '></label></section></div>';
}
const views = { overview, performance, files: filesPage, mail: mailPage, notifications: notificationsPage, applications: applicationsPage, preferences: preferencesPage };
function render() {
  renderNav();
  $('#content').innerHTML = '<div class="page">' + views[page]() + '</div>';
  updateMetrics();
  if (page === 'files') void readFolder();
  if (page === 'mail') {
    $('#gmail-search').onsubmit = event => {
      event.preventDefault();
      const query = $('#gmail-query').value.trim();
      if (query) window.open('https://mail.google.com/mail/u/0/#search/' + encodeURIComponent(query), '_blank', 'noopener,noreferrer');
    };
    $('#mail-input').onchange = event => { void importMail(event.target.files); };
  }
  if (page === 'preferences') {
    $('#compact-toggle').onchange = event => {
      preferences.compact = event.target.checked; save('md-prefs', preferences); applyPreferences();
    };
    $('#desktop-toggle').onchange = async event => {
      if (event.target.checked) await enableNotifications();
      else { preferences.desktop = false; save('md-prefs', preferences); }
      render();
    };
  }
}
function searchDialog() {
  dialog('البحث في اللوحة', '<div class="field"><input id="global-search" placeholder="ابحث عن قسم أو تطبيق" autofocus></div><div id="search-results"></div>', body => {
    const input = body.querySelector('input');
    const list = body.querySelector('#search-results');
    const update = () => {
      const query = input.value.trim().toLowerCase();
      const matches = pages.filter(([, label]) => label.toLowerCase().includes(query));
      const appMatches = query ? apps.filter(([, label, , description]) => (label + ' ' + description).toLowerCase().includes(query)) : [];
      list.innerHTML = matches.length || appMatches.length ? matches.map(([id, label, symbol]) =>
        '<button class="list-button" data-page="' + id + '">' + tile(symbol) + label + '</button>').join('') +
        appMatches.map(([id, label, symbol]) => '<button class="list-button" data-launch="' + id + '">' + tile(symbol) + label + '</button>').join('') :
        '<div class="empty">لا توجد نتائج.</div>';
    };
    input.oninput = update; update(); input.focus();
  });
}
document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.page) {
    if ($('#dialog').open) closeDialog();
    navigate(button.dataset.page); return;
  }
  if (button.dataset.file !== undefined) { await openFile(Number(button.dataset.file)); return; }
  if (button.dataset.mail !== undefined) {
    const mail = mailItems[Number(button.dataset.mail)];
    if (mail) dialog(mail.subject, '<p class="muted">' + esc(mail.from) + '</p><pre id="mail-body" style="white-space:pre-wrap;max-height:45vh;overflow:auto;overflow-wrap:anywhere"></pre>', body => {
      body.querySelector('pre').textContent = mail.body || 'لا يوجد نص قابل للعرض.';
    });
    return;
  }
  if (button.dataset.launch) {
    if ($('#dialog').open) closeDialog();
    await launchApp(button.dataset.launch); return;
  }
  if (button.dataset.accent) {
    preferences.accent = button.dataset.accent; save('md-prefs', preferences); applyPreferences(); render(); return;
  }
  if (button.dataset.cancel) {
    reminders = reminders.filter(r => r.id !== button.dataset.cancel);
    save('md-reminders', reminders); log('تم إلغاء تذكير', 'clock'); render(); return;
  }
  switch (button.dataset.action) {
    case 'pick-folder': await pickFolder(); break;
    case 'folder-back': folderStack.pop(); await readFolder(); break;
    case 'new-folder': createEntry('directory'); break;
    case 'new-file': createEntry('file'); break;
    case 'compose': compose(); break;
    case 'import-mail': $('#mail-input').click(); break;
    case 'reminder': addReminder(); break;
    case 'notify-enable': await enableNotifications(); break;
    case 'read-activity': $('#bell-dot').hidden = true; toast('تم تحديد النشاط كمقروء'); break;
  }
});
$('#search-trigger').onclick = searchDialog;
$('#bell-trigger').onclick = () => navigate('notifications');
$('#mobile-menu').onclick = () => {
  const open = $('.sidebar').classList.toggle('open');
  $('#mobile-menu').setAttribute('aria-expanded', String(open));
};
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); searchDialog();
  }
});
window.addEventListener('hashchange', () => {
  const next = location.hash.slice(1);
  if (pages.some(item => item[0] === next) && next !== page) { page = next; render(); }
});
if (pages.some(item => item[0] === location.hash.slice(1))) page = location.hash.slice(1);
applyPreferences();
render();
void refresh();
checkReminders();
setInterval(refresh, 3000);
setInterval(checkReminders, 10000);
