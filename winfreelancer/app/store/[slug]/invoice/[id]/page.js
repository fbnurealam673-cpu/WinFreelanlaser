import {notFound} from 'next/navigation';import Link from 'next/link';import {getStore} from '@/lib/store';import {invoiceOk} from '@/lib/invoice';import {orderInvoices} from '@/lib/invoice-data';import StoreShell from '@/components/StoreShell';import OrderInfo from '@/components/OrderInfo';
export const dynamic='force-dynamic';
export const metadata={title:'অর্ডারের তথ্য',robots:{index:false,follow:false},referrer:'no-referrer'};
export default async function Order({params,searchParams}){
  if(!/^\d{1,9}$/.test(params.id)||!invoiceOk(params.id,searchParams.k))notFound();
  const d=await getStore(params.slug);if(!d)notFound();const [v]=await orderInvoices([params.id]);if(!v||v.slug!==d.s.slug)notFound();
  return <StoreShell s={d.s}><div className="max-w-xl mx-auto px-4 py-10"><h1 className="text-2xl font-bold mb-4">অর্ডার #{v.id}</h1><OrderInfo v={v}/><Link href={(d.s.base||'')+'/shop'} className="inline-block mt-5 rounded-lg border border-gray-300 font-semibold px-6 py-3">আরও কিনুন</Link></div></StoreShell>;
}
