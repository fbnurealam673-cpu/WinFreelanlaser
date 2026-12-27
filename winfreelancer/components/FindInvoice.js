'use client';
import {useState} from 'react';import {useRouter} from 'next/navigation';
export default function FindInvoice({slug,base,color}){
  const [err,setErr]=useState(''),[busy,setBusy]=useState(false),r=useRouter(),I='border border-gray-300 rounded-lg p-3 w-full mt-1 font-normal text-base sm:text-sm';
  async function go(e){e.preventDefault();setBusy(true);setErr('');const x=await fetch('/api/public',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'find',slug,...Object.fromEntries(new FormData(e.target))})}),j=await x.json().catch(()=>({}));if(x.ok)r.push(base+j.invoice);else{setErr(j.error||'আবার চেষ্টা করুন');setBusy(false);}}
  return <form onSubmit={go} className="max-w-md mx-auto px-4 py-14 space-y-4"><h1 className="text-2xl font-bold">অর্ডার ও ইনভয়েস খুঁজুন</h1><p className="text-gray-600 text-sm">অর্ডার নম্বর ও যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন তা দিন।</p>
    <label className="block text-sm font-semibold">অর্ডার নম্বর<input name="order" required inputMode="numeric" className={I}/></label><label className="block text-sm font-semibold">মোবাইল নম্বর<input name="phone" required inputMode="tel" className={I}/></label>
    {err&&<p role="alert" className="rounded-lg bg-red-50 text-red-700 text-sm p-3">{err}</p>}<button disabled={busy} style={{background:color}} className="w-full text-white rounded-lg font-semibold py-3 disabled:opacity-60">ইনভয়েস দেখুন</button></form>;
}
