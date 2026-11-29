import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { Track } from './types';
import { isSameOrigin } from './request-origin.mjs';

export type Entry = { id: string; name: string; track: Track; createdAt: string };
function secret() { const key = process.env.SESSION_SECRET; if (!key || key.length < 32) throw new Error('SESSION_SECRET gerekli.'); return key; }
export function sign(value: string) { return createHmac('sha256', secret()).update(value).digest('hex'); }
function equal(a: string, b: string) { const aa = Buffer.from(a); const bb = Buffer.from(b); return aa.length === bb.length && timingSafeEqual(aa, bb); }
export function validPassword(value: unknown) { const expected = process.env.ADMIN_PASSWORD; return typeof value === 'string' && !!expected && equal(createHash('sha256').update(value).digest('hex'), createHash('sha256').update(expected).digest('hex')); }
export async function admin() { const value = (await cookies()).get('favori_admin')?.value; if (!value) return false; const [expiry, signature] = value.split('.'); return Number(expiry) > Date.now() && Number(expiry) < Date.now() + 86400001 && equal(signature || '', sign(`admin:${expiry}`)); }
export async function visitor() {
  const jar = await cookies(); const value = jar.get('favori_visitor')?.value;
  if (value) { const [id, signature] = value.split('.'); if (/^[a-f0-9-]{36}$/.test(id) && equal(signature || '', sign(id))) return id; }
  const id = randomUUID(); jar.set('favori_visitor', `${id}.${sign(id)}`, { httpOnly: true, secure: process.env.COOKIE_SECURE !== 'false', sameSite: 'strict', path: '/', maxAge: 31536000 }); return id;
}
async function redis(command: unknown[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const response = await fetch(url!, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(command), cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Veri tabanına ulaşılamadı.'); const data = await response.json(); if (data.error) throw new Error('Veri tabanı hatası.'); return data.result;
}
async function local() {
  if (process.env.VERCEL) throw new Error('Vercel ortamında kalıcı Redis bağlantısı gerekli.');
  if (process.env.ALLOW_LOCAL_DATABASE !== 'true') throw new Error('Yerel SQLite için ALLOW_LOCAL_DATABASE=true ayarla.');
  const { DatabaseSync } = await import('node:sqlite');
  const { mkdirSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  const dataDirectory=process.env.FAVORI_DATA_DIR || '.data';
  mkdirSync(dataDirectory, { recursive: true });
  const db = new DatabaseSync(resolve(dataDirectory,'favori.sqlite')); db.exec('CREATE TABLE IF NOT EXISTS entries (id TEXT PRIMARY KEY, payload TEXT NOT NULL)'); return db;
}
const remote = () => !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) && !!(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
export async function findEntry(id: string): Promise<Entry | null> {
  if (remote()) { const data = await redis(['HGET', 'favori:entries', id]); return data ? JSON.parse(data) : null; }
  const db = await local(); try { const row = db.prepare('SELECT payload FROM entries WHERE id = ?').get(id) as {payload: string} | undefined; return row ? JSON.parse(row.payload) : null; } finally { db.close(); }
}
export async function saveEntry(entry: Entry) {
  if (remote()) return (await redis(['HSETNX', 'favori:entries', entry.id, JSON.stringify(entry)])) === 1;
  const db = await local(); try { return db.prepare('INSERT OR IGNORE INTO entries (id, payload) VALUES (?, ?)').run(entry.id, JSON.stringify(entry)).changes === 1; } finally { db.close(); }
}
export async function listEntries(): Promise<Entry[]> {
  if (remote()) return (await redis(['HVALS', 'favori:entries'])).map((value: string) => JSON.parse(value)).sort((a: Entry,b: Entry) => b.createdAt.localeCompare(a.createdAt));
  const db = await local(); try { return db.prepare('SELECT payload FROM entries ORDER BY rowid DESC').all().map(row => JSON.parse(row.payload as string)); } finally { db.close(); }
}
export function sameOrigin(request: Request) {
  return isSameOrigin(request, !!process.env.VERCEL);
}
