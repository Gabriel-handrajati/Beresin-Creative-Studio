// Export only the current page. All resources are embedded before it leaves the tab.
function sampleInUse() {
  const s = footerLayer();
  return (
    SETTINGS.sample &&
    !s.hidden &&
    ((s.ig && s.ig === SETTINGS.instagram) || (s.th && s.th === SETTINGS.threads))
  );
}
function openExport() {
  modal(
    'Unduh desain',
    field('exportTitle', 'Nama file', project().title, 'maxlength="65"') +
      '<p class="space">Halaman ' +
      (project().at + 1) +
      ' dari ' +
      project().pages.length +
      ' · 1080 × ' +
      page().H +
      ' px</p>' +
      (sampleInUse() ? '<p class="warn">' + guide + ' Lihat Brand Kit.</p>' : '') +
      '<div class="space">' +
      tile('download', 'jpg', 'JPG', 'File ringkas untuk media sosial', 'image') +
      tile('download', 'png', 'PNG', 'Gambar tajam untuk teks dan ilustrasi', 'file-image') +
      tile('download', 'svg', 'SVG', 'Untuk Figma, dengan teks sebagai kurva', 'file-code') +
      '</div>',
  );
}
function notifyDownload(data, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function vectorData() {
  return renderSVG(page(), { ns: 'beresin', inline: true }).replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,
    '',
  );
}
async function download(ext) {
  const title = ($('f-exportTitle')?.value ?? project().title).trim();
  const name = title.replace(/[\\/:*?"<>|]/g, '-').replace(/[ .]+$/, '') || 'Beresin';
  const { at, pages } = project(),
    h = page().H;
  const file = name + (pages.length > 1 ? '-' + String(at + 1).padStart(2, '0') : '') + '.' + ext;
  const svg = new Blob([vectorData()], { type: 'image/svg+xml;charset=utf-8' });
  hideDialog();
  if (ext === 'svg') {
    notifyDownload(svg, file);
    toast('SVG siap diimpor ke Figma.');
    return;
  }
  const url = URL.createObjectURL(svg);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, 1080, h);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, ext === 'jpg' ? 'image/jpeg' : 'image/png', 0.96),
    );
    if (!blob) throw new Error('Canvas kosong');
    notifyDownload(blob, file);
    toast('Unduhan ' + ext.toUpperCase() + ' dimulai.');
  } catch (e) {
    console.error(e);
    modal(
      'Gambar belum bisa diunduh',
      '<p>Coba ulangi di Chrome atau Edge, atau ambil file SVG untuk diimpor ke Figma.</p><div class="space">' +
        tile('download', 'svg', 'Unduh SVG', file, 'file-down') +
        '</div>',
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function putClipboard(str) {
  try {
    await navigator.clipboard.writeText(str);
    return true;
  } catch {
    let box = document.createElement('textarea');
    box.value = str;
    box.style.cssText = 'position:fixed;left:-10000px;top:0';
    document.body.append(box);
    box.focus();
    box.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      box.remove();
    }
  }
}
async function copyFigma() {
  const ok = await putClipboard(vectorData());
  if (ok)
    toast('SVG disalin. Tempel di kanvas Figma.' + (sampleInUse() ? ' Akun sosial masih contoh.' : ''));
  else
    modal(
      'Salin ke Figma',
      '<p>Browser memblokir akses clipboard. Unduh SVG lalu seret file ke kanvas Figma.</p>' +
        (sampleInUse() ? '<p class="warn">' + guide + '</p>' : '') +
        '<div class="space">' +
        tile('download', 'svg', 'Unduh SVG', 'Teks sebagai kurva', 'file-code') +
        '</div>',
    );
}
