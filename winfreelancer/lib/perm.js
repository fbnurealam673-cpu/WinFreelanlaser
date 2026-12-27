import {redirect} from 'next/navigation';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';import {ensureCols} from '@/lib/ensure';
// Parts of the admin panel that a staff role can be given. Roles, staff accounts and Security are always admin only.
export const MODS=[['orders','Orders, courier & exchange'],['accounts','Students, vendors & resellers'],['payments','Payments, payouts & adjustments'],['support','Support tickets'],['reviews','Reviews'],['products','Products, categories, brands & media'],['purchases','Purchases & suppliers'],['inventory','Inventory'],['reports','Reports'],['wholesale','Wholesale'],['employees','Employees & salary'],['branches','Branches & batches'],['site','Website, pages & packages']];
export async function staff(){
  const me=await getSession();if(!me||!['admin','staff'].includes(me.role))return null;await ensureCols();
  const [u]=await query('SELECT u.name,u.email,r.name role_name,r.perms FROM users u LEFT JOIN staff_roles r ON r.id=u.role_id WHERE u.id=?',[me.id]);let perms=[];try{perms=JSON.parse(u?.perms||'[]')}catch{}
  return {...me,name:u?.name||'Admin',email:u?.email,roleName:me.role==='admin'?'Super Admin':u?.role_name||'Staff',perms:me.role==='admin'?MODS.map(m=>m[0]):perms,admin:me.role==='admin'};
}
export const can=(me,mod)=>!!me&&(me.admin||(mod!=='admin'&&me.perms.includes(mod)));
// First line of every admin page: sends the visitor away when the role does not include this part.
export async function need(mod){const me=await staff();if(!me)redirect('/login?as=admin');if(!can(me,mod))redirect('/admin?no=1');return me;}
