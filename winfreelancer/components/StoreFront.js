'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import StoreShell from './StoreShell';import DragScroll from './DragScroll';import StoreCard from './StoreCard';import CatSlider from './CatSlider';import {waNum,homeSections,sectionItems,inCat} from '@/lib/slug';
const HH={m:'min-h-[320px] md:min-h-[420px]',l:'min-h-[400px] md:min-h-[560px]',xl:'min-h-[460px] md:min-h-[700px]'};
function Hero({s,c,hc}){
  const imgs=s.heroList||[],[i,setI]=useState(0);
  useEffect(()=>{if(imgs.length<2)return;const t=setInterval(()=>setI(x=>(x+1)%imgs.length),4000);return()=>clearInterval(t)},[imgs.length]);
  const cur=imgs[i],vid=/\.(mp4|webm)(\?|$)/i.test(cur||'');
  return <section style={{backgroundColor:c}} className={`relative text-white overflow-hidden flex items-center ${HH[hc.h]||HH.l}`}>
    {vid?<video key={cur} src={cur} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover"/>:cur&&<div key={cur} style={{backgroundImage:`url(${cur})`}} className="absolute inset-0 bg-cover bg-center"/>}
    <div style={{background:`linear-gradient(90deg,${c}cc,transparent)`}} className="absolute inset-0"/>
    <div className="relative w-full max-w-6xl mx-auto px-4 py-12"><h1 className="text-3xl sm:text-4xl md:text-6xl font-bold max-w-2xl leading-tight">{s.title||`${s.brand} এ স্বাগতম`}</h1>{s.sub&&<p className="mt-4 max-w-xl text-base md:text-lg opacity-90">{s.sub}</p>}
      <div className="flex flex-wrap gap-3 mt-6"><Link href={(s.base||'')+'/shop'} style={{color:c}} className="inline-block bg-white rounded-lg px-6 py-3 font-semibold">{hc.btn||'এখনই কিনুন'}</Link>{hc.contact&&s.phone&&<a href={`https://wa.me/${waNum(s.phone)}`} target="_blank" className="inline-block border-2 border-white rounded-lg px-6 py-3 font-semibold">যোগাযোগ করুন</a>}</div>
      {imgs.length>1&&<div className="flex gap-2 mt-6">{imgs.map((_,j)=><button key={j} onClick={()=>setI(j)} aria-label={'Slide '+(j+1)} className={`w-2.5 h-2.5 rounded-full ${j===i?'bg-white':'bg-white/40'}`}/>)}</div>}</div></section>;
}
export default function StoreFront({s,products}){
  const hm=s.home||{},hc={show:hm.hero?.show!==false,h:hm.hero?.h||'l',btn:hm.hero?.btn,contact:hm.hero?.contact!==false};
  const tk=s.ticker?.length?s.ticker:[s.footer||s.title||s.brand],row=[...tk,...tk,...tk,...tk],c=s.color||'#1d4ed8';
  // product sections: the owner adds, removes and orders them in Dashboard > Home sections
  const secs=homeSections(hm,s.cats).filter(x=>x.show!==false).map(x=>({...x,items:sectionItems(x,products)})).filter(x=>x.items.length);
  const circles=(s.cats||[]).filter(x=>x.slug!=='other').map(x=>({slug:x.slug,label:x.name,img:products.find(p=>inCat(p,x.slug)&&p.image)?.image||'/uploads/gallery-1.svg',href:(s.base||'')+'/shop?cat='+encodeURIComponent(x.slug)}));
  return <StoreShell s={s}>
    <style>{`@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    {hc.show&&<Hero s={s} c={c} hc={hc}/>}
    {hm.ticker!==false&&<div style={{background:c}} className="overflow-hidden text-white text-sm py-2"><div className="flex w-max" style={{animation:'mq 30s linear infinite'}}>{[0,1].map(h=><div key={h} className="flex gap-16 pr-16">{row.map((t,i)=><span key={i} className="whitespace-nowrap">● {t}</span>)}</div>)}</div></div>}
    {circles.length>0&&<section className="max-w-6xl mx-auto w-full px-4 py-8 md:py-10"><h2 className="text-center text-xl md:text-2xl font-bold mb-6"><span style={{borderColor:c}} className="inline-block border-b-2 pb-1">প্রোডাক্ট ক্যাটাগরি</span></h2><CatSlider items={circles}/></section>}
    {secs.map((x,i)=>{const grid=x.layout==='grid',more=(s.base||'')+'/shop'+(x.src.startsWith('cat:')?'?cat='+encodeURIComponent(x.src.slice(4)):x.src==='best'?'?sort=best':'');
      return <section id={'sec-'+x.id} key={x.id} className={`scroll-mt-4 py-8 md:py-10 ${i%2?'bg-gray-50':''}`}><div className="max-w-6xl mx-auto px-4"><div className="flex items-end justify-between gap-3 mb-5"><h2 style={{borderColor:c}} className="text-xl md:text-2xl font-bold border-b-2 pb-1">{x.title}</h2><Link href={more} style={{color:c}} className="text-sm font-semibold whitespace-nowrap">সব দেখুন</Link></div>
        {grid?<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">{x.items.map(p=><StoreCard key={p.id} s={s} p={p}/>)}</div>:<DragScroll className="flex gap-3 md:gap-4 pb-3">{x.items.map(p=><StoreCard key={p.id} s={s} p={p} className="w-[160px] sm:w-[200px] shrink-0"/>)}</DragScroll>}</div></section>;})}
    {!secs.length&&<p className="text-center py-20 text-gray-500">এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।</p>}
  </StoreShell>;
}
