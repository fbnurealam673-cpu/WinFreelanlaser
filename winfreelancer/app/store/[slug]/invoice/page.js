import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';import FindInvoice from '@/components/FindInvoice';
export const dynamic='force-dynamic';
export const metadata={title:'অর্ডার ও ইনভয়েস খুঁজুন',robots:{index:false}};
export default async function Find({params}){const d=await getStore(params.slug);if(!d)notFound();return <StoreShell s={d.s}><FindInvoice slug={d.s.slug} base={d.s.base||''} color={d.s.color||'#1d4ed8'}/></StoreShell>;}
