export interface FestStat {
  value: string;
  label: string;
}

export interface FestSponsorSlot {
  id: string;
  tier: string;
}

export interface HeroExperienceProfile {
  id: 'arena';
  videoSrc: string;
  theme: {
    bgAccent: string;
    uiAccent: string;
    uiInk: string;
    inkPrimary: string;
    inkSecondary: string;
    surfacePanel: string;
    borderHairline: string;
    borderAccent: string;
  };
  hero: {
    headlineTop: string;
    headlineBottom: string;
  };
  aboutFest: {
    roman: string;
    kicker: string;
    title: string;
    bodyLeft: string;
    themeKicker: string;
    bodyRight: string;
    stats: FestStat[];
  };
  sponsorsSection: {
    kicker: string;
    title: string;
    description: string;
    slots: FestSponsorSlot[];
  };
  teaserSection: {
    kicker: string;
    title: string;
    description: string;
    placeholderLabel: string;
  };
  controllerSection: {
    roman: string;
    kicker: string;
    title: string;
    instruction: string;
  };
}

export const CHAPTER_MARKS = [
  { roman: '01', label: 'AETHERIUM', elevation: 'RF // +25.0 M', progress: 0.0 },
  { roman: '02', label: 'ABOUT US', elevation: 'OR // +16.0 M', progress: 0.34 },
  { roman: '03', label: 'SPONSORS & TEASER', elevation: 'L02 // +08.0 M', progress: 0.65 },
  { roman: '04', label: 'COMMAND DECK', elevation: 'FL // +00.0 M', progress: 0.96 },
] as const;

export const FEST_HERO: HeroExperienceProfile = {
  id: 'arena',
  videoSrc: '/media/char1_scene.mp4',
  theme: {
    bgAccent: '#0c0f15',
    uiAccent: '#90DAFF',
    uiInk: '#060a10',
    inkPrimary: '#f4f4f6',
    inkSecondary: '#b4c5d8',
    surfacePanel: 'rgba(8, 11, 17, 0.88)',
    borderHairline: 'rgba(244, 244, 246, 0.20)',
    borderAccent: 'rgba(144, 218, 255, 0.58)',
  },
  hero: {
    headlineTop: 'ARCADE AETHERIUM',
    headlineBottom: "ADVITYA'27",
  },
  aboutFest: {
    roman: '02',
    kicker: 'IIT ROPAR TECHFEST // ARCADE AETHERIUM',
    title: 'ABOUT US',
    bodyLeft:
      "Advitiya'27 is the flagship annual technical festival of IIT Ropar, uniting builders, coders, roboticists, and esports contenders for three high-intensity days of engineering, innovation, and live stage showdowns.",
    themeKicker: 'THEME // ARCADE AETHERIUM',
    bodyRight:
      'Arcade Aetherium reimagines the campus as a responsive digital proving ground where classical arcade instinct meets modern systems, AI labs, autonomous bots, and next-gen interactive design.',
    stats: [
      { value: '5000+', label: 'PARTICIPANTS' },
      { value: '10 LAKHS+', label: 'PRIZE POOL' },
      { value: '12-14 FEB', label: 'FEST DATES' },
      { value: '50+', label: 'EVENTS' },
    ],
  },
  sponsorsSection: {
    kicker: "PARTNERSHIPS // ADVITIYA'27",
    title: 'OUR SPONSORS',
    description:
      'Backed by industry pioneers and technology partners empowering student builders, robotics arenas, and campus champions.',
    slots: [
      { id: 'SP-01', tier: 'TITLE' },
      { id: 'SP-02', tier: 'CO-POWERED' },
      { id: 'SP-03', tier: 'ASSOCIATE' },
      { id: 'SP-04', tier: 'TECH' },
      { id: 'SP-05', tier: 'ARENA' },
      { id: 'SP-06', tier: 'PARTNER' },
    ],
  },
  teaserSection: {
    kicker: 'OFFICIAL REVEAL // YT HERO',
    title: 'TEASER',
    description:
      "Official Advitiya'27 theme reveal and campus arena teaser reel. Embedded YouTube stream slot.",
    placeholderLabel: 'YOUTUBE TEASER // ATTACH STREAM',
  },
  controllerSection: {
    roman: '04',
    kicker: 'COMMAND SURFACE // TOP VIEW',
    title: 'TACTICAL CONTROL DECK',
    instruction: 'CLICK DIRECTLY ON PHYSICAL TRIGGERS, PADS, OR STICKS TO INSPECT MODULES',
  },
};
