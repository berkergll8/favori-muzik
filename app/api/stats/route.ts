import { spotifyStats } from '@/lib/spotify-public.mjs';
export const runtime='nodejs';
export const maxDuration=60;
export async function GET(request:Request){
const p=new URL(request.url).searchParams;const artist=p.get('artist')?.trim();const track=p.get('track')?.trim();
if(!artist||!track||artist.length>300||track.length>300)return Response.json({error:'Şarkı ve sanatçı gerekli.'},{status:400});
const empty={status:'unavailable',plays:null,listeners:null,tags:[],url:null};
try{return Response.json(await spotifyStats(artist,track)||empty);}catch{return Response.json(empty);}
}
