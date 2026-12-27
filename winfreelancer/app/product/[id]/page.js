import {notFound} from 'next/navigation';import Link from 'next/link';import {query} from '@/lib/db';import {T} from '@/lib/lang';import {getSettings} from '@/lib/settings';import {pid,pslug} from '@/lib/slug';import {seo,ldJson,productLd} from '@/lib/seo';import {origin,abs} from '@/lib/site';import {BRAND} from '@/lib/config';import {ensureCols} from '@/lib/ensure';import Gallery from '@/components/Gallery';import SiteShell from '@/components/SiteShell';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){await ensureCols();const [p]=await query('SELECT * FROM products WHERE id=? AND is_active=1',[pid(params.id)]);if(!p)return {};
  const S=await getSettings(),site=S.site_name||BRAND,name=p.title_bn||p.title_en;
  return seo({title:p.meta_title||`${name} | ${site}`,description:p.meta_description||p.description_en||`${name} নিজের অনলাইন শপে বিক্রি করুন। ${site} এ ফ্রি রেজিস্ট্রেশন করুন।`,url:origin()+'/product/'+pslug(p),site,images:L(p.image).slice(0,3).map(u=>({url:abs(u),alt:p.image_alt||name}))});}
const L=v=>String(v||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
export default async function Product({params}){
  await ensureCols();const t=T(),[p]=await query('SELECT p.*,c.name_en cat_en,c.name_bn cat_bn,c.slug cat_slug FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=? AND p.is_active=1',[pid(params.id)]);if(!p)notFound();
  let g=p.gallery;if(typeof g==='string')try{g=JSON.parse(g)}catch{g=[]};const gal=[...new Set([...L(p.image),...(Array.isArray(g)?g:[])])].filter(Boolean);
  const S=await getSettings(),name=p.title_bn||p.title_en,url=origin()+'/product/'+pslug(p),ld=productLd({name,description:p.meta_description||p.description_en,images:gal.map(u=>abs(u)),sku:p.id,brand:S.site_name||BRAND,price:p.suggested_price,inStock:p.in_stock,url,crumbs:[[S.site_name||BRAND,origin()],['সব প্রোডাক্ট',origin()+'/products'],[name,url]]});
  return <SiteShell S={S}><script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)}/><main className="max-w-[1100px] mx-auto px-6 py-10 grid md:grid-cols-2 gap-8">
    <Gallery key={p.id} images={gal} alt={p.image_alt||p.title_bn||p.title_en}/>
    <div>{p.cat_en&&<Link href={'/products?cat='+p.cat_slug} className="text-xs text-gray-500">{t(p.cat_bn||p.cat_en,p.cat_en)}</Link>}<h1 className="text-2xl font-bold mt-1">{t(p.title_bn||p.title_en,p.title_en)}</h1>
      <span className={`inline-block mt-2 text-xs text-white rounded px-2 py-0.5 ${p.in_stock?'bg-emerald-700':'bg-gray-500'}`}>{p.in_stock?'স্টকে আছে':'স্টক শেষ'}</span>
      {p.suggested_price>0&&<p className="mt-4"><b className="text-3xl text-[color:var(--pr)]">৳{Number(p.suggested_price).toLocaleString('en-US')}</b><span className="ml-2 text-sm text-gray-500">সাজেস্টেড বিক্রয় মূল্য</span></p>}
      <p className="mt-4 text-sm text-gray-600 whitespace-pre-line">{p.description_en}</p>
      <p className="mt-4 text-sm text-gray-500">{t('হোলসেল দাম ও লাভ দেখতে রেজিস্টার করুন।','Register to see wholesale price and profit.')}</p>
      <Link href="/register" className="inline-block mt-3 bg-[color:var(--ac)] text-white rounded-lg px-6 py-2.5 text-sm font-semibold">{t('এই প্রোডাক্ট বিক্রি করুন →','Register to sell this →')}</Link>
      <Link href="/products" className="block mt-4 text-sm text-[color:var(--pr)]">← {t('সব প্রোডাক্ট','All products')}</Link></div></main></SiteShell>;
}
