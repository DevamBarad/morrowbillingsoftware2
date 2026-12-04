MORROW BUSINESS STUDIO — VERCEL CLOUD BILLING (CRUD UPDATE)

WHAT'S INCLUDED
- Vercel Serverless API: /api/state (GET/PUT)
- Supabase PostgreSQL cloud persistence for the complete workspace
- SQL schema at db/schema.sql (also supplied as supabase-schema.sql)
- Automatic browser-to-cloud migration when the cloud workspace is empty
- Local browser cache as an offline fallback
- Product CRUD: create, read, edit, delete
- Inventory stock adjustment (+/-) with a zero-stock guard
- Invoice CRUD: create, list, edit customer/date/status/payment details, delete
- Deleting an invoice returns its sold quantities to inventory
- Customer CRUD: create, list, edit, delete; invoice totals/counts are calculated from invoice history
- Business settings and custom HTML invoice template remain editable and cloud-saved
- CSV export for invoices and inventory
- Database history table archives the previous JSON workspace snapshot on each update

DEPLOY TO VERCEL + SUPABASE
1. Create a Supabase project: https://supabase.com/dashboard
2. In Supabase -> SQL Editor, run db/schema.sql.
3. In Supabase Project Settings -> API, copy the Project URL and service-role/secret key.
4. In Vercel -> Project -> Settings -> Environment Variables, add:
   SUPABASE_URL = https://YOUR-PROJECT.supabase.co
   SUPABASE_SERVICE_ROLE_KEY = your server-side service-role/secret key
   BILLING_ACCESS_PASSWORD = a strong private workspace password
5. Add variables to Production (and Preview only if you need it), then redeploy.
6. Open the deployed site and enter the same BILLING_ACCESS_PASSWORD.
7. To migrate existing browser data, open the site once from the browser profile that currently has the old local data. If the cloud DB is empty, the app uploads that local workspace.

VERCEL PROJECT SETTINGS
- Framework preset: Other
- Build command: leave empty
- Output directory: project root (or ./)
- Root directory: lumen-vercel-billing, if importing the parent repository
- Keep api/state.js in the api folder so Vercel deploys it as a serverless function.

DATA MODEL NOTE
This project uses one JSONB workspace row (id='main') in Supabase, rather than one SQL table per business entity. Invoices, products, customers, inventory, settings and invoice template are all persisted in that cloud row. This preserves the existing app architecture and supports cloud access from multiple browsers. The history trigger stores the previous workspace snapshot before each update.

IMPORTANT LIMITATIONS / SAFETY
- The current workspace uses one shared password and one shared workspace; it is not per-user authentication.
- Writes are whole-workspace snapshots. Avoid editing simultaneously on multiple devices/tabs: a later save can replace a newer snapshot. A transaction-level, record-by-record API is recommended before multi-staff concurrent use.
- The invoice editor changes customer, phone, date, status and payment details. It does not edit invoice line items or recalculate totals.
- Stock changes are tracked in the current product quantity, not a separate movement ledger.
- The history table provides recovery snapshots but is not a substitute for a scheduled off-site backup. Restrict Supabase dashboard access and export backups regularly.
- Never put SUPABASE_SERVICE_ROLE_KEY in app.js, HTML, or any public/NEXT_PUBLIC variable.
- Custom uploaded invoice HTML is stored in the workspace; upload only templates you trust.

LOCAL TESTING
Open index.html for a UI preview. Cloud persistence requires deployment on Vercel because /api/state is a Vercel serverless function.
