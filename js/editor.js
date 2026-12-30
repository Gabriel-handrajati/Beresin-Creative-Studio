// Session-only state. Image bytes stay in the separate bank, outside undo snapshots.
const compact = () => window.innerWidth <= 820;
const narrow = () => window.innerWidth <= 1080;
let projects = [],
  index = 0,
  selected = null,
  tab = compact() ? '' : 'templates',
  filter = 'Semua',
  search = '',
  scale = 1,
  zoom = null,
  gesture = null,
  dirty = false;
const project = () => projects[index];
const page = () => project().pages[project().at];
const find = (id) => page().layers.find((l) => l.id === id);
const active = () => find(selected);
const footerLayer = () => page().layers.find((o) => o.type === 'social');
const snapshot = () =>
  JSON.stringify({ at: project().at, pages: project().pages, title: project().title });
function begin(H = 1350, empty = false) {
  projects.push({
    title: empty ? 'Desain baru ' + (projects.length + 1) : templates[0].name,
    pages: [buildTemplate(empty ? blankIndex : 0, H)],
    at: 0,
    back: [],
    forward: [],
    rename: false,
  });
  switchProject(projects.length - 1);
}
function switchProject(i) {
  index = i;
  selected = null;
  zoom = null;
  hideDialog();
  filter = 'Semua';
  search = '';
  tab = compact() ? '' : 'templates';
  $('inspector').classList.remove('open');
  refresh();
}
function remember(before, groupKey) {
  const p = project();
  if (before === snapshot()) return;
  const now = Date.now();
  if (!groupKey || p.key !== groupKey || now - p.stamp > 650) {
    p.back.push(before);
    if (p.back.length > 65) p.back.shift();
  }
  p.stamp = now;
  p.key = groupKey;
  p.forward.length = 0;
  dirty = true;
  historyControls();
}
function change(fn, keep = false) {
  let before = snapshot();
  fn();
  remember(before);
  refresh(keep);
}
function travel(back) {
  const p = project(),
    a = back ? p.back : p.forward,
    b = back ? p.forward : p.back;
  if (!a.length) return;
  b.push(snapshot());
  Object.assign(p, JSON.parse(a.pop()));
  p.key = null;
  selected = null;
  zoom = null;
  $('inspector').classList.remove('open');
  refresh();
}
function historyControls() {
  for (let [a, disabled] of [
    ['undo', !project().back.length],
    ['redo', !project().forward.length],
    ['prev', !project().at],
    ['next', project().at === project().pages.length - 1],
  ])
    document.querySelector('[data-action="' + a + '"]').disabled = disabled;
  $('pageCount').textContent =
    (window.innerWidth > 620 ? 'Halaman ' : '') + (project().at + 1) + ' / ' + project().pages.length;
}
function renameWidth() {
  $('title').style.width = clamp($('title').value.length * 8.7 + 17, 74, 340) + 'px';
}
function refresh(keep = false) {
  hideDialog();
  let p = page();
  if (!active()) selected = null;
  $('title').value = project().title;
  renameWidth();
  $('format').innerHTML =
    icon(p.H === 1350 ? 'rectangle-vertical' : p.H === 1080 ? 'square' : 'smartphone') +
    formats[p.H] +
    ' <small>1080 × ' +
    p.H +
    '</small>' +
    icon('chevron-down');
  drawLib();
  drawInspector(keep);
  historyControls();
  paint();
  fitPaper();
}
function fitPaper() {
  const area = $('stage'),
    paper = $('paper'),
    sty = getComputedStyle(area),
    h = page().H;
  const fit = Math.min(
    (area.clientWidth - 2 * parseFloat(sty.paddingLeft)) / 1080,
    (area.clientHeight - 2 * parseFloat(sty.paddingTop)) / h,
  );
  scale = zoom || Math.max(0.05, fit);
  paper.style.width = 1080 * scale + 'px';
  paper.style.height = h * scale + 'px';
  $('scale').textContent = Math.round(scale * 100) + '%';
  if (!zoom) {
    area.scrollTop = 0;
    area.scrollLeft = 0;
  }
  mark();
}
function paint() {
  $('drawing').innerHTML = renderSVG(page(), { interactive: true, ns: 'live' });
  mark();
  fitNote();
}
function mark(snapX = false, snapY = false) {
  const o = active(),
    root = $('marks');
  if (!o || o.locked || o.hidden) {
    root.innerHTML = '';
    return;
  }
  let { w, h, offset = 0 } = details(o, page().bg);
  root.innerHTML =
    (snapX ? '<div class="axis v"></div>' : '') +
    (snapY ? '<div class="axis h"></div>' : '') +
    '<div class="selection" style="left:' +
    (o.x - w / 2) * scale +
    'px;top:' +
    (o.y - h / 2 + offset) * scale +
    'px;width:' +
    w * scale +
    'px;height:' +
    h * scale +
    'px;transform-origin:50% ' +
    (h / 2 - offset) * scale +
    'px;transform:rotate(' +
    o.r +
    'deg)">' +
    [
      [0, 0],
      [100, 0],
      [0, 100],
      [100, 100],
    ]
      .map(
        ([x, y]) =>
          '<i class="handle" data-handle="size" style="left:' +
          x +
          '%;top:' +
          y +
          '%;cursor:' +
          (x === y ? 'nwse' : 'nesw') +
          '-resize"></i>',
      )
      .join('') +
    '<i class="handle turn" data-handle="turn">' +
    icon('rotate-cw') +
    '</i></div>';
}
function showInspector() {
  $('inspector').classList.add('open');
  if (compact()) {
    tab = '';
    drawLib();
  }
}
function choose(id, show = false) {
  selected = id || null;
  if (show) showInspector();
  else if (!selected) $('inspector').classList.remove('open');
  if (tab === 'layers') drawLib();
  drawInspector();
  mark();
}
function add(o) {
  selected = o.id;
  change(() => {
    let a = page().layers;
    let k = a.findIndex((x) => ['logo', 'social'].includes(x.type));
    a.splice(k < 0 ? a.length : k, 0, o);
  });
  if (compact()) {
    tab = '';
    drawLib();
  }
}
function addText(v) {
  let type = v === 'title' ? ['Judul', 88] : v === 'sub' ? ['Subjudul', 60] : ['Teks isi', 40];
  const o = textLayer(type[0], type[0], 540, Math.round(page().H / 2), type[1], mixColor(page().bg));
  if (v === 'body') o.weight = 400;
  add(o);
  showInspector();
  $('f-str').focus();
  $('f-str').select();
}
function addArt(key, isUpload = false, target = null) {
  const i = bank.get(key);
  const name = isUpload ? 'Foto' : artNames[key],
    ratio = isUpload ? i.ratio : 1,
    w = Math.max(1, Math.floor(Math.min(625, ratio * page().H * 0.64)));
  let o = layer(isUpload ? 'photo' : 'art', name, 540, Math.round(page().H / 2), w, {
    key,
    ratio,
    crop: 'free',
    mag: 1,
    panX: 50,
    panY: 50,
  });
  if (target && !target.locked && find(target.id) === target) {
    change(() =>
      Object.assign(target, {
        ...o,
        id: target.id,
        x: target.x,
        y: target.y,
        r: target.r,
        w: Math.min(target.w, w),
        role: target.role,
      }),
    );
  } else add(o);
}
function duplicate() {
  let o = active();
  if (!o || o.locked || ['social', 'logo'].includes(o.type)) return;
  const copy = {
    ...o,
    name: o.name + ' (salinan)',
    id: unique(),
    role: '',
    x: Math.min(o.x + 40, 1030),
    y: Math.min(o.y + 40, page().H - 50),
  };
  change(() => {
    page().layers.splice(page().layers.indexOf(o) + 1, 0, copy);
    selected = copy.id;
  });
}
function erase() {
  let o = active();
  if (!o || o.locked || ['social', 'logo'].includes(o.type)) return;
  change(() => {
    page().layers = page().layers.filter((x) => x !== o);
    selected = null;
  });
}
function reorder(id, step) {
  let o = find(id);
  if (!o || o.locked) return;
  let a = page().layers,
    i = a.indexOf(o);
  if (!a[i + step]) return;
  change(() => {
    a.splice(i, 1);
    a.splice(i + step, 0, o);
  }, true);
}
function useTemplate(i) {
  const p = project();
  if (compact()) {
    tab = '';
    $('inspector').classList.remove('open');
  }
  change(() => {
    const prev = page(),
      next = buildTemplate(i, prev.H, handlesOf(prev));
    for (let type of ['logo', 'social'])
      next.layers.find((o) => o.type === type).hidden = prev.layers.find((o) => o.type === type).hidden;
    p.pages[p.at] = next;
    if (!p.rename && p.pages.length === 1) p.title = templates[i].name;
    selected = null;
  });
}
function goto(i) {
  if (i < 0 || i >= project().pages.length) return;
  project().at = i;
  selected = null;
  zoom = null;
  refresh();
}
function addPage(clone) {
  const p = project();
  if (p.pages.length >= 30) {
    hideDialog();
    toast('Maksimum 30 halaman per desain.');
    return;
  }
  change(() => {
    let q = clone
      ? JSON.parse(JSON.stringify(page()))
      : buildTemplate(blankIndex, page().H, handlesOf(page()));
    q.layers.forEach((l) => (l.id = unique()));
    p.pages.splice(p.at + 1, 0, q);
    p.at++;
    selected = null;
    zoom = null;
  });
  toast(clone ? 'Halaman diduplikasi' : 'Halaman baru ditambahkan');
}
function inputChange(e) {
  const a = e.target,
    key = a.dataset.prop;
  if (a.id === 'query') {
    search = a.value;
    $('cards').innerHTML = cards();
    return;
  }
  if (a.id === 'title') {
    project().title = a.value;
    project().rename = true;
    renameWidth();
    return;
  }
  if (!key) return;
  const o = active(),
    p = page(),
    before = snapshot();
  let val = a.type === 'checkbox' ? a.checked : a.value;
  if (a.type === 'range' || a.type === 'number') {
    if (a.value === '') return;
    val = +val;
    if (a.type === 'range') {
      let out = a.previousElementSibling.querySelector('output');
      out.textContent = val + out.dataset.unit;
    }
  }
  switch (key) {
    case 'ig':
    case 'th':
      footerLayer()[key] = val;
      document.querySelectorAll('[data-prop="' + key + '"]').forEach((b) => {
        if (a !== b) b.value = val;
      });
      break;
    case 'logoOn':
    case 'socialOn':
      p.layers.find((l) => l.type === (key === 'logoOn' ? 'logo' : 'social')).hidden = !val;
      break;
    case 'main':
    case 'accent':
    case 'item0':
    case 'item1':
    case 'item2': {
      const l = p.layers.find((l) => l.role === key);
      if (!l || l.locked) return;
      l.str = val;
      break;
    }
    case 'pattern':
    case 'patternOpacity':
      p[key] = val;
      break;
    default:
      if (!o || o.locked) return;
      if (key === 'spacing' || key === 'mag') val /= 100;
      if (key === 'x' || key === 'y') val = Math.round(clamp(val, 0, key === 'x' ? 1080 : p.H));
      if (key === 'underline') o.lineColor = sparkColor(p.bg);
      o[key] = val;
  }
  remember(before, [project().at, selected, key].join('-'));
  paint();
  if (key === 'pattern' || key === 'socialOn') {
    drawInspector(true);
    if (tab === 'bg') drawLib();
  }
  if ((key === 'socialOn' || key === 'logoOn') && tab === 'layers') drawLib();
  if (key === 'patternOpacity')
    document.querySelectorAll('input[data-prop="patternOpacity"]').forEach((b) => {
      b.value = val;
      b.previousElementSibling.querySelector('output').textContent = val + '%';
    });
}
function point(e) {
  const rect = $('paper').getBoundingClientRect();
  return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
}
function dragStart(e) {
  if (e.button !== 0 || gesture || !e.isPrimary) return;
  const id = e.target.closest('[data-object]')?.dataset.object,
    ctrl = e.target.closest('[data-handle]')?.dataset.handle;
  if (!id && !ctrl) {
    choose(null);
    return;
  }
  if (document.activeElement?.matches('input,textarea,select')) document.activeElement.blur();
  if (id && id !== selected) choose(id);
  const o = active();
  if (!o || o.locked) return;
  e.preventDefault();
  const pt = point(e);
  gesture = {
    ptr: e.pointerId,
    before: snapshot(),
    pt,
    obj: { ...o },
    mode: ctrl || 'move',
    dist: Math.max(1, Math.hypot(pt.x - o.x, pt.y - o.y)),
    angle: Math.atan2(pt.y - o.y, pt.x - o.x),
  };
  $('paper').setPointerCapture(e.pointerId);
  $('paper').classList.add('dragging');
}
function dragMove(e) {
  const g = gesture;
  if (!g || g.ptr !== e.pointerId) return;
  const pt = point(e),
    a = g.obj,
    o = active();
  const dx = pt.x - g.pt.x,
    dy = pt.y - g.pt.y;
  if (!g.moved && Math.hypot(dx, dy) * scale < 2) return;
  g.moved = true;
  let sx = false,
    sy = false;
  if (g.mode === 'move') {
    let x = a.x + dx,
      y = a.y + dy;
    sx = !e.altKey && Math.abs(x - 540) < 6 / scale;
    sy = !e.altKey && Math.abs(y - page().H / 2) < 6 / scale;
    o.x = Math.round(sx ? 540 : clamp(x, 0, 1080));
    o.y = Math.round(sy ? page().H / 2 : clamp(y, 0, page().H));
  } else if (g.mode === 'turn') {
    let r = ((Math.atan2(pt.y - a.y, pt.x - a.x) - g.angle) * 180) / Math.PI + a.r;
    if (e.shiftKey) r = Math.round(r / 15) * 15;
    o.r = Math.round(((r + 540) % 360) - 180);
  } else {
    let ratio = Math.hypot(pt.x - a.x, pt.y - a.y) / g.dist;
    o.w = clamp(Math.round(a.w * ratio), 40, 1680);
    if (o.type === 'text') o.size = clamp(Math.round(a.size * ratio), 14, 250);
  }
  paint();
  mark(sx, sy);
}
function dragEnd(e) {
  if (!gesture || gesture.ptr !== e.pointerId) return;
  const g = gesture;
  gesture = null;
  $('paper').classList.remove('dragging');
  remember(g.before);
  drawInspector(true);
  mark();
  if (!g.moved && narrow() && !compact()) showInspector();
}
let replacement = null;
async function upload(files) {
  const target = replacement,
    p0 = page();
  replacement = null;
  let count = 0,
    bad = 0;
  for (let file of [...files].slice(0, 10)) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
      bad++;
      continue;
    }
    let src = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const ratio = img.naturalWidth / img.naturalHeight;
      if (!ratio || !Number.isFinite(ratio)) throw Error();
      const canvas = document.createElement('canvas'),
        mult = Math.min(1, 2560 / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * mult));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * mult));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.94);
      const k = unique();
      bank.set(k, { data, ratio, name: file.name });
      if (!count && p0 === page()) addArt(k, true, target);
      count++;
    } catch {
      bad++;
    } finally {
      URL.revokeObjectURL(src);
    }
  }
  if (tab === 'uploads') drawLib();
  toast(
    count
      ? count +
          ' gambar dimuat.' +
          (count > 1 ? ' Gambar lain di panel Unggah.' : '') +
          (bad ? ' Beberapa file gagal.' : '')
      : 'Pilih gambar JPG, PNG, atau WebP maksimal 12 MB.',
  );
}
