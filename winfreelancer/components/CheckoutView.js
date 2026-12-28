'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import {getCart,setCart,lines,track} from '@/lib/cart';import {taka} from '@/lib/status';import OrderInfo from './OrderInfo';
const I='border border-gray-300 rounded-lg p-3 w-full text-base sm:text-sm';
const post=async(u,b)=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'আবার চেষ্টা করুন');return j;};
export default function CheckoutView({s,products}){
  const c=s.color||'#1d4ed8',ms=s.pay.map(x=>{const [name,...r]=x.split(' ');return{name,num:r.join(' ')}});
  const [cart,setC]=useState(null),[buy,setBuy]=useState(false),[f,setF]=useState({name:'',phone:'',address:'',payer:'',trx:''}),[pm,setPm]=useState(ms[0]?.name||'COD'),[done,setDone]=useState(null),[code,setCode]=useState(''),[cp,setCp]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{const b=new URLSearchParams(location.search).get('buy');setBuy(!!b);setC(b?JSON.parse(sessionStorage.getItem('buy_'+s.slug)||'{}'):getCart(s.slug));track(s.slug,'checkout');},[s.slug]);
  const items=lines(cart,products),sub=items.reduce((a,x)=>a+x.p.sell_price*x.qty,0),total=sub-(cp?.discount||0),m=ms.find(x=>x.name===pm),mfs=/bkash|nagad/i.test(pm),set=k=>e=>setF({...f,[k]:e.target.value});
  const list=()=>items.map(x=>({product:x.p.id,qty:x.qty,variant:x.variant}));
  async function apply(){setErr('');try{setCp(await post('/api/public',{op:'coupon',slug:s.slug,code,items:list()}));}catch(e){setCp(null);setErr(e.message);}}
  async function go(e){e.preventDefault();if(busy)return;setBusy(true);setErr('');
    try{const j=await post('/api/order',{...f,pay:pm,slug:s.slug,coupon:cp?.code||'',items:list()});if(buy)sessionStorage.removeItem('buy_'+s.slug);else setCart(s.slug,{});setDone({...j,info:{to:{name:f.name,phone:f.phone,address:f.address},pay:{COD:'ক্যাশ অন ডেলিভারি',bKash:'বিকাশ',Nagad:'নগদ'}[pm]||pm,total,rows:items.map(x=>({id:x.key,title:x.p.title_en,variant:x.variant,qty:x.qty,price:x.p.sell_price}))}});window.scrollTo(0,0);}
    catch(x){setErr(x.message);}setBusy(false);}
  if(done)return <div className="max-w-xl mx-auto px-4 py-16 text-center"><div style={{background:c}} className="w-16 h-16 mx-auto rounded-full text-white text-3xl flex items-center justify-center">✓</div><h1 className="text-2xl font-bold mt-4">ধন্যবাদ! আপনার অর্ডার হয়েছে</h1><p className="mt-2 text-gray-600">অর্ডার নম্বর <b>#{done.id}</b>। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p>
    <p className="mt-5 mb-2 text-sm text-gray-600">আপনার দেওয়া তথ্য ঠিক আছে কিনা দেখে নিন:</p><OrderInfo v={done.info}/>
    <div className="flex flex-wrap justify-center gap-3 mt-6"><Link href={(s.base||'')+'/shop'} className="rounded-lg border border-gray-300 font-semibold px-6 py-3">আরও কিনুন</Link></div></div>;
  if(!cart)return <div className="min-h-[320px]"/>;
  if(!items.length)return <p className="text-center py-20 text-gray-500">অর্ডার করার মতো কোনো প্রোডাক্ট নেই। <Link href={(s.base||'')+'/shop'} style={{color:c}} className="underline">প্রোডাক্ট দেখুন</Link></p>;
  return <form onSubmit={go} className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 grid md:grid-cols-2 gap-6 md:gap-8"><div className="space-y-3"><h1 className="text-xl font-bold">আপনার তথ্য</h1>
    {[['name','আপনার নাম','name'],['phone','মোবাইল নম্বর','tel']].map(([k,l,a])=><label key={k} className="block text-sm font-semibold">{l}<input required value={f[k]} onChange={set(k)} autoComplete={a} inputMode={k==='phone'?'tel':undefined} className={I+' mt-1 font-normal'}/></label>)}<label className="block text-sm font-semibold">সম্পূর্ণ ঠিকানা<textarea required rows={3} value={f.address} onChange={set('address')} autoComplete="street-address" className={I+' mt-1 font-normal'}/></label></div>
    <div className="space-y-3"><h2 className="text-xl font-bold">আপনার অর্ডার</h2>
      {items.map(({key,p,qty,variant})=><div key={key} className="flex justify-between gap-3 text-sm"><span>{p.title_en}{variant&&` (${variant})`} × {qty}</span><b className="whitespace-nowrap">{taka(p.sell_price*qty)}</b></div>)}
      <div className="flex gap-2 pt-1"><input value={code} onChange={e=>{setCode(e.target.value);setCp(null);}} aria-label="কুপন কোড" placeholder="কুপন কোড (থাকলে)" className={I}/><button type="button" onClick={apply} style={{color:c,borderColor:c}} className="border rounded-lg px-4 font-semibold whitespace-nowrap">প্রয়োগ</button></div>
      {cp&&<p className="flex justify-between text-sm text-emerald-700"><span>কুপন {cp.code}</span><b>-{taka(cp.discount)}</b></p>}
      <p className="flex justify-between text-lg font-bold border-t pt-2"><span>মোট</span><span>{taka(total)}</span></p>
      <h3 className="font-bold pt-2">পেমেন্ট মাধ্যম</h3>
      {ms.map(x=><label key={x.name} className="flex items-center gap-2 border rounded-lg p-3 text-sm cursor-pointer"><input type="radio" name="pm" checked={pm===x.name} onChange={()=>setPm(x.name)}/><b>{/bkash/i.test(x.name)?'বিকাশ':/nagad/i.test(x.name)?'নগদ':x.name==='COD'?'ক্যাশ অন ডেলিভারি':x.name}</b></label>)}
      {mfs&&<div className="bg-gray-50 border rounded-lg p-3 text-sm space-y-2"><p>{pm} <b>Send Money</b> করুন <b style={{color:c}}>{taka(total)}</b> এই নম্বরে: <b>{m?.num}</b>, তারপর নিচে তথ্য দিন।</p><input required aria-label={`আপনার ${pm} নম্বর`} placeholder={`আপনার ${pm} নম্বর`} value={f.payer} onChange={set('payer')} className={I}/><input required aria-label="Transaction ID" placeholder="Transaction ID (TrxID)" value={f.trx} onChange={set('trx')} className={I}/></div>}
      {err&&<p role="alert" className="rounded-lg bg-red-50 text-red-700 text-sm p-3">{err}</p>}
      <button disabled={busy} style={{background:c}} className="w-full rounded-lg text-white font-bold py-3.5 disabled:opacity-60">{busy?'অপেক্ষা করুন…':'অর্ডার নিশ্চিত করুন'}</button></div></form>;
}
