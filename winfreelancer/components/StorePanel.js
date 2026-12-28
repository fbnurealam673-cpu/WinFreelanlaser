import Link from 'next/link';
import {redirect} from 'next/navigation';
import {query} from '@/lib/db';
import {getSession} from '@/lib/auth';
import {ensureCols} from '@/lib/ensure';import {storeUrl} from '@/lib/site';import {PANEL} from '@/lib/roles';import {ICON} from '@/lib/config';import MyProducts from '@/components/MyProducts';import ShopCategories from '@/components/ShopCategories';import SupplyOrders from '@/components/SupplyOrders';
import Form from '@/components/Form';
import ImageField from '@/components/ImageField';
import MediaLibrary from '@/components/MediaLibrary';
import {I,B} from '@/lib/ui';
import Icon from '@/components/Icon';import {OpForm} from '@/components/Act';import {Hero,Sections,ContactPage,Wallet,Customers,Coupons,Reviews,Analytics,Support} from '@/components/SellerTabs';import {SHOP_FLOW,label,tone,invNo} from '@/lib/status';import {getSettings} from '@/lib/settings';import {wallet} from '@/lib/wallet';
// One dashboard used by two roles. Student / Vendor sees it at /dashboard, Reseller at /reseller (with product upload + supply orders).

// [key, menu text, icon, group]
const BASE_TABS=[['overview','Overview','layout-dashboard','Overview'],['analytics','Analytics','chart-column'],
  ['orders','Orders & invoices','shopping-cart','Store'],['products','Products','package'],
  ['categories','Categories','boxes'],
  ['hero','Hero section','image','My website'],['home','Home sections','layout-list'],['contact','Contact page','map-pin'],['design','Store design','palette'],['pages','Extra pages','file-text'],['social','Social links','globe'],['media','Media','image'],['domain','Domain & SEO','search'],
  ['customers','Customers','users','Growth'],['coupons','Coupons','ticket-percent'],['reviews','Reviews','star'],
  ['wallet','Wallet & payouts','wallet','Money'],['payment','Payment methods','credit-card'],['support','Support','life-buoy','Help']];
const RESELLER_TABS=BASE_TABS.flatMap(t=>t[0]==='orders'?[['uploads','My uploaded products','upload','Store'],['supply','Supply orders','truck'],['orders','My website orders','shopping-cart']]:t[0]==='products'?[['products','Products on my website','package']]:[t]);
const list=v=>String(v||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
const taka=n=>'৳'+Number(n||0).toLocaleString('en-US');
const when=d=>{const x=new Date(d);return x.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+' · '+x.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});};

const Card=({t,d,children,className=''})=><section className={`bg-white border border-slate-200 rounded-2xl shadow-sm p-6 ${className}`}>{t&&<h2 className="font-bold text-lg text-slate-800">{t}</h2>}{d&&<p className="text-sm text-slate-500 mt-0.5">{d}</p>}<div className={t?'mt-5':''}>{children}</div></section>;
const Field=({l,children,w='',hint})=><label className={`block text-sm font-semibold text-slate-700 ${w}`}><span className="block mb-1.5">{l}</span>{children}{hint&&<span className="block text-xs font-normal text-slate-400 mt-1">{hint}</span>}</label>;
const Head=({t,d})=><div className="mb-6"><h1 className="text-2xl md:text-3xl font-bold text-slate-900">{t}</h1>{d&&<p className="text-slate-500 mt-1">{d}</p>}</div>;
const Hidden=({op,id,name='id'})=><><input type="hidden" name="op" value={op}/>{id!=null&&<input type="hidden" name={name} value={id}/>}</>;
const Badge=({s})=><span className={`text-xs font-bold rounded-full px-3 py-1 ${tone(s)}`}>{label(s)}</span>;

function Orders({os,items,limit,panel,full}){
  const rows=limit?os.slice(0,limit):os;
  if(!rows.length)return <Card><div className="text-center py-10"><p className="font-semibold mt-2">No orders yet</p><p className="text-sm text-slate-500">When a customer orders from your website, it will appear here.</p></div></Card>;
  return <div className="space-y-4">{rows.map(o=>{const its=items.filter(i=>i.order_id===o.id),qty=its.reduce((a,i)=>a+i.qty,0),mfs=/bkash|nagad/i.test(o.payment_method||'');
    return <div key={o.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 bg-slate-50 border-b border-slate-200"><b className="text-lg">Order #{o.id}</b><span className="text-xs text-slate-500">{when(o.created_at)}</span><span className="ml-auto flex items-center gap-2"><Badge s={o.status}/><a href={panel+'/invoice/'+o.id} target="_blank" className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:border-blue-500 rounded-lg px-3 py-1.5 text-sm font-semibold"><Icon n="file-text"/>Invoice {invNo(o.id)}</a></span></div>
      <div className="grid lg:grid-cols-3 gap-6 p-5">
        <div className="lg:col-span-1"><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Ordered products ({qty} pcs)</p>
          <div className="space-y-3">{its.map(i=><div key={i.id} className="flex items-center gap-3"><img src={list(i.image)[0]||''} alt="" className="w-14 h-14 rounded-xl object-cover bg-slate-100 border"/><div className="min-w-0 flex-1"><p className="font-semibold text-sm truncate">{i.title}</p>{i.variant&&<p className="text-xs text-slate-600">{i.variant}</p>}<p className="text-xs text-slate-500">{taka(i.sell_price)} each</p></div><div className="text-right"><span className="inline-block bg-blue-600 text-white text-xs font-bold rounded-lg px-2 py-1">Qty {i.qty}</span><p className="text-sm font-bold mt-1">{taka(i.sell_price*i.qty)}</p></div></div>)}</div>
          {o.discount>0&&<p className="flex justify-between text-sm border-t mt-3 pt-3"><span>Coupon {o.coupon_code}</span><span>-{taka(o.discount)}</span></p>}<p className="flex justify-between border-t mt-3 pt-3 font-bold"><span>Total</span><span className="text-blue-700 text-lg">{taka(o.total)}</span></p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Customer</p><p className="font-semibold">{o.customer_name}</p><a href={'tel:'+o.customer_phone} className="text-blue-600 text-sm block mt-0.5">📞 {o.customer_phone}</a><p className="text-sm text-slate-600 mt-2">📍 {o.customer_address}</p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Payment</p><p className="font-semibold">{o.payment_method}</p>{mfs&&<div className="text-sm text-slate-600 mt-1 space-y-0.5"><p>TrxID: <b className="text-slate-800">{o.payment_trx||'—'}</b></p><p>Sender: <b className="text-slate-800">{o.payer_number||'—'}</b></p></div>}
          {(o.courier_name||o.tracking_no)&&<p className="text-sm text-slate-600 mt-2">Courier: <b>{o.courier_name}</b> {o.tracking_no}</p>}{o.status_note&&<p className="text-sm text-slate-600 mt-1">Note: {o.status_note}</p>}
          {(SHOP_FLOW(full)[o.status]||[]).length>0?<OpForm api="seller" op="status" data={{id:o.id}} className="flex gap-2 mt-4"><select name="status" aria-label="Change status" className="flex-1 border border-slate-300 rounded-lg p-2 text-sm bg-white">{SHOP_FLOW(full)[o.status].map(v=><option key={v} value={v}>{label(v)}</option>)}</select><button className={B}>Update</button></OpForm>:<p className="text-xs text-slate-500 mt-4">{['invoiced','shipped','unmatch'].includes(o.status)?'The office is handling this order.':''}</p>}</div>
      </div></div>;})}</div>;
}

export default async function StorePanel({searchParams,role}){
  await ensureCols();
  const me=await getSession();if(me?.role!==role)redirect(me?PANEL[me.role]:'/login?as='+role);
  const reseller=role==='reseller',base=PANEL[role],TABS=reseller?RESELLER_TABS:BASE_TABS;
  const tab=TABS.some(t=>t[0]===searchParams?.tab)?searchParams.tab:'overview';
  const [s]=await query('SELECT * FROM stores WHERE owner_id=?',[me.id]);
  const S=await getSettings(),full=S.shop_complete==='1',bal=(await wallet(s.id)).available,url=storeUrl(s),c=s.primary_color||'#0047d9';
  const os=await query('SELECT * FROM orders WHERE store_id=? ORDER BY id DESC LIMIT 100',[s.id]);
  const items=os.length?await query('SELECT oi.*,COALESCE(sp.title,p.title_en) title,COALESCE(sp.image,p.image) image FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id LEFT JOIN store_products sp ON sp.product_id=p.id AND sp.store_id=o.store_id WHERE o.store_id=? AND oi.order_id IN (SELECT id FROM (SELECT id FROM orders WHERE store_id=? ORDER BY id DESC LIMIT 100) x)',[s.id,s.id]):[];
  const ps=tab==='products'?await query('SELECT p.*,ow.store_name owner,sp.sell_price,sp.title t,sp.image i,sp.description d,sp.meta_title mt,sp.meta_description md,sp.image_alt ia FROM products p LEFT JOIN store_products sp ON sp.product_id=p.id AND sp.store_id=? LEFT JOIN stores ow ON ow.id=p.owner_store_id WHERE p.is_active=1 ORDER BY (sp.sell_price IS NULL),p.id DESC',[s.id]):[];
  const sitemap=url+'/sitemap.xml',pgs=tab==='pages'?await query('SELECT * FROM store_pages WHERE store_id=? ORDER BY id',[s.id]):[];
  const mineUp=reseller?await query("SELECT p.*,(SELECT COALESCE(SUM(oi.qty),0) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE oi.product_id=p.id AND o.status IN ('delivered','partial')) sold FROM products p WHERE p.owner_store_id=? AND p.review_status<>'deleted' ORDER BY p.id DESC",[s.id]):[];
  const supply=reseller?await query("SELECT oi.id,oi.order_id,oi.qty,oi.wholesale_price,oi.store_own,oi.title,oi.image,oi.created_at,oi.status,oi.store_name,oi.customer_name,oi.customer_phone,oi.customer_address FROM (SELECT oi.id,oi.order_id,oi.qty,oi.wholesale_price,(o.store_id=p.owner_store_id) store_own,p.title_en title,p.image,o.created_at,o.status,st.store_name,o.customer_name,o.customer_phone,o.customer_address FROM order_items oi JOIN products p ON p.id=oi.product_id JOIN orders o ON o.id=oi.order_id JOIN stores st ON st.id=o.store_id WHERE p.owner_store_id=?) oi WHERE oi.store_own=0 ORDER BY oi.id DESC LIMIT 200",[s.id]):[];
  const supplyEarn=reseller?Number((await query("SELECT COALESCE(SUM(oi.wholesale_price*oi.qty),0) n FROM order_items oi JOIN products p ON p.id=oi.product_id JOIN orders o ON o.id=oi.order_id WHERE p.owner_store_id=? AND o.store_id<>p.owner_store_id AND o.status IN ('delivered','partial')",[s.id]))[0].n):0;
  const allCats=reseller&&tab==='uploads'?await query('SELECT id,name_en,name_bn FROM categories WHERE store_id IS NULL OR store_id=? ORDER BY name_en',[s.id]):[];
  const waiting=mineUp.filter(p=>p.review_status==='pending').length,live=mineUp.filter(p=>p.review_status==='approved'&&p.is_active).length;
  const [{n:mine}]=await query('SELECT COUNT(*) n FROM store_products WHERE store_id=? AND is_active=1',[s.id]);
  const rev=os.filter(o=>['delivered','partial'].includes(o.status)).reduce((a,o)=>a+Number(o.total),0),pending=os.filter(o=>o.status==='pending').length;
  const pay=(()=>{let v=s.payment_methods;if(typeof v==='string')try{v=JSON.parse(v)}catch{}return Array.isArray(v)&&v.length?v:['COD']})(),find=r=>pay.find(x=>r.test(x)),numOf=x=>x?x.split(' ').slice(1).join(' '):'';
  const bk=find(/^bkash/i),ng=find(/^nagad/i);

  return <div className="adm min-h-screen bg-slate-100 text-slate-800 lg:flex">
    <aside className="lg:w-64 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen shrink-0 bg-gradient-to-b from-[#06226b] via-[#06226b] to-[#031244] text-slate-300 flex flex-col">
      <div className="p-5 flex items-center gap-3">{s.logo_url?<img src={s.logo_url} alt="" className="w-11 h-11 rounded-xl object-cover"/>:<span style={{background:c}} className="w-11 h-11 rounded-xl text-white font-bold text-xl flex items-center justify-center">{(s.store_name||'S')[0]}</span>}<div className="min-w-0"><b className="block text-white truncate">{s.store_name}</b><span className="text-xs text-slate-400">{reseller?'Reseller dashboard':'Student / Vendor dashboard'}</span></div></div>
      <nav className="px-3 pb-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto text-sm lg:flex-1 lg:min-h-0">{TABS.map(([k,t,i,g])=><div key={k} className="contents">{g&&<p className="hidden lg:block px-3 pt-3 pb-1 text-xs font-semibold text-slate-400">{g}</p>}<Link href={base+'?tab='+k} aria-current={k===tab?'page':undefined} className={`flex items-center gap-3 px-3 py-2 rounded-lg whitespace-nowrap transition-colors shrink-0 ${k===tab?'bg-[#0052ff] text-white font-semibold':'hover:bg-white/10 hover:text-white'}`}><Icon n={i}/>{t}{(k==='orders'?pending:k==='uploads'?waiting:0)>0&&<span className="ml-auto bg-amber-400 text-slate-900 text-xs font-bold rounded-full px-2">{k==='orders'?pending:waiting}</span>}</Link></div>)}</nav>
      <div className="hidden lg:flex items-center gap-2 px-5 pt-3 pb-2 text-xs text-slate-400"><img src={ICON} alt="WIN Freelancer" className="w-6 h-6 rounded-md"/>WIN Freelancer</div><div className="hidden lg:block p-4 border-t border-white/10 space-y-2 text-sm"><a href={url} target="_blank" className="block bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-center text-white font-semibold">↗ View my website</a><Form action="logout"><button className="w-full text-slate-400 hover:text-white py-2">⏻ Logout</button></Form></div>
    </aside>
    <main className="flex-1 min-w-0 p-4 md:p-8 max-w-6xl">
      <div className="lg:hidden flex gap-2 mb-4"><a href={url} target="_blank" className="flex-1 text-center bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold">↗ View website</a><Form action="logout"><button className="border border-slate-300 bg-white rounded-xl px-4 py-2.5 text-sm">Logout</button></Form></div>

      {tab==='overview'&&<><Head t={`Welcome back, ${s.store_name} 👋`} d="Here is how your website is doing."/>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">{[['Total orders',os.length,'🧾','from-blue-500 to-blue-700'],['Pending orders',pending,'⏳','from-amber-400 to-orange-500'],['Completed sales',taka(rev),'💰','from-emerald-500 to-teal-600'],['Wallet balance',taka(bal),'👛','from-violet-500 to-purple-700']].map(([a,b,i,g])=><div key={a} className={`bg-gradient-to-br ${g} text-white rounded-2xl p-5 shadow-sm`}><div className="text-2xl opacity-90">{i}</div><b className="text-2xl md:text-3xl block mt-2">{b}</b><span className="text-sm opacity-90">{a}</span></div>)}</div>
        {reseller&&<><div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-4">{[['Uploaded products',mineUp.length],['Live on main website',live],['Waiting for approval',waiting],['Supply earnings (delivered)',taka(supplyEarn)]].map(([a,b])=><div key={a} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"><b className="text-2xl block text-[#0047d9]">{b}</b><span className="text-sm text-slate-500">{a}</span></div>)}</div>
          <Link href={base+'?tab=uploads'} className={`${B} inline-block mb-6`}>＋ Upload a new product</Link></>}
        <div className="flex items-center justify-between mb-3"><h2 className="font-bold text-lg">Latest orders</h2><Link href={base+'?tab=orders'} className="text-blue-600 text-sm font-semibold">See all →</Link></div><Orders os={os} items={items} limit={3} panel={base} full={full}/></>}

      {tab==='uploads'&&<><Head t="My uploaded products" d="Products you add here go to the main website after admin approval. Every student and reseller can then sell them at their own price."/><MyProducts products={mineUp} cats={allCats} edit={searchParams?.edit} base={base}/></>}
      {tab==='supply'&&<><Head t="Supply orders" d="Orders for your products that came from other shops. You get the wholesale price when the order is delivered."/><SupplyOrders rows={supply}/></>}
      {tab==='orders'&&<><Head t="Orders" d="Which customer ordered which product, and how many."/><Orders os={os} items={items} panel={base} full={full}/></>}

      {tab==='products'&&<><Head t="Products" d="Add products to your website, set your price, and upload your own product photos."/>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{ps.map(p=>{const imgs=p.i?list(p.i):[...new Set([...list(p.image),...(()=>{try{return Array.isArray(p.gallery)?p.gallery:JSON.parse(p.gallery||'[]')}catch{return []}})()])],on=!!p.sell_price;
          return <div key={p.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${on?'border-blue-300':'border-slate-200'}`}>
            <div className="relative"><img src={imgs[0]||''} alt="" className="h-48 w-full object-cover bg-slate-100"/>{on&&<span className="absolute top-3 left-3 bg-emerald-500 text-white text-xs font-bold rounded-full px-3 py-1">In my store</span>}{imgs.length>1&&<span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs rounded-full px-2.5 py-1">🖼 {imgs.length}</span>}</div>
            <div className="p-4"><p className="font-semibold truncate">{p.t||p.title_en}</p><p className="text-xs text-slate-500">Wholesale {taka(p.wholesale_price)}{p.suggested_price?` · Suggested ${taka(p.suggested_price)}`:''}{p.owner&&p.owner_store_id!==s.id?` · by ${p.owner}`:''}</p>
              {p.owner_store_id===s.id&&<p className="inline-block mt-1 text-xs bg-blue-50 text-blue-700 rounded-full px-2 py-0.5">My product</p>}{on&&p.sell_price<p.wholesale_price&&<p className="mt-2 text-xs bg-rose-50 text-rose-700 rounded-lg p-2">⚠ The wholesale price is now higher than your price. Customers cannot order it until you raise your price.</p>}
              <Form action="addp" className="flex gap-2 mt-3"><input type="hidden" name="product" value={p.id}/><input name="price" type="number" required placeholder="Your price" defaultValue={p.sell_price||p.suggested_price||''} className={I}/><button className={`${B} whitespace-nowrap`}>{on?'Update':'Add'}</button></Form>
              {on&&<><details className="mt-3 group"><summary className="cursor-pointer text-blue-600 text-sm font-semibold list-none">✏ Edit product page & images</summary>
                <Form action="seller" className="space-y-4 mt-4"><Hidden op="product"/><input type="hidden" name="product" value={p.id}/><input type="hidden" name="price" value={p.sell_price}/>
                  <Field l="Product title"><input name="title" defaultValue={p.t||''} placeholder={p.title_en} className={I}/></Field>
                  <Field l="Main image"><ImageField name="main" value={imgs[0]||''} label="Choose file" hint="Shown on the shop page and as the first product image."/></Field>
                  <Field l="Gallery images"><ImageField name="gallery" value={imgs.slice(1).join('\n')} multiple label="Choose files" hint="Add as many extra photos as you like — customers can click them on the product page."/></Field>
                  <Field l="Description"><textarea name="desc" rows={4} defaultValue={p.d||''} className={I}/></Field>
                  <Field l="SEO meta title"><input name="meta_title" maxLength={160} defaultValue={p.mt||''} className={I}/></Field><Field l="SEO meta description"><textarea name="meta_description" maxLength={300} rows={2} defaultValue={p.md||''} className={I}/></Field><Field l="Image alt text"><input name="image_alt" maxLength={200} defaultValue={p.ia||''} className={I}/></Field>
                  <button className={`${B} w-full`}>Save product</button></Form></details>
                <Form action="rmp"><input type="hidden" name="product" value={p.id}/><button className="text-rose-600 text-xs mt-3">Remove from my store</button></Form></>}</div></div>;})}</div></>}

      {tab==='design'&&<><Head t="Store design" d="Everything customers see at the top and bottom of your website."/>
        <Form action="seller" className="space-y-5"><Hidden op="design"/>
          <Card t="Brand"><div className="grid md:grid-cols-2 gap-5"><Field l="Brand name"><input name="brand" defaultValue={s.brand_name||''} className={I}/></Field><Field l="Logo"><ImageField name="logo" value={s.logo_url} label="Choose logo"/></Field>
            <Field l="Theme color"><input name="color" type="color" defaultValue={c} className="h-12 w-full rounded-xl border border-slate-300 cursor-pointer"/></Field><Field l="Footer color"><input name="fcolor" type="color" defaultValue={s.footer_color||c} className="h-12 w-full rounded-xl border border-slate-300 cursor-pointer"/></Field></div></Card>
          <Card t="Text & footer"><div className="grid gap-5"><Field l="Sliding text bar" hint="One text per line. They slide automatically."><textarea name="ticker" rows={3} defaultValue={s.ticker||''} className={I}/></Field><Field l="Footer text"><input name="footer" defaultValue={s.footer_text||''} className={I}/></Field></div></Card>
          <button className={`${B} px-10 py-3`}>Save design</button></Form></>}

      {tab==='categories'&&<ShopCategories s={s}/>}{tab==='hero'&&<Hero s={s}/>}{tab==='home'&&<Sections s={s}/>}{tab==='contact'&&<ContactPage s={s}/>}{tab==='wallet'&&<Wallet s={s} reseller={reseller}/>}{tab==='customers'&&<Customers s={s} q={searchParams?.q}/>}{tab==='coupons'&&<Coupons s={s}/>}{tab==='reviews'&&<Reviews s={s}/>}{tab==='analytics'&&<Analytics s={s} days={searchParams?.days} base={base}/>}{tab==='support'&&<Support s={s}/>}
      {tab==='payment'&&<><Head t="Payment methods" d="Choose how customers can pay and set your account numbers. You can change a number any time."/>
        <Form action="seller" className="space-y-5"><Hidden op="payment"/>
          {[['bkash','bKash','#e2136e',bk,'Customers send money to this bKash number, then enter their number and TrxID at checkout.'],['nagad','Nagad','#f6921e',ng,'Customers send money to this Nagad number, then enter their number and TrxID at checkout.']].map(([k,n,col,cur,d])=><Card key={k}>
            <div className="flex items-center gap-4"><span style={{background:col}} className="w-12 h-12 rounded-xl text-white font-bold flex items-center justify-center">{n[0]}</span><div className="flex-1"><b className="text-lg">{n}</b><p className="text-sm text-slate-500">{d}</p></div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" name={k+'_on'} value="1" defaultChecked={!!cur} className="w-5 h-5 accent-blue-600"/>Enable</label></div>
            <div className="mt-4 md:max-w-sm"><Field l={`${n} number`} hint="11 digits, like 01XXXXXXXXX"><input name={k+'_num'} inputMode="numeric" defaultValue={numOf(cur)} placeholder="01XXXXXXXXX" className={I}/></Field></div></Card>)}
          <Card><div className="flex items-center gap-4"><span className="w-12 h-12 rounded-xl bg-emerald-600 text-white text-xl flex items-center justify-center">💵</span><div className="flex-1"><b className="text-lg">Cash on Delivery</b><p className="text-sm text-slate-500">Customer pays when the product arrives.</p></div><label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" name="cod" value="1" defaultChecked={pay.includes('COD')} className="w-5 h-5 accent-blue-600"/>Enable</label></div></Card>
          <button className={`${B} px-10 py-3`}>Save payment settings</button></Form></>}

      {tab==='social'&&<><Head t="Social links" d="These icons appear in your website footer. Phone, email and address are in Contact page."/>
        <Form action="seller" className="space-y-5"><Hidden op="contact"/>
          <Card t="Social media links" d="Leave a box empty to hide that icon."><div className="grid gap-5">
            {[['facebook','Facebook','https://facebook.com/yourpage',s.facebook_url,'#1877f2','f'],['tiktok','TikTok','https://tiktok.com/@yourname',s.tiktok_url,'#111827','♪'],['instagram','Instagram','https://instagram.com/yourname',s.instagram_url,'#d62976','◎']].map(([k,n,ph,v,col,ic])=><div key={k} className="flex items-end gap-3"><span style={{background:col}} className="w-11 h-11 rounded-xl text-white font-bold flex items-center justify-center shrink-0 mb-px">{ic}</span><Field l={n+' link'} w="flex-1"><input name={k} defaultValue={v||''} placeholder={ph} className={I}/></Field></div>)}</div></Card>
          <button className={`${B} px-10 py-3`}>Save</button></Form></>}

      {tab==='pages'&&<><Head t="Extra pages" d="Extra pages like About us or Delivery info. They appear in the footer; the top menu always has Home, All products and Contact."/>
        <Card t="Your pages"><div className="space-y-2 mb-5">{pgs.map(g=><div key={g.id} className="flex justify-between items-center border border-slate-200 rounded-xl p-3 text-sm"><span className="font-semibold">{g.title}</span><Form action="seller"><Hidden op="delpage" id={g.id}/><button className="text-rose-600 font-semibold">Remove</button></Form></div>)}{!pgs.length&&<p className="text-sm text-slate-500">No pages yet.</p>}</div>
          <Form action="seller" className="grid gap-3 border-t pt-5"><Hidden op="addpage"/><input name="title" required placeholder="Page title (e.g. About us)" className={I}/><textarea name="content" rows={4} placeholder="Page content" className={I}/><button className={B}>Add page</button></Form></Card></>}

      {tab==='media'&&<><Head t="Media library" d="Upload your photos here, or use the shared Gallery."/><Card><MediaLibrary/></Card></>}

      {tab==='domain'&&<><Head t="Domain & SEO" d="Your own domain name and how your website appears on Google."/>
        <Form action="seller" className="space-y-5"><Hidden op="seo"/>
          <Card t="Your website address"><p className="text-sm text-slate-500 mb-4">Current address: <a href={url} target="_blank" className="text-blue-600 font-semibold">{url}</a></p><Field l="Your own domain (optional)" hint="Example: myshop.com — point its A record to your server IP first, then save here."><input name="domain" defaultValue={s.custom_domain||''} className={I}/></Field></Card>
          <Card t="Google search (SEO)"><div className="grid gap-5"><Field l="Meta title" hint="Best length: up to 60 letters"><input name="meta_title" maxLength={160} defaultValue={s.meta_title||''} placeholder={s.brand_name||s.store_name} className={I}/></Field><Field l="Meta description" hint="Best length: 120 to 160 letters"><textarea name="meta_description" maxLength={300} rows={3} defaultValue={s.meta_description||''} className={I}/></Field></div></Card>
          <Card t="Google Search Console, Analytics & Tag Manager" d="Only for your own website. Leave a box empty to switch it off."><div className="grid md:grid-cols-2 gap-5">{[['gsc_code','Google Search Console','<meta name="google-site-verification" ... />','Paste the whole HTML tag or only the code'],['ga_id','Google Analytics (GA4) ID','G-XXXXXXXXXX','Do not add it here if it is already inside Tag Manager'],['gtm_id','Google Tag Manager ID','GTM-XXXXXXX',''],['pixel_id','Facebook Pixel ID','1234567890','']].map(([k,l,ph,h])=><Field key={k} l={l} hint={h}><input name={k} defaultValue={s[k]||''} placeholder={ph} className={I}/></Field>)}</div>
            <p className="text-sm text-slate-500 mt-5">Your sitemap for Search Console: <a href={sitemap} target="_blank" className="text-blue-600 font-semibold break-all">{sitemap}</a></p></Card>
          <button className={`${B} px-10 py-3`}>Save</button></Form></>}
    </main></div>;
}
