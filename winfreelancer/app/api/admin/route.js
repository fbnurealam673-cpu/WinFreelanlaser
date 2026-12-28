import {revalidateTag} from 'next/cache';import {payList} from '@/lib/pay';import bcrypt from 'bcryptjs';import {ensurePk} from '@/lib/ensurePk';import {ensureCols} from '@/lib/ensure';import {guard,readJson,fail,str,int} from '@/lib/security';import {query} from '@/lib/db';import {setSession} from '@/lib/auth';import {staff,can} from '@/lib/perm';import {moveStock} from '@/lib/orders';import {transaction} from '@/lib/db';import {answer} from '@/lib/errors';import {ensurePages,mk,slugify,RESERVED} from '@/lib/pages';import {TYPES} from '@/lib/blocks-def';
const J=(o,s=200)=>Response.json(o,{status:s});
const KEYS=['whatsapp','whatsapp_msg','hero_btn1_link','reg_tagline','site_name','logo','favicon','primary','accent','hero_title','hero_sub','hero_image','meta_title','meta_description','phone','email','address','footer_text','server_ip','cname','ns1','ns2','ga_id','gtm_id','pixel_id','gsc_code','popup_on','popup_delay','popup_product','popup_price','map_embed','fb_url','tg_url','wa_channel','about_short','reseller_auto'];
// which part of the panel each action belongs to (staff roles are checked against this)
const PART={product:'products',delproduct:'products',addcat:'products',editcat:'products',delcat:'products',import:'products',rp_ok:'products',rp_no:'products',vrole:'accounts',vstatus:'accounts',vpass:'accounts',vdomain:'accounts',vpay:'payments',vpayment:'payments',addpage:'site',delpage:'site',savepage:'site',settings:'site',package:'site'};
const dom=d=>String(d||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim()||null;
export async function POST(req){
  revalidateTag('site');
  const _g=guard(req,'admin',120,60000);if(_g)return _g;
  const me=await staff(),b=await readJson(req);
  if(!me||(b.op!=='changepass'&&!can(me,PART[b.op]||'admin')))return J({error:'Your role does not include this part'},401);
  try{
    if(b.op==='product'){
      const v=[b.cat||null,b.en,b.bn||b.en,b.desc||null,b.w,b.s||null,b.image||null,b.stock?1:0,b.isnew?1:0,b.active?1:0,JSON.stringify(String(b.gallery||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean))];
      await ensureCols();let pid=b.id;
      if(b.id)await query('UPDATE products SET category_id=?,title_en=?,title_bn=?,description_en=?,wholesale_price=?,suggested_price=?,image=?,in_stock=?,is_new=?,is_active=?,gallery=? WHERE id=?',[...v,b.id]);
      else pid=(await query('INSERT INTO products(category_id,title_en,title_bn,description_en,wholesale_price,suggested_price,image,in_stock,is_new,is_active,gallery) VALUES(?,?,?,?,?,?,?,?,?,?,?)',v)).insertId;
      await query('UPDATE products SET meta_title=?,meta_description=?,image_alt=? WHERE id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,str(b.image_alt,200)||null,pid]);
      const pickd=v=>[].concat(v||[]).join(',').split(',').map(x=>x.trim()).filter(Boolean).join(',').slice(0,255)||null;
      await query('UPDATE products SET brand_id=?,sizes=?,colors=?,sku=? WHERE id=?',[int(b.brand,1,1e9),pickd(b.sizes),pickd(b.colors),str(b.sku,60)||null,pid]);
      // stock quantity: empty = not counted. The change is written in Inventory > Ledger
      // (only when the box was really changed, so orders placed while this form was open are not lost)
      const sq=b.stock_qty===b.stock_was&&b.id?null:String(b.stock_qty??'').trim(),[cur]=await query('SELECT stock_qty FROM products WHERE id=?',[pid]);
      if(sq===''&&cur.stock_qty!==null)await query('UPDATE products SET stock_qty=NULL WHERE id=?',[pid]);
      else if(sq){const n=int(sq,0,1e6);if(n===null)return J({error:'Check the stock quantity'},400);if(cur.stock_qty===null||Number(cur.stock_qty)!==n)await transaction(q=>moveStock(q,pid,n-Number(cur.stock_qty||0),{kind:'count',by:me.name,note:'Product form',start:true}));}
      // a reseller's product: "Published" ticked = approved, not ticked = taken off the website
      if(b.id)await query("UPDATE products SET edited_at=NULL,review_status=IF(is_active=1,'approved',IF(review_status='pending','pending','rejected')) WHERE id=? AND owner_store_id IS NOT NULL",[b.id]);
      return J({msg:b.id?'Product updated':'Product published',go:'/admin/products'});
    }
    if(b.op==='delproduct'){await query("UPDATE products SET is_active=0,review_status=IF(owner_store_id IS NULL,review_status,'deleted') WHERE id=?",[b.id]);return J({});}
    if(b.op==='rp_ok'){await ensureCols();const r=await query("UPDATE products SET review_status='approved',is_active=1,review_note=NULL,edited_at=NULL WHERE id=? AND owner_store_id IS NOT NULL AND review_status<>'deleted'",[b.id]);return r.affectedRows?J({msg:'Approved. The product is live.'}):J({error:'Product not found'},404);}
    if(b.op==='rp_no'){await ensureCols();const r=await query("UPDATE products SET review_status='rejected',is_active=0,review_note=?,edited_at=NULL WHERE id=? AND owner_store_id IS NOT NULL AND review_status<>'deleted'",[str(b.note,255)||null,b.id]);return r.affectedRows?J({msg:'Rejected. The product is not on the website.'}):J({error:'Product not found'},404);}
    if(b.op==='vrole'){if(!['seller','reseller'].includes(b.role))return J({error:'Bad role'},400);await ensureCols();await query("UPDATE users SET role=? WHERE id=(SELECT owner_id FROM stores WHERE id=?) AND role IN ('seller','reseller')",[b.role,b.id]);return J({msg:'Account type changed'});}
    if(b.op==='addcat'){const slug=String(b.en).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cat-'+Date.now();await query('INSERT INTO categories(name_en,name_bn,slug,parent_id) VALUES(?,?,?,?)',[b.en,b.bn||b.en,slug,int(b.parent,1,1e9)]);return J({msg:'Category added'});}
    if(b.op==='editcat'){const par=int(b.parent,1,1e9);if(par&&(par===Number(b.id)||(await query('SELECT id FROM categories WHERE parent_id=?',[b.id])).length||(await query('SELECT id FROM categories WHERE id=? AND parent_id IS NOT NULL',[par])).length))return J({error:'A sub category can only be placed under a main category'},400);
      await query('UPDATE categories SET name_en=?,name_bn=?,parent_id=? WHERE id=?',[b.en,b.bn||b.en,par,b.id]);return J({msg:'Category saved'});}
    if(b.op==='delcat'){await ensureCols();await query('UPDATE products SET category_id=NULL WHERE category_id=?',[b.id]);await query('UPDATE store_products SET category_id=NULL WHERE category_id=?',[b.id]);await query('UPDATE categories SET parent_id=NULL WHERE parent_id=?',[b.id]);await query('DELETE FROM categories WHERE id=?',[b.id]);return J({msg:'Category deleted'});}
    if(b.op==='addpage'){
      await ensurePages();const title=String(b.title||'').trim().slice(0,150);if(!title)return J({error:'Enter a page title'},400);
      let slug=slugify(title)||'page';if(RESERVED.includes(slug)||(await query('SELECT id FROM site_pages WHERE slug=?',[slug])).length)slug=slug+'-'+Math.random().toString(36).slice(2,5);
      const r=await query("INSERT INTO site_pages(slug,title,kind,blocks) VALUES(?,?,'custom',?)",[slug,title,JSON.stringify([mk('hero',{title,sub:'',height:'sm'}),mk('text')])]);
      return J({msg:'Page created',go:'/admin/pages/'+r.insertId});
    }
    if(b.op==='delpage'){await ensurePages();await query("DELETE FROM site_pages WHERE id=? AND kind='custom'",[b.id]);return J({msg:'Page deleted'});}
    if(b.op==='savepage'){
      await ensurePages();const [pg]=await query('SELECT * FROM site_pages WHERE id=?',[b.id]);if(!pg)return J({error:'Page not found'},404);
      let blocks;try{blocks=JSON.parse(b.blocks);}catch{return J({error:'Bad page data'},400);}
      if(!Array.isArray(blocks)||String(b.blocks).length>600000)return J({error:'Page is too large'},400);
      blocks=blocks.filter(x=>x&&TYPES.includes(x.type)).map(x=>({id:String(x.id||'').slice(0,12)||Math.random().toString(36).slice(2,9),type:x.type,props:x.props&&typeof x.props==='object'?x.props:{}}));
      let slug=pg.slug;
      if(pg.kind==='custom'){slug=slugify(b.slug)||pg.slug;if(RESERVED.includes(slug))return J({error:'This address is reserved, choose another'},400);if((await query('SELECT id FROM site_pages WHERE slug=? AND id<>?',[slug,pg.id])).length)return J({error:'This address is already used'},400);}
      const title=String(b.title||'').trim().slice(0,150)||pg.title;
      await query('UPDATE site_pages SET title=?,slug=?,blocks=?,show_in_menu=?,is_published=?,meta_description=? WHERE id=?',[title,slug,JSON.stringify(blocks),b.menu&&pg.kind==='custom'?1:0,pg.kind==='system'||b.pub?1:0,String(b.meta||'').slice(0,300)||null,pg.id]);
      return J({msg:'Saved',slug});
    }
    if(b.op==='settings'){for(const k of Object.keys(b).filter(k=>KEYS.includes(k)||k.startsWith('h_')))await query('INSERT INTO main_settings(k,v) VALUES(?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)',[k,String(b[k]??'')]);return J({msg:'Saved'});}
    if(b.op==='vstatus'){
      const m={approved:['approved','active'],pending:['pending','pending'],rejected:['rejected','rejected'],blocked:['rejected','blocked']}[b.status];if(!m)return J({error:'Bad status'},400);
      await query('UPDATE stores SET approval_status=? WHERE id=?',[m[0],b.id]);if(b.status==='approved')await query('UPDATE stores SET approved_at=NOW() WHERE id=?',[b.id]);
      await query('UPDATE users SET status=? WHERE id=(SELECT owner_id FROM stores WHERE id=?)',[m[1],b.id]);// a blocked reseller's products leave every website, and come back when approved again
      await ensureCols();await query("UPDATE products SET is_active=? WHERE owner_store_id=? AND review_status='approved'",[b.status==='approved'?1:0,b.id]);return J({msg:'Account status updated'});
    }
    if(b.op==='vpass'){
      const pw=String(b.password||'');if(pw.length<8||pw.length>100)return J({error:'Password must be 8 to 100 characters'},400);
      const r=await query("UPDATE users SET password_hash=? WHERE id=(SELECT owner_id FROM stores WHERE id=?) AND role IN ('seller','reseller')",[await bcrypt.hash(pw,10),b.id]);
      if(!r.affectedRows)return J({error:'Account not found'},404);return J({msg:'Password reset'});
    }
    if(b.op==='vdomain'){const d=dom(b.domain);if(d&&!/^(?=.{4,150}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d))return J({error:'Enter a valid domain like myshop.com'},400);await query('UPDATE stores SET custom_domain=? WHERE id=?',[d,b.id]);return J({msg:d?'Domain saved: '+d:'Domain removed'});}
    if(b.op==='vpayment'){const {list,error}=payList(b);if(error)return J({error},400);await query('UPDATE stores SET payment_methods=? WHERE id=?',[JSON.stringify(list),b.id]);return J({msg:'Payment numbers saved'});}
    if(b.op==='vpay'){const a=parseInt(b.amount);if(!a||!['received','payout'].includes(b.kind))return J({error:'Invalid amount'},400);await query('INSERT INTO vendor_ledger(store_id,kind,amount,note) VALUES(?,?,?,?)',[b.id,b.kind,a,b.note||null]);return J({msg:'Recorded'});}
    if(b.op==='import'){
      await ensureCols();const rows=Array.isArray(b.rows)?b.rows.slice(0,200):[],cc={},errors=[];let added=0,updated=0,skipped=0;
      const sp=v=>String(v||'').split(/[|\n]+/).map(x=>x.trim()).filter(Boolean),fl=v=>/^(1|yes|true|y)$/i.test(String(v||'').trim())?1:0,num=v=>parseFloat(String(v||'').replace(/[^0-9.]/g,''));
      for(const r of rows){
        try{
          const en=String(r.title_en||'').trim(),w=Math.round(num(r.wholesale_price));
          if(!en||!(w>=0)){skipped++;errors.push(`Row ${r._n}: name and wholesale price are required`);continue;}
          const s=Math.round(num(r.suggested_price))||null,cn=String(r.category||'').trim();let cid=null;
          if(cn){if(!(cn in cc)){const [c]=await query('SELECT id FROM categories WHERE (name_en=? OR name_bn=?) AND store_id IS NULL LIMIT 1',[cn,cn]);if(c)cc[cn]=c.id;else{const ins=await query('INSERT INTO categories(name_en,name_bn,slug) VALUES(?,?,?)',[cn,cn,(cn.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cat')+'-'+Math.random().toString(36).slice(2,5)]);cc[cn]=ins.insertId;}}cid=cc[cn];}
          const gal=JSON.stringify(sp(r.gallery)),stock=String(r.in_stock||'').trim()===''?1:fl(r.in_stock),isnew=fl(r.is_new),bn=String(r.title_bn||'').trim()||null,desc=String(r.description||'').trim()||null,img=String(r.image||'').trim()||null;
          const [ex]=await query('SELECT id FROM products WHERE title_en=? AND owner_store_id IS NULL LIMIT 1',[en]);
          if(ex){
            if(!b.update){skipped++;errors.push(`Row ${r._n}: "${en}" already exists (skipped)`);continue;}
            await query('UPDATE products SET category_id=COALESCE(?,category_id),title_bn=COALESCE(?,title_bn),description_en=COALESCE(?,description_en),wholesale_price=?,suggested_price=?,image=COALESCE(?,image),gallery=?,in_stock=?,is_new=?,is_active=1 WHERE id=?',[cid,bn,desc,w,s,img,gal,stock,isnew,ex.id]);updated++;
          }else{
            await query('INSERT INTO products(category_id,title_en,title_bn,description_en,wholesale_price,suggested_price,image,in_stock,is_new,is_active,gallery) VALUES(?,?,?,?,?,?,?,?,?,1,?)',[cid,en,bn||en,desc,w,s,img,stock,isnew,gal]);added++;
          }
        }catch(e){skipped++;errors.push(`Row ${r._n}: ${e.message}`);}
      }
      return J({added,updated,skipped,errors:errors.slice(0,30)});
    }
    if(b.op==='package'){await ensurePk();const f=String(b.features||'').split('\n').map(x=>x.trim()).filter(Boolean);
      await query('UPDATE packages SET name=?,tagline=?,badge=?,price=?,old_price=?,period=?,description=?,features_en=?,is_active=?,sort_order=? WHERE id=?',[String(b.name||'').slice(0,150),b.tagline||null,b.badge||null,parseInt(b.price)||0,parseInt(b.old_price)||null,b.period||null,b.description||null,JSON.stringify(f),b.active==='0'?0:1,parseInt(b.sort)||0,b.id]);return J({msg:'Package saved'});}
    if(b.op==='changepass'){const [u]=await query('SELECT password_hash FROM users WHERE id=?',[me.id]);if(!u||!(await bcrypt.compare(String(b.current||''),u.password_hash)))return J({error:'Current password is wrong'},400);
      if(String(b.next||'').length<10||b.next!==b.again)return J({error:'New password must be at least 10 characters and both boxes must match'},400);if(String(b.next).length>100)return J({error:'Password is too long'},400);await query('UPDATE users SET password_hash=? WHERE id=?',[await bcrypt.hash(String(b.next),12),me.id]);const [nu]=await query('SELECT * FROM users WHERE id=?',[me.id]);await setSession(nu);return J({msg:'Password changed'});}
    return J({error:'Bad request'},400);
  }catch(e){return e&&String(e.message).includes('Duplicate')?J({error:'Already used'},400):answer(e,fail);}
}
