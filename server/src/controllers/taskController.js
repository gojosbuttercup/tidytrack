import mongoose from 'mongoose';
import { Task } from '../models/Task.js';

function ensureDatabase(req, res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ error: 'Database is not connected. Set MONGODB_URI and try again.' });
    return false;
  }
  return true;
}

function normalizeDate(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    const error = new Error('Due date must be a valid date');
    error.statusCode = 400;
    throw error;
  }
  return parsed;
}

export async function listTasks(req, res) {
  if (!ensureDatabase(req, res)) return;

  const { status, priority, category, search, sort = 'dueDate', order = 'asc' } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (priority && priority !== 'All') filter.priority = priority;
  if (category && category !== 'All') filter.category = category;
  if (search?.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const sortMap = {
    dueDate: { dueDate: order === 'desc' ? -1 : 1, createdAt: -1 },
    newest: { createdAt: order === 'asc' ? 1 : -1 },
  };
  const tasks = await Task.find(filter).sort(sortMap[sort] || sortMap.dueDate).lean();
  if (sort === 'priority') {
    const priorityRank = { Low: 1, Medium: 2, High: 3 };
    tasks.sort((left, right) => {
      const difference = priorityRank[left.priority] - priorityRank[right.priority];
      return (order === 'desc' ? -1 : 1) * (difference || new Date(left.dueDate || 0) - new Date(right.dueDate || 0));
    });
  }
  res.json({ tasks });
}

export async function createTask(req, res) {
  if (!ensureDatabase(req, res)) return;
  const { title, description, category, priority, status, dueDate } = req.body;
  const task = await Task.create({
    title,
    description,
    category,
    priority,
    status,
    dueDate: normalizeDate(dueDate),
    completedAt: status === 'Completed' ? new Date() : null,
  });
  res.status(201).json({ task });
}

export async function updateTask(req, res) {
  if (!ensureDatabase(req, res)) return;
  const update = { ...req.body };
  if ('dueDate' in update) update.dueDate = normalizeDate(update.dueDate);
  if (update.status === 'Completed') update.completedAt = new Date();
  if (update.status && update.status !== 'Completed') update.completedAt = null;

  const task = await Task.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json({ task });
}

export async function deleteTask(req, res) {
  if (!ensureDatabase(req, res)) return;
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
}
