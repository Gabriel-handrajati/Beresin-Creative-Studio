// The editor, thumbnails, and export use the same SVG renderer. All units are output pixels.
const navy = '#0D2742',
  blue = '#0755C6',
  yellow = '#FFB800',
  cream = '#FFF2D7',
  white = '#FFFFFF';
const colors = [white, cream, yellow, blue, navy];
const formats = { 1350: 'Feed Portrait', 1080: 'Feed Square', 1920: 'Story / Reels' };
const artNames = {
  memo: 'Catatan',
  cap: 'Toga',
  books: 'Buku',
  alarm: 'Jam',
  like: 'Jempol',
  chat: 'Obrolan',
  promo: 'Megafon',
  rocket: 'Roket',
};
const patterns = { doodle: 'Lengkung', dot: 'Titik', waves: 'Gelombang', grid: 'Kotak', none: 'Polos' };
const motifs = {
  star: 'Kilau',
  smile: 'Senyum',
  rays: 'Sorotan',
  loop: 'Coretan',
  circle: 'Lingkaran',
  box: 'Persegi',
  heart: 'Hati',
  arrow: 'Panah',
};
const templates = [
  {
    name: 'Tips Belajar Efektif',
    text: '5 Tips Belajar',
    accent: 'Lebih Efektif',
    art: 'memo',
    bg: cream,
    cat: 'Tips',
    pat: 'doodle',
  },
  {
    name: 'Persiapan Sidang',
    text: 'Siap Sidang',
    accent: 'Skripsi?',
    art: 'cap',
    bg: blue,
    cat: 'Edukasi',
    pat: 'waves',
  },
  {
    name: 'Kejar Deadline',
    text: 'Dikejar',
    accent: 'Deadline?',
    art: 'alarm',
    bg: yellow,
    cat: 'Tips',
    pat: 'grid',
  },
  {
    name: 'Mulai Skripsi',
    text: 'Mulai Skripsi',
    accent: 'dari Mana?',
    art: 'books',
    bg: white,
    cat: 'Edukasi',
    pat: 'dot',
  },
  {
    name: 'Kelas Baru',
    text: 'Kelas Baru',
    accent: 'Segera Hadir!',
    art: 'promo',
    bg: navy,
    cat: 'Promo',
    pat: 'doodle',
  },
  {
    name: 'Semangat Baru',
    text: 'Semester Baru,',
    accent: 'Semangat Baru!',
    art: 'rocket',
    bg: cream,
    cat: 'Edukasi',
    pat: 'waves',
  },
  {
    name: 'Sesi Konsultasi',
    text: 'Yuk, Konsultasi',
    accent: 'Bareng Beresin!',
    art: 'chat',
    bg: blue,
    cat: 'Promo',
    pat: 'grid',
  },
  {
    name: 'Tips Presentasi',
    text: 'Biar Percaya Diri',
    accent: 'saat Presentasi',
    art: 'like',
    bg: yellow,
    cat: 'Tips',
    pat: 'doodle',
  },
  {
    name: 'Kuesioner Penelitian',
    text: '5 Kesalahan\nsaat Menyusun',
    accent: 'Kuesioner',
    bg: white,
    cat: 'Edukasi',
    pat: 'doodle',
  },
  {
    name: 'Cek Sebelum Sidang',
    text: 'Sebelum Sidang,',
    accent: 'Cek 3 Hal Ini',
    bg: cream,
    cat: 'Tips',
    pat: 'doodle',
    layout: 'list',
  },
  {
    name: 'Pengingat Belajar',
    text: 'Belajar sebentar\nsetiap hari',
    accent: 'juga kemajuan.',
    bg: navy,
    cat: 'Edukasi',
    pat: 'waves',
    layout: 'quote',
  },
  { name: 'Kanvas Kosong', text: '', accent: '', bg: white, cat: 'Kosong', pat: 'none' },
];
const blankIndex = templates.findIndex((t) => t.cat === 'Kosong');
let seq = 0;
const unique = () => 'L' + ++seq;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const esc = (t) =>
  String(t).replace(
    /[<>&"']/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c],
  );
const dark = (bg) => [navy, blue].includes(bg);
const mixColor = (bg) => (dark(bg) ? white : navy);
const emphasis = (bg) => (dark(bg) ? yellow : blue);
const sparkColor = (bg) => (bg === yellow ? blue : yellow);
function layer(type, name, x, y, w, more = {}) {
  return {
    id: unique(),
    type,
    name,
    x,
    y,
    w,
    r: 0,
    opacity: 100,
    locked: false,
    hidden: false,
    ...more,
  };
}
function textLayer(name, str, x, y, size, fill, w = 920, role = '') {
  return layer('text', name, x, y, w, {
    str,
    size,
    fill,
    font: 'Poppins',
    weight: 700,
    align: 'center',
    spacing: 1.13,
    role,
  });
}
function buildTemplate(idx, H, handles = SETTINGS) {
  const t = templates[idx],
    bg = t.bg,
    story = H === 1920,
    sq = H === 1080;
  const pos = story
    ? [305, 617, 748, 1135, 1480]
    : sq
      ? [90, 255, 369, 714, 985]
      : [118, 320, 453, 875, 1234];
  const [logoY, h1, h2, picY, footY] = pos;
  const ls = [],
    tiny = story ? 822 : 954;
  const title = textLayer(
    'Judul',
    t.text,
    540,
    t.art ? h1 : Math.round(H * 0.433),
    sq ? 99 : 112,
    mixColor(bg),
    tiny,
    'main',
  );
  const sub = textLayer(
    'Sorotan',
    t.accent,
    540,
    t.art ? h2 : Math.round(H * 0.433) + (sq ? 168 : 190),
    sq ? 103 : 115,
    emphasis(bg),
    tiny,
    'accent',
  );
  title.multiHeight = t.art || t.layout === 'list' ? (sq ? 114 : 142) : sq ? 208 : 240;
  sub.multiHeight = sq ? 111 : 133;
  sub.underline = true;
  sub.lineColor = sparkColor(bg);
  if (t.art) {
    const side = sq ? 444 : story ? 602 : 575;
    ls.push(layer('art', artNames[t.art], 540, picY, side, { key: t.art, role: 'art' }));
  }
  if (t.layout === 'list') {
    title.y = h1 - 5;
    sub.y = h2 - 12;
    title.size = sq ? 85 : 98;
    sub.size = sq ? 93 : 105;
    ls.push(title, sub);
    const items = ['Siapkan salinan slide', 'Latihan pakai timer', 'Cek laptop dan audio'];
    items.forEach((label, i) => {
      const y = (sq ? 571 : story ? 990 : 706) + i * (sq ? 123 : story ? 154 : 158);
      const w = sq ? 76 : 88;
      ls.push(
        layer('shape', 'Lingkaran ' + (i + 1), 176, y, w, {
          shape: 'circle',
          fill: blue,
          role: 'dot' + i,
        }),
      );
      ls.push(textLayer('Nomor ' + (i + 1), String(i + 1), 176, y + 1, 46, white, w, 'num' + i));
      ls.push({
        ...textLayer('Poin ' + (i + 1), label, 611, y, sq ? 52 : 57, navy, 685, 'item' + i),
        align: 'left',
        multiHeight: 110,
      });
    });
    ls.push(layer('shape', 'Kilau', 919, h2 - 8, 79, { shape: 'star', fill: yellow, role: 'deco' }));
  } else if (t.layout === 'quote') {
    const y = H * 0.5;
    title.y = y - (sq ? 61 : 85);
    title.fill = white;
    title.size = sq ? 100 : 110;
    sub.y = y + (sq ? 108 : 111);
    sub.fill = yellow;
    sub.size = sq ? 92 : 100;
    sub.underline = false;
    ls.push(
      layer('shape', 'Kilau', 540, y - (sq ? 250 : 306), sq ? 74 : 101, {
        shape: 'star',
        fill: yellow,
        role: 'deco',
      }),
    );
    ls.push(title, sub);
    ls.push(
      layer('shape', 'Senyum', 540, y + (sq ? 237 : 289), 176, {
        shape: 'smile',
        fill: yellow,
        role: 'smile',
      }),
    );
  } else if (t.cat !== 'Kosong') {
    const m = (shape, x, y, w, fill, r = 0) =>
      ls.push(layer('shape', motifs[shape], x, y, w, { shape, fill, r, role: 'deco' }));
    const hi = title.y - (t.art ? (sq ? 88 : 105) : 203);
    m('star', 133, hi, 67, sparkColor(bg));
    m('star', story ? 980 : 1010, t.art ? h2 - 85 : title.y - 87, 45, sparkColor(bg));
    m('star', t.art ? 857 : 906, t.art ? picY + 113 : sub.y + 138, 78, sparkColor(bg));
    if (t.art) {
      m('rays', 246, picY + 55, 107, bg === blue ? white : dark(bg) ? yellow : blue, -12);
      m('star', 283, picY + 161, 40, sparkColor(bg));
    }
    ls.push(title, sub);
  }
  // Keep stable template positions even if layers are reordered or unlocked.
  ls.forEach((o, i) => {
    if (o.role === 'deco') o.anchor = i;
  });
  ls.push(layer('logo', 'Logo Beresin', 540, logoY, story ? 282 : 252, { locked: true, role: 'logo' }));
  ls.push(
    layer('social', 'Akun sosial', 540, footY, story ? 760 : 891, {
      ig: handles.instagram,
      th: handles.threads,
      locked: true,
      role: 'social',
    }),
  );
  return { idx, H, bg, pattern: t.pat, patternOpacity: bg === cream ? 14 : 8, layers: ls };
}
function handlesOf(p) {
  let s = p.layers.find((o) => o.type === 'social');
  return { instagram: s.ig, threads: s.th };
}
function resizePage(p, height) {
  if (height === p.H) return;
  const old = buildTemplate(p.idx, p.H),
    fresh = buildTemplate(p.idx, height);
  p.layers.forEach((o) => {
    let i = o.role
      ? old.layers.findIndex((x) => x.role === o.role && (o.role !== 'deco' || x.anchor === o.anchor))
      : -1;
    if (i < 0) {
      o.y = Math.round((o.y * height) / p.H);
      return;
    }
    let a = old.layers[i],
      b = fresh.layers[i];
    o.y = clamp(Math.round(b.y + ((o.y - a.y) * height) / p.H), 0, height);
    if (o.x === a.x) o.x = b.x;
    if (o.size === a.size && b.size) o.size = b.size;
    if (b.multiHeight) o.multiHeight = b.multiHeight;
    if (o.w === a.w) o.w = b.w;
  });
  p.H = height;
}
function setBg(p, bg) {
  for (const layer of p.layers) {
    let a = p.bg;
    if (layer.role?.startsWith('item') && layer.fill === mixColor(a)) layer.fill = mixColor(bg);
    if (layer.role?.startsWith('dot')) layer.fill = bg === blue ? navy : blue;
    if (layer.role === 'smile') layer.fill = sparkColor(bg);
    if (layer.role === 'main' && layer.fill === mixColor(a)) layer.fill = mixColor(bg);
    if (layer.role === 'accent' && layer.fill === emphasis(a)) layer.fill = emphasis(bg);
    if (layer.role === 'accent') layer.lineColor = sparkColor(bg);
    if (layer.role === 'deco')
      layer.fill = layer.shape === 'rays' ? (dark(bg) ? white : blue) : sparkColor(bg);
  }
  p.bg = bg;
}
const patternsInk = (p) => {
  let H = p.H,
    sw = p.bg === cream ? yellow : p.bg === white ? blue : p.bg === yellow ? navy : white,
    op = p.patternOpacity / 100;
  if (p.pattern === 'none') return '';
  let g = '';
  if (p.pattern === 'doodle') {
    g =
      '<path d="M-125 471 Q242 340 164 142 C120 51 26 245 161 197 Q265 170 376 -96 M764 -139 C681 153 1034 308 1059 127 C1068 -14 719 164 1217 476"/>' +
      '<path transform="translate(0 ' +
      H +
      ')" d="M-130 -507 Q81 -493 90 -257 C93 -86 306 -134 243 -231 C189 -320 -56 -182 234 123 M1270 -547 C928 -485 777 -33 1003 -151 C1158 -233 872 -394 774 112"/>';
  } else if (p.pattern === 'waves') {
    for (let i = 0; i < 5; i++)
      g +=
        '<path transform="translate(0 ' +
        i * 56 +
        ')" d="M-40 127 Q155 -40 422 14 T1160 -5 M-40 ' +
        (H - 160) +
        ' q395 108 647 -38 T1150 ' +
        (H - 190) +
        '"/>';
  } else {
    const gap = p.pattern === 'grid' ? 86 : 60;
    for (let x = 0; x < 1080; x += gap)
      g +=
        p.pattern === 'grid'
          ? '<path d="M' + x + ' 0v' + H + '"/>'
          : Array.from(
              { length: Math.ceil(H / gap) },
              (_, j) =>
                '<circle cx="' +
                (x + 29) +
                '" cy="' +
                (j * gap + 28) +
                '" r="4" fill="' +
                sw +
                '" stroke="none"/>',
            ).join('');
    if (p.pattern === 'grid') for (let y = 0; y < H; y += gap) g += '<path d="M0 ' + y + 'h1080"/>';
  }
  return (
    '<g stroke="' +
    sw +
    '" fill="none" opacity="' +
    op +
    '" stroke-width="' +
    (p.pattern === 'doodle' ? 83 : p.pattern === 'grid' ? 3 : 15) +
    '">' +
    g +
    '</g>'
  );
};
const shapeData = {
  star: [
    100,
    'M50 0C58 0 56 34 97 46Q104 50 97 54C57 65 58 100 50 100C42 100 43 66 3 54Q-4 50 3 46C44 34 42 0 50 0Z',
  ],
  heart: [91, 'M50 91C28 72 0 55 0 27A27 27 0 0 1 50 12A27 27 0 0 1 100 27C100 55 72 72 50 91Z'],
  smile: [30, 'M5 6Q50 43 95 6', 10],
  rays: [90, 'M92 32L81 7M66 50L13 23M47 74L8 80', 13],
  loop: [64, 'M6 46C40 9 78 4 68 21S30 71 24 56S60 28 95 43', 8],
  arrow: [58, 'M5 49Q31 -2 91 21M73 5L95 21L69 36', 7],
  circle: [100, 'M0 50a50 50 0 1 0 100 0a50 50 0 1 0 -100 0'],
  box: [100, 'M0 0H100V100H0Z'],
};
function motif(type, c) {
  const [h, d, sw] = shapeData[type];
  return (
    '<path d="' +
    d +
    '" ' +
    (sw
      ? 'stroke="' +
        c +
        '" stroke-width="' +
        sw +
        '" stroke-linecap="round" stroke-linejoin="round" fill="none"'
      : 'fill="' + c + '"') +
    '/>'
  );
}
const socials = {
  instagram:
    '<rect x="2" y="2" width="36" height="36" rx="10" stroke-width="3.6"/><circle cx="20" cy="20" r="8.4" stroke-width="3.6"/><circle cx="30" cy="10" r="1" stroke-width="3"/>',
  threads:
    '<path d="M36 13C34 5 28 2 20 2C9 2 4 9 4 20C4 32 11 38 21 38C30 38 36 33 36 26C36 20 30 17.6 23 17.6C15.7 17.6 12.8 20.7 13.1 24.4C13.5 30.8 25 31.5 26.5 22.6C28.1 13.1 24.4 10.5 20 10.5C17 10.5 15.1 11.6 13.9 13.4" stroke-width="3.55" stroke-linecap="round"/>',
};
const bank = new Map(),
  urls = new Map();
function imageURL(key, embed) {
  const data = IMAGES[key] || bank.get(key)?.data;
  if (embed) return data;
  if (!urls.has(key)) {
    const bytes = Uint8Array.from(atob(data.split(',')[1]), (c) => c.charCodeAt(0));
    urls.set(
      key,
      URL.createObjectURL(new Blob([bytes], { type: data.substring(5, data.indexOf(';')) })),
    );
  }
  return urls.get(key);
}
function run(text, font) {
  let offset = 0,
    d = '',
    unsupported = false;
  for (const ch of text) {
    const g = font.chars[ch];
    if (!g) {
      unsupported = true;
      offset += font.em;
      continue;
    }
    if (g[1]) d += '<path transform="translate(' + offset + ' 0)" d="' + g[1] + '"/>';
    offset += g[0];
  }
  return { text, d, unsupported, width: offset / font.em };
}
function printRun(line, font, size, x, y, color) {
  const scale = size / font.em;
  if (line.unsupported)
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="sans-serif" font-weight="bold" font-size="' +
      size +
      '" fill="' +
      color +
      '">' +
      esc(line.text) +
      '</text>'
    );
  return (
    '<g fill="' +
    color +
    '" transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    scale +
    ' ' +
    -scale +
    ')">' +
    line.d +
    '</g>'
  );
}
function footer(layer, bg) {
  const font = OUTLINES.Poppins[700],
    ink = mixColor(bg);
  const parts = [
    [layer.ig, 'instagram'],
    [layer.th, 'threads'],
  ].filter(([s]) => s.trim().replace(/^@+/, ''));
  let d = '',
    advance = 0;
  for (const [name, key] of parts) {
    const line = run('@' + name.replace(/\s/g, '').replace(/^@+/, ''), font);
    if (advance) advance += 54;
    d +=
      '<g transform="translate(' +
      advance +
      ' 0)"><g fill="none" stroke="' +
      ink +
      '">' +
      socials[key] +
      '</g>' +
      printRun(line, font, 33, 54, 31, ink) +
      '</g>';
    advance += 54 + line.width * 33;
  }
  let scale = Math.min(layer.w / Math.max(advance, 1), (layer.w / 1120) * 1.33);
  return {
    w: Math.max(60, scale * advance),
    h: 44 * scale,
    d: '<g transform="scale(' + scale + ')">' + d + '</g>',
  };
}
function textBlock(o) {
  const font = OUTLINES[o.font][o.weight],
    lines = o.str
      .normalize('NFC')
      .split('\n')
      .map((t) => run(t, font));
  const widest = Math.max(...lines.map((l) => l.width), 0.1);
  const heightLimit =
    lines.length > 1 && o.multiHeight
      ? o.multiHeight / (1.09 + (lines.length - 1) * o.spacing)
      : Infinity;
  const size = Math.min(o.size, o.w / widest, heightLimit),
    dy = size * o.spacing;
  const w = o.align === 'center' ? Math.max(24, widest * size) : o.w,
    h = (lines.length - 1) * dy + size * 1.09;
  let d = lines
    .map((l, i) =>
      printRun(
        l,
        font,
        size,
        (w - size * l.width) * { left: 0, center: 0.5, right: 1 }[o.align],
        size * 0.84 + i * dy,
        o.fill,
      ),
    )
    .join('');
  let add = 0;
  if (o.underline && o.str.trim()) {
    let a = Math.min(widest * size * 0.68, size * 4.25);
    add = a * 0.14 + size * 0.19;
    d +=
      '<path d="M' +
      ((w - widest * size) * { left: 0, center: 0.5, right: 1 }[o.align] + (widest * size - a) / 2) +
      ' ' +
      (h + size * 0.05) +
      ' q' +
      a * 0.47 +
      ' ' +
      a * 0.18 +
      ' ' +
      a +
      ' -3" fill="none" stroke="' +
      o.lineColor +
      '" stroke-width="' +
      size * 0.18 +
      '" stroke-linecap="round"/>';
  }
  return {
    w,
    h: h + add,
    offset: add * 0.5,
    d,
    realSize: size,
    unsupported: lines.some((l) => l.unsupported),
  };
}
function details(o, bg, embed = false, ns = '') {
  let w = o.w;
  if (o.type === 'text') return textBlock(o);
  if (o.type === 'social') return footer(o, bg);
  if (o.type === 'logo')
    return {
      w,
      h: (w * 259) / 671,
      d:
        '<g transform="scale(' +
        w / 671 +
        ')">' +
        (dark(bg) ? LOGO.replace(navy, white) : bg === yellow ? LOGO.replace(yellow, blue) : LOGO) +
        '</g>',
    };
  if (o.type === 'shape')
    return {
      w,
      h: (w * shapeData[o.shape][0]) / 100,
      d: '<g transform="scale(' + w / 100 + ')">' + motif(o.shape, o.fill) + '</g>',
    };
  let h = o.crop === 'free' ? w / o.ratio : w,
    id = 'crop' + ns + o.id;
  const cropped = o.crop && o.crop !== 'free';
  let iw = cropped ? Math.max(w, o.ratio * h) * o.mag : w,
    ih = cropped ? iw / o.ratio : h;
  let html = cropped
    ? '<defs><clipPath id="' +
      id +
      '"><rect width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      (o.crop === 'round' ? w / 2 : 0) +
      '"/></clipPath></defs><g clip-path="url(#' +
      id +
      ')">'
    : '';
  html +=
    '<image xlink:href="' +
    imageURL(o.key, embed) +
    '" x="' +
    ((w - iw) * (o.panX ?? 50)) / 100 +
    '" y="' +
    ((h - ih) * (o.panY ?? 50)) / 100 +
    '" width="' +
    iw +
    '" height="' +
    ih +
    '" preserveAspectRatio="none"/>';
  return { w, h, d: html + (cropped ? '</g>' : '') };
}
function renderSVG(p, opts = {}) {
  const h = p.H,
    ns = opts.ns || '',
    cid = 'page' + ns;
  const content = p.layers
    .filter((o) => !o.hidden)
    .map((o) => {
      let { w, h, d, offset = 0 } = details(o, p.bg, opts.inline, ns);
      const attr = opts.interactive && !o.locked ? 'data-object="' + o.id + '"' : '';
      const hit = attr
        ? '<rect width="' + w + '" height="' + h + '" fill="transparent" pointer-events="all"/>'
        : '';
      const gid = opts.inline
        ? ns + '-' + o.name.replace(/[^A-Za-z0-9]+/g, '-') + '-' + o.id
        : ns + o.id;
      return (
        '<g id="' +
        gid +
        '" ' +
        attr +
        ' opacity="' +
        o.opacity / 100 +
        '" transform="translate(' +
        o.x +
        ' ' +
        o.y +
        ') rotate(' +
        o.r +
        ') translate(' +
        -w / 2 +
        ' ' +
        (-h / 2 + offset) +
        ')">' +
        hit +
        d +
        '</g>'
      );
    })
    .join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="' +
    h +
    '" viewBox="0 0 1080 ' +
    h +
    '"><defs><clipPath id="' +
    cid +
    '"><rect width="1080" height="' +
    h +
    '"/></clipPath></defs><g clip-path="url(#' +
    cid +
    ')"><rect width="1080" height="' +
    h +
    '" fill="' +
    p.bg +
    '"/>' +
    patternsInk(p) +
    content +
    '</g></svg>'
  );
}
