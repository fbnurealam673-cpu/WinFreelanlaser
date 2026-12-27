import {oops} from '@/lib/errors';
// Discount of a coupon. It can never be larger than the shop's own profit, so a coupon never makes a sale at a loss.
export async function couponFor(q,storeId,code,subtotal,profit){
  code=String(code||'').trim().toUpperCase().slice(0,40);if(!code)return null;
  const [c]=await q('SELECT *,(ends_on IS NOT NULL AND ends_on<CURDATE()) old FROM coupons WHERE store_id=? AND code=?',[storeId,code]);
  if(!c||!c.is_active)oops('কুপন কোডটি সঠিক নয়');if(Number(c.old))oops('কুপনের মেয়াদ শেষ');if(c.max_uses!==null&&c.used>=c.max_uses)oops('কুপনটি আর ব্যবহার করা যাবে না');
  if(subtotal<c.min_spend)oops(`এই কুপনের জন্য কমপক্ষে ৳${c.min_spend} এর অর্ডার করতে হবে`);
  const want=c.kind==='percent'?Math.floor(subtotal*c.value/100):c.value,discount=Math.max(0,Math.min(want,profit));
  if(!discount)oops('এই প্রোডাক্টে কুপন প্রযোজ্য নয়');
  return {id:c.id,code,discount};
}
