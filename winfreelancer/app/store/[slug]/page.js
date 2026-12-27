import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import {gsc,seo,ldJson} from '@/lib/seo';import {abs} from '@/lib/site';import StoreFront from '@/components/StoreFront';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const d=await getStore(params.slug);if(!d)return {};const s=d.s;
  return seo({title:s.metaTitle||s.brand,description:s.metaDesc||s.sub||`${s.brand} থেকে অনলাইনে কেনাকাটা করুন। সারা বাংলাদেশে ডেলিভারি।`,url:s.url,site:s.brand,images:[abs(s.heroList.find(u=>!/\.(mp4|webm)/i.test(u))||s.logo)],verify:gsc(s.gsc),icon:s.logo||undefined});}
export default async function Home({params}){const d=await getStore(params.slug);if(!d)notFound();const s=d.s;
  const ld={'@context':'https://schema.org','@type':'OnlineStore',name:s.brand,url:s.url,logo:abs(s.logo),telephone:s.phone||undefined,email:s.email||undefined,address:s.address||undefined,sameAs:[s.fb,s.tt,s.ig].filter(Boolean)};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)}/><StoreFront s={s} products={d.products}/></>;}
