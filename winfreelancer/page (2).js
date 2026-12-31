import HomeView from '@/components/HomeView';import {redirect} from 'next/navigation';import {getSettings} from '@/lib/settings';
export const dynamic='force-dynamic';
export const metadata={title:'সেলার হোন',description:'আমাদের প্যাকেজ দেখে সেলার হিসেবে রেজিস্টার করুন।'};
export default async function Page({searchParams}){if((await getSettings()).h_show_pkg!=='1')redirect('/register');return <HomeView only="pkg" searchParams={searchParams}/>;}
