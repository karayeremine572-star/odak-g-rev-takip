const STORAGE_KEY = 'odak-tasks-v1';
const $ = (selector) => document.querySelector(selector);
const taskList = $('#taskList');
const dialog = $('#taskDialog');
let tasks = loadTasks();
let currentFilter = 'all';
let currentStatus = 'all';
let toastTimer;

function loadTasks() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function escapeHTML(value='') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
}
function formatDate(date) {
  if (!date) return 'Tarih belirlenmedi';
  return new Intl.DateTimeFormat('tr-TR', {day:'numeric', month:'short', year:'numeric'}).format(new Date(date + 'T12:00:00'));
}
function statusText(status) { return ({todo:'Yapılacak',progress:'Devam ediyor',done:'Tamamlandı'})[status] || 'Yapılacak'; }
function priorityText(priority) { return ({low:'Düşük',medium:'Orta',high:'Yüksek'})[priority] || 'Orta'; }
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
function visibleTasks() {
  const query = $('#searchInput').value.trim().toLocaleLowerCase('tr');
  let result = tasks.filter(task => {
    const matchesSearch = `${task.title} ${task.description} ${task.category}`.toLocaleLowerCase('tr').includes(query);
    const matchesFilter = currentFilter === 'all' ||
      (currentFilter === 'today' && task.dueDate === todayISO() && task.status !== 'done') ||
      (currentFilter === 'upcoming' && task.dueDate > todayISO() && task.status !== 'done') ||
      (currentFilter === 'completed' && task.status === 'done');
    const matchesStatus = currentStatus === 'all' || task.status === currentStatus;
    return matchesSearch && matchesFilter && matchesStatus;
  });
  const sort = $('#sortSelect').value;
  result.sort((a,b) => sort === 'due' ? (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
    : sort === 'priority' ? ({high:0,medium:1,low:2}[a.priority] - {high:0,medium:1,low:2}[b.priority])
    : b.createdAt - a.createdAt);
  return result;
}
function render() {
  const total = tasks.length, done = tasks.filter(t => t.status === 'done').length;
  const progress = tasks.filter(t => t.status === 'progress').length;
  const rate = total ? Math.round(done / total * 100) : 0;
  $('#totalStat').textContent = total; $('#progressStat').textContent = progress;
  $('#doneStat').textContent = done; $('#rateStat').textContent = `${rate}%`;
  $('#progressFill').style.width = `${rate}%`; $('#allCount').textContent = total;
  const titles = {all:'Tüm görevler',today:'Bugün',upcoming:'Yaklaşanlar',completed:'Tamamlananlar'};
  $('#pageTitle').textContent = currentFilter === 'all' ? 'Görevlerin' : titles[currentFilter];
  $('#breadcrumbTitle').textContent = titles[currentFilter];
  $('#listTitle').textContent = titles[currentFilter];
  $('#listSubtitle').textContent = `${visibleTasks().length} görev listeleniyor.`;
  const filtered = visibleTasks();
  taskList.innerHTML = filtered.map(task => `
    <article class="task-card ${task.status === 'done' ? 'is-done' : ''}">
      <input class="task-check" type="checkbox" aria-label="Görevi tamamla" data-complete="${task.id}" ${task.status === 'done' ? 'checked' : ''}>
      <div class="task-main">
        <h3 class="task-title">${escapeHTML(task.title)}</h3>
        ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ''}
        <div class="task-meta">
          <span class="meta-pill ${task.priority === 'high' ? 'priority-high' : task.priority === 'low' ? 'priority-low' : 'priority-medium'}">${priorityText(task.priority)} öncelik</span>
          <span class="meta-pill ${task.status === 'done' ? 'status-done' : 'status-pill'}">${statusText(task.status)}</span>
          <span class="meta-pill">${escapeHTML(task.category)}</span>
          <span class="due-date">◷ ${formatDate(task.dueDate)}</span>
        </div>
      </div>
      <div class="task-actions"><button class="task-action" data-edit="${task.id}" aria-label="Düzenle" title="Düzenle">✎</button><button class="task-action" data-delete="${task.id}" aria-label="Sil" title="Sil">⌫</button></div>
    </article>`).join('');
  $('#emptyState').classList.toggle('visible', filtered.length === 0);
  taskList.style.display = filtered.length ? 'grid' : 'none';
}
function openForm(task = null) {
  $('#taskForm').reset();
  $('#taskId').value = task?.id || '';
  $('#modalTitle').textContent = task ? 'Görevi düzenle' : 'Yeni görev oluştur';
  $('#taskName').value = task?.title || '';
  $('#taskDescription').value = task?.description || '';
  $('#taskDate').value = task?.dueDate || '';
  $('#taskPriority').value = task?.priority || 'medium';
  $('#taskStatus').value = task?.status || 'todo';
  $('#taskCategory').value = task?.category || 'Genel';
  dialog.showModal(); $('#taskName').focus();
}
function closeForm() { dialog.close(); }
$('#openModal').addEventListener('click', () => openForm());
$('#emptyAdd').addEventListener('click', () => openForm());
$('#closeModal').addEventListener('click', closeForm);
$('#cancelModal').addEventListener('click', closeForm);
dialog.addEventListener('click', event => { if (event.target === dialog) closeForm(); });
$('#taskForm').addEventListener('submit', event => {
  event.preventDefault();
  const id = $('#taskId').value;
  const existing = tasks.find(t => t.id === id);
  const task = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title: $('#taskName').value.trim(),
    description: $('#taskDescription').value.trim(),
    dueDate: $('#taskDate').value,
    priority: $('#taskPriority').value,
    status: $('#taskStatus').value,
    category: $('#taskCategory').value,
    createdAt: existing?.createdAt || Date.now()
  };
  if (!task.title) return;
  if (existing) tasks = tasks.map(t => t.id === id ? task : t);
  else tasks.unshift(task);
  saveTasks(); render(); closeForm(); showToast(existing ? 'Görev güncellendi.' : 'Yeni görev eklendi.');
});
taskList.addEventListener('click', event => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  if (editButton) {
    const task = tasks.find(t => t.id === editButton.dataset.edit);
    if (task) openForm(task);
  }
  if (deleteButton) {
    const id = deleteButton.dataset.delete;
    const task = tasks.find(t => t.id === id);
    if (task && confirm(`"${task.title}" görevini silmek istiyor musun?`)) {
      tasks = tasks.filter(t => t.id !== id); saveTasks(); render(); showToast('Görev silindi.');
    }
  }
});
taskList.addEventListener('change', event => {
  const checkbox = event.target.closest('[data-complete]');
  if (!checkbox) return;
  tasks = tasks.map(t => t.id === checkbox.dataset.complete ? {...t, status:checkbox.checked ? 'done' : 'todo'} : t);
  saveTasks(); render(); showToast(checkbox.checked ? 'Görev tamamlandı!' : 'Görev yapılacaklara taşındı.');
});
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  button.classList.add('active'); currentFilter = button.dataset.filter; currentStatus = 'all';
  document.querySelectorAll('.chip').forEach(chip => chip.classList.toggle('selected', chip.dataset.status === 'all'));
  render();
}));
document.querySelectorAll('.chip').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(chip => chip.classList.remove('selected'));
  button.classList.add('selected'); currentStatus = button.dataset.status; render();
}));
$('#searchInput').addEventListener('input', render);
$('#sortSelect').addEventListener('change', render);
$('#todayLabel').textContent = new Intl.DateTimeFormat('tr-TR', {weekday:'long', day:'numeric', month:'long'}).format(new Date());
render();
