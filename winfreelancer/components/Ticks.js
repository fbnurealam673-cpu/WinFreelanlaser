'use client';
import {useState} from 'react';
// Choose several names (sizes, colors). Saved as one comma separated value.
export default function Ticks({name,value='',options,hex={}}){const [v,setV]=useState(String(value||'').split(',').map(x=>x.trim()).filter(Boolean)),all=[...new Set([...options,...v])];
  return <div className="flex flex-wrap gap-2 mt-2"><input type="hidden" name={name} value={v.join(',')}/>{all.map(o=><button key={o} type="button" aria-pressed={v.includes(o)} onClick={()=>setV(v.includes(o)?v.filter(x=>x!==o):[...v,o])} className={`inline-flex items-center gap-1.5 border rounded-lg px-3 py-1.5 text-sm ${v.includes(o)?'border-blue-600 bg-blue-50 font-semibold':'border-slate-300 bg-white'}`}>{hex[o]&&<i className="w-3 h-3 rounded-full border" style={{background:hex[o]}}/>}{o}</button>)}{!all.length&&<span className="text-xs text-slate-500">Add them in the Products menu first.</span>}</div>;}
