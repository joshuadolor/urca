// Learn more: https://docs.expo.dev/guides/customizing-metro/
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.server = {
  ...config.server,
  port: 8021,
};

module.exports = withNativeWind(config, { input: './global.css' });
