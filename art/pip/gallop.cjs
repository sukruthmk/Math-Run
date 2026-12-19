const sharp = require('sharp');
// Build a 4 × 4 sprite sheet in row-major order at twice the target scale, then downsample.
const input = process.argv[2] || 'parts.png';
const dest = process.argv[3] || 'pip-run.webp';
const width = 480,
  height = 320;
const add = ([x, y], [a, b]) => [x + a, y + b];
const sub = ([x, y], [a, b]) => [x - a, y - b];
const scaled = ([x, y], s) => [x * s, y * s];
const unit = (v) => scaled(v, 1 / Math.hypot(...v));
const perp = ([x, y]) => [-y, x];
const rad = (a) => (a * Math.PI) / 180;
const polar = (a, r) => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r];
const rotate = (p, deg) => add(polar(deg, p[0]), polar(deg + 90, p[1]));
const mix = (a, b, t) => add(a, scaled(sub(b, a), t));
const transform = (origin, angle, body) =>
  '<g transform="translate(' + origin + ') rotate(' + angle + ')">' + body + '</g>';
const path = (d, fill, stroke = 'none', w = 1.5) =>
  '<path fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  w +
  '" stroke-linejoin="round" d="' +
  d +
  '"/>';
const grad = (name, colors, x = 0, y = 1) =>
  '<linearGradient id="' +
  name +
  '" x2="' +
  x +
  '" y2="' +
  y +
  '">' +
  colors.map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>').join('') +
  '</linearGradient>';
const gradients = [
  grad('scarf', ['#08f1ef', '#078f97', '#016073', '#06304a'], 0.25),
  grad('scarf2', ['#07aab3', '#003445'], 0.6),
  grad('toe', ['#8f3d2f', '#672231', '#36152a']),
  grad('toe2', ['#612231', '#351321', '#211025']),
].join('');
const ink = '#521024',
  dark = '#270b20';
function paw(position, a, far) {
  const el =
    path(
      'M-20 -6 C-12 -14 -2 -16 10 -15 C22 -14 28 -6 26 3 Q25 14 13 15 C4 19 -17 16 -21 11 Q-26 5 -20 -6Z',
      far ? 'url(#toe2)' : 'url(#toe)',
    ) +
    path('M-8 -14 Q21 -20 26 -1 Q29 14 13 15 Q-7 20 -17 13', 'none', dark, 1.9) +
    path('M11 15 Q19 9 15 -3 Q21 7 15 15Z M1 17 Q7 12 5 3 Q10 10 4 17Z', dark) +
    (far ? '' : path('M-10 -12 Q20 -21 25 -2 Q17 -15 2 -12Z', '#ffbb69'));
  return transform(position, a, a > 90 ? '<g transform="scale(1 -1)">' + el + '</g>' : el);
}
// Smooth ribbons around a set of joints with a local thickness.
function edge(nodes, radii, side) {
  return nodes.map((node, i) => {
    let tangent = unit(sub(nodes[Math.min(i + 1, nodes.length - 1)], nodes[Math.max(0, i - 1)]));
    return add(node, scaled(perp(tangent), side * radii[i]));
  });
}
function curve(nodes) {
  let s = '';
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i],
      b = nodes[i + 1],
      p = nodes[Math.max(0, i - 1)],
      q = nodes[Math.min(i + 2, nodes.length - 1)];
    s += ' C' + add(a, scaled(sub(b, p), 0.135)) + ' ' + sub(b, scaled(sub(q, a), 0.135)) + ' ' + b;
  }
  return s;
}
function ribbon(nodes, radii, fill, edgecolor) {
  const left = edge(nodes, radii, 1),
    right = edge(nodes, radii, -1).reverse();
  return path('M' + left[0] + curve(left) + ' L' + right[0] + curve(right) + ' Z', fill, edgecolor, 1.5);
}
// Elbows and hocks lead into the ankle and paw. Place the far pair behind the torso.
function leg(hip, pose, hind, far) {
  const [kx, ky, ax, ay, x, y, a] = pose;
  const knee = [kx, ky],
    ankle = [ax, ay],
    toe = [x, y];
  const near = !far;
  const r = hind ? 34 : 26,
    r2 = hind ? 21 : 18;
  const key = (hind ? 'h' : 'f') + (far ? 'f' : 'n');
  const start = mix(hip, knee, 0.07);
  const axis = unit(sub(knee, hip));
  const contour = [start, mix(start, knee, 0.44), knee, mix(knee, ankle, 0.47), ankle, toe];
  const radii = [r, r * 0.94, r2, 16, 13, 12];
  const outer = edge(contour, radii, 1);
  const inner = edge(contour, radii, -1);
  // Keep the golden rim along the top of the legs.
  const [top, base] =
    outer[2][1] - inner[2][1] - 0.2 * (outer[2][0] - inner[2][0]) < 0 ? [outer, inner] : [inner, outer];
  const shape =
    'M' +
    top[0] +
    curve(top) +
    ' L' +
    base[5] +
    curve([...base].reverse()) +
    ' Q' +
    sub(start, scaled(axis, r * 0.75)) +
    ' ' +
    top[0] +
    'Z';
  const refs = (name) => 'url(#' + key + name + ')';
  function colorRamp(name, p, q, ...colors) {
    return (
      '<linearGradient id="' +
      key +
      name +
      '" gradientUnits="userSpaceOnUse" x1="' +
      p[0] +
      '" y1="' +
      p[1] +
      '" x2="' +
      q[0] +
      '" y2="' +
      q[1] +
      '">' +
      colors
        .map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>')
        .join('') +
      '</linearGradient>'
    );
  }
  const mid = mix(knee, ankle, 0.45);
  const vec = scaled(perp(unit(sub(ankle, knee))), 18);

  const mask = 'fade' + key;
  const def =
    '<defs>' +
    colorRamp(
      'fur',
      top[1],
      base[1],
      ...(far ? ['#de4a11', '#bc2b10', '#8b1425'] : ['#ff9226', '#f96210', '#eb3907', '#d42a0d', '#ae120f']),
    ) +
    colorRamp(
      'sock',
      top[3],
      base[3],
      ...(far ? ['#500e1b', '#240b20'] : ['#80382e', '#611d2b', '#391426']),
    ) +
    '<clipPath id="' +
    key +
    'cut"><path d="' +
    shape +
    '"/></clipPath>' +
    '<radialGradient id="mask' +
    key +
    '" gradientUnits="userSpaceOnUse" cx="' +
    hip[0] +
    '" cy="' +
    hip[1] +
    '" r="' +
    r * 1.4 +
    '"><stop offset="0.44" stop-color="black"/><stop offset=".97" stop-color="white"/></radialGradient>' +
    '<mask maskUnits="userSpaceOnUse" id="' +
    mask +
    '" x="0" y="0" width="600" height="400"><rect width="600" height="400" fill="url(#mask' +
    key +
    ')"/></mask></defs>';
  let result = def + '<g ' + (near ? 'mask="url(#' + mask + ')"' : '') + '>';
  result += path(shape, refs('fur'), ink, 1.4);
  result += '<g clip-path="' + refs('cut') + '">';
  const n = unit(sub(ankle, knee));
  const p = add(mid, scaled(n, 150));
  const sides = scaled(vec, 3.8);
  const edgePoint = (t, d) => add(add(mid, scaled(vec, t)), scaled(n, d));
  // Warm flecks follow the direction of the fur onto the sock.
  result += path(
    'M' +
      add(p, sides) +
      ' L' +
      edgePoint(3.8, -14) +
      ' L' +
      edgePoint(1, -6) +
      ' Q' +
      edgePoint(0.82, -8) +
      ' ' +
      edgePoint(0.49, -9) +
      ' Q' +
      edgePoint(0.65, -7) +
      ' ' +
      edgePoint(0.76, 0) +
      ' Q' +
      edgePoint(0.26, -10) +
      ' ' +
      edgePoint(-0.3, -9) +
      ' L' +
      edgePoint(-0.05, -4) +
      ' Q' +
      edgePoint(-0.43, -6) +
      ' ' +
      edgePoint(-0.81, -6) +
      ' L' +
      edgePoint(-0.59, -1) +
      ' L' +
      edgePoint(-1.1, -2) +
      ' L' +
      edgePoint(-3.8, -8) +
      ' L' +
      sub(p, sides) +
      ' Z',
    refs('sock'),
  );
  if (near) {
    result += path(
      'M' +
        top[0] +
        curve(top.slice(0, 4)) +
        ' Q' +
        mix(top[2], knee, 0.28) +
        ' ' +
        mix(top[2], top[1], 0.22) +
        ' L' +
        mix(top[2], knee, 0.14) +
        ' Q' +
        mix(top[1], start, 0.42) +
        ' ' +
        mix(top[0], start, 0.1) +
        'Z',
      '#ffbd45',
    );
    result += path(
      'M' +
        base[0] +
        curve(base.slice(0, 3)) +
        ' L' +
        mix(base[1], knee, 0.86) +
        ' Q' +
        mix(base[1], knee, 0.46) +
        ' ' +
        mix(base[1], base[2], 0.31) +
        ' Q' +
        mix(base[1], start, 0.45) +
        ' ' +
        mix(base[0], start, 0.35) +
        'Z',
      '#b91f0d',
    );
  }
  result += '</g></g>';
  result += paw(toe, a, far);
  return result;
}
function scarf(pos, t, far) {
  let nodes = [],
    radii = [];
  for (let j = 0; j <= 12; j++) {
    let s = j / 12;
    let wave = Math.sin((s * 1.18 - t / 16 + (far ? 0.35 : 0) - 0.28) * 2 * Math.PI);
    nodes.push(
      add(pos, [
        -s * (far ? 174 : 218),
        (far ? -14 : -6) * s + (15 + 7 * s) * wave * Math.min(s * 4, 1) - s * s * 19,
      ]),
    );
    radii.push((1 - s ** 6) * (far ? 10 : 15) * (1 + wave * 0.16));
  }
  const upper = edge(nodes, radii, 1),
    shine = edge(
      nodes,
      radii.map((r) => r * 0.68),
      1,
    ).reverse();
  return (
    ribbon(nodes, radii, far ? 'url(#scarf2)' : 'url(#scarf)', '#00203a') +
    path('M' + upper[0] + curve(upper) + ' L' + shine[0] + curve(shine) + 'Z', far ? '#009aa7' : '#26eced')
  );
}
// Each pose lists knee, ankle, center of paw, toe angle in side-view screen coordinates.
const front = [
  [452, 261, 533, 260, 555, 273, 15],
  [454, 274, 528, 290, 548, 304, 22],
  [446, 302, 501, 334, 516, 352, 44],
  [439, 319, 458, 368, 476, 377, 12],
  [414, 324, 414, 372, 430, 378, 3],
  [384, 331, 368, 371, 384, 378, 0],
  [368, 328, 325, 362, 339, 376, 14],
  [351, 324, 308, 344, 316, 358, 53],
  [350, 320, 318, 326, 332, 339, 35],
  [351, 313, 345, 315, 364, 329, 36],
  [366, 303, 378, 304, 394, 320, 43],
  [379, 290, 411, 302, 421, 320, 58],
  [388, 275, 436, 289, 449, 308, 51],
  [399, 260, 465, 273, 481, 294, 48],
  [413, 276, 477, 286, 495, 308, 47],
  [433, 267, 503, 272, 525, 292, 33],
];
const rear = [
  [205, 275, 153, 291, 135, 301, 155],
  [202, 278, 155, 292, 138, 307, 140],
  [207, 288, 161, 306, 151, 320, 118],
  [216, 297, 178, 328, 175, 341, 83],
  [232, 311, 199, 339, 207, 352, 56],
  [254, 319, 226, 342, 239, 359, 52],
  [279, 319, 249, 343, 270, 359, 35],
  [292, 319, 279, 347, 304, 364, 30],
  [304, 322, 294, 368, 316, 378, 5],
  [283, 318, 247, 371, 268, 378, 0],
  [257, 319, 202, 369, 221, 378, 0],
  [228, 312, 165, 362, 177, 378, 15],
  [212, 300, 143, 341, 145, 364, 69],
  [204, 289, 134, 317, 119, 339, 115],
  [193, 289, 126, 327, 104, 344, 145],
  [193, 279, 135, 315, 114, 331, 155],
];
// At full extension the nearer legs open into a second, lower arc.
const openFore = {
  13: [391, 287, 432, 311, 446, 331, 58],
  14: [418, 287, 468, 316, 486, 336, 42],
  15: [441, 291, 505, 328, 525, 344, 30],
  0: [447, 284, 508, 316, 529, 334, 30],
  1: [450, 281, 513, 298, 529, 317, 30],
  2: [446, 282, 500, 276, 525, 287, 18],
  3: [446, 292, 508, 293, 529, 313, 31],
  4: [455, 304, 494, 330, 511, 351, 36],
};
const openHind = {
  15: [194, 268, 128, 275, 104, 285, 162],
  0: [202, 268, 141, 269, 120, 279, 165],
  1: [209, 272, 158, 275, 135, 284, 165],
  2: [210, 283, 164, 286, 146, 303, 138],
};
const y = [241, 243, 249, 257, 266, 274, 276, 274, 272, 276, 280, 278, 267, 257, 249, 243];
const tilt = [0, 3, 6, 8, 8, 6, 3, 0, -2, -4, -7, -8, -8, -7, -5, -3];
const plus = (v, offset) => v.map((n, i) => n + offset[i]);
async function main() {
  async function piece(left, top, w, h, scale, ox, oy) {
    const src = await sharp(input)
      .extract({ left, top, width: w, height: h })
      .resize(Math.round(w * scale * 2))
      .png()
      .toBuffer();
    return (
      '<image xlink:href="data:image/png;base64,' +
      src.toString('base64') +
      '" x="' +
      -ox * scale +
      '" y="' +
      -oy * scale +
      '" width="' +
      w * scale +
      '" height="' +
      h * scale +
      '"/>'
    );
  }
  const tail = await piece(600, 30, 650, 644, 0.33, 614, 592);
  const head = await piece(26, 30, 573, 648, 0.389, 267, 556);
  const body = await piece(70, 732, 1100, 447, 0.292, 533, 230);
  const frames = [];
  for (let i = 0; i < 16; i++) {
    const spine = [337, y[i]],
      pitch = tilt[i];
    const bind = (x, y) => add(spine, rotate([x, y], pitch));
    const neck = bind(115, -19);
    neck[1] = Math.max(225, neck[1]);
    const hip = bind(-91, 14),
      shoulder = bind(84, 14);
    const ear = pitch * 0.66;
    const tie = add(neck, rotate([-36, -8], ear));
    const layers = [
      transform(bind(-96, -10), -3 + 13 * Math.sin(((i - 2) * Math.PI) / 8), tail),
      leg(hip, openHind[i] || rear[i], true, true),
      leg(shoulder, front[i], false, true),
      transform(spine, pitch, body),
      leg(hip, plus(rear[(i + 14) % 16], [-2, 0, -10, 2, -9, 0, 0]), true, false),
      leg(shoulder, openFore[i] || plus(front[(i + 14) % 16], [5, 0, 0, 0, -5, 0, 0]), false, false),
      scarf(tie, i, true),
      scarf(tie, i, false),
      transform(neck, ear, head),
    ];
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="720" viewBox="0 0 600 400"><defs>' +
      gradients +
      '</defs>' +
      layers.join('') +
      '</svg>';
    const frame = await sharp(Buffer.from(svg)).resize(width, height).png().toBuffer();
    frames.push({ input: frame, left: (i % 4) * width, top: Math.floor(i / 4) * height });
  }
  const atlas = await sharp({
    create: { width: width * 4, height: height * 4, channels: 4, background: '#00000000' },
  })
    .composite(frames)
    .png()
    .toBuffer();
  const info = await sharp(atlas).webp({ quality: 88, effort: 4, smartSubsample: true }).toFile(dest);
  console.log(info);
}
main();
