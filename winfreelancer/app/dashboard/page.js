import StorePanel from '@/components/StorePanel';
export const dynamic='force-dynamic';
export const metadata={title:'Student / Vendor dashboard',robots:{index:false}};
export default function Page({searchParams}){return <StorePanel role="seller" searchParams={searchParams}/>;}
