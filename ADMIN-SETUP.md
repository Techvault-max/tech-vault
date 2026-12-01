# TECH VAULT Admin & Database

The admin interface is available at `/admin.html`. GitHub Pages is static hosting; Supabase provides authentication and the database.

## What is included
- Admin sign-in using Supabase Auth
- Overview: orders, products, low-stock count and recorded revenue\n- Analytics (last 30 days): unique visitors, page views, product views/clicks, add-to-cart events, checkout intents, sessions, cart rate, popular products, traffic sources and device types\n- Privacy-conscious tracking uses pseudonymous browser/session IDs and does not collect names, contact details or precise GPS
- Product create, edit and delete
- Order list and status updates
- Customer list and inventory view
- PostgreSQL schema with row-level security (RLS)

## Required one-time setup
1. Create a free project at https://supabase.com/ and wait until its database is ready.
2. In Supabase **SQL Editor**, run all of `supabase-schema.sql`, then run `analytics-schema.sql`.
3. In **Project Settings → API**, copy the Project URL and publishable/anon key.
4. Edit both `admin.js` and `analytics.js`: replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY` with the same Project URL and publishable/anon key. The anon key is intended for browser use only; never paste a `service_role` key here.
5. In Supabase **Authentication → Users**, create your admin user with a strong password.
6. Copy that user's UUID. In SQL Editor run:
   `insert into public.profiles (id, role) values ('YOUR_AUTH_USER_UUID', 'admin');`
7. Open `https://techvault-max.github.io/tech-vault/admin.html` and sign in.

## Important security and launch notes
- Only users with a `profiles` row whose role is `admin` can read or change customer/order data. RLS policies enforce this in the database.
- Do not disable RLS or expose the Supabase service-role key.
- The existing public storefront still uses its sample catalogue and local preview cart. This first admin release manages database products and records; the storefront and checkout must be connected to the database/server-side order function before live sales.
- Analytics events begin only after the Supabase project and tracker are configured and visitors load the updated pages; older visits cannot be recovered. Traffic source attribution depends on referrer/UTM data being available. Device and timezone are approximate context, not exact physical location.\n- No real orders, customer records, payment processing, COD dispatch, email/SMS notifications or shipping rates are active until those flows are implemented and configured.
- Before taking orders, add a server-side Supabase Edge Function for order creation that validates prices and stock on the server. Do not trust totals sent from the browser.
