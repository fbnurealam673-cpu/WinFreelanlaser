'use client';
import {useState} from 'react';
const F='w-full border border-gray-300 rounded-lg px-3 py-3.5 text-sm bg-white focus:outline-none focus:border-[#0052ff] focus:ring-2 focus:ring-[#0052ff]/20';
const Box='bg-white border border-gray-200 rounded-xl p-4 mt-6';
const BTN='w-full bg-[#0052ff] hover:bg-[#003fc7] text-white font-semibold rounded-lg py-3.5 disabled:opacity-60';
const STEPS=['আপনার তথ্য','শপের তথ্য','প্যাকেজ'],NUM=['১','২','৩'];
const list=v=>{if(Array.isArray(v))return v;try{return JSON.parse(v)||[]}catch{return []}};
const money=n=>'৳'+Number(n).toLocaleString('bn-BD');
const L=({t,children})=><label className="block mt-4"><span className="block text-sm font-semibold mb-2">{t}</span>{children}</label>;

export default function RegisterForm({districts,packages,defaultRef='',as='seller',pkgOn=false}){
  const steps=pkgOn?STEPS:STEPS.slice(0,2),last=steps.length-1;
  const [role,setRole]=useState(as),rs=role==='reseller';
  const free=packages.filter(p=>!Number(p.price)),paid=packages.filter(p=>Number(p.price)>0);
  const [step,setStep]=useState(0),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(''),[see,setSee]=useState(false);
  const [v,setV]=useState({name:'',phone:'',password:'',again:'',store:'',email:'',ref:defaultRef,district:'',package:String(packages[0]?.id||'')});
  const set=k=>e=>setV({...v,[k]:e.target.value});
  const slug=v.store.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,40);
  function check(){
    if(step===0){
      if(!v.name.trim())return 'আপনার নাম লিখুন';
      if(!/^01[3-9]\d{8}$/.test(v.phone.trim()))return '১১ সংখ্যার সঠিক মোবাইল নম্বর দিন';
      if(v.password.length<8)return 'পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে';
      if(v.password!==v.again)return 'দুইটি পাসওয়ার্ড মিলছে না';
    }
    if(step===1){
      if(slug.length<3)return 'শপের নামে অন্তত ৩টি ইংরেজি অক্ষর বা সংখ্যা দিন';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))return 'সঠিক ইমেইল দিন';
      if(!v.district)return 'ব্রাঞ্চ বেছে নিন';
    }
    return '';
  }
  async function submit(e){
    e.preventDefault();const m=check();setErr(m);if(m)return;
    if(step<last)return setStep(step+1);
    if(pkgOn&&!v.package)return setErr('একটি প্যাকেজ বেছে নিন');
    setBusy(true);
    try{
      const {again,...rest}=v,body={...rest,role};
      const r=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const j=await r.json().catch(()=>({}));
      if(r.ok)setDone(slug);else setErr(j.error||'রেজিস্ট্রেশন হয়নি, আবার চেষ্টা করুন');
    }catch{setErr('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন');}
    setBusy(false);
  }
  if(done)return <div className={Box+' text-center py-10'}><h2 className="text-xl font-semibold">রেজিস্ট্রেশন সম্পন্ন হয়েছে</h2><p className="text-sm text-gray-600 mt-2">অ্যাডমিন অনুমোদন দিলে লগইন করতে পারবেন।</p><a href={'/login?as='+role} className={BTN+' block mt-6'}>লগইন পেজে যান</a></div>;
  const eye=<button type="button" onClick={()=>setSee(!see)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0052ff]">{see?'লুকান':'দেখুন'}</button>;
  const radio=p=><input type="radio" name="package" value={p.id} checked={v.package===String(p.id)} onChange={set('package')} className="accent-[#0052ff] w-4 h-4 shrink-0"/>;
  const feats=(p,c)=>{const f=list(p.features_en).length?list(p.features_en):list(p.features_bn);return f.length?<ul className="mt-4 space-y-2 text-sm">{f.map((x,i)=>String(x).startsWith('-')?<li key={i} className="flex gap-2 text-gray-400 line-through">✕ {String(x).slice(1)}</li>:<li key={i} className="flex gap-2"><span className={c}>✓</span>{x}</li>)}</ul>:null;};
  const active=paid.find(p=>String(p.id)===v.package)||paid[0];
  return <form onSubmit={submit} noValidate>
    <ol className="flex items-start justify-center gap-3 mt-7">{steps.map((s,i)=><li key={s} className="flex items-start gap-3">
      {i>0&&<span className="w-9 h-px bg-gray-300 mt-4"/>}
      <span className="flex flex-col items-center w-20"><span className={`w-8 h-8 rounded-full border flex items-center justify-center text-sm font-semibold ${i<=step?'bg-[#0052ff] border-[#0052ff] text-white':'border-gray-300 text-gray-500 bg-white'}`}>{NUM[i]}</span><span className={`text-xs mt-1.5 ${i===step?'font-semibold':'text-gray-500'}`}>{s}</span></span></li>)}</ol>
    {step===0&&<div className={Box}><b>একাউন্টের ধরন</b><div className="grid sm:grid-cols-2 gap-3 mt-3">{[['seller','🎓','স্টুডেন্ট / ভেন্ডর','আমাদের প্রোডাক্ট নিজের ওয়েবসাইটে বিক্রি করবেন।'],['reseller','📦','রিসেলার','নিজের প্রোডাক্ট আপলোড করবেন। মূল ওয়েবসাইট ও নিজের ওয়েবসাইট দুই জায়গায় দেখাবে।']].map(([k,ic,l,d])=><label key={k} className={`block rounded-xl border-2 p-4 cursor-pointer ${role===k?'border-[#0052ff] bg-blue-50':'border-gray-200'}`}><input type="radio" name="role" checked={role===k} onChange={()=>setRole(k)} className="sr-only"/><b>{ic} {l}</b><span className="block text-xs text-gray-600 mt-1">{d}</span></label>)}</div></div>}
    {step===0&&<div className={Box}><b>আপনার তথ্য</b>
      <L t="আপনার নাম"><input value={v.name} onChange={set('name')} placeholder="পুরো নাম" autoComplete="name" className={F}/></L>
      <L t="মোবাইল নম্বর"><input value={v.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" inputMode="numeric" autoComplete="tel" className={F}/></L>
      <L t="পাসওয়ার্ড"><span className="relative block"><input type={see?'text':'password'} value={v.password} onChange={set('password')} placeholder="অন্তত ৮ অক্ষর" autoComplete="new-password" className={F+' pr-16'}/>{eye}</span></L>
      <L t="আবার পাসওয়ার্ড"><span className="relative block"><input type={see?'text':'password'} value={v.again} onChange={set('again')} placeholder="একই পাসওয়ার্ড" autoComplete="new-password" className={F+' pr-16'}/>{eye}</span></L></div>}
    {step===1&&<div className={Box}><b>শপের তথ্য</b>
      <L t="শপের নাম (ইংরেজিতে)"><input value={v.store} onChange={set('store')} placeholder="যেমন: Save71" className={F}/></L>
      {slug&&<p className="text-xs text-gray-500 mt-1">আপনার শপের আইডি: <b>{slug}</b></p>}
      <L t="ইমেইল"><input type="email" value={v.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" className={F}/></L>
      <L t="ব্রাঞ্চ"><select value={v.district} onChange={set('district')} className={F}><option value="">ব্রাঞ্চ বেছে নিন</option>{districts.map(d=><option key={d.id} value={d.id}>{d.name_bn} ({d.name_en})</option>)}</select></L>
      <L t="রেফারেল সেলার আইডি (ঐচ্ছিক)"><input value={v.ref} onChange={set('ref')} placeholder="যেমন: save71" className={F}/></L></div>}
    {pkgOn&&step===2&&<div className={`grid gap-4 mt-6 ${free.length&&paid.length?'sm:grid-cols-2':''}`}>
      {free.map(p=><label key={p.id} className={`block rounded-2xl bg-white border-2 p-6 cursor-pointer ${v.package===String(p.id)?'border-[#0052ff]':'border-gray-200'}`}><span className="flex justify-between items-center"><b>{p.name}</b>{radio(p)}</span><b className="block text-3xl mt-2">ফ্রি</b><span className="text-sm text-gray-500">সময়ের কোনো সীমা নেই</span>{feats(p,'text-[#0047d9]')}</label>)}
      {paid.length>0&&<div className="relative rounded-2xl bg-[#06226b] text-white p-6"><span className="absolute -top-3 right-5 bg-[#0052ff] text-white text-xs font-semibold rounded-full px-3 py-1">সবচেয়ে জনপ্রিয়</span><b>প্রিমিয়াম</b>
        <div className="mt-2">{paid.map(p=><label key={p.id} className="flex items-center gap-3 py-3 border-b border-white/10 cursor-pointer">{radio(p)}<span className="text-sm font-semibold flex-1">{p.name}</span><b className="text-[#93c5fd]">{money(p.price)}</b></label>)}</div>{feats(active,'text-[#93c5fd]')}</div>}
      {!packages.length&&<p className="text-sm text-gray-500">এখন কোনো প্যাকেজ চালু নেই।</p>}</div>}
    {err&&<p role="alert" className="mt-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">{err}</p>}
    <div className={Box+' !p-3 flex gap-3'}>{step>0&&<button type="button" onClick={()=>{setErr('');setStep(step-1);}} className="border border-gray-300 rounded-lg px-5 font-semibold text-sm">পিছনে</button>}
      <button disabled={busy} className={BTN}>{step<last?'পরের ধাপ: '+steps[step+1]:busy?'অপেক্ষা করুন…':rs?'রিসেলার একাউন্ট খুলুন':'আমার শপ তৈরি করুন'}</button></div>
  </form>;
}
