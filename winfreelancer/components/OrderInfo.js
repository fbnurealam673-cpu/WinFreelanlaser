import {taka} from '@/lib/status';
// What the customer typed and ordered, so they can check it. This is not an invoice.
export default function OrderInfo({v}){
  const row=(l,x)=><div className="flex justify-between gap-4 py-2"><dt className="text-gray-500 shrink-0">{l}</dt><dd className="font-semibold text-right whitespace-pre-line break-words min-w-0">{x}</dd></div>;
  return <div className="text-left border rounded-xl p-4 text-sm"><dl className="divide-y">{row('নাম',v.to.name)}{row('মোবাইল',v.to.phone)}{row('ঠিকানা',v.to.address)}{row('পেমেন্ট',v.pay)}{v.rows.map(r=><div key={r.id}>{row(`${r.title}${r.variant?` (${r.variant})`:''} × ${r.qty}`,taka(r.price*r.qty))}</div>)}{row('মোট',taka(v.total))}</dl></div>;
}
