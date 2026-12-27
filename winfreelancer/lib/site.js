import {headers} from 'next/headers';
// Address of the website that is being visited right now, e.g. https://shop.com
export function origin(){const h=headers(),host=(h.get('x-forwarded-host')||h.get('host')||'localhost').split(',')[0].trim(),local=/^(localhost|127\.|\[::1\])|\.localhost(:|$)|^\d+\.\d+\.\d+\.\d+/.test(host);
  return (local?'http':'https')+'://'+host;}
const bare=v=>String(v||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim();
const noPort=v=>bare(v).replace(/:\d+$/,'');
// true when the visitor is on the main website address (not on a shop's own subdomain or domain)
export function onMainHost(){const h=headers(),host=noPort((h.get('x-forwarded-host')||h.get('host')||'').split(',')[0]),root=noPort(process.env.ROOT_DOMAIN);
  return !host||!root||host==='localhost'||host.startsWith('127.')||host===root||host.endsWith('.vercel.app');}
// The shop's public address. On a computer (localhost) and on *.vercel.app subdomains do not exist, so /store/name is used.
export function storeUrl(s){const root=bare(process.env.ROOT_DOMAIN),r=noPort(root);
  if(s.custom_domain)return 'https://'+s.custom_domain;
  if(!r||r==='localhost'||r.startsWith('127.')||r.endsWith('.vercel.app'))return onMainHost()?origin()+'/store/'+s.slug:origin();
  return 'https://'+s.slug+'.'+root;}
export const abs=(u,o=origin())=>!u?undefined:/^https?:\/\//i.test(u)?u:o+(u.startsWith('/')?u:'/'+u);
