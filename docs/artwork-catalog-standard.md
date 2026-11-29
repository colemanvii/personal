# Artwork catalog standard — v1.0

Status: working standard, 2026-11-29. Scope: all works shown or sold on colecalfee.com, starting with Collection 001 — From the Archive.

## Public presentation

Use the existing site's typography, navigation, colorway toggle and gallery layout. One complete artwork per screen on desktop; responsive single column on mobile. Never crop or recolor artwork or remove its original paper margin. Use meaningful alt text. No product cards or promotional banners.

Caption order, identical for every work:

1. Collection position (01 / 07; separate from permanent work ID).
2. Title, year of creation (omit unknown year rather than infer it).
3. Medium or reproduction process, paper/support.
4. Sheet dimensions (height × width in inches; label image dimensions separately if supplied).
5. Edition of N / Open edition / Unique original, as applicable; signed and numbered only if confirmed.
6. Current USD price and action: Inquire, Purchase, or Sold out. Price and purchase availability must reflect the authoritative commerce record. Inquire is the default while facts or stock are unverified.

Example using currently documented facts:
Branding Bevo, 2024
Archival paper
Edition of 50
$125 — Inquire

Exact dimensions, printing process and signing are still unconfirmed; omit them publicly until confirmed. Do not present proposed titles as confirmed.

## Permanent internal register

One record per artwork; a separate child record for each distinct legitimate edition or original. Assign a stable artwork ID once, never reuse it. Keep collection order separate from identity. Required keys (unknown values explicitly null / pending):
- artwork_id, title, title_status, creation_date, date_precision, medium_original, description, source_reference, rights_owner, rights_status
- master_file_path, master_pixel_dimensions, checksum, web_image_url, alt_text, version, color_profile, proof_approval
- edition_id, format (original / limited / open), edition_limit, artist_proofs, signature, numbering, sheet_height_in, sheet_width_in, image_height_in, image_width_in, paper, printing_process, printer, production_cost
- edition_number_ledger, prior_sales, reserved, damaged, remaining_authorized, physical_stock, quantity_sellable, reconciliation_date
- shopify_product_id, handle, variant_id, current_price_usd, listing_status, checkout_status, inventory_location, last_verified_at
- collection_id, sequence, public_status, release_date, revision_history, approval

Keep customer information out of public pages and public source code. Store restricted master files and the private edition ledger securely. Web derivatives are not print masters. Each fact should carry a source and verification date; distinguish proposed, verified and disputed data.

## Release control

Shopify manages commerce, not artistic provenance. Reconcile duplicate product records before choosing the canonical listing. Never reset a limited edition on re-release. Net units sold do not identify numbered impressions and do not prove sellable physical stock. Reconcile against numbered copies, replacements, artist proofs and prior offline sales. Check rights, master resolution, exact paper/dimensions, printer proof, pricing, inventory and checkout before activating any listing. Unknown or contradictory records remain Inquire on the website. Review existing active Shopify listings for overselling risk; this document itself changes no listing or stock. Never call a work sold out solely because a draft listing has zero stock.

## Collection 001 working register

Proposed sequence only; guitar first, Bevo second, remaining archive works follow. Titles in brackets are descriptive placeholders. Exclude the branded Lakeside Club variant pending permission and avoid duplicating Sent.

| Sequence | Title | Date | Existing edition | Listed price | Shopify record / current stock | Release status |
|---|---|---|---|---|---|---|
| 01 | [Guitar / beer illustration] | Pending | Pending | Pending | Artwork uploaded; product match pending | Inquire |
| 02 | Branding Bevo | 2024 | 50 | $125 | pmgn-10-18-24; draft; 0 | Hold checkout |
| 03 | Sent | 2024 (visible signature) | 50 | $125 | sent; draft; 97 | Hold checkout |
| 04 | White Wall | Date pending | 50 | $125 | white-wall; active; 97 | Hold checkout on collection |
| 05 | Corbet's | Jan 2024 (listing) | 50 | $125 | corbets (draft, variant -3) and corbets-1 (active, 97); duplicate reconciliation needed | Hold checkout |
| 06 | [Hollywood] | Pending | Pending | Pending | Product match pending | Inquire |
| 07 | [Yukon's Best Flour] | Pending | Pending | Pending | Product match pending | Inquire |

All final dimensions, printer, paper specification beyond existing listing descriptions, signing and numbered-copy ledger remain pending. Shopify catalog snapshot 2026-11-29: Bevo, Sent, White Wall, and both Corbet's records. Lifetime Shopify analytics: Bevo 25 net units; Corbet's 4; White Wall 1; Sent 1. Not proof of remaining editions. Stock of 97 against stated edition of 50 is a material conflict; prioritize reconciliation.

Uploaded guitar display image: https://cdn.shopify.com/s/files/1/0629/9264/6301/files/d70251154a1c_download.jpg?v=1795976912

## Acceptance checklist

- Identical caption hierarchy on every plate, no guessed dates or specifications.
- Complete artwork visible without cropping at desktop/mobile sizes; original paper edges respected.
- Home For Sale and Available navigation connect to the collection and back; colorway persistence retained.
- Seven proposed works reviewed for final titles and order; no duplicate art or commerce records.
- Images and inquiry links verified; checkout only enabled for cleared records.
- Release date, actual deployment commit and verification results recorded.
