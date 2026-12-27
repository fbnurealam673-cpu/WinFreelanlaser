import {origin} from '@/lib/site';
export const dynamic='force-dynamic';
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/dashboard','/reseller','/api/','/cart','/checkout']},sitemap:origin()+'/sitemap.xml'};}
