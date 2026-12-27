import '@fontsource/hind-siliguri/400.css';import '@fontsource/hind-siliguri/600.css';import '@fontsource/hind-siliguri/700.css';import './globals.css';
import {BRAND,ICON} from '@/lib/config';import {getSettings} from '@/lib/settings';
export const viewport={width:'device-width',initialScale:1};
export async function generateMetadata(){const S=await getSettings();return {title:S.meta_title||S.site_name||BRAND,description:S.meta_description||undefined,icons:{icon:S.favicon||ICON}};}
export default function RootLayout({children}){return <html lang="bn"><body className="bg-gray-50 text-gray-900">{children}</body></html>}
