'use client';
import Link from 'next/link';import {usePathname,useSearchParams} from 'next/navigation';import {useEffect,useState} from 'react';import Icon from '@/components/Icon';
// Admin menu. [text, icon, permission, address | [[text, address, badge key]...]]  The menu groups come from the "Are You Ready" dashboard, plus the WIN Freelancer options.
const O=q=>'/admin/orders?q='+q,X=q=>'/admin/exchanges?q='+q;
export const MENU=[
  ['Dashboard','layout-dashboard',null,'/admin'],
  ['Students / Vendors','users','accounts',[['All students','/admin/vendors'],['Pending students','/admin/vendors?st=pending','v'],['Registered students','/admin/vendors?st=approved'],['Cancelled students','/admin/vendors?st=rejected']]],
  ['Resellers','store','accounts',[['All resellers','/admin/resellers'],['Pending resellers','/admin/resellers?st=pending','r'],['Approved resellers','/admin/resellers?st=approved'],['Cancelled resellers','/admin/resellers?st=rejected']]],
  ['Reseller products','upload','products','/admin/reseller-products','p'],
  ['Branches','building-2','branches','/admin/m/branches'],['Student batches','graduation-cap','branches','/admin/m/batches'],
  ['Orders','boxes','orders',[['All orders',O('all'),'all'],['New orders',O('new'),'new'],['Invoiced orders',O('invoiced'),'invoiced'],['Hold orders',O('hold'),'hold'],['Unmatch orders',O('unmatch'),'unmatch'],['Partial delivered',O('partial'),'partial'],['Complete orders',O('delivered'),'delivered'],['Cancelled orders',O('cancelled'),'cancelled'],['Returned orders',O('returned'),'returned']]],
  ['In courier','truck','orders',O('shipped'),'shipped'],
  ['Exchange orders','refresh-cw','orders',[['All exchanges',X('all')],['New',X('new'),'ex'],['Invoiced',X('invoiced')],['Hold',X('hold')],['In courier',X('courier')],['Complete',X('complete')],['Cancelled',X('cancelled')]]],
  ['Seller panel','life-buoy',null,[['Seller balances','/admin/sellers','','payments'],['Seller adjustment','/admin/adjustments','','payments'],['Support tickets','/admin/tickets','t','support']]],
  ['Payments','banknote','payments',[['Payment requests','/admin/payouts?st=pending','pay'],['Payment paid','/admin/payouts?st=paid'],['Payment settings','/admin/payment-settings']]],
  ['Purchases','package-plus','purchases',[['Add purchase','/admin/purchases/new'],['Manage purchase','/admin/purchases?q=received'],['Add purchase order','/admin/purchases/new?po=1'],['Manage purchase order','/admin/purchases?q=ordered'],['Purchase returns','/admin/purchase-returns'],['Return types','/admin/m/return_types']]],
  ['Products','package','products',[['Products','/admin/products'],['Categories & sub','/admin/categories'],['Brands','/admin/m/brands'],['Sizes','/admin/m/sizes'],['Colors','/admin/m/colors'],['Import CSV','/admin/import'],['Media library','/admin/media']]],
  ['Inventory','warehouse','inventory',[['Stock','/admin/inventory'],['Ledger','/admin/inventory?tab=ledger']]],
  ['Reports','chart-column','reports',[['Courier status','/admin/reports?tab=courier'],['Supplier products','/admin/reports?tab=supplier'],['Profit report','/admin/reports?tab=profit']]],
  ['Wholesale','shopping-cart','wholesale',[['Create wholesale','/admin/wholesale/new'],['Manage wholesale','/admin/wholesale'],['Product report','/admin/wholesale?tab=products']]],
  ['Suppliers','building','purchases','/admin/m/suppliers'],
  ['Employees','user-check','employees',[['Employee list','/admin/m/employees'],['Lead commissions','/admin/m/commissions'],['Fines / penalties','/admin/m/penalties'],['Salary sheet','/admin/salary']]],
  ['Site settings','settings','site',[['Appearance & SEO','/admin/appearance'],['Home page & FAQ','/admin/home'],['Pages (builder)','/admin/pages'],['Packages','/admin/packages']]],
  ['Reviews','message-square','reviews','/admin/reviews'],
  ['Roles & staff','shield-check','admin','/admin/roles'],['Security','lock','admin','/admin/security'],['Old panel','history','admin','/admin/legacy'],
];
export default function AdminNav({n={},perms=[],admin}){
  const p=usePathname(),sp=useSearchParams(),here=p+(sp.toString()?'?'+sp:''),ok=m=>!m||admin||perms.includes(m);
  const list=MENU.filter(m=>ok(m[2])).map(m=>Array.isArray(m[3])?[m[0],m[1],m[2],m[3].filter(x=>ok(x[3])),m[4]]:m).filter(m=>!Array.isArray(m[3])||m[3].length);
  // exact address first, then the same page, then the parent page
  const all=list.flatMap(m=>Array.isArray(m[3])?m[3].map(x=>x[1]):[m[3]]),q=sp.get('q')||sp.get('st')||sp.get('tab'),bare=h=>h.split('?')[0];
  const at=all.find(h=>h===here)||(q&&all.find(h=>bare(h)===p&&new RegExp('=('+q.replace(/\W/g,'')+')$').test(h)))||all.find(h=>h===p)||all.find(h=>bare(h)===p)||all.filter(h=>h!=='/admin'&&p.startsWith(bare(h)+'/')).sort((a,b)=>bare(b).length-bare(a).length)[0];
  const cur=list.find(m=>Array.isArray(m[3])&&m[3].some(x=>x[1]===at))?.[0],[open,setOpen]=useState(cur);
  useEffect(()=>{if(cur)setOpen(cur);document.getElementById('adm-side')?.classList.add('-translate-x-full');document.getElementById('adm-ov')?.classList.add('hidden');},[here,cur]);
  const B=({k,dim})=>k&&n[k]>0?<span className={`ml-auto text-xs font-bold rounded-full px-1.5 ${dim?'bg-white/10 text-slate-300':'bg-amber-400 text-slate-900'}`}>{n[k].toLocaleString('en-US')}</span>:null;
  const row=on=>`flex w-full items-center gap-3 rounded-lg px-3 py-2 transition-colors ${on?'bg-[#0052ff] text-white font-semibold':'text-slate-300 hover:bg-white/10 hover:text-white'}`,HOT=['v','r','p','new','pay','t','ex','hold','unmatch'];
  return <nav aria-label="Admin menu" className="px-3 pb-4 flex-1 overflow-y-auto text-[13px] space-y-0.5">{list.map(([t,ic,,h,k])=>Array.isArray(h)?<div key={t}><button type="button" aria-expanded={open===t} onClick={()=>setOpen(open===t?null:t)} className={row(false)+(cur===t?' !text-white bg-white/10':'')}><Icon n={ic}/>{t}{open!==t&&h.some(x=>HOT.includes(x[2])&&n[x[2]]>0)&&<i className="ml-auto w-2 h-2 rounded-full bg-amber-400"/>}<Icon n="chevron-down" className={`w-3.5 h-3.5 transition-transform ${open===t?'rotate-180':''} ${open!==t&&h.some(x=>HOT.includes(x[2])&&n[x[2]]>0)?'':'ml-auto'}`}/></button>
    {open===t&&<div className="ml-5 my-1 pl-2 border-l border-white/15 space-y-0.5">{h.map(([l,u,b])=><Link key={u} href={u} aria-current={at===u?'page':undefined} className={row(at===u)+' !py-1.5'}>{l}<B k={b} dim={!HOT.includes(b)}/></Link>)}</div>}</div>
    :<Link key={t} href={h} aria-current={at===h?'page':undefined} className={row(at===h)}><Icon n={ic}/>{t}<B k={k} dim={k==='shipped'}/></Link>)}</nav>;
}
