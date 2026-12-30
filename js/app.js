// Wire up controls through one delegated handler so sidebars can be rebuilt on selection.
document.querySelectorAll('[data-i]').forEach((e) => {
  e.innerHTML = icon(e.dataset.i);
  if (e.title) e.setAttribute('aria-label', e.title);
});
const stage = $('stage'),
  paper = $('paper');
function zoomTo(value) {
  zoom = value ? clamp(value, 0.1, 2) : null;
  fitPaper();
  stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
  stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
}
function formatsMenu() {
  modal(
    'Ukuran halaman',
    [1350, 1080, 1920]
      .map((h) =>
        tile(
          'resize',
          h,
          formats[h],
          '1080 × ' + h + ' px',
          h === 1350 ? 'rectangle-vertical' : h === 1080 ? 'square' : 'smartphone',
          page().H === h,
        ),
      )
      .join('') +
      '<p class="space">Ukuran hanya diterapkan pada halaman aktif. Cek kembali posisi elemen setelah beralih format.</p>',
  );
}
function setTab(value) {
  tab = value;
  if (narrow()) $('inspector').classList.remove('open');
  drawLib();
}
function updateObject(props) {
  const o = active();
  if (o && !o.locked) change(() => Object.assign(o, props), true);
}
function openPicker(target = null) {
  replacement = target;
  $('file').multiple = !target;
  $('file').click();
}
function dispatch(a, v) {
  const p = project(),
    o = active();
  switch (a) {
    case 'home':
      overview();
      break;
    case 'help':
      help();
      break;
    case 'new':
      begin(+v, true);
      break;
    case 'open':
      switchProject(+v);
      break;
    case 'close':
      hideDialog();
      break;
    case 'rename':
      $('title').focus();
      $('title').select();
      break;
    case 'tab':
      setTab(tab === v ? '' : v);
      break;
    case 'collapse':
      setTab('');
      break;
    case 'filter':
      filter = v;
      drawLib();
      break;
    case 'template':
      useTemplate(+v);
      break;
    case 'pick':
      openPicker();
      break;
    case 'replace':
      openPicker(o);
      break;
    case 'art':
      addArt(v);
      break;
    case 'uploadArt':
      addArt(v, true);
      break;
    case 'shape':
      add(
        layer('shape', motifs[v], 540, Math.round(page().H / 2), 225, {
          shape: v,
          fill: sparkColor(page().bg),
        }),
      );
      break;
    case 'layer':
      choose(v, true);
      break;
    case 'visibility':
      change(() => (find(v).hidden = !find(v).hidden), true);
      break;
    case 'lock':
      change(() => (find(v).locked = !find(v).locked), true);
      break;
    case 'raise':
    case 'lower':
      reorder(v, a === 'raise' ? 1 : -1);
      break;
    case 'addText':
      addText(v);
      break;
    case 'delete':
      erase();
      break;
    case 'duplicate':
      duplicate();
      break;
    case 'deselect':
      choose(null);
      break;
    case 'align':
    case 'crop':
    case 'fill':
      updateObject({ [a]: v });
      break;
    case 'bold':
      updateObject({ weight: o.weight === 700 ? 400 : 700 });
      break;
    case 'centerX':
      updateObject({ x: 540 });
      break;
    case 'centerY':
      updateObject({ y: page().H / 2 });
      break;
    case 'colorBg':
      change(() => setBg(page(), v), true);
      break;
    case 'applySocial': {
      const { ig, th } = footerLayer();
      change(
        () =>
          p.pages.forEach((q) =>
            Object.assign(
              q.layers.find((l) => l.type === 'social'),
              { ig, th },
            ),
          ),
        true,
      );
      toast('Akun diterapkan ke semua halaman desain ini.');
      break;
    }
    case 'copyColor':
      putClipboard(v).then((ok) => toast(ok ? 'Warna ' + v + ' disalin.' : 'Kode warna ' + v));
      break;
    case 'settings':
      if ($('inspector').classList.contains('open')) $('inspector').classList.remove('open');
      else showInspector();
      break;
    case 'reset':
      useTemplate(page().idx);
      toast('Template diatur ulang.');
      break;
    case 'undo':
    case 'redo':
      travel(a === 'undo');
      break;
    case 'prev':
    case 'next':
      goto(p.at + (a === 'prev' ? -1 : 1));
      break;
    case 'pages':
      pageModal();
      break;
    case 'go':
      goto(+v);
      break;
    case 'removePage':
      if (p.pages.length > 1)
        change(() => {
          p.pages.splice(p.at, 1);
          p.at = Math.min(p.at, p.pages.length - 1);
          selected = null;
          zoom = null;
        });
      break;
    case 'clonePage':
    case 'addPage':
      addPage(a === 'clonePage');
      break;
    case 'format':
      formatsMenu();
      break;
    case 'resize':
      zoom = null;
      change(() => resizePage(page(), +v));
      break;
    case 'fullscreen':
      modal(
        'Pratinjau · ' + formats[page().H],
        '<div class="preview">' + renderSVG(page(), { ns: 'zoom' }) + '</div>',
        'large',
      );
      break;
    case 'plus':
    case 'minus':
    case 'fit':
      zoomTo(a === 'fit' ? 0 : scale * (a === 'plus' ? 1.2 : 1 / 1.2));
      break;
    case 'export':
      openExport();
      break;
    case 'download':
      download(v);
      break;
    case 'copy':
      copyFigma();
      break;
  }
}
document.addEventListener('click', (e) => {
  if (e.target === $('modal')) {
    const r = $('modal').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      hideDialog();
    return;
  }
  const button = e.target.closest('button[data-action]');
  if (button && !button.disabled) dispatch(button.dataset.action, button.dataset.v);
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'f-exportTitle') inputChange(e);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.type === 'number' && active()) el.value = active()[el.dataset.prop];
  if (el.id === 'title' && !el.value.trim()) {
    el.value = project().title = 'Desain Beresin';
    renameWidth();
  }
  if (el.id === 'file') {
    upload([...el.files]);
    el.value = '';
  }
});
paper.addEventListener('pointerdown', dragStart);
paper.addEventListener('pointermove', dragMove);
for (let ev of ['pointerup', 'pointercancel', 'lostpointercapture']) paper.addEventListener(ev, dragEnd);
stage.addEventListener('pointerdown', (e) => {
  if (e.target === stage) choose(null);
  if (compact() && tab) setTab('');
});
paper.addEventListener('dblclick', () => {
  if (!active() || active().locked) return;
  showInspector();
  if (active().type === 'text') {
    $('f-str').focus();
    $('f-str').select();
  }
});
document.addEventListener('keydown', (e) => {
  if ($('modal').open || gesture) return;
  if (e.key === 'Escape') {
    choose(null);
    if (compact()) setTab('');
    document.activeElement.blur();
    return;
  }
  if (e.target.matches('input,textarea,select')) {
    if (e.key === 'Enter' && e.target.matches('input')) e.target.blur();
    return;
  }
  const k = e.key.toLowerCase(),
    o = active();
  if (e.metaKey || e.ctrlKey) {
    if (!['z', 'd', 'y'].includes(k)) return;
    e.preventDefault();
    if (k === 'd') duplicate();
    else travel(k === 'z' && !e.shiftKey);
  } else if (o && !o.locked) {
    if (['delete', 'backspace'].includes(k)) {
      e.preventDefault();
      erase();
      return;
    }
    const move = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (!move) return;
    e.preventDefault();
    const before = snapshot(),
      mult = e.shiftKey ? 10 : 1;
    o.x = clamp(o.x + move[0] * mult, 0, 1080);
    o.y = clamp(o.y + move[1] * mult, 0, page().H);
    remember(before, o.id + '-arrow');
    paint();
    drawInspector(true);
  }
});
document.addEventListener('dragover', (e) => {
  if (!e.dataTransfer.types.includes('Files')) return;
  e.preventDefault();
  document.body.classList.add('dragFile');
});
document.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) document.body.classList.remove('dragFile');
});
document.addEventListener('drop', (e) => {
  document.body.classList.remove('dragFile');
  if (!e.dataTransfer.files.length) return;
  e.preventDefault();
  if (!$('modal').open) {
    replacement = null;
    upload([...e.dataTransfer.files]);
  }
});
document.addEventListener('paste', (e) => {
  if ($('modal').open || !e.clipboardData?.files.length) return;
  replacement = null;
  e.preventDefault();
  upload([...e.clipboardData.files]);
});
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});
prepareThumbs();
begin();
let wasCompact = compact(),
  wasNarrow = narrow();
window.addEventListener('resize', () => {
  if (wasCompact !== compact() || wasNarrow !== narrow()) {
    wasCompact = compact();
    wasNarrow = narrow();
    tab = wasCompact ? '' : 'templates';
    $('inspector').classList.remove('open');
    refresh();
  }
  historyControls();
});
new ResizeObserver(fitPaper).observe(stage);
