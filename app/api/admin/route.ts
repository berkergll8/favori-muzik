import { cookies } from 'next/headers';
import { admin, listEntries, sameOrigin, sign, validPassword } from '@/lib/records';
export const runtime = 'nodejs';
const attempts = new Map<string,{count:number;reset:number}>();
export async function GET() {
  try { if (!await admin()) return Response.json({error:'Giriş gerekli.'},{status:401}); return Response.json({entries:await listEntries()},{headers:{'Cache-Control':'no-store'}}); }
  catch { return Response.json({error:'Yönetici bağlantısı yapılandırılmalı.'},{status:503}); }
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({error:'Geçersiz istek.'},{status:403});
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return Response.json({error:'Yönetici parolası henüz ayarlanmamış.'},{status:503});
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'local'; const now=Date.now();
  if (attempts.size>10000) attempts.clear();
  const attempt=attempts.get(ip); if(attempt && attempt.reset>now && attempt.count>=5) return Response.json({error:'Çok fazla deneme. 15 dakika sonra tekrar dene.'},{status:429});
  try {
    const body=await request.json();
    if(!validPassword(body.password)) { attempts.set(ip,{count:attempt && attempt.reset>now ? attempt.count+1:1,reset:attempt && attempt.reset>now ? attempt.reset:now+900000}); return Response.json({error:'Parola yanlış.'},{status:401}); }
    attempts.delete(ip); const expiry=String(now+28800000); (await cookies()).set('favori_admin',`${expiry}.${sign(`admin:${expiry}`)}`,{httpOnly:true,secure:process.env.COOKIE_SECURE!=='false',sameSite:'strict',path:'/',maxAge:28800}); return Response.json({ok:true});
  } catch { return Response.json({error:'Giriş yapılamadı.'},{status:400}); }
}
export async function DELETE(request: Request) { if(!sameOrigin(request))return Response.json({error:'Geçersiz istek.'},{status:403}); (await cookies()).delete('favori_admin'); return Response.json({ok:true}); }
