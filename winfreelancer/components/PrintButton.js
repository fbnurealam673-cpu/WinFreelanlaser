'use client';
export default function PrintButton({children='প্রিন্ট / PDF ডাউনলোড',className='',style}){return <button type="button" onClick={()=>window.print()} style={style} className={`rounded-lg text-white font-semibold px-5 py-2.5 text-sm ${className}`}>{children}</button>;}
