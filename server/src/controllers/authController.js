import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { createToken } from '../utils/token.js';
import { validateLogin, validateRegistration } from '../validators/auth.js';
export async function register(req, res) {
  const data = validateRegistration(req.body);
  const user = await User.create(data);
  res.status(201).json({ success: true, message: 'Your account is ready.', data: { user: { id: user.id, name: user.name, email: user.email }, token: createToken(user.id) } });
}
export async function login(req, res) {
  const { email, password } = validateLogin(req.body);
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Email or password is incorrect.');
  res.json({ success: true, message: 'Welcome back.', data: { user: { id: user.id, name: user.name, email: user.email }, token: createToken(user.id) } });
}
export async function currentUser(req, res) {
  res.json({ success: true, data: { user: { id: req.user.id, name: req.user.name, email: req.user.email } } });
}
