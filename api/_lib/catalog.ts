export interface CatalogService {
  id: string;
  name: string;
  price: number;
  category: "photo" | "video" | "drone";
}

export interface CatalogEvent {
  id: string;
  name: string;
  subtitle: string;
  services: CatalogService[];
}

export const CATALOG_EVENTS: CatalogEvent[] = [
  {
    id: "engagement",
    name: "Engagement",
    subtitle: "Roka, Ring Ceremony & Blessings",
    services: [
      { id: "eng_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "eng_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "eng_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "eng_candid_video", name: "Candid Video", price: 15000, category: "video" },
      { id: "eng_drone", name: "Drone Coverage", price: 12000, category: "drone" },
    ],
  },
  {
    id: "pelli_koduku",
    name: "Pelli Koduku",
    subtitle: "Groom Auspicious Rituals",
    services: [
      { id: "pkh_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "pkh_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "pkh_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "pkh_candid_video", name: "Candid Video", price: 15000, category: "video" },
    ],
  },
  {
    id: "pelli_kuthuru",
    name: "Pelli Kuthuru",
    subtitle: "Bride Mangala Snanam & Rituals",
    services: [
      { id: "pku_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "pku_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "pku_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "pku_candid_video", name: "Candid Video", price: 15000, category: "video" },
    ],
  },
  {
    id: "haldi",
    name: "Haldi",
    subtitle: "Turmeric Ceremony & Joyful Celebrations",
    services: [
      { id: "hal_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "hal_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "hal_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "hal_candid_video", name: "Candid Video", price: 15000, category: "video" },
    ],
  },
  {
    id: "mehandi",
    name: "Mehandi",
    subtitle: "Henna, Folk Songs & Festivities",
    services: [
      { id: "meh_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "meh_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "meh_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "meh_candid_video", name: "Candid Video", price: 15000, category: "video" },
    ],
  },
  {
    id: "reception",
    name: "Reception",
    subtitle: "Evening Celebration & Grand Welcome",
    services: [
      { id: "rec_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "rec_trad_video", name: "Traditional Video", price: 10000, category: "video" },
      { id: "rec_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "rec_candid_video", name: "Candid Video", price: 15000, category: "video" },
      { id: "rec_drone", name: "Drone Coverage", price: 12000, category: "drone" },
      { id: "rec_led_wall", name: "LED Wall", price: 15000, category: "video" },
      { id: "rec_livestream", name: "Live Stream", price: 8000, category: "video" },
    ],
  },
  {
    id: "grand_wedding",
    name: "Grand Wedding",
    subtitle: "Muhurtham, Pheras & Main Ceremony",
    services: [
      { id: "gw_trad_photo", name: "Traditional Photo", price: 15000, category: "photo" },
      { id: "gw_trad_video", name: "Traditional Video", price: 15000, category: "video" },
      { id: "gw_candid_photo", name: "Candid Photo", price: 20000, category: "photo" },
      { id: "gw_candid_video", name: "Candid Video", price: 20000, category: "video" },
      { id: "gw_drone", name: "Drone Coverage", price: 12000, category: "drone" },
      { id: "gw_led_wall", name: "LED Wall", price: 15000, category: "video" },
      { id: "gw_livestream", name: "Live Stream", price: 8000, category: "video" },
    ],
  },
  {
    id: "vratham",
    name: "Vratham",
    subtitle: "Gauri / Satyanarayana Puja",
    services: [
      { id: "vra_trad_photo", name: "Traditional Photo", price: 8000, category: "photo" },
      { id: "vra_trad_video", name: "Traditional Video", price: 8000, category: "video" },
    ],
  },
  {
    id: "sangeeth",
    name: "Sangeeth",
    subtitle: "Music, Dance & Family Performances",
    services: [
      { id: "san_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "san_candid_video", name: "Candid Video", price: 15000, category: "video" },
      { id: "san_trad_photo", name: "Traditional Photo", price: 10000, category: "photo" },
      { id: "san_trad_video", name: "Traditional Video", price: 10000, category: "video" },
    ],
  },
  {
    id: "pre_wedding",
    name: "Pre-wedding",
    subtitle: "Scenic Couple Portrait Session",
    services: [
      { id: "pw_candid_photo", name: "Candid Photo", price: 15000, category: "photo" },
      { id: "pw_candid_video", name: "Candid Video", price: 15000, category: "video" },
      { id: "pw_drone", name: "Drone Coverage", price: 12000, category: "drone" },
    ],
  },
];

export const CATALOG_ADDONS = [
  { id: "addon_led_wall", name: "LED Wall (Optional)", price: 15000 },
  { id: "addon_livestream", name: "Live Streaming (Optional)", price: 8000 },
];

export const STUDIO_INFO = {
  brandName: "SRI CAPTURES",
  tagline: "Let's Make Some 'Gnapakalu'",
  phone: "+91 81424 90545",
  email: "sricapture929@gmail.com",
  website: "https://www.sricaptures.com",
  workingHours: "8 Hours (1 Session per ceremony)",
  preWeddingNote:
    "Pre-Wedding Studio Shoots are billed additionally based on studio selection, starting from Rs. 15,000/- to Rs. 1,00,000/-. Shoots are planned based on client requirements (1 Day or 2 Days).",
  paymentTerms: [
    { label: "20% Advance", pct: 0.2, desc: "Once upon the booking confirmation" },
    { label: "60% Payment", pct: 0.6, desc: "Day before the wedding" },
    { label: "20% Final Balance", pct: 0.2, desc: "Before final deliveries" },
  ],
};

export interface QuoteEventItem {
  eventName: string;
  date?: string;
  time?: string;
  location?: string;
  duration?: string;
  requirements?: string;
  services: Array<{ name: string; price: number }>;
}

export interface QuoteDocumentData {
  ref: string;
  fullName: string;
  email: string;
  whatsapp: string;
  weddingDate: string;
  venue: string;
  selectedStyles: string[];
  events: QuoteEventItem[];
  addons: Array<{ name: string; price: number }>;
  estimatedTotal: number;
}
