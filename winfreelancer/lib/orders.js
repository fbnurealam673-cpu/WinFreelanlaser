import {transaction} from '@/lib/db';import {oops} from '@/lib/errors';import {FLOW,SHOP_FLOW,label} from '@/lib/status';
// ---- Stock ----  products.stock_qty empty = stock is not counted for this product (only the In stock / Out of stock switch is used).
// q = the query function of an open transaction. start=true begins counting (purchase received, manual count).
export async function moveStock(q,pid,delta,{kind,ref=null,note=null,by=null,start=false}){
  const [p]=await q('SELECT stock_qty,title_en FROM products WHERE id=? FOR UPDATE',[pid]);if(!p)oops('Product not found');
  if(p.stock_qty===null&&!start)return false;
  const old=p.stock_qty===null?0:Number(p.stock_qty),now=old+delta;if(now<0)oops(`Not enough stock: ${p.title_en} (only ${old} left)`);
  await q('UPDATE products SET stock_qty=?,in_stock=? WHERE id=?',[now,now>0?1:0,pid]);
  await q('INSERT INTO stock_moves(product_id,qty,kind,ref,note,balance,by_name) VALUES(?,?,?,?,?,?,?)',[pid,delta,kind,ref,note,now,by]);
  return true;
}
// ---- Order status ----  one place for every change, so stock, dates and the history always match.
// by: name shown in the history. shop: the store id when a shop owner (not admin) makes the change.
export async function setOrderStatus(id,to,{by='Admin',note='',courier='',tracking='',accepted=null,shop=null,shopFull=false}={}){
  return transaction(async q=>{
    const [o]=await q('SELECT * FROM orders WHERE id=? FOR UPDATE',[id]);if(!o||(shop&&o.store_id!==shop))oops('Order not found');
    if(o.status===to&&to!=='shipped')return o;
    const flow=(shop?SHOP_FLOW(shopFull):FLOW)[o.status]||[];
    if(!flow.includes(to)&&!(to==='shipped'&&o.status==='shipped'&&!shop))oops(`Order #${id}: "${label(o.status)}" cannot be changed to "${label(to)}"`+(shop?'. The office handles this step.':''));
    const items=await q('SELECT * FROM order_items WHERE order_id=?',[id]),ref='Order #'+id;
    let total=null;
    if(to==='shipped'&&!shop&&!courier)oops('Choose a courier');
    if(['cancelled','returned'].includes(to))for(const i of items)if(i.stock_taken){await moveStock(q,i.product_id,i.qty,{kind:to==='returned'?'return':'cancel',ref,by,start:true});await q('UPDATE order_items SET stock_taken=0 WHERE id=?',[i.id]);}
    if(o.status==='cancelled'&&to==='pending')for(const i of items)if(await moveStock(q,i.product_id,-i.qty,{kind:'sale',ref,by}))await q('UPDATE order_items SET stock_taken=1 WHERE id=?',[i.id]);
    if(to==='partial'){
      const keep=items.map(i=>{const n=parseInt(accepted?.[i.id],10);if(!(n>=0&&n<=i.qty))oops('Enter how many pieces the customer kept');return [i,n];}),kept=keep.reduce((a,[,n])=>a+n,0),all=items.reduce((a,i)=>a+i.qty,0);
      if(!kept)oops('Nothing was kept. Mark the order as Returned instead.');if(kept===all)oops('Everything was kept. Mark the order as Complete instead.');
      total=0;for(const [i,n] of keep){total+=n*i.sell_price;if(n<i.qty){await q('UPDATE order_items SET qty=?,qty_returned=qty_returned+? WHERE id=?',[n,i.qty-n,i.id]);if(i.stock_taken)await moveStock(q,i.product_id,i.qty-n,{kind:'return',ref,by,note:'Partial delivery',start:true});}}
      // the discount never becomes larger than the profit that is left
      const profit=keep.reduce((a,[i,n])=>a+n*(i.sell_price-i.wholesale_price),0),disc=Math.min(o.discount,Math.max(0,profit));total-=disc;await q('UPDATE orders SET total=?,discount=? WHERE id=?',[total,disc,id]);
    }
    await q(`UPDATE orders SET status=?,status_note=?,courier_name=COALESCE(?,courier_name),tracking_no=COALESCE(?,tracking_no)${to==='invoiced'?',invoiced_at=COALESCE(invoiced_at,NOW())':to==='shipped'?',shipped_at=COALESCE(shipped_at,NOW())':['delivered','partial'].includes(to)?',delivered_at=COALESCE(delivered_at,NOW())':''} WHERE id=?`,[to,note||null,courier||null,tracking||null,id]);
    await q('INSERT INTO order_log(order_id,from_status,to_status,note,by_name) VALUES(?,?,?,?,?)',[id,o.status,to,[courier&&courier+(tracking?' '+tracking:''),note].filter(Boolean).join(' · ')||null,by]);
    return {...o,status:to};
  });
}
