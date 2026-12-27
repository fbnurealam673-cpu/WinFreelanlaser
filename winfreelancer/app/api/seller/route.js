import {guard,readJson,fail,str,int,color,safeUrl,safeUrls,domainOk} from '@/lib/security';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';import {isShop} from '@/lib/roles';import {gsc,ids} from '@/lib/seo';import {ensureCols} from '@/lib/ensure';import {setOrderStatus} from '@/lib/orders';import {getSettings} from '@/lib/settings';import {answer} from '@/lib/errors';
const J=(o,s=200)=>Response.json(o,{status:s});
const slugify=t=>(String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'page')+'-'+Math.random().toString(36).slice(2,6);
export async function POST(req){
  const _g=guard(req,'seller',120,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);
  if(!isShop(me?.role))return J({error:'Login required'},401);
  try{
    const [s]=await query('SELECT id,store_name FROM stores WHERE owner_id=?',[me.id]);
    if(!s)return J({error:'Store not found'},404);
    if(b.op==='product'){
      await ensureCols();
      const price=int(b.price,0,10000000);if(price===null)return J({error:'Please enter a valid price'},400);
      const [w]=await query('SELECT wholesale_price FROM products WHERE id=?',[int(b.product,1,1e9,0)]);
      if(!w)return J({error:'Product not found'},404);
      if(price<w.wholesale_price)return J({error:'Price cannot be lower than the wholesale price ('+w.wholesale_price+'৳)'},400);
      const imgs=safeUrls([b.main,b.gallery].filter(Boolean).join('\n'),12);
      await query('UPDATE store_products SET sell_price=?,title=?,image=?,description=? WHERE store_id=? AND product_id=?',[price,str(b.title,200)||null,imgs,str(b.desc,5000)||null,s.id,int(b.product,1,1e9,0)]);await query('UPDATE store_products SET meta_title=?,meta_description=?,image_alt=? WHERE store_id=? AND product_id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,str(b.image_alt,200)||null,s.id,int(b.product,1,1e9,0)]);return J({msg:'Product updated'});}
    await ensureCols();
    // social links must be real http(s) addresses
    const url=v=>{v=String(v||'').trim();if(!v)return null;v=/^https?:\/\//i.test(v)?v:'https://'+v;return safeUrl(v);};
    if(b.op==='design'){await query('UPDATE stores SET brand_name=?,logo_url=?,primary_color=?,footer_color=?,footer_text=?,ticker=? WHERE id=?',[str(b.brand,120)||null,safeUrl(b.logo),color(b.color,'#1d4ed8'),color(b.fcolor),str(b.footer,255)||null,str(b.ticker,2000)||null,s.id]);return J({msg:'Store design saved'});}
    if(b.op==='contact'){await query('UPDATE stores SET facebook_url=?,tiktok_url=?,instagram_url=? WHERE id=?',[url(b.facebook),url(b.tiktok),url(b.instagram),s.id]);return J({msg:'Social links saved'});}
    if(b.op==='payment'){
      const num=v=>String(v||'').replace(/[\s+-]/g,'').replace(/^88/,'');const list=[];
      if(b.cod)list.push('COD');
      for(const [k,n] of [['bkash','bKash'],['nagad','Nagad']])if(b[k+'_on']){const x=num(b[k+'_num']);if(!/^01\d{9}$/.test(x))return J({error:n+' number must be 11 digits, like 01XXXXXXXXX'},400);list.push(n+' '+x);}
      if(!list.length)return J({error:'Turn on at least one payment method'},400);
      await query('UPDATE stores SET payment_methods=? WHERE id=?',[JSON.stringify(list),s.id]);return J({msg:'Payment settings saved'});}
    if(b.op==='seo'){
      // a wrong ID would silently do nothing, so say it now
      const t=ids({ga:b.ga_id,gtm:b.gtm_id,pixel:b.pixel_id});
      for(const [k,v,n] of [['ga_id',t.ga,'Google Analytics ID looks like G-XXXXXXXXXX'],['gtm_id',t.gtm,'Tag Manager ID looks like GTM-XXXXXXX'],['pixel_id',t.pixel,'Facebook Pixel ID is only numbers'],['gsc_code',gsc(b.gsc_code),'Paste the full Search Console meta tag, or only its code']])if(String(b[k]||'').trim()&&!v)return J({error:n},400);
      const root=(process.env.ROOT_DOMAIN||'').toLowerCase().replace(/:\d+$/,'');
      const d=String(b.domain||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim()||null;
      if(d&&(!domainOk(d)||(root&&(d===root||d.endsWith('.'+root)))))return J({error:'Enter a valid domain like myshop.com'},400);
      await query('UPDATE stores SET meta_title=?,meta_description=?,custom_domain=? WHERE id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,d,s.id]);await query('UPDATE stores SET ga_id=?,gtm_id=?,pixel_id=?,gsc_code=? WHERE id=?',[t.ga||null,t.gtm||null,t.pixel||null,str(gsc(b.gsc_code)?.google,120)||null,s.id]);return J({msg:'Saved'});}
    if(b.op==='addpage'){const title=str(b.title,120);if(!title)return J({error:'Enter a page title'},400);await query('INSERT INTO store_pages(store_id,title,slug,content) VALUES(?,?,?,?)',[s.id,title,slugify(title),str(b.content,20000)]);return J({msg:'Page added'});}
    if(b.op==='delpage'){await query('DELETE FROM store_pages WHERE id=? AND store_id=?',[int(b.id,1,1e9,0),s.id]);return J({});}
    if(b.op==='status'){const S=await getSettings();await setOrderStatus(int(b.id,1,1e9,0),str(b.status,12),{by:s.store_name,shop:s.id,shopFull:S.shop_complete==='1'});return J({msg:'Status updated'});}
    return J({error:'Bad request'},400);
  }catch(e){return e&&String(e.message).includes('Duplicate')?J({error:'This domain is already used'},400):answer(e,fail);}
}
