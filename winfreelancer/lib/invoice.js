import crypto from 'crypto';
// Private link of one invoice: /invoice/12?k=...  Nobody can open another customer's invoice by changing the number.
export const invoiceKey=id=>crypto.createHmac('sha256',process.env.JWT_SECRET||'dev-secret').update('invoice:'+id).digest('hex').slice(0,24);
export const invoiceOk=(id,k)=>{const a=Buffer.from(invoiceKey(id)),b=Buffer.from(String(k||''));return a.length===b.length&&crypto.timingSafeEqual(a,b);};
export const invoicePath=id=>`/invoice/${id}?k=${invoiceKey(id)}`;
