import { SavedDocument } from '../types';

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function downloadDoc(doc: SavedDocument | null): void {
  if (!doc) return;

  const bodyHtml = doc.text
    .split('\n')
    .map((line) => `<p style="margin:0 0 8px;font-family:Calibri,Arial,sans-serif;font-size:11pt;">${escapeHtml(line) || '&nbsp;'}</p>`)
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(doc.type)}</title></head>
<body>
<h1 style="font-family:Calibri,Arial,sans-serif;font-size:16pt;color:#20362e;">${escapeHtml(doc.type)} — ${escapeHtml(doc.subject)}, ${escapeHtml(doc.form)}</h1>
<p style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#555;">Topic: ${escapeHtml(doc.topic)}${doc.duration ? ' &nbsp;|&nbsp; Duration: ' + escapeHtml(doc.duration) : ''}</p>
<hr style="border: 0; border-top: 1px solid #ccc; margin: 12px 0;" />
${bodyHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTopic = doc.topic.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  const safeType = doc.type.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  a.download = `${safeType}_${safeTopic}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function timeAgo(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}
