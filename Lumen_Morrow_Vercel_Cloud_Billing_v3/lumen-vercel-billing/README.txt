# Morrow Business Studio — Vercel + Supabase edition

This version keeps the original browser interface and invoice HTML template workflow, and adds online persistence using **Vercel Serverless Functions + Supabase Postgres**.

## Changes included
- Workspace data (business settings, products, stock, invoices and custom HTML invoice template) loads from Supabase and saves online.
- Local browser storage remains as a temporary cache/fallback; it is not the primary storage after cloud connection.
- A workspace access-password gate protects the API.
- Invoice builder now shows the full product catalogue in a left-hand panel. Click a product to add it to the invoice; click again to increase quantity.
- Added a fixed-amount discount field. Discount is subtracted before tax is calculated.
- Discount is stored on each invoice, shown in the generated invoice through `{{discount}}`, and included in invoice CSV exports.

## Deploy to Vercel

### 1. Create the Supabase database
1. Create a project at https://supabase.com.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run the contents of `supabase-schema.sql`.
4. In **Project Settings → API**, copy the Project URL and the `service_role` key. Keep the service-role key private.

### 2. Add environment variables in Vercel
Import this project/repository into https://vercel.com, then open **Project → Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Your Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase `service_role` key |
| `BILLING_ACCESS_PASSWORD` | A strong private password for the billing workspace |

Add them for Production (and Preview if needed), then redeploy.

### 3. Deploy
Upload/push the project folder to a Git repository and import it into Vercel. The project is plain HTML/CSS/JS plus one Vercel API function; no build command or framework preset is required. Set the output/build settings to serve the project root (Vercel's Other preset is suitable).

After deployment, open the Vercel URL. Enter the `BILLING_ACCESS_PASSWORD` when prompted. The app will load existing cloud data, or migrate the browser's current local data to Supabase if the cloud database is empty.

## Important notes
- The access password is a simple shared-workspace gate, not individual user accounts. Anyone with the URL and password can access the same workspace. Use a strong password and do not share it publicly.
- The Supabase service-role key is used only by the serverless API and must never be placed in `app.js`, HTML, or any `NEXT_PUBLIC_*` variable.
- The browser retains a local cached copy to keep the app usable if the network temporarily fails. The footer displays cloud connection/sync status.
- For a first deployment, use the same browser/device that currently has your old local data if you want the app to migrate that data. If you have multiple browser profiles, each has a separate local cache.
- The HTML template feature accepts custom HTML. Upload only templates you trust.
- If you later want multiple staff logins and separate workspaces, replace the shared password gate with Supabase Auth and user-scoped rows.

INVOICE NUMBERING
- Every new invoice receives an automatically generated number in the format INV-YYYYMMDD-0001.
- The invoice number is shown in the Create Invoice form and printed through the {{invoice_no}} template placeholder.
- The sequence is stored with the cloud workspace and continues after invoices are deleted, preventing reuse during normal workspace operation.
