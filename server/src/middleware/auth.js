const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// Protects a route: the request must carry "Authorization: Bearer <token>".
// On success the logged-in user is available as req.user.
async function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Not logged in. Please log in to continue.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // Covers expired tokens, tampered tokens and tokens signed with another secret.
    throw new AppError('Your session is invalid or has expired. Please log in again.', 401);
  }

  // The token may belong to a user who was deleted after it was issued.
  const user = await User.findById(payload.id);
  if (!user) {
    throw new AppError('The account for this session no longer exists.', 401);
  }

  req.user = user;
  next();
}

module.exports = { protect };
