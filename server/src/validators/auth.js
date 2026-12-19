import ApiError from '../utils/ApiError.js';
export function validateRegistration(input) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const errors = {};
  if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 60) errors.name = 'Name must be 2-60 characters.';
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) errors.email = 'Enter a valid email address.';
  if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 72) errors.password = 'Password must be 8-72 characters.';
  if (Object.keys(errors).length) throw new ApiError(400, 'Please check the highlighted fields.', errors);
  return { name: body.name.trim(), email: body.email.trim().toLowerCase(), password: body.password };
}
export function validateLogin(input) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  if (typeof body.email !== 'string' || !body.email.trim() || typeof body.password !== 'string' || !body.password) throw new ApiError(400, 'Email and password are required.');
  return { email: body.email.trim().toLowerCase(), password: body.password };
}
