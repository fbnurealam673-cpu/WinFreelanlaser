// ID cleaning + map link helper
export const ids=(o={})=>{const c=(v,r)=>{v=String(v||'').trim();return r.test(v)?v:''};return {ga:c(o.ga,/^G-[A-Z0-9]+$/i),gtm:c(o.gtm,/^GTM-[A-Z0-9]+$/i),pixel:c(o.pixel,/^\d{8,20}$/)};};
// accepts the whole meta tag or only the code
export const gsc=v=>{v=String(v||'').trim();const m=v.match(/content=["']([^"']+)/);v=m?m[1]:v;return /^[\w-]{10,100}$/.test(v)?{google:v}:undefined;};
// accepts iframe code, embed link, or a plain address
export const mapSrc=v=>{v=String(v||'').trim();const m=v.match(/src=["']([^"']+)/);if(m)v=m[1];if(!v)return '';if(/^https:\/\/www\.google\.com\/maps/.test(v))return v;if(/^https?:/i.test(v))return '';return 'https://www.google.com/maps?q='+encodeURIComponent(v)+'&output=embed';};

// title, description, canonical address and share picture for one page
export function seo({title,description,url,images=[],site,noindex,type='website',verify,icon}){
  description=description?String(description).replace(/\s+/g,' ').trim().slice(0,300):undefined;images=images.filter(Boolean);
  return {title,description,alternates:url?{canonical:url}:undefined,robots:noindex?{index:false,follow:false}:undefined,verification:verify,icons:icon?{icon}:undefined,
    openGraph:{title,description,url,siteName:site,type,images:images.length?images:undefined},twitter:{card:images.length?'summary_large_image':'summary',title,description,images:images.length?images.map(i=>i.url||i):undefined}};}
export const ldJson=o=>({__html:JSON.stringify(o).replace(/</g,'\\u003c')});
// Google product data (price, stock, pictures)
export function productLd({name,description,images,sku,brand,price,inStock,url,crumbs}){
  const g=[{'@type':'Product',name,description:description||undefined,image:images,sku:String(sku),brand:{'@type':'Brand',name:brand},...(price?{offers:{'@type':'Offer',url,priceCurrency:'BDT',price:Number(price),availability:'https://schema.org/'+(inStock?'InStock':'OutOfStock')}}:{})}];
  if(crumbs)g.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:u}))});
  return {'@context':'https://schema.org','@graph':g};}
