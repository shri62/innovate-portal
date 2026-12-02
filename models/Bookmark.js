// Load mongoose
const { Schema, model } = require('mongoose');

// The shape of a bookmark in the database
const bookmarkSchema = new Schema(
  {
    // Name of the bookmark, e.g. "MDN Docs"
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // The web address, e.g. "https://developer.mozilla.org"
    url: {
      type: String,
      required: true,
      trim: true,
      match: [/^https?:\/\/.+/, 'URL must start with http:// or https://'],
    },

    // Optional note about the bookmark
    description: {
      type: String,
      trim: true,
    },

    // The user who owns this bookmark (stores the user's _id)
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User', // points to the User model
      required: true,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Create the Bookmark model and share it
const Bookmark = model('Bookmark', bookmarkSchema);
module.exports = Bookmark;
