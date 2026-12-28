import {revalidateTag} from 'next/cache';import {guard,readJson,fail,str,int,safeUrl,safeUrls} from '@/lib/security';import {query,transaction} from '@/lib/db';import {getSession} from '@/lib/auth';import {isShop} from '@/lib/roles';import {ensureCols} from '@/lib/ensure';import {wallet} from '@/lib/wallet';import {mapSrc} from '@/lib/seo';import {answer,oops} from '@/lib/errors';import {getSettings} from '@/lib/settings';
// Seller dashboard: hero, home sections, contact page, wallet, coupons, review replies, support. Every query is limited to the owner's own shop.
const J=(o,s=200)=>Response.json(o,{status:s}),hj=v=>{try{return v?JSON.parse(v):{}}catch{return {}}},on=v=>v!=='0';
export async function POST(req){
  const _g=guard(req,'shop',120,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);if(!isShop(me?.role))return J({error:'Login required'},401);
  try{
    await ensureCols();const [s]=await query('SELECT id,store_name,home_json FROM stores WHERE owner_id=?',[me.id]);if(!s)return J({error:'Store not found'},404);
    const id=int(b.id,1,1e9,0);
    if(b.op==='hero'){const h=hj(s.home_json);h.hero={show:on(b.show),h:['m','l','xl'].includes(b.h)?b.h:'l',btn:str(b.btn,40),contact:on(b.contact)};
      await query('UPDATE stores SET hero_image=?,hero_title=?,hero_subtitle=?,home_json=? WHERE id=?',[safeUrls(b.hero),str(b.title,200)||null,str(b.sub,255)||null,JSON.stringify(h),s.id]);return J({msg:'Hero section saved'});}
    if(b.op==='sections'){let l;try{l=JSON.parse(b.sections)}catch{}if(!Array.isArray(l))oops('Bad data');
      l=l.slice(0,30).map((x,i)=>({id:str(x.id,20).replace(/[^\w-]/g,'')||'s'+i,title:str(x.title,80),src:/^(new|best|sale|all|pick|cat:[\w-]{1,100})$/.test(x.src)?x.src:'new',count:int(x.count,1,60,12),layout:x.layout==='grid'?'grid':'row',show:x.show!==false,ids:(Array.isArray(x.ids)?x.ids:[]).map(n=>int(n,1,1e9)).filter(Boolean).slice(0,60)}));
      if(l.some(x=>!x.title))oops('Every section needs a title');const h=hj(s.home_json);h.sections=l;delete h.cats;h.ticker=on(b.ticker);h.wa=on(b.wa);h.foot={info:on(b.info),shop:on(b.shop),support:on(b.support),bar:on(b.bar)};
      await query('UPDATE stores SET home_json=? WHERE id=?',[JSON.stringify(h),s.id]);return J({msg:'Home page saved'});}
    if(b.op==='contactpage'){const map=str(b.map,2000);if(map&&!mapSrc(map))oops('Paste the Google Maps embed code, or write a full address');
      await query('UPDATE stores SET contact_json=?,contact_phone=?,contact_email=?,contact_address=? WHERE id=?',[JSON.stringify({title:str(b.title,120),sub:str(b.sub,600),hours:str(b.hours,120),image:safeUrl(b.image),map:mapSrc(map),map_on:on(b.map_on)}),str(b.phone,20)||null,str(b.email,150)||null,str(b.address,255)||null,s.id]);return J({msg:'Contact page saved'});}
    if(b.op==='withdraw'){const S=await getSettings(),min=int(S.payout_min,1,1e7,500),a=int(b.amount,1,1e8),m=str(b.method,30),acc=str(b.account,160);
      if(!a)oops('Enter an amount');if(a<min)oops(`The smallest amount you can withdraw is ৳${min}`);if(!['bKash','Nagad','Bank'].includes(m)||acc.length<6)oops('Choose a method and enter the account number');
      if(m!=='Bank'&&!/^01\d{9}$/.test(acc.replace(/\D/g,'')))oops('The number must be 11 digits, like 01XXXXXXXXX');
      await transaction(async q=>{await q('SELECT id FROM stores WHERE id=? FOR UPDATE',[s.id]);const w=await wallet(s.id,q),[p]=await q("SELECT COALESCE(SUM(amount),0) n FROM payout_requests WHERE store_id=? AND status='pending'",[s.id]);
        if(a>w.balance-Number(p.n))oops('You can withdraw up to ৳'+Math.max(0,w.balance-Number(p.n)));await q('INSERT INTO payout_requests(store_id,amount,method,account) VALUES(?,?,?,?)',[s.id,a,m,acc]);});
      return J({msg:'Withdrawal request sent'});}
    if(b.op==='unwithdraw'){const r=await query("UPDATE payout_requests SET status='cancelled',done_at=NOW() WHERE id=? AND store_id=? AND status='pending'",[id,s.id]);if(!r.affectedRows)oops('This request was already handled');return J({msg:'Request cancelled'});}
    if(b.op==='coupon'){const code=str(b.code,40).toUpperCase().replace(/[^A-Z0-9_-]/g,''),kind=b.kind==='fixed'?'fixed':'percent',v=int(b.value,1,kind==='percent'?90:1000000);if(code.length<3)oops('The code needs at least 3 English letters or numbers');if(!v)oops(kind==='percent'?'Enter a percent from 1 to 90':'Enter the discount amount');
      const end=/^\d{4}-\d\d-\d\d$/.test(b.ends_on||'')?b.ends_on:null;if((await query('SELECT id FROM coupons WHERE store_id=? AND code=?',[s.id,code])).length)oops('You already have this code');
      await query('INSERT INTO coupons(store_id,code,kind,value,min_spend,max_uses,ends_on) VALUES(?,?,?,?,?,?,?)',[s.id,code,kind,v,int(b.min_spend,0,1e7,0),int(b.max_uses,1,1e6),end]);return J({msg:'Coupon created'});}
    if(b.op==='togcoupon'){await query('UPDATE coupons SET is_active=1-is_active WHERE id=? AND store_id=?',[id,s.id]);return J({msg:'Saved'});}
    if(b.op==='delcoupon'){await query('DELETE FROM coupons WHERE id=? AND store_id=?',[id,s.id]);return J({msg:'Coupon deleted'});}
    if(b.op==='reply'){await query('UPDATE reviews SET reply=? WHERE id=? AND store_id=?',[str(b.reply,1000)||null,id,s.id]);return J({msg:'Reply saved'});}
    if(b.op==='ticket'){const t=str(b.subject,160),m=str(b.body,4000);if(!t||!m)oops('Write a subject and a message');
      await transaction(async q=>{const r=await q('INSERT INTO tickets(store_id,subject,priority,updated_at) VALUES(?,?,?,NOW())',[s.id,t,['low','medium','high','urgent'].includes(b.priority)?b.priority:'medium']);await q('INSERT INTO ticket_msgs(ticket_id,by_name,body) VALUES(?,?,?)',[r.insertId,s.store_name,m]);});return J({msg:'Message sent to the office'});}
    if(b.op==='ticketmsg'){const m=str(b.body,4000),[t]=await query('SELECT id FROM tickets WHERE id=? AND store_id=?',[id,s.id]);if(!t||!m)oops('Write a message');
      await query('INSERT INTO ticket_msgs(ticket_id,by_name,body) VALUES(?,?,?)',[t.id,s.store_name,m]);await query("UPDATE tickets SET status='open',updated_at=NOW() WHERE id=?",[t.id]);return J({msg:'Sent'});}
    // the shop's own categories, and which category each of its products is shown in
    if(b.op==='catadd'||b.op==='catedit'){const en=str(b.en,100),bn=str(b.bn,100)||en;if(!en)oops('Write the category name');
      if((await query('SELECT id FROM categories WHERE (store_id IS NULL OR store_id=?) AND (name_en=? OR name_bn=?) AND id<>?',[s.id,en,bn,id])).length)oops('This category already exists');
      if(b.op==='catadd'){const slug=(en.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'cat')+'-'+Math.random().toString(36).slice(2,7);await query('INSERT INTO categories(name_en,name_bn,slug,store_id) VALUES(?,?,?,?)',[en,bn,slug,s.id]);}
      else{const r=await query('UPDATE categories SET name_en=?,name_bn=? WHERE id=? AND store_id=?',[en,bn,id,s.id]);if(!r.affectedRows)oops('Category not found');}
      revalidateTag('site');return J({msg:b.op==='catadd'?'Category added':'Category saved'});}
    if(b.op==='catdel'){if(!(await query('SELECT id FROM categories WHERE id=? AND store_id=?',[id,s.id])).length)oops('Category not found');
      await transaction(async q=>{await q('UPDATE products SET category_id=NULL WHERE category_id=?',[id]);await q('UPDATE store_products SET category_id=NULL WHERE category_id=?',[id]);await q('DELETE FROM categories WHERE id=?',[id]);});
      revalidateTag('site');return J({msg:'Category deleted'});}
    if(b.op==='setcat'){const cat=int(b.cat,1,1e9);if(cat&&!(await query('SELECT id FROM categories WHERE id=? AND (store_id IS NULL OR store_id=?)',[cat,s.id])).length)oops('Category not found');
      await query('UPDATE store_products SET category_id=? WHERE store_id=? AND product_id=?',[cat||null,s.id,int(b.product,1,1e9,0)]);return J({msg:'Saved'});}
    return J({error:'Bad request'},400);
  }catch(e){return answer(e,fail);}
}
