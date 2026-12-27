import {query} from '@/lib/db';import {getStore} from '@/lib/store';import {pslug} from '@/lib/slug';
export async function storeMap(slug){const d=await getStore(slug);if(!d)return null;return [{url:d.s.url},{url:d.s.url+'/shop'},{url:d.s.url+'/contact'},...d.s.pages.map(p=>({url:d.s.url+'/page/'+p.slug})),...d.products.map(p=>({url:d.s.url+'/product/'+pslug(p)}))];}
// which shop does this address belong to? (own domain or shopname.maindomain)
export async function hostStore(host){const h=host.replace(/:\d+$/,'').replace(/^www\./,'').toLowerCase(),root=String(process.env.ROOT_DOMAIN||'').replace(/:\d+$/,'').replace(/^www\./,'').toLowerCase();
  const key=root&&h.endsWith('.'+root)?h.slice(0,-root.length-1):h;const [s]=await query("SELECT slug FROM stores WHERE (slug=? OR custom_domain=?) AND approval_status='approved'",[key,h]);return s?.slug||null;}
export const xml=rows=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+rows.map(r=>'<url><loc>'+r.url.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</loc></url>').join('\n')+'\n</urlset>';
