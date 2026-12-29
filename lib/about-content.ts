// About sayfasının panelde alanı olmayan metinleri.
// Başlık, açılış görseli, About Us metni ve değer başlıkları panelden (About) gelir.
// Müşteri listesi ve sektör sayıları yayındaki projelerden otomatik hesaplanır.

export interface AboutService {
  name: string;
  text: string;
  scope: string[];
  /** Örnek olarak gösterilecek projelerin slug'ları */
  projects: string[];
  /** Sağdaki görselin alınacağı projenin slug'ı */
  image: string;
}

export const ABOUT_SERVICES: AboutService[] = [
  {
    name: "Photography",
    text: "The centre of the studio. We photograph buildings, boats, products, plates and people, on location and in the studio.",
    scope: ["Architecture and Interiors", "Yachts, On Board and From the Air", "Product and Still Life", "Food and Drink", "Fashion and Portrait", "Industrial"],
    projects: ["numarine", "autoban", "nusret"],
    image: "numarine",
  },
  {
    name: "Film",
    text: "Moving image made with the same eye as the stills, planned together so that both come out of one shoot.",
    scope: ["Brand and Product Films", "Campaign Films", "Short Formats for Social", "Editing and Colour"],
    projects: [],
    image: "momenta-one",
  },
  {
    name: "Art Direction",
    text: "We set the idea, the light, the set and the frame before the camera comes out, and stay with it until the final selection.",
    scope: ["Concept and Moodboard", "Set and Styling Direction", "Shoot Direction", "Image Selection and Retouch Direction"],
    projects: ["kaft-fender", "eila", "avlu"],
    image: "avlu",
  },
  {
    name: "Branding",
    text: "Identities built to live next to strong images: clear, few in parts, and ready to use from the first day.",
    scope: ["Strategy and Positioning", "Logo and Visual Identity", "Packaging and Print", "Brand Guidelines"],
    projects: ["liores", "the-she-bohem"],
    image: "the-she-bohem",
  },
  {
    name: "Campaign & Content",
    text: "From one seasonal idea to a year of images, made as a set so every channel tells the same story.",
    scope: ["Seasonal Campaigns", "Launches", "Social Media Content", "E-commerce Imagery"],
    projects: ["aris", "atelier-rebul-special-days"],
    image: "aris",
  },
  {
    name: "Web Design",
    text: "Websites that give the work room: image-led, fast to read and easy for you to keep up to date.",
    scope: ["Structure and Content Planning", "Interface Design", "Portfolio and Brand Sites", "Launch and Handover"],
    projects: [],
    image: "kaft-sketch-collection",
  },
  {
    name: "Production",
    text: "We run the shoot, so that you can watch the picture and not the schedule.",
    scope: ["Planning and Budget", "Location and Permits", "Casting, Styling, Hair and Make-up", "Crew and Equipment", "Retouching and Delivery"],
    projects: ["kaft-bag", "eila", "liores"],
    image: "kaft-fender",
  },
];

export const ABOUT_SECTORS_INTRO =
  "Six fields we know from the inside: how they work, what they need to show, and the hour the light is right.";

export interface AboutSector {
  /** Paneldeki Project Tab adıyla aynı olmalı */
  name: string;
  text: string;
  image: string;
  /** Dar panelde konunun kadrajda kalması için */
  position?: string;
}

export const ABOUT_SECTORS: AboutSector[] = [
  { name: "Yachts", text: "Motor yachts, sailing yachts and catamarans, under way, at anchor and below deck.", image: "numarine" },
  { name: "Architecture", text: "Hotels, restaurants, houses, a campus and an airport, inside and out.", image: "canyon-ranch", position: "62% 50%" },
  { name: "Still Life", text: "Fragrance, jewellery, ceramics and objects, lit one at a time.", image: "atelier-rebul-special-days" },
  { name: "Food", text: "Restaurants, patisseries, chocolate and the brands on the kitchen shelf.", image: "nusret" },
  { name: "Fashion", text: "Collections and capsules, in the studio with a full crew.", image: "kaft-fender", position: "36% 50%" },
  { name: "Industrial", text: "Laboratories, bottling lines and the people and machines behind a product.", image: "rebul-factory" },
];

/** Paneldeki değer başlıklarıyla aynı sırada */
export const ABOUT_VALUE_TEXTS: string[] = [
  "We think in pictures first, then find the words for them.",
  "We agree on what an image has to do before we make it.",
  "Clients, stylists and retouchers work at the same table.",
  "Istanbul gives us new things to look at every day.",
  "We choose light and form that will still hold in ten years.",
  "Clear plans, honest retouching and files delivered as agreed.",
];

/** Müşteri adı olmayan "client" değerleri */
export const ABOUT_CLIENTS_HIDDEN = ["Selected Works"];

/** Projenin client alanında geçmeyen müşteriler */
export const ABOUT_CLIENTS_EXTRA: { name: string; sector: string; slug: string }[] = [
  { name: "Joali Being", sector: "Architecture", slug: "joali" },
  { name: "Burger King", sector: "Food", slug: "appetite" },
  { name: "Domino’s", sector: "Food", slug: "appetite" },
  { name: "KFC", sector: "Food", slug: "appetite" },
  { name: "Tek Süt", sector: "Food", slug: "appetite" },
  { name: "The Marmara", sector: "Food", slug: "appetite" },
];

export const ABOUT_CTA = { title: "Tell us what you are working on", button: "Get in Touch", image: "the-stay" };
