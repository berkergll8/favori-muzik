import { validQuery, normalizeTrack } from '@/lib/music.mjs';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q');
  if (!validQuery(query)) return Response.json({ error: '2–100 karakter arasında bir şarkı veya sanatçı yaz.' }, { status: 400 });
  try {
    const url = new URL('https://itunes.apple.com/search');
    url.search = new URLSearchParams({ term: query!.trim(), entity: 'song', media: 'music', country: 'TR', limit: '12', explicit: 'No' }).toString();
    const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Upstream');
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error('Invalid response');
    const tracks = data.results.map(normalizeTrack).filter(Boolean);
    return Response.json({ tracks: Array.from(new Map(tracks.map((track: { id: number }) => [track.id, track])).values()) }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=3600' } });
  } catch {
    return Response.json({ error: 'Şarkı arama servisine şu an ulaşılamıyor. Biraz sonra tekrar dene.' }, { status: 502 });
  }
}
