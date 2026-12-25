{
'use strict';
const $ = i => document.getElementById(i), PL = PDFLib;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const uid = () => Math.random().toString(36).slice(2, 10);
const mod = r => ((r % 360) + 360) % 360, rad = r => r * Math.PI / 180;

/* ---------- iconos ---------- */
const I = {
  home: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  undo: 'M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3', redo: 'm16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h3',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', down: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  sliders: 'M4 7h9m5 0h2M4 17h3m5 0h8M13 4.500v5M7 14.500v5', rotl: 'M4 4v5h5M4.500 9A8 8 0 1 1 4 13', rotr: 'M20 4v5h-5M19.500 9A8 8 0 1 0 20 13',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', first: 'M5 4h14M12 20V9m-5 5 5-5 5 5', last: 'M5 20h14M12 4v11m-5-5 5 5 5-5',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', prev: 'm14 6-6 6 6 6', next: 'm10 6 6 6-6 6',
  up: 'm6 14 6-6 6 6', dn: 'm6 10 6 6 6-6', x: 'M6 6l12 12M18 6 6 18', eye: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  select: 'M6 3l12 9-6 1-3 6z', edit: 'M4 6h9M4 11h6M4 16h4M12 19l1-4 6-6 3 3-6 6z', text: 'M5 7V5h14v2M12 5v14M9 19h6',
  pen: 'M3 17c4-9 7-9 6-3s3 5 5 1 3-3 7-2', hl: 'M4 20h16M7 15l8-10 4 3-8 10H7z', cover: 'M4 6h16v12H4zM4 12l6-6M6 18 18 6M14 18l6-6',
  rect: 'M4 6h16v12H4z', ellipse: 'M3 12a9 6.500 0 1 0 18 0 9 6.500 0 1 0-18 0', arrow: 'M5 19 19 5M10 5h9v9',
  sig: 'M3 15c3-8 6-11 7-8s-5 9-2 9 4-6 6-5-1 4 1 4 2-2 5-2M3 20h18', img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e => e.innerHTML = ic(e.dataset.i));

/* ---------- tareas del inicio ---------- */
const PG = (x, y, w, h, f = '#fff') => `<path fill="${f}" stroke="#111417" d="M${x} ${y}h${w - 9}l9 9v${h - 9}h-${w}z"/>`, LN = (x, y, w, n) => Array.from({ length: n }, (_, i) => `<path stroke="#8d99a3" d="M${x} ${y + i * 8}h${i === n - 1 ? w * .6 : w}"/>`).join('');
const TASKS = {
  unir: { n: 'Unir PDF', d: 'Junta varios PDF e imágenes en un solo archivo.', l: 'Ordena los archivos o las páginas y descarga el PDF unido. «Ver en grande» las muestra a pantalla completa.', f: 'documento-unido',
    g: PG(6, 14, 34, 46) + PG(56, 14, 34, 46) + '<path stroke="#111417" stroke-width="4" d="M48 28v18M39 37h18"/>' },
  editar: { n: 'Editar PDF', d: 'Cambia texto, escribe, resalta, dibuja o añade imágenes.', l: 'Pulsa el lápiz de una página para editarla.', x: '-editado',
    g: PG(18, 6, 46, 60) + LN(26, 24, 30, 4) + '<path fill="#e8251a" stroke="#111417" d="m46 58 26-28 9 8-26 28-11 3z"/>' },
  firmar: { n: 'Firmar PDF', d: 'Dibuja tu firma o usa la que tienes guardada.', l: 'Pulsa el lápiz de la página que quieras firmar y elige «Firma».', x: '-firmado',
    g: PG(22, 6, 50, 60) + LN(30, 22, 32, 3) + '<path stroke="#1d3fbb" stroke-width="3" d="M31 56c5-13 10-17 11-12s-7 14-2 13 6-9 9-8-1 6 2 6 4-3 10-3"/>' },
  organizar: { n: 'Organizar páginas', d: 'Ordena, gira, duplica o elimina páginas.', l: 'Arrastra las páginas para ordenarlas. Selecciona varias para girarlas o eliminarlas a la vez.', x: '-organizado',
    g: PG(8, 10, 24, 32) + PG(37, 10, 24, 32, '#e8251a') + PG(66, 10, 24, 32) + '<path stroke="#111417" stroke-width="3" d="M22 54h52m-8-7 8 7-8 7"/>' },
  dividir: { n: 'Dividir PDF', d: 'Extrae páginas o separa cada una en un archivo.', l: 'Selecciona las páginas que quieras y pulsa «Extraer selección», o separa todas con «Dividir en .zip».', x: '-dividido',
    g: PG(4, 12, 36, 48) + PG(56, 12, 36, 48) + '<path stroke="#e8251a" stroke-width="3" stroke-dasharray="5 5" d="M48 6v60"/>' },
  imagenes: { n: 'Imágenes a PDF', d: 'Convierte fotos JPG, PNG o WebP en un PDF.', l: 'Cada imagen es una página. Arrástralas para ordenarlas.', f: 'imagenes', img: 1,
    g: PG(20, 6, 54, 60) + '<path fill="#9db4c4" stroke="#111417" d="M28 24h38v28H28z"/><path fill="#111417" stroke="none" d="m30 50 11-14 8 9 5-5 10 10z"/>' },
  numerar: { n: 'Numerar y marca de agua', d: 'Añade números de página o un texto de fondo.', l: 'Cambia la numeración o la marca de agua en «Opciones».', x: '-numerado',
    g: PG(24, 6, 46, 60) + LN(32, 22, 28, 3) + '<path fill="#e8251a" stroke="none" d="M38 48h18v12H38z"/><path stroke="#fff" d="M47 51v6m-2-5 2-1"/>' },
  proteger: { n: 'Proteger PDF', d: 'Ponle una contraseña para que solo lo abra quien tú quieras.', l: 'La contraseña se aplica al descargar. Puedes cambiarla en «Opciones».', x: '-protegido',
    g: PG(14, 6, 46, 60) + LN(22, 24, 28, 3) + '<path stroke="#111417" stroke-width="4" d="M57 44v-7a9 9 0 0 1 18 0v7"/><path fill="#e8251a" stroke="#111417" d="M51 44h30v22H51z"/>' }
};
$('tiles').innerHTML = Object.entries(TASKS).map(([k, t]) => `<button data-k="${k}"><svg viewBox="0 0 96 72" aria-hidden="true" fill="none" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${t.g}</svg><span><strong>${t.n}</strong>${t.d}</span></button>`).join('');
let view = 'home', mode = 'unir', start = null, fresh0 = false;   // start: tarea elegida que espera archivos; fresh0: empezar documento nuevo

/* ---------- estado ---------- */
const COL = ['#e8251a', '#2f7fd6', '#e0a100', '#7b4bc4', '#0e8f8a', '#d2588f', '#8a5a33', '#6d7982'];
const srcs = new Map(), sel = new Set(), cards = new Map(), thumbs = new Map();
let assets = {}, pages = [], undo = [], redo = [], anchor = null;
const opt = { num: '', pos: 'bc', from: 1, wm: '', name: 'documento-unido', size: 180 };
let outPw = '';

let tt;
const toast = (m, ms = 4500) => {
  const t = $('toast'), open = [...document.querySelectorAll('dialog[open]')].pop();
  (open || document.body).append(t); t.textContent = m; t.hidden = false;
  clearTimeout(tt); if (ms) tt = setTimeout(() => t.hidden = true, ms);
};
const ask = (t, p, ok, tap) => new Promise(r => {
  $('askt').textContent = t; $('askp').textContent = p; $('askok').textContent = ok;
  $('askok').onclick = tap || null; const d = $('dask'); d.returnValue = 'no'; d.onclose = () => r(d.returnValue === 'ok'); d.showModal();
});

const snap = () => JSON.stringify(pages);
const push = s => { undo.push(s); if (undo.length > 80) undo.shift(); redo = []; };
const commit = fn => { const s = snap(); fn(); if (snap() !== s) push(s); changed(); };
const travel = (a, b) => { if (!a.length) return; if (!pages.length) toWork(); b.push(snap()); pages = JSON.parse(a.pop()); changed(); };
const doUndo = () => travel(undo, redo), doRedo = () => travel(redo, undo);
function changed() {
  for (const id of sel) if (!pages.some(p => p.id === id)) sel.delete(id);
  render(); persist(); if ($('ed').open) edRefresh(); if ($('vw').open) vwRefresh();
}

/* ---------- guardado en este navegador ---------- */
let idb = null, pt;
const openDB = () => new Promise(r => {
  try {
    const q = indexedDB.open('unir-pdf', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('src'); q.result.createObjectStore('st'); };
    q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null);
  } catch { r(null); }
});
const store = (n, m = 'readwrite') => idb.transaction(n, m).objectStore(n);
const get = (n, k) => new Promise(r => { const q = store(n, 'readonly').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); });
function persist() {
  clearTimeout(pt);
  pt = setTimeout(() => {
    if (!idb) return;
    try {
      const ok = pages.filter(p => !p.src || !srcs.get(p.src).pw);   // los protegidos no se guardan
      store('st').put({ pages: ok, opt, mode, assets, order: [...srcs.values()].filter(s => !s.pw).map(s => ({ id: s.id, name: s.name, color: s.color })) }, 'st');
    } catch (e) { console.warn(e); }
  }, 400);
}
const keep = s => { try { if (idb && !s.pw) store('src').put(s.bytes, s.id); } catch (e) { console.warn(e); } };

/* ---------- carga ---------- */
let worker;
async function getWorker() {
  if (worker) return worker;
  try {
    if (location.protocol === 'file:') throw 0;
    const r = await fetch('lib/pdf.worker.min.js'); if (!r.ok) throw 0;
    pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' }));
  } catch { pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; }
  return worker = new pdfjsLib.PDFWorker();
}
const askPw = (name, bad) => new Promise(r => {
  const d = $('dpw'); $('pw').value = ''; $('pwmsg').textContent = (bad ? 'Esa contraseña no es correcta. ' : '') + `«${name}» necesita contraseña para abrirse.`;
  d.returnValue = ''; d.onclose = () => r(d.returnValue === 'ok' ? $('pw').value : null); d.showModal();
});
$('pwno').onclick = () => $('dpw').close('no');

async function openSrc(s) {
  const task = pdfjsLib.getDocument({ data: s.bytes.slice(), worker: await getWorker(), isEvalSupported: false, enableXfa: false });
  const skip = new Promise((_, no) => {
    task.onPassword = async (set, why) => {
      const p = await askPw(s.name, why === 2);
      if (p === null) { no(Object.assign(new Error('omitido'), { skip: 1 })); task.destroy(); } else { s.pw = p; set(p); }
    };
  });
  s.doc = await Promise.race([task.promise, skip]);
  srcs.set(s.id, s); return s;
}
async function imgToCanvas(file, max) {
  const b = await createImageBitmap(file), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
}
const blobOf = (c, t, q) => new Promise(r => c.toBlob(r, t, q));
async function imgToPdf(file) {
  const c = await imgToCanvas(file, 3000), png = file.type === 'image/png';
  const by = await (await blobOf(c, png ? 'image/png' : 'image/jpeg', .92)).arrayBuffer(), d = await PL.PDFDocument.create();
  const im = await (png ? d.embedPng(by) : d.embedJpg(by)), k = 842 / Math.max(c.width, c.height), w = c.width * k, h = c.height * k;
  d.addPage([w, h]).drawImage(im, { x: 0, y: 0, width: w, height: h }); return d.save();
}
async function addFiles(list) {
  const go2 = start, renew = fresh0; start = null; fresh0 = false;
  const fs = [...list]; if (!fs.length) return;
  const bad = []; const fresh = [];
  for (const [i, f] of fs.entries()) {
    toast(`Abriendo ${i + 1} de ${fs.length}: ${f.name}`, 0);
    try {
      const isImg = /^image\//.test(f.type);
      const bytes = isImg ? await imgToPdf(f) : new Uint8Array(await f.arrayBuffer());
      const s = await openSrc({ id: uid(), name: f.name, bytes, color: COL[srcs.size % COL.length] });
      for (let n = 0; n < s.doc.numPages; n++) {
        const pg = await s.doc.getPage(n + 1), v = pg.view;
        fresh.push({ id: uid(), src: s.id, n, v, r0: mod(pg.rotate), rot: 0, items: [] });
      }
      keep(s);
    } catch (e) { console.warn(e); if (!e.skip) bad.push(f.name); }
  }
  if (fresh.length) {
    if (go2) mode = go2; else if (view === 'home') mode = 'unir';
    if (renew || !pages.length) {
      opt.num = opt.wm = outPw = ''; opt.from = 1; sel.clear();
      const T = TASKS[mode]; opt.name = $('name').value = T.f || fs[0].name.replace(/\.\w+$/, '') + T.x;
    }
    view = 'work'; commit(() => pages = renew ? fresh : [...pages, ...fresh]); toWork();
  }
  if (bad.length) toast(`No se pudo abrir: ${bad.join(', ')}. Puede estar dañado o no ser un PDF ni una imagen compatible.`, 8000);
  else if ([...srcs.values()].some(s => s.pw && fresh.some(p => p.src === s.id))) toast('El archivo con contraseña no se guarda en este navegador: si recargas, tendrás que añadirlo de nuevo.', 7000);
  else $('toast').hidden = true;
  if (fresh.length && go2) enter();
}

/* ---------- inicio y tareas ---------- */
function toWork() { view = 'work'; try { if (location.hash !== '#trabajo') location.hash = 'trabajo'; } catch { } }
function goHome() { view = 'home'; try { history.replaceState(null, '', '#'); } catch { } render(); $('empty').scrollTop = 0; }
addEventListener('hashchange', () => {
  const v = location.hash === '#trabajo' && pages.length ? 'work' : 'home'; if (v === view) return;
  document.querySelectorAll('dialog[open]').forEach(d => d.close('no')); view = v; render();
});
function enter() {                       // lo primero que se abre en cada tarea
  const n = pages.length;
  if (mode === 'editar') edOpen(pages[0].id);
  else if (mode === 'firmar') { edOpen(pages[0].id); if (n === 1) sigOpen(); else toast('Ve con las flechas a la página que quieras firmar y pulsa «Firma».', 7000); }
  else if (mode === 'numerar') optOpen('num');
  else if (mode === 'proteger') optOpen('pw');
  else if (mode === 'unir' && fileOrder().length < 2) toast('Ahora pulsa «Añadir archivos» para elegir el siguiente PDF.', 7000);
}
const pickFor = k => { start = k; $('file').accept = TASKS[k].img ? 'image/jpeg,image/png,image/webp' : ACC; $('file').click(); };
const ACC = $('file').accept;
$('tiles').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; fresh0 = false;
  if (!pages.length) return pickFor(k);
  $('uset').textContent = TASKS[k].n; $('usep').textContent = `Tienes un documento abierto con ${pages.length} ${pages.length === 1 ? 'página' : 'páginas'}. Si abres otro archivo, lo sustituye; podrás recuperarlo con Deshacer.`;
  $('usecur').onclick = () => { $('duse').close(); mode = k; toWork(); render(); persist(); enter(); };
  $('usenew').onclick = () => { $('duse').close(); fresh0 = true; pickFor(k); };
  $('duse').showModal();
};
$('file').oncancel = () => { start = null; fresh0 = false; };
$('home').onclick = goHome; $('contb').onclick = () => { toWork(); render(); };

/* ---------- geometría: los elementos viven en el espacio de la página sin girar (y hacia abajo) ---------- */
const W = p => p.v[2] - p.v[0], H = p => p.v[3] - p.v[1], R = p => mod(p.r0 + p.rot);
const dw = p => R(p) % 180 ? H(p) : W(p), dh = p => R(p) % 180 ? W(p) : H(p);
const mat = p => ({ 0: '1 0 0 1 0 0', 90: `0 1 -1 0 ${H(p)} 0`, 180: `-1 0 0 -1 ${W(p)} ${H(p)}`, 270: `0 -1 1 0 0 ${W(p)}` })[R(p)];
const toBase = (p, x, y) => ({ 0: [x, y], 90: [y, H(p) - x], 180: [W(p) - x, H(p) - y], 270: [W(p) - y, x] })[R(p)];
const toDisp = (p, x, y) => ({ 0: [x, y], 90: [H(p) - y, x], 180: [W(p) - x, H(p) - y], 270: [y, W(p) - x] })[R(p)];
const toLocal = (o, x, y) => { const c = Math.cos(rad(o.r)), s = Math.sin(rad(o.r)), a = x - o.x, b = y - o.y; return [a * c + b * s, b * c - a * s]; };
const fromLocal = (o, a, b) => { const c = Math.cos(rad(o.r)), s = Math.sin(rad(o.r)); return [o.x + a * c - b * s, o.y + a * s + b * c]; };

const FF = { sans: 'Helvetica,Arial,"Liberation Sans",sans-serif', serif: '"Times New Roman",Times,"Liberation Serif",serif', mono: '"Courier New",Courier,"Liberation Mono",monospace' };
const mx = document.createElement('canvas').getContext('2d');
const tw = o => { mx.font = `${o.bold ? 'bold ' : ''}100px ${FF[o.font]}`; return Math.max(...o.text.split('\n').map(l => mx.measureText(l).width)) * o.size / 100; };
const box = o => o.t === 'text' ? [Math.max(tw(o), o.size / 2), o.text.split('\n').length * o.size * 1.2] : [o.w, o.h];
const penPath = o => { const a = o.w / (o.bw || 1), b = o.h / (o.bh || 1); return o.pts.map((q, i) => (i ? 'L' : 'M') + (q[0] * a).toFixed(2) + ' ' + (q[1] * b).toFixed(2)).join('') + (o.pts.length < 2 ? 'l.01 0' : ''); };
const arrowPath = o => {
  const a = Math.atan2(o.h, o.w), l = Math.min(Math.hypot(o.w, o.h), 8 + o.sw * 3), q = d => `${(o.w - l * Math.cos(a + d)).toFixed(2)} ${(o.h - l * Math.sin(a + d)).toFixed(2)}`;
  return `M0 0L${o.w} ${o.h}M${q(.5)}L${o.w} ${o.h}L${q(-.5)}`;
};
const ellPath = o => { const a = o.w / 2, b = o.h / 2; return `M0 ${b}A${a} ${b} 0 1 1 ${o.w} ${b}A${a} ${b} 0 1 1 0 ${b}Z`; };

function shape(o) {
  const st = `fill="none" stroke="${esc(o.color)}" stroke-width="${+o.sw}" stroke-linecap="round" stroke-linejoin="round"`;
  switch (o.t) {
    case 'text': return `<text font-family='${FF[o.font]}' font-size="${o.size}" ${o.bold ? 'font-weight="700"' : ''} fill="${esc(o.color)}" opacity="${o.op ?? 1}" xml:space="preserve">${o.text.split('\n').map((l, i) => `<tspan x="0" y="${o.size * (.93 + i * 1.2)}">${esc(l) || ' '}</tspan>`).join('')}</text>`;
    case 'hl': return `<rect width="${o.w}" height="${o.h}" fill="${esc(o.color)}" opacity=".5" style="mix-blend-mode:multiply"/>`;
    case 'cover': return `<rect width="${o.w}" height="${o.h}" fill="${esc(o.color)}"/>`;
    case 'rect': return `<rect width="${o.w}" height="${o.h}" ${st}/>`;
    case 'ellipse': return `<path d="${ellPath(o)}" ${st}/>`;
    case 'arrow': return `<path d="${arrowPath(o)}" ${st}/>`;
    case 'pen': return `<path d="${penPath(o)}" ${st}/>`;
    case 'img': return `<image href="${esc(assets[o.a] || '')}" width="${o.w}" height="${o.h}" preserveAspectRatio="none"/>`;
  }
}
const tf = o => `translate(${o.x} ${o.y}) rotate(${o.r})`;

/* números y marca de agua, como elementos de texto normales */
function decor(p, i, total) {
  const out = [], w = dw(p), h = dh(p), put = (o, x, y, a = 0) => { [o.x, o.y] = toBase(p, x, y); o.r = a - R(p); out.push(o); };
  if (opt.wm.trim()) {
    const o = { t: 'text', text: opt.wm.trim(), size: 10, font: 'sans', bold: true, color: '#8a939a', op: .28 }, a = -Math.atan2(h, w);
    o.size = Math.min(10 * Math.hypot(w, h) * .68 / tw(o), Math.min(w, h) * .3);
    const x = tw(o) / 2, y = o.size * .6; put(o, w / 2 - x * Math.cos(a) + y * Math.sin(a), h / 2 - x * Math.sin(a) - y * Math.cos(a), a * 180 / Math.PI);
  }
  const f = opt.from - 1;
  if (opt.num && i >= f) {
    const n = i - f + 1, t = total - f, o = { t: 'text', text: { n: `${n}`, nt: `${n} / ${t}`, p: `Página ${n} de ${t}` }[opt.num], size: 11, font: 'sans', color: '#222222' };
    const x = { c: (w - tw(o)) / 2, r: w - 36 - tw(o), l: 36 }[opt.pos[1]]; put(o, x, opt.pos[0] === 'b' ? h - 34 : 20);
  }
  return out;
}
const pageSVG = (p, href, i, attr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dw(p)} ${dh(p)}" ${attr}><g transform="matrix(${mat(p)})">
<rect width="${W(p)}" height="${H(p)}" fill="#fff"/>${href ? `<image href="${href}" width="${W(p)}" height="${H(p)}" preserveAspectRatio="none"/>` : ''}
${p.items.map((o, k) => `<g class="it" data-k="${k}" transform="${tf(o)}">${shape(o)}${attr ? hit(o) : ''}</g>`).join('')}<g pointer-events="none">${decor(p, i, pages.length).map(o => `<g transform="${tf(o)}">${shape(o)}</g>`).join('')}</g><g id="${attr ? 'ov' : ''}"></g></g></svg>`;
const hit = o => { const [w, h] = box(o), x = Math.min(0, w), y = Math.min(0, h); return `<rect x="${x - 4}" y="${y - 4}" width="${Math.abs(w) + 8}" height="${Math.abs(h) + 8}" fill="transparent"/>`; };

async function raster(p, scale) {
  const pg = await srcs.get(p.src).doc.getPage(p.n + 1), vp = pg.getViewport({ scale, rotation: 0 }), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  await pg.render({ canvasContext: x, viewport: vp }).promise; return c;
}

/* ---------- miniaturas ---------- */
const key = p => p.src + ':' + p.n; let queue = [], busy = 0;
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const p = pages.find(q => q.id === e.target.dataset.id);
  if (p && p.src && !thumbs.has(key(p))) { thumbs.set(key(p), ''); queue.push(p); pump(); }
}), { rootMargin: '400px' });
async function pump() {
  while (busy < 2 && queue.length) {
    const p = queue.shift(); busy++;
    raster(p, 460 / Math.max(W(p), H(p))).then(c => blobOf(c, 'image/jpeg', .85)).then(b => {
      thumbs.set(key(p), URL.createObjectURL(b));
      pages.forEach((q, i) => { if (q.src && key(q) === key(p)) draw(q, i); });
    }).catch(e => { console.warn(e); thumbs.delete(key(p)); }).finally(() => { busy--; pump(); });
  }
}
const draw = (p, i) => { const c = cards.get(p.id); if (c) c.firstElementChild.innerHTML = pageSVG(p, p.src && thumbs.get(key(p)), i); };

function render() {
  if (!pages.length) view = 'home';
  const has = view === 'work', T = TASKS[mode]; $('empty').hidden = has; $('work').hidden = $('home').hidden = !has;
  $('ttl').textContent = has ? T.n : 'Unir y editar PDF'; $('lead').textContent = T.l;
  document.querySelectorAll('[data-m]').forEach(e => e.hidden = !e.dataset.m.split(' ').includes(mode));
  document.querySelectorAll('[data-a=extract],[data-a=split]').forEach(b => b.classList.toggle('main', mode === 'dividir'));
  $('cont').hidden = !pages.length; $('contt').textContent = 'Tienes un documento abierto'; $('contn').textContent = `${T.n}: ${pages.length} ${pages.length === 1 ? 'página' : 'páginas'}`;
  $('undo').disabled = $('eundo').disabled = !undo.length; $('redo').disabled = $('eredo').disabled = !redo.length;
  $('total').value = pages.length; $('totalL').textContent = pages.length === 1 ? 'página' : 'páginas';
  const g = $('grid'), live = new Set(pages.map(p => p.id)), focus = document.activeElement?.closest?.('.pg')?.dataset.id;
  for (const [id, c] of cards) if (!live.has(id)) { io.unobserve(c); c.remove(); cards.delete(id); }
  const deco = JSON.stringify([opt, pages.length]);
  pages.forEach((p, i) => {
    let c = cards.get(p.id);
    if (!c) {
      c = document.createElement('article'); c.className = 'pg'; c.dataset.id = p.id; c.tabIndex = 0;
      c.innerHTML = `<div class="th"></div><button class="ico big" data-q="view" title="Ver en grande" aria-label="Ver en grande">${ic('full')}</button><footer><b><i></i><span></span></b><button class="ico" data-q="open" title="Editar" aria-label="Editar">${ic('eye')}</button><button class="ico" data-q="rot" title="Girar" aria-label="Girar">${ic('rotr')}</button><button class="ico" data-q="del" title="Eliminar" aria-label="Eliminar">${ic('trash')}</button></footer>`;
      cards.set(p.id, c);
    }
    const sig = JSON.stringify([p.rot, p.items, deco, i]);
    if (c.sig !== sig) { c.sig = sig; draw(p, i); c.querySelector('span').textContent = i + 1; }
    c.querySelector('b i').style.background = p.src ? srcs.get(p.src).color : 'transparent';
    c.title = p.src ? srcs.get(p.src).name + ', página ' + (p.n + 1) : 'Página en blanco';
    if (g.children[i] !== c) g.insertBefore(c, g.children[i] || null);
    io.unobserve(c); io.observe(c);
  });
  if (focus && cards.get(focus) && !$('ed').open) cards.get(focus).focus({ preventScroll: true });
  $('files').innerHTML = fileOrder().map((id, i, a) => {
    const s = srcs.get(id), n = pages.filter(p => p.src === id).length;
    return `<div class="f" data-id="${id}"><i style="background:${s.color}"></i><button class="n" data-f="sel" title="Seleccionar sus páginas"><b>${esc(s.name)}</b><small>${n} ${n === 1 ? 'página' : 'páginas'}</small></button><div><button class="ico" data-f="up" aria-label="Subir archivo" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="ico" data-f="dn" aria-label="Bajar archivo" ${i < a.length - 1 ? '' : 'disabled'}>${ic('dn')}</button><button class="ico" data-f="rm" aria-label="Quitar archivo">${ic('x')}</button></div></div>`;
  }).join('');
  marks();
}
function marks() {
  cards.forEach((c, id) => { c.classList.toggle('on', sel.has(id)); c.setAttribute('aria-selected', sel.has(id)); });
  $('selL').textContent = sel.size ? `Quitar selección (${sel.size})` : 'Seleccionar todo';
  document.querySelectorAll('.acts button,[data-a=extract]').forEach(b => b.disabled = !sel.size);
}
const fileOrder = () => [...new Set(pages.filter(p => p.src).map(p => p.src))];

/* ---------- acciones ---------- */
const picked = () => pages.filter(p => sel.has(p.id));
const clone = p => ({ ...JSON.parse(JSON.stringify(p)), id: uid() });
const turn = (ids, d) => commit(() => pages.forEach(p => { if (ids.has(p.id)) p.rot = mod(p.rot + d); }));
const drop = ids => { const n = ids.size; commit(() => pages = pages.filter(p => !ids.has(p.id))); toast(`${n === 1 ? '1 página eliminada' : n + ' páginas eliminadas'}. Puedes deshacerlo con la flecha de arriba.`); };
const act = {
  view: () => vwOpen((picked()[0] || pages[0]).id),
  all() { if (sel.size) sel.clear(); else pages.forEach(p => sel.add(p.id)); $('range').value = ''; marks(); },
  left: () => turn(sel, -90), right: () => turn(sel, 90), del: () => sel.size && drop(new Set(sel)),
  dup: () => commit(() => pages = pages.flatMap(p => sel.has(p.id) ? [p, clone(p)] : [p])),
  first: () => commit(() => pages = [...picked(), ...pages.filter(p => !sel.has(p.id))]),
  last: () => commit(() => pages = [...pages.filter(p => !sel.has(p.id)), ...picked()]),
  blank() {
    let at = pages.length; pages.forEach((p, i) => { if (sel.has(p.id)) at = i + 1; });
    const m = pages[at - 1]; commit(() => pages.splice(at, 0, { id: uid(), src: null, n: 0, v: m ? [0, 0, dw(m), dh(m)] : [0, 0, 595, 842], r0: 0, rot: 0, items: [] }));
    toast(`Página en blanco añadida en la posición ${at + 1}.`);
  },
  extract: () => run(async () => save(await build(picked()), fname() + '-seleccion.pdf')),
  split: () => run(async () => {
    const files = [], pad = String(pages.length).length;
    for (const [i, p] of pages.entries()) { toast(`Dividiendo página ${i + 1} de ${pages.length}`, 0); files.push([`${fname()}-${String(i + 1).padStart(pad, '0')}.pdf`, await build([p])]); }
    await save(zip(files), fname() + '.zip');
  })
};
$('bar').onclick = e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](); };
$('range').oninput = e => {
  sel.clear();
  for (const q of e.target.value.split(/[,; ]+/)) {
    const m = q.match(/^(\d+)(?:-(\d*))?$/); if (!m) continue;
    const a = +m[1], b = m[2] === undefined ? a : +(m[2] || pages.length);
    pages.forEach((p, i) => { if (i + 1 >= Math.min(a, b) && i + 1 <= Math.max(a, b)) sel.add(p.id); });
  }
  marks();
};
let dragged = 0;
$('grid').onclick = e => {
  const c = e.target.closest('.pg'); if (!c || Date.now() - dragged < 250) return; const id = c.dataset.id, q = e.target.closest('[data-q]')?.dataset.q;
  if (q === 'view') return vwOpen(id); if (q === 'open') return edOpen(id); if (q === 'rot') return turn(new Set([id]), 90); if (q === 'del') return drop(new Set([id]));
  if (e.shiftKey && anchor) { const a = pages.findIndex(p => p.id === anchor), b = pages.findIndex(p => p.id === id); if (a >= 0) pages.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(p => sel.add(p.id)); }
  else { sel.has(id) ? sel.delete(id) : sel.add(id); anchor = id; }
  $('range').value = ''; marks();
};
$('grid').ondblclick = e => { const c = e.target.closest('.pg'); if (c && !e.target.closest('button')) { sel.delete(c.dataset.id); marks(); bigOpen(c.dataset.id); } };
$('files').onclick = e => {
  const b = e.target.closest('[data-f]'); if (!b) return; const id = b.closest('.f').dataset.id, f = b.dataset.f;
  if (f === 'sel') { sel.clear(); pages.forEach(p => p.src === id && sel.add(p.id)); return marks(); }
  if (f === 'rm') return drop(new Set(pages.filter(p => p.src === id).map(p => p.id)));
  const o = fileOrder(), i = o.indexOf(id), j = i + (f === 'up' ? -1 : 1);[o[i], o[j]] = [o[j], o[i]];
  let last = o[0]; const own = pages.map(p => last = p.src || last);
  commit(() => pages = o.flatMap(s => pages.filter((_, k) => own[k] === s)));
};
new Sortable($('grid'), {
  animation: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 140, forceFallback: true, fallbackOnBody: true, fallbackTolerance: 5, delay: 220, delayOnTouchOnly: true, touchStartThreshold: 6, filter: 'button', preventOnFilter: false, scroll: true, scrollSensitivity: 90,
  onEnd(e) {
    dragged = Date.now(); if (e.oldIndex === e.newIndex) return;
    const id = e.item.dataset.id, order = [...$('grid').children].map(c => c.dataset.id), by = new Map(pages.map(p => [p.id, p]));
    const grp = sel.has(id) ? sel : new Set([id]), out = [];
    order.forEach(k => { if (k === id) pages.forEach(p => grp.has(p.id) && out.push(p)); else if (!grp.has(k)) out.push(by.get(k)); });
    commit(() => pages = out);
  }
});

$('add').onclick = () => { start = null; fresh0 = false; $('file').accept = ACC; $('file').click(); };
$('file').onchange = e => { const l = [...e.target.files]; e.target.value = ''; addFiles(l); };
$('undo').onclick = $('eundo').onclick = doUndo; $('redo').onclick = $('eredo').onclick = doRedo;
$('clear').onclick = async () => {
  if (!await ask('¿Vaciar todo?', 'Se quitan todas las páginas y ediciones, y se borra la copia guardada en este navegador. Tus archivos originales no cambian.', 'Vaciar')) return;
  pages = []; view = 'home'; try { history.replaceState(null, '', '#'); } catch { } opt.num = opt.wm = outPw = ''; opt.from = 1; undo = []; redo = []; assets = {}; sel.clear(); srcs.forEach(s => s.doc.destroy()); worker = null; srcs.clear(); thumbs.forEach(u => u && URL.revokeObjectURL(u)); thumbs.clear();
  try { store('src').clear(); store('st').delete('st'); } catch { } changed();
};
$('name').oninput = e => { opt.name = e.target.value; persist(); };
$('size').oninput = e => { opt.size = +e.target.value; $('grid').style.setProperty('--tw', opt.size + 'px'); persist(); };
$('opws').onchange = e => $('opw').type = e.target.checked ? 'text' : 'password';
$('opts').onclick = () => optOpen();
function optOpen(part) {
  document.querySelectorAll('[data-o]').forEach(d => d.hidden = !!part && d.dataset.o !== part); $('optt').textContent = part === 'pw' ? 'Proteger con contraseña' : part ? 'Numeración y marca de agua' : 'Opciones del PDF final';
  $('opws').checked = false; $('opw').type = 'password';
  $('onum').value = opt.num; $('opos').value = opt.pos; $('ofrom').value = opt.from; $('owm').value = opt.wm; $('opw').value = outPw; $('dopt').showModal(); if (part === 'pw') $('opw').focus();
}
$('dopt').onclose = () => { opt.num = $('onum').value; opt.pos = $('opos').value; opt.from = Math.max(1, parseInt($('ofrom').value) || 1); opt.wm = $('owm').value; outPw = $('opw').value; render(); persist(); };
$('save').onclick = () => mode === 'proteger' && !outPw ? optOpen('pw') : run(async () => save(await build(pages), fname() + '.pdf'));

let depth = 0; const isF = e => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', e => { if (isF(e)) { e.preventDefault(); depth++; $('over').hidden = false; } });
addEventListener('dragover', e => { if (isF(e)) e.preventDefault(); });
addEventListener('dragleave', e => { if (isF(e) && --depth <= 0) { depth = 0; $('over').hidden = true; } });
addEventListener('drop', e => { if (isF(e)) { e.preventDefault(); depth = 0; $('over').hidden = true; addFiles(e.dataTransfer.files); } });
addEventListener('keydown', e => {
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), typing = e.target.matches('input:not([type=range]),textarea,select');
  if (typing || document.querySelector('dialog.box[open]')) return;
  if (c && k === 'z') { e.preventDefault(); return e.shiftKey ? doRedo() : doUndo(); } if (c && k === 'y') { e.preventDefault(); return doRedo(); }
  if ($('ed').open) return edKey(e); if ($('vw').open) return vwKey(e);
  if (view !== 'work') return;
  const card = e.target.closest?.('.pg');
  if (c && k === 'a') { e.preventDefault(); pages.forEach(p => sel.add(p.id)); marks(); }
  else if (k === 'delete' || k === 'backspace') { if (sel.size) act.del(); else if (card) drop(new Set([card.dataset.id])); }
  else if (k === 'escape') { sel.clear(); marks(); }
  else if (card && e.target === card) {
    const i = pages.findIndex(p => p.id === card.dataset.id), d = { arrowleft: -1, arrowright: 1 }[k];
    if (k === 'enter') { e.preventDefault(); bigOpen(card.dataset.id); } if (k === ' ') { e.preventDefault(); card.click(); }
    if (d && pages[i + d]) { e.preventDefault(); if (e.altKey) commit(() => [pages[i], pages[i + d]] = [pages[i + d], pages[i]]); else cards.get(pages[i + d].id).focus(); }
  }
});

/* ---------- exportar ---------- */
const fname = () => (opt.name.trim().replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-') || 'documento-unido');
let working = false;
async function run(fn) {
  if (working) return; working = true; document.querySelectorAll('#save,[data-a=split]').forEach(b => b.disabled = true);
  try { await fn(); } catch (e) { console.error(e); toast('No se pudo crear el archivo: ' + (e.message || e.code || e), 9000); }
  working = false; document.querySelectorAll('#save,[data-a=split]').forEach(b => b.disabled = false); marks();
}
const hex = h => { const n = parseInt(h.slice(1), 16); return PL.rgb((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
async function loadLib(s) {
  const o = { password: s.pw || '', updateMetadata: false };
  let d = await PL.PDFDocument.load(s.bytes, o);
  try { const f = d.getForm(); if (f.getFields().length) f.flatten(); } catch (e) { console.warn('formulario sin aplanar', e); d = await PL.PDFDocument.load(s.bytes, o); }
  return d;
}
async function build(list) {
  const out = await PL.PDFDocument.create(), fonts = {}, imgs = {}, got = new Map(); let ras = 0;
  toast('Creando el PDF…', 0); await new Promise(r => setTimeout(r, 30));
  for (const id of new Set(list.map(p => p.src).filter(Boolean))) {
    const s = srcs.get(id), ns = [...new Set(list.filter(p => p.src === id).map(p => p.n))];
    try { const d = await loadLib(s), c = await out.copyPages(d, ns); got.set(id, { d, m: new Map(ns.map((n, i) => [n, c[i]])) }); }
    catch (e) { console.warn('se convierte en imagen', s.name, e); got.set(id, null); }
  }
  const embImg = async a => imgs[a] ||= await (assets[a].startsWith('data:image/png') ? out.embedPng(assets[a]) : out.embedJpg(assets[a]));
  for (const p of list) {
    let pg, v = p.v, g = p.src && got.get(p.src);
    if (g) {
      pg = g.m.get(p.n); if (pg) g.m.delete(p.n); else[pg] = await out.copyPages(g.d, [p.n]);
      out.addPage(pg);
    } else {
      v = [0, 0, W(p), H(p)]; pg = out.addPage([v[2], v[3]]);
      if (p.src) { ras++; const c = await raster(p, Math.min(2.5, 4000 / Math.max(W(p), H(p)))); pg.drawImage(await out.embedJpg(await (await blobOf(c, 'image/jpeg', .9)).arrayBuffer()), { x: 0, y: 0, width: v[2], height: v[3] }); }
    }
    pg.setRotation(PL.degrees(R(p)));
    for (const o of [...p.items, ...decor(p, pages.indexOf(p), pages.length)]) {
      const t = rad(-o.r), c = Math.cos(t), s = Math.sin(t);
      pg.pushOperators(PL.pushGraphicsState(), PL.concatTransformationMatrix(c, s, -s, c, v[0] + o.x, v[3] - o.y));
      const line = { borderColor: hex(o.color || '#000000'), borderWidth: o.sw, borderLineCap: PL.LineCapStyle.Round };
      const path = d => pg.drawSvgPath(d, { x: 0, y: 0, ...line });
      const rc = q => pg.drawRectangle({ x: 0, y: -o.h, width: o.w, height: o.h, ...q });
      if (o.t === 'text') {
        const F = PL.StandardFonts, fn = { sans: [F.Helvetica, F.HelveticaBold], serif: [F.TimesRoman, F.TimesRomanBold], mono: [F.Courier, F.CourierBold] }[o.font][o.bold ? 1 : 0];
        const font = fonts[fn] ||= await out.embedFont(fn), ls = o.text.split('\n'), ok = /^[\n\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/.test(o.text);
        if (ok) ls.forEach((l, i) => l && pg.drawText(l, { x: 0, y: -o.size * (.93 + i * 1.2), size: o.size, font, color: hex(o.color), opacity: o.op ?? 1 }));
        else {                                      // caracteres fuera de la fuente estándar: como imagen
          const [w, h] = box(o), k = Math.min(4, 4000 / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.ceil(w * k) + 8; cv.height = Math.ceil(h * k);
          const x = cv.getContext('2d'); x.font = `${o.bold ? 'bold ' : ''}${o.size * k}px ${FF[o.font]}`; x.fillStyle = o.color; ls.forEach((l, i) => x.fillText(l, 0, o.size * k * (.93 + i * 1.2)));
          pg.drawImage(await out.embedPng(cv.toDataURL()), { x: 0, y: -h, width: cv.width / k, height: h, opacity: o.op ?? 1 });
        }
      }
      else if (o.t === 'hl') rc({ color: hex(o.color), opacity: .5, blendMode: PL.BlendMode.Multiply });
      else if (o.t === 'cover') rc({ color: hex(o.color) });
      else if (o.t === 'rect') rc(line);
      else if (o.t === 'ellipse') path(ellPath(o));
      else if (o.t === 'arrow') path(arrowPath(o));
      else if (o.t === 'pen') path(penPath(o));
      else if (o.t === 'img' && assets[o.a]) pg.drawImage(await embImg(o.a), { x: 0, y: -o.h, width: o.w, height: o.h });
      pg.pushOperators(PL.popGraphicsState());
    }
  }
  out.setTitle(fname());
  if (outPw) await out.encrypt({ userPassword: outPw, ownerPassword: outPw, permissions: { printing: 'highResolution', modifying: true, copying: true, annotating: true, fillingForms: true, contentAccessibility: true, documentAssembly: true } });
  build.ras = ras; return out.save();
}
let dl; const inClaude = !!window.claude?.use, cap = window.capacitorExports, native = !!cap?.Capacitor.isNativePlatform();
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
/* Apps de Android e iOS: Android guarda en Documentos; iOS abre el menú para guardar o compartir */
async function saveNative(b, filename) {
  const fs = cap.registerPlugin('Filesystem'), sh = cap.registerPlugin('Share'), data = await b64(b);
  if (cap.Capacitor.getPlatform() === 'android') {
    try {
      const m = filename.match(/^(.*)(\.\w+)$/), have = new Set((await fs.readdir({ path: '', directory: 'DOCUMENTS' }).catch(() => ({ files: [] }))).files.map(f => f.name));
      let n = filename, i = 1; while (have.has(n)) n = `${m[1]} (${i++})${m[2]}`;
      await fs.writeFile({ path: n, data, directory: 'DOCUMENTS' }); return n;
    } catch (e) { console.warn(e); }
  }
  const { uri } = await fs.writeFile({ path: filename, data, directory: 'CACHE' });
  try { await sh.share({ title: filename, files: [uri] }); } catch (e) { if (!/cancel/i.test(e.message)) throw e; return null; }
  return filename;
}

if (inClaude) dl = claude.use('downloads').catch(() => null);
async function save(data, filename) {
  const b = new Blob([data], { type: filename.endsWith('zip') ? 'application/zip' : 'application/pdf' });
  let where = '';
  if (native) {
    const n = await saveNative(b, filename); if (!n) return toast('Descarga cancelada.');
    if (cap.Capacitor.getPlatform() === 'android') where = ' Está en la carpeta Documentos.'; filename = n;
  } else if (isIOS && !inClaude && navigator.canShare?.({ files: [new File([b], filename, { type: b.type })] })) {
    // Safari solo deja compartir justo después de un toque, así que se pide aquí
    if (!await ask('Tu archivo está listo', 'Elige «Guardar en Archivos» o la app a la que quieras enviarlo.', 'Guardar o compartir', () => navigator.share({ files: [new File([b], filename, { type: b.type })] }).catch(e => e.name !== 'AbortError' && toast('No se pudo compartir el archivo.')))) return toast('Descarga cancelada.');
    return $('toast').hidden = true;
  } else if (inClaude) {
    const d = await dl; if (!d) return toast('Esta vista no permite descargar. Abre la página en claude.ai con tu cuenta.', 9000);
    try { toast('Confirma la descarga…', 0); await d.save({ filename, data: b }); }
    catch (e) {
      return toast({ declined: 'Descarga cancelada.', rate_limited: 'Ya hay una descarga pendiente. Espera un momento y repite.', host_unavailable: 'Esta app no puede guardar archivos. Abre la página en un navegador.' }[e.code] || 'No se pudo descargar (' + (e.code || e.message) + ').', 8000);
    }
  } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  const mb = b.size / 1048576;
  toast(`${filename} (${mb < 1 ? Math.ceil(b.size / 1024) + ' KB' : mb.toFixed(1).replace('.', ',') + ' MB'}) listo.` + where + (build.ras ? ` ${build.ras} página(s) de un archivo dañado se incluyeron como imagen.` : ''), 7000);
}
/* zip sin compresión */
const CT = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; });
function zip(files) {
  const parts = [], cen = []; let off = 0;
  for (const [n, d] of files) {
    const nm = new TextEncoder().encode(n); let c = -1; for (const x of d) c = CT[(c ^ x) & 255] ^ c >>> 8; c = ~c >>> 0;
    const h = new DataView(new ArrayBuffer(26)); h.setUint16(0, 20, true); h.setUint16(2, 0x800, true); h.setUint16(8, 0x21, true); h.setUint32(10, c, true); h.setUint32(14, d.length, true); h.setUint32(18, d.length, true); h.setUint16(22, nm.length, true);
    const hb = new Uint8Array(h.buffer), t = new DataView(new ArrayBuffer(14)); t.setUint32(10, off, true);
    parts.push(new Uint8Array([80, 75, 3, 4]), hb, nm, d); cen.push(new Uint8Array([80, 75, 1, 2, 20, 0]), hb, new Uint8Array(t.buffer), nm); off += 30 + nm.length + d.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  const all = [...parts, ...cen, new Uint8Array(e.buffer)], out = new Uint8Array(off + cs + 22); let q = 0; for (const a of all) { out.set(a, q); q += a.length; } return out;
}

/* ---------- visor a pantalla completa ---------- */
let vcur = null, vz = 1, vio = null; const vimg = new Map();     // id -> { k, url, s }
const bigOpen = id => mode === 'editar' || mode === 'firmar' ? edOpen(id) : vwOpen(id);
function vwOpen(id) { vcur = id; vz = 1; $('vw').showModal(); vwRefresh(); $('vs').focus({ preventScroll: true }); }
const vfit = p => { const s = $('vs'); return Math.max(.05, Math.min((s.clientWidth - 24) / dw(p), (s.clientHeight - 24) / dh(p))) * vz; };
function vdraw(d, p) { const i = pages.indexOf(p), im = vimg.get(p.id); d.innerHTML = pageSVG(p, p.src && (im && im.k === key(p) ? im.url : thumbs.get(key(p))), i); }
function vwRefresh() {
  if (!pages.length) { $('vw').close(); return; }
  if (!pages.some(p => p.id === vcur)) vcur = pages[Math.min(vwRefresh.i || 0, pages.length - 1)].id;
  vio?.disconnect(); vio = new IntersectionObserver(es => es.forEach(e => {
    const p = pages.find(q => q.id === e.target.dataset.id); if (!p) return;
    if (e.isIntersecting) { vhi(p, e.target); } else { const o = vimg.get(p.id); if (o) { vimg.delete(p.id); vdraw(e.target, p); URL.revokeObjectURL(o.url); } }
  }), { root: $('vs'), rootMargin: '60% 0px' });
  $('vl').replaceChildren(...pages.map((p, i) => {
    const d = document.createElement('div'), s = vfit(p); d.className = 'vp'; d.dataset.id = p.id; d.style.cssText = `width:${dw(p) * s}px;height:${dh(p) * s}px`; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Página ' + (i + 1)); vdraw(d, p); return d;
  }));
  vgo(vcur, false); [...$('vl').children].forEach(d => vio.observe(d)); $('vzf').textContent = Math.round(vz * 100) + '%';
}
async function vhi(p, d) {
  if (!p.src) return; const s = Math.min(vfit(p) * Math.min(devicePixelRatio || 1, 2), 3400 / Math.max(W(p), H(p))), o = vimg.get(p.id);
  if (o && o.k === key(p) && o.s >= s * .95) return;
  try {
    const b = await blobOf(await raster(p, s), 'image/jpeg', .92); if (!d.isConnected) return;
    vimg.set(p.id, { k: key(p), url: URL.createObjectURL(b), s }); const q = pages.find(x => x.id === p.id); if (q) vdraw(d, q); if (o) URL.revokeObjectURL(o.url);
  } catch (e) { console.warn(e); }
}
function vgo(id, smooth = true) {
  const d = [...$('vl').children].find(x => x.dataset.id === id), s = $('vs'); if (!d) return;
  s.scrollTo({ top: d.offsetTop - Math.max(12, (s.clientHeight - d.offsetHeight) / 2), left: (s.scrollWidth - s.clientWidth) / 2, behavior: smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' }); vmark(id);
}
function vmark(id) { vcur = id; const i = pages.findIndex(p => p.id === id); vwRefresh.i = i; $('vpos').value = `${i + 1} / ${pages.length}`; $('vprev').disabled = i <= 0; $('vnext').disabled = i >= pages.length - 1; }
$('vs').onscroll = () => {
  const s = $('vs'), m = s.scrollTop + s.clientHeight / 2; let b = null, q = 1e9;
  for (const d of $('vl').children) { const t = Math.max(d.offsetTop - m, m - d.offsetTop - d.offsetHeight, 0); if (t < q) { q = t; b = d; } }
  if (b && b.dataset.id !== vcur) vmark(b.dataset.id);
};
const vstep = d => { const i = pages.findIndex(p => p.id === vcur) + d; if (pages[i]) vgo(pages[i].id); };
const vzoom = z => { vz = Math.min(6, Math.max(.3, z)); vwRefresh(); };
$('vprev').onclick = () => vstep(-1); $('vnext').onclick = () => vstep(1); $('vzi').onclick = () => vzoom(vz * 1.3); $('vzo').onclick = () => vzoom(vz / 1.3); $('vzf').onclick = () => vzoom(1);
$('vl').ondblclick = e => { const d = e.target.closest('.vp'); if (d) { vcur = d.dataset.id; vzoom(vz > 1.05 ? 1 : 2); } };
$('vs').addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); vzoom(vz * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); } }, { passive: false });
$('vrot').onclick = () => turn(new Set([vcur]), 90); $('vdel').onclick = () => drop(new Set([vcur])); $('ved').onclick = () => edOpen(vcur); $('vdone').onclick = () => $('vw').close();
$('vw').onclose = () => { vio?.disconnect(); $('vl').replaceChildren(); vimg.forEach(o => URL.revokeObjectURL(o.url)); vimg.clear(); cards.get(vcur)?.scrollIntoView({ block: 'nearest' }); };
let vrt; addEventListener('resize', () => { clearTimeout(vrt); vrt = setTimeout(() => { if ($('vw').open) vwRefresh(); }, 150); });
function vwKey(e) {
  const f = { ArrowRight: () => vstep(1), PageDown: () => vstep(1), ArrowLeft: () => vstep(-1), PageUp: () => vstep(-1), Home: () => vgo(pages[0].id), End: () => vgo(pages[pages.length - 1].id), '+': () => vzoom(vz * 1.3), '-': () => vzoom(vz / 1.3), 0: () => vzoom(1), Delete: () => drop(new Set([vcur])) }[e.key];
  if (f && !e.ctrlKey && !e.metaKey) { e.preventDefault(); f(); }
}

/* ---------- editor ---------- */
const TOOLS = [['select', 'Mover'], ['edit', 'Cambiar texto'], ['text', 'Escribir'], ['sig', 'Firma'], ['img', 'Imagen'], ['pen', 'Lápiz'], ['hl', 'Resaltar'], ['cover', 'Tapar'], ['rect', 'Recuadro'], ['ellipse', 'Círculo'], ['arrow', 'Flecha']];
const HINT = { select: 'Toca un elemento añadido para moverlo o cambiarlo.', edit: 'Toca una línea de texto para reescribirla. El original queda tapado, no borrado.', text: 'Toca donde quieras escribir.', pen: '', hl: 'Arrastra sobre lo que quieras resaltar.', cover: 'Arrastra para tapar. No sirve para datos secretos: el contenido sigue debajo.', rect: '', ellipse: '', arrow: '' };
const st = { text: { color: '#111417', size: 14, font: 'sans', bold: false }, pen: { color: '#1d3fbb', sw: 2 }, hl: { color: '#ffe14d' }, cover: { color: '#ffffff' }, rect: { color: '#e8251a', sw: 2 }, ellipse: { color: '#e8251a', sw: 2 }, arrow: { color: '#e8251a', sw: 2 } };
let cur, tool = 'select', pick = -1, zoom = 0, scale = 1, hi = { k: '', url: '', c: null, s: 0 }, tlines = null, ta = null, tok = 0;
const cp = () => pages.find(p => p.id === cur);
$('tools').innerHTML = TOOLS.map(([k, n]) => `<button data-t="${k}">${ic(k)}${n}</button>`).join('');
$('tools').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; endText(); const t = b.dataset.t; if (t === 'sig') return sigOpen(); if (t === 'img') { return $('imgfile').click(); } setTool(t); };
function setTool(t) { tool = t; pick = -1; edRefresh(); }
function edOpen(id) { cur = id; tool = 'select'; pick = -1; zoom = 0; tlines = null; $('ed').showModal(); edRefresh(); }
$('ed').onclose = () => { endText(); render(); if ($('vw').open) return vwRefresh(); cards.get(cur)?.scrollIntoView({ block: 'nearest' }); };
$('ed').oncancel = e => { if (ta || pick >= 0) { e.preventDefault(); endText(); pick = -1; edRefresh(); } };
$('done').onclick = () => $('ed').close();
const go = d => { endText(); const i = pages.findIndex(p => p.id === cur) + d; if (pages[i]) { cur = pages[i].id; pick = -1; tlines = null; $('stage').scrollTop = 0; edRefresh(); } };
$('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
$('erot').onclick = () => { endText(); turn(new Set([cur]), 90); };
$('edel').onclick = () => { endText(); const i = pages.findIndex(p => p.id === cur), nx = pages[i + 1] || pages[i - 1], id = cur; if (nx) cur = nx.id; else $('ed').close(); pick = -1; tlines = null; drop(new Set([id])); };
const setZoom = z => { endText(); zoom = z && Math.min(5, Math.max(.2, z)); edRefresh(); };
$('zi').onclick = () => setZoom(scale * 1.25); $('zo').onclick = () => setZoom(scale / 1.25); $('zf').onclick = () => setZoom(0);
const roS = new ResizeObserver(() => { if ($('ed').open && !zoom && !ta) edRefresh(); }); roS.observe($('stage'));

function edRefresh() {
  if (!cp()) { if (!pages.length) { $('ed').close(); return; } cur = pages[0].id; pick = -1; tlines = null; }
  const p = cp(), i = pages.indexOf(p), sg = $('stage'); if (pick >= p.items.length) pick = -1;
  scale = zoom || Math.max(.1, Math.min((sg.clientWidth - 40) / dw(p), (sg.clientHeight - 40) / dh(p)));
  $('pos').value = `${i + 1} / ${pages.length}`; $('prev').disabled = !i; $('next').disabled = i === pages.length - 1; $('zf').textContent = Math.round(scale * 100) + '%';
  document.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tool));
  paint(); props(); hires(p); if (tool === 'edit' && !tlines) loadLines(p);
}
function paint() {
  const p = cp(), i = pages.indexOf(p), href = p.src && (hi.k === key(p) ? hi.url : thumbs.get(key(p)));
  const old = $('sheet').querySelector('svg'), w = dw(p) * scale, h = dh(p) * scale;
  $('sheet').style.cssText = `width:${w}px;height:${h}px`; old?.remove();
  $('sheet').insertAdjacentHTML('afterbegin', pageSVG(p, href, i, `width="${w}" height="${h}" style="touch-action:${tool === 'select' || tool === 'edit' || tool === 'text' ? 'pan-x pan-y' : 'none'};cursor:${{ select: 'default', edit: 'text', text: 'text' }[tool] || 'crosshair'}"`));
  overlay();
}
function overlay() {
  const p = cp(), ov = $('sheet').querySelector('#ov'), o = p.items[pick], u = 1 / scale; let h = '';
  if (tool === 'edit' && tlines) h += tlines.map(l => `<rect transform="${tf(l)}" width="${l.w}" height="${l.h}" fill="#2f7fd618" stroke="#2f7fd6" stroke-width="${u}" stroke-dasharray="${3 * u}"/>`).join('');
  if (o) { const [w, b] = box(o), x = Math.min(0, w), y = Math.min(0, b); h += `<g transform="${tf(o)}"><rect x="${x - 3 * u}" y="${y - 3 * u}" width="${Math.abs(w) + 6 * u}" height="${Math.abs(b) + 6 * u}" fill="none" stroke="#2f7fd6" stroke-width="${1.5 * u}" pointer-events="none"/><circle class="hd" cx="${w}" cy="${b}" r="${9 * u}" fill="#fff" stroke="#2f7fd6" stroke-width="${3 * u}" style="cursor:nwse-resize;touch-action:none"/></g>`; }
  ov.innerHTML = h;
}
let hbusy = false;
async function hires(p) {
  if (!p.src) return; const s = Math.min(scale * Math.min(devicePixelRatio || 1, 2), 3800 / Math.max(W(p), H(p)));
  if (hi.k === key(p) && hi.s >= s * .95) return; const me = ++tok;
  await new Promise(r => setTimeout(r, 60)); if (me !== tok) return;
  try {
    const c = await raster(p, s), b = await blobOf(c, 'image/png'); if (me !== tok) return;
    const old = hi.url; hi = { k: key(p), url: URL.createObjectURL(b), c, s }; if (old) setTimeout(() => URL.revokeObjectURL(old), 3000);
    if (!cp()?.src || key(cp()) !== hi.k) return; const im = $('sheet').querySelector('svg>g>image'); if (!im) paint(); else im.setAttribute('href', hi.url);
  } catch (e) { console.warn(e); }
}

/* líneas de texto del PDF original */
async function loadLines(p) {
  if (!p.src) { tlines = []; return; }
  const id = p.id, pg = await srcs.get(p.src).doc.getPage(p.n + 1), tc = await pg.getTextContent(), out = [];
  for (const it of tc.items) {
    if (!it.str || !it.str.trim() && !out.length) continue; const m = it.transform, size = Math.hypot(m[2], m[3]); if (size < 2) continue;
    const r = -Math.atan2(m[1], m[0]) * 180 / Math.PI, bx = m[4] - p.v[0], by = p.v[3] - m[5], l = out[out.length - 1];
    if (l && Math.abs(l.r - r) < 1) {
      const [a, b] = toLocal({ x: l.bx, y: l.by, r: l.r }, bx, by), gap = a - l.w;
      if (Math.abs(b) < size * .25 && gap > -size * .3 && gap < size * .9 && Math.abs(l.size - size) < size * .35) { if (gap > size * .15 && !/\s$/.test(l.text) && !/^\s/.test(it.str)) l.text += ' '; l.text += it.str; l.w = Math.max(l.w, a + it.width); continue; }
    }
    if (!it.str.trim()) continue;
    let nm = ''; try { nm = pg.commonObjs.get(it.fontName).name || ''; } catch { }
    const fam = tc.styles[it.fontName]?.fontFamily || '';
    out.push({ bx, by, r, size, w: it.width, text: it.str, bold: /bold|black|heavy|semib/i.test(nm), font: /mono|courier|consol/i.test(nm + fam) ? 'mono' : /times|garamond|georgia|cambria|roman|minion|serif(?!-)/i.test(nm + (fam === 'serif' ? 'serif' : '')) && !/sans/i.test(nm) ? 'serif' : 'sans' });
  }
  out.forEach(l => { [l.x, l.y] = fromLocal({ x: l.bx, y: l.by, r: l.r }, 0, -l.size * .93); l.h = l.size * 1.2; l.text = l.text.trimEnd(); });
  if (cur !== id) return; tlines = out; if (tool === 'edit') { overlay(); if (!out.length) toast('Esta página no tiene texto editable; parece una imagen o un escaneo. Usa «Tapar» y «Escribir».', 7000); }
}
function sample(l) {                       // color de fondo y de letra
  if (!hi.c || hi.k !== key(cp())) return ['#ffffff', '#111417'];
  const cs = [[0, 0], [l.w, 0], [0, l.h], [l.w, l.h]].map(q => fromLocal(l, ...q)), xs = cs.map(c => c[0] * hi.s), ys = cs.map(c => c[1] * hi.s);
  const x = Math.max(0, Math.floor(Math.min(...xs))), y = Math.max(0, Math.floor(Math.min(...ys))), w = Math.min(hi.c.width - x, Math.ceil(Math.max(...xs)) - x), h = Math.min(hi.c.height - y, Math.ceil(Math.max(...ys)) - y);
  if (w < 1 || h < 1) return ['#ffffff', '#111417'];
  const d = hi.c.getContext('2d').getImageData(x, y, w, h).data, n = new Map(); let best = 0, bg = 0;
  for (let i = 0; i < d.length; i += 4) { const k = d[i] << 16 | d[i + 1] << 8 | d[i + 2], c = (n.get(k) || 0) + 1; n.set(k, c); if (c > best) { best = c; bg = k; } }
  let far = -1, fg = 0; const ds = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.abs((a & 255) - (b & 255));
  for (const [k, c] of n) { const q = ds(k, bg) * Math.min(1, c / 4); if (q > far) { far = q; fg = k; } }
  return [bg, fg].map(k => '#' + k.toString(16).padStart(6, '0'));
}

const pt2 = e => { const r = $('sheet').getBoundingClientRect(); return toBase(cp(), (e.clientX - r.left) / scale, (e.clientY - r.top) / scale); };
$('sheet').onpointerdown = e => {
  if (e.button || e.target === ta) return; if (ta) { endText(); endText.at = Date.now(); if (tool === 'text') { e.preventDefault(); return; } }
  const p = cp(), before = snap(), [x, y] = pt2(e); let mode, o, off;
  if (e.target.classList.contains('hd')) { o = p.items[pick]; mode = 'size'; off = [...box(o), o.size]; }
  else if (tool === 'select') {
    const g = e.target.closest('.it'); pick = g ? +g.dataset.k : -1; if (!g) { overlay(); props(); return; }
    o = p.items[pick]; mode = 'move'; off = [x - o.x, y - o.y]; overlay(); props();
  }
  else if (tool === 'text' || tool === 'edit') return;     // se resuelven en click
  else {
    o = { t: tool, x, y, r: -R(p), w: 0, h: 0, ...st[tool] }; if (tool === 'pen') o.pts = [[0, 0]]; p.items.push(o); mode = 'draw';
  }
  e.preventDefault(); $('sheet').setPointerCapture(e.pointerId);
  const mv = ev => {
    const [a, b] = pt2(ev);
    if (mode === 'move') { o.x = a - off[0]; o.y = b - off[1]; }
    else {
      const [l, m] = toLocal(o, a, b);
      if (mode === 'size') {
        if (o.t === 'text') o.size = Math.min(400, Math.max(4, off[2] * Math.max(l / off[0], m / off[1])));
        else if (o.t === 'img') { const k = Math.max(l / off[0], m / off[1], 8 / off[0], 8 / off[1]); o.w = off[0] * k; o.h = off[1] * k; }
        else if (o.t === 'arrow') { o.w = l; o.h = m; } else { o.w = Math.max(3, l); o.h = Math.max(3, m); }
      } else if (o.t === 'pen') o.pts.push([+l.toFixed(2), +m.toFixed(2)]); else { o.w = l; o.h = m; if (ev.shiftKey && o.t !== 'arrow') o.h = Math.sign(m) * Math.abs(l); }
    }
    if (mode === 'draw' && o.t !== 'arrow' && o.t !== 'pen') { const v = norm({ ...o }); p.items[p.items.length - 1] = v; paint(); p.items[p.items.length - 1] = o; }
    else { if (o.t === 'pen' && mode === 'draw') { o.w = o.h = o.bw = o.bh = 1; } paint(); }
  };
  const up = () => {
    const s = $('sheet'); s.onpointermove = s.onpointerup = s.onpointercancel = null;
    if (mode === 'draw') {
      if (o.t === 'pen') {
        const X = o.pts.map(q => q[0]), Y = o.pts.map(q => q[1]), a = Math.min(...X), b = Math.min(...Y); [o.x, o.y] = fromLocal(o, a, b); o.pts = o.pts.map(q => [q[0] - a, q[1] - b]);
        o.w = o.bw = Math.max(1, Math.max(...X) - a); o.h = o.bh = Math.max(1, Math.max(...Y) - b);
      } else if (Math.hypot(o.w, o.h) < 4) { p.items.pop(); return paint(); } else if (o.t !== 'arrow') norm(o);
      if (o.t !== 'pen') { tool = 'select'; pick = p.items.length - 1; }
    }
    if (snap() !== before) push(before); changed();
  };
  $('sheet').onpointermove = mv; $('sheet').onpointerup = up; $('sheet').onpointercancel = up;
};
function norm(o) { const a = Math.min(0, o.w), b = Math.min(0, o.h);[o.x, o.y] = fromLocal(o, a, b); o.w = Math.abs(o.w); o.h = Math.abs(o.h); return o; }
$('sheet').onclick = e => {
  if (ta || Date.now() - endText.at < 300) return; const p = cp(), [x, y] = pt2(e);
  if (tool === 'text') {
    const s = snap(), o = { t: 'text', x: 0, y: 0, r: -R(p), text: '', ...st.text }; o.x = x; o.y = y;[o.x, o.y] = fromLocal(o, 0, -o.size * .6); p.items.push(o); pick = p.items.length - 1; edText(o, s);
  } else if (tool === 'edit' && tlines) {
    const l = tlines.find(q => { const [a, b] = toLocal(q, x, y); return a >= -2 && a <= q.w + 2 && b >= 0 && b <= q.h; }); if (!l) return;
    const s = snap(), [bg, fg] = sample(l), c = { t: 'cover', x: 0, y: 0, r: l.r, w: l.w + 2, h: l.size * 1.22, color: bg };[c.x, c.y] = fromLocal(l, -1, -l.size * .02);
    const o = { t: 'text', x: l.x, y: l.y, r: l.r, text: l.text, size: +l.size.toFixed(2), font: l.font, bold: l.bold, color: fg };
    p.items.push(c, o); pick = p.items.length - 1; edText(o, s, l.text);
  }
};
$('sheet').ondblclick = () => { const o = cp().items[pick]; if (tool === 'select' && o?.t === 'text' && !ta) edText(o, snap()); };

function edText(o, before, orig) {
  const p = cp(); paint(); props(); $('sheet').querySelector(`[data-k="${p.items.indexOf(o)}"]`).style.visibility = 'hidden';
  ta = document.createElement('textarea'); ta.id = 'inline'; ta.value = o.text; ta.o = o; ta.before = before; ta.orig = orig; ta.setAttribute('aria-label', 'Texto'); ta.spellcheck = false;
  ta.fit = () => {
    const [x, y] = toDisp(p, o.x, o.y), t = { ...o, text: ta.value || ' ' }, [w, h] = box(t);
    ta.style.cssText = `left:${x * scale}px;top:${y * scale}px;transform:rotate(${o.r + R(p)}deg);font:${o.bold ? 700 : 400} ${o.size * scale}px/1.2 ${FF[o.font]};color:${o.color};width:${(w + o.size) * scale}px;height:${h * scale + 2}px`;
  };
  ta.oninput = ta.fit; ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); endText(); } };
  $('sheet').append(ta); ta.fit(); ta.focus({ preventScroll: true }); if (orig) ta.select();
}
function endText() {
  if (!ta) return; const { o, before, orig, value } = ta, p = cp(); ta.remove(); ta = null;
  const v = value.replace(/\s+$/, '');
  if (orig !== undefined && v === orig) pages = JSON.parse(before);      // sin cambios: no tocar la página
  else { o.text = v; if (!v) p.items.splice(p.items.indexOf(o), 1); if (snap() !== before) push(before); }
  if (tool === 'text' && v) { tool = 'select'; pick = p.items.indexOf(o); } else pick = -1;
  changed();
}
endText.at = 0;

function props() {
  const o = cp()?.items[pick], s = o || st[tool], t = o?.t || tool, b = $('props'); if (b.contains(document.activeElement) && b.t === t + pick) return; b.t = t + pick;
  let h = '';
  if (s?.color && t !== 'img') h += `<label>Color <input type="color" id="pc" value="${s.color}"></label>`;
  if (s?.sw) h += `<label>Grosor <input type="number" id="pw2" min="0.5" max="40" step="0.5" value="${s.sw}"></label>`;
  if (t === 'text') h += `<label>Tamaño <input type="number" id="ps" min="4" max="400" value="${Math.round(s.size * 10) / 10}"></label><select id="pf" aria-label="Tipo de letra"><option value="sans">Helvetica</option><option value="serif">Times</option><option value="mono">Courier</option></select><button class="btn ${s.bold ? 'on' : ''}" id="pb">Negrita</button>`;
  if (o) h += (t === 'text' ? '<button class="btn" id="pe">Editar texto</button>' : '') + '<button class="btn" id="pa">Copiar a todas las páginas</button><button class="ico red" id="px" aria-label="Eliminar elemento" title="Eliminar elemento">' + ic('trash') + '</button>';
  else h += `<span>${HINT[tool] || ''}</span>`;
  b.innerHTML = h;
  const set = (k, v) => { st[t] && (st[t][k] = v); if (ta) { ta.o[k] = v; ta.fit(); } else if (o) { const c = cp().items[pick]; commit(() => c[k] = v); } };
  const on = (id, ev, f) => { if ($(id)) $(id)[ev] = f; };
  on('pc', 'onchange', e => set('color', e.target.value)); on('pw2', 'onchange', e => set('sw', Math.min(40, Math.max(.5, +e.target.value || 1)))); on('ps', 'onchange', e => set('size', Math.min(400, Math.max(4, +e.target.value || 12))));
  if ($('pf')) { $('pf').value = s.font; $('pf').onchange = e => set('font', e.target.value); }
  on('pb', 'onpointerdown', e => e.preventDefault()); on('pb', 'onclick', () => { const v = !(ta ? ta.o : cp().items[pick] || st.text).bold; set('bold', v); $('pb').classList.toggle('on', v); });
  on('pe', 'onclick', () => ta ? ta.focus() : edText(cp().items[pick], snap())); on('px', 'onclick', rm); on('pa', 'onclick', () => {
    endText(); const p = cp(), q = p.items[pick]; if (!q) return; const [x, y] = toDisp(p, q.x, q.y), a = q.r + R(p);
    commit(() => pages.forEach(z => { if (z === p) return; const n = { ...q, r: a - R(z) };const [w, h] = box(q);[n.x, n.y] = a % 360 ? toBase(z, x, y) : toBase(z, Math.max(0, Math.min(x, dw(z) - w)), Math.max(0, Math.min(y, dh(z) - h))); z.items.push(n); })); toast(`Copiado a ${pages.length - 1} páginas.`);
  });
}
const rm = () => { if (ta) { ta.value = ''; return endText(); } const k = pick; if (k < 0) return; pick = -1; commit(() => cp().items.splice(k, 1)); };
function edKey(e) {
  const o = cp().items[pick], d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (o && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); rm(); }
  else if (o && d) { e.preventDefault(); const p = cp(), k = e.shiftKey ? 10 : 1, [x, y] = toDisp(p, o.x, o.y); commit(() => [o.x, o.y] = toBase(p, x + d[0] * k, y + d[1] * k)); }
  else if (!o && (e.key === 'PageDown' || e.key === 'ArrowRight')) go(1); else if (!o && (e.key === 'PageUp' || e.key === 'ArrowLeft')) go(-1);
}
function insertImg(url, w, h, max) {
  const p = cp(), a = uid(), k = Math.min(1, dw(p) * max / w, dh(p) * max / h); assets[a] = url; w *= k; h *= k;
  const [x, y] = toBase(p, (dw(p) - w) / 2, (dh(p) - h) / 2); tool = 'select'; commit(() => p.items.push({ t: 'img', a, x, y, r: -R(p), w, h })); pick = p.items.length - 1; edRefresh();
}
$('imgfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const c = await imgToCanvas(f, 2000); const u = c.toDataURL(f.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', .92);
    if ($('dsig').open) { await sigKeep(u, c.width, c.height); $('dsig').close(); insertImg(u, c.width, c.height, .3); } else insertImg(u, c.width, c.height, .5); } catch { toast('No se pudo leer esa imagen.'); }
};
/* firma */
const sg = $('sig'), sx = sg.getContext('2d'); let inked = false, sl = null;
const sclr = () => { sx.clearRect(0, 0, sg.width, sg.height); inked = false; };
/* firmas guardadas: solo en este dispositivo, y «Vaciar todo» no las borra */
let sigs = [];
const sigPut = l => new Promise(ok => {
  if (!idb) return ok(false);
  try { const q = store('st').put(l, 'firmas'); q.transaction.oncomplete = () => ok(true); q.transaction.onerror = q.transaction.onabort = () => ok(false); } catch { ok(false); }
});
async function sigKeep(url, w, h) {
  if (!$('sigsave').checked || !idb) return;
  const l = [{ id: uid(), url, w, h }, ...sigs].slice(0, 6);
  if (await sigPut(l)) { sigs = l; toast('Firma guardada en este dispositivo.'); } else toast('No se pudo guardar la firma en este dispositivo.');
}
function sigList() {
  $('sigs').innerHTML = sigs.map((s, i) => `<div><button type="button" class="use" data-s="${esc(s.id)}" aria-label="Insertar firma ${i + 1}"><img alt="" src="${esc(s.url)}"></button><button type="button" class="ico" data-rm="${esc(s.id)}" aria-label="Borrar firma ${i + 1}" title="Borrar firma">${ic('trash')}</button></div>`).join('');
  $('sigbox').hidden = !sigs.length; $('sigt').textContent = sigs.length ? 'O dibuja otra' : 'Dibuja tu firma';
}
$('sigs').onclick = async e => {
  const u = e.target.closest('[data-s]'), x = e.target.closest('[data-rm]');
  if (u) { const s = sigs.find(q => q.id === u.dataset.s); $('dsig').close(); insertImg(s.url, s.w, s.h, .3); }
  if (x && await ask('¿Borrar esta firma?', 'Se quita de este dispositivo. Los documentos donde ya la pusiste no cambian.', 'Borrar')) {
    const l = sigs.filter(q => q.id !== x.dataset.rm); if (await sigPut(l)) sigs = l; else toast('No se pudo borrar la firma.'); sigList();
  }
};
async function sigOpen() { sclr(); sigs = idb && await get('st', 'firmas') || []; $('sigkeep').hidden = !idb; sigList(); $('dsig').showModal(); }
const sp = e => { const r = sg.getBoundingClientRect(); return [(e.clientX - r.left) * sg.width / r.width, (e.clientY - r.top) * sg.height / r.height]; };
sg.onpointerdown = e => { sg.setPointerCapture(e.pointerId); sl = sp(e); sx.lineWidth = 7; sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = '#12256e'; };
sg.onpointermove = e => { if (!sl) return; const q = sp(e); sx.beginPath(); sx.moveTo(...sl); sx.lineTo(...q); sx.stroke(); sl = q; inked = true; };
sg.onpointerup = sg.onpointercancel = () => sl = null;
$('sigclr').onclick = sclr; $('sigimg').onclick = () => $('imgfile').click();
$('sigok').onclick = async () => {
  if (!inked) return toast('Dibuja la firma en el recuadro blanco.');
  const d = sx.getImageData(0, 0, sg.width, sg.height).data; let a = 1e4, b = 1e4, c = 0, f = 0;
  for (let y = 0; y < sg.height; y++) for (let x = 0; x < sg.width; x++) if (d[(y * sg.width + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); f = Math.max(f, y); }
  const o = document.createElement('canvas'); o.width = c - a + 1; o.height = f - b + 1; o.getContext('2d').drawImage(sg, -a, -b); const u = o.toDataURL(); await sigKeep(u, o.width, o.height); $('dsig').close(); insertImg(u, o.width, o.height, .3);
};

/* ---------- ejemplo ---------- */
$('demo').onclick = async () => {
  start = 'unir'; fresh0 = pages.length > 0;
  const mk = async (name, titles, col, land) => {
    const d = await PL.PDFDocument.create(), b = await d.embedFont('Helvetica-Bold'), f = await d.embedFont('Helvetica');
    titles.forEach((t, i) => {
      const s = land ? [842, 595] : [595, 842], p = d.addPage(s), h = s[1], c = hex(col); p.drawRectangle({ x: 0, y: h - 120, width: s[0], height: 120, color: c }); p.drawText(t, { x: 48, y: h - 76, size: 30, font: b, color: PL.rgb(1, 1, 1) });
      const L = ['Documento de ejemplo para probar la herramienta.', 'Cambia el orden de las páginas arrastrándolas.', 'Abre esta página y usa «Cambiar texto» en esta línea.', 'Después descarga el PDF unido.'];
      L.forEach((l, k) => p.drawText(l, { x: 48, y: h - 170 - k * 24, size: 14, font: f })); for (let k = 0; k < 5; k++) p.drawRectangle({ x: 48 + k * 90, y: 70, width: 60, height: 60 + ((k * 47 + i * 61) % 190), color: c, opacity: .35 + k * .13 });
    }); return new File([await d.save()], name, { type: 'application/pdf' });
  };
  addFiles([await mk('informe-ejemplo.pdf', ['Informe anual', 'Resultados', 'Conclusiones'], '#1d4e79'), await mk('anexo-ejemplo.pdf', ['Anexo A', 'Anexo B'], '#a3341f', true)]);
};

/* ---------- arranque ---------- */
if (native) {
  document.documentElement.classList.add('native');
  const A = cap.registerPlugin('App');
  if (cap.Capacitor.getPlatform() === 'android') A.addListener('backButton', () => {
    if (ta) return endText(); const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) return d.close('no');
    if (view === 'work') { if (sel.size) { sel.clear(); marks(); } else goHome(); } else A.minimizeApp();
  });
}
if (!inClaude && !native && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
(async () => {
  if (innerWidth < 480) opt.size = 155;
  $('size').value = opt.size; $('grid').style.setProperty('--tw', opt.size + 'px');
  render(); idb = await openDB(); if (!idb) return;
  try {
    const s = await get('st', 'st'); if (!s?.pages?.length || pages.length) return;
    Object.assign(opt, s.opt); if (TASKS[s.mode]) mode = s.mode; assets = s.assets || {}; $('name').value = opt.name; $('size').value = opt.size; $('grid').style.setProperty('--tw', opt.size + 'px');
    const used = new Set(s.pages.map(p => p.src)), lost = new Set();
    for (const o of s.order) { if (!used.has(o.id)) { store('src').delete(o.id); continue; } const bytes = await get('src', o.id); try { await openSrc({ ...o, bytes }); } catch { lost.add(o.id); } }
    pages = [...s.pages.filter(p => !p.src || srcs.has(p.src)), ...pages]; if (view !== 'work') view = location.hash === '#trabajo' ? 'work' : 'home'; changed();
  } catch (e) { console.warn(e); }
})();
}
