// Form fields (cod, bkash_on, bkash_num, nagad_on, nagad_num) -> the list saved in stores.payment_methods
export function payList(b){
  const num=v=>String(v||'').replace(/[\s+-]/g,'').replace(/^88/,''),list=[];
  if(b.cod)list.push('COD');
  for(const [k,n] of [['bkash','bKash'],['nagad','Nagad']])if(b[k+'_on']){const x=num(b[k+'_num']);if(!/^01\d{9}$/.test(x))return {error:n+' number must be 11 digits, like 01XXXXXXXXX'};list.push(n+' '+x);}
  return list.length?{list}:{error:'Turn on at least one payment method'};
}
