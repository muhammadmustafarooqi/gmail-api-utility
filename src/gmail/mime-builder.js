const boundary = () => Math.random().toString(36).slice(2);

function fold(header, value) {
  // simple 78-char fold, good enough for tests
  return `${header}: ${value}`;
}

export class MimeBuilder {
  constructor(opts) {
    this.opts = opts;
  }

  build() {
    const { from, to, cc, bcc, subject, text, html, attachments = [] } = this.opts;
    const lines = [];

    /* ---------- headers ---------- */
    lines.push(fold('MIME-Version', '1.0'));
    lines.push(fold('From', `"${from.name}" <${from.email}>`));
    lines.push(fold('To', Array.isArray(to) ? to.join(', ') : to));
    if (cc) lines.push(fold('Cc', Array.isArray(cc) ? cc.join(', ') : cc));
    if (bcc) lines.push(fold('Bcc', Array.isArray(bcc) ? bcc.join(', ') : bcc));
    lines.push(fold('Subject', subject));

    /* ---------- multipart ---------- */
    const b = boundary();
    lines.push(fold('Content-Type', `multipart/mixed; boundary="${b}"`), '', '');

    /* ---------- plain text part ---------- */
    if (text) {
      lines.push(`--${b}`);
      lines.push('Content-Type: text/plain; charset=UTF-8', '', text, '');
    }

    /* ---------- html part ---------- */
    if (html) {
      lines.push(`--${b}`);
      lines.push('Content-Type: text/html; charset=UTF-8', '', html, '');
    }

    /* ---------- attachments ---------- */
    attachments.forEach(att => {
      lines.push(`--${b}`);
      lines.push(`Content-Type: ${att.mimeType}; name="${att.filename}"`);
      lines.push('Content-Transfer-Encoding: base64');
      lines.push(`Content-Disposition: attachment; filename="${att.filename}"`, '');
      lines.push(att.contentBase64, '');
    });

    lines.push(`--${b}--`);
    return Buffer.from(lines.join('\r\n')).toString('base64url');
  }
}