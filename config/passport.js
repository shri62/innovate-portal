// Load passport and the GitHub login strategy
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;

// Load the User model
const { User } = require('../models');

// Set up "Log in with GitHub"
passport.use(
  new GitHubStrategy(
    {
      // App ID, secret, and return address (all from .env)
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      // Ask GitHub for the user's email address
      scope: ['user:email'],
    },

    // Verify callback: runs after GitHub confirms who the user is
    async (accessToken, refreshToken, profile, done) => {
      try {
        // 1. Returning GitHub user? Find them by their GitHub ID
        let user = await User.findOne({ githubId: profile.id });
        if (user) return done(null, user);

        // Get the user's email from GitHub
        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) {
          return done(null, false, { message: 'No email found on your GitHub account' });
        }

        // 2. Already registered with email/password? Link GitHub to that account
        user = await User.findOne({ email });
        if (user) {
          user.githubId = profile.id;
          await user.save();
          return done(null, user);
        }

        // 3. Brand-new user: create an account (no password needed)
        user = await User.create({
          username: profile.username,
          email,
          githubId: profile.id,
        });
        return done(null, user);
      } catch (err) {
        // Something went wrong (e.g. database error)
        return done(err);
      }
    }
  )
);

// Share passport so server.js can use it
module.exports = passport;
