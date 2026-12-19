import ApiError from '../utils/ApiError.js';
const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Pending', 'In Progress', 'Completed'];
const allowed = ['title', 'description', 'priority', 'status', 'dueDate'];
export function validateTask(input, { partial = false } = {}) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const errors = {};
  if (!partial || Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length < 1 || body.title.trim().length > 120) errors.title = 'Title must be 1-120 characters.';
  }
  if (Object.hasOwn(body, 'description') && (typeof body.description !== 'string' || body.description.length > 2000)) errors.description = 'Description must be 2,000 characters or fewer.';
  if (Object.hasOwn(body, 'priority') && !priorities.includes(body.priority)) errors.priority = 'Choose Low, Medium, or High priority.';
  if (Object.hasOwn(body, 'status') && !statuses.includes(body.status)) errors.status = 'Choose a valid task status.';
  if (Object.hasOwn(body, 'dueDate') && body.dueDate !== null && (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(String(body.dueDate)) || Number.isNaN(Date.parse(body.dueDate)))) errors.dueDate = 'Enter a valid due date.';
  if (!partial && !Object.hasOwn(body, 'title')) errors.title = 'Title is required.';
  if (Object.keys(errors).length) throw new ApiError(400, 'Please check the task details.', errors);
  return Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)).map(([key, value]) => [key, key === 'title' || key === 'description' ? value.trim() : value]));
}
