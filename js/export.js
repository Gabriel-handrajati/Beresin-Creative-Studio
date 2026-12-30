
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

// Satu <text> per blok. Posisi setiap layer juga dapat dibaca plugin Beresin.
function editableSVG() {
  const p = page();
  const output = [];
  const anchor = { left: 'start', center: 'middle', right: 'end' };
  const align = { left: 0, center: 0.5, right: 1 };

  const text = (value, family, weight, px, color, alignment, width, lineHeight, baseline) => {
    const x = width * align[alignment];

    const rows = value
      .split('\n')
      .map((line, i) => `<tspan x="${x}" y="${baseline + i * lineHeight}">${esc(line)}</tspan>`)
      .join('');

    return `<text xml:space="preserve" font-family="${esc(family)}" font-weight="${weight}" font-size="${px}" fill="${color}" text-anchor="${anchor[alignment]}" data-line="${lineHeight}">${rows}</text>`;
  };

  function add(o, name, w, h, body, left, top, kind = 'vector') {
    if (!body || w <= 0 || h <= 0) return;

    const angle = (o.r * Math.PI) / 180,
      c = Math.cos(angle),
      s = Math.sin(angle);

    const transform = [
      c,
      s,
      -s,
      c,
      o.x + c * left - s * top,
      o.y + s * left + c * top,
    ].join(' ');

    output.push(
      `<g id="layer-${output.length}" data-kind="${kind}" data-name="${esc(name)}" data-w="${w}" data-h="${h}" opacity="${o.opacity / 100}" transform="matrix(${transform})">${body}</g>`,
    );
  }

  add(
    { x: 0, y: 0, r: 0, opacity: 100 },
    'Latar',
    1080,
    p.H,
    `<rect width="1080" height="${p.H}" fill="${p.bg}"/>${patternsInk(p)}`,
    0,
    0,
  );

  for (const o of p.layers) {
    if (o.hidden) continue;

    const box = details(o, p.bg, true, 'edit');
    const { w, h, d } = box;

    if (o.type === 'text') {
      if (!o.str.trim()) continue;

      const size = box.realSize,
        top = -h / 2 + (box.offset || 0);

      add(
        o,
        o.name,
        w,
        -2 * top,
        text(
          o.str,
          o.font,
          o.weight,
          size,
          o.fill,
          o.align,
          w,
          size * o.spacing,
          size * 0.84,
        ),
        -w / 2,
        top,
        'text',
      );

      // Garis senyum adalah path langsung di akhir blok, terpisah dari glyph.
      if (o.underline) {
        const line = d.match(/<path d="M[^>]*stroke-linecap="round"\s*\/>$/);
        if (line) add(o, 'Garis senyum', w, h, line[0], -w / 2, top);
      }
    } else if (o.type === 'social') {
      const ink = mixColor(p.bg),
        k = h / 44;

      let left = -w / 2;

      for (const [key, raw, label] of [
        ['instagram', o.ig, 'Instagram'],
        ['threads', o.th, 'Threads'],
      ]) {
        const account = raw.replace(/\s/g, '').replace(/^@+/, '');
        if (!account) continue;

        const value = '@' + account;
        const width = run(value, OUTLINES.Poppins[700]).width * 33 * k;

        add(
          o,
          'Ikon ' + label,
          40 * k,
          40 * k,
          `<g transform="scale(${k})" fill="none" stroke="${ink}">${socials[key]}</g>`,
          left,
          -h / 2,
        );

        add(
          o,
          label,
          width,
          h,
          text(value, 'Poppins', 700, 33 * k, ink, 'left', width, h, 31 * k),
          left + 54 * k,
          -h / 2,
          'text',
        );

        left += width + 108 * k;
      }
    } else {
      const kind = o.type === 'art' || o.type === 'photo' ? 'image' : 'vector';

      add(o, o.name, w, h, d, -w / 2, -h / 2, kind);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" data-beresin="1" data-title="${esc(project().title)}" width="1080" height="${p.H}" viewBox="0 0 1080 ${p.H}">${output.join('')}</svg>`.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,
    '',
  );
}

function copyFigma() {
  modal(
    'Salin ke Figma',
    tile(
      'figma-mode',
      'editable',
      'Figma Editable',
      'Salin lalu tempel di plugin Beresin untuk mengedit teks.',
      'type',
    ) +
      tile(
        'figma-mode',
        'fidelity',
        'Figma High Fidelity',
        'Tempel langsung di kanvas Figma. Huruf berupa kurva.',
        'layers',
      ) +
      '<p class="space">Untuk Editable, buka plugin Beresin di Figma Desktop. Tempel di jendela plugin atau pilih file SVG Editable.</p>' +
      action('figma-mode', icon('download') + 'Unduh SVG Editable', 'btn fill space', 'file') +
      (sampleInUse() ? '<p class="warn">' + guide + '</p>' : ''),
  );

  $('modal')
    .querySelectorAll('[data-action="figma-mode"]')
    .forEach((button) => {
      button.onclick = async () => {
        const mode = button.dataset.v;
        const editable = mode !== 'fidelity';
        const svg = editable ? editableSVG() : vectorData();

        const filename =
          'Beresin-' +
          (project().at + 1) +
          (editable ? '-Editable' : '-High-Fidelity') +
          '.svg';

        hideDialog();

        if (mode !== 'file' && (await putClipboard(svg))) {
          toast(
            editable
              ? 'Disalin. Tempel di jendela plugin Beresin.'
              : 'Kurva disalin. Tempel di kanvas Figma.',
          );
        } else {
          notifyDownload(
            new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
            filename,
          );

          toast(
            (mode === 'file' ? '' : 'Clipboard diblokir. ') +
              (editable ? 'Buka SVG di plugin Beresin.' : 'Impor SVG di Figma.'),
          );
        }
      };
    });
}
