// Load express router, the User model, and our token helper
const router = require('express').Router();
const { User } = require('../../models');
const { signToken } = require('../../utils/auth');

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

// Share the routes
module.exports = router;
