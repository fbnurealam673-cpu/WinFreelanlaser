'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import {getCart,setCart,lines} from '@/lib/cart';import {pslug} from '@/lib/slug';import {taka} from '@/lib/status';
export default function CartView({s,products}){
  const [cart,setC]=useState(null),c=s.color||'#1d4ed8';
  useEffect(()=>setC(getCart(s.slug)),[s.slug]);
  const upd=(key,d)=>{const k={...cart},n=(k[key]||0)+d;if(n>0)k[key]=Math.min(n,100);else delete k[key];setC(k);setCart(s.slug,k);};
  const items=lines(cart,products),total=items.reduce((a,x)=>a+x.p.sell_price*x.qty,0);
  return <div className="max-w-3xl mx-auto px-4 py-8 min-h-[320px]"><h1 className="text-2xl font-bold mb-4">আপনার কার্ট</h1>
    {cart&&!items.length?<p className="text-gray-500">কার্টে কোনো প্রোডাক্ট নেই। <Link href={(s.base||'')+'/shop'} style={{color:c}} className="underline">প্রোডাক্ট দেখুন</Link></p>:items.length>0&&<>
      {items.map(({key,p,qty,variant})=><div key={key} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b py-3"><img src={p.image} alt={p.image_alt||p.title_en} className="w-16 h-16 object-cover rounded-lg"/><Link href={`${s.base||''}/product/${pslug(p)}`} className="flex-1 min-w-[140px] text-sm">{p.title_en}{variant&&<span className="block text-gray-500">{variant}</span>}<b style={{color:c}} className="block">{taka(p.sell_price)}</b></Link>
        <button aria-label="কমান" onClick={()=>upd(key,-1)} className="border rounded-lg w-9 h-9">−</button><b>{qty}</b><button aria-label="বাড়ান" onClick={()=>upd(key,1)} className="border rounded-lg w-9 h-9">+</button><b className="w-20 text-right">{taka(p.sell_price*qty)}</b><button aria-label="বাদ দিন" onClick={()=>upd(key,-qty)} className="text-red-600 p-2">✕</button></div>)}
      <p className="text-right text-xl font-bold mt-4">মোট: {taka(total)}</p><Link href={(s.base||'')+'/checkout'} style={{background:c}} className="block text-center rounded-lg text-white font-bold py-3 mt-4">অর্ডার করুন</Link></>}</div>;
}
