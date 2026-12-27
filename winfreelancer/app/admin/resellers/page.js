import {need} from '@/lib/perm';import AccountList from '@/components/AccountList';
export const dynamic='force-dynamic';
export default async function Page({searchParams}){await need('accounts');return <AccountList st={searchParams?.st} role="reseller"/>;}
