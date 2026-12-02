// Load the secrets from .env (must be the first line)
require('dotenv').config();

// Load express (the tool that builds the web server)
const express = require('express');

// Load our database connection function
const connectDB = require('./config/connection');

// Create the app
const app = express();

// Use the port from .env, or 3001 if it's missing
const PORT = process.env.PORT || 3001;

// Let the app read JSON data sent in requests
app.use(express.json());

// Test route: shows a message so we know the server works
app.get('/', (req, res) => {
  res.json({ message: 'Secure Web Portal API is running' });
});

// Connect to the database first, then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
