const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');

const sharedDir = path.join(__dirname, 'shared');
const adminConfigFile = path.join(sharedDir, 'admin.env');

process.env.KOOL_DATA_DIR ||= path.join(sharedDir, 'data');
if (existsSync(adminConfigFile)) {
  const adminConfig = parseEnv(readFileSync(adminConfigFile, 'utf8'));
  for (const name of ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET']) {
    if (Object.hasOwn(adminConfig, name)) process.env[name] = adminConfig[name];
  }
}

require('./current/server.js');
