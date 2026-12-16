import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  ClipboardList,
  Clock3,
  Filter,
  ListFilter,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { createTask, fetchTasks, removeTask, updateTask } from './api/tasks.js';

const categories = ['Maintenance', 'Cleaning', 'Shopping', 'Finance', 'Other'];
const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Todo', 'In Progress', 'Completed'];

const emptyForm = {
  title: '',
  description: '',
  category: 'Maintenance',
  priority: 'Medium',
  status: 'Todo',
  dueDate: '',
};

function formatDate(date) {
  if (!date) return 'No due date';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date)
  );
}

function dateOnly(date) {
  if (!date) return '';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
}

function isDueSoon(task) {
  if (!task.dueDate || task.status === 'Completed') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  const days = (due - today) / 86400000;
  return days <= 3;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: 'All', priority: 'All', category: 'All', sort: 'dueDate', order: 'asc' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTasks(filters);
      setTasks(data.tasks);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(loadTasks, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadTasks, filters.search]);

  const stats = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter((task) => task.status === 'In Progress').length,
    due: tasks.filter(isDueSoon).length,
    completed: tasks.filter((task) => task.status === 'Completed').length,
  }), [tasks]);

  function openCreateForm() {
    setEditingTask(null);
    setForm(emptyForm);
    setIsFormOpen(true);
    setError('');
  }

  function openEditForm(task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      category: task.category,
      priority: task.priority,
      status: task.status,
      dueDate: dateOnly(task.dueDate),
    });
    setIsFormOpen(true);
    setError('');
  }

  function closeForm() {
    if (!saving) setIsFormOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.title.trim().length < 3) {
      setError('Give the task a title with at least 3 characters.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, title: form.title.trim(), description: form.description.trim() };
      if (editingTask) await updateTask(editingTask._id, payload);
      else await createTask(payload);
      setIsFormOpen(false);
      setNotice(editingTask ? 'Task updated.' : 'Task added to your board.');
      await loadTasks();
      setTimeout(() => setNotice(''), 2400);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleComplete(task) {
    try {
      await updateTask(task._id, { status: task.status === 'Completed' ? 'Todo' : 'Completed' });
      setNotice(task.status === 'Completed' ? 'Task reopened.' : 'Nice work — task completed.');
      await loadTasks();
      setTimeout(() => setNotice(''), 2400);
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await removeTask(task._id);
      setNotice('Task deleted.');
      await loadTasks();
      setTimeout(() => setNotice(''), 2400);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TidyTrack home">
          <span className="brand-mark"><Sparkles size={17} /></span>
          <span>Tidy<span>Track</span></span>
        </a>
        <div className="topbar-right">
          <span className="date-stamp"><CalendarDays size={15} /> {new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())}</span>
          <button className="button button-primary" onClick={openCreateForm}><Plus size={17} /> Add task</button>
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <div>
            <p className="eyebrow">Home operations</p>
            <h1>Make room for what matters.</h1>
            <p className="hero-copy">A calmer way to keep the little things around your home moving.</p>
          </div>
          <div className="hero-note"><span className="hero-note-dot" /> {stats.due ? `${stats.due} item${stats.due === 1 ? '' : 's'} need attention` : 'Nothing urgent today'}</div>
        </section>

        <section className="stats-grid" aria-label="Task overview">
          <StatCard label="All tasks" value={stats.total} icon={<ClipboardList size={18} />} tone="blue" />
          <StatCard label="In progress" value={stats.active} icon={<Clock3 size={18} />} tone="orange" />
          <StatCard label="Due soon" value={stats.due} icon={<CircleAlert size={18} />} tone="rose" />
          <StatCard label="Completed" value={stats.completed} icon={<CheckCircle2 size={18} />} tone="green" />
        </section>

        <section className="workspace-card">
          <div className="workspace-heading">
            <div>
              <p className="eyebrow">Your board</p>
              <h2>{filters.status === 'All' ? 'Everything in one place' : `${filters.status} tasks`}</h2>
            </div>
            <span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>

          <div className="toolbar">
            <label className="search-box"><Search size={17} /><input value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Search tasks..." /></label>
            <div className="filter-group"><Filter size={15} /><Select value={filters.status} onChange={(value) => updateFilter('status', value)} options={['All', ...statuses]} /></div>
            <div className="filter-group"><Select value={filters.priority} onChange={(value) => updateFilter('priority', value)} options={['All', ...priorities]} /></div>
            <div className="filter-group category-filter"><Select value={filters.category} onChange={(value) => updateFilter('category', value)} options={['All', ...categories]} /></div>
            <button className="icon-button" title="Toggle sort direction" onClick={() => updateFilter('order', filters.order === 'asc' ? 'desc' : 'asc')}><ArrowDownUp size={17} /></button>
            <Select value={filters.sort} onChange={(value) => updateFilter('sort', value)} options={[{ label: 'Due date', value: 'dueDate' }, { label: 'Priority', value: 'priority' }, { label: 'Newest', value: 'newest' }]} />
          </div>

          {error && <div className="alert error-alert"><CircleAlert size={17} /><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button></div>}
          {notice && <div className="alert success-alert"><CheckCircle2 size={17} /><span>{notice}</span></div>}

          {loading ? <LoadingState /> : tasks.length === 0 ? <EmptyState onAdd={openCreateForm} hasFilters={Boolean(filters.search || filters.status !== 'All' || filters.priority !== 'All' || filters.category !== 'All')} /> : (
            <div className="task-list">
              {tasks.map((task) => <TaskCard key={task._id} task={task} onComplete={toggleComplete} onEdit={openEditForm} onDelete={handleDelete} />)}
            </div>
          )}
        </section>
      </main>

      {isFormOpen && <TaskForm form={form} setForm={setForm} editingTask={editingTask} saving={saving} onSubmit={handleSubmit} onClose={closeForm} />}
    </div>
  );
}

function StatCard({ label, value, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>;
}

function Select({ value, onChange, options }) {
  return <div className="select-wrap"><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => { const item = typeof option === 'string' ? { label: option, value: option } : option; return <option key={item.value} value={item.value}>{item.label}</option>; })}</select><ChevronDown size={15} /></div>;
}

function TaskCard({ task, onComplete, onEdit, onDelete }) {
  return <article className={`task-card ${task.status === 'Completed' ? 'is-completed' : ''}`}>
    <button className={`check-button ${task.status === 'Completed' ? 'checked' : ''}`} onClick={() => onComplete(task)} aria-label={task.status === 'Completed' ? 'Reopen task' : 'Complete task'}>{task.status === 'Completed' && <Check size={15} />}</button>
    <div className="task-main"><div className="task-title-row"><h3>{task.title}</h3><span className={`priority-badge ${task.priority.toLowerCase()}`}>{task.priority}</span></div>{task.description && <p className="task-description">{task.description}</p>}<div className="task-meta"><span className="category-label">{task.category}</span><span className={`due-label ${isDueSoon(task) ? 'due-soon' : ''}`}><CalendarDays size={14} /> {formatDate(task.dueDate)}</span></div></div>
    <div className="task-actions"><span className={`status-pill ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span><button className="icon-button" onClick={() => onEdit(task)} title="Edit task"><Pencil size={16} /></button><button className="icon-button danger" onClick={() => onDelete(task)} title="Delete task"><Trash2 size={16} /></button></div>
  </article>;
}

function LoadingState() { return <div className="loading-state"><LoaderCircle className="spin" size={26} /><span>Loading your board...</span></div>; }

function EmptyState({ onAdd, hasFilters }) { return <div className="empty-state"><div className="empty-icon"><ListFilter size={27} /></div><h3>{hasFilters ? 'Nothing matches those filters' : 'Your board is clear'}</h3><p>{hasFilters ? 'Try widening your search or add a new task.' : 'Add the first thing you want to keep moving.'}</p><button className="button button-secondary" onClick={onAdd}><Plus size={16} /> Add a task</button></div>; }

function TaskForm({ form, setForm, editingTask, saving, onSubmit, onClose }) {
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="form-panel"><div className="panel-heading"><div><p className="eyebrow">{editingTask ? 'Refine the plan' : 'New item'}</p><h2>{editingTask ? 'Edit task' : 'Add a task'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close form"><X size={19} /></button></div><form onSubmit={onSubmit}><label>Task title <input autoFocus value={form.title} onChange={(event) => change('title', event.target.value)} placeholder="e.g. Replace hallway lightbulb" maxLength="120" /></label><label>Details <textarea value={form.description} onChange={(event) => change('description', event.target.value)} placeholder="Add a little context (optional)" rows="4" maxLength="500" /></label><div className="form-grid"><label>Category <Select value={form.category} onChange={(value) => change('category', value)} options={categories} /></label><label>Priority <Select value={form.priority} onChange={(value) => change('priority', value)} options={priorities} /></label></div><div className="form-grid"><label>Status <Select value={form.status} onChange={(value) => change('status', value)} options={statuses} /></label><label>Due date <input type="date" value={form.dueDate} onChange={(event) => change('dueDate', event.target.value)} /></label></div><div className="panel-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{editingTask ? 'Save changes' : 'Create task'}</button></div></form></aside></div>;
}

export default App;
