// Copia la aplicación web dentro de las apps de móvil y añade el puente nativo
const fs = require('fs'), p = require('path'), d = p.join(__dirname, 'www');
fs.rmSync(d, { recursive: true, force: true }); fs.cpSync(p.join(__dirname, '../web'), d, { recursive: true }); fs.rmSync(p.join(d, 'sw.js'));
fs.copyFileSync(p.join(__dirname, 'node_modules/@capacitor/core/dist/capacitor.js'), p.join(d, 'lib/capacitor.js'));
const i = p.join(d, 'index.html'), h = fs.readFileSync(i, 'utf8').replace('<script src="lib/pdf.min.js">', '<script src="lib/capacitor.js"></script><script src="lib/pdf.min.js">')
  .replace('initial-scale=1"', 'initial-scale=1,viewport-fit=cover"');
if (!h.includes('lib/capacitor.js')) throw new Error('No se encontró dónde añadir capacitor.js'); fs.writeFileSync(i, h);
