import {storeMap,xml} from '@/lib/sitemap';
export const dynamic='force-dynamic';
export async function GET(req,{params}){const m=await storeMap(params.slug);return m?new Response(xml(m),{headers:{'Content-Type':'application/xml; charset=utf-8'}}):new Response('Not found',{status:404});}
