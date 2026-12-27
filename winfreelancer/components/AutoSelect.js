'use client';
// A select that applies itself when changed (sends its form).
export default function AutoSelect({name,label,value,options,className=''}){return <select name={name} aria-label={label} defaultValue={value} onChange={e=>e.target.form.requestSubmit()} className={`border border-gray-300 rounded-lg px-3 py-2 text-base sm:text-sm bg-white ${className}`}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>;}
