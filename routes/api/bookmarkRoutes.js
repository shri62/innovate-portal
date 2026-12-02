// Load express router, the Bookmark model, and the auth middleware
const router = require('express').Router();
const { Types } = require('mongoose');
const { Bookmark } = require('../../models');
const { authMiddleware } = require('../../utils/auth');

// AUTHENTICATION: every bookmark route needs a valid token
router.use(authMiddleware);

// AUTHORIZATION helper: find a bookmark only if it belongs to the logged-in user
async function findOwnBookmark(req, res) {
  const { id } = req.params;

  // Not a valid MongoDB id → treat as not found
  if (!Types.ObjectId.isValid(id)) {
    res.status(404).json({ message: 'Bookmark not found' });
    return null;
  }

  const bookmark = await Bookmark.findById(id);

  // Doesn't exist
  if (!bookmark) {
    res.status(404).json({ message: 'Bookmark not found' });
    return null;
  }

  // Exists, but belongs to someone else → forbidden
  if (bookmark.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'You are not allowed to access this bookmark' });
    return null;
  }

  return bookmark;
}

// POST /api/bookmarks → create a bookmark for the logged-in user
router.post('/', async (req, res) => {
  try {
    const { title, url, description } = req.body;

    // The owner always comes from the token, never from the request body
    const bookmark = await Bookmark.create({
      title,
      url,
      description,
      user: req.user._id,
    });

    res.status(201).json(bookmark);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/bookmarks → get ONLY the logged-in user's bookmarks
router.get('/', async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/bookmarks/:id → get one bookmark (owner only)
router.get('/:id', async (req, res) => {
  try {
    const bookmark = await findOwnBookmark(req, res);
    if (!bookmark) return; // response already sent

    res.json(bookmark);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bookmarks/:id → update a bookmark (owner only)
router.put('/:id', async (req, res) => {
  try {
    const bookmark = await findOwnBookmark(req, res);
    if (!bookmark) return;

    // Only these fields can be changed (the owner can't be changed)
    const { title, url, description } = req.body;
    if (title !== undefined) bookmark.title = title;
    if (url !== undefined) bookmark.url = url;
    if (description !== undefined) bookmark.description = description;

    await bookmark.save(); // runs the model's validation rules
    res.json(bookmark);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/bookmarks/:id → delete a bookmark (owner only)
router.delete('/:id', async (req, res) => {
  try {
    const bookmark = await findOwnBookmark(req, res);
    if (!bookmark) return;

    await bookmark.deleteOne();
    res.json({ message: 'Bookmark deleted', bookmark });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Share the routes
module.exports = router;
