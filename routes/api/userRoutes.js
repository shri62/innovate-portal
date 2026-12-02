// Load express router, the User model, our token helper, and passport
const router = require('express').Router();
const { User } = require('../../models');
const { signToken } = require('../../utils/auth');
const passport = require('passport');

// ─────────────────────────────────────────────
// LOCAL LOGIN (email + password)
// ─────────────────────────────────────────────

// POST /api/users/register → create a new account
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Email and password are both needed
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Stop if this email is already used
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    // Create the user (the password is hashed automatically by the model)
    const user = await User.create({ username, email, password });

    // Log them in right away by giving them a token
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    // Model rules failed (e.g. bad email, password too short)
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/users/login → check email + password, return a token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find the user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    // Check the password against the saved hash
    const isValid = user && (await user.isCorrectPassword(password));

    // Same message for both cases, so attackers can't tell which emails exist
    if (!isValid) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    // Success: send back a signed token
    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─────────────────────────────────────────────
// GITHUB LOGIN (OAuth 2.0)
// ─────────────────────────────────────────────

// GET /api/users/auth/github → send the user to GitHub to log in
router.get(
  '/auth/github',
  passport.authenticate('github', { scope: ['user:email'], session: false })
);

// GET /api/users/auth/github/callback → GitHub sends the user back here
router.get(
  '/auth/github/callback',
  passport.authenticate('github', {
    session: false, // we use JWTs, not sessions
    failureRedirect: '/api/users/auth/github/failure',
  }),
  (req, res) => {
    // Passport found or created the user and put it on req.user
    const token = signToken(req.user);

    // If a front-end URL is set in .env, redirect there with the token
    if (process.env.CLIENT_URL) {
      return res.redirect(`${process.env.CLIENT_URL}?token=${token}`);
    }

    // Otherwise, show the token as JSON (easy to test in the browser)
    res.json({ token, user: req.user });
  }
);

// GET /api/users/auth/github/failure → GitHub login didn't work
router.get('/auth/github/failure', (req, res) => {
  res.status(401).json({ message: 'GitHub login failed' });
});

// Share the routes
module.exports = router;
