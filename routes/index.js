// Load express router and the api routes
const router = require('express').Router();
const apiRoutes = require('./api');

// All api routes start with /api
router.use('/api', apiRoutes);

// Any other address → 404 not found
router.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Share the routes
module.exports = router;
