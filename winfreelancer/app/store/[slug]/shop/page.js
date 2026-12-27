import {notFound} from 'next/navigation';import Link from 'next/link';import {getStore} from '@/lib/store';import {inCat} from '@/lib/slug';import {seo} from '@/lib/seo';import StoreShell from '@/components/StoreShell';import StoreCard from '@/components/StoreCard';import AutoSelect from '@/components/AutoSelect';
export const dynamic='force-dynamic';
const PER=24,SORT=[['new','নতুন আগে'],['best','বেশি বিক্রি'],['low','কম দাম আগে'],['high','বেশি দাম আগে']];
const flat=cats=>cats.flatMap(c=>[c,...c.sub]);
export async function generateMetadata({params,searchParams:q}){const d=await getStore(params.slug);if(!d)return {};const c=flat(d.s.cats).find(x=>x.slug===q.cat);
  return seo({title:`${c?c.name:'সব প্রোডাক্ট'} | ${d.s.brand}`,description:`${d.s.brand} এর ${c?c.name:'সব প্রোডাক্ট'} দেখুন ও অর্ডার করুন।`,url:d.s.url+'/shop'+(c?'?cat='+encodeURIComponent(c.slug):''),site:d.s.brand,icon:d.s.logo||undefined,noindex:!!q.q});}
export default async function Shop({params,searchParams}){
  const d=await getStore(params.slug);if(!d)notFound();const {s,products}=d,c=s.color||'#1d4ed8',base=(s.base||'')+'/shop';
  const q=String(searchParams.q||'').trim().slice(0,80),cat=String(searchParams.cat||''),sort=SORT.some(x=>x[0]===searchParams.sort)?searchParams.sort:'new',cur=flat(s.cats).find(x=>x.slug===cat);
  let l=products.filter(p=>(!cur||inCat(p,cat))&&(!q||(p.title_en+' '+p.cat).toLowerCase().includes(q.toLowerCase())));
  if(sort==='best')l=[...l].sort((a,b)=>b.sold-a.sold);if(sort==='low')l=[...l].sort((a,b)=>a.sell_price-b.sell_price);if(sort==='high')l=[...l].sort((a,b)=>b.sell_price-a.sell_price);
  const pages=Math.max(1,Math.ceil(l.length/PER)),pg=Math.min(Math.max(parseInt(searchParams.page)||1,1),pages);
  const u=o=>{const x=new URLSearchParams(),v={q,cat:cur?cat:'',sort:sort==='new'?'':sort,...o};for(const k in v)if(v[k])x.set(k,v[k]);const t=x.toString();return base+(t?'?'+t:'');};
  const Chip=({x,on,sub})=><Link href={u({cat:x.slug,page:''})} style={on?{background:c,borderColor:c}:undefined} className={`flex justify-between gap-2 rounded-lg border px-3 py-2 text-sm whitespace-nowrap ${sub?'lg:ml-4':''} ${on?'text-white font-semibold':'bg-white hover:bg-gray-50'}`}><span>{x.name}</span>{x.n!=null&&<span className="opacity-70 text-xs self-center">{x.n}</span>}</Link>;
  return <StoreShell s={s}><div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-[230px_1fr] gap-6 items-start">
    <aside><h2 className="font-bold mb-3 hidden lg:block">ক্যাটাগরি</h2><div className="flex lg:flex-col gap-2 overflow-x-auto pb-1"><Chip x={{slug:'',name:'সব প্রোডাক্ট',n:products.length}} on={!cur}/>{s.cats.flatMap(x=>[<Chip key={x.slug} x={x} on={cat===x.slug}/>,...x.sub.map(y=><Chip key={y.slug} x={y} sub on={cat===y.slug}/>)])}</div></aside>
    <div><div className="flex flex-wrap items-end justify-between gap-3 mb-5"><div><h1 className="text-2xl font-bold">{q?`“${q}”`:cur?cur.name:'সব প্রোডাক্ট'}</h1><p className="text-sm text-gray-500">{l.length} টি প্রোডাক্ট</p></div><form action={base}>{q&&<input type="hidden" name="q" value={q}/>}{cur&&<input type="hidden" name="cat" value={cat}/>}<AutoSelect name="sort" label="সাজান" value={sort} options={SORT}/></form></div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">{l.slice((pg-1)*PER,pg*PER).map(p=><StoreCard key={p.id} s={s} p={p}/>)}</div>
      {!l.length&&<p className="text-center text-gray-500 py-16">কোনো প্রোডাক্ট পাওয়া যায়নি।</p>}
      {pages>1&&<div className="flex flex-wrap justify-center gap-2 mt-8">{Array.from({length:pages},(_,i)=>i+1).map(n=><Link key={n} href={u({page:n>1?n:''})} style={n===pg?{background:c}:undefined} className={`min-w-10 text-center rounded-lg border px-3 py-2 text-sm ${n===pg?'text-white':''}`}>{n}</Link>)}</div>}</div></div></StoreShell>;
}
