const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

/** @type {import('expo/config').ExpoConfig} */
module.exports = require('./app.json');
