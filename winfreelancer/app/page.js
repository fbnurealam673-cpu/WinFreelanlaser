import HomeView from '@/components/HomeView';import {getSettings} from '@/lib/settings';import {gsc,seo} from '@/lib/seo';import {origin,abs} from '@/lib/site';import {BRAND,LOGO,ICON} from '@/lib/config';
export const dynamic='force-dynamic';
export async function generateMetadata(){const S=await getSettings();return seo({title:S.meta_title||S.site_name||BRAND,description:S.meta_description||S.hero_sub,url:origin(),site:S.site_name||BRAND,images:[abs(S.hero_image||S.logo||LOGO)],verify:gsc(S.gsc_code),icon:S.favicon||ICON});}
export default async function Home({searchParams}){const S=await getSettings();
  const ld={'@context':'https://schema.org','@type':'Organization',name:S.site_name||BRAND,url:origin(),logo:abs(S.logo||LOGO),telephone:S.phone||undefined,email:S.email||undefined,sameAs:[S.fb_url,S.tg_url,S.wa_channel].filter(Boolean)};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/><HomeView searchParams={searchParams}/></>;}
