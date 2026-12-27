import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import AuthShell from '@/components/AuthShell';import LoginForm from '@/components/LoginForm';
export const dynamic='force-dynamic';
export const metadata={title:'লগইন',robots:{index:false}};
export default async function Login({searchParams}){
  const S=await getSettings(),name=S.site_name||BRAND,as=['seller','reseller','admin'].includes(searchParams?.as)?searchParams.as:'seller';
  return <AuthShell S={S} name={name} action={[as==='reseller'?'/register?as=reseller':'/register','একাউন্ট খুলুন']}><h1 className="text-3xl font-semibold text-center mt-7">লগইন করুন</h1><LoginForm as={as}/></AuthShell>;
}
