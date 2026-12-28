import ShopInvoice from '@/components/ShopInvoice';
export const dynamic='force-dynamic';export const metadata={title:'Invoice',robots:{index:false}};
export default function Page({params}){return <ShopInvoice id={params.id} role="reseller"/>;}
