// Load mongoose (the tool that talks to MongoDB)
const mongoose = require('mongoose');

// Function that connects to the database
const connectDB = async () => {
  try {
    // Connect using the MONGO_URI from the .env file
    await mongoose.connect(process.env.MONGO_URI);

    // Show which database we connected to
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (err) {
    // If something goes wrong, show the error
    console.error('MongoDB connection error:', err.message);

    // Stop the app, because it can't work without a database
    process.exit(1);
  }
};

// Share this function so server.js can use it
module.exports = connectDB;
