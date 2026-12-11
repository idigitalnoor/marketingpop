export type ServiceId = 'social' | 'gbp' | 'design' | 'video' | 'nfc';
export type Accent = 'yellow' | 'sky' | 'pink';

export interface Service {
  id: ServiceId;
  slug: string;
  name: string;
  /** Homepage hook line (supplied copy). */
  hook: string[];
  /** Short description used on the homepage card. */
  short: string;
  /** Service page */
  headline: string[];
  description: string[];
  listTitle?: string;
  list?: string[];
  /** Optional one-line explanation per list item (same order as `list`). */
  listDetails?: string[];
  cta: string;
  accent: Accent;
  /** Supporting character for the service world. */
  character: 'POP' | 'PIXEL' | 'BOOST' | 'TAP';
}

export const SERVICES: Service[] = [
  {
    id: 'social',
    slug: 'social-media-marketing',
    name: 'Social Media Marketing',
    hook: ['LESS RANDOM POSTING.', 'MORE PURPOSEFUL CONTENT.'],
    // NOTE: the description line below is still a placeholder; the list below is client-supplied copy.
    short: 'Content with a purpose, planned for the people you actually want to reach.',
    headline: ['LESS RANDOM POSTING.', 'MORE PURPOSEFUL CONTENT.'],
    description: ['Content with a purpose, planned for the people you actually want to reach.'],
    listTitle: 'What we bring to your socials',
    list: ['CONTENT STRATEGY', 'REELS & VIDEO CONTENT', 'CREATIVE DESIGN', 'ACCOUNT MANAGEMENT', 'PERFORMANCE INSIGHTS'],
    listDetails: [
      'Ideas with a purpose, not just a posting schedule.',
      'Scroll-stopping videos with hooks worth watching.',
      'Visuals that make people pause and remember.',
      'Consistent posting, captions and social media management.',
      'Understand what works and make your next move smarter.',
    ],
    cta: "LET'S MAKE SOMETHING POP!",
    accent: 'pink',
    character: 'BOOST',
  },
  {
    id: 'gbp',
    slug: 'google-business-profile',
    name: 'Google Business Profile',
    hook: ['SO PEOPLE CAN FIND YOU', 'BEFORE THEY FIND YOUR COMPETITOR.'],
    short: 'Your business deserves to show up when nearby customers are searching.',
    headline: ["IF PEOPLE CAN'T FIND YOU,", "THEY CAN'T CHOOSE YOU."],
    description: [
      'Your business deserves to show up when nearby customers are searching.',
      "We'll help set up your Google Business Profile and give your business a better starting point online.",
    ],
    listTitle: "What's included",
    list: [
      'Google Business Profile setup.',
      'Business information and details.',
      'Business category selection.',
      'Profile optimisation.',
      '2 Google Business Profile posts.',
    ],
    cta: 'GET FOUND LOCALLY',
    accent: 'sky',
    character: 'PIXEL',
  },
  {
    id: 'design',
    slug: 'graphic-designing',
    name: 'Graphic Designing',
    hook: ['DESIGNS TO GRAB ATTENTION.'],
    short: 'Your design speaks before you do. Let’s make sure it says something worth remembering.',
    headline: ['LOOK GOOD.', 'GET NOTICED.', 'STAY REMEMBERED.'],
    description: ['Your design speaks before you do.', "Let's make sure it says something worth remembering."],
    listTitle: 'What we design',
    list: ['Business cards.', 'Flyers and pamphlets.', 'Shop boards.', 'Social media posts.'],
    cta: 'MAKE MY BRAND LOOK POP',
    accent: 'yellow',
    character: 'PIXEL',
  },
  {
    id: 'video',
    slug: 'video-production',
    name: 'Video Production & Editing',
    hook: ['FROM "JUST ANOTHER VIDEO"', 'TO "WAIT, LET ME WATCH THAT AGAIN."'],
    short: 'A good video gets attention. We take your ideas and turn them into videos worth watching.',
    headline: ['LESS BORING FOOTAGE.'],
    description: ['A good video gets attention. We take your ideas and turn them into videos worth watching.'],
    listTitle: "What's included",
    list: ['Script writing.', 'Video shooting.', 'Video editing.', 'Creative storytelling.'],
    cta: "LET'S MAKE A VIDEO",
    accent: 'pink',
    character: 'POP',
  },
  {
    id: 'nfc',
    slug: 'custom-nfc-products',
    name: 'Custom NFC Products',
    hook: ['TAP. CONNECT. IMPRESS.', 'NO AWKWARD PAPER-CARD EXCHANGE.'],
    short: 'Our custom NFC products help people connect with your business with a simple tap.',
    headline: ['GOODBYE, OLD-SCHOOL.', 'HELLO, TAP-TO-CONNECT.'],
    description: [
      'Why just exchange details when you can make an impression?',
      'Our custom NFC products help people connect with your business with a simple tap.',
    ],
    listTitle: 'Our products',
    list: ['Custom NFC keyrings.', 'Digital visiting cards.', 'NFC posters.', 'Custom NFC artwork.'],
    cta: 'I WANT SOMETHING SMARTER',
    accent: 'sky',
    character: 'TAP',
  },
];

export const serviceBySlug = (slug?: string) => SERVICES.find((s) => s.slug === slug);
export const serviceById = (id: ServiceId) => SERVICES.find((s) => s.id === id)!;

export const ACCENT_HEX: Record<Accent, string> = { yellow: '#FFE31E', sky: '#6ED4ED', pink: '#ED0E5F' };

/** Options for the contact form's "What do you need help with?" */
export const NEEDS = [
  ...SERVICES.map((s) => ({ id: s.id as string, label: s.name })),
  { id: 'unsure', label: 'Not sure yet' },
];
