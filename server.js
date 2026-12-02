// Load the secrets from .env (must be the first line)
require('dotenv').config();

// Load express (the tool that builds the web server)
const express = require('express');

// Load our database connection, passport setup, and routes
const connectDB = require('./config/connection');
const passport = require('./config/passport');
const routes = require('./routes');

// Create the app
const app = express();

// Use the port from .env, or 3001 if it's missing
const PORT = process.env.PORT || 3001;

// Let the app read JSON data sent in requests
app.use(express.json());

// Turn on passport (no sessions, because we use JWTs)
app.use(passport.initialize());

// Test route: shows a message so we know the server works
app.get('/', (req, res) => {
  res.json({ message: 'Secure Web Portal API is running' });
});

// Use all our routes (/api/...)
app.use(routes);

// Connect to the database first, then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
