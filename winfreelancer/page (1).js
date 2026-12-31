import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import {query} from '@/lib/db';import AuthShell from '@/components/AuthShell';import RegisterForm from '@/components/RegisterForm';
export const dynamic='force-dynamic';
export const metadata={title:'একাউন্ট খুলুন',description:'স্টুডেন্ট, ভেন্ডর বা রিসেলার হিসেবে ফ্রিতে একাউন্ট খুলুন।'};
export default async function Register({searchParams}){
  const as=searchParams?.as==='reseller'?'reseller':'seller',S=await getSettings(),name=S.site_name||BRAND;
  const districts=await query('SELECT id,name_en,name_bn FROM districts ORDER BY name_en');
  const pkgOn=S.h_show_pkg==='1',packages=pkgOn?await query('SELECT * FROM packages WHERE is_active=1 ORDER BY sort_order'):[];
  return <AuthShell S={S} name={name} action={['/login'+(as==='reseller'?'?as=reseller':''),'লগইন']}><h1 className="text-3xl font-semibold text-center mt-7">একাউন্ট খুলুন</h1>
    <RegisterForm as={as} districts={districts} packages={packages} pkgOn={packages.length>0} defaultRef={String(searchParams?.ref||'').slice(0,40)}/></AuthShell>;
}
