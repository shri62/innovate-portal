// Load mongoose and bcrypt
const { Schema, model } = require('mongoose');
const bcrypt = require('bcrypt');

// The shape of a user in the database
const userSchema = new Schema(
  {
    // Display name (optional)
    username: {
      type: String,
      trim: true,
    },

    // Email links local login and GitHub login to the same user
    email: {
      type: String,
      required: true,
      unique: true, // no two users can have the same email
      lowercase: true, // saves "Me@Mail.com" as "me@mail.com"
      trim: true,
      match: [/.+@.+\..+/, 'Must be a valid email address'],
    },

    // Only local users have a password (GitHub users don't)
    password: {
      type: String,
      minlength: 8,
    },

    // Only GitHub users have a githubId
    githubId: {
      type: String,
      unique: true,
      sparse: true, // allows many users with no githubId
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Before saving, hash the password (only if it's new or changed)
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Check a typed-in password against the saved hash
userSchema.methods.isCorrectPassword = async function (password) {
  if (!this.password) return false; // GitHub-only users have no password
  return bcrypt.compare(password, this.password);
};

// Never send the password back in API responses
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

// Create the User model and share it
const User = model('User', userSchema);
module.exports = User;
