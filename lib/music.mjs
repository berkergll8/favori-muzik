export function validQuery(value) {
  return typeof value === 'string' && value.trim().length >= 2 && value.trim().length <= 100;
}
export function safeUrl(value, hosts) {
  try { const url = new URL(value); return url.protocol === 'https:' && hosts.some(host => url.hostname === host || url.hostname.endsWith('.' + host)) ? url.href : null; }
  catch { return null; }
}
export function normalizeTrack(item) {
  if (!Number.isSafeInteger(item.trackId) || !item.trackName || !item.artistName) return null;
  return {
    id: item.trackId, title: item.trackName, artist: item.artistName,
    album: item.collectionName || 'Albüm bilgisi yok', genre: item.primaryGenreName || 'Belirtilmemiş',
    year: /^\d{4}-/.test(item.releaseDate || '') ? item.releaseDate.slice(0, 4) : null,
    duration: Number.isFinite(item.trackTimeMillis) ? item.trackTimeMillis : null,
    artwork: safeUrl(item.artworkUrl100, ['mzstatic.com']),
    url: safeUrl(item.trackViewUrl, ['apple.com']),
  };
}
export function count(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (!/^\d+$/.test(String(value))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}
