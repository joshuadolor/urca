const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const config = require('./config');
const authService = require('./services/authService');

if (config.google.clientId && config.google.clientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackUrl,
      },
      (accessToken, refreshToken, profile, cb) => {
        try {
          const user = authService.findOrCreateGoogleUser(profile);
          cb(null, user);
        } catch (err) {
          cb(err, null);
        }
      }
    )
  );
}

module.exports = passport;
