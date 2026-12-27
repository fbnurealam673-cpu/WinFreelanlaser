import {notFound} from 'next/navigation';import Link from 'next/link';import {getStore} from '@/lib/store';import {invoiceOk} from '@/lib/invoice';import {orderInvoices} from '@/lib/invoice-data';import InvoiceSheet from '@/components/InvoiceSheet';import PrintButton from '@/components/PrintButton';
export const dynamic='force-dynamic';
export const metadata={title:'ইনভয়েস',robots:{index:false,follow:false},referrer:'no-referrer'};
export default async function Invoice({params,searchParams}){
  if(!/^\d{1,9}$/.test(params.id)||!invoiceOk(params.id,searchParams.k))notFound();
  const d=await getStore(params.slug);if(!d)notFound();const [v]=await orderInvoices([params.id]);if(!v||v.slug!==d.s.slug)notFound();
  return <div className="min-h-screen bg-gray-100 px-3 py-6"><div className="no-print max-w-[800px] mx-auto flex justify-between gap-3 mb-4"><Link href={d.s.base||'/'} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold">{d.s.brand}</Link><PrintButton style={{background:v.from.color}}/></div><InvoiceSheet v={v}/></div>;
}
