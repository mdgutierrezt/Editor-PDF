// Copia la aplicación web dentro del programa de escritorio
const fs = require('fs'), p = require('path');
fs.rmSync(p.join(__dirname, 'web'), { recursive: true, force: true });
fs.cpSync(p.join(__dirname, '../web'), p.join(__dirname, 'web'), { recursive: true });
