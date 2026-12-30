const $ = (id) => document.getElementById(id);
const icon = (key) =>
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  ICONS[key] +
  '</svg>';
function action(a, content, cls = '', v = '', tip = '', disabled = false) {
  return (
    '<button data-action="' +
    a +
    '" data-v="' +
    esc(v) +
    '" ' +
    (tip ? 'title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : '') +
    ' class="' +
    cls +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    content +
    '</button>'
  );
}
const ic = (a, i, t, v = '', dis = false, cls = '') => action(a, icon(i), 'ic ' + cls, v, t, dis);
const field = (key, title, val, opts = '') =>
  '<label for="f-' +
  key +
  '">' +
  title +
  '</label><input id="f-' +
  key +
  '" data-prop="' +
  key +
  '" value="' +
  esc(val) +
  '" ' +
  opts +
  '>';
const option = (k, opts, v) =>
  '<select id="f-' +
  k +
  '" data-prop="' +
  k +
  '" aria-label="' +
  k +
  '">' +
  Object.entries(opts)
    .map(
      ([key, label]) =>
        '<option value="' + esc(key) + '" ' + (v == key ? 'selected' : '') + '>' + label + '</option>',
    )
    .join('') +
  '</select>';
const check = (k, title, val) =>
  '<label class="check">' +
  title +
  '<input type="checkbox" data-prop="' +
  k +
  '" ' +
  (val ? 'checked' : '') +
  '></label>';
const area = (k, label, value) =>
  '<label for="f-' +
  k +
  '">' +
  label +
  '</label><textarea id="f-' +
  k +
  '" rows="' +
  Math.min(6, Math.max(1, value.split('\n').length)) +
  '" maxlength="500" data-prop="' +
  k +
  '" spellcheck="false">' +
  esc(value) +
  '</textarea>';
const range = (k, t, val, lo, hi, suffix = '') =>
  '<label class="line" for="f-' +
  k +
  '">' +
  t +
  '<output data-unit="' +
  suffix +
  '">' +
  val +
  suffix +
  '</output></label><input id="f-' +
  k +
  '" type="range" min="' +
  lo +
  '" max="' +
  hi +
  '" value="' +
  val +
  '" data-prop="' +
  k +
  '">';
const group = (heading, body, tool = '') =>
  '<section>' +
  (heading ? '<div class="line"><h3>' + heading + '</h3>' + tool + '</div>' : '') +
  body +
  '</section>';
const heading = (label, tools) => '<div class="prophead"><h2>' + label + '</h2>' + tools + '</div>';
const tile = (a, key, label, small, i, current = false) =>
  action(
    a,
    icon(i) +
      '<span><b>' +
      label +
      '</b><small>' +
      small +
      '</small></span>' +
      (current ? '<i class="right">' + icon('check') + '</i>' : ''),
    'option' + (current ? ' active' : ''),
    key,
  );
const segment = (a, data, current) =>
  '<div class="seg">' +
  data.map(([k, label, tip]) => action(a, label, k == current ? 'active' : '', k, tip)).join('') +
  '</div>';
const eyes = (o) =>
  ic('visibility', o.hidden ? 'eye-off' : 'eye', o.hidden ? 'Tampilkan' : 'Sembunyikan', o.id);
const togglock = (o) =>
  ic('lock', o.locked ? 'lock' : 'lock-open', o.locked ? 'Buka kunci' : 'Kunci', o.id);
const navItems = {
  templates: ['layout-template', 'Template'],
  text: ['type', 'Teks'],
  elements: ['shapes', 'Elemen'],
  uploads: ['cloud-upload', 'Unggah'],
  bg: ['paint-bucket', 'Latar'],
  layers: ['layers', 'Lapisan'],
  brand: ['swatch-book', 'Brand Kit'],
};
const socialIcon = (key) =>
  '<svg width="18" height="18" viewBox="0 0 40 40" fill="none" stroke="currentColor">' +
  socials[key] +
  '</svg>';
const guide = 'Nama akun masih contoh. Ubah sesuai akun resmi sebelum mengunduh.';
function toast(t) {
  const s = $('toast');
  s.textContent = t;
  s.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => s.classList.remove('show'), 3000);
}
function modal(title, body, cls = '') {
  const d = $('modal');
  d.className = cls;
  d.innerHTML =
    '<div class="dialogHead"><h2>' +
    esc(title) +
    '</h2>' +
    ic('close', 'x', 'Tutup') +
    '</div><div class="dialogBody">' +
    body +
    '</div>';
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function hideDialog() {
  if ($('modal').open) $('modal').close();
}
function drawNav() {
  $('rail').innerHTML =
    Object.entries(navItems)
      .map(([k, [i, t]]) => action('tab', icon(i) + t, k === tab ? 'active' : '', k, t))
      .join('') +
    '<div class="spacer"></div>' +
    action('home', icon('house') + 'Beranda') +
    action('help', icon('circle-help') + 'Panduan');
}
function palette(a, now) {
  return (
    '<div class="swatches">' +
    colors
      .map(
        (c, i) =>
          '<button class="swatch ' +
          (now === c ? 'active' : '') +
          '" style="background:' +
          c +
          ';color:' +
          mixColor(c) +
          '" title="' +
          ['Putih', 'Krem', 'Kuning', 'Biru', 'Navy'][i] +
          ' ' +
          c +
          '" aria-label="' +
          c +
          '" data-action="' +
          a +
          '" data-v="' +
          c +
          '">' +
          (now === c ? icon('check') : '') +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function bgControls() {
  return (
    palette('colorBg', page().bg) +
    '<label for="f-pattern">Pola latar</label>' +
    option('pattern', patterns, page().pattern) +
    (page().pattern !== 'none'
      ? range('patternOpacity', 'Opasitas pola', page().patternOpacity, 1, 45, '%')
      : '')
  );
}
function socialsPanel() {
  let s = footerLayer();
  return (
    '<div class="field"><i>' +
    socialIcon('instagram') +
    '</i><input aria-label="Instagram" data-prop="ig" maxlength="31" value="' +
    esc(s.ig) +
    '" placeholder="@instagram"></div><div class="field"><i>' +
    socialIcon('threads') +
    '</i><input aria-label="Threads" data-prop="th" maxlength="31" value="' +
    esc(s.th) +
    '" placeholder="@threads"></div>'
  );
}
const captionCard = (a, v, markup, txt, current) =>
  action(
    a,
    '<span class="thumb">' +
      markup +
      (current ? '<i class="tick">' + icon('check') + '</i>' : '') +
      '</span><strong>' +
      esc(txt) +
      '</strong>',
    'card' + (current ? ' current' : ''),
    v,
    txt,
  );
let thumbnails = [];
function prepareThumbs() {
  thumbnails = templates.map((t, i) => renderSVG(buildTemplate(i, 1350), { ns: 't' + i }));
}
function cards() {
  return (
    templates
      .map((t, i) =>
        (filter === 'Semua' || filter === t.cat) &&
        [t.name, t.cat, t.accent].join(' ').toLowerCase().includes(search.trim().toLowerCase())
          ? captionCard('template', i, thumbnails[i], t.name, i === page().idx)
          : '',
      )
      .join('') ||
    '<p style="grid-column:1/-1">Template tidak ditemukan. Coba kata lain atau pilih Semua.</p>'
  );
}
function assetsGrid(data, custom = false) {
  return (
    '<div class="gallery">' +
    Object.entries(data)
      .map(([k, n]) =>
        action(
          custom ? 'uploadArt' : 'art',
          '<img alt="' + esc(n) + '" src="' + imageURL(k, false) + '">',
          'asset',
          k,
          n,
        ),
      )
      .join('') +
    '</div>'
  );
}
function layersPanel() {
  return (
    '<div class="stack">' +
    [...page().layers]
      .reverse()
      .map(
        (o, i) =>
          '<div class="layerRow ' +
          (selected === o.id ? 'active' : '') +
          '">' +
          action(
            'layer',
            icon(
              { text: 'type', logo: 'badge-check', shape: 'shapes', social: 'at-sign' }[o.type] ||
                'image',
            ) +
              '<span>' +
              esc(o.name) +
              '</span>',
            '',
            o.id,
            o.name,
          ) +
          ic('raise', 'arrow-up', 'Naikkan', o.id, i === 0 || o.locked) +
          ic('lower', 'arrow-down', 'Turunkan', o.id, i === page().layers.length - 1 || o.locked) +
          togglock(o) +
          eyes(o) +
          '</div>',
      )
      .join('') +
    '</div>'
  );
}
function drawLib() {
  const el = $('library');
  el.hidden = !tab;
  const rail = $('rail'),
    xPos = rail.scrollLeft,
    yPos = rail.scrollTop;
  drawNav();
  rail.scrollLeft = xPos;
  rail.scrollTop = yPos;
  if (!tab) {
    el.replaceChildren();
    return;
  }
  let g = heading(navItems[tab][1], ic('collapse', compact() ? 'x' : 'chevrons-left', 'Tutup panel'));
  switch (tab) {
    case 'templates':
      g +=
        '<div class="field">' +
        icon('search') +
        '<input type="search" id="query" placeholder="Cari template..." aria-label="Cari template" value="' +
        esc(search) +
        '"></div><div class="chips">' +
        ['Semua', 'Edukasi', 'Tips', 'Promo']
          .map((t) => action('filter', t, t === filter ? 'active' : '', t))
          .join('') +
        '</div><div class="gallery" id="cards">' +
        cards() +
        '</div>';
      break;
    case 'text':
      g +=
        action('addText', icon('plus') + 'Tambahkan teks', 'btn primary fill', 'title') +
        '<div class="stack">' +
        ['Judul', 'Subjudul', 'Teks isi']
          .map((x, i) =>
            action(
              'addText',
              '<span style="font-size:' +
                [25, 19, 14][i] +
                'px;font-weight:' +
                (i === 2 ? 400 : 700) +
                '">' +
                x +
                '</span>',
              '',
              ['title', 'sub', 'body'][i],
            ),
          )
          .join('') +
        '</div><p>Klik teks di kanvas untuk mengatur font, warna, dan ukuran. Gunakan Enter untuk pindah baris.</p>';
      break;
    case 'elements':
      g +=
        '<h3 style="margin-top:0">Bentuk & aksen</h3><div class="gallery mosaic">' +
        Object.entries(motifs)
          .map(([k, t], i) =>
            action(
              'shape',
              '<svg viewBox="-5 -5 110 ' +
                (shapeData[k][0] + 10) +
                '">' +
                motif(k, [yellow, blue, navy][i % 3]) +
                '</svg>',
              'asset',
              k,
              t,
            ),
          )
          .join('') +
        '</div><h3>Ilustrasi 3D</h3>' +
        assetsGrid(artNames);
      break;
    case 'uploads':
      g +=
        action(
          'pick',
          icon('cloud-upload') + '<b>Unggah gambar</b><small>JPG, PNG, WebP hingga 12 MB</small>',
          'dropper',
        ) +
        '<p class="space">Pilih file atau seret ke kanvas. Gambar hanya tersedia selama sesi ini.</p>' +
        (bank.size
          ? '<h3>Unggahan sesi ini</h3>' +
            assetsGrid(Object.fromEntries([...bank].map(([key, obj]) => [key, obj.name])), true)
          : '');
      break;
    case 'layers':
      g +=
        layersPanel() +
        '<small>Elemen teratas berada di depan. Buka kunci untuk memindahkan elemen.</small>';
      break;
    case 'bg':
      g +=
        '<h3 style="margin-top:0">Warna latar</h3>' +
        bgControls().replaceAll('f-pattern', 'lib-pattern');
      break;
    case 'brand':
      g +=
        '<img class="brand" src="assets/logo/beresin.svg" alt="Beresin"><h3>Palet Beresin</h3>' +
        [navy, blue, yellow, cream]
          .map((c) =>
            action(
              'copyColor',
              '<b style="background:' + c + '"></b>' + c + '<i class="right">' + icon('copy') + '</i>',
              'chipColor fill',
              c,
              'Salin ' + c,
            ),
          )
          .join('') +
        '<h3>Tipografi utama</h3><p style="font:700 25px Poppins;color:var(--ink)">Poppins Bold</p><h3>Akun media sosial</h3>' +
        socialsPanel() +
        action('applySocial', 'Terapkan ke semua halaman', 'btn fill space') +
        '<h3>Panduan singkat</h3><p>Gunakan navy untuk judul, biru untuk kata kunci, dan kuning sebagai aksen. Jaga ruang kosong di sekitar logo.</p>';
      break;
  }
  const y = el.scrollTop;
  el.innerHTML = g;
  el.scrollTop = el.dataset.last === tab ? y : 0;
  el.dataset.last = tab;
}
function designInspector() {
  const p = page(),
    l = p.layers,
    main = l.find((o) => o.role === 'main'),
    accent = l.find((o) => o.role === 'accent');
  const edit = (l, title) =>
    !l
      ? ''
      : l.locked
        ? '<small>' + title + ' terkunci. Buka melalui Lapisan.</small>'
        : area(l.role, title, l.str);
  let txt =
    edit(main, 'Judul utama') +
    edit(accent, 'Sorotan') +
    l
      .filter((o) => o.role?.startsWith('item'))
      .map((o) => edit(o, o.name))
      .join('');
  let social = footerLayer(),
    logo = l.find((o) => o.type === 'logo');
  return (
    heading(
      'Pengaturan',
      '<div class="row">' +
        ic('reset', 'rotate-ccw', 'Atur ulang template') +
        ic('deselect', 'x', 'Tutup', '', '', 'mobileOnly') +
        '</div>',
    ) +
    group(
      'Konten',
      txt || action('addText', icon('plus') + 'Tambah teks', 'btn fill space', 'title'),
      ic('addText', 'plus', 'Tambahkan teks', 'title'),
    ) +
    group('Latar belakang', bgControls()) +
    group(
      'Identitas Beresin',
      check('logoOn', 'Tampilkan logo', !logo.hidden) +
        check('socialOn', 'Media sosial', !social.hidden) +
        (social.hidden ? '' : socialsPanel()),
      icon('badge-check'),
    ) +
    group(
      '',
      action('home', icon('layout-grid') + 'Semua desain sesi ini', 'btn fill') +
        '<p class="space">Unduh sebelum menutup tab. Desain tidak disimpan di server.</p>',
    )
  );
}
function inspectorOf(o) {
  let content = heading(o.name, ic('deselect', 'x', 'Kembali ke pengaturan'));
  let controls =
    '<div class="row">' +
    [
      eyes(o),
      togglock(o),
      ic('duplicate', 'copy', 'Duplikat', '', o.locked || ['logo', 'social'].includes(o.type)),
      ic('delete', 'trash-2', 'Hapus', '', o.locked || ['logo', 'social'].includes(o.type), 'bad'),
    ].join('') +
    '<i class="right">' +
    ic('deselect', 'check', 'Selesai') +
    '</i></div>';
  content += group(
    '',
    controls + (o.locked ? '<p class="space">Elemen terkunci. Klik gembok untuk membuka.</p>' : ''),
  );
  if (o.locked) return content;
  if (o.type === 'text') {
    content += group(
      'Teks',
      area('str', 'Isi teks', o.str) +
        '<label for="f-font">Font</label>' +
        option('font', Object.fromEntries(Object.keys(OUTLINES).map((x) => [x, x])), o.font) +
        '<div class="line space">' +
        segment(
          'align',
          ['left', 'center', 'right'].map((k, i) => [
            k,
            icon('align-' + k),
            ['Rata kiri', 'Rata tengah', 'Rata kanan'][i],
          ]),
          o.align,
        ) +
        action('bold', icon('bold'), 'ic ' + (o.weight === 700 ? 'active' : ''), '', 'Tebal') +
        '</div>' +
        range('size', 'Ukuran font', o.size, 14, 250, ' px') +
        range('spacing', 'Jarak baris', Math.round(o.spacing * 100), 85, 190, '%') +
        '<small id="fitNote"></small>' +
        check('underline', 'Garis senyum', o.underline),
    );
  }
  if (o.type === 'shape' || o.type === 'text') content += group('Warna', palette('fill', o.fill));
  if (o.type === 'art' || o.type === 'photo') {
    let body = action('replace', icon('image') + 'Ganti gambar', 'btn fill');
    if (o.type === 'photo') {
      body +=
        '<label>Bingkai foto</label>' +
        segment(
          'crop',
          [
            ['free', 'Asli'],
            ['square', 'Kotak'],
            ['round', 'Bulat'],
          ],
          o.crop,
        );
      if (o.crop !== 'free')
        body +=
          range('mag', 'Zoom foto', Math.round(o.mag * 100), 100, 300, '%') +
          range('panX', 'Pangkas horizontal', o.panX, 0, 100, '%') +
          range('panY', 'Pangkas vertikal', o.panY, 0, 100, '%');
    }
    content += group('', body);
  }
  if (o.type === 'social') content += group('Akun media sosial', socialsPanel());
  content += group(
    'Ukuran & posisi',
    range('w', o.type === 'text' ? 'Lebar maksimum' : 'Lebar', o.w, 40, 1680, ' px') +
      range('r', 'Rotasi', o.r, -180, 180, '°') +
      range('opacity', 'Opasitas', o.opacity, 5, 100, '%') +
      '<div class="grid2">' +
      field('x', 'X', o.x, 'type="number"') +
      field('y', 'Y', o.y, 'type="number"') +
      '</div><div class="seg space">' +
      ic('centerX', 'align-horizontal-justify-center', 'Tengah horizontal') +
      ic('centerY', 'align-vertical-justify-center', 'Tengah vertikal') +
      ic('raise', 'bring-to-front', 'Naik satu lapisan', o.id, page().layers.at(-1) === o) +
      ic('lower', 'send-to-back', 'Turun satu lapisan', o.id, page().layers[0] === o) +
      '</div>',
  );
  return content;
}
function drawInspector(keep = false) {
  const el = $('inspector'),
    y = el.scrollTop;
  el.innerHTML = active() ? inspectorOf(active()) : designInspector();
  el.scrollTop = keep ? y : 0;
  fitNote();
}
function fitNote() {
  let o = active();
  if (!o || o.type !== 'text' || !$('fitNote')) return;
  let b = details(o, page().bg);
  $('fitNote').textContent = b.unsupported
    ? 'Ada karakter yang memakai font sistem. Periksa hasil ekspor.'
    : b.realSize < o.size
      ? 'Teks disesuaikan menjadi ' + Math.round(b.realSize) + ' px.'
      : '';
}
function overview() {
  modal(
    'Beranda Creative Studio',
    '<h3>Desain baru</h3><div class="gridFormats">' +
      [1350, 1080, 1920]
        .map((h) =>
          tile(
            'new',
            h,
            formats[h],
            '1080 × ' + h + ' px',
            h === 1350 ? 'rectangle-vertical' : h === 1080 ? 'square' : 'smartphone',
          ),
        )
        .join('') +
      '</div><h3>Desain sesi ini</h3><div class="gallery">' +
      projects
        .map((p, i) =>
          captionCard('open', i, renderSVG(p.pages[p.at], { ns: 'd' + i }), p.title, i === index),
        )
        .join('') +
      '</div><p class="space">Desain hanya tersedia di tab ini sampai kamu menutup atau memuat ulang halaman.</p>',
    'wide',
  );
}
function pageModal() {
  modal(
    'Halaman desain',
    '<div class="gallery">' +
      project()
        .pages.map((p, i) =>
          captionCard('go', i, renderSVG(p, { ns: 'pg' + i }), 'Halaman ' + (i + 1), project().at === i),
        )
        .join('') +
      '</div><div class="row space">' +
      action('addPage', icon('plus') + 'Halaman kosong', 'btn primary') +
      ic('clonePage', 'copy', 'Duplikat halaman') +
      ic('removePage', 'trash-2', 'Hapus halaman', '', project().pages.length === 1) +
      '</div>',
    'wide',
  );
}
function help() {
  modal(
    'Panduan cepat',
    '<h3>Mulai desain</h3><p>Pilih template dan klik ukuran di atas kanvas. Ganti akun contoh lewat Brand Kit. Gunakan Enter untuk membagi judul panjang menjadi beberapa baris. Gunakan Beranda untuk membuka beberapa desain dalam satu sesi.</p><h3>Atur elemen</h3><p>Klik teks atau gambar, lalu geser untuk memindahkannya. Tarik titik sudut untuk mengubah ukuran atau gunakan pegangan putar. Di layar kecil, ketuk Atur untuk membuka properti.</p><h3>Kelola lapisan</h3><p>Gembok menjaga posisi logo dan akun sosial. Buka panel Lapisan untuk mengubah urutan, menampilkan elemen tersembunyi, atau membuka kuncinya.</p><h3>Pintasan keyboard</h3><p>Ctrl/⌘ Z untuk urungkan, Ctrl/⌘ Shift Z untuk ulangi, Ctrl/⌘ D untuk duplikat, dan Delete untuk hapus. Tombol panah menggeser 1 px, atau 10 px sambil menekan Shift.</p><h3>Ekspor ke Figma</h3><p>Salin ke Figma lalu tempel di kanvas. Teks berupa kurva. Jika gambar tidak ikut tertempel, gunakan SVG atau tambahkan gambar dari unduhan PNG.</p><h3>Privasi</h3><p>Desain dan gambar hanya ada di memori tab. Simpan hasil sebelum keluar atau memuat ulang.</p>',
  );
}
