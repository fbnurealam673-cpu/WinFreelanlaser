import {notFound,redirect} from 'next/navigation';import Link from 'next/link';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';import {ensureCols} from '@/lib/ensure';import {PANEL} from '@/lib/roles';import {orderInvoices} from '@/lib/invoice-data';import InvoiceSheet from '@/components/InvoiceSheet';import PrintButton from '@/components/PrintButton';
// Invoice inside the Student / Vendor and Reseller dashboard. An owner only sees orders of their own shop.
export default async function ShopInvoice({id,role}){
  const me=await getSession();if(me?.role!==role)redirect(me?PANEL[me.role]:'/login?as='+role);
  await ensureCols();const [s]=await query('SELECT id FROM stores WHERE owner_id=?',[me.id]);if(!s||!/^\d{1,9}$/.test(id))notFound();
  const [v]=await orderInvoices([id],s.id);if(!v)notFound();
  return <div className="min-h-screen bg-gray-100 px-3 py-6"><div className="no-print max-w-[800px] mx-auto flex justify-between gap-3 mb-4"><Link href={PANEL[role]+'?tab=orders'} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold">← Orders</Link><PrintButton style={{background:v.from.color}}/></div><InvoiceSheet v={v}/></div>;
}
