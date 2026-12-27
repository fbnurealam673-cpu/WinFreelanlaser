import {query} from '@/lib/db';import {OPS_COLS,OPS_TABLES,ORDER_ENUM,OPS_VERSION} from '@/lib/schema-ops';
// Adds new columns (and the reseller role) automatically if they are missing. Safe, runs once per server start.
// products.owner_store_id = shop of the reseller who uploaded it (empty = uploaded by admin).
// products.review_status = approved | pending | rejected | deleted. Only approved ones have is_active=1.
const COLS=[['facebook_url','VARCHAR(255) NULL'],['tiktok_url','VARCHAR(255) NULL'],['instagram_url','VARCHAR(255) NULL'],['home_json','TEXT NULL'],['ga_id','VARCHAR(40) NULL'],['gtm_id','VARCHAR(40) NULL'],['pixel_id','VARCHAR(30) NULL'],['gsc_code','VARCHAR(120) NULL']].map(x=>['stores',...x]);
COLS.push(['products','owner_store_id','INT NULL'],['products','review_status',"VARCHAR(12) NOT NULL DEFAULT 'approved'"],['products','review_note','VARCHAR(255) NULL'],['products','edited_at','DATETIME NULL']);
for(const t of ['products','store_products'])COLS.push([t,'meta_title','VARCHAR(160) NULL'],[t,'meta_description','VARCHAR(300) NULL'],[t,'image_alt','VARCHAR(200) NULL']);
// Orders, courier, wallet, purchase, employee ... tables. Skipped when this version is already in the database.
async function ensureOps(){
  await query('CREATE TABLE IF NOT EXISTS main_settings (k VARCHAR(60) PRIMARY KEY, v TEXT NULL)');
  const [v]=await query("SELECT v FROM main_settings WHERE k='ops_v'");if(v?.v===OPS_VERSION)return;
  for(const t of OPS_TABLES)await query(t);
  const have=new Set((await query('SELECT TABLE_NAME t,COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE()')).map(r=>r.t+'.'+r.c));
  for(const [t,c,d] of OPS_COLS)if(!have.has(t+'.'+c))await query(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`).catch(e=>{if(!/Duplicate column/i.test(e.message))throw e;});
  await query(`ALTER TABLE orders MODIFY status ${ORDER_ENUM} NOT NULL DEFAULT 'pending'`);
  await query("ALTER TABLE users MODIFY role ENUM('admin','seller','reseller','staff') NOT NULL DEFAULT 'seller'");
  await query("INSERT INTO main_settings(k,v) VALUES('ops_v',?) ON DUPLICATE KEY UPDATE v=VALUES(v)",[OPS_VERSION]);
}
let done=false;
export async function ensureCols(){
  if(done)return;
  try{
    // one lookup instead of one per column: much faster cold start
    const have=new Set((await query("SELECT TABLE_NAME t,COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('stores','products','store_products')")).map(r=>r.t+'.'+r.c));
    for(const [t,c,d] of COLS)if(!have.has(t+'.'+c))await query(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`);
    const [r]=await query("SELECT COLUMN_TYPE t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='role'");
    if(r&&!String(r.t).includes('reseller'))await query("ALTER TABLE users MODIFY role ENUM('admin','seller','reseller') NOT NULL DEFAULT 'seller'");
    await ensureOps();done=true;
    for(const [n,on] of [['ix_p_active','products(is_active,id)'],['ix_p_cat','products(category_id,is_active,id)'],['ix_oi_product','order_items(product_id)'],['ix_p_owner','products(owner_store_id,review_status)']])
      await query(`CREATE INDEX ${n} ON ${on}`).catch(()=>{}); // already exists
  }catch(e){console.error('ensureCols',e.message);}
}
