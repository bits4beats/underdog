const test = require('node:test');
const checks = require('./checks.js');

for (const c of checks) test(c.name, c.fn);
