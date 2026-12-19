import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { validateTask } from '../validators/task.js';
export async function listTasks(req, res) {
  const filter = { user: req.user.id };
  if (req.query.status && req.query.status !== 'All') {
    if (!['Pending', 'In Progress', 'Completed'].includes(req.query.status)) throw new ApiError(400, 'Choose a valid task status.');
    filter.status = req.query.status;
  }
  if (req.query.search) filter.title = { $regex: escapeRegex(String(req.query.search).slice(0, 100)), $options: 'i' };
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { tasks } });
}
function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
export async function createTask(req, res) {
  const task = await Task.create({ ...validateTask(req.body), user: req.user.id });
  res.status(201).json({ success: true, message: 'Task added to your list.', data: { task } });
}
export async function updateTask(req, res) {
  const changes = validateTask(req.body, { partial: true });
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, changes, { returnDocument: 'after', runValidators: true });
  if (!task) throw new ApiError(404, 'Task not found.');
  res.json({ success: true, message: 'Your task has been updated.', data: { task } });
}
export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) throw new ApiError(404, 'Task not found.');
  res.json({ success: true, message: 'Task removed.', data: { task: { id: task.id } } });
}
