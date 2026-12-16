const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || 'Something went wrong');
  return body;
}

export function fetchTasks(filters) {
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value && value !== 'All')
  );
  return request(`/tasks?${query}`);
}

export function createTask(task) {
  return request('/tasks', { method: 'POST', body: JSON.stringify(task) });
}

export function updateTask(id, task) {
  return request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(task) });
}

export function removeTask(id) {
  return request(`/tasks/${id}`, { method: 'DELETE' });
}
