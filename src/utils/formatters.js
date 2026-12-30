export function formatPoints(amount) {
  const absFormatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  return amount < 0 ? `-${absFormatted} Poin` : `${absFormatted} Poin`;
}

export function formatWeightKg(grams) {
  const kg = grams / 1000;
  return `${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(kg)} kg`;
}

export function formatDateTimeID(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildVoucherQrPayload({ code, title, points, detail }) {
  return JSON.stringify({
    app: 'EcoBottle',
    kode: code,
    reward: title,
    poin: Math.abs(Number(points) || 0),
    info: detail || '',
  });
}

export function buildStudentQrPayload(user) {
  return JSON.stringify({
    app: 'EcoBottle',
    type: 'student',
    id: user.id,
    name: user.name,
  });
}

const UUID_EXTRACT_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export function parseStudentQrPayload(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.id === 'string' && UUID_EXTRACT_RE.test(parsed.id)) {
      return { id: parsed.id, name: parsed.name || null };
    }
  } catch {
    // Fallback regex extraction
  }

  const match = trimmed.match(UUID_EXTRACT_RE);
  if (match) {
    return { id: match[0], name: null };
  }
  return null;
}
