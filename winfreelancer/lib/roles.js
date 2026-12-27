// The three kinds of accounts.  admin -> /admin   seller (Student / Vendor) -> /dashboard   reseller -> /reseller
export const PANEL={admin:'/admin',seller:'/dashboard',reseller:'/reseller',staff:'/admin'};
export const ROLE_NAME={admin:'Admin',seller:'Student / Vendor',reseller:'Reseller',staff:'Staff'};
// accounts that own a website (a row in the "stores" table)
export const isShop=role=>role==='seller'||role==='reseller';
