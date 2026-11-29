import test from 'node:test';
import assert from 'node:assert/strict';
import { count, normalizeTrack, safeUrl, validQuery } from '../lib/music.mjs';

test('arama sınırları boş ve aşırı uzun sorguları reddeder', () => {
  for (const value of [null, '', ' ', 'a', 'a'.repeat(101)]) assert.equal(validQuery(value), false);
  assert.equal(validQuery('  Duman  '), true);
  assert.equal(validQuery('a'.repeat(100)), true);
});
test('sağlayıcı bağlantıları yalnızca beklenen HTTPS alanlarına gider', () => {
  for (const value of ['javascript:alert(1)', 'http://music.apple.com/tr/album/x', 'https://apple.com.evil.test/x', 'https://evil.test/?host=apple.com']) assert.equal(safeUrl(value, ['apple.com']), null);
  assert.equal(safeUrl('https://music.apple.com/tr/album/x', ['apple.com']), 'https://music.apple.com/tr/album/x');
});
test('dinlenme sayıları eksik veya geçersizken sıfır uydurulmaz', () => {
  for (const value of [null, undefined, '', '-1', 'NaN', '4.5', '9007199254740992']) assert.equal(count(value), null);
  assert.equal(count('0'), 0);
  assert.equal(count('124500'), 124500);
});
test('eksik kapak ve albüm bilgisi güvenli biçimde işlenir', () => {
  const track = normalizeTrack({ trackId: 1, trackName: 'Şarkı', artistName: 'Sanatçı', artworkUrl100: 'https://untrusted.test/img.jpg' });
  assert.equal(track.artwork, null);
  assert.equal(track.album, 'Albüm bilgisi yok');
  assert.equal(track.year, null);
  assert.equal(track.duration, null);
  assert.equal(normalizeTrack({ trackId: 1 }), null);
});

const base = process.env.TEST_BASE_URL;
test('API geçersiz sorguları reddeder ve anahtarsız sayıları boş bırakır', { skip: !base }, async () => {
  assert.equal((await fetch(`${base}/api/search?q=a`)).status, 400);
  assert.equal((await fetch(`${base}/api/stats?artist=Duman`)).status, 400);
  const response = await fetch(`${base}/api/stats?artist=Duman&track=Senden+Daha+G%C3%BCzel`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(['ok', 'unconfigured', 'unavailable'].includes(data.status));
  if (data.status !== 'ok') { assert.equal(data.plays, null); assert.equal(data.listeners, null); }
});
test('canlı arama gerçek sağlayıcıdan doğrulanmış şarkı döndürür', { skip: !base }, async () => {
  const response = await fetch(`${base}/api/search?q=Tarkan%20Kuzu%20Kuzu`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(data.tracks.length > 0);
  assert.ok(data.tracks.some(track => track.artist.toLowerCase().includes('tarkan')));
  assert.ok(data.tracks.every(track => Number.isSafeInteger(track.id)));
});
