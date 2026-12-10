export interface FestPageDef {
  slug: string;
  title: string;
  hotspotId: string;
  buttonLabel: string;
  hoverPrompt: string;
}

export const FEST_PAGES: FestPageDef[] = [
  {
    slug: 'events',
    title: 'EVENTS',
    hotspotId: 'TOUCHPAD',
    buttonLabel: 'TOUCHPAD',
    hoverPrompt: 'GO TO EVENTS PAGE',
  },
  {
    slug: 'workshops',
    title: 'WORKSHOPS',
    hotspotId: 'R1',
    buttonLabel: 'R1',
    hoverPrompt: 'GO TO WORKSHOPS PAGE',
  },
  {
    slug: 'prefest',
    title: 'PREFEST',
    hotspotId: 'L1',
    buttonLabel: 'L1',
    hoverPrompt: 'GO TO PREFEST PAGE',
  },
  {
    slug: 'ca',
    title: 'CA',
    hotspotId: 'D_LEFT',
    buttonLabel: 'D-PAD LEFT',
    hoverPrompt: 'GO TO CA PAGE',
  },
  {
    slug: 'our-team',
    title: 'OUR TEAM',
    hotspotId: 'L3',
    buttonLabel: 'L3 STICK',
    hoverPrompt: 'GO TO OUR TEAM PAGE',
  },
  {
    slug: 'merchandise',
    title: 'MERCHANDISE',
    hotspotId: 'D_RIGHT',
    buttonLabel: 'D-PAD RIGHT',
    hoverPrompt: 'GO TO MERCHANDISE PAGE',
  },
  {
    slug: 'accommodation',
    title: 'ACCOMMODATION',
    hotspotId: 'D_DOWN',
    buttonLabel: 'D-PAD DOWN',
    hoverPrompt: 'GO TO ACCOMMODATION PAGE',
  },
  {
    slug: 'contact-us',
    title: 'CONTACT US',
    hotspotId: 'R3',
    buttonLabel: 'R3 STICK',
    hoverPrompt: 'GO TO CONTACT US PAGE',
  },
];

const EXTRA_HOTSPOT_TO_SLUG: Record<string, string> = {
  D_UP: 'events',
  TRIANGLE: 'events',
  CIRCLE: 'events',
  CROSS: 'events',
  SQUARE: 'workshops',
  PS5: 'our-team',
};

export function getPageByHotspotId(hotspotId: string): FestPageDef | null {
  const direct = FEST_PAGES.find((p) => p.hotspotId === hotspotId);
  if (direct) return direct;
  const fallbackSlug = EXTRA_HOTSPOT_TO_SLUG[hotspotId];
  if (!fallbackSlug) return null;
  return FEST_PAGES.find((p) => p.slug === fallbackSlug) ?? null;
}

export function getPageBySlug(slug: string): FestPageDef | null {
  return FEST_PAGES.find((p) => p.slug === slug) ?? null;
}
