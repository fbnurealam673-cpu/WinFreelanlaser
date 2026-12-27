// SEO friendly product address: /product/12-portable-laptop-stand  (only the number is used to find the product)
export const pslug=p=>{const t=String(p.title_en||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');return p.id+(t?'-'+t:'');};
export const pid=v=>{const m=/^(\d{1,9})(-|$)/.exec(String(v||''));return m?+m[1]:0;};
// WhatsApp link from any way of writing a Bangladeshi number
export const waNum=v=>{const n=String(v||'').replace(/\D/g,'');return n.length===11&&n[0]==='0'?'88'+n:n;};
export const sl=g=>'cat-'+[...String(g)].reduce((a,ch)=>(a*31+ch.codePointAt(0))>>>0,7).toString(36);
// Which products belong to one home page section. src: new | best | sale | all | pick | cat:slug
export const inCat=(p,slug)=>slug==='other'?!p.cat_slug:p.cat_slug===slug||p.parent_slug===slug;
export function sectionItems(sec,products){const src=String(sec.src||'all'),n=Math.min(Math.max(parseInt(sec.count)||12,1),60);let l=products;
  if(src.startsWith('cat:'))l=l.filter(p=>inCat(p,src.slice(4)));
  else if(src==='best')l=l.filter(p=>p.sold>0).sort((a,b)=>b.sold-a.sold);
  else if(src==='sale')l=l.filter(p=>p.suggested_price>p.sell_price);
  else if(src==='pick'){const ids=sec.ids||[];l=ids.map(i=>l.find(p=>p.id===i)).filter(Boolean);}
  return l.slice(0,n);}
// The sections of a home page. Until the owner saves their own list, every category is one section (as before).
export function homeSections(home,cats){if(Array.isArray(home?.sections))return home.sections;const cf=home?.cats||{};
  return cats.map((c,i)=>{const o=cf[c.name]||{};return {id:'c-'+c.slug,title:o.title||c.name,src:'cat:'+c.slug,count:30,layout:o.layout==='grid'?'grid':'row',show:o.show!==false,ids:[],_o:(o.order||0)||999,_i:i};}).sort((a,b)=>a._o-b._o||a._i-b._i).map(({_o,_i,...x})=>x);}
export function orderGroups(products,home){const cf=home?.cats||{};return [...new Set(products.map(p=>p.cat))].filter(g=>cf[g]?.show!==false).sort((a,b)=>((cf[a]?.order||0)||999)-((cf[b]?.order||0)||999));}
