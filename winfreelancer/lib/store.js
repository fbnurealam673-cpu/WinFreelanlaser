import {query} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {orderGroups} from '@/lib/slug';import {onMainHost,storeUrl} from '@/lib/site';import {cache} from 'react';const hj=v=>{try{return v?JSON.parse(v):{}}catch{return {}}};
const list=t=>String(t||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
// cache(): the page and its SEO tags share one database read
export const getStore=cache(async function getStore(slug){
  await ensureCols();
  const key=decodeURIComponent(slug);
  const [s]=await query("SELECT * FROM stores WHERE (slug=? OR custom_domain=?) AND approval_status='approved'",[key,key]);if(!s)return null;
  const [u]=await query('SELECT email FROM users WHERE id=?',[s.owner_id]);
  const pages=await query('SELECT id,title,slug,content FROM store_pages WHERE store_id=? ORDER BY sort_order,id',[s.id]);
  const rows=await query("SELECT p.id,p.in_stock,p.stock_qty,p.sizes,p.colors,p.is_new,c.slug cat_slug,pc.slug parent_slug,(SELECT COALESCE(SUM(oi.qty),0) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE oi.product_id=p.id AND o.store_id=sp.store_id AND o.status NOT IN ('cancelled','returned')) sold,COALESCE(sp.title,p.title_en) title_en,sp.image own,p.image base,p.gallery gal,COALESCE(sp.description,p.description_en) description_en,p.suggested_price,sp.sell_price,COALESCE(sp.meta_title,p.meta_title) meta_title,COALESCE(sp.meta_description,p.meta_description) meta_description,COALESCE(sp.image_alt,p.image_alt) image_alt,COALESCE(c.name_bn,c.name_en,'অন্যান্য') cat FROM store_products sp JOIN products p ON p.id=sp.product_id LEFT JOIN categories c ON c.id=COALESCE(sp.category_id,p.category_id) LEFT JOIN categories pc ON pc.id=c.parent_id WHERE sp.store_id=? AND sp.is_active=1 AND p.is_active=1 ORDER BY p.id DESC",[s.id]);
  const products=rows.map(p=>{const gl=v=>{if(Array.isArray(v))return v;try{return JSON.parse(v)||[]}catch{return list(v)}},own=list(p.own),images=own.length?own:[...new Set([...list(p.base),...gl(p.gal)])];return {...p,own:undefined,base:undefined,gal:undefined,sold:Number(p.sold),in_stock:p.in_stock&&p.stock_qty!==0?1:0,sizes:list(p.sizes),colors:list(p.colors),images,image:images[0]||''};});
  // Category menu: only categories that have a product in this shop. A main category also counts its sub categories.
  const all=await query('SELECT id,parent_id,slug,COALESCE(name_bn,name_en) name FROM categories ORDER BY name_en'),cnt=c=>products.filter(p=>p.cat_slug===c.slug||p.parent_slug===c.slug).length;
  const cats=all.filter(c=>!c.parent_id||!all.some(x=>x.id===c.parent_id)).map(c=>({slug:c.slug,name:c.name,n:cnt(c),sub:all.filter(x=>x.parent_id===c.id).map(x=>({slug:x.slug,name:x.name,n:cnt(x)})).filter(x=>x.n)})).filter(c=>c.n);
  const none=products.filter(p=>!p.cat_slug).length;if(none)cats.push({slug:'other',name:'অন্যান্য',n:none,sub:[]});
  let pay=s.payment_methods;if(typeof pay==='string')try{pay=JSON.parse(pay)}catch{pay=null}
  // base = '' on the shop's own address, '/store/name' when it is opened through the main website
  const pub={base:onMainHost()?'/store/'+s.slug:'',url:storeUrl(s),track:{ga:s.ga_id,gtm:s.gtm_id,pixel:s.pixel_id},gsc:s.gsc_code,home:hj(s.home_json),slug:s.slug,brand:s.brand_name||s.store_name,metaTitle:s.meta_title,metaDesc:s.meta_description,logo:s.logo_url,color:s.primary_color,fcolor:s.footer_color,hero:s.hero_image,heroList:list(s.hero_image),title:s.hero_title,sub:s.hero_subtitle,footer:s.footer_text,ticker:String(s.ticker||'').split('\n').map(x=>x.trim()).filter(Boolean),phone:s.contact_phone,email:s.contact_email||u?.email,address:s.contact_address,pay:Array.isArray(pay)&&pay.length?pay:['COD'],fb:s.facebook_url,tt:s.tiktok_url,ig:s.instagram_url,pages,cats,contact:hj(s.contact_json)};
  return {s:pub,products,groups:orderGroups(products,pub.home)};
});
