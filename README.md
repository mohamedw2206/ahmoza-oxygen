# Ahmoza Oxygen — Online Store (Pre-Order)

Arabic (RTL) storefront for **Ahmoza Oxygen**, portable canned recreational
oxygen for gym & sports users in Egypt. The store currently runs in
**pre-order mode**: no prices are published yet and orders are collected
through a WhatsApp order form.

## Structure

| File | Purpose |
|---|---|
| `index.html` | The deployable site — a single self-contained file (images inlined as base64). Deploy this file to any static host. |
| `template.html` | Editable source of the site; references images under `assets/`. |
| `build.py` | Rebuilds `index.html` from `template.html` + `assets/` (`python3 build.py`). |
| `assets/` | Generated brand imagery: `hero.webp`, `can-5l.webp`, `can-10l.webp`, `athlete.webp`. |

## Before going live — TODO

1. **WhatsApp number (placeholder!)** — the order form currently sends to
   `https://wa.me/201000000000`, a placeholder. Replace `201000000000`
   (the `WHATSAPP_NUMBER` constant) in `template.html`, then run
   `python3 build.py`.
2. **Prices** — products intentionally show "السعر يُعلن عند الإطلاق"
   (price announced at launch). Add real prices in `template.html`
   when stock lands, then rebuild.
3. **Online payment** — cash on delivery at launch; card/wallet payment
   (Paymob) to be integrated later.

## Legal positioning

The product is marketed strictly as a **recreational sports product**.
The site carries the disclaimer: "منتج ترفيهي رياضي — ليس دواءً وليس
بديلًا عن الأكسجين الطبي" (not a medicine, not a substitute for medical
oxygen). It must never be marketed for asthma or any medical condition.

## Deploy

Static site — deploy `index.html` (Vercel / any static host).
