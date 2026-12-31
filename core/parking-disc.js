// core/parking-disc.js: puts the driver's details on the hospital parking disc.
// One layout() feeds both the on-screen preview (svg) and the printable A4 page (pdf),
// so the details people see while typing are what prints. Units are PDF points, origin bottom left.

window.ParkingDisc = (() => {
  const ART = window.DISC_ARTWORK;

  const PAGE = { w: 595.276, h: 841.89 };                               // A4
  const CARD = { x: 181.417, y: 256.535, w: 232.441, h: 328.819 };      // cut-out border
  // On screen the card is cut shorter, so the space below the badge equals the space above it
  const VIEW = { ...CARD, y: 308.976, h: 276.378 };
  const BORDER = (c) => `M${c.x} ${c.y}h${c.w}v${c.h}h-${c.w}Z`;
  const BOX  = { x: 240.945, y: 407.055, w: 113.386, h: 45.071 };       // white block for the details
  const PAD_X = 4;
  const PAD_Y = 3.2;
  const LINE_GAP = 2.4;
  const CAP = 0.644;   // Carlito capital height, as a share of the font size
  const DESC = 0.19;   // room for letters like g and y

  const PLATE   = { max: 17, min: 9 };
  const MOBILE  = { max: 10.5, min: 8 };
  const VEHICLE = { max: 10.5, oneLineMin: 8, min: 4.5 };

  const clean = (s) => [...String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim()]
    .map(ch => (ART.glyphs[ch] ? ch : '?')).join('');

  const width = (text, size) =>
    [...text].reduce((sum, ch) => sum + ART.glyphs[ch][0], 0) * size / ART.unitsPerEm;

  const maxW = BOX.w - PAD_X * 2;
  const fit = (text, { max, min }) =>
    Math.max(min, Math.min(max, max * maxW / (width(text, max) || 1)));

  // Best place to break a long car name so that the wider half is as narrow as possible
  function halves(text) {
    const words = text.split(' ');
    if (words.length === 1) return [text];
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const w = Math.max(width(pair[0], 1), width(pair[1], 1));
      if (!best || w < best.w) best = { w, pair };
    }
    return best.pair;
  }

  function layout({ plate, vehicle, mobile }) {
    plate = clean(plate).toUpperCase();
    vehicle = clean(vehicle);
    mobile = clean(mobile);

    const lines = [];
    if (plate) lines.push({ text: plate, size: fit(plate, PLATE) });
    if (vehicle) {
      const one = VEHICLE.max * maxW / (width(vehicle, VEHICLE.max) || 1);
      const parts = one >= VEHICLE.oneLineMin ? [vehicle] : halves(vehicle);
      const size = Math.min(...parts.map(p => fit(p, VEHICLE)));
      parts.forEach(p => lines.push({ text: p, size }));
    }
    if (mobile) lines.push({ text: mobile, size: fit(mobile, MOBILE) });
    if (!lines.length) return [];

    // Shrink everything together if four lines are too tall for the block
    const tall = () => lines.reduce((h, l) => h + l.size * CAP, 0) + (lines.length - 1) * LINE_GAP
      + lines.slice(0, -1).reduce((h, l) => h + l.size * DESC * 0.5, 0);
    const room = BOX.h - PAD_Y * 2;
    if (tall() > room) {
      const k = room / tall();
      lines.forEach(l => { l.size *= k; });
    }

    let y = BOX.y + BOX.h / 2 + tall() / 2;
    lines.forEach(l => {
      y -= l.size * CAP;
      l.y = y;
      l.x = BOX.x + BOX.w / 2 - width(l.text, l.size) / 2;
      y -= LINE_GAP + l.size * DESC * 0.5;
    });
    return lines;
  }

  // Every letter of the details as { k, x, y, d }: scale, position and outline
  function letters(details) {
    const out = [];
    layout(details).forEach(({ text, size, x, y }) => {
      const k = size / ART.unitsPerEm;
      for (const ch of text) {
        const [advance, d] = ART.glyphs[ch];
        if (d) out.push({ k, x, y, d });
        x += advance * k;
      }
    });
    return out;
  }

  function svg(details) {
    const own = letters(details).map(({ k, x, y, d }) =>
      `<path transform="matrix(${k} 0 0 ${k} ${x} ${y})" d="${d}"/>`).join('');
    const m = 3;
    return `<svg viewBox="${VIEW.x - m} ${PAGE.h - VIEW.y - VIEW.h - m} ${VIEW.w + m * 2} ${VIEW.h + m * 2}"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <g transform="matrix(1 0 0 -1 0 ${PAGE.h})">${ART.svg.replace(BORDER(CARD), BORDER(VIEW))}<g fill="#000">${own}</g></g></svg>`;
  }

  const toPdfPath = (d) => d.replace(/([MLCZ])([^MLCZ]*)/g, (_, op, args) =>
    `${args} ${{ M: 'm', L: 'l', C: 'c', Z: 'h' }[op]}\n`);

  // A complete one-page A4 PDF. The page is pure line work, so no PDF library or font is needed.
  function pdf(details) {
    const own = letters(details).map(({ k, x, y, d }) =>
      `q ${k.toFixed(6)} 0 0 ${k.toFixed(6)} ${x.toFixed(3)} ${y.toFixed(3)} cm\n${toPdfPath(d)}f Q`).join('\n');
    const content = `${ART.pdf}\n0 0 0 rg\n${own}\n`;
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] /Resources << >> /Contents 4 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      '<< /Title (Victoria Hospital parking disc) >>',
    ];
    let file = '%PDF-1.4\n';
    const offsets = objects.map((body, i) => {
      const at = file.length;
      file += `${i + 1} 0 obj\n${body}\nendobj\n`;
      return at;
    });
    const xref = file.length;
    file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
      + offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
      + `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new Blob([file], { type: 'application/pdf' });   // file is plain ASCII, so offsets are bytes
  }

  return { layout, svg, pdf, BOX };
})();
