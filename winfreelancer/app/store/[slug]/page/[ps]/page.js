import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import {seo} from '@/lib/seo';import StoreShell from '@/components/StoreShell';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const d=await getStore(params.slug),p=d?.s.pages.find(x=>x.slug===params.ps);return p?seo({title:`${p.title} | ${d.s.brand}`,description:p.content?.slice(0,160),url:d.s.url+'/page/'+p.slug,site:d.s.brand,icon:d.s.logo||undefined}):{};}
export default async function Pg({params}){const d=await getStore(params.slug);const pg=d?.s.pages.find(x=>x.slug===params.ps);if(!pg)notFound();
  return <StoreShell s={d.s} groups={d.groups}><div className="max-w-3xl mx-auto px-4 py-10"><h1 className="text-2xl font-bold mb-4">{pg.title}</h1><p className="whitespace-pre-line text-gray-700">{pg.content}</p></div></StoreShell>;}
