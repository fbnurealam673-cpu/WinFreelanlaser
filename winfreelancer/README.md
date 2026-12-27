# WIN Freelancer (Next.js + React + Tailwind CSS + MySQL)

Docker lage na. Lagbe: **Node.js 18.17+** ar **MySQL** (XAMPP holei hobe).

## Chalu korar niyom
1. XAMPP theke **MySQL** (ar Apache) start korun.
2. phpMyAdmin > **Import** > `database/winfreelancer_full.sql` din. Database nijei toiri hobe (`winfreelancer`).
3. `start.bat` e double-click korun. Prothom bar package install hote kichu shomoy lagbe. Tarpor http://localhost:3000 khulbe.
   (MySQL e password thakle `.env.local` file e `DB_PASSWORD` boshan.)

## 3 ta login (http://localhost:3000/login)
| Role | Email | Password | Dashboard |
|---|---|---|---|
| Admin | admin@demo.com | admin123 | /admin |
| Student / Vendor | seller@demo.com | seller123 | /dashboard |
| Reseller | reseller@demo.com | reseller123 | /reseller |

## Ke ki korte pare
- **Student / Vendor**: main website er product nijer website e nijer dame bikri kore. Nijer design, order, payment, domain, SEO.
- **Reseller**: student er shob kichu + nijer product upload, photo bodol, dam bodol, delete. Onno shop tar product bikri korle "Supply orders" e dekhe.
- **Admin**: shob kichu. Reseller er product "Reseller products" page theke approve ba reject. Approve chara shathe shathe live korte chaile oi page e "Go live at once" din.

## Ager version er database thakle
Notun kore Import korben na. Purano folder theke `.env.local` ar `uploads` folder ta notun folder e copy korun, tarpor `start.bat` chalan. Notun table ar column nijei toiri hoy. Tar age phpMyAdmin > Export diye ekta backup rakhun.

## Order kivabe chole
1. Customer order dile shathe shathe invoice pay. Dokaner owner "Confirm" kore.
2. Admin > Orders: Invoice > Send to courier > Complete. Tick diye onek order ekshathe kora jay.
3. Complete holei dokaner wallet e lav joma hoy. Owner "Withdraw money" dey, Admin > Payments e taka pathiye TrxID likhe "Mark as paid" kore.
4. bKash / Nagad order er taka customer dokaner nijer number e pathay, tai wallet theke oi taka bad jay.
5. Dokaner owner nijei order Complete korte parbe kina: Admin > Payments > Payment settings (shuru te Off).

## Stock
Product er "Stock quantity" khali thakle stock gona hoy na. Number dile order, return, purchase, wholesale shob e nijei kome bare. Admin > Inventory > Ledger e prottek poriborton dekha jay.

## Staff login
Admin > Roles & staff: role banan (jemon Order manager), tarpor staff account khulun. Staff login page er Admin tab diye dhuke, shudhu nijer ongsho dekhe.

## Website er address
- Main website: http://localhost:3000
- Prottek shop: http://localhost:3000/store/shopname
- Live server e: shopname.yourdomain.com othoba shop er nijer domain

## Live korar age
1. `.env.local` e `JWT_SECRET` e lomba random lekha din: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. `ROOT_DOMAIN` e nijer domain din (www chara). Subdomain er jonno DNS e wildcard record (`*`) lagbe.
3. Admin > Security theke password bodlan. Demo vendor ar demo reseller er password Admin theke bodlan ba block korun.
4. HTTPS chalu korun. Tarpor: `npm run build` ar `npm start`.

## SEO
- Main website: Admin > Appearance & SEO (meta title, Search Console, Analytics, Tag Manager).
- Prottek shop: Dashboard > Domain & SEO (alada alada ID).
- Prottek product: alt text, meta title, meta description.
- Sitemap: `/sitemap.xml` (main), ar prottek shop er alada sitemap.
