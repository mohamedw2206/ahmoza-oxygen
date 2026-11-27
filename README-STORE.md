# Ahmoza Oxygen — Online Store (architecture)

A static multi-page e-commerce store (no build step) deployed on Vercel from
this repository. It replaces the old one-page site.

## Pages

| File            | Purpose |
|-----------------|---------|
| `index.html`    | Home: hero, benefits, featured products (Add to Cart), how-to-use, FAQ |
| `products.html` | Both products (5L = EGP 1,399 · 10L = EGP 1,999) with quantity + Add to Cart |
| `cart.html`     | Cart: qty +/-, remove, subtotal, delivery (EGP 50 flat, free ≥ EGP 2,000), total |
| `checkout.html` | Customer form + payment method (COD / wallet transfer / card-disabled "being activated") → places the order via RPC |
| `success.html`  | Order confirmation with the big order number + link to tracking |
| `track.html`    | Order tracking by order number + phone, with a status timeline |
| `support.html`  | WhatsApp technical support (01212119588), wallet number, FAQ |
| `admin.html`    | **Unlinked** admin page (passcode-gated) to list orders, change status, delete orders |

Shared assets: `store.css` (design), `store.js` (i18n AR/EN, cart in
localStorage, Supabase RPC client), `images-products.js` / `images-home.js`
(product/hero photos embedded as data URIs — the repo push channel is
text-only, so images live inside JS files).

Language: Arabic (RTL) is the default; the EN toggle is persisted in
`localStorage` (`ahmoza_lang`) and applies on every page.

## Backend — Supabase

- Project: `qzjpgxybsfhuycigsoao` (https://qzjpgxybsfhuycigsoao.supabase.co)
- Table `public.orders` has **RLS enabled with no policies** — the anon key
  cannot touch the table directly.
- All access goes through security-definer RPCs (see `schema.sql`):
  - `place_order(...)` — validates items against the real catalogue
    (5L = 1399, 10L = 1999) and **recomputes all totals server-side**;
    generates order numbers like `AHM-00001`.
  - `track_order(order_number, phone)` — returns the order only when BOTH match.
  - `admin_list_orders(passcode)`, `admin_update_status(passcode, ...)`,
    `admin_delete_order(passcode, ...)` — passcode is a constant inside the
    functions (kept in `sessionStorage` by admin.html only).
- The site embeds only the public anon key. The database password is **never**
  in this repository.

## Payments

Cash on delivery and e-wallet transfer (01554226944) are live. Online card
payment (Paymob) is shown as a disabled option labelled "being activated"
until the merchant account finishes activation.

## Notes

- `template.html`, `build.py` and the old one-page flow are legacy and no
  longer used by the store (kept locally, not part of the store push).
- `schema.sql` documents the full database setup; it was applied directly to
  the project database.
