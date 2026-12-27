import {notFound} from 'next/navigation';import {need} from '@/lib/perm';import {query} from '@/lib/db';import {RES} from '@/lib/res';import Crud from '@/components/Crud';
export const dynamic='force-dynamic';
export default async function Page({params}){const R=Object.hasOwn(RES,params.res)?RES[params.res]:null;if(!R)notFound();await need(R.mod);
  const refs={};for(const [k,,ty,o] of R.f)if(ty==='ref')refs[k]=await query(o.sql);const rows=await query(R.sql+' ORDER BY x.'+(params.res==='sizes'?'sort_order,x.id':'id DESC')+' LIMIT 1000');
  return <Crud key={params.res} k={params.res} refs={JSON.parse(JSON.stringify(refs))} rows={JSON.parse(JSON.stringify(rows))} R={{t:R.t,one:R.one,d:R.d,icon:R.icon,approve:R.approve,cols:R.cols,f:R.f.map(([a,b,c,o])=>[a,b,c,o?{...o,sql:undefined}:{}])}}/>;}
