'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
// Mobile hamburger + slide-down menu for the main website header (shown below the md breakpoint)
export default function MobileMenu({cats=[],links=[],L}){
  const [open,setOpen]=useState(false),[cat,setCat]=useState(false);
  useEffect(()=>{document.body.style.overflow=open?'hidden':'';return()=>{document.body.style.overflow='';};},[open]);
  useEffect(()=>{const k=e=>e.key==='Escape'&&setOpen(false);window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);},[]);
  const close=()=>setOpen(false);
  return <>
    <button type="button" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)} className="lg:hidden w-10 h-10 -mr-1 flex items-center justify-center rounded-lg hover:bg-slate-100 transition shrink-0">
      <span className="relative block w-5 h-4">
        <i className={`absolute left-0 w-5 h-0.5 bg-slate-800 rounded transition-all duration-200 ${open?'top-[7px] rotate-45':'top-0'}`}/>
        <i className={`absolute left-0 top-[7px] w-5 h-0.5 bg-slate-800 rounded transition-all duration-200 ${open?'opacity-0':''}`}/>
        <i className={`absolute left-0 w-5 h-0.5 bg-slate-800 rounded transition-all duration-200 ${open?'top-[7px] -rotate-45':'top-[14px]'}`}/>
      </span>
    </button>
    {open&&<div className="lg:hidden fixed inset-0 top-[57px] bg-black/50 z-30" onClick={close}/>}
    <div className={`lg:hidden absolute left-0 right-0 top-full z-40 bg-white text-slate-800 border-t border-slate-200 shadow-2xl overflow-y-auto transition-all duration-300 ease-out ${open?'max-h-[calc(100vh-57px)] opacity-100':'max-h-0 opacity-0 pointer-events-none'}`}>
      <div className="px-4 py-3">
        <button type="button" onClick={()=>setCat(!cat)} className="w-full flex items-center justify-between py-3 font-semibold border-b border-slate-200">
          <span>{L.category}</span><span className={`text-xs transition-transform ${cat?'rotate-180':''}`}>▾</span>
        </button>
        {cat&&<div className="py-2 pl-3 grid gap-1 border-b border-slate-200">
          <Link href="/products" onClick={close} className="py-2 text-slate-700">{L.all}</Link>
          {cats.map(c=><Link key={c.id} href={'/products?cat='+c.slug} onClick={close} className="py-2 flex justify-between text-slate-600"><span>{c.label}</span><span className="text-xs text-slate-400">{c.n}</span></Link>)}
        </div>}
        {links.map(([h,l])=><Link key={h} href={h} onClick={close} className="block py-3 border-b border-slate-200 font-medium">{l}</Link>)}
        <div className="grid grid-cols-2 gap-3 py-4">
          <Link href="/login" onClick={close} className="text-center rounded-full border border-slate-300 py-2.5 font-semibold">{L.login}</Link>
          <Link href="/register" onClick={close} className="text-center rounded-full bg-[color:var(--ac)] text-white py-2.5 font-semibold">{L.register}</Link>
        </div>
      </div>
    </div>
  </>;
}
