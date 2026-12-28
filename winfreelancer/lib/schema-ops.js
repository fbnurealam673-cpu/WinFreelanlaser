// Extra tables and columns for orders, courier, exchange, wallet, purchase, stock, employees ... (the old "Are You Ready" dashboard).
// lib/ensure.js runs this once automatically, so an older database is upgraded without any manual work.
export const OPS_VERSION='2';
export const ORDER_ENUM="ENUM('pending','confirmed','invoiced','hold','unmatch','shipped','partial','delivered','cancelled','returned')";
export const OPS_COLS=[
  ['orders','discount','INT NOT NULL DEFAULT 0'],['orders','coupon_code','VARCHAR(40) NULL'],['orders','courier_name','VARCHAR(60) NULL'],['orders','tracking_no','VARCHAR(80) NULL'],
  ['orders','status_note','VARCHAR(255) NULL'],['orders','invoiced_at','DATETIME NULL'],['orders','shipped_at','DATETIME NULL'],['orders','delivered_at','DATETIME NULL'],
  ['order_items','variant','VARCHAR(80) NULL'],['order_items','stock_taken','TINYINT(1) NOT NULL DEFAULT 0'],['order_items','qty_returned','INT NOT NULL DEFAULT 0'],
  ['products','stock_qty','INT NULL'],['products','brand_id','INT NULL'],['products','sizes','VARCHAR(255) NULL'],['products','colors','VARCHAR(255) NULL'],
  ['categories','parent_id','INT NULL'],['stores','contact_json','TEXT NULL'],['users','role_id','INT NULL'],
  ['categories','store_id','INT NULL'],['store_products','category_id','INT NULL'],['products','sku','VARCHAR(60) NULL'],
];
const T=(n,b)=>`CREATE TABLE IF NOT EXISTS ${n} (id INT AUTO_INCREMENT PRIMARY KEY, ${b}, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4`;
export const OPS_TABLES=[
  T('order_log','order_id INT NOT NULL, from_status VARCHAR(12) NULL, to_status VARCHAR(12) NOT NULL, note VARCHAR(255) NULL, by_name VARCHAR(120) NULL, INDEX(order_id)'),
  T('exchanges',"order_id INT NOT NULL, item_id INT NOT NULL, old_product_id INT NOT NULL, new_product_id INT NOT NULL, qty INT NOT NULL DEFAULT 1, reason VARCHAR(255) NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'new', difference INT NOT NULL DEFAULT 0, fee INT NOT NULL DEFAULT 0, stock_taken TINYINT(1) NOT NULL DEFAULT 0, grading VARCHAR(12) NULL, courier_name VARCHAR(60) NULL, tracking_no VARCHAR(80) NULL, note VARCHAR(255) NULL, completed_at DATETIME NULL, INDEX(status), INDEX(order_id)"),
  T('payout_requests',"store_id INT NOT NULL, amount INT NOT NULL, method VARCHAR(30) NOT NULL, account VARCHAR(160) NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'pending', trx VARCHAR(80) NULL, note VARCHAR(255) NULL, done_at DATETIME NULL, INDEX(store_id,status), INDEX(status)"),
  T('store_adjustments',"store_id INT NOT NULL, kind VARCHAR(8) NOT NULL, amount INT NOT NULL, reason VARCHAR(255) NOT NULL, by_name VARCHAR(120) NULL, INDEX(store_id)"),
  T('tickets',"store_id INT NOT NULL, subject VARCHAR(160) NOT NULL, priority VARCHAR(10) NOT NULL DEFAULT 'medium', status VARCHAR(12) NOT NULL DEFAULT 'open', updated_at DATETIME NULL, INDEX(store_id), INDEX(status)"),
  T('ticket_msgs','ticket_id INT NOT NULL, from_admin TINYINT(1) NOT NULL DEFAULT 0, by_name VARCHAR(120) NULL, body TEXT NOT NULL, INDEX(ticket_id)'),
  T('reviews',"store_id INT NOT NULL, product_id INT NOT NULL, order_id INT NOT NULL, name VARCHAR(120) NOT NULL, r_product TINYINT NOT NULL, r_store TINYINT NOT NULL, r_delivery TINYINT NOT NULL, body VARCHAR(1000) NULL, reply VARCHAR(1000) NULL, status VARCHAR(10) NOT NULL DEFAULT 'live', UNIQUE KEY one_review (order_id,product_id), INDEX(store_id,product_id,status)"),
  T('coupons',"store_id INT NOT NULL, code VARCHAR(40) NOT NULL, kind VARCHAR(8) NOT NULL DEFAULT 'percent', value INT NOT NULL, min_spend INT NOT NULL DEFAULT 0, max_uses INT NULL, used INT NOT NULL DEFAULT 0, ends_on DATE NULL, is_active TINYINT(1) NOT NULL DEFAULT 1, UNIQUE KEY one_code (store_id,code)"),
  "CREATE TABLE IF NOT EXISTS store_stats (store_id INT NOT NULL, day DATE NOT NULL, kind VARCHAR(10) NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY(store_id,day,kind))",
  T('suppliers','name VARCHAR(160) NOT NULL, contact_name VARCHAR(120) NULL, phone VARCHAR(30) NULL, email VARCHAR(150) NULL, address VARCHAR(255) NULL, tin VARCHAR(60) NULL, contract_end DATE NULL, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('purchases',"supplier_id INT NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'ordered', total INT NOT NULL DEFAULT 0, paid INT NOT NULL DEFAULT 0, supplier_invoice VARCHAR(80) NULL, expected_on DATE NULL, note VARCHAR(255) NULL, received_at DATETIME NULL, INDEX(supplier_id), INDEX(status)"),
  'CREATE TABLE IF NOT EXISTS purchase_items (id INT AUTO_INCREMENT PRIMARY KEY, purchase_id INT NOT NULL, product_id INT NOT NULL, qty INT NOT NULL, received INT NOT NULL DEFAULT 0, unit_cost INT NOT NULL, INDEX(purchase_id), INDEX(product_id))',
  T('return_types','name VARCHAR(100) NOT NULL, description VARCHAR(255) NULL, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('purchase_returns','supplier_id INT NOT NULL, purchase_id INT NULL, product_id INT NOT NULL, type_id INT NULL, qty INT NOT NULL, unit_cost INT NOT NULL, note VARCHAR(255) NULL, INDEX(supplier_id), INDEX(product_id)'),
  T('stock_moves','product_id INT NOT NULL, qty INT NOT NULL, kind VARCHAR(20) NOT NULL, ref VARCHAR(60) NULL, note VARCHAR(255) NULL, balance INT NOT NULL, by_name VARCHAR(120) NULL, INDEX(product_id,id), INDEX(kind)'),
  T('brands','name VARCHAR(100) NOT NULL, logo VARCHAR(255) NULL, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('sizes','name VARCHAR(40) NOT NULL, sort_order INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('colors',"name VARCHAR(40) NOT NULL, hex VARCHAR(9) NOT NULL DEFAULT '#000000', is_active TINYINT(1) NOT NULL DEFAULT 1"),
  T('wholesale_orders',"customer VARCHAR(160) NOT NULL, phone VARCHAR(30) NOT NULL, address VARCHAR(255) NULL, status VARCHAR(12) NOT NULL DEFAULT 'new', subtotal INT NOT NULL DEFAULT 0, discount INT NOT NULL DEFAULT 0, shipping INT NOT NULL DEFAULT 0, total INT NOT NULL DEFAULT 0, paid INT NOT NULL DEFAULT 0, note VARCHAR(255) NULL, INDEX(status)"),
  'CREATE TABLE IF NOT EXISTS wholesale_items (id INT AUTO_INCREMENT PRIMARY KEY, wholesale_id INT NOT NULL, product_id INT NOT NULL, qty INT NOT NULL, unit_price INT NOT NULL, stock_taken TINYINT(1) NOT NULL DEFAULT 0, INDEX(wholesale_id), INDEX(product_id))',
  T('branches','name VARCHAR(120) NOT NULL, code VARCHAR(30) NULL, address VARCHAR(255) NULL, phone VARCHAR(30) NULL, manager VARCHAR(120) NULL, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('batches',"branch_id INT NULL, name VARCHAR(120) NOT NULL, code VARCHAR(40) NULL, instructor VARCHAR(120) NULL, starts_on DATE NULL, ends_on DATE NULL, capacity INT NOT NULL DEFAULT 50, status VARCHAR(12) NOT NULL DEFAULT 'active', INDEX(branch_id)"),
  T('batch_students',"batch_id INT NOT NULL, store_id INT NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'enrolled', UNIQUE KEY one_seat (batch_id,store_id), INDEX(store_id)"),
  T('employees','name VARCHAR(120) NOT NULL, phone VARCHAR(30) NULL, code VARCHAR(30) NULL, designation VARCHAR(100) NULL, branch_id INT NULL, base_salary INT NOT NULL DEFAULT 0, joined_on DATE NULL, is_active TINYINT(1) NOT NULL DEFAULT 1'),
  T('commissions',"employee_id INT NOT NULL, amount INT NOT NULL, month CHAR(7) NOT NULL, note VARCHAR(255) NULL, status VARCHAR(10) NOT NULL DEFAULT 'pending', INDEX(employee_id,month)"),
  T('penalties',"employee_id INT NOT NULL, amount INT NOT NULL, month CHAR(7) NOT NULL, reason VARCHAR(255) NOT NULL, status VARCHAR(10) NOT NULL DEFAULT 'pending', INDEX(employee_id,month)"),
  "CREATE TABLE IF NOT EXISTS salary_sheets (month CHAR(7) PRIMARY KEY, status VARCHAR(10) NOT NULL DEFAULT 'draft', closed_at DATETIME NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)",
  'CREATE TABLE IF NOT EXISTS salary_lines (month CHAR(7) NOT NULL, employee_id INT NOT NULL, name VARCHAR(120) NOT NULL, designation VARCHAR(100) NULL, branch VARCHAR(120) NULL, base INT NOT NULL, commission INT NOT NULL, penalty INT NOT NULL, net INT NOT NULL, PRIMARY KEY(month,employee_id))',
  T('staff_roles','name VARCHAR(80) NOT NULL UNIQUE, perms TEXT NULL'),
];
