const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const appJson = require('./app.json');

const apiUrl = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8020').replace(/\/$/, '');

/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  expo: {
    ...appJson.expo,
    extra: {
      ...(appJson.expo.extra || {}),
      apiUrl,
    },
  },
};
