const path = require('node:path');

process.env.KOOL_DATA_DIR ||= path.join(__dirname, 'shared', 'data');
require('./current/server.js');
