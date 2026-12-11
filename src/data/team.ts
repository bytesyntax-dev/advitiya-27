export type TeamCardVariant = 'oc' | 'team';

export interface FestCardAttribute {
  code: 'LDR' | 'OPS' | 'STR' | 'CRE' | 'TEC' | 'COM';
  label: string;
  value: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  teamId: string;
  teamName: string;
  squadCode: string;
  cardVariant: TeamCardVariant;
  rating: number;
  attributes: readonly FestCardAttribute[];
  portraitMode: 'silhouette';
  socials: {
    linkedinUrl: string | null;
    email: string | null;
  };
}

export interface TeamGroup {
  id: string;
  order: number;
  name: string;
  squadCode: string;
  cardVariant: TeamCardVariant;
  members: readonly TeamMember[];
}

interface RawGroupSeed {
  id: string;
  order: number;
  name: string;
  squadCode: string;
  cardVariant: TeamCardVariant;
  role: string;
  baseRating: number;
  attrWeights: readonly [number, number, number, number, number, number];
  memberNames: readonly string[];
}

const RAW_GROUP_SEEDS: readonly RawGroupSeed[] = [
  {
    id: 'overall-fest-coordinators',
    order: 1,
    name: 'Overall Fest Coordinators',
    squadCode: 'OFC',
    cardVariant: 'oc',
    role: 'Overall Fest Coordinator',
    baseRating: 99,
    attrWeights: [99, 98, 99, 95, 94, 98],
    memberNames: ['Prakhar Garg', 'Shivang Kumar'],
  },
  {
    id: 'pronite-and-shows',
    order: 2,
    name: 'Pronite and Shows',
    squadCode: 'PNS',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 93,
    attrWeights: [90, 94, 91, 95, 88, 92],
    memberNames: ['Vinay', 'Nimesh', 'Ananya'],
  },
  {
    id: 'workshop-and-talks',
    order: 3,
    name: 'Workshop and Talks',
    squadCode: 'WKT',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [89, 91, 93, 90, 92, 94],
    memberNames: ['Saurabh', 'Keisha', 'Anushka Goel'],
  },
  {
    id: 'content-and-anchoring',
    order: 4,
    name: 'Content and Anchoring',
    squadCode: 'CNA',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 91,
    attrWeights: [88, 89, 90, 95, 86, 96],
    memberNames: ['Akshit', 'Emad'],
  },
  {
    id: 'decoration',
    order: 5,
    name: 'Decoration',
    squadCode: 'DEC',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 91,
    attrWeights: [88, 92, 89, 96, 87, 90],
    memberNames: ['Garima', 'Isha'],
  },
  {
    id: 'graphic-design',
    order: 6,
    name: 'Graphic Design',
    squadCode: 'GRD',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [89, 90, 91, 97, 94, 89],
    memberNames: ['Sanket', 'Shivam'],
  },
  {
    id: 'hospitality',
    order: 7,
    name: 'Hospitality',
    squadCode: 'HSP',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [90, 95, 91, 88, 86, 95],
    memberNames: ['Kanishka', 'Hemant Yadav', 'Deo Dev', 'Ritik'],
  },
  {
    id: 'media-and-coverage',
    order: 8,
    name: 'Media and Coverage',
    squadCode: 'MDC',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [89, 91, 90, 96, 93, 92],
    memberNames: ['Vineet', 'Sujal', 'Rajat'],
  },
  {
    id: 'publicity-and-outreach',
    order: 9,
    name: 'Publicity and Outreach',
    squadCode: 'PBO',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 91,
    attrWeights: [90, 90, 92, 91, 87, 96],
    memberNames: ['Manish', 'Seshant'],
  },
  {
    id: 'event-management',
    order: 10,
    name: 'Event Management',
    squadCode: 'EVM',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 93,
    attrWeights: [92, 96, 93, 90, 89, 92],
    memberNames: ['Anushka Singhal', 'Aayush', 'Amey', 'Arjun', 'Harshit'],
  },
  {
    id: 'finance',
    order: 11,
    name: 'Finance',
    squadCode: 'FIN',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [90, 94, 96, 86, 90, 91],
    memberNames: ['Kanika', 'Ansh'],
  },
  {
    id: 'inter-school-conclave',
    order: 12,
    name: 'Inter-School Conclave',
    squadCode: 'ISC',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 91,
    attrWeights: [90, 91, 92, 90, 88, 94],
    memberNames: ['Ekagra', 'Kanav Dumra', 'Ritesh Pahari'],
  },
  {
    id: 'security',
    order: 13,
    name: 'Security',
    squadCode: 'SEC',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [91, 96, 93, 85, 89, 91],
    memberNames: ['Priya Meena', 'Pratyush', 'Dilawar'],
  },
  {
    id: 'logistics',
    order: 14,
    name: 'Logistics',
    squadCode: 'LOG',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 92,
    attrWeights: [90, 96, 92, 87, 90, 90],
    memberNames: ['Abhishek', 'Alaukik', 'Vikram', 'Pratik'],
  },
  {
    id: 'web-and-app-development',
    order: 15,
    name: 'Web and App Development',
    squadCode: 'WAD',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 93,
    attrWeights: [90, 91, 92, 93, 97, 89],
    memberNames: ['Tanish', 'Harsh', 'Rujul'],
  },
  {
    id: 'sponsorship',
    order: 16,
    name: 'Sponsorship',
    squadCode: 'SPN',
    cardVariant: 'team',
    role: 'Core Team',
    baseRating: 93,
    attrWeights: [92, 92, 95, 89, 88, 96],
    memberNames: ['Kushagra', 'Aarush', 'Jatin', 'Aditya', 'Ayush Raj'],
  },
];

const ATTRIBUTE_META: readonly { code: FestCardAttribute['code']; label: string }[] = [
  { code: 'LDR', label: 'Leadership' },
  { code: 'OPS', label: 'Operations' },
  { code: 'STR', label: 'Strategy' },
  { code: 'CRE', label: 'Creativity' },
  { code: 'TEC', label: 'Tech Craft' },
  { code: 'COM', label: 'Outreach' },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function clampRating(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const TEAM_GROUPS: readonly TeamGroup[] = RAW_GROUP_SEEDS.map((seed) => {
  const members: TeamMember[] = seed.memberNames.map((name, idx) => {
    const rating =
      seed.cardVariant === 'oc'
        ? 99
        : clampRating(seed.baseRating - (idx % 3), 89, 94);

    const attributes: FestCardAttribute[] = ATTRIBUTE_META.map((meta, attrIdx) => ({
      code: meta.code,
      label: meta.label,
      value:
        seed.cardVariant === 'oc'
          ? seed.attrWeights[attrIdx]
          : clampRating(seed.attrWeights[attrIdx] - ((idx + attrIdx) % 3), 84, 97),
    }));

    return {
      id: `${seed.id}--${slugify(name)}`,
      name,
      role: seed.role,
      teamId: seed.id,
      teamName: seed.name,
      squadCode: seed.squadCode,
      cardVariant: seed.cardVariant,
      rating,
      attributes,
      portraitMode: 'silhouette',
      socials: {
        linkedinUrl: null,
        email: null,
      },
    };
  });

  return {
    id: seed.id,
    order: seed.order,
    name: seed.name,
    squadCode: seed.squadCode,
    cardVariant: seed.cardVariant,
    members,
  };
});

export const ALL_TEAM_MEMBERS: readonly TeamMember[] = TEAM_GROUPS.flatMap(
  (group) => group.members
);

const MEMBER_LOOKUP = new Map<string, TeamMember>(
  ALL_TEAM_MEMBERS.map((member) => [member.id, member])
);

export function getTeamMemberById(id: string | null): TeamMember | null {
  if (!id) return null;
  return MEMBER_LOOKUP.get(id) ?? null;
}
