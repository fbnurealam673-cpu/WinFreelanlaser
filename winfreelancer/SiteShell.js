import {unstable_cache} from 'next/cache';import {BRAND,CFG,LOGO,PRIMARY,ACCENT} from '@/lib/config';import Link from 'next/link';import {T} from '@/lib/lang';import {pslug} from '@/lib/slug';import {getSettings} from '@/lib/settings';import {getCats,menuPages} from '@/lib/pages';import {ensureCols} from '@/lib/ensure';import {query} from '@/lib/db';import {ids} from '@/lib/seo';import Tracking from '@/components/Tracking';import Popup from '@/components/Popup';import MobileMenu from '@/components/MobileMenu';
// Header (with Category dropdown) + footer of the main website. Shared by the home page, contact, all products and every builder page.
const W='max-w-[1400px] mx-auto px-4 sm:px-6';
// same product for every visitor, so look it up at most once per 5 minutes
const popupProduct=unstable_cache(async id=>{const sel='SELECT p.id,p.title_en,p.title_bn,p.image,p.image_alt,p.suggested_price FROM products p';
  let [p]=id?await query(sel+' WHERE p.id=? AND p.is_active=1',[id]):[];
  if(!p)[p]=await query(sel+' WHERE p.is_active=1 ORDER BY (SELECT COUNT(*) FROM order_items o WHERE o.product_id=p.id) DESC,p.id DESC LIMIT 1');
  return p||null;},['popup-product'],{revalidate:300});
export default async function SiteShell({children,S}){
  S=S||await getSettings();const t=T();
  let cats=[],pages=[];try{cats=await getCats();}catch{}pages=await menuPages();
  const PHONE=S.phone||CFG.phone,MAIL=S.email||CFG.email,_c=await ensureCols(),nm=c=>t(c.name_bn||c.name_en,c.name_en);
  const links=[['/top-selling',t('টপ সেলিং প্রোডাক্ট','Top Selling Products')],['/products',t('সব প্রোডাক্ট','All Products')],['/become-seller',t('সেলার হোন','Become a Seller')],['/videos',t('ভিডিও','Video')],['/faq',t('জিজ্ঞাসা','FAQ')],['/contact',t('যোগাযোগ','Contact')],...pages.map(p=>['/p/'+p.slug,p.title])].filter(([h])=>h!=='/become-seller'||S.h_show_pkg==='1');
  let pop=null;if(S.popup_on!=='0')try{const p=await popupProduct(S.popup_product||'');
    if(p){const title=t(p.title_bn||p.title_en,p.title_en);pop={id:p.id,title,alt:p.image_alt||title,href:'/product/'+pslug(p),img:String(p.image||'').split(/[\n,]+/)[0]||'/uploads/gallery-1.svg',price:S.popup_price==='0'?0:Number(p.suggested_price)||0};}}catch(e){console.error('popup',e.message);}
  const comm=[['WhatsApp চ্যানেল',S.wa_channel],['Telegram চ্যানেল',S.tg_url],['ফেসবুক পেজ',S.fb_url]].filter(x=>/^https?:\/\//i.test(x[1]||''));
  return <div className="bg-white" style={{'--pr':S.primary||PRIMARY,'--ac':S.accent||ACCENT}}>
    <header className="bg-white text-slate-800 text-sm sticky top-0 z-40 border-b border-slate-200"><div className={`${W} flex items-center gap-2 sm:gap-6 py-2.5 md:py-3`}>
      <Link href="/" aria-label={S.site_name||BRAND} className="shrink-0"><img src={S.logo||LOGO} alt={(S.site_name||BRAND)+' logo'} className="h-9 sm:h-10 w-auto max-w-[190px] object-contain object-left"/></Link>
      <nav className="hidden lg:flex items-center gap-4 xl:gap-6 flex-1 ml-2 xl:ml-4">
        <div className="relative group"><button type="button" className="flex items-center gap-1 py-2">{t('ক্যাটাগরি','Category')} <span className="text-[10px]">▾</span></button>
          <div className="absolute left-0 top-full hidden group-hover:block group-focus-within:block"><div className="bg-white text-slate-800 rounded-xl shadow-2xl border w-64 max-h-96 overflow-y-auto py-2"><Link href="/products" className="flex justify-between px-4 py-2 font-semibold hover:bg-slate-50">{t('সব প্রোডাক্ট','All products')}</Link>{cats.map(c=><Link key={c.id} href={'/products?cat='+c.slug} className="flex justify-between gap-3 px-4 py-2 hover:bg-slate-50"><span>{nm(c)}</span><span className="text-xs text-slate-400">{c.n}</span></Link>)}{!cats.length&&<p className="px-4 py-2 text-slate-400">—</p>}</div></div></div>
        {links.map(([h,l])=><Link key={h} href={h} className="whitespace-nowrap hover:text-[color:var(--ac)] transition">{l}</Link>)}</nav>
      {PHONE&&<a href={'tel:'+PHONE} className="hidden 2xl:block bg-blue-50 text-[color:var(--pr)] font-semibold rounded-full px-3 py-1 whitespace-nowrap">হটলাইন: {PHONE}</a>}<Link href="/login" className="hidden lg:block font-semibold">লগইন</Link><Link href="/register" className="ml-auto lg:ml-0 bg-[color:var(--ac)] text-white rounded-full px-3.5 sm:px-4 py-1.5 text-[13px] sm:text-sm font-semibold whitespace-nowrap shrink-0"><span className="sm:hidden">{t('রেজিস্টার','Register')}</span><span className="hidden sm:inline">বিক্রি শুরু করুন</span></Link>
      <MobileMenu cats={cats.map(c=>({id:c.id,slug:c.slug,n:c.n,label:nm(c)}))} links={links} L={{category:t('ক্যাটাগরি','Category'),all:t('সব প্রোডাক্ট','All products'),login:t('লগইন','Login'),register:t('রেজিস্টার','Register')}}/></div>
</header>
    {children}
    <footer id="foot" className="bg-[#04153f] text-blue-100/80 text-sm pt-12 pb-6"><div className={`${W} grid sm:grid-cols-2 lg:grid-cols-5 gap-8`}>
      <div><span className="inline-block bg-white rounded-xl px-4 py-2.5"><img src={S.logo||LOGO} alt={S.site_name||BRAND} className="h-10 w-auto"/></span><p className="mt-3">{S.about_short||'পণ্য না কিনেই অনলাইন ব্যবসা শুরু করার প্ল্যাটফর্ম।'}</p></div>
      <div><b className="text-white text-base">লিংক</b><div className="mt-3 space-y-3"><Link href="/products" className="block">{t('সব প্রোডাক্ট','All products')}</Link><Link href="/faq" className="block">সাধারণ জিজ্ঞাসা</Link><Link href="/contact" className="block">{t('যোগাযোগ','Contact us')}</Link>{pages.map(p=><Link key={p.slug} href={'/p/'+p.slug} className="block">{p.title}</Link>)}</div></div>
      <div className={comm.length?'':'hidden'}><b className="text-white text-base">কমিউনিটি</b><div className="mt-3 space-y-3">{comm.map(([n,u])=><a key={n} href={u} target="_blank" rel="noopener noreferrer" className="block">{n}</a>)}</div></div>
      <div><b className="text-white text-base">একাউন্ট</b><div className="mt-3 space-y-3"><Link href="/login?as=seller" className="block hover:text-white">স্টুডেন্ট / ভেন্ডর লগইন</Link><Link href="/login?as=reseller" className="block hover:text-white">রিসেলার লগইন</Link><Link href="/register" className="block hover:text-white">স্টুডেন্ট / ভেন্ডর রেজিস্টার</Link><Link href="/register?as=reseller" className="block hover:text-white">রিসেলার রেজিস্টার</Link></div></div>
      <div><b className="text-white text-base">যোগাযোগ</b><p className="mt-3 whitespace-pre-line">{S.address||CFG.address}</p>{PHONE&&<p className="mt-3">হটলাইন: <a href={'tel:'+PHONE}>{PHONE}</a></p>}{MAIL&&<p className="mt-3 break-all"><a href={'mailto:'+MAIL}>{MAIL}</a></p>}{!PHONE&&!MAIL&&<Link href="/contact" className="block mt-3">যোগাযোগ পেজ দেখুন</Link>}</div></div>
      <div className={W}><p className="border-t border-white/10 mt-10 pt-6 text-xs text-gray-400">{S.footer_text||`© ${new Date().getFullYear()} ${S.site_name||BRAND}`}</p></div></footer>
    {pop&&<Popup p={pop} delay={Math.min(600,Math.max(1,parseInt(S.popup_delay)||10))}/>}<Tracking {...ids({ga:S.ga_id,gtm:S.gtm_id,pixel:S.pixel_id})}/></div>;
}
