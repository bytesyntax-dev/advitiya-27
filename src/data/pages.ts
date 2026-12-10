export interface FestPageDef {
  slug: string;
  title: string;
  hotspotId: string;
  buttonLabel: string;
  pressLabel: string;
}

export const FEST_PAGES: FestPageDef[] = [
  {
    slug: 'events',
    title: 'Events',
    hotspotId: 'TOUCHPAD',
    buttonLabel: 'Touchpad',
    pressLabel: 'Press Touchpad',
  },
  {
    slug: 'workshops',
    title: 'Workshops & Guests',
    hotspotId: 'ACTION',
    buttonLabel: 'Right Buttons',
    pressLabel: 'Press Triangle / Circle',
  },
  {
    slug: 'merchandise',
    title: 'Merch',
    hotspotId: 'DPAD',
    buttonLabel: 'D-Pad',
    pressLabel: 'Press D-Pad',
  },
  {
    slug: 'accommodation',
    title: 'Accommodation',
    hotspotId: 'R1',
    buttonLabel: 'R1',
    pressLabel: 'Press R1',
  },
  {
    slug: 'ca',
    title: 'CA',
    hotspotId: 'L3',
    buttonLabel: 'L3 Stick',
    pressLabel: 'Press L3 Stick',
  },
  {
    slug: 'our-team',
    title: 'Our Team',
    hotspotId: 'R3',
    buttonLabel: 'R3 Stick',
    pressLabel: 'Press R3 Stick',
  },
  {
    slug: 'contact-us',
    title: 'Contact Us',
    hotspotId: 'L1',
    buttonLabel: 'L1',
    pressLabel: 'Press L1',
  },
];

const HOTSPOT_DETAILS: Record<
  string,
  { slug: string; pressLabel: string }
> = {
  L1: { slug: 'contact-us', pressLabel: 'Press L1' },
  R1: { slug: 'accommodation', pressLabel: 'Press R1' },
  TOUCHPAD: { slug: 'events', pressLabel: 'Press Touchpad' },
  DPAD: { slug: 'merchandise', pressLabel: 'Press D-Pad' },
  D_UP: { slug: 'merchandise', pressLabel: 'Press D-Pad Up' },
  D_DOWN: { slug: 'merchandise', pressLabel: 'Press D-Pad Down' },
  D_LEFT: { slug: 'merchandise', pressLabel: 'Press D-Pad Left' },
  D_RIGHT: { slug: 'merchandise', pressLabel: 'Press D-Pad Right' },
  ACTION: { slug: 'workshops', pressLabel: 'Press Triangle / Circle' },
  TRIANGLE: { slug: 'workshops', pressLabel: 'Press Triangle' },
  CIRCLE: { slug: 'workshops', pressLabel: 'Press Circle' },
  CROSS: { slug: 'workshops', pressLabel: 'Press Cross' },
  SQUARE: { slug: 'workshops', pressLabel: 'Press Square' },
  L3: { slug: 'ca', pressLabel: 'Press L3 Stick' },
  R3: { slug: 'our-team', pressLabel: 'Press R3 Stick' },
};

export function getPageByHotspotId(hotspotId: string): FestPageDef | null {
  const direct = FEST_PAGES.find((p) => p.hotspotId === hotspotId);
  if (direct) return direct;
  const mapping = HOTSPOT_DETAILS[hotspotId];
  if (!mapping) return null;
  const base = FEST_PAGES.find((p) => p.slug === mapping.slug);
  if (!base) return null;
  return {
    ...base,
    pressLabel: mapping.pressLabel,
  };
}

export function getPageBySlug(slug: string): FestPageDef | null {
  return FEST_PAGES.find((p) => p.slug === slug) ?? null;
}
