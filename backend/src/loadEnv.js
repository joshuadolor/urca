const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

/** Repo root `.env` (URCA/.env) — single env file for backend + mobile + Docker. */
const ROOT_ENV_PATH = path.resolve(__dirname, '../../.env');

let loaded = false;

function loadEnv() {
  if (loaded) return ROOT_ENV_PATH;
  if (fs.existsSync(ROOT_ENV_PATH)) {
    dotenv.config({ path: ROOT_ENV_PATH });
  }
  loaded = true;
  return ROOT_ENV_PATH;
}

module.exports = { loadEnv, ROOT_ENV_PATH };
