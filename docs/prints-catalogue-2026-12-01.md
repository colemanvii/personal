# Prints catalogue release, December 1, 2026

`/prints/` replaces `/collection-001/` (editions) and `/available/` (originals) as the
one canonical catalogue; both old URLs, and `/paintings/` and `/shop/`, answer 301 to it.
The homepage's FOR SALE link is now PRINTS.

No Shopify product, price, edition or inventory was changed. Sale states are carried over
exactly from Collection 001 as approved on 2026-11-30:

- Buy (release-ready): Dooley, Branding Bevo, Sent, White Wall, Corbet's (corbets-1),
  Game, Slam; originals Red Sea and Flowers in McCarty Vase.
- Inquire (listing exists, checkout held): Munson, God Is a Bulldog, New Riders,
  Oppenheimer's Neighbor, Sacred 1.0, Sacred 2.0, Lonesome Cowboy, The West Is Dead,
  Smoke Break, Branded. New Riders and Oppenheimer's Neighbor are not published to the
  Storefront API (checked 2026-12-01).
- Forthcoming: The Rope (diptych, $250 the pair; Storefront listing not yet published).
- Archive: the remaining drawings, including Lakeside Club and the Cowboyer cover study,
  which are display only pending reproduction approval.

Artwork images are now served from the site (AVIF/WebP at build time) instead of the
Shopify CDN. Where Shopify's first image was a framed wall mockup, the catalogue uses
Shopify's own flat scan of the same artwork (Branded, Lonesome Cowboy, Sacred 1.0 and
2.0, Slam, Smoke Break, The West Is Dead). Branding Bevo, New Riders and Oppenheimer's
Neighbor exist only as mockups, so they are cropped to the artwork; New Riders
(980 px) and Oppenheimer's Neighbor (475 px) would benefit from proper scans.

Still open, as before: the duplicate Corbet's listing, and stock counts above stated
edition sizes (docs/artwork-catalog-standard.md).
