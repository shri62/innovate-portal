// Load express router and the user routes
const router = require('express').Router();
const userRoutes = require('./userRoutes');

// All user routes start with /users
router.use('/users', userRoutes);

// Share the routes
module.exports = router;
