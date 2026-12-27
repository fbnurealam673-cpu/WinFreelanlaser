import {query as db} from '@/lib/db';import {SOLD} from '@/lib/status';
// Money of every shop (or one shop). Only completed / partly delivered orders count.
//  profit    = (selling price - wholesale price) of the shop's own orders, after coupon discount
//  supply    = wholesale price of products this shop uploaded, sold by any shop
//  collected = bKash / Nagad orders: the customer already paid straight to the shop's own number, so that money is taken off
//  balance   = profit + supply + adjustments - collected - paid out
export async function wallets(id=null,query=db){
  const w=c=>id?` AND ${c}=${Number(id)}`:'';
  const [a,b,c,d,e,f]=await Promise.all([
    query(`SELECT o.store_id id,SUM((oi.sell_price-oi.wholesale_price)*oi.qty) n FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE o.status IN ${SOLD}${w('o.store_id')} GROUP BY o.store_id`),
    query(`SELECT store_id id,SUM(discount) disc,SUM(CASE WHEN payment_method<>'COD' THEN total ELSE 0 END) col FROM orders WHERE status IN ${SOLD}${w('store_id')} GROUP BY store_id`),
    query(`SELECT p.owner_store_id id,SUM(oi.wholesale_price*oi.qty) n FROM order_items oi JOIN products p ON p.id=oi.product_id JOIN orders o ON o.id=oi.order_id WHERE p.owner_store_id IS NOT NULL AND o.status IN ${SOLD}${w('p.owner_store_id')} GROUP BY p.owner_store_id`),
    query(`SELECT store_id id,SUM(IF(kind='credit',amount,-amount)) n FROM store_adjustments WHERE 1=1${w('store_id')} GROUP BY store_id`),
    query(`SELECT store_id id,SUM(amount) n FROM vendor_ledger WHERE kind='payout'${w('store_id')} GROUP BY store_id`),
    query(`SELECT store_id id,SUM(amount) n FROM payout_requests WHERE status='pending'${w('store_id')} GROUP BY store_id`)]);
  const out={},at=i=>out[i]||(out[i]={profit:0,collected:0,supply:0,adjust:0,paid:0,waiting:0});
  a.forEach(r=>at(r.id).profit+=Number(r.n));b.forEach(r=>{at(r.id).profit-=Number(r.disc);at(r.id).collected=Number(r.col);});c.forEach(r=>at(r.id).supply=Number(r.n));d.forEach(r=>at(r.id).adjust=Number(r.n));e.forEach(r=>at(r.id).paid=Number(r.n));f.forEach(r=>at(r.id).waiting=Number(r.n));
  for(const k in out){const x=out[k];x.balance=x.profit+x.supply+x.adjust-x.collected-x.paid;x.available=x.balance-x.waiting;}
  return out;
}
const ZERO={profit:0,collected:0,supply:0,adjust:0,paid:0,waiting:0,balance:0,available:0};
export async function wallet(id,q){return (await wallets(id,q))[id]||ZERO;}
