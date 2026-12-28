'use client';
import {useState} from 'react';
const F='w-full border border-gray-300 rounded-lg px-3 py-3.5 text-sm bg-white focus:outline-none focus:border-[#0052ff] focus:ring-2 focus:ring-[#0052ff]/20';
// Student / Vendor and Reseller tabs. The admin login has no tab: open /admin
const AS=[['seller','🎓','স্টুডেন্ট / ভেন্ডর','নিজের ওয়েবসাইটে প্রোডাক্ট বিক্রি করুন'],['reseller','📦','রিসেলার','নিজের প্রোডাক্ট আপলোড করুন ও বিক্রি করুন'],['admin','⚙','অ্যাডমিন','পুরো ওয়েবসাইট নিয়ন্ত্রণ করুন']];
export default function LoginForm({as='seller'}){
  const [who,setWho]=useState(as);
  const [see,setSee]=useState(false),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();setErr('');setBusy(true);
    try{
      const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
      const j=await r.json().catch(()=>({}));
      if(r.ok){location.href=j.go||'/dashboard';return;}
      setErr(j.error||'লগইন হয়নি, আবার চেষ্টা করুন');
    }catch{setErr('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন');}
    setBusy(false);
  }
  const cur=AS.find(a=>a[0]===who);
  return <form onSubmit={submit}>
    {as!=='admin'&&<div role="tablist" className="grid grid-cols-2 gap-2 bg-white border border-gray-200 rounded-xl p-2 mt-7">{AS.slice(0,2).map(([k,ic,l])=><button key={k} type="button" role="tab" aria-selected={who===k} onClick={()=>{setWho(k);setErr('');}} className={`rounded-lg px-1 py-2.5 text-sm font-semibold transition ${who===k?'bg-[#0052ff] text-white shadow':'text-gray-600 hover:bg-gray-100'}`}><span className="block text-lg leading-6">{ic}</span>{l}</button>)}</div>}
    <p className="text-center text-sm text-gray-600 mt-3">{cur[3]}</p><input type="hidden" name="as" value={who}/>
    <div className="bg-white border border-gray-200 rounded-xl p-4 mt-4">
      <label className="block"><span className="block text-sm font-semibold mb-2">মোবাইল নম্বর বা ইমেইল</span><input name="id" required autoComplete="username" placeholder="01XXXXXXXXX" className={F}/></label>
      <label className="block mt-4"><span className="block text-sm font-semibold mb-2">পাসওয়ার্ড</span><span className="relative block"><input name="password" type={see?'text':'password'} required autoComplete="current-password" placeholder="আপনার পাসওয়ার্ড" className={F+' pr-16'}/><button type="button" onClick={()=>setSee(!see)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0052ff]">{see?'লুকান':'দেখুন'}</button></span></label></div>
    {err&&<p role="alert" className="mt-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">{err}</p>}
    <div className="bg-white border border-gray-200 rounded-xl p-3 mt-6"><button disabled={busy} className="w-full bg-[#0052ff] hover:bg-[#003fc7] text-white font-semibold rounded-lg py-3.5 disabled:opacity-60">{busy?'অপেক্ষা করুন…':cur[2]+' লগইন'}</button></div>
  </form>;
}
