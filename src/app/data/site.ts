/* ==========================================================================
   EVERYTHING YOU'LL WANT TO EDIT LIVES IN THIS FILE.
   Names, links, clients, posters, reels and websites. No other file needs to change
   to add a new poster or reel: drop the file in /public/work/... and add a line here.
   ========================================================================== */

export interface Poster { src: string; name: string; kind: string; }
export interface Reel { video: string; still: string; client: string; what: string; }
/** A real website case study: the full-page capture auto-scrolls inside a browser frame. */
export interface CaseStudy {
  name: string; domain: string; client: string; what: string; stack: string[]; role: string;
  /** Full-page capture (about 1200px wide, any height) and the first screen. */
  page: string; first: string;
  /** One accent taken from the client's own site, used only for this project's glow and label. */
  accent: string;
}
/** Products and templates without a client screenshot: shown as smaller cards with drawn previews. */
export interface SideProject { name: string; domain: string; label: 'Product' | 'Template'; what: string; stack: string[]; mock: 'cms' | 'wedding'; }

export const SITE = {
  name: 'Abhinav',
  surname: 'Sharma',
  studio: 'Frame & Function',
  city: 'Chandigarh',
  email: 'sharmaabhinav0228@gmail.com',
  whatsapp: 'https://wa.me/919888010228',
  instagram: 'https://www.instagram.com/frame_and_function_/',
  instagramHandle: '@frame_and_function_',
  github: 'https://github.com/Abhinav0228',

  /** The real Frame & Function mark (cut out of the launch poster) and the rounded avatar version. */
  logo: 'brand/logo-160.png',
  logoLarge: 'brand/logo.webp',
  logoTile: 'brand/logo-tile.webp',

  /**
   * Your photo for the hero. Save a cut-out PNG with a transparent background (about 900 × 1100px)
   * as public/me/abhinav.png, then set showPortrait to true. While it's false the file is never
   * requested, so there's no broken image and no 404.
   */
  showPortrait: false,
  portrait: 'me/abhinav.png',

  /** The availability chip in the hero. */
  status: 'Taking new projects',
};

/** Real businesses the studio has made work for. Shown as a name strip under the intro. */
export const CLIENTS = [
  'Taylor Suite',
  'Klara Skin & Hair Clinic',
  'Wazbuy',
  'Salon Da Evolve',
  'Zippi AI',
  'Balcão Homes',
];

/** How a project runs, start to finish. */
export const PROCESS = [
  { title: 'Brief', text: 'A short call about your business, your customers and what needs to change. You get a written plan and a clear quote before any work starts.' },
  { title: 'Design', text: 'The direction comes first: page layouts, poster style or the edit style for your reels, shared with you for feedback before anything is built.' },
  { title: 'Build & edit', text: 'Websites are coded to load fast and work on every phone. Reels are cut, captioned and mixed. Posts are produced in batches so your feed never goes quiet.' },
  { title: 'Launch & support', text: 'Your site goes live, you get every file and login, and I stay on hand for changes, fixes and the next round of content.' },
];

/**
 * The four services. `kind` picks how the artwork is shown on the card: every piece is shown whole
 * (inside a browser, a phone, as a print or as a feed grid), so no headline is ever cropped.
 */
export const SERVICES: { title: string; text: string; kind: 'web' | 'poster' | 'reel' | 'social'; img: string[]; video?: string; bg: string }[] = [
  {
    title: 'Websites & web apps',
    text: 'A site that explains what you do in five seconds and turns visitors into enquiries. Landing pages, catalogues, booking flows and admin panels, built to last.',
    kind: 'web', img: ['work/web/zippi-page.webp'], bg: '#1E33B8', // cobalt
  },
  {
    title: 'Posters & brand visuals',
    text: 'Product posters, launch creatives, menus and stationery that give a local business the polish of a national brand.',
    kind: 'poster', img: ['work/posters/04-petal-lab.webp'], bg: '#A8380F', // ember
  },
  {
    title: 'Reels & motion',
    text: 'Presenter videos cut tight on every word, with animated captions, clean sound and on-brand titles that keep people watching.',
    kind: 'reel', img: ['work/reels/klara.jpg'], video: 'work/reels/klara.mp4', bg: '#8A1F4C', // berry
  },
  {
    title: 'Social media handling',
    text: 'A planned grid, post and story templates, captions and a steady posting rhythm, handled for you so the page never goes quiet.',
    kind: 'social', bg: '#0F6B47', /* emerald */ img: [
      'work/posters/03-tin-roof-coffee.webp', 'work/posters/09-phool-and-co.webp', 'work/posters/06-kesar-bakehouse.webp',
      'work/posters/08-noor-attar.webp', 'work/posters/12-iron-yard.webp', 'work/posters/02-palmera-house.webp',
    ],
  },
];

/** Posters that fly through the Visual Archive. Order = the order they arrive. */
export const POSTERS: Poster[] = [
  { src: 'work/posters/01-amber-room.webp', name: 'Amber Room', kind: 'Cocktail bar' },
  { src: 'work/posters/04-petal-lab.webp', name: 'Petal Lab', kind: 'Skincare' },
  { src: 'work/posters/12-iron-yard.webp', name: 'Iron Yard', kind: 'Strength club' },
  { src: 'work/posters/03-tin-roof-coffee.webp', name: 'Tin Roof Coffee', kind: 'Café' },
  { src: 'work/posters/08-noor-attar.webp', name: 'Noor', kind: 'Attar house' },
  { src: 'work/posters/06-kesar-bakehouse.webp', name: 'Kesar Bakehouse', kind: 'Bakery' },
  { src: 'work/posters/07-stride-lab.webp', name: 'Stride Lab', kind: 'Sneaker drop' },
  { src: 'work/posters/02-palmera-house.webp', name: 'Palmera House', kind: 'Boutique stay' },
  { src: 'work/posters/10-press-club.webp', name: 'Press Club', kind: 'Cold-pressed juice' },
  { src: 'work/posters/05-mitti-studio.webp', name: 'Mitti Studio', kind: 'Ceramics' },
  { src: 'work/posters/11-taana-handloom.webp', name: 'Taana', kind: 'Handloom' },
  { src: 'work/posters/09-phool-and-co.webp', name: 'Phool & Co.', kind: 'Florist' },
];

export const BRAND: Poster[] = [
  { src: 'work/brand/01-launch.webp', name: 'Launch post', kind: 'Instagram' },
  { src: 'work/brand/02-brand-system.webp', name: 'Brand system', kind: 'Identity' },
  { src: 'work/brand/03-business-cards.webp', name: 'Business cards', kind: 'Stationery' },
  { src: 'work/brand/04-phone-feed.webp', name: 'Feed plan', kind: 'Social' },
  { src: 'work/brand/05-services.webp', name: 'Services post', kind: 'Instagram' },
  { src: 'work/brand/06-acrylic-sign.webp', name: 'Studio sign', kind: 'Print' },
];

export const REELS: Reel[] = [
  { video: 'work/reels/taylor-suite.mp4', still: 'work/reels/taylor-suite.jpg', client: 'Taylor Suite', what: 'Menswear styling series' },
  { video: 'work/reels/klara.mp4', still: 'work/reels/klara.jpg', client: 'Klara Skin & Hair Clinic', what: 'Dermatologist explainers' },
  { video: 'work/reels/wazbuy.mp4', still: 'work/reels/wazbuy.jpg', client: 'Wazbuy', what: 'App tutorial ads' },
  { video: 'work/reels/salon-da-evolve.mp4', still: 'work/reels/salon-da-evolve.jpg', client: 'Salon Da Evolve', what: 'Experience reel' },
  { video: 'work/reels/dns-short.mp4', still: 'work/reels/dns-short.jpg', client: 'Explainer series', what: 'Scripted, voiced and animated shorts' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    name: 'Zippi AI', domain: 'zippiai.com', client: 'Voice AI product, website redesign',
    what: 'A full redesign of the zippiai.com landing page: a clear first screen, a calm editorial layout and motion that shows the voice assistant at work instead of describing it.',
    stack: ['Angular', 'GSAP', 'Motion design'], role: 'Design and development',
    page: 'work/web/zippi-page.webp', first: 'work/web/zippi-home.webp', accent: '#F4581F',
  },
  {
    name: 'Balcão Homes', domain: 'balcaohomes.in', client: 'Real estate, Goa',
    what: 'A calm, photo-led site for an agency that restores and sells Portuguese-era homes in Goa. Every listing leads to a simple enquiry, so serious buyers get in touch.',
    stack: ['Angular', 'GSAP', 'Lenis'], role: 'Design and development',
    page: 'work/web/balcao-page.webp', first: 'work/web/balcao-home.webp', accent: '#D9A441',
  },
];

export const SIDE_PROJECTS: SideProject[] = [
  {
    name: 'Café CMS', domain: 'admin.yourcafe.in', label: 'Product',
    what: 'One admin portal for the menu, tables and orders, so staff update prices and availability in seconds.',
    stack: ['Angular', '.NET', 'PostgreSQL'], mock: 'cms',
  },
  {
    name: 'Wedding invite', domain: 'yournames.in', label: 'Template',
    what: 'An animated invitation website that unfolds as guests scroll, set up with each couple\'s story, venue and RSVP.',
    stack: ['Angular', 'GSAP'], mock: 'wedding',
  },
];

/**
 * Tiles that drop into the toolkit section. Each `icon` is an official logo SVG copied from an npm
 * package into public/tools/ (devicon "original" colour marks, or simple-icons with the brand's hex).
 */
export const TOOLS: { name: string; icon: string; wordmark?: boolean }[] = [
  { name: 'Figma', icon: 'tools/figma.svg' },
  { name: 'Premiere Pro', icon: 'tools/premierepro.svg' },
  { name: 'Photoshop', icon: 'tools/photoshop.svg' },
  { name: 'Canva', icon: 'tools/canva.svg' },
  { name: 'Angular', icon: 'tools/angular.svg' },
  { name: 'React', icon: 'tools/react.svg' },
  { name: 'TypeScript', icon: 'tools/typescript.svg' },
  { name: '.NET', icon: 'tools/dot-net.svg', wordmark: true }, // the mark is the word itself, so the label is screen-reader only
  { name: 'PostgreSQL', icon: 'tools/postgresql.svg' },
  { name: 'GSAP', icon: 'tools/gsap.svg' },
  { name: 'Shopify', icon: 'tools/shopify.svg' },
  { name: 'WordPress', icon: 'tools/wordpress.svg' },
  { name: 'Claude', icon: 'tools/claude.svg' },
  { name: 'ElevenLabs', icon: 'tools/elevenlabs.svg' },
  { name: 'Unsplash', icon: 'tools/unsplash.svg' },
];
