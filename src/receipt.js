import QRCode from 'qrcode';

const BLUE = [52 / 255, 84 / 255, 209 / 255];
const DARK = [28 / 255, 15 / 255, 19 / 255];
const WHITE = [253 / 255, 253 / 255, 255 / 255];

const CLOTHING_LABELS = {
  kinder: 'Kinderkleidung',
  erwachsene: 'Erwachsenenkleidung',
  beides: 'Kinder- und Erwachsenenkleidung',
};
const ADULT_LABELS = {
  damen: 'Damen',
  herren: 'Herren',
  gemischt: 'Unisex / gemischt',
};
const ROUTE_LABELS = {
  office: 'Übergabe in der Geschäftsstelle',
  pickup: 'Abholung',
  parcel: 'Paketversand',
};

export function registrationDetails(registration) {
  const date = new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',
  }).format(new Date(registration.createdAt));
  const clothing = CLOTHING_LABELS[registration.clothing] || registration.clothing;
  const adult = registration.adultCategory
    ? ` · ${ADULT_LABELS[registration.adultCategory] || registration.adultCategory}`
    : '';
  const details = [
    ['Projekt', registration.region],
    ['Kleidung', `${clothing}${adult}`],
    ['Übergabeweg', ROUTE_LABELS[registration.route] || registration.route],
    ['Registriert am', `${date} Uhr`],
  ];
  if (registration.route === 'pickup' && registration.pickup) {
    details.push(
      ['Abholort', `${registration.pickup.street}, ${registration.pickup.postalCode} ${registration.pickup.city}`],
      ['Kontakt', `${registration.pickup.name} · ${registration.pickup.phone}`],
    );
  } else if (registration.route === 'parcel') {
    details.push(['Empfängeradresse', 'Angel Drop, Vereinsstraße 10, 04229 Leipzig']);
  } else {
    details.push(['Übergabeort', 'Vereinsstraße 10, 04229 Leipzig']);
  }
  return details;
}

export function nextStepText(registration) {
  if (registration.route === 'pickup') {
    return 'Wir melden uns telefonisch bei dir, um den Abholtermin abzustimmen.';
  }
  if (registration.route === 'parcel') {
    return 'Das Angel-Drop-Etikett zeigt die Projektzuordnung. Für den Versand benötigst du zusätzlich ein frankiertes Versandlabel.';
  }
  return 'Bringe deinen Angel Drop in die Geschäftsstelle und halte die Spenden-ID bei der Übergabe bereit.';
}

function color(values) {
  return values.map((value) => value.toFixed(3)).join(' ');
}

function pdfLiteral(value) {
  const special = { '€': 128, '–': 150, '’': 146, '„': 132, '“': 147 };
  const escaped = Array.from(String(value), (char) => {
    const code = special[char] ?? char.charCodeAt(0);
    if (char === '(' || char === ')' || char === '\\') return `\\${char}`;
    if (code >= 32 && code <= 126) return char;
    if (code >= 128 && code <= 255) return `\\${code.toString(8).padStart(3, '0')}`;
    return '?';
  }).join('');
  return `(${escaped})`;
}

function text(x, y, size, value, fill = DARK, bold = false) {
  return `${color(fill)} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm ${pdfLiteral(value)} Tj ET\n`;
}

function rectangle(x, y, width, height, fill) {
  return `${color(fill)} rg ${x} ${y} ${width} ${height} re f\n`;
}

function line(x1, y1, x2, y2, stroke = BLUE) {
  return `${color(stroke)} RG 0.7 w ${x1} ${y1} m ${x2} ${y2} l S\n`;
}

function wrap(value, limit) {
  const words = String(value).split(/\s+/u);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (current && `${current} ${word}`.length > limit) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildPdf(width, height, content) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${content.length} >>\nstream\n${content}endstream`,
  ];
  let source = '%PDF-1.4\n%1234\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(source.length);
    source += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = source.length;
  source += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    source += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  source += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([source], { type: 'application/pdf' });
}

export function createReceiptPdf(registration) {
  let content = rectangle(0, 715, 595, 127, BLUE);
  content += text(54, 780, 26, 'Angel Drop', WHITE, true);
  content += text(54, 753, 12, 'Bestätigung deiner Kleiderspende', WHITE);
  content += text(54, 671, 21, 'Beleg für deinen Angel Drop', DARK, true);
  content += text(54, 638, 10, 'SPENDEN-ID', DARK, true);
  content += text(54, 613, 13, registration.id, DARK, true);
  content += line(54, 592, 541, 592);

  let y = 566;
  registrationDetails(registration).forEach(([label, value]) => {
    const lines = wrap(value, 47);
    content += text(54, y, 11, label, DARK);
    lines.forEach((part, index) => {
      content += text(220, y - index * 15, 11, part, DARK, index === 0);
    });
    y -= Math.max(43, lines.length * 15 + 20);
  });
  content += line(54, y + 8, 541, y + 8);
  content += text(54, y - 25, 12, 'Nächster Schritt', DARK, true);
  wrap(nextStepText(registration), 82).forEach((part, index) => {
    content += text(54, y - 46 - index * 17, 11, part);
  });
  content += line(54, 69, 541, 69);
  content += text(54, 48, 9, 'Angel Drop · Demo zur IU-Fallstudie', DARK);
  return buildPdf(595, 842, content);
}

export function createLabelPdf(registration) {
  const payload = `ANGELDROP|${registration.id}|${registration.region.toLowerCase()}`;
  const modules = QRCode.create(payload, { errorCorrectionLevel: 'M' }).modules;
  let content = rectangle(0, 349, 298, 71, BLUE);
  content += text(25, 376, 19, 'Angel Drop', WHITE, true);
  content += text(25, 357, 10, 'Zuordnungsetikett für deinen Angel Drop', WHITE);
  content += text(25, 322, 11, 'Empfänger', DARK);
  content += text(25, 302, 11, 'Angel Drop · Vereinsstraße 10', DARK, true);
  content += text(25, 285, 11, '04229 Leipzig', DARK);
  content += text(25, 257, 11, `Projekt: ${registration.region}`, DARK, true);
  content += text(25, 240, 8, registration.id, DARK);

  const cell = 3.2;
  const qrWidth = modules.size * cell;
  const qrX = (298 - qrWidth) / 2;
  const qrY = 70;
  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (modules.get(column, row)) {
        content += rectangle(
          Number((qrX + column * cell).toFixed(2)),
          Number((qrY + (modules.size - row - 1) * cell).toFixed(2)),
          cell,
          cell,
          DARK,
        );
      }
    }
  }
  content += text(25, 39, 8, 'Zusätzlich frankiertes Versandlabel erforderlich.', DARK);
  content += text(25, 24, 8, 'Demo: keine echte Spendenannahme.', DARK);
  return buildPdf(298, 420, content);
}

export function downloadPdf(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function shareOrDownloadPdf(blob, filename, title) {
  const file = new File([blob], filename, { type: 'application/pdf' });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  downloadPdf(blob, filename);
}
