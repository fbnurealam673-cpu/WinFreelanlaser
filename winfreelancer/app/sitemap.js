import {headers} from 'next/headers';import {query} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {origin,onMainHost} from '@/lib/site';import {pslug} from '@/lib/slug';import {hostStore,storeMap} from '@/lib/sitemap';
export const dynamic='force-dynamic';
// Main website: its own pages and products. A shop's own address: only that shop's pages and products.
export default async function sitemap(){
  await ensureCols();
  if(!onMainHost()){const s=await hostStore(headers().get('x-forwarded-host')||headers().get('host')||'');return (s&&await storeMap(s))||[];}
  const b=origin(),[p,g,c]=await Promise.all([query('SELECT id,title_en FROM products WHERE is_active=1 ORDER BY id DESC LIMIT 5000').catch(()=>[]),import('@/lib/pages').then(m=>m.menuPages()).catch(()=>[]),import('@/lib/pages').then(m=>m.getCats()).catch(()=>[])]);
  return ['','/products','/top-selling','/videos','/faq','/become-seller','/contact','/register',...c.map(x=>'/products?cat='+x.slug),...g.map(x=>'/p/'+x.slug),...p.map(x=>'/product/'+pslug(x))].map(u=>({url:b+u}));}
