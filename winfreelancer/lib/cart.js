// The cart lives in the visitor's browser: { "12": 2, "15|Red / XL": 1 }  (product id, and the chosen colour / size)
export const getCart=s=>{try{return JSON.parse(localStorage.getItem('cart_'+s)||'{}')}catch{return{}}};
export const setCart=(s,c)=>{localStorage.setItem('cart_'+s,JSON.stringify(c));window.dispatchEvent(new Event('cartchange'));};
export const lines=(cart,products)=>Object.entries(cart||{}).map(([key,qty])=>{const [id,...v]=key.split('|'),p=products.find(x=>x.id===+id);return p&&qty>0?{key,p,qty,variant:v.join('|')}:null;}).filter(Boolean);
// one small visitor counter for the shop owner's Analytics page (no personal data)
export const track=(slug,kind)=>{try{if(kind!=='product'){const k='t_'+slug+'_'+kind;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}
  fetch('/api/public',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'track',slug,kind})}).catch(()=>{});}catch{}};
