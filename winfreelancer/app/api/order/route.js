import {guard,readJson,fail,str,int,phoneOk} from '@/lib/security';import {query,transaction} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {moveStock} from '@/lib/orders';import {couponFor} from '@/lib/coupon';import {invoicePath} from '@/lib/invoice';import {Oops,oops,answer} from '@/lib/errors';
const J=(o,s=200)=>Response.json(o,{status:s}),list=t=>String(t||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
export async function POST(req){
  const _g=guard(req,'order',20,60000);if(_g)return _g;
  const b=await readJson(req);
  try{
    await ensureCols();
    const [s]=await query("SELECT id,payment_methods FROM stores WHERE slug=? AND approval_status='approved'",[str(b.slug,60)]);
    const items=Array.isArray(b.items)?b.items.slice(0,30):[];
    if(!s||!items.length)return J({error:'প্রোডাক্ট পাওয়া যায়নি'},404);
    const name=str(b.name,120),phone=str(b.phone,20),address=str(b.address,255),pay=str(b.pay||'COD',30),trx=str(b.trx,60),payer=str(b.payer,20);
    if(!name||!address||!phoneOk(phone))return J({error:'আপনার নাম, সঠিক মোবাইল নম্বর ও ঠিকানা দিন'},400);
    // only the payment methods this store has turned on
    let pm=s.payment_methods;if(typeof pm==='string'){try{pm=JSON.parse(pm)}catch{pm=null}}
    const allowed=(Array.isArray(pm)&&pm.length?pm:['COD']).map(x=>String(x).split(' ')[0]);
    if(!allowed.includes(pay))return J({error:'সঠিক পেমেন্ট মাধ্যম বেছে নিন'},400);
    if(/bkash|nagad/i.test(pay)&&!trx)return J({error:'Transaction ID দিন'},400);
    const rows=[];let subtotal=0,profit=0;
    for(const it of items){
      const pid=int(it&&it.product,1,1e9);if(!pid)continue;
      // price always comes from the database, never from the browser; deleted products cannot be ordered
      const [p]=await query('SELECT p.wholesale_price,p.sizes,p.colors,p.title_en,sp.sell_price FROM store_products sp JOIN products p ON p.id=sp.product_id WHERE sp.store_id=? AND sp.product_id=? AND sp.is_active=1 AND p.is_active=1 AND p.in_stock=1',[s.id,pid]);
      if(!p)oops('একটি প্রোডাক্ট স্টকে নেই। কার্ট থেকে বাদ দিয়ে আবার চেষ্টা করুন।');
      if(p.sell_price<p.wholesale_price)oops('একটি প্রোডাক্টের দাম ঠিকভাবে সেট করা নেই। দোকানের সাথে যোগাযোগ করুন।');
      // colour and size must be one of the product's own options
      const want=str(it.variant,80).split(' / ').filter(Boolean),cs=list(p.colors),zs=list(p.sizes),c=want.find(x=>cs.includes(x)),z=want.find(x=>zs.includes(x)&&x!==c)||(!cs.length?want.find(x=>zs.includes(x)):null);
      if((cs.length&&!c)||(zs.length&&!z))oops(`${p.title_en}: কালার / সাইজ বেছে নিন`);
      const n=int(it.qty,1,100,1);subtotal+=p.sell_price*n;profit+=(p.sell_price-p.wholesale_price)*n;rows.push([pid,n,p.wholesale_price,p.sell_price,[c,z].filter(Boolean).join(' / ')||null]);
    }
    if(!rows.length)return J({error:'প্রোডাক্টটি স্টকে নেই'},400);
    rows.sort((x,y)=>x[0]-y[0]);
    const id=await transaction(async q=>{
      const cp=await couponFor(q,s.id,b.coupon,subtotal,profit),off=cp?.discount||0;
      if(cp){const r=await q('UPDATE coupons SET used=used+1 WHERE id=? AND (max_uses IS NULL OR used<max_uses)',[cp.id]);if(!r.affectedRows)oops('কুপনটি আর ব্যবহার করা যাবে না');}
      const o=await q('INSERT INTO orders(store_id,customer_name,customer_phone,customer_address,payment_method,payment_trx,payer_number,total,discount,coupon_code) VALUES(?,?,?,?,?,?,?,?,?,?)',[s.id,name,phone,address,pay,trx||null,payer||null,subtotal-off,off,cp?.code||null]);
      for(const [pid,n,w,sp,v] of rows){
        const took=await moveStock(q,pid,-n,{kind:'sale',ref:'Order #'+o.insertId,by:'Customer'}).catch(e=>{if(e instanceof Oops)oops('দুঃখিত, এত পরিমাণ প্রোডাক্ট স্টকে নেই');throw e;});
        await q('INSERT INTO order_items(order_id,product_id,qty,wholesale_price,sell_price,variant,stock_taken) VALUES(?,?,?,?,?,?,?)',[o.insertId,pid,n,w,sp,v,took?1:0]);
      }
      await q("INSERT INTO order_log(order_id,to_status,by_name) VALUES(?,'pending','Customer')",[o.insertId]);
      return o.insertId;
    });
    return J({msg:'Order placed',id,invoice:invoicePath(id)});
  }catch(e){return answer(e,fail);}
}
