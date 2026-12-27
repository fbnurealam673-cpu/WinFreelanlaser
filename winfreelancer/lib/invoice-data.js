import {query} from '@/lib/db';import {invNo} from '@/lib/status';
const M={COD:'ক্যাশ অন ডেলিভারি',bKash:'বিকাশ',Nagad:'নগদ'};
// Everything printed on the invoice of one or more shop orders
export async function orderInvoices(idsList,storeId=null){
  const ids=[...new Set(idsList.map(Number).filter(n=>n>0))].slice(0,100);if(!ids.length)return [];const qm=ids.map(()=>'?').join(',');
  const os=await query(`SELECT o.*,DATE_FORMAT(o.created_at,'%d/%m/%Y') day,s.slug,s.brand_name,s.store_name,s.logo_url,s.primary_color,s.contact_phone,s.contact_email,s.contact_address,s.custom_domain FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.id IN (${qm})${storeId?' AND o.store_id='+Number(storeId):''} ORDER BY o.id`,ids);
  const its=await query(`SELECT oi.*,COALESCE(sp.title,p.title_bn,p.title_en) title,COALESCE(sp.image,p.image) image,o.id oid FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id LEFT JOIN store_products sp ON sp.product_id=p.id AND sp.store_id=o.store_id WHERE oi.order_id IN (${qm}) ORDER BY oi.id`,ids);
  return os.map(o=>{const rows=its.filter(i=>i.oid===o.id).map(i=>({id:i.id,title:i.title,variant:i.variant,qty:i.qty,back:i.qty_returned,price:i.sell_price,image:String(i.image||'').split(/[\n,]+/)[0]})),sub=rows.reduce((a,r)=>a+r.qty*r.price,0),paid=o.payment_method!=='COD';
    return {id:o.id,slug:o.slug,no:invNo(o.id),day:o.day,status:o.status,from:{name:o.brand_name||o.store_name,logo:o.logo_url,phone:o.contact_phone,email:o.contact_email,address:o.contact_address,color:o.primary_color||'#0047d9'},to:{name:o.customer_name,phone:o.customer_phone,address:o.customer_address},rows,lines:[['সাবটোটাল',sub],...(o.discount?[[`ডিসকাউন্ট${o.coupon_code?` (${o.coupon_code})`:''}`,-o.discount]]:[])],total:o.total,due:paid?0:o.total,pay:M[o.payment_method]||o.payment_method,trx:o.payment_trx,courier:[o.courier_name,o.tracking_no].filter(Boolean).join(' · ')};});
}
