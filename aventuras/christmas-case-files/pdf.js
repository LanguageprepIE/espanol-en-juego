// Adapted from the local Mission Report PDF writer in aventuras/ayer/engine.js.
// The PDF uses a built-in font so it can be created offline without a font request.
export function makePDF(report) {
  const latin = report
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[—–]/g, '-').replace(/→/g, '>')
    .replace(/[^\n\x20-\xff]/g, '?');
  const wrapped = latin.split('\n').flatMap(line => {
    const rows = [];
    let current = '';
    for (const word of line.split(' ')) {
      if (current && current.length + word.length + 1 > 86) {
        rows.push(current);
        current = '';
      }
      current += (current ? ' ' : '') + word;
    }
    return [...rows, current];
  });

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>',
  ];
  const pages = [];
  for (let first = 0; first < wrapped.length; first += 52) {
    const page = objects.length + 1;
    pages.push(`${page} 0 R`);
    const commands = wrapped.slice(first, first + 52).map(line => {
      const escaped = line.replace(/[\\()]/g, '\\$&');
      return `(${escaped}) Tj T*`;
    });
    const data = `BT /F1 9.5 Tf 14 TL 44 795 Td\n${commands.join('\n')}\nET`;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${page + 1} 0 R >>`);
    objects.push(`<< /Length ${data.length} >>\nstream\n${data}\nendstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${pages.join(' ')}] /Count ${pages.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((value, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${value}\nendobj\n`;
  });
  const start = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return Uint8Array.from(pdf, char => char.charCodeAt(0));
}
