import {revalidateTag} from 'next/cache';import {guard,readJson,fail,str,int,safeUrl,safeUrls} from '@/lib/security';import {query,transaction} from '@/lib/db';import {getSession} from '@/lib/auth';import {ensureCols} from '@/lib/ensure';
const J=(o,s=200)=>Response.json(o,{status:s});
// A reseller's own products. Every query is limited to the reseller's own shop (owner_store_id).
export async function POST(req){
  const _g=guard(req,'reseller',60,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);
  if(me?.role!=='reseller')return J({error:'Reseller login required'},401);
  try{
    await ensureCols();
    const [s]=await query('SELECT id FROM stores WHERE owner_id=?',[me.id]);if(!s)return J({error:'Store not found'},404);
    const id=int(b.id,1,1e9),[old]=id?await query("SELECT * FROM products WHERE id=? AND owner_store_id=? AND review_status<>'deleted'",[id,s.id]):[];
    if(id&&!old)return J({error:'Product not found'},404);
    if(b.op==='delete'){
      if(!old)return J({error:'Product not found'},404);
      // kept in the database so old orders still show it
      await query("UPDATE products SET is_active=0,review_status='deleted' WHERE id=?",[old.id]);
      revalidateTag('site');return J({msg:'Product deleted',go:'/reseller?tab=uploads'});
    }
    if(b.op==='save'){
      const en=str(b.en,200),bn=str(b.bn,200)||en,cat=int(b.cat,1,1e9),w=int(b.w,1,10000000),sp=int(b.s,1,10000000),main=safeUrl(b.main),gal=JSON.stringify(String(safeUrls(b.gallery,11)||'').split('\n').filter(u=>u&&u!==main));
      if(!en)return J({error:'Enter the product name'},400);
      if(!cat||!(await query('SELECT id FROM categories WHERE id=? AND (store_id IS NULL OR store_id=? OR id=?)',[cat,s.id,old?.category_id||0])).length)return J({error:'Choose a category'},400);
      if(!w||!sp)return J({error:'Enter the wholesale price and the selling price'},400);
      if(sp<w)return J({error:'Selling price cannot be lower than the wholesale price'},400);
      if(!main)return J({error:'Add a main image'},400);
      const v=[cat,en,bn,str(b.desc,5000)||null,w,sp,main,gal,b.stock==='0'?0:1,str(b.meta_title,160)||null,str(b.meta_description,300)||null,str(b.image_alt,200)||null];
      const [auto]=await query("SELECT v FROM main_settings WHERE k='reseller_auto'"),live=auto?.v==='1';
      if(old){
        // an approved product stays online when it is edited (admin sees it under "Edited"); a rejected one goes back to the waiting list
        const again=old.review_status!=='approved';
        await transaction(async q=>{
          await q('UPDATE products SET sku=? WHERE id=?',[str(b.sku,60)||null,old.id]);
          await q('UPDATE products SET category_id=?,title_en=?,title_bn=?,description_en=?,wholesale_price=?,suggested_price=?,image=?,gallery=?,in_stock=?,meta_title=?,meta_description=?,image_alt=?,edited_at=NOW() WHERE id=?',[...v,old.id]);
          if(again)await q('UPDATE products SET review_status=?,is_active=?,review_note=NULL WHERE id=?',[live?'approved':'pending',live?1:0,old.id]);
          if(Number(old.suggested_price)!==sp||Number(old.wholesale_price)!==w)await q('UPDATE store_products SET sell_price=? WHERE store_id=? AND product_id=? AND (sell_price<? OR sell_price=?)',[sp,s.id,old.id,w,old.suggested_price]);
        });
        revalidateTag('site');return J({msg:again&&!live?'Saved and sent to admin for approval':'Product updated',go:'/reseller?tab=uploads'});
      }
      await transaction(async q=>{
        const r=await q('INSERT INTO products(category_id,title_en,title_bn,description_en,wholesale_price,suggested_price,image,gallery,in_stock,meta_title,meta_description,image_alt,owner_store_id,review_status,is_active,is_new) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)',[...v,s.id,live?'approved':'pending',live?1:0]);
        await q('UPDATE products SET sku=? WHERE id=?',[str(b.sku,60)||null,r.insertId]);
        // also put it on the reseller's own website
        await q('INSERT INTO store_products(store_id,product_id,sell_price) VALUES(?,?,?)',[s.id,r.insertId,sp]);
      });
      revalidateTag('site');return J({msg:live?'Product uploaded. It is live now.':'Product uploaded. It will be live after admin approval.',go:'/reseller?tab=uploads'});
    }
    return J({error:'Bad request'},400);
  }catch(e){return fail(e);}
}
