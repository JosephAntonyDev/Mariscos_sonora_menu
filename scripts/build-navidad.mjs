// Logo navideño a partir del logo insignia del kit (src/assets/brand/logo-insignia.png).
// Uso: npm run navidad  → public/marca/navidad/* y src/assets/brand/temporadas/logo-navidad.png
//
// Todo lo navideño está dibujado aquí en SVG (gorro de Santa, luces, nieve, esferas
// y hojas de acebo); el logo original no se modifica.
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { r } from './brand-kit.mjs';

const OUT = r('public/marca/navidad');
await fs.mkdir(OUT, { recursive: true });

const BASE = 1240; // lado del logo insignia maestro
const PAD = 90; // espacio alrededor para luces y adornos
const S = BASE + PAD * 2; // lienzo final (1420)
const C = S / 2; // centro de la moneda
const R = 600; // radio de la moneda en el maestro

const o = (x, y) => `${x + PAD} ${y + PAD}`; // coordenadas del maestro → lienzo

// Punto sobre una curva cúbica (coordenadas del maestro)
const bez = (t, p0, p1, p2, p3) => p0.map((_, k) => (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t ** 2 * p2[k] + t ** 3 * p3[k]);
function motitas() {
  const tramos = [[[282, 704], [310, 640], [340, 568], [380, 516]], [[380, 516], [404, 482], [468, 462], [632, 446]]];
  let out = '';
  tramos.forEach((tr, j) => {
    const n = j ? 11 : 7;
    for (let i = 0; i < n; i++) {
      const [x, y] = bez((i + 0.5) / n, ...tr);
      const k = j * 10 + i;
      out += `<circle cx="${x + PAD + Math.sin(k * 1.7) * 7}" cy="${y + PAD - 8 + Math.cos(k * 2.3) * 5}" r="${7 + (k % 3) * 2}" fill="#FFFFFF"/>`;
      out += `<circle cx="${x + PAD + Math.cos(k) * 9}" cy="${y + PAD + 12}" r="5" fill="#D9CFC3" opacity=".75"/>`;
    }
  });
  return out;
}

// ── Gorro de Santa sobre el sombrero (coordenadas medidas en el maestro) ──
const contorno = '#3A1A0E';
const gorro = `
  <defs>
    <radialGradient id="rojo" cx="35%" cy="30%" r="80%">
      <stop offset="0" stop-color="#F0473C"/><stop offset=".55" stop-color="#D3261F"/><stop offset="1" stop-color="#9E1712"/>
    </radialGradient>
    <linearGradient id="pelo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4DCD2"/>
    </linearGradient>
  </defs>
  <!-- Punta caída hacia la izquierda -->
  <path d="M${o(318, 420)} C${o(262, 404)} ${o(214, 432)} ${o(200, 494)} C${o(192, 532)} ${o(196, 566)} ${o(210, 590)} L${o(246, 572)} C${o(246, 530)} ${o(262, 480)} ${o(312, 466)} Z"
        fill="url(#rojo)" stroke="${contorno}" stroke-width="7" stroke-linejoin="round"/>
  <!-- Cuerpo del gorro: cubre copa y ala del sombrero -->
  <path d="M${o(262, 700)} C${o(240, 640)} ${o(242, 556)} ${o(256, 498)} C${o(266, 446)} ${o(286, 400)} ${o(334, 386)} C${o(392, 372)} ${o(452, 372)} ${o(522, 362)} C${o(574, 356)} ${o(618, 366)} ${o(634, 398)} C${o(646, 420)} ${o(642, 440)} ${o(630, 450)} C${o(468, 464)} ${o(404, 484)} ${o(380, 518)} C${o(340, 570)} ${o(310, 642)} ${o(284, 706)} Z"
        fill="url(#rojo)" stroke="${contorno}" stroke-width="8" stroke-linejoin="round"/>
  <!-- Pliegues y brillo -->
  <path d="M${o(300, 430)} C${o(360, 410)} ${o(450, 404)} ${o(560, 392)}" fill="none" stroke="#FF8A7A" stroke-width="10" stroke-linecap="round" opacity=".55"/>
  <path d="M${o(290, 520)} C${o(320, 480)} ${o(380, 452)} ${o(470, 440)}" fill="none" stroke="#8E140F" stroke-width="7" stroke-linecap="round" opacity=".5"/>
  <path d="M${o(276, 610)} C${o(296, 560)} ${o(330, 520)} ${o(380, 494)}" fill="none" stroke="#8E140F" stroke-width="6" stroke-linecap="round" opacity=".4"/>
  <!-- Borde de peluche blanco -->
  <path id="banda" d="M${o(282, 704)} C${o(310, 640)} ${o(340, 568)} ${o(380, 516)} C${o(404, 482)} ${o(468, 462)} ${o(632, 446)}"
        fill="none" stroke="${contorno}" stroke-width="76" stroke-linecap="round"/>
  <path d="M${o(282, 704)} C${o(310, 640)} ${o(340, 568)} ${o(380, 516)} C${o(404, 482)} ${o(468, 462)} ${o(632, 446)}"
        fill="none" stroke="url(#pelo)" stroke-width="62" stroke-linecap="round"/>
  ${motitas()}
  <!-- Pompón -->
  <circle cx="${206 + PAD}" cy="${606 + PAD}" r="40" fill="${contorno}"/>
  <circle cx="${206 + PAD}" cy="${606 + PAD}" r="34" fill="url(#pelo)"/>
  <circle cx="${194 + PAD}" cy="${594 + PAD}" r="11" fill="#FFFFFF"/>
`;

// ── Serie de luces alrededor del aro ──
const COLORES_LUZ = ['#FF3B3B', '#FFC93C', '#3DDC6B', '#3BA7FF', '#FF5FB2'];
function luces() {
  const n = 30;
  let cable = '';
  let focos = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const am = (a0 + a1) / 2;
    const p0 = [C + Math.cos(a0) * (R + 4), C + Math.sin(a0) * (R + 4)];
    const p1 = [C + Math.cos(a1) * (R + 4), C + Math.sin(a1) * (R + 4)];
    const pm = [C + Math.cos(am) * (R + 26), C + Math.sin(am) * (R + 26)]; // el cable cuelga hacia afuera
    cable += `M${p0[0]} ${p0[1]}Q${pm[0]} ${pm[1]} ${p1[0]} ${p1[1]}`;
    // Foco en el punto más bajo del cable, apuntando hacia afuera
    const fx = C + Math.cos(am) * (R + 15);
    const fy = C + Math.sin(am) * (R + 15);
    const rot = (am * 180) / Math.PI + 90;
    const color = COLORES_LUZ[i % COLORES_LUZ.length];
    focos += `<g transform="translate(${fx} ${fy}) rotate(${rot})">
      <circle cx="0" cy="-30" r="34" fill="${color}" opacity=".35" filter="url(#brillo)"/>
      <rect x="-8" y="-6" width="16" height="14" rx="3" fill="#2F3B2A"/>
      <path d="M0 -50C14 -50 18 -34 14 -22C11 -13 7 -8 0 -8C-7 -8 -11 -13 -14 -22C-18 -34 -14 -50 0 -50Z" fill="${color}" stroke="#1E1E1E" stroke-opacity=".35" stroke-width="2"/>
      <ellipse cx="-5" cy="-36" rx="4" ry="8" fill="#FFFFFF" opacity=".6"/>
    </g>`;
  }
  return `<path d="${cable}" fill="none" stroke="#1F3A24" stroke-width="5"/>${focos}`;
}

// ── Nieve sobre la parte de arriba del aro ──
function nieve() {
  let d = '';
  const pasos = 44;
  const a0 = Math.PI * 1.12, a1 = Math.PI * 1.88;
  const pts = [];
  for (let i = 0; i <= pasos; i++) {
    const a = a0 + (a1 - a0) * (i / pasos);
    const grosor = 22 + Math.sin(i * 0.9) * 8 + Math.sin(i * 0.37) * 6;
    pts.push([C + Math.cos(a) * (R - 6 - grosor), C + Math.sin(a) * (R - 6 - grosor), C + Math.cos(a) * (R + 6), C + Math.sin(a) * (R + 6)]);
  }
  d = `M${pts[0][2]} ${pts[0][3]}` + pts.map((p) => `L${p[2]} ${p[3]}`).join('') + pts.reverse().map((p) => `L${p[0]} ${p[1]}`).join('') + 'Z';
  return `<path d="${d}" fill="#FFFFFF" stroke="#CFE3EE" stroke-width="4" stroke-linejoin="round" opacity=".96"/>`;
}

// ── Esferas, acebo y ramas de pino en las esquinas de abajo ──
function esfera(x, y, rad, color, brillo = '#FFFFFF') {
  return `<g>
    <line x1="${x}" y1="${y - rad - 40}" x2="${x}" y2="${y - rad}" stroke="#C9A468" stroke-width="3"/>
    <rect x="${x - rad * 0.28}" y="${y - rad - 12}" width="${rad * 0.56}" height="16" rx="3" fill="#C9A468"/>
    <circle cx="${x}" cy="${y}" r="${rad}" fill="${color}"/>
    <circle cx="${x}" cy="${y}" r="${rad}" fill="url(#sombraEsfera)"/>
    <path d="M${x - rad} ${y}Q${x} ${y + rad * 0.35} ${x + rad} ${y}" fill="none" stroke="#FFE7A3" stroke-width="5" opacity=".8"/>
    <ellipse cx="${x - rad * 0.35}" cy="${y - rad * 0.4}" rx="${rad * 0.22}" ry="${rad * 0.14}" fill="${brillo}" opacity=".7" transform="rotate(-30 ${x - rad * 0.35} ${y - rad * 0.4})"/>
  </g>`;
}
function hojaAcebo(x, y, rot, escala = 1) {
  return `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${escala})" d="M0 0C10 -8 20 -6 26 -16C30 -6 40 -6 48 -12C46 -2 52 6 62 8C52 12 48 20 50 30C40 24 30 26 26 36C20 26 10 26 0 30C4 20 0 10 0 0Z" fill="#2E7D3A" stroke="#1B4D24" stroke-width="3" stroke-linejoin="round"/>`;
}
function ramaPino(x, y, rot, largo) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0L${largo} 0" stroke="#5B3A22" stroke-width="6" stroke-linecap="round"/>`;
  for (let i = 8; i < largo; i += 9) {
    const l = 26 * (1 - i / largo) + 14;
    s += `<path d="M${i} 0l${l * 0.8} ${-l}M${i} 0l${l * 0.8} ${l}" stroke="${i % 18 ? '#2F7D3B' : '#256B31'}" stroke-width="4" stroke-linecap="round"/>`;
  }
  return s + '</g>';
}
function racimo(angulo) {
  // Centro fuera del aro, en la dirección del ángulo; todo crece hacia afuera.
  const a = (angulo * Math.PI) / 180;
  const u = [Math.cos(a), Math.sin(a)];
  const v = [-u[1], u[0]];
  const x = C + u[0] * (R + 70), y = C + u[1] * (R + 70);
  const p = (du, dv) => [x + u[0] * du + v[0] * dv, y + u[1] * du + v[1] * dv];
  const [e1x, e1y] = p(40, -70), [e2x, e2y] = p(70, 40), [e3x, e3y] = p(-5, 95);
  return `<g>
    ${ramaPino(x, y, angulo - 55, 160)}${ramaPino(x, y, angulo, 175)}${ramaPino(x, y, angulo + 55, 160)}
    ${hojaAcebo(x - 30, y - 10, angulo - 120, 1.2)}${hojaAcebo(x + 4, y - 18, angulo - 20, 1.2)}${hojaAcebo(x - 8, y + 4, angulo + 70, 1.1)}
    <circle cx="${x - 4}" cy="${y - 6}" r="13" fill="#D7261E"/><circle cx="${x + 14}" cy="${y + 4}" r="12" fill="#C21F18"/><circle cx="${x + 2}" cy="${y + 16}" r="11" fill="#E0342B"/>
    ${esfera(e1x, e1y, 46, '#C62828')}${esfera(e2x, e2y, 36, '#F2B233')}${esfera(e3x, e3y, 32, '#1E8E5A')}
  </g>`;
}

// ── Destellos ──
function destello(x, y, t) {
  return `<path d="M${x} ${y - t}L${x + t * 0.22} ${y - t * 0.22}L${x + t} ${y}L${x + t * 0.22} ${y + t * 0.22}L${x} ${y + t}L${x - t * 0.22} ${y + t * 0.22}L${x - t} ${y}L${x - t * 0.22} ${y - t * 0.22}Z" fill="#FFF6D5"/>`;
}

const defs = `<defs>
  <filter id="brillo" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>
  <radialGradient id="sombraEsfera" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".25"/><stop offset=".6" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".35"/></radialGradient>
</defs>`;

const adornos = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
  ${defs}
  ${nieve()}
  ${gorro}
  ${luces()}
  ${racimo(142)}
  ${racimo(38)}
  ${destello(PAD + 40, PAD + 160, 26)}${destello(S - PAD - 30, PAD + 220, 20)}${destello(S - PAD - 10, PAD + 90, 14)}${destello(PAD + 10, PAD + 300, 14)}
</svg>`;

// Composición: moneda + adornos
const moneda = await sharp(r('src/assets/brand/logo-insignia.png')).png().toBuffer();
const maestro = await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: moneda, left: PAD, top: PAD }, { input: Buffer.from(adornos) }])
  .png({ compressionLevel: 9 })
  .toBuffer();

await fs.writeFile(`${OUT}/logo-navidad-${S}.png`, maestro);
// Copia para el sitio cuando la temporada navideña está activa (src/data/temporada.ts).
await fs.mkdir(r('src/assets/brand/temporadas'), { recursive: true });
await fs.writeFile(r('src/assets/brand/temporadas/logo-navidad.png'), maestro);
for (const size of [1024, 512, 256]) {
  await sharp(maestro).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(`${OUT}/logo-navidad-${size}.png`);
}
await sharp(maestro).resize(1024, 1024).webp({ quality: 90, alphaQuality: 100 }).toFile(`${OUT}/logo-navidad-1024.webp`);

// ── Foto de perfil (Facebook / Instagram / WhatsApp): fondo navideño cuadrado ──
// Instagram recorta en círculo: el logo queda dentro del círculo inscrito.
const P = 1080;
let bokeh = '';
const semilla = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
for (let i = 0; i < 46; i++) {
  const x = semilla(i) * P, y = semilla(i + 100) * P, rad = 10 + semilla(i + 200) * 34;
  const col = ['#FFD36B', '#FF6B6B', '#7CF29A', '#FFFFFF'][i % 4];
  bokeh += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" opacity="${0.12 + semilla(i + 300) * 0.25}"/>`;
}
let copos = '';
for (let i = 0; i < 60; i++) {
  const x = semilla(i + 400) * P, y = semilla(i + 500) * P, rad = 2 + semilla(i + 600) * 4;
  copos += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#FFFFFF" opacity=".75"/>`;
}
const fondo = `<svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${P}">
  <defs>
    <radialGradient id="f" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#B3261E"/><stop offset=".65" stop-color="#7A1410"/><stop offset="1" stop-color="#3D0B08"/></radialGradient>
    <filter id="b"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect width="${P}" height="${P}" fill="url(#f)"/>
  <g filter="url(#b)">${bokeh}</g>
  ${copos}
</svg>`;
const logoPerfil = await sharp(maestro).resize(940, 940).png().toBuffer();
await sharp(Buffer.from(fondo))
  .composite([{ input: logoPerfil, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(`${OUT}/perfil-navidad-1080.png`);

console.log('Logo navideño generado en public/marca/navidad');
