import {guard,readJson,fail,str,int} from '@/lib/security';import {query} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {couponFor} from '@/lib/coupon';import {invoicePath} from '@/lib/invoice';import {answer,oops} from '@/lib/errors';import {SOLD} from '@/lib/status';
// Things a visitor of a shop can do without logging in: check a coupon, find an invoice, write a review, visitor counter.
const J=(o,s=200)=>Response.json(o,{status:s}),digits=v=>String(v||'').replace(/\D/g,'').slice(-10);
export async function POST(req){
  const b=await readJson(req),op=String(b.op||'');
  const _g=op==='track'?guard(req,'track',200,60000):op==='coupon'?guard(req,'coupon',20,60000):guard(req,'find',12,600000);if(_g)return _g;
  try{
    await ensureCols();
    const [s]=await query("SELECT id FROM stores WHERE slug=? AND approval_status='approved'",[str(b.slug,60)]);if(!s)return J({error:'Shop not found'},404);
    if(op==='track'){if(['visit','product','cart','checkout'].includes(b.kind))await query('INSERT INTO store_stats(store_id,day,kind,n) VALUES(?,CURDATE(),?,1) ON DUPLICATE KEY UPDATE n=n+1',[s.id,b.kind]);return J({});}
    if(op==='coupon'){
      let sub=0,profit=0;for(const it of (Array.isArray(b.items)?b.items.slice(0,30):[])){const [p]=await query('SELECT p.wholesale_price w,sp.sell_price s FROM store_products sp JOIN products p ON p.id=sp.product_id WHERE sp.store_id=? AND sp.product_id=? AND p.is_active=1',[s.id,int(it?.product,1,1e9,0)]);if(p){const n=int(it.qty,1,100,1);sub+=p.s*n;profit+=(p.s-p.w)*n;}}
      const c=await couponFor(query,s.id,b.code,sub,profit);return c?J({code:c.code,discount:c.discount}):J({error:'কুপন কোড লিখুন'},400);
    }
    // the order number and the phone number must both match
    const id=int(String(b.order||'').replace(/\D/g,''),1,1e9,0),ph=digits(b.phone),[o]=id?await query('SELECT * FROM orders WHERE id=? AND store_id=?',[id,s.id]):[];
    if(!o||ph.length<10||digits(o.customer_phone)!==ph)oops('এই অর্ডার নম্বর ও মোবাইল নম্বরে কোনো অর্ডার পাওয়া যায়নি');
    if(op==='find')return J({invoice:invoicePath(o.id)});
    if(op==='review'){
      const pid=int(b.product,1,1e9,0),r=k=>int(b[k],1,5,5);
      const [it]=await query(`SELECT oi.id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.id=? AND oi.product_id=? AND o.status IN ${SOLD}`,[o.id,pid]);if(!it)oops('প্রোডাক্ট হাতে পাওয়ার পর রিভিউ দিতে পারবেন');
      if((await query('SELECT id FROM reviews WHERE order_id=? AND product_id=?',[o.id,pid])).length)oops('আপনি আগেই রিভিউ দিয়েছেন');
      await query('INSERT INTO reviews(store_id,product_id,order_id,name,r_product,r_store,r_delivery,body) VALUES(?,?,?,?,?,?,?,?)',[s.id,pid,o.id,o.customer_name,r('r_product'),r('r_store'),r('r_delivery'),str(b.body,1000)||null]);
      return J({msg:'ধন্যবাদ! আপনার রিভিউ যোগ হয়েছে।'});
    }
    return J({error:'Bad request'},400);
  }catch(e){return answer(e,fail);}
}
