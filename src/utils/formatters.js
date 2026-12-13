const SUPERSCRIPT_MAP = {
  '-': '⁻',
  0: '⁰',
  1: '¹',
  2: '²',
  3: '³',
  4: '⁴',
  5: '⁵',
  6: '⁶',
  7: '⁷',
  8: '⁸',
  9: '⁹',
};

export function toSuperscript(num) {
  return String(num)
    .split('')
    .map((char) => SUPERSCRIPT_MAP[char] || char)
    .join('');
}

export function formatDateFr(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(timeStr) {
  if (!timeStr) return '—';
  return timeStr.slice(0, 5);
}

/**
 * Formate une concentration UFC/g en écriture scientifique à 2 chiffres significatifs
 * (ex. : 4,2 × 10² UFC/g) conformément à la méthodologie de référence.
 */
export function formatScientificUfc(value) {
  const num = Number(value);
  if (value === null || value === undefined || !Number.isFinite(num)) return '—';
  if (num === 0) return '0 UFC/g';
  if (num < 10) return `${num.toFixed(1).replace('.', ',')} UFC/g`;
  const exp = Math.floor(Math.log10(num));
  const mantissa = (num / 10 ** exp).toFixed(1).replace('.', ',');
  return `${mantissa} × 10${toSuperscript(exp)} UFC/g`;
}

export function formatUfc(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `${Number(value).toLocaleString('fr-FR')} UFC/g`;
}

export function formatDurationHours(startDate, startTime, endDate, endTime) {
  if (!startDate || !endDate) return null;
  const start = new Date(`${startDate}T${startTime || '00:00'}:00`);
  const end = new Date(`${endDate}T${endTime || '00:00'}:00`);
  const diffMs = end.getTime() - start.getTime();
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;
  const totalHours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
  return `${totalHours.toLocaleString('fr-FR')} h`;
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}
