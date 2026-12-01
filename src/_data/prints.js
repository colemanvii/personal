// The print catalogue at /prints/: every work Cole has released, holds, or keeps
// in the archive. One record per work, in catalogue order. The catalogue number
// (001, 002 …) is its position here; it is a display order, not an artwork ID.
//
// Facts are only what is verified: the existing captions, the Shopify listings
// (checked 2026-12-01) and docs/artwork-catalog-standard.md. Unknown facts are left
// out, never guessed. Do not add sales, scarcity or edition histories here.
//
//   status   available    on sale: the page offers Buy, and checks Shopify live
//                         (price, availability; sold-out listings show Sold out)
//            inquire      a Shopify listing exists but checkout is held until the
//                         edition ledger is reconciled: Inquire only
//            forthcoming  announced, not yet released
//            archive      shown, not offered
//   kind     print | original | drawing
//   shop     { handle, variant, price } — price is the listed USD price, replaced
//            live by Shopify's own; variant is the Shopify variant ID
//   images   [{ src, alt }] — src is relative to the project root. Two images
//            are a diptych, shown side by side.
//   note     internal only, never rendered
import path from "node:path";

const SHOPIFY = "241880-3.myshopify.com";

const works = [
  // ---------- Prints: released editions ----------
  {
    slug: "dooley", title: "Dooley", year: "2025", kind: "print", status: "available",
    medium: "Inkjet on heavy paper", size: "10 × 10 in.", edition: "Edition of 50",
    shop: { handle: "dooley", variant: "47283286704285", price: 125 },
    images: [{ src: "src/prints/art/dooley.jpg", alt: "Dooley, a sepia pencil portrait of a smiling man in a G cap" }],
  },
  {
    slug: "branding-bevo", title: "Branding Bevo", year: "2024", kind: "print", status: "available",
    medium: "Archival paper", edition: "Edition of 50",
    shop: { handle: "pmgn-10-18-24", variant: "46073642090653", price: 125 },
    images: [{ src: "src/prints/art/branding-bevo.jpg", alt: "Branding Bevo, a cowboy holding a G brand to a bonfire while a longhorn watches" }],
  },
  {
    slug: "sent", title: "Sent", year: "2024", kind: "print", status: "available",
    medium: "Archival paper", edition: "Edition of 50",
    shop: { handle: "sent", variant: "48311702683805", price: 125 },
    images: [{ src: "src/assets/collection-images/sent.jpg", alt: "Sent, a red ink drawing of a skier in midair above a rocky slope" }],
  },
  {
    slug: "white-wall", title: "White Wall", kind: "print", status: "available",
    medium: "Archival paper", edition: "Edition of 50",
    shop: { handle: "white-wall", variant: "48311704551581", price: 125 },
    images: [{ src: "src/assets/collection-images/white-wall.jpg", alt: "White Wall, a red ink drawing of three skiers in a wide snowfield" }],
  },
  {
    slug: "corbets", title: "Corbet’s", year: "2024", kind: "print", status: "available",
    medium: "Archival paper", edition: "Edition of 50",
    shop: { handle: "corbets-1", variant: "48311698948253", price: 125 },
    images: [{ src: "src/assets/collection-images/corbets.jpg", alt: "Corbet’s, a red ink drawing of a skier dropping into a steep couloir" }],
    note: "Duplicate Shopify record 'corbets' (draft) still to be reconciled.",
  },
  {
    slug: "game", title: "Game", year: "2025", kind: "print", status: "available",
    medium: "Inkjet on heavy paper", size: "10 × 10 in.", edition: "Signed and numbered edition of 14",
    shop: { handle: "florida-2025", variant: "47388297167005", price: 125 },
    images: [{ src: "src/prints/art/game.jpg", alt: "Game, a red pencil drawing of a football player walking off the field before a packed stand" }],
  },
  {
    slug: "slam", title: "Slam", year: "2025", kind: "print", status: "available",
    medium: "Inkjet on archival paper", size: "14 × 11 in.", edition: "Edition of 25",
    shop: { handle: "slam", variant: "46674641944733", price: 125 },
    images: [{ src: "src/prints/art/slam.jpg", alt: "Slam, a green line drawing of a gallery crowd around a golf green below white houses" }],
  },
  {
    slug: "the-rope", title: "The Rope", kind: "print", status: "forthcoming",
    medium: "Diptych, two prints sold as a pair",
    shop: { handle: "the-rope-diptych", variant: "67877863325853", price: 250 },
    priceNote: "$250 the pair",
    images: [
      { src: "src/prints/art/the-rope-left.jpg", alt: "The Rope, left panel: a steer running on an orange ground, a rope pulled taut" },
      { src: "src/prints/art/the-rope-right.jpg", alt: "The Rope, right panel: a rider on horseback holding the rope" },
    ],
  },
  {
    slug: "munson", title: "Munson", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper", edition: "Edition of 100",
    shop: { handle: "munson" },
    images: [{ src: "src/work/drawings/broadcast-portrait.png", alt: "Munson, a sepia portrait of a broadcaster in headphones at a microphone" }],
  },
  {
    slug: "god-is-a-bulldog", title: "God Is a Bulldog", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper", edition: "Edition of 25",
    shop: { handle: "grizzard" },
    images: [{ src: "src/work/drawings/lewis-grizzard.png", alt: "God Is a Bulldog, a sepia portrait of Lewis Grizzard with a handwritten quotation" }],
  },
  {
    slug: "new-riders", title: "New Riders", year: "2025", kind: "print", status: "inquire",
    medium: "Giclée on archival paper", size: "16 × 20 in.", edition: "Edition of 25",
    shop: { handle: "new-riders" },
    images: [{ src: "src/prints/art/new-riders.jpg", alt: "New Riders, a lone rider in a landscape of violet, yellow and green brushstroke dashes under a red sun" }],
  },
  {
    slug: "oppenheimers-neighbor", title: "Oppenheimer’s Neighbor", year: "2025", kind: "print", status: "inquire",
    medium: "Archival paper", size: "11 × 14 in.", edition: "Edition of 10",
    shop: { handle: "oppenheimers-neighbor" },
    images: [{ src: "src/prints/art/oppenheimers-neighbor.jpg", alt: "Oppenheimer’s Neighbor, a cowboy watching a mushroom cloud rise over the desert" }],
  },
  {
    slug: "sacred-1", title: "Sacred 1.0", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper",
    shop: { handle: "sacred-1-0" },
    images: [{ src: "src/prints/art/sacred-1.jpg", alt: "Sacred 1.0, a small red figure poling a boat beside the words All That Is Sacred" }],
  },
  {
    slug: "sacred-2", title: "Sacred 2.0", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper",
    shop: { handle: "new-rider" },
    images: [{ src: "src/prints/art/sacred-2.jpg", alt: "Sacred 2.0, a small red figure poling a boat across still water" }],
  },
  {
    slug: "lonesome-cowboy", title: "Lonesome Cowboy", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper",
    shop: { handle: "lonesome-cowboy" },
    images: [{ src: "src/prints/art/lonesome-cowboy.jpg", alt: "Lonesome Cowboy, a red line drawing of a cowboy dozing in an armchair" }],
  },
  {
    slug: "the-west-is-dead", title: "The West Is Dead", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper",
    shop: { handle: "the-west-is-dead" },
    images: [{ src: "src/prints/art/the-west-is-dead.jpg", alt: "The West Is Dead, a small red drawing of a burning house" }],
  },
  {
    slug: "smoke-break", title: "Smoke Break", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb cotton rag paper", size: "24 × 16 in.",
    shop: { handle: "smoke-break" },
    images: [{ src: "src/prints/art/smoke-break.jpg", alt: "Smoke Break, two skeletons smoking on a hillside of red and yellow flowers" }],
  },
  {
    slug: "branded", title: "Branded", year: "2024", kind: "print", status: "inquire",
    medium: "125 lb paper",
    shop: { handle: "branded" },
    images: [{ src: "src/prints/art/branded.jpg", alt: "Branded, a sepia drawing of a young bull standing in grass" }],
  },

  // ---------- Originals ----------
  {
    slug: "red-sea", title: "Red Sea", kind: "original", status: "available",
    medium: "Oil on canvas", size: "36 × 48 in.", edition: "Unique",
    shop: { handle: "red-sea", variant: "67735630053533", price: 2250 },
    images: [{ src: "src/prints/art/red-sea.jpg", alt: "Red Sea, a large red painting in oil on canvas, leaning on paint buckets in the studio" }],
  },
  {
    slug: "flowers-in-mccarty-vase", title: "Flowers in McCarty Vase", kind: "original", status: "available",
    medium: "Oil on canvas", size: "24 × 30 in.", edition: "Unique",
    shop: { handle: "flowers-in-mccarty-vase", variant: "67735630119069", price: 1650 },
    images: [{ src: "src/prints/art/flowers-in-mccarty-vase.jpg", alt: "Flowers in McCarty Vase, white and yellow flowers in a vase on a red ground, oil on canvas" }],
  },

  // ---------- Archive ----------
  {
    slug: "guitar", title: "Guitar illustration", kind: "drawing", status: "archive",
    images: [{ src: "src/assets/collection-images/guitar.jpg", alt: "Red ink drawing of a guitarist holding a spraying beer can" }],
  },
  {
    slug: "hollywood", title: "Hollywood", kind: "drawing", status: "archive",
    images: [{ src: "src/assets/collection-images/hollywood.jpg", alt: "A figure in silhouette behind the Hollywood sign, red on cream" }],
  },
  {
    slug: "yukons-best-flour", title: "Yukon’s Best Flour", kind: "drawing", status: "archive",
    images: [{ src: "src/assets/collection-images/yukon.jpg", alt: "Drawing of the Yukon flour mill and its painted sign" }],
  },
  {
    slug: "wendell-berry", title: "Wendell Berry", year: "2025", kind: "drawing", status: "archive",
    medium: "Newsletter illustration",
    images: [{ src: "src/work/drawings/portrait-study.png", alt: "Wendell Berry, a sepia portrait beside a wooden wall" }],
  },
  {
    slug: "bison-study", title: "Bison Study", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/bison-study.png", alt: "A small sepia study of a bison skull" }],
  },
  {
    slug: "jeauxben-and-george", title: "Jeauxben & George", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/dog-studies.png", alt: "Four small dog studies on ivory paper" }],
  },
  {
    slug: "western-sketchbook-1", title: "Western Sketchbook I", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/western-sketchbook-1.png", alt: "Sketchbook page of Western figures and skull studies" }],
  },
  {
    slug: "western-sketchbook-2", title: "Western Sketchbook II", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/western-sketchbook-2.png", alt: "Sketchbook page of Western studies and handwritten notes" }],
  },
  {
    slug: "sketchbook-3", title: "Sketchbook III", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/sketchbook-3.png", alt: "Sketchbook spread of architecture and sporting studies" }],
  },
  {
    slug: "sketchbook-4", title: "Sketchbook IV", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/sketchbook-4.png", alt: "Sketchbook spread of riders, figures and handwritten notes" }],
  },
  {
    slug: "sketchbook-5", title: "Sketchbook V", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/sketchbook-5.png", alt: "Sketchbook spread of lettering, portraits and observations" }],
  },
  {
    slug: "lakeside-club", title: "Lakeside Club", kind: "drawing", status: "archive",
    images: [{ src: "src/work/drawings/lakeside-club.png", alt: "Sepia illustration of skiers on a mountain" }],
    note: "Reproduction approval pending; archive display only.",
  },
  {
    slug: "the-cowboyer-bison", title: "The Cowboyer, bison cover study", kind: "drawing", status: "archive",
    images: [{ src: "src/work/the-cowboyer/cover-01.webp", alt: "Editorial cover study of a bison under a coloured Western sky" }],
    note: "Reproduction approval pending; archive display only.",
  },
];

const label = { available: "Available", inquire: "By inquiry", forthcoming: "Forthcoming", archive: "Archive" };

const count = {
  all: works.length,
  available: works.filter(w => w.status === "available").length,
  print: works.filter(w => w.kind === "print").length,
  original: works.filter(w => w.kind === "original").length,
  archive: works.filter(w => w.status === "archive").length,
};

export default {
  shop: SHOPIFY,
  count,
  works: works.map((w, i) => ({
    ...w,
    no: String(i + 1).padStart(3, "0"),
    // A measurement never breaks across lines.
    size: w.size && w.size.replace(/ /g, "\u00a0"),
    statusLabel: label[w.status],
    // Open Graph source, relative to src/prints/ (see src/_data/eleventyComputed.js).
    og: path.relative("src/prints", w.images[0].src),
    buy: w.status === "available" && w.shop?.variant ? `https://${SHOPIFY}/cart/${w.shop.variant}:1` : null,
  })),
};
