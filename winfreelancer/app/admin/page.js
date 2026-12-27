import Link from 'next/link';import {query} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {staff,can} from '@/lib/perm';import {wallets} from '@/lib/wallet';import {SOLD,OPEN,taka,tone,label} from '@/lib/status';import {Stat,Stats,Panel,Bars,Title} from '@/components/Kit';import Icon from '@/components/Icon';import {ROLE_NAME} from '@/lib/roles';import DashboardLive from '@/components/DashboardLive';
export const dynamic='force-dynamic';
export const maxDuration=60; // Vercel: allow more than the old 10 seconds
const pc=(a,b)=>b>0?Math.min(100,Math.round(a*100/b)):0;
// ---- Rules used by the live dashboard (change the numbers here if you want) ----
const NEW_DAYS=30;      // product added in the last 30 days = "New", older = "Old"
const VIRAL_UNITS=5;    // sold this many units in the last 7 days = "Viral"
const WIN_UNITS=3;      // sold this many units in total = "Winning"
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const p2=x=>String(x).padStart(2,'0');
async function liveData(){
  const OK='o.status IN '+OPEN;
  const C1=(t,w='')=>`(SELECT COUNT(*) FROM ${t}${w?' WHERE '+w:''})`;
  const DP=st=>`(SELECT COUNT(DISTINCT oi.product_id) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${st})`;
  const q1=query(`SELECT ${C1('stores')} vT, ${C1('stores',"approval_status='approved'")} vA, ${C1('stores',"approval_status='pending'")} vP,
    ${C1('products')} pT, ${C1('products','is_active=1')} pA, ${C1('products','is_active=1 AND in_stock=1')} pS, ${C1('products','is_active=1 AND in_stock=0')} pO,
    ${C1('products',`is_active=1 AND created_at>=DATE_SUB(NOW(),INTERVAL ${NEW_DAYS} DAY)`)} pNew,
    ${DP(OK)} sold, ${DP("o.status='pending'")} pend,
    (SELECT COUNT(*) FROM (SELECT oi.product_id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${OK} AND o.created_at>=DATE_SUB(NOW(),INTERVAL 7 DAY) GROUP BY oi.product_id HAVING SUM(oi.qty)>=${VIRAL_UNITS}) x) viral,
    ${C1('orders')} totalN, ${C1('orders',`status IN ${SOLD}`)} doneN,
    (SELECT COALESCE(SUM((oi.sell_price-oi.wholesale_price)*oi.qty),0) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status IN ${SOLD}) profit`);
  const q2=query(`SELECT p.id,p.title_en n,p.created_at,SUM(oi.qty) q,SUM(CASE WHEN o.created_at>=DATE_SUB(NOW(),INTERVAL 7 DAY) THEN oi.qty ELSE 0 END) q7 FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE ${OK} AND p.is_active=1 GROUP BY p.id,p.title_en,p.created_at HAVING SUM(oi.qty)>=${WIN_UNITS} ORDER BY q DESC`);
  // 7-day orders
  const q3=query("SELECT DATE_FORMAT(created_at,'%m-%d') d,COUNT(*) c,SUM(status IN ('cancelled','returned')) x FROM orders WHERE created_at>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) GROUP BY d");
  // timeline: products sold (%) and vendors added, per day (10 days) and per month (6 months)
  const tl=async(fmt,from,len,key,lab)=>{
    const [sr,vr]=await Promise.all([query(`SELECT DATE_FORMAT(o.created_at,'${fmt}') k,COUNT(DISTINCT oi.product_id) c FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${OK} AND o.created_at>=${from} GROUP BY k`),
      query(`SELECT DATE_FORMAT(created_at,'${fmt}') k,COUNT(*) c FROM stores WHERE created_at>=${from} GROUP BY k`)]);
    const pA=Number((await q1)[0].pA);
    const sm=Object.fromEntries(sr.map(r=>[r.k,Number(r.c)])),vm=Object.fromEntries(vr.map(r=>[r.k,Number(r.c)])),out=[];
    for(let i=len-1;i>=0;i--){const t=new Date();if(key==='d')t.setDate(t.getDate()-i);else{t.setDate(1);t.setMonth(t.getMonth()-i);}
      const k=key==='d'?p2(t.getMonth()+1)+'-'+p2(t.getDate()):t.getFullYear()+'-'+p2(t.getMonth()+1);
      out.push({l:lab(t),sold:pc(sm[k]||0,pA),v:vm[k]||0});}
    return out;};
  const [[r1],wins,rows,daily,monthly]=await Promise.all([q1,q2,q3,
    tl('%m-%d','DATE_SUB(CURDATE(),INTERVAL 9 DAY)',10,'d',t=>p2(t.getDate())),
    tl('%Y-%m',"DATE_SUB(DATE_FORMAT(CURDATE(),'%Y-%m-01'),INTERVAL 5 MONTH)",6,'m',t=>MON[t.getMonth()])]);
  const {vT,vA,vP,pT,pA,pS,pO,pNew,sold,pend,viral,totalN:tO,doneN:dO,profit}=Object.fromEntries(Object.entries(r1).map(([k,x])=>[k,Number(x)]));
  const m=Object.fromEntries(rows.map(r=>[r.d,r])),days=[];
  for(let i=6;i>=0;i--){const t=new Date();t.setDate(t.getDate()-i);const l=p2(t.getMonth()+1)+'-'+p2(t.getDate());days.push({l,c:Number(m[l]?.c||0),x:Number(m[l]?.x||0)});}
  const age=d=>(Date.now()-new Date(d).getTime())/86400000;
  return {counts:{vA,vP,pA,tO,profit},v:{val:vA,total:vT,pct:pc(vA,vT)},p:{val:pA,total:pT,pct:pc(pA,pT)},s:{val:pS,total:pA,pct:pc(pS,pA)},o:{val:pO,total:pA,pct:pc(pO,pA)},sold:{val:sold,total:pA,pct:pc(sold,pA)},pend:{val:pend,total:pA,pct:pc(pend,pA)},win:{val:wins.length,total:pA,pct:pc(wins.length,pA)},
    nw:{val:pNew,total:pA,pct:pc(pNew,pA)},old:{val:Math.max(0,pA-pNew),total:pA,pct:pc(Math.max(0,pA-pNew),pA)},vir:{val:viral,total:pA,pct:pc(viral,pA)},
    top:wins.slice(0,8).map(w=>({n:w.n,q:Number(w.q),q7:Number(w.q7),tag:Number(w.q7)>=VIRAL_UNITS?'viral':(age(w.created_at)<=NEW_DAYS?'new':'old')})),
    rules:{newDays:NEW_DAYS,viral:VIRAL_UNITS,win:WIN_UNITS},daily,monthly,
    ring:pc(dO,tO),totalOrders:tO,delivered:dO,profit,orders:days,weekOrders:days.reduce((a,b)=>a+b.c,0),weekBad:days.reduce((a,b)=>a+b.x,0)};
}
// Cards and chart that were on the "Are You Ready" dashboard, with real numbers
async function money(){const [[g],days,w,[a]]=await Promise.all([
  query("SELECT COALESCE(SUM(total),0) t,COUNT(*) n FROM orders WHERE status NOT IN ('cancelled','returned')"),
  query("SELECT DATE_FORMAT(created_at,'%Y-%m-%d') d,SUM(total) t FROM orders WHERE status NOT IN ('cancelled','returned') AND created_at>DATE_SUB(CURDATE(),INTERVAL 30 DAY) GROUP BY d"),wallets(),
  query(`SELECT COALESCE(SUM(oi.wholesale_price*oi.qty),0) n FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE p.owner_store_id IS NULL AND o.status IN ${SOLD}`)]);
  const m=Object.fromEntries(days.map(x=>[x.d,Number(x.t)])),data=[];for(let i=29;i>=0;i--){const t=new Date();t.setDate(t.getDate()-i);data.push({l:p2(t.getDate())+' '+MON[t.getMonth()],v:m[t.getFullYear()+'-'+p2(t.getMonth()+1)+'-'+p2(t.getDate())]||0});}
  return {gmv:Number(g.t),n:Number(g.n),own:Number(a.n),owe:Object.values(w).reduce((x,y)=>x+Math.max(0,y.balance),0),data};}
export default async function Dash({searchParams}){
  const me=await staff();await ensureCols();const no=searchParams?.no&&<p className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-sm font-semibold">Your role does not include that page.</p>;
  if(!can(me,'reports'))return <div className="space-y-4">{no}<Title icon="layout-dashboard" t={`Welcome, ${me?.name||''}`} d="Choose a part from the menu to start working."/></div>;
  const G=await money(),wait=(await query("SELECT (SELECT COUNT(*) FROM orders WHERE status IN ('pending','confirmed')) a,(SELECT COUNT(*) FROM payout_requests WHERE status='pending') b,(SELECT COUNT(*) FROM tickets WHERE status='open') c,(SELECT COUNT(*) FROM products WHERE stock_qty IS NOT NULL AND stock_qty<=5 AND is_active=1) d,(SELECT COUNT(*) FROM orders WHERE status='unmatch') e"))[0],
    todo=[['a','orders','new orders','/admin/orders?q=new'],['e','orders','unmatch orders','/admin/orders?q=unmatch'],['b','payments','payment requests','/admin/payouts'],['c','support','support messages','/admin/tickets'],['d','inventory','products with low stock','/admin/inventory']].filter(x=>Number(wait[x[0]])>0&&can(me,x[1]));
  const [live,os,pv,[rc]]=await Promise.all([liveData(),
    query('SELECT o.*,s.slug FROM orders o JOIN stores s ON s.id=o.store_id ORDER BY o.id DESC LIMIT 8'),
    query("SELECT s.id,s.store_name,s.slug,u.name,u.phone,u.role FROM stores s JOIN users u ON u.id=s.owner_id WHERE s.approval_status='pending' ORDER BY s.id DESC LIMIT 6"),
    query("SELECT (SELECT COUNT(*) FROM users WHERE role='seller' AND status='active') st,(SELECT COUNT(*) FROM users WHERE role='reseller' AND status='active') rs,(SELECT COUNT(*) FROM products WHERE review_status='pending' AND owner_store_id IS NOT NULL) wait")]);
  const c=live.counts,v=[c.vA,c.vP,c.pA,c.tO,c.profit];
  const C=[['Students / Vendors',Number(rc.st),'🎓','from-blue-500 to-blue-700'],['Resellers',Number(rc.rs),'🏪','from-[#0052ff] to-[#06226b]'],['Products to approve',Number(rc.wait),'📤','from-rose-400 to-rose-600'],['Pending accounts',v[1],'⏳','from-amber-400 to-orange-500'],['Products',v[2],'📦','from-violet-500 to-purple-700'],['Orders',v[3],'🧾','from-sky-500 to-cyan-600'],['Shop profit','৳'+v[4].toLocaleString('en-US'),'💰','from-emerald-500 to-teal-600']];
  return <div className="space-y-5">{no}<Title icon="layout-dashboard" t={`Welcome back, ${me.name}`} d="Here is what is happening on your platform today."/>
    {todo.length>0&&<div className="rounded-xl bg-[#EEF5FE] border border-[#CFE1FB] p-4 flex flex-wrap items-center gap-3"><b className="text-[#0F294D] flex items-center gap-2"><Icon n="bell"/>Needs your work</b>{todo.map(([k,,t,h])=><Link key={k} href={h} className="rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-blue-800 text-sm font-semibold px-3 py-1.5">{Number(wait[k])} {t}</Link>)}</div>}
    <Stats><Stat icon="chart-column" l="Total order value" v={taka(G.gmv)} d={G.n+' orders, cancelled ones left out'}/><Stat icon="coins" l="Wholesale income" v={taka(G.own)} d="Your own products in completed orders" c="green"/><Stat icon="store" l="Active shops" v={live.counts.vA} d={live.v.total+' shops registered'} c="purple"/><Stat icon="wallet" l="You owe to sellers" v={taka(G.owe)} d="Wallet money not paid out yet" c="amber"/></Stats>
    <Panel t="Order value, last 30 days"><Bars data={G.data} money/></Panel>
    <DashboardLive d={live}/>
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">{C.map(([a,b,i,g])=><div key={a} className={`bg-gradient-to-br ${g} text-white rounded-xl p-3 sm:p-4 shadow-md`}><div className="text-xl sm:text-2xl">{i}</div><b className="text-lg sm:text-xl block mt-2">{b}</b><span className="text-xs sm:text-sm opacity-90">{a}</span></div>)}</div>
    <div className="flex flex-wrap gap-3">{[['/admin/products','＋ Add product'],['/admin/reseller-products','📤 Reseller products'],['/admin/import','📥 Import CSV'],['/admin/media','🖼 Media'],['/admin/home','🏡 Edit home page']].map(([h,t])=><Link key={h} href={h} className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm hover:border-blue-400 hover:text-blue-600 transition">{t}</Link>)}</div>
    <div className="grid xl:grid-cols-3 gap-6"><div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div className="px-5 py-4 font-bold">Latest orders</div><table><thead><tr><th>Order</th><th>Vendor</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{os.map(o=><tr key={o.id}><td className="font-semibold">#{o.id}</td><td>{o.slug}</td><td>{o.customer_name}</td><td className="font-semibold">৳{o.total}</td><td><span className={`text-xs rounded-full px-2.5 py-1 font-semibold ${tone(o.status)}`}>{label(o.status)}</span></td></tr>)}</tbody></table>{!os.length&&<p className="p-5 text-sm text-slate-500">No orders yet.</p>}</div>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm"><div className="px-5 py-4 font-bold flex justify-between">Pending accounts</div><div className="px-5 pb-5 space-y-3">{pv.map(x=><Link key={x.id} href={x.role==='reseller'?'/admin/resellers':'/admin/vendors'} className="flex items-center gap-3 text-sm"><span className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">{x.store_name[0]}</span><div className="min-w-0"><b className="block truncate">{x.store_name}</b><span className="text-slate-500">{ROLE_NAME[x.role]} · {x.phone}</span></div></Link>)}{!pv.length&&<p className="text-sm text-slate-500">No pending accounts 🎉</p>}</div></div></div></div>;
}
