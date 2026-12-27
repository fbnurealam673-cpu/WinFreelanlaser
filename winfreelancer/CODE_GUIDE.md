# Where to change what
| I want to change... | Open this |
|---|---|
| Brand name, logo, colors, hero, contact, SEO, WhatsApp number | Admin > Appearance & SEO (no code) |
| Every text of the home page, show/hide sections | Admin > Home page (no code) |
| Package names, prices, features | Admin > Packages (no code) |
| Products, categories, CSV import, images | Admin > Products / Import CSV / Media Library |
| Student / Vendor accounts, payments, domains | Admin > Students / Vendors |
| Reseller accounts | Admin > Resellers |
| Approve or reject reseller products | Admin > Reseller products |
| Fallback texts when nothing is set | lib/config.js |
| Default home page texts (Bangla/English) | lib/home.js |
| Main home page layout | components/HomeView.js (+ components/SiteShell.js, components/HeroArt.js for the animation, app/globals.css ".ha-*") |
| Register / Login pages | app/register/page.js, app/login/page.js |
| Student / Vendor + Reseller dashboard | components/StorePanel.js (one file for both, routes: app/dashboard, app/reseller) |
| Reseller product upload form | components/MyProducts.js, saved by app/api/reseller/route.js |
| Hero with the Bangladesh map (main website) | texts: Admin > Home page > Hero. Code: components/MapHero.js, DistributionMap.js |
| Admin menu | components/AdminNav.js (list MENU) |
| Simple admin lists (supplier, brand, branch, employee...) | lib/res.js |
| Save buttons of orders, courier, purchase, stock, salary... | app/api/ops/route.js |
| Order steps and their names | lib/status.js, lib/orders.js |
| Wallet calculation | lib/wallet.js |
| Invoice design | components/InvoiceSheet.js |
| New seller pages (hero, home sections, contact page, wallet, coupons...) | components/SellerTabs.js, saved by app/api/shop/route.js |
| Shop pages: Home, Shop, Contact, Invoice | app/store/[slug]/, components/StoreFront.js, StoreShell.js |
| Staff permissions | lib/perm.js |
| New tables (created automatically) | lib/schema-ops.js |
| Roles | lib/roles.js |
| SEO tags, Google product data, sitemap | lib/seo.js, lib/sitemap.js |
| WIN logo and colors | lib/config.js, uploads/win-logo.png |
| Vendor website (customer side) | components/StoreFront.js, StoreShell.js, ProductView.js, CartView.js, CheckoutView.js |
| Admin panel | app/admin/* |
| All server actions (save buttons) | app/api/admin, app/api/seller, app/api/reseller, app/api/[action], app/api/order, app/api/media |
| Database connection | .env.local (lib/db.js reads it) |

# Security built in
- Passwords are hashed (bcrypt). Login/registration are rate limited (lib/security.js).
- Every POST/DELETE checks same-origin and is rate limited. All database queries use bound parameters.
- Session cookie is HttpOnly, SameSite=Lax and Secure in production. In production the server refuses a weak JWT_SECRET.
- Uploads: only JPG/PNG/WEBP/GIF/MP4/WEBM, size limited, file content is checked, served with nosniff.
- Security headers: next.config.js.

# Before going live
1. Generate a secret:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"  and put it in .env.local as JWT_SECRET=...
2. Admin > Security: change the admin password.
3. Use HTTPS. (If you must test over plain http on a server IP, set COOKIE_SECURE=0 in .env.local, then remove it.)
