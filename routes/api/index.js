// Load express router and the route files
const router = require('express').Router();
const userRoutes = require('./userRoutes');
const bookmarkRoutes = require('./bookmarkRoutes');

// All user routes start with /users
router.use('/users', userRoutes);

// All bookmark routes start with /bookmarks
router.use('/bookmarks', bookmarkRoutes);

// Share the routes
module.exports = router;
