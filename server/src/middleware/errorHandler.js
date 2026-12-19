export function notFound(_req, res) { res.status(404).json({ success: false, message: 'Route not found.' }); }
export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || error.status || 500;
  let message = status < 500 ? (error.message || 'The request could not be completed.') : 'Something went wrong.';
  let details = error.details;
  if (status >= 500) details = undefined;
  if (error.code === 11000) { status = 409; message = 'An account with this email already exists.'; }
  if (error.name === 'ValidationError') {
    status = 400; message = 'Please check the submitted details.';
    details = Object.fromEntries(Object.entries(error.errors).map(([key, value]) => [key, value.message]));
  }
  if (error.name === 'CastError') { status = 400; message = 'The requested resource ID is invalid.'; }
  const response = { success: false, message };
  if (details) response.errors = details;
  res.status(status).json(response);
}
