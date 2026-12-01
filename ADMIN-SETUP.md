# TECH VAULT Admin & Database

The admin interface is live at https://techvault-max.github.io/tech-vault/admin.html. GitHub Pages hosts the frontend; Supabase project **TECH-VAULT** stores the data and handles admin authentication.

## Connected components
- Supabase project: https://supabase.com/dashboard/project/tbdndycozgarpbzwheqr
- Database tables: profiles, products, customers, orders, order_items, analytics_events
- Row Level Security (RLS) is enabled on all six public tables.
- Storefront analytics tracker and admin dashboard are configured with the project's publishable key. Never put a secret/service-role key in browser code.

## One remaining setup step: create your admin login
1. Open Supabase **Authentication → Users**: https://supabase.com/dashboard/project/tbdndycozgarpbzwheqr/auth/users
2. Click **Add user** and create your own email/password account. Use a strong unique password.
3. Copy the new user's **UUID** from the Users table.
4. Open **SQL Editor**: https://supabase.com/dashboard/project/tbdndycozgarpbzwheqr/sql/new
5. Run this query, replacing the UUID with your own:
   `insert into public.profiles (id, role) values ('YOUR_AUTH_USER_UUID', 'admin') on conflict (id) do update set role='admin';`
6. Open https://techvault-max.github.io/tech-vault/admin.html and sign in with that email/password.

## Admin features
- Overview: orders, products, low stock, recorded revenue
- Product create/edit/delete
- Orders list and status updates
- Customers and inventory views
- Analytics (last 30 days): unique visitors, page views, product views/clicks, add-to-cart, checkout intents, sessions, cart rate, top products, traffic sources and device types

## Important launch limitations
- Analytics starts collecting only from visits after the tracker is configured; historical traffic cannot be recovered.
- The storefront catalogue and bag are still a static preview. Database products are manageable in the admin, but the live storefront is not yet reading products from the database.
- Real order creation, stock decrement, COD dispatch, online payment processing, shipping rates and customer notifications are not active yet. Do not accept real orders until those flows are implemented and tested.
- Analytics uses pseudonymous browser/session IDs and does not collect names, phone numbers, emails or precise GPS.
- RLS is enabled. Admin data access is restricted to accounts with a `profiles.role='admin'` row. Never disable RLS or expose secret/service-role keys.
