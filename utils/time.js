export function parseTime(str) {
  const match = str.match(/^(\d+)(s|m|h|d|w|mo|y)$/i);
  if (!match) return null;
  const n = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const mult = {
    s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000,
    w: 604_800_000, mo: 2_592_000_000, y: 31_536_000_000,
  };
  return n * mult[unit];
}

export function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [d && `${d}j`, h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') || `${s}s`;
}