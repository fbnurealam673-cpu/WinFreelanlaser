import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import {seo,mapSrc} from '@/lib/seo';import {waNum} from '@/lib/slug';import StoreShell from '@/components/StoreShell';import Icon from '@/components/Icon';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const d=await getStore(params.slug);return d?seo({title:`যোগাযোগ | ${d.s.brand}`,description:d.s.contact.sub||`${d.s.brand} এর ঠিকানা, ফোন নম্বর ও ম্যাপ।`,url:d.s.url+'/contact',site:d.s.brand,icon:d.s.logo||undefined}):{};}
// Section 1: information on the left, image on the right.  Section 2: Google map.  Edited in Dashboard > Contact page.
export default async function Contact({params}){
  const d=await getStore(params.slug);if(!d)notFound();const {s}=d,k=s.contact,c=s.color||'#1d4ed8',map=k.map_on===false?'':mapSrc(k.map||s.address);
  const rows=[['phone','ফোন',s.phone,'tel:'+s.phone],['message-circle','WhatsApp',s.phone,'https://wa.me/'+waNum(s.phone)],['mail','ইমেইল',s.email,'mailto:'+s.email],['map-pin','ঠিকানা',s.address],['clock','খোলা থাকে',k.hours]].filter(r=>r[2]);
  return <StoreShell s={s}>
    <section className="max-w-6xl mx-auto px-4 py-10 md:py-16 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
      <div><h1 className="text-3xl md:text-4xl font-bold leading-tight">{k.title||'যোগাযোগ করুন'}</h1><p className="mt-3 text-gray-600 whitespace-pre-line leading-relaxed">{k.sub||'যেকোনো প্রশ্ন বা অর্ডারের জন্য আমাদের ফোন বা মেসেজ করুন।'}</p>
        <dl className="mt-7 space-y-3">{rows.map(([ic,l,v,h])=><div key={l} className="flex gap-4 items-start border rounded-xl p-4"><span style={{color:c,background:c+'14'}} className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"><Icon n={ic} className="w-5 h-5"/></span><div className="min-w-0"><dt className="text-sm text-gray-500">{l}</dt><dd className="font-semibold break-words whitespace-pre-line">{h?<a href={h} target={h.startsWith('http')?'_blank':undefined} rel="noopener noreferrer" className="hover:underline">{v}</a>:v}</dd></div></div>)}</dl></div>
      <div>{k.image?<img src={k.image} alt={k.title||'যোগাযোগ'} className="w-full rounded-2xl object-cover max-h-[560px]"/>:<div style={{background:`linear-gradient(140deg,${c},${s.fcolor||'#0f172a'})`}} className="w-full aspect-[4/3] rounded-2xl flex items-center justify-center text-white"><Icon n="headset" className="w-24 h-24" w={1.2}/></div>}</div></section>
    {map&&<section className="border-t bg-gray-50"><div className="max-w-6xl mx-auto px-4 py-10 md:py-14"><h2 className="text-2xl font-bold mb-5">আমাদের অবস্থান</h2><iframe title="Google Map" src={map} className="block w-full h-[340px] md:h-[480px] rounded-2xl border bg-white" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div></section>}
  </StoreShell>;
}
