// Load jsonwebtoken (creates and checks login tokens)
const jwt = require('jsonwebtoken');

// Secret key from .env, and how long a token lasts
const secret = process.env.JWT_SECRET;
const expiration = '2h';

// Create a signed token for a user (used after login)
function signToken(user) {
  // Only put safe info in the token (never the password)
  const payload = {
    _id: user._id,
    email: user.email,
    username: user.username,
  };
  return jwt.sign({ data: payload }, secret, { expiresIn: expiration });
}

// Protect routes: only let requests with a valid token through
function authMiddleware(req, res, next) {
  // Read the header: "Authorization: Bearer <token>"
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  // No token sent → not logged in
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'You must be logged in' });
  }

  try {
    // Check the token is real and not expired
    const { data } = jwt.verify(token, secret, { maxAge: expiration });

    // Save the user's info so the route knows who is asking
    req.user = data;
    next();
  } catch (err) {
    // Token is fake, edited, or expired
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Share both helpers
module.exports = { signToken, authMiddleware };
