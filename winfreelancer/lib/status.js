// Order steps. Used by the server and by the dashboards.
export const ORDER=[['pending','New','bg-amber-100 text-amber-700'],['confirmed','Confirmed','bg-sky-100 text-sky-700'],['invoiced','Invoiced','bg-blue-100 text-blue-700'],['hold','Hold','bg-orange-100 text-orange-700'],['unmatch','Unmatch','bg-fuchsia-100 text-fuchsia-700'],['shipped','In courier','bg-indigo-100 text-indigo-700'],['partial','Partial delivered','bg-teal-100 text-teal-700'],['delivered','Complete','bg-emerald-100 text-emerald-700'],['cancelled','Cancelled','bg-rose-100 text-rose-700'],['returned','Returned','bg-slate-200 text-slate-700']];
export const label=s=>(ORDER.find(x=>x[0]===s)||EXCHANGE.find(x=>x[0]===s)||[0,s])[1];
export const tone=s=>(ORDER.find(x=>x[0]===s)||EXCHANGE.find(x=>x[0]===s)||[0,0,'bg-slate-100 text-slate-600'])[2];
// what admin may do next
export const FLOW={pending:['confirmed','invoiced','hold','unmatch','cancelled'],confirmed:['invoiced','hold','unmatch','cancelled'],invoiced:['shipped','hold','unmatch','cancelled'],shipped:['delivered','partial','returned','hold'],partial:['delivered','returned'],delivered:['returned'],hold:['pending','invoiced','cancelled'],unmatch:['pending','invoiced','cancelled'],cancelled:['pending'],returned:[]};
// what a shop owner may do. full = admin allowed shops to finish orders themselves (Admin > Payment settings)
export const SHOP_FLOW=full=>({pending:['confirmed','hold','cancelled'],confirmed:['hold','cancelled',...(full?['shipped']:[])],hold:['confirmed','cancelled'],...(full?{invoiced:['shipped'],shipped:['delivered','returned']}:{})});
export const SOLD="('delivered','partial')"; // orders that count as sold (money is earned)
export const OPEN="('confirmed','invoiced','shipped','delivered','partial')";
export const EXCHANGE=[['new','New','bg-amber-100 text-amber-700'],['invoiced','Invoiced','bg-blue-100 text-blue-700'],['hold','Hold','bg-orange-100 text-orange-700'],['courier','In courier','bg-indigo-100 text-indigo-700'],['complete','Complete','bg-emerald-100 text-emerald-700'],['cancelled','Cancelled','bg-rose-100 text-rose-700']];
export const EX_FLOW={new:['invoiced','hold','cancelled'],hold:['new','invoiced','cancelled'],invoiced:['courier','cancelled'],courier:['complete'],complete:[],cancelled:[]};
export const COURIERS=['Steadfast','Pathao','RedX','Paperfly','Sundarban','Own delivery'];
export const invNo=id=>'INV-'+String(id).padStart(6,'0');
export const taka=n=>(Number(n)<0?'-':'')+'৳'+Math.abs(Number(n||0)).toLocaleString('en-US');
